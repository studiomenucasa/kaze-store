"""
Turns the supplier photos in public/products/raw/ into the store's pictures.

    pip install opencv-python-headless numpy pillow
    python scripts/process_products.py

Writes 1000x1000 and 480x480 .webp files on pure white to public/products/.
Small originals (460-800 px) were enlarged once with an ESRGAN model; those
versions are in raw/sharpened/. Bundles are built from the exact keyboard and
the exact mousepad of each variant.
"""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
R = str(ROOT / 'public/products/raw') + '/'
OUT = ROOT / 'public/products'
S = 1000
RESULT = {}


def up(name):
    return cv2.imread(R + f'sharpened/{name}.webp')


def rr(w, h, r, ss=4):
    m = np.zeros((h * ss, w * ss), 'uint8')
    r *= ss
    W, H = w * ss, h * ss
    r = int(r)
    cv2.rectangle(m, (r, 0), (W - r - 1, H - 1), 255, -1)
    cv2.rectangle(m, (0, r), (W - 1, H - r - 1), 255, -1)
    for x, y in ((r, r), (W - r - 1, r), (r, H - r - 1), (W - r - 1, H - r - 1)):
        cv2.circle(m, (x, y), r, 255, -1)
    return cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA)


def fit(img, w=None, h=None):
    H, W = img.shape[:2]
    s = min((w or 1e9) / W, (h or 1e9) / H)
    return cv2.resize(
        img, (round(W * s), round(H * s)), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_LANCZOS4
    )


def sharp(a, amt=0.5, sig=1.1):
    b = cv2.GaussianBlur(a, (0, 0), sig)
    return cv2.addWeighted(a, 1 + amt, b, -amt, 0)


def canvas():
    return np.full((S, S, 3), 255, 'uint8')


def put(c, img, mask, x, y, shadow=None):
    h, w = img.shape[:2]
    if shadow:
        for dy, sig, op in shadow:
            m = np.zeros((S, S), 'float32')
            yy = y + dy
            m[max(0, yy) : yy + h, x : x + w] = mask[: S - yy] / 255.0
            m = cv2.GaussianBlur(m, (0, 0), sig) * op
            c[:] = (c * (1 - m[..., None]) + np.array([44, 32, 20]) * m[..., None]).round().astype('uint8')
    a = mask[..., None] / 255.0
    c[y : y + h, x : x + w] = (c[y : y + h, x : x + w] * (1 - a) + img * a).round().astype('uint8')


SH = [(4, 5, 0.20), (20, 24, 0.20)]


def save(n, c):
    RESULT[n] = c


# --- K8 chassis cutout
def k8():
    k = cv2.imread(R + 'k8-blueberry-raw.jpg')
    ss = 4
    x0, y0, x1, y1 = 73.6, 398.4, 1405.2, 879.6
    ox, oy = 60, 390
    w, h = 1356, 500
    m = np.zeros((h * ss, w * ss), 'uint8')
    b = rr(round((x1 - x0) * ss), round((y1 - y0) * ss), 23 * ss, 1)
    X, Y = round((x0 - ox) * ss), round((y0 - oy) * ss)
    m[Y : Y + b.shape[0], X : X + b.shape[1]] = b
    # little side connectivity slider that sticks out of the left edge
    pts = np.array(
        [
            [75, 478],
            [73.6, 480],
            [71, 484],
            [70.2, 488],
            [70.4, 492],
            [72.6, 499],
            [73.4, 506],
            [73, 514],
            [70.6, 521],
            [69.8, 526],
            [70.2, 531],
            [73, 535],
            [75, 536],
        ]
    )
    cv2.fillPoly(m, [np.round((pts - [ox, oy]) * ss).astype(int)], 255)
    m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA)
    im = k[oy : oy + h, ox : ox + w].copy()
    # keep edge colour free of the navy/grey backdrop
    er = cv2.erode((m > 250).astype('uint8'), np.ones((3, 3)))
    bad = ((er == 0)).astype('uint8')
    dist = cv2.dilate(im * er[..., None], np.ones((5, 5)))
    im = np.where(bad[..., None] == 1, np.where(dist > 0, dist, im), im).astype('uint8')
    return im, m


kb, km = k8()


def dark(im):
    f = im.astype('float32') / 255
    l = f @ np.array([0.114, 0.587, 0.299], 'float32')
    # tonal remap of the same photo: cream -> graphite, navy -> near black, kept matte
    t = np.interp(l, [0, 0.12, 0.3, 0.62, 0.8, 0.92, 1], [0.03, 0.05, 0.075, 0.17, 0.225, 0.27, 0.36])
    return (np.stack([t * 1.05, t * 1.0, t * 0.97], -1).clip(0, 1) * 255).astype('uint8')


