#!/usr/bin/env python3
"""Generate distinct Expo icons/splash assets and theme colors per product app."""

from __future__ import annotations

import json
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]

THEMES = {
    "focus-utility": {
        "background": "#0B1220",
        "surface": "#152033",
        "text": "#E8F1FF",
        "muted": "#8FA3C1",
        "accent": "#38BDF8",
        "warning": "#FBBF24",
        "danger": "#F87171",
        "bannerBackground": "#000000",
        "glyph": "timer",
        "monogram": "FU",
    },
    "spice-pour": {
        "background": "#1A0F14",
        "surface": "#2A1820",
        "text": "#FFF4F0",
        "muted": "#C9A39A",
        "accent": "#F97316",
        "warning": "#FACC15",
        "danger": "#EF4444",
        "bannerBackground": "#000000",
        "glyph": "tubes",
        "monogram": "SP",
    },
    "timber-clear": {
        "background": "#1A140C",
        "surface": "#2A2116",
        "text": "#FFF8EB",
        "muted": "#C4B08A",
        "accent": "#D97706",
        "warning": "#F59E0B",
        "danger": "#DC2626",
        "bannerBackground": "#000000",
        "glyph": "blocks",
        "monogram": "TC",
    },
    "shelf-reset": {
        "background": "#0F1720",
        "surface": "#1A2633",
        "text": "#F2F7FA",
        "muted": "#9BB0C1",
        "accent": "#14B8A6",
        "warning": "#EAB308",
        "danger": "#F43F5E",
        "bannerBackground": "#000000",
        "glyph": "shelf",
        "monogram": "SR",
    },
    "numberlane-daily": {
        "background": "#10101A",
        "surface": "#1C1C2C",
        "text": "#F5F3FF",
        "muted": "#A5A0C8",
        "accent": "#818CF8",
        "warning": "#FBBF24",
        "danger": "#FB7185",
        "bannerBackground": "#000000",
        "glyph": "grid",
        "monogram": "ND",
    },
}


def hex_to_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))  # type: ignore[return-value]


def mix(a: tuple[int, int, int], b: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))  # type: ignore[return-value]


