import { readFile, rm, mkdir, copyFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });
const SITE_URL = 'https://shuttle-slicers-website.vercel.app';
const SITE_NAME = 'Shuttle Slicers';
const INSTAGRAM = 'https://www.instagram.com/shuttleslicers/';
const LINKEDIN = 'https://in.linkedin.com/company/shuttle-slicers';
const MOHIT_LINKEDIN = 'https://in.linkedin.com/in/18-mohit-chaudhari';
const EMAIL = 'shuttleslicers@gmail.com';
const PHONE = '+919377960498';

const events = JSON.parse(await readFile(path.join(ROOT, 'content/events.json'), 'utf8'));
const publicResultSnapshots = JSON.parse(await readFile(path.join(ROOT, 'content/results.json'), 'utf8'));
const now = new Date();
const endDateOf = (event) => new Date(`${event.endDate}T23:59:59+05:30`);
const isUpcoming = (event) => endDateOf(event) >= now;
const upcomingEvents = events.filter(isUpcoming).sort((a, b) => a.startDate.localeCompare(b.startDate));
const pastEvents = events.filter((event) => !isUpcoming(event)).sort((a, b) => b.startDate.localeCompare(a.startDate));
const publishedResults = events.filter((event) => event.resultsPublished && Array.isArray(event.results) && event.results.length);

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const safeUrl = (url = '') => (/^https:\/\//i.test(url) || /^\/assets\/[a-z0-9._/-]+$/i.test(url)) ? escapeHtml(url) : '#';
const datePart = (date) => new Date(`${date}T12:00:00+05:30`);
const fmtDate = (date) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(datePart(date));
const fmtShort = (date) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(datePart(date));
const dateRange = (event) => {
  if (event.startDate === event.endDate) return fmtDate(event.startDate);
  const start = datePart(event.startDate);
  const end = datePart(event.endDate);
  const day = (d) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', timeZone: 'Asia/Kolkata' }).format(d);
  const month = (d) => new Intl.DateTimeFormat('en-IN', { month: 'long', timeZone: 'Asia/Kolkata' }).format(d);
  const year = (d) => new Intl.DateTimeFormat('en-IN', { year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d);
  if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) return `${day(start)}–${day(end)} ${month(end)} ${year(end)}`;
  if (start.getFullYear() === end.getFullYear()) return `${day(start)} ${month(start)} – ${day(end)} ${month(end)} ${year(end)}`;
  return `${fmtDate(event.startDate)} – ${fmtDate(event.endDate)}`;
};
const dateParts = (date) => {
  const d = datePart(date);
  return {
    day: new Intl.DateTimeFormat('en-IN', { day: '2-digit', timeZone: 'Asia/Kolkata' }).format(d),
    month: new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone: 'Asia/Kolkata' }).format(d).toUpperCase(),
    year: new Intl.DateTimeFormat('en-IN', { year: 'numeric', timeZone: 'Asia/Kolkata' }).format(d)
  };
};
const eventHref = (event) => `/tournaments/${event.slug}/`;
const activeClass = (active, key) => active === key ? ' is-active' : '';

