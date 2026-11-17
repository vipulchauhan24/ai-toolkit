#!/usr/bin/env python3
"""Extract plain text from a .md, .txt, .pdf or .docx file for review.

Usage:
    python3 extract_text.py INPUT --out OUTPUT_FILE

Writes the extracted text to OUTPUT_FILE and prints one summary line.
Never modifies INPUT. Fails loudly: the caller must stop on any non-zero exit.

Exit codes:
    0  success
    2  a required Python module is not installed (message names it)
    3  the file was read but has no usable text (scan, encrypted, corrupt, empty)
    4  bad usage: missing file, unsupported type, or output path problem

Modules needed per type (imported only when that type is used):
    .md, .txt  none (standard library only)
    .pdf       pypdf        pip install pypdf
    .docx      python-docx  pip install python-docx
"""

import argparse
import sys
import zipfile
from pathlib import Path

EXIT_OK = 0
EXIT_MISSING_MODULE = 2
EXIT_NO_TEXT = 3
EXIT_USAGE = 4

# A PDF with fewer characters per page than this is treated as a scan.
MIN_CHARS_PER_PAGE = 20


def fail(code, message):
    print(f"extract_text.py: ERROR: {message}", file=sys.stderr)
    sys.exit(code)


def need_module(import_name, pip_name, purpose):
    try:
        return __import__(import_name)
    except ImportError:
        fail(
            EXIT_MISSING_MODULE,
            f"Python module '{import_name}' is not installed but is required to "
            f"read {purpose}. Run install_deps.sh (Linux, WSL) or install_deps.ps1 "
            f"(Windows) from this scripts folder, or install it by hand: "
            f"python3 -m pip install --user {pip_name}",
        )


def read_plain(path):
    raw = path.read_bytes()
    try:
        return raw.decode("utf-8-sig"), []
    except UnicodeDecodeError:
        return raw.decode("latin-1"), ["file is not UTF-8; decoded as latin-1"]


def read_pdf(path):
    pypdf = need_module("pypdf", "pypdf", "PDF files")
    try:
        reader = pypdf.PdfReader(str(path))
        if reader.is_encrypted:
            # Many PDFs are "encrypted" with an empty user password.
            if not reader.decrypt(""):
                fail(EXIT_NO_TEXT, "PDF is password-protected. Ask for an unlocked copy.")
        pages = []
        for number, page in enumerate(reader.pages, start=1):
            text = (page.extract_text() or "").strip()
            pages.append(f"[page {number}]\n{text}")
    except SystemExit:
        raise
    except Exception as err:  # pypdf raises many error types on corrupt files
        fail(EXIT_NO_TEXT, f"could not parse PDF ({type(err).__name__}: {err})")

    body = "\n\n".join(pages)
    chars = sum(len(p.split("\n", 1)[1]) for p in pages if "\n" in p)
    if not pages or chars < MIN_CHARS_PER_PAGE * len(pages):
        fail(
            EXIT_NO_TEXT,
            "PDF has little or no text layer (likely a scan). OCR it or provide a "
            "text-based export.",
        )
    return body, ["images, diagrams and page layout are not extracted"]


def _cell_text(cell):
    return " ".join(p.text.strip() for p in cell.paragraphs if p.text.strip())


def _table_to_markdown(table):
    rows = [[_cell_text(c).replace("|", "\\|") for c in row.cells] for row in table.rows]
    rows = [r for r in rows if any(r)]
    if not rows:
        return ""
    width = max(len(r) for r in rows)
    rows = [r + [""] * (width - len(r)) for r in rows]
    lines = ["| " + " | ".join(rows[0]) + " |", "|" + "---|" * width]
    lines += ["| " + " | ".join(r) + " |" for r in rows[1:]]
    return "\n".join(lines)


def _paragraph_text(paragraph, w_t):
    # Reads every w:t, so text inside tracked insertions is kept and tracked
    # deletions (stored as w:delText) are dropped.
    return "".join(t.text or "" for t in paragraph._p.iter(w_t))


