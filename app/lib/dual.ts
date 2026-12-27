/**
 * A value that exists in both languages.
 *
 * Copy is stored as pairs rather than as keys pointing at a separate
 * dictionary. With a single translator and a few hundred strings, keeping the
 * two versions physically adjacent is what stops them drifting apart — you
 * cannot edit the Indonesian and forget the English when they are one line
 * from each other.
 */
export type Dual<T = string> = { id: T; en: T };

export const dual = <T,>(id: T, en: T): Dual<T> => ({ id, en });

/** Decimals are written with a comma in Indonesian and a point in English. */
export function localNumber(value: string) {
  return dual(value.replace(".", ","), value);
}
