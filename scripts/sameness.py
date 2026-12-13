#!/usr/bin/env python3
"""The sameness test: products in different fields must not come out looking alike.

Usage:
    python3 scripts/sameness.py deals <project> <project> [<project> ...]
    python3 scripts/sameness.py shots <shot.png> <shot.png> [<shot.png> ...]

deals   reads each project's deal record (<project>/.agent/kit/deal.json, or the file itself) and the option picked. Two
        products may not share their palette, their font pairing, or their combination of shell, density and radius.
shots   compares the first screen of each shot, two at a time, by colour (how much their colour histograms overlap) and
        by shape (how many bits their perceptual hashes differ in). A pair is too alike when both say so.

The third part of the test is a person looking at the shots side by side.

Standard library only. Python 3.8 or newer. Reads 8-bit RGB and RGBA PNG files that are not interlaced, as a browser
saves them.
Exit 0: every pair differs. Exit 1: a pair is too alike. Exit 2: bad arguments or unreadable file.
"""
import argparse
import json
import struct
import sys
import zlib
from collections import Counter
from itertools import combinations
from pathlib import Path

FIRST_SCREEN = 900  # rows: what a 1440 wide window shows
SAME_COLOUR = 0.80  # histogram overlap, 0 to 1, at or above which two screens have the same colours
SAME_SHAPE = 48     # bits out of 256, at or below which two screens have the same shape
HASH_SIDE = 16


class Unreadable(Exception):
    pass


# ------------------------------------------------------------------------------------------------ deals
def read_deal(source):
    """{palette, font, frame} of the option a project picked."""
    path = Path(source)
    if path.is_dir():
        path = path / ".agent" / "kit" / "deal.json"
    try:
        deal = json.loads(path.read_text(encoding="utf-8"))
        option = next(o for o in deal["options"] if o["n"] == deal["pick"])
        return {"palette": option["palette"], "font": option["font"],
                "frame": f"{option['shell']}, {option['density']}, {option['radius']}"}
    except StopIteration:
        raise Unreadable(f"{path}: no option is picked (deal.mjs --pick)")
    except (OSError, ValueError, KeyError, TypeError) as error:
        raise Unreadable(f"{path}: not a deal record ({error})")


def shared_parts(a, b):
    names = {"palette": "palette", "font": "font pairing", "frame": "shell, density and radius"}
    return [f"{names[key]} ({a[key]})" for key in names if a[key] == b[key]]


# ------------------------------------------------------------------------------------------------ shots
def read_png(path, rows=FIRST_SCREEN):
    """(width, height, RGB bytes) of the top rows of a PNG."""
    try:
        data = Path(path).read_bytes()
    except OSError as error:
        raise Unreadable(f"{path}: {error}")
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise Unreadable(f"{path}: not a PNG file")
    at, header, packed = 8, None, []
    while at + 8 <= len(data):
        length, kind = struct.unpack(">I4s", data[at:at + 8])
        body = data[at + 8:at + 8 + length]
        if kind == b"IHDR":
            header = struct.unpack(">IIBBBBB", body)
        elif kind == b"IDAT":
            packed.append(body)
        at += 12 + length
    if header is None:
        raise Unreadable(f"{path}: no image header")
    width, height, depth, colour, _, _, interlace = header
    if depth != 8 or colour not in (2, 6) or interlace:
        raise Unreadable(f"{path}: only 8-bit RGB or RGBA PNG files that are not interlaced are read")
    step = 3 if colour == 2 else 4
    stride, height = width * step, min(height, rows)
    try:
        raw = zlib.decompressobj().decompress(b"".join(packed), height * (stride + 1))
    except zlib.error as error:
        raise Unreadable(f"{path}: {error}")
    if len(raw) < height * (stride + 1):
        raise Unreadable(f"{path}: the image is cut short")
    pixels, above = bytearray(), bytearray(stride)
    for y in range(height):
        start = y * (stride + 1)
        line = unfilter(raw[start], bytearray(raw[start + 1:start + 1 + stride]), above, step, path)
        pixels += line
        above = line
    if step == 4:
        del pixels[3::4]
    return width, height, bytes(pixels)


