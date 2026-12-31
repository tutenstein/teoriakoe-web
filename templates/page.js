// Markdown-driven pages: articles, legal pages, the sign quiz and the practice
// test, in Finnish (content/pages/), Swedish (content/sv/) and English
// (content/en/).
//
// Article pages (layout "article", the default) get the article template
// (README, "Article template"): a line with the update date and the source
// under the title, a table of contents when the text has four or more h2
// sections, the key points box, the minitest after the text and the app card
// at the end. Traffic rule articles (front matter `topic:`) also get the topic
// chip, a side column with the app and the topic's signs, and links to the
// previous and next topic.
import { esc, stripTags } from '../scripts/lib/text.js';
import { adSlot, appStoreUrl, breadcrumb, checkCampaign, cta, notice, ogImage as ogImageFor, playUrl, searchForm, signImage, sources, storePages } from './components.js';
import { ui } from './i18n.js';
import { practiceSection } from './practice.js';
import { drivingTestPlaces, providerTable, serviceFinder, servicePointTables } from './service-points.js';

const DEFAULT_CTA = {
  fi: {
    title: 'Harjoittele Teoriakoe FI -sovelluksella',
    text: 'Sovelluksessa on harjoituskoe, 989 harjoitustehtävää ja kaikki 373 liikennemerkkiä suomeksi, ruotsiksi ja englanniksi. Lataaminen on ilmaista, Premium on vapaaehtoinen.'
  },
  sv: {
    title: 'Öva med appen Teoriakoe FI',
    text: 'Appen har ett provtest, 989 övningsuppgifter och alla 373 vägmärken på svenska, finska och engelska. Det är gratis att ladda ned appen, och Premium är frivilligt.'
  },
  en: {
    title: 'Practise with the Teoriakoe FI app',
    text: 'The app has a mock exam, 989 practice tasks and all 373 road signs in English, Finnish and Swedish. Downloading it is free, and Premium is optional.'
  }
};

// A table of contents from this many h2 sections up.
const MIN_TOC = 4;
const OPTION_KEYS = 'ABCD';

// Google's Article data wants date-times with a time zone, not bare dates.
// Front matter only has the day, so the page is dated at noon, Helsinki time.
const HELSINKI = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Helsinki', timeZoneName: 'longOffset' });
function articleDateTime(day) {
  const zone = HELSINKI.formatToParts(new Date(`${day}T10:00:00Z`)).find((p) => p.type === 'timeZoneName').value;
  return `${day}T12:00:00${zone.replace('GMT', '')}`;
}

// Article data for the articles and the theory test hub.
export function articleLd(page, ctx, ogImage) {
  const { data, url } = page;
  const { origin } = ctx.config;
  return {
    '@type': 'Article',
    headline: data.h1,
    description: data.description,
    inLanguage: ui(ctx.lang).lang,
    datePublished: articleDateTime(data.published || data.updated),
    dateModified: articleDateTime(data.updated),
    mainEntityOfPage: origin + url,
    image: origin + ogImage,
    author: { '@id': `${origin}/#organisaatio` },
    publisher: { '@id': `${origin}/#organisaatio` }
  };
}

// Puts the in-article ad slot before the second h2, if the page has one.
function withInlineAd(html) {
  const first = html.indexOf('<h2');
  const second = first === -1 ? -1 : html.indexOf('<h2', first + 3);
  return second === -1 ? html : html.slice(0, second) + adSlot('inline') + html.slice(second);
}

const QUIZ = `<div class="quiz" id="merkkitesti" data-quiz data-src="QUIZ_SRC">
<div class="quiz-card">
<p class="quiz-q">10 kysymystä, neljä vaihtoehtoa</p>
<p>Valitse, mistä merkeistä haluat kysymyksiä. Jos ryhmässä on alle kymmenen merkkiä, saat jokaisesta yhden kysymyksen. Jokaisen vastauksen jälkeen näet oikean vastauksen.</p>
<label for="quiz-group">Merkkiryhmä</label>
<p><select id="quiz-group"><option value="">Kaikki merkit</option>GROUP_OPTIONS</select></p>
<div class="quiz-actions"><button class="btn btn-primary" type="button" data-start disabled>Aloita testi</button></div>
<noscript><p>Testi toimii selaimessa ja tarvitsee JavaScriptin.</p></noscript>
</div>
RESULT_APP
</div>`;

