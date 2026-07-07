# THE BALANCE — Official Movie Site

A cinematic single-page site for the feature film *The Balance* by Alon Shimony.
Pure HTML / CSS / JS — no frameworks, no build step.

## Run it

Any static server works:

```
npx serve -l 4173 .
```

then open http://localhost:4173 — or just double-click `index.html`.

## Structure

- `index.html` — the whole site (hero, story, first-look filmstrip, duality worlds, casting room, gemstones, storyboard tome, soundtrack, contact)
- `css/style.css` — design system (umber/gold/ember/relic-blue palette from the film, animations, responsive rules)
- `js/main.js` — preloader, particle canvas, duality slider, 3D storyboard flipbook, score player, lightbox
- `assets/video/` — the songs / preview videos
- `assets/images/` — movie stills (hero + First Look gallery)
- `assets/storyboard/` — full-res boards (`pages/` holds the lightweight book textures)
- `assets/characters/` — casting reference sheets (`thumbs/` holds the card face crops)
- `assets/audio/` — original score WAVs

## Swapping videos

Replace the files in `assets/video/` (keep the names), or edit the
`data-video` / `data-title` attributes on the buttons in `index.html`.
The featured preview is `even-if-it-burns.mp4` (hero "Watch the Preview" button).

## Notes

- Fully responsive (desktop / tablet / mobile), keyboard accessible
  (duality slider: arrow keys; lightbox: Esc), honors `prefers-reduced-motion`.
- Fonts load from Google Fonts (Cinzel, Cormorant Garamond, Outfit).
