export async function writeEditorialPages(ctx) {
  const {
    activities, stories, opportunities, pageIntro, layout, writePage,
    escapeHtml, safeUrl, icon, LINKEDIN, MOHIT_LINKEDIN, EMAIL
  } = ctx;

  const aboutBody = pageIntro(
    'ABOUT SHUTTLE SLICERS',
    'A community built <em>around the game.</em>',
    'A student-led sports initiative from Ahmedabad, bringing people together through competition, community participation and fitness.'
  ) +
  '<section class="container about-feature">' +
    '<div class="about-image"><img src="https://cdn2.allevents.in/thumbs/thumb692a73433d5dd.jpg" data-fallback="/assets/fallback-community.svg" alt="Shuttle Slicers team members together in their community jerseys" width="1139" height="938" loading="lazy" decoding="async"/><span class="about-image-caption">ONE COMMUNITY · MANY WAYS TO PLAY.</span></div>' +
    '<div class="about-copy"><span class="eyebrow">WHO WE ARE</span><h2>From a university badminton movement to a wider sports community.</h2>' +
    '<p>Shuttle Slicers describes itself as a community-led, student-driven sports initiative based in Ahmedabad. Its public company profile lists 2024 as the founding year and says the initiative began as a badminton movement at a university campus.</p>' +
    '<p>The same profile describes work across tournaments, sports-event management, hyperlocal player networks and fitness campaigns. It names badminton, athletics, chess, table tennis, football, cricket and pickleball among its sports interests.</p>' +
    '<p>The focus is practical: create ways for people to find a game, participate in organised competition, build experience through volunteering and stay connected between events.</p>' +
    '<div class="about-route-links"><a class="text-link" href="/community/">Explore activities ' + icon('arrow') + '</a><a class="text-link" href="/stories/">Read event stories ' + icon('arrow') + '</a></div>' +
    '<a class="text-link" href="' + LINKEDIN + '" target="_blank" rel="noopener noreferrer">Read the public organisation profile ' + icon('external') + '</a></div>' +
  '</section>' +
  '<section class="ss-about-principles"><div class="container"><div class="section-heading"><div><span class="eyebrow">HOW THE COMMUNITY TAKES SHAPE</span><h2>More than the final score.</h2><p>Public updates describe a mix of competition, participation and the work around each event.</p></div></div>' +
  '<div class="ss-principle-grid"><article><span>01</span><h3>Organise</h3><p>Plan tournaments, communicate with players and coordinate match-day operations.</p></article><article><span>02</span><h3>Participate</h3><p>Make space for court sessions, training activities and players at different experience levels.</p></article><article><span>03</span><h3>Contribute</h3><p>Give volunteers and interns a chance to learn through real sports and event work.</p></article></div></div></section>' +
  '<section class="container ss-about-record"><div class="ss-about-record-copy"><span class="eyebrow">A PUBLIC RECORD, NOT A CLAIM OF AFFILIATION</span><h2>Follow the work back to its sources.</h2><p>Selected tournaments have public event listings, while organisation updates describe the team’s delivery model and community activities. Each story page links to the supporting public record. Event-specific support or officiating is described only for the event where it was reported.</p></div>' +
  '<div class="ss-about-record-links"><a href="' + LINKEDIN + '" target="_blank" rel="noopener noreferrer">Organisation profile ' + icon('external') + '</a><a href="https://fastticket.live/event/ahmedabad/shuttle-slicers-x-decathlon-sports-india/4866" target="_blank" rel="noopener noreferrer">Kuikma Cup public listing ' + icon('external') + '</a><a href="https://mybharat.gov.in/pages/health_and_fitness_detail?event_name=Table-Tennis-Tournament-5.0&key=731237757731" target="_blank" rel="noopener noreferrer">Table Tennis Tournament 5.0 listing ' + icon('external') + '</a></div></section>' +
  '<section class="container personal-credit-section"><div class="personal-credit-mark">MC</div><div class="personal-credit-copy"><span class="eyebrow">PROJECT & DIGITAL EXPERIENCE CREDIT</span><h2>Mohit Chaudhari</h2><p class="personal-credit-role">Website project · Digital experience direction</p><p>Computer Science &amp; Engineering student at Nirma University, with a J.P. Morgan Software Engineering Job Simulation and Google Cloud skill badges in Generative AI, Vertex AI and multimodal applications.</p><div class="credential-pills"><span>Nirma University · CSE</span><span>J.P. Morgan · Forage</span><span>Google Cloud Skill Badges</span></div><a class="text-link" href="' + MOHIT_LINKEDIN + '" target="_blank" rel="noopener noreferrer">View professional profile &amp; credentials ' + icon('external') + '</a></div></section>' +
  '<section class="about-cta"><div class="container about-cta-inner"><div><span class="eyebrow">FIND YOUR WAY IN</span><h2>Play, contribute or help organise the next event.</h2></div><a class="button button-primary" href="/join/">Explore opportunities ' + icon('arrow') + '</a></div></section>';
  await writePage('/about/', layout({
    title: 'About Shuttle Slicers',
    description: 'Learn about Shuttle Slicers, an Ahmedabad-based student-led sports community founded in 2024 and built around tournaments, player networks and fitness activities.',
    path: '/about/', active: 'about', body: aboutBody
  }));

  const activityCards = activities.map((activity) => {
    const highlights = activity.highlights.map(item => '<li>' + escapeHtml(item) + '</li>').join('');
    const stateClass = activity.status === 'past' ? 'is-past' : 'is-reference';
    return '<article class="ss-activity-card">' +
      '<div class="ss-activity-image"><img src="' + safeUrl(activity.image) + '" data-fallback="' + safeUrl(activity.fallbackImage) + '" alt="' + escapeHtml(activity.imageAlt) + '" loading="lazy" decoding="async"/><span>' + escapeHtml(activity.imageNote || 'Activity record') + '</span></div>' +
      '<div class="ss-activity-copy"><div class="ss-activity-topline"><span class="eyebrow">' + escapeHtml(activity.category) + '</span><span class="ss-activity-state ' + stateClass + '">' + escapeHtml(activity.statusLabel) + '</span></div>' +
      '<h2>' + escapeHtml(activity.title) + '</h2><p>' + escapeHtml(activity.summary) + '</p><p class="ss-activity-detail">' + escapeHtml(activity.detail) + '</p>' +
      '<div class="ss-activity-facts"><div><small>WHEN</small><strong>' + escapeHtml(activity.dateLabel) + '</strong></div><div><small>WHERE</small><strong>' + escapeHtml(activity.venue) + '</strong></div></div><ul>' + highlights + '</ul>' +
      '<a class="text-link" href="' + safeUrl(activity.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(activity.sourceLabel) + ' ' + icon('external') + '</a></div></article>';
  }).join('');
  const communityBody = pageIntro(
    'COMMUNITY · SESSIONS · FITNESS',
    'There is a game <em>between the tournaments.</em>',
    'A record of community-play and fitness formats that appear in public Shuttle Slicers listings and team profiles.'
  ) +
  '<section class="container ss-activity-intro"><div><span class="eyebrow">HOW TO READ THIS PAGE</span><h2>Past listings and programme references, clearly labelled.</h2><p>This is not a live timetable. The badminton and running listings below are marked past, and the running/cycling item is a programme reference without a current schedule. Contact the team before travelling, paying or assuming a session is active.</p></div><div class="ss-activity-intro-mark"><strong>PLAY</strong><span>· TRAIN · CONNECT</span></div></section>' +
  '<section class="container ss-activity-section"><div class="section-heading"><div><span class="eyebrow">PUBLICLY DOCUMENTED ACTIVITY</span><h2>Ways the community has come together.</h2><p>Each card links to the public listing or profile used for its description.</p></div></div><div class="ss-activity-grid">' + activityCards + '</div></section>' +
  '<section class="ss-community-network"><div class="container ss-community-network-inner"><div><span class="eyebrow">PLAYER NETWORK</span><h2>Find the right group for your sport.</h2><p>The organisation’s existing website describes eight dedicated sports groups and one official community with direct WhatsApp access. The group links are not published as a public directory here; ask the team for the latest invite for your sport.</p><a class="button button-primary" href="https://wa.me/919377960498?text=Hello%20Shuttle%20Slicers%2C%20please%20share%20the%20latest%20official%20player%20group%20links." target="_blank" rel="noopener noreferrer">Request player group links ' + icon('external') + '</a></div><div class="ss-network-sports"><span>SPORTS NAMED IN THE ORGANISATION PROFILE</span><div>Badminton</div><div>Table tennis</div><div>Chess</div><div>Athletics</div><div>Football</div><div>Cricket</div><div>Pickleball</div><div>Community fitness</div></div></div></section>' +
  '<section class="container ss-community-next"><div><span class="eyebrow">PEOPLE MAKE THE PROGRAMME</span><h2>See the stories behind the events.</h2><p>Read event case studies, event-manager reflections and volunteer experiences.</p></div><a class="button button-outline" href="/stories/">Explore event stories ' + icon('arrow') + '</a></section>';
  await writePage('/community/', layout({
    title: 'Community activities and fitness sessions',
    description: 'Explore publicly documented Shuttle Slicers community court sessions, endurance running and fitness programme references in Ahmedabad.',
    path: '/community/', active: 'community', body: communityBody
  }));

  const storyCards = stories.map((story) => {
    const metrics = story.metrics.map(metric => '<div><strong>' + escapeHtml(metric.value) + '</strong><span>' + escapeHtml(metric.label) + '</span></div>').join('');
    const paragraphs = story.paragraphs.map(paragraph => '<p>' + escapeHtml(paragraph) + '</p>').join('');
    const sources = story.sourceLinks.map(source => '<a href="' + safeUrl(source.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(source.label) + ' ' + icon('external') + '</a>').join('');
    const posterClass = story.imageFit === 'contain' ? ' is-poster' : '';
    return '<article class="ss-story-card' + posterClass + '" id="' + escapeHtml(story.slug) + '">' +
      '<div class="ss-story-visual"><img src="' + safeUrl(story.image) + '" data-fallback="' + safeUrl(story.fallbackImage) + '" alt="' + escapeHtml(story.imageAlt) + '" loading="lazy" decoding="async"/><span>' + escapeHtml(story.imageLabel || 'Community story') + '</span></div>' +
      '<div class="ss-story-content"><div class="ss-story-meta"><span>' + escapeHtml(story.category) + '</span><span>' + escapeHtml(story.dateLabel) + '</span></div><h2>' + escapeHtml(story.title) + '</h2><p class="ss-story-summary">' + escapeHtml(story.summary) + '</p>' +
      (metrics ? '<div class="ss-story-metrics">' + metrics + '</div>' : '') + '<div class="ss-story-body">' + paragraphs + '</div><div class="ss-story-sources"><span class="eyebrow">SOURCE &amp; FURTHER READING</span>' + sources + '</div></div></article>';
  }).join('');
  const storiesBody = pageIntro(
    'EVENT STORIES · PEOPLE · OPERATIONS',
    'Every event leaves <em>more than a score.</em>',
    'Case studies and first-person reflections from public event listings and Shuttle Slicers updates. Claims are attributed to the source that reported them.'
  ) +
  '<section class="container ss-stories-intro"><div><span class="eyebrow">WHY THESE STORIES MATTER</span><h2>Show the planning, the people and the work.</h2><p>Tournament cards tell visitors when and where an event happened. These stories add the context: how an event was put together, who contributed and what the public record supports.</p></div><div class="ss-stories-stat"><strong>01</strong><span>EVENTS AS EXPERIENCES,<br/>NOT JUST POSTERS</span></div></section>' +
  '<section class="container ss-story-list"><div class="section-heading"><div><span class="eyebrow">SELECTED PUBLIC RECORDS</span><h2>From the court to the organising desk.</h2></div><a class="text-link" href="/events/">Browse event archive ' + icon('arrow') + '</a></div>' + storyCards + '</section>' +
  '<section class="ss-story-note"><div class="container"><span class="eyebrow">EDITORIAL NOTE</span><p>Stories on this page summarise public event listings, organisation updates and individual reflections. Registration counts, event support, officials and other details are attributed to those sources. No unverified winners, affiliations or results are inferred.</p><a class="text-link" href="/results/">View published results separately ' + icon('arrow') + '</a></div></section>';
  await writePage('/stories/', layout({
    title: 'Shuttle Slicers event stories and case studies',
    description: 'Read public event case studies, tournament planning stories, volunteer perspectives and community updates from Shuttle Slicers.',
    path: '/stories/', active: 'stories', body: storiesBody
  }));

  const opportunityRoles = opportunities.roles.map((role,index) => '<li><span>' + String(index+1).padStart(2,'0') + '</span>' + escapeHtml(role) + '</li>').join('');
  const listedBenefits = opportunities.listedBenefits.map(item => '<li>' + escapeHtml(item) + '</li>').join('');
  const joinBody = pageIntro(
    'GET INVOLVED · INTERNSHIPS · VOLUNTEERING',
    'Help make the next game <em>happen.</em>',
    'Explore the roles Shuttle Slicers has advertised and contact the team to confirm current openings, responsibilities and terms.'
  ) +
  '<section class="container ss-opportunity-status"><div><span class="eyebrow">AVAILABILITY CHECK</span><h2>Public listing found · current status unconfirmed.</h2><p>' + escapeHtml(opportunities.statusNote) + '</p><small>' + escapeHtml(opportunities.listingAgeLabel) + '</small></div><a class="button button-primary" href="' + safeUrl(opportunities.sourceUrl) + '" target="_blank" rel="noopener noreferrer">Check LinkedIn listing ' + icon('external') + '</a></section>' +
  '<section class="container ss-opportunity-layout"><div class="ss-opportunity-main"><span class="eyebrow">ROLES ADVERTISED</span><h2>Different skills. One sporting community.</h2><p>The public Sports Intern listing names opportunities across communication, creative work, technology, sports coordination, event operations and business development.</p><ul class="ss-opportunity-roles">' + opportunityRoles + '</ul><div class="ss-opportunity-terms"><div><small>DURATION</small><strong>' + escapeHtml(opportunities.duration) + '</strong></div><div><small>WORK MODE</small><strong>' + escapeHtml(opportunities.workMode) + '</strong></div></div></div>' +
  '<aside class="ss-opportunity-aside"><span class="eyebrow">WHAT THE LISTING DESCRIBES</span><h3>Learning through real event work.</h3><ul>' + listedBenefits + '</ul></aside></section>' +
  '<section class="container ss-opportunity-caution"><span class="eyebrow">PLEASE CONFIRM BEFORE APPLYING</span><p>' + escapeHtml(opportunities.certificateNote) + '</p><p>Ask the team to confirm whether the role is still open, the exact work scope, reporting arrangement, dates, stipend (if any), certificate terms and the person responsible for onboarding. The public listing does not provide a verified current vacancy count or a separate application form in the information reviewed here.</p><div class="ss-opportunity-actions"><a class="button button-primary" href="' + safeUrl(opportunities.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(opportunities.sourceLabel) + ' ' + icon('external') + '</a><a class="button button-outline" href="mailto:' + EMAIL + '?subject=Shuttle%20Slicers%20%E2%80%94%20current%20internship%20or%20volunteer%20opportunities">Ask the team by email ' + icon('arrow') + '</a></div></section>';
  await writePage('/join/', layout({
    title: 'Internships, volunteering and opportunities',
    description: 'Explore roles advertised by Shuttle Slicers and contact the organisation to confirm current internship and volunteering opportunities.',
    path: '/join/', active: 'join', body: joinBody
  }));
}