function icon(name, cls = '') {
  const paths = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    trophy: '<path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<path d="M7 3h3l2 5-2 2a15 15 0 0 0 4 4l2-2 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 5 5a2 2 0 0 1 2-2Z"/>',
    external: '<path d="M14 3h7v7m0-7-9 9"/><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6"/>',
    shuttle: '<path d="M12 2c-3 4.3-5.6 8.5-7 13 2.1 1.5 4.4 2.2 7 2.2s4.9-.7 7-2.2C17.6 10.5 15 6.3 12 2Z"/><path d="m6.5 15.5 3.3 6m9.7-6-3.3 6m-9.7-6 9.7 6"/>'
  };
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.arrow}</svg>`;
}

function header(active = '') {
  const links = [
    ['Home', '/', 'home'],
    ['Tournaments', '/tournaments/', 'tournaments'],
    ['Results', '/results/', 'results'],
    ['Event archive', '/events/', 'events'],
    ['Player network', '/#player-groups', 'groups'],
    ['About', '/about/', 'about'],
    ['Contact', '/contact/', 'contact']
  ];
  const nav = links.map(([label, href, key]) => `<a class="nav-link${activeClass(active, key)}" href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `
    <div class="topline"><div class="container topline-inner"><span>AHMEDABAD, GUJARAT · INDIA</span><span>INDEPENDENT · STUDENT-LED SPORTS INITIATIVE</span></div></div>
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="/" aria-label="Shuttle Slicers home">
          <img src="/assets/shuttle-slicers-logo.webp" alt="Shuttle Slicers logo" width="56" height="56" />
          <span class="brand-copy"><strong>SHUTTLE SLICERS</strong><small>SPORTS &amp; COMMUNITY</small></span>
        </a>
        <nav class="desktop-nav" aria-label="Main navigation">${nav}</nav>
        <a class="header-cta" href="/tournaments/">Find your next game ${icon('arrow')}</a>
        <details class="mobile-menu">
          <summary aria-label="Open navigation"><span></span><span></span><span></span></summary>
          <nav aria-label="Mobile navigation">${nav}<a class="mobile-cta" href="/tournaments/">Find your next game ${icon('arrow')}</a></nav>
        </details>
      </div>
    </header>`;
}
function footer() {
  return `
    <footer class="site-footer">
      <div class="container footer-main">
        <div class="footer-brand-block">
          <a class="brand brand-footer" href="/">
            <img src="/assets/shuttle-slicers-logo.webp" alt="Shuttle Slicers logo" width="56" height="56" />
            <span class="brand-copy"><strong>SHUTTLE SLICERS</strong><small>SPORTS &amp; COMMUNITY</small></span>
          </a>
          <p>Creating more ways to play, compete and grow through sport.</p>
          <span class="footer-location">AHMEDABAD, GUJARAT, INDIA</span>
        </div>
        <div class="footer-column"><span class="footer-label">PUBLIC INFORMATION</span><a href="/tournaments/">Tournaments</a><a href="/results/">Results &amp; standings</a><a href="/events/">Event archive</a><a href="/#player-groups">Player network</a><a href="/about/">About the initiative</a></div>
        <div class="footer-column"><span class="footer-label">CONTACT &amp; UPDATES</span><a href="/contact/">Contact information</a><a href="mailto:${EMAIL}">${EMAIL}</a><a href="tel:${PHONE}">+91 93779 60498</a><a href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer">Instagram ${icon('external')}</a><a href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">LinkedIn ${icon('external')}</a></div>
      </div>
      <div class="container footer-disclaimer">Shuttle Slicers is an independent, student-led sports initiative. This website is not a government portal or government department.</div>
      <div class="container footer-bottom"><span>© ${now.getFullYear()} Shuttle Slicers. All rights reserved.</span><span>Website project credit: <a href="${MOHIT_LINKEDIN}" target="_blank" rel="noopener noreferrer">Mohit Chaudhari ${icon('external')}</a></span></div>
    </footer>`;
}
function layout({ title, description, path: pagePath = '/', active = '', body, structuredData = null }) {
  const canonical = `${SITE_URL}${pagePath}`;
  const schema = structuredData ? `<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>` : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#fffdfa" />
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="robots" content="index,follow,max-image-preview:large" />
  <link rel="canonical" href="${canonical}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="apple-touch-icon" href="/assets/shuttle-slicers-logo.webp" />
  <link rel="preconnect" href="https://cdn2.allevents.in" crossorigin />
  <link rel="preconnect" href="https://cdn2.stayhappening.com" crossorigin />
  <link rel="stylesheet" href="/assets/site.css" />
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />
  <title>${escapeHtml(title)} | ${SITE_NAME}</title>
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${SITE_NAME}" />
  <meta property="og:title" content="${escapeHtml(title)} | ${SITE_NAME}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${SITE_URL}/assets/og-cover.svg" />
  <meta name="twitter:card" content="summary_large_image" />
  ${schema}
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  ${header(active)}
  <main id="main">${body}</main>
  ${footer()}
  <script src="/assets/site.js" defer></script>
</body>
</html>`;
}

function eventCard(event, { compact = false } = {}) {
  const date = dateRange(event);
  const badge = isUpcoming(event) ? '<span class="status status-upcoming">Upcoming</span>' : '<span class="status status-past">Completed</span>';
  return `<article class="event-card${compact ? ' event-card-compact' : ''}">
    <a class="event-card-image${event.imageFit === 'contain' ? ' event-card-image-contain' : ''}" href="${eventHref(event)}" aria-label="View ${escapeHtml(event.title)} details">
      <img src="${safeUrl(event.image)}" data-fallback="${safeUrl(event.fallbackImage || '/assets/fallback-event.svg')}" alt="${escapeHtml(event.imageAlt || event.title)}" loading="lazy" decoding="async" width="720" height="480" style="object-position:${escapeHtml(event.imagePosition || 'center')}" />
      <span class="image-tag">${escapeHtml(event.sport)}</span>
    </a>
    <div class="event-card-content">
      <div class="event-card-meta"><span>${escapeHtml(date)}</span>${badge}</div>
      <h3><a href="${eventHref(event)}">${escapeHtml(event.title)}</a></h3>
      <p>${escapeHtml(event.summary)}</p>
      <div class="event-card-location">${icon('pin')}<span>${escapeHtml(event.venue)}, ${escapeHtml(event.city)}</span></div>
      <a class="text-link" href="${eventHref(event)}">Event details ${icon('arrow')}</a>
    </div>
  </article>`;
}

function sectionHeading(eyebrow, title, copy = '', link = null) {
  return `<div class="section-heading"><div><span class="eyebrow">${escapeHtml(eyebrow)}</span><h2>${title}</h2>${copy ? `<p>${escapeHtml(copy)}</p>` : ''}</div>${link ? `<a class="text-link section-link" href="${link.href}">${escapeHtml(link.label)} ${icon('arrow')}</a>` : ''}</div>`;
}

function pageIntro(eyebrow, title, copy, extra = '') {
  return `<section class="page-intro container"><span class="eyebrow">${escapeHtml(eyebrow)}</span><h1>${title}</h1><p>${escapeHtml(copy)}</p>${extra}</section>`;
}

function resultsPanel(event) {
  if (event.resultsPublished && event.results?.length) {
    const rows = event.results.map((result) => `<tr><td>${escapeHtml(result.category)}</td><td>${escapeHtml(result.winner)}</td><td>${escapeHtml(result.runnerUp || '—')}</td><td>${escapeHtml(result.third || '—')}</td></tr>`).join('');
    return `<section class="result-panel" id="results"><div class="eyebrow">OFFICIAL RESULTS</div><h2>Final standings</h2><div class="table-wrap"><table><thead><tr><th>Category</th><th>Winner</th><th>Runner-up</th><th>Third place</th></tr></thead><tbody>${rows}</tbody></table></div>${event.resultSheetUrl ? `<a class="button button-outline" href="${safeUrl(event.resultSheetUrl)}" target="_blank" rel="noopener noreferrer">Download official result sheet ${icon('external')}</a>` : ''}</section>`;
  }
  return `<section class="result-panel result-panel-empty" id="results"><div class="result-icon">${icon('trophy')}</div><div><div class="eyebrow">RESULTS & STANDINGS</div><h2>Official results are not published here yet.</h2><p>We only publish winners and scores after the organising team has confirmed them. This event's result sheet has not been verified for online publication.</p><a class="text-link" href="mailto:${EMAIL}?subject=${encodeURIComponent(`Official results — ${event.title}`)}">Ask about this event's results ${icon('arrow')}</a></div></section>`;
}

// HOME
const featured = upcomingEvents[0] || null;
const featuredDate = featured ? dateParts(featured.startDate) : null;
const homePast = pastEvents.slice(0, 3);
const homeUpcoming = upcomingEvents.slice(0, 2);
const homeBody = `
  <section class="home-hero container" aria-labelledby="home-title">
    <div class="hero-copy">
      <span class="eyebrow"><span class="eyebrow-dot"></span> SHUTTLE SLICERS · AHMEDABAD, INDIA</span>
      <h1 id="home-title">YOUR GAME.<br/><em>YOUR PEOPLE.</em></h1>
      <p>An independent, student-led sports initiative bringing players together through tournaments, shared experiences and a stronger sporting community.</p>
      <div class="hero-actions"><a class="button button-primary" href="/tournaments/">Explore tournaments ${icon('arrow')}</a><a class="button button-outline" href="/about/">Get to know us</a></div>
      <div class="hero-proofline"><span class="hero-proofline-mark">${icon('shuttle')}</span><span><strong>More than match day.</strong><small>Sport · people · community</small></span></div>
      <div class="hero-footnote"><span class="footnote-line"></span><span>INDEPENDENT · STUDENT-LED · MULTI-SPORT</span></div>
    </div>
    <div class="hero-visual hero-community-visual">
      <img class="hero-community-photo" src="https://cdn2.allevents.in/thumbs/thumb692a73433d5dd.jpg" data-fallback="/assets/fallback-community.svg" alt="Shuttle Slicers team members in their official black and white jerseys" width="900" height="1100" fetchpriority="high" decoding="async"/>
      <div class="hero-photo-topline"><span>THE SHUTTLE SLICERS COMMUNITY</span><span>01 / 03</span></div>
      <span class="hero-photo-index" aria-hidden="true">01</span>
      <div class="hero-photo-caption"><img src="/assets/shuttle-slicers-logo.webp" alt="" width="64" height="64"/><span><small>SPORTS &amp; COMMUNITY</small><strong>One community.<br/>Many ways to play.</strong></span></div>
      <span class="hero-photo-side-label" aria-hidden="true">AHMEDABAD · GUJARAT · INDIA</span>
    </div>
  </section>

  <section class="sport-playground-section" aria-labelledby="sport-playground-title">
    <div class="container sport-playground-inner">
      <div class="sport-playground-copy">
        <span class="eyebrow">MORE THAN ONE GAME</span>
        <h2 id="sport-playground-title">Pick your game.<br/><em>Find your rhythm.</em></h2>
        <p>Every sport has its own pace, focus and feeling. Choose one to bring its little moment to life.</p>
        <div class="sport-playground-note"><strong>Four featured activities</strong><span>Part of a wider player network across Shuttle Slicers.</span></div>
        <a class="text-link" href="/about/">Explore the community ${icon('arrow')}</a>
      </div>
      <div class="sport-playground-widget" data-sport-visual data-active-sport="badminton">
      <div class="sport-visual-head">
        <span>LIVE 3D PLAYGROUND</span>
        <div class="sport-visual-head-actions">
          <span class="sport-visual-index" data-sport-index>01 / 04</span>
          <button type="button" class="sport-3d-reset" data-3d-reset aria-label="Reset 3D view">Reset view ↺</button>
        </div>
      </div>
      <div class="sport-visual-stage">
        <div class="sport-visual-orbit sport-visual-orbit-one"></div><div class="sport-visual-orbit sport-visual-orbit-two"></div>
        <svg class="sport-artwork" viewBox="0 0 640 430" role="img" aria-labelledby="sport-art-title sport-art-description">
          <title id="sport-art-title">Interactive Shuttle Slicers sports illustration</title>
          <desc id="sport-art-description">Choose badminton, table tennis, chess or athletics to change the animated sports illustration.</desc>
          <defs>
            <radialGradient id="sport-halo" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#fffdf9"/><stop offset="100%" stop-color="#f4eadb" stop-opacity=".25"/></radialGradient>
            <linearGradient id="court-fill" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbf2e4"/><stop offset="1" stop-color="#ead7bd"/></linearGradient>
            <linearGradient id="sport-red" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#dc735c"/><stop offset="1" stop-color="#a83f3d"/></linearGradient>
            <pattern id="sport-dot-pattern" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="#c9bba6" opacity=".55"/></pattern>
            <pattern id="chess-board-pattern" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#f8f0e5"/><rect width="28" height="28" fill="#d9c4a4"/><rect x="28" y="28" width="28" height="28" fill="#d9c4a4"/></pattern>
            <filter id="sport-shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="9"/><feOffset dy="8"/><feComponentTransfer><feFuncA type="linear" slope=".16"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <circle cx="320" cy="211" r="188" fill="url(#sport-halo)"/>
          <circle cx="320" cy="211" r="181" fill="url(#sport-dot-pattern)" opacity=".6"/>
          <g data-sport-art="badminton" class="sport-art-scene is-active">
            <ellipse cx="321" cy="348" rx="234" ry="25" fill="#c8b69b" opacity=".2"/>
            <path d="M156 91 484 91 563 337 77 337Z" fill="url(#court-fill)" stroke="#c9ad85" stroke-width="2" filter="url(#sport-shadow)"/>
            <path d="M320 92 320 337M122 188 518 188M100 263 540 263M230 91 209 337M410 91 431 337" fill="none" stroke="#fffdf9" stroke-width="2.5" opacity=".9"/>
            <path d="M156 91 484 91M77 337 563 337" fill="none" stroke="#b48c62" stroke-width="2"/>
            <path d="M142 222 498 222" stroke="#9b7650" stroke-width="4" stroke-linecap="round"/>
            <path d="M142 222 498 222" stroke="#fffaf1" stroke-width="1.5" stroke-dasharray="4 5"/>
            <path d="M149 204 149 238M491 204 491 238" stroke="#8f6a48" stroke-width="4" stroke-linecap="round"/>
            <path d="M164 245C226 129 358 77 466 139" fill="none" stroke="#a83f3d" stroke-width="2.5" stroke-dasharray="6 8" stroke-linecap="round" opacity=".8"/>
            <circle cx="164" cy="245" r="5" fill="#e1b45e"/>
            <g class="sport-shuttle-flight" transform="translate(466 139)">
              <path d="M0 0 15 25 0 18 -15 25Z" fill="#fffdf9" stroke="#b58c5d" stroke-width="1.5"/>
              <path d="M-15 25 0 18 15 25M-10 24 -5 39M0 19 0 40M10 24 5 39" fill="none" stroke="#a83f3d" stroke-width="2" stroke-linecap="round"/>
              <path d="M-8 39Q0 45 8 39" fill="none" stroke="#a83f3d" stroke-width="2"/>
            </g>
            <g transform="translate(124 282) rotate(-27)" opacity=".95">
              <ellipse cx="0" cy="-34" rx="23" ry="34" fill="none" stroke="#a83f3d" stroke-width="5"/>
              <path d="M0 0V59" stroke="#a83f3d" stroke-width="6" stroke-linecap="round"/>
              <path d="M-7 48H7" stroke="#d7a66d" stroke-width="7" stroke-linecap="round"/>
              <path d="M-15 -55 15 -13M15 -55 -15 -13M-20 -42 20 -25M-22 -27 22 -42" stroke="#d8b994" stroke-width="1.5"/>
            </g>
            <circle cx="510" cy="113" r="6" fill="#e1b45e"/>
          </g>
          <g data-sport-art="table-tennis" class="sport-art-scene">
            <ellipse cx="319" cy="343" rx="235" ry="24" fill="#c8b69b" opacity=".2"/>
            <path d="M119 159 488 159 558 288 62 288Z" fill="#c7d8c4" stroke="#8b9b7c" stroke-width="3" filter="url(#sport-shadow)"/>
            <path d="M119 159 62 288M488 159 558 288M303 159 320 288M119 159 488 159M62 288 558 288" fill="none" stroke="#fffdf9" stroke-width="3"/>
            <path d="M136 224 507 224" stroke="#8b9b7c" stroke-width="5"/>
            <path d="M136 219 507 219" stroke="#fffdf9" stroke-width="2" stroke-dasharray="5 5"/>
            <path d="M136 224 136 242M507 224 507 242" stroke="#8b9b7c" stroke-width="3"/>
            <path d="M150 222C241 116 371 111 469 173" fill="none" stroke="#a83f3d" stroke-width="2.5" stroke-dasharray="6 8" stroke-linecap="round"/>
            <g transform="translate(468 173)" class="sport-table-ball"><circle r="13" fill="#fffdf9" stroke="#d5a56b" stroke-width="2"/><path d="M-7 -7Q4 -3 8 7" fill="none" stroke="#e1b45e" stroke-width="1.6"/></g>
            <g transform="translate(124 153) rotate(-28)">
              <ellipse cx="0" cy="-25" rx="26" ry="34" fill="url(#sport-red)" stroke="#fffdf9" stroke-width="3"/>
              <path d="M0 6V66" stroke="#b17d4d" stroke-width="10" stroke-linecap="round"/>
              <path d="M-13 -41 13 -8M13 -41 -13 -8M-20 -22 20 -22" stroke="#f5d7bb" stroke-width="1.5" opacity=".9"/>
            </g>
            <g transform="translate(510 295) rotate(24)">
              <ellipse cx="0" cy="-22" rx="23" ry="31" fill="#e3b866" stroke="#fffdf9" stroke-width="3"/>
              <path d="M0 7V54" stroke="#97704a" stroke-width="9" stroke-linecap="round"/>
            </g>
          </g>
          <g data-sport-art="chess" class="sport-art-scene">
            <ellipse cx="322" cy="354" rx="217" ry="22" fill="#c8b69b" opacity=".2"/>
            <path d="M320 83 531 179 320 350 109 179Z" fill="#d7c4a7" stroke="#b69a76" stroke-width="3" filter="url(#sport-shadow)"/>
            <path d="M320 105 501 185 320 329 139 185Z" fill="url(#chess-board-pattern)" stroke="#fffaf3" stroke-width="2"/>
            <path d="M320 105V329M139 185 501 185M230 145 410 265M410 145 230 265" stroke="#fffdf9" stroke-width="1.5" opacity=".45"/>
            <g transform="translate(339 85)" filter="url(#sport-shadow)">
              <path d="M-30 153 31 153 24 137 12 127 20 106 7 89 20 70 13 53 -8 45 -2 23 -18 4 -42 15 -46 39 -34 57 -50 82 -44 109 -27 126 -32 139Z" fill="#fffaf1" stroke="#a77a48" stroke-width="3" stroke-linejoin="round"/>
              <path d="M-19 14 -9 26 -20 31M-42 63 -25 57 -19 72 -35 83Z" fill="#e1b45e"/>
              <path d="M-25 153H35" stroke="#a83f3d" stroke-width="7" stroke-linecap="round"/>
            </g>
            <circle cx="175" cy="193" r="7" fill="#a83f3d"/><circle cx="462" cy="236" r="6" fill="#e1b45e"/>
            <path d="M105 108Q225 25 372 53" fill="none" stroke="#a83f3d" stroke-width="2.5" stroke-dasharray="5 8" stroke-linecap="round" opacity=".55"/>
          </g>
          <g data-sport-art="athletics" class="sport-art-scene">
            <ellipse cx="320" cy="344" rx="236" ry="23" fill="#c8b69b" opacity=".18"/>
            <ellipse cx="320" cy="218" rx="225" ry="124" fill="#f3e2cb" stroke="#c7a77e" stroke-width="3" filter="url(#sport-shadow)"/>
            <ellipse cx="320" cy="218" rx="188" ry="98" fill="none" stroke="#fffdf9" stroke-width="3"/>
            <ellipse cx="320" cy="218" rx="151" ry="72" fill="none" stroke="#fffdf9" stroke-width="3"/>
            <ellipse cx="320" cy="218" rx="114" ry="47" fill="none" stroke="#fffdf9" stroke-width="3"/>
            <path d="M95 218H545" stroke="#a83f3d" stroke-width="2" stroke-dasharray="7 8" opacity=".6"/>
            <path d="M320 95V341" stroke="#a83f3d" stroke-width="2" stroke-dasharray="7 8" opacity=".35"/>
            <g class="sport-runner" transform="translate(328 214)" stroke="#a83f3d" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none">
              <circle cx="1" cy="-61" r="15" fill="#e1b45e" stroke="#a83f3d" stroke-width="4"/>
              <path d="M-4 -43 17 -4 1 25M10 -29 -26 -10M13 -28 43 -48M2 22 -31 58M3 22 40 49"/>
              <path d="M-1 -35 27 -17" stroke="#d99a6b" stroke-width="8"/>
            </g>
            <circle cx="500" cy="122" r="7" fill="#e1b45e"/><circle cx="129" cy="302" r="5" fill="#a83f3d"/>
          </g>
        </svg>
        <div class="sport-visual-overlay"><span class="sport-visual-kicker">INTERACTIVE 3D · DRAG TO ORBIT</span><strong data-sport-title>Badminton</strong><span data-sport-description>Fast footwork. Sharp timing.</span></div>
      </div>
      <div class="sport-visual-controls" role="group" aria-label="Choose a sport to animate the illustration">
        <button type="button" class="sport-choice is-active" data-sport-select="badminton" aria-pressed="true">Badminton</button>
        <button type="button" class="sport-choice" data-sport-select="table-tennis" aria-pressed="false">Table tennis</button>
        <button type="button" class="sport-choice" data-sport-select="chess" aria-pressed="false">Chess</button>
        <button type="button" class="sport-choice" data-sport-select="athletics" aria-pressed="false">Athletics</button>
      </div>
    </div>
    </div>
  </section>


  ${!featured ? `<section class="public-notice-section"><div class="container notice-board"><div class="notice-board-copy"><span class="eyebrow">PUBLIC INFORMATION</span><h2>No upcoming tournaments are listed at present.</h2><p>New event details will be published here after dates and registration information are confirmed by the organising team.</p></div><div class="notice-board-actions"><a class="button button-primary" href="/events/">Browse the event archive ${icon('arrow')}</a><a class="text-link" href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer">Follow event announcements ${icon('external')}</a></div></div></section>` : ''}
  ${featured ? `<section class="feature-event-section"><div class="container">${sectionHeading('NEXT ON THE CALENDAR', 'Your next game starts here.', 'Upcoming events, with the details you need before you show up.', { href: '/tournaments/', label: 'All tournaments' })}
    <article class="feature-event-card">
      <div class="feature-event-image${featured.imageFit === 'contain' ? ' feature-event-image-contain' : ''}"><img src="${safeUrl(featured.image)}" data-fallback="${safeUrl(featured.fallbackImage || '/assets/fallback-event.svg')}" alt="${escapeHtml(featured.imageAlt)}" width="900" height="600" loading="lazy" decoding="async"/><span class="feature-image-label">FEATURED EVENT</span></div>
      <div class="feature-event-copy"><div class="feature-topline"><span class="status status-upcoming">UPCOMING TOURNAMENT</span><span class="feature-sport">${escapeHtml(featured.sport)}</span></div>
        <h3>${escapeHtml(featured.title)}</h3><p>${escapeHtml(featured.summary)}</p>
        <div class="feature-event-facts"><div><span>${icon('calendar')} DATE</span><strong>${escapeHtml(dateRange(featured))}</strong></div><div><span>${icon('pin')} VENUE</span><strong>${escapeHtml(featured.venue)}</strong></div>${featured.prizePool ? `<div><span>${icon('trophy')} PRIZE POOL</span><strong>${escapeHtml(featured.prizePool)}</strong></div>` : ''}${featured.timings ? `<div><span>${icon('calendar')} TIMINGS</span><strong>${escapeHtml(featured.timings)}</strong></div>` : ''}</div>
        <a class="button button-primary" href="${eventHref(featured)}">View tournament details ${icon('arrow')}</a>
      </div>
      <div class="feature-date"><span>${featuredDate.day}</span><strong>${featuredDate.month}</strong><small>${featuredDate.year}</small></div>
    </article></div></section>` : ''}

  ${homeUpcoming.length ? `<section class="home-calendar container">${sectionHeading('THE CALENDAR', 'Find your next competition.', 'Every event, with its date, venue, categories and registration information.')}
    <div class="event-grid">${homeUpcoming.map((event) => eventCard(event)).join('')}</div>
  </section>` : ''}

  <section class="player-groups-section" id="player-groups"><div class="container player-groups-inner">
    <div class="player-groups-copy"><span class="eyebrow">OFFICIAL PLAYER NETWORK</span><h2>Find your <em>people.</em></h2><p>The original Shuttle Slicers website lists eight dedicated sports groups, one official community and direct WhatsApp access. Ask the team for the right group link for your sport.</p><a class="button button-primary" href="https://wa.me/919377960498?text=Hello%20Shuttle%20Slicers%2C%20please%20share%20the%20official%20player%20group%20links." target="_blank" rel="noopener noreferrer">Ask for player group links ${icon('external')}</a></div>
    <div class="player-group-stats"><article><strong>08</strong><span>DEDICATED SPORTS GROUPS</span></article><article><strong>01</strong><span>OFFICIAL COMMUNITY</span></article><article><strong>Direct</strong><span>WHATSAPP ACCESS</span></article><div class="player-sports"><span>SPORTS & ACTIVITIES</span><p>Badminton · Table Tennis · Chess · Athletics · Football · Cricket · Pickleball · Community Fitness</p></div></div>
  </div></section>

  <section class="community-media container">${sectionHeading('THE PEOPLE BEHIND THE GAME', 'More than match day.', 'A look at the players and community sessions behind Shuttle Slicers.', { href: INSTAGRAM, label: 'Photos & Reels on Instagram' })}
    <div class="community-media-grid"><figure class="community-photo community-photo-main"><img src="https://cdn2.allevents.in/thumbs/thumb692a73433d5dd.jpg" data-fallback="/assets/fallback-community.svg" alt="Shuttle Slicers team members in official black and white jerseys" loading="lazy" decoding="async" width="512" height="512"/><figcaption><span>THE TEAM</span><strong>One community, many games.</strong></figcaption></figure><figure class="community-photo"><img src="https://cdn2.allevents.in/thumbs/thumb6925a67210efa.jpg" data-fallback="/assets/fallback-community.svg" alt="Shuttle Slicers players gathered around a table-tennis table" loading="lazy" decoding="async" width="512" height="512"/><figcaption><span>TABLE TENNIS COMMUNITY</span><strong>Practice. Play. Improve.</strong></figcaption></figure><div class="community-media-note"><span class="eyebrow">FOLLOW THE JOURNEY</span><h3>See the moments between the matches.</h3><p>Event photographs, announcements and short-form videos are shared on the official Instagram account.</p><a class="text-link" href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer">Visit @shuttleslicers ${icon('external')}</a><a class="text-link" href="https://www.instagram.com/shuttleslicers/reels/" target="_blank" rel="noopener noreferrer">Watch event Reels ${icon('external')}</a></div></div>
  </section>

  <section class="proof-of-work-section" id="organisation-record"><div class="container">
    <div class="proof-heading"><div><span class="eyebrow">REAL EVENTS · REAL WORK</span><h2>Credibility comes from <em>showing the work.</em></h2><p>Selected public milestones from Shuttle Slicers events and community activity.</p></div><a class="text-link" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">Organisation updates ${icon('external')}</a></div>
    <div class="proof-stats"><article><strong>300<span>+</span></strong><small>REGISTRATIONS</small><p>Kuikma Badminton Cup 2026</p></article><article><strong>14</strong><small>DAYS FROM IDEA TO 300+ REGISTRATIONS</small><p>From initial idea to 300+ registrations</p></article><article><strong>2</strong><small>DAYS OF COMPETITION</small><p>15–16 August 2026</p></article><article><strong>₹30K</strong><small>PRIZE POOL</small><p>Across the badminton cup</p></article></div>
    <div class="proof-footnote"><div><b>Event officiating</b><span>Shri P. Satyanarayana (Chief Referee) and Panna Chavda (Deputy Referee), both from Gujarat Badminton Association.</span></div><div><b>Event support</b><span>Decathlon Sports India supported the cup with feather shuttles.</span></div><div><b>Public event listing</b><span>Table Tennis Tournament 5.0 is listed on MY Bharat.</span></div></div>
    <div class="proof-links"><a href="https://in.linkedin.com/company/shuttle-slicers" target="_blank" rel="noopener noreferrer">Read Shuttle Slicers’ event recap ${icon('external')}</a><a href="https://cdn2.stayhappening.com/thumbs/thumb6a7c4f6201f59.jpg" target="_blank" rel="noopener noreferrer">View the Kuikma Cup poster ${icon('external')}</a><a href="https://mybharat.gov.in/pages/health_and_fitness_detail?event_name=Table-Tennis-Tournament-5.0&key=731237757731" target="_blank" rel="noopener noreferrer">View MY Bharat listing ${icon('external')}</a></div>
  </div></section>

  <section class="home-archive container">${sectionHeading('FROM THE ARCHIVE', 'The games that brought us here.', 'A look back at recent tournaments and the sporting moments around them.', { href: '/events/', label: 'Explore past events' })}
    ${homePast.length ? `<div class="event-grid event-grid-three">${homePast.map((event) => eventCard(event, { compact: true })).join('')}</div>` : `<div class="empty-card">Past events will appear here.</div>`}
  </section>

  <section class="results-banner"><div class="container results-banner-inner"><div><span class="eyebrow">EVERY RESULT COUNTS</span><h2>Good competition deserves a <em>clear record.</em></h2><p>Find published standings, winners and official result sheets in one place.</p></div><a class="button button-light" href="/results/">Explore results ${icon('arrow')}</a></div></section>
`;

const homeSchema = {
  '@context': 'https://schema.org', '@type': 'SportsOrganization', name: SITE_NAME,
  url: SITE_URL, email: EMAIL, telephone: '+91-93779-60498',
  address: { '@type': 'PostalAddress', addressLocality: 'Ahmedabad', addressRegion: 'Gujarat', addressCountry: 'IN' },
  sameAs: [INSTAGRAM, LINKEDIN]
};
await writePage('/', layout({ title: 'Sports, tournaments & community in Ahmedabad', description: 'Discover upcoming Shuttle Slicers tournaments, event details, past events and published results in Ahmedabad.', path: '/', active: 'home', body: homeBody, structuredData: homeSchema }));

// TOURNAMENT INDEX
const tournamentsBody = `${pageIntro('TOURNAMENTS · WHAT’S ON', 'Find your next <em>game.</em>', 'See what is coming up, where it is happening and what you need to know before you compete.')}
  <section class="container listing-section"><div class="listing-header"><div><span class="eyebrow">UP NEXT</span><h2>Upcoming tournaments</h2></div><span class="listing-count">${upcomingEvents.length.toString().padStart(2, '0')} LISTED</span></div>
  ${upcomingEvents.length ? `<div class="event-grid">${upcomingEvents.map((event) => eventCard(event)).join('')}</div>` : `<div class="empty-card"><h3>No upcoming tournaments announced.</h3><p>New dates will be listed here once confirmed by the organising team.</p><a class="text-link" href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer">Follow announcements on Instagram ${icon('external')}</a></div>`}
  </section>
  <section class="container listing-section listing-section-past"><div class="listing-header"><div><span class="eyebrow">RECENTLY COMPLETED</span><h2>Previous tournaments</h2></div><a class="text-link" href="/events/">Full event archive ${icon('arrow')}</a></div>
  ${pastEvents.length ? `<div class="event-grid">${pastEvents.map((event) => eventCard(event)).join('')}</div>` : `<div class="empty-card">Completed events will appear here.</div>`}</section>`;
await writePage('/tournaments/', layout({ title: 'Tournaments', description: 'Upcoming and completed Shuttle Slicers sports tournaments in Ahmedabad. View dates, venues, categories and registration details.', path: '/tournaments/', active: 'tournaments', body: tournamentsBody }));

// EVENT DETAILS
for (const event of events) {
  const upcoming = isUpcoming(event);
  const status = upcoming ? '<span class="status status-upcoming">UPCOMING</span>' : '<span class="status status-past">COMPLETED</span>';
  const categories = event.categories?.length ? `<div class="detail-block"><span class="eyebrow">CATEGORIES</span><ul class="category-list">${event.categories.map((category) => `<li>${escapeHtml(category)}</li>`).join('')}</ul></div>` : '';
  const fees = event.entryFees?.length ? `<div class="detail-block"><span class="eyebrow">ENTRY FEES</span><div class="fee-list">${event.entryFees.map((fee) => `<div><span>${escapeHtml(fee.label)}</span><strong>${escapeHtml(fee.value)}</strong></div>`).join('')}</div></div>` : '';
  const facts = [
    ['DATE', dateRange(event), 'calendar'],
    ['VENUE', event.venue, 'pin'],
    ...(event.timings ? [['TIMINGS', event.timings, 'calendar']] : []),
    ...(event.prizePool ? [['PRIZE POOL', event.prizePool, 'trophy']] : []),
    ...(event.format ? [['FORMAT', event.format, 'calendar']] : [])
  ];
  const detailsBody = `<section class="detail-hero container"><div class="detail-hero-copy"><a class="back-link" href="/tournaments/">${icon('arrow')} All tournaments</a><div class="detail-tags">${status}<span class="sport-tag">${escapeHtml(event.sport)}</span></div><h1>${escapeHtml(event.title)}</h1><p>${escapeHtml(event.summary)}</p><div class="detail-location">${icon('pin')}<span>${escapeHtml(event.venue)} · ${escapeHtml(event.city)}</span></div></div><div class="detail-hero-image${event.imageFit === 'contain' ? ' detail-hero-image-contain' : ''}"><img src="${safeUrl(event.image)}" data-fallback="${safeUrl(event.fallbackImage || '/assets/fallback-event.svg')}" alt="${escapeHtml(event.imageAlt || event.title)}" width="1000" height="720" decoding="async"/></div></section>
  <section class="container detail-content"><div class="detail-main"><div class="detail-intro"><span class="eyebrow">ABOUT THIS EVENT</span><h2>Competition, community and the love of the game.</h2><p>${escapeHtml(event.description)}</p></div>
  ${categories}${fees}
  ${event.posterUrl ? `<div class="event-resource-link"><div><span class="eyebrow">EVENT RESOURCE</span><strong>${escapeHtml(event.resourceLabel || 'Official event poster')}</strong></div><a class="text-link" href="${safeUrl(event.posterUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(event.resourceLinkLabel || 'Open event resource')} ${icon('external')}</a></div>` : ''}
  ${event.sources?.length ? `<div class="event-source-link"><span class="eyebrow">SOURCE & FURTHER DETAILS</span><a class="text-link" href="${safeUrl(event.sources[0])}" target="_blank" rel="noopener noreferrer">View public event listing ${icon('external')}</a></div>` : ''}
  ${event.certificateNote ? `<div class="note-card"><span class="note-mark">✳</span><p>${escapeHtml(event.certificateNote)}</p></div>` : ''}
  ${resultsPanel(event)}
  </div><aside class="detail-sidebar"><div class="sidebar-card"><span class="eyebrow">EVENT AT A GLANCE</span>${facts.map(([label, value, iconName]) => `<div class="sidebar-fact"><span>${icon(iconName)} ${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`).join('')}${event.partner ? `<div class="sidebar-fact"><span>ORGANISED WITH</span><strong>${escapeHtml(event.partner)}</strong></div>` : ''}${event.specialGuest ? `<div class="sidebar-fact"><span>SPECIAL PRESENCE</span><strong>${escapeHtml(event.specialGuest)}</strong></div>` : ''}
  ${event.address ? `<div class="sidebar-fact"><span>${icon('pin')} ADDRESS</span><strong>${escapeHtml(event.address)}</strong></div>` : ''}
  ${upcoming && event.registrationUrl ? `<a class="button button-primary button-full" href="${safeUrl(event.registrationUrl)}" target="_blank" rel="noopener noreferrer">Registration form ${icon('external')}</a>` : ''}
  ${upcoming && event.volunteerUrl ? `<a class="sidebar-secondary-link" href="${safeUrl(event.volunteerUrl)}" target="_blank" rel="noopener noreferrer">Volunteer for this event ${icon('external')}</a>` : ''}
  </div>${event.contactPhone || event.contactEmail ? `<div class="sidebar-contact"><span class="eyebrow">EVENT ENQUIRIES</span>${event.contactName ? `<strong>${escapeHtml(event.contactName)}</strong>` : ''}${event.contactPhone ? `<a href="tel:${PHONE}">${escapeHtml(event.contactPhone)}</a>` : ''}${event.contactEmail ? `<a href="mailto:${escapeHtml(event.contactEmail)}">${escapeHtml(event.contactEmail)}</a>` : ''}</div>` : ''}</aside></section>
  <section class="container detail-next"><span class="eyebrow">KEEP EXPLORING</span><a href="/events/">Browse the event archive ${icon('arrow')}</a><a href="/results/">View published results ${icon('arrow')}</a></section>`;
  const eventSchema = {
    '@context': 'https://schema.org', '@type': 'SportsEvent', name: event.title,
    description: event.summary, startDate: event.startDate,
    endDate: event.endDate,
    eventStatus: upcoming ? 'https://schema.org/EventScheduled' : 'https://schema.org/EventCompleted',
    location: { '@type': 'Place', name: event.venue, address: { '@type': 'PostalAddress', streetAddress: event.address || event.venue, addressLocality: event.city, addressRegion: 'Gujarat', addressCountry: 'IN' } },
    organizer: { '@type': 'SportsOrganization', name: SITE_NAME, url: SITE_URL },
    url: `${SITE_URL}${eventHref(event)}`
  };
  await writePage(eventHref(event), layout({ title: event.title, description: `${event.summary} Date: ${dateRange(event)}. Venue: ${event.venue}, Ahmedabad.`, path: eventHref(event), active: 'tournaments', body: detailsBody, structuredData: eventSchema }));
}

// PAST EVENTS ARCHIVE
const archiveBody = `${pageIntro('THE ARCHIVE', 'Every game leaves <em>a story.</em>', 'Browse previous Shuttle Slicers tournaments, event details and the records available for each one.')}
  <section class="container listing-section"><div class="listing-header"><div><span class="eyebrow">EVENT HISTORY</span><h2>Past tournaments</h2></div><span class="listing-count">${pastEvents.length.toString().padStart(2, '0')} EVENTS</span></div>
  <div class="event-grid">${pastEvents.map((event) => eventCard(event)).join('')}</div>
  <div class="archive-note"><span class="eyebrow">ABOUT THE ARCHIVE</span><p>This archive includes events for which public event information could be verified. It is not yet a complete record of every Shuttle Slicers activity.</p></div></section>`;
await writePage('/events/', layout({ title: 'Past events archive', description: 'Explore previous Shuttle Slicers sports events and tournaments, including badminton, table tennis and chess in Ahmedabad.', path: '/events/', active: 'events', body: archiveBody }));

// RESULTS ARCHIVE
const resultRows = publishedResults.map((event) => `<article class="published-result-card"><div><span class="eyebrow">${escapeHtml(event.sport)} · ${escapeHtml(dateRange(event))}</span><h3>${escapeHtml(event.title)}</h3><p>${escapeHtml(event.results.length)} categories with verified standings.</p></div><a class="text-link" href="${eventHref(event)}#results">View official results ${icon('arrow')}</a></article>`).join('');
const resultPending = pastEvents.filter((event) => !event.resultsPublished);
const resultsBody = `${pageIntro('RESULTS & STANDINGS', 'The score tells part <em>of the story.</em>', 'A growing record of tournament results, category standings and achievements from the Shuttle Slicers community.')}
  <section class="container results-page-section"><div class="results-intro-note"><div class="result-icon">${icon('trophy')}</div><div><span class="eyebrow">OFFICIAL RECORDS ONLY</span><h2>Verified results, clearly published.</h2><p>We want every result to be accurate and traceable. Winners, runner-ups and scores are published only after confirmation by the event organisers.</p></div></div>
  ${publicResultSnapshots.length ? `<div class="published-results"><div class="listing-header"><div><span class="eyebrow">PUBLISHED SCOREBOARD</span><h2>Results shared by Shuttle Slicers</h2></div><span class="listing-count">${publicResultSnapshots.length.toString().padStart(2, '0')} PUBLIC RECORD</span></div>${publicResultSnapshots.map((snapshot) => `<article class="result-snapshot-card"><div class="result-snapshot-copy"><span class="eyebrow">${escapeHtml(snapshot.sport)} · ${escapeHtml(snapshot.displayDate)}</span><h3>${escapeHtml(snapshot.title)}</h3><p>${escapeHtml(snapshot.summary)}</p><div class="result-podium">${snapshot.placements.map((placement) => `<div><span>${escapeHtml(placement.place)}</span><strong>${escapeHtml(placement.name)}</strong><b>${escapeHtml(placement.score)}</b></div>`).join('')}</div><p class="result-snapshot-note">${escapeHtml(snapshot.publicationNote)}</p><a class="text-link" href="${safeUrl(snapshot.sourceUrl)}" target="_blank" rel="noopener noreferrer">View original event gallery ${icon('external')}</a></div><a class="result-snapshot-image" href="${safeUrl(snapshot.sourceUrl)}" target="_blank" rel="noopener noreferrer"><img src="${safeUrl(snapshot.image)}" data-fallback="${safeUrl(snapshot.fallbackImage || '/assets/scoreboard-nov-2025.svg')}" alt="${escapeHtml(snapshot.imageAlt)}" loading="lazy" decoding="async" width="1000" height="740" /></a></article>`).join('')}</div>` : ''}
  ${publishedResults.length ? `<div class="published-results"><div class="listing-header"><h2>Published result sheets</h2><span class="listing-count">${publishedResults.length.toString().padStart(2, '0')} PUBLISHED</span></div>${resultRows}</div>` : `<div class="results-empty"><span class="eyebrow">OFFICIAL RESULT SHEETS</span><h2>Full category-wise result sheets are still being collected.</h2><p>One public scoreboard graphic is reproduced above. For the remaining past events, category-wise final standings could not yet be verified from an official result sheet. We will publish those names and scores once the organisers confirm them.</p><a class="button button-outline" href="mailto:${EMAIL}?subject=${encodeURIComponent('Shuttle Slicers — official tournament results')}">Share an official result sheet ${icon('arrow')}</a></div>`}
  <div class="result-archive-list"><div class="listing-header"><div><span class="eyebrow">EVENTS IN THE ARCHIVE</span><h2>Results coverage</h2></div></div>${resultPending.map((event) => `<div class="result-archive-row"><div><span class="eyebrow">${escapeHtml(event.sport)} · ${escapeHtml(fmtShort(event.startDate))}</span><strong>${escapeHtml(event.title)}</strong></div><span class="result-state">Awaiting verified result sheet</span><a href="${eventHref(event)}#results" aria-label="View ${escapeHtml(event.title)} result information">${icon('arrow')}</a></div>`).join('')}</div>
  </section>`;
await writePage('/results/', layout({ title: 'Official tournament results', description: 'Browse verified Shuttle Slicers tournament results and category-wise standings. Unverified scores are not published.', path: '/results/', active: 'results', body: resultsBody }));

// ABOUT
const aboutBody = `${pageIntro('ABOUT SHUTTLE SLICERS', 'A community built <em>around the game.</em>', 'A focused sports community built to help players find the right circle, stay connected and keep playing.')}
  <section class="container about-feature"><div class="about-image"><img src="https://cdn2.allevents.in/thumbs/thumb692a73433d5dd.jpg" data-fallback="/assets/fallback-community.svg" alt="Shuttle Slicers team members in their official sports jerseys" width="900" height="1000" loading="lazy" decoding="async"/><span class="about-image-caption">COMMUNITY THROUGH SPORT.</span></div><div class="about-copy"><span class="eyebrow">WHO WE ARE</span><h2>From a few players to a wider sporting community.</h2><p>Shuttle Slicers is an Ahmedabad-based, student-led sports initiative. What began as a badminton movement around a university campus has evolved into a community of players, volunteers and organisers across multiple sports.</p><p>The organisation describes its work as connecting people through tournaments, sports events, local player networks and fitness activities. Its public company profile records Ahmedabad as its base and 2024 as its founding year.</p><p>Our focus is to make it easier for people to find a game, take part in well-organised competition and build meaningful connections through sport.</p><a class="text-link" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">Read the organisation profile ${icon('external')}</a></div></section>
  <section class="about-principles"><div class="container"><span class="eyebrow">WHAT GUIDES US</span><div class="principle-grid"><article><span>01</span><h3>Access</h3><p>Create more opportunities for people to participate in sport.</p></article><article><span>02</span><h3>Good competition</h3><p>Organise events with clarity, fairness and respect for players.</p></article><article><span>03</span><h3>Community</h3><p>Bring players, volunteers, partners and institutions together.</p></article></div></div></section>
  <section class="container sports-about"><div><span class="eyebrow">A MULTI-SPORT OUTLOOK</span><h2>Different games.<br/><em>Shared sporting spirit.</em></h2></div><div class="sports-tags"><span>Badminton</span><span>Table Tennis</span><span>Chess</span><span>Athletics</span><span>Football</span><span>Cricket</span><span>Pickleball</span><span>Community Fitness</span></div></section>
  <section class="about-proof-section"><div class="container">
    <div class="about-proof-heading"><span class="eyebrow">A TRACK RECORD IN THE WORK</span><h2>Not just a name. <em>Real sporting activity.</em></h2><p>Publicly documented milestones, event partners and an official event listing provide visitors with ways to check the work for themselves.</p></div>
    <div class="about-proof-grid"><article><span class="eyebrow">KUIKMA BADMINTON CUP 2026</span><strong>300+ registrations</strong><p>Reported by Shuttle Slicers within 14 days of the event idea.</p><a class="text-link" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">Read event recap ${icon('external')}</a></article><article><span class="eyebrow">ON THE COURT</span><strong>Two days · ₹30,000</strong><p>Two days of competition and a published total prize pool for the Kuikma Cup.</p><a class="text-link" href="https://cdn2.stayhappening.com/thumbs/thumb6a7c4f6201f59.jpg" target="_blank" rel="noopener noreferrer">View event poster ${icon('external')}</a></article><article><span class="eyebrow">PUBLIC LISTING</span><strong>MY Bharat</strong><p>Table Tennis Tournament 5.0 has a public event listing with categories, venue, dates and registration details.</p><a class="text-link" href="https://mybharat.gov.in/pages/health_and_fitness_detail?event_name=Table-Tennis-Tournament-5.0&key=731237757731" target="_blank" rel="noopener noreferrer">View listing ${icon('external')}</a></article></div>
  </div></section>
  <section class="container personal-credit-section"><div class="personal-credit-mark">MC</div><div class="personal-credit-copy"><span class="eyebrow">PROJECT & DIGITAL EXPERIENCE CREDIT</span><h2>Mohit Chaudhari</h2><p class="personal-credit-role">Website project · Digital experience direction</p><p>Computer Science & Engineering student at Nirma University, with a J.P. Morgan Software Engineering Job Simulation and Google Cloud skill badges in Generative AI, Vertex AI and multimodal applications.</p><div class="credential-pills"><span>Nirma University · CSE</span><span>J.P. Morgan · Forage</span><span>Google Cloud Skill Badges</span></div><a class="text-link" href="${MOHIT_LINKEDIN}" target="_blank" rel="noopener noreferrer">View professional profile & credentials ${icon('external')}</a></div></section>
  <section class="about-cta"><div class="container about-cta-inner"><div><span class="eyebrow">BE PART OF THE NEXT EVENT</span><h2>There is always another game to play.</h2></div><a class="button button-primary" href="/tournaments/">See upcoming tournaments ${icon('arrow')}</a></div></section>`;
await writePage('/about/', layout({ title: 'About Shuttle Slicers', description: 'Learn about Shuttle Slicers, an Ahmedabad-based student-led multi-sport initiative building sporting opportunities and community.', path: '/about/', active: 'about', body: aboutBody }));

// CONTACT
const contactBody = `${pageIntro('CONTACT', 'Let’s get <em>in the game.</em>', 'Questions about a tournament, partnerships, volunteering or something else? Reach the Shuttle Slicers team.')}
  <section class="container contact-layout"><div class="contact-copy"><span class="eyebrow">SAY HELLO</span><h2>We would be glad to hear from you.</h2><p>For tournament enquiries, event collaborations, volunteering and general questions, use the official contact channels below.</p><div class="contact-links"><a href="mailto:${EMAIL}"><span>${icon('mail')} EMAIL</span><strong>${EMAIL}</strong>${icon('arrow')}</a><a href="tel:${PHONE}"><span>${icon('phone')} PHONE</span><strong>+91 93779 60498</strong>${icon('arrow')}</a><a href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer"><span>INSTAGRAM</span><strong>@shuttleslicers</strong>${icon('external')}</a></div></div><div class="contact-aside"><span class="eyebrow">BASED IN</span><h3>Ahmedabad,<br/><em>Gujarat, India.</em></h3><p>Follow our social channels for tournament announcements, event updates and community highlights.</p><a class="text-link" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">Find us on LinkedIn ${icon('external')}</a></div></section>`;
await writePage('/contact/', layout({ title: 'Contact', description: 'Contact Shuttle Slicers in Ahmedabad for tournament enquiries, partnerships, volunteering and event information.', path: '/contact/', active: 'contact', body: contactBody }));

// 404
await writePage('/404.html', layout({ title: 'Page not found', description: 'The page you are looking for could not be found.', path: '/404.html', body: `<section class="container not-found"><span class="eyebrow">404 · PAGE NOT FOUND</span><h1>Looks like this page<br/><em>missed the mark.</em></h1><p>The page may have moved, or the link may be incorrect.</p><a class="button button-primary" href="/">Back to home ${icon('arrow')}</a></section>` }));

// Shared assets, sitemap and robots
await mkdir(path.join(DIST, 'assets'), { recursive: true });
await copyFile(path.join(ROOT, 'public/assets/site.css'), path.join(DIST, 'assets/site.css'));
await copyFile(path.join(ROOT, 'public/assets/site.js'), path.join(DIST, 'assets/site.js'));
await copyFile(path.join(ROOT, 'public/assets/shuttle-slicers-logo.webp'), path.join(DIST, 'assets/shuttle-slicers-logo.webp'));
await copyFile(path.join(ROOT, 'public/favicon.svg'), path.join(DIST, 'favicon.svg'));
await copyFile(path.join(ROOT, 'public/assets/og-cover.svg'), path.join(DIST, 'assets/og-cover.svg'));
for (const asset of ['fallback-event.svg','fallback-badminton.svg','fallback-table-tennis.svg','fallback-chess.svg','fallback-community.svg','table-tennis-5-poster-fallback.svg','scoreboard-nov-2025.svg']) { await copyFile(path.join(ROOT, 'public/assets', asset), path.join(DIST, 'assets', asset)); }
await copyFile(path.join(ROOT, 'public/assets/og-cover.svg'), path.join(DIST, 'og-cover.svg'));

const routes = ['/', '/tournaments/', ...events.map(eventHref), '/events/', '/results/', '/about/', '/contact/'];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map((route) => `<url><loc>${SITE_URL}${route}</loc><changefreq>weekly</changefreq><priority>${route === '/' ? '1.0' : '0.7'}</priority></url>`).join('')}</urlset>`;
await writeFile(path.join(DIST, 'sitemap.xml'), sitemap);
await writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
await writeFile(path.join(DIST, '_redirects'), `/404.html 404\n`);

async function writePage(route, html) {
  const target = route === '/404.html' ? path.join(DIST, '404.html') : path.join(DIST, route, 'index.html');
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, html, 'utf8');
}

console.log(`Built ${routes.length + 1} pages into dist/`);
console.log(`Upcoming: ${upcomingEvents.length}; past: ${pastEvents.length}; full result sheets: ${publishedResults.length}; public scoreboard snapshots: ${publicResultSnapshots.length}`);
