# Mihono Bourbon

An unofficial, noncommercial fan page about Mihono Bourbon from *Umamusume: Pretty Derby* and the racehorse she was named after.

Serve this folder over HTTP, for example with `python3 -m http.server --bind 127.0.0.1`, and open `http://127.0.0.1:8000/`. The scripts use ES modules. There is no build step. The page is in English. Local assets use relative paths so the same files work under `/mihono-bourbon/`. The links to Japanese sources are labelled. Every page can be read without JavaScript: Races shows its table of results, Horse its family notes and figures, and Gallery all of its pictures. `tests/pages.test.mjs` checks that those copies match the data the scripts use.

The optional staring contest brings Bourbon into view before timing starts. Press Start with a pointer, touch or keyboard. After a short grace period, moving the pointer, tapping, scrolling or pressing a key ends the round. The best time stays in local storage when available.

[Races](races.html) uses WebGL2 or a flat canvas to replay the race model. Run `node --test` on Node 22 to check the eight results, the interpolation and the static copies. [Timeline](timeline.html) links to each source. [Gallery](gallery.html) uses local thumbnails and supports links such as `gallery.html#fugue`. See the [page designs and course notes](docs/design/more-pages.md).

The Pages workflow stages the four pages, their scripts and styles, `race-model.js`, `sw.js` and `assets/`. The deploy also runs `scripts/optimize.mjs`, which inlines each page’s styles, versions the scripts and switches on the service worker. The source files work without it, so there’s still no build step while editing. The service worker keeps pictures, fonts and scripts on the visitor’s device; pages open from there too, and refresh themselves when a new build is out. The [design notes](docs/design/site-redesign.md) and original mockup stay out of the published files.

## Credits

- Character art © Cygames, Inc. [Mihono Bourbon](https://umamusume.jp/character/mihonobourbon/) and [Rice Shower](https://umamusume.jp/character/riceshower/). See the [fan work guidelines](https://umamusume.com/fan-createdguide/). The running chibis on Races are our edit of the standing ones (`scripts/run-cycle.py`). The artwork remains the property of its rights holders.
- [M PLUS 1](https://github.com/google/fonts/tree/main/ofl/mplus1) includes the English alphabet and the symbols used in the page and contest. When adding characters, regenerate the variable WOFF2 with FontTools from the original font. The [SIL Open Font License](assets/OFL.txt) is included.
- The page lists the sources for the character, race record, stories and music.
