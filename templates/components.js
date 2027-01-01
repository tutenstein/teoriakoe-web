// Shared HTML pieces. Elements marked data-shared repeat on many pages by design
// and are left out of the duplicate-sentence report in `npm run check`.
// Components take the page language from ctx.lang (English pages get a ctx
// with lang 'en'); without it they are Finnish.
import { esc } from '../scripts/lib/text.js';
import { UI, ui } from './i18n.js';

export const DISCLAIMER = UI.fi.disclaimer;
export const SIGN_CREDIT = UI.fi.signCredit;
export const SIGN_CREDIT_URL = 'https://vayla.fi/';

export function ld(data) {
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

// Campaign names for store links (README, "Store links and campaign names"):
// the URL path with "-" for "/" ("teoriakoe-varaaminen") and "etusivu" for the
// home page. The build gives sign pages "merkki-<code>" and group pages
// "ryhma-<letter>". At most 36 characters, so that the App Store value
// ct=web-<name> stays within Apple's 40.
export const MAX_CAMPAIGN = 36;

export function campaignSlug(url) {
  return url.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'etusivu';
}

// The app's store pages without campaign parameters.
export function storePages(config) {
  return [config.appStore.url, `https://play.google.com/store/apps/details?id=${config.play.package}`];
}

// A page's links use its campaign name; one part of a page may use its own name
// (`campaign`), such as the sign test's result card.
export function checkCampaign(name, where) {
  if (name.length > MAX_CAMPAIGN || !/^[a-z0-9-]+$/.test(name)) {
    throw new Error(`Campaign name "${name}" for ${where}: use a-z, 0-9 and "-", at most ${MAX_CAMPAIGN} characters (frontmatter "campaign")`);
  }
  return name;
}

export function playUrl(ctx, url, campaign = ctx.campaignFor(url)) {
  const referrer = `utm_source=${ctx.config.campaignSource}&utm_medium=web&utm_campaign=${campaign}`;
  return `https://play.google.com/store/apps/details?id=${ctx.config.play.package}&referrer=${encodeURIComponent(referrer)}`;
}

// The plain store link until an App Store Connect provider token is set.
export function appStoreUrl(ctx, url, campaign = ctx.campaignFor(url)) {
  const { id, url: plain, providerToken } = ctx.config.appStore;
  if (!providerToken) return plain;
  return `https://apps.apple.com/app/apple-store/id${id}?pt=${encodeURIComponent(providerToken)}&ct=web-${campaign}&mt=8`;
}

// The official badges in the page language (static/badges/, README).
export function storeLinks(ctx, url) {
  const T = ui(ctx.lang);
  const apple = appStoreUrl(ctx, url);
  const play = playUrl(ctx, url);
  const { appStore, googlePlay } = ctx.urls.badges[T.lang] || {};
  const link = (href, badge, label, text, cls) =>
    badge
      ? `<a class="store-badge ${cls}" href="${esc(href)}" rel="noopener"><img src="${badge.src}" width="${badge.width}" height="${badge.height}" alt="${label}"></a>`
      : `<a class="btn btn-ghost" href="${esc(href)}" rel="noopener"><span class="visually-hidden">${T.downloadApp}: </span>${text}</a>`;
  return `<div class="stores">${link(apple, appStore, T.appStoreAlt, 'App Store', 'apple')}${link(play, googlePlay, T.playAlt, 'Google Play', 'play')}</div>`;
}

// The QR code points to /lataa/, which sends a phone on to its own store
// (README, "Download page and QR code"). The CSS shows it only on screens from
// 760 px with a mouse, where the visitor is most likely on a computer.
export function qrCode(ctx) {
  const T = ui(ctx.lang);
  return `<p class="qr"><img src="${ctx.urls.qr}" width="112" height="112" alt="${T.qr.alt}" loading="lazy"><span>${T.qr.text}</span></p>`;
}

// `cls` adds a class: "rail-app" is the card in a rule article's side column.
// `shot` ({ src, width, height, alt }) shows a screenshot from the app in place
// of the icon.
export function cta(ctx, url, { title, text, cls, shot }) {
  const classes = ['cta', cls, shot && 'has-shot'].filter(Boolean).join(' ');
  const image = shot
    ? `<img class="cta-shot" src="${shot.src}" width="${shot.width}" height="${shot.height}" alt="${esc(shot.alt)}" loading="lazy">`
    : `<img src="${ctx.urls.icon112}" width="56" height="56" alt="" loading="lazy">`;
  return `<aside class="${classes}" data-shared aria-label="${ui(ctx.lang).appLabel}">
${image}
<div class="cta-body"><p class="cta-title">${title}</p><p>${text}</p>${storeLinks(ctx, url)}</div>
${qrCode(ctx)}
</aside>`;
}

export function adSlot(name) {
  return `<div class="ad-slot" data-ad-slot="${name}" aria-hidden="true"></div>`;
}

export function breadcrumb(items, lang) {
  const last = items.length - 1;
  const li = items
    .map((item, i) =>
      i === last
        ? `<li><span aria-current="page">${esc(item.name)}</span></li>`
        : `<li><a href="${item.url}">${esc(item.name)}</a></li>`
    )
    .join('');
  return `<nav class="breadcrumb" aria-label="${ui(lang).breadcrumb}"><ol>${li}</ol></nav>`;
}

export function breadcrumbLd(ctx, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: ctx.config.origin + item.url
    }))
  };
}