def load_font(size: int) -> ImageFont.ImageFont:
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
    ):
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def draw_glyph(draw: ImageDraw.ImageDraw, kind: str, accent: tuple[int, int, int], box: tuple[int, int, int, int]) -> None:
    x0, y0, x1, y1 = box
    w, h = max(1, x1 - x0), max(1, y1 - y0)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    soft = mix(accent, (255, 255, 255), 0.25)
    s = min(w, h)
    stroke = max(2, s // 36)

    if kind == "timer":
        r = max(8, s // 2 - max(4, s // 40))
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=accent, width=max(3, s // 28))
        inset = max(4, s // 16)
        if r > inset + 4:
            draw.ellipse(
                (cx - r + inset, cy - r + inset, cx + r - inset, cy + r - inset),
                outline=soft,
                width=max(2, s // 64),
            )
        draw.line((cx, cy, cx + int(r * 0.35), cy - int(r * 0.45)), fill=accent, width=max(2, s // 36))
        knob = max(4, s // 28)
        draw.rectangle((cx - knob, cy - r - max(6, s // 24), cx + knob, cy - r + max(2, s // 64)), fill=accent)
    elif kind == "tubes":
        tube_w = max(12, s // 8)
        tube_h = max(40, int(s * 0.55))
        for i, dx in enumerate((-s // 5, -s // 18, s // 8)):
            left = cx + dx
            top = cy - tube_h // 2 + i * max(2, s // 48)
            draw.rounded_rectangle(
                (left, top, left + tube_w, top + tube_h),
                radius=max(4, tube_w // 3),
                outline=soft,
                width=max(2, stroke // 2),
            )
            layer_h = max(4, tube_h // 5)
            for j in range(4):
                yy = top + tube_h - (j + 1) * layer_h - max(2, s // 64)
                color = mix(accent, (255, 200, 120), j / 4)
                draw.rectangle((left + 3, yy, left + tube_w - 3, yy + layer_h - 2), fill=color)
    elif kind == "blocks":
        size = max(16, s // 5)
        gap = max(4, s // 40)
        start_x = cx - (size * 2 + gap) // 2
        start_y = cy - (size * 2 + gap) // 2
        for row in range(2):
            for col in range(2):
                if row == 1 and col == 1:
                    continue
                x = start_x + col * (size + gap)
                y = start_y + row * (size + gap)
                color = mix(accent, (255, 255, 255), 0.08 * (row + col))
                draw.rounded_rectangle((x, y, x + size, y + size), radius=max(4, size // 8), fill=color)
        draw.rounded_rectangle(
            (start_x + size + gap, start_y + size + gap, start_x + 2 * size + gap, start_y + 2 * size + gap),
            radius=max(4, size // 8),
            outline=soft,
            width=max(2, stroke // 2),
        )
    elif kind == "shelf":
        shelf_w = max(40, int(s * 0.7))
        shelf_h = max(4, s // 28)
        for i in range(3):
            y = cy - int(s * 0.28) + i * int(s * 0.22)
            draw.rounded_rectangle(
                (cx - shelf_w // 2, y, cx + shelf_w // 2, y + shelf_h),
                radius=max(2, shelf_h // 2),
                fill=soft,
            )
            item_w = max(10, s // 10)
            item_h = max(10, s // 10)
            for j in range(3 - i):
                x = cx - shelf_w // 2 + max(8, s // 24) + j * int(s * 0.22)
                color = mix(accent, (255, 255, 255), 0.15 * j)
                draw.rounded_rectangle(
                    (x, y - item_h - 4, x + item_w, y - 4),
                    radius=max(3, item_w // 5),
                    fill=color,
                )
    elif kind == "grid":
        cell = max(12, s // 6)
        gap = max(3, s // 48)
        start_x = cx - (3 * cell + 2 * gap) // 2
        start_y = cy - (3 * cell + 2 * gap) // 2
        nums = ["2", "4", "8", "3", "6", "12", "5", "10", ""]
        font = load_font(max(10, cell // 2))
        for i, n in enumerate(nums):
            row, col = divmod(i, 3)
            x = start_x + col * (cell + gap)
            y = start_y + row * (cell + gap)
            fill = mix(accent, (20, 20, 40), 0.35) if n else mix(accent, (0, 0, 0), 0.55)
            draw.rounded_rectangle((x, y, x + cell, y + cell), radius=max(3, cell // 6), fill=fill)
            if n:
                bbox = draw.textbbox((0, 0), n, font=font)
                tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
                draw.text((x + (cell - tw) / 2, y + (cell - th) / 2 - 2), n, fill=(255, 255, 255), font=font)


def make_icon(theme: dict, size: int = 1024, with_monogram: bool = True) -> Image.Image:
    bg = hex_to_rgb(theme["background"])
    accent = hex_to_rgb(theme["accent"])
    surface = hex_to_rgb(theme["surface"])
    img = Image.new("RGB", (size, size), bg)
    draw = ImageDraw.Draw(img)

    # atmosphere
    for i in range(8):
        r = size // 2 + i * 40
        color = mix(bg, accent, 0.04 + i * 0.015)
        draw.ellipse((size // 2 - r, size // 2 - r - 80, size // 2 + r, size // 2 + r - 80), fill=color)

    pad = int(size * 0.12)
    draw.rounded_rectangle((pad, pad, size - pad, size - pad), radius=int(size * 0.18), fill=surface)
    draw_glyph(draw, theme["glyph"], accent, (pad + 40, pad + 40, size - pad - 40, size - pad - 120))

    if with_monogram:
        font = load_font(int(size * 0.11))
        label = theme["monogram"]
        bbox = draw.textbbox((0, 0), label, font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        draw.text(((size - tw) / 2, size - pad - th - 36), label, fill=accent, font=font)
    return img


def make_splash_mark(theme: dict, size: int = 512) -> Image.Image:
    """Transparent-friendly splash mark on themed square."""
    img = make_icon(theme, size=size, with_monogram=True)
    return img


def make_favicon(theme: dict, size: int = 48) -> Image.Image:
    return make_icon(theme, size=256, with_monogram=False).resize((size, size), Image.Resampling.LANCZOS)


def update_product(path: Path, theme_cfg: dict) -> dict:
    data = json.loads(path.read_text())
    colors = {k: theme_cfg[k] for k in (
        "background", "surface", "text", "muted", "accent", "warning", "danger", "bannerBackground"
    )}
    data["theme"]["colors"] = colors
    data["brand"]["monogram"] = theme_cfg["monogram"]
    data["brand"]["iconGlyph"] = theme_cfg["glyph"]
    # ensure store-facing description fields exist
    brand = data["brand"]
    if "storeFullDescription" not in brand:
        brand["storeFullDescription"] = (
            f"{brand['tagline']}\n\n{brand['storeShortDescription']}\n\n"
            "Original name, art, and gameplay. Optional AppLovin MAX ads at natural breaks."
        )
    path.write_text(json.dumps(data, indent=2) + "\n")
    return data


def patch_app_config(app_dir: Path) -> None:
    path = app_dir / "app.config.ts"
    text = path.read_text()
    if "description:" in text and "primaryColor:" in text:
        return
    needle = "  icon: \"./assets/icon.png\","
    insert = (
        "  description: product.brand.storeShortDescription,\n"
        "  primaryColor: product.theme.colors.accent,\n"
        "  icon: \"./assets/icon.png\","
    )
    if needle not in text:
        raise SystemExit(f"Could not patch {path}")
    path.write_text(text.replace(needle, insert, 1))


def main() -> None:
    artifact_root = Path("/opt/cursor/artifacts/expo-brand-assets")
    artifact_root.mkdir(parents=True, exist_ok=True)

    for slug, theme in THEMES.items():
        app_dir = ROOT / "apps" / slug
        product_path = app_dir / "config" / "product.json"
        product = update_product(product_path, theme)

        assets = app_dir / "assets"
        assets.mkdir(exist_ok=True)

        icon = make_icon(theme, 1024, with_monogram=True)
        adaptive = make_icon(theme, 1024, with_monogram=False)
        splash = make_splash_mark(theme, 512)
        favicon = make_favicon(theme, 48)

        icon.save(assets / "icon.png")
        adaptive.save(assets / "adaptive-icon.png")
        splash.save(assets / "splash-icon.png")
        favicon.save(assets / "favicon.png")

        # also write 1024 store icon copy
        store_dir = app_dir / "store"
        store_dir.mkdir(exist_ok=True)
        icon.save(store_dir / "icon-1024.png")

        out = artifact_root / slug
        out.mkdir(parents=True, exist_ok=True)
        icon.save(out / "icon.png")
        splash.save(out / "splash-icon.png")

        patch_app_config(app_dir)
        print(f"updated {slug}: {product['brand']['name']} accent={theme['accent']}")


if __name__ == "__main__":
    main()
