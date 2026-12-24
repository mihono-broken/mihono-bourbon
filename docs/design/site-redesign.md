# Mihono Bourbon fan page

The owner approved the original redesign on 2026-12-23. The [mockup](mockup/index.html) records that version. This revision keeps the palette, the circle and the official art, and gives the English name the space beside Bourbon’s outstretched hand.

## Goal

Introduce someone to Mihono Bourbon from *Umamusume: Pretty Derby*. Start with a family joke, explain why she wants the Triple Crown, then show how she treats the friend who beats her. The racehorse’s record gives that ambition a second meaning.

Keep the page in English. Leave out the old games, training guides, calculators, archive and offline mode. No build step, external embeds, analytics or third-party requests on page load.

## Reading order

0. A sticky header links to four sections and always says “Unofficial fan site”. The page should look as polished as an official one without passing for one: no Cygames or game logos, and the notice stays visible.
1. The hero opens with her official catchphrase and lets visitors switch between five outfits. “Give her an order” cycles through lines from the English version of the game. A strip below it lists her profile. It sets her Japanese name in white above the larger English one, clear of the yellow circle, and the thunder joke sits with her other habits. On phones the name sits above the art.
2. The biography covers the distance problem, her father and her training. Only the four short habits use a ruled list.
3. The staring contest belongs beside those habits. Hide it when JavaScript is unavailable.
4. Rice Shower gets the larger blue panel and a scene from season two. Five other friends follow in short paragraphs.
5. The horse’s debut introduces the eight races. Tags mark the three Triple Crown races. The bars run once at one speed when the chart scrolls into view, and Rice Shower passes at 2,900 of 3,000 metres. Without JavaScript or with reduced motion they show the results straight away. End with the final encounter with Rice Shower and the margin that cost him the Triple Crown.
6. The two playable versions with their skills, then seven support card illustrations (Pal-Assisted Training is cropped to her reflection) with the titles, rarities and types GameTora lists. Tapping a small Bourbon makes her hop.
7. Recommend one episode, one chapter and one solo. Link to English pages on the Umamusume Wiki and say that it’s fan-run; the official Japanese pages are in the sources.
8. A small Bourbon chases a small Rice along the bottom edge as the page scrolls, as in the episode 7 clip, and catches up at the end. Thunder, the phone crash and the staring contest’s slow lean are the other toys. Nothing moves with reduced motion.
9. The Crunchyroll clip is a link that becomes a youtube-nocookie player when clicked, so nothing third-party loads before that.
10. Keep the unofficial status and copyright visible. Put supporting sources in native `details` so they work without scripts.

## Visuals and interaction

- Use Bourbon’s pink `#ee60a1` for the hero and footer, with ink `#3a1420` for the text. The yellow circle `#f0ed41` echoes the silks and marks Bourbon in the chart. Reserve blue `#3d3a8c` for Rice, grey `#e4e7ec` for the chart background and neon blue `#3cfcfc`, sampled from her ear ring, for selection, focus, the ring in the hero and the contest’s scan line.
- Serve M PLUS 1 locally as a variable WOFF2. Keep the English alphabet, the seven katakana in her name, digits, punctuation and fractions, plus the copyright symbol. Regenerate from the original with FontTools when adding characters. Ship the SIL Open Font License.
- Use the existing Cygames WebP exports of Bourbon in racing, uniform and Starting Future outfits, and Rice Shower in uniform. Keep dimensions and alt text on each image. The [fan work guidelines](https://umamusume.com/fan-createdguide/) do not establish permission to redistribute official art.
- On Start, focus the button and instantly center the contest before starting the timer. On very short screens prioritize the portrait. The first 700 ms count but ignore incidental input while the portrait is in view. Pointer movement, a tap, scrolling, a key or a resize ends the round after that. The ending gesture must not restart it. Announce results politely and keep the clock silent. Store the best time locally when possible, otherwise in memory.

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

- The [official profile](https://umamusume.jp/character/mihonobourbon/) gives her ambition, nickname and upbringing. [Pixiv Encyclopedia](https://dic.pixiv.net/a/ミホノブルボン(ウマ娘)) covers her father’s joke, his reaction to her ambition, their training and the doubts about distance. [GameTora](https://gametora.com/umamusume/characters/mihono-bourbon) lists race distances and character details. [Umamusume Wiki](https://umamusu.wiki/Mihono_Bourbon) covers her personal rule, wallpaper, friendships and colours.
- [Rice Shower’s profile](https://umamusume.jp/character/riceshower/) supplies her art. The [official episode 7 guide](https://anime-umamusume.jp/archive/2nd/story/id_07.html) describes her decision to sit out. The [Japanese synopsis](https://ja.wikipedia.org/wiki/ウマ娘_プリティーダービー_(アニメ)) describes Bourbon calling Rice her hero. The [episode summaries](https://en.wikipedia.org/wiki/List_of_Umamusume:_Pretty_Derby_episodes) place the conversation in season two. Paraphrase the scene without inventing dialogue.
- The [Japan Racing Association](https://www.jra.go.jp/gallery/3minmeiba/horse34/) lists all eight races. [JRA-VAN](https://jra-van.jp/fun/memorial/1989103049.html) covers the doubts about distance, winning margins and injury. [Japanese Wikipedia](https://ja.wikipedia.org/wiki/ミホノブルボン) supplies the remaining margins, the debut and the pass in the final 100 metres.
- See [Main Story, Part 1](https://umamusume.jp/contents/game/mainstory/part1/) for Rice joining Team Sirius and [Winning Live 26](https://umamusume.lantis.jp/discography/winning-live-26/) for tracks three and four.

## Hosting

GitHub Pages serves the site under `/mihono-bourbon/`. The workflow stages only `index.html`, `style.css`, `site.js`, `sw.js` and `assets/`. Use relative local paths. Social metadata points to the public page and preview. The old `sw.js` path removes only `mb-archive-*` caches and unregisters the worker.

## Verification

- Inspect full-page screenshots at 360, 390, 768, 1000, 1280 and 1440 px. Check for overflow, missing assets, console errors, external requests and missing glyphs, including expanded credits and game results.
- At 390 × 844 and 360 × 640, scroll just far enough to see Start with the portrait below the viewport. Start with pointer, touch and keyboard. Check the entire portrait immediately and after the grace period. End with movement, tap, key and scroll, including a scroll that takes her offscreen during the grace period. Check blocked storage and accidental restarts.
- Test reduced motion and JavaScript disabled. Verify the eight races and the source disclosure remain usable. Require 4.5:1 text contrast and 3:1 for large type. Keep cold first load under 500 KB at 1280 px and 1× density.
