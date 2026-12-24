/* Envoi d'un e-mail par la boîte contact@rat-dor.fr (OVH), connexion chiffrée dès le départ */
const enc = new TextEncoder(), dec = new TextDecoder(), DE = "contact@rat-dor.fr";
const b64 = s => btoa(String.fromCharCode(...enc.encode(s)));
export function message(email, code, date = new Date()) {
  const c = code.slice(0, 3) + " " + code.slice(3), F = "font-family:system-ui,Arial,sans-serif;color:#16302a";
  const texte = `Bonjour,\n\nVous avez oublié votre mot de passe ? Voici votre code : ${c}\n\nSaisissez-le dans l'appli. Il est valable 10 minutes et ne sert qu'une fois.\nNe le donnez à personne : nous ne vous le demanderons jamais.\n\nVous n'avez rien demandé ? Ignorez cet e-mail, votre mot de passe ne change pas.\n\nRat d'Or\nhttps://rat-dor.fr\n`;
  const html = `<!DOCTYPE html><html lang="fr"><body style="margin:0;background:#eef3f1;padding:24px 12px"><div style="max-width:460px;margin:auto;background:#fff;border-radius:16px;padding:24px;font-size:16px;line-height:1.5;${F}"><p style="margin:0 0 16px"><img src="https://rat-dor.fr/icon-192.png" width="48" height="48" alt="" style="border-radius:12px;vertical-align:middle"> &nbsp;<b style="font-size:18px">Rat d'Or</b></p><p>Bonjour,</p><p>Vous avez oublié votre mot de passe ? Voici votre code :</p><p style="font-size:36px;font-weight:700;letter-spacing:3px;text-align:center;background:#e1f2ed;color:#00614f;border-radius:12px;padding:14px;margin:18px 0">${c}</p><p>Saisissez-le dans l'appli. Il est valable <b>10 minutes</b> et ne sert qu'une fois.</p><p>Ne le donnez à personne : nous ne vous le demanderons jamais.</p><p style="color:#5d7770;font-size:14px">Vous n'avez rien demandé ? Ignorez cet e-mail, votre mot de passe ne change pas.</p></div></body></html>`;
  const lim = "rd" + crypto.randomUUID().replace(/-/g, ""), part = (t, s) => `--${lim}\r\nContent-Type: text/${t}; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(s).replace(/.{76}/g, "$&\r\n")}\r\n`;
  return [`From: "Rat d'Or" <${DE}>`, `To: <${email}>`, `Subject: =?utf-8?B?${b64(code + " est votre code Rat d'Or")}?=`, `Date: ${date.toUTCString().replace("GMT", "+0000")}`, `Message-ID: <${crypto.randomUUID()}@rat-dor.fr>`, "Auto-Submitted: auto-generated", "MIME-Version: 1.0", `Content-Type: multipart/alternative; boundary="${lim}"`].join("\r\n") + "\r\n\r\n" + part("plain", texte) + part("html", html) + `--${lim}--\r\n`;
}
// Sans code : vérifie seulement que la boîte accepte la connexion, rien n'est envoyé
export async function envoyerMail(env, email, code) {
  const connect = env.CONNECT || (await import("cloudflare:sockets")).connect;      // CONNECT : seulement pour les essais
  const s = connect({ hostname: env.SMTP_SERVEUR, port: 465 }, { secureTransport: "on", allowHalfOpen: false }), r = s.readable.getReader(), w = s.writable.getWriter();
  let reste = "", arret; const limite = new Promise((_, non) => { arret = setTimeout(() => non(new Error("SMTP : délai dépassé")), 20000); });
  const lire = async attendu => {
    for (;;) {
      const m = /^(?:\d{3}-[^\n]*\n)*(\d{3})(?: [^\n]*)?\r?\n/.exec(reste);
      if (m) { reste = reste.slice(m[0].length); if (m[1] !== attendu) throw new Error("SMTP : réponse " + m[1] + " au lieu de " + attendu); return; }
      const { value, done } = await r.read(); if (done) throw new Error("SMTP : connexion coupée"); reste += dec.decode(value);
    }
  };
  const dit = async (l, attendu) => { await w.write(enc.encode(l + "\r\n")); await lire(attendu); };
  try {
    await Promise.race([limite, (async () => {
      await lire("220"); await dit("EHLO rat-dor.fr", "250");
      await dit("AUTH LOGIN", "334"); await dit(b64(DE), "334"); await dit(b64(env.SMTP_MOTDEPASSE), "235");
      if (!code) { await w.write(enc.encode("QUIT\r\n")); return; }
      await dit(`MAIL FROM:<${DE}>`, "250"); await dit(`RCPT TO:<${email}>`, "250"); await dit("DATA", "354");
      await dit(message(email, code).replace(/^\./gm, "..") + ".", "250"); await w.write(enc.encode("QUIT\r\n"));
    })()]);
  } finally { clearTimeout(arret); try { await s.close(); } catch (e) {} }
}
