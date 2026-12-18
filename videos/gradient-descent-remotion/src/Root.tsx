import React from "react";
import { Composition, Folder } from "remotion";
import { GradientDescent } from "./GradientDescent";
import { Graph } from "./scenes/Graph";
import { Mountain } from "./scenes/Mountain";
import { Recap } from "./scenes/Recap";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GradientDescent"
        component={GradientDescent}
        durationInFrames={1680}
        fps={30}
        width={1920}
        height={1080}
      />
      <Folder name="Scenes">
        <Composition
          id="Mountain"
          component={Mountain}
          durationInFrames={570}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ style: { backgroundColor: "#e6eae6" } }}
        />
        <Composition
          id="Graph"
          component={Graph}
          durationInFrames={750}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ style: { backgroundColor: "#e6eae6" } }}
        />
        <Composition
          id="Recap"
          component={Recap}
          durationInFrames={360}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ style: { backgroundColor: "#e6eae6" } }}
        />
      </Folder>
    </>
  );
};
