import type { CSSProperties } from "react";

/** Letter widths of Archivo at weight 800, in hundredths of an em, measured in the browser. */
const widths = Object.fromEntries(
  (
    "A75 B75 C75 D76 E70 F64 G82 H79 I33 J63 K77 L62 M91 N79 O81 P70 Q81 R75 S70 T68 U78 V73 W98 X74 Y73 Z68 " +
    "a62 b63 c61 d63 e62 f35 g63 h63 i29 j29 k61 l29 m94 n63 o64 p63 q63 r41 s58 t39 u63 v57 w86 x61 y57 z54 " +
    "063 163 263 363 463 563 663 763 863 963 -33 .32 &82 '26"
  )
    .split(" ")
    .map((pair) => [pair[0], Number(pair.slice(1)) / 100]),
) as Record<string, number>;

const TRACKING = -0.035;
const SPACE = 0.19 + TRACKING;

const wordWidth = (word: string) => [...word].reduce((sum, letter) => sum + (widths[letter] ?? 0.98) + TRACKING, 0);

/** The white space a letter carries on its left. At this size it shows, so it is taken off. */
export function lead(word: string) {
  if (/^[BDEFHIKLMNPRUbhiklmnpr]/.test(word)) return 0.068;
  if (/^[CGOQScdeoqs]/.test(word)) return 0.04;
  return /^[TVZt]/.test(word) ? 0.02 : 0;
}

/**
 * Width of a name in em: its longest word, and the whole name on one line. It
 * lets a name be set to fill its plane exactly, whatever the name is.
 */
export function nameWidth(title: string) {
  const words = title.split(" ");
  const line = words.reduce((sum, word) => sum + wordWidth(word), 0) + SPACE * (words.length - 1) - lead(title);
  // The line is set tighter than the letters are tall, so a tail needs room below.
  const tail = /[gjpqyQ]/.test(title) ? "0.15em" : "0em";
  return {
    "--em": Math.max(...words.map((word) => wordWidth(word) - lead(word))).toFixed(3),
    "--em-line": line.toFixed(3),
    "--tail": tail,
  } as CSSProperties;
}
