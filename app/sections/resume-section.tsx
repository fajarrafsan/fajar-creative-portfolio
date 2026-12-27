"use client";

/* eslint-disable @next/next/no-img-element -- sizes and srcset are prepared by hand; there is no image service here */

import { useRef, useState, type CSSProperties } from "react";
import {
  bootcamp,
  certificateIssuer,
  certificates,
  copy,
  education,
  experience,
  githubUrl,
  profileStats,
} from "@/app/content";
import { dual, localNumber, useLocale, useT, type Dual } from "@/app/lib/i18n";
import { useBackdropClose } from "@/app/lib/use-backdrop-close";
import { LiveJournal } from "@/app/sections/live-journal";

const title = "head text-[clamp(34px,3.5vw,68px)]";

export function ProfileSection() {
  const t = useT();
  return (
    <section id="profile" className="pt-[clamp(72px,7vw,140px)] text-ink" aria-labelledby="profile-title">
      <div className="grid gap-x-[4vw] gap-y-8 px-(--edge) desk:grid-cols-[minmax(0,1fr)_27.7vw]">
        <h2 id="profile-title" className="head max-w-[17ch] text-[clamp(40px,6.2vw,120px)]">
          {t(
            dual(
              "Saya lulusan akuntansi. Kebiasaan mencocokkan angka terbawa ke kode.",
              "I graduated in accounting. I still check that the numbers agree when I write code.",
            ),
          )}
        </h2>
        <div className="max-w-[54ch] space-y-4 text-[clamp(17px,1.25vw,22px)] desk:self-end">
          <p>
            {t(
              dual(
                "Di akuntansi, setiap angka harus bisa ditelusuri asalnya dan setiap transaksi harus seimbang. Itu juga yang saya pegang saat merancang database dan menulis logika bisnis.",
                "In accounting, every figure has to be traceable and every transaction has to balance. I hold on to that when I design databases and write business logic.",
              ),
            )}
          </p>
          <p>
            {t(dual("Di GitHub saya ada", "There are"))}{" "}
            <a className="link" href={githubUrl} target="_blank" rel="noreferrer">
              {profileStats[0].value} {t(dual("repositori", "repositories"))}
              <span className="sr-only">, {t(copy.opensNewTab)}</span>
            </a>
            {t(dual(", hampir semuanya publik, dari latihan pertama sampai proyek di halaman ini.", " on my GitHub, nearly all of them public, from early exercises to the projects on this page."))}
          </p>
        </div>
      </div>
      <LiveJournal />
    </section>
  );
}

type Stretch = { title: Dual; meta: string; detail: string; from: number; to: number; study: boolean };

/**
 * Study, training, and teaching on one axis, because the point is that they
 * overlapped. The axis runs to the end of the latest year in the data, so a new
 * job only adds a row.
 */
