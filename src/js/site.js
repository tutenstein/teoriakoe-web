// Store links, the table of contents and the mobile download bar.
(() => {
  // The table of contents has its own column on wide screens and is open
  // there; on narrow screens it stays closed above the text.
  const toc = document.querySelector('.toc details');
  if (toc) {
    const wide = matchMedia('(min-width: 1100px)');
    const sync = () => {
      toc.open = wide.matches;
    };
    sync();
    wide.addEventListener('change', sync);
  }
})();

(() => {
  // Generic download buttons go straight to the visitor's own store, and the
  // download page (/lataa/, where the QR code points) sends a phone on to it.
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const platform = ios ? 'ios' : /Android/.test(ua) ? 'android' : null;
  if (platform) {
    for (const link of document.querySelectorAll('a[data-store-auto]')) link.href = link.dataset[platform];
    const redirect = document.querySelector('[data-store-redirect]');
    if (redirect) location.replace(redirect.dataset[platform]);
  }

  // The download bar appears once the reader is half way down the page, and
  // after it is closed it stays away for the rest of the session.
  const bar = document.querySelector('.sticky-cta');
  if (!bar) return;
  try {
    if (sessionStorage.getItem('cta-closed') === '1') return;
  } catch {}
  let waiting = false;
  const check = () => {
    waiting = false;
    const room = document.documentElement.scrollHeight - window.innerHeight;
    if (room <= 0 || window.scrollY / room >= 0.5) {
      bar.hidden = false;
      window.removeEventListener('scroll', onScroll);
    }
  };
  const onScroll = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(check);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  // The first check waits until the page has been laid out and painted, so
  // reading its height does not force an extra layout while it loads.
  requestAnimationFrame(() => setTimeout(check));
  bar.querySelector('.sticky-cta-close')?.addEventListener('click', () => {
    bar.hidden = true;
    window.removeEventListener('scroll', onScroll);
    try {
      sessionStorage.setItem('cta-closed', '1');
    } catch {}
  });
})();
