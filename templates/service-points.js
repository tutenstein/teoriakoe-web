// Driving examination service points from 4.1.2027: the full list on
// /teoriakoe/varaaminen/, the finder on /teoriakoe/ and /ajokortti/ajokoe/,
// and the driving test's own places on the latter. Data:
// data/service-points-2027.json, copied from Traficom's list of service
// points; README explains how to check and update it. Rendered as cards rather
// than a table: long Finnish street names do not fit three columns at 360 px.
import { esc, fiDate, slugify } from '../scripts/lib/text.js';

function phoneHref(phone) {
  return `tel:+358${phone.replace(/\s/g, '').replace(/^0/, '')}`;
}

// What each kind of service point offers, in Traficom's words.
const SERVICES = {
  all: 'Teoriakoe, ajokoe ja lupa-asiat',
  theory: 'Teoriakoe ja lupa-asiat',
  driving: 'Ajokoe'
};

const PROVIDER_TEXT = {
  fi: {
    book: 'Ajanvaraus verkossa', phone: 'Puhelin', label: 'Palveluntuottajien ajanvaraus',
    all: 'Teoriakokeet, ajokokeet ja lupa-asiat', theory: 'Teoriakokeet ja lupa-asiat', driving: 'Ajokokeet'
  },
  sv: {
    book: 'Boka tid på nätet', phone: 'Telefon', label: 'Tidsbokning hos tjänsteleverantörerna',
    all: 'Teoriprov, körprov och tillståndsärenden', theory: 'Teoriprov och tillståndsärenden', driving: 'Körprov'
  },
  en: {
    book: 'Book online', phone: 'Phone', label: 'Booking with the service providers',
    all: 'Theory tests, driving tests and licence matters', theory: 'Theory tests and licence matters', driving: 'Driving tests'
  }
};

const allPlaces = (data) => data.regions.flatMap((r) => r.places);

// Each provider with what it runs. Those with theory tests come first: the list
// is on the theory test pages, and not every provider has theory tests.
// `drivingOnly` leaves out the providers that run no driving tests.
export function providerTable(data, lang = 'fi', drivingOnly = false) {
  const t = PROVIDER_TEXT[lang] || PROVIDER_TEXT.fi;
  const runs = (test) => new Set(allPlaces(data).map((p) => (p.all || p[test]).provider));
  const theory = runs('theory');
  const driving = runs('driving');
  const items = data.providers
    .filter((p) => !drivingOnly || driving.has(p.name))
    .sort((a, b) => (drivingOnly ? 0 : theory.has(b.name) - theory.has(a.name)))
    .map(
      (p) => `<li><strong>${esc(p.name)}</strong>
<p class="meta">${t[!theory.has(p.name) ? 'driving' : driving.has(p.name) ? 'all' : 'theory']}</p>
<p><a href="${esc(p.booking)}" rel="noopener">${t.book}<span class="visually-hidden">: ${esc(p.name)}</span></a></p>
<p><a href="${phoneHref(p.phone)}">${t.phone} ${esc(p.phone)}</a></p></li>`
    )
    .join('');
  return `<ul class="points providers" aria-label="${t.label}">${items}</ul>`;
}

const line = (label, entry) =>
  `<p><span class="meta">${label}</span><strong>${esc(entry.provider)}</strong>, ${entry.addresses.map(esc).join(' tai ')}</p>`;

export function servicePointTables(data) {
  const regionId = (region) => `alue-${slugify(region.name)}`;
  const jump = `<nav aria-label="Alueet"><ul class="chips">${data.regions
    .map((r) => `<li><a href="#${regionId(r)}">${esc(r.name)}</a></li>`)
    .join('')}</ul></nav>`;
  const regions = data.regions
    .map((region) => {
      const cards = region.places
        .map(
          (p) => `<li><h4>${esc(p.name)}</h4>${
            p.all ? line(SERVICES.all, p.all) : line(SERVICES.theory, p.theory) + line(SERVICES.driving, p.driving)
          }</li>`
        )
        .join('');
      return `<h3 id="${regionId(region)}">${esc(region.name)}</h3><ul class="points">${cards}</ul>`;
    })
    .join('');
  const source = `<p class="meta">Lähde: <a href="${esc(data.source)}" rel="noopener">Traficomin asiointipaikkalista</a>, tarkistettu ${fiDate(data.checked)}.</p>`;
  return `${jump}${regions}${source}`;
}

