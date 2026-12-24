#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$ROOT/public/video"

fetch_clip() {
  local id="$1"
  local file="$2"
  curl --fail --location --retry 3 --retry-delay 2 \
    "https://videos.pexels.com/video-files/$id/$id-hd_1920_1080_25fps.mp4" \
    --output "$TMP/$file"
}

fetch_clip 8052834 badminton.mp4
fetch_clip 9058477 table-tennis.mp4
fetch_clip 6689888 chess.mp4
fetch_clip 8533913 athletics.mp4
fetch_clip 8053487 doubles-badminton.mp4

build_film() {
  local width="$1"
  local height="$2"
  local crf="$3"
  local output="$4"

  ffmpeg -y -nostdin -hide_banner -loglevel error \
    -ss 0.25 -t 4 -i "$TMP/badminton.mp4" \
    -ss 5.6 -t 4 -i "$TMP/table-tennis.mp4" \
    -ss 1.0 -t 4 -i "$TMP/chess.mp4" \
    -ss 1.3 -t 4 -i "$TMP/athletics.mp4" \
    -ss 1.2 -t 4 -i "$TMP/doubles-badminton.mp4" \
    -filter_complex "\
[0:v]trim=duration=4,setpts=PTS-STARTPTS,fps=24,scale=$width:$height:force_original_aspect_ratio=increase,crop=$width:$height,setsar=1,eq=contrast=1.05:saturation=1.08:brightness=-0.01,format=yuv420p,settb=AVTB[v0];\
[1:v]trim=duration=4,setpts=PTS-STARTPTS,fps=24,scale=$width:$height:force_original_aspect_ratio=increase,crop=$width:$height,setsar=1,eq=contrast=1.05:saturation=1.08:brightness=-0.01,format=yuv420p,settb=AVTB[v1];\
[2:v]trim=duration=4,setpts=PTS-STARTPTS,fps=24,scale=$width:$height:force_original_aspect_ratio=increase,crop=$width:$height,setsar=1,eq=contrast=1.05:saturation=1.08:brightness=-0.01,format=yuv420p,settb=AVTB[v2];\
[3:v]trim=duration=4,setpts=PTS-STARTPTS,fps=24,scale=$width:$height:force_original_aspect_ratio=increase,crop=$width:$height,setsar=1,eq=contrast=1.05:saturation=1.08:brightness=-0.01,format=yuv420p,settb=AVTB[v3];\
[4:v]trim=duration=4,setpts=PTS-STARTPTS,fps=24,scale=$width:$height:force_original_aspect_ratio=increase,crop=$width:$height,setsar=1,eq=contrast=1.05:saturation=1.08:brightness=-0.01,format=yuv420p,settb=AVTB[v4];\
[v0][v1]xfade=transition=fade:duration=0.35:offset=3.65[x1];\
[x1][v2]xfade=transition=fade:duration=0.35:offset=7.30[x2];\
[x2][v3]xfade=transition=fade:duration=0.35:offset=10.95[x3];\
[x3][v4]xfade=transition=fade:duration=0.35:offset=14.60,format=yuv420p[out]" \
    -map '[out]' -an -c:v libx264 -preset medium -crf "$crf" \
    -profile:v high -pix_fmt yuv420p -r 24 -g 12 -keyint_min 12 \
    -sc_threshold 0 -movflags +faststart "$output"
}

build_film 1280 720 22 "$ROOT/public/video/shuttle-story-scroll.mp4"
build_film 540 960 23 "$ROOT/public/video/shuttle-story-scroll-mobile.mp4"

ffmpeg -y -nostdin -hide_banner -loglevel error \
  -ss 1.2 -i "$ROOT/public/video/shuttle-story-scroll.mp4" \
  -frames:v 1 -vf scale=1280:720 -c:v libwebp -quality 84 \
  "$ROOT/public/video/shuttle-story-poster.webp"
ffmpeg -y -nostdin -hide_banner -loglevel error \
  -ss 1.2 -i "$ROOT/public/video/shuttle-story-scroll-mobile.mp4" \
  -frames:v 1 -vf scale=540:960 -c:v libwebp -quality 82 \
  "$ROOT/public/video/shuttle-story-poster-mobile.webp"

for file in "$ROOT"/public/video/shuttle-story-scroll*.mp4; do
  duration="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$file")"
  [[ "$(printf '%.3f' "$duration")" == "18.625" ]] || {
    echo "Unexpected film duration for $file: $duration" >&2
    exit 1
  }
done

echo "Generated scroll film assets:"
ls -lh "$ROOT"/public/video/
