# Mihono Bourbon

An unofficial, noncommercial fan page about Mihono Bourbon from *Umamusume: Pretty Derby* and the racehorse she was named after.

Open `index.html` in a browser. There is no build step. The page is in English. Local assets use relative paths so the same files work under `/mihono-bourbon/`. The links to Japanese sources are labelled. The biography, race chart, recommendations and expandable sources work without JavaScript.

The optional staring contest brings Bourbon into view before timing starts. Press Start with a pointer, touch or keyboard. After a short grace period, moving the pointer, tapping, scrolling or pressing a key ends the round. The best time stays in local storage when available.

The Pages workflow stages only `index.html`, `style.css`, `site.js`, `sw.js` and `assets/`. The service worker removes old archive caches and unregisters itself. The [design notes](docs/design/site-redesign.md) and original mockup stay out of the published files.

## Credits

- Character art © Cygames, Inc. [Mihono Bourbon](https://umamusume.jp/character/mihonobourbon/) and [Rice Shower](https://umamusume.jp/character/riceshower/). See the [fan work guidelines](https://umamusume.com/fan-createdguide/). The artwork remains the property of its rights holders.
- [M PLUS 1](https://github.com/google/fonts/tree/main/ofl/mplus1) includes the English alphabet and the symbols used in the page and contest. When adding characters, regenerate the variable WOFF2 with FontTools from the original font. The [SIL Open Font License](assets/OFL.txt) is included.
- The page lists the sources for the character, race record, stories and music.
