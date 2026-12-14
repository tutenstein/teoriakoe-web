// Driving examination service points from 4.1.2027: the full list on
// /teoriakoe/varaaminen/ and the finder on /teoriakoe/. Data:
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
  fi: { book: 'Ajanvaraus verkossa', phone: 'Puhelin', label: 'Palveluntuottajien ajanvaraus' },
  sv: { book: 'Boka tid på nätet', phone: 'Telefon', label: 'Tidsbokning hos tjänsteleverantörerna' },
  en: { book: 'Book online', phone: 'Phone', label: 'Booking with the service providers' }
};

export function providerTable(data, lang = 'fi') {
  const t = PROVIDER_TEXT[lang] || PROVIDER_TEXT.fi;
  const items = data.providers
    .map(
      (p) => `<li><strong>${esc(p.name)}</strong>
<p><a href="${esc(p.booking)}" rel="noopener">${t.book}<span class="visually-hidden">: ${esc(p.name)}</span></a></p>
<p><a href="${phoneHref(p.phone)}">${t.phone} ${esc(p.phone)}</a></p></li>`
    )
    .join('');
  return `<ul class="points providers" aria-label="${t.label}">${items}</ul>`;
}

export function servicePointTables(data) {
  const line = (label, entry) =>
    `<p><span class="meta">${label}</span><strong>${esc(entry.provider)}</strong>, ${entry.addresses.map(esc).join(' tai ')}</p>`;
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

// "Etsi koepaikka" on /teoriakoe/ (src/js/finder.js). The places and the
// providers' contact details travel in a JSON block, which the script reads
// when a place is chosen. The select stays disabled until the script runs;
// without it, the link to the full list is the way on.
export function serviceFinder(data) {
  const places = data.regions.flatMap((r) => r.places);
  const entries = (p) =>
    p.all ? [['all', p.all.provider, p.all.addresses]] : [['theory', p.theory.provider, p.theory.addresses], ['driving', p.driving.provider, p.driving.addresses]];
  const json = JSON.stringify({
    services: SERVICES,
    text: { book: PROVIDER_TEXT.fi.book, phone: PROVIDER_TEXT.fi.phone, or: ' tai ' },
    providers: Object.fromEntries(data.providers.map((p) => [p.name, [p.booking, phoneHref(p.phone), p.phone]])),
    places: Object.fromEntries(places.map((p) => [slugify(p.name), entries(p)]))
  }).replace(/</g, '\\u003c');
  const options = data.regions
    .map((r) => `<optgroup label="${esc(r.name)}">${r.places.map((p) => `<option value="${slugify(p.name)}">${esc(p.name)}</option>`).join('')}</optgroup>`)
    .join('');
  return `<p class="meta">${places.length} paikkakuntaa 4.1.2027 alkaen. Aika varataan suoraan palveluntuottajalta.</p>
<label for="paikkakunta">Paikkakunta</label>
<select id="paikkakunta" disabled><option value="">Valitse paikkakunta</option>${options}</select>
<div class="finder-result" data-finder-result aria-live="polite"></div>
<noscript><p class="meta">Paikkakunnan valinta tarvitsee JavaScriptin. Kaikki paikat ovat koko listassa.</p></noscript>
<p class="meta">Palvelupisteet ovat avoinna arkisin klo 8–16.15. Lähde: <a href="${esc(data.source)}" rel="noopener">Traficomin asiointipaikkalista</a>, tarkistettu ${fiDate(data.checked)}.</p>
<a class="more" href="/teoriakoe/varaaminen/#koepaikat-paikkakunnittain">Kaikki koepaikat ja varauslinkit</a>
<script type="application/json" data-finder-data>${json}</script>`;
}
