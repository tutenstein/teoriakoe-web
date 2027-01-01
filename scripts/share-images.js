// Draws the pictures that search engines and shared links show for the pages
// about road signs: static/share/*.png, listed by page in data/share-images.json.
//
// - A sign with a text of its own (content/liikennemerkit/merkit/) gets the sign
//   alone, square, in a file named after it: liikennemerkki-c28-ohituskielto.png
//   (additional panels: lisakilpi-h25-huoltoajo-sallittu.png).
// - The sign lists, the nine groups and the traffic rule articles with `signs:`
//   get a wide picture of up to eight signs.
// - The practice test and the road markings article get some of their drawings
//   side by side.
//
// The pictures hold nothing but the signs or drawings: Google's image guide
// advises against generic pictures and pictures with text as a page's preferred
// image.
//
// Run after a sign image, a sign text, an article's `signs:` list or a drawing
// changes: `npm run share-images`. The outputs are committed, so CI never needs
// sharp.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { parseFrontmatter } from './lib/frontmatter.js';
import { signCodeSlug, slugify } from './lib/text.js';
import { prepareSigns } from '../templates/signs.js';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'static/share');
const listFile = path.join(root, 'data/share-images.json');

const ONE = { width: 1200, height: 1200 };
const SET = { width: 1200, height: 630 };
const MAX_SET = 8;
// Share of its square that a sign fills; the rest is white margin.
const FILL = 0.84;

// The best known signs of each group stand for it.
const GROUP_SIGNS = {
  A: ['A1.1', 'A11', 'A13', 'A17', 'A20.1', 'A24', 'A27', 'A33'],
  B: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7'],
  C: ['C1', 'C17', 'C18', 'C28', 'C32', 'C37', 'C38', 'C13'],
  D: ['D1.1', 'D1.4', 'D2', 'D3.1', 'D4', 'D5', 'D6', 'D10'],
  E: ['E1', 'E2', 'E14.1', 'E15', 'E6', 'E24', 'E9.1', 'E22'],
  F: ['F8.1', 'F24.1', 'F29', 'F30', 'F7.1', 'F37', 'F39', 'F25'],
  G: ['G7', 'G9', 'G11.1', 'G13', 'G15', 'G17', 'G19', 'G21'],
  H: ['H2.1', 'H3', 'H12.1', 'H12.7', 'H17.1', 'H18', 'H19.1', 'H20'],
  I: ['I2.1', 'I3.1', 'I4', 'I6', 'I15', 'I16', 'I18', 'I19']
};
const ALL_SIGNS = {
  file: 'suomen-liikennemerkit',
  signs: ['A20.1', 'B6', 'C32', 'C38', 'B1', 'D5', 'E1', 'E2'],
  urls: ['/liikennemerkit/', '/liikennemerkkitesti/', '/liikennesaannot/', '/sv/vagmarken/', '/en/finnish-road-signs/']
};
// Pages shown by their drawings (files in static/, without .svg), set apart by a
// white band. Between pieces of road a narrow white band would look like a lane
// line, so the markings get a wide one in the colour of their ground, all round.
// The best known marking stands in the middle, where a square crop keeps it whole.
const DRAWINGS = [
  { file: 'teoriakoe-harjoitus', drawings: ['situations/oikealta', 'situations/vasemmalle'], urls: ['/teoriakoe/harjoitus/'] },
  {
    file: 'tiemerkinnat-keskiviiva-sulkuviiva-varoitusviiva',
    drawings: ['markings/keskiviiva-k1', 'markings/kaksoissulkuviiva-k3', 'markings/varoitusviiva-k4'],
    band: { width: 30, edge: 30, color: '#e6ebe3' },
    urls: ['/liikennesaannot/tiemerkinnat/']
  }
];
const BAND = { width: 12, edge: 0, color: '#ffffff' };

const readJson = async (rel) => JSON.parse(await fs.readFile(path.join(root, rel), 'utf8'));

async function drawSign(sign, size) {
  const file = path.join(root, 'static/signs', path.basename(sign.img.src));
  // At 72 dpi an SVG is drawn in its own size. Asking for the final size at once
  // keeps the edges sharp.
  const density = (72 * size) / Math.max(sign.img.width, sign.img.height);
  return sharp(file, file.endsWith('.svg') ? { density: Math.min(2400, Math.max(1, density)) } : {})
    .resize({ width: size, height: size, fit: 'inside' })
    .png()
    .toBuffer({ resolveWithObject: true });
}

function compose(size, layers, background = '#ffffff') {
  return sharp({ create: { ...size, channels: 3, background } })
    .composite(layers)
    .png({ palette: true, colors: 64, compressionLevel: 9, effort: 10 })
    .toBuffer();
}

