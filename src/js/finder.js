// "Etsi koepaikka" on /teoriakoe/: shows who runs the theory test and the
// driving test in the chosen place from 4.1.2027, with the provider's online
// booking and phone number. The data is in the page (templates/
// service-points.js, serviceFinder), so nothing is loaded or sent.
(() => {
  const root = document.querySelector('[data-finder]');
  if (!root) return;
  const select = root.querySelector('select');
  const result = root.querySelector('[data-finder-result]');
  const { services, text, providers, places } = JSON.parse(root.querySelector('[data-finder-data]').textContent);

  const make = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  };

  const card = ([service, name, addresses]) => {
    const [booking, tel, phone] = providers[name];
    const book = make('a', '', text.book);
    book.href = booking;
    book.rel = 'noopener';
    book.append(make('span', 'visually-hidden', `: ${name}`));
    const call = make('a', '', `${text.phone} ${phone}`);
    call.href = tel;
    const provider = make('p');
    provider.append(make('strong', '', name), document.createElement('br'), addresses.join(text.or));
    const links = make('p', 'finder-links');
    links.append(book, call);
    const box = make('div', 'finder-card');
    box.append(make('p', 'finder-kind', services[service]), provider, links);
    return box;
  };

  const show = () => result.replaceChildren(...(places[select.value] || []).map(card));
  select.addEventListener('change', show);
  select.disabled = false;
  // After "back", the browser may have kept the earlier choice.
  show();
})();
