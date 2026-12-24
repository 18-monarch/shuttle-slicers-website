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
    '.hero-identity-strip, .sports-showcase-section, .latest-event-section, .public-notice-section, .feature-event-section, .home-calendar, .player-groups-section, .community-media, .proof-of-work-section, .home-archive, .about-feature, .about-proof-grid, .detail-hero, .results-intro-note, .contact-layout'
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
    if (progress) progress.style.transform = 'scaleX(' + progressValue + ')';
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

// Cinematic sports chapters — low-bandwidth, visibility-aware video delivery.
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

  // Resolution is intentionally capped: the footage is a cinematic background,
  // not the primary evidence of Shuttle Slicers events or players.
  const films = [
    { label:'THE OPENING', desktop:'https://videos.pexels.com/video-files/8052834/8052834-sd_960_540_25fps.mp4', mobile:'https://videos.pexels.com/video-files/8053313/8053313-sd_540_960_25fps.mp4' },
    { label:'THE SPORTS', desktop:'https://videos.pexels.com/video-files/9058477/9058477-sd_960_540_25fps.mp4', mobile:'https://videos.pexels.com/video-files/9058477/9058477-sd_640_360_25fps.mp4' },
    { label:'THE TOURNAMENTS', desktop:'https://videos.pexels.com/video-files/8052834/8052834-sd_960_540_25fps.mp4' },
    { label:'THE COMMUNITY', desktop:'https://videos.pexels.com/video-files/9058477/9058477-sd_960_540_25fps.mp4' },
    { label:'THE MOMENTS', desktop:'https://videos.pexels.com/video-files/7187078/7187078-sd_640_360_24fps.mp4' },
    { label:'THE RECORD', desktop:'https://videos.pexels.com/video-files/7195752/7195752-sd_960_540_25fps.mp4', mobile:'https://videos.pexels.com/video-files/7195752/7195752-sd_640_360_25fps.mp4' },
    { label:'THE NEXT CHAPTER', desktop:'https://videos.pexels.com/video-files/8052834/8052834-sd_960_540_25fps.mp4' }
  ];

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 760px), (pointer: coarse)');
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const constrainedConnection = () => Boolean(connection?.saveData || ['slow-2g','2g'].includes(connection?.effectiveType));
  let activeIndex = -1;
  let loadedSource = '';
  let loadToken = 0;
  let scrollQueued = false;
  let videoStarted = false;
  let storyVisible = true;

  const updateChapterUI = (index) => {
    experience.dataset.activeChapter = String(index);
    if (number) number.textContent = String(index + 1).padStart(2, '0');
    if (title) title.textContent = films[index].label;
    links.forEach((link) => {
      const active = Number(link.dataset.chapterLink) === index;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
  };

  const playCurrent = (token) => {
    if (token !== loadToken || !storyVisible || document.visibilityState === 'hidden' || reduceMotion.matches || constrainedConnection()) return;
    const reveal = () => {
      if (token !== loadToken) return;
      stage.classList.add('is-playing');
      stage.closest('.ss-cinematic-stage')?.classList.add('is-playing');
      const promise = stage.play();
      if (promise?.catch) promise.catch(() => experience.classList.add('ss-video-fallback'));
    };
    if (stage.readyState >= 2) reveal();
    else stage.addEventListener('loadeddata', reveal, { once:true });
  };

  const loadChapterVideo = (index) => {
    if (!videoStarted || reduceMotion.matches || constrainedConnection() || document.visibilityState === 'hidden' || !storyVisible) {
      stage.pause();
      experience.classList.add('ss-motion-static');
      return;
    }
    experience.classList.remove('ss-motion-static');
    const source = mobile.matches && films[index].mobile ? films[index].mobile : films[index].desktop;
    if (!source) return;

    const token = ++loadToken;
    if (source === loadedSource) {
      experience.classList.remove('ss-video-fallback');
      playCurrent(token);
      return;
    }

    loadedSource = source;
    stage.classList.remove('is-playing');
    stage.closest('.ss-cinematic-stage')?.classList.remove('is-playing');
    experience.classList.remove('ss-video-fallback');
    stage.pause();
    stage.src = source;
    stage.load();
    stage.addEventListener('error', () => {
      if (token === loadToken) experience.classList.add('ss-video-fallback');
    }, { once:true });
    playCurrent(token);
  };

  const setChapter = (index) => {
    if (index < 0 || index >= films.length) return;
    const changed = index !== activeIndex;
    activeIndex = index;
    if (changed) updateChapterUI(index);
    loadChapterVideo(index);
  };

  const startVideo = () => {
    if (reduceMotion.matches || constrainedConnection() || document.visibilityState === 'hidden' || videoStarted) return;
    videoStarted = true;
    setChapter(activeIndex < 0 ? 0 : activeIndex);
  };

  const chapterObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
    if (visible) setChapter(Number(visible.target.dataset.cinematicChapter));
  }, { threshold:[0.12,0.28,0.45,0.62], rootMargin:'-12% 0px -28% 0px' });
  chapters.forEach((chapter) => chapterObserver.observe(chapter));

  const storyObserver = new IntersectionObserver((entries) => {
    const entry = entries[0];
    storyVisible = Boolean(entry?.isIntersecting);
    if (!storyVisible) stage.pause();
    else if (videoStarted && activeIndex >= 0) loadChapterVideo(activeIndex);
  }, { threshold:0.01 });
  storyObserver.observe(experience);

  const updateProgress = () => {
    const rect = experience.getBoundingClientRect();
    const value = Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height-window.innerHeight)));
    if (progress) progress.style.transform = 'scaleX(' + value + ')';
    scrollQueued = false;
  };
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(updateProgress);
  }, { passive:true });

  window.addEventListener('resize', () => {
    updateProgress();
    if (activeIndex >= 0 && videoStarted) loadChapterVideo(activeIndex);
  }, { passive:true });

  reduceMotion.addEventListener?.('change', () => {
    if (reduceMotion.matches) {
      stage.pause();
      experience.classList.add('ss-motion-static');
    } else if (videoStarted && activeIndex >= 0) {
      loadChapterVideo(activeIndex);
    }
  });

  connection?.addEventListener?.('change', () => {
    if (constrainedConnection()) {
      stage.pause();
      experience.classList.add('ss-motion-static');
    } else if (videoStarted && activeIndex >= 0) {
      loadChapterVideo(activeIndex);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stage.pause();
    else if (videoStarted && activeIndex >= 0) loadChapterVideo(activeIndex);
  });

  // Start cinematic media only after the visitor engages; this keeps the poster
  // as the initial LCP image and avoids spending mobile data before interaction.
  window.addEventListener('wheel', startVideo, { once:true, passive:true });
  window.addEventListener('touchstart', startVideo, { once:true, passive:true });
  window.addEventListener('keydown', (event) => {
    if (['ArrowDown','PageDown',' ','Enter'].includes(event.key)) startVideo();
  }, { passive:true });
  experience.addEventListener('pointerdown', startVideo, { once:true });

  links.forEach((link) => link.addEventListener('click', (event) => {
    const target = experience.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    startVideo();
    target.scrollIntoView({ behavior:reduceMotion.matches ? 'auto' : 'smooth', block:'start' });
  }));

  setChapter(0);
  updateProgress();
  const startAfterPaint = () => {
    if (reduceMotion.matches || constrainedConnection()) return;
    if ('requestIdleCallback' in window) window.requestIdleCallback(startVideo, { timeout:1100 });
    else window.setTimeout(startVideo, 650);
  };
  if (document.visibilityState === 'visible') startAfterPaint();
  else document.addEventListener('visibilitychange', startAfterPaint, { once:true });
})();
