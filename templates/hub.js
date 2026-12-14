// The theory test hub, /teoriakoe/ (front matter `layout: hub`, Finnish only):
// the test in five figures, the guides under /teoriakoe/, the pass marks and
// the calculator, the changes of 2027 and the service point finder, then the
// page's own text, the app band and the FAQ. The figures, guides and changes
// live in the front matter (README, "Theory test hub").
import { esc } from '../scripts/lib/text.js';
import { adSlot, breadcrumb, notice, ogImage as ogImageFor, passCalculator, sources } from './components.js';
import { appBand, list, passBars, sectionHead, timeline } from './home.js';
import { ui } from './i18n.js';
import { articleLd, metaLine } from './page.js';
import { serviceFinder } from './service-points.js';

const TEXT = {
  guidesTitle: 'Teoriakokeen oppaat',
  passTitle: 'Pisterajat',
  passLead: 'Jokainen osio arvioidaan erikseen. Jos yksikin osio jää alle rajansa, koko koe hylätään.',
  parts: ['Monivalintakysymykset', 'Kuvakysymykset', 'Riskientunnistus'],
  need: (p) => `väh. ${p.min}/${p.total}`,
  errors: (p) => `Virheitä saa olla enintään ${p.total - p.min}.`,
  passMore: ['Kokeen osat ja kysymystyypit', '/teoriakoe/kysymykset/'],
  calcTitle: 'Pääsisinkö läpi?',
  calcLead: 'Kirjoita, montako oikeaa vastausta sait kustakin osiosta. Laskuri toimii selaimessasi, eikä vastauksia lähetetä tai tallenneta.',
  calcNoScript: 'Osioiden rajat näet kohdasta Pisterajat.',
  changesTitle: 'Muutokset vuonna 2027',
  finderTitle: 'Etsi koepaikka',
  // The app band: the mock exam, which has the same structure as the test.
  app: {
    appId: 'harjoituskoe',
    appTitle: 'Tee harjoituskoe samassa muodossa',
    appText: 'Teoriakoe FI -sovelluksen harjoituskoe on rakennettu kuten B-luokan teoriakoe: 70 tehtävää kolmessa osiossa ja yhteinen 30 minuutin aika.',
    appPoints: [
      'Jokainen osio hyväksytään tai hylätään erikseen, kuten oikeassa kokeessa',
      'Kokeen jälkeen voit käydä kaikki vastaukset läpi',
      '989 harjoitustehtävää ja kaikki 373 liikennemerkkiä',
      'Suomeksi, ruotsiksi ja englanniksi, myös ilman verkkoyhteyttä'
    ],
    appMeta: 'Lataaminen on ilmaista, ja Premium avaa kaikki harjoituskokeet. Harjoitustehtävät eivät ole varsinaisen kokeen kysymyksiä.',
    appMore: ['Lue lisää sovelluksesta', '/sovellus/'],
    shots: [['02_mock_exam', 'Harjoituskoe, jossa kolme osiota ja yhteinen aika']]
  }
};

function box(id, title, content, cls = 'hub-box', attrs = '') {
  return `<section class="${cls}" aria-labelledby="${id}"${attrs}><h2 id="${id}">${title}</h2>${content}</section>`;
}

export function hubPageRoute(page, ctx) {
  const { data, url } = page;
  const T = ui(ctx.lang);
  const t = TEXT;
  const crumbs = ctx.crumbsFor(url, data.crumb || data.h1);
  const rendered = ctx.markdown(page.body);
  // The FAQ comes after the app band.
  const at = rendered.html.indexOf('<section class="faq">');
  const prose = at === -1 ? rendered.html : rendered.html.slice(0, at);
  const faq = at === -1 ? '' : rendered.html.slice(at);
  const ogImage = ogImageFor(ctx);

  const facts = list(data.facts)
    .map(([value, label]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
    .join('');
  const guides = list(data.guides)
    .filter(([href]) => ctx.routes.has(href))
    .map(([href, title, text]) => `<li><a class="guide-card" href="${href}"><strong>${esc(title)}</strong><span>${esc(text)}</span></a></li>`)
    .join('');

  const pass = box(
    'pisterajat',
    t.passTitle,
    `<p class="meta">${t.passLead}</p>${passBars(t.parts, t.need, t.errors)}<a class="more" href="${t.passMore[1]}">${t.passMore[0]}</a>`
  );
  const calc = box('laskuri', t.calcTitle, `<p class="meta">${t.calcLead}</p>${passCalculator(t.calcNoScript)}`);
  const changes = box('muutokset', t.changesTitle, `<ol class="news">${timeline(list(data.changes), T.lang)}</ol>`);
  const finder = box('koepaikka', t.finderTitle, serviceFinder(ctx.servicePoints), 'hub-box finder', ' data-finder');

  const body = `<section class="hub-hero"><div class="wrap">
${breadcrumb(crumbs, T.lang)}
<header class="page-head">
<h1>${esc(data.h1)}</h1>
<p class="lead">${esc(data.lead)}</p>
${metaLine(data, T)}
</header>
<dl class="facts hub-facts">${facts}</dl>
${data.disclaimer ? notice(T.disclaimer) : ''}
</div></section>
<div class="wrap">
<section class="home-section" aria-labelledby="oppaat">
${sectionHead('oppaat', t.guidesTitle, null, T.lang)}
<ul class="guide-grid">${guides}</ul>
</section>
<div class="home-section hub-tools">
<div class="hub-col">${pass}${calc}</div>
<div class="hub-col">${changes}${finder}</div>
</div>
${adSlot('top')}
<div class="home-section prose">${prose}</div>
</div>
${appBand(ctx, url, t.app)}
<div class="wrap">
<div class="home-section prose">${faq}</div>
${sources(data.sources, null, T.lang)}
</div>`;

  return {
    url,
    kind: 'hub',
    title: data.title,
    description: data.description,
    body,
    breadcrumbs: crumbs,
    sitemap: 'core',
    ogImage,
    updated: data.updated,
    faq: rendered.faq,
    ogType: 'article',
    scripts: ['calculator', 'finder'],
    jsonld: [articleLd(page, ctx, ogImage)]
  };
}
