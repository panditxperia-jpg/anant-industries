"""Render the Anant campaign JPGs and preview gallery. Requires Pillow."""

from html import escape
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent / "src" / "assets"
FONT_DIR = Path("/usr/share/fonts/opentype/urw-base35")
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
W, H = 1080, 1350
INK, WHITE, MUTED = "#101419", "#f6f6f1", "#bac3c9"

PRODUCTS = [
    ("metal-decking-sheet", "metaldeckingsheet.png", ("STEEL DECKING", "SHEETS"), "Structural flooring", "Steel decking for concrete slabs, composite floors and industrial construction.", "#C1FC63"),
    ("cable-tray", "cabletray.png", ("INDUSTRIAL", "CABLE TRAYS"), "Cable management", "Route and support cables in factories, warehouses and industrial installations.", "#76DEFF"),
    ("c-z-purlins", "candz.png", ("C & Z", "PURLINS"), "Structural support", "Lightweight steel profiles for industrial roofs, walls and pre-engineered buildings.", "#FEC27A"),
    ("linear-profile-sheets", "linearprofile.png", ("LINEAR", "PROFILE SHEETS"), "Roofing + cladding", "Clean lines for roofs and walls on industrial and commercial projects.", "#BFC1FC"),
    ("color-coated-coils", "colorcoatedcoils.png", ("COLOUR-COATED", "COILS"), "Finishes + fabrication", "Corrosion-resistant finishes for roofing, cladding and fabrication.", "#FFAA8C"),
    ("roofing-sheet-accessories", "access.png", ("ROOFING SHEET", "ACCESSORIES"), "Roofing components", "Matching components for finishing edges, junctions and transitions.", "#F9E37B"),
    ("galvanized-corrugated-sheets", "galvanized-cs.png", ("GALVANIZED", "CORRUGATED SHEETS"), "Roofing + cladding", "Galvanized steel sheets for dependable roofing and wall cladding.", "#9CE9D7"),
    ("color-profile-sheets", "colorprofilesheet.png", ("COLOUR PROFILE", "ROOFING SHEETS"), "Roofing + cladding", "Weather-resistant profiles for roofs and wall cladding.", "#FFB7D0"),
    ("turbo-fans", "58de0.jpg", ("ROOF TURBO", "VENTILATORS"), "Natural ventilation", "Wind-powered roof ventilation for factories, warehouses and commercial buildings.", "#AFCBFF"),
]


def sans(size, style="Regular"):
    return ImageFont.truetype(str(FONT_DIR / f"NimbusSans-{style}.otf"), size)


def mono(size):
    return ImageFont.truetype(MONO, size)


def tracked(draw, x, y, text, font, fill, gap=2):
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill, anchor="lt")
        x += draw.textlength(ch, font=font) + gap


def wrap(draw, text, font, width):
    lines, line = [], ""
    for word in text.split():
        candidate = f"{line} {word}".strip()
        if line and draw.textlength(candidate, font=font) > width:
            lines.append(line)
            line = word
        else:
            line = candidate
    return lines + [line]


