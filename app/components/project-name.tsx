import type { CSSProperties } from "react";
import { lead } from "@/app/lib/name-width";

/** The words of a project's name: one line on wide screens, one word per line on phones. */
export function ProjectName({ title }: { title: string }) {
  return title.split(" ").map((word) => (
    <span key={word} className="name-word" style={{ "--lead": `${-lead(word)}em` } as CSSProperties}>
      {word}{" "}
    </span>
  ));
}