// Browsers draw the small SVG in `srcset`. `src` is for search engines: a PNG
// whose file name says which sign it is (sign.picture, `npm run share-images`).
// `svgOnly` leaves it out where the alt text must not tell the sign.
export function signImage(sign, { lazy = true, priority = false, alt, svgOnly = false } = {}) {
  const img = sign.img;
  const src = sign.picture && !svgOnly ? `src="${sign.picture.src}" srcset="${img.src}"` : `src="${img.src}"`;
  return `<img ${src} width="${img.width}" height="${img.height}" alt="${esc(alt ?? sign.nameFi)}"${lazy ? ' loading="lazy"' : ''}${priority ? ' fetchpriority="high"' : ''} decoding="async">`;
}

export function signCard(sign, { desc = false, lazy = true } = {}) {
  const text = desc && sign.descFi ? `<span class="desc">${esc(sign.descFi)}</span>` : '';
  return `<a class="sign-card" href="${sign.url}"><span class="tile">${signImage(sign, { lazy })}</span><span class="code">${esc(sign.code)}</span><span class="name">${esc(sign.nameFi)}</span>${text}</a>`;
}

// {{merkit:B5,B6}} in an article: the signs as cards that link to their pages.
export function signCards(ctx, arg) {
  const codes = String(arg || '').split(/[\s,]+/).filter(Boolean);
  if (!codes.length) throw new Error('{{merkit}} needs sign codes, e.g. {{merkit:B5,B6}}');
  const items = codes.map((code) => {
    const sign = ctx.signData.byCode.get(code);
    if (!sign) throw new Error(`{{merkit}}: unknown sign code ${code}`);
    return `<li>${signCard(sign)}</li>`;
  });
  return `<ul class="sign-grid">${items.join('')}</ul>`;
}

// {{yhdistelma:C38,H17.1|text;C38,H17.1,H17.2|text}}: a sign with its additional
// panels under it, as they stand on the post, and what the whole means.
export function signCombos(ctx, arg) {
  const items = String(arg || '').split(';').map((part) => {
    const [codes, text] = part.split('|');
    const signs = codes.split(',').map((code) => ctx.signData.byCode.get(code.trim()));
    if (signs.includes(undefined) || !text) throw new Error(`{{yhdistelma}}: cannot read "${part}"`);
    const alt = signs.map((s) => s.nameFi).join(' + ');
    const images = signs.map((s, i) => signImage(s, { alt: i ? '' : alt, svgOnly: true })).join('');
    return `<li class="sign-card"><span class="combo">${images}</span><span class="name">${esc(text)}</span></li>`;
  });
  return `<ul class="sign-grid">${items.join('')}</ul>`;
}

// {{merkinnat:K1,K2}} in an article: drawings of road markings
// (static/markings/) with the texts of data/road-markings.json. K3 has three
// drawings, so an id may carry an ending after the marking's code: K3-oma.
export function markingCards(ctx, arg) {
  const items = String(arg || '').split(',').map((id) => {
    const m = ctx.roadMarkings[id.trim()];
    if (!m) throw new Error(`{{merkinnat}}: unknown marking "${id}"`);
    return `<li class="sign-card"><img class="drawing" src="/kuvat/tiemerkinnat/${m.file}.svg" width="240" height="180" alt="${esc(m.alt)}" loading="lazy" decoding="async"><span class="code">${id.trim().split('-')[0]}</span><span class="name">${esc(m.name)}</span><span class="desc">${esc(m.text)}</span></li>`;
  });
  return `<ul class="sign-grid">${items.join('')}</ul>`;
}

