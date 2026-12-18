import React from "react";
import {
  Easing,
  Interactive,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Caption, InkLine, Label } from "../components/Text";
import { HalftoneDefs, HikerBody } from "../components/Hiker";
import { INTER } from "../fonts";
import { clamp01, ease, lerp, tw } from "../lib/motion";
import {
  ACC,
  BX,
  BY,
  F,
  FILL_D,
  G,
  HALF_L_D,
  HALF_R_D,
  INK,
  toD,
  VALLEY_D,
  X,
  Y,
} from "../lib/valley";

// Scene 3 (12 s): every step gets a little less wrong (a learning curve),
// then back to the hiker at the valley floor and the one rule behind it all.

const LEARN_D = toD(F.map((_, n) => [BX(n), BY(n)]));
const STEP_NAMES = ["start", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const RecapWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // The dots slide into a row and grow bars, then drop away; the last dot runs home.
  const chart = G.map((g, n) => {
    const slide = ease.io3(clamp01((t - (0.4 + 0.04 * n)) / 1.0));
    let x = lerp(X(g), BX(n), slide);
    let y = lerp(Y(g), BY(n), slide);
    const grow = ease.o2(clamp01((t - (1.3 + 0.05 * n)) / 0.5));
    const drop = ease.i3(clamp01((t - (4.6 + 0.03 * n)) / 0.35));
    const h = (900 - BY(n)) * grow * (1 - drop);
    let op = 1;
    if (n < 9) {
      y = lerp(y, 900, drop);
      op = (0.45 + 0.55 * slide) * (1 - drop);
    } else {
      const home = ease.io2(clamp01((t - 4.8) / 0.7));
      x = lerp(x, 990, home);
      y = lerp(y, 900, home);
      op = 1 - tw(t, 6.05, 0.2);
    }
    return { x, y, h, op };
  });

  const axisOffset = 110 * tw(t, 4.7, 0.5, ease.i2);
  const pennant = tw(t, 6.55, 0.3, ease.o3);

  return (
    <svg
      viewBox="0 0 1920 1080"
      width={1920}
      height={1080}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      <defs>
        <HalftoneDefs prefix="r" />
      </defs>

      {/* Chart world: starts identical to the end of the graph scene */}
      <line
        x1={250}
        y1={900}
        x2={250}
        y2={372}
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="100 120"
        strokeDashoffset={axisOffset}
      />
      <line
        x1={250}
        y1={900}
        x2={1740}
        y2={900}
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="100 120"
        strokeDashoffset={axisOffset}
      />
      <g opacity={1 - tw(t, 4.75, 0.15)}>
        <polygon points="250,352 238,380 262,380" fill={INK} />
        <polygon points="1760,900 1732,888 1732,912" fill={INK} />
      </g>
      <path
        d={VALLEY_D}
        fill="none"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity={1 - tw(t, 0.2, 0.5, ease.io2)}
      />
      {chart.map((c, n) => (
        <rect
          key={n}
          x={BX(n) - 20}
          width={40}
          y={900 - c.h}
          height={c.h}
          fill={INK}
          fillOpacity={0.8}
        />
      ))}
      <Interactive.Path
        name="Learning line"
        d={LEARN_D}
        fill="none"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="100 120"
        strokeDashoffset={interpolate(frame, [2.4 * fps, 3.2 * fps], [110, 0], {
          easing: Easing.inOut(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={{
          opacity: interpolate(frame, [4.6 * fps, 4.85 * fps], [1, 0], {
            easing: Easing.out(Easing.quad),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />
      {chart.map((c, n) => (
        <circle
          key={n}
          cx={c.x}
          cy={c.y}
          r={n === 9 ? 14 : 9}
          fill={n === 9 ? ACC : INK}
          opacity={c.op}
        />
      ))}

      {/* Home: the valley with the fog gone, printed in around the dot */}
      <Interactive.G
        name="Mid ridge"
        style={{
          opacity: interpolate(frame, [5.7 * fps, 6.3 * fps], [0, 1], {
            easing: Easing.out(Easing.poly(4)),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [5.7 * fps, 6.3 * fps],
            ["0px 30px", "0px 0px"],
            {
              easing: Easing.out(Easing.poly(4)),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      >
        <path
          fill="url(#r-dot-mid)"
          d="M-40 610 L200 528 L380 586 L600 506 L820 600 L1000 548 L1200 612 L1400 524 L1650 594 L1960 532 L1960 1120 L-40 1120 Z"
        />
      </Interactive.G>
      <Interactive.Path
        name="Valley fill"
        d={FILL_D}
        fill="url(#r-dot-near)"
        style={{
          opacity: interpolate(frame, [5.6 * fps, 6.2 * fps], [0, 1], {
            easing: Easing.out(Easing.cubic),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(
            frame,
            [5.6 * fps, 6.2 * fps],
            ["4px 0px", "0px 0px"],
            {
              easing: Easing.out(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          ),
        }}
      />
      {[HALF_L_D, HALF_R_D].map((d, i) => (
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
          strokeDashoffset={110 * (1 - tw(t, 5.3, 0.8, ease.o2))}
        />
      ))}
      <Interactive.Line
        name="Flag pole"
        x1={1052}
        y1={900}
        x2={1052}
        y2={792}
        stroke={INK}
        strokeWidth={5}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="100 120"
        strokeDashoffset={interpolate(frame, [6.3 * fps, 6.6 * fps], [110, 0], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <polygon
        points="1054,794 1120,811 1054,828"
        fill={ACC}
        transform={`translate(1054 811) scale(${pennant.toFixed(4)} 1) translate(-1054 -811)`}
      />
      <g transform="translate(990 900)">
        <g
          transform={`scale(${tw(t, 6.0, 0.45, ease.backOut(1.5)).toFixed(4)})`}
        >
          <HikerBody legF={[12, 0]} legB={[-12, 0]} poleX={34} poleY={0} />
        </g>
      </g>
    </svg>
  );
};

// Step numbers under the bars.
const StepNumbers: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <div
      style={{ position: "absolute", inset: 0, opacity: 1 - tw(t, 2.8, 0.25) }}
    >
      {STEP_NAMES.map((s, n) => (
        <div
          key={n}
          style={{
            position: "absolute",
            top: 922,
            left: BX(n) - 60,
            width: 120,
            textAlign: "center",
            fontFamily: INTER,
            fontWeight: 700,
            fontSize: 30,
            lineHeight: 1,
            color: INK,
            fontVariantNumeric: "tabular-nums",
            opacity: tw(t, 0.03 * n, 0.2),
          }}
        >
          {s}
        </div>
      ))}
    </div>
  );
};

const RecapInner: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      <RecapWorld />

      {/* Axis labels carried over from the graph scene, then the chart's own */}
      <Label
        name="Y axis label"
        durationInFrames={4.9 * fps}
        enter={false}
        style={{ left: 274, top: 340 }}
      >
        how wrong
      </Label>
      <Label
        name="X axis label"
        durationInFrames={0.95 * fps}
        enter={false}
        align="right"
        style={{ left: 1722, top: 842 }}
      >
        the guess
      </Label>
      <Label
        name="Steps label"
        from={1.9 * fps}
        durationInFrames={3 * fps}
        align="right"
        style={{ left: 1722, top: 842 }}
      >
        steps
      </Label>
      <Sequence
        name="Step numbers"
        from={1.8 * fps}
        durationInFrames={3.4 * fps}
        layout="none"
      >
        <StepNumbers />
      </Sequence>

      <Caption name="Less wrong" from={0.3 * fps} durationInFrames={4.4 * fps}>
        Every step, the guess gets a little *less wrong.*
      </Caption>

      {/* The one idea, then the rule behind it */}
      <Caption
        name="Feel the slope"
        from={6.6 * fps}
        durationInFrames={5.4 * fps}
        stagger={0.09}
        exit={false}
        style={{
          left: 360,
          top: 150,
          width: 1200,
          fontFamily: "Archivo Black",
          fontWeight: 400,
          fontSize: 84,
          lineHeight: 1,
          letterSpacing: "-0.02em",
        }}
      >
        Feel the *slope.*
      </Caption>
      <Caption
        name="Step downhill"
        from={7 * fps}
        durationInFrames={5 * fps}
        stagger={0.09}
        exit={false}
        style={{
          left: 360,
          top: 238,
          width: 1200,
          fontFamily: "Archivo Black",
          fontWeight: 400,
          fontSize: 84,
          lineHeight: 1,
          letterSpacing: "-0.02em",
        }}
      >
        Step downhill.
      </Caption>
      <Caption
        name="Repeat"
        from={7.4 * fps}
        durationInFrames={4.6 * fps}
        stagger={0.09}
        exit={false}
        style={{
          left: 360,
          top: 326,
          width: 1200,
          fontFamily: "Archivo Black",
          fontWeight: 400,
          fontSize: 84,
          lineHeight: 1,
          letterSpacing: "-0.02em",
        }}
      >
        Repeat.
      </Caption>
      <InkLine
        name="Rule"
        from={8.2 * fps}
        durationInFrames={3.8 * fps}
        exit={false}
        style={{
          left: 360,
          top: 432,
          width: 1300,
          fontSize: 42,
          lineHeight: 1.1,
          letterSpacing: "normal",
        }}
      >
        new guess = old guess − step size × *slope*
      </InkLine>
    </>
  );
};

export const Recap = Interactive.create({
  Component: RecapInner,
  componentName: "Recap",
  layout: "absolute-fill",
  schema: { ...Interactive.backgroundSchema },
});