// The app row that src/js/quiz.js shows under the test result. Its store links
// have their own campaign name ("liikennemerkkitesti-tulos"), so downloads from
// the result show apart from those of the page's app box. src/js/site.js points
// the button at the visitor's own store; on a computer it opens /lataa/.
function resultApp(ctx, url) {
  const campaign = checkCampaign(`${ctx.campaignFor(url)}-tulos`, url);
  return `<div hidden data-result-app><div class="quiz-cta"><img src="${ctx.urls.icon72}" width="36" height="36" alt="" loading="lazy"><p>Kaikki 373 merkkiä ja 989 tehtävää sovelluksessa.</p><a class="btn btn-primary" href="/lataa/" data-store-auto data-ios="${esc(appStoreUrl(ctx, url, campaign))}" data-android="${esc(playUrl(ctx, url, campaign))}" rel="noopener">Lataa</a></div></div>`;
}

// A source's short name for the line under the title: its title up to the
// first ":" or ",", without notes in brackets ("Traficom",
// "Tieliikennelaki 729/2018").
function sourceName(entry) {
  const title = String(entry).split(/\s+\|\s+/)[0].replace(/\s*\([^)]*\)/g, '');
  return title.split(/[:,]/)[0].trim();
}

export function metaLine(data, T) {
  const names = [...new Set((data.sources || []).map(sourceName))];
  const label = names.length > 1 ? T.article.sourceMany : T.article.source;
  const source = names.length ? `<span>${label}: <a href="#lahteet">${esc(names.join(', '))}</a></span>` : '';
  return `<p class="meta page-meta"><span>${T.updated} <time datetime="${data.updated}">${T.date(data.updated)}</time></span>${source}</p>`;
}

function keyPoints(points, T) {
  const list = [].concat(points || []).filter(Boolean);
  if (!list.length) return '';
  return `<section class="key-points" aria-labelledby="paakohdat"><h2 id="paakohdat">${T.article.keyPoints}</h2><ul>${list.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></section>`;
}

// The minitest works without JavaScript: the answer and its reason are in a
// <details> under each question. src/js/minitest.js enables the buttons. Under
// the questions a link leads to the practice test, in the languages that have it.
function minitestSection(questions, T, ctx) {
  const m = T.minitest;
  const items = questions
    .map((q, qi) => {
      const right = q.options.findIndex((o) => o.correct);
      const options = q.options
        .map((o, oi) => `<li><button class="option" type="button" disabled${o.correct ? ' data-correct' : ''}><span class="option-key">${OPTION_KEYS[oi]}</span><span>${o.html}</span></button></li>`)
        .join('');
      return `<fieldset class="mt-q"><legend class="quiz-q">${qi + 1}. ${q.html}</legend><ul class="options">${options}</ul><div class="mt-feedback" aria-live="polite"></div><details class="mt-answer"><summary>${m.show}</summary><p><strong>${m.answer(OPTION_KEYS[right])}</strong> <span data-explain>${q.explain}</span></p></details></fieldset>`;
    })
    .join('');
  const texts = ['progress', 'pending', 'result', 'right', 'wrong'].map((key) => ` data-${key}="${esc(m[key])}"`).join('');
  const more = m.more && ctx.routes.has(m.more[1]) ? `<a class="more" href="${m.more[1]}">${m.more[0]}</a>` : '';
  return `<section class="minitest" aria-labelledby="minitesti" data-minitest${texts}>
<div class="mt-head"><h2 id="minitesti" tabindex="-1">${m.title(questions.length)}</h2><p class="mt-progress" data-count>${m.count(questions.length)}</p></div>
<p class="meta">${m.intro}</p>
${items}
<div class="mt-foot"><p class="mt-score" data-score>${m.noScript}</p><button class="btn btn-ghost" type="button" data-reset hidden>${m.reset}</button></div>
${more}
</section>`;
}

