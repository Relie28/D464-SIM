"""Packs the whole app into one page: dist/index.html.

Usage:   python3 tools/build.py

Browsers don't let a page opened by double-clicking load JavaScript modules or
JSON files. The built page carries everything inside it, so it opens anywhere.
Run this again after any change. Never edit dist/index.html by hand.

How it works:
  1. follows the imports from js/main.js to put every module in order
  2. removes the import and export lines and joins the modules together
  3. joins the stylesheets listed in css/index.css
  4. adds every JSON file in data/

Joined modules share one space, so two files can't use the same name for a
top-level function or constant. The build stops and tells you if they do.
"""
import json
import re
from pathlib import Path

PROJECT = Path(__file__).resolve().parent.parent
OUTPUT = PROJECT / "dist" / "index.html"

IMPORT = re.compile(r"^import\s+(?:[^;]*?\sfrom\s+)?'([^']+)';\n", re.MULTILINE)
EXPORT_FROM = re.compile(r"^export\s+\*\s+from\s+'([^']+)';\n", re.MULTILINE)
EXPORT = re.compile(r"^export\s+(?=(?:async\s+)?(?:const|let|function)\b)", re.MULTILINE)
TOP_LEVEL_NAME = re.compile(r"^(?:async\s+)?(?:const|let|function)\s+(\w+)", re.MULTILINE)
CSS_IMPORT = re.compile(r"@import '([^']+)';")


def collect_modules(path, ordered, visited):
    """Adds a module to the list after everything it imports."""
    if path in visited:
        return
    visited.add(path)
    source = path.read_text(encoding="utf-8")
    for imported in IMPORT.findall(source) + EXPORT_FROM.findall(source):
        collect_modules((path.parent / imported).resolve(), ordered, visited)
    ordered.append(path)


def build_script():
    modules = []
    collect_modules((PROJECT / "js" / "main.js").resolve(), modules, set())

    owners = {}
    parts = []
    for path in modules:
        source = path.read_text(encoding="utf-8")
        source = EXPORT.sub("", EXPORT_FROM.sub("", IMPORT.sub("", source)))
        name = path.relative_to(PROJECT.resolve())
        for item in TOP_LEVEL_NAME.findall(source):
            if item in owners:
                raise SystemExit(f"Both {owners[item]} and {name} use the name '{item}'. Rename one of them.")
            owners[item] = name
        parts.append(f"/* ===== {name.as_posix()} ===== */\n{source.strip()}\n")
    return "\n".join(parts)


def build_styles():
    folder = PROJECT / "css"
    files = CSS_IMPORT.findall((folder / "index.css").read_text(encoding="utf-8"))
    return "\n".join((folder / file).read_text(encoding="utf-8") for file in files)


def build_data():
    """Returns every JSON file as one object, such as {"terms/supply-chain": [...]}."""
    folder = PROJECT / "data"
    files = {
        path.relative_to(folder).with_suffix("").as_posix(): json.loads(path.read_text(encoding="utf-8"))
        for path in sorted(folder.rglob("*.json"))
    }
    text = json.dumps(files, ensure_ascii=False, separators=(",", ":"))
    return text.replace("</", "<\\/")  # So the data can't end the script tag early.


def replace_once(page, old, new):
    if page.count(old) != 1:
        raise SystemExit(f"index.html should contain this line exactly once: {old}")
    return page.replace(old, new)


def main():
    page = (PROJECT / "index.html").read_text(encoding="utf-8")
    page = replace_once(
        page,
        '<link rel="stylesheet" href="css/index.css" />',
        f"<style>\n{build_styles()}</style>",
    )
    page = replace_once(
        page,
        '<script type="module" src="js/main.js"></script>',
        f"<script>\nglobalThis.OPS_SIM_DATA = {build_data()};\n</script>\n"
        f'        <script type="module">\n{build_script()}</script>',
    )
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_text(page, encoding="utf-8")
    print(f"Built {OUTPUT.relative_to(PROJECT)} ({len(page.encode()) // 1024} KB)")


if __name__ == "__main__":
    main()
