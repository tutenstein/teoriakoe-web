// Builds the static site into dist/: pages from content/ and data/, hashed
// assets, sitemaps and robots.txt. Usage: npm run build
import fs from 'node:fs/promises';
import path from 'node:path';
import { minify } from 'html-minifier-terser';
import config from '../site.config.js';
import { Assets } from './lib/assets.js';
import { parseFrontmatter } from './lib/frontmatter.js';
import { countMinitest, createMarkdown } from './lib/markdown.js';
import { adSlot, campaignSlug, checkCampaign, compareTable, markingCards, minitestList, passCalculator, screenshots, signCards, signCombos, topicList } from '../templates/components.js';
import { signCodeSlug } from './lib/text.js';
import { layout } from '../templates/layout.js';
import { langOf, ui } from '../templates/i18n.js';
import { prepareSigns, signRoute, groupRoute, hubRoute, signListRoute, HUB_URL } from '../templates/signs.js';
import { pageRoute } from '../templates/page.js';
import { practiceData } from '../templates/practice.js';
import { homeRoute } from '../templates/home.js';
import { hubPageRoute } from '../templates/hub.js';
import { notFoundRoute } from '../templates/notfound.js';

const root = path.resolve(import.meta.dirname, '..');
// DIST lets parallel builds write to separate folders.
const dist = process.env.DIST ? path.resolve(process.env.DIST) : path.join(root, 'dist');
const contentDir = path.join(root, 'content');
const REQUIRED = ['title', 'description', 'h1', 'updated'];

const readJson = async (rel) => JSON.parse(await fs.readFile(path.join(root, rel), 'utf8'));

async function exists(file) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

async function walk(dir) {
  if (!(await exists(dir))) return [];
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.name.endsWith('.md')) out.push(full);
  }
  return out.sort();
}

async function readContent(file) {
  const source = await fs.readFile(file, 'utf8');
  const { data, body } = parseFrontmatter(source, path.relative(root, file));
  return { file: path.relative(root, file), data, body };
}

function requireFields(content, keys = REQUIRED) {
  const missing = keys.filter((k) => content.data[k] === undefined || content.data[k] === '');
  if (missing.length) throw new Error(`${content.file}: missing frontmatter ${missing.join(', ')}`);
}

// content/pages/teoriakoe/hinta.md -> /teoriakoe/hinta/, index.md -> parent
// folder. Swedish and English pages: content/sv/teoriprov.md -> /sv/teoriprov/.
function pageUrl(file, dir = 'pages', prefix = '/') {
  const rel = path.relative(path.join(contentDir, dir), file).replace(/\\/g, '/').replace(/\.md$/, '');
  const clean = rel === 'index' ? '' : rel.replace(/\/index$/, '');
  return clean ? `${prefix}${clean}/` : prefix;
}

function outFile(url) {
  if (url.endsWith('.html')) return path.join(dist, url);
  return path.join(dist, url, 'index.html');
}

