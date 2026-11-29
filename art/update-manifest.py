"""Rebuilds art/manifest.json from the files in this folder.
Run after adding, removing or replacing an image:  python update-manifest.py
The site only requests files listed in the manifest, so a missing image never causes an error."""
import json, os

here = os.path.dirname(os.path.abspath(__file__))
ok = {".svg", ".png", ".webp", ".jpg", ".jpeg"}
files = []
for d in ("tiles", "cards", "tokens", "board", "hero"):
    folder = os.path.join(here, d)
    if os.path.isdir(folder):
        files += [d + "/" + f for f in sorted(os.listdir(folder)) if os.path.splitext(f)[1].lower() in ok]
with open(os.path.join(here, "manifest.json"), "w", encoding="utf-8") as fh:
    json.dump({"files": files}, fh, indent=2)
    fh.write("\n")
print(len(files), "files listed")
