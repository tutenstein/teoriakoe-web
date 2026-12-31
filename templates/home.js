// Home pages: / in Finnish, /sv/ in Swedish and /en/ in English. Each is a
// guide first: search, the theory test at a glance, the steps to a licence,
// topics or guides, road signs, then the app and the news. The facts, steps,
// quick links and news live in the page's front matter (README, "Home pages");
// this file holds the section texts and the app numbers, which come from the
// store listing and stay in sync with it.
import { esc } from '../scripts/lib/text.js';
import {
  adSlot,
  EXAM_PARTS,
  ICON_CALC,
  ICON_CALENDAR,
  ICON_CHECK,
  ICON_QUIZ,
  ogImage,
  screenUrls,
  searchForm,
  signImage,
  storeLinks,
  topicIcon
} from './components.js';
import { langOf, ui } from './i18n.js';

// One sign stands for each group on the home page.
const GROUP_SIGNS = { A: 'A20.1', B: 'B5', C: 'C32', D: 'D2', E: 'E1', F: 'F35', G: 'G7', H: 'H4', I: 'I6' };

const TEXT = {
  fi: {
    quickLabel: 'Pikalinkit',
    factsTitle: 'Teoriakoe lyhyesti',
    factsMeta: 'B-luokka · Traficomin tiedot',
    passTitle: 'Pisterajat osioittain',
    parts: ['Monivalinnat', 'Kuvakysymykset', 'Riskientunnistus'],
    need: (p) => `väh. ${p.min}/${p.total}`,
    factsLink: ['Näin teoriakoe toimii', '/teoriakoe/'],
    stepsTitle: 'B-ajokortti vaihe vaiheelta',
    topicsTitle: 'Liikennesäännöt aiheittain',
    topicsLink: (n) => [`Kaikki ${n} aihetta`, '/liikennesaannot/'],
    topicsLead: 'Säännöt tieliikennelain 729/2018 mukaan, samoissa aiheissa kuin Teoriakoe FI -sovelluksen teoriaosio.',
    signsTitle: 'Liikennemerkit',
    signsLink: (n) => [`Kaikki ${n} merkkiä`, '/liikennemerkit/'],
    signsLead: 'Yhdeksän ryhmää A–I. Jokaisella merkillä on virallinen tunnus sekä nimi suomeksi, ruotsiksi ja englanniksi.',
    groupName: 'fi',
    groupUrl: (g) => g.url,
    quizTile: ['Liikennemerkkitesti', '10 merkkiä, tulos heti', '/liikennemerkkitesti/'],
    toolsTitle: 'Testaa itsesi selaimessa',
    tools: [
      [ICON_QUIZ, '30 harjoituskysymystä', 'Kysymyksiä kaikista aiheista, osa piirroksista ja merkeistä. Näet heti, menikö vastaus oikein ja miksi.', 'Aloita harjoitus', '/teoriakoe/harjoitus/'],
      [ICON_QUIZ, 'Liikennemerkkitesti', 'Kymmenen merkkiä ja neljä vaihtoehtoa. Oikea vastaus näkyy heti, eikä vastauksia tallenneta.', 'Aloita testi', '/liikennemerkkitesti/'],
      [ICON_CALC, 'Pääsisinkö läpi?', 'Kirjoita oikeiden vastausten määrä osioittain ja katso, ylittyykö jokainen kolmesta pisterajasta.', 'Avaa laskuri', '/teoriakoe/kysymykset/#paasisinko-lapi-laske-osioiden-tulos']
    ],
    appId: 'sovellus',
    appTitle: 'Luit säännöt – harjoittele nyt kokeen muodossa',
    appText: 'Teoriakoe FI -sovelluksessa on samat 14 aihetta kuin tällä sivustolla, kaikki 373 liikennemerkkiä ja harjoituskoe, joka noudattaa teoriakokeen rakennetta.',
    appPoints: [
      'Harjoituskoe: 70 tehtävää, kolme osiota ja 30 minuuttia',
      '989 harjoitustehtävää ja 1 247 kuvaa liikennetilanteista',
      'Pelaa ja opi: 140 liikennetilannetta piirroskaupungissa',
      'Suomeksi, ruotsiksi ja englanniksi, myös ilman verkkoyhteyttä'
    ],
    appMeta: 'Ilmainen ladata, Premium on vapaaehtoinen. Harjoitustehtävät eivät ole varsinaisen kokeen kysymyksiä.',
    appMore: ['Lue lisää sovelluksesta', '/sovellus/'],
    shots: [
      ['01_home', 'Sovelluksen etusivu, jossa harjoituskoe, pikatesti ja Pelaa ja opi'],
      ['02_mock_exam', 'Harjoituskoe, jossa kolme osiota ja yhteinen aika']
    ],
    newsTitle: 'Ajankohtaista'
  },
  sv: {
    quickLabel: 'Snabblänkar',
    factsTitle: 'Teoriprovet i korthet',
    factsMeta: 'Kategori B · Traficoms uppgifter',
    passTitle: 'Gränser för godkänt',
    parts: ['Flervalsfrågor', 'Bildfrågor', 'Riskidentifiering'],
    need: (p) => `minst ${p.min}/${p.total}`,
    factsLink: ['Så går provet till', '/sv/teoriprov/'],
    stepsTitle: 'Så tar du B-körkort',
    guidesTitle: 'På svenska',
    guides: [
      ['/sv/teoriprov/', 'Teoriprovet på svenska', 'Provets upplägg, gränserna för godkänt, provspråk, tidsbokning från 2027 och priser.'],
      ['/sv/vagmarken/', 'Vägmärken i Finland', 'Alla 373 märken med koder och namn på tre språk.'],
      ['/teoriakoe/varaaminen/', 'Provställen från 2027 (på finska)', 'Vilket företag som ordnar teoriprovet på varje ort från och med 4.1.2027.']
    ],
    signsTitle: 'Vägmärken',
    signsLink: (n) => [`Alla ${n} märken`, '/sv/vagmarken/'],
    signsLead: 'Nio grupper A–I. Varje märke har sin officiella kod och sitt namn på svenska, finska och engelska.',
    groupName: 'sv',
    groupUrl: (g) => `/sv/vagmarken/#grupp-${g.id.toLowerCase()}`,
    appId: 'appen',
    appTitle: 'Läs reglerna här och öva i provets format i appen',
    appText: 'Appen Teoriakoe FI har 14 teoriavsnitt, alla 373 vägmärken och ett provtest som följer teoriprovets struktur.',
    appPoints: [
      'Provtest: 70 uppgifter, tre delar och 30 minuter',
      '989 övningsuppgifter och 1 247 bilder av trafiksituationer',
      'Spela och lär: 140 trafiksituationer i en tecknad stad',
      'På svenska, finska och engelska, också utan nätanslutning'
    ],
    appMeta: 'Gratis att ladda ned, Premium är frivilligt. Övningsuppgifterna är inte frågor från det riktiga provet.',
    shots: [
      ['01_home', 'Startsidan i appen Teoriakoe FI med provtest, snabbtest och Spela och lär'],
      ['02_mock_exam', 'Provtest med tre delar och en gemensam tid']
    ],
    newsTitle: 'Aktuellt'
  },
  en: {
    quickLabel: 'Quick links',
    factsTitle: 'The theory test at a glance',
    factsMeta: 'Category B · Traficom',
    passTitle: 'Pass marks by part',
    parts: ['Multiple choice', 'Image questions', 'Risk identification'],
    need: (p) => `at least ${p.min}/${p.total}`,
    factsLink: ['How the test works', '/en/finnish-theory-test/'],
    stepsTitle: 'Getting a category B licence',
    guidesTitle: 'Guides in English',
    guides: [
      ['/en/finnish-theory-test/', 'The Finnish theory test in English', 'Format, pass marks, test languages, booking from 2027 and prices.'],
      ['/en/driving-licence-in-finland/', 'Driving licence in Finland', 'The steps to a category B licence, from the permit to the driving test.'],
      ['/en/exchange-foreign-driving-licence-finland/', 'Exchanging a foreign licence', 'When your licence is valid in Finland and how to exchange it.'],
      ['/en/finnish-road-signs/', 'Finnish road signs in English', 'All 373 signs with their codes and names in three languages.'],
      ['/teoriakoe/varaaminen/', 'Test locations from 2027 (in Finnish)', 'Which company runs the theory test in each municipality from 4 January 2027.']
    ],
    signsTitle: 'Finnish road signs',
    signsLink: (n) => [`All ${n} signs`, '/en/finnish-road-signs/'],
    signsLead: 'Nine groups, A to I. Every sign has its official code and its name in English, Finnish and Swedish.',
    groupName: 'en',
    groupUrl: (g) => `/en/finnish-road-signs/#group-${g.id.toLowerCase()}`,
    appId: 'app',
    appTitle: 'Read the rules here, then practise in the test format',
    appText: 'The Teoriakoe FI app covers 14 theory topics, all 373 road signs and a mock exam that follows the structure of the theory test.',
    appPoints: [
      'Mock exam: 70 tasks, three parts and 30 minutes',
      '989 practice tasks and 1,247 images of traffic situations',
      'Play & Learn: 140 traffic situations in an illustrated city',
      'In English, Finnish and Swedish, and it works offline'
    ],
    appMeta: 'Free to download, Premium is optional. The practice tasks are not the questions of the real test.',
    shots: [
      ['01_home', 'Home screen of the Teoriakoe FI app with the mock exam, quick quiz and Play & Learn'],
      ['02_mock_exam', 'Mock exam with three parts and one clock']
    ],
    newsTitle: 'News'
  }
};

