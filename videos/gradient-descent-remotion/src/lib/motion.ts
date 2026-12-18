import { Easing } from "remotion";

// Easing curves that match the HyperFrames version (GSAP power1/2/3 = quad/cubic/quart).
export const ease = {
  linear: (t: number) => t,
  o1: Easing.out(Easing.quad),
  o2: Easing.out(Easing.cubic),
  o3: Easing.out(Easing.poly(4)),
  i2: Easing.in(Easing.cubic),
  i3: Easing.in(Easing.poly(4)),
  io1: Easing.inOut(Easing.quad),
  io2: Easing.inOut(Easing.cubic),
  io3: Easing.inOut(Easing.poly(4)),
  backOut: (s: number) => Easing.out(Easing.back(s)),
};

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Progress (0..1) of a tween that starts at `start` seconds and lasts `dur` seconds.
// Used for motion computed from time (camera, hops, bars), which is code rather than Studio keyframes.
export const tw = (
  t: number,
  start: number,
  dur: number,
  e: (x: number) => number = ease.o1,
) => e(clamp01((t - start) / dur));

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// "word *accent words*" -> words, with the ones between asterisks marked as accent.
export const splitWords = (text: string) => {
  const out: { text: string; hl: boolean }[] = [];
  let inside = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    let w = raw;
    let hl = inside;
    if (w.startsWith("*")) {
      w = w.slice(1);
      hl = true;
      inside = true;
    }
    if (w.endsWith("*")) {
      w = w.slice(0, -1);
      inside = false;
    }
    out.push({ text: w, hl });
  }
  return out;
};
