import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Local copies of the two fonts (from Fontsource, SIL Open Font License), so a render
// needs no network. loadFont() holds the render until each file has loaded.
export const INTER = "Inter";
export const ARCHIVO = "Archivo Black";

loadFont({
  family: INTER,
  url: staticFile("fonts/inter-latin-700-normal.woff2"),
  weight: "700",
});
loadFont({
  family: ARCHIVO,
  url: staticFile("fonts/archivo-black-latin-400-normal.woff2"),
  weight: "400",
});
