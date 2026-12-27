"use client";

/* eslint-disable @next/next/no-img-element -- sizes and srcset are prepared by hand; there is no image service here */

import { useEffect, useRef, useState } from "react";
import { copy, cvProfiles, type CvLanguage, type CvRole } from "@/app/content";
import { dual, useLocale } from "@/app/lib/i18n";
import { useBackdropClose } from "@/app/lib/use-backdrop-close";

const OPEN_EVENT = "portfolio-cv-open";

export function openCvPreview() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const languages: { id: CvLanguage; label: ReturnType<typeof dual<string>> }[] = [
  { id: "id", label: dual("Bahasa Indonesia", "Indonesian") },
  { id: "en", label: dual("Bahasa Inggris", "English") },
];

/** Six PDFs: three roles, two languages. `#cv` in the address opens it too. */
export function CvPreview() {
  const { locale, t } = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const [role, setRole] = useState<CvRole>("fullstack");
  // Follows the language of the site until the visitor picks another one.
  const [picked, setPicked] = useState<CvLanguage | null>(null);
  const language = picked ?? locale;
  const [opened, setOpened] = useState(false);
  useBackdropClose(dialog);

  const profile = cvProfiles.find((item) => item.id === role) ?? cvProfiles[0];
  const file = profile.files[language];

  useEffect(() => {
    const show = () => {
      if (dialog.current?.open) return;
      setPicked(null);
      setOpened(true);
      dialog.current?.showModal();
    };
    const onHash = () => {
      if (window.location.hash === "#cv") show();
    };
    onHash();
    window.addEventListener(OPEN_EVENT, show);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  const onClose = () => {
    if (window.location.hash === "#cv") {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
  };

  const close = () => dialog.current?.close();
  const option = (selected: boolean) =>
    `head min-h-11 text-left text-[clamp(27px,2.3vw,40px)] underline-offset-[7px] ${
      selected ? "underline decoration-acid decoration-[3px]" : "text-paper/60 hover:text-paper"
    }`;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="cv-title"
      onClose={onClose}
      className="sheet m-auto h-dvh max-h-none w-full max-w-none bg-ink text-paper desk:h-[min(88dvh,860px)] desk:w-[min(1160px,92vw)]"
    >
      <div className="grid min-h-full desk:h-full desk:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col px-(--edge) pt-4 pb-7 desk:overflow-y-auto" data-scroll>
          <div className="flex items-center justify-between gap-6">
            <h2 id="cv-title" className="say text-[20px]">
              {t(dual("Pilih CV", "Choose a CV"))}
            </h2>
            <button type="button" onClick={close} className="link min-h-11">
              {t(dual("Tutup", "Close"))}
            </button>
          </div>

          <div className="mt-6 flex flex-col items-start" role="group" aria-label={t(dual("Posisi yang dituju", "Target role"))}>
            {cvProfiles.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === role} onClick={() => setRole(item.id)} className={option(item.id === role)}>
                {t(item.label)}
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-x-6" role="group" aria-label={t(dual("Bahasa dokumen", "Document language"))}>
            {languages.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === language}
                onClick={() => setPicked(item.id)}
                className={`min-h-11 underline-offset-[6px] ${
                  item.id === language ? "font-semibold underline decoration-acid decoration-[3px]" : "text-paper/65 hover:text-paper"
                }`}
              >
                {t(item.label)}
              </button>
            ))}
          </div>

          <p className="mt-5 max-w-[46ch]">{t(profile.summary)}</p>
          <p className="mt-3 text-paper/70">
            PDF, {file.pages} {t(dual("halaman", "pages"))}, {file.size}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2 desk:mt-auto desk:pt-6">
            <a
              href={file.href}
              download={file.download}
              className="inline-flex min-h-[52px] items-center bg-acid px-[1.35em] font-semibold text-ink transition-colors duration-150 hover:bg-paper"
            >
              {t(dual("Unduh PDF", "Download PDF"))}
            </a>
            <a href={file.href} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">
              {t(dual("Buka PDF", "Open PDF"))}
              <span className="sr-only">, {t(copy.opensNewTab)}</span>
            </a>
          </div>
        </div>

        <a
          href={file.href}
          target="_blank"
          rel="noreferrer"
          className="block bg-paper-deep p-[clamp(14px,1.8vw,28px)] desk:overflow-y-auto"
          data-scroll
          aria-label={`${t(dual("Buka PDF", "Open PDF"))}: ${t(profile.label)}, ${t(copy.opensNewTab)}`}
        >
          {opened ? (
            <img
              src={file.preview}
              width={935}
              height={1324}
              alt={t(dual(`Halaman pertama CV ${t(profile.label)}`, `First page of the ${t(profile.label)} CV`))}
              className="block h-auto w-full bg-white"
            />
          ) : null}
        </a>
      </div>
    </dialog>
  );
}
