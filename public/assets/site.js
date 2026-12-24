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

// Scroll-scrubbed Shuttle Slicers sports film.
(() => {
  const experience = document.querySelector('.ss-cinematic-story');
  if (!experience) return;

  const stage = experience.querySelector('.ss-cinema-video');
  const stageFrame = experience.querySelector('.ss-cinematic-stage');
  const chapters = [...experience.querySelectorAll('[data-cinematic-chapter]')];
  const links = [...experience.querySelectorAll('[data-chapter-link]')];
  const number = experience.querySelector('.ss-chapter-number');
  const title = experience.querySelector('.ss-chapter-copy strong');
  const progress = experience.querySelector('.ss-cinema-progress span');
  if (!stage || !stageFrame || !chapters.length) return;

  const chapterNames = [
    'THE OPENING',
    'THE SPORTS',
    'THE TOURNAMENTS',
    'THE COMMUNITY',
    'THE MOMENTS',
    'THE RECORD',
    'THE NEXT CHAPTER',
  ];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 760px)');
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const constrainedConnection = () => Boolean(
    connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType),
  );

  let loadedSource = '';
  let duration = 18.625;
  let targetTime = 0;
  let activeChapter = -1;
  let scrollFrame = 0;
  let seekFrame = 0;
  let videoRequested = false;
  let storyVisible = true;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const setChapter = (index) => {
    if (index < 0 || index >= chapterNames.length || index === activeChapter) return;
    activeChapter = index;
    experience.dataset.activeChapter = String(index);
    if (number) number.textContent = String(index + 1).padStart(2, '0');
    if (title) title.textContent = chapterNames[index];
    links.forEach((link) => {
      const active = Number(link.dataset.chapterLink) === index;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
  };

  const getScrollProgress = () => {
    const rect = experience.getBoundingClientRect();
    const storyTop = window.scrollY + rect.top;
    const storyRange = Math.max(1, experience.offsetHeight - window.innerHeight);
    return clamp((window.scrollY - storyTop) / storyRange, 0, 1);
  };

  const scheduleSeek = () => {
    if (seekFrame || !videoRequested || !storyVisible) return;
    seekFrame = window.requestAnimationFrame(() => {
      seekFrame = 0;
      if (stage.seeking || stage.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
      const nextTime = clamp(targetTime, 0, Math.max(0, duration - 0.06));
      if (Math.abs(stage.currentTime - nextTime) > 0.035) {
        stage.pause();
        try {
          stage.currentTime = nextTime;
        } catch {
          // A later loaded/seeked event retries when the media timeline is ready.
        }
      }
    });
  };

  const updateTarget = () => {
    const progressValue = getScrollProgress();
    targetTime = progressValue * Math.max(0, duration - 0.08);
    if (progress) progress.style.transform = 'scaleX(' + progressValue + ')';
    scheduleSeek();
  };

  const loadFilm = () => {
    if (reducedMotion.matches || constrainedConnection()) return;
    if (document.visibilityState === 'hidden') return;

    const source = mobile.matches
      ? '/video/shuttle-story-scroll-mobile.mp4'
      : '/video/shuttle-story-scroll.mp4';
    if (videoRequested && source === loadedSource) {
      updateTarget();
      return;
    }

    videoRequested = true;
    loadedSource = source;
    experience.classList.remove('ss-motion-static', 'ss-video-fallback');
    stage.classList.remove('is-ready');
    stageFrame.classList.remove('is-ready');
    stage.preload = 'auto';
    stage.src = source;
    stage.load();
    updateTarget();
  };

  stage.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(stage.duration) && stage.duration > 0) duration = stage.duration;
    updateTarget();
  });

  stage.addEventListener('loadeddata', () => {
    stage.pause();
    stage.classList.add('is-ready');
    stageFrame.classList.add('is-ready');
    experience.classList.remove('ss-video-fallback');
    updateTarget();
  });

  stage.addEventListener('seeked', () => {
    if (Math.abs(stage.currentTime - targetTime) > 0.055) scheduleSeek();
  });

  stage.addEventListener('error', () => {
    stage.classList.remove('is-ready');
    stageFrame.classList.remove('is-ready');
    experience.classList.add('ss-video-fallback');
  });

  const chapterObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setChapter(Number(visible.target.dataset.cinematicChapter));
  }, { threshold: [0.12, 0.28, 0.45, 0.62], rootMargin: '-12% 0px -28% 0px' });
  chapters.forEach((chapter) => chapterObserver.observe(chapter));
  setChapter(0);

  const scrollObserver = new IntersectionObserver((entries) => {
    storyVisible = Boolean(entries[0]?.isIntersecting);
    if (storyVisible) updateTarget();
  }, { threshold: 0.01 });
  scrollObserver.observe(experience);

  const onScroll = () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      updateTarget();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  mobile.addEventListener?.('change', loadFilm);

  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') stage.pause();
    else updateTarget();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const onMotionChange = () => {
    if (reducedMotion.matches) {
      stage.pause();
      stage.classList.remove('is-ready');
      stageFrame.classList.remove('is-ready');
      experience.classList.add('ss-motion-static');
    } else {
      loadFilm();
    }
  };
  reducedMotion.addEventListener?.('change', onMotionChange);

  const onConnectionChange = () => {
    if (constrainedConnection()) {
      stage.pause();
      stage.classList.remove('is-ready');
      stageFrame.classList.remove('is-ready');
      experience.classList.add('ss-motion-static');
    } else {
      loadFilm();
    }
  };
  connection?.addEventListener?.('change', onConnectionChange);

  const startAfterPaint = () => {
    if (reducedMotion.matches || constrainedConnection()) return;
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(loadFilm, { timeout: 1300 });
    } else {
      window.setTimeout(loadFilm, 700);
    }
  };
  if (document.visibilityState === 'visible') startAfterPaint();
  else document.addEventListener('visibilitychange', startAfterPaint, { once: true });

  links.forEach((link) => link.addEventListener('click', (event) => {
    const target = experience.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    loadFilm();
    target.scrollIntoView({
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
      block: 'start',
    });
  }));

  updateTarget();
})();