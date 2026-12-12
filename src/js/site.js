// Store links and the mobile download bar.
(() => {
  // Generic download buttons go straight to the visitor's own store.
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const platform = ios ? 'ios' : /Android/.test(ua) ? 'android' : null;
  if (platform) {
    for (const link of document.querySelectorAll('a[data-store-auto]')) link.href = link.dataset[platform];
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
  check();
  bar.querySelector('.sticky-cta-close')?.addEventListener('click', () => {
    bar.hidden = true;
    window.removeEventListener('scroll', onScroll);
    try {
      sessionStorage.setItem('cta-closed', '1');
    } catch {}
  });
})();