def unfilter(kind, line, above, step, path):
    """Undo one row's PNG filter, in place."""
    if kind == 1:
        for i in range(step, len(line)):
            line[i] = (line[i] + line[i - step]) & 255
    elif kind == 2:
        line = bytearray((x + up) & 255 for x, up in zip(line, above))
    elif kind == 3:
        for i in range(len(line)):
            left = line[i - step] if i >= step else 0
            line[i] = (line[i] + (left + above[i]) // 2) & 255
    elif kind == 4:
        for i in range(len(line)):
            left = line[i - step] if i >= step else 0
            up, corner = above[i], above[i - step] if i >= step else 0
            guess = left + up - corner
            a, b, c = abs(guess - left), abs(guess - up), abs(guess - corner)
            line[i] = (line[i] + (left if a <= b and a <= c else up if b <= c else corner)) & 255
    elif kind != 0:
        raise Unreadable(f"{path}: unknown row filter {kind}")
    return line


def histogram(pixels):
    """The share of the image in each of 32 x 32 x 32 colours."""
    levels = bytes(v >> 3 for v in range(256))
    small = pixels.translate(levels)
    counts = Counter(zip(small[0::3], small[1::3], small[2::3]))
    total = len(small) // 3
    return {colour: n / total for colour, n in counts.items()}


def shape_hash(width, height, pixels):
    """A difference hash: is each cell of a 17 x 16 grey thumbnail lighter than the one to its right?"""
    columns = HASH_SIDE + 1
    if width < columns or height < HASH_SIDE:
        raise Unreadable(f"an image of {width} x {height} is too small to compare")
    grey = bytes((r * 299 + g * 587 + b * 114) // 1000 for r, g, b in zip(pixels[0::3], pixels[1::3], pixels[2::3]))
    bits = 0
    for row in range(HASH_SIDE):
        top, bottom = row * height // HASH_SIDE, (row + 1) * height // HASH_SIDE
        cells = []
        for col in range(columns):
            left, right = col * width // columns, (col + 1) * width // columns
            total = sum(sum(grey[y * width + left:y * width + right]) for y in range(top, bottom))
            cells.append(total / ((right - left) * (bottom - top)))
        for a, b in zip(cells, cells[1:]):
            bits = (bits << 1) | (a > b)
    return bits


def look(path):
    width, height, pixels = read_png(path)
    return histogram(pixels), shape_hash(width, height, pixels)


def compare(a, b):
    """(colour overlap 0 to 1, hash distance in bits) of two looks."""
    overlap = sum(min(share, b[0].get(colour, 0)) for colour, share in a[0].items())
    return overlap, bin(a[1] ^ b[1]).count("1")


# ------------------------------------------------------------------------------------------------ main
def main(argv=None):
    parser = argparse.ArgumentParser(description="Check that different products do not look alike.")
    parser.add_argument("what", choices=("deals", "shots"))
    parser.add_argument("sources", nargs="+")
    args = parser.parse_args(argv)
    if len(args.sources) < 2:
        parser.error("name at least two to compare")
    alike = 0
    try:
        read = read_deal if args.what == "deals" else look
        items = [(source, read(source)) for source in args.sources]
    except Unreadable as error:
        print(f"ERROR {error}")
        return 2
    for (name_a, a), (name_b, b) in combinations(items, 2):
        pair = f"{name_a} and {name_b}"
        if args.what == "deals":
            same = shared_parts(a, b)
            alike += bool(same)
            print(f"{'FAIL' if same else 'ok  '} {pair}: {'share ' + '; '.join(same) if same else 'differ'}")
        else:
            overlap, bits = compare(a, b)
            same = overlap >= SAME_COLOUR and bits <= SAME_SHAPE
            alike += same
            print(f"{'FAIL' if same else 'ok  '} {pair}: colour overlap {overlap:.2f} (same from {SAME_COLOUR:.2f}), "
                  f"shape {bits} of 256 bits apart (same up to {SAME_SHAPE})")
    print(f"SAMENESS: {'FAIL' if alike else 'PASS'} ({alike} pair{'' if alike == 1 else 's'} too alike)")
    return 1 if alike else 0


if __name__ == "__main__":
    sys.exit(main())
