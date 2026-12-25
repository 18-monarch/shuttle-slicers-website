import { readFile, rm, mkdir, copyFile, writeFile } from 'node:fs/promises';
import { writeEditorialPages } from './editorial-pages.mjs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
const fingerprint = async (file) => createHash('sha256').update(await readFile(path.join(ROOT, file))).digest('hex').slice(0, 12);
const [CSS_VERSION, JS_VERSION] = await Promise.all([
  fingerprint('public/assets/site.css'),
  fingerprint('public/assets/site.js')
]);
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
const activities = JSON.parse(await readFile(path.join(ROOT, 'content/activities.json'), 'utf8'));
const stories = JSON.parse(await readFile(path.join(ROOT, 'content/stories.json'), 'utf8'));
const opportunities = JSON.parse(await readFile(path.join(ROOT, 'content/opportunities.json'), 'utf8'));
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
    ['Tournaments', '/tournaments/', 'tournaments'],
    ['Community', '/community/', 'community'],
    ['Stories', '/stories/', 'stories'],
    ['Results', '/results/', 'results'],
    ['About', '/about/', 'about']
  ];
  const nav = links.map(([label, href, key]) => `<a class="nav-link${activeClass(active, key)}" href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `
    <div class="topline"><div class="container topline-inner"><span>AHMEDABAD, GUJARAT · INDIA</span><span>SPORT IS BETTER TOGETHER <i aria-hidden="true">/</i> INDEPENDENT · STUDENT-LED</span></div></div>
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="/">
          <img src="/assets/shuttle-slicers-logo.webp" alt="" width="56" height="56" />
          <span class="brand-copy"><strong>SHUTTLE SLICERS</strong><small>SPORTS &amp; COMMUNITY</small></span>
        </a>
        <nav class="desktop-nav" aria-label="Main navigation">${nav}</nav>
        <a class="header-cta${activeClass(active, 'join')}" href="/join/"${active === 'join' ? ' aria-current="page"' : ''}>Get involved ${icon('arrow')}</a>
        <details class="mobile-menu">
          <summary aria-label="Open navigation"><span></span><span></span><span></span></summary>
          <nav aria-label="Mobile navigation">${nav}<a class="mobile-cta" href="/join/">Get involved ${icon('arrow')}</a></nav>
        </details>
      </div>
    </header>`;
}
function footerInvitation() {
  return `
    <section class="footer-invitation" aria-label="Explore Shuttle Slicers">
      <div class="container footer-invitation-inner">
        <div class="footer-invitation-copy">
          <span class="eyebrow">THE NEXT GAME STARTS WITH A HELLO</span>
          <h2>Find your people.<br/><em>Make your move.</em></h2>
        </div>
        <a class="footer-invitation-link" href="/community/"><span>Explore the community</span><b aria-hidden="true">↗</b></a>
      </div>
      <div class="footer-invitation-watermark" aria-hidden="true">SS</div>
    </section>`;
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
        <div class="footer-column"><span class="footer-label">EXPLORE</span><a href="/tournaments/">Tournaments</a><a href="/events/">Event archive</a><a href="/community/">Community &amp; activities</a><a href="/stories/">Event stories</a><a href="/results/">Results &amp; standings</a><a href="/about/">About the initiative</a></div>
        <div class="footer-column"><span class="footer-label">GET INVOLVED &amp; UPDATES</span><a href="/join/">Internships &amp; volunteering</a><a href="/contact/">Contact information</a><a href="mailto:${EMAIL}">${EMAIL}</a><a href="tel:${PHONE}">+91 93779 60498</a><a href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer">Instagram ${icon('external')}</a><a href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">LinkedIn ${icon('external')}</a></div>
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
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=DM+Sans:wght@400;500;600;700;800&family=DM+Serif+Display:ital@0;1&display=swap" />
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=DM+Sans:wght@400;500;600;700;800&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet" media="print" onload="this.media='all'" />
  <noscript><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=DM+Sans:wght@400;500;600;700;800&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet" /></noscript>
  ${pagePath === '/' ? '<link rel="preconnect" href="https://videos.pexels.com" crossorigin />' : ''}
  <link rel="preconnect" href="https://upload.wikimedia.org" crossorigin />
  <link rel="preconnect" href="https://thumb.wikimedia.org" crossorigin />
  <link rel="stylesheet" href="/assets/site.css?v=${CSS_VERSION}" />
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
  <div class="reading-progress" aria-hidden="true"><span></span></div>
  ${header(active)}
  <main id="main">${body}</main>
  ${footerInvitation()}
  ${footer()}
  <script src="/assets/site.js?v=${JS_VERSION}" defer></script>
</body>
</html>`;
}