// {{minitestit}} on /harjoittele/: every article with a minitest, in the
// order of the theory topics (ctx.minitests, built by scripts/build.js).
export function minitestList(ctx) {
  const T = ui(ctx.lang);
  const items = ctx.minitests
    .map((m) => `<li><a class="guide-card" href="${m.url}#minitesti"><strong>${esc(m.title)}</strong><span>${T.minitest.title(m.count)}</span></a></li>`)
    .join('');
  return `<ul class="guide-grid">${items}</ul>`;
}

export function sources(list, updated, lang) {
  if (!list?.length && !updated) return '';
  const T = ui(lang);
  const items = (list || [])
    .map((entry) => {
      const [title, href] = String(entry).split(/\s+\|\s+/);
      return href ? `<li><a href="${esc(href)}" rel="noopener">${esc(title)}</a></li>` : `<li>${esc(title)}</li>`;
    })
    .join('');
  const date = updated ? `<p>${T.updated} <time datetime="${updated}">${T.date(updated)}</time></p>` : '';
  return `<section class="sources" aria-labelledby="lahteet"><h2 id="lahteet">${T.sources}</h2>${items ? `<ul>${items}</ul>` : ''}${date}</section>`;
}

export function notice(html) {
  return `<div class="notice" data-shared><p>${html}</p></div>`;
}

// The app's store screenshots in the page language (`npm run sync`).
const SCREENS = {
  fi: [
    ['01_home', 'Sovelluksen etusivu: harjoituskoe, pikatesti ja Pelaa ja opi'],
    ['02_mock_exam', 'Harjoituskoe, jossa kolme osiota ja yhteinen aika'],
    ['03_play_learn', 'Pelaa ja opi -kaupunki ylhäältä kuvattuna'],
    ['04_practice_explained', 'Harjoitustehtävä ja vastauksen selitys'],
    ['05_road_signs', 'Liikennemerkit ryhmittäin ja haku'],
    ['06_result', 'Harjoituskokeen tulos osioittain']
  ],
  sv: [
    ['01_home', 'Appens startsida: provtest, snabbtest och Spela och lär'],
    ['02_mock_exam', 'Provtest med tre delar och en gemensam tid'],
    ['03_play_learn', 'Staden i Spela och lär sedd ovanifrån'],
    ['04_practice_explained', 'Övningsuppgift med förklaring till svaret'],
    ['05_road_signs', 'Vägmärken per grupp, med sökning'],
    ['06_result', 'Provtestets resultat för varje del']
  ],
  en: [
    ['01_home', 'Home screen of the app: mock exam, quick quiz and Play & Learn'],
    ['02_mock_exam', 'Mock exam with three parts and one clock'],
    ['03_play_learn', 'The Play & Learn city seen from above'],
    ['04_practice_explained', 'Practice task with the answer explained'],
    ['05_road_signs', 'Road signs by group, with search'],
    ['06_result', 'Mock exam result for each part']
  ]
};

export function screenUrls(ctx) {
  return ctx.urls.screens[ui(ctx.lang).lang] || ctx.urls.screens.fi;
}

// The page's picture for search engines and shared links: its own signs
// (data/share-images.json), or else the app banner in the page language
// (static/img/og-*.jpg), Finnish as fallback.
export function ogImage(ctx, url) {
  return ctx.shareImages.get(url)?.src || ctx.urls.ogs[ui(ctx.lang).lang] || ctx.urls.og;
}

export function screenshots(ctx) {
  const T = ui(ctx.lang);
  const shots = screenUrls(ctx);
  const items = SCREENS[T.lang].map(([name, alt]) => {
    const set = [360, 540, 720].map((w) => `${shots[`${name}-${w}`]} ${w}w`).join(', ');
    return `<li><img src="${shots[`${name}-360`]}" srcset="${set}" sizes="240px" width="360" height="640" alt="${esc(alt)}" loading="lazy" decoding="async"></li>`;
  }).join('');
  return `<ul class="shots" aria-label="${T.screensLabel}">${items}</ul>`;
}

