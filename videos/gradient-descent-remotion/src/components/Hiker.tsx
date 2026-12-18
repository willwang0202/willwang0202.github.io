import React from "react";
import { ACC, INK } from "../lib/valley";

// The hiker's body, feet at the local origin, facing downhill (right).
// Legs and pole are passed in so the walk cycle can move them.
export const HikerBody: React.FC<{
  readonly legF?: [number, number];
  readonly legB?: [number, number];
  readonly poleX?: number;
  readonly poleY?: number;
}> = ({ legF = [12, 0], legB = [-12, 0], poleX = 36, poleY = 0 }) => (
  <>
    <line
      x1={0}
      y1={-50}
      x2={legB[0]}
      y2={legB[1]}
      stroke={INK}
      strokeWidth={8}
      strokeLinecap="round"
    />
    <line
      x1={0}
      y1={-50}
      x2={legF[0]}
      y2={legF[1]}
      stroke={INK}
      strokeWidth={8}
      strokeLinecap="round"
    />
    <line
      x1={22}
      y1={-74}
      x2={poleX}
      y2={poleY}
      stroke={INK}
      strokeWidth={4}
      strokeLinecap="round"
    />
    <rect x={-31} y={-100} width={20} height={42} rx={6} fill={INK} />
    <rect x={-14} y={-102} width={28} height={56} rx={12} fill={ACC} />
    <line
      x1={5}
      y1={-90}
      x2={22}
      y2={-74}
      stroke={ACC}
      strokeWidth={8}
      strokeLinecap="round"
    />
    <circle cx={2} cy={-118} r={14} fill={ACC} />
    <path d="M-10 -124 Q2 -142 14 -124 Z" fill={INK} />
    <line
      x1={-15}
      y1={-124}
      x2={20}
      y2={-124}
      stroke={INK}
      strokeWidth={5}
      strokeLinecap="round"
    />
  </>
);

// Halftone dot patterns: the riso-print look of the landscape.
export const HalftoneDefs: React.FC<{ readonly prefix: string }> = ({
  prefix,
}) => (
  <>
    <pattern
      id={`${prefix}-dot-near`}
      width={10}
      height={10}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(18)"
    >
      <circle cx={5} cy={5} r={2.9} fill={INK} />
    </pattern>
    <pattern
      id={`${prefix}-dot-mid`}
      width={10}
      height={10}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(18)"
    >
      <circle cx={5} cy={5} r={1.7} fill={INK} fillOpacity={0.6} />
    </pattern>
    <pattern
      id={`${prefix}-dot-far`}
      width={10}
      height={10}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(18)"
    >
      <circle cx={5} cy={5} r={1.3} fill={INK} fillOpacity={0.45} />
    </pattern>
  </>
);
