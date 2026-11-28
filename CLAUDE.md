# Tab Book – project handoff

Songsterr-style guitar tab viewer for a phone, built as a single-page PWA. It has no build step and no framework: plain HTML/CSS/JS in `index.html`.
The owner is a beginner guitarist and uses it mostly on mobile. Keep the UI simple, touch-friendly (≥40–44px targets) and readable in both portrait and landscape.

## Files
| File | Purpose |
|---|---|
| `index.html` | The whole app: styles, markup, script (one `<script>` block, wrapped in `{ }`) |
| `manifest.webmanifest` | PWA manifest: `display: fullscreen`, `orientation: any`, icons |
| `sw.js` | Service worker: network-first, offline fallback. Only caches same-origin + Google Fonts. **Bump `VERSION` when shipping changes.** |
| `icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png` | App icons (flat in root on purpose – easier upload from a phone) |

Hosting: **GitHub Pages** from `main` / root. Repo: https://github.com/Axotti/TabBook, live at https://axotti.github.io/TabBook/. Pushing to `main` redeploys (remember to bump `VERSION` in `sw.js`).
There is also a preview copy as a claude.ai artifact, but YouTube embeds are blocked there, so the video only works when hosted.

## Features (done)
- **Tab rendering**: the parser reads lines like `e|--5-3-|--1-0-|` (string name + `|`-separated bars, several blocks get appended per string). Each bar renders as its own `.bar` div (a `<pre>` of all strings) inside a `.sys` flex row.
- **Auto reflow**: the bars per line are computed from the measured monospace char width vs. the container width (the `#probe` span), and re-run on a `ResizeObserver`. Portrait fits about 2 bars at 16px, landscape fits more.
- **Controls**: song picker, − / + font size (10–30px), "Only used strings" (hides strings with no fret numbers), red bar numbers.
- **Landscape button**: tries `requestFullscreen` + `screen.orientation.lock('landscape')`. If the screen isn't actually sideways (e.g. iOS), it falls back to CSS-rotating `#page` 90° (`.rot`). When the viewport really is landscape, `.full` removes the rotation. It uses the `--vw/--vh` CSS vars set from `innerWidth/innerHeight`.
- **Add / Edit / Delete own tabs**: a bottom-sheet dialog (`#dlg`) with song name, optional YouTube link, and tab text. Delete needs a second tap. The parser validates the tab.
- **YouTube + sync (Songsterr-like)**:
  - Uses the YouTube IFrame API (`playsinline`). The player sits in `#vbox` with play/pause, speed 0.5/0.75/1×, Follow (auto-scroll), and Small video.
  - **Sync mode**: the user taps a big button at the start of each bar. After ≥2 taps, **Done** fills the remaining bars with the average of the last ≤4 bar lengths (`fill()`). The stored array has `n+1` entries (the last one is the end of the final bar).
  - A `requestAnimationFrame` loop (`tick`) highlights the current bar (`.on`) and moves a red cursor (`.cur`) linearly through it, then scrolls it into view when Follow is on.
  - Tapping a bar seeks the video there. `onError` shows a message if embedding is disabled.
- **Persistence**: everything lives in `localStorage['tabbook']`: `{size, hide, rot, song, follow, mini, mine:[{title,tab,video}], sync:{"<videoId>|<title>":[times…]}}`.

## Built-in songs (`BUILTIN` array in index.html)
- **La peace** – video `HeRxRizi0GQ` ("It's La Peace Meme (Easy Guitar Tabs Tutorial)"), 8 bars, uses only the e and B strings.

## Not yet tested
- Real YouTube playback on a phone (only tested with a fake player in headless Chromium; highlight, cursor and scroll worked).
- Fullscreen/orientation lock on a real Android device; CSS-rotate fallback on iPhone.

## Ideas / possible next steps
- Deploy to GitHub Pages and test on the phone.
- Fine-tune the sync: nudge buttons (±0.1 s offset) instead of a full re-sync.
- Loop a bar range (A–B practice loop) and a count-in.
- Repeats: map the tab bars onto a video that plays the riff several times.
- Note-level timing (a cursor that jumps per note column instead of moving linearly).
- Export/import of own tabs + syncs as JSON (localStorage is per device).