// Free vs Premium, worded after the store listing. Prices and plan types are
// never shown (README). The first mock exam is free from app version 1.10.0;
// earlier versions stay in use for a while, so the row names the version.
const COMPARE = {
  fi: {
    caption: 'Ilmaisversion ja Premiumin sisältö',
    head: ['Ominaisuus', 'Ilmainen', 'Premium'],
    yes: 'sisältyy',
    no: 'ei sisälly',
    renews: 'Tilaus uusiutuu automaattisesti, kunnes perut sen App Storen tai Google Playn tililläsi. Kertamaksulla ostettu Premium ei uusiudu.',
    rows: [
      ['Kaikki 373 liikennemerkkiä ja merkkihaku', 'yes', 'yes'],
      ['Teorian tiivistelmät, 14 aihetta', 'yes', 'yes'],
      ['Perussääntöjen harjoittelu', 'yes', 'yes'],
      ['Pikatesti (10 kysymystä)', '1 päivässä, lyhyillä mainoksilla jopa 3 lisää', 'yes'],
      ['Harjoituspakka', '10 korttia', 'yes'],
      ['Pelaa ja opi', '5 tilannetta päivässä, mainoksella 5 lisää', 'Koko kaupunki, 140 tilannetta'],
      ['Harjoituskoe (70 tehtävää, 30 min)', 'Ensimmäinen ilmaiseksi versiosta 1.10.0 alkaen', 'yes'],
      ['Kaikki 989 harjoitustehtävää', 'no', 'yes'],
      ['Harjoittelu aiheittain ja merkkiryhmittäin', 'no', 'yes'],
      ['Heikot kohdat', 'no', 'yes'],
      ['Tarkka edistyminen', 'no', 'yes'],
      ['Mainokset', 'Kyllä', 'Ei']
    ]
  },
  sv: {
    caption: 'Vad gratisversionen och Premium innehåller',
    head: ['Funktion', 'Gratis', 'Premium'],
    yes: 'ingår',
    no: 'ingår inte',
    renews: 'En prenumeration förnyas automatiskt tills du säger upp den i ditt konto i App Store eller Google Play. Premium som köpts med en engångsbetalning förnyas inte.',
    rows: [
      ['Alla 373 vägmärken och märkessökning', 'yes', 'yes'],
      ['Teorisammanfattningar, 14 avsnitt', 'yes', 'yes'],
      ['Övning på de grundläggande trafikreglerna', 'yes', 'yes'],
      ['Snabbtest (10 frågor)', '1 om dagen, upp till 3 till med korta annonser', 'yes'],
      ['Kortlek', '10 kort', 'yes'],
      ['Spela och lär', '5 situationer om dagen, 5 till med en annons', 'Hela staden, 140 situationer'],
      ['Provtest (70 uppgifter, 30 min)', 'Det första gratis från version 1.10.0', 'yes'],
      ['Alla 989 övningsuppgifter', 'no', 'yes'],
      ['Övning per ämne och märkesgrupp', 'no', 'yes'],
      ['Svaga punkter', 'no', 'yes'],
      ['Detaljerade framsteg', 'no', 'yes'],
      ['Annonser', 'Ja', 'Nej']
    ]
  },
  en: {
    caption: 'What the free version and Premium include',
    head: ['Feature', 'Free', 'Premium'],
    yes: 'included',
    no: 'not included',
    renews: 'A subscription renews automatically until you cancel it in your App Store or Google Play account. Premium bought with a one-time payment does not renew.',
    rows: [
      ['All 373 road signs and sign search', 'yes', 'yes'],
      ['Theory summaries, 14 topics', 'yes', 'yes'],
      ['Practice on the basic traffic rules', 'yes', 'yes'],
      ['Quick quiz (10 questions)', '1 a day, up to 3 more with short ads', 'yes'],
      ['Flashcard deck', '10 cards', 'yes'],
      ['Play & Learn', '5 situations a day, 5 more with an ad', 'The whole city, 140 situations'],
      ['Mock exam (70 tasks, 30 min)', 'The first one free from version 1.10.0', 'yes'],
      ['All 989 practice tasks', 'no', 'yes'],
      ['Practice by topic and sign group', 'no', 'yes'],
      ['Weak spots', 'no', 'yes'],
      ['Detailed progress', 'no', 'yes'],
      ['Ads', 'Yes', 'No']
    ]
  }
};

