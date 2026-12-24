# Shuttle Slicers — asset sources and licence register

This register records externally sourced visual assets used by the site. The sports images below are **illustrative category imagery only**. They are not Shuttle Slicers event photographs, member portraits, tournament venues or partner endorsements.

## Illustrative sports photography

| Placement | Source / creator | Licence | Original source |
|---|---|---|---|
| Badminton | Darakshanehaluddin — “Badminton court view.jpg” | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Badminton_court_view.jpg |
| Table tennis | West Brom 4ever — “Pingpong equip.jpg” | Public domain, dedicated by the copyright holder | https://commons.wikimedia.org/wiki/File:Pingpong_equip.jpg |
| Chess | Devcore — “Image Chess.jpg” | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Image_Chess.jpg |
| Athletics | Ptaff — “Parc Martin-Luther-King, piste d'athlétisme.jpg” | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Parc_Martin-Luther-King,_piste_d'athlétisme.jpg |

The HTML records each image's licence and source in `data-asset-license` and `data-asset-source` attributes. The page copy and alt text explicitly distinguish illustrative photos from actual organisation records.

## Typography

The site uses the following open-font families through the official Google Fonts CSS service:

- **DM Sans** — SIL Open Font License 1.1. Source: https://github.com/googlefonts/dm-fonts
- **DM Serif Display** — SIL Open Font License 1.1. Source: https://github.com/googlefonts/dm-fonts
- **Barlow Condensed** — SIL Open Font License 1.1. Source: https://github.com/google/fonts/tree/main/ofl/barlowcondensed

The SIL Open Font License allows fonts to be used and embedded in websites and software, subject to its terms. Font files are not sold separately.

## Organisation-owned / project-created materials

- `/assets/shuttle-slicers-logo.webp` — organisation-supplied logo. Keep unchanged; do not recolour, redraw or combine with third-party marks.
- `/assets/og-cover.svg`, `/assets/fallback-*.svg`, `/assets/brand-court-lines.svg` and `/assets/brand-shuttle-trail.svg` — original project graphics created for this website.
- Event posters in the tournament catalogue are shown only in the context of the matching public event record. They are not used as generic sports stock photography.

## Existing Shuttle Slicers community-image references

The historically used Shuttle Slicers team and table-tennis community images have been restored to their original organisation-specific contexts on the homepage, community section, About page and Table Tennis Tournament 4.0 record. Their existing public image URLs are hosted on AllEvents:

- Team/community image: https://cdn2.allevents.in/thumbs/thumb692a73433d5dd.jpg
- Table-tennis community image: https://cdn2.allevents.in/thumbs/thumb6925a67210efa.jpg

These are retained as pre-existing Shuttle Slicers website content at the user's explicit direction. The current project records do not identify the original photographer or state an explicit reuse licence, so this register does **not** claim CC0/public-domain status or independent ownership. Keep the images confined to their existing Shuttle Slicers contexts; replace them with organisation-supplied original files when available, and confirm publication permissions before adding new photos or redistributing the images separately.

No competitor logos, club identities, commercial sportswear marks, copied website layouts or unrelated campaign graphics are used as Shuttle Slicers brand assets.


## Cinematic illustrative sports footage — Pexels

The homepage uses short, lower-resolution Pexels renditions as **illustrative sports atmosphere only**. They are not Shuttle Slicers members, official event footage, venues, partners or endorsements. Each video is loaded only when its chapter becomes active, and playback is skipped for reduced-motion and data-saver connections. The site uses 540p/640p/960p source variants rather than full-HD/4K downloads. The video element is CORS-anonymous, pauses when the page leaves the experience, waits until the browser is idle before initial playback, and reuses the same source instead of reloading it when chapters share footage.

| Chapter / subject | Creator | Pexels source page | Clip / direct media |
|---|---|---|---|
| Badminton action | SHVETS production | https://www.pexels.com/video/badminton-player-playing-indoors-8052834/ | https://videos.pexels.com/video-files/8052834/8052834-sd_960_540_25fps.mp4 |
| Table tennis | SHVETS production | https://www.pexels.com/video/people-playing-table-tennis-at-home-9058477/ | https://videos.pexels.com/video-files/9058477/9058477-sd_960_540_25fps.mp4 |
| Chess | SHVETS production | https://www.pexels.com/video/people-playing-chess-7195752/ | https://videos.pexels.com/video-files/7195752/7195752-sd_960_540_25fps.mp4 |
| Athletics | RDNE Stock project | https://www.pexels.com/video/a-man-running-on-the-track-field-7187078/ | https://videos.pexels.com/video-files/7187078/7187078-sd_640_360_24fps.mp4 |
| Portrait badminton | SHVETS production | https://www.pexels.com/video/person-putting-shuttlecock-on-a-badminton-racket-8053313/ | https://videos.pexels.com/video-files/8053313/8053313-sd_540_960_25fps.mp4 |

The Pexels licence permits free personal and commercial website use, modification and does not require attribution. Its restrictions include not implying endorsement by depicted people or brands and not redistributing footage as stock. See https://www.pexels.com/legal-pages/license/. Photographer credits are included here as a courtesy.

The cinematic poster at public/assets/cinema-poster.svg is an original, project-created graphic and is used as the local loading/reduced-motion fallback.

## Scroll-controlled cinematic sports film (December 2026)

The homepage background is a silent, edited montage assembled from the following Pexels clips. Each source is marked Free on its Pexels page. Pexels permits website use and modification under its free video license. The local derivative is not presented as Shuttle Slicers event footage, and no depicted person or creator is presented as endorsing Shuttle Slicers.

| Sequence | Subject | Creator | Source |
|---|---|---|---|
| 1 | Badminton player on an indoor court | SHVETS production | https://www.pexels.com/video/badminton-player-playing-indoors-8052834/ |
| 2 | People playing table tennis at home | SHVETS production | https://www.pexels.com/video/people-playing-table-tennis-at-home-9058477/ |
| 3 | Chess pieces and play | Tima Miroshnichenko | https://www.pexels.com/video/chess-pieces-6689888/ |
| 4 | Runner training on a track | KoolShooters | https://www.pexels.com/video/side-view-of-a-man-running-at-a-track-8533913/ |
| 5 | Teammates playing badminton together | SHVETS production | https://www.pexels.com/video/teammates-playing-badminton-together-8053487/ |

The source clips are trimmed, resized, lightly color-balanced and connected with 0.35-second dissolves. The exported 18.625-second H.264 files contain no audio and use frequent keyframes for responsive seeking. Desktop export: `public/video/shuttle-story-scroll.mp4` (1280×720). Mobile export: `public/video/shuttle-story-scroll-mobile.mp4` (540×960). First-frame posters are stored beside the video files.

License references: https://www.pexels.com/license/ and https://help.pexels.com/hc/en-us/articles/360042295214-Can-I-use-the-photos-and-videos-for-a-commercial-project