// Front matter lists hold "a | b | c" entries.
const parts = (entry) => String(entry).split(/\s+\|\s+/);
export const list = (value) => [].concat(value || []).map(parts);

// A link to a page in another language says so with hreflang.
function hrefLang(url, lang) {
  const target = langOf(url);
  return target !== lang ? ` hreflang="${target}"` : '';
}

function screenshot(ctx, name, alt) {
  const shots = screenUrls(ctx);
  const set = [360, 540, 720].map((w) => `${shots[`${name}-${w}`]} ${w}w`).join(', ');
  return `<img src="${shots[`${name}-540`]}" srcset="${set}" sizes="(min-width: 900px) 220px, 42vw" width="540" height="960" alt="${esc(alt)}" loading="lazy" decoding="async">`;
}

export function sectionHead(id, title, more, lang) {
  const link = more ? `<a class="more" href="${more[1]}"${hrefLang(more[1], lang)}>${more[0]}</a>` : '';
  return `<div class="section-head"><h2 id="${id}">${title}</h2>${link}</div>`;
}

// The pass mark of each part of the test as a bar. The bars are SVG: the
// site's CSP allows no inline style attributes. `note` adds a line under a bar.
export function passBars(names, need, note) {
  const items = EXAM_PARTS.map((p, i) => {
    const share = Math.round((p.min / p.total) * 100);
    const extra = note ? `<span class="meta">${note(p)}</span>` : '';
    return `<li><span class="pass-name">${names[i]}</span><strong>${need(p)}</strong><svg class="pass-bar" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><rect class="track" width="100" height="8"/><rect class="fill" width="${share}" height="8"/></svg>${extra}</li>`;
  }).join('');
  return `<ul class="pass-bars">${items}</ul>`;
}

