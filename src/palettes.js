/* Five lights seen through the same pane of reeded glass.

   Each scheme is a five-stop ramp from the darkest shadow (0)
   to the brightest light (4). The shader maps the fluid onto
   this ramp, so every colour on screen comes from these stops.
   `accent` is the UI colour for links and markers; `solid` is
   the single colour shown when WebGL is unavailable. All
   `accent` values clear 7:1 against `ramp[0]`. Graphite is the
   site's scheme; the others stay available in the switcher. */

export const PALETTES = [
  {
    id: 'graphite',
    name: 'Graphite',
    ramp: ['#040506', '#13171d', '#38414d', '#8a95a5', '#dde3ea'],
    accent: '#cdd6e2',
    solid: '#1a1f26'
  },
  {
    id: 'harbor',
    name: 'Harbor',
    ramp: ['#02070d', '#06192c', '#0b4766', '#1f97ac', '#a6efe6'],
    accent: '#7fe0d8',
    solid: '#0a2236'
  },
  {
    id: 'ember',
    name: 'Ember',
    ramp: ['#090304', '#2a0a0d', '#7a1c16', '#df5f2b', '#ffd39c'],
    accent: '#ffa36e',
    solid: '#36100f'
  },
  {
    id: 'moss',
    name: 'Moss',
    ramp: ['#030805', '#0a2118', '#1c553a', '#5aa86a', '#e1f4b6'],
    accent: '#a9de8f',
    solid: '#0f2c1d'
  },
  {
    id: 'wisteria',
    name: 'Wisteria',
    ramp: ['#06040d', '#190d34', '#472376', '#ad5bbd', '#ffc9e9'],
    accent: '#e6a2e0',
    solid: '#1f1142'
  }
];

export const DEFAULT_PALETTE = 'graphite';
export const STORAGE_KEY = 'cw-palette';

export function findPalette(id) {
  return PALETTES.find((palette) => palette.id === id)
    || PALETTES.find((palette) => palette.id === DEFAULT_PALETTE);
}

export function hexToRgb(hex) {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/* CSS custom properties for one scheme, written into the page
   at build time so the right colours paint before any script. */
export function paletteCss(palette) {
  const [r, g, b] = hexToRgb(palette.ramp[0]);
  return [
    `--shadow:${palette.ramp[0]}`,
    `--shadow-rgb:${r} ${g} ${b}`,
    `--deep:${palette.ramp[1]}`,
    `--mid:${palette.ramp[2]}`,
    `--glow:${palette.ramp[3]}`,
    `--light:${palette.ramp[4]}`,
    `--accent:${palette.accent}`,
    `--solid:${palette.solid}`
  ].join(';');
}
