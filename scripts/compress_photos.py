"""Shrinks every JPG/PNG/WebP in public/assets/photos to phone-friendly size.
Run once after adding photos:  pip install pillow  &&  python3 scripts/compress_photos.py
Originals are copied to photos-originals/ first."""
import pathlib, shutil
from PIL import Image, ImageOps

photos = pathlib.Path(__file__).parent.parent / 'public' / 'assets' / 'photos'
backup = photos.parents[2] / 'photos-originals'
backup.mkdir(exist_ok=True)
for f in sorted(photos.iterdir()):
    if f.suffix.lower() not in {'.jpg', '.jpeg', '.png', '.webp'}:
        continue
    if not (backup / f.name).exists():
        shutil.copy2(f, backup / f.name)
    img = ImageOps.exif_transpose(Image.open(backup / f.name))  # keeps phone photos upright
    img.thumbnail((1600, 1600))
    if f.suffix.lower() in {'.jpg', '.jpeg'}:
        img = img.convert('RGB')
    img.save(f, quality=82, optimize=True)
    print(f'{f.name}: {f.stat().st_size // 1024} KB')
