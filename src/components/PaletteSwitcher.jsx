import { PALETTES } from '../palettes.js';

/* Native radios, so arrow keys and screen readers behave as
   expected. Each swatch is a tiny reed showing that light. */
export function PaletteSwitcher({ value, onChange }) {
  return (
    <fieldset className="palette">
      <legend className="visually-hidden">Background light</legend>
      {PALETTES.map((palette) => (
        <label key={palette.id} className="palette-option" title={palette.name}>
          <input
            type="radio"
            name="palette"
            value={palette.id}
            checked={value === palette.id}
            onChange={() => onChange(palette.id)}
          />
          <span
            className="palette-swatch"
            aria-hidden="true"
            style={{ '--a': palette.ramp[1], '--b': palette.ramp[3], '--c': palette.ramp[4] }}
          />
          <span className="visually-hidden">{palette.name}</span>
        </label>
      ))}
    </fieldset>
  );
}
