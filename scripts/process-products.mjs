import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(process.cwd());
const RAW_DIR = path.join(ROOT, 'public', 'products', 'raw');
const OUT_DIR = path.join(ROOT, 'public', 'products');
const CANVAS = 1000;
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

async function makeRoundedMask(width, height, radius) {
  return Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" ry="${radius}" fill="#fff"/>
    </svg>`
  );
}

async function makeSoftShadow(width, height, radius, spread = 24, opacity = 0.16) {
  const pad = spread * 2;
  const svg = Buffer.from(
    `<svg width="${width + pad}" height="${height + pad}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="s" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="${spread * 0.65}"/>
        </filter>
      </defs>
      <rect x="${spread}" y="${spread + 8}" width="${width}" height="${height}" rx="${radius}" ry="${radius}" fill="rgba(15,23,42,${opacity})" filter="url(#s)"/>
    </svg>`
  );
  return { buffer: await sharp(svg).png().toBuffer(), pad };
}

/**
 * Place a product buffer neatly centered on a pure 1000x1000 #FFFFFF canvas.
 */
async function placeOnWhiteCanvas(inputBuffer, maxW, maxH, options = {}) {
  const { radius = 0, shadow = false, sharpenSigma = 0, allowUpscale = false } = options;

  let pipeline = sharp(inputBuffer).resize(maxW, maxH, {
    fit: 'inside',
    withoutEnlargement: !allowUpscale,
    kernel: sharp.kernel.lanczos3,
  });

  if (sharpenSigma > 0) {
    pipeline = pipeline.sharpen({ sigma: sharpenSigma });
  }

  let prodBuf = await pipeline.png().toBuffer();
  const meta = await sharp(prodBuf).metadata();
  const pw = meta.width;
  const ph = meta.height;

  if (radius > 0) {
    const mask = await makeRoundedMask(pw, ph, radius);
    prodBuf = await sharp(prodBuf)
      .ensureAlpha()
      .composite([{ input: mask, blend: 'dest-in' }])
      .png()
      .toBuffer();
  }

  const composites = [];
  if (shadow) {
    const { buffer: shBuf, pad } = await makeSoftShadow(pw, ph, radius || 16, 22, 0.16);
    composites.push({
      input: shBuf,
      left: Math.round((CANVAS - (pw + pad)) / 2),
      top: Math.round((CANVAS - (ph + pad)) / 2),
    });
  }

  composites.push({
    input: prodBuf,
    left: Math.round((CANVAS - pw) / 2),
    top: Math.round((CANVAS - ph) / 2),
  });

  return sharp({
    create: {
      width: CANVAS,
      height: CANVAS,
      channels: 4,
      background: WHITE,
    },
  })
    .composite(composites)
    .flatten({ background: WHITE })
    .webp({ quality: 92, effort: 5 });
}

/**
 * Flood-fill from the 4 outer edges to turn connected uniform cyan backdrop pixels
 * into transparent pixels WITHOUT touching cyan sleeves inside the closed black EVA case.
 */
async function removeCyanOuterBackground(filePath) {
  const { data, info } = await sharp(filePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  // Check if a pixel matches the bright sky/cyan backdrop around the pack
  const isBackdrop = (idx, x, y) => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    // Protect interior cyan finger-sleeves pocket inside the left half of the EVA case
    if (x > 65 && x < 430 && y > 475 && y < 715) return false;
    const brightCyan = b - r > 34 && g - r > 22 && b > 120 && g > 110;
    const tealShadow = b - r > 26 && g - r > 18 && b > 65 && g > 58 && r < 115;
    return brightCyan || tealShadow;
  };

  const push = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const p = y * width + x;
    if (visited[p]) return;
    const idx = p * channels;
    if (isBackdrop(idx, x, y)) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  // Seed from all 4 outer borders
  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    const y = (p - x) / width;
    push(x - 1, y);
    push(x + 1, y);
    push(x, y - 1);
    push(x, y + 1);
  }

  // Turn visited outer backdrop transparent
  for (let p = 0; p < width * height; p++) {
    if (visited[p]) {
      data[p * channels + 3] = 0;
    }
  }

  // Soft 1-pass edge feather & cyan spill suppression around removed pixels
  const copy = new Uint8Array(data);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      if (visited[p]) continue;
      let bgNeighbors = 0;
      if (visited[p - 1]) bgNeighbors++;
      if (visited[p + 1]) bgNeighbors++;
      if (visited[p - width]) bgNeighbors++;
      if (visited[p + width]) bgNeighbors++;
      if (bgNeighbors > 0) {
        const idx = p * channels;
        const r = copy[idx];
        const g = copy[idx + 1];
        const b = copy[idx + 2];
        // Feather semi-cyan anti-aliased fringe pixels cleanly
        if (b - r > 35 && g - r > 20) {
          data[idx + 3] = Math.round(copy[idx + 3] * 0.25);
        } else if (bgNeighbors >= 2) {
          data[idx + 3] = Math.round(copy[idx + 3] * 0.72);
        }
      }
    }
  }

  return sharp(data, { raw: { width, height, channels } })
    .trim({ threshold: 8 })
    .png()
    .toBuffer();
}

/**
 * Clean outer light-grey studio vignette toward pure #FFFFFF so KZ Starlight blends seamlessly.
 */
async function cleanLightGreyStudioBg(filePath) {
  const { data, info } = await sharp(filePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const neutral = maxC - minC < 16;
    if (neutral && minC >= 188) {
      const t = Math.min(1, (minC - 188) / 30);
      data[i] = Math.round(r + (255 - r) * t);
      data[i + 1] = Math.round(g + (255 - g) * t);
      data[i + 2] = Math.round(b + (255 - b) * t);
    }
  }

  const outBuf = await sharp(data, { raw: { width, height, channels } })
    .png()
    .toBuffer();

  const whiteEdgeMask = Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="l" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <linearGradient id="r" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <linearGradient id="b" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>
      </defs>
      <rect x="0" y="0" width="42" height="${height}" fill="url(#l)"/>
      <rect x="${width - 42}" y="0" width="42" height="${height}" fill="url(#r)"/>
      <rect x="0" y="0" width="${width}" height="32" fill="url(#t)"/>
      <rect x="0" y="${height - 32}" width="${width}" height="32" fill="url(#b)"/>
    </svg>`
  );

  return sharp(outBuf)
    .composite([{ input: whiteEdgeMask }])
    .flatten({ background: WHITE })
    .trim({ threshold: 8 })
    .png()
    .toBuffer();
}

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  // 1. Free Wolf K8 Blueberry Keyboard (crop strictly to chassis, removing blue/Chinese text banner!)
  const k8Crop = await sharp(path.join(RAW_DIR, 'k8-blueberry-raw.jpg'))
    .extract({ left: 69, top: 394, width: 1340, height: 488 })
    .png()
    .toBuffer();

  await (
    await placeOnWhiteCanvas(k8Crop, 890, 420, { radius: 22, shadow: true })
  ).toFile(path.join(OUT_DIR, 'k8-blueberry.webp'));
  console.log('✓ k8-blueberry.webp');

  // 2. Free Wolf K8 Matte Black edition (clean stealth tonal transform from same razor-sharp crop)
  const k8DarkCrop = await sharp(k8Crop)
    .modulate({ saturation: 0.08, brightness: 0.52 })
    .linear(1.22, -48)
    .png()
    .toBuffer();

  await (
    await placeOnWhiteCanvas(k8DarkCrop, 890, 420, { radius: 22, shadow: true })
  ).toFile(path.join(OUT_DIR, 'k8-matte-black.webp'));
  console.log('✓ k8-matte-black.webp');

  // 3. Anime Blue-Eyes Mousepad (crop strictly to center artwork — zero Chinese text & collage boxes!)
  const animeCrop = await sharp(path.join(RAW_DIR, 'mousepad-anime-raw.jpg'))
    .extract({ left: 26, top: 242, width: 1028, height: 434 })
    .png()
    .toBuffer();

  await (
    await placeOnWhiteCanvas(animeCrop, 890, 420, { radius: 18, shadow: true })
  ).toFile(path.join(OUT_DIR, 'mousepad-anime-blue-eyes.webp'));
  console.log('✓ mousepad-anime-blue-eyes.webp');

  // 4. Magnetic Phone Cooler — Silver/Black (-12°C LED)
  const coolerSilver = await sharp(path.join(RAW_DIR, 'cooler-silver-raw.jpg'))
    .trim({ threshold: 18 })
    .png()
    .toBuffer();
  await (
    await placeOnWhiteCanvas(coolerSilver, 760, 760, { sharpenSigma: 0.45 })
  ).toFile(path.join(OUT_DIR, 'cooler-silver-black.webp'));
  console.log('✓ cooler-silver-black.webp');

  // 5. Magnetic Phone Cooler — Arctic White/Blue (-15°C LED)
  const coolerWhite = await sharp(path.join(RAW_DIR, 'cooler-white-raw.jpg'))
    .trim({ threshold: 18 })
    .png()
    .toBuffer();
  await (
    await placeOnWhiteCanvas(coolerWhite, 760, 760, { sharpenSigma: 0.45 })
  ).toFile(path.join(OUT_DIR, 'cooler-arctic-white.webp'));
  console.log('✓ cooler-arctic-white.webp');

  // 6. DY68 Compact Cooler (tightly cropped, keep only main cooler silhouette connected component)
  const dy68Extract = await sharp(path.join(RAW_DIR, 'mobile-pack-raw.jpg'))
    .extract({ left: 726, top: 452, width: 196, height: 244 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  {
    const { data, info } = dy68Extract;
    const { width: w, height: h, channels: c } = info;
    const isBg = (i) => {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      return Math.min(r, g, b) > 192 && Math.max(r, g, b) - Math.min(r, g, b) < 30;
    };
    // BFS from center pixel of the DY68 cooler to keep ONLY the cooler (drops left icon/text cleanly!)
    const keep = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let qh = 0, qt = 0;
    const startP = Math.round(h * 0.48) * w + Math.round(w * 0.5);
    keep[startP] = 1;
    q[qt++] = startP;
    while (qh < qt) {
      const p = q[qh++];
      const x = p % w;
      const y = (p - x) / w;
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const np = ny * w + nx;
        if (keep[np]) continue;
        if (!isBg(np * c)) {
          keep[np] = 1;
          q[qt++] = np;
        }
      }
    }
    // Preserve interior white fan highlights inside the bounding circle of kept pixels
    const cx = w * 0.52, cy = h * 0.42;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = y * w + x;
        const inFanCircle = (x - cx) ** 2 + (y - cy) ** 2 < (w * 0.34) ** 2;
        if (!keep[p] && !inFanCircle) {
          data[p * c] = 255; data[p * c + 1] = 255; data[p * c + 2] = 255; data[p * c + 3] = 255;
        }
      }
    }
    const dy68Raw = await sharp(data, { raw: { width: w, height: h, channels: c } })
      .flatten({ background: WHITE })
      .trim({ threshold: 10 })
      .png()
      .toBuffer();
    await (
      await placeOnWhiteCanvas(dy68Raw, 480, 620, { allowUpscale: true, sharpenSigma: 0.75, shadow: false })
    ).toFile(path.join(OUT_DIR, 'cooler-dy68-compact.webp'));
  }
  console.log('✓ cooler-dy68-compact.webp');

  // 7. KZ EDX Pro (Gold/Smoke) — trim white margins, cap gentle upscale to avoid blur
  const kzGold = await sharp(path.join(RAW_DIR, 'kz-edx-gold-raw.jpg'))
    .trim({ threshold: 16 })
    .png()
    .toBuffer();
  await (
    await placeOnWhiteCanvas(kzGold, 660, 660, { allowUpscale: true, sharpenSigma: 0.7 })
  ).toFile(path.join(OUT_DIR, 'iem-kz-edx-gold-smoke.webp'));
  console.log('✓ iem-kz-edx-gold-smoke.webp');

  // 8. KZ Starlight Black (with Mic) — clean light-grey studio vignette to pure #FFFFFF
  const kzStar = await cleanLightGreyStudioBg(path.join(RAW_DIR, 'kz-starlight-raw.jpg'));
  await (
    await placeOnWhiteCanvas(kzStar, 660, 660, { allowUpscale: true, sharpenSigma: 0.7 })
  ).toFile(path.join(OUT_DIR, 'iem-kz-starlight-black.webp'));
  console.log('✓ iem-kz-starlight-black.webp');

  // 9. Topographic Mousepad — White
  const padWhite = await sharp(path.join(RAW_DIR, 'mousepad-topo-white-raw.jpg'))
    .trim({ threshold: 16 })
    .png()
    .toBuffer();
  await (
    await placeOnWhiteCanvas(padWhite, 860, 860)
  ).toFile(path.join(OUT_DIR, 'mousepad-topo-white.webp'));
  console.log('✓ mousepad-topo-white.webp');

  // 10. Topographic Mousepad — Black
  const padBlack = await sharp(path.join(RAW_DIR, 'mousepad-topo-black-raw.jpg'))
    .trim({ threshold: 16 })
    .png()
    .toBuffer();
  await (
    await placeOnWhiteCanvas(padBlack, 860, 860)
  ).toFile(path.join(OUT_DIR, 'mousepad-topo-black.webp'));
  console.log('✓ mousepad-topo-black.webp');

  // 11. All-in-One Mobile Gaming Pack (remove outer cyan background via border flood-fill)
  const mobilePackClean = await removeCyanOuterBackground(path.join(RAW_DIR, 'mobile-pack-raw.jpg'));
  await (
    await placeOnWhiteCanvas(mobilePackClean, 840, 840, { shadow: true })
  ).toFile(path.join(OUT_DIR, 'bundle-all-in-one-mobile.webp'));
  console.log('✓ bundle-all-in-one-mobile.webp');

  // 12. Desk Setup Bundle Composite (real Topographic White mat + real Free Wolf K8 Blueberry)
  const matLayer = await sharp(padWhite)
    .resize(840, 620, { fit: 'inside', withoutEnlargement: true })
    .png()
    .toBuffer();
  const matMeta = await sharp(matLayer).metadata();

  const kbLayerRaw = await sharp(k8Crop)
    .resize(620, 260, { fit: 'inside', withoutEnlargement: true })
    .png()
    .toBuffer();
  const kbMeta = await sharp(kbLayerRaw).metadata();
  const kbMask = await makeRoundedMask(kbMeta.width, kbMeta.height, 14);
  const kbLayer = await sharp(kbLayerRaw)
    .ensureAlpha()
    .composite([{ input: kbMask, blend: 'dest-in' }])
    .png()
    .toBuffer();
  const { buffer: kbShadow, pad: kbPad } = await makeSoftShadow(kbMeta.width, kbMeta.height, 14, 18, 0.24);

  await sharp({
    create: { width: CANVAS, height: CANVAS, channels: 4, background: WHITE },
  })
    .composite([
      {
        input: matLayer,
        left: Math.round((CANVAS - matMeta.width) / 2),
        top: Math.round((CANVAS - matMeta.height) / 2 + 85),
      },
      {
        input: kbShadow,
        left: Math.round((CANVAS - (kbMeta.width + kbPad)) / 2),
        top: Math.round((CANVAS - (kbMeta.height + kbPad)) / 2 - 90),
      },
      {
        input: kbLayer,
        left: Math.round((CANVAS - kbMeta.width) / 2),
        top: Math.round((CANVAS - kbMeta.height) / 2 - 90),
      },
    ])
    .flatten({ background: WHITE })
    .webp({ quality: 92, effort: 5 })
    .toFile(path.join(OUT_DIR, 'bundle-desk-setup.webp'));
  console.log('✓ bundle-desk-setup.webp');

  console.log('\nAll 12 real-photo 1000x1000 .webp assets generated in public/products/');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
