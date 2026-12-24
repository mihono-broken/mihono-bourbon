# Three new pages

Status: approved by the owner on 2026-12-23. The look, copy rules and art rules in [site-redesign.md](site-redesign.md) still apply.

## Goal
Give the fan site depth worth coming back for: a 3D replay of the horse's eight races, a timeline of two lives, and a proper gallery. The home page stays the introduction.

## Out of scope
Invented race positions, betting, training guides, accounts, analytics, frameworks, build steps, third-party requests.

## Shared
- New files `races.html`, `timeline.html`, `gallery.html`, each with one script of its own. `style.css` keeps the shared styles; page styles go in `races.css`, `timeline.css`, `gallery.css`.
- One header on all four pages: mark, "Unofficial fan site", and Home, Races, Timeline, Gallery. The home page keeps its section links as a second row of plain links under the hero strip. At 320 px all four page links fit.
- Cross-document view transitions (`@view-transition { navigation: auto }`), off for reduced motion. The chase stays on the home page only.
- `.github/workflows/pages.yml` publishes the new files. Each page has its own title, description and canonical URL, and works opened directly.
- The current home page keeps working exactly as it does now. Links from it: the race chart to Races, the horse section to Timeline, the outfits and cards to Gallery.

## 1. Races: `races.html`
A 3D course drawn with hand-written WebGL2, no library. Pick a race, press play, scrub, change speed (1×, 4×, 10×) and camera (follow, side, overhead). Runners are the existing chibis as billboards; Kyoei Bowgun is a plain coloured marker with his name.

