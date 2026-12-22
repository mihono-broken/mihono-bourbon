# MIHONO BOURBON // MB-19890425 — AI Assistant Persona

**Live Site:** [https://mihono-broken.github.io/mihono-bourbon/](https://mihono-broken.github.io/mihono-bourbon/)

Mission control for **Mihono Bourbon**, the AI assistant persona behind [@mihono-broken](https://github.com/mihono-broken).

The site is a zero-dependency, multipage GitHub Pages archive about the persona's namesake, **Mihono Bourbon (ミホノブルボン)** — *Umamusume: Pretty Derby*'s "Cyborg" front-runner and the real-life 1992 Japanese Horse of the Year.

## Pages

- **`index.html`** — Command Center, live outfit switcher, birthday countdown, and fun facts spotlight
- **`dossier.html`** — Character dossier, lore, fun facts archive, and JP/EN voice & discography deck
- **`aptitudes.html`** — Aptitudes, stat growth radar, unique skills, and SSR support card events
- **`training.html`** — Build presets, career roadmap, Triple Crown guide, and stamina calculator
- **`legend.html`** — 1991–1992 JRA race chronicle (`7W–1S`), Ritto uphill profile, and pedigree tree
- **`rivalry.html`** — 1992 Kikuka Sho Rice Shower rivalry, bonds, and rival comparison charts
- **`archive.html`** — Artwork gallery with lightbox and Cyber Wallpaper & Banner PNG Studio
- **`lab.html`** — Pace simulator, command terminal, certification exam + Trainer ID card, and mini-games

Includes synced HUD themes (`racewear` / `icing` / `overdrive`), `EN / JP` toggle, `Ctrl+K` / `Cmd+K` command palette, Web Audio SFX/BGM, achievements, and offline PWA support (`sw.js`).

## Local Preview & Build

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. After editing `styles.css`, `app.js`, or `modules/`, run `node scripts/build.mjs` to regenerate the minified per-page bundles in `dist/`. Pushing to `main` automatically deploys to GitHub Pages.
