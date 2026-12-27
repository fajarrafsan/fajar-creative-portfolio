"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/app/content";
import { Code } from "@/app/components/code";
import { caseCode } from "@/app/lib/case-code";
import { dual, useLocale, useT, type Dual } from "@/app/lib/i18n";
import { costJournal, salesJournal, totals, type AccountCode, type Line, type Sale } from "@/app/lib/journal";

/** The order used in the project's own test, PostingPenjualanServiceTest. */
const example: Sale = { quantity: 2, price: 1_000_000, shipping: 50_000, discount: 0, cost: 700_000 };

const fields: { key: keyof Sale; label: Dual; step: number; min: number; max: number }[] = [
  { key: "quantity", label: dual("Jumlah barang", "Quantity"), step: 1, min: 1, max: 9 },
  { key: "price", label: dual("Harga jual", "Selling price"), step: 50_000, min: 200_000, max: 5_000_000 },
  { key: "shipping", label: dual("Ongkir", "Shipping"), step: 10_000, min: 0, max: 200_000 },
  { key: "discount", label: dual("Potongan voucher", "Voucher discount"), step: 10_000, min: 0, max: 100_000 },
  { key: "cost", label: dual("Harga modal", "Cost price"), step: 50_000, min: 0, max: 5_000_000 },
];

/** Names from the store's chart of accounts, with a translation for English readers. */
const accounts: Record<AccountCode, Dual> = {
  "1-100": dual("Kas & Bank", "Cash & Bank"),
  "1-200": dual("Persediaan Barang", "Inventory"),
  "4-100": dual("Pendapatan Penjualan", "Sales Revenue"),
  "4-200": dual("Pendapatan Ongkir", "Shipping Revenue"),
  "4-300": dual("Potongan Penjualan", "Sales Discounts"),
  "5-100": dual("Harga Pokok Penjualan", "Cost of Goods Sold"),
};

const SLIP = 100_000;

function useMoney() {
  const { locale } = useLocale();
  return (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, locale === "id" ? "." : ",");
}

function Stepper({ field, value, onChange }: { field: (typeof fields)[number]; value: number; onChange: (value: number) => void }) {
  const t = useT();
  const money = useMoney();
  const timer = useRef(0);
  const held = useRef(false);
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const move = (by: number) => {
    const next = Math.min(field.max, Math.max(field.min, latest.current + by));
    if (next === latest.current) return;
    latest.current = next;
    onChange(next);
  };

  /** Holding the button keeps going, so a big change does not take forty clicks. */
  const hold = (by: number) => {
    window.clearInterval(timer.current);
    held.current = false;
    const since = Date.now();
    timer.current = window.setInterval(() => {
      if (Date.now() - since < 420) return;
      held.current = true;
      move(by);
    }, 70);
  };
  const release = () => window.clearInterval(timer.current);

  const button = (by: number, sign: string, name: Dual, off: boolean) => (
    <button
      type="button"
      aria-disabled={off}
      aria-label={`${t(name)}: ${t(field.label)}`}
      onClick={(event) => {
        // A long press has moved the value already; a key press has no detail.
        if (event.detail === 0 || !held.current) move(by);
      }}
      onPointerDown={() => hold(by)}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
      className="grid size-11 place-items-center bg-ink-soft text-[24px] leading-none transition-colors duration-100 select-none not-aria-disabled:hover:bg-acid not-aria-disabled:hover:text-ink aria-disabled:cursor-default aria-disabled:opacity-35 desk:size-12"
    >
      {sign}
    </button>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-[clamp(8px,0.7vw,14px)]">
      <p>
        <span className="block text-[16px] leading-[1.3]">{t(field.label)}</span>
        <output className="font-display block text-[clamp(25px,2.05vw,40px)] leading-[1.15] font-bold tracking-[-0.02em] tabular-nums">
          {field.key === "quantity" ? value : `Rp ${money(value)}`}
        </output>
      </p>
      <div className="flex gap-1">
        {button(-field.step, "−", dual("Kurangi", "Decrease"), value <= field.min)}
        {button(field.step, "+", dual("Tambah", "Increase"), value >= field.max)}
      </div>
    </div>
  );
}

