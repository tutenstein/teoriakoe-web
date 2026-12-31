// The practice test on /teoriakoe/harjoitus/ ({{harjoitus}}): one question at a
// time with the reason after every answer, then the result, the app, the topics
// to revise and the questions that went wrong.
//
// The first round is in the page, so its questions and answers can be read
// without JavaScript. src/js/practice.js runs the test and fetches the whole
// question bank (practiceData) for the rounds after it. The questions come from
// content/harjoitus/ and the articles' minitests (README, "Practice test").
import { esc } from '../scripts/lib/text.js';
import { appStoreUrl, checkCampaign, playUrl, qrCode, signImage } from './components.js';
import { ui } from './i18n.js';

const OPTION_KEYS = 'ABCD';
export const SCENE = { width: 360, height: 270 };

function picture(p, eager) {
  if (!p) return '';
  if (p.sign) return `<span class="tile">${signImage(p.sign, { alt: p.alt, svgOnly: true, lazy: !eager })}</span>`;
  return `<img class="scene" src="${p.src}" width="${SCENE.width}" height="${SCENE.height}" alt="${esc(p.alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
}

// The first round: every topic's first questions, spread evenly over the round.
// The golden ratio gives each topic its own starting point, so topics with one
// question do not end up next to each other. The first topic opens the round.
function firstRound(topics) {
  const golden = (Math.sqrt(5) - 1) / 2;
  return topics
    .flatMap((t, i) => t.questions.slice(0, t.perRound).map((q, j) => ({ ...q, topic: i, at: (j + ((i * golden) % 1)) / t.perRound })))
    .sort((a, b) => a.at - b.at);
}

function questionBlock(q, n, m) {
  const right = q.options.findIndex((o) => o.correct);
  const options = q.options
    .map((o, i) => `<li><button class="option" type="button" disabled${o.correct ? ' data-correct' : ''}><span class="option-key">${OPTION_KEYS[i]}</span><span>${o.html}</span></button></li>`)
    .join('');
  // "later" hides a question before the script has loaded (site.css).
  return `<div class="mt-q${n ? ' later' : ''}" role="group" aria-labelledby="k${n}" data-id="${q.id}" data-topic="${q.topic}">
<div id="k${n}-kuva" data-picture>${picture(q.picture, n === 0)}</div>
<p class="quiz-q" id="k${n}" aria-describedby="k${n}-kuva" tabindex="-1">${q.html}</p>
<ul class="options">${options}</ul>
<div aria-live="polite" data-feedback></div>
<details class="mt-answer later"><summary>${m.show}</summary><p><strong>${m.answer(OPTION_KEYS[right])}</strong> <span data-explain>${q.explain}</span></p></details>
</div>`;
}

// The app box under the score. Its store links have their own campaign name
// ("teoriakoe-harjoitus-tulos"); src/js/site.js points the button at the
// visitor's own store, and on a computer it opens /lataa/.
function appBox(ctx, url, P) {
  const campaign = checkCampaign(`${ctx.campaignFor(url)}-tulos`, url);
  return `<aside class="cta" data-shared aria-label="${ui(ctx.lang).appLabel}">
<img src="${ctx.urls.icon112}" width="56" height="56" alt="" loading="lazy">
<div class="cta-body"><p class="cta-title">${P.appTitle}</p><p>${P.appText}</p><a class="btn btn-primary" href="/lataa/" data-store-auto data-ios="${esc(appStoreUrl(ctx, url, campaign))}" data-android="${esc(playUrl(ctx, url, campaign))}" rel="noopener">${ui(ctx.lang).downloadApp}</a></div>
${qrCode(ctx)}
</aside>`;
}

export function practiceSection(ctx, url) {
  const T = ui(ctx.lang);
  const P = T.practice;
  const round = firstRound(ctx.practice);
  const texts = ['progress', 'score', 'verdict', 'next', 'last', 'wrongList', 'failed'].map((key) => ` data-${key.toLowerCase()}="${esc(P[key])}"`).join('');
  const topics = ctx.practice.map((t) => `<li><a href="${t.url}">${esc(t.title)}</a><span></span></li>`).join('');
  return `<div class="quiz" id="harjoitus" data-practice data-src="${ctx.urls.practiceData}" data-right="${esc(T.minitest.right)}" data-wrong="${esc(T.minitest.wrong)}"${texts}>
<div class="quiz-card" data-card>
<div class="quiz-progress"><span data-count>${P.count(round.length)}</span><span data-points></span></div>
<div class="quiz-bar" aria-hidden="true"><span></span></div>
<noscript><p class="meta">${T.minitest.noScript}</p></noscript>
${round.map((q, n) => questionBlock(q, n, T.minitest)).join('\n')}
<div class="quiz-actions" data-actions><button class="btn btn-primary" type="button" data-go hidden>${P.next}</button><button class="btn btn-ghost" type="button" data-stop hidden>${P.stop}</button></div>
</div>
<div class="quiz-card" data-result hidden>
<p class="quiz-q" tabindex="-1" data-title>${P.result}</p>
<p class="score" data-total></p>
<p data-share></p>
${appBox(ctx, url, P)}
<div data-revise><p><strong>${P.revise}</strong></p>
<ul class="mistakes" data-topics>${topics}</ul>
<details class="mt-answer"><summary data-summary></summary><div data-mistakes></div></details></div>
<div class="quiz-actions"><button class="btn btn-ghost" type="button" data-again>${P.again(round.length)}</button></div>
<p aria-live="polite" data-error></p>
</div>
</div>`;
}

// The question bank for src/js/practice.js, as short arrays:
// [topic, picture, question, [options], index of the right option, reason].
export function practiceData(topics) {
  return {
    perRound: topics.map((t) => t.perRound),
    questions: topics.flatMap((t, i) => t.questions.map((q) => [i, picture(q.picture, false), q.html, q.options.map((o) => o.html), q.options.findIndex((o) => o.correct), q.explain]))
  };
}
