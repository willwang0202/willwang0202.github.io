# SPEC: Gradient descent, explained from zero

GOAL:    A viewer with no math says "feel the slope, step downhill, repeat; that's how a computer makes its guess less wrong."
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    56 s x 30 = 1680 frames. No voice and no music (none available offline): reading time is the clock.

LOOK:    Riso-printed trail map.
         ground: fog paper #E6EAE6 with a 512 px grain tile (overlay, 22%).
         ink A #1F2D2B: every word, axis, outline; halftone plates of ink A for land (10 px pitch;
         dot r 2.6 near, 1.9 mid, 1.3 far).
         accent #E2490F only on: the hiker, the walker dot, the slope marker, the goal, one word per line.
         display: Archivo Black 96 px title / 84 px end lines, -2% tracking.
         body: Inter 700, 60 px / 1.12, -1% tracking, left-aligned at x 192, top 118. Labels Inter 700 38 px.
         No shadows, no glow, no gradients: it is print.
OBJECTS: hiker: orange head and torso, ink backpack, hat, walking pole, legs that stride (about 125 px tall).
         mountain: far range, mid ridge, valley terrain y = 900 - 30 g^2 (x = 990 + 175 g), outer summits.
         fog: paper-coloured bands blurred 30 px that drift and then lift.
         flag: ink pole, orange pennant, planted at the valley floor.
         graph: axes with arrowheads, the same curve (g in [-4, 4]), walker dot r 14, trail dots r 9 at 45%,
         hop arcs (quadratic, height 0.35 dx + 18), tangent 300 px with arrowhead.
         Data: f(g) = g^2, start g = -3, step size 0.15 (each step g -> 0.7 g);
         too big 1.08 (g -> -1.16 g, from -1.4); too small 0.01 (g -> 0.98 g, from -3.6).
MOTION:  words: blur 6 -> 0 and opacity 0 -> 1 in 0.13 s, 0.067 s apart, no translate; exits blur 8 px in 0.18 s.
         title: per letter, opacity 0.3 -> 1 with blur, 0.035 s apart.
         camera: power2.inOut / power3.inOut, 1.2-2.4 s. walking: power1.inOut 0.55 s. hops: power2.inOut 0.3-0.45 s.
         draw-ons: power2.out 0.5-0.8 s. plates: slide 30-40 px plus fade, power3.

SHOTS:
  mountain 0-19
    0.0-3.0    wide: fog drifts, hiker on the slope. "You're lost on a foggy mountain."
    3.2-6.0    camera eases toward the fogged valley, a "?" where the bottom should be. "Your goal: reach the lowest point."
    6.1-10.0   push in to the hiker's feet; orange slope arrow draws under them. "You can't see it. But you can feel the slope."
    10.2-12.6  pull back; first step, footprint left, arrow re-felt (less steep). "So take one step downhill."
    12.7-15.1  two more steps, each smaller. "Feel again. Step again. Repeat."
    15.2-19.0  fog lifts; ranges lift away, land plate fades, axes draw, hiker shrinks into the dot,
               footprints become trail dots. "That's gradient descent." / "gradient = slope · descent = going down"
  graph 19-44
    0.2-3.0    "Computers learn the exact same way."
    3.1-6.6    axis labels: how wrong / the guess / too low · right answer · too high. "Height = how wrong the computer's guess is."
    6.8-10.6   tangent with arrowhead at the dot; two hops with arcs. "The slope shows which way to change the guess."
    10.8-14.1  arcs for every step so far: big near the top, tiny near the bottom. "Steep slope, big step. Flat slope, tiny step."
    14.3-18.0  hollow dot zig-zags across the valley, climbing higher. "Steps too big? You bounce right past the bottom."
    18.2-20.7  hollow dot inches with 8 tiny hops. "Too small? You barely move."
    20.9-25.0  the real dot settles; "right answer" turns orange. "Just right: the guess settles on the best answer."
  recap 44-56
    0.0-4.6    the trail dots slide into a row and grow bars: how wrong after each step, a learning curve.
               "Every step, the guess gets a little less wrong."
    4.6-6.6    bars drop; the orange dot runs to the valley floor; the valley prints back; the dot becomes the hiker; flag planted.
    6.6-12.0   "Feel the slope." "Step downhill." "Repeat." + "new guess = old guess − step size × slope"

BANNED:  dark void; glow, particles; purple/blue gradients; cream paper + serif + mono caps labels + pills;
         everything centred; fade-and-slide-up entrances; text moving while read; corner labels, HUDs, frame borders;
         three cards in a row; docked logo; bullet slides of definitions; a pulsing dot;
         labels sitting on the curve line; one orphan word on a second text row.
QA:      0.0 (thumbnail), 2, 8.5, 11.8, 17.5, 19.2, 24, 28, 31, 35, 39, 42, 44.2, 46, 49, 55.5.
