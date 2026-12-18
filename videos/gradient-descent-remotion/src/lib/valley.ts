// One data module for every scene: the valley, its slope, and the steps.
// The same numbers as the HyperFrames version, so both videos show the same maths.

export const PAPER = "#e6eae6";
export const INK = "#1f2d2b";
export const ACC = "#e2490f";
export const GREY = "#a9b4b0";

export type Pt = [number, number];

// "How wrong" is f(g) = g^2. On screen: x = 990 + 175 g, y = 900 - 30 g^2.
export const X = (g: number) => 990 + 175 * g;
export const Y = (g: number) => 900 - 30 * g * g;
export const SLOPE = (g: number) => (-60 * g) / 175; // dY/dX on screen
export const DEG = (g: number) => (Math.atan(SLOPE(g)) * 180) / Math.PI;

// Gradient descent: g <- g - step * f'(g), with f'(g) = 2g.
export const walk = (g0: number, step: number, n: number) => {
  const out = [g0];
  for (let i = 0; i < n; i++) out.push(out[i] - step * 2 * out[i]);
  return out;
};
export const G = walk(-3, 0.15, 9); // just right: g -> 0.7 g
export const OVER = walk(-1.4, 1.08, 5); // too big: g -> -1.16 g
export const SMALL = walk(-3.6, 0.01, 8); // too small: g -> 0.98 g
export const F = G.map((g) => g * g); // how wrong at each step

export const pts = (a: number, b: number, n: number): Pt[] => {
  const p: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const g = a + ((b - a) * i) / n;
    p.push([X(g), Y(g)]);
  }
  return p;
};
export const toD = (p: Pt[]) =>
  p
    .map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1))
    .join("");

// The valley and the ridges that climb out of the frame on either side.
export const VALLEY = pts(-4, 4, 160);
export const VALLEY_D = toD(VALLEY);
export const LEFT_OUTER: Pt[] = pts(-4, -4.5, 10).concat([
  [165, 272],
  [128, 286],
  [80, 330],
  [30, 362],
  [-40, 384],
]);
export const RIGHT_OUTER: Pt[] = pts(4, 4.5, 10).concat([
  [1812, 276],
  [1850, 290],
  [1892, 330],
  [1960, 356],
]);
export const RIDGE_L_D = toD(LEFT_OUTER);
export const RIDGE_R_D = toD(RIGHT_OUTER);
export const FILL_D =
  toD(
    LEFT_OUTER.slice()
      .reverse()
      .concat(VALLEY.slice(1), RIGHT_OUTER.slice(1), [
        [1960, 1120],
        [-40, 1120],
      ]),
  ) + "Z";
// The same valley drawn outward from its floor (used when the landscape returns).
export const HALF_L_D = toD(pts(0, -4, 80).concat(LEFT_OUTER.slice(1)));
export const HALF_R_D = toD(pts(0, 4, 80).concat(RIGHT_OUTER.slice(1)));

// A hop is a jump along a quadratic arc from one point on the curve to the next.
export type Hop = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  cx: number;
  cy: number;
};
export const hopGeom = (ga: number, gb: number): Hop => {
  const x0 = X(ga);
  const y0 = Y(ga);
  const x1 = X(gb);
  const y1 = Y(gb);
  const h = 0.35 * Math.abs(x1 - x0) + 18;
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: Math.min(y0, y1) - h };
};
export const hopAt = (k: Hop, u: number): Pt => {
  const a = (1 - u) * (1 - u);
  const b = 2 * u * (1 - u);
  const c = u * u;
  return [a * k.x0 + b * k.cx + c * k.x1, a * k.y0 + b * k.cy + c * k.y1];
};
export const hopD = (k: Hop) =>
  `M${k.x0.toFixed(1)} ${k.y0.toFixed(1)} Q${k.cx.toFixed(1)} ${k.cy.toFixed(1)} ${k.x1.toFixed(1)} ${k.y1.toFixed(1)}`;

// The learning chart in the recap: step n sits at x = 420 + 126 n, height = how wrong.
export const BX = (n: number) => 420 + 126 * n;
export const BY = (n: number) => 900 - 48 * F[n];
