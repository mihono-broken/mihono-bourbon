# Site redesign: a fan site about Mihono Bourbon

Status: approved by the owner on 2026-12-23. Mockup: [mockup/index.html](mockup/index.html) (4 of the 7 sections; it is the reference for look, spacing and tone).

## Goal
One long page that makes someone like Mihono Bourbon, the *Umamusume: Pretty Derby* character. Replace all UI and all copy.

## Out of scope
Training guides, build presets, stamina calculator, pace simulator, terminal, achievements, quiz, wallpaper studio, trainer card, synth music, command palette, themes, PWA, "AI assistant persona" framing, invented telemetry. Game guides go stale and GameTora does them better.

## Key decisions
1. **One page, no build step.** `index.html`, `style.css`, `site.js`, `assets/`. Delete only these tracked files with `git rm`: `app.js`, `styles.css`, `manifest.json`, `aptitudes.html`, `archive.html`, `dossier.html`, `lab.html`, `legend.html`, `rivalry.html`, `training.html`, `modules/`, `dist/`, `scripts/`, and the old `assets/`. Rewrite `index.html`, `README.md`, `sw.js` and `.github/workflows/pages.yml` in place. Keep `docs/`. Git history keeps the old site (`62d4d29`). Published files: `index.html`, `style.css`, `site.js`, `sw.js`, `assets/`, never `docs/`.
2. **Look.** Her two official image colours: pink `#ee60a1` and yellow `#f0ed41`. The real horse's silks were pink with yellow circles, so the yellow circle is the one repeated motif: behind her in the hero, and as her marker in the race chart. Ink is her hair, `#3a1420`. Light grey `#e4e7ec` for the metal, cyan `#5fd8ea` for focus rings only, `#3d3a8c` for Rice Shower only. Pink is a fill, never text on white (contrast). One palette in light and dark mode.
3. **Type.** M PLUS 1 (OFL) at 400/500/700/900, because it covers Latin and Japanese in one design. Self-hosted WOFF2, subset to the characters used after the copy is final, including digits and fractions; ship the OFL text. No request to Google.
4. **Language.** English, with Japanese names marked `lang="ja"`. The old 250 KB machine-made Japanese layer goes.
5. **One toy.** A staring contest, because that is her official strong point. It ends when the visitor moves the pointer, scrolls, touches or presses a key. Best time is kept in `localStorage`, in try/catch. The first 700 ms ignore input but count towards the time. The button stays in place and focused, is inactive while running, and the gesture that ends a round can't start the next one. Best time shows after each round. Without JavaScript the section is hidden. The result is announced with `aria-live="polite"`; the running clock is not announced.
6. **Copy.** Plain and dry. Every fact traces to a source in the table below. No invented quotes, thoughts or telemetry. "She" is the character, "he" is the horse.
7. **Service worker.** The old site registered `sw.js`. Pages has been off, but old visitors may still have it, so ship a small `sw.js` at the same path that activates at once, deletes only `mb-archive-*` caches and unregisters itself.

## Page, top to bottom
| # | Section | Content |
|---|---|---|
| 1 | Hero | Art, name in both scripts, one line. No buttons. |
| 2 | Who she is | Short bio and the six quirks, as in the mockup |
| 3 | The people around her | Rice Shower (best friend and rival) gets half the section. Then short lines: Nishino Flower, roommate; Sakura Bakushin O, classmate who calls her a Classics rival though they don't run the same distances; Smart Falcon, leader of the Runaway Sisters, the idol group she's in; Manhattan Cafe, who climbs mountains with her; Transcend, who tries to teach her technology and fails |
| 4 | The real horse | The 8-race chart, then three short stories: the debut, where he was 10th of 13 at the third corner and still won; the dam who was going to be put down until he started winning; trainer Tameo Toyama on why he ran the Kikuka Sho ("human greed"; marked as our translation from the Japanese). Ends with his injuries, Toyama's death in May 1993, and the horse's own on 22 February 2017, two months before his 28th birthday |
| 5 | Staring contest | As in the mockup |
| 6 | Watch, read, listen | Anime Season 2 (the Rice Shower arc), Season 3, *Umayon*; her Main Story chapter; songs: "Absolute Faith" (solo), "Never Looking Back", "Nigekiri! Fallin' Love". Links go to official pages only |
| 7 | Sources and credits | Source list, © Cygames notice, "unofficial fan site, not for profit" |

