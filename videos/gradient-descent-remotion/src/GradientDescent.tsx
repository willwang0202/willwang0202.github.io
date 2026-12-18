import React from "react";
import { AbsoluteFill, Track, useVideoConfig } from "remotion";
import { Grain } from "./components/Grain";
import { Graph } from "./scenes/Graph";
import { Mountain } from "./scenes/Mountain";
import { Recap } from "./scenes/Recap";

// The full 56-second video: three scenes cut end to end, with print grain over everything.
export const GradientDescent: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#e6eae6" }}>
      <Track name="Scenes">
        <Mountain
          name="1. Lost in the fog"
          durationInFrames={19 * fps}
          style={{ backgroundColor: "#e6eae6" }}
        />
        <Graph
          name="2. The graph"
          from={19 * fps}
          durationInFrames={25 * fps}
          style={{ backgroundColor: "#e6eae6" }}
        />
        <Recap
          name="3. Recap"
          from={44 * fps}
          durationInFrames={12 * fps}
          style={{ backgroundColor: "#e6eae6" }}
        />
      </Track>
      <Grain />
    </AbsoluteFill>
  );
};
