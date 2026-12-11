// Search. On the sign lists the #sign-search field filters the list in place.
// Every [data-site-search] field (home pages, search pages) and the 404 page's
// field search a JSON index of pages and signs: [title, URL, more words].
(() => {
  const fold = (text) => String(text).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').trim();

  const signInput = document.getElementById('sign-search');
  if (signInput && !signInput.dataset.index) {
    const status = document.getElementById('search-status');
    const items = [...document.querySelectorAll('[data-search]')].map((el) => [el, fold(el.dataset.search)]);
    const sections = [...document.querySelectorAll('[data-group-section]')];
    signInput.addEventListener('input', () => {
      const query = fold(signInput.value);
      let shown = 0;
      for (const [el, text] of items) {
        const match = !query || text.includes(query);
        el.hidden = !match;
        if (match) shown++;
      }
      for (const section of sections) section.hidden = !section.querySelector('[data-search]:not([hidden])');
      // The English list carries its own messages in data-msg-found / data-msg-none.
      const found = signInput.dataset.msgFound || '%n merkkiä löytyi';
      const none = signInput.dataset.msgNone || 'Ei osumia. Kokeile merkin tunnusta, esimerkiksi C37.';
      status.textContent = !query ? '' : shown ? found.replace('%n', shown) : none;
    });
  }

  const fields = [...document.querySelectorAll('[data-site-search]')];
  if (signInput?.dataset.index) fields.push(signInput);
  const indexUrl = document.body.dataset.searchIndex || signInput?.dataset.index;
  if (!fields.length || !indexUrl) return;

  let index = null;
  const load = async () => {
    if (!index) {
      const rows = await (await fetch(indexUrl)).json();
      index = rows.map(([title, url, extra = '']) => ({ title, url, t: fold(title), x: fold(extra) }));
    }
    return index;
  };
  // Every word must match. Words in the title count more than words in the
  // description, and a title that starts with the word counts most.
  const find = (items, query) => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    const hits = [];
    for (const item of items) {
      let score = 0;
      for (const word of words) {
        if (item.t.startsWith(word)) score += 3;
        else if (item.t.includes(word)) score += 2;
        else if (item.x.includes(word)) score += 1;
        else {
          score = -1;
          break;
        }
      }
      if (score > 0) hits.push([score, item]);
    }
    return hits.sort((a, b) => b[0] - a[0]).map(([, item]) => item);
  };

  for (const input of fields) {
    const results = document.getElementById(input.getAttribute('aria-controls')) || document.getElementById('search-results');
    const status = document.getElementById(input.getAttribute('aria-describedby')) || document.getElementById('search-status');
    const form = input.closest('form');
    const hero = Boolean(input.closest('.site-search-hero'));
    const found = input.dataset.msgFound || '%n osumaa';
    const one = input.dataset.msgOne || '1 osuma';
    const none = input.dataset.msgNone || 'Ei osumia. Kokeile toista sanaa.';
    const run = async () => {
      const query = input.value;
      if (!fold(query)) {
        results.textContent = '';
        status.textContent = '';
        return;
      }
      const hits = find(await load(), query);
      if (input.value !== query) return; // a newer keystroke is on its way
      results.textContent = '';
      for (const item of hits.slice(0, hero ? 8 : 40)) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = item.url;
        a.textContent = item.title;
        li.append(a);
        results.append(li);
      }
      results.hidden = false;
      status.textContent = hits.length === 1 ? one : hits.length ? found.replace('%n', hits.length) : none;
    };
    input.addEventListener('input', run);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && input.value) {
        input.value = '';
        run();
      }
    });
    // The site's CSP blocks form submission, so the search page is opened here.
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const query = input.value.trim();
      if (hero && query) location.assign(`${form.getAttribute('action')}?q=${encodeURIComponent(query)}`);
      else run();
    });
    if (hero) {
      // The match list under the home page field closes when focus leaves the form.
      form?.addEventListener('focusout', () => {
        setTimeout(() => {
          if (!form.contains(document.activeElement)) results.hidden = true;
        }, 150);
      });
      input.addEventListener('focus', () => {
        if (results.children.length) results.hidden = false;
      });
    } else {
      const query = new URLSearchParams(location.search).get('q');
      if (query) {
        input.value = query;
        run();
      }
    }
  }
})();
