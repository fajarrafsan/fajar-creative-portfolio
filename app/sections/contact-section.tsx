"use client";

import { useEffect, useState } from "react";
import { LogoMark } from "@/app/components/logo-mark";
import { copy, email, githubUrl, linkedInUrl, profileName } from "@/app/content";
import { dual, useT } from "@/app/lib/i18n";
import { openCvPreview } from "@/app/sections/cv-preview";

const [user, host] = email.split("@");

export function ContactSection() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const mail = `mailto:${email}?subject=${encodeURIComponent(t(copy.mailSubject))}`;

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // The browser refused the clipboard; the address is still there to select.
    }
  };

  return (
    <section id="contact" className="bg-acid px-(--edge) pt-[clamp(80px,8vw,160px)] text-ink" aria-labelledby="contact-title">
      <h2 id="contact-title" className="say max-w-[26ch] text-[clamp(23px,2.222vw,46px)]">
        {t(
          dual(
            "Ada posisi magang atau junior yang cocok? Kirim email saja.",
            "Have an internship or junior role that fits? Just send an email.",
          ),
        )}
      </h2>
      <a
        href={mail}
        className="email font-display mt-[clamp(28px,4vw,80px)] block font-extrabold underline decoration-transparent decoration-[0.05em] underline-offset-[0.12em] transition-[text-decoration-color] duration-150 hover:decoration-current"
      >
        {user}
        <wbr />
        <span className="max-desk:block">@{host}</span>
      </a>
      <div className="mt-[clamp(24px,3vw,56px)] flex flex-wrap items-center gap-x-7 gap-y-1 text-[clamp(17px,1.25vw,22px)]">
        <button
          type="button"
          onClick={copyAddress}
          className="mr-1 min-h-[52px] bg-ink px-[1.35em] font-semibold text-acid transition-colors duration-150 hover:bg-paper hover:text-ink"
        >
          {copied ? t(dual("Alamat tersalin", "Address copied")) : t(dual("Salin alamat", "Copy address"))}
        </button>
        <button type="button" className="link min-h-11" onClick={() => openCvPreview()}>
          {t(dual("Baca CV", "Read my CV"))}
        </button>
        <a className="link inline-flex min-h-11 items-center" href={linkedInUrl} target="_blank" rel="noreferrer">
          LinkedIn
          <span className="sr-only">, {t(copy.opensNewTab)}</span>
        </a>
        <a className="link inline-flex min-h-11 items-center" href={githubUrl} target="_blank" rel="noreferrer">
          GitHub
          <span className="sr-only">, {t(copy.opensNewTab)}</span>
        </a>
      </div>
      <p className="sr-only" role="status">
        {copied ? t(copy.copiedStatus) : ""}
      </p>
      <footer className="mt-[clamp(72px,9vw,190px)] flex flex-wrap items-center justify-between gap-x-8 pb-5">
        <p className="flex items-center gap-x-4">
          <LogoMark className="h-11" />
          {profileName}, Bandung, 2026
        </p>
        <a href="#top" className="inline-flex min-h-11 items-center underline-offset-[5px] hover:underline">
          {t(dual("Kembali ke atas", "Back to top"))}
        </a>
      </footer>
    </section>
  );
}
