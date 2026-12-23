#!/usr/bin/env python3
"""Essai du programme avec un faux serveur, sans réseau : python3 .github/inactifs/essai.py"""
import contextlib, hashlib, io, json, os, re, subprocess, threading, urllib.parse
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

U, D = {}, {}                                   # comptes de connexion, documents
RAC = "projects/p/databases/(default)/documents/"
PANNE = set()


class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def rep(self, o, code=200):
        self.send_response(code); self.end_headers(); self.wfile.write(json.dumps(o).encode())

    def do(self):
        corps = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        url = urllib.parse.urlsplit(self.path); c = urllib.parse.unquote(url.path)
        if c == "/jeton": return self.rep({"access_token": "x" if b"assertion=" in corps else ""})
        j = json.loads(corps or b"{}")
        if c.startswith("/id/"):
            if c.endswith(":batchGet"): return self.rep({"users": list(U.values())})
            if c.endswith(":lookup"): return self.rep({"users": [U[i] for i in j["localId"] if i in U]})
            if c.endswith(":delete"): U.pop(j["localId"]); return self.rep({})
        c = c.removeprefix("/fs/")
        if any(x in c for x in PANNE): return self.rep({}, 500)
        if c.endswith(":listCollectionIds"):
            b = c.split(":")[0] + "/"; return self.rep({"collectionIds": sorted({k[len(b):].split("/")[0] for k in D if k.startswith(b)})})
        if c.endswith(":runQuery"):
            q = j["structuredQuery"]; f = q["where"]["fieldFilter"]; v = f["value"]["stringValue"]; b = RAC + q["from"][0]["collectionId"] + "/"
            def ok(d):
                x = d["fields"].get(f["field"]["fieldPath"], {})
                return x.get("stringValue") == v if f["op"] == "EQUAL" else v in [y["stringValue"] for y in x.get("arrayValue", {}).get("values", [])]
            return self.rep([{"document": d} for k, d in D.items() if k.startswith(b) and k.count("/") == b.count("/") and ok(d)] or [{"readTime": "x"}])
        if self.command == "PATCH":
            D.setdefault(c, {"name": c, "fields": {}})["fields"].update(j["fields"]); return self.rep(D[c])
        if self.command == "DELETE": D.pop(c, None); return self.rep({})
        if c in D: return self.rep(D[c])
        if c.count("/") % 2:   # collection
            return self.rep({"documents": [d for k, d in D.items() if k.startswith(c + "/") and k.count("/") == c.count("/") + 1]})
        self.rep({}, 404)
    do_GET = do_POST = do_PATCH = do_DELETE = do


srv = ThreadingHTTPServer(("127.0.0.1", 0), H); base = f"http://127.0.0.1:{srv.server_port}"
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.environ.update(ID_API=base + "/id", FS_API=base + "/fs")
import inactifs as P
P.PROTEGES = {hashlib.sha256(b"chef@x.fr").hexdigest()}

J = timedelta(days=1); T0 = datetime(2027, 1, 10, 7, tzinfo=timezone.utc)
ms = lambda d: str(int(d.timestamp() * 1000))


def compte(uid, vu, mail=None, **k):
    U[uid] = {"localId": uid, "email": mail or uid + "@x.fr", "emailVerified": True, "createdAt": ms(vu - 9 * J), "lastLoginAt": ms(vu - 5 * J), "lastRefreshAt": vu.isoformat().replace("+00:00", ".123456Z"), **k}
    for d in ("sync/meta", "sync/part0", "sync/keys", "mem/S", "push/a"): doc(f"users/{uid}/{d}", at=ms(vu) if d == "sync/meta" else "0")


def doc(c, **k):
    D[RAC + c] = {"name": RAC + c, "fields": {n: {"arrayValue": {"values": [{"stringValue": x} for x in v]}} if isinstance(v, list) else {"stringValue": v} for n, v in k.items()}}


class Poste:
    prete, marche = True, True
    def __init__(self): self.mails = []
    def envoyer(self, a, o, t):
        if self.marche: self.mails.append((a, o, t))
        return self.marche


def remise():
    U.clear(); D.clear(); PANNE.clear(); compte("chef", T0 - 900 * J); doc("meta/users", n="9")


def jours(n, poste, actif=True, t=T0, chaque=None):
    for i in range(n):
        if chaque: chaque(i)
        P.lancer(G, poste, actif, False, t + i * J)


def ok(c, t):
    print("OK " if c else "KO ", t); ok.ko += not c
ok.ko = 0
G = P.Google("p", "x")
reste = lambda uid: [k for k in D if uid in k]

