import React from "react";
import {
  Easing,
  Interactive,
  interpolate,
  Track,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Caption, InkLine, TitleLetters } from "../components/Text";
import { HalftoneDefs, HikerBody } from "../components/Hiker";
import { clamp01, ease, lerp, tw } from "../lib/motion";
import {
  DEG,
  FILL_D,
  G,
  INK,
  PAPER,
  ACC,
  RIDGE_L_D,
  RIDGE_R_D,
  SLOPE,
  VALLEY_D,
  X,
  Y,
} from "../lib/valley";

// Scene 1 (19 s): lost in the fog. The hiker feels the slope and steps downhill,
// then the mountain turns into a graph.

// A camera keyframe puts world point (cx, cy) at screen (960, 600) at scale s.
const CAM = [
  { t0: 3.2, t1: 5.6, cx: 990, cy: 690, s: 1.1, e: ease.io2 }, // ease toward the fogged valley
  { t0: 6.1, t1: 7.4, cx: 654.5, cy: 514.2, s: 1.9, e: ease.io3 }, // push in to the hiker's feet
  { t0: 10.3, t1: 11.6, cx: 793.6, cy: 630, s: 1.4, e: ease.io2 }, // pull back to follow the steps
  { t0: 14.8, t1: 16.0, cx: 960, cy: 600, s: 1, e: ease.io2 }, // home framing: the whole valley
];
const STEPS = [
  { t0: 10.75, t1: 11.35, a: 0, b: 1 },
  { t0: 12.95, t1: 13.5, a: 1, b: 2 },
  { t0: 14.05, t1: 14.6, a: 2, b: 3 },
];
const MARKS = [
  { i: 0, t0: 7.9, t1: 10.55 },
  { i: 1, t0: 11.45, t1: 12.85 },
  { i: 2, t0: 13.58, t1: 13.97 },
  { i: 3, t0: 14.68, t1: 15.3 },
];
// Fog bands drift sideways for the whole shot: [cx, cy, rx, ry, opacity, x from, x to].
const FOG_BACK = [
  [650, 520, 460, 50, 0.85, 0, 70],
  [1350, 500, 520, 60, 0.85, 0, -60],
];
const FOG_FRONT = [
  [990, 905, 560, 120, 0.94, -30, 50],
  [700, 990, 420, 110, 0.94, 0, 80],
  [1290, 960, 420, 110, 0.94, 0, -70],
  [990, 790, 380, 80, 0.95, 20, -40],
  [1060, 700, 430, 55, 0.8, -40, 60],
];

const camAt = (t: number) => {
  let c = { cx: 960, cy: 600, s: 1 };
  for (const k of CAM) {
    if (t <= k.t0) break;
    const p = k.e(clamp01((t - k.t0) / (k.t1 - k.t0)));
    c = {
      cx: lerp(c.cx, k.cx, p),
      cy: lerp(c.cy, k.cy, p),
      s: lerp(c.s, k.s, p),
    };
  }
  return c;
};

const hikerAt = (t: number) => {
  let g = G[0];
  let u = 0;
  let walking = false;
  for (const st of STEPS) {
    if (t >= st.t1) {
      g = G[st.b];
    } else if (t > st.t0) {
      const e = ease.io1((t - st.t0) / (st.t1 - st.t0));
      g = lerp(G[st.a], G[st.b], e);
      u = e;
      walking = true;
      break;
    } else break;
  }
  const a = Math.atan(SLOPE(g));
  const bob = walking ? -5 * Math.abs(Math.sin(Math.PI * 2 * u)) : 0;
  const d = walking ? 12 * Math.cos(Math.PI * 2 * u) : 12;
  return {
    x: X(g),
    y: Y(g) + bob,
    legF: [d * Math.cos(a), d * Math.sin(a) - bob] as [number, number],
    legB: [-d * Math.cos(a), -d * Math.sin(a) - bob] as [number, number],
    poleY: 36 * Math.tan(a) - bob,
  };
};

