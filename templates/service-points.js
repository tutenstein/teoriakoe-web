// Driving examination service points from 4.1.2027 (/teoriakoe/varaaminen/).
// Data: data/service-points-2027.json, copied from Traficom's list of service
// points; README explains how to check and update it.
import { esc, fiDate, slugify } from '../scripts/lib/text.js';

function phoneHref(phone) {
  return `tel:+358${phone.replace(/\s/g, '').replace(/^0/, '')}`;
}

export function providerTable(data) {
  const rows = data.providers
    .map(
      (p) => `<tr><th scope="row">${esc(p.name)}</th>
<td><a href="${esc(p.booking)}" rel="noopener">Ajanvaraus<span class="visually-hidden">: ${esc(p.name)}</span></a></td>
<td><a href="${phoneHref(p.phone)}">${esc(p.phone)}</a></td></tr>`
    )
    .join('');
  return `<div class="table-scroll"><table class="points"><caption class="visually-hidden">Palveluntuottajien ajanvaraus</caption>
<thead><tr><th scope="col">Palveluntuottaja</th><th scope="col">Verkossa</th><th scope="col">Puhelimitse</th></tr></thead>
<tbody>${rows}</tbody></table></div>`;
}

export function servicePointTables(data) {
  const cell = (entry) => `<strong>${esc(entry.provider)}</strong><br>${entry.addresses.map(esc).join('<br>')}`;
  const regionId = (region) => `alue-${slugify(region.name)}`;
  const jump = `<nav aria-label="Alueet"><ul class="chips">${data.regions
    .map((r) => `<li><a href="#${regionId(r)}">${esc(r.name)}</a></li>`)
    .join('')}</ul></nav>`;
  const tables = data.regions
    .map((region) => {
      const rows = region.places
        .map((p) =>
          p.all
            ? `<tr><th scope="row">${esc(p.name)}</th><td colspan="2">${cell(p.all)}<br><span class="meta">kaikki palvelut samassa paikassa</span></td></tr>`
            : `<tr><th scope="row">${esc(p.name)}</th><td>${cell(p.theory)}</td><td>${cell(p.driving)}</td></tr>`
        )
        .join('');
      return `<h3 id="${regionId(region)}">${esc(region.name)}</h3>
<div class="table-scroll"><table class="points"><caption class="visually-hidden">Palvelupisteet: ${esc(region.name)}</caption>
<thead><tr><th scope="col">Paikkakunta</th><th scope="col">Teoriakoe ja lupa-asiat</th><th scope="col">Ajokoe</th></tr></thead>
<tbody>${rows}</tbody></table></div>`;
    })
    .join('');
  const source = `<p class="meta">Lähde: <a href="${esc(data.source)}" rel="noopener">Traficomin asiointipaikkalista</a>, tarkistettu ${fiDate(data.checked)}.</p>`;
  return `${jump}${tables}${source}`;
}