def render(index, product):
    slug, asset, title, label, copy, accent = product
    poster = Image.new("RGB", (W, H), INK)
    draw = ImageDraw.Draw(poster)
    draw.rectangle((0, 0, W, 10), fill=accent)
    draw.line((64, 141, 1016, 141), fill="#424c54", width=1)
    draw.rounded_rectangle((64, 49, 149, 114), radius=8, fill=WHITE)
    logo = Image.open(ASSETS / "logo.png").convert("RGBA")
    logo = logo.crop(logo.getbbox())
    logo.thumbnail((67, 49), Image.Resampling.LANCZOS)
    poster.paste(logo, (64 + (85 - logo.width) // 2, 49 + (65 - logo.height) // 2), logo)
    tracked(draw, 167, 65, "ANANT INDUSTRIES", mono(23), WHITE)
    tracked(draw, 167, 96, "HYDERABAD, INDIA", mono(16), MUTED, 1.5)
    draw.text((1016, 65), "THE STEEL SERIES", font=mono(21), fill=WHITE, anchor="rt")
    draw.text((1016, 96), f"PRODUCT {index:02d} / {len(PRODUCTS):02d}", font=mono(16), fill=MUTED, anchor="rt")

    tracked(draw, 65, 170, f"//  {label.upper()}", mono(22), accent)
    size = 109
    while max(sans(size, "Bold").getlength(line) for line in title) > 950:
        size -= 1
    assert size >= 80, title
    headline = sans(size, "Bold")
    draw.text((59, 212), title[0], font=headline, fill=WHITE, anchor="lt")
    draw.text((59, 212 + round(size * .88)), title[1], font=headline, fill=accent, anchor="lt")

    photo_top, photo_height = 416, 566
    photo = Image.open(ASSETS / asset)
    photo = ImageOps.fit(ImageOps.exif_transpose(photo).convert("RGB"), (952, photo_height), Image.Resampling.LANCZOS)
    poster.paste(photo, (64, photo_top))
    draw.rectangle((64, photo_top, 1015, photo_top + photo_height - 1), outline="#64717a")
    for x, dx in [(64, 1), (1015, -1)]:
        for y, dy in [(photo_top, 1), (photo_top + photo_height - 1, -1)]:
            draw.line((x, y, x + dx * 25, y), fill=accent, width=4)
            draw.line((x, y, x, y + dy * 25), fill=accent, width=4)

    tracked(draw, 65, 1007, f"FIG. {index:02d}  /  PRODUCT DETAIL", mono(16), MUTED, 1.5)
    copy_font = sans(38)
    lines = wrap(draw, copy, copy_font, 900)
    assert len(lines) <= 2, copy
    for i, line in enumerate(lines):
        draw.text((64, 1055 + i * 45), line, font=copy_font, fill=WHITE, anchor="lt")

    draw.line((64, 1177, 1016, 1177), fill="#424c54", width=1)
    draw.rounded_rectangle((64, 1205, 434, 1280), radius=38, fill=accent)
    tracked(draw, 94, 1234, "REQUEST A QUOTE", mono(23), INK, 1.5)
    draw.line((379, 1250, 400, 1229, 386, 1229), fill=INK, width=3)
    draw.line((400, 1229, 400, 1243), fill=INK, width=3)
    draw.text((1016, 1222), "anantindustry.in", font=sans(30, "Bold"), fill=WHITE, anchor="rt")
    draw.text((1016, 1260), "+91 77319 01313", font=mono(22), fill=MUTED, anchor="rt")
    poster.save(HERE / f"{slug}.jpg", quality=93, optimize=True, subsampling=0)


def gallery():
    cards = []
    for index, (slug, _, title, label, _, accent) in enumerate(PRODUCTS, 1):
        name = escape(" ".join(title).title())
        cards.append(f'''<article style="--accent:{accent}">
  <img src="{slug}.jpg" width="1080" height="1350" alt="{name} Instagram poster">
  <div class="detail"><div><p>{index:02d} / {escape(label)}</p><h2>{name}</h2></div>
  <a href="{slug}.jpg" download aria-label="Download {name} JPG">JPG ↓</a></div>
</article>''')
    (HERE / "index.html").write_text('''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>The Steel Series | Anant Industries</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101419;color:#f6f6f1;font:16px/1.5 system-ui,sans-serif}
main{width:min(1240px,calc(100% - 32px));margin:auto;padding:clamp(30px,7vw,90px) 0 48px}
header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:24px;border-bottom:1px solid #3b464f;padding-bottom:28px;margin-bottom:28px}
header p{margin:0;color:#bac3c9}header .eyebrow{font:600 14px/1.3 monospace;color:#c1fc63;letter-spacing:.13em}
h1{font-size:clamp(40px,8vw,96px);line-height:.98;letter-spacing:-.065em;margin:12px 0 14px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,305px),1fr));gap:24px}
article{margin:0;border:1px solid #3b464f;border-radius:14px;overflow:hidden;background:#171d23}
img{display:block;width:100%;height:auto;background:#20272d}.detail{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px}
.detail p{color:var(--accent);font-size:14px;margin:0 0 4px}.detail h2{margin:0;font-size:17px;line-height:1.25}
a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 16px;border-radius:999px;background:#c1fc63;color:#101419;text-decoration:none;font-weight:700;white-space:nowrap}
.detail a{background:var(--accent)}a:hover{filter:brightness(1.1)}a:focus-visible{outline:2px solid white;outline-offset:3px}
</style>
</head>
<body><main>
<header><div><p class="eyebrow">ANANT INDUSTRIES / CAMPAIGN KIT</p><h1>The Steel Series.</h1><p>Nine products. Nine Instagram-ready posters. 1080 × 1350 px.</p></div>
<a href="anant-instagram-posters.zip" download>Download all nine ↓</a></header>
<div class="grid">
''' + "\n".join(cards) + "\n</div></main></body></html>\n", encoding="utf-8")


if __name__ == "__main__":
    for index, product in enumerate(PRODUCTS, 1):
        render(index, product)
    gallery()
