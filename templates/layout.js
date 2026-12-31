// Page shell: head, header, footer and the mobile download bar, in the page's
// language (route.lang; templates/i18n.js).
import { esc } from '../scripts/lib/text.js';
import { SIGN_CREDIT_URL, ld, breadcrumbLd, appStoreUrl, playUrl, ICON_SEARCH } from './components.js';
import { LANGS, langOf, ui } from './i18n.js';

// Sections in the menu strip under the header bar. Each language lists only
// pages written in it. On narrow screens the strip scrolls sideways. A third
// item lists other pages that belong to the section.
const NAV = {
  fi: [
    ['/teoriakoe/', 'Teoriakoe'],
    ['/liikennesaannot/', 'Liikennesäännöt'],
    ['/liikennemerkit/', 'Liikennemerkit'],
    ['/ajokortti/b-ajokortti/', 'Ajokortti', ['/ajokortti/ajokoe/']],
    ['/harjoittele/', 'Harjoittele', ['/liikennemerkkitesti/']]
  ],
  sv: [
    ['/sv/teoriprov/', 'Teoriprov'],
    ['/sv/vagmarken/', 'Vägmärken']
  ],
  en: [
    ['/en/finnish-theory-test/', 'Theory test'],
    ['/en/driving-licence-in-finland/', 'Driving licence'],
    ['/en/exchange-foreign-driving-licence-finland/', 'Licence exchange'],
    ['/en/finnish-road-signs/', 'Road signs']
  ]
};

// Footer columns: [heading, [[url, label, label language if not the page's]]].
const ABOUT_FI = [
  ['/tietoa/', 'Tietoa sivustosta'],
  ['/yhteystiedot/', 'Yhteystiedot'],
  ['/tietosuoja/', 'Tietosuoja'],
  ['/kayttoehdot/', 'Käyttöehdot']
];
const FOOTER = {
  fi: [
    ['Teoriakoe', [
      ['/teoriakoe/', 'Teoriakoe'],
      ['/teoriakoe/harjoitus/', '30 harjoituskysymystä'],
      ['/harjoittele/', 'Harjoittele teoriakokeeseen'],
      ['/teoriakoe/kysymykset/', 'Kysymykset ja pisterajat'],
      ['/teoriakoe/varaaminen/', 'Koepaikat ja varaaminen 2027'],
      ['/teoriakoe/hinta/', 'Teoriakokeen hinta'],
      ['/teoriakoe/hylatty/', 'Teoriakoe hylätty'],
      ['/teoriakoe/englanniksi/', 'Englanniksi ja ruotsiksi']
    ]],
    ['Liikennesäännöt', [
      ['/liikennesaannot/', 'Kaikki 14 aihetta'],
      ['/liikennesaannot/vaistamissaannot-ja-risteykset/', 'Väistämissäännöt ja risteykset'],
      ['/liikennesaannot/pysayttaminen-ja-pysakointi/', 'Pysäyttäminen ja pysäköinti'],
      ['/liikennesaannot/pihakatu-pyorakatu-ja-kavelykatu/', 'Pihakatu, pyöräkatu ja kävelykatu']
    ]],
    ['Liikennemerkit', [
      ['/liikennemerkit/', 'Kaikki liikennemerkit'],
      ['/liikennemerkkitesti/', 'Liikennemerkkitesti'],
      ['/liikennemerkit/varoitusmerkit/', 'Varoitusmerkit'],
      ['/liikennemerkit/kielto-ja-rajoitusmerkit/', 'Kielto- ja rajoitusmerkit'],
      ['/liikennemerkit/maaraysmerkit/', 'Määräysmerkit']
    ]],
    ['Ajokortti', [
      ['/ajokortti/b-ajokortti/', 'B-ajokortti vaihe vaiheelta'],
      ['/ajokortti/ajokoe/', 'Ajokoe 2027'],
      ['/en/driving-licence-in-finland/', 'Driving licence in Finland', 'en'],
      ['/en/exchange-foreign-driving-licence-finland/', 'Exchanging a foreign licence', 'en']
    ]],
    ['Sovellus', [
      ['/sovellus/', 'Teoriakoe FI -sovellus'],
      ['/sovellus/premium/', 'Premium'],
      ['/tuki/', 'Tuki ja UKK']
    ]],
    ['Tietoa', ABOUT_FI]
  ],
  sv: [
    ['På svenska', [
      ['/sv/', 'Startsida'],
      ['/sv/teoriprov/', 'Teoriprovet'],
      ['/sv/vagmarken/', 'Vägmärken i Finland'],
      ['/sv/#appen', 'Appen Teoriakoe FI']
    ]],
    ['På finska', [
      ['/', 'Startsidan på finska'],
      ['/teoriakoe/varaaminen/', 'Provställen från 2027'],
      ['/liikennemerkkitesti/', 'Vägmärkestest']
    ]],
    ['Om webbplatsen (på finska)', [
      ['/tietoa/', 'Om webbplatsen'],
      ['/yhteystiedot/', 'Kontakt'],
      ['/tietosuoja/', 'Dataskydd'],
      ['/kayttoehdot/', 'Användarvillkor']
    ]]
  ],
  en: [
    ['In English', [
      ['/en/', 'Home'],
      ['/en/finnish-theory-test/', 'Finnish theory test'],
      ['/en/driving-licence-in-finland/', 'Driving licence in Finland'],
      ['/en/exchange-foreign-driving-licence-finland/', 'Exchanging a foreign licence'],
      ['/en/finnish-road-signs/', 'Finnish road signs'],
      ['/en/#app', 'Teoriakoe FI app']
    ]],
    ['In Finnish', [
      ['/', 'Home page in Finnish'],
      ['/teoriakoe/varaaminen/', 'Test locations from 2027'],
      ['/liikennemerkkitesti/', 'Road sign quiz']
    ]],
    ['About (in Finnish)', [
      ['/tietoa/', 'About this site'],
      ['/yhteystiedot/', 'Contact'],
      ['/tietosuoja/', 'Privacy policy'],
      ['/kayttoehdot/', 'Terms of use']
    ]]
  ]
};