def _docx_notes(path):
    """Count comments and tracked changes with the standard library only."""
    import xml.etree.ElementTree as ET

    ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
    comments, tracked = [], 0
    try:
        with zipfile.ZipFile(path) as z:
            names = z.namelist()
            if "word/comments.xml" in names:
                root = ET.fromstring(z.read("word/comments.xml"))
                for c in root.iter(f"{ns}comment"):
                    author = c.get(f"{ns}author", "unknown")
                    text = " ".join(
                        (t.text or "") for t in c.iter(f"{ns}t")
                    ).strip()
                    if text:
                        comments.append(f"- {author}: {text}")
            doc = ET.fromstring(z.read("word/document.xml"))
            tracked = sum(1 for _ in doc.iter(f"{ns}ins")) + sum(
                1 for _ in doc.iter(f"{ns}del")
            )
    except (zipfile.BadZipFile, KeyError, ET.ParseError):
        pass
    return comments, tracked


def read_docx(path):
    need_module("docx", "python-docx", "Word (.docx) files")
    from docx import Document
    from docx.oxml.ns import qn
    from docx.table import Table
    from docx.text.paragraph import Paragraph

    try:
        doc = Document(str(path))
    except Exception as err:
        fail(EXIT_NO_TEXT, f"could not open DOCX ({type(err).__name__}: {err}). "
                           "Legacy .doc files are not supported; save as .docx.")

    w_t = qn("w:t")
    out = []
    for child in doc.element.body.iterchildren():
        if child.tag == qn("w:p"):
            para = Paragraph(child, doc)
            text = _paragraph_text(para, w_t).strip()
            if not text:
                continue
            style = (para.style.name or "") if para.style is not None else ""
            if style == "Title":
                out.append(f"# {text}")
            elif style.startswith("Heading "):
                level = style.split(" ", 1)[1]
                depth = int(level) if level.isdigit() else 1
                out.append("#" * min(depth, 6) + " " + text)
            elif "List" in style:
                out.append(f"- {text}")
            else:
                out.append(text)
        elif child.tag == qn("w:tbl"):
            table = _table_to_markdown(Table(child, doc))
            if table:
                out.append(table)

    comments, tracked = _docx_notes(path)
    notes = ["images and diagrams are not extracted"]
    if tracked:
        notes.append(
            f"{tracked} tracked change marks found; insertions kept, deletions dropped"
        )
    if comments:
        out.append("## Reviewer comments in the source file\n\n" + "\n".join(comments))
    if not out:
        fail(EXIT_NO_TEXT, "DOCX contains no text.")
    return "\n\n".join(out), notes


READERS = {".md": read_plain, ".txt": read_plain, ".pdf": read_pdf, ".docx": read_docx}


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("input", help="path to a .md, .txt, .pdf or .docx file")
    parser.add_argument("--out", required=True, help="file to write the extracted text to")
    args = parser.parse_args()

    src, dst = Path(args.input), Path(args.out)
    if not src.is_file():
        fail(EXIT_USAGE, f"input file not found: {src}")
    reader = READERS.get(src.suffix.lower())
    if reader is None:
        fail(EXIT_USAGE, f"unsupported file type '{src.suffix}'. "
                         f"Supported: {', '.join(sorted(READERS))}")
    if dst.resolve() == src.resolve():
        fail(EXIT_USAGE, "output path must differ from the input path")

    text, notes = reader(src)
    if not text.strip():
        fail(EXIT_NO_TEXT, "file contains no text.")
    try:
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_text(text, encoding="utf-8")
    except OSError as err:
        fail(EXIT_USAGE, f"could not write output file: {err}")

    lines = text.count("\n") + 1
    summary = f"OK: wrote {dst} ({lines} lines, {len(text)} characters)"
    if notes:
        summary += " | notes: " + "; ".join(notes)
    print(summary)
    return EXIT_OK


if __name__ == "__main__":
    sys.exit(main())
