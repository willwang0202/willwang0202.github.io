# Gradient descent, explained from zero (Remotion version)

The same 56-second explainer as [`../gradient-descent`](../gradient-descent) (HyperFrames), rebuilt in
[Remotion](https://www.remotion.dev) 4.0.550 with React and TypeScript. It has the same script, data,
timing and look, so the two videos can be compared directly. See [`COMPARISON.md`](COMPARISON.md).

Rendered video: [`renders/gradient-descent-remotion.mp4`](renders/gradient-descent-remotion.mp4)
(1920×1080, 30 fps, 56 s, H.264, BT.709, silent).

## Run it

```console
npm i
npm run dev        # Remotion Studio: preview and edit
npx remotion render GradientDescent renders/gradient-descent-remotion.mp4
```

On your own machine, Remotion downloads its own browser the first time it renders. Remotion is free
for individuals and teams of up to 3 people; larger companies need a
[company licence](https://www.remotion.dev/docs/license).

## Layout

| File | What it holds |
| --- | --- |
| `src/Root.tsx` | Compositions: `GradientDescent` (the full video) and each scene alone in the `Scenes` folder |
| `src/GradientDescent.tsx` | The three scenes on one track, with print grain on top |
| `src/scenes/Mountain.tsx` | 0–19 s: lost in the fog; the mountain turns into a graph |
| `src/scenes/Graph.tsx` | 19–44 s: how wrong, the slope, step size too big or too small |
| `src/scenes/Recap.tsx` | 44–56 s: learning curve, back to the hiker, the update rule |
| `src/components/Text.tsx` | Caption, InkLine, TitleLetters and Label: text that animates word by word |
| `src/lib/valley.ts` | The data: f(g) = g², start −3, step size 0.15 (too big 1.08, too small 0.01) |
| `src/lib/motion.ts` | Easing curves and helpers for motion computed from time |
| `public/` | Grain texture and the two fonts (Inter Bold, Archivo Black; SIL Open Font License) |

## What you can edit in Remotion Studio

- **Editable in Studio:** every caption, label and title (its words, start, length and style), the
  scene timings, and the fades on the landscape layers (far range, mid ridge, valley fill, fog, flag,
  axes, learning line, flag pole, and the three walkers). In captions, put `*asterisks*` around words
  to make them orange.
- **Code only:** motion worked out from time on every frame: the camera, the hiker's walk, the slope
  marker, the hop arcs, and the bars and dots of the learning chart. Change these in the scene files.
