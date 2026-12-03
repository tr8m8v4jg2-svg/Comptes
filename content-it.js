window.RAT_CONTENT = window.RAT_CONTENT || {};
window.RAT_CONTENT.it = {
  about: {
    intro: "Rat d'Or è il tuo libro dei conti personale. Nasce da un'idea semplice: seguire i propri soldi a colpo d'occhio, senza pubblicità, senza rivendere i dati e senza dipendere da una banca. Hai il controllo di tutto.",
    why: [
      ["Semplice", "Conti, operazioni, budget, ricorrenti: l'essenziale, presentato con chiarezza, pensato per telefono e tablet."],
      ["Privato", "I tuoi numeri ti appartengono. Nessuna pubblicità, nessuno strumento di tracciamento, nessuna rivendita."],
      ["Ovunque", "Lo stesso account su iPhone, iPad e tablet Android. L'app funziona anche senza connessione a internet."]
    ],
    secTitle: "Sicurezza da livello bancario",
    sec: [
      ["🔐 Crittografia end-to-end", "Prima di lasciare il tuo dispositivo, ogni dato viene cifrato (AES-256, lo standard usato dalle banche). La chiave di cifratura viene creata sul tuo dispositivo. Il server riceve solo dati illeggibili: né noi né l'hosting possiamo leggere i tuoi conti."],
      ["🔑 Una chiave che solo tu possiedi", "La chiave è protetta dalla tua password (rafforzata da 250.000 calcoli, che rendono gli attacchi a tentativi estremamente lenti) e da un codice di recupero personale, mostrato una sola volta alla creazione dell'account."],
      ["👤 Uno spazio per persona", "Ogni utente ha il proprio spazio, chiuso da regole del server: nessuno può aprire lo spazio di un altro. Il tuo indirizzo e-mail viene verificato alla creazione dell'account."],
      ["🔒 Blocco dell'app", "Face ID, codice dell'iPhone o codice proprio dell'app: richiesto all'apertura dell'app (se era chiusa); tornando da un'altra app non serve nulla."],
      ["📵 Nessun tracciamento", "Niente pubblicità, niente statistiche d'uso, nessuna rivendita. I tuoi dati restano prima di tutto sul tuo dispositivo e funzionano offline."],
      ["💾 I tuoi backup, le tue regole", "Puoi esportare i tuoi dati in qualsiasi momento e cifrare queste esportazioni con una password."]
    ],
    secNote: "Importante: poiché nessuno oltre a te può leggere i tuoi dati, nessuno può recuperarli al tuo posto. Conserva il codice di recupero in un luogo sicuro: senza di esso e senza la tua password, i dati online sono persi.",
    host: "Hosting: Google Firebase (Europa). Crittografia: Web Crypto (AES-GCM, PBKDF2).",
    ver: "Versione"
  },
  tuto: [
    { i: "🚀", t: "Primi passi", p: [
      "<b>1.</b> Crea il tuo account: tocca «Crea un account», inserisci e-mail e password (due volte), poi verifica il tuo indirizzo toccando il link ricevuto per e-mail.",
      "<b>2.</b> Annota il <b>codice di recupero</b> mostrato subito dopo: ti salverà se dimentichi la password.",
      "<b>3.</b> Nella schermata iniziale tocca «+ Aggiungi un conto» per creare il tuo primo conto (corrente, risparmio…): dagli un nome e indica il suo <b>saldo attuale</b> come saldo iniziale.",
      "<b>4.</b> Non serve altro per iniziare! Aggiungi poi le operazioni man mano con il pulsante rotondo <b>+</b>: <b>non occorre reinserire i mesi passati</b>, basta il saldo iniziale.",
      "<b>Consiglio:</b> installa l'app sulla schermata Home (vedi «Installare l'app» più sotto) e aprila sempre dalla sua icona."] },
    { i: "🏦", t: "I conti", p: [
      "Tocca <b>«+ Aggiungi un conto»</b>: dagli un nome, scegli il tipo (conto corrente, risparmio, carta, contanti, investimento) e il saldo iniziale.",
      "Per un conto <b>risparmio</b> puoi fissare un <b>obiettivo al 31/12</b>: l'app calcola la rata mensile da accantonare.",
      "<b>Toccare la scheda di un conto</b> lo apre: dettaglio, previsioni di fine periodo, operazioni e grafici. Tocca di nuovo per tornare alla vista globale.",
      "Il <b>saldo totale</b> (in alto a destra) somma i conti che scegli: toccalo per spuntare quelli da includere.",
      "Per <b>modificare o eliminare</b> un conto, fai un <b>tocco prolungato</b> sulla sua scheda."] },
    { i: "💶", t: "Le operazioni", p: [
      "Il pulsante <b>+</b> aggiunge una spesa o un'entrata: importo, descrizione, data, conto e categoria.",
      "Nella scheda <b>Operazioni</b>: cerca per parola, filtra per conto, categoria o periodo.",
      "<b>Scorri verso destra</b> = riconcilia l'operazione (segnala che l'hai vista sull'estratto conto). Il «saldo riconciliato» si confronta con la tua banca.",
      "<b>Scorri verso sinistra</b> = elimina. <b>Tocco prolungato</b> = nascondi o mostra di nuovo (il pulsante «Nascoste» le ritrova).",
      "Il filtro <b>«Non riconciliate»</b> mostra solo ciò che resta da verificare.",
      "Tocca un'operazione per modificarla."] },
    { i: "⇄", t: "Giroconti tra conti", p: [
      "Dalla schermata iniziale, <b>«⇄ Giroconto tra conti»</b> sposta denaro da un conto all'altro: una sola immissione crea le due operazioni, collegate tra loro.",
      "Un giroconto non conta né come spesa né come entrata nelle statistiche, a meno che tu non lo colleghi a una categoria di budget: la sua uscita conta allora come spesa di quella categoria.",
      "Per un giroconto che si ripete (risparmio mensile…), usa <b>«⇄ Giroconto ricorrente»</b> nella scheda Ricorrenti."] },
    { i: "🔁", t: "Operazioni ricorrenti", p: [
      "Stipendio, affitto, abbonamenti: inseriscili una volta nella scheda <b>Ricorrenti</b> (ogni mese, settimana o anno).",
      "Le scadenze passate vengono <b>create automaticamente</b> all'apertura dell'app. Quelle future alimentano il «residuo da spendere» e il «saldo previsto a fine periodo».",
      "Puoi modificare o eliminare una ricorrente in qualsiasi momento senza toccare ciò che è già stato creato."] },
    { i: "🎯", t: "Budget e categorie", p: [
      "Scheda <b>Budget</b>: fissa un importo previsto per categoria e per conto. Viene riportato a ogni periodo; il «reale» si calcola da solo.",
      "Un avviso ti segnala quando un budget si avvicina al limite o lo supera.",
      "<b>Scorrere una riga verso sinistra</b> elimina un budget.",
      "Il menu <b>Categorie</b> (in fondo alla scheda) permette di aggiungere o rimuovere categorie."] },
    { i: "📊", t: "Riepilogo e grafici", p: [
      "La schermata iniziale riassume il periodo: entrate, spese, saldo, spese per categoria e andamento (per anno o per mese).",
      "Cambia periodo con le frecce della barra del periodo (tira la linguetta in alto per mostrarla); tocca il nome del mese per scegliere mese e anno. Per un periodo libero (es. dal 5 gennaio al 20 febbraio), vai in Impostazioni › Preferenze.",
      "Il <b>giorno di inizio del periodo</b> si imposta in Impostazioni › Preferenze: inserisci il giorno dello stipendio perché i tuoi periodi coincidano con il tuo budget."] },
    { i: "📥", t: "Importazione, esportazione e backup", p: [
      "<b>Importa un CSV bancario</b> (Impostazioni › Archiviazione e backup): scegli il file della tua banca, l'app riconosce le colonne data, descrizione e importo. Puoi <b>annullare l'ultima importazione</b>.",
      "<b>Esporta in CSV</b> per lavorare in un foglio di calcolo, oppure <b>salva un backup</b> in File per conservarlo al sicuro.",
      "L'app conserva inoltre <b>una copia automatica al giorno per 7 giorni</b> sul dispositivo, ripristinabile con un tocco.",
      "Puoi <b>cifrare le esportazioni</b> con una password (Impostazioni › Sicurezza)."] },
    { i: "☁️", t: "Account e sincronizzazione", p: [
      "Accedi con la stessa e-mail e la stessa password su ogni dispositivo: ritrovi ovunque gli stessi conti, aggiornati automaticamente.",
      "<b>Resta connesso</b> evita di digitare di nuovo la password a ogni apertura; disattivalo per la massima discrezione.",
      "«Sincronizza ora» forza un aggiornamento; «Esci» rimuove i dati dal dispositivo (restano nel tuo account).",
      "L'app resta utilizzabile offline: tutto si sincronizza al ritorno della rete."] },
    { i: "🔒", t: "Sicurezza", p: [
      "<b>Blocco dell'app</b>: Impostazioni › Sicurezza › Blocco dell'app. Scegli Face ID / codice dell'iPhone, oppure un codice proprio dell'app da 4-8 cifre.",
      "<b>Crittografia end-to-end</b>: i tuoi dati vengono cifrati prima dell'invio. Solo la tua password (o il codice di recupero) li apre.",
      "<b>Password dimenticata?</b> Tocca «Password dimenticata?», scegli una nuova password tramite l'e-mail ricevuta, accedi di nuovo, poi inserisci il tuo <b>codice di recupero</b>: tutto viene ritrovato.",
      "Puoi cambiare la password o generare un nuovo codice di recupero in Impostazioni › Sicurezza › Il mio account."] },
    { i: "👥", t: "Condividere un conto", p: [
      "Un conto in comune (con il tuo partner, ad esempio) si condivide da <b>Impostazioni › Privacy e condivisione</b>. Gli altri tuoi conti restano privati.",
      "<b>1.</b> Tocca «Condividi un conto», scegli il conto e inserisci l'<b>indirizzo e-mail</b> della persona: deve avere un proprio account Rat d'Or.",
      "<b>2.</b> Viene mostrato un <b>codice di invito</b>. Daglielo con un mezzo diverso dall'e-mail (SMS, di persona): è ciò che permette di decifrare il conto.",
      "<b>3.</b> La persona tocca «Unisciti a una condivisione», inserisce il codice e il conto compare sul suo dispositivo.",
      "Potete entrambi aggiungere, modificare ed eliminare operazioni: le modifiche si sincronizzano tra voi. La condivisione resta cifrata end-to-end. Un'operazione aggiunta dall'altra persona porta il badge 👥 (solo per quelle create da questa versione).",
      "Per interrompere, tocca «Interrompi la condivisione» (o «Esci dalla condivisione» lato ospite): il conto resta a te, l'altra persona perde l'accesso e ne conserva una copia congelata. Un conto condiviso non può essere eliminato finché è condiviso."] },
    { i: "⚙️", t: "Preferenze e schermo", p: [
      "<b>Inizio del periodo</b>: il giorno del mese in cui inizia il tuo periodo.",
      "<b>Valuta</b>: € / $ / £ (cambia il simbolo, non converte gli importi).",
      "<b>Lingua</b>: francese, inglese, tedesco, italiano o spagnolo.",
      "<b>Schermo</b>: scegli iPhone, iPad, telefono o tablet Android (orizzontale) per un layout adatto al tuo schermo.",
      "Per aprire le Impostazioni in qualsiasi momento, <b>tocca il topo</b> in alto sullo schermo."] },
    { i: "📲", t: "Installare l'app", p: [
      "<b>iPhone / iPad:</b> apri il sito in Safari, tocca Condividi, poi «Aggiungi alla schermata Home».",
      "<b>Android:</b> apri il sito in Chrome, menu ⋮, poi «Installa app» o «Aggiungi a schermata Home».",
      "Poi apri sempre l'app dalla sua icona. Eliminare l'icona o svuotare i dati del browser cancella i dati del dispositivo: restano però nel tuo account."] },
    { i: "❓", t: "Domande frequenti", p: [
      "<b>L'app non mostra l'ultima versione.</b> Aspetta uno o due minuti, chiudila completamente e riaprila due volte.",
      "<b>I miei dati sono spariti dal dispositivo.</b> Accedi di nuovo: tornano dal tuo account.",
      "<b>Ho perso il codice di recupero.</b> Se sei ancora connesso o conosci la password: Impostazioni › Sicurezza › Nuovo codice di recupero.",
      "<b>Un importo ha il formato sbagliato.</b> Usa il punto o la virgola come separatore decimale."] }
  ]
};
