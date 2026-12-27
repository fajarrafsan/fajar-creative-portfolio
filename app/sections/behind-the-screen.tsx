"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "motion/react";
import { copy } from "@/app/content";
import { Code } from "@/app/components/code";
import { excerpts } from "@/app/lib/excerpts";
import { dual, useT } from "@/app/lib/i18n";
import { useReducedMotion } from "@/app/lib/use-reduced-motion";

/** Where the code sheet rests, in percent of the stage. */
const REST = 45;
const settle = { type: "spring", stiffness: 170, damping: 26 } as const;

export function BehindTheScreen() {
  const t = useT();
  const reduced = useReducedMotion();
  const [id, setId] = useState(excerpts[0].id);
  const excerpt = excerpts.find((item) => item.id === id) ?? excerpts[0];
  const stageRef = useRef<HTMLDivElement>(null);
  /** Where the press began, and whether it has turned out to be a sideways drag. */
  const press = useRef<{ x: number; y: number; sideways: boolean } | null>(null);
  const position = useMotionValue(REST);
  /** Where the sheet is heading, so quick key presses add up while it still moves. */
  const target = useRef(REST);
  const x = useTransform(position, (value) => `${value}%`);
  const [reading, setReading] = useState(REST);
  useMotionValueEvent(position, "change", (value) => setReading(Math.round(value)));

  const goTo = (value: number) => {
    const next = Math.min(100, Math.max(0, value));
    target.current = next;
    if (reduced) position.set(next);
    else animate(position, next, settle);
  };

  // The interface is shown whole first, then the code slides over it once.
  // Skipped when the stage is already on screen, so nothing jumps.
  useEffect(() => {
    if (reduced) {
      position.set(REST);
      return;
    }
    const stage = stageRef.current;
    if (!stage || stage.getBoundingClientRect().top < window.innerHeight) return;
    position.set(100);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        animate(position, REST, { type: "spring", stiffness: 60, damping: 17, delay: 0.25 });
      },
      { threshold: 0.45 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [position, reduced]);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const value = ((event.clientX - box.left) / box.width) * 100;
    target.current = Math.min(100, Math.max(0, value));
    position.stop();
    position.set(target.current);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -8, ArrowDown: -8, ArrowRight: 8, ArrowUp: 8, Home: -100, End: 100 }[event.key];
    if (!step) return;
    event.preventDefault();
    goTo(target.current + step);
  };

  return (
    <section id="behind" className="bg-ink pt-[clamp(64px,5vw,104px)]" aria-labelledby="behind-title">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4 px-(--edge)">
        <h2 id="behind-title" className="head text-[clamp(34px,3.5vw,68px)]">
          {t(dual("Ini kode di balik layar proyek saya.", "This is the code behind my own screens."))}
        </h2>
        <div className="flex flex-wrap gap-x-[clamp(12px,2vw,36px)]" role="group" aria-label={t(dual("Pilih proyek", "Choose a project"))}>
          {excerpts.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === id}
              onClick={() => {
                setId(item.id);
                goTo(REST);
              }}
              className={`say min-h-11 text-[clamp(17px,1.6vw,28px)] underline-offset-[7px] ${
                item.id === id ? "underline decoration-acid decoration-[3px]" : "text-paper/60 hover:text-paper"
              }`}
            >
              {item.project}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={stageRef}
        className="stage relative mt-[clamp(20px,1.7vw,34px)] h-[clamp(440px,min(52vw,66svh),900px)] cursor-ew-resize overflow-hidden bg-paper"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          const mouse = event.pointerType === "mouse";
          press.current = { x: event.clientX, y: event.clientY, sideways: mouse };
          event.currentTarget.setPointerCapture(event.pointerId);
          if (mouse) follow(event);
        }}
        onPointerMove={(event) => {
          const from = press.current;
          if (!from) return;
          // A finger may only be scrolling past; wait until it clearly moves sideways.
          const dx = Math.abs(event.clientX - from.x);
          if (dx > 6 && dx > Math.abs(event.clientY - from.y)) from.sideways = true;
          if (from.sideways) follow(event);
        }}
        onPointerUp={() => {
          press.current = null;
        }}
        onPointerCancel={() => {
          press.current = null;
        }}
      >
        <picture key={excerpt.id}>
          {excerpt.phone ? <source media="(max-width: 600px)" srcSet={excerpt.phone} /> : null}
          <img
            src={excerpt.screen}
            alt={t(dual(`Tampilan ${excerpt.project}`, `${excerpt.project} interface`))}
            draggable={false}
            className="block size-full object-cover object-left-top"
          />
        </picture>

        <motion.div className="absolute inset-0 bg-ink-soft text-paper" style={{ x }}>
          <div className="h-full overflow-hidden">
            <p className="px-[clamp(14px,1.8vw,32px)] pt-[clamp(18px,1.9vw,34px)] pb-[clamp(14px,1.4vw,24px)] text-[clamp(15px,1.1vw,18px)] text-paper/75">
              {excerpt.file}
            </p>
            <Code lines={excerpt.code} start={excerpt.start} lit={[{ from: excerpt.key[0], to: excerpt.key[1] }]} />
          </div>
          <div
            role="slider"
            tabIndex={0}
            aria-label={t(dual("Geser antara tampilan dan kode", "Slide between the interface and the code"))}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={reading}
            aria-valuetext={t(dual(`Tampilan ${reading}%, kode ${100 - reading}%`, `Interface ${reading}%, code ${100 - reading}%`))}
            onKeyDown={onKeyDown}
            className="absolute inset-y-0 -left-[3px] w-1.5 bg-acid focus-visible:outline-paper"
          >
            <span
              className={`say absolute top-[82%] min-[700px]:top-1/2 -translate-y-1/2 grid h-12 w-[92px] place-items-center bg-acid text-[17px] text-ink ${
                reading < 26 ? "left-0" : "right-0"
              }`}
            >
              {t(dual("Geser", "Drag"))}
            </span>
          </div>
        </motion.div>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-x-12 gap-y-2 px-(--edge) pt-5 pb-[clamp(48px,4.4vw,88px)]">
        <p className="max-w-[62ch] text-[clamp(17px,1.32vw,22px)] leading-[1.5]" aria-live="polite">
          {t(excerpt.caption)}
        </p>
        <a className="link inline-flex min-h-11 items-center" href={excerpt.href} target="_blank" rel="noreferrer">
          {t(dual("Buka berkasnya di GitHub", "Open this file on GitHub"))}
          <span className="sr-only">, {t(copy.opensNewTab)}</span>
        </a>
      </div>
    </section>
  );
}
