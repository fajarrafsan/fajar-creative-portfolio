import { coverSrcSet, covers } from "@/app/lib/covers";

/**
 * One screen of one app. A phone gets the app's own phone layout when there is
 * a capture of it: a desktop screen squeezed to 390px is not readable.
 */
export function Screen({
  id,
  alt,
  sizes,
  eager = false,
  fill = false,
}: {
  id: string;
  alt: string;
  sizes: string;
  eager?: boolean;
  /** Fills a plane next to text on wide screens, instead of keeping its own height. */
  fill?: boolean;
}) {
  const cover = covers[id];

  return (
    <picture>
      {cover.phone ? <source media="(max-width: 699px)" srcSet={cover.phone} width={780} height={1688} /> : null}
      <img
        src={cover.full}
        srcSet={coverSrcSet(cover)}
        sizes={sizes}
        width={cover.width}
        height={cover.height}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`block h-auto w-full object-cover object-left-top ${fill ? "desk:h-full" : ""} ${cover.phone ? "max-[699px]:aspect-[4/5]" : ""}`}
      />
    </picture>
  );
}