function toc(html, T, extra) {
  const items = [...html.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].map(([, id, text]) => [id, stripTags(text)]);
  if (items.length < MIN_TOC) return '';
  const links = items.map(([id, text]) => `<li><a href="#${id}">${esc(text)}</a></li>`).join('');
  return `<nav class="toc" aria-labelledby="sisallys"><details><summary id="sisallys">${T.article.toc}</summary><ol>${links}</ol>${extra}</details></nav>`;
}

// Traffic rule articles: the topic's place among the theory topics, the
// neighbouring topics that have an article, and the topic's signs.
function rulesParts(page, ctx, T) {
  const { data, url } = page;
  const R = T.rules;
  const topics = ctx.theoryTopics;
  const index = topics.findIndex((t) => t.id === String(data.topic));
  const topic = topics[index];
  const articles = topics.map((t) => ctx.topicArticles.get(t.id)).filter(Boolean);
  const at = articles.findIndex((a) => a.url === url);
  const card = (article, label, rel) => (article ? `<li><a class="guide-card" href="${article.url}" rel="${rel}"><span>${label}</span><strong>${esc(article.title)}</strong></a></li>` : '');
  const hub = ctx.routes.has('/liikennesaannot/') ? `<a class="more" href="/liikennesaannot/">${R.all(topics.length)}</a>` : '';
  const pager = `<nav class="topic-pager" aria-label="${R.pager}"><ul class="guide-grid">${card(articles[at - 1], R.prev, 'prev')}${card(articles[at + 1], R.next, 'next')}</ul>${hub}</nav>`;

  const signs = [].concat(data.signs || []).map((code) => ctx.signData.byCode.get(String(code)));
  const groups = [...new Set(signs.map((s) => s.group))];
  const more = groups.length === 1
    ? `<a class="more" href="${groups[0].url}">${R.group(esc(groups[0].fi))}</a>`
    : `<a class="more" href="/liikennemerkit/">${R.allSigns}</a>`;
  const signList = signs.length
    ? `<nav class="related" aria-labelledby="aiheen-merkit"><h2 id="aiheen-merkit">${R.signs}</h2><ul>${signs
        .map((s) => `<li><a href="${s.url}">${signImage(s, { alt: '' })}<span>${esc(s.code)} ${esc(s.nameFi)}</span></a></li>`)
        .join('')}</ul>${more}</nav>`
    : '';
  const app = cta(ctx, url, { title: ctx.config.name, text: R.appText(esc(topic[T.lang] || topic.fi)), cls: 'rail-app' });
  return {
    chip: `<p class="eyebrow">${R.chip(index + 1, topics.length)}</p>`,
    rail: `<div class="rail">${app}${signList}</div>`,
    pager,
    hub
  };
}