export function compareTable(ctx) {
  const T = ui(ctx.lang);
  const c = COMPARE[T.lang];
  const note = { fi: ctx.config.premiumNote, sv: ctx.config.premiumNoteSv, en: ctx.config.premiumNoteEn }[T.lang];
  const cell = (v) => (v === 'yes' ? `<td class="yes">✓<span class="visually-hidden"> ${c.yes}</span></td>` : v === 'no' ? `<td class="no">–<span class="visually-hidden"> ${c.no}</span></td>` : `<td>${esc(v)}</td>`);
  const rows = c.rows.map(([label, free, premium]) => `<tr><th scope="row">${esc(label)}</th>${cell(free)}${cell(premium)}</tr>`).join('');
  const head = c.head.map((h) => `<th scope="col">${h}</th>`).join('');
  return `<div class="table-scroll" data-shared><table class="compare"><caption class="visually-hidden">${c.caption}</caption><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="meta" data-shared>${esc(note)} ${c.renews}</p>`;
}

// The app's 14 theory topics on /liikennesaannot/ ({{aiheet}}): the names come
// from data/theory-topics.json, the lines below say what each topic covers.
// They describe scope, not rules: every rule on the site is written in an
// article with its section of the Road Traffic Act.
const TOPIC_SCOPE = {
  rules: 'Tienkäyttäjän yleiset velvollisuudet, oikeanpuoleinen liikenne, turvaväli, valojen käyttö ja kuljettajan tarkkaavaisuus.',
  priority: 'Oikealta tulevan väistäminen, etuajo-oikeutettu tie, kärkikolmio, stop-merkki, kääntyminen ja liikenneympyrä.',
  speed: 'Yleiset nopeusrajoitukset 50 ja 80 km/h, merkityt rajoitukset ja nopeuden sovittaminen olosuhteisiin.',
  markings: 'Sulkuviivat, varoitusviivat, pysäytysviiva, suojatie ja muut ajoradan merkinnät.',
  signals: 'Liikennevalot, nuolivalot, liikenteenohjaajan merkit ja se, mitä noudatetaan ensin.',
  overtaking: 'Ohittaminen, ohituskiellot, kohtaaminen, ryhmittyminen ja kaistanvaihto.',
  parking: 'Pysäyttämisen ja pysäköinnin ero, lain kiellot, kieltomerkit ja lisäkilvet.',
  motorway: 'Moottoritielle liittyminen ja sieltä poistuminen, kaistojen käyttö ja moottoritien kiellot.',
  vulnerable: 'Suojatiet, pyörätien jatkeet, pihakatu, kävelykatu ja pyöräkatu.',
  winter: 'Talvirenkaat, liukas keli, näkyvyys ja turvaväli talviolosuhteissa.',
  fitness: 'Alkoholi, väsymys, lääkkeet ja muut ajokykyyn vaikuttavat asiat.',
  vehicle: 'Ajoneuvon liikennekelpoisuus, renkaat, valot, varusteet ja kuorman kiinnittäminen.',
  accident: 'Toiminta onnettomuuspaikalla, hätäilmoitus ja ensiavun perusteet.',
  eco: 'Ennakoiva ajotapa, tarpeettoman joutokäynnin kielto ja polttoaineen kulutukseen vaikuttavat asiat.'
};

export function topicList(ctx) {
  const items = ctx.theoryTopics
    .map((t) => {
      // A topic with an article links to it; the whole card is the link (CSS).
      // The id lets the home page link to a topic that has no article yet.
      const article = ctx.topicArticles.get(t.id);
      const title = article ? `<a href="${article.url}">${esc(t.fi)}</a>` : esc(t.fi);
      return `<li class="card" id="aihe-${t.id}"><h3>${title}</h3><p>${esc(TOPIC_SCOPE[t.id] || '')}</p></li>`;
    })
    .join('');
  return `<ul class="features topics">${items}</ul>`;
}

// B-class theory test as set by Traficom's regulation in force since 29.5.2026:
// questions and the minimum number of correct answers in each part.
export const EXAM_PARTS = [
  { key: 'monivalinta', name: 'Monivalintakysymykset', total: 15, min: 11 },
  { key: 'kuva', name: 'Kuvakysymykset liikennetilanteista', total: 50, min: 43 },
  { key: 'riski', name: 'Riskientunnistamisen kysymykset', total: 5, min: 4 }
];

