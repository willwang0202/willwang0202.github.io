import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_PALETTE, STORAGE_KEY, findPalette } from './palettes.js';
import { SECTIONS, PROFILE } from './content.js';
import { FluidGlass } from './components/FluidGlass.jsx';
import { Header } from './components/Header.jsx';
import { Hero } from './components/Hero.jsx';
import { Section } from './components/Section.jsx';
import { Experience } from './components/Experience.jsx';
import { Projects } from './components/Projects.jsx';
import { Expertise } from './components/Expertise.jsx';
import { Activity } from './components/Activity.jsx';
import { Contact } from './components/Contact.jsx';

const BODIES = {
  experience: Experience,
  work: Projects,
  expertise: Expertise,
  activity: Activity,
  contact: Contact
};

/* The stored choice is applied before first paint by a small
   script in the page head; React picks it up after hydration. */
function usePalette() {
  const [paletteId, setPaletteId] = useState(DEFAULT_PALETTE);

  useEffect(() => {
    const palette = findPalette(document.documentElement.dataset.palette);
    setPaletteId(palette.id);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette.solid);
  }, []);

  const choose = useCallback((id) => {
    const palette = findPalette(id);
    setPaletteId(palette.id);
    document.documentElement.dataset.palette = palette.id;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette.solid);
    try {
      localStorage.setItem(STORAGE_KEY, palette.id);
    } catch {
      /* Private modes can refuse storage; the choice still applies. */
    }
  }, []);

  return [paletteId, choose];
}

export function App() {
  const [paletteId, choosePalette] = usePalette();

  return (
    <>
      <FluidGlass paletteId={paletteId} />
      <Header paletteId={paletteId} onPaletteChange={choosePalette} />
      <main id="top">
        <Hero />
        {SECTIONS.map(({ id, label, title }) => {
          const Body = BODIES[id];
          return (
            <Section key={id} id={id} label={label} title={title}>
              <Body />
            </Section>
          );
        })}
      </main>
      <footer className="site-footer">
        <p>© 2026 {PROFILE.name}</p>
        <p>{PROFILE.location}</p>
        <p>Built with intent. No tracking.</p>
        <a href="#top">Back to top</a>
      </footer>
    </>
  );
}