// One row for up to three signs, else two. The signs sit close to the middle,
// so the picture still shows whole signs when a result crops it to a square.
async function draw(size, signs) {
  const rows = signs.length > 3 ? 2 : 1;
  const perRow = Math.ceil(signs.length / rows);
  const cell = Math.min(size.width / perRow, size.height / rows);
  const layers = await Promise.all(
    signs.map(async (sign, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, signs.length - row * perRow);
      const { data, info } = await drawSign(sign, Math.round(cell * FILL));
      return {
        input: data,
        left: Math.round((size.width - inRow * cell) / 2 + (i % perRow) * cell + (cell - info.width) / 2),
        top: Math.round((size.height - rows * cell) / 2 + row * cell + (cell - info.height) / 2)
      };
    })
  );
  return compose(size, layers);
}

// Drawings next to each other, each cut to its middle.
async function drawDrawings(size, names, band = BAND) {
  const width = Math.round((size.width - 2 * band.edge - band.width * (names.length - 1)) / names.length);
  const height = size.height - 2 * band.edge;
  const layers = await Promise.all(
    names.map(async (name, i) => ({
      input: await sharp(path.join(root, 'static', `${name}.svg`), { density: 300 })
        .resize({ width, height, fit: 'cover' })
        .png()
        .toBuffer(),
      left: band.edge + i * (width + band.width),
      top: band.edge
    }))
  );
  return compose(size, layers, band.color);
}

async function main() {
  const { groups, signs, byCode } = prepareSigns(await readJson('data/signs.json'), await readJson('data/sign-images.json'));
  const pick = (codes, where) =>
    codes.slice(0, MAX_SET).map((code) => {
      const sign = byCode.get(String(code));
      if (!sign) throw new Error(`${where}: unknown sign code ${code}`);
      return sign;
    });

  const jobs = [];
  const texts = new Set((await fs.readdir(path.join(root, 'content/liikennemerkit/merkit'))).map((name) => name.replace(/\.md$/, '')));
  for (const sign of signs) {
    if (!texts.has(sign.code)) continue;
    const kind = sign.group.id === 'H' ? 'lisakilpi' : 'liikennemerkki';
    jobs.push({ file: `${kind}-${signCodeSlug(sign.code)}-${slugify(sign.nameFi, 48)}`, size: ONE, signs: [sign], urls: [sign.url] });
  }
  for (const group of groups) jobs.push({ file: `liikennemerkit-${group.slug}`, size: SET, signs: pick(GROUP_SIGNS[group.id], group.id), urls: [group.url] });
  jobs.push({ ...ALL_SIGNS, size: SET, signs: pick(ALL_SIGNS.signs, ALL_SIGNS.file) });
  const articles = path.join(root, 'content/pages/liikennesaannot');
  for (const name of (await fs.readdir(articles)).sort()) {
    const { data } = parseFrontmatter(await fs.readFile(path.join(articles, name), 'utf8'), name);
    const slug = name.replace(/\.md$/, '');
    if (data.signs) jobs.push({ file: `liikennemerkit-${slug}`, size: SET, signs: pick([].concat(data.signs), name), urls: [`/liikennesaannot/${slug}/`] });
  }

  jobs.push(...DRAWINGS.map((job) => ({ ...job, size: SET })));

  // `updated` is the day a page's picture last changed; the sitemap uses it.
  const before = await readJson('data/share-images.json').catch(() => ({}));
  const today = new Date().toISOString().slice(0, 10);
  await fs.mkdir(outDir, { recursive: true });
  const list = {};
  const keep = new Set();
  let bytes = 0;
  let changed = 0;
  const work = [...jobs];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let job = work.shift(); job; job = work.shift()) {
        const file = `${job.file}.png`;
        const target = path.join(outDir, file);
        const data = job.drawings ? await drawDrawings(job.size, job.drawings, job.band) : await draw(job.size, job.signs);
        const same = (await fs.readFile(target).catch(() => null))?.equals(data) || false;
        if (!same) {
          await fs.writeFile(target, data);
          changed += 1;
        }
        keep.add(file);
        bytes += data.length;
        for (const url of job.urls) list[url] = { file, ...job.size, updated: (same && before[url]?.updated) || today };
      }
    })
  );
  for (const name of await fs.readdir(outDir)) if (!keep.has(name)) await fs.rm(path.join(outDir, name));
  const sorted = Object.fromEntries(jobs.flatMap((job) => job.urls).map((url) => [url, list[url]]));
  await fs.writeFile(listFile, JSON.stringify(sorted, null, 1) + '\n');
  console.log(`${jobs.length} pictures for ${Object.keys(sorted).length} pages, ${(bytes / 1e6).toFixed(1)} MB; ${changed} changed.`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
