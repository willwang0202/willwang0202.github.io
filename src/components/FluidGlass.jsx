import { useEffect, useRef, useState } from 'react';
import { createFluidRenderer } from '../gl/fluidRenderer.js';
import { findPalette } from '../palettes.js';

const smoothstep = (edge0, edge1, x) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

/* Where the fixed shading sits, read from the elements it
   protects: the header's logo cluster and the hero copy. */
function measureLayout(viewWidth, viewHeight) {
  const root = document.documentElement;
  const reeds = parseFloat(getComputedStyle(root).getPropertyValue('--reeds')) || 12;

  let logo = [0, 0, 1, 1];
  const lead = document.querySelector('[data-shade="logo"]');
  if (lead) {
    const r = lead.getBoundingClientRect();
    const padX = Math.min(260, viewWidth * 0.28);
    const padY = Math.min(130, viewHeight * 0.16);
    logo = [r.left + r.width / 2, r.top + r.height / 2, r.width / 2 + padX, r.height / 2 + padY];
  }

  /* The copy shade covers the hero copy and everything below it
     in the hero, and moves up the screen with it as the reader
     scrolls, so it is always behind the text it protects. */
  let band = [viewHeight * 0.55, viewHeight * 0.8, 1e5, 1e5 + 1];
  const copy = document.querySelector('[data-shade="copy"]');
  const hero = document.querySelector('[data-hero]');
  if (copy && hero) {
    const c = copy.getBoundingClientRect();
    const h = hero.getBoundingClientRect();
    band = [
      c.top - Math.min(160, viewHeight * 0.18),
      c.top + Math.min(c.height * 0.45, 240),
      h.bottom,
      h.bottom + viewHeight * 0.35
    ];
  }

  /* Past the hero, the fluid settles further back. */
  let dim = 0;
  if (hero) {
    const h = hero.offsetHeight || viewHeight;
    dim = smoothstep(0, h * 0.85, window.scrollY);
  }

  return { reeds, logo, band, dim };
}

export function FluidGlass({ paletteId }) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const appliedRef = useRef(null);
  const [mode, setMode] = useState('pending');

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return undefined;

    const renderer = createFluidRenderer(canvas, {
      onFirstFrame: () => setMode('live'),
      onLost: () => setMode('fallback'),
      onRestored: () => setMode('live')
    });

    if (!renderer) {
      setMode('fallback');
      return undefined;
    }
    rendererRef.current = renderer;

    /* The pre-paint script has already chosen the stored palette,
       so the first frame uses it with no fade. */
    const initial = findPalette(document.documentElement.dataset.palette);
    renderer.setPalette(initial.ramp, { instant: true });
    appliedRef.current = initial.id;

    let frame = 0;
    const sync = () => {
      frame = 0;
      const width = host.clientWidth;
      const height = host.clientHeight;
      renderer.resize(width, height);
      const { reeds, logo, band, dim } = measureLayout(width, height);
      renderer.setLayout({ reeds, logo, band });
      renderer.setDim(dim);
    };
    const scheduleSync = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };

    sync();

    const resizeObserver = new ResizeObserver(scheduleSync);
    resizeObserver.observe(host);
    window.addEventListener('scroll', scheduleSync, { passive: true });
    document.fonts?.ready.then(scheduleSync);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateAnimating = () => renderer.setAnimating(!reduce.matches && !document.hidden);
    updateAnimating();
    reduce.addEventListener('change', updateAnimating);
    document.addEventListener('visibilitychange', updateAnimating);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleSync);
      reduce.removeEventListener('change', updateAnimating);
      document.removeEventListener('visibilitychange', updateAnimating);
      renderer.destroy();
      rendererRef.current = null;
    };
  }, []);

  /* Skips the mount run: on first render paletteId is still the
     server default, while the renderer already shows the stored
     choice, and acting on it would flash the default in. */
  const firstRunRef = useRef(true);
  useEffect(() => {
    if (firstRunRef.current) {
      firstRunRef.current = false;
      return;
    }
    const renderer = rendererRef.current;
    if (!renderer || appliedRef.current === paletteId) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPalette(findPalette(paletteId).ramp, { instant: reduce });
    appliedRef.current = paletteId;
  }, [paletteId]);

  return (
    <div className="backdrop" data-mode={mode} ref={hostRef} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
