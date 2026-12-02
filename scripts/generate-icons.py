"""生成 PWA 图标：白底黑色线框时钟，风格与页面一致。

用法：python scripts/generate-icons.py
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw

SIZE = 1024
BLACK = (11, 11, 11)
WHITE = (255, 255, 255)

cx = cy = SIZE // 2
img = Image.new("RGB", (SIZE, SIZE), WHITE)
draw = ImageDraw.Draw(img)

radius = int(SIZE * 0.36)
ring = int(SIZE * 0.05)

draw.ellipse(
    [cx - radius, cy - radius, cx + radius, cy + radius],
    outline=BLACK,
    width=ring,
)


def hand(angle_deg: float, length: float, width: int) -> None:
    rad = math.radians(angle_deg)
    x = cx + length * math.sin(rad)
    y = cy - length * math.cos(rad)
    draw.line([(cx, cy), (x, y)], fill=BLACK, width=width)
    draw.ellipse([x - width / 2, y - width / 2, x + width / 2, y + width / 2], fill=BLACK)


hand(300, radius * 0.55, int(SIZE * 0.05))   # 时针指向 10 点
hand(60, radius * 0.8, int(SIZE * 0.042))   # 分针指向 2 点

hub = int(SIZE * 0.028)
draw.ellipse([cx - hub, cy - hub, cx + hub, cy + hub], fill=BLACK)

out_dir = Path(__file__).resolve().parent.parent / "public" / "icons"
out_dir.mkdir(parents=True, exist_ok=True)

for size in (512, 192, 180):
    img.resize((size, size), Image.LANCZOS).save(out_dir / f"icon-{size}.png")

print("icons written to", out_dir)