No nav bar: a skip link at the top and in-page headings are enough for one page.

## Race data (JRA record; margins from ja.wikipedia)
| Date | Race | Course | m | Time | Result |
|---|---|---|---|---|---|
| 1991-09-07 | Debut | Chukyo | 1000 | 0:58.1 | 1st, 1¼ lengths |
| 1991-11-23 | Allowance | Tokyo | 1600 | 1:35.1 | 1st, 6 |
| 1991-12-08 | Asahi Hai Sansai Stakes (G1) | Nakayama | 1600 | 1:34.5 | 1st, nose |
| 1992-03-29 | Spring Stakes (G2) | Nakayama | 1800 | 1:50.1 | 1st, 7 |
| 1992-04-19 | Satsuki Sho (G1) | Nakayama | 2000 | 2:01.4 | 1st, 2½ |
| 1992-05-31 | Tokyo Yushun (G1) | Tokyo | 2400 | 2:27.8 | 1st, 4 |
| 1992-10-18 | Kyoto Shimbun Hai (G2) | Kyoto | 2200 | 2:12.0, JRA record | 1st, 1½ |
| 1992-11-08 | Kikuka Sho (G1) | Kyoto | 3000 | 3:05.2 | 2nd, 1¼ behind Rice Shower |

The page shows race, month, distance and result; the rest is reference. A short note says the last two dots show finishing order, not the gap.

The old site had the debut as 1200 m in 1:10.0. JRA says 1000 m in 0:58.1.

## Sources
- Character: umamusume.jp/character/mihonobourbon, gametora.com/umamusume/characters/mihono-bourbon, umamusu.wiki/Mihono_Bourbon
- Horse: jra.go.jp/gallery/3minmeiba/horse34, jra-van.jp/fun/memorial/1989103049.html, ja.wikipedia.org ミホノブルボン, umamusu.wiki/IRL:Mihono_Bourbon
- Rules for fan works: umamusume.com/fan-createdguide

Section 6 items must be checked against an official page before they are written; drop any that can't be, and add the pages used to the source list.

## Art
Four official full-body visuals from umamusume.jp (1125 × 1980, transparent): racing outfit (hero), uniform (section 2), Starting Future (staring contest, cropped to head and shoulders). The three exports in `mockup/` are final crops. Rice Shower's official visual for section 3. Exported as WebP at up to 2× display size, with `width`/`height` set and alt text. The guidelines cover fan-made works and don't grant a right to reuse official art, so a public site carries some takedown risk.

## Hosting
GitHub Pages at https://mihono-broken.github.io/mihono-bourbon/ (owner's decision, 2026-12-23). The repo is public. `.github/workflows/pages.yml` is rewritten to copy only the published files into `_site/` and upload that. All URLs are relative, because the site lives under `/mihono-bourbon/`.

## Stages
1. Assets: art, font subsets. 2. Page and styles. 3. Staring contest, `sw.js`. 4. Remove old files, rewrite `README.md`. 5. Cross-family review of the diff. 6. Hosting.

## Verification
- Screenshots at 360, 728 and 1280 px, and no sideways scroll at 360.
- No console errors, no third-party requests, no missing files.
- Every fact on the page matched to a source above.
- Staring contest: starts, ends on pointer, key, scroll and touch, survives blocked storage, works by keyboard.
- Text contrast at least 4.5:1, or 3:1 for the large white katakana (3.08:1 on pink); it must never touch the yellow circle. Check 561 px too, where the phone layout ends. Page usable with `prefers-reduced-motion` and without JavaScript (the race list is in the HTML, not built by script).
- First load under 500 KB transferred, cold cache, 1280 px at 1×, before scrolling.