remise(); compte("vieux", T0 - 900 * J); compte("actif", T0 - 20 * J); compte("ami", T0 - 3 * J)
doc("shares/S", owner="vieux", guestEmail="ami@x.fr", members=["vieux", "ami"]); doc("shares/S/sync/meta", at="1")
doc("groups/G1", owner="vieux", at=ms(T0 - 300 * J)); doc("groups/G2", owner="vieux", at=ms(T0)); doc("groups/G3", owner="ami", at=ms(T0 - 300 * J))
p = Poste(); avant = json.dumps([U, D], sort_keys=True); jours(60, p, actif=False)
ok(json.dumps([U, D], sort_keys=True) == avant and not p.mails, "à blanc : rien d'écrit, aucun e-mail")
jours(28, p); m = [x for x in p.mails if x[0] == "vieux@x.fr"]
ok(len(m) == 4 and "vieux" in U, "déjà inactif au démarrage : quatre e-mails sur quatre semaines, pas encore supprimé")
ok(["4 semaines" in m[0][1], "3 semaines" in m[1][1], "2 semaines" in m[2][1], "une semaine" in m[3][1]] == [True] * 4 and all("7 février 2027" in x[2] for x in m), "même date de suppression annoncée dans les quatre")
jours(1, p, t=T0 + 28 * J)
ok("vieux" not in U and not reste("vieux") and RAC + "shares/S" not in D and RAC + "shares/S/sync/meta" not in D, "compte, données, avertissements et partage supprimés le jour annoncé")
ok(RAC + "groups/G1" not in D and RAC + "groups/G2" in D and RAC + "groups/G3" in D, "seul le groupe abandonné est supprimé")
ok({"chef", "actif", "ami"} <= set(U) and D[RAC + "meta/users"]["fields"]["n"] == {"integerValue": "3"}, "les autres restent, compteur d'inscrits juste")

remise(); compte("neuf", T0); p = Poste(); dates = []
for i in range(200):
    a = len(p.mails); P.lancer(G, p, True, False, T0 + i * J)
    if any(x[0] == "neuf@x.fr" for x in p.mails[a:]): dates.append(i)
    if "neuf" not in U: break
ok(dates == [153, 160, 167, 174] and i == 181, f"compte normal : e-mails aux jours {dates}, supprimé au jour {i} (6 mois)")

remise(); compte("retour", T0 - 900 * J); p = Poste()
jours(40, p, chaque=lambda i: i == 25 and U["retour"].update(lastRefreshAt=(T0 + 25 * J).isoformat()))
ok("retour" in U and len([x for x in p.mails if x[0].startswith("retour")]) == 4, "revenu après le 4e e-mail : gardé")

remise(); compte("abo", T0 - 900 * J); doc("abonnements/abo", fin=ms(T0 + 300 * J)); p = Poste(); jours(60, p); ok("abo" in U and not p.mails, "abonné : aucun e-mail, gardé")
remise(); compte("abo", T0 - 900 * J); PANNE.add("abonnements"); p = Poste()
try: jours(1, p); ok(False, "abonnement invérifiable")
except Exception: ok("abo" in U and not p.mails, "abonnement invérifiable : arrêt, rien supprimé")

remise(); compte("vieux", T0 - 900 * J); p = Poste(); p.marche = False; jours(60, p); ok("vieux" in U, "e-mails en panne : jamais supprimé")
remise(); [compte(f"v{i}", T0 - 900 * J) for i in range(6)]; p = Poste(); jours(40, p)
ok(len(U) == 7 and any("ARRÊT" in x[2] for x in p.mails if x[0] == "chef@x.fr"), "6 suppressions le même jour : bloquées, Joris prévenu")
remise(); compte("faux", T0 - 900 * J, emailVerified=False); p = Poste(); jours(40, p); ok("faux" in U and not [x for x in p.mails if x[0] != "chef@x.fr"], "adresse jamais validée : ni e-mail ni suppression")
remise(); compte("vieux", T0 - 900 * J); del U["chef"]; p = Poste()
try: jours(1, p); ok(False, "compte protégé introuvable")
except P.Arret: ok(not p.mails, "compte protégé introuvable : arrêt")
remise(); compte("vieux", T0 - 900 * J); p = Poste(); jours(40, p); ok("chef" in U and not [x for x in p.mails if x[0] == "chef@x.fr" and "sera supprimé" in x[1]], "compte de Joris : jamais averti ni supprimé")

# programme complet : signature, et journal public sans adresse ni identifiant
remise(); compte("vieux", T0 - 900 * J)
cle = subprocess.run(["openssl", "genrsa", "2048"], capture_output=True, text=True, check=True).stdout
os.environ["FIREBASE_SERVICE_ACCOUNT"] = json.dumps({"project_id": "p", "client_email": "a@b", "private_key": cle, "token_uri": base + "/jeton"})
s = io.StringIO()
with contextlib.redirect_stdout(s): r = P.main(); PANNE.add("sync"); r2 = P.main()
ok(r == 0 and r2 == 1 and "comptes : 2" in s.getvalue() and not re.search(r"@|vieux|chef|http", s.getvalue()), "journal : seulement des nombres, même en cas d'erreur")
print("tout passe" if not ok.ko else f"{ok.ko} échec(s)"); raise SystemExit(bool(ok.ko))
