"use client";

import type { RefObject } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Code } from "@/app/components/code";
import { dual, useT } from "@/app/lib/i18n";
import source from "@/app/sections/poster-hero.tsx?raw";
import { fajar, rafsan } from "@/app/sections/poster-letters";

const file = source.replace(/\r/g, "").split("\n");

/** Real lines of the poster's own file, found by their text so they never go stale. */
function cut(first: string, last: string) {
  const from = file.findIndex((line) => line.includes(first));
  const to = file.findIndex((line, index) => index >= from && line.includes(last));
  const lines = file.slice(from, to + 1);
  const indent = Math.min(...lines.filter(Boolean).map((line) => line.search(/\S/)));
  return { start: from + 1, lines: lines.map((line) => line.slice(indent)) };
}

const name = cut("{fajar.map(", "))}");
const photo = cut("<img", "/>");
const act = cut("<a", "</a>");

/**
 * Each pair stands above its own letter, wherever the letters around it leave
 * room: the tail of the j and the photo are in the way of a straight row.
 */
const spots = [
  ...fajar.map(([letter, x]) => [letter, x, x + 31, letter === "j" ? 246 : 270] as const),
  ...rafsan.map(([letter, x], index) => [letter, x, [32, 333, 752, 730, 876, 1204][index], [603, 676, 636, 676, 676, 676][index]] as const),
];

/**
 * The poster is pulled away and the code that draws it stands in the same
 * place: the sheet moves, everything on it holds still. Wide screens only; the
 * rest of the page does not depend on it.
 */
export function PosterSource({ pin }: { pin: RefObject<HTMLDivElement | null> }) {
  const t = useT();
  const { scrollYProgress } = useScroll({ target: pin, offset: ["start start", "end end"] });
  const sheet = useTransform(scrollYProgress, [0.06, 0.8], ["100%", "0%"]);
  const inner = useTransform(scrollYProgress, [0.06, 0.8], ["-100%", "0%"]);

  return (
    <motion.div className="poster-sheet" style={{ x: sheet }} aria-hidden="true" inert>
      <motion.div className="absolute inset-0" style={{ x: inner }}>
        <div className="poster-say font-normal!">
          <Code lines={name.lines} start={name.start} className="" />
        </div>
        <svg className="poster-name poster-name-still" viewBox="0 270 1440 630">
          <g clipPath="url(#first-line)">
            {fajar.map(([letter, x]) => (
              <text key={x} x={x} y={581}>
                {letter}
              </text>
            ))}
          </g>
          {rafsan.map(([letter, x]) => (
            <text key={x} x={x} y={902}>
              {letter}
            </text>
          ))}
          <g className="poster-spots">
            {spots.map(([letter, x, left, top]) => (
              <text key={x + letter} x={left} y={top}>
                {`["${letter}", ${x}]`}
              </text>
            ))}
          </g>
        </svg>
        <div className="poster-photo grid content-center gap-y-[1.6em] bg-ink-soft">
          <Code lines={photo.lines} start={photo.start} />
          <Code lines={act.lines} start={act.start} />
        </div>
        <p className="poster-side">
          {t(
            dual(
              "Ini kode yang menggambar poster tadi. Angka di atas tiap huruf adalah posisinya di kertas.",
              "This is the code that draws the poster. The number above each letter is its position on the sheet.",
            ),
          )}
        </p>
      </motion.div>
    </motion.div>
  );
}
