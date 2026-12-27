"use client";

import { useState } from "react";
import { projectsUsing, tools } from "@/app/content";
import { fieldStyle } from "@/app/lib/field";
import { dual, useT } from "@/app/lib/i18n";

/** Name every tool in one breath; picking one answers "where did you use it?". */
export function StackSection() {
  const t = useT();
  const [tool, setTool] = useState("Java");
  const used = projectsUsing(tool);

  return (
    <section
      id="stack"
      className="bg-ink px-(--edge) pt-[clamp(80px,8vw,160px)] pb-[clamp(72px,7.5vw,150px)]"
      aria-labelledby="stack-title"
    >
      <h2 id="stack-title" className="say max-w-[40ch] text-[clamp(20px,1.7vw,32px)]">
        {t(dual("Pilih satu teknologi untuk melihat proyek yang memakainya.", "Pick a technology to see the projects that use it."))}
      </h2>

      <div className="mt-6 grid gap-x-[4vw] gap-y-10 desk:grid-cols-[minmax(0,1fr)_27.7vw]">
        <ul className="flex flex-wrap items-baseline gap-x-[0.24em] text-[clamp(33px,4.75vw,92px)]" aria-label="Stack">
          {tools.map((name, index) => (
            <li key={name} className="head leading-[1.13] max-desk:leading-[1.36]">
              <button
                type="button"
                aria-pressed={name === tool}
                onClick={() => setTool(name)}
                className={`tracking-[inherit] transition-colors duration-150 ${name === tool ? "text-acid" : "hover:text-acid"}`}
              >
                {name}
              </button>
              {index < tools.length - 1 ? <span aria-hidden="true">,</span> : null}
            </li>
          ))}
        </ul>

        <div aria-live="polite" className="desk:min-h-[24em]">
          <p className="text-paper/75">
            {t(dual(`${tool} dipakai di ${used.length} proyek.`, `${tool} is used in ${used.length} ${used.length === 1 ? "project" : "projects"}.`))}
          </p>
          <ul className="mt-3">
            {used.map((project) => (
              <li key={project.variant}>
                <a href={`#project-${project.variant}`} style={fieldStyle(project)} className={`group block px-4 py-3 ${project.colour ? "field" : "border-b-2 border-paper/30"}`}>
                  <span className="say text-[clamp(22px,1.8vw,34px)] underline decoration-2 underline-offset-[6px] group-hover:decoration-4">
                    {project.title}
                  </span>
                  <span className="mt-1 block text-[16px]">{t(project.type)}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
