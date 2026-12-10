#!/usr/bin/env python3
"""Sinh 2 lớp nền item bay từ bộ icon HD (img/bg-near.webp, img/bg-far.webp).

- Lấy icon gốc 256px trong thư viện, THU NHỎ còn ~96-128px rồi ghép vào ô lặp liền mạch,
  nên không ai tải được file gốc chất lượng cao từ trang web / repo public.
- Lớp gần: icon nét, dày hơn. Lớp xa: icon to hơn, làm mờ để tạo chiều sâu.
- CSS cho hai lớp trôi chéo ngược chiều nhau.

Cần Pillow:  python3 -m venv /tmp/imgvenv && /tmp/imgvenv/bin/pip install pillow
Chạy:        /tmp/imgvenv/bin/python scripts/make-bg.py [đường_dẫn_thư_viện]
"""
import math
import os
import random
import sys

from PIL import Image, ImageFilter

LIB = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Desktop/library/packs/hd-icons")
# Chỉ dùng MỘT bộ icon để phong cách đồng bộ: Wuxia Life Professions 6000
P = "wuxia-life-professions-6000/game/256"

NEAR = [f"{P}/{f}" for f in [
    "AGR/LS-AGR-186.png", "APR/LS-APR-080.png", "BRW/LS-BRW-112.png", "CER/LS-CER-056.png",
    "DIV/LS-DIV-041.png", "EMB/LS-EMB-075.png", "FSH/LS-FSH-127.png", "HRB/LS-HRB-194.png",
    "JWL/LS-JWL-133.png", "MUS/LS-MUS-063.png", "TAI/LS-TAI-124.png", "TAL/LS-TAL-169.png",
]]
FAR = [f"{P}/{f}" for f in [
    "ARR/LS-ARR-144.png", "BLP/LS-BLP-014.png", "BRW/LS-BRW-082.png", "COK/LS-COK-180.png",
    "DIV/LS-DIV-054.png", "EMB/LS-EMB-043.png", "FSH/LS-FSH-126.png", "HNT/LS-HNT-160.png",
    "ORD/LS-ORD-062.png", "PNT/LS-PNT-063.png",
]]


def place(n, size, icon, seed):
    """Rải n vị trí trong ô size×size, giữ khoảng cách kể cả khi ô lặp sang bên cạnh."""
    rnd = random.Random(seed)
    pts, gap = [], icon * 1.55
    for _ in range(20000):
        if len(pts) == n:
            break
        x, y = rnd.uniform(0, size), rnd.uniform(0, size)
        if all(math.hypot(min(abs(x - a), size - abs(x - a)), min(abs(y - b), size - abs(y - b))) >= gap for a, b in pts):
            pts.append((x, y))
    if len(pts) < n:
        raise SystemExit(f"Không đủ chỗ cho {n} icon trong ô {size}px")
    return pts, rnd


def tile(out, files, size, icon, seed, blur=0.0):
    # Ghép lên khung 3×3 ô rồi cắt ô giữa -> icon nằm vắt mép vẫn liền mạch khi lặp
    big = Image.new("RGBA", (size * 3, size * 3), (0, 0, 0, 0))
    pts, rnd = place(len(files), size, icon, seed)
    for (cx, cy), f in zip(pts, files):
        im = Image.open(os.path.join(LIB, f)).convert("RGBA").resize((icon, icon), Image.LANCZOS)
        im = im.rotate(rnd.uniform(-18, 18), resample=Image.BICUBIC, expand=True)
        if blur:
            im = im.filter(ImageFilter.GaussianBlur(blur))
        for ox in (0, size, 2 * size):
            for oy in (0, size, 2 * size):
                x, y = int(cx - im.width / 2) + ox, int(cy - im.height / 2) + oy
                if 0 <= x and 0 <= y and x + im.width <= 3 * size and y + im.height <= 3 * size:
                    big.alpha_composite(im, (x, y))
    canvas = big.crop((size, size, 2 * size, 2 * size))
    canvas.save(out, "WEBP", quality=78, method=6)
    print(f"{os.path.basename(out)}: {len(files)} icon, {os.path.getsize(out) // 1024} KB")


root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img")
tile(os.path.join(root, "bg-near.webp"), NEAR, 720, 96, seed=7)
tile(os.path.join(root, "bg-far.webp"), FAR, 1000, 128, seed=21, blur=1.6)
