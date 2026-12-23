// The site is intentionally content-first. This small script only adds a
// convenience: close the mobile navigation after a visitor follows a link.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const openMenu = document.querySelector('.mobile-menu[open]');
  if (!openMenu) return;
  openMenu.removeAttribute('open');
  openMenu.querySelector('summary')?.focus();
});

document.addEventListener('click', (event) => {
  const link = event.target.closest('.mobile-menu a');
  if (!link) return;
  const menu = link.closest('.mobile-menu');
  if (menu) menu.removeAttribute('open');
});

// Replace unavailable third-party event images with bundled, branded artwork.
// The fallback is applied once per image so a missing asset can never loop.
document.addEventListener('error', (event) => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  const fallback = image.dataset.fallback;
  if (!fallback || image.dataset.fallbackApplied === 'true') {
    image.classList.add('image-unavailable');
    return;
  }
  image.dataset.fallbackApplied = 'true';
  image.src = fallback;
}, true);


// Purposeful section reveals: content remains visible when JS or observers are unavailable.
(() => {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll(
    '.hero-identity-strip, .editorial-section-heading, .sports-showcase-grid, .latest-event-layout, .notice-board, .player-groups-inner, .community-media-grid, .proof-stats, .home-archive, .about-feature, .about-proof-grid, .detail-hero, .results-intro-note, .contact-layout'
  );
  if (!targets.length) return;
  document.documentElement.classList.add('has-reveal');
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -42px 0px' });
  targets.forEach((target) => {
    target.classList.add('reveal-on-scroll');
    observer.observe(target);
  });
})();
