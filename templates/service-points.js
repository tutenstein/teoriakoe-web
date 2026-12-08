// Driving examination service points from 4.1.2027 (/teoriakoe/varaaminen/).
// Data: data/service-points-2027.json, copied from Traficom's list of service
// points; README explains how to check and update it. Rendered as cards rather
// than a table: long Finnish street names do not fit three columns at 360 px.
import { esc, fiDate, slugify } from '../scripts/lib/text.js';

function phoneHref(phone) {
  return `tel:+358${phone.replace(/\s/g, '').replace(/^0/, '')}`;
}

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
            p.all ? line('Teoriakoe, ajokoe ja lupa-asiat', p.all) : line('Teoriakoe ja lupa-asiat', p.theory) + line('Ajokoe', p.driving)
          }</li>`
        )
        .join('');
      return `<h3 id="${regionId(region)}">${esc(region.name)}</h3><ul class="points">${cards}</ul>`;
    })
    .join('');
  const source = `<p class="meta">Lähde: <a href="${esc(data.source)}" rel="noopener">Traficomin asiointipaikkalista</a>, tarkistettu ${fiDate(data.checked)}.</p>`;
  return `${jump}${regions}${source}`;
}
