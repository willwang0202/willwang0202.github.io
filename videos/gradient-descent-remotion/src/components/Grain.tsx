import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

// Print grain over the whole frame: one 512 px noise tile repeated 4 x 3.
// <Img> makes the render wait for the tile, which a CSS background image would not.
export const Grain: React.FC = () => (
  <AbsoluteFill
    style={{ mixBlendMode: "overlay", opacity: 0.22, pointerEvents: "none" }}
  >
    {Array.from({ length: 12 }, (_, i) => (
      <Img
        key={i}
        src={staticFile("grain.png")}
        style={{
          position: "absolute",
          left: (i % 4) * 512,
          top: Math.floor(i / 4) * 512,
          width: 512,
          height: 512,
        }}
      />
    ))}
  </AbsoluteFill>
);
