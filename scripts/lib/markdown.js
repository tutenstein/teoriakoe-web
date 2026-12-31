// Markdown rendering with the site's conventions:
// - `merkki:C37` links resolve to sign pages; other links are checked by `npm run check`
// - external links get rel="noopener"; tables scroll sideways on small screens
// - a paragraph holding only {{name}} or {{name:arg}} is replaced by a component
// - a "## Usein kysytyt kysymykset" section (Swedish pages: "## Vanliga frågor",
//   English pages: "## Frequently asked questions") becomes <details> items +
//   FAQ data
// - callouts (README, "Article blocks"): "> [!SÄÄNTÖ] 24 §" quotes the law word
//   for word with the section as a badge, "> [!MUISTA]" is an exam tip
// - a "## Minitesti" section is taken out of the text and returned as
//   questions; the page template renders it after the text. The practice test
//   (content/harjoitus/) uses the same question blocks
import { Marked } from 'marked';
import { esc, slugify, stripTags } from './text.js';

export const FAQ_HEADINGS = ['Usein kysytyt kysymykset', 'Vanliga frågor', 'Frequently asked questions'];
export const MINITEST_HEADINGS = ['Minitesti', 'Minitest', 'Mini quiz'];

// Callout keys in the three languages: a quoted rule or an exam tip.
const CALLOUTS = { SÄÄNTÖ: 'rule', REGEL: 'rule', RULE: 'rule', MUISTA: 'tip', TIPS: 'tip', TIP: 'tip' };
const CALLOUT = /^> ?\[!([A-ZÄÖÅ]+)\][ \t]*(.*)\n((?:>.*(?:\n|$))*)/gmu;
const TIP_LABEL = { fi: 'Muista kokeessa:', sv: 'Kom ihåg på provet:', en: 'Remember for the test:' };
// A light bulb (24 × 24 stroke icon), inline so it needs no request.
const BULB =
  '<svg class="tip-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z"/></svg>';

// The callout's own lines become an HTML wrapper with blank lines around the
// text, so marked still renders the text inside it as Markdown.
function callouts(source, lang) {
  return source.replace(CALLOUT, (all, key, ref, body) => {
    const kind = CALLOUTS[key];
    if (!kind) throw new Error(`Unknown callout [!${key}]; use ${Object.keys(CALLOUTS).join(', ')}`);
    const text = body.replace(/^> ?/gm, '').trim();
    if (!text) throw new Error(`Callout [!${key}] has no text`);
    if (kind === 'rule') {
      if (!ref.trim()) throw new Error(`Callout [!${key}] needs the section of the law, e.g. "> [!${key}] 24 §"`);
      return `<blockquote class="rule"><p class="rule-ref">${esc(ref.trim())}</p><div>\n\n${text}\n\n</div></blockquote>\n\n`;
    }
    return `<div class="tip">${BULB}<div>\n\n**${TIP_LABEL[lang] || TIP_LABEL.fi}** ${text}\n\n</div></div>\n\n`;
  });
}

// A question's picture (practice test only): a sign, "![alt](merkki:B5)", or a
// drawing of a traffic situation, "![alt](tilanne:oikealta)".
const PICTURE = /^!\[([^\]]*)\]\((merkki|tilanne):([\w.-]+)\)$/;

// Every "### question" is followed by 2–4 options, "- [x]" for the one right
// answer and "- [ ]" for the others, and then a paragraph that explains the
// answer and names its section of the law (§, or liite, bilaga or annex for the
// annexes). With `pictures`, a picture may come before the options. Anything
// else stops the build.
export function parseQuestions(lines, { pictures = false } = {}) {
  const questions = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    if (line.startsWith('### ')) {
      questions.push({ text: line.slice(4).trim(), options: [], explain: [] });
      continue;
    }
    const q = questions[questions.length - 1];
    if (!q) throw new Error(`Text before the first "### question": ${line}`);
    const option = line.match(/^[-*] \[([ xX])\] (.+)$/);
    const picture = pictures && line.trim().match(PICTURE);
    if (option) {
      if (q.explain.length) throw new Error(`Question "${q.text}": option after the explanation`);
      q.options.push({ text: option[2].trim(), correct: option[1] !== ' ' });
    } else if (picture) {
      if (q.picture || q.options.length) throw new Error(`Question "${q.text}": one picture, before the options`);
      if (!picture[1].trim()) throw new Error(`Question "${q.text}": the picture needs a description`);
      q.picture = { alt: picture[1].trim(), kind: picture[2], name: picture[3] };
    } else {
      q.explain.push(line.trim());
    }
  }
  if (!questions.length) throw new Error('No questions');
  for (const q of questions) {
    const right = q.options.filter((o) => o.correct).length;
    if (q.options.length < 2 || q.options.length > 4) throw new Error(`Question "${q.text}": ${q.options.length} options, use 2–4`);
    if (right !== 1) throw new Error(`Question "${q.text}": ${right} options marked [x], mark exactly one`);
    const explain = q.explain.join(' ');
    if (!explain) throw new Error(`Question "${q.text}": no explanation after the options`);
    if (!/§|\bliite|\bbilaga|\bannex/i.test(explain)) throw new Error(`Question "${q.text}": the explanation must name its section of the law (§ or liite)`);
    q.explain = explain;
  }
  return questions;
}