function Rows({ lines, title }: { lines: Line[]; title: string }) {
  const t = useT();
  const money = useMoney();
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <caption className="pb-1.5 text-left text-[16px]">{title}</caption>
      <thead className="sr-only">
        <tr>
          <th>{t(dual("Akun", "Account"))}</th>
          <th>Debit</th>
          <th>{t(dual("Kredit", "Credit"))}</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => (
          <tr key={line.code} className="border-t border-ink/45">
            <td className="py-2 pr-3 align-baseline max-desk:text-[16px]">
              <span className="mr-3 tabular-nums max-desk:block">{line.code}</span>
              <span className="font-semibold">{t(accounts[line.code])}</span>
            </td>
            <td className="money">{line.debit ? money(line.debit) : ""}</td>
            <td className="money">{line.credit ? money(line.credit) : ""}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * One sale, written into the books by the same rules GlowMarket uses. The
 * visitor changes the sale, never the journal; breaking a figure shows what the
 * code does with a journal that no longer balances.
 */
export function LiveJournal() {
  const t = useT();
  const money = useMoney();
  const [sale, setSale] = useState(example);
  const [slipped, setSlipped] = useState(false);
  const [twice, setTwice] = useState(false);

  const posted = salesJournal(sale);
  const lines = slipped ? posted.map((line) => (line.code === "4-100" ? { ...line, credit: line.credit - SLIP } : line)) : posted;
  const cost = costJournal(sale);
  const sum = totals(lines);
  const balanced = sum.debit === sum.credit;
  const rule = caseCode.jurnalSeimbang;

  const change = (key: keyof Sale, value: number) => {
    setSale((current) => ({ ...current, [key]: value }));
    setTwice(false);
  };

  return (
    <div className="mt-[clamp(48px,4.6vw,92px)]">
      <h3 className="say max-w-[46ch] text-balance px-(--edge) pb-[clamp(18px,1.8vw,34px)] text-[clamp(24px,2.4vw,46px)]">
        {t(
          dual(
            "Contohnya satu penjualan di GlowMarket. Ubah angkanya, jurnalnya ikut berubah.",
            "Take one sale in GlowMarket. Change the numbers and the journal follows.",
          ),
        )}
      </h3>

      <div className="desk:grid desk:grid-cols-[31vw_minmax(0,1fr)]">
        <div className="flex flex-col justify-between bg-ink px-(--edge) py-[clamp(16px,1.5vw,28px)] text-paper">
          <div>
            {fields.map((field) => (
              <Stepper key={field.key} field={field} value={sale[field.key]} onChange={(value) => change(field.key, value)} />
            ))}
          </div>
          <div className="mt-4 grid gap-1 min-[520px]:max-desk:grid-cols-2">
            <button
              type="button"
              aria-pressed={slipped}
              onClick={() => {
                setSlipped((value) => !value);
                setTwice(false);
              }}
              className="min-h-[52px] bg-paper px-4 text-left font-semibold text-ink transition-colors duration-150 hover:bg-acid"
            >
              {slipped ? t(dual("Betulkan lagi", "Put it right")) : t(dual("Salah catat Rp 100.000", "Misrecord Rp 100,000"))}
            </button>
            <button
              type="button"
              onClick={() => {
                setTwice(true);
                setSlipped(false);
              }}
              className="min-h-[52px] bg-paper px-4 text-left font-semibold text-ink transition-colors duration-150 hover:bg-acid"
            >
              {t(dual("Kirim kabar pembayaran dua kali", "Send the payment message twice"))}
            </button>
          </div>
        </div>

        <div className="flex flex-col bg-acid text-ink">
          <div className="grow px-(--edge) pt-[clamp(16px,1.5vw,28px)]">
            <div className="min-h-[calc(4*3.1rem+2.2rem)]">
              <Rows lines={lines} title={t(dual("Jurnal penjualan", "Sales journal"))} />
            </div>
          </div>
          <div className="grid grid-cols-2">
            <p className="px-(--edge) pt-3 pb-4">
              <span className="block text-[17px]">Debit</span>
              <span className="journal-total">{money(sum.debit)}</span>
            </p>
            <p className={`px-(--edge) pt-3 pb-4 transition-colors duration-200 max-desk:pl-3 ${balanced ? "" : "bg-refused"}`}>
              <span className="block text-[17px]">{t(dual("Kredit", "Credit"))}</span>
              <span className="journal-total">{money(sum.credit)}</span>
            </p>
          </div>
          <div className="min-h-[calc(2*3.1rem+4rem)] bg-paper-deep px-(--edge) pt-3 pb-4">
            {cost.length ? (
              <Rows
                lines={cost}
                title={
                  balanced
                    ? t(dual("Jurnal harga pokok, dicatat bersamaan", "Cost journal, recorded together"))
                    : t(dual("Jurnal harga pokok, ikut batal", "Cost journal, cancelled along with it"))
                }
              />
            ) : (
              <p className="max-w-[52ch] pt-3">
                {t(
                  dual(
                    "Harga modalnya belum diisi, jadi jurnal harga pokok dilewati dan server menulis peringatan di log. Laba penjualan ini masih terlalu tinggi.",
                    "The cost price is missing, so the cost journal is skipped and the server logs a warning. The profit on this sale is still too high.",
                  ),
                )}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-ink-soft text-paper desk:grid desk:grid-cols-[minmax(0,1fr)_31vw]">
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- without focus, a keyboard cannot scroll the long lines */}
        <div tabIndex={0} role="region" aria-label={rule.file} className="overflow-x-auto py-[clamp(18px,1.6vw,30px)] focus-visible:-outline-offset-4" data-scroll>
          <div className="w-max min-w-full">
            <Code
              lines={rule.lines}
              start={rule.start}
              lit={[balanced ? { from: 115, to: 115 } : { from: 109, to: 113, tone: "refused" }]}
              className="px-(--edge)"
            />
          </div>
        </div>
        <div className="flex flex-col justify-between gap-3 px-(--edge) pt-2 pb-4 desk:py-[clamp(18px,1.6vw,30px)]">
          <p aria-live="polite" className="say text-[clamp(18px,1.4vw,27px)] [overflow-wrap:anywhere] desk:min-h-[4.8em]">
            {twice
              ? t(
                  dual(
                    "Pembayarannya sudah berstatus PAID, jadi kabar kedua berhenti di situ. Tidak ada jurnal baru.",
                    "The payment is already marked PAID, so the second message stops there. No new journal is written.",
                  ),
                )
              : balanced
                ? t(dual("Debit dan kredit sama, jadi jurnalnya disimpan.", "Debits equal credits, so the journal is saved."))
                : `Jurnal tidak seimbang: debit ${sum.debit}.00, kredit ${sum.credit}.00`}
          </p>
          <a className="link inline-flex min-h-11 items-center" href={rule.href} target="_blank" rel="noreferrer">
            {t(dual("Buka JurnalService.java", "Open JurnalService.java"))}
            <span className="sr-only">, {t(copy.opensNewTab)}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
