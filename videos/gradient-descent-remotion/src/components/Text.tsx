import React from "react";
import {
  Easing,
  Interactive,
  interpolate,
  interpolateColors,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ARCHIVO, INTER } from "../fonts";
import { splitWords } from "../lib/motion";
import { ACC, GREY, INK } from "../lib/valley";

// Each text element is its own timeline item: its words, timing (from / durationInFrames) and
// style stay editable in Remotion Studio. Put *asterisks* around words to colour them orange.

type TextProps = {
  readonly children: string;
  readonly style?: React.CSSProperties;
};

const textSchema = {
  ...Interactive.textSchema,
  children: { type: "string", default: "", description: "Text (*accent*)" },
} as const;

// ---- Caption: words blur in one after another; the whole line blurs out at the end ----

type CaptionProps = TextProps & {
  readonly stagger?: number; // seconds between words
  readonly exit?: boolean;
};

const CaptionInner: React.FC<CaptionProps> = ({
  children,
  style,
  stagger = 0.067,
  exit = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const words = splitWords(children);
  const out = exit
    ? interpolate(
        frame,
        [durationInFrames - 0.2 * fps, durationInFrames - 0.02 * fps],
        [0, 1],
        {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      )
    : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 192,
        top: 118,
        width: 1480,
        fontFamily: INTER,
        fontWeight: 700,
        fontSize: 60,
        lineHeight: 1.12,
        letterSpacing: "-0.01em",
        color: INK,
        ...style,
      }}
    >
      <div style={{ opacity: 1 - out, filter: `blur(${8 * out}px)` }}>
        {words.map((w, i) => {
          const p = interpolate(
            frame,
            [i * stagger * fps, (i * stagger + 0.13) * fps],
            [0, 1],
            {
              easing: Easing.out(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          return (
            <React.Fragment key={i}>
              {i > 0 ? " " : null}
              <span
                style={{
                  display: "inline-block",
                  opacity: p,
                  filter: `blur(${6 * (1 - p)}px)`,
                  color: w.hl ? ACC : undefined,
                }}
              >
                {w.text}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const Caption = Interactive.create({
  Component: CaptionInner,
  componentName: "Caption",
  layout: "none",
  schema: {
    ...textSchema,
    stagger: {
      type: "number",
      default: 0.067,
      min: 0,
      step: 0.001,
      description: "Seconds between words",
      hiddenFromList: false,
    },
    exit: {
      type: "boolean",
      default: true,
      description: "Blur out at the end",
    },
  },
});

// ---- InkLine: words print in grey and darken to ink (the definitions and the rule) ----

type InkLineProps = TextProps & {
  readonly stagger?: number;
  readonly exit?: boolean;
};

const InkLineInner: React.FC<InkLineProps> = ({
  children,
  style,
  stagger = 0.08,
  exit = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const words = splitWords(children);
  const out = exit
    ? interpolate(
        frame,
        [durationInFrames - 0.2 * fps, durationInFrames - 0.02 * fps],
        [0, 1],
        {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      )
    : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 192,
        top: 228,
        width: 1480,
        fontFamily: INTER,
        fontWeight: 700,
        fontSize: 44,
        lineHeight: 1.12,
        letterSpacing: "-0.01em",
        color: INK,
        ...style,
      }}
    >
      <div style={{ opacity: 1 - out, filter: `blur(${8 * out}px)` }}>
        {words.map((w, i) => {
          const p = interpolate(
            frame,
            [i * stagger * fps, (i * stagger + 0.25) * fps],
            [0, 1],
            {
              easing: Easing.out(Easing.quad),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          return (
            <React.Fragment key={i}>
              {i > 0 ? " " : null}
              <span
                style={{
                  display: "inline-block",
                  opacity: p,
                  color: interpolateColors(p, [0, 1], [GREY, w.hl ? ACC : INK]),
                }}
              >
                {w.text}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const InkLine = Interactive.create({
  Component: InkLineInner,
  componentName: "InkLine",
  layout: "none",
  schema: {
    ...textSchema,
    stagger: {
      type: "number",
      default: 0.08,
      min: 0,
      step: 0.001,
      description: "Seconds between words",
      hiddenFromList: false,
    },
    exit: {
      type: "boolean",
      default: true,
      description: "Blur out at the end",
    },
  },
});

// ---- TitleLetters: the title arrives letter by letter ----

type TitleProps = TextProps & {
  readonly accent?: string; // part of the text to colour orange
};

const TitleInner: React.FC<TitleProps> = ({ children, style, accent = "" }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const from = accent ? children.indexOf(accent) : -1;
  const to = from + accent.length;
  const out = interpolate(
    frame,
    [durationInFrames - 0.2 * fps, durationInFrames - 0.02 * fps],
    [0, 1],
    {
      easing: Easing.in(Easing.cubic),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 192,
        top: 118,
        width: 1536,
        fontFamily: ARCHIVO,
        fontWeight: 400,
        fontSize: 96,
        lineHeight: 1,
        letterSpacing: "-0.02em",
        color: INK,
        ...style,
      }}
    >
      <div style={{ opacity: 1 - out, filter: `blur(${8 * out}px)` }}>
        {children.split("").map((ch, i) => {
          const p = interpolate(
            frame,
            [i * 0.035 * fps, (i * 0.035 + 0.16) * fps],
            [0, 1],
            {
              easing: Easing.out(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                opacity: p,
                filter: `blur(${4 * (1 - p)}px)`,
                color: i >= from && i < to ? ACC : undefined,
              }}
            >
              {ch === " " ? "\u00a0" : ch}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const TitleLetters = Interactive.create({
  Component: TitleInner,
  componentName: "TitleLetters",
  layout: "none",
  schema: {
    ...textSchema,
    accent: { type: "string", default: "", description: "Orange part" },
  },
});

// ---- Label: a short name on the graph that blurs in and out ----

type LabelProps = TextProps & {
  readonly align?: "left" | "center" | "right";
  readonly enter?: boolean;
  readonly exit?: boolean;
};

const LabelInner: React.FC<LabelProps> = ({
  children,
  style,
  align = "left",
  enter = true,
  exit = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const inP = enter
    ? interpolate(frame, [0, 0.2 * fps], [0, 1], {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const outP = exit
    ? interpolate(
        frame,
        [durationInFrames - 0.2 * fps, durationInFrames - 0.02 * fps],
        [0, 1],
        {
          easing: Easing.in(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        },
      )
    : 0;
  return (
    <div
      style={{
        position: "absolute",
        whiteSpace: "nowrap",
        translate:
          align === "center"
            ? "-50% 0px"
            : align === "right"
              ? "-100% 0px"
              : undefined,
        fontFamily: INTER,
        fontWeight: 700,
        fontSize: 38,
        lineHeight: 1,
        color: INK,
        ...style,
      }}
    >
      <span
        style={{
          display: "inline-block",
          opacity: inP * (1 - outP),
          filter: `blur(${8 * (1 - inP) + 6 * outP}px)`,
        }}
      >
        {children}
      </span>
    </div>
  );
};

export const Label = Interactive.create({
  Component: LabelInner,
  componentName: "Label",
  layout: "none",
  schema: {
    ...textSchema,
    enter: {
      type: "boolean",
      default: true,
      description: "Blur in at the start",
    },
    exit: {
      type: "boolean",
      default: true,
      description: "Blur out at the end",
    },
  },
});
