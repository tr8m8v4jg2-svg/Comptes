#!/usr/bin/env python3
"""Rat d'Or : comptes utilisateurs sans connexion depuis 6 mois.

Lancé chaque jour par .github/workflows/comptes-inactifs.yml.
  - le dernier mois, quatre e-mails d'avertissement, espacés d'une semaine ;
  - après 6 mois sans utilisation, et quatre e-mails partis, suppression du compte et de ses données en ligne.

Garde-fous :
  - à blanc tant que MODE n'est pas « actif » : ni e-mail aux utilisateurs, ni écriture, ni suppression ;
  - le compte du développeur est protégé ; s'il est introuvable, le programme s'arrête ;
  - un abonnement en cours protège le compte ; s'il ne peut pas être vérifié, le programme s'arrête ;
  - au-delà de MAX_PAR_JOUR suppressions le même jour, aucune n'est faite et le développeur est prévenu ;
  - le journal GitHub est public : il ne contient que des nombres.

Aucune dépendance : bibliothèque standard de Python, et openssl pour signer la demande d'accès.
"""
import base64, calendar, hashlib, json, os, smtplib, ssl, subprocess, sys, tempfile, time
import urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from email.utils import formatdate, make_msgid

MOIS = 6
SEMAINES = 4                       # nombre d'e-mails d'avertissement, un par semaine
MAX_PAR_JOUR = 5
SEMAINE = timedelta(days=7)
MARGE = timedelta(hours=12)        # l'heure de lancement varie d'un jour à l'autre
# Empreintes SHA-256 (adresse e-mail en minuscules, ou identifiant interne) des comptes jamais supprimés
PROTEGES = {"07feddc7bc5809e14885ccb7edf356508c655f4bb90399a1b31a938d6ccf02ff"}

ID_API = os.environ.get("ID_API", "https://identitytoolkit.googleapis.com/v1")
FS_API = os.environ.get("FS_API", "https://firestore.googleapis.com/v1")
APPLI = "https://tr8m8v4jg2-svg.github.io/Comptes/"
MOIS_FR = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()


class Arret(Exception):
    """Arrêt volontaire. Le message est public : jamais d'adresse ni d'identifiant."""


# ---------- Dates ----------
def plus_mois(d, n):
    a, m = divmod(d.month - 1 + n, 12)
    a, m = d.year + a, m + 1
    return d.replace(year=a, month=m, day=min(d.day, calendar.monthrange(a, m)[1]))


def lire_date(v):
    """Millisecondes (« 1766480000000 ») ou date ISO (« 2026-12-23T08:00:00Z »)."""
    if not v:
        return None
    v = str(v)
    if v.isdigit():
        return datetime.fromtimestamp(int(v) / 1000, timezone.utc)
    return datetime.fromisoformat(v.split(".")[0].rstrip("Z")).replace(tzinfo=timezone.utc)


def en_clair(d):
    return f"{'1er' if d.day == 1 else d.day} {MOIS_FR[d.month - 1]} {d.year}"


# ---------- Google ----------
def jeton(cle):
    def b64(b):
        return base64.urlsafe_b64encode(b).rstrip(b"=")
    t = int(time.time())
    corps = {"iss": cle["client_email"], "aud": cle["token_uri"], "iat": t, "exp": t + 3600,
             "scope": "https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/identitytoolkit"}
    msg = b64(b'{"alg":"RS256","typ":"JWT"}') + b"." + b64(json.dumps(corps).encode())
    with tempfile.NamedTemporaryFile("w", suffix=".pem") as f:      # créé lisible par ce seul utilisateur, effacé aussitôt
        f.write(cle["private_key"])
        f.flush()
        sig = subprocess.run(["openssl", "dgst", "-sha256", "-sign", f.name], input=msg, capture_output=True, check=True).stdout
    data = urllib.parse.urlencode({"grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer", "assertion": (msg + b"." + b64(sig)).decode()})
    with urllib.request.urlopen(urllib.request.Request(cle["token_uri"], data.encode()), timeout=30) as r:
        return json.load(r)["access_token"]


