#!/usr/bin/env python3
"""
localize-google-fonts.py — download Google Fonts woff2 (latin) and emit a local fonts.css.

Why: the sandbox headless-Chrome render box has NO internet and only system fonts. Any web font
referenced by name renders as a wrong fallback (or tofu). Embed @font-face with local woff2 instead.

Usage:
  HTTPS_PROXY=http://127.0.0.1:3128 python3 localize-google-fonts.py \
    --css "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap" \
    --out ./assets/fonts

Then in your composition: @import './assets/fonts/fonts.css';
And gate __ready on document.fonts.ready.
"""
import os, re, sys, argparse, requests

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--css", required=True, help="Google Fonts CSS2 URL")
    ap.add_argument("--out", default="./fonts", help="output dir")
    ap.add_argument("--subset", default="latin", help="subset comment to keep (default latin; latin-ext excluded)")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    # env proxy is honored by requests automatically
    css = requests.get(a.css, headers=UA, timeout=40).text
    blocks = re.split(r"(?=/\*)", css)  # GF prefixes each @font-face with a /* subset */ comment
    faces, idx = [], 0
    for b in blocks:
        if "@font-face" not in b:
            continue
        head = b.split("*/")[0].lower()
        if a.subset not in head:
            continue
        if a.subset == "latin" and "latin-ext" in head:  # avoid grabbing the heavier ext subset
            continue
        m = re.search(r"url\((https://[^)]+\.woff2)\)", b)
        fam = re.search(r"font-family:\s*'([^']+)'", b)
        wgt = re.search(r"font-weight:\s*([0-9]+)", b)
        if not (m and fam):
            continue
        idx += 1
        fn = f"{fam.group(1).replace(' ', '')}-{wgt.group(1) if wgt else 'x'}-{idx}.woff2"
        try:
            data = requests.get(m.group(1), headers=UA, timeout=40).content
            open(os.path.join(a.out, fn), "wb").write(data)
            faces.append(b.replace(m.group(1), "./" + fn))
            print(f"OK  {fn}  ({len(data)} bytes)")
        except Exception as e:
            print(f"ERR {fn}: {e}", file=sys.stderr)
    open(os.path.join(a.out, "fonts.css"), "w").write("\n".join(faces))
    print(f"--- wrote {len(faces)} @font-face -> {a.out}/fonts.css")
    if not faces:
        print("WARNING: 0 faces. Check the CSS URL / UA / proxy.", file=sys.stderr); sys.exit(1)

if __name__ == "__main__":
    main()
