window.RAT_CONTENT = window.RAT_CONTENT || {};
window.RAT_CONTENT.en = {
  about: {
    intro: "Rat d'Or is your personal account book. It grew from a simple idea: follow your money at a glance, with no ads, no reselling of your data and no dependence on a bank. You stay in control of everything.",
    why: [
      ["Simple", "Accounts, transactions, budgets, recurring items: the essentials, clearly presented, designed for phone and tablet."],
      ["Private", "Your figures belong to you. No ads, no tracking tools, no resale."],
      ["Everywhere", "The same account on iPhone, iPad and Android tablet. The app also works without an internet connection."]
    ],
    secTitle: "Bank-grade security",
    sec: [
      ["🔐 End-to-end encryption", "Before leaving your device, every piece of data is encrypted (AES-256, the standard banks use). The encryption key is created on your device. The server only receives unreadable data: neither we nor the host can read your accounts."],
      ["🔑 A key only you hold", "The key is protected by your password (hardened by 250,000 computations, which makes guessing attacks extremely slow) and by a personal recovery code, shown only once when the account is created."],
      ["👤 One space per person", "Each user has their own space, locked by server rules: nobody can open someone else's space. Your email address is verified when the account is created."],
      ["🔒 App lock", "Face ID, iPhone passcode or an app-specific code: asked when the app is opened (if it was closed); coming back from another app needs nothing."],
      ["📵 No tracking", "No ads, no usage statistics, no resale. Your data stays on your device first and works offline."],
      ["💾 Your backups, your rules", "You can export your data at any time and encrypt those exports with a password."]
    ],
    secNote: "Important: since nobody but you can read your data, nobody can recover it for you. Keep your recovery code somewhere safe: without it and without your password, the online data is lost.",
    host: "Hosting: Google Firebase (Europe). Encryption: Web Crypto (AES-GCM, PBKDF2).",
    ver: "Version"
  },
  tuto: [
    { i: "🚀", t: "Getting started", p: [
      "<b>1.</b> Create your account: tap “Create an account”, enter your email and password (twice), then verify your address by tapping the link you receive by email.",
      "<b>2.</b> Write down the <b>recovery code</b> shown next: it will save you if you forget your password.",
      "<b>3.</b> On the home screen, tap “+ Add an account” to create your first account (current, savings…): give it a name and enter its <b>current balance</b> as the opening balance.",
      "<b>4.</b> That's all you need to start! Then add your transactions as you go with the round <b>+</b> button: <b>there is no need to re-enter past months</b>, the opening balance is enough.",
      "<b>Tip:</b> install the app on your home screen (see “Install the app” below) and always open it from its icon."] },
    { i: "🏦", t: "Accounts", p: [
      "Tap <b>“+ Add an account”</b>: give it a name, choose the type (current account, savings, card, cash, investment) and the opening balance.",
      "For a <b>savings</b> account you can set a <b>goal for 31/12</b>: the app works out the monthly amount to put aside.",
      "<b>Tapping an account card</b> opens it: its details, end-of-period forecasts, transactions and charts. Tap again to return to the overall view.",
      "The <b>total balance</b> (top right) adds up the accounts of your choice: tap it to tick the ones to include.",
      "To <b>edit or delete</b> an account, <b>long-press</b> its card."] },
    { i: "💶", t: "Transactions", p: [
      "The <b>+</b> button adds an expense or an income: amount, description, date, account and category.",
      "In the <b>Transactions</b> tab: search by word, filter by account, category or period.",
      "<b>Swipe right</b> = reconcile the transaction (mark it as seen on your bank statement). The “reconciled balance” can be compared with your bank.",
      "<b>Swipe left</b> = delete. <b>Long press</b> = hide or show again (the “Hidden” button brings them back).",
      "The <b>“Unreconciled”</b> filter shows only what is left to check.",
      "Tap a transaction to edit it."] },
    { i: "⇄", t: "Transfers between accounts", p: [
      "From the home screen, <b>“⇄ Transfer between accounts”</b> moves money from one account to another: a single entry creates both transactions, linked together.",
      "A transfer counts neither as an expense nor as an income in your statistics, unless you attach it to a budget category: its outflow then counts as an expense of that category.",
      "For a transfer that repeats (monthly savings…), use <b>“⇄ Recurring transfer”</b> in the Recurring tab."] },
    { i: "🔁", t: "Recurring transactions", p: [
      "Salary, rent, subscriptions: enter them once in the <b>Recurring</b> tab (every month, week or year).",
      "Past occurrences are <b>created automatically</b> when you open the app. Upcoming ones feed the “left to spend” and “projected balance at period end” figures.",
      "You can edit or delete a recurring item at any time without touching what has already been created."] },
    { i: "🎯", t: "Budgets and categories", p: [
      "<b>Budgets</b> tab: set a planned amount per category and per account. It is renewed every period; the “actual” figure is calculated automatically.",
      "An alert warns you when a budget approaches its limit or exceeds it.",
      "<b>Swiping a row to the left</b> deletes a budget.",
      "The <b>Categories</b> menu (at the bottom of the tab) lets you add or remove categories."] },
    { i: "📊", t: "Overview and charts", p: [
      "The home screen summarises the period: income, expenses, balance, expenses by category and trend (by year or by month).",
      "Change period with the arrows of the period bar (pull the tab at the top to show it); tap the month name to pick a month and year. For a custom period (e.g. 5 January to 20 February), go to Settings › Preferences.",
      "The <b>period start day</b> is set in Settings › Preferences: enter your payday so your periods match your budget."] },
    { i: "📥", t: "Import, export and backups", p: [
      "<b>Import a bank CSV</b> (Settings › Storage & backups): choose your bank's file, the app recognises the date, description and amount columns. You can <b>undo the last import</b>.",
      "<b>Export to CSV</b> to work in a spreadsheet, or <b>save a backup</b> to Files to keep it safe.",
      "The app also keeps <b>one automatic copy per day for 7 days</b> on the device, restorable in one tap.",
      "You can <b>encrypt your exports</b> with a password (Settings › Security)."] },
    { i: "☁️", t: "Account and sync", p: [
      "Sign in with the same email and password on each device: you get the same accounts everywhere, updated automatically.",
      "<b>Stay signed in</b> avoids retyping the password at every launch; untick it for maximum discretion.",
      "“Sync now” forces an update; “Sign out” removes the data from the device (it stays in your account).",
      "The app stays usable offline: everything syncs when the network returns."] },
    { i: "🔒", t: "Security", p: [
      "<b>App lock</b>: Settings › Security › App lock. Choose Face ID / iPhone passcode, or an app-specific 4-8 digit code.",
      "<b>End-to-end encryption</b>: your data is encrypted before being sent. Only your password (or your recovery code) opens it.",
      "<b>Forgot your password?</b> Tap “Forgot your password?”, choose a new password through the email you receive, sign in again, then enter your <b>recovery code</b>: everything is restored.",
      "You can change your password or generate a new recovery code in Settings › Security › My account."] },
    { i: "👥", t: "Sharing an account", p: [
      "A joint account (with your partner, for example) is shared from <b>Settings › Privacy & sharing</b>. Your other accounts stay private.",
      "<b>1.</b> Tap “Share an account”, choose the account and enter the person's <b>email address</b>: they must have their own Rat d'Or account.",
      "<b>2.</b> An <b>invitation code</b> is shown. Give it to them by a means other than email (text message, in person): it is what lets them decrypt the account.",
      "<b>3.</b> They tap “Join a share”, enter the code, and the account appears on their device.",
      "You can both add, edit and delete transactions: changes sync between you. The share stays end-to-end encrypted. A transaction added by the other person shows a 👥 badge (only for those created since this version).",
      "To stop, tap “Stop sharing” (or “Leave the share” on the guest side): the account stays with you, the other person loses access and keeps a frozen copy. A shared account cannot be deleted while it is shared."] },
    { i: "⚙️", t: "Preferences and display", p: [
      "<b>Period start</b>: the day of the month your period begins.",
      "<b>Currency</b>: € / $ / £ (changes the symbol, does not convert amounts).",
      "<b>Language</b>: French, English, German, Italian or Spanish.",
      "<b>Display</b>: choose iPhone, iPad, Android phone or tablet (landscape) for a layout suited to your screen.",
      "To open Settings at any time, <b>tap the rat</b> at the top of the screen."] },
    { i: "📲", t: "Install the app", p: [
      "<b>iPhone / iPad:</b> open the site in Safari, tap Share, then “Add to Home Screen”.",
      "<b>Android:</b> open the site in Chrome, ⋮ menu, then “Install app” or “Add to Home screen”.",
      "Then always open the app from its icon. Deleting the icon or clearing browser data erases the device's data: it stays in your account, though."] },
    { i: "❓", t: "FAQ", p: [
      "<b>The app doesn't show the latest version.</b> Wait a minute or two, close it completely and reopen it twice.",
      "<b>My data disappeared from the device.</b> Sign in again: it comes back from your account.",
      "<b>I lost my recovery code.</b> If you are still signed in or know your password: Settings › Security › New recovery code.",
      "<b>An amount is in the wrong format.</b> Use a dot or a comma as the decimal separator."] }
  ]
};
