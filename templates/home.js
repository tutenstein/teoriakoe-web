// Home pages: / in Finnish and /en/ in English. Numbers come from the store
// listing and stay in sync with it.
import { esc } from '../scripts/lib/text.js';
import { adSlot, compareTable, notice, screenshots, screenUrls, storeLinks, storePages } from './components.js';
import { langOf, ui } from './i18n.js';

const TEXT = {
  fi: {
    eyebrow: 'Teoriakoe FI -sovellus iPhonelle ja Androidille',
    meta: 'Ilmainen ladata · Premium vapaaehtoinen · suomi, ruotsi, englanti',
    anchor: 'lataa',
    heroAlt: 'Teoriakoe FI -sovelluksen etusivu, jossa harjoituskoe, pikatesti ja Pelaa ja opi',
    featuresTitle: 'Mitä sovelluksessa on',
    screensTitle: 'Kuvia sovelluksesta',
    premiumTitle: 'Ilmainen ja Premium',
    premiumId: 'ilmainen-ja-premium',
    premiumText: 'Sovelluksen lataaminen on ilmaista, ja ilmaisversiossa pääset harjoittelemaan heti. Premium avaa harjoituskokeen ja kaikki tehtävät.',
    linksTitle: 'Opiskele myös täällä',
    features: [
      ['Harjoituskoe', '70 tehtävää kolmessa osiossa ja yhteinen 30 minuutin aika koerakenteen mukaisesti. Jokainen osio hyväksytään tai hylätään erikseen, ja lopuksi käyt vastaukset läpi.'],
      ['989 harjoitustehtävää', '289 sääntökysymystä, 126 riskientunnistustehtävää ja 574 kuvatehtävää. Mukana 1 247 kuvaa liikennetilanteista ajosimulaattorista ja valokuvista.'],
      ['Kaikki 373 liikennemerkkiä', 'Tieliikennelain 729/2018 mukaiset merkit ryhmissä A–I. Jokaisesta virallinen tunnus ja nimi suomeksi, ruotsiksi ja englanniksi, lisäksi haku ja muistikortit.'],
      ['Pelaa ja opi', 'Ohjaat autoa ylhäältä kuvatussa piirroskaupungissa: 140 liikennetilannetta kahdeksassa kaupunginosassa. Jokaisesta ratkaisusta saat selityksen ja säännön, eikä aikarajaa ole.'],
      ['Heikot kohdat', 'Väärin menneet kysymykset kootaan kertaukseen. Voit harjoitella myös tehtävätyypeittäin, aiheittain ja merkkiryhmittäin tai tehdä 10 kysymyksen pikatestin.'],
      ['Kolme kieltä', 'Suomi, ruotsi ja englanti. Kielen voi vaihtaa milloin tahansa, ja käännetyissä kysymyksissä näet myös alkuperäisen suomenkielisen tekstin.']
    ],
    links: [
      ['/liikennemerkit/', 'Liikennemerkit ja niiden merkitykset', 'Kaikki 373 merkkiä kuvineen ja selityksineen.'],
      ['/liikennemerkkitesti/', 'Liikennemerkkitesti', '10 kysymystä selaimessa, tulos heti.'],
      ['/teoriakoe/', 'Teoriakoe', 'Miten koe etenee, mitä se maksaa ja mitä tehdä, jos se hylätään.'],
      ['/teoriakoe/varaaminen/', 'Koepaikat ja varaaminen 2027', 'Kuka järjestää teoriakokeen kunnassasi 4.1.2027 alkaen.'],
      ['/ajokortti/b-ajokortti/', 'B-ajokortti vaihe vaiheelta', 'Ajokorttiluvasta ajokokeeseen.']
    ]
  },
  en: {
    eyebrow: 'Teoriakoe FI app for iPhone and Android',
    meta: 'Free to download · Premium optional · English, Finnish, Swedish',
    anchor: 'download',
    heroAlt: 'Home screen of the Teoriakoe FI app with the mock exam, quick quiz and Play & Learn',
    featuresTitle: 'What is in the app',
    screensTitle: 'Screenshots',
    premiumTitle: 'Free and Premium',
    premiumId: 'free-and-premium',
    premiumText: 'Downloading the app is free, and the free version lets you start practising straight away. Premium unlocks the mock exam and every practice task.',
    linksTitle: 'More in English',
    features: [
      ['Mock exam', '70 tasks in three parts under one 30-minute clock, following the official test structure. Each part is passed or failed on its own, and you can go through every answer afterwards.'],
      ['989 practice tasks', '289 rule questions, 126 hazard perception tasks and 574 picture tasks, with 1,247 images of traffic situations from a driving simulator and from photographs.'],
      ['All 373 road signs', 'Every sign under the Road Traffic Act 729/2018 in the groups A–I, each with its official code and its name in English, Finnish and Swedish, plus search and flashcards.'],
      ['Play & Learn', 'Drive through an illustrated city seen from above: 140 traffic situations in eight neighbourhoods. Each decision comes with an explanation and the rule behind it, and there is no timer.'],
      ['Weak spots', 'Questions you got wrong are collected for revision. You can also practise by task type, by theory topic or by sign group, or take a 10-question quick quiz.'],
      ['Three languages', 'English, Finnish and Swedish, and you can switch at any time. A translated question can also show its original Finnish text, so you learn the Finnish terms too.']
    ],
    links: [
      ['/en/finnish-theory-test/', 'The Finnish theory test in English', 'Format, pass marks, test languages, booking from 2027 and prices.'],
      ['/en/finnish-road-signs/', 'Finnish road signs in English', 'All 373 signs with their codes and names in three languages.'],
      ['/teoriakoe/varaaminen/', 'Test locations from 2027 (in Finnish)', 'Which company runs the theory test in each municipality from 4 January 2027.']
    ]
  }
};

