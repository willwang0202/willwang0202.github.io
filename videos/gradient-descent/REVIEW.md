# Review: Gradient descent, explained from zero (56 s)

## Creative calls

- Built storyline A, "Lost in the fog" (`STORYLINES.md`). Not built: B "Hot or cold" (a guessing game) and C "The marble in the bowl" (kinetic type).
- One worked example drives every picture: f(g) = g², start g = −3, step size 0.15 (each step g → 0.7 g). Too big uses 1.08 (g → −1.16 g, bouncing higher each time) and too small uses 0.01 (g → 0.98 g). The hiker's valley, the graph and the bar chart all come from this same data.
- The visual explanations, in order:
  1. A slope arrow at the hiker's feet, with a dashed level line and a tilt arc ("feel the slope").
  2. The mountain turning into a loss curve, with labelled axes: how wrong, the guess, too low, right answer, too high.
  3. A tangent with an arrowhead: the slope shows the direction to move.
  4. Hop arcs: a steep slope gives a big step, a flat slope a tiny step.
  5. A zig-zag for too big a step and inching for too small a step.
  6. A learning-curve bar chart: how wrong after each step.
  7. The update rule: new guess = old guess − step size × slope.
- The film ends back on the hiker at the valley floor, fog gone, next to the flag that was hidden at the start.

## What was measured

- `hyperframes check`: 0 errors.
- `snapshot --review`: both cuts (19 s, 44 s) are exact matches across ±0.2 s, with no jump.
- Phone-width sheet: the main lines read at 360 px. Graph labels were raised from 34 px to 38 px after that pass.

## What was only looked at

- Contact sheets at about 30 moments across the film, after each fix.
- Nobody watched the full render at speed, so pacing is judged from reading-time rules (0.5 s + 0.3 s a word).

## Warnings kept on purpose

- `film_silent`: no music source was available here (no HeyGen sign-in, no local MusicGen, and the model host is not reachable from this sandbox). Add a calm bed that opens when the fog lifts at about 15 s, and soft footsteps on the hiker's three steps.
- `contrast_aa_failure` on "×" at 52.9 s: the rule's words fade from grey to ink, and the check sampled the frame mid-fade. The settled colour is ink.
- `composition_file_too_large` / `timeline_track_too_dense`: each scene is one continuous world, and splitting it would break the morphs.

## Weakest shot and next change

- 19–22 s, "Computers learn the exact same way.", plays over a still graph.
- With more time: give the guess a concrete subject (for example, a computer guessing a house price) and show the guess as a number that changes with each step.
