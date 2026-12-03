window.RAT_CONTENT = window.RAT_CONTENT || {};
window.RAT_CONTENT.de = {
  about: {
    intro: "Rat d'Or ist Ihr persönliches Kontobuch. Es entstand aus einer einfachen Idee: sein Geld auf einen Blick im Griff haben – ohne Werbung, ohne Datenverkauf und ohne Abhängigkeit von einer Bank. Sie behalten die Kontrolle über alles.",
    why: [
      ["Einfach", "Konten, Buchungen, Budgets, wiederkehrende Posten: das Wesentliche, klar dargestellt, für Telefon und Tablet gemacht."],
      ["Privat", "Ihre Zahlen gehören Ihnen. Keine Werbung, keine Tracking-Tools, kein Weiterverkauf."],
      ["Überall", "Dasselbe Konto auf iPhone, iPad und Android-Tablet. Die App funktioniert auch ohne Internetverbindung."]
    ],
    secTitle: "Sicherheit auf Bankniveau",
    sec: [
      ["🔐 Ende-zu-Ende-Verschlüsselung", "Bevor sie Ihr Gerät verlassen, wird jede Information verschlüsselt (AES-256, der von Banken genutzte Standard). Der Schlüssel entsteht auf Ihrem Gerät. Der Server erhält nur unlesbare Daten: Weder wir noch der Hoster können Ihre Konten lesen."],
      ["🔑 Ein Schlüssel, den nur Sie besitzen", "Der Schlüssel wird durch Ihr Passwort geschützt (verstärkt durch 250.000 Berechnungen, die Rate-Angriffe extrem verlangsamen) und durch einen persönlichen Wiederherstellungscode, der nur einmal bei der Kontoerstellung angezeigt wird."],
      ["👤 Ein Bereich pro Person", "Jeder Nutzer hat seinen eigenen Bereich, durch Serverregeln abgeschottet: Niemand kann den Bereich eines anderen öffnen. Ihre E-Mail-Adresse wird bei der Kontoerstellung bestätigt."],
      ["🔒 App-Sperre", "Face ID, iPhone-Code oder App-eigener Code: wird beim Öffnen der App abgefragt (wenn sie geschlossen war); die Rückkehr aus einer anderen App erfordert nichts."],
      ["📵 Kein Tracking", "Keine Werbung, keine Nutzungsstatistiken, kein Weiterverkauf. Ihre Daten bleiben zuerst auf Ihrem Gerät und funktionieren offline."],
      ["💾 Ihre Backups, Ihre Regeln", "Sie können Ihre Daten jederzeit exportieren und diese Exporte mit einem Passwort verschlüsseln."]
    ],
    secNote: "Wichtig: Da niemand außer Ihnen Ihre Daten lesen kann, kann sie auch niemand für Sie wiederherstellen. Bewahren Sie Ihren Wiederherstellungscode sicher auf: Ohne ihn und ohne Ihr Passwort sind die Online-Daten verloren.",
    host: "Hosting: Google Firebase (Europa). Verschlüsselung: Web Crypto (AES-GCM, PBKDF2).",
    ver: "Version"
  },
  tuto: [
    { i: "🚀", t: "Erste Schritte", p: [
      "<b>1.</b> Konto erstellen: Tippen Sie auf „Konto erstellen“, geben Sie E-Mail und Passwort (zweimal) ein und bestätigen Sie dann Ihre Adresse über den Link in der erhaltenen E-Mail.",
      "<b>2.</b> Notieren Sie den danach angezeigten <b>Wiederherstellungscode</b>: Er rettet Sie, falls Sie Ihr Passwort vergessen.",
      "<b>3.</b> Tippen Sie auf dem Startbildschirm auf „+ Konto hinzufügen“, um Ihr erstes Konto anzulegen (Giro, Spar…): Geben Sie einen Namen ein und tragen Sie den <b>aktuellen Kontostand</b> als Anfangssaldo ein.",
      "<b>4.</b> Mehr braucht es zum Start nicht! Erfassen Sie Ihre Buchungen danach nach und nach mit der runden <b>+</b>-Taste: <b>Sie müssen vergangene Monate nicht nachtragen</b>, der Anfangssaldo genügt.",
      "<b>Tipp:</b> Installieren Sie die App auf dem Home-Bildschirm (siehe „App installieren“ unten) und öffnen Sie sie immer über ihr Symbol."] },
    { i: "🏦", t: "Konten", p: [
      "Tippen Sie auf <b>„+ Konto hinzufügen“</b>: Geben Sie einen Namen ein, wählen Sie den Typ (Girokonto, Sparkonto, Karte, Bargeld, Geldanlage) und den Anfangssaldo.",
      "Für ein <b>Sparkonto</b> können Sie ein <b>Ziel bis 31.12.</b> festlegen: Die App berechnet den monatlich zurückzulegenden Betrag.",
      "<b>Ein Konto antippen</b> öffnet es: Details, Prognosen zum Zeitraumende, Buchungen und Diagramme. Erneut antippen, um zur Gesamtansicht zurückzukehren.",
      "Der <b>Gesamtsaldo</b> (oben rechts) addiert die Konten Ihrer Wahl: Tippen Sie darauf, um sie auszuwählen.",
      "Um ein Konto zu <b>bearbeiten oder zu löschen</b>, halten Sie seine Karte <b>lange gedrückt</b>."] },
    { i: "💶", t: "Buchungen", p: [
      "Mit der <b>+</b>-Taste fügen Sie eine Ausgabe oder Einnahme hinzu: Betrag, Beschreibung, Datum, Konto und Kategorie.",
      "Im Tab <b>Buchungen</b>: nach Wort suchen, nach Konto, Kategorie oder Zeitraum filtern.",
      "<b>Nach rechts wischen</b> = Buchung abgleichen (als auf Ihrem Kontoauszug gesehen markieren). Der „abgeglichene Saldo“ lässt sich mit Ihrer Bank vergleichen.",
      "<b>Nach links wischen</b> = löschen. <b>Langer Druck</b> = ausblenden oder wieder anzeigen (die Schaltfläche „Ausgeblendet“ holt sie zurück).",
      "Der Filter <b>„Nicht abgeglichen“</b> zeigt nur, was noch zu prüfen ist.",
      "Tippen Sie auf eine Buchung, um sie zu bearbeiten."] },
    { i: "⇄", t: "Überweisungen zwischen Konten", p: [
      "Auf dem Startbildschirm verschiebt <b>„⇄ Überweisung zwischen Konten“</b> Geld von einem Konto auf ein anderes: Eine einzige Eingabe erzeugt beide miteinander verknüpften Buchungen.",
      "Eine Überweisung zählt in Ihren Statistiken weder als Ausgabe noch als Einnahme, außer Sie ordnen sie einer Budgetkategorie zu: Ihr Abgang zählt dann als Ausgabe dieser Kategorie.",
      "Für eine sich wiederholende Überweisung (monatliches Sparen…) nutzen Sie <b>„⇄ Wiederkehrende Überweisung“</b> im Tab Wiederkehrend."] },
    { i: "🔁", t: "Wiederkehrende Buchungen", p: [
      "Gehalt, Miete, Abos: Erfassen Sie sie einmal im Tab <b>Wiederkehrend</b> (jeden Monat, jede Woche oder jedes Jahr).",
      "Vergangene Termine werden beim Öffnen der App <b>automatisch angelegt</b>. Kommende fließen in „Noch auszugeben“ und „Voraussichtlicher Saldo am Zeitraumende“ ein.",
      "Sie können einen wiederkehrenden Posten jederzeit ändern oder löschen, ohne das bereits Angelegte anzutasten."] },
    { i: "🎯", t: "Budgets und Kategorien", p: [
      "Tab <b>Budgets</b>: Legen Sie einen geplanten Betrag pro Kategorie und Konto fest. Er wird jeden Zeitraum fortgeführt; der „Ist-Wert“ wird automatisch berechnet.",
      "Eine Warnung zeigt an, wenn ein Budget sich seiner Grenze nähert oder sie überschreitet.",
      "<b>Eine Zeile nach links wischen</b> löscht ein Budget.",
      "Über das Menü <b>Kategorien</b> (unten im Tab) fügen Sie Kategorien hinzu oder entfernen sie."] },
    { i: "📊", t: "Übersicht und Diagramme", p: [
      "Der Startbildschirm fasst den Zeitraum zusammen: Einnahmen, Ausgaben, Saldo, Ausgaben nach Kategorie und Verlauf (nach Jahr oder Monat).",
      "Wechseln Sie den Zeitraum mit den Pfeilen der Zeitraumleiste (oben die Lasche ziehen, um sie anzuzeigen); tippen Sie auf den Monatsnamen, um Monat und Jahr zu wählen. Für einen freien Zeitraum (z. B. 5. Januar bis 20. Februar) gehen Sie zu Einstellungen › Einstellungen.",
      "Der <b>Starttag des Zeitraums</b> wird unter Einstellungen › Einstellungen festgelegt: Geben Sie Ihren Zahltag ein, damit Ihre Zeiträume zu Ihrem Budget passen."] },
    { i: "📥", t: "Import, Export und Backups", p: [
      "<b>Bank-CSV importieren</b> (Einstellungen › Speicher & Backups): Wählen Sie die Datei Ihrer Bank, die App erkennt die Spalten Datum, Beschreibung und Betrag. Sie können den <b>letzten Import rückgängig machen</b>.",
      "<b>Als CSV exportieren</b>, um in einer Tabellenkalkulation zu arbeiten, oder ein <b>Backup in „Dateien“ sichern</b>, um es sicher aufzubewahren.",
      "Die App bewahrt außerdem <b>eine automatische Kopie pro Tag über 7 Tage</b> auf dem Gerät auf, mit einem Tipp wiederherstellbar.",
      "Sie können <b>Ihre Exporte mit einem Passwort verschlüsseln</b> (Einstellungen › Sicherheit)."] },
    { i: "☁️", t: "Konto und Synchronisierung", p: [
      "Melden Sie sich auf jedem Gerät mit derselben E-Mail und demselben Passwort an: Sie finden überall dieselben, automatisch aktualisierten Konten.",
      "<b>Angemeldet bleiben</b> erspart das erneute Eintippen des Passworts bei jedem Start; deaktivieren Sie es für maximale Diskretion.",
      "„Jetzt synchronisieren“ erzwingt eine Aktualisierung; „Abmelden“ entfernt die Daten vom Gerät (sie bleiben in Ihrem Konto).",
      "Die App bleibt offline nutzbar: Alles wird synchronisiert, sobald das Netz zurück ist."] },
    { i: "🔒", t: "Sicherheit", p: [
      "<b>App-Sperre</b>: Einstellungen › Sicherheit › App-Sperre. Wählen Sie Face ID / iPhone-Code oder einen App-eigenen Code mit 4–8 Ziffern.",
      "<b>Ende-zu-Ende-Verschlüsselung</b>: Ihre Daten werden vor dem Senden verschlüsselt. Nur Ihr Passwort (oder Ihr Wiederherstellungscode) öffnet sie.",
      "<b>Passwort vergessen?</b> Tippen Sie auf „Passwort vergessen?“, wählen Sie über die erhaltene E-Mail ein neues Passwort, melden Sie sich erneut an und geben Sie dann Ihren <b>Wiederherstellungscode</b> ein: Alles ist wieder da.",
      "Passwort ändern oder einen neuen Wiederherstellungscode erzeugen können Sie unter Einstellungen › Sicherheit › Mein Konto."] },
    { i: "👥", t: "Ein Konto teilen", p: [
      "Ein gemeinsames Konto (z. B. mit Ihrem Partner) wird unter <b>Einstellungen › Datenschutz & Teilen</b> geteilt. Ihre anderen Konten bleiben privat.",
      "<b>1.</b> Tippen Sie auf „Konto teilen“, wählen Sie das Konto und geben Sie die <b>E-Mail-Adresse</b> der Person ein: Sie muss ein eigenes Rat-d'Or-Konto haben.",
      "<b>2.</b> Ein <b>Einladungscode</b> wird angezeigt. Geben Sie ihn auf anderem Weg als per E-Mail weiter (SMS, persönlich): Damit wird das Konto entschlüsselt.",
      "<b>3.</b> Die Person tippt auf „Einer Freigabe beitreten“, gibt den Code ein, und das Konto erscheint auf ihrem Gerät.",
      "Sie beide können Buchungen hinzufügen, ändern und löschen: Die Änderungen werden zwischen Ihnen synchronisiert. Die Freigabe bleibt Ende-zu-Ende-verschlüsselt. Eine von der anderen Person hinzugefügte Buchung trägt das Symbol 👥 (nur für seit dieser Version erstellte).",
      "Zum Beenden tippen Sie auf „Teilen beenden“ (bzw. „Freigabe verlassen“ auf Gastseite): Das Konto bleibt bei Ihnen, die andere Person verliert den Zugriff und behält eine eingefrorene Kopie. Ein geteiltes Konto kann nicht gelöscht werden, solange es geteilt ist."] },
    { i: "⚙️", t: "Einstellungen und Anzeige", p: [
      "<b>Zeitraumbeginn</b>: der Tag des Monats, an dem Ihr Zeitraum beginnt.",
      "<b>Währung</b>: € / $ / £ (ändert das Symbol, rechnet keine Beträge um).",
      "<b>Sprache</b>: Französisch, Englisch, Deutsch, Italienisch oder Spanisch.",
      "<b>Anzeige</b>: Wählen Sie iPhone, iPad, Android-Telefon oder -Tablet (Querformat) für ein zu Ihrem Bildschirm passendes Layout.",
      "Um die Einstellungen jederzeit zu öffnen, <b>tippen Sie auf die Ratte</b> oben auf dem Bildschirm."] },
    { i: "📲", t: "App installieren", p: [
      "<b>iPhone / iPad:</b> Öffnen Sie die Seite in Safari, tippen Sie auf Teilen, dann auf „Zum Home-Bildschirm“.",
      "<b>Android:</b> Öffnen Sie die Seite in Chrome, Menü ⋮, dann „App installieren“ oder „Zum Startbildschirm hinzufügen“.",
      "Öffnen Sie die App danach immer über ihr Symbol. Das Löschen des Symbols oder der Browserdaten löscht die Gerätedaten: Sie bleiben aber in Ihrem Konto."] },
    { i: "❓", t: "Häufige Fragen", p: [
      "<b>Die App zeigt nicht die neueste Version.</b> Warten Sie ein bis zwei Minuten, schließen Sie sie vollständig und öffnen Sie sie zweimal neu.",
      "<b>Meine Daten sind vom Gerät verschwunden.</b> Melden Sie sich erneut an: Sie kommen aus Ihrem Konto zurück.",
      "<b>Ich habe meinen Wiederherstellungscode verloren.</b> Wenn Sie noch angemeldet sind oder Ihr Passwort kennen: Einstellungen › Sicherheit › Neuer Wiederherstellungscode.",
      "<b>Ein Betrag hat das falsche Format.</b> Verwenden Sie Punkt oder Komma als Dezimaltrennzeichen."] }
  ]
};
