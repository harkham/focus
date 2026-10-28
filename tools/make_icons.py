#!/usr/bin/env python3
"""Génère les icônes PNG de l'app (sans dépendance) : python3 tools/make_icons.py"""
import math
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "icons"

TOP = (0x2B, 0x26, 0x70)
BOTTOM = (0x15, 0x13, 0x3A)
# La cible de l'accueil : un anneau par exercice de la séance (N-back, séquences, calcul).
RINGS = [(0.33, (0x7B, 0x6C, 0xFF)), (0.255, (0xFF, 0x5F, 0xA2)), (0.18, (0xFF, 0xB2, 0x24))]
DOT = (0xF3, 0xF2, 0xFA)


def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def render(size):
    c = size / 2
    ring_w, dot_r = 0.05 * size, 0.085 * size  # tout reste dans la zone sûre des icônes « maskable »
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            # fond : dégradé diagonal, plein cadre (le système arrondit les coins)
            px = mix(TOP, BOTTOM, (x + y) / (2 * size))
            d = math.hypot(x + 0.5 - c, y + 0.5 - c)
            for k, color in RINGS:
                ring = min(max(0.5 - (abs(d - k * size) - ring_w / 2), 0), 1)
                px = mix(px, color, ring)
            dot = min(max(0.5 - (d - dot_r), 0), 1)
            px = mix(px, DOT, dot)
            row += bytes(px)
        rows.append(bytes(row))
    raw = zlib.compress(b"".join(rows), 9)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    return (b"\x89PNG\r\n\x1a\n"
            + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", raw)
            + chunk(b"IEND", b""))


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name, size in [("icon-192.png", 192), ("icon-512.png", 512), ("apple-touch-icon.png", 180)]:
        (OUT / name).write_bytes(render(size))
        print("écrit", name)
