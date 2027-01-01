// Road sign hub, group pages and the 373 sign pages.
import { esc, fiDate, slugify, signCodeSlug, stripTags, wordCount } from '../scripts/lib/text.js';
import { adSlot, breadcrumb, cta, ogImage, signCard, signImage, sources, SIGN_CREDIT } from './components.js';
import { ui } from './i18n.js';

export const HUB_URL = '/liikennemerkit/';
export const MIN_SIGN_WORDS = 200;
const HUB_CRUMB = { name: 'Liikennemerkit', url: HUB_URL };
const HOME_CRUMB = { name: 'Etusivu', url: '/' };
// Signs that the law no longer has, with their last day in force.
// data/signs.json follows the app's list, which still has them: the pages mark
// them as repealed, and they are left out of questions and related signs.
const REPEALED = { H14: '2025-02-28', H15: '2025-02-28' };

// Deterministic pseudo-random order, so rebuilding never changes a page by itself.
function seeded(seedText) {
  let seed = [...seedText].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, seedText) {
  const rand = seeded(seedText);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function fit(title, max = 60) {
  return title.length <= max ? title : title.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

function clip(text, max = 158) {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

// shareImages: the pages' own pictures by URL (data/share-images.json). A sign
// with a text of its own has one; `npm run share-images` draws them.
export function prepareSigns(signsJson, images, shareImages = new Map()) {
  const groups = signsJson.categories.map((c) => ({
    ...c,
    slug: slugify(c.fi),
    url: `${HUB_URL}${slugify(c.fi)}/`,
    signs: []
  }));
  const byGroup = new Map(groups.map((g) => [g.id, g]));
  const signs = signsJson.signs.map((s) => {
    const image = images[s.code];
    if (!image) throw new Error(`No image for sign ${s.code}; run npm run sync`);
    const repealed = REPEALED[s.code];
    const sign = {
      ...s,
      ...(repealed && { repealed, descFi: `Kumottu lisäkilpi, joka oli voimassa ${fiDate(repealed)} saakka.` }),
      group: byGroup.get(s.category),
      url: `${HUB_URL}${signCodeSlug(s.code)}-${slugify(s.nameFi, 48)}/`,
      img: { src: `/kuvat/merkit/${image.file}`, width: image.width, height: image.height }
    };
    sign.picture = shareImages.get(sign.url);
    sign.group.signs.push(sign);
    return sign;
  });
  const byCode = new Map(signs.map((s) => [s.code, s]));
  const seen = new Set();
  for (const s of signs) {
    if (seen.has(s.url)) throw new Error(`Duplicate sign URL ${s.url}`);
    seen.add(s.url);
  }
  return { groups, signs, byCode };
}

function neighbours(sign, count = 4) {
  const list = sign.group.signs.filter((s) => s === sign || !s.repealed);
  const i = list.indexOf(sign);
  const out = [];
  for (let d = 1; out.length < count && d < list.length; d++) {
    if (list[i + d]) out.push(list[i + d]);
    if (out.length < count && list[i - d]) out.push(list[i - d]);
  }
  return out;
}

function codes(value) {
  if (!value) return [];
  return (Array.isArray(value) ? value : [value]).map(String);
}

function signCheck(sign, data, byCode) {
  const confused = codes(data.confused).map((c) => byCode.get(c)).filter(Boolean);
  // The question names the target, so no other option may carry the same name.
  const renamed = (s) => s.nameFi !== sign.nameFi;
  const target = confused.find(renamed) || neighbours(sign, sign.group.signs.length).find(renamed);
  if (!target) return '';
  const pool = shuffle(
    sign.group.signs.filter((s) => s !== sign && s !== target && s.nameFi !== target.nameFi && !s.repealed),
    sign.code + 'pool'
  );
  const extra = pool.length >= 2 ? pool.slice(0, 2) : shuffle([...byCode.values()].filter((s) => s !== sign && s.nameFi !== target.nameFi), sign.code).slice(0, 2);
  const options = shuffle([sign, target, ...extra], sign.code);
  const letters = 'ABCD';
  const buttons = options
    .map(
      (s, i) =>
        `<li><button class="option" type="button"${s === target ? ' data-correct' : ''}><span class="tile">${signImage(s, { alt: `Vaihtoehto ${letters[i]}`, svgOnly: true })}</span></button></li>`
    )
    .join('');
  const ok = `Oikein! Merkki ${target.code} on ${target.nameFi}.`;
  const no = `Ei aivan. ${target.nameFi} on merkki ${target.code}, vaihtoehto ${letters[options.indexOf(target)]}.`;
  return `<section class="sign-check" aria-labelledby="testaa">
<h2 id="testaa">Testaa itsesi</h2>
<p class="quiz-q">Mikä näistä merkeistä on <strong>${esc(target.nameFi)}</strong>?</p>
<ul class="options images">${buttons}</ul>
<div class="feedback" hidden data-ok="${esc(ok)}" data-no="${esc(no)}" aria-live="polite"><p></p></div>
<p><a href="/liikennemerkkitesti/">Tee koko liikennemerkkitesti</a></p>
</section>`;
}

function signFallback(sign) {
  const group = sign.group;
  const meaning = sign.descFi
    ? `<h2 id="mita-merkki-tarkoittaa">Mitä merkki tarkoittaa</h2><p>${esc(sign.descFi)}</p>`
    : '';
  return `${meaning}<h2 id="ryhma">${esc(group.fi)}</h2><p>${esc(group.dfi)}</p>
<p>Merkin virallinen tunnus on ${esc(sign.code)}. Ryhmän ${esc(group.id)} kaikki merkit näet sivulta <a href="${group.url}">${esc(group.fi)}</a>.</p>`;
}

export function signRoute(sign, ctx, content) {
  const { byCode } = ctx.signData;
  const data = content?.data || {};
  const group = sign.group;
  const kind = group.id === 'H' ? 'Lisäkilpi' : 'Liikennemerkki';
  const rendered = content ? ctx.markdown(content.body) : null;
  const words = rendered ? wordCount(stripTags(rendered.html)) : 0;
  const indexable = words >= MIN_SIGN_WORDS && data.noindex !== true;
  const crumbs = [HOME_CRUMB, HUB_CRUMB, { name: group.fi, url: group.url }, { name: `${sign.code} ${sign.nameFi}`, url: sign.url }];

  let title = data.title;
  if (!title) {
    const base = `${sign.nameFi} (${sign.code})`;
    title = [`${base} – liikennemerkin merkitys`, `${base} – liikennemerkki`, base].find((t) => t.length <= 60) || fit(base);
  }
  const description = clip(
    data.description ||
      (sign.descFi
        ? `${sign.code} ${sign.nameFi}: ${sign.descFi} Katso merkin kuva ja nimi ruotsiksi ja englanniksi.`
        : `${sign.code} ${sign.nameFi} kuuluu ryhmään ${group.fi.toLowerCase()}. Katso merkin kuva ja nimi ruotsiksi ja englanniksi.`)
  );

  const relatedSigns = [...codes(data.related).map((c) => byCode.get(c)).filter(Boolean)];
  for (const s of neighbours(sign, 6)) if (relatedSigns.length < 4 && !relatedSigns.includes(s)) relatedSigns.push(s);
  const related = relatedSigns
    .map((s) => `<li><a href="${s.url}">${signImage(s, { alt: '' })}<span>${esc(s.code)} ${esc(s.nameFi)}</span></a></li>`)
    .join('');

  // A traffic rule article that explains this sign (front matter `signs:`).
  const article = ctx.signArticles?.get(sign.code);
  const rulesLink = article ? `<p class="rules-link">Liikennesäännöt: <a href="${article.url}">${esc(article.title)}</a></p>` : '';

  const i = group.signs.indexOf(sign);
  const prev = group.signs[i - 1];
  const next = group.signs[i + 1];
  const pager = `<nav class="pager" aria-label="Ryhmän muut merkit">${prev ? `<a href="${prev.url}" rel="prev">‹ ${esc(prev.code)} ${esc(prev.nameFi)}</a>` : '<span></span>'}${next ? `<a href="${next.url}" rel="next">${esc(next.code)} ${esc(next.nameFi)} ›</a>` : ''}</nav>`;

  const body = `<div class="wrap">
${breadcrumb(crumbs)}
<article>
<header class="page-head">
<p class="meta">${kind} ${esc(sign.code)} · <a href="${group.url}">${esc(group.fi)}</a></p>
<h1>${esc(sign.nameFi)} (${esc(sign.code)})</h1>
</header>
<div class="sign-hero">
<figure><span class="tile">${signImage(sign, { lazy: false, priority: true, alt: `${kind} ${sign.code} ${sign.nameFi}` })}</span><figcaption>${SIGN_CREDIT}</figcaption></figure>
<div>
<table class="names">
<tr><th scope="row">Tunnus</th><td>${esc(sign.code)}</td></tr>
<tr><th scope="row">Suomeksi</th><td>${esc(sign.nameFi)}</td></tr>
<tr><th scope="row">Ruotsiksi</th><td lang="sv">${esc(sign.nameSv)}</td></tr>
<tr><th scope="row">Englanniksi</th><td lang="en">${esc(sign.nameEn)}</td></tr>
<tr><th scope="row">Ryhmä</th><td><a href="${group.url}">${esc(group.id)} ${esc(group.fi)}</a></td></tr>
</table>
${data.summary ? `<p class="lead">${esc(data.summary)}</p>` : ''}
</div>
</div>
${adSlot('top')}
<div class="prose">
${rendered ? rendered.html : signFallback(sign)}
${signCheck(sign, data, byCode)}
<section class="related" aria-labelledby="liittyvat"><h2 id="liittyvat">Liittyvät merkit</h2><ul>${related}</ul>${rulesLink}</section>
</div>
${cta(ctx, sign.url, {
  title: 'Opettele kaikki 373 merkkiä sovelluksella',
  text: 'Teoriakoe FI -sovelluksessa on merkkihaku, muistikortit ja harjoitustehtäviä merkkiryhmittäin. Sovelluksen lataaminen on ilmaista.',
  // The app's sign screen (static/img/screens/05_road_signs-216.webp, from `npm run sync`).
  shot: { src: ctx.urls.screens.fi['05_road_signs-216'], width: 216, height: 384, alt: 'Hirvi-merkin kortti Teoriakoe FI -sovelluksessa' }
})}
${content ? sources(data.sources, data.updated) : ''}
${pager}
</article>
</div>`;

  const picture = sign.picture || sign.img;
  const imageId = `${ctx.config.origin}${sign.url}#kuva`;
  return {
    url: sign.url,
    kind: 'sign',
    title,
    description,
    body,
    breadcrumbs: crumbs,
    noindex: !indexable,
    sitemap: 'signs',
    updated: data.updated,
    words,
    // A sign without a text of its own shows its group's picture when shared.
    ogImage: ogImage(ctx, group.url),
    scripts: ['signCheck'],
    jsonld: [
      webPage(ctx, { type: 'WebPage', url: sign.url, name: title, description, image: { '@id': imageId } }),
      {
        '@type': 'ImageObject',
        '@id': imageId,
        contentUrl: ctx.config.origin + picture.src,
        width: picture.width,
        height: picture.height,
        name: sign.nameFi,
        caption: `${kind} ${sign.code} ${sign.nameFi}`,
        creditText: 'Väylävirasto',
        creator: { '@type': 'Organization', name: 'Väylävirasto' }
      }
    ]
  };
}

export function groupRoute(group, ctx, content) {
  const data = content?.data || {};
  const crumbs = [HOME_CRUMB, HUB_CRUMB, { name: group.fi, url: group.url }];
  const grid = `<h2 id="kaikki">Kaikki ${esc(group.fi.toLowerCase())} (${group.signs.length})</h2>
<ul class="sign-grid wide">${group.signs.map((s, i) => `<li>${signCard(s, { desc: true, lazy: i > 5 })}</li>`).join('')}</ul>`;
  const rendered = content ? ctx.markdown(content.body, { signs: () => grid }) : { html: `<p>${esc(group.dfi)}</p>${grid}`, faq: [] };
  const html = rendered.html.includes('id="kaikki"') ? rendered.html : rendered.html + grid;
  const others = ctx.signData.groups
    .filter((g) => g !== group)
    .map((g) => `<li><a href="${g.url}"><span>${esc(g.id)} ${esc(g.fi)}</span></a></li>`)
    .join('');
  const body = `<div class="wrap">
${breadcrumb(crumbs)}
<article>
<header class="page-head">
<h1>${esc(data.h1 || group.fi)}</h1>
${data.lead ? `<p class="lead">${esc(data.lead)}</p>` : ''}
</header>
${adSlot('top')}
<div class="prose">${html}
<section class="related" aria-labelledby="muut-ryhmat"><h2 id="muut-ryhmat">Muut merkkiryhmät</h2><ul>${others}</ul></section>
</div>
${cta(ctx, group.url, {
  title: `Harjoittele ${group.fi.toLowerCase()} sovelluksessa`,
  text: 'Teoriakoe FI kertaa merkit ryhmittäin ja näyttää, missä ryhmässä teet eniten virheitä. Lataaminen on ilmaista, Premium on vapaaehtoinen.'
})}
${content ? sources(data.sources, data.updated) : ''}
</article>
</div>`;
  const description = clip(data.description || `${group.dfi} Ryhmän ${group.id} kaikki ${group.signs.length} merkkiä kuvineen.`);
  return {
    url: group.url,
    kind: 'group',
    title: data.title || fit(`${group.fi} – merkit ja merkitykset`),
    description,
    body,
    breadcrumbs: crumbs,
    noindex: !content,
    sitemap: 'signs',
    updated: data.updated,
    faq: rendered.faq,
    scripts: [],
    jsonld: [webPage(ctx, { url: group.url, name: data.h1 || group.fi, description })]
  };
}

// The page and the picture that stands for it. Lists use their picture from
// data/share-images.json; a sign page names its own ImageObject.
function webPage(ctx, { type = 'CollectionPage', url, name, description, lang = 'fi', image }) {
  const { origin } = ctx.config;
  const own = ctx.shareImages.get(url);
  const primary = image || (own && { '@type': 'ImageObject', contentUrl: origin + own.src, width: own.width, height: own.height });
  return {
    '@type': type,
    '@id': `${origin}${url}#sivu`,
    url: origin + url,
    name,
    description,
    inLanguage: lang,
    isPartOf: { '@id': `${origin}/#sivusto` },
    ...(primary && { primaryImageOfPage: primary })
  };
}

// Sign lists in Swedish (/sv/vagmarken/) and English (/en/finnish-road-signs/):
// all signs with the page language's name first. Every card links to the
// sign's Finnish page; the names come from data/signs.json.
const LIST_TEXT = {
  sv: {
    name: 'nameSv',
    others: ['nameFi', 'nameEn'],
    group: 'sv',
    groupText: 'dsv',
    idPrefix: 'grupp',
    headingPrefix: 'rubrik',
    inFinnish: 'På finska:',
    repealed: 'Upphävd, gällde till',
    jump: 'Märkesgrupper',
    label: 'Sök ett märke på namn eller kod',
    placeholder: 't.ex. C37 eller parkering',
    found: '%n märken hittades',
    none: 'Inga träffar. Pröva märkets kod, till exempel C37.',
    ctaTitle: 'Alla märken i telefonen',
    ctaText: 'Appen Teoriakoe FI har alla 373 märken med sökning och flashkort, och den fungerar också utan nätanslutning. Det är gratis att ladda ned appen.'
  },
  en: {
    name: 'nameEn',
    others: ['nameFi', 'nameSv'],
    group: 'en',
    groupText: 'den',
    idPrefix: 'group',
    headingPrefix: 'heading',
    inFinnish: 'In Finnish:',
    repealed: 'Repealed, in force until',
    jump: 'Sign groups',
    label: 'Search for a sign by name or code',
    placeholder: 'e.g. C37 or parking',
    found: '%n signs found',
    none: 'No matches. Try a sign code, for example C37.',
    ctaTitle: 'Every sign on your phone',
    ctaText: 'The Teoriakoe FI app has all 373 signs with search and flashcards, and it works offline. Downloading it is free.'
  }
};
const NAME_LANG = { nameFi: 'fi', nameSv: 'sv', nameEn: 'en' };

function listCard(sign, t, lang, lazy) {
  const others = t.others.map((key) => `<span lang="${NAME_LANG[key]}">${esc(sign[key])}</span>`).join(' · ') + (sign.repealed ? ` · ${t.repealed} ${ui(lang).date(sign.repealed)}` : '');
  return `<a class="sign-card" href="${sign.url}" hreflang="fi"><span class="tile">${signImage(sign, { lazy, alt: sign[t.name] })}</span><span class="code">${esc(sign.code)}</span><span class="name">${esc(sign[t.name])}</span><span class="desc">${others}</span></a>`;
}

export function signListRoute(page, ctx) {
  const { data, url } = page;
  const lang = ctx.lang;
  const t = LIST_TEXT[lang];
  if (!t) throw new Error(`${page.file}: no sign list texts for "${lang}"`);
  const { groups } = ctx.signData;
  const crumbs = ctx.crumbsFor(url, data.crumb || data.h1);
  let eager = 8;
  const groupList = groups
    .map((g) => {
      const id = g.id.toLowerCase();
      const cards = g.signs
        .map((s) => {
          const terms = [s.code, s[t.name], ...t.others.map((key) => s[key])].join(' ');
          return `<li data-search="${esc(terms.toLowerCase())}">${listCard(s, t, lang, eager-- <= 0)}</li>`;
        })
        .join('');
      return `<section data-group-section id="${t.idPrefix}-${id}" aria-labelledby="${t.headingPrefix}-${id}">
<div class="group-head"><h2 id="${t.headingPrefix}-${id}">${esc(g.id)} ${esc(g[t.group])} <span class="meta">(${g.signs.length})</span></h2></div>
<p>${esc(g[t.groupText])} ${t.inFinnish} <a href="${g.url}" hreflang="fi" lang="fi">${esc(g.fi)}</a>.</p>
<ul class="sign-grid">${cards}</ul>
</section>`;
    })
    .join('');
  const search = `<div class="search" role="search">
<label for="sign-search">${t.label}</label>
<input id="sign-search" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(t.placeholder)}" data-msg-found="${esc(t.found)}" data-msg-none="${esc(t.none)}">
<p id="search-status" class="search-status" aria-live="polite"></p>
</div>`;
  const jump = `<nav aria-label="${t.jump}"><ul class="chips">${groups
    .map((g) => `<li><a href="#${t.idPrefix}-${g.id.toLowerCase()}">${esc(g.id)} ${esc(g[t.group])}</a></li>`)
    .join('')}</ul></nav>`;
  const rendered = ctx.markdown(page.body, {
    search: () => search,
    groups: () => `${jump}<div class="hub-groups">${groupList}</div>`
  });
  const body = `<div class="wrap">
${breadcrumb(crumbs, lang)}
<header class="page-head">
<h1>${esc(data.h1)}</h1>
${data.lead ? `<p class="lead">${esc(data.lead)}</p>` : ''}
</header>
${adSlot('top')}
<div class="hub">${rendered.html}</div>
${cta(ctx, url, { title: data.ctaTitle || t.ctaTitle, text: data.ctaText || t.ctaText })}
${sources(data.sources, data.updated, lang)}
</div>`;
  return {
    url,
    kind: 'hub',
    title: data.title,
    description: data.description,
    body,
    breadcrumbs: crumbs,
    sitemap: lang,
    updated: data.updated,
    faq: rendered.faq,
    scripts: ['search'],
    ogImage: ogImage(ctx),
    jsonld: [webPage(ctx, { url, name: data.h1, description: data.description, lang })]
  };
}

export function hubRoute(ctx, content) {
  const data = content.data;
  const { groups } = ctx.signData;
  const crumbs = [HOME_CRUMB, HUB_CRUMB];
  let eager = 8;
  const groupList = groups
    .map((g) => {
      const cards = g.signs
        .map((s) => {
          const terms = [s.code, s.nameFi, s.nameSv, s.nameEn].join(' ');
          return `<li data-search="${esc(terms.toLowerCase())}">${signCard(s, { desc: true, lazy: eager-- <= 0 })}</li>`;
        })
        .join('');
      return `<section data-group-section id="ryhma-${g.id.toLowerCase()}" aria-labelledby="otsikko-${g.id.toLowerCase()}">
<div class="group-head"><h2 id="otsikko-${g.id.toLowerCase()}">${esc(g.id)} ${esc(g.fi)} <span class="meta">(${g.signs.length})</span></h2></div>
<p>${esc(g.dfi)} <a href="${g.url}">Lue lisää: ${esc(g.fi.toLowerCase())}</a></p>
<ul class="sign-grid wide rows" data-shared>${cards}</ul>
</section>`;
    })
    .join('');
  const search = `<div class="search" role="search">
<label for="sign-search">Hae merkkiä nimellä tai tunnuksella</label>
<input id="sign-search" type="search" autocomplete="off" spellcheck="false" placeholder="esim. C37 tai pysäköinti">
<p id="search-status" class="search-status" aria-live="polite"></p>
</div>`;
  const jump = `<nav aria-label="Merkkiryhmät"><ul class="chips">${groups
    .map((g) => `<li><a href="#ryhma-${g.id.toLowerCase()}">${esc(g.id)} ${esc(g.fi)}</a></li>`)
    .join('')}</ul></nav>`;
  const rendered = ctx.markdown(content.body, {
    search: () => search,
    groups: () => `${jump}<div class="hub-groups">${groupList}</div>`
  });
  const body = `<div class="wrap">
${breadcrumb(crumbs)}
<header class="page-head">
<h1>${esc(data.h1)}</h1>
${data.lead ? `<p class="lead">${esc(data.lead)}</p>` : ''}
</header>
${adSlot('top')}
<div class="hub">${rendered.html}</div>
${cta(ctx, HUB_URL, {
  title: 'Kaikki merkit mukana puhelimessa',
  text: 'Teoriakoe FI -sovelluksessa merkit ovat käytössä myös ilman verkkoyhteyttä, ja muistikorteilla kertaat ne nopeasti. Lataaminen on ilmaista.'
})}
${sources(data.sources, data.updated)}
</div>`;
  return {
    url: HUB_URL,
    kind: 'hub',
    title: data.title,
    description: data.description,
    body,
    breadcrumbs: crumbs,
    sitemap: 'signs',
    updated: data.updated,
    faq: rendered.faq,
    scripts: ['search'],
    jsonld: [webPage(ctx, { url: HUB_URL, name: data.h1, description: data.description })]
  };
}
