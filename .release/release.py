#!/usr/bin/env python3
"""Deux versions du site (GitHub Pages) :
   racine du dépôt  = version PUBLIQUE (utilisateurs)
   dossier beta/    = version BÊTA (développeur)
Usage (depuis la racine d'une copie de la branche main) :
   python3 .release/release.py beta  <dossier-source>   reconstruit beta/ à partir du dossier source (arbre de travail)
   python3 .release/release.py public                  copie beta/ vers la racine (publication pour tous)
"""
import sys, os, shutil, json, re, subprocess
from PIL import Image, ImageDraw, ImageFont
ROOT = os.getcwd(); BETA = os.path.join(ROOT, "beta"); PUB = os.path.join(BETA, ".pub")
SPECIAL = ["manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png"]
KEEP_ROOT = {".git", "beta", "video", "lecteur", ".release", ".github", "README.md", ".nojekyll", "CNAME", "robots.txt", "sitemap.xml"}

def files_of(d):
    out = []
    for base, dirs, fs in os.walk(d):
        dirs[:] = [x for x in dirs if x not in (".git", ".release", ".pub", "node_modules", "beta", "video", "lecteur")]
        for f in fs: out.append(os.path.relpath(os.path.join(base, f), d))
    return sorted(out)

def badge(src, dst):
    im = Image.open(src).convert("RGBA"); w, h = im.size
    d = ImageDraw.Draw(im); bh = int(h * .22)
    d.rectangle([0, h - bh, w, h], fill=(217, 130, 43, 255))
    try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", int(bh * .62))
    except Exception: font = ImageFont.load_default()
    t = "BÊTA"; tw = d.textlength(t, font=font)
    d.text(((w - tw) / 2, h - bh + bh * .14), t, fill="white", font=font)
    im.save(dst)

def build_beta(src):
    os.makedirs(BETA, exist_ok=True); os.makedirs(PUB, exist_ok=True)
    for f in files_of(BETA):                       # on repart d'une base propre (sauf .pub, recréé plus bas)
        if not f.startswith(".pub"): os.remove(os.path.join(BETA, f))
    for f in files_of(src):
        dst = os.path.join(BETA, f); os.makedirs(os.path.dirname(dst) or BETA, exist_ok=True)
        shutil.copy2(os.path.join(src, f), dst)
    for f in SPECIAL: shutil.copy2(os.path.join(src, f), os.path.join(PUB, f))   # originaux publics
    m = json.load(open(os.path.join(src, "manifest.webmanifest")))
    m.update({"name": "Rat d'Or Bêta", "short_name": "Rat d'Or β", "id": "/Comptes/beta/", "start_url": "./index.html", "scope": "./"})
    json.dump(m, open(os.path.join(BETA, "manifest.webmanifest"), "w"), indent=2, ensure_ascii=False)
    for f in ("icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png"): badge(os.path.join(src, f), os.path.join(BETA, f))
    s = open(os.path.join(BETA, "sw.js")).read().replace('const CACHE = "comptes-', 'const CACHE = "comptes-beta-')
    open(os.path.join(BETA, "sw.js"), "w").write(s)
    h = open(os.path.join(BETA, "index.html")).read()
    h = h.replace("<title>Rat d'Or : carnet de comptes et budget personnel</title>", "<title>Rat d'Or Bêta</title>").replace('apple-mobile-web-app-title" content="Rat d\'Or"', 'apple-mobile-web-app-title" content="Rat d\'Or β"')
    open(os.path.join(BETA, "index.html"), "w").write(h)
    os.makedirs(os.path.join(ROOT, ".release"), exist_ok=True)
    shutil.copy2(os.path.abspath(__file__), os.path.join(ROOT, ".release", "release.py")) if os.path.abspath(__file__) != os.path.join(ROOT, ".release", "release.py") else None
    print("beta reconstruite :", len(files_of(BETA)), "fichiers")

def promote():
    if not os.path.isdir(BETA): sys.exit("pas de dossier beta/")
    pub_files = {f for f in files_of(BETA) if not f.startswith(".pub")}
    for f in sorted(pub_files):
        if f in SPECIAL: continue
        dst = os.path.join(ROOT, f); os.makedirs(os.path.dirname(dst) or ROOT, exist_ok=True)
        shutil.copy2(os.path.join(BETA, f), dst)
    for f in SPECIAL: shutil.copy2(os.path.join(PUB, f), os.path.join(ROOT, f))
    s = open(os.path.join(ROOT, "sw.js")).read().replace('const CACHE = "comptes-beta-', 'const CACHE = "comptes-')
    open(os.path.join(ROOT, "sw.js"), "w").write(s)
    h = open(os.path.join(ROOT, "index.html")).read().replace("<title>Rat d'Or Bêta</title>", "<title>Rat d'Or : carnet de comptes et budget personnel</title>").replace('content="Rat d\'Or β"', 'content="Rat d\'Or"')
    open(os.path.join(ROOT, "index.html"), "w").write(h)
    for f in files_of(ROOT):                       # fichiers supprimés en bêta : supprimés en public
        top = f.split(os.sep)[0]
        if top in KEEP_ROOT or f in pub_files or f in SPECIAL: continue
        os.remove(os.path.join(ROOT, f))
    print("version publique mise à jour depuis beta/")

if __name__ == "__main__":
    c = sys.argv[1] if len(sys.argv) > 1 else ""
    if c == "beta" and len(sys.argv) > 2: build_beta(os.path.abspath(sys.argv[2]))
    elif c == "public": promote()
    else: sys.exit(__doc__)
