// Markdown-driven pages: articles, legal pages and the sign quiz page, in
// Finnish (content/pages/), Swedish (content/sv/) and English (content/en/).
import { esc } from '../scripts/lib/text.js';
import { adSlot, breadcrumb, cta, notice, ogImage as ogImageFor, searchForm, sources, storePages } from './components.js';
import { ui } from './i18n.js';
import { providerTable, servicePointTables } from './service-points.js';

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

// Google's Article data wants date-times with a time zone, not bare dates.
// Front matter only has the day, so the page is dated at noon, Helsinki time.
const HELSINKI = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Helsinki', timeZoneName: 'longOffset' });
function articleDateTime(day) {
  const zone = HELSINKI.formatToParts(new Date(`${day}T10:00:00Z`)).find((p) => p.type === 'timeZoneName').value;
  return `${day}T12:00:00${zone.replace('GMT', '')}`;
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
</div>`;

export function pageRoute(page, ctx) {
  const { data, url } = page;
  const T = ui(ctx.lang);
  const crumbs = ctx.crumbsFor(url, data.crumb || data.h1);
  const shortcodes = {
    quiz: () =>
      QUIZ.replace('QUIZ_SRC', ctx.urls.quizData).replace(
        'GROUP_OPTIONS',
        ctx.signData.groups.map((g) => `<option value="${g.id}">${esc(g.id)} ${esc(g.fi)} (${g.signs.length})</option>`).join('')
      ),
    disclaimer: () => notice(T.disclaimer),
    haku: () => searchForm(ctx, 'haku-sivu'),
    koepaikat: () => servicePointTables(ctx.servicePoints),
    palveluntuottajat: () => providerTable(ctx.servicePoints, T.lang)
  };
  const rendered = ctx.markdown(page.body, shortcodes);
  const isArticle = (data.layout || 'article') === 'article';
  const html = isArticle ? withInlineAd(rendered.html) : rendered.html;
  const defaults = DEFAULT_CTA[T.lang];
  const ctaBlock = data.cta === false ? '' : cta(ctx, url, { title: data.ctaTitle || defaults.title, text: data.ctaText || defaults.text });
  const ogImage = ogImageFor(ctx);
  const body = `<div class="wrap">
${breadcrumb(crumbs, T.lang)}
<article>
<header class="page-head">
<h1>${esc(data.h1)}</h1>
${data.lead ? `<p class="lead">${esc(data.lead)}</p>` : ''}
</header>
${data.disclaimer ? notice(T.disclaimer) : ''}
${isArticle ? adSlot('top') : ''}
<div class="prose">${html}</div>
${ctaBlock}
${sources(data.sources, data.updated, T.lang)}
</article>
</div>`;

  const jsonld = [];
  if (isArticle) {
    jsonld.push({
      '@type': 'Article',
      headline: data.h1,
      description: data.description,
      inLanguage: T.lang,
      datePublished: articleDateTime(data.published || data.updated),
      dateModified: articleDateTime(data.updated),
      mainEntityOfPage: ctx.config.origin + url,
      image: ctx.config.origin + ogImage,
      author: { '@id': `${ctx.config.origin}/#organisaatio` },
      publisher: { '@id': `${ctx.config.origin}/#organisaatio` }
    });
  }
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
    sitemap: data.sitemap || (T.lang === 'fi' ? 'core' : T.lang),
    ogImage,
    updated: data.updated,
    faq: rendered.faq,
    ogType: isArticle ? 'article' : 'website',
    scripts: [
      ...(data.layout === 'quiz' ? ['quiz'] : []),
      ...(html.includes('data-calc') ? ['calculator'] : []),
      ...(html.includes('data-site-search') ? ['search'] : [])
    ],
    jsonld
  };
}
