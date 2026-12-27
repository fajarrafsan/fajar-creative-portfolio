import type { ReactNode } from "react";

const TOKEN = /(\/\/.*$|^\s*\*.*$|^\s*\/\*\*.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|\b(public|private|void|return|new|throw|if|else|try|catch|for|await|async|const|let|of|null|true|false|func|function|class|int|String|final)\b/g;

/** Just enough colour to read the shape of the code. */
function colour(line: string) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of line.matchAll(TOKEN)) {
    if (match.index > last) parts.push(line.slice(last, match.index));
    const kind = match[1] ? "c" : match[2] ? "s" : "k";
    parts.push(
      <span key={match.index} className={kind}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  if (last < line.length) parts.push(line.slice(last));
  return parts;
}

export type Lit = { from: number; to: number; tone?: "acid" | "refused" };

/** Lines copied from a real file, with the numbers they have there. */
export function Code({
  lines,
  start,
  lit = [],
  className = "px-[clamp(14px,1.8vw,32px)]",
}: {
  lines: string[];
  start: number;
  lit?: Lit[];
  /** Goes on every line, so the lit band runs from edge to edge. */
  className?: string;
}) {
  return (
    <pre className="code">
      <code>
        {lines.map((line, index) => {
          const number = start + index;
          const band = lit.find(({ from, to }) => number >= from && number <= to);
          return (
            <span key={number} className={`code-line ${className}`} data-key={band ? (band.tone ?? "acid") : undefined}>
              <b>{number}</b>
              {colour(line)}
            </span>
          );
        })}
      </code>
    </pre>
  );
}
