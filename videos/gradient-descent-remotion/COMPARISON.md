# HyperFrames vs Remotion: the same video made with both tools

Both versions use the same script, data, timings, colours and fonts. The output is close to identical:
on 50 sampled frames, at most 0.74% of pixels differ, and all of those differences are the edges of
letters. The two versions use slightly different copies of the Inter font. Both scene cuts (19 s and
44 s) match exactly.

## Side by side

| | HyperFrames | Remotion |
| --- | --- | --- |
| How you write it | HTML, CSS and a GSAP timeline per scene | React components in TypeScript; each frame is computed with `interpolate()` |
| Source | 1,457 lines in 4 HTML files | 1,514 lines in 10 TypeScript files |
| Setup | No install in the project; the CLI runs through `npx` | An npm project (504 MB of `node_modules`) |
| Render time here (56 s at 1080p30) | 5 min 33 s | 6 min 14 s (PNG frames) |
| Output file | 31.0 MB, H.264, BT.709 | 18.8 MB, H.264, BT.709 |
| Built-in checks | `hyperframes check`: lint, layout, contrast and motion, plus `snapshot --review` sheets for scenes, cuts and phone width | `eslint` and `tsc` only; visual checks are up to you (render frames, look at them) |
| Editing by hand | HyperFrames Studio or the desktop app | Remotion Studio: text, timing and styles are edited on screen and saved back into the code |
| Fonts | Inter and Archivo Black come with it | Google Fonts recommended; local font files used here (see below) |
| Licence | Apache 2.0, free for everyone | Free for individuals and teams of up to 3; companies pay per seat |
| Usage reporting | The skill's workflow asks for a usage beacon (skipped) | A usage event is sent only when a licence key is passed (none was passed) |

## What Remotion's agent skills shaped

The official skills (`remotion-dev/skills`, version 4.0.550) were followed for:

- **Scenes as their own compositions.** Each scene is made with `Interactive.create()`, sits on one
  `Track` in the main video, and is also registered on its own in a `Scenes` folder, so you can open
  it alone in Studio.
- **Text as editable items.** Every line and label is its own JSX element, with a literal name, its
  words written inline, and `from` and `durationInFrames` timing that Studio can move and trim.
- **Inline animation.** Simple fades and moves are written as inline `interpolate()` calls on the
  element's style, so Studio can show and edit their keyframes. Motion computed from time on every
  frame (camera, walk cycle, hops, chart) stays in code, as the skill allows when the user is told.
- **Assets.** The grain uses `<Img>` and `staticFile()`, so the render waits for the image to load.
  Fonts are loaded with `loadFont()`.

## Where this build went around the skills, and why

- **No Studio preview was opened.** The skill says to open Studio first. A preview served from this
  cloud sandbox can't be reached from your browser, so the frames were checked by rendering them
  instead. This is the same reason the HyperFrames preview was skipped.
- **Browser.** The skill says to let Remotion download its own browser. This sandbox blocks the
  download site (`remotion.media`), so renders here used the Chrome headless shell already installed,
  with `--browser-executable` passed on the command line only. On your machine, no flag is needed.
- **Fonts.** Google Fonts is the skill's recommended route. In this sandbox the browser rejected the
  network proxy's certificate, so the project uses local font files instead, which is the skill's other
  documented route. This also means a render needs no network.
- **Licence key.** The skill says to pass `--license-key=free-license` if you qualify for the free
  licence. In 4.0.550 that flag makes each render send a usage event to remotion.pro, so no key was
  passed and no event was sent.
- **Colour.** The scaffold rendered JPEG frames to an untagged, full-range video. Following
  Remotion's own advice for accurate colour, it now uses PNG frames and BT.709, which Remotion 5 makes
  the default. This matches the HyperFrames file.
- **Text sizes.** Remotion's layout guide gives minimums for 1080-wide videos: an 84 px headline and
  44 px supporting text. Scaled to 1920 wide, that is about 149 px and 78 px. The video keeps the
  HyperFrames sizes (60 px lines, 38 px labels, 96 px title), so the two versions stay identical.

## Which to use

For a video like this one, both tools give the same result, so choose by workflow:

- **HyperFrames** gives you more checking out of the box (contrast, layout, cut and phone-width
  review), plain HTML that any web developer can read, sound tools in the same kit, and no licence
  limits.
- **Remotion** gives you typed, reusable React components, an editor that writes changes back to the
  code, and a larger ecosystem. Companies with more than three people need a paid licence.
