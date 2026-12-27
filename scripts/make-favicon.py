"""Turn public/favicon.svg into the PNG and ICO icons.

The SVG is the only drawing. Change it there, keep app/components/logo-mark.tsx
the same, then run this file. It needs nothing but Python itself, and reads just
what the mark uses: filled paths made of M, L, H, V, C and Z in capitals.
"""

from __future__ import annotations

import re
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public"
SHEET = 32  # viewBox of the SVG
FINE = 8  # samples per pixel, in each direction

Point = tuple[float, float]
Colour = tuple[int, int, int]


def curve(a: Point, b: Point, c: Point, d: Point, steps: int = 48) -> list[Point]:
    """Points along a cubic curve, without the start."""
    points = []
    for i in range(1, steps + 1):
        t = i / steps
        k = ((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t**3)
        points.append((k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]))
    return points


def polygon(d: str) -> list[Point]:
    points: list[Point] = []
    for command, rest in re.findall(r"([A-Za-z])([^A-Za-z]*)", d):
        n = [float(value) for value in re.findall(r"-?\d*\.?\d+", rest)]
        if command in "ML":
            points += list(zip(n[::2], n[1::2]))
        elif command == "H":
            points += [(x, points[-1][1]) for x in n]
        elif command == "V":
            points += [(points[-1][0], y) for y in n]
        elif command == "C":
            pairs = list(zip(n[::2], n[1::2]))
            for i in range(0, len(pairs), 3):
                points += curve(points[-1], *pairs[i : i + 3])
        elif command != "Z":
            raise ValueError(f"path command {command} is not supported")
    return points


def read_mark() -> list[tuple[Colour, list[Point]]]:
    svg = (ROOT / "favicon.svg").read_text(encoding="utf-8")
    shapes = re.findall(r'<path fill="#([0-9a-f]{6})" d="([^"]+)"', svg)
    if not shapes:
        raise ValueError("no paths found in favicon.svg")
    return [(tuple(bytes.fromhex(colour)), polygon(d)) for colour, d in shapes]


def with_room(mark: list[tuple[Colour, list[Point]]], scale: float = 0.84) -> list[tuple[Colour, list[Point]]]:
    """The same mark smaller on its tile: phones round the corners of home screen icons."""
    middle = SHEET / 2
    tile, *letters = mark
    return [tile] + [(colour, [(middle + (x - middle) * scale, middle + (y - middle) * scale) for x, y in shape]) for colour, shape in letters]


def spans(shape: list[Point], y: float) -> list[tuple[float, float]]:
    """Where a horizontal line at y runs through the inside of the shape."""
    hits = []
    for (x1, y1), (x2, y2) in zip(shape, shape[1:] + shape[:1]):
        if (y1 > y) != (y2 > y):
            hits.append(x1 + (y - y1) * (x2 - x1) / (y2 - y1))
    hits.sort()
    return list(zip(hits[::2], hits[1::2]))


def png(size: int, mark: list[tuple[Colour, list[Point]]]) -> bytes:
    step = SHEET / (size * FINE)
    raw = bytearray()
    for row in range(size):
        total = [[0, 0, 0] for _ in range(size)]
        for sub in range(FINE):
            y = (row * FINE + sub + 0.5) * step
            line: list[Colour] = [(255, 255, 255)] * (size * FINE)
            for colour, shape in mark:
                for left, right in spans(shape, y):
                    a, b = round(left / step), round(right / step)
                    line[a:b] = [colour] * (b - a)
            for i, colour in enumerate(line):
                cell = total[i // FINE]
                for c in range(3):
                    cell[c] += colour[c]
        raw.append(0)
        for cell in total:
            raw += bytes(round(value / FINE**2) for value in cell)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))

    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )


def ico(images: list[tuple[int, bytes]]) -> bytes:
    offset = 6 + 16 * len(images)
    entries = b""
    for size, data in images:
        entries += struct.pack("<BBBBHHII", size, size, 0, 0, 1, 24, len(data), offset)
        offset += len(data)
    return struct.pack("<HHH", 0, 1, len(images)) + entries + b"".join(data for _, data in images)


def main() -> None:
    mark = read_mark()
    names = {
        "favicon-16.png": 16,
        "favicon-32.png": 32,
        "favicon-48.png": 48,
        "apple-touch-icon.png": 180,
        "icon-192.png": 192,
        "icon-512.png": 512,
    }
    made = {size: png(size, with_room(mark) if size >= 180 else mark) for size in names.values()}
    for name, size in names.items():
        (ROOT / name).write_bytes(made[size])
    (ROOT / "favicon.ico").write_bytes(ico([(size, made[size]) for size in (16, 32, 48)]))
    print("wrote", ", ".join([*names, "favicon.ico"]))


if __name__ == "__main__":
    main()