// Takes the "## Minitesti" section out of a page's Markdown.
function takeMinitest(source) {
  const lines = source.split('\n');
  const start = lines.findIndex((line) => MINITEST_HEADINGS.some((h) => line.trim() === `## ${h}`));
  if (start === -1) return { source, questions: null };
  let end = lines.findIndex((line, i) => i > start && /^## /.test(line));
  if (end === -1) end = lines.length;
  return { source: [...lines.slice(0, start), ...lines.slice(end)].join('\n'), questions: parseQuestions(lines.slice(start + 1, end)) };
}

// The minitest questions in a page's Markdown, without rendering the page;
// the build uses it to list the pages that have one.
export function countMinitest(source) {
  return takeMinitest(source).questions?.length || 0;
}

export function createMarkdown({ resolveHref }) {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const url = resolveHref(href);
        const external = /^https?:\/\//.test(url);
        const titleAttr = title ? ` title="${esc(title)}"` : '';
        return `<a href="${esc(url)}"${titleAttr}${external ? ' rel="noopener"' : ''}>${text}</a>`;
      },
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = depth === 2 ? ` id="${slugify(stripTags(text))}"` : '';
        return `<h${depth}${id}>${text}</h${depth}>\n`;
      }
    }
  });

  // Questions stand in narrow boxes, so a number and its unit stay on one line.
  const inline = (text) => marked.parseInline(text.replace(/(\d) (?=(?:km\/h|km|kg|§|%)(?!\w))/g, '$1\u00a0'));
  const questionHtml = (q) => ({
    html: inline(q.text),
    picture: q.picture,
    options: q.options.map((o) => ({ html: inline(o.text), correct: o.correct })),
    explain: inline(q.explain)
  });

  function render(source, shortcodes = {}, lang = 'fi') {
    const taken = takeMinitest(source);
    const minitest = taken.questions?.map(questionHtml) || null;
    let html = marked.parse(callouts(taken.source, lang));
    html = html.replace(/<table>/g, '<div class="table-scroll"><table>').replace(/<\/table>/g, '</table></div>');
    html = html.replace(/<p>\{\{(\w+)(?::([^}]*))?\}\}<\/p>/g, (all, name, arg) => {
      if (!shortcodes[name]) throw new Error(`Unknown shortcode {{${name}}}`);
      return shortcodes[name](arg?.trim());
    });
    const faq = [];
    const start = Math.max(...FAQ_HEADINGS.map((heading) => html.indexOf(`>${heading}</h2>`)));
    if (start !== -1) {
      const h2Start = html.lastIndexOf('<h2', start);
      const next = html.indexOf('<h2', start);
      const end = next === -1 ? html.length : next;
      const section = html.slice(h2Start, end);
      const [head, ...items] = section.split('<h3>');
      const details = items.map((item) => {
        const [question, answer] = item.split('</h3>');
        faq.push({ question: stripTags(question), answer: stripTags(answer) });
        return `<details><summary>${question}</summary>${answer.trim()}</details>`;
      });
      html = html.slice(0, h2Start) + `<section class="faq">${head}${details.join('')}</section>` + html.slice(end);
    }
    return { html, faq, minitest };
  }
  // Questions on their own: a file of the practice test, or a page's minitest.
  render.questions = (source) => parseQuestions(source.split('\n'), { pictures: true }).map(questionHtml);
  render.minitest = (source) => (takeMinitest(source).questions || []).map(questionHtml);
  return render;
}