function hero(data, ctx, t, lang) {
  const quick = list(data.quick)
    .filter(([, url]) => ctx.routes.has(url.split('#')[0]))
    .map(([label, url]) => `<li><a href="${url}"${hrefLang(url, lang)}>${esc(label)}</a></li>`)
    .join('');
  const facts = list(data.facts)
    .map(([value, label]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
    .join('');
  return `<section class="home-hero">
<div class="wrap hero-grid">
<div class="hero-main">
<p class="eyebrow">${esc(data.eyebrow)}</p>
<h1>${esc(data.h1)}</h1>
<p class="lead">${esc(data.lead)}</p>
${searchForm(ctx, 'haku-etusivu', { hero: true })}
${quick ? `<div class="quick"><p class="quick-label" id="pikalinkit">${t.quickLabel}</p><ul class="chips" aria-labelledby="pikalinkit">${quick}</ul></div>` : ''}
</div>
<aside class="fact-card" aria-labelledby="pikafaktat">
<h2 id="pikafaktat">${t.factsTitle}</h2>
<p class="meta">${t.factsMeta}</p>
<dl class="facts">${facts}</dl>
<p class="pass-title">${t.passTitle}</p>
${passBars(t.parts, t.need)}
<a class="more" href="${t.factsLink[1]}">${t.factsLink[0]}</a>
</aside>
</div>
</section>`;
}

function noticeBlock(data, lang) {
  if (!data.notice) return '';
  const [label, url] = parts(data.noticeLink || '');
  const link = url ? `<a href="${url}"${hrefLang(url, lang)}>${esc(label)}</a>` : '';
  return `<div class="wrap"><div class="home-notice">${ICON_CALENDAR}<p><strong>${esc(data.noticeTitle || '')}</strong> ${esc(data.notice)}</p>${link}</div></div>`;
}

function stepsBlock(data, t, lang) {
  const steps = list(data.steps);
  if (!steps.length) return '';
  const more = data.stepsLink ? parts(data.stepsLink) : null;
  const items = steps
    .map(([title, text], i) => `<li><span class="step-n" aria-hidden="true">${i + 1}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></li>`)
    .join('');
  return `<section class="home-section" aria-labelledby="vaiheet"><div class="wrap">
${sectionHead('vaiheet', t.stepsTitle, more, lang)}
<ol class="steps">${items}</ol>
</div></section>`;
}

// Finnish: the 14 rule topics. A topic without an article yet links to its
// line on /liikennesaannot/.
function topicsBlock(ctx, t) {
  const items = ctx.theoryTopics
    .map((topic) => {
      const article = ctx.topicArticles.get(topic.id);
      const href = article ? article.url : `/liikennesaannot/#aihe-${topic.id}`;
      return `<li><a class="topic-link" href="${href}"><span class="topic-icon">${topicIcon(topic.id)}</span><span>${esc(topic.fi)}</span></a></li>`;
    })
    .join('');
  return `<section class="home-section" aria-labelledby="saannot"><div class="wrap">
${sectionHead('saannot', t.topicsTitle, t.topicsLink(ctx.theoryTopics.length), 'fi')}
<p class="section-lead">${t.topicsLead}</p>
<ul class="topic-grid">${items}</ul>
</div></section>`;
}

// Swedish and English: the guides written in that language.
function guidesBlock(ctx, t, lang) {
  const items = t.guides
    .filter(([url]) => ctx.routes.has(url))
    .map(([url, title, text]) => `<li><a class="guide-card" href="${url}"${hrefLang(url, lang)}><strong>${title}</strong><span>${text}</span></a></li>`)
    .join('');
  return `<section class="home-section" aria-labelledby="oppaat"><div class="wrap">
${sectionHead('oppaat', t.guidesTitle, null, lang)}
<ul class="guide-grid">${items}</ul>
</div></section>`;
}

function signsBlock(ctx, t, lang) {
  const tiles = ctx.signData.groups
    .map((g) => {
      const sign = ctx.signData.byCode.get(GROUP_SIGNS[g.id]) || g.signs[0];
      const url = t.groupUrl(g);
      return `<li><a class="group-tile" href="${url}"${hrefLang(url, lang)}><span class="tile">${signImage(sign, { alt: '' })}</span><span class="group-name"><span class="group-id">${esc(g.id)}</span> ${esc(g[t.groupName] || g.fi)}</span></a></li>`;
    })
    .join('');
  const quiz = t.quizTile
    ? `<li><a class="group-tile group-tile-quiz" href="${t.quizTile[2]}">${ICON_QUIZ}<span class="group-name">${t.quizTile[0]}<span>${t.quizTile[1]}</span></span></a></li>`
    : '';
  return `<section class="home-section" aria-labelledby="merkit"><div class="wrap">
${sectionHead('merkit', t.signsTitle, t.signsLink(ctx.signData.signs.length), lang)}
<p class="section-lead">${t.signsLead}</p>
<ul class="group-grid">${tiles}${quiz}</ul>
</div></section>`;
}

function toolsBlock(t) {
  if (!t.tools) return '';
  const items = t.tools
    .map(([icon, title, text, label, url]) => `<li class="tool"><span class="tool-icon">${icon}</span><h3>${title}</h3><p>${text}</p><a class="more" href="${url}">${label}</a></li>`)
    .join('');
  return `<section class="home-section" aria-labelledby="testit"><div class="wrap">
${sectionHead('testit', t.toolsTitle, null, 'fi')}
<ul class="tool-grid">${items}</ul>
</div></section>`;
}

// The app band repeats on the three home pages and the theory test hub by
// design (data-shared).
export function appBand(ctx, url, t) {
  const T = ui(ctx.lang);
  const points = t.appPoints.map((p) => `<li>${ICON_CHECK}<span>${p}</span></li>`).join('');
  const more = t.appMore && ctx.routes.has(t.appMore[1]) ? `<a class="more" href="${t.appMore[1]}">${t.appMore[0]}</a>` : '';
  return `<aside class="app-band" id="${t.appId}" data-shared aria-labelledby="${t.appId}-otsikko">
<div class="wrap app-grid">
<div class="app-copy">
<p class="app-eyebrow"><img src="${ctx.urls.icon72}" width="36" height="36" alt="" loading="lazy">${T.appLabel}</p>
<h2 id="${t.appId}-otsikko">${t.appTitle}</h2>
<p>${t.appText}</p>
<ul class="app-points">${points}</ul>
${storeLinks(ctx, url)}
<p class="meta">${t.appMeta}</p>
${more}
</div>
<div class="app-shots">${t.shots.map(([name, alt]) => screenshot(ctx, name, alt)).join('')}</div>
</div>
</aside>`;
}

// Dated entries for an <ol class="news">: [datetime, label, text, url?].
export function timeline(entries, lang) {
  return entries
    .map(([datetime, label, text, url]) => {
      const body = url ? `<a href="${url}"${hrefLang(url, lang)}>${esc(text)}</a>` : esc(text);
      return `<li><time datetime="${datetime}">${esc(label)}</time><p>${body}</p></li>`;
    })
    .join('');
}

function newsBlock(data, t, T, lang) {
  const items = timeline(list(data.news).map(([day, text, url]) => [day, T.date(day), text, url]), lang);
  if (!items) return '';
  return `<div class="news-col"><h2 id="ajankohtaista">${t.newsTitle}</h2><ol class="news">${items}</ol></div>`;
}

export function homeRoute(page, ctx) {
  const { data, url } = page;
  const T = ui(ctx.lang);
  const t = TEXT[T.lang];
  const rendered = ctx.markdown(page.body);

  const body = `${hero(data, ctx, t, T.lang)}
${noticeBlock(data, T.lang)}
${stepsBlock(data, t, T.lang)}
${T.lang === 'fi' ? topicsBlock(ctx, t) : guidesBlock(ctx, t, T.lang)}
${signsBlock(ctx, t, T.lang)}
${toolsBlock(t)}
${appBand(ctx, url, t)}
<section class="home-section home-last"><div class="wrap">
${adSlot('top')}
<div class="news-faq">
${newsBlock(data, t, T, T.lang)}
<div class="faq-col">${rendered.html}</div>
</div>
</div></section>`;

  const { origin } = ctx.config;
  const jsonld = [];
  // One WebSite node for the whole site, on the Finnish home page.
  if (T.lang === 'fi') {
    jsonld.push({
      '@type': 'WebSite',
      '@id': `${origin}/#sivusto`,
      name: ctx.config.siteName,
      alternateName: ctx.config.name,
      url: `${origin}/`,
      inLanguage: 'fi',
      publisher: { '@id': `${origin}/#organisaatio` }
    });
  }

  return {
    url,
    kind: 'home',
    title: data.title,
    description: data.description,
    body,
    breadcrumbs: [],
    sitemap: T.lang === 'fi' ? 'core' : T.lang,
    updated: data.updated,
    faq: rendered.faq,
    stickyCta: false,
    scripts: ['search'],
    ogImage: ogImage(ctx),
    jsonld
  };
}
