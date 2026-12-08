/* Glyphs are defined once in the page's sprite (Lucide, ISC
   licence) and referenced here. */
export function Icon({ name, className = 'icon' }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <use href={`#i-${name}`} />
    </svg>
  );
}
