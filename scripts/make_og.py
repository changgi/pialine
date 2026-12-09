#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Revline 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (244, 241, 231)
CARD = (255, 253, 248)
INK = (23, 32, 46)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (214, 209, 196)
NAVY = (34, 58, 94)
SIGNAL = (139, 74, 31)
GREEN = (28, 92, 70)
AMBER = (125, 98, 8)
TRACK = (231, 226, 212)

NAME = "Pialine"
KO_SUB = "개인정보 영향평가 판정 · impact assessment check"
H1 = ("이 시스템은", "영향평가를 받았는가")
LEAD = ("대상·시점·평가서 항목·위험요인·평가기관·제출을", "여덟 신호로 판정하고, 평가가 빠진 시스템을 행 번호로 짚습니다.")
CARD_HEAD = "표본 · 한빛기록원 2026년 대장"
SCORE = "61.1"
GRADE = "D"
NOTE = "11개 시스템 · 지적 18 · 높음 6"


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(_size):
    return _font(FONT_SANS_B, _size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Revline">\n'
    '<rect width="64" height="64" rx="13" fill="#2a2f4a"/>\n'
    '<rect x="11" y="12" width="42" height="42" rx="4" fill="#f6f3e9"/>\n'
    '<rect x="11" y="12" width="42" height="8" rx="4" fill="#6b3050"/>\n'
    '<rect x="17" y="26" width="22" height="4" rx="2" fill="#8a8f9c"/>\n'
    '<rect x="17" y="34" width="30" height="4" rx="2" fill="#2a2f4a"/>\n'
    '<rect x="17" y="42" width="30" height="4" rx="2" fill="#2a2f4a"/>\n'
    '<circle cx="46" cy="46" r="8" fill="#6b3050"/>\n'
    '<path d="M42.5 46l2.5 2.5 4.5-5" stroke="#f6f3e9" stroke-width="2" fill="none" stroke-linecap="round"/>\n'
    "</svg>\n"
)


def grid(d, s):
    """64 격자 안의 아이콘을 PNG 크기 s 로 그린다."""
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 13 / 64), fill=NAVY)
    d.rounded_rectangle([11 * s / 64, 12 * s / 64, 53 * s / 64, 54 * s / 64], radius=max(1, int(4 * s / 64)), fill=(246, 243, 233))
    d.rounded_rectangle([11 * s / 64, 12 * s / 64, 53 * s / 64, 20 * s / 64], radius=max(1, int(3 * s / 64)), fill=SIGNAL)
    d.rectangle([17 * s / 64, 26 * s / 64, 39 * s / 64, 30 * s / 64], fill=(138, 143, 156))
    d.rectangle([17 * s / 64, 34 * s / 64, 47 * s / 64, 38 * s / 64], fill=NAVY)
    d.rectangle([17 * s / 64, 42 * s / 64, 47 * s / 64, 46 * s / 64], fill=NAVY)
    d.ellipse([38 * s / 64, 38 * s / 64, 54 * s / 64, 54 * s / 64], fill=SIGNAL)
    d.line([(43 * s / 64, 46 * s / 64), (45.5 * s / 64, 48.5 * s / 64), (50 * s / 64, 43.5 * s / 64)], fill=(246, 243, 233), width=max(1, int(2 * s / 64)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        grid(ImageDraw.Draw(img), size)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(236, 232, 221), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(236, 232, 221), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.rounded_rectangle([76, 62, 106, 100], radius=3, fill=(246, 243, 233))
    d.rectangle([76, 62, 106, 72], fill=SIGNAL)
    d.rectangle([80, 78, 92, 82], fill=(150, 150, 150))
    d.rectangle([80, 86, 100, 90], fill=NAVY)
    d.rectangle([80, 93, 100, 97], fill=NAVY)
    d.text((136, 50), NAME, font=serif_b(40), fill=INK)
    d.text((138, 106), KO_SUB, font=sans(17), fill=MUT)

    d.text((64, 168), H1[0], font=serif_b(52), fill=INK)
    d.text((64, 234), H1[1], font=serif_b(52), fill=INK)
    d.text((64, 330), LEAD[0], font=sans(20), fill=INK2)
    d.text((64, 362), LEAD[1], font=sans(20), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), CARD_HEAD, font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(247, 233, 223), outline=SIGNAL, width=2)
    d.text((796, 208), GRADE, font=serif_b(40), fill=SIGNAL)
    d.text((866, 196), SCORE, font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [0.73, 0.63, 0.75, 0.75, 1.0, 0.75, 1.0, 0.92]
    y = 288
    for num, ratio in enumerate(bars, start=1):
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 13], radius=5, fill=TRACK)
        col = SIGNAL if ratio < 0.6 else GREEN
        if ratio > 0:
            d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 13], radius=5, fill=col)
        y += 21
    d.text((770, 474), NOTE, font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/pialine · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
