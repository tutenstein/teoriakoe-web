// The practice test on /teoriakoe/harjoitus/ (templates/practice.js): one
// question at a time, the reason after every answer, and a result with the app,
// the topics to revise and the questions that went wrong. The first round is in
// the page; the question bank for the next ones is fetched with the first
// result. Runs in the browser: answers are not stored or sent anywhere.
(() => {
  const root = document.querySelector('[data-practice]');
  if (!root) return;
  // From this many answers on, the test can be ended early.
  const STOP_FROM = 10;
  const text = root.dataset;
  const part = (name, from = root) => from.querySelector(`[data-${name}]`);
  const fill = (s, values) => s.replace(/%(\w)/g, (all, key) => (key in values ? values[key] : all));
  const [card, actions, go, stop, result, revise, again] = ['card', 'actions', 'go', 'stop', 'result', 'revise', 'again'].map((name) => part(name));
  const topics = [...part('topics').children];
  const blank = card.querySelector('.mt-q').cloneNode(true);
  // Questions answered so far, by their place in the question bank. A topic's
  // questions come again only after all of them have been out.
  const seen = new Set();
  let round = [...card.querySelectorAll('.mt-q')].map((node) => ({ node, id: Number(node.dataset.id), topic: Number(node.dataset.topic) }));
  let made = round.length;
  let at = 0;
  let bank = null;

  const points = () => round.filter((q) => q.ok).length;
  function start() {
    for (const { node } of round) {
      node.classList.remove('later');
      part('explain', node).closest('details').hidden = true;
      for (const option of node.querySelectorAll('.option')) option.disabled = false;
    }
    card.hidden = false;
    result.hidden = true;
    show(0);
  }

  function show(index) {
    at = index;
    round.forEach((q, i) => {
      q.node.hidden = i !== at;
    });
    part('count').textContent = fill(text.progress, { a: at + 1, n: round.length });
    part('points').textContent = fill(text.score, { c: points() });
    card.querySelector('.quiz-bar span').style.width = `${(at / round.length) * 100}%`;
    go.hidden = stop.hidden = true;
    // The next picture loads while this question is being answered.
    const picture = round[at + 1]?.node.querySelector('img');
    if (picture) picture.loading = 'eager';
  }

  // Every new question starts at the same height on the screen.
  function focusQuestion() {
    root.scrollIntoView();
    round[at].node.querySelector('.quiz-q').focus({ preventScroll: true });
  }

  function answer(q, option) {
    const options = [...q.node.querySelectorAll('.option')];
    const correct = options.find((o) => 'correct' in o.dataset);
    q.ok = option === correct;
    seen.add(q.id);
    for (const o of options) o.setAttribute('aria-disabled', 'true');
    correct.classList.add('correct');
    if (!q.ok) option.classList.add('wrong');
    const label = document.createElement('strong');
    label.textContent = q.ok ? text.right : fill(text.wrong, { k: correct.querySelector('.option-key').textContent });
    const reason = document.createElement('p');
    reason.className = `feedback ${q.ok ? 'ok' : 'no'}`;
    reason.append(label, ' ', ...part('explain', q.node).cloneNode(true).childNodes);
    part('feedback', q.node).replaceChildren(reason);
    part('points').textContent = fill(text.score, { c: points() });
    const last = at === round.length - 1;
    go.textContent = last ? text.last : text.next;
    go.hidden = false;
    stop.hidden = last || at + 1 < STOP_FROM;
    go.focus({ preventScroll: true });
    actions.scrollIntoView({ block: 'nearest' });
  }

  function finish() {
    const done = round.filter((q) => 'ok' in q);
    const wrong = done.filter((q) => !q.ok);
    part('total').textContent = `${done.length - wrong.length}/${done.length}`;
    part('share').textContent = fill(text.verdict, { p: Math.round((1 - wrong.length / done.length) * 100) });
    // Topics with mistakes, the weakest first.
    const share = new Map();
    for (const q of done) {
      const [right, all] = share.get(q.topic) || [0, 0];
      share.set(q.topic, [right + (q.ok ? 1 : 0), all + 1]);
    }
    const weak = [...share].filter(([, [right, all]]) => right < all).sort(([, a], [, b]) => a[0] / a[1] - b[0] / b[1]);
    part('topics').replaceChildren(
      ...weak.map(([topic, [right, all]]) => {
        topics[topic].lastElementChild.textContent = `${right}/${all}`;
        return topics[topic];
      })
    );
    part('summary').textContent = fill(text.wronglist, { w: wrong.length });
    part('summary').parentElement.open = false;
    part('mistakes').replaceChildren(...wrong.map((q) => q.node));
    for (const q of wrong) q.node.hidden = false;
    revise.hidden = !wrong.length;
    card.hidden = true;
    result.hidden = false;
    root.scrollIntoView();
    part('title').focus({ preventScroll: true });
    load().catch(() => {});
  }

  async function load() {
    if (!bank) {
      const res = await fetch(text.src);
      if (!res.ok) throw new Error(res.status);
      bank = await res.json();
    }
  }

  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };

  // Each topic gives its share of questions, spread over the round.
  function pick() {
    const list = [];
    bank.perRound.forEach((count, topic) => {
      const ids = bank.questions.flatMap((q, id) => (q[0] === topic ? id : []));
      const fresh = shuffle(ids.filter((id) => !seen.has(id)));
      if (fresh.length < count) {
        fresh.push(...shuffle(ids.filter((id) => seen.has(id))));
        for (const id of ids) seen.delete(id);
      }
      fresh.slice(0, count).forEach((id, i) => list.push({ id, topic, place: (i + Math.random()) / count }));
    });
    return list.sort((a, b) => a.place - b.place).map(build);
  }

  function build({ id, topic }) {
    const [, picture, question, options, correct, reason] = bank.questions[id];
    const node = blank.cloneNode(true);
    const heading = node.querySelector('.quiz-q');
    const key = `k${made++}`;
    node.setAttribute('aria-labelledby', key);
    heading.id = key;
    heading.innerHTML = question;
    heading.setAttribute('aria-describedby', `${key}-kuva`);
    part('picture', node).id = `${key}-kuva`;
    part('picture', node).innerHTML = picture;
    part('explain', node).innerHTML = reason;
    const list = node.querySelector('.options');
    const item = list.firstElementChild;
    list.replaceChildren(
      ...options.map((html, i) => {
        const li = item.cloneNode(true);
        const button = li.firstElementChild;
        button.toggleAttribute('data-correct', i === correct);
        button.firstElementChild.textContent = 'ABCD'[i];
        button.lastElementChild.innerHTML = html;
        return li;
      })
    );
    return { node, id, topic };
  }

  card.addEventListener('click', (event) => {
    const option = event.target.closest('.option');
    if (option && !('ok' in round[at])) answer(round[at], option);
  });
  go.addEventListener('click', () => {
    if (at === round.length - 1) return finish();
    show(at + 1);
    focusQuestion();
  });
  stop.addEventListener('click', finish);
  again.addEventListener('click', async () => {
    part('error').textContent = '';
    try {
      await load();
    } catch {
      part('error').textContent = text.failed;
      return;
    }
    round.forEach((q) => q.node.remove());
    round = pick();
    actions.before(...round.map((q) => q.node));
    start();
    focusQuestion();
  });

  start();
})();
