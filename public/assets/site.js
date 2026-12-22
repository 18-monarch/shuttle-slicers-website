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


// Interactive sport artwork: switch scenes without navigating away.
(() => {
  const visual = document.querySelector('[data-sport-visual]');
  if (!visual) return;

  const sports = {
    badminton: { title: 'Badminton', description: 'Fast footwork. Sharp timing.', index: '01 / 04' },
    'table-tennis': { title: 'Table tennis', description: 'Quick reactions. Clean returns.', index: '02 / 04' },
    chess: { title: 'Chess', description: 'Think ahead. Stay composed.', index: '03 / 04' },
    athletics: { title: 'Athletics', description: 'Find your pace. Keep moving.', index: '04 / 04' }
  };

  const buttons = Array.from(visual.querySelectorAll('[data-sport-select]'));
  const scenes = Array.from(visual.querySelectorAll('[data-sport-art]'));
  const title = visual.querySelector('[data-sport-title]');
  const description = visual.querySelector('[data-sport-description]');
  const index = visual.querySelector('[data-sport-index]');

  function activateSport(key, moveFocus = false) {
    const sport = sports[key];
    if (!sport) return;
    visual.dataset.activeSport = key;
    if (title) title.textContent = sport.title;
    if (description) description.textContent = sport.description;
    if (index) index.textContent = sport.index;
    buttons.forEach((button) => {
      const active = button.dataset.sportSelect === key;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
      if (active && moveFocus) button.focus();
    });
    scenes.forEach((scene) => {
      scene.classList.toggle('is-active', scene.dataset.sportArt === key);
    });
  }

  buttons.forEach((button, buttonIndex) => {
    button.addEventListener('click', () => activateSport(button.dataset.sportSelect));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = buttonIndex;
      if (event.key === 'ArrowRight') nextIndex = (buttonIndex + 1) % buttons.length;
      if (event.key === 'ArrowLeft') nextIndex = (buttonIndex - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = buttons.length - 1;
      activateSport(buttons[nextIndex].dataset.sportSelect, true);
    });
  });

  activateSport(visual.dataset.activeSport || 'badminton');
})();