kd = dark(kb)


def scaled(im, m, w):
    return fit(im, w=w), fit(m, w=w)


for n, i in (('k8-blueberry', kb), ('k8-matte-black', kd)):
    c = canvas()
    a, m = scaled(i, km, 930)
    put(c, a, m, (S - a.shape[1]) // 2, (S - a.shape[0]) // 2 - 10, SH)
    save(n, sharp(c, 0.25, 0.8))
# --- mousepads flattened to a true 800x300 top view
PW, PH = 1840, 690


def rect(p, q):
    a = up(p)
    H = cv2.getPerspectiveTransform(np.float32(q), np.float32([[0, 0], [PW, 0], [PW, PH], [0, PH]]))
    return cv2.warpPerspective(a, H, (PW, PH), flags=cv2.INTER_LANCZOS4)


q = [[49, 28], [1562, 170], [1562, 771], [49, 961]]
pads = {'topo-black': rect('mousepad-topo-black', q), 'topo-white': rect('mousepad-topo-white', q)}
a = cv2.imread(R + 'mousepad-anime-raw.jpg')[238:681, 25:1034]
pads['anime-blue-eyes'] = cv2.resize(
    a, (PW, round(PW * a.shape[0] / a.shape[1])), interpolation=cv2.INTER_LANCZOS4
)


# --- coolers
def lum(a, f=1.7):
    x = np.arange(256.0)
    y = np.where(x > 205, 255 - (255 - x) * np.interp(x, [205, 235], [1, f]), x)
    return cv2.LUT(a, y.clip(0, 255).astype('uint8'))


def bbox(a, t=246):
    g = a.min(2) < t
    ys = np.where(g.any(1))[0]
    xs = np.where(g.any(0))[0]
    return a[ys[0] : ys[-1] + 1, xs[0] : xs[-1] + 1]


def center(n, a, w, h, dy=0):
    c = canvas()
    i = fit(a, w, h)
    y, x = (S - i.shape[0]) // 2 + dy, (S - i.shape[1]) // 2
    c[y : y + i.shape[0], x : x + i.shape[1]] = i
    save(n, c)
    return c


s = up('cooler-silver')
s[(s.min(2) > 250)] = 255
center('cooler-silver-black', bbox(s), 840, 840)
w = lum(up('cooler-white'))
center('cooler-arctic-white', bbox(w, 250), 850, 850)
# --- DY68
d = up('dy68')
lab = cv2.cvtColor(d, cv2.COLOR_BGR2LAB).astype(int)
fg = ((lab[..., 0] < 165) | (abs(lab[..., 2] - 128) > 22)).astype('uint8')
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(2, (9, 9)))
n, l, st, _ = cv2.connectedComponentsWithStats(fg)
i = 1 + st[1:, 4].argmax()
o = (l == i).astype('uint8')
cv2.circle(o, (487, 501), 349, 1, -1)
o = cv2.morphologyEx(o, cv2.MORPH_CLOSE, cv2.getStructuringElement(2, (41, 41)))
cs, _ = cv2.findContours(o, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
o[:] = 0
cv2.drawContours(o, cs, -1, 1, -1)
m = cv2.GaussianBlur(o * 255, (0, 0), 6)
m = cv2.erode(((m > 127) * 255).astype('uint8'), np.ones((3, 3)))
m = cv2.GaussianBlur(m, (0, 0), 1.3)
x, y, ww, hh = cv2.boundingRect((m > 8).astype('uint8'))
d = cv2.bilateralFilter(d, 7, 18, 5)[y : y + hh, x : x + ww]
m = m[y : y + hh, x : x + ww]
c = canvas()
a, mm = fit(d, h=840), fit(m, h=840)
put(c, a, mm, (S - a.shape[1]) // 2, 72, [(16, 20, 0.18)])
save('cooler-dy68-compact', sharp(c, 0.35, 1))


# --- earphones
def fade(c, top=0, bot=0):
    y = np.arange(S, dtype='float32')
    a = np.ones(S, 'float32')
    if top:
        a *= np.clip(y / top, 0, 1)
    if bot:
        a *= np.clip((S - 1 - y) / bot, 0, 1)
    a = (a * a * (3 - 2 * a))[:, None, None]
    return (255 - (255 - c.astype('float32')) * a).round().astype('uint8')


e = up('kz-edx-gold')
e[e.min(2) > 250] = 255
e = bbox(e)
c = canvas()
i = fit(e, w=860, h=900)
c[S - i.shape[0] :, (S - i.shape[1]) // 2 : (S - i.shape[1]) // 2 + i.shape[1]] = i
save('iem-kz-edx-gold-smoke', fade(c, 0, 150))
t = up('kz-starlight').astype('float32')
H, W = t.shape[:2]
g = t.mean(2)
sp = t.max(2) - t.min(2)
yy, xx = np.mgrid[0:H, 0:W]
xx = xx / W * 2 - 1
yy = yy / H * 2 - 1
B = np.stack([xx**i * yy**j for i in range(7) for j in range(7 - i)], -1)
ok = (sp < 8) & (g > 200)
edge = cv2.dilate(((g < 195) | (sp > 14)).astype('uint8'), np.ones((25, 25))) == 0
ok &= edge
for _ in range(4):
    co, *_r = np.linalg.lstsq(B[ok][::7], g[ok][::7], rcond=None)
    bg = B @ co
    ok &= abs(g - bg) < 4
t = (t / bg[..., None] * 255).clip(0, 255)
t = np.where(t > 205, 205 + (t - 205) * (50 / 42.0), t).clip(0, 255).astype('uint8')
c = canvas()
i = cv2.resize(t, (960, 960), interpolation=cv2.INTER_AREA if W > 960 else cv2.INTER_LANCZOS4)
c[20:980, 10:970] = i
save('iem-kz-starlight-black', fade(c, 130, 130))

# --- mobile pack
m0 = cv2.imread(R + 'mobile-pack-raw.jpg')
H, W = m0.shape[:2]
hsv = cv2.cvtColor(m0, cv2.COLOR_BGR2HSV)
b, g, r = [m0[..., i].astype(int) for i in range(3)]
cy = ((b - r > 45) & (g - r > 25)).astype('uint8')
# protect interior (sleeves, tin, box artwork)
prot = np.zeros((H, W), 'uint8')
for x0, y0, x1, y1, rad in ((45, 140, 480, 766, 72), (520, 142, 950, 778, 72), (682, 384, 962, 826, 3)):
    q = rr(x1 - x0, y1 - y0, rad) > 127
    prot[y0:y1, x0:x1] |= q.astype('uint8')
cy[prot == 1] = 0
ff = cy * 255
ff = cv2.copyMakeBorder(ff, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=255)
mk = np.zeros((H + 4, W + 4), 'uint8')
cv2.floodFill(ff, mk, (0, 0), 128)
bg = (ff[1:-1, 1:-1] == 128).astype('uint8')
gc = np.full((H, W), cv2.GC_PR_FGD, 'uint8')
gc[cv2.erode(bg, np.ones((7, 7))) == 1] = cv2.GC_BGD
gc[(bg == 1) & (gc != 0)] = cv2.GC_PR_BGD
gc[prot == 1] = cv2.GC_FGD
B = np.zeros((1, 65))
F = np.zeros((1, 65))
cv2.grabCut(m0, gc, None, B, F, 4, cv2.GC_INIT_WITH_MASK)
fg = ((gc == 1) | (gc == 3)).astype('uint8')
n, l, st, _ = cv2.connectedComponentsWithStats(fg)
fg = (l == 1 + st[1:, 4].argmax()).astype('uint8')
cs, _ = cv2.findContours(fg, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
o = fg * 0
cv2.drawContours(o, cs, -1, 1, -1)


def fill(a, x0, y0, x1, y1, k=5, toponly=False):
    top = cv2.GaussianBlur(
        a[y0 - k : y0].astype('float32').mean(0, keepdims=True)[:, x0 - 12 : x1 + 12], (0, 0), 5
    )[:, 12:-12]
    bot = cv2.GaussianBlur(
        a[y1 : y1 + k].astype('float32').mean(0, keepdims=True)[:, x0 - 12 : x1 + 12], (0, 0), 5
    )[:, 12:-12]
    if toponly:
        bot = top
    t = np.linspace(0, 1, y1 - y0)[:, None, None]
    p = top * (1 - t) + bot * t
    rng = np.random.default_rng(1)
    n = cv2.GaussianBlur(rng.normal(0, 1, (y1 - y0, x1 - x0)).astype('float32'), (0, 0), 0.8)[..., None] * 2.2
    w = cv2.GaussianBlur(
        cv2.copyMakeBorder(np.ones((y1 - y0 - 4, x1 - x0 - 4), 'float32'), 2, 2, 2, 2, cv2.BORDER_CONSTANT),
        (0, 0),
        1,
    )[..., None]
    a[y0:y1, x0:x1] = (a[y0:y1, x0:x1] * (1 - w) + (p + n) * w).clip(0, 255).astype('uint8')


im = m0.copy()
fill(im, 532, 587, 664, 620)
fill(im, 703, 667, 750, 684, 2, True)
fill(im, 703, 741, 750, 758, 2, True)
fill(im, 671, 592, 679, 622, 3)
fill(im, 786, 718, 953, 755)
mm = cv2.GaussianBlur(o * 255, (0, 0), 3)
mm = ((mm > 132) * 255).astype('uint8')
mm = cv2.GaussianBlur(mm, (0, 0), 0.9)


# box corners stay crisp
def despill(a):
    f = a.astype('int32')
    edge = (cv2.erode(o, np.ones((7, 7))) == 0) & (mm > 0)
    lim = f[..., 2] + 14
    f[..., 0] = np.where(edge, np.minimum(f[..., 0], lim), f[..., 0])
    f[..., 1] = np.where(edge, np.minimum(f[..., 1], lim), f[..., 1])
    return f.clip(0, 255).astype('uint8')


im = despill(im)


def place(n, im, mk, w=None, h=None):
    x, y, ww, hh = cv2.boundingRect((mk > 8).astype('uint8'))
    a = fit(im[y : y + hh, x : x + ww], w, h)
    m = fit(mk[y : y + hh, x : x + ww], w, h)
    c = canvas()
    put(c, a, m, (S - a.shape[1]) // 2, (S - a.shape[0]) // 2 - 12, SH)
    save(n, sharp(c, 0.3, 0.8))


place('bundle-all-in-one-mobile', im, mm, w=920)
ml = mm.copy()
ml[:, 489:] = 0
ml = cv2.min(ml, cv2.copyMakeBorder(rr(449, 665, 62), 120, H - 785, 40, W - 489, cv2.BORDER_CONSTANT))
place('pack-finger-sleeves', im, ml, h=880)


# --- isolated topo pads (flat + rolled view from the original photo)
def bb(a, t=247):
    g = a.min(2) < t
    ys = np.where(g.any(1))[0]
    xs = np.where(g.any(0))[0]
    return a[ys[0] : ys[-1] + 1, xs[0] : xs[-1] + 1]


for k in ('topo-black', 'topo-white'):
    a = bb(up(f'mousepad-{k}'))
    i = fit(a, w=930)
    c = canvas()
    y = (S - i.shape[0]) // 2
    c[y : y + i.shape[0], 35 : 35 + i.shape[1]] = i
    save(f'mousepad-{k}', c)


def pad(k, w):
    a = pads[k]
    ins = (5, 3) if 'topo' in k else (4, 4)
    a = a[ins[1] : -ins[1], ins[0] : -ins[0]]
    a = fit(a, w=w)
    return a, rr(a.shape[1], a.shape[0], w * (0.026 if 'topo' in k else 0.012))


a, m = pad('anime-blue-eyes', 930)
c = canvas()
put(c, a, m, 35, (S - a.shape[0]) // 2 - 10, SH)
save('mousepad-anime-blue-eyes', c)
km_full = km


# --- bundles: exact pad on top, exact keyboard in front of it
def bundle(n, board, pk):
    c = canvas()
    k = np.dstack([board, km_full])
    a, m = pad(pk, 930)
    tot = a.shape[0] + 190
    y = (S - tot) // 2 - 8
    put(c, a, m, 35, y, SH)
    kk, km = fit(k[..., :3].copy(), w=790), fit(k[..., 3].copy(), w=790)
    put(c, kk, km, 105, y + tot - kk.shape[0], [(5, 6, 0.38), (22, 22, 0.34)])
    save(n, sharp(c, 0.22, 0.8))


bundle('bundle-k8-blueberry-topo-white', kb, 'topo-white')
bundle('bundle-k8-black-topo-black', kd, 'topo-black')
bundle('bundle-k8-black-anime', kd, 'anime-blue-eyes')

# --- export
for name, picture in RESULT.items():
    full = Image.fromarray(cv2.cvtColor(picture, cv2.COLOR_BGR2RGB))
    full.save(OUT / f'{name}.webp', quality=90, method=6)
    full.resize((480, 480), Image.LANCZOS).save(OUT / f'{name}-480.webp', quality=86, method=6)
    print(name)