class Google:
    def __init__(self, projet, acces):
        self.projet, self.acces = projet, acces
        self.racine = f"projects/{projet}/databases/(default)/documents"

    def appel(self, methode, url, corps=None):
        """Renvoie le JSON, ou None si la ressource n'existe pas. Toute autre erreur arrête le programme."""
        req = urllib.request.Request(url, None if corps is None else json.dumps(corps).encode(), method=methode,
                                     headers={"Authorization": "Bearer " + self.acces, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read() or b"{}")
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            raise

    # comptes de connexion
    def comptes(self):
        out, page = [], ""
        while True:
            q = urllib.parse.urlencode({"maxResults": 500, **({"nextPageToken": page} if page else {})})
            r = self.appel("GET", f"{ID_API}/projects/{self.projet}/accounts:batchGet?{q}")
            if r is None:
                raise Arret("liste des comptes introuvable")
            out += r.get("users", [])
            page = r.get("nextPageToken")
            if not page:
                return out

    def compte(self, uid):
        r = self.appel("POST", f"{ID_API}/projects/{self.projet}/accounts:lookup", {"localId": [uid]})
        return ((r or {}).get("users") or [None])[0]

    def supprimer_compte(self, uid):
        self.appel("POST", f"{ID_API}/projects/{self.projet}/accounts:delete", {"localId": uid})

    # base de données
    def lire(self, chemin):
        return self.appel("GET", f"{FS_API}/{self.racine}/{urllib.parse.quote(chemin)}")

    def ecrire(self, chemin, champs):
        q = urllib.parse.urlencode({"updateMask.fieldPaths": list(champs)}, doseq=True)
        self.appel("PATCH", f"{FS_API}/{self.racine}/{urllib.parse.quote(chemin)}?{q}", {"fields": champs})

    def effacer(self, nom):
        self.appel("DELETE", f"{FS_API}/{urllib.parse.quote(nom)}")

    def lister(self, parent, collection):
        out, page = [], ""
        while True:
            q = urllib.parse.urlencode({"pageSize": 300, **({"pageToken": page} if page else {})})
            r = self.appel("GET", f"{FS_API}/{urllib.parse.quote(parent)}/{collection}?{q}") or {}
            out += r.get("documents", [])
            page = r.get("nextPageToken")
            if not page:
                return out

    def effacer_sous_collections(self, nom):
        r = self.appel("POST", f"{FS_API}/{urllib.parse.quote(nom)}:listCollectionIds", {"pageSize": 100}) or {}
        for c in r.get("collectionIds", []):
            for d in self.lister(nom, c):
                self.effacer(d["name"])

    def chercher(self, collection, champ, op, valeur):
        r = self.appel("POST", f"{FS_API}/{self.racine}:runQuery", {"structuredQuery": {
            "from": [{"collectionId": collection}],
            "where": {"fieldFilter": {"field": {"fieldPath": champ}, "op": op, "value": {"stringValue": valeur}}}}})
        return [x["document"] for x in r or [] if x.get("document")]


def champ(doc, nom, defaut=None):
    v = ((doc or {}).get("fields") or {}).get(nom) or {}
    return next(iter(v.values()), defaut)


# ---------- Règles ----------
def protege(u):
    return any(hashlib.sha256(x.encode()).hexdigest() in PROTEGES for x in (u.get("email", "").strip().lower(), u["localId"]))


def fin_abonnement(g, uid):
    """abonnements/{uid}, écrit par le serveur seulement : fin en millisecondes. Rien : pas d'abonnement."""
    doc = g.lire("abonnements/" + uid)
    if doc is None:
        return None
    fin = lire_date(champ(doc, "fin"))
    if fin is None:
        raise Arret("abonnement illisible")
    return fin


def derniere_utilisation(g, u):
    dates = [lire_date(u.get(k)) for k in ("createdAt", "lastLoginAt", "lastRefreshAt")]
    dates.append(lire_date(champ(g.lire(f"users/{u['localId']}/sync/meta"), "at")))
    dates.append(fin_abonnement(g, u["localId"]))      # à la fin de l'abonnement, les 6 mois repartent de zéro
    dates = [d for d in dates if d]
    if not dates:
        raise Arret("compte sans aucune date")
    return max(dates)


def decision(derniere, envois, maintenant):
    """Renvoie (action, envois encore valables). Action : None, « avertir » ou « supprimer »."""
    envois = sorted(e for e in envois if e > derniere)      # revenu depuis : on repart de zéro
    limite = plus_mois(derniere, MOIS)
    if len(envois) < SEMAINES:
        du = maintenant >= limite - SEMAINES * SEMAINE and (not envois or maintenant - envois[-1] >= SEMAINE - MARGE)
        return ("avertir" if du else None), envois
    return ("supprimer" if maintenant >= limite and maintenant - envois[-1] >= SEMAINE - MARGE else None), envois


# ---------- E-mails ----------
def avertissement(restant, jour):
    delai = f"{restant} semaines" if restant > 1 else "une semaine"
    return f"Votre compte Rat d'Or sera supprimé dans {delai}", f"""Bonjour,

Vous ne vous êtes pas connecté à Rat d'Or depuis plus de 5 mois. Sans connexion de votre part, votre compte et les données enregistrées en ligne seront supprimés le {en_clair(jour)}. Personne ne pourra les récupérer.

Pour garder votre compte, ouvrez Rat d'Or avec internet et connectez-vous si l'appli vous le demande. C'est tout.
{APPLI}

Si vous ne voulez plus de ce compte, vous n'avez rien à faire.

Rat d'Or
"""


class Poste:
    def __init__(self):
        self.adresse, self.mdp = os.environ.get("SMTP_ADRESSE", ""), os.environ.get("SMTP_MOTDEPASSE", "")
        self.serveur, self.port = os.environ.get("SMTP_SERVEUR", "smtp.mail.ovh.net"), int(os.environ.get("SMTP_PORT", "465"))
        self.prete = bool(self.adresse and self.mdp)

    def envoyer(self, a, objet, texte):
        """Vrai si le serveur a accepté le message."""
        m = EmailMessage()
        m["From"], m["To"], m["Subject"] = f"Rat d'Or <{self.adresse}>", a, objet
        m["Date"], m["Message-ID"] = formatdate(), make_msgid(domain=self.adresse.split("@")[-1])
        m.set_content(texte)
        try:
            with smtplib.SMTP_SSL(self.serveur, self.port, timeout=60, context=ssl.create_default_context()) as s:
                s.login(self.adresse, self.mdp)
                s.send_message(m)
            return True
        except (smtplib.SMTPException, OSError):
            return False


# ---------- Suppression ----------
def supprimer(g, u):
    uid, mail = u["localId"], u.get("email", "").lower()
    partages = {d["name"]: d for d in g.chercher("shares", "owner", "EQUAL", uid) + g.chercher("shares", "members", "ARRAY_CONTAINS", uid)
                + (g.chercher("shares", "guestEmail", "EQUAL", mail) if mail else [])}
    for nom in partages:                               # l'autre personne garde sa copie : l'appli gère déjà un partage arrêté
        g.effacer_sous_collections(nom)
        g.effacer(nom)
    nom = f"{g.racine}/users/{uid}"
    g.effacer_sous_collections(nom)
    g.effacer(nom)
    g.effacer(f"{g.racine}/inactifs/{uid}")
    g.supprimer_compte(uid)                            # en dernier : si une étape échoue, tout est repris le lendemain


def groupes_abandonnes(g, uids, maintenant):
    return [d["name"] for d in g.lister(g.racine, "groups")
            if champ(d, "owner") not in uids and (lire_date(champ(d, "at")) or maintenant) < plus_mois(maintenant, -MOIS)]


# ---------- Programme ----------
def lancer(g, poste, actif, rapport_demande, maintenant):
    comptes = g.comptes()
    gardes = [u for u in comptes if protege(u)]
    if not gardes:
        raise Arret("compte protégé introuvable, rien n'est fait")
    n = {"comptes": len(comptes), "avertir": 0, "supprimer": 0, "echecs": 0, "non_valides": 0, "groupes": 0}
    lignes, a_supprimer = [], []
    for u in comptes:
        if protege(u):
            continue
        vues = [d for d in (lire_date(u.get(k)) for k in ("createdAt", "lastLoginAt", "lastRefreshAt")) if d]
        if vues and maintenant < plus_mois(max(vues), MOIS) - SEMAINES * SEMAINE:
            continue                                   # utilisé récemment : inutile de lire la base
        if not u.get("emailVerified"):                 # adresse jamais validée : peut-être celle de quelqu'un d'autre, on n'écrit pas
            n["non_valides"] += 1
            lignes.append(f"{u.get('email', '?')} : adresse jamais validée, laissé tel quel")
            continue
        uid = u["localId"]
        derniere = derniere_utilisation(g, u)
        doc = g.lire("inactifs/" + uid)
        envois = [lire_date(x) for x in str(champ(doc, "envois", "")).split(",") if x]
        action, valables = decision(derniere, envois, maintenant)
        if action == "avertir":
            restant = SEMAINES - len(valables)
            jour = max(maintenant + restant * SEMAINE, plus_mois(derniere, MOIS))
            if actif:
                if not poste.envoyer(u["email"], *avertissement(restant, jour)):
                    n["echecs"] += 1                   # non noté : nouvel essai demain, et pas de suppression sans les quatre
                    lignes.append(f"{u['email']} : l'e-mail n'est pas parti")
                    continue
                valables.append(maintenant)
                g.ecrire("inactifs/" + uid, {"envois": {"stringValue": ",".join(str(int(e.timestamp() * 1000)) for e in valables)}})
            n["avertir"] += 1
            lignes.append(f"{u['email']} : dernière utilisation le {en_clair(derniere)}, avertissement {SEMAINES - restant + 1} sur {SEMAINES}, suppression prévue le {en_clair(jour)}")
        elif action == "supprimer":
            a_supprimer.append((u, derniere))
    if len(a_supprimer) > MAX_PAR_JOUR:
        lignes.insert(0, f"ARRÊT : {len(a_supprimer)} comptes à supprimer le même jour (maximum {MAX_PAR_JOUR}). Aucun n'a été supprimé.\n")
        n["bloques"], a_supprimer = len(a_supprimer), []
    for u, derniere in a_supprimer:
        if actif:
            frais = g.compte(u["localId"])             # revenu pendant l'exécution ?
            if not frais or protege(frais) or derniere_utilisation(g, frais) > derniere:
                continue
            supprimer(g, frais)
        n["supprimer"] += 1
        lignes.append(f"{u['email']} : dernière utilisation le {en_clair(derniere)}, {'supprimé' if actif else 'à supprimer'}")
    if actif:
        uids = {u["localId"] for u in g.comptes()}
        for nom in groupes_abandonnes(g, uids, maintenant):
            g.effacer(nom)
            n["groupes"] += 1
        if n["supprimer"]:                             # places libérées parmi les inscriptions
            g.ecrire("meta/users", {"n": {"integerValue": str(len(uids))}})
    if poste.prete and (rapport_demande or actif and lignes):
        texte = f"{n['comptes']} comptes, {'programme actif' if actif else 'essai à blanc : aucun e-mail envoyé, rien supprimé'}.\n\n" + ("\n".join(lignes) or "Aucun compte concerné.") + "\n"
        if not poste.envoyer(gardes[0]["email"], "Rat d'Or : comptes inactifs", texte):
            n["echecs"] += 1
    return n


def main():
    cle = os.environ.get("FIREBASE_SERVICE_ACCOUNT", "")
    if not cle:
        print("Clé Firebase pas encore enregistrée : rien à faire.")
        return 0
    actif = os.environ.get("MODE", "") == "actif"
    poste = Poste()
    try:
        cle = json.loads(cle)
        if actif and not poste.prete:
            raise Arret("adresse d'envoi pas encore enregistrée")
        n = lancer(Google(cle["project_id"], jeton(cle)), poste, actif, os.environ.get("RAPPORT", "") == "oui", datetime.now(timezone.utc))
    except Arret as e:
        print("Arrêt :", e)
        return 1
    except Exception as e:                             # sans détail : l'adresse de la requête contient des identifiants
        print("Erreur :", type(e).__name__, getattr(e, "code", ""))
        return 1
    print("Mode :", "actif" if actif else "à blanc")
    for k, v in n.items():
        print(f"{k} : {v}")
    return 1 if n["echecs"] or n.get("bloques") else 0


if __name__ == "__main__":
    sys.exit(main())