// Where the driving test is taken, on /ajokortti/ajokoe/. "erikseen" gives the
// places where it has an address of its own, as cards; "yhdessa" the places
// where everything is at one address, by region.
export function drivingTestPlaces(data, which) {
  if (which === 'erikseen') {
    const cards = allPlaces(data)
      .filter((p) => !p.all)
      .map((p) => `<li><h4>${esc(p.name)}</h4>${line(SERVICES.driving, p.driving)}${line(SERVICES.theory, p.theory)}</li>`);
    return `<ul class="points">${cards.join('')}</ul>`;
  }
  if (which !== 'yhdessa') throw new Error('{{ajokoepaikat}} needs "erikseen" or "yhdessa"');
  const rows = data.regions
    .map((r) => [r.name, r.places.filter((p) => p.all).map((p) => p.name)])
    .filter(([, names]) => names.length)
    .map(([region, names]) => `<li><strong>${esc(region)}:</strong> ${names.map(esc).join(', ')}</li>`);
  return `<ul>${rows.join('')}</ul>`;
}

// What the visitor books, for the finder with a choice. The first is the default.
const KINDS = [
  ['driving', 'Ajokoe'],
  ['theory', 'Teoriakoe'],
  ['licence', 'Lupa-asia, esimerkiksi ajokorttilupa']
];

// The place finder (src/js/finder.js) is on /teoriakoe/, where it shows both
// tests, and on /ajokortti/ajokoe/, where `choose` adds the choice of what to
// book. The places and the providers' contact details travel in a JSON block,
// which the script reads when a place is chosen. The fields stay disabled until
// the script runs; without it, the link to the full list is the way on.
export function serviceFinder(data, { choose = false } = {}) {
  const places = allPlaces(data);
  const entries = (p) =>
    p.all ? [['all', p.all.provider, p.all.addresses]] : [['theory', p.theory.provider, p.theory.addresses], ['driving', p.driving.provider, p.driving.addresses]];
  const json = JSON.stringify({
    services: SERVICES,
    text: {
      book: PROVIDER_TEXT.fi.book,
      phone: PROVIDER_TEXT.fi.phone,
      or: ' tai ',
      // Shown when the service that was not chosen is at another address.
      elsewhere: { theory: 'Teoriakoe on tällä paikkakunnalla eri osoitteessa.', driving: 'Ajokoe on tällä paikkakunnalla eri osoitteessa.' }
    },
    providers: Object.fromEntries(data.providers.map((p) => [p.name, [p.booking, phoneHref(p.phone), p.phone]])),
    places: Object.fromEntries(places.map((p) => [slugify(p.name), entries(p)]))
  }).replace(/</g, '\\u003c');
  const options = data.regions
    .map((r) => `<optgroup label="${esc(r.name)}">${r.places.map((p) => `<option value="${slugify(p.name)}">${esc(p.name)}</option>`).join('')}</optgroup>`)
    .join('');
  const kinds = choose
    ? `<p><label for="palvelu">Mitä varaat?</label><select id="palvelu" disabled>${KINDS.map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select></p>
`
    : '';
  return `<p class="meta">${places.length} paikkakuntaa 4.1.2027 alkaen. Aika varataan suoraan palveluntuottajalta.</p>
${kinds}<label for="paikkakunta">Paikkakunta</label>
<select id="paikkakunta" disabled><option value="">Valitse paikkakunta</option>${options}</select>
<div class="finder-result" data-finder-result aria-live="polite"></div>
<noscript><p class="meta">Paikkakunnan valinta tarvitsee JavaScriptin. Kaikki paikat ovat koko listassa.</p></noscript>
<p class="meta">Palvelupisteet ovat avoinna arkisin klo 8–16.15. Lähde: <a href="${esc(data.source)}" rel="noopener">Traficomin asiointipaikkalista</a>, tarkistettu ${fiDate(data.checked)}.</p>
<a class="more" href="/teoriakoe/varaaminen/#koepaikat-paikkakunnittain">Kaikki koepaikat ja varauslinkit</a>
<script type="application/json" data-finder-data>${json}</script>`;
}
