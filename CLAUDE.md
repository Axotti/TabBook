# Tab Book – project handoff

Songsterr-style guitar tab viewer for a phone, built as a single-page PWA. It has no build step and no framework: plain HTML/CSS/JS in `index.html`.
The owner is a beginner guitarist and uses it mostly on mobile. Keep the UI simple, touch-friendly (≥40–44px targets) and readable in both portrait and landscape.

## Files
| File | Purpose |
|---|---|
| `index.html` | The whole app: styles, markup, script (one `<script>` block, wrapped in `{ }`) |
| `manifest.webmanifest` | PWA manifest: `display: fullscreen`, `orientation: any`, icons |
| `sw.js` | Service worker: network-first (same-origin fetches use `cache:'no-cache'` to get past GitHub Pages' 10-min HTTP cache), offline fallback. Only caches same-origin + Google Fonts. **When shipping changes, bump `VERSION` in sw.js and `APPVER` in index.html together** (the version shows in the meta line, the sync info and the footer). The page checks for a new SW on start and when it comes back to the front, and reloads once when a new SW takes control (not while syncing). |
| `icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png` | App icons (flat in root on purpose – easier upload from a phone) |

Hosting: **GitHub Pages** from `main` / root. Repo: https://github.com/Axotti/TabBook, live at https://axotti.github.io/TabBook/. Pushing to `main` redeploys (remember to bump `VERSION` in `sw.js`).
There is also a preview copy as a claude.ai artifact, but YouTube embeds are blocked there, so the video only works when hosted.

## Features (done)
- **Tab rendering**: the parser reads lines like `e|--5-3-|--1-0-|` (string name + `|`-separated bars, several blocks get appended per string). Each bar renders as its own `.bar` div (a `<pre>` of all strings) inside a `.sys` flex row.
- **Even bars**: `parse()` stretches every bar to the widest bar's width (`stretch()`): each note run (anything that isn't `-`/space, e.g. `12`, `5h7`) moves to `round(col·W/w)`, gaps become dashes. Display only – the stored tab text is unchanged, and note syncs stay valid because the note count/order doesn't change.
- **Auto reflow**: the bars per line are computed from the measured monospace char width vs. the container width (the `#probe` span), and re-run on a `ResizeObserver`. Portrait fits about 2 bars at 16px, landscape fits more.
- **Controls**: song picker, − / + font size (10–30px), "Only used strings" (hides strings with no fret numbers), red bar numbers.
- **Landscape button**: tries `requestFullscreen` + `screen.orientation.lock('landscape')`. If the screen isn't actually sideways (e.g. iOS), it falls back to CSS-rotating `#page` 90° (`.rot`). When the viewport really is landscape, `.full` removes the rotation. It uses the `--vw/--vh` CSS vars set from `innerWidth/innerHeight`.
- **Add / Edit / Delete own tabs**: a bottom-sheet dialog (`#dlg`) with song name, optional YouTube link, and tab text. Delete needs a second tap. The parser validates the tab.
- **Tab checker** (`fixTab(src)` → `{text, fixes[]}`, used by the dialog): runs on paste and on Save. A Save that changes something stops once and lists the fixes; the second Save goes through, because the fixer changes nothing on text it already fixed (keep it that way). "Undo fixes" restores the pasted text and saves it as-is. A live summary (`#check`: strings · bars · notes) updates while typing. It fixes: long dashes → `-`, missing string names (6 lines → e B G D A E, 4 → G D A E), lower/upper-case names (top E → `e`, bottom → `E`), text after the last bar line (`x2`, `(repeat)`), `||` `|:` `:|` → `|`, missing start/end `|`, bar lines that don't line up between strings (re-cut to the most common layout), short lines padded with `-`, and strings missing from some blocks (filled with empty bars so bars don't slide). Non-tab lines (lyrics, chord names, headings) are kept as they are; a line only counts as tab if it is ≥60% `-`, digits and `|`.
- **YouTube + sync (Songsterr-like)**:
  - Uses the YouTube IFrame API (`playsinline`). The player sits in `#vbox` with play/pause, speed 0.5/0.75/1×, Follow (auto-scroll), and Small video.
  - **Sync mode** has two ways to tap along (toggle in the sync panel, remembered as `store.smode`):
    - **Each note** (default): the user taps once per note; the next note to tap gets a dashed outline (`.f.next`). Done early → `fillNotes()` guesses the rest from tab column spacing × the tempo of the last ≤8 taps. Stored in `store.nsync[key]`, `N.length+1` entries (last = end).
    - **Each bar**: one tap per bar start. Done early → `fill()` uses the average of the last ≤4 bar lengths. Stored in `store.sync[key]`, `n+1` entries. Notes inside a bar are then placed by their column position (skipping the usual 1–2 leading dashes, `lead()`).
    - A new sync of either kind deletes the other one; Clear deletes both.
  - **Note events** (`notes(p)` → `N`): one event `{k,c,e}` per column where a note/chord starts in bar `k` (overlapping multi-digit frets are merged). Digits render as `<span class="f" data-c="col">`.
  - **Timeline** (`buildTL()` → `TL={mode,ev:[{k,c,e,t}],end}`) is rebuilt after every render and sync change. The `requestAnimationFrame` loop (`tick`) finds the current event and `show(i)` lights up its bar (`.on`), its digits (`.f.hit`) and a column box (`.cur`); it scrolls the bar into view when Follow is on. Bar-mode bars with no note at the start get a pseudo-event with `c:-1` so the bar still highlights.
  - Tapping a note seeks the video to that note; tapping elsewhere in a bar seeks to the bar's first event. `onError` shows a message if embedding is disabled.
- **Persistence**: everything lives in `localStorage['tabbook']`: `{size, hide, rot, song, follow, mini, mine:[{title,tab,video}], smode, sync:{"<videoId>|<title>":[bar times…]}, nsync:{…same key…:[note times…]}}`.

## Built-in songs (`BUILTIN` array in index.html)
- **La peace** – video `HeRxRizi0GQ` ("It's La Peace Meme (Easy Guitar Tabs Tutorial)"), 8 bars, uses only the e and B strings.

## Not yet tested
- Real YouTube playback and note-sync tapping on a phone (only tested with a fake player in the desktop browser pane; note highlight, bar mode, tap-to-seek worked).
- Fullscreen/orientation lock on a real Android device; CSS-rotate fallback on iPhone.

## Ideas / possible next steps
- Deploy to GitHub Pages and test on the phone.
- Fine-tune the sync: nudge buttons (±0.1 s offset) instead of a full re-sync.
- Loop a bar range (A–B practice loop) and a count-in.
- Repeats: map the tab bars onto a video that plays the riff several times.
- Export/import of own tabs + syncs as JSON (localStorage is per device).
