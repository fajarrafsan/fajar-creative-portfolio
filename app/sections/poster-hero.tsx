"use client";

/* eslint-disable @next/next/no-img-element -- sizes and srcset are prepared by hand; there is no image service here */

import { useRef } from "react";
import { copy, profileName, profilePhotoSrc, projects } from "@/app/content";
import { LogoMark } from "@/app/components/logo-mark";
import { NavRow } from "@/app/components/site-header";
import { dual, useT } from "@/app/lib/i18n";
import { openCvPreview } from "@/app/sections/cv-preview";
import { fajar, rafsan } from "@/app/sections/poster-letters";
import { PosterSource } from "@/app/sections/poster-source";

const intro = dual(
  "Full-stack developer dan lulusan akuntansi di Bandung. Saya menulis back end dengan Go dan Java, lalu membangun tampilannya dengan React.",
  "Full-stack developer and accounting graduate in Bandung. I write the back end in Go and Java, then build the interface in React.",
);

function PosterName() {
  return (
    <h1 id="hero-title" aria-label={profileName} className="m-0 max-desk:px-[11px]">
      <svg className="poster-name" viewBox="0 270 1440 630" aria-hidden="true">
        <defs>
          <clipPath id="first-line">
            <rect x="0" y="270" width="1440" height="396" />
          </clipPath>
        </defs>
        <g clipPath="url(#first-line)">
          {fajar.map(([letter, x], index) => (
            <text key={x} x={x} y={581} style={{ animationDelay: `${index * 45}ms` }}>
              {letter}
            </text>
          ))}
        </g>
        {rafsan.map(([letter, x], index) => (
          <text key={x} x={x} y={902} style={{ animationDelay: `${160 + index * 45}ms` }}>
            {letter}
          </text>
        ))}
      </svg>
    </h1>
  );
}

export function PosterHero() {
  const t = useT();
  const pin = useRef<HTMLDivElement>(null);

  return (
    <div id="top" ref={pin} className="poster-pin relative">
      <span id="poster-mark" className="poster-mark" aria-hidden="true" />
      <section className="poster" aria-labelledby="hero-title">
        <div id="poster-nav" className="poster-nav relative z-10 flex items-center gap-x-[clamp(18px,1.9vw,34px)] px-(--edge) pt-3">
          <LogoMark className="h-[34px]" />
          <NavRow className="grow" />
        </div>

        <div className="max-desk:mt-2">
          <PosterName />
        </div>

        <div className="max-desk:grid max-desk:gap-x-8 min-[700px]:max-desk:grid-cols-2">
          <div className="poster-photo max-desk:aspect-[5/4] min-[700px]:max-desk:aspect-[4/5]">
            <img
              src={profilePhotoSrc}
              alt={t(copy.photoAlt)}
              width={768}
              height={1024}
              fetchPriority="high"
              className="block size-full object-cover object-[50%_66%]"
            />
          </div>

          <div className="max-desk:px-(--edge) max-desk:py-7 min-[700px]:max-desk:self-end min-[700px]:max-desk:pl-0">
            <p className="poster-say say text-pretty text-[clamp(23px,3.4vw,30px)] max-desk:max-w-[24ch]">{t(intro)}</p>
            <div className="poster-side text-[clamp(16px,1.25vw,26px)] leading-[1.45] max-desk:mt-5">
              <p>
                {t(
                  dual(
                    "Saya terbuka untuk magang dan posisi junior di Bandung atau Jakarta, juga remote.",
                    "I’m open to internships and junior roles in Bandung or Jakarta, or working remotely.",
                  ),
                )}
              </p>
              <div className="poster-act mt-5 flex items-center gap-x-[1.4em]">
                <a
                  href="#work"
                  className="inline-flex min-h-[52px] items-center bg-ink px-[1.3em] whitespace-nowrap font-semibold text-acid transition-colors duration-150 hover:bg-paper hover:text-ink"
                >
                  {t(dual(`Lihat ${projects.length} proyek`, `See ${projects.length} projects`))}
                </a>
                <button type="button" className="link min-h-11 whitespace-nowrap" onClick={() => openCvPreview()}>
                  {t(dual("Baca CV", "Read my CV"))}
                </button>
              </div>
            </div>
          </div>
        </div>

        <PosterSource pin={pin} />
      </section>
    </div>
  );
}
