"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView } from "motion/react";
import { copy, requestScenarios } from "@/app/content";
import { dual, useT } from "@/app/lib/i18n";
import { useReducedMotion } from "@/app/lib/use-reduced-motion";

/** Time a request spends at each stop. Long enough to read one line. */
const STOP_MS = 760;

type Mode = "good" | "bad";

/**
 * Send a request and watch how far it gets.
 *
 * Every route, status, and message is written in `requestScenarios` from what
 * the project's code does. This only plays it back; nothing leaves the page.
 */
export function RequestPath() {
  const t = useT();
  const reduced = useReducedMotion();
  const laneRef = useRef<HTMLDivElement>(null);
  const seen = useInView(laneRef, { once: true, amount: 0.5 });
  const [scenarioId, setScenarioId] = useState(requestScenarios[0].id);
  const [mode, setMode] = useState<Mode>("good");
  /** Stops reached so far. One past the last stop means the reply is in. */
  const [reached, setReached] = useState(0);
  const [run, setRun] = useState(0);

  const scenario = requestScenarios.find((entry) => entry.id === scenarioId) ?? requestScenarios[0];
  const current = scenario[mode];
  const total = current.steps.length;
  const stops = scenario.good.steps.length;
  const done = reached > total;
  const refused = mode === "bad";
  const stopped = refused && reached >= total;
  /** Lime runs up to the stop that says no; that one is filled in its own colour. */
  const poured = Math.min(reached, refused ? total - 1 : total);
  const [code, ...word] = current.status.split(" ");

  const send = (nextId: string, nextMode: Mode) => {
    setScenarioId(nextId);
    setMode(nextMode);
    setReached(0);
    setRun((value) => value + 1);
    // On a phone the buttons and the lane do not fit one screen together.
    const lane = laneRef.current;
    if (lane && window.innerWidth < 1180) {
      const top = lane.getBoundingClientRect().top + window.scrollY - 124;
      window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    }
  };

  // The first request sends itself once it is on screen, so the section shows
  // what it does before anyone has to press something.
  const started = run > 0 || seen;
  useEffect(() => {
    if (!started || reached > total) return;
    const timer = window.setTimeout(
      () => setReached((value) => (reduced ? total + 1 : value + 1)),
      reduced ? 0 : reached === 0 ? 260 : STOP_MS,
    );
    return () => window.clearTimeout(timer);
  }, [started, reached, total, reduced, run]);

  return (
    <section
      id="architecture"
      className="bg-paper pt-[clamp(72px,5vw,104px)] pb-[clamp(56px,4.4vw,96px)] text-ink desk:scroll-mt-4"
      aria-labelledby="system-title"
    >
      <div className="grid gap-x-[4vw] gap-y-5 px-(--edge) desk:grid-cols-[minmax(0,1fr)_minmax(0,38vw)] desk:items-end">
        <h2 id="system-title" className="head max-w-[19ch] text-[clamp(34px,3.5vw,68px)]">
          {t(dual("Kirim request, lihat sampai mana ia lolos.", "Send a request and see how far it gets."))}
        </h2>
        <p className="max-w-[56ch] text-[clamp(17px,1.2vw,21px)]">
          {t(
            dual(
              "Simulasi dari empat proyek di atas, tanpa memanggil server. Request adalah pesan yang dikirim ke server; tombol kedua mengirim yang akan ditolak. Status dan pesannya diambil dari kodenya.",
              "A simulation of four projects above; no server is called. A request is a message sent to a server, and the second button sends one that gets refused. The status and message come from the code.",
            ),
          )}
        </p>
      </div>

      <div className="mt-[clamp(24px,2vw,40px)] flex flex-wrap items-center justify-between gap-x-4 gap-y-4 px-(--edge)">
        <div className="flex flex-wrap gap-x-[clamp(18px,1.7vw,34px)]" role="group" aria-label={t(dual("Pilih request", "Choose a request"))}>
          {requestScenarios.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={entry.id === scenario.id}
              onClick={() => send(entry.id, "good")}
              className={`say min-h-11 text-left text-[18px] underline-offset-[7px] desk:text-[clamp(16px,1.22vw,24px)] ${
                entry.id === scenario.id ? "underline decoration-[3px]" : "text-ink/65 hover:text-ink"
              }`}
            >
              {t(entry.title)}
            </button>
          ))}
        </div>
        <div className="grid w-full min-[560px]:flex min-[560px]:w-auto" role="group" aria-label={t(dual("Pilih cara mengirim", "Choose how to send it"))}>
          {(["good", "bad"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === mode}
              onClick={() => send(scenario.id, option)}
              className={`min-h-12 px-[clamp(14px,1.1vw,22px)] py-2 text-[clamp(16px,1.15vw,20px)] font-semibold transition-colors duration-150 ${
                option === mode ? "bg-ink text-paper" : "bg-paper-deep hover:bg-ink/25"
              }`}
            >
              {t(scenario[option].label)}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={laneRef}
        key={`${scenario.id}-${mode}-${run}`}
        className="lane mt-5 bg-paper-deep"
        style={{ "--stops": stops, "--at": poured } as CSSProperties}
      >
        <span className="lane-run" aria-hidden="true" />
        <span className="lane-stop" data-on={stopped ? "" : undefined} aria-hidden="true" />
        <ol className="grid auto-rows-fr desk:auto-cols-fr desk:grid-flow-col desk:auto-rows-auto">
          {scenario.good.steps.map(({ node }, index) => {
            const step = current.steps[index];
            const on = Boolean(step) && reached > index;
            return (
              <li
                key={node}
                className="grid min-h-[72px] grid-cols-[43%_minmax(0,1fr)] items-center gap-x-4 px-(--edge) py-2.5 desk:flex desk:min-h-[clamp(150px,min(12.5vw,24svh),290px)] desk:flex-col desk:items-start desk:justify-between desk:px-0 desk:pr-[1.4vw] desk:pl-(--edge) desk:py-[clamp(16px,1.3vw,26px)]"
              >
                <strong className="say text-[clamp(17px,1.55vw,30px)] [overflow-wrap:anywhere]">{t(scenario.nodes[node])}</strong>
                <span className={`text-[16px] leading-[1.4] 2xl:text-[19px] ${on || !step ? "" : "invisible"} ${step ? "" : "text-ink/65"}`}>
                  {step ? t(step.text) : done ? t(dual("Tidak pernah sampai ke sini.", "It never gets here.")) : ""}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="px-(--edge)">
        <div className="overflow-hidden pt-[clamp(14px,1.2vw,26px)]">
          <p className="reply reply-in font-display font-extrabold" data-on={done ? "" : undefined}>
            <span>{code}</span> {word.join(" ")}
          </p>
        </div>
        <div className={`mt-3 grid gap-x-[4vw] gap-y-1 text-[clamp(17px,1.2vw,21px)] desk:grid-cols-[minmax(0,1fr)_minmax(0,38vw)] ${done ? "" : "invisible"}`}>
          <p className="max-w-[60ch]">
            <span className="block font-semibold [overflow-wrap:anywhere]">{current.message}</span>
            {t(current.outcome)}
          </p>
          {scenario.href ? (
            <a className="link inline-flex min-h-11 items-center justify-self-start" href={scenario.href} target="_blank" rel="noreferrer">
              {t(dual(`Lihat kodenya di ${scenario.project}`, `See the code in ${scenario.project}`))}
              <span className="sr-only">, {t(copy.opensNewTab)}</span>
            </a>
          ) : null}
        </div>
      </div>
      <p className="sr-only" role="status">
        {done ? `${current.status}. ${t(current.outcome)}` : ""}
      </p>
    </section>
  );
}