const markerAt = (t: number) => {
  let op = 0;
  let sc = 1;
  let mi = 0;
  for (const m of MARKS) {
    if (t >= m.t0 && t < m.t1) {
      const pin = clamp01((t - m.t0) / 0.3);
      const pout = clamp01((m.t1 - t) / 0.15);
      op = Math.min(clamp01(pin * 1.6), pout);
      sc = 0.25 + 0.75 * ease.o3(pin);
      mi = m.i;
    }
  }
  return { op, sc, g: G[mi] };
};

const a0 = Math.atan(SLOPE(G[0]));
const LEVEL_ARC = `M70 0 A70 70 0 0 1 ${(70 * Math.cos(a0)).toFixed(2)} ${(70 * Math.sin(a0)).toFixed(2)}`;

// Everything in the SVG world, computed from the current time.
const MountainWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const c = camAt(t);
  const hk = hikerAt(t);
  const mk = markerAt(t);
  const level =
    t >= 8.4 && t < 10.55
      ? Math.min(clamp01((t - 8.4) / 0.3), clamp01((10.55 - t) / 0.15))
      : 0;
  const drift = clamp01(t / 16.6);
  const bodyScale = 1 - tw(t, 17.3, 0.4, ease.i3);
  const dotP = tw(t, 17.55, 0.45, ease.backOut(1.6));

  return (
    <svg
      viewBox="0 0 1920 1080"
      width={1920}
      height={1080}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      <defs>
        <HalftoneDefs prefix="m" />
        <filter id="m-fogblur" x="-40%" y="-120%" width="180%" height="340%">
          <feGaussianBlur stdDeviation={30} />
        </filter>
      </defs>

      {/* The camera moves this group; everything in the world sits inside it */}
      <g
        transform={`translate(${(960 - c.s * c.cx).toFixed(2)} ${(600 - c.s * c.cy).toFixed(2)}) scale(${c.s.toFixed(4)})`}
      >
        <Interactive.G
          name="Far range"
          style={{
            opacity: interpolate(frame, [16.3 * fps, 17 * fps], [1, 0], {
              easing: Easing.in(Easing.poly(4)),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(
              frame,
              [16.3 * fps, 17 * fps],
              ["0px 0px", "0px 40px"],
              {
                easing: Easing.in(Easing.poly(4)),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            ),
          }}
        >
          <path
            fill="url(#m-dot-far)"
            d="M-40 520 L140 400 L260 450 L420 352 L560 430 L700 382 L860 452 L1000 362 L1150 432 L1300 344 L1450 422 L1600 372 L1760 442 L1960 392 L1960 1120 L-40 1120 Z"
          />
        </Interactive.G>

        <Interactive.G
          name="Fog (back)"
          filter="url(#m-fogblur)"
          style={{
            opacity: interpolate(frame, [15.3 * fps, 16.6 * fps], [1, 0], {
              easing: Easing.inOut(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(
              frame,
              [15.3 * fps, 16.6 * fps],
              ["0px 0px", "0px -170px"],
              {
                easing: Easing.inOut(Easing.cubic),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            ),
          }}
        >
          {FOG_BACK.map(([cx, cy, rx, ry, o, a, b], i) => (
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill={PAPER}
              fillOpacity={o}
              transform={`translate(${lerp(a, b, drift).toFixed(2)} 0)`}
            />
          ))}
        </Interactive.G>

        <Interactive.G
          name="Mid ridge"
          style={{
            opacity: interpolate(frame, [16.42 * fps, 17.12 * fps], [1, 0], {
              easing: Easing.in(Easing.poly(4)),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(
              frame,
              [16.42 * fps, 17.12 * fps],
              ["0px 0px", "0px 40px"],
              {
                easing: Easing.in(Easing.poly(4)),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            ),
          }}
        >
          <path
            fill="url(#m-dot-mid)"
            d="M-40 610 L200 528 L380 586 L600 506 L820 600 L1000 548 L1200 612 L1400 524 L1650 594 L1960 532 L1960 1120 L-40 1120 Z"
          />
        </Interactive.G>

        {/* The valley the hiker walks down: y = 900 - 30 g^2, x = 990 + 175 g */}
        <Interactive.Path
          name="Valley fill"
          d={FILL_D}
          fill="url(#m-dot-near)"
          style={{
            opacity: interpolate(frame, [16.6 * fps, 17.3 * fps], [1, 0], {
              easing: Easing.inOut(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        />
        {[RIDGE_L_D, RIDGE_R_D].map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100 120"
            strokeDashoffset={110 * tw(t, 16.6, 0.6, ease.i2)}
          />
        ))}
        <path
          d={VALLEY_D}
          fill="none"
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* The goal, hidden in the fog at the valley floor */}
        <Interactive.G
          name="Flag"
          style={{
            opacity: interpolate(
              frame,
              [15.7 * fps, 16.05 * fps, 17 * fps, 17.3 * fps],
              [0, 1, 1, 0],
              {
                easing: [
                  Easing.out(Easing.cubic),
                  Easing.linear,
                  Easing.in(Easing.cubic),
                ],
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            ),
          }}
        >
          <line
            x1={1004}
            y1={900}
            x2={1004}
            y2={796}
            stroke={INK}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <polygon points="1006,798 1070,814 1006,832" fill={ACC} />
        </Interactive.G>

        {/* Graph axes, drawn in when the mountain becomes a chart */}
        <Interactive.Line
          name="Y axis"
          x1={250}
          y1={900}
          x2={250}
          y2={372}
          stroke={INK}
          strokeWidth={4}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100 120"
          strokeDashoffset={interpolate(
            frame,
            [17 * fps, 17.6 * fps],
            [110, 0],
            {
              easing: Easing.out(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          )}
        />
        <Interactive.Line
          name="X axis"
          x1={250}
          y1={900}
          x2={1740}
          y2={900}
          stroke={INK}
          strokeWidth={4}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100 120"
          strokeDashoffset={interpolate(
            frame,
            [17.1 * fps, 17.8 * fps],
            [110, 0],
            {
              easing: Easing.out(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          )}
        />
        <g opacity={tw(t, 17.6, 0.2)}>
          <polygon points="250,352 238,380 262,380" fill={INK} />
          <polygon points="1760,900 1732,888 1732,912" fill={INK} />
        </g>

        {/* Footprints left behind at each step, then the trail of dots */}
        <g opacity={1 - tw(t, 17.4, 0.3)}>
          {[10.9, 13.1, 14.2].map((at, i) => (
            <ellipse
              key={i}
              rx={10}
              ry={4}
              fill={INK}
              opacity={0.6 * tw(t, at, 0.2)}
              transform={`translate(${X(G[i]).toFixed(1)} ${(Y(G[i]) + 2).toFixed(1)}) rotate(${DEG(G[i]).toFixed(2)})`}
            />
          ))}
        </g>
        {[0, 1, 2].map((i) => {
          const p = tw(t, 17.45 + 0.06 * i, 0.3, ease.o2);
          return (
            <g
              key={i}
              transform={`translate(${X(G[i]).toFixed(1)} ${Y(G[i]).toFixed(1)})`}
            >
              <circle
                r={9}
                fill={INK}
                opacity={0.45 * p}
                transform={`scale(${p.toFixed(4)})`}
              />
            </g>
          );
        })}

        <Interactive.G
          name="Fog (front)"
          filter="url(#m-fogblur)"
          style={{
            opacity: interpolate(frame, [15.3 * fps, 16.6 * fps], [1, 0], {
              easing: Easing.inOut(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            translate: interpolate(
              frame,
              [15.3 * fps, 16.6 * fps],
              ["0px 0px", "0px -170px"],
              {
                easing: Easing.inOut(Easing.cubic),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            ),
          }}
        >
          {FOG_FRONT.map(([cx, cy, rx, ry, o, a, b], i) => (
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill={PAPER}
              fillOpacity={o}
              transform={`translate(${lerp(a, b, drift).toFixed(2)} 0)`}
            />
          ))}
        </Interactive.G>

        <Interactive.Text
          name="Question mark"
          x={990}
          y={890}
          textAnchor="middle"
          fontFamily="Archivo Black"
          fontSize={140}
          fill={INK}
          style={{
            opacity: interpolate(
              frame,
              [3.7 * fps, 3.95 * fps, 5.9 * fps, 6.1 * fps],
              [0, 1, 1, 0],
              {
                easing: [
                  Easing.out(Easing.cubic),
                  Easing.linear,
                  Easing.in(Easing.cubic),
                ],
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            ),
            filter: `blur(${interpolate(
              frame,
              [3.7 * fps, 3.95 * fps],
              [8, 0],
              {
                easing: Easing.out(Easing.cubic),
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              },
            )}px)`,
          }}
        >
          ?
        </Interactive.Text>

        {/* "Feel the slope": a level reference and the tilt between it and the ground */}
        <g
          opacity={level}
          transform={`translate(${X(G[0]).toFixed(1)} ${Y(G[0]).toFixed(1)})`}
        >
          <line
            x1={0}
            y1={0}
            x2={150}
            y2={0}
            stroke={INK}
            strokeWidth={3}
            strokeDasharray="9 8"
          />
          <path d={LEVEL_ARC} fill="none" stroke={INK} strokeWidth={3} />
        </g>
        <g
          opacity={mk.op}
          transform={`translate(${X(mk.g).toFixed(2)} ${Y(mk.g).toFixed(2)}) rotate(${DEG(mk.g).toFixed(2)}) scale(${mk.sc.toFixed(3)} 1)`}
        >
          <line
            x1={-80}
            y1={0}
            x2={80}
            y2={0}
            stroke={ACC}
            strokeWidth={8}
            strokeLinecap="round"
          />
          <polygon points="100,0 74,-14 74,14" fill={ACC} />
        </g>

        {/* The hiker, who shrinks into the orange dot when the mountain becomes a graph */}
        <g transform={`translate(${hk.x.toFixed(2)} ${hk.y.toFixed(2)})`}>
          <g transform={`scale(${bodyScale.toFixed(4)})`}>
            <HikerBody legF={hk.legF} legB={hk.legB} poleY={hk.poleY} />
          </g>
        </g>
        <g
          transform={`translate(${X(G[3]).toFixed(1)} ${Y(G[3]).toFixed(1)}) scale(${dotP.toFixed(4)})`}
        >
          <circle r={14} fill={ACC} opacity={Math.min(1, dotP)} />
        </g>
      </g>
    </svg>
  );
};

const MountainInner: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <MountainWorld />
      <Track name="Lines">
        <Caption name="Lost" from={0.25 * fps} durationInFrames={2.75 * fps}>
          You're lost on a foggy mountain.
        </Caption>
        <Caption name="Goal" from={3.15 * fps} durationInFrames={2.8 * fps}>
          Your goal: reach the *lowest point.*
        </Caption>
        <Caption
          name="Feel the slope"
          from={6.1 * fps}
          durationInFrames={3.9 * fps}
        >
          You can't see it. But you can feel the *slope.*
        </Caption>
        <Caption name="Step" from={10.15 * fps} durationInFrames={2.4 * fps}>
          So take one step *downhill.*
        </Caption>
        <Caption name="Repeat" from={12.7 * fps} durationInFrames={2.4 * fps}>
          Feel again. Step again. Repeat.
        </Caption>
        <TitleLetters
          name="Title"
          from={15.25 * fps}
          durationInFrames={3.55 * fps}
          accent="gradient descent"
        >
          That's gradient descent.
        </TitleLetters>
      </Track>
      <InkLine
        name="Definitions"
        from={15.9 * fps}
        durationInFrames={2.9 * fps}
      >
        gradient = slope · descent = going down
      </InkLine>
    </>
  );
};

export const Mountain = Interactive.create({
  Component: MountainInner,
  componentName: "Mountain",
  layout: "absolute-fill",
  schema: { ...Interactive.backgroundSchema },
});
