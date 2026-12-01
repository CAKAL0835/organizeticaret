"""Yarış Kazan logosundan iki uygulamanın tüm ikonlarını üretir.

Kullanım (proje kökünden):
    python scripts/generate_icons.py

Kaynak: design/brand/yariskazan-logo-1024.jpg (1024x1024, köşeleri beyaz yuvarlatılmış kare)
Üretilenler:
  - Android: mipmap-*/ic_launcher*.png, uyarlanabilir ikon arka plan rengi, drawable*/splash.png
  - Web: public/logo.png, public/icons/icon-*.png (PWA), public/favicon.png
  - Google Play: cikti/*-play-icon-512.png
Yönetim uygulamasının ikonlarına turuncu "YÖNETİM" şeridi eklenir.
"""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = os.path.join(ROOT, "design", "brand", "yariskazan-logo-1024.jpg")
FONT = r"C:\Windows\Fonts\arialbd.ttf"
SPLASH_BG = (13, 19, 34)  # #0d1322 uygulama zemini
ORANGE = (255, 107, 0)

DENSITIES = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}
PWA_SIZES = [72, 96, 128, 144, 152, 192, 384, 512]


def rounded_mask(size, radius):
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    return mask


def load_logo():
    """Beyaz köşeleri şeffaf yapılmış logo ve logonun kendi zemin rengi."""
    img = Image.open(SOURCE).convert("RGB")
    size = img.width
    # Kaynakta koyu kare kenardan ~4 px içeride başlıyor, köşe yarıçapı ~90 px
    inset = 6
    inner = img.crop((inset, inset, size - inset, size - inset))
    logo = inner.convert("RGBA")
    logo.putalpha(rounded_mask(inner.width, 84))
    # Kenar şeridinin ortalaması = logonun zemin rengi (uyarlanabilir ikon arka planı)
    strip = img.crop((size // 2 - 200, 20, size // 2 + 200, 60)).resize((1, 1), Image.LANCZOS)
    return logo, strip.getpixel((0, 0))


def full_square(logo, bg):
    """Köşeleri logonun zemin rengiyle doldurulmuş, kenarsız kare (maskelenen ikonlar için)."""
    square = Image.new("RGBA", logo.size, bg + (255,))
    square.alpha_composite(logo)
    return square


def add_admin_band(img):
    """Logonun alt kısmına turuncu 'YÖNETİM' şeridi ekler (yönetim uygulamasını ayırt etmek için)."""
    img = img.copy()
    w, h = img.size
    draw = ImageDraw.Draw(img)
    band_w, band_h = int(w * 0.62), int(h * 0.13)
    x0, y0 = (w - band_w) // 2, int(h * 0.70)
    draw.rounded_rectangle((x0, y0, x0 + band_w, y0 + band_h), radius=band_h // 2, fill=ORANGE + (255,), outline=(255, 255, 255, 255), width=max(2, w // 200))
    font = ImageFont.truetype(FONT, int(band_h * 0.62))
    text = "YÖNETİM"
    tb = draw.textbbox((0, 0), text, font=font)
    tx = x0 + (band_w - (tb[2] - tb[0])) // 2 - tb[0]
    ty = y0 + (band_h - (tb[3] - tb[1])) // 2 - tb[1]
    draw.text((tx, ty), text, font=font, fill=(255, 255, 255, 255))
    return img


def save(img, path, size=None):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    out = img.resize((size, size), Image.LANCZOS) if size else img
    out.save(path, optimize=True)


def android_icons(res_dir, logo, bg):
    square = full_square(logo, bg)
    for name, scale in DENSITIES.items():
        folder = os.path.join(res_dir, f"mipmap-{name}")
        legacy = round(48 * scale)
        # Eski Android: logonun kendi yuvarlak köşeli karesi
        save(logo, os.path.join(folder, "ic_launcher.png"), legacy)
        # Yuvarlak ikon: kare logodan daire kesit
        circle = square.resize((legacy, legacy), Image.LANCZOS)
        cmask = Image.new("L", (legacy, legacy), 0)
        ImageDraw.Draw(cmask).ellipse((0, 0, legacy - 1, legacy - 1), fill=255)
        circle.putalpha(cmask)
        save(circle, os.path.join(folder, "ic_launcher_round.png"))
        # Uyarlanabilir ikon ön katmanı: 108dp tuvalin %70'i; görünen 72dp (%66.7) alan tamamen logonun içinde
        # kalır ve daire maskesinde alt şerit kesilmez
        canvas = round(108 * scale)
        fg = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
        inner = round(canvas * 0.70)
        offset = (canvas - inner) // 2
        fg.alpha_composite(square.resize((inner, inner), Image.LANCZOS), (offset, offset))
        save(fg, os.path.join(folder, "ic_launcher_foreground.png"))

    color = "#%02X%02X%02X" % bg
    with open(os.path.join(res_dir, "values", "ic_launcher_background.xml"), "w", encoding="utf-8") as f:
        f.write(f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">{color}</color>\n</resources>\n')

    # Açılış ekranları: mevcut boyutlar korunur, koyu zemin + ortada logo
    for folder in os.listdir(res_dir):
        path = os.path.join(res_dir, folder, "splash.png")
        if folder.startswith("drawable") and os.path.exists(path):
            w, h = Image.open(path).size
            splash = Image.new("RGBA", (w, h), SPLASH_BG + (255,))
            side = int(min(w, h) * 0.42)
            splash.alpha_composite(logo.resize((side, side), Image.LANCZOS), ((w - side) // 2, (h - side) // 2))
            splash.convert("RGB").save(path, optimize=True)


def web_icons(public_dir, logo, bg, with_pwa):
    save(logo, os.path.join(public_dir, "logo.png"), 512)
    save(logo, os.path.join(public_dir, "favicon.png"), 64)
    if with_pwa:
        square = full_square(logo, bg)
        for size in PWA_SIZES:
            save(square, os.path.join(public_dir, "icons", f"icon-{size}x{size}.png"), size)


def main():
    logo, bg = load_logo()
    admin_logo = add_admin_band(logo)

    android_icons(os.path.join(ROOT, "android", "app", "src", "main", "res"), logo, bg)
    android_icons(os.path.join(ROOT, "admin-panel", "android", "app", "src", "main", "res"), admin_logo, bg)

    web_icons(os.path.join(ROOT, "public"), logo, bg, with_pwa=True)
    web_icons(os.path.join(ROOT, "admin-panel", "public"), admin_logo, bg, with_pwa=False)

    # Google Play mağaza ikonu: 512x512, kenarsız kare (Play köşeleri kendisi yuvarlar)
    save(full_square(logo, bg), os.path.join(ROOT, "cikti", "YarisKazan-play-icon-512.png"), 512)
    save(full_square(admin_logo, bg), os.path.join(ROOT, "cikti", "YarisKazanYonetim-play-icon-512.png"), 512)
    print("İkonlar üretildi. Logo zemin rengi:", "#%02X%02X%02X" % bg)


if __name__ == "__main__":
    main()
