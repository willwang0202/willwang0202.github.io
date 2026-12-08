import { useEffect, useState } from 'react';
import { SECTIONS, PROFILE } from '../content.js';
import { PaletteSwitcher } from './PaletteSwitcher.jsx';

/* Marks the section under the reading line, and tells the
   header when the page has moved off the hero. */
function useReadingPosition() {
  const [current, setCurrent] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      const line = window.innerHeight * 0.35;
      let found = null;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) found = id;
      }
      setCurrent(found);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return { current, scrolled };
}

export function Header({ paletteId, onPaletteChange }) {
  const { current, scrolled } = useReadingPosition();

  return (
    <header className="site-header" data-scrolled={scrolled || undefined}>
      <div className="header-lead" data-shade="logo">
        <a className="brand" href="#top" aria-label={`${PROFILE.name}, back to top`}>
          <svg className="brand-mark" viewBox="0 0 28 28" aria-hidden="true" focusable="false">
            <rect x="1" y="1" width="26" height="26" rx="5" />
            <path d="M5.5 6v16M10 6v16M14.5 6v16M19 6v16M23.5 6v16" />
          </svg>
          <span className="brand-name">{PROFILE.name}</span>
        </a>
        <nav className="site-nav" aria-label="Sections">
          {SECTIONS.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={current === id ? 'location' : undefined}>{label}</a>
          ))}
        </nav>
      </div>
      <PaletteSwitcher value={paletteId} onChange={onPaletteChange} />
    </header>
  );
}