function svgSize(svg) {
  const [, , w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(/[\s,]+/).map(Number);
  return { width: Math.round(w), height: Math.round(h) };
}

async function buildAssets(assets) {
  const fonts = {};
  for (const weight of [400, 600, 800]) fonts[weight] = await assets.file(`fonts/manrope-${weight}.woff2`);
  const css = await assets.css('css/site.css', { FONT_400: fonts[400], FONT_600: fonts[600], FONT_800: fonts[800] });
  const js = {};
  const scripts = { site: 'site.js', search: 'search.js', quiz: 'quiz.js', signCheck: 'sign-check.js', calculator: 'calculator.js', minitest: 'minitest.js', practice: 'practice.js', finder: 'finder.js' };
  for (const [name, file] of Object.entries(scripts)) {
    js[name] = await assets.js(`js/${file}`);
  }
  // Store screenshots per language: static/img/screens/ (Finnish),
  // static/img/screens/sv/ and static/img/screens/en/, all written by `npm run sync`.
  const screens = {};
  for (const [lang, dir] of [['fi', 'img/screens'], ['sv', 'img/screens/sv'], ['en', 'img/screens/en']]) {
    if (!(await exists(path.join(root, 'static', dir)))) continue;
    screens[lang] = {};
    for (const entry of await fs.readdir(path.join(root, 'static', dir), { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith('.webp')) screens[lang][entry.name.replace('.webp', '')] = await assets.file(`${dir}/${entry.name}`);
    }
  }
  // Official store badges per language, once added to static/badges/ (see
  // README). The Google Play PNG carries transparent padding above and below
  // the badge, so it is drawn taller and that edge is trimmed with CSS
  // (.store-badge.play).
  const badges = {};
  for (const lang of ['fi', 'sv', 'en']) {
    badges[lang] = {};
    for (const [key, file, height] of [['appStore', `badges/app-store-${lang}.svg`, 52], ['googlePlay', `badges/google-play-${lang}.png`, 68]]) {
      const full = path.join(root, 'static', file);
      if (!(await exists(full))) continue;
      const data = await fs.readFile(full);
      const size = file.endsWith('.png') ? { width: data.readUInt32BE(16), height: data.readUInt32BE(20) } : svgSize(data.toString('utf8'));
      badges[lang][key] = { src: await assets.file(file), height, width: Math.round((size.width / size.height) * height) };
    }
  }
  // Share images per language; a page without one in its language uses the Finnish image.
  const ogs = {};
  for (const [lang, file] of [['fi', 'img/og-default.jpg'], ['sv', 'img/og-sv.jpg'], ['en', 'img/og-en.jpg']]) {
    if (await exists(path.join(root, 'static', file))) ogs[lang] = await assets.file(file);
  }
  return {
    css,
    js,
    fonts,
    screens,
    badges,
    icon72: await assets.file('img/icon-72.png'),
    icon112: await assets.file('img/icon-112.png'),
    qr: await assets.file('img/qr-lataa.svg'),
    icon512: await assets.file('img/icon-512.png'),
    og: ogs.fi,
    ogs
  };
}

async function copyStatic() {
  await fs.cp(path.join(root, 'static/signs'), path.join(dist, 'kuvat/merkit'), { recursive: true });
  await fs.cp(path.join(root, 'static/share'), path.join(dist, 'kuvat/liikennemerkit'), { recursive: true });
  await fs.cp(path.join(root, 'static/situations'), path.join(dist, 'kuvat/liikennetilanteet'), { recursive: true });
  await fs.cp(path.join(root, 'static/markings'), path.join(dist, 'kuvat/tiemerkinnat'), { recursive: true });
  await fs.copyFile(path.join(root, 'static/img/favicon.ico'), path.join(dist, 'favicon.ico'));
  await fs.copyFile(path.join(root, 'static/img/apple-touch-icon.png'), path.join(dist, 'apple-touch-icon.png'));
  await fs.copyFile(path.join(root, 'static/img/icon-512.png'), path.join(dist, 'kuvat/teoriakoe-fi.png'));
}

// The CSS and script files again without the hash in their names. A browser that
// still holds the page of an earlier release (a restored tab, for example) asks
// for file names that no longer exist, and firebase.json answers with these.
async function writeUnhashedCopies(assets) {
  for (const file of Object.keys(assets.sizes)) {
    const name = file.replace(/\.[0-9a-f]{10}(?=\.(css|js|json)$)/, '');
    if (name !== file) await fs.copyFile(path.join(dist, 'assets', file), path.join(dist, 'assets', name));
  }
}

// A question's picture in the practice test: a sign or a drawing from
// static/situations/.
async function practicePicture({ kind, name, alt }, signData) {
  if (kind === 'merkki') {
    if (!signData.byCode.has(name)) throw new Error(`unknown sign code ${name}`);
    return { alt, sign: signData.byCode.get(name) };
  }
  if (!(await exists(path.join(root, 'static/situations', `${name}.svg`)))) throw new Error(`no drawing static/situations/${name}.svg`);
  return { alt, src: `/kuvat/liikennetilanteet/${name}.svg` };
}

function faqLd(faq) {
  return {
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer }
    }))
  };
}

