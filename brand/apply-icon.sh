#!/bin/sh
# Makes every picture of the logo that Pier Server has of its own.
#
#   brand/apply-icon.sh <mark.svg> <icon.svg>
#
# mark.svg: the white shape alone, on nothing.  ->  pages/icon.png        (sign-in page)
# icon.svg: the full square icon, no round corners  ->  docs/images/icon.png  (README), pages/tab.png (browser tab)
#
# web/ is not touched: its logo comes with the build of the Mac app (npm run update-web).
# Needs python3 with Pillow, and render.py (headless Chrome). PIER_RENDER says where render.py is.
set -eu
if [ $# -ne 2 ] || [ ! -f "$1" ] || [ ! -f "$2" ]; then
  echo "Use: brand/apply-icon.sh <mark.svg> <icon.svg>" >&2
  exit 2
fi
root=$(cd "$(dirname "$0")/.." && pwd)
render=${PIER_RENDER:-$root/../tools/render.py}
[ -f "$render" ] || { echo "render.py was not found at $render. Set PIER_RENDER." >&2; exit 1; }
work=$(mktemp -d "${TMPDIR:-/tmp}/pier-icon.XXXXXX")
trap 'rm -rf "$work"' EXIT

python3 "$render" "$1" "$work/mark.png" 1024
python3 "$render" "$2" "$work/icon.png" 1024
python3 - "$work" "$root" <<'PY'
import sys
from PIL import Image, ImageDraw

work, root = sys.argv[1:]

# The shape fills 80% of the picture, in the middle, as the old one did.
mark = Image.open(f"{work}/mark.png").convert("RGBA")
box = mark.getchannel("A").getbbox()
if not box:
    sys.exit("The mark is empty.")
mark = mark.crop(box)
size, inside = 200, 160
scale = inside / max(mark.size)
mark = mark.resize([max(1, round(n * scale)) for n in mark.size], Image.LANCZOS)
page = Image.new("RGBA", (size, size), (255, 255, 255, 0))
page.paste(mark, ((size - mark.width) // 2, (size - mark.height) // 2))
page.save(f"{root}/pages/icon.png", optimize=True)

icon = Image.open(f"{work}/icon.png").convert("RGBA")
mask = Image.new("L", (2048, 2048))
ImageDraw.Draw(mask).rounded_rectangle((0, 0, 2047, 2047), radius=458, fill=255)
# A thin light grey edge, so a white icon does not vanish on a white page.
edge = Image.new("L", (2048, 2048))
ImageDraw.Draw(edge).rounded_rectangle((0, 0, 2047, 2047), radius=458, outline=255, width=20)
icon.paste((208, 212, 219, 255), (0, 0), edge.resize(icon.size, Image.LANCZOS))
icon.putalpha(mask.resize(icon.size, Image.LANCZOS))
icon.resize((64, 64), Image.LANCZOS).save(f"{root}/pages/tab.png", optimize=True)
icon.resize((330, 330), Image.LANCZOS).save(f"{root}/docs/images/icon.png", optimize=True)
PY
echo "New: pages/icon.png, pages/tab.png, docs/images/icon.png"
