/**
 * The two journals GlowMarket writes for a paid order.
 *
 * Ported line by line from PostingPenjualanService.catatPenjualan and catatHpp
 * at commit 814a912, so the page can show the rule at work without a server.
 * Account codes and names come from the store's own chart of accounts.
 */
export type Sale = {
  quantity: number;
  price: number;
  shipping: number;
  discount: number;
  /** Cost price at the moment of sale, copied onto the order. */
  cost: number;
};

export type AccountCode = "1-100" | "1-200" | "4-100" | "4-200" | "4-300" | "5-100";
export type Line = { code: AccountCode; debit: number; credit: number };

const debit = (code: AccountCode, amount: number): Line => ({ code, debit: amount, credit: 0 });
const credit = (code: AccountCode, amount: number): Line => ({ code, debit: 0, credit: amount });

export function salesJournal({ quantity, price, shipping, discount }: Sale): Line[] {
  // What the buyer pays, as XenditService works it out from the cart.
  const total = quantity * price + shipping - discount;
  if (total <= 0) return [];

  const lines = [debit("1-100", total), credit("4-100", total - shipping + discount)];
  if (discount > 0) lines.push(debit("4-300", discount));
  if (shipping > 0) lines.push(credit("4-200", shipping));
  return lines;
}

/** Without a cost price nothing is recorded: no profit figure beats a wrong one. */
export function costJournal({ quantity, cost }: Sale): Line[] {
  const total = quantity * cost;
  return total > 0 ? [debit("5-100", total), credit("1-200", total)] : [];
}

export const totals = (lines: Line[]) => ({
  debit: lines.reduce((sum, line) => sum + line.debit, 0),
  credit: lines.reduce((sum, line) => sum + line.credit, 0),
});
