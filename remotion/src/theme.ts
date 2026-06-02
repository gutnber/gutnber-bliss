// Brand: Paper & Ink — mono brutalist
export const PAPER = "#f5f3ee";
export const INK = "#252220";
export const MARKER = "#e0762a";
export const INK_SOFT = "rgba(37,34,32,0.55)";
export const INK_LINE = "rgba(37,34,32,0.18)";

import { loadFont } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

export const mono = loadFont("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;
export const serif = loadSerif("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
