import type { CSSProperties } from "react";
import type { Project } from "@/app/content";

/** The project's own colour as a flat area, with text that is readable on it. */
export function fieldStyle(project: Project) {
  const { field = "var(--color-ink-soft)", text = "paper" } = project.colour ?? {};
  return { "--field": field, "--on-field": `var(--color-${text})` } as CSSProperties;
}
