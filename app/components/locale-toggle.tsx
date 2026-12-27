"use client";

import { useLocale, type Locale } from "@/app/lib/i18n";

const OPTIONS: { code: Locale; label: string; full: string }[] = [
  { code: "id", label: "ID", full: "Bahasa Indonesia" },
  { code: "en", label: "EN", full: "English" },
];

/** Both codes stay visible, so it is clear which one is on and what the other does. */
export function LocaleToggle() {
  const { locale, setLocale } = useLocale();

  return (
    <div className="-mx-2.5 flex" role="group" aria-label="Language / Bahasa">
      {OPTIONS.map((option) => {
        const active = locale === option.code;
        return (
          <button
            key={option.code}
            type="button"
            onClick={() => setLocale(option.code)}
            aria-pressed={active}
            aria-label={option.full}
            className={`min-h-11 px-2.5 underline-offset-[5px] ${active ? "font-bold underline decoration-2" : "hover:underline"}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