function screenshot(ctx, name, alt, { eager = false } = {}) {
  const shots = screenUrls(ctx);
  const set = [360, 540, 720].map((w) => `${shots[`${name}-${w}`]} ${w}w`).join(', ');
  return `<img src="${shots[`${name}-540`]}" srcset="${set}" sizes="(min-width: 900px) 300px, 62vw" width="540" height="960" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

export function homeRoute(page, ctx) {
  const { data, url } = page;
  const T = ui(ctx.lang);
  const t = TEXT[T.lang];
  const rendered = ctx.markdown(page.body);
  const features = t.features.map(([title, text]) => `<li class="card"><h3>${title}</h3><p>${text}</p></li>`).join('');
  const links = t.links
    .filter(([href]) => ctx.routes.has(href))
    .map(([href, title, text]) => {
      const other = langOf(href) !== T.lang ? ` hreflang="${langOf(href)}"` : '';
      return `<li class="card"><h3><a href="${href}"${other}>${title}</a></h3><p>${text}</p></li>`;
    })
    .join('');

  const body = `<section class="hero">
<div class="wrap hero-grid">
<div>
<p class="eyebrow">${t.eyebrow}</p>
<h1>${esc(data.h1)}</h1>
<p class="lead">${esc(data.lead)}</p>
<div id="${t.anchor}">${storeLinks(ctx, url)}</div>
<p class="meta">${t.meta}</p>
</div>
<div class="hero-shot">${screenshot(ctx, '01_home', t.heroAlt, { eager: true })}</div>
</div>
</section>
<section class="section">
<div class="wrap">
<h2>${t.featuresTitle}</h2>
<ul class="features">${features}</ul>
</div>
</section>
<section class="section section-muted">
<div class="wrap">
<h2>${t.screensTitle}</h2>
${screenshots(ctx)}
</div>
</section>
<section class="section">
<div class="wrap prose">
<h2 id="${t.premiumId}">${t.premiumTitle}</h2>
<p>${t.premiumText}</p>
${compareTable(ctx)}
</div>
</section>
${links ? `<section class="section section-muted"><div class="wrap"><h2>${t.linksTitle}</h2><ul class="features">${links}</ul></div></section>` : ''}
<section class="section">
<div class="wrap">
${adSlot('top')}
<div class="prose">${rendered.html}</div>
${notice(T.disclaimer)}
</div>
</section>`;

  const { origin } = ctx.config;
  const jsonld = [
    {
      '@type': 'SoftwareApplication',
      name: ctx.config.name,
      description: data.description,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'iOS, Android',
      inLanguage: T.lang === 'en' ? ['en', 'fi', 'sv'] : ['fi', 'sv', 'en'],
      url: origin + url,
      image: origin + ctx.urls.icon512,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      sameAs: storePages(ctx.config),
      publisher: { '@id': `${origin}/#organisaatio` }
    }
  ];
  // One WebSite node for the whole site, on the Finnish home page.
  if (T.lang === 'fi') {
    jsonld.push({
      '@type': 'WebSite',
      '@id': `${origin}/#sivusto`,
      name: ctx.config.name,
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
    sitemap: T.lang === 'en' ? 'en' : 'core',
    updated: data.updated,
    faq: rendered.faq,
    stickyCta: false,
    scripts: [],
    ogImage: T.lang === 'en' && ctx.urls.ogEn ? ctx.urls.ogEn : ctx.urls.og,
    jsonld
  };
}
