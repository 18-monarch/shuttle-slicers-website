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


// Premium page chrome: scroll progress and a compact sticky header state.
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.reading-progress > span');
  let scheduled = false;
  const update = () => {
    const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progressValue = Math.min(1, Math.max(0, window.scrollY / scrollable));
    if (progress) progress.style.transform = progress.style.transform = 'scaleX(' + progressValue + ')';
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 18);
    root.classList.toggle('page-at-top', window.scrollY <= 8);
    scheduled = false;
  };
  const onScroll = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(update);
  };
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
})();

// Cinematic sports chapters — lazy-load one Pexels clip for the active story chapter.
(() => {
  const experience = document.querySelector('.ss-cinematic-story');
  if (!experience) return;
  const stage = experience.querySelector('.ss-cinema-video');
  const chapters = [...experience.querySelectorAll('[data-cinematic-chapter]')];
  const links = [...document.querySelectorAll('[data-chapter-link]')];
  const number = document.querySelector('.ss-chapter-number');
  const title = document.querySelector('.ss-chapter-copy strong');
  const progress = document.querySelector('.ss-cinema-progress span');
  if (!stage || !chapters.length) return;

  const films = [
    { label:'THE OPENING', desktop:'https://videos.pexels.com/video-files/8052834/8052834-hd_1920_1080_25fps.mp4', mobile:'https://videos.pexels.com/video-files/8053313/8053313-hd_1080_1920_25fps.mp4' },
    { label:'THE SPORTS', desktop:'https://videos.pexels.com/video-files/9058477/9058477-hd_1920_1080_25fps.mp4' },
    { label:'THE TOURNAMENTS', desktop:'https://videos.pexels.com/video-files/8052834/8052834-hd_1920_1080_25fps.mp4' },
    { label:'THE COMMUNITY', desktop:'https://videos.pexels.com/video-files/9058477/9058477-hd_1920_1080_25fps.mp4' },
    { label:'THE MOMENTS', desktop:'https://videos.pexels.com/video-files/7187078/7187078-hd_1920_1080_24fps.mp4' },
    { label:'THE RECORD', desktop:'https://videos.pexels.com/video-files/7195752/7195752-hd_1920_1080_25fps.mp4' },
    { label:'THE NEXT CHAPTER', desktop:'https://videos.pexels.com/video-files/8052834/8052834-hd_1920_1080_25fps.mp4' }
  ];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 760px), (pointer: coarse)');
  let activeIndex = -1;
  let loadToken = 0;
  let scrollQueued = false;

  const setChapter = (index) => {
    if (index < 0 || index >= films.length || index === activeIndex) return;
    activeIndex = index;
    const film = films[index];
    const token = ++loadToken;
    const source = mobile.matches && film.mobile ? film.mobile : film.desktop;
    experience.dataset.activeChapter = String(index);
    if (number) number.textContent = String(index + 1).padStart(2, '0');
    if (title) title.textContent = film.label;
    links.forEach((link) => {
      const active = Number(link.dataset.chapterLink) === index;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    if (reduceMotion.matches || document.visibilityState === 'hidden') {
      stage.pause();
      experience.classList.add('ss-motion-static');
      return;
    }
    experience.classList.remove('ss-motion-static','ss-video-fallback');
    stage.classList.remove('is-playing');
    stage.pause();
    stage.src = source;
    stage.load();
    const reveal = () => {
      if (token !== loadToken) return;
      stage.classList.add('is-playing');
      const play = stage.play();
      if (play && play.catch) play.catch(() => experience.classList.add('ss-video-fallback'));
    };
    stage.addEventListener('loadeddata', reveal, { once: true });
    stage.addEventListener('error', () => {
      if (token === loadToken) experience.classList.add('ss-video-fallback');
    }, { once: true });
    if (stage.readyState >= 2) reveal();
  };

  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
    if (visible) setChapter(Number(visible.target.dataset.cinematicChapter));
  }, { threshold:[0.12,0.28,0.45,0.62], rootMargin:'-12% 0px -28% 0px' });
  chapters.forEach(chapter => observer.observe(chapter));

  const updateProgress = () => {
    const rect = experience.getBoundingClientRect();
    const value = Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height-window.innerHeight)));
    if (progress) progress.style.transform = progress.style.transform = 'scaleX(' + value + ')';
    scrollQueued = false;
  };
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(updateProgress);
  }, { passive:true });
  window.addEventListener('resize', () => {
    updateProgress();
    if (activeIndex >= 0) { const previous=activeIndex; activeIndex=-1; setChapter(previous); }
  }, { passive:true });
  reduceMotion.addEventListener?.('change', () => {
    if (activeIndex >= 0) { const previous=activeIndex; activeIndex=-1; setChapter(previous); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stage.pause();
    else if (!reduceMotion.matches && activeIndex >= 0) stage.play().catch(() => undefined);
  });
  links.forEach(link => link.addEventListener('click', event => {
    const target=experience.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior:reduceMotion.matches?'auto':'smooth', block:'start' });
  }));
  setChapter(0);
  updateProgress();
})();

