#!/usr/bin/env python3
"""Write gallery/index.html: the latest benchmark run beside the baseline, with your ratings.

Usage:
    python3 scripts/gallery.py [--gallery <folder>]

A run is a folder runs/<date>/ holding <app>/<screen>/ with its shots; the run whose name ends in -baseline is the
baseline, and the newest of the others is the latest. A shot is <theme>-<width>.png, or the name check_ui.mjs gives it,
<page>-filled-<theme>-<width>.png. A run may also hold sameness/<product>/, the three overview screens of the sameness
test, which the page shows side by side.

Ratings come from ratings.md: a "## Run `<name>`" heading, then a table with the columns App, Screen, Hierarchy,
Finish, Clarity, Distinctiveness. A screen counts as good when all four are 8 or more.

Standard library only. Python 3.8 or newer. Exit 0: written. Exit 2: no run to show.
"""
import argparse
import html
import json
import re
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
VIEWS = (("light", 1440), ("dark", 1440), ("light", 390))
CRITERIA = ("hierarchy", "finish", "clarity", "distinctiveness")
APPS = {"skill-builder": "A", "ledgerline": "B"}
SCREENS_TO_RATE = 26
GOOD = 8


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def read_ratings(path):
    """{(run, app letter, screen slug): {criterion: number}} for the rows that hold at least one rating."""
    found, run, header = {}, None, None
    text = path.read_text(encoding="utf-8") if path.is_file() else ""
    for line in text.splitlines():
        heading = re.match(r"##\s+Run\s+`([^`]+)`", line)
        if heading:
            run, header = heading.group(1), None
        elif not line.strip().startswith("|"):
            header = None
        else:
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if header is None:
                header = [c.lower() for c in cells]
                continue
            row = dict(zip(header, cells))
            scores = {c: float(row[c]) for c in CRITERIA if re.fullmatch(r"\d+(\.\d+)?", row.get(c, ""))}
            if run and scores:
                found[(run, row.get("app", ""), slug(row.get("screen", "")))] = scores
    return found


def screens_of(run):
    """{(app folder, screen folder): folder} of a run."""
    return {(d.parent.name, d.name): d for d in sorted(run.glob("*/*")) if d.is_dir() and d.parent.name != "sameness"}


def shot(folder, theme, width):
    if folder is None:
        return None
    for pattern in (f"{theme}-{width}.png", f"*-filled-{theme}-{width}.png", f"*-screen-{theme}-{width}.png"):
        match = sorted(folder.glob(pattern))
        if match:
            return match[0]
    return None


def rating_key(run, app, screen, folder):
    """How a screen is named in ratings.md: by its result.json when it has one, else by its folders."""
    record = {}
    if folder and (folder / "result.json").is_file():
        try:
            record = json.loads((folder / "result.json").read_text(encoding="utf-8"))
        except ValueError:
            pass
    return (run, str(record.get("app") or APPS.get(app, app)), slug(str(record.get("screen") or screen)))


def is_good(scores):
    return bool(scores) and all(scores.get(c, 0) >= GOOD for c in CRITERIA)


def rating_line(scores):
    if not scores:
        return "Not rated"
    parts = ", ".join(f"{c} {scores[c]:g}" for c in CRITERIA if c in scores)
    return f"{'Good' if is_good(scores) else 'Rated'}: {parts}"


def figure(gallery, path, caption, missing):
    if path is None:
        return f'<figure class="none"><p>{html.escape(missing)}</p><figcaption>{html.escape(caption)}</figcaption></figure>'
    source = quote(path.relative_to(gallery).as_posix())
    return (f'<figure><a href="{source}"><img src="{source}" alt="{html.escape(caption)}" loading="lazy"></a>'
            f"<figcaption>{html.escape(caption)}</figcaption></figure>")


STYLE = """body{font:15px/1.5 system-ui,sans-serif;margin:32px;color:#1c1c1f;background:#f6f6f4}
h1{font-size:22px}h2{font-size:17px;margin:40px 0 8px}p{margin:4px 0}
.row{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;margin-top:12px}
figure{margin:0;flex:1 1 420px;min-width:0}figure.phone{flex:0 1 200px}
img{display:block;width:100%;border:1px solid #d8d8d4;border-radius:6px;background:#fff}
figure.none p{border:1px dashed #b8b8b2;border-radius:6px;padding:40px 16px;text-align:center;color:#6b6b66}
figcaption{font-size:13px;color:#6b6b66;margin-top:4px}"""


def page(gallery):
    runs = sorted((d for d in (gallery / "runs").glob("*") if d.is_dir()), key=lambda d: d.name)
    if not runs:
        return None
    baseline = next((r for r in runs if r.name.endswith("-baseline")), None)
    latest = next((r for r in reversed(runs) if not r.name.endswith("-baseline")), None)
    ratings = read_ratings(gallery / "ratings.md")
    before = screens_of(baseline) if baseline else {}
    after = screens_of(latest) if latest else {}

    good, sections = 0, []
    for app, screen in sorted(set(before) | set(after)):
        sides = []
        for label, run, folder in (("Baseline", baseline, before.get((app, screen))), ("Latest", latest, after.get((app, screen)))):
            scores = ratings.get(rating_key(run.name, app, screen, folder)) if run and folder else None
            if label == "Latest":
                good += is_good(scores)
            sides.append((label, run, folder, scores))
        body = [f"<h2>{html.escape(app)} / {html.escape(screen)}</h2>"]
        for label, run, folder, scores in sides:
            if run and folder:
                body.append(f"<p>{label}, {html.escape(run.name)}. {html.escape(rating_line(scores))}</p>")
        for theme, width in VIEWS:
            cells = []
            for label, run, folder, _ in sides:
                missing = "No run yet" if run is None else "Not built in this run" if folder is None else "No shot"
                cell = figure(gallery, shot(folder, theme, width), f"{label}: {theme} at {width}", missing)
                cells.append(cell.replace("<figure", '<figure class="phone"', 1) if width < 600 and "<img" in cell else cell)
            body.append(f'<div class="row">{"".join(cells)}</div>')
        sections.append("<section>" + "".join(body) + "</section>")

    if latest and (latest / "sameness").is_dir():
        cells = [figure(gallery, shot(d, "light", 1440), d.name, "No shot") for d in sorted((latest / "sameness").iterdir()) if d.is_dir()]
        sections.append(f'<section><h2>Sameness: do any two look like the same product?</h2><div class="row">{"".join(cells)}</div></section>')

    names = f"Baseline: {baseline.name if baseline else 'none'}. Latest: {latest.name if latest else 'no run yet'}."
    return ('<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Benchmark gallery</title>\n'
            f"<style>{STYLE}</style>\n</head>\n<body>\n<h1>Benchmark gallery</h1>\n<p>{html.escape(names)}</p>\n"
            f"<p>{good} of {SCREENS_TO_RATE} benchmark screens of the latest run are rated {GOOD} or more on all four criteria.</p>\n"
            + "\n".join(sections) + "\n</body>\n</html>\n")


def main(argv=None):
    parser = argparse.ArgumentParser(description="Write the benchmark gallery page.")
    parser.add_argument("--gallery", default=str(ROOT / "gallery"))
    gallery = Path(parser.parse_args(argv).gallery).resolve()
    text = page(gallery)
    if text is None:
        print(f"ERROR no run under {gallery / 'runs'}")
        return 2
    (gallery / "index.html").write_text(text, encoding="utf-8")
    print(f"wrote {gallery / 'index.html'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