export function HistorySection() {
  const t = useT();
  const { locale } = useLocale();
  const study = [education, bootcamp];
  const firstYear = Math.min(...study.map((item) => item.from[0]));
  const lastYear = Math.max(...study.map((item) => item.to[0]), ...experience.map((item) => item.to[0]));
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index);
  /** Share of the axis at the start of a month; `after` counts that month in. */
  const at = ([year, month]: [number, number], after = 0) => ((year - firstYear) * 12 + month - 1 + after) / (years.length * 12);
  const path = bootcamp.path.map((stage) => t(stage));

  const rows: Stretch[] = [
    {
      title: education.program,
      meta: `${education.place}, ${education.period}`,
      detail: t(
        dual(
          `IPK ${localNumber(education.gpa).id} dari ${localNumber(education.gpaScale).id}. Kuliah ini dibiayai penuh oleh Beasiswa PUB (Pemberdayaan Umat Berkelanjutan), lewat seleksi nasional.`,
          `GPA ${education.gpa} out of ${education.gpaScale}. Fully funded by the PUB scholarship (Pemberdayaan Umat Berkelanjutan), awarded through a national selection.`,
        ),
      ),
      from: at(education.from),
      to: at(education.to, 1),
      study: true,
    },
    {
      title: bootcamp.name,
      meta: `${bootcamp.place}, ${bootcamp.period}`,
      detail: `${t(dual("Bagian dari beasiswa yang sama. Urutan belajarnya:", "Part of the same scholarship. The courses, in order:"))} ${path
        .map((stage, index) => (index && locale === "id" ? stage[0].toLowerCase() + stage.slice(1) : stage))
        .join(", ")}.`,
      from: at(bootcamp.from),
      to: at(bootcamp.to, 1),
      study: true,
    },
    ...[...experience]
      .sort((a, b) => at(b.to) - at(b.from) - (at(a.to) - at(a.from)))
      .map((item) => ({
        title: item.role,
        meta: `${t(item.place)}, ${t(item.period)}`,
        detail: t(item.detail),
        from: at(item.from),
        to: at(item.to, 1),
        study: false,
      })),
  ];
  /** Everything lines up on the month the first teaching job began. */
  const split = Math.min(...rows.filter((row) => !row.study).map((row) => row.from));

  return (
    <section id="experience" className="pt-[clamp(72px,7vw,140px)] text-ink" aria-labelledby="experience-title">
      <div className="px-(--edge)">
        <h2 id="experience-title" className="head text-[clamp(38px,6.2vw,120px)]">
          {t(dual("Sambil kuliah, saya mengajar.", "I taught while I studied."))}
        </h2>
      </div>

      <div
        id="education"
        className="mt-[clamp(26px,2.6vw,50px)]"
        style={{ "--split": split, "--years": years.length } as CSSProperties}
      >
        <div className="font-display flex pb-2 text-[clamp(18px,1.5vw,28px)] font-bold max-desk:mx-(--edge)" aria-hidden="true">
          {years.map((year) => (
            <span key={year} className="flex-1 desk:first:pl-(--edge) desk:[&:not(:first-child)]:pl-4">
              {year}
            </span>
          ))}
        </div>
        <ul className="grid gap-1.5 max-desk:gap-8 max-desk:pt-4">
          {rows.map((row) => (
            <li
              key={t(row.title)}
              className={`stretch ${row.study ? "stretch-study desk:text-paper" : ""}`}
              style={{ "--from": row.from, "--to": row.to } as CSSProperties}
            >
              <span className={`stretch-plane ${row.study ? "bg-ink" : "bg-acid"}`} aria-hidden="true" />
              <div className="stretch-name" data-inside={row.study || row.to - row.from > 0.3 ? "" : undefined}>
                <h3 className="head text-[clamp(26px,2.15vw,42px)] leading-[1.05]">{t(row.title)}</h3>
                <p className="mt-1.5 text-[16px] leading-[1.35] 2xl:text-[18px]">{row.meta}</p>
              </div>
              <p className="stretch-detail text-[17px] leading-[1.45] 2xl:text-[20px]">{row.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CertificatesSection() {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [id, setId] = useState(certificates[0].id);
  useBackdropClose(dialog);
  const current = certificates.find((item) => item.id === id) ?? certificates[0];
  const alt = t(dual(`Pindaian sertifikat ${t(current.title)}`, `Scan of the ${t(current.title)} certificate`));

  const open = (next: string) => {
    setId(next);
    dialog.current?.showModal();
  };

  return (
    <section id="certificates" className="px-(--edge) pt-[clamp(72px,6.4vw,128px)] pb-[clamp(64px,6vw,120px)] text-ink" aria-labelledby="certificates-title">
      <h2 id="certificates-title" className={title}>
        {t(dual(`${certificates.length} sertifikat dari PUB Training Center.`, `${certificates.length} certificates from PUB Training Center.`))}
      </h2>
      <p className="mt-3 max-w-[78ch] text-[clamp(17px,1.2vw,21px)]">
        {t(
          dual(
            `Diterbitkan di ${t(certificateIssuer.campus)}. Tanggalnya tanggal terbit; kelas C-nya sendiri saya ikuti tahun 2023. Angka di kanan adalah nilai yang tercetak di sertifikat.`,
            `Issued at ${t(certificateIssuer.campus)}. The dates are issue dates; I took the C class itself in 2023. The number on the right is the score printed on the certificate.`,
          ),
        )}
      </p>

      <div className="mt-[clamp(20px,2vw,38px)] grid gap-x-[2.2vw] desk:grid-cols-[minmax(0,1fr)_minmax(0,40vw)] desk:items-start">
        <ul>
          {certificates.map((item) => (
            <li key={item.id} className="border-t border-ink/35">
              <button
                type="button"
                onClick={() => open(item.id)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setId(item.id);
                }}
                onFocus={() => setId(item.id)}
                className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-5 py-2.5 text-left desk:grid-cols-[minmax(0,1fr)_10.5em_3em] desk:px-4 ${
                  item.id === id ? "desk:bg-ink desk:text-paper" : ""
                }`}
              >
                <span className="say text-[clamp(18px,1.3vw,25px)]">{t(item.title)}</span>
                <span className="text-[16px] max-desk:order-3">{t(item.date)}</span>
                <span className="say text-right text-[clamp(18px,1.3vw,25px)] tabular-nums">{item.score ? t(localNumber(item.score)) : ""}</span>
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => open(current.id)}
          className="sticky top-20 cursor-zoom-in max-desk:hidden"
          aria-label={t(dual(`Perbesar sertifikat ${t(current.title)}`, `Enlarge the ${t(current.title)} certificate`))}
        >
          <img src={current.src} alt="" width={1080} height={764} loading="lazy" className="block h-auto w-full" />
        </button>
      </div>

      <dialog
        ref={dialog}
        aria-label={t(current.title)}
        className="m-auto w-[min(1080px,calc(100vw-24px))] max-w-none bg-paper text-ink"
      >
        <div className="flex items-center justify-between gap-6 px-4 py-2">
          <p className="say text-[18px]">{t(current.title)}</p>
          <button type="button" className="link min-h-11" onClick={() => dialog.current?.close()}>
            {t(dual("Tutup", "Close"))}
          </button>
        </div>
        <img src={current.src} alt={alt} width={1080} height={764} loading="lazy" className="block h-auto max-h-[78svh] w-full object-contain" />
      </dialog>
    </section>
  );
}