// The site's mark: a road seen from the driver's seat. Colours come from CSS
// (.brand-mark), so it follows the light and dark themes.
const BRAND_MARK =
  '<svg class="brand-mark" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9"/><path class="road" d="M10.5 25.5L14.6 6.5M21.5 25.5L17.4 6.5"/><path class="lane" d="M16 9.5v3M16 16v4"/></svg>';

// A link to a page in the other language carries hreflang; a label written in
// the other language carries lang, so screen readers pronounce it right.
function link(url, label, lang, labelLang) {
  const other = langOf(url) !== lang ? ` hreflang="${langOf(url)}"` : '';
  const spoken = labelLang && labelLang !== lang ? ` lang="${labelLang}"` : '';
  return `<a href="${url}"${other}${spoken}>${label}</a>`;
}

function organization(ctx) {
  const { origin, publisher, email } = ctx.config;
  return {
    '@type': 'Organization',
    '@id': `${origin}/#organisaatio`,
    name: publisher,
    url: `${origin}/`,
    logo: `${origin}/kuvat/teoriakoe-fi.png`,
    email
  };
}

export function layout(route, ctx) {
  const { config, urls } = ctx;
  const T = ui(route.lang);
  const canonical = config.origin + route.url;
  // Links may carry an anchor (/sv/#appen); the page itself must exist.
  const exists = (url) => ctx.routes.has(url.split('#')[0]);
  const navItems = NAV[T.lang]
    .filter(([url]) => exists(url))
    .map(([url, label, also = []]) => {
      const current = [url, ...also].some((u) => route.url === u || (u !== T.homeUrl && route.url.startsWith(u)));
      return `<li><a href="${url}"${current ? ' aria-current="page"' : ''}>${label}</a></li>`;
    })
    .join('');
  const footerCols = FOOTER[T.lang].map(([title, links]) => {
    const items = links.filter(([url]) => exists(url));
    if (!items.length) return '';
    return `<div><h2>${title}</h2><ul>${items.map(([url, label, labelLang]) => `<li>${link(url, label, T.lang, labelLang)}</li>`).join('')}</ul></div>`;
  }).join('');
  // Each language links to this page's version in it, or to its home page.
  const versions = route.alternates || { [T.lang]: route.url };
  const languageUrls = LANGS.map((lang) => [lang, versions[lang] || ui(lang).homeUrl]).filter(([, url]) => exists(url));
  const langSwitch = languageUrls
    .filter(([lang]) => lang !== T.lang)
    .map(([lang, url]) => `<a class="lang-switch" href="${url}" hreflang="${lang}" lang="${lang}">${ui(lang).short}<span class="visually-hidden"> – ${ui(lang).name}</span></a>`)
    .join('');
  const footerLangs = languageUrls.length > 1
    ? `<nav class="footer-langs" aria-label="${T.languages}"><ul>${languageUrls
        .map(([lang, url]) => (lang === T.lang
          ? `<li><span aria-current="true">${ui(lang).name}</span></li>`
          : `<li><a href="${url}" hreflang="${lang}" lang="${lang}">${ui(lang).name}</a></li>`))
        .join('')}</ul></nav>`
    : '';
  const searchLink = exists(T.search.href)
    ? `<a class="icon-btn" href="${T.search.href}" aria-label="${T.search.label}">${ICON_SEARCH}</a>`
    : '';
  const appLink = exists(T.app.href) ? `<a class="header-app" href="${T.app.href}">${T.app.label}</a>` : '';

  const graph = [organization(ctx), ...(route.jsonld || [])];
  if (route.breadcrumbs?.length > 1) graph.push(breadcrumbLd(ctx, route.breadcrumbs));
  // The page's own picture (data/share-images.json) or the app banner.
  const image = ctx.shareImages.get(route.url) || { src: route.ogImage || urls.og, width: 1200, height: 630 };
  // Lets search results show the page's picture large, not only in the default size.
  const robots = `<meta name="robots" content="${route.noindex ? 'noindex,follow' : 'max-image-preview:large'}">`;
  // hreflang only between real translations; x-default is the Finnish page.
  const alternates = route.noindex
    ? ''
    : [...Object.entries(versions), ['x-default', versions.fi || route.url]]
        .map(([lang, url]) => `<link rel="alternate" hreflang="${lang}" href="${config.origin + url}">`)
        .join('');
  const scripts = [urls.js.site, ...(route.scripts || []).map((name) => urls.js[name])]
    .map((src) => `<script src="${src}" defer></script>`)
    .join('');
  // The download bar starts hidden; site.js shows it once the reader is half
  // way down the page, unless it was closed earlier in the session.
  const sticky = route.stickyCta === false
    ? ''
    : `<div class="sticky-cta" data-shared hidden>
<img src="${urls.icon72}" width="36" height="36" alt="" loading="lazy">
<p><strong>Teoriakoe FI</strong><br>${T.sticky.text}</p>
<a class="btn btn-primary" href="${T.sticky.href}" data-store-auto data-ios="${esc(appStoreUrl(ctx, route.url))}" data-android="${esc(playUrl(ctx, route.url))}" rel="noopener">${T.sticky.button}</a>
<button class="sticky-cta-close" type="button" aria-label="${T.sticky.close}">×</button>
</div>`;

  return `<!doctype html>
<html lang="${T.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(route.title)}</title>
<meta name="description" content="${esc(route.description)}">
${route.kind === 'notfound' ? '' : `<link rel="canonical" href="${canonical}">`}
${robots}${alternates}
<meta name="apple-itunes-app" content="app-id=${config.appStore.id}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#151c31" media="(prefers-color-scheme: dark)">
<link rel="preload" href="${urls.fonts[400]}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${urls.fonts[800]}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${urls.css}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="${route.ogType || 'website'}">
<meta property="og:site_name" content="${config.siteName}">
<meta property="og:locale" content="${T.locale}">
<meta property="og:title" content="${esc(route.ogTitle || route.title)}">
<meta property="og:description" content="${esc(route.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${config.origin + image.src}">
<meta property="og:image:width" content="${image.width}">
<meta property="og:image:height" content="${image.height}">
<meta name="twitter:card" content="${image.width > image.height ? 'summary_large_image' : 'summary'}">
${ld({ '@context': 'https://schema.org', '@graph': graph })}
${scripts}
</head>
<body data-search-index="${urls.searchIndex || ''}">
<a class="skip-link" href="#sisalto">${T.skip}</a>
<header class="site-header">
<div class="wrap header-bar">
<a class="brand" href="${T.homeUrl}">${BRAND_MARK}<span>${config.siteName}</span></a>
<div class="header-tools">${searchLink}${langSwitch}${appLink}</div>
</div>
<nav class="nav-strip" aria-label="${T.mainNav}"><div class="wrap"><ul>${navItems}</ul></div></nav>
</header>
<main id="sisalto" tabindex="-1">
${route.body}
</main>
<footer class="site-footer">
<div class="wrap">
<nav class="footer-nav" aria-label="${T.footerNav}">${footerCols}</nav>
${footerLangs}
<div class="disclaimer" data-shared>
<p>${T.disclaimer}</p>
<p><a href="${SIGN_CREDIT_URL}" rel="noopener">${T.signCredit}</a>.</p>
<p>© ${ctx.year} ${esc(config.publisher)} · <a href="mailto:${config.email}">${config.email}</a></p>
</div>
</div>
</footer>
${sticky}
</body>
</html>`;
}
