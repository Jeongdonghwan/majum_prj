"""블로그 og 카드: public/og/blog-<글 slug>.jpg + blog.jpg(전체 글) + blog-home.jpg(블로그 홈), 1200x630 JPEG.
   WEBBLOG=1 python -I scripts/make_og.py           # content/webblog, 없는 것만
   WEBBLOG=1 python -I scripts/make_og.py --force   # 전부 다시
배경 = 그 글의 대표 사진(lib/blog.ts postImage 와 같은 규칙: 본문 첫 사진, 없으면 slug 해시로 6장 중 하나) 어둡게.
네이버는 가운데 정사각형으로 잘라 보이므로 글자는 가운데 600px 안쪽. deploy_blog.sh 가 빌드 전에 돌린다(public/og 는 커밋하지 않음).
인자 없이 WEBBLOG 도 없으면 자체 점검만 한다."""
import os, re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/og'
W, H, SAFE_L, SAFE_W = 1200, 630, 300, 600
BOLD, REG = 'C:/Windows/Fonts/malgunbd.ttf', 'C:/Windows/Fonts/malgun.ttf'
WINE = (226, 150, 162)
FALLBACK = ['hero', 'premium', 'crown-1', 'hairline-1', 'part-1', 'shaved-1']   # lib/blog.ts FALLBACK 와 같은 순서


def slug_hash(s):  # lib/blog.ts slugHash 와 같은 값
    h = 7
    for ch in s: h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    return h


def photo(slug, body=''):
    m = re.search(r'(?m)^\s*!\[[^\]]*\]\((/images/[^)\s]+)\)\s*$', body)
    return m.group(1) if m else f'/images/{FALLBACK[slug_hash(slug) % len(FALLBACK)]}.webp'


def wrap(d, text, font, width):
    lines, cur = [], ''
    for w in text.split(' '):
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width or not cur: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]


def card(path, title, bg, brand, phone):
    im = Image.open(ROOT / 'public' / bg.lstrip('/')).convert('RGB')
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im = im.crop(((im.width - W) // 2, (im.height - H) // 2, (im.width - W) // 2 + W, (im.height - H) // 2 + H))
    im = ImageEnhance.Brightness(im).enhance(0.36)
    d = ImageDraw.Draw(im)
    size = 54
    while True:
        f = ImageFont.truetype(BOLD, size); lines = wrap(d, title, f, SAFE_W)
        if len(lines) <= 4 or size <= 36: break
        size -= 4
    lh = int(size * 1.3); y = (H - lh * len(lines)) // 2 - 30
    d.text((SAFE_L, y - 50), 'DOT YOUR MIND · BLOG', font=ImageFont.truetype(REG, 22), fill=WINE)
    for i, ln in enumerate(lines): d.text((SAFE_L, y + i * lh), ln, font=f, fill=(255, 255, 255))
    d.text((SAFE_L, y + len(lines) * lh + 24), f'{brand}  {phone}', font=ImageFont.truetype(BOLD, 28), fill=(255, 255, 255))
    im.save(path, 'JPEG', quality=80, optimize=True)


def main(force):
    site = (ROOT / 'lib/site.ts').read_text(encoding='utf-8')
    brand = re.search(r"BRAND = '([^']+)'", site).group(1)
    phone = re.search(r"phone: '([^']+)'", site).group(1)
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = [('blog-home', f'{brand} 블로그, 두피문신 묻기 전에 읽는 글', '/images/designer.webp'),
            ('blog', '광주·전남·전북 두피문신·SMP 전체 글', '/images/hero.webp')]
    for f in sorted((ROOT / 'content' / 'webblog').glob('*.md')):
        if f.name.startswith('_'): continue
        t = f.read_text(encoding='utf-8')
        slug, title = re.search(r'(?m)^slug:\s*"?([^"\n]+)', t), re.search(r'(?m)^title:\s*"?([^"\n]+?)"?\s*$', t)
        if slug and title:
            s = slug.group(1).strip()
            jobs.append((f'blog-{s}', title.group(1).strip(), photo(s, t.split('---', 2)[-1])))
    n = 0
    for key, title, bg in jobs:
        p = OUT / f'{key}.jpg'
        if force or not p.exists(): card(p, title, bg, brand, phone); n += 1
    print(f'make_og: {n}장 새로 만듦 (전체 {len(jobs)})')


def demo():
    assert slug_hash('a') == 7 * 31 + 97
    assert photo('x', '글\n![광주 정수리](/images/crown-2.webp)\n') == '/images/crown-2.webp'
    assert photo('광주-두피문신', '사진 없음').startswith('/images/') and photo('광주-두피문신') in [f'/images/{x}.webp' for x in FALLBACK]
    print('demo ok')


if __name__ == '__main__':
    demo() if not os.environ.get('WEBBLOG') and len(sys.argv) < 2 else main('--force' in sys.argv)
