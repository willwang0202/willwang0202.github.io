# willwang0202.github.io

Chen-An Wang's personal site: React, prerendered to static HTML, over a WebGL fluid seen through reeded glass.

## Working on it

```sh
npm install
npm run dev     # build, serve on http://127.0.0.1:8000, rebuild on change
npm run build   # write index.html and assets/app/ for GitHub Pages
npm test
```

Edit files in `src/`, never `index.html`: the build overwrites it. Commit the built `index.html` and `assets/app/` with your source changes, because GitHub Pages serves this repository as it is, with no build step.

## Where things live

| Path | What it does |
| --- | --- |
| `src/content.js` | Every fact on the page |
| `src/palettes.js` | The five background schemes; Graphite is the default, and Harbor, Ember, Moss and Wisteria stay in the switcher |
| `src/gl/shaders.js` | The fluid: three FBM layers with two-stage domain warping, then 12 reeds of glass |
| `src/gl/fluidRenderer.js` | WebGL setup, the 30 fps loop, the pixel budget, palette fades and context loss |
| `src/components/FluidGlass.jsx` | Connects the renderer to the page: size, scroll, shading areas, reduced motion |
| `src/styles/site.css` | Layout on the reed grid; the CSS `--reeds` count also sets the shader's reed count |
| `scripts/build.mjs` | Bundles with esbuild and prerenders with `react-dom/server` |

## Behaviour

- The fluid runs at about 30 fps and stops while the tab is hidden.
- With `prefers-reduced-motion`, it draws one still frame and redraws only when something changes.
- Without WebGL, the background is the scheme's single solid colour.
- The top-left logo area and the hero copy sit on fixed dark shading, so white text stays legible.
- All content is in the prerendered HTML and reads without JavaScript.