function eventCard(event, { compact = false } = {}) {
  const date = dateRange(event);
  const status = isUpcoming(event) ? 'UPCOMING' : 'COMPLETED';
  const imageUrl = safeUrl(event.image);
  const imageCors = /^(https:\/\/cdn2\.allevents\.in|https:\/\/upload\.wikimedia\.org|https:\/\/thumb\.wikimedia\.org)\//.test(imageUrl) ? ' crossorigin="anonymous"' : '';
  return `<article class="event-card${compact ? ' event-card-compact' : ''}">
    <a class="event-card-image${event.imageFit === 'contain' ? ' event-card-image-contain' : ''}${event.imageOrientation === 'portrait' ? ' event-card-image-portrait' : ''}" href="${eventHref(event)}" aria-label="View ${escapeHtml(event.title)} details">
      <img src="${imageUrl}"${imageCors} data-fallback="${safeUrl(event.fallbackImage || '/assets/fallback-event.svg')}" alt="${escapeHtml(event.imageAlt || event.title)}" loading="lazy" decoding="async" width="720" height="480" style="object-position:${escapeHtml(event.imagePosition || 'center')}" />
      <span class="event-card-index" aria-hidden="true">SS / ${String(events.indexOf(event)+1).padStart(2,'0')}</span>
      <span class="event-card-status">${status}</span>
      <span class="image-tag">${escapeHtml(event.sport)}</span>
      <span class="event-card-open" aria-hidden="true">↗</span>
    </a>
    <div class="event-card-content">
      <div class="event-card-meta"><span>${escapeHtml(date)}</span><span>AHMEDABAD</span></div>
      <h3><a href="${eventHref(event)}">${escapeHtml(event.title)}</a></h3>
      <p>${escapeHtml(event.summary)}</p>
      <div class="event-card-location">${icon('pin')}<span>${escapeHtml(event.venue)}, ${escapeHtml(event.city)}</span></div>
      <a class="text-link" href="${eventHref(event)}">Explore event <span class="event-link-arrow" aria-hidden="true">↗</span></a>
    </div>
  </article>`;
}

function sectionHeading(eyebrow, title, copy = '', link = null) {
  return `<div class="section-heading"><div class="section-heading-main"><span class="section-heading-kicker"><i></i> ${escapeHtml(eyebrow)}</span><h2>${title}</h2>${copy ? `<p>${escapeHtml(copy)}</p>` : ''}</div>${link ? `<a class="text-link section-link" href="${link.href}">${escapeHtml(link.label)} <span class="section-link-arrow" aria-hidden="true">↗</span></a>` : ''}</div>`;
}

