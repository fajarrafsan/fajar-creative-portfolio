"use client";

import { useEffect, useRef, useState } from "react";
import { copy, githubUrl, linkedInUrl } from "@/app/content";
import { LocaleToggle } from "@/app/components/locale-toggle";
import { LogoMark } from "@/app/components/logo-mark";
import { dual, useT } from "@/app/lib/i18n";
import { openCvPreview } from "@/app/sections/cv-preview";

const links = [
  { id: "work", label: dual("Proyek", "Projects") },
  { id: "stack", label: dual("Keahlian", "Skills") },
  { id: "profile", label: dual("Profil", "Profile") },
  { id: "experience", label: dual("Riwayat", "Background") },
  { id: "certificates", label: dual("Sertifikat", "Certificates") },
  { id: "contact", label: dual("Kontak", "Contact") },
] as const;

/** Sections in page order. The ones without a link of their own light up their neighbour. */
const spy: { id: string; link: string | null }[] = [
  { id: "top", link: null },
  { id: "behind", link: null },
  { id: "work", link: "work" },
  { id: "architecture", link: "work" },
  { id: "stack", link: "stack" },
  { id: "profile", link: "profile" },
  { id: "experience", link: "experience" },
  { id: "certificates", link: "certificates" },
  { id: "contact", link: "contact" },
];

/** The project pages send their links back to the main page. */
const to = (id: string, home: boolean) => `${home ? "" : "/"}#${id}`;

const MENU_ID = "site-menu";

function openMenu() {
  const menu = document.getElementById(MENU_ID);
  if (!(menu instanceof HTMLDialogElement)) return;
  menu.showModal();
}

/** The links on the poster and in the bar are the same row, in two places. */
export function NavRow({
  active = null,
  home = true,
  className = "",
}: {
  active?: string | null;
  home?: boolean;
  className?: string;
}) {
  const t = useT();
  const item = "inline-flex min-h-11 items-center underline-offset-[5px] hover:underline hover:decoration-2";

  return (
    <div className={`flex items-center justify-between text-[16px] font-medium whitespace-nowrap ${className}`}>
      <nav className="hidden gap-x-[1.45vw] desk:flex" aria-label={t(copy.mobileNav)}>
        {links.map((link) => (
          <a
            key={link.id}
            href={to(link.id, home)}
            aria-current={active === link.id ? "true" : undefined}
            className={`${item} ${active === link.id ? "underline decoration-[3px]" : ""}`}
          >
            {t(link.label)}
          </a>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-x-[clamp(18px,1.45vw,26px)]">
        <LocaleToggle />
        <button type="button" onClick={() => openCvPreview()} className={item}>
          CV
        </button>
        <a href={githubUrl} target="_blank" rel="noreferrer" className={`outside ${item} max-desk:hidden`}>
          GitHub
          <span className="sr-only">, {t(copy.opensNewTab)}</span>
        </a>
        <a href={linkedInUrl} target="_blank" rel="noreferrer" className={`outside ${item} max-desk:hidden`}>
          LinkedIn
          <span className="sr-only">, {t(copy.opensNewTab)}</span>
        </a>
        <button type="button" onClick={openMenu} aria-haspopup="dialog" className={`${item} font-bold desk:hidden`}>
          Menu
        </button>
      </div>
    </div>
  );
}

function Menu({ home }: { home: boolean }) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      id={MENU_ID}
      aria-label={t(copy.mobileNav)}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-acid px-(--edge) pt-3 pb-8 text-ink"
    >
      <div className="flex min-h-full flex-col">
        <div className="flex items-center gap-x-[18px] text-[16px]">
          <LogoMark className="mr-auto h-[30px]" />
          <LocaleToggle />
          <button type="button" onClick={close} className="min-h-11 font-bold">
            {t(dual("Tutup", "Close"))}
          </button>
        </div>
        <nav className="mt-6 flex flex-col" aria-label={t(copy.mobileNav)}>
          {links.map((link) => (
            <a key={link.id} href={to(link.id, home)} onClick={close} className="head py-1.5 text-[clamp(38px,11.5vw,64px)]">
              {t(link.label)}
            </a>
          ))}
        </nav>
        <div className="mt-auto flex flex-wrap gap-x-7 pt-8 text-[17px]">
          <button
            type="button"
            className="link min-h-11"
            onClick={() => {
              close();
              openCvPreview();
            }}
          >
            {t(copy.viewCv)}
          </button>
          <a className="link inline-flex min-h-11 items-center" href={githubUrl} target="_blank" rel="noreferrer">
            GitHub
            <span className="sr-only">, {t(copy.opensNewTab)}</span>
          </a>
          <a className="link inline-flex min-h-11 items-center" href={linkedInUrl} target="_blank" rel="noreferrer">
            LinkedIn
            <span className="sr-only">, {t(copy.opensNewTab)}</span>
          </a>
        </div>
      </div>
    </dialog>
  );
}

/** The bar that follows the page once the poster's own links have scrolled away. */
export function SiteHeader({ home = true }: { home?: boolean }) {
  const [shown, setShown] = useState(!home);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const top = document.getElementById("poster-mark");
    if (!top) return;
    const observer = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting));
    observer.observe(top);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = spy.flatMap(({ id, link }) => {
      const element = document.getElementById(id);
      return element ? [{ id, element, link }] : [];
    });
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const current = [...sections].reverse().find(({ id }) => visible.has(id));
        if (current) setActive(current.link);
      },
      { rootMargin: "-90px 0px -60% 0px" },
    );
    for (const { element } of sections) observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        inert={!shown}
        className={`fixed inset-x-0 top-0 z-50 flex items-center gap-4 bg-ink px-(--edge) py-1.5 text-paper transition-transform duration-300 ease-out ${
          shown ? "" : "-translate-y-full"
        }`}
      >
        <a href={home ? "#top" : "/"} className="logo font-display inline-flex min-h-11 min-w-11 items-center gap-[11px] text-[19px] font-bold tracking-[-0.02em] whitespace-nowrap">
          <LogoMark duo className="h-[30px]" />
          {/* On the narrowest phones the mark stands alone. */}
          <span className="max-[389px]:sr-only">Fajar Rafsan</span>
        </a>
        <NavRow active={active} home={home} className="grow desk:ml-4 [&>nav]:ml-auto [&>nav]:mr-[2.6vw] [&>div]:max-desk:ml-auto [&>div]:desk:ml-0" />
      </header>
      <Menu home={home} />
    </>
  );
}