// "Pääsisinkö läpi?" calculator (src/js/calculator.js) on /teoriakoe/kysymykset/
// and /teoriakoe/. There is no form: nothing is submitted or stored.
// `noScript` tells where on the page the pass marks are.
export function passCalculator(noScript = 'Osioiden rajat näet yllä olevasta taulukosta.') {
  const rows = EXAM_PARTS.map(
    (p) => `<div class="calc-row">
<label for="calc-${p.key}">${esc(p.name)} <span class="meta">${p.total} kysymystä, vähintään ${p.min} oikein</span></label>
<input id="calc-${p.key}" type="number" inputmode="numeric" min="0" max="${p.total}" step="1" data-min="${p.min}" placeholder="0–${p.total}" autocomplete="off">
<output for="calc-${p.key}" aria-live="polite"></output>
</div>`
  ).join('');
  return `<div class="calc" data-calc>
${rows}
<p class="calc-total" data-calc-total aria-live="polite">Kirjoita jokaiseen osioon, montako oikeaa vastausta sait.</p>
<noscript><p>Laskuri toimii selaimessa ja tarvitsee JavaScriptin. ${noScript}</p></noscript>
</div>`;
}

// Stroke icons (24 × 24, currentColor), inline so they need no requests.
const svgIcon = (d, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICON_SEARCH = svgIcon('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5', 22);
export const ICON_CHECK = svgIcon('M5 12.5l4.5 4.5L19 7.5', 20);
export const ICON_CALENDAR = svgIcon('M6 5h12a2.5 2.5 0 0 1 2.5 2.5v10A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5v-10A2.5 2.5 0 0 1 6 5zM3.5 10h17M8 3v4M16 3v4', 24);
export const ICON_QUIZ = svgIcon('M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2', 24);
export const ICON_CALC = svgIcon('M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01', 24);

// One icon per theory topic (data/theory-topics.json ids).
const TOPIC_ICONS = {
  rules: 'M5 4.5h11a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8.5h6',
  priority: 'M4 5h16l-8 14z',
  speed: 'M4 17a8 8 0 1 1 16 0M12 17l4-5',
  markings: 'M6 3v18M18 3v18M12 4v3M12 10.5v3M12 17v3',
  signals: 'M9 2.5h6a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 20V4A1.5 1.5 0 0 1 9 2.5zM12 7h.01M12 12h.01M12 17h.01',
  overtaking: 'M8 21V9M5 12l3-3 3 3M16 3v12M13 12l3 3 3-3',
  parking: 'M5 4h14v16H5zM10 16V8h3a2.5 2.5 0 0 1 0 5h-3',
  motorway: 'M4 21L9 3M20 21L15 3M12 5v2.5M12 10.5v3M12 16.5v3',
  vulnerable: 'M12 5.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zM12 8v6M12 14l-3 7M12 14l3 7M7.5 11h9',
  winter: 'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 6l2.5-1.5M9.5 19.5L12 18l2.5 1.5',
  fitness: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z',
  vehicle: 'M3.5 16.5v-4l2.2-5.5h12.6l2.2 5.5v4zM3.5 16.5V19H7v-2.5M17 16.5V19h3.5v-2.5M7.5 13h.01M16.5 13h.01',
  accident: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8M8 12h8',
  eco: 'M5 19C5 10.5 10.5 5 19 5c0 8.5-5.5 14-14 14zM5 19l8.5-8.5'
};

export function topicIcon(id) {
  return svgIcon(TOPIC_ICONS[id] || TOPIC_ICONS.rules, 22);
}

// Site search: a GET form to the search page, so it works without JavaScript;
// with it, src/js/search.js lists matches while the reader types. `id` keeps
// the field ids unique when a page has more than one form.
export function searchForm(ctx, id, { hero = false } = {}) {
  const T = ui(ctx.lang);
  return `<form class="site-search${hero ? ' site-search-hero' : ''}" role="search" action="${T.search.href}" method="get">
<label for="${id}"${hero ? ' class="visually-hidden"' : ''}>${T.search.label}</label>
<div class="site-search-row">
<input id="${id}" name="q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(T.search.placeholder)}" data-site-search data-msg-found="${esc(T.search.found)}" data-msg-one="${esc(T.search.one)}" data-msg-none="${esc(T.search.none)}" aria-describedby="${id}-tila" aria-controls="${id}-tulokset">
<button class="btn btn-primary" type="submit">${ICON_SEARCH}<span>${T.search.button}</span></button>
</div>
<p class="search-status" id="${id}-tila" aria-live="polite"></p>
<ul class="search-results" id="${id}-tulokset"></ul>
</form>`;
}