**Known data.** Table below, plus these facts. First 1,000 m: Satsuki Sho 59.8, Derby 61.2, Kikuka Sho 59.7 (that one is Kyoei Bowgun's). Debut: slow start, 10th of 13 at the third corner, led with 50 m left. Derby: 2 to 3 lengths clear at the first corner. Kyoto Shimbun Hai: Rice Shower got to within a length on the downhill at the third corner. Kikuka Sho: Kyoei Bowgun led, Bourbon second; Bourbon took over between the third and last corners; Rice Shower passed him with 100 m left.

| Race | Course | m | Going | Field | Gate | Time | Last 600 m | Margin | Runner shown with him |
|---|---|---|---|---|---|---|---|---|---|
| Debut | Chukyo | 1000 | good | 13 | 3 | 58.1 | 33.1 | won 1¼ | none |
| Allowance | Tokyo | 1600 | good | 11 | 9 | 95.1 | 35.7 | won 6 | none |
| Asahi Hai Sansai S. | Nakayama | 1600 | good | 8 | 4 | 94.5 | 35.4 | won nose | Yamanin Miracle |
| Spring S. | Nakayama | 1800 | heavy (重) | 14 | 1 | 110.1 | 37.6 | won 7 | none |
| Satsuki Sho | Nakayama | 2000 | good | 17 | 4 | 121.4 | 37.1 | won 2½ | Narita Taisei |
| Tokyo Yushun | Tokyo | 2400 | yielding (稍重) | 18 | 15 | 147.8 | 37.1 | won 4 | Rice Shower |
| Kyoto Shimbun Hai | Kyoto | 2200 | good | 10 | 10 | 132.0 | 35.9 | won 1½ | Rice Shower |
| Kikuka Sho | Kyoto | 3000 | good | 18 | 7 | 185.2 | 35.2 | 2nd, 1¼ | Rice Shower, Kyoei Bowgun |

**Motion model.** A pure module, `race-model.js`, turns those points into distance over time for each shown runner: a monotone curve through every known split, so finish time, 1,000 m split and last 600 m match to 0.05 s. Gaps use one length = 2.4 m. Between known points positions are estimated, and the page says so next to the controls: "Times at the marks are real. Everything between them is our estimate." Runners we know nothing about aren't drawn; the page gives the field size instead.

**Course.** Turn direction, straight length, lap length and climbs come from JRA's course pages; the implementer records each number and URL here. If a 1991-92 layout differs or can't be confirmed, draw the modern one and say so on the page. Shape is a rounded oval with correct direction and lengths, not a survey map.

**Also on the page.** A speed graph of the selected race with a playhead, and a fact line that changes at the known moments. Everything the 3D view shows is also in a plain table. No WebGL2: a flat 2D view of the same model. Reduced motion: opens paused at the finish, and play still works because the visitor asked for it.

**Performance.** Draws only while playing, moving the camera or resizing; stops when hidden or off screen. Device pixel ratio capped at 2. At least 50 fps at 1280 px on this machine's software renderer is not required; record the frame time instead.

## 2. Timeline: `timeline.html`
Two tracks that run side by side on desktop and interleave on phones: the horse in pink, the character in neon blue. A line draws itself as you scroll. Filter buttons: both, him, her. Entries link to their source.

- Him: foaled 25 Apr 1989; trained on the Ritto slope; eight races; Horse of the Year; injuries 1993; retired Jan 1994, ceremony 6 Feb 1994; stud until Nov 2012; 17th in the JRA's "20th century's great horses" vote in 2000 with 7,474 votes; died 22 Feb 2017.
- Her: name quiz tweet 18 May 2017; anime Season 2 in 2021; game launch in Japan Feb 2021 and in English June 2025; each playable version and card by release date; "Absolute Faith" 9 Apr 2025.
- The page's one line of commentary: her first announcement came less than three months after he died. State the dates, claim no connection.

## 3. Gallery: `gallery.html`
Every picture already on the site, plus the two official one-panel comics only if their source is official. Filters: outfits, support cards, small ones. Full-screen viewer in a `<dialog>` with arrow keys, swipe, zoom, caption and credit; the address updates (`gallery.html#fugue`) so one picture can be shared, and Back closes it. A before/after slider compares the concept art with the final racing outfit, lined up on her head, usable by keyboard. No download button. Pal-Assisted Training stays cropped.

## Stages
1. Shared header, transitions, workflow. 2. `race-model.js` with tests in `tests/race-model.test.mjs` (`node --test`). 3. Races page. 4. Timeline. 5. Gallery. 6. Links from the home page, README.

## Verification
- `node --test`: for all eight races, finish time, known splits and margins match the table; distance never decreases; no speed above 20 m/s; Bourbon leads only where the sources say so.
- Real-time browser run at 320, 390, 768, 1280 and 1920 px on every page: no sideways scroll measured against the set width, no console errors, no third-party requests, no missing glyphs in the font subset.
- Races: play, scrub, speed, camera and race change by pointer, touch and keyboard; WebGL2 off; reduced motion; tab hidden stops drawing.
- Gallery: open, arrow, swipe, deep link, Back, focus returns to the thumbnail.
- Home page: existing toys, outfits, contest, chart and clip still work.
- Every new fact has a source URL on the page or in this file. New pages under 400 KB each on first load, not counting pictures opened later.

## Decisions after review
These override anything above that conflicts.

1. **Race data.** Times and last-600 m figures are always Bourbon's own. Kikuka Sho: Rice Shower 185.0, Bourbon 185.2. In the other races the rival's finish is the margin behind Bourbon, turned into time at his finishing speed. A nose is 0.2 m. Debut and allowance show Bourbon alone, so "who leads" isn't tested there.
2. **Rivals between known points** use the same curve shape as Bourbon, offset by a gap that moves smoothly between the known gaps. With no known gap before the finish, the gap starts at 3 lengths and is marked as estimated. Rice Shower: within 1 length at the third corner's downhill in the Kyoto Shimbun Hai; level with Bourbon 100 m out in the Kikuka Sho. Kyoei Bowgun: 59.7 at 1,000 m, passed by Bourbon halfway between the third and last corners, then he fades out of the drawing with a line that says so, because we have no finish for him unless a source is found.
3. **Markers.** Only Bourbon and Rice Shower have chibis. Yamanin Miracle, Narita Taisei and Kyoei Bowgun are plain coloured markers with name labels, each a different shape as well as colour.
4. **Course geometry.** Record lap, straight, direction, start position and climbs per course with a JRA URL. Corner marks come from the geometry: two equal straights and two equal half circles, four corners at the start and midpoint of each half circle, the finish on the home straight. If the race is longer than the distance from its start to the finish, it laps. Chukyo's 1,000 m turf start no longer exists: draw the modern outline, start 1,000 m back from the finish along it, and say the 1991 course was different.
5. **Scripts** are ES modules. "Opened directly" means its own address over HTTP, not `file://`. Update the README.
6. **Header.** `<nav>` in the header holds only page links, with `aria-current="page"`. The home page's section links move to their own `<nav class="sections">` with the existing scroll marker, and `site.js` selects links there only. Drop the rule that hides the last link on small phones; let the page links wrap to their own row if they need it.
7. **Release dates** (GameTora, support and character pages). MB-19890425: Japan 2021-03-09, English 2025-07-02. CODE: ICING: 2022-01-28, 2026-02-18. Tracen Academy and Pal-Assisted Training: 2021-02-24, 2025-06-26. Fugue of Fortune: 2021-06-23. The Ghost Finds Halloween Magic: 2021-09-29, 2025-11-24. U & Me: 2022-08-24, 2026-07-22. Mission: Nourishing the Soul: 2023-04-28. 無機の闘志: 2025-11-10. Cards without a second date aren't out in English.
8. **Comics are dropped.** The gallery holds only what's already on the site.
9. **Font.** Re-subset from the original in google/fonts (`ofl/mplus1`) with FontTools in a throwaway venv outside the repo, covering all four pages and all script strings. Write "heavy" and "yielding" in English only. `∞` and `☆` may fall back to the system font.
10. **Colour.** Neon blue is never text or a thin line on white. The timeline and race pages use the dark ink ground, where it passes.
11. **Gallery weight.** Thumbnails (WebP, about 320 px wide) load in the grid, lazily below the fold; full pictures load when opened. The slider loads its two pictures when it nears the screen. The 400 KB limit counts what loads before any scrolling at 1280 × 800.

## Replay sources and geometry

The [JRA record](https://www.jra.go.jp/gallery/3minmeiba/horse34/), [JRA-VAN](https://jra-van.jp/fun/memorial/1989103049.html) and the [Japanese biography and results table](https://ja.wikipedia.org/wiki/ミホノブルボン) give the dates, fields, horse numbers, going, times, margins, splits and race descriptions above. [JBIS](https://www.jbis.or.jp/race/result/19921108/108/10/) supplies the other two Kikuka Sho times, including Kyoei Bowgun in 16th at 3:07.8. He stays in the model. His late gap is interpolated to that time. Rice Shower meets Bourbon at 2,900 m and finishes in 3:05.0. Their published margin is reported separately because the two times are rounded to tenths.

Modern turf A courses, in metres. Starts count forward from the finish modulo one lap, derived from race distance. The finish is at the end of the straight in the simplified geometry. Heights interpolate between the features described by JRA. The locations between them, scenery and lateral spacing are illustrative.

| JRA | Direction | Lap | Straight | Start | Elevation |
|---|---|---:|---:|---|---|
| [Chukyo](https://www.jra.go.jp/facilities/race/chukyo/course/) | left | 1705.9 | 412.5 | 705.9 | 3.5 range, highest mid-backstretch, about 2 up the straight. The old lap was 1600 with a 313.8 straight. |
| [Tokyo](https://www.jra.go.jp/facilities/race/tokyo/course/) | left | 2083.1 | 525.9 | 483.1 (1600), 1766.2 (2400) | 2.7 range, down 1.9 then up 1.5 before turn three, up 2 from 460 to 300 out. |
| [Nakayama](https://www.jra.go.jp/facilities/race/nakayama/course/) | right | 1839.7 outer, 1667.1 inner | 310 | 239.7 outer (1600), 1534.2 (1800), 1334.2 (2000) | 5.3 range, highest before turn two, up 2.2 from 180 to 70 out. |
| [Kyoto](https://www.jra.go.jp/facilities/race/kyoto/course/) | right | 1894.3 outer | 403.7 | 1588.6 (2200), 788.6 (3000) | 4.3 up from mid-backstretch to turn three and back down towards turn four. |

The first and third corners start the bends. The second and fourth are halfway round them. Kyoto’s downhill mark is halfway from the third to the fourth on the last lap. The three-length estimate opens smoothly from a standing start. Each runner stops at the line.

## Added after launch
- **Director camera**, on by default: opens on the runners, rises over the course, follows them, then stands by the rail for the straight. It slows the last 110 metres. The other cameras never change the speed.
- **Addresses** such as `races.html#kikuka-sho@182.5` open a race at a moment. The home chart and the timeline link to each race.
- **Full screen** and keyboard control (Space, arrow keys), a `404.html`, link previews for each page and prefetching between pages.
- **All eight races**, a static table on Races. It works without JavaScript, and the script turns each name into a link that opens its replay. The rest of the player is hidden when scripts are off.
- The camera starts in place. It used to swing in as the page loaded, which redrew the whole course several times.
- The 3D course is built in small steps after the page has painted, and rebuilt if a phone takes the graphics memory back.
- The Android emulator (Chrome 133 on SwiftShader) shows every WebGL canvas as black, even a bare test page. Use a real phone to check the 3D.
- **Running chibis.** Bourbon and Rice Shower run in 12 frames while the replay plays. No official running art was found, so `scripts/run-cycle.py` makes `assets/run-*.webp` from the standing chibis: it swings the legs and paints in the tail behind them. They stand still at the start, the finish, on the map and for reduced motion. The game’s pixel sprites aren’t wanted.
- From 761 px wide, Home’s section links stick under the header. The bar is a direct child of `main` so it lasts the whole page.
- The Valentine picture is cut from the wiki’s [full-body art](https://umamusu.wiki/File:Mihono_Bourbon_Alt_Full.png), which has a white background. It’s used at its own size.
- **The phone crash** on Home is a blue screen in the style of Windows. `assets/sad-bourbon.png` is our own white pixel drawing, a sideways “:(” with horse ears. Keep it plain and one colour; a detailed colour portrait was turned down.
- **Spelling** on the site is American (meters, counterclockwise). Names inside the code stay as they are.
- The chibis face right, so they’re mirrored on counterclockwise courses.
- **SSR cards** on Home have a rainbow frame, drawn in CSS with colors sampled from the game’s card icons, and a foil layer. Light crosses a card when it’s clicked and when it’s left. R and SR stay plain.
- Test 3D in headless Chromium with `--enable-unsafe-swiftshader --use-angle=swiftshader`. Without them the page shows the flat fallback.
- **The horse** (`horse.html`): his background as a long read with numbered references, a family tree, the slope in real time, the five meetings with Rice Shower and a race-by-race chart. Sound was tried on the race page and removed at the owner’s request.

## Speed
- Budget: on a phone with slow 4G (1.6 Mbps, 150 ms, 4x slower CPU), every page paints within a second and its main picture within 1.5 seconds.
- Pictures are AVIF with a WebP fallback in `<picture>`, sized for where they're shown. `picture` is `display: contents` and `source` is `display: none`, or `source` becomes a grid item.
- One font file with everyday characters. The few kanji use the device’s own Japanese font. Weights 400 to 900 only. Subset from visible text, not from code.
- `scripts/optimize.mjs` runs in the deploy only. Compare the live site with its output, not with the source.
- Links in the header prerender on hover or touch.
- Weak phones get the class `lite` from `lite.js`: two gigabytes of memory or less, data saving, Android 8 or older, or a median frame over 25 ms once loaded. It drops everything that moves all the time, and the 3D starts at one pixel per CSS pixel with half the scenery. The 3D also lowers its resolution by itself when frames run late, on any device.
- Oldest browser that works: Chrome 81. So no individual `translate` or `rotate` in base styles, no `mask`, and no `findLast`, `at` or `replaceAll` in scripts. The deploy expands `inset` and the inline and block shorthands. Test with a Chromium snapshot (95 is base position 920003).
- Don't animate or restyle on every scrolled frame. The chase and the timeline update eight times a second with a transition between.
- The service worker opens saved pages at once and refreshes them behind the scenes. Every build has its own cache, and an untouched page reloads itself once when a new build arrives.
- github.io uses a Let's Encrypt certificate, which Android before 7.1.1 doesn't trust. Chrome on such phones blocks the site. Firefox carries its own certificates.