function sitemapXml(entries) {
  const urls = entries
    .map(
      (e) =>
        `<url><loc>${config.origin}${e.url}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}` +
        `${e.image ? `<image:image><image:loc>${config.origin}${e.image}</image:loc></image:image>` : ''}</url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;
}

// Pages about signs also list their picture (data/share-images.json). `lastmod`
// is the later of the text's `updated` and the day the picture changed.
async function writeSitemaps(routes, shareImages) {
  const groups = {};
  for (const r of routes) {
    if (r.noindex || !r.sitemap) continue;
    const image = shareImages.get(r.url);
    const lastmod = [r.updated, image?.updated].filter(Boolean).sort().pop();
    (groups[r.sitemap] ||= []).push({ url: r.url, lastmod, image: image?.src });
  }
  const index = [];
  for (const name of ['core', 'signs', 'blog', 'sv', 'en']) {
    const entries = groups[name];
    if (!entries?.length) continue;
    const file = `sitemap-${name}.xml`;
    await fs.writeFile(path.join(dist, file), sitemapXml(entries));
    const lastmod = entries.map((e) => e.lastmod).filter(Boolean).sort().pop();
    index.push(`<sitemap><loc>${config.origin}/${file}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</sitemap>`);
  }
  await fs.writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${index.join('\n')}\n</sitemapindex>\n`
  );
  await fs.writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${config.origin}/sitemap.xml\n`);
  return Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.length]));
}

async function main() {
  const started = Date.now();
  await fs.rm(dist, { recursive: true, force: true });
  await fs.mkdir(dist, { recursive: true });

  const assets = new Assets(root, dist);
  const urls = await buildAssets(assets);
  await copyStatic();

  const shareImages = new Map(
    Object.entries(await readJson('data/share-images.json')).map(([url, image]) => [url, { ...image, src: `/kuvat/liikennemerkit/${image.file}` }])
  );
  const signData = prepareSigns(await readJson('data/signs.json'), await readJson('data/sign-images.json'), shareImages);
  urls.quizData = await assets.json(
    'quiz-data',
    {
      groups: Object.fromEntries(signData.groups.map((g) => [g.id, g.fi])),
      signs: signData.signs.filter((s) => !s.repealed).map((s) => [s.code, s.nameFi, s.img.src, s.img.width, s.img.height, s.category, s.descFi || '', s.url])
    }
  );

  const pages = [];
  for (const [dir, prefix] of [['pages', '/'], ['sv', '/sv/'], ['en', '/en/']]) {
    for (const file of await walk(path.join(contentDir, dir))) {
      const page = await readContent(file);
      if (page.data.draft === true) continue;
      requireFields(page);
      page.url = pageUrl(file, dir, prefix);
      pages.push(page);
    }
  }
  const hub = await readContent(path.join(contentDir, 'liikennemerkit/index.md'));
  requireFields(hub);
  const groupContent = {};
  for (const file of await walk(path.join(contentDir, 'liikennemerkit/ryhmat'))) {
    const c = await readContent(file);
    requireFields(c, ['title', 'description', 'updated']);
    groupContent[path.basename(file, '.md')] = c;
  }
  const signContent = {};
  for (const file of await walk(path.join(contentDir, 'liikennemerkit/merkit'))) {
    const c = await readContent(file);
    requireFields(c, ['description', 'updated']);
    const code = path.basename(file, '.md');
    if (!signData.byCode.has(code)) throw new Error(`${c.file}: unknown sign code ${code}`);
    signContent[code] = c;
  }

  // Every URL is known before any page renders, so templates link only to pages that exist.
  const known = new Set(['/404.html', HUB_URL, ...pages.map((p) => p.url), ...signData.groups.map((g) => g.url), ...signData.signs.map((s) => s.url)]);
  const pageByUrl = new Map(pages.map((p) => [p.url, p]));

  // Campaign names for store links (see campaignSlug in templates/components.js).
  // Traffic rule articles name their theory topic (`topic: parking`) and the
  // signs they explain (`signs: [C37, C38]`); the topic list on
  // /liikennesaannot/ and those sign pages link to them.
  const theoryTopics = (await readJson('data/theory-topics.json')).topics;
  const topicArticles = new Map();
  const signArticles = new Map();
  for (const page of pages) {
    const article = { url: page.url, title: page.data.crumb || page.data.h1 };
    if (page.data.topic) {
      const topic = String(page.data.topic);
      if (!theoryTopics.some((t) => t.id === topic)) throw new Error(`${page.file}: unknown topic "${topic}"`);
      if (topicArticles.has(topic)) throw new Error(`${page.file}: topic "${topic}" already has ${topicArticles.get(topic).url}`);
      topicArticles.set(topic, article);
    }
    for (const code of [].concat(page.data.signs || []).map(String)) {
      if (!signData.byCode.has(code)) throw new Error(`${page.file}: unknown sign code ${code} in "signs"`);
      if (signArticles.has(code)) throw new Error(`${page.file}: sign ${code} already links to ${signArticles.get(code).url}`);
      signArticles.set(code, article);
    }
  }

  // Pages with a minitest ("## Minitesti"), listed on /harjoittele/ in the
  // order of the theory topics.
  const minitests = [];
  for (const page of pages) {
    let count;
    try {
      count = countMinitest(page.body);
    } catch (err) {
      throw new Error(`${page.file}: ${err.message}`);
    }
    if (count) minitests.push({ url: page.url, title: page.data.crumb || page.data.h1, count, topic: String(page.data.topic || '') });
  }
  const topicOrder = (m) => {
    const i = theoryTopics.findIndex((t) => t.id === m.topic);
    return i === -1 ? theoryTopics.length : i;
  };
  minitests.sort((a, b) => topicOrder(a) - topicOrder(b));

  const campaigns = new Map([['/404.html', 'sivua-ei-loytynyt']]);
  for (const g of signData.groups) campaigns.set(g.url, `ryhma-${g.id.toLowerCase()}`);
  for (const s of signData.signs) campaigns.set(s.url, `merkki-${signCodeSlug(s.code)}`);
  for (const p of pages) if (p.data.campaign) campaigns.set(p.url, String(p.data.campaign));
  const campaignFor = (url) => campaigns.get(url) ?? campaignSlug(url);
  for (const url of known) checkCampaign(campaignFor(url), url);

  const render = createMarkdown({
    resolveHref(href) {
      if (href.startsWith('merkki:')) {
        const sign = signData.byCode.get(href.slice(7));
        if (!sign) throw new Error(`Unknown sign link ${href}`);
        return sign.url;
      }
      return href;
    }
  });
  // The practice test: the questions of content/harjoitus/, one file per topic,
  // and after them the minitest of the article on the same topic. Road signs
  // have no article, so their questions link to the sign list.
  const practice = [];
  for (const file of await walk(path.join(contentDir, 'harjoitus'))) {
    const c = await readContent(file);
    requireFields(c, ['topic', 'perRound']);
    const { topic, perRound } = c.data;
    const article = topic === 'signs' ? { url: HUB_URL, title: 'Liikennemerkit' } : topicArticles.get(topic);
    if (!article) throw new Error(`${c.file}: no article on the topic "${topic}"`);
    try {
      const own = render.questions(c.body);
      for (const q of own) if (q.picture) q.picture = await practicePicture(q.picture, signData);
      const questions = [...own, ...(pageByUrl.has(article.url) ? render.minitest(pageByUrl.get(article.url).body) : [])];
      // The page opens with new questions and promises three rounds without
      // the same question twice.
      if (own.length < perRound || questions.length < perRound * 3) throw new Error(`${questions.length} questions are too few for ${perRound} per round`);
      practice.push({ ...article, perRound, questions });
    } catch (err) {
      throw new Error(`${c.file}: ${err.message}`);
    }
  }
  practice.flatMap((t) => t.questions).forEach((q, id) => {
    q.id = id;
  });
  urls.practiceData = await assets.json('practice-data', practiceData(practice));

  // Templates read the page language from ctx.lang; Swedish and English pages
  // get a copy of ctx with their lang. markdown() uses `this`, so shortcodes see
  // that copy.
  const ctx = {
    config,
    urls,
    lang: 'fi',
    routes: known,
    signData,
    shareImages,
    servicePoints: await readJson('data/service-points-2027.json'),
    roadMarkings: await readJson('data/road-markings.json'),
    theoryTopics,
    topicArticles,
    signArticles,
    minitests,
    practice,
    campaignFor,
    year: new Date().getFullYear(),
    markdown(body, shortcodes = {}) {
      return render(
        body,
        {
          ad: () => adSlot('inline'),
          compare: () => compareTable(this),
          screens: () => screenshots(this),
          aiheet: () => topicList(this),
          laskuri: () => passCalculator(),
          merkit: (codes) => signCards(this, codes),
          yhdistelma: (signs) => signCombos(this, signs),
          merkinnat: (ids) => markingCards(this, ids),
          minitestit: () => minitestList(this),
          ...shortcodes
        },
        this.lang
      );
    },
    crumbsFor(url, name) {
      const T = ui(langOf(url));
      const crumbs = [{ name: T.home, url: T.homeUrl }];
      const parts = url.split('/').filter(Boolean);
      const first = T.lang === 'fi' ? 1 : 2;
      for (let i = first; i < parts.length; i++) {
        const parent = `/${parts.slice(0, i).join('/')}/`;
        const p = pageByUrl.get(parent);
        if (p) crumbs.push({ name: p.data.crumb || p.data.h1, url: parent });
      }
      crumbs.push({ name, url });
      return crumbs;
    }
  };
  const ctxFor = { fi: ctx, sv: { ...ctx, lang: 'sv' }, en: { ...ctx, lang: 'en' } };

  const routes = [];
  for (const page of pages) {
    const c = ctxFor[langOf(page.url)];
    const layoutName = page.data.layout;
    try {
      const route = { home: homeRoute, hub: hubPageRoute, 'sign-list': signListRoute }[layoutName] || pageRoute;
      routes.push(route(page, c));
    } catch (err) {
      throw new Error(`${page.file}: ${err.message}`);
    }
  }
  routes.push(hubRoute(ctx, hub));
  for (const group of signData.groups) routes.push(groupRoute(group, ctx, groupContent[group.id]));
  for (const sign of signData.signs) routes.push(signRoute(sign, ctx, signContent[sign.code]));
  routes.push(notFoundRoute(ctx));

  // Translations: a Swedish or English page names its Finnish version in front
  // matter (`fi: /teoriakoe/`). All versions of a page share one alternates
  // object, so each lists the others in hreflang.
  const routeByUrl = new Map(routes.map((r) => [r.url, r]));
  for (const page of pages) {
    if (!page.data.fi) continue;
    const lang = langOf(page.url);
    const fi = routeByUrl.get(String(page.data.fi));
    if (!fi || langOf(fi.url) !== 'fi') throw new Error(`${page.file}: "fi: ${page.data.fi}" is not a Finnish page`);
    const versions = (fi.alternates ||= { fi: fi.url });
    if (versions[lang]) throw new Error(`${page.file}: ${fi.url} already has a "${lang}" version (${versions[lang]})`);
    versions[lang] = page.url;
    routeByUrl.get(page.url).alternates = versions;
  }
  for (const route of routes) route.lang = langOf(route.url);

  const noPicture = routes.filter((r) => !r.noindex && r.sitemap === 'signs' && !shareImages.has(r.url)).map((r) => r.url);
  const noPage = [...shareImages.keys()].filter((url) => !known.has(url));
  if (noPicture.length || noPage.length) throw new Error(`Run npm run share-images: ${[...noPicture, ...noPage].join(', ')}`);

  // Search index: [shown title, URL, more words to match]. Pages match on their
  // description too, signs on their Swedish and English names.
  const searchIndex = routes
    .filter((r) => !r.noindex && r.kind !== 'sign')
    .map((r) => [r.title.replace(/ [|–] (Teoriakoe FI|teoria-koe\.fi)$/, ''), r.url, r.description || ''])
    .concat(signData.signs.map((s) => [`${s.code} ${s.nameFi}`, s.url, `${s.nameSv || ''} ${s.nameEn || ''}`]));
  urls.searchIndex = await assets.json('search-index', searchIndex);
  // The 404 page needs the index URL, which only exists now.
  routes[routes.length - 1] = notFoundRoute(ctx);

  for (const route of routes) {
    if (route.faq?.length) (route.jsonld ||= []).push(faqLd(route.faq));
    const html = await minify(layout(route, ctx), {
      collapseWhitespace: true,
      conservativeCollapse: true,
      removeComments: true,
      collapseBooleanAttributes: true,
      useShortDoctype: true
    });
    const file = outFile(route.url);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, html);
  }

  await writeUnhashedCopies(assets);
  const sitemapCounts = await writeSitemaps(routes, shareImages);
  await fs.writeFile(
    path.join(dist, '.build-report.json'),
    JSON.stringify({ routes: routes.map((r) => ({ url: r.url, kind: r.kind, noindex: !!r.noindex, words: r.words })), assets: assets.sizes })
  );
  const indexed = routes.filter((r) => !r.noindex).length;
  const cssSize = assets.sizes[path.basename(urls.css)];
  console.log(
    `Built ${routes.length} pages (${indexed} indexed, ${routes.length - indexed} noindex) in ${Date.now() - started} ms. ` +
      `Sitemaps: ${JSON.stringify(sitemapCounts)}. CSS ${(cssSize / 1024).toFixed(1)} KB.`
  );
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
