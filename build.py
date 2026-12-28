"""Baut aus src/ die eigenständige Datei Lichtplanung.html (python build.py)."""
from pathlib import Path

root = Path(__file__).parent
src = root / "src"
read = lambda p: (src / p).read_text(encoding="utf-8")

html = read("index.html")
version = (root / "VERSION").read_text(encoding="utf-8").strip()
app = f"const VERSION = {version!r};\n" + read("light.js") + "\n" + read("walls.js") + "\n" + read("ceiling.js") + "\n" + read("view3d.js") + "\n" + read("app.js")
assert "</script" not in app, "</script im JavaScript würde die Seite zerreißen"
for mark, text in {
    "/*__CSS__*/": read("app.css"),
    "/*__PDF__*/": read("vendor/pdf.min.js"),
    "/*__PDFWORKER__*/": read("vendor/pdf.worker.min.js"),
    "/*__APP__*/": app,
}.items():
    assert html.count(mark) == 1, mark
    html = html.replace(mark, text)

out = root / "Lichtplanung.html"
out.write_text(html, encoding="utf-8", newline="\n")
print(f"Version {version}: {out} ({out.stat().st_size / 1e6:.2f} MB)")