function pageIntro(eyebrow, title, copy, extra = '') {
  return `<section class="page-intro container">
    <div class="page-intro-topline"><span class="eyebrow">${escapeHtml(eyebrow)}</span><span class="page-intro-context">SHUTTLE SLICERS <i>/</i> AHMEDABAD, INDIA</span></div>
    <h1>${title}</h1>
    <p>${escapeHtml(copy)}</p>
    ${extra}
    <div class="page-intro-bottomline"><span>SPORTS · TOURNAMENTS · COMMUNITY</span><span>INDEPENDENT / STUDENT-LED</span></div>
  </section>`;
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
const latestCompleted = pastEvents[0] || null;

// Open-licensed illustrative sports imagery. These are not Shuttle Slicers event photos.
const SPORTS_VISUALS = {
  badminton: "https://upload.wikimedia.org/wikipedia/commons/2/25/Badminton_court_view.jpg",
  tableTennis: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Pingpong_equip.jpg/960px-Pingpong_equip.jpg",
  chess: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Image_Chess.jpg/960px-Image_Chess.jpg",
  athletics: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Parc_Martin-Luther-King%2C_piste_d%27athl%C3%A9tisme.jpg/960px-Parc_Martin-Luther-King%2C_piste_d%27athl%C3%A9tisme.jpg"
};
const homeUpcoming = upcomingEvents.slice(0, 2);
const homeBody = `
  <div class="ss-cinematic-story" id="ss-cinematic-story">
    <div class="ss-cinematic-stage" aria-hidden="true">
    <img class="ss-cinema-poster" src="/video/shuttle-story-poster.webp" srcset="/video/shuttle-story-poster-mobile.webp 540w, /video/shuttle-story-poster.webp 1280w" sizes="100vw" alt="" width="1280" height="720" fetchpriority="high" decoding="async"/>
    <video class="ss-cinema-video" muted playsinline preload="none" poster="/video/shuttle-story-poster.webp" disablepictureinpicture></video>
    <div class="ss-cinema-grade"></div><div class="ss-cinema-vignette"></div>
    <div class="ss-cinema-light ss-cinema-light-one"></div><div class="ss-cinema-light ss-cinema-light-two"></div>
    <div class="ss-cinema-grain"></div><div class="ss-cinema-frame ss-cinema-frame-top"></div><div class="ss-cinema-frame ss-cinema-frame-bottom"></div>
    <div class="ss-cinema-progress"><span></span></div>
    <div class="ss-cinema-watermark">SS<span> / SPORT IS BETTER TOGETHER</span></div>
  </div>
  <div class="ss-footage-note">SCROLL TO CONTROL THE FILM · ILLUSTRATIVE FOOTAGE, NOT EVENT FILM</div>
  <nav class="ss-chapter-rail" aria-label="Homepage sections">
    <a href="#opening-chapter" data-chapter-link="0" aria-current="step" aria-label="Opening"><span>01</span><b>Opening</b></a>
    <a href="#sports-chapter" data-chapter-link="1" aria-label="Sports"><span>02</span><b>Sports</b></a>
    <a href="#tournament-chapter" data-chapter-link="2" aria-label="Tournaments"><span>03</span><b>Tournaments</b></a>
    <a href="#community-chapter" data-chapter-link="3" aria-label="Player network"><span>04</span><b>Players</b></a>
    <a href="#moments-chapter" data-chapter-link="4" aria-label="Community moments"><span>05</span><b>Moments</b></a>
    <a href="#organisation-record" data-chapter-link="5" aria-label="Organisation record"><span>06</span><b>Our work</b></a>
    <a href="#archive-chapter" data-chapter-link="6" aria-label="Event archive"><span>07</span><b>Archive</b></a>
    <a href="#final-chapter" data-chapter-link="7" aria-label="Results"><span>08</span><b>Results</b></a>
  </nav>
    <div class="ss-story-content">
  <section class="home-hero home-hero-editorial container ss-chapter" id="opening-chapter" data-cinematic-chapter="0" aria-labelledby="home-title">
    <div class="hero-copy">
      <div class="hero-kicker"><span class="hero-kicker-dot" aria-hidden="true"></span><span>AHMEDABAD, INDIA</span><i aria-hidden="true"></i><span>INDEPENDENT · STUDENT-LED</span></div>
      <h1 id="home-title">YOUR GAME.<br/><em>YOUR PEOPLE.</em></h1>
      <p>A sports community built around the people who play. We bring players together through tournaments, regular sessions and shared experiences — on court, at the table and beyond.</p>
      <div class="hero-actions">
        <a class="button button-primary" href="/tournaments/">Explore tournaments <span aria-hidden="true">→</span></a>
        <a class="button button-outline" href="/community/">Discover the community <span aria-hidden="true">↗</span></a>
      </div>
      <div class="hero-sport-tags" aria-label="Featured sports and activities"><span>BADMINTON</span><span>TABLE TENNIS</span><span>CHESS</span><span>ATHLETICS</span><span>AND MORE</span></div>
      <div class="hero-copy-footer"><span class="hero-copy-footer-mark" aria-hidden="true"></span><span>BUILT THROUGH SPORT. CONNECTED BY COMMUNITY.</span></div>
    </div>
    <div class="hero-visual hero-community-visual">
      <div class="hero-community-frame">
        <img class="hero-community-photo" src="https://cdn2.allevents.in/thumbs/thumb692a73433d5dd.jpg" crossorigin="anonymous" data-fallback="/assets/fallback-community.svg" alt="Shuttle Slicers team members together in their black and white community jerseys" width="1139" height="938" fetchpriority="high" decoding="async" sizes="(max-width: 820px) 100vw, 52vw"/>
        <div class="hero-photo-topline"><span>SHUTTLE SLICERS / SPORTS &amp; COMMUNITY</span><span>01 — THE COURT</span></div>
        <div class="hero-photo-caption"><img src="/assets/shuttle-slicers-logo.webp" alt="" width="64" height="64"/><span><small>MORE THAN MATCH DAY</small><strong>One community.<br/>Many ways to play.</strong></span></div>
      </div>
      <div class="hero-photo-inset"><img src="https://cdn2.allevents.in/thumbs/thumb6925a67210efa.jpg" crossorigin="anonymous" data-fallback="/assets/fallback-community.svg" alt="Shuttle Slicers players gathered around a table-tennis table" width="1186" height="788" loading="eager" decoding="async"/><span>THE GAME BRINGS US TOGETHER</span></div>
    </div>
  </section>

  <section class="hero-identity-strip container" aria-label="What defines Shuttle Slicers">
    <div class="hero-identity-intro"><span class="eyebrow">WHY WE PLAY</span><strong>Good sport starts with good people.</strong></div>
    <div class="hero-identity-item"><span>01</span><div><strong>Community first</strong><small>People before podiums.</small></div></div>
    <div class="hero-identity-item"><span>02</span><div><strong>Many ways to play</strong><small>One community, many sports.</small></div></div>
    <div class="hero-identity-item"><span>03</span><div><strong>Rooted in Ahmedabad</strong><small>Built around local players.</small></div></div>
  </section>

  <section class="sports-showcase-section ss-chapter" id="sports-chapter" data-cinematic-chapter="1">
    <div class="container">
      <div class="editorial-section-heading">
        <div><span class="eyebrow">THE SPORTS WE BRING TOGETHER</span><h2>Different games.<br/><em>One shared spirit.</em></h2></div>
        <p>From quick rallies to considered moves, there is more than one way to find your people through sport.</p>
      </div>
      <div class="sports-showcase-grid">
        <a class="sports-showcase-item sports-showcase-badminton" href="/tournaments/">
          <img class="sports-showcase-photo" src="${safeUrl(SPORTS_VISUALS.badminton)}" data-fallback="/assets/fallback-badminton.svg" alt="Illustrative CC0 badminton court photograph; not a Shuttle Slicers event venue" loading="lazy" decoding="async" width="966" height="720" referrerpolicy="no-referrer" crossorigin="anonymous" data-asset-license="CC0-1.0" data-asset-source="https://commons.wikimedia.org/wiki/File:Badminton_court_view.jpg"/>
          <span class="sports-showcase-number">01</span><span class="sports-showcase-name"><small>ON THE COURT</small><strong>Badminton</strong></span><span class="sports-showcase-arrow">↗</span>
        </a>
        <a class="sports-showcase-item sports-showcase-tabletennis" href="/tournaments/">
          <img class="sports-showcase-photo" src="${safeUrl(SPORTS_VISUALS.tableTennis)}" data-fallback="/assets/fallback-table-tennis.svg" alt="Illustrative public-domain table-tennis equipment photograph; not a Shuttle Slicers event photograph" loading="lazy" decoding="async" width="960" height="638" referrerpolicy="no-referrer" crossorigin="anonymous" data-asset-license="Public Domain" data-asset-source="https://commons.wikimedia.org/wiki/File:Pingpong_equip.jpg"/>
          <span class="sports-showcase-number">02</span><span class="sports-showcase-name"><small>AT THE TABLE</small><strong>Table tennis</strong></span><span class="sports-showcase-arrow">↗</span>
        </a>
        <a class="sports-showcase-item sports-showcase-chess" href="/tournaments/">
          <img class="sports-showcase-photo" src="${safeUrl(SPORTS_VISUALS.chess)}" data-fallback="/assets/fallback-chess.svg" alt="Illustrative CC0 photograph of chess pieces on a board; not a Shuttle Slicers tournament photograph" loading="lazy" decoding="async" width="960" height="997" referrerpolicy="no-referrer" crossorigin="anonymous" data-asset-license="CC0-1.0" data-asset-source="https://commons.wikimedia.org/wiki/File:Image_Chess.jpg"/>
          <span class="sports-showcase-number">03</span><span class="sports-showcase-name"><small>AT THE BOARD</small><strong>Chess</strong></span><span class="sports-showcase-arrow">↗</span>
        </a>
        <a class="sports-showcase-item sports-showcase-athletics" href="/about/">
          <img class="sports-showcase-photo" src="${safeUrl(SPORTS_VISUALS.athletics)}" data-fallback="/assets/fallback-event.svg" alt="Illustrative CC0 photograph of an athletics running track; not a Shuttle Slicers venue" loading="lazy" decoding="async" width="960" height="540" referrerpolicy="no-referrer" crossorigin="anonymous" data-asset-license="CC0-1.0" data-asset-source="https://commons.wikimedia.org/wiki/File:Parc_Martin-Luther-King,_piste_d'athlétisme.jpg"/>
          <span class="sports-showcase-number">04</span><span class="sports-showcase-name"><small>FIND YOUR PACE</small><strong>Athletics</strong></span><span class="sports-showcase-arrow">↗</span>
        </a>
      </div>
      <div class="sports-showcase-footer"><span>ILLUSTRATIVE SPORTS PHOTOGRAPHY · EVENT RECORDS REMAIN VERIFIED</span><a class="text-link" href="/community/">Explore community activities ${icon("arrow")}</a></div>
    </div>
  </section>

  ${latestCompleted ? `<section class="latest-event-section ss-chapter" id="tournament-chapter" data-cinematic-chapter="2"><div class="container latest-event-layout">
    <div class="latest-event-art${latestCompleted.imageFit === "contain" ? " latest-event-art-contain" : ""}"><span>THE LATEST FROM THE COMMUNITY</span><div class="latest-event-art-media"><img src="${safeUrl(latestCompleted.image)}" data-fallback="${safeUrl(latestCompleted.fallbackImage || "/assets/fallback-event.svg")}" alt="${escapeHtml(latestCompleted.imageAlt || latestCompleted.title)}" loading="lazy" decoding="async" width="1000" height="1400"/></div></div>
    <div class="latest-event-copy"><span class="eyebrow">MOST RECENT TOURNAMENT · ${escapeHtml(latestCompleted.sport)}</span><div class="latest-event-index">EVENT / 0${events.indexOf(latestCompleted) + 1}</div><h2>${escapeHtml(latestCompleted.title)}</h2><p>${escapeHtml(latestCompleted.summary)}</p><div class="latest-event-facts"><div><small>WHEN</small><strong>${escapeHtml(dateRange(latestCompleted))}</strong></div><div><small>WHERE</small><strong>${escapeHtml(latestCompleted.venue)}</strong></div>${latestCompleted.prizePool ? `<div><small>PRIZE POOL</small><strong>${escapeHtml(latestCompleted.prizePool)}</strong></div>` : ""}</div><a class="button button-outline" href="${eventHref(latestCompleted)}">Explore the event record ${icon("arrow")}</a></div>
  </div></section>` : ""}

  ${!featured ? `<section class="public-notice-section ss-chapter" data-cinematic-chapter="2"><div class="container notice-board"><div class="notice-board-copy"><span class="eyebrow">PUBLIC INFORMATION</span><h2>The next tournament will appear here first.</h2><p>There are no upcoming tournaments listed at present. New dates and registration details will be added once confirmed by the organising team.</p></div><div class="notice-board-actions"><a class="button button-primary" href="/events/">Browse the event archive ${icon('arrow')}</a><a class="text-link" href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer">Follow event announcements ${icon('external')}</a></div></div></section>` : ''}
  ${featured ? `<section class="feature-event-section ss-chapter" data-cinematic-chapter="2"><div class="container">${sectionHeading('NEXT ON THE CALENDAR', 'Your next game starts here.', 'Upcoming events, with the details you need before you show up.', { href: '/tournaments/', label: 'All tournaments' })}
    <article class="feature-event-card">
      <div class="feature-event-image${featured.imageFit === 'contain' ? ' feature-event-image-contain' : ''}"><img src="${safeUrl(featured.image)}" data-fallback="${safeUrl(featured.fallbackImage || '/assets/fallback-event.svg')}" alt="${escapeHtml(featured.imageAlt)}" width="900" height="600" loading="lazy" decoding="async"/><span class="feature-image-label">FEATURED EVENT</span></div>
      <div class="feature-event-copy"><div class="feature-topline"><span class="status status-upcoming">UPCOMING TOURNAMENT</span><span class="feature-sport">${escapeHtml(featured.sport)}</span></div>
        <h3>${escapeHtml(featured.title)}</h3><p>${escapeHtml(featured.summary)}</p>
        <div class="feature-event-facts"><div><span>${icon('calendar')} DATE</span><strong>${escapeHtml(dateRange(featured))}</strong></div><div><span>${icon('pin')} VENUE</span><strong>${escapeHtml(featured.venue)}</strong></div>${featured.prizePool ? `<div><span>${icon('trophy')} PRIZE POOL</span><strong>${escapeHtml(featured.prizePool)}</strong></div>` : ''}${featured.timings ? `<div><span>${icon('calendar')} TIMINGS</span><strong>${escapeHtml(featured.timings)}</strong></div>` : ''}</div>
        <a class="button button-primary" href="${eventHref(featured)}">View tournament details ${icon('arrow')}</a>
      </div>
      <div class="feature-date"><span>${featuredDate.day}</span><strong>${featuredDate.month}</strong><small>${featuredDate.year}</small></div>
    </article></div></section>` : ''}

  ${homeUpcoming.length ? `<section class="home-calendar ss-chapter" data-cinematic-chapter="2"><div class="container">${sectionHeading('THE CALENDAR', 'Find your next competition.', 'Every event, with its date, venue, categories and registration information.')}
    <div class="event-grid">${homeUpcoming.map((event) => eventCard(event)).join('')}</div>
  </div></section>` : ''}

  <section class="player-groups-section ss-chapter" id="community-chapter" data-cinematic-chapter="3"><div class="container player-groups-inner">
    <div class="player-groups-copy"><span class="eyebrow">OFFICIAL PLAYER NETWORK</span><h2>Find your <em>people.</em></h2><p>The original Shuttle Slicers website lists eight dedicated sports groups, one official community and direct WhatsApp access. Ask the team for the right group link for your sport.</p><a class="button button-primary" href="https://wa.me/919377960498?text=Hello%20Shuttle%20Slicers%2C%20please%20share%20the%20official%20player%20group%20links." target="_blank" rel="noopener noreferrer">Ask for player group links ${icon('external')}</a></div>
    <div class="player-group-stats"><article><strong>08</strong><span>DEDICATED SPORTS GROUPS</span></article><article><strong>01</strong><span>OFFICIAL COMMUNITY</span></article><article><strong>Direct</strong><span>WHATSAPP ACCESS</span></article><div class="player-sports"><span>SPORTS & ACTIVITIES</span><p>Badminton · Table Tennis · Chess · Athletics · Football · Cricket · Pickleball · Community Fitness</p></div></div>
  </div></section>

  <section class="community-media ss-chapter" id="moments-chapter" data-cinematic-chapter="4"><div class="container">${sectionHeading('THE PEOPLE BEHIND THE GAME', 'More than match day.', 'A look at the players and community sessions behind Shuttle Slicers.', { href: INSTAGRAM, label: 'Photos & Reels on Instagram' })}
    <div class="community-media-grid"><figure class="community-photo community-photo-main"><img src="https://cdn2.allevents.in/thumbs/thumb692a73433d5dd.jpg" data-fallback="/assets/fallback-community.svg" alt="Shuttle Slicers team members in official black and white jerseys" loading="lazy" decoding="async" width="512" height="512"/><figcaption><span>THE TEAM</span><strong>One community, many games.</strong></figcaption></figure><figure class="community-photo"><img src="https://cdn2.allevents.in/thumbs/thumb6925a67210efa.jpg" data-fallback="/assets/fallback-community.svg" alt="Shuttle Slicers players gathered around a table-tennis table" loading="lazy" decoding="async" width="512" height="512"/><figcaption><span>TABLE TENNIS COMMUNITY</span><strong>Practice. Play. Improve.</strong></figcaption></figure><div class="community-media-note"><span class="eyebrow">FOLLOW THE JOURNEY</span><h3>See the moments between the matches.</h3><p>Event photographs, announcements and short-form videos are shared on the official Instagram account.</p><a class="text-link" href="${INSTAGRAM}" target="_blank" rel="noopener noreferrer">Visit @shuttleslicers ${icon('external')}</a><a class="text-link" href="https://www.instagram.com/shuttleslicers/reels/" target="_blank" rel="noopener noreferrer">Watch event Reels ${icon('external')}</a></div></div>
  </div></section>

  <section class="ss-discovery-section"><div class="container">
    <div class="section-heading"><div><span class="eyebrow">BEYOND TOURNAMENTS</span><h2>The work continues <em>between match days.</em></h2><p>Explore community sessions, the people who organise them and ways to get involved.</p></div></div>
    <div class="ss-discovery-grid">
      <a class="ss-discovery-card" href="/community/"><span class="ss-discovery-index">01 / COMMUNITY</span><strong>Play, train and find your people.</strong><p>Publicly documented court sessions, fitness programmes and player networks.</p><b>Explore activities ↗</b></a>
      <a class="ss-discovery-card" href="/stories/"><span class="ss-discovery-index">02 / STORIES</span><strong>See how the events come together.</strong><p>Event case studies, volunteer perspectives and details behind match day.</p><b>Read the stories ↗</b></a>
      <a class="ss-discovery-card" href="/join/"><span class="ss-discovery-index">03 / OPPORTUNITIES</span><strong>Be part of the next one.</strong><p>Explore advertised roles and ask about current opportunities.</p><b>Get involved ↗</b></a>
    </div>
  </div></section>

  <section class="proof-of-work-section ss-chapter" id="organisation-record" data-cinematic-chapter="5"><div class="container">
    <div class="proof-heading"><div><span class="eyebrow">REAL EVENTS · REAL WORK</span><h2>Credibility comes from <em>showing the work.</em></h2><p>Selected public milestones from Shuttle Slicers events and community activity.</p></div><a class="text-link" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">Organisation updates ${icon('external')}</a></div>
    <div class="proof-stats"><article><strong>300<span>+</span></strong><small>REGISTRATIONS</small><p>Kuikma Badminton Cup 2026</p></article><article><strong>14</strong><small>DAYS FROM IDEA TO 300+ REGISTRATIONS</small><p>From initial idea to 300+ registrations</p></article><article><strong>2</strong><small>DAYS OF COMPETITION</small><p>15–16 August 2026</p></article><article><strong>₹30K</strong><small>PRIZE POOL</small><p>Across the badminton cup</p></article></div>
    <div class="proof-footnote"><div><b>Event officiating</b><span>Shri P. Satyanarayana (Chief Referee) and Panna Chavda (Deputy Referee), both from Gujarat Badminton Association.</span></div><div><b>Event support</b><span>Decathlon Sports India supported the cup with feather shuttles.</span></div><div><b>Public event listing</b><span>Table Tennis Tournament 5.0 is listed on MY Bharat.</span></div></div>
    <div class="proof-links"><a href="https://in.linkedin.com/company/shuttle-slicers" target="_blank" rel="noopener noreferrer">Read Shuttle Slicers’ event recap ${icon('external')}</a><a href="https://cdn2.stayhappening.com/thumbs/thumb6a7c4f6201f59.jpg" target="_blank" rel="noopener noreferrer">View the Kuikma Cup poster ${icon('external')}</a><a href="https://mybharat.gov.in/pages/health_and_fitness_detail?event_name=Table-Tennis-Tournament-5.0&key=731237757731" target="_blank" rel="noopener noreferrer">View MY Bharat listing ${icon('external')}</a></div>
  </div></section>

  <section class="home-archive ss-chapter" id="archive-chapter" data-cinematic-chapter="6"><div class="container">${sectionHeading('FROM THE ARCHIVE', 'The games that brought us here.', 'A look back at recent tournaments and the sporting moments around them.', { href: '/events/', label: 'Explore past events' })}
    ${homePast.length ? `<div class="event-grid event-grid-three">${homePast.map((event) => eventCard(event, { compact: true })).join('')}</div>` : `<div class="empty-card">Past events will appear here.</div>`}
  </div></section>

  <section class="results-banner ss-chapter" id="final-chapter" data-cinematic-chapter="7"><div class="container results-banner-inner"><div><span class="eyebrow">EVERY RESULT COUNTS</span><h2>Good competition deserves a <em>clear record.</em></h2><p>Find published standings, winners and official result sheets in one place.</p></div><a class="button button-light" href="/results/">Explore results ${icon('arrow')}</a></div></section>
    </div>
  </div>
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
  <section class="container about-feature"><div class="about-image"><img src="${safeUrl(SPORTS_VISUALS.athletics)}" data-fallback="/assets/fallback-event.svg" alt="Illustrative CC0 athletics track photograph; not a Shuttle Slicers venue" width="1280" height="720" loading="lazy" decoding="async" referrerpolicy="no-referrer" crossorigin="anonymous" data-asset-license="CC0-1.0" data-asset-source="https://commons.wikimedia.org/wiki/File:Parc_Martin-Luther-King,_piste_d'athlétisme.jpg"/><span class="about-image-caption">A COMMUNITY BUILT THROUGH SPORT.</span></div><div class="about-copy"><span class="eyebrow">WHO WE ARE</span><h2>From a few players to a wider sporting community.</h2><p>Shuttle Slicers is an Ahmedab  <section class="container about-feature"><div class="about-image"><img src="https://cdn2.allevents.in/thumbs/thumb692a73433d5dd.jpg" data-fallback="/assets/fallback-community.svg" alt="Shuttle Slicers team members in their official sports jerseys" width="900" height="1000" loading="lazy" decoding="async"/><span class="about-image-caption">COMMUNITY THROUGH SPORT.</span></div><div class="about-copy"><span class="eyebrow">WHO WE ARE</span><h2>From a few players to a wider sporting community.</h2><p>Shuttle Slicers is an Ahmedabad-based, student-led sports initiative. What began as a badminton movement around a university campus has evolved into a community of players, volunteers and organisers across multiple sports.</p><p>The organisation describes its work as connecting people through tournaments, sports events, local player networks and fitness activities. Its public company profile records Ahmedabad as its base and 2024 as its founding year.</p><p>Our focus is to make it easier for people to find a game, take part in well-organised competition and build meaningful connections through sport.</p><a class="text-link" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">Read the organisation profile ${icon('external')}</a></div></section> belong.</em></h2><p>Shuttle Slicers brings people together around a wider mix of sports and community fitness activities.</p></div><div class="sports-tags"><span>01 <b>Badminton</b></span><span>02 <b>Table Tennis</b></span><span>03 <b>Chess</b></span><span>04 <b>Athletics</b></span><span>05 <b>Football</b></span><span>06 <b>Cricket</b></span><span>07 <b>Pickleball</b></span><span>08 <b>Community Fitness</b></span></div></div></section>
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

await writeEditorialPages({ activities, stories, opportunities, pageIntro, layout, writePage, escapeHtml, safeUrl, icon, LINKEDIN, MOHIT_LINKEDIN, EMAIL });

// 404
await writePage('/404.html', layout({ title: 'Page not found', description: 'The page you are looking for could not be found.', path: '/404.html', body: `<section class="container not-found"><span class="eyebrow">404 · PAGE NOT FOUND</span><h1>Looks like this page<br/><em>missed the mark.</em></h1><p>The page may have moved, or the link may be incorrect.</p><a class="button button-primary" href="/">Back to home ${icon('arrow')}</a></section>` }));

// Shared assets, sitemap and robots
await mkdir(path.join(DIST, 'assets'), { recursive: true });
await copyFile(path.join(ROOT, 'public/assets/site.css'), path.join(DIST, 'assets/site.css'));
await copyFile(path.join(ROOT, 'public/assets/site.js'), path.join(DIST, 'assets/site.js'));
await copyFile(path.join(ROOT, 'public/assets/shuttle-slicers-logo.webp'), path.join(DIST, 'assets/shuttle-slicers-logo.webp'));
await copyFile(path.join(ROOT, 'public/favicon.svg'), path.join(DIST, 'favicon.svg'));
await copyFile(path.join(ROOT, 'public/assets/og-cover.svg'), path.join(DIST, 'assets/og-cover.svg'));
for (const asset of ['fallback-event.svg','fallback-badminton.svg','fallback-table-tennis.svg','fallback-chess.svg','fallback-community.svg','table-tennis-5-poster-fallback.svg','scoreboard-nov-2025.svg','brand-court-lines.svg','brand-shuttle-trail.svg','cinema-poster.svg']) { await copyFile(path.join(ROOT, 'public/assets', asset), path.join(DIST, 'assets', asset)); }

await mkdir(path.join(DIST, 'video'), { recursive: true });
for (const asset of ['shuttle-story-scroll.mp4','shuttle-story-scroll-mobile.mp4','shuttle-story-poster.webp','shuttle-story-poster-mobile.webp']) { await copyFile(path.join(ROOT, 'public/video', asset), path.join(DIST, 'video', asset)); }
await copyFile(path.join(ROOT, 'public/assets/og-cover.svg'), path.join(DIST, 'og-cover.svg'));

const routes = ['/', '/tournaments/', ...events.map(eventHref), '/events/', '/results/', '/community/', '/stories/', '/join/', '/about/', '/contact/'];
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