export function pageRoute(page, ctx) {
  const { data, url } = page;
  const T = ui(ctx.lang);
  const crumbs = ctx.crumbsFor(url, data.crumb || data.h1);
  const shortcodes = {
    quiz: () =>
      QUIZ.replace('QUIZ_SRC', ctx.urls.quizData)
        .replace('GROUP_OPTIONS', ctx.signData.groups.map((g) => `<option value="${g.id}">${esc(g.id)} ${esc(g.fi)} (${g.signs.length})</option>`).join(''))
        .replace('RESULT_APP', () => resultApp(ctx, url)),
    harjoitus: () => practiceSection(ctx, url),
    disclaimer: () => notice(T.disclaimer),
    haku: () => searchForm(ctx, 'haku-sivu'),
    koepaikat: () => servicePointTables(ctx.servicePoints),
    koepaikkahaku: () => `<div class="calc finder" data-finder>${serviceFinder(ctx.servicePoints, { choose: true })}</div>`,
    ajokoepaikat: (which) => drivingTestPlaces(ctx.servicePoints, which),
    palveluntuottajat: (only) => providerTable(ctx.servicePoints, T.lang, only === 'ajokoe')
  };
  const rendered = ctx.markdown(page.body, shortcodes);
  const isArticle = (data.layout || 'article') === 'article';
  const html = isArticle ? withInlineAd(rendered.html) : rendered.html;
  const defaults = DEFAULT_CTA[T.lang];
  const ctaBlock = data.cta === false ? '' : cta(ctx, url, { title: data.ctaTitle || defaults.title, text: data.ctaText || defaults.text });
  // /lataa/ (front matter `storeRedirect: true`): src/js/site.js sends phones
  // on to the store named here.
  const redirect = data.storeRedirect === true
    ? `<div hidden data-store-redirect data-ios="${esc(appStoreUrl(ctx, url))}" data-android="${esc(playUrl(ctx, url))}"></div>`
    : '';
  const ogImage = ogImageFor(ctx, url);
  const rules = isArticle && data.topic ? rulesParts(page, ctx, T) : null;
  const points = isArticle ? keyPoints(data.keyPoints, T) : '';
  const test = rendered.minitest ? minitestSection(rendered.minitest, T, ctx) : '';
  // The contents list the key points, the text's sections and the minitest.
  const contents = isArticle ? toc(points + html + test, T, rules?.hub || '') : '';
  const classes = ['article', contents && 'has-toc', contents && rules && 'has-rail'].filter(Boolean).join(' ');
  const body = `<div class="wrap">
${breadcrumb(crumbs, T.lang)}
<article class="${classes}">
<header class="page-head">
${rules ? rules.chip : ''}
<h1>${esc(data.h1)}</h1>
${data.lead ? `<p class="lead">${esc(data.lead)}</p>` : ''}
${isArticle ? metaLine(data, T) : ''}
</header>
${contents}
<div class="article-body">
${data.disclaimer ? notice(T.disclaimer) : ''}
${points}
${isArticle ? adSlot('top') : ''}
<div class="prose">${html}</div>
${test}
${redirect}${ctaBlock}
</div>
${rules ? rules.rail : ''}
<footer class="article-foot">
${sources(data.sources, isArticle ? null : data.updated, T.lang)}
${rules ? rules.pager : ''}
</footer>
</article>
</div>`;

  const jsonld = isArticle ? [articleLd(page, ctx, ogImage)] : [];
  // The app's own page (front matter `app: true`) describes the app itself.
  if (data.app === true) {
    jsonld.push({
      '@type': 'SoftwareApplication',
      name: ctx.config.name,
      description: data.description,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'iOS, Android',
      inLanguage: ['fi', 'sv', 'en'],
      url: ctx.config.origin + url,
      image: ctx.config.origin + ctx.urls.icon512,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      sameAs: storePages(ctx.config),
      publisher: { '@id': `${ctx.config.origin}/#organisaatio` }
    });
  }
  return {
    url,
    kind: data.layout || 'article',
    title: data.title,
    description: data.description,
    body,
    breadcrumbs: crumbs,
    noindex: data.noindex === true,
    // `stickyCta: false` leaves out the mobile download bar.
    stickyCta: data.stickyCta,
    sitemap: data.sitemap || (T.lang === 'fi' ? 'core' : T.lang),
    ogImage,
    updated: data.updated,
    faq: rendered.faq,
    ogType: isArticle ? 'article' : 'website',
    scripts: [
      ...(data.layout === 'quiz' ? ['quiz'] : []),
      ...(html.includes('data-practice') ? ['practice'] : []),
      ...(test ? ['minitest'] : []),
      ...(html.includes('data-calc') ? ['calculator'] : []),
      ...(html.includes('data-finder') ? ['finder'] : []),
      ...(html.includes('data-site-search') ? ['search'] : [])
    ],
    jsonld
  };
}

