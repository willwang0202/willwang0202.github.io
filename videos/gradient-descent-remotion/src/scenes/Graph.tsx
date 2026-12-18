import React from "react";
import {
  Easing,
  Interactive,
  interpolate,
  interpolateColors,
  Track,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Caption, Label } from "../components/Text";
import { clamp01, ease, tw } from "../lib/motion";
import {
  ACC,
  DEG,
  G,
  hopAt,
  hopD,
  hopGeom,
  INK,
  OVER,
  PAPER,
  SMALL,
  VALLEY_D,
  X,
  Y,
  type Hop,
  type Pt,
} from "../lib/valley";

// Scene 2 (25 s): the graph. Height = how wrong, slope = which way to change the guess,
// and what happens when the step size is too big or too small.

type HopTime = { i: number; t0: number; t1: number };

const ARCS = G.slice(0, 9).map((g, i) => hopGeom(g, G[i + 1]));
const OVER_ARCS = OVER.slice(0, 5).map((g, i) => hopGeom(g, OVER[i + 1]));
const SMALL_ARCS = SMALL.slice(0, 8).map((g, i) => hopGeom(g, SMALL[i + 1]));

// Schedules in scene seconds.
const MAIN: HopTime[] = [
  { i: 3, t0: 8.6, t1: 9.0 },
  { i: 4, t0: 9.5, t1: 9.85 },
  { i: 5, t0: 21.3, t1: 21.62 },
  { i: 6, t0: 21.72, t1: 22.0 },
  { i: 7, t0: 22.1, t1: 22.35 },
  { i: 8, t0: 22.45, t1: 22.68 },
];
const OVER_T: HopTime[] = [0, 1, 2, 3, 4].map((i) => ({
  i,
  t0: 14.9 + i * 0.5,
  t1: 14.9 + i * 0.5 + 0.42,
}));
const SMALL_T: HopTime[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
  i,
  t0: 18.6 + i * 0.22,
  t1: 18.6 + i * 0.22 + 0.19,
}));
const TAN = [
  { i: 3, t0: 7.2, t1: 8.55 },
  { i: 4, t0: 9.05, t1: 9.45 },
  { i: 5, t0: 9.9, t1: 10.75 },
];

// Moves one dot through a list of hops and draws each hop's arc as it flies.
const runHops = (t: number, hops: HopTime[], arcs: Hop[], startG: number) => {
  let pos: Pt = [X(startG), Y(startG)];
  const offset = arcs.map(() => 110);
  const started = arcs.map(() => false);
  for (const h of hops) {
    const k = arcs[h.i];
    if (t >= h.t1) {
      pos = [k.x1, k.y1];
      offset[h.i] = 0;
      started[h.i] = true;
    } else if (t > h.t0) {
      const u = ease.io2((t - h.t0) / (h.t1 - h.t0));
      pos = hopAt(k, u);
      offset[h.i] = 110 * (1 - u);
      started[h.i] = true;
    }
  }
  return { pos, offset, started };
};

const Arc: React.FC<{
  readonly k: Hop;
  readonly offset: number;
  readonly opacity: number;
}> = ({ k, offset, opacity }) => (
  <path
    d={hopD(k)}
    fill="none"
    stroke={INK}
    strokeWidth={3}
    strokeLinecap="round"
    strokeOpacity={opacity}
    pathLength={100}
    strokeDasharray="100 120"
    strokeDashoffset={offset}
  />
);

const GraphWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const main = runHops(t, MAIN, ARCS, G[3]);
  const over = runHops(t, OVER_T, OVER_ARCS, OVER[0]);
  const small = runHops(t, SMALL_T, SMALL_ARCS, SMALL[0]);
  // The hiker's own three steps are drawn as arcs once the step sizes are compared.
  for (let i = 0; i < 3; i++)
    main.offset[i] = 110 * (1 - tw(t, 11.0 + i * 0.25, 0.35, ease.io2));

  let tanOp = 0;
  let tanSc = 1;
  let ti = 3;
  for (const m of TAN) {
    if (t >= m.t0 && t < m.t1) {
      const pin = clamp01((t - m.t0) / 0.35);
      const pout = clamp01((m.t1 - t) / 0.12);
      tanOp = Math.min(clamp01(pin * 1.6), pout);
      tanSc = 0.2 + 0.8 * ease.o3(pin);
      ti = m.i;
    }
  }

  return (
    <svg
      viewBox="0 0 1920 1080"
      width={1920}
      height={1080}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      {/* Axes and curve: identical to the last frame of the mountain scene */}
      <line
        x1={250}
        y1={900}
        x2={250}
        y2={372}
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <line
        x1={250}
        y1={900}
        x2={1740}
        y2={900}
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <polygon points="250,352 238,380 262,380" fill={INK} />
      <polygon points="1760,900 1732,888 1732,912" fill={INK} />
      <path
        d={VALLEY_D}
        fill="none"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Interactive.Line
        name="Answer tick"
        x1={990}
        y1={900}
        x2={990}
        y2={916}
        strokeWidth={4}
        strokeLinecap="round"
        stroke={interpolateColors(frame, [22.8 * fps, 23.1 * fps], [INK, ACC])}
        style={{
          opacity: interpolate(
            frame,
            [4.8 * fps, 5 * fps, 24.15 * fps, 24.35 * fps],
            [0, 1, 1, 0],
            {
              easing: [
                Easing.out(Easing.quad),
                Easing.linear,
                Easing.out(Easing.quad),
              ],
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      />

      {/* The real walker: its trail, its hops, the slope it feels */}
      <Interactive.G
        name="Walker"
        style={{
          opacity: interpolate(
            frame,
            [14.3 * fps, 14.6 * fps, 20.9 * fps, 21.25 * fps],
            [1, 0.16, 0.16, 1],
            {
              easing: [
                Easing.inOut(Easing.cubic),
                Easing.linear,
                Easing.inOut(Easing.cubic),
              ],
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        <g opacity={1 - tw(t, 23.9, 0.4)}>
          {ARCS.map((k, i) => (
            <Arc key={i} k={k} offset={main.offset[i]} opacity={0.55} />
          ))}
        </g>
        {G.slice(0, 9).map((g, i) => (
          <circle
            key={i}
            cx={X(g)}
            cy={Y(g)}
            r={9}
            fill={INK}
            opacity={i < 3 || main.started[i] ? 0.45 : 0}
          />
        ))}
        <g opacity={tw(t, 11.3, 0.2) * (1 - tw(t, 14.1, 0.2))}>
          {[0, 4].map((i) => (
            <line
              key={i}
              x1={-70}
              y1={0}
              x2={70}
              y2={0}
              stroke={ACC}
              strokeWidth={5}
              strokeLinecap="round"
              transform={`translate(${X(G[i]).toFixed(1)} ${Y(G[i]).toFixed(1)}) rotate(${DEG(G[i]).toFixed(2)})`}
            />
          ))}
        </g>
        <g
          opacity={tanOp}
          transform={`translate(${X(G[ti]).toFixed(2)} ${Y(G[ti]).toFixed(2)}) rotate(${DEG(G[ti]).toFixed(2)}) scale(${tanSc.toFixed(3)} 1)`}
        >
          <line
            x1={-150}
            y1={0}
            x2={150}
            y2={0}
            stroke={ACC}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <polygon points="170,0 146,-13 146,13" fill={ACC} />
        </g>
        <circle cx={main.pos[0]} cy={main.pos[1]} r={14} fill={ACC} />
      </Interactive.G>

      {/* Step size too big: bounces across the valley, higher each time */}
      <Interactive.G
        name="Too big walker"
        style={{
          opacity: interpolate(
            frame,
            [14.55 * fps, 14.8 * fps, 18.1 * fps, 18.4 * fps],
            [0, 1, 1, 0],
            {
              easing: [
                Easing.out(Easing.quad),
                Easing.linear,
                Easing.out(Easing.quad),
              ],
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        {OVER_ARCS.map((k, i) => (
          <Arc key={i} k={k} offset={over.offset[i]} opacity={0.8} />
        ))}
        <circle
          cx={over.pos[0]}
          cy={over.pos[1]}
          r={13}
          fill={PAPER}
          stroke={INK}
          strokeWidth={4}
        />
      </Interactive.G>

      {/* Step size too small: barely moves */}
      <Interactive.G
        name="Too small walker"
        style={{
          opacity: interpolate(
            frame,
            [18.3 * fps, 18.55 * fps, 20.8 * fps, 21.1 * fps],
            [0, 1, 1, 0],
            {
              easing: [
                Easing.out(Easing.quad),
                Easing.linear,
                Easing.out(Easing.quad),
              ],
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        {SMALL_ARCS.map((k, i) => (
          <Arc key={i} k={k} offset={small.offset[i]} opacity={0.8} />
        ))}
        <circle
          cx={small.pos[0]}
          cy={small.pos[1]}
          r={13}
          fill={PAPER}
          stroke={INK}
          strokeWidth={4}
        />
      </Interactive.G>
    </svg>
  );
};

// The "right answer" label turns orange when the walker settles on it.
const RightAnswer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Label
      name="Right answer"
      from={4.8 * fps}
      durationInFrames={19.55 * fps}
      align="center"
      style={{
        left: 990,
        top: 924,
        color: interpolateColors(frame, [22.8 * fps, 23.1 * fps], [INK, ACC]),
      }}
    >
      right answer
    </Label>
  );
};

const GraphInner: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <GraphWorld />

      {/* Axis labels */}
      <Label
        name="Y axis label"
        from={3.4 * fps}
        durationInFrames={21.6 * fps}
        exit={false}
        style={{ left: 274, top: 340 }}
      >
        how wrong
      </Label>
      <Label
        name="X axis label"
        from={3.9 * fps}
        durationInFrames={21.1 * fps}
        exit={false}
        align="right"
        style={{ left: 1722, top: 842 }}
      >
        the guess
      </Label>
      <Label
        name="Too low"
        from={4.4 * fps}
        durationInFrames={19.9 * fps}
        align="center"
        style={{ left: 465, top: 924 }}
      >
        too low
      </Label>
      <Label
        name="Too high"
        from={4.6 * fps}
        durationInFrames={19.7 * fps}
        align="center"
        style={{ left: 1515, top: 924 }}
      >
        too high
      </Label>
      <RightAnswer />

      {/* Step-size labels */}
      <Track name="Step labels">
        <Label
          name="Steep"
          from={11.4 * fps}
          durationInFrames={2.9 * fps}
          align="center"
          style={{ left: 600, top: 534 }}
        >
          steep: big step
        </Label>
        <Label
          name="Too big"
          from={16 * fps}
          durationInFrames={2.2 * fps}
          align="center"
          style={{ left: 1025, top: 418 }}
        >
          too big
        </Label>
        <Label
          name="Too small"
          from={19 * fps}
          durationInFrames={1.85 * fps}
          style={{ left: 420, top: 436 }}
        >
          too small
        </Label>
      </Track>
      <Label
        name="Flat"
        from={12.3 * fps}
        durationInFrames={2 * fps}
        align="center"
        style={{ left: 930, top: 774 }}
      >
        flat: tiny step
      </Label>

      <Track name="Lines">
        <Caption
          name="Computers learn"
          from={0.2 * fps}
          durationInFrames={2.75 * fps}
        >
          Computers learn the exact same way.
        </Caption>
        <Caption name="Height" from={3.1 * fps} durationInFrames={3.5 * fps}>
          Height = *how wrong* the computer's guess is.
        </Caption>
        <Caption name="Slope" from={6.8 * fps} durationInFrames={3.8 * fps}>
          The *slope* shows which way to change the guess.
        </Caption>
        <Caption
          name="Steep and flat"
          from={10.8 * fps}
          durationInFrames={3.3 * fps}
        >
          Steep slope, big step. Flat slope, tiny step.
        </Caption>
        <Caption name="Too big" from={14.3 * fps} durationInFrames={3.7 * fps}>
          Steps *too big?* You bounce right past the bottom.
        </Caption>
        <Caption
          name="Too small"
          from={18.2 * fps}
          durationInFrames={2.5 * fps}
        >
          *Too small?* You barely move.
        </Caption>
        <Caption
          name="Just right"
          from={20.9 * fps}
          durationInFrames={3.6 * fps}
        >
          Just right: the guess settles on the *best answer.*
        </Caption>
      </Track>
    </>
  );
};

export const Graph = Interactive.create({
  Component: GraphInner,
  componentName: "Graph",
  layout: "absolute-fill",
  schema: { ...Interactive.backgroundSchema },
});
