"use client";

import { Fragment, useRef, type FocusEvent } from "react";
import { ProjectName } from "@/app/components/project-name";
import { Screen } from "@/app/components/screen";
import { copy, projects, stackLine, type Project } from "@/app/content";
import { carryName } from "@/app/lib/carry-name";
import { casePath } from "@/app/lib/cases";
import { dual, useT } from "@/app/lib/i18n";
import { fieldStyle } from "@/app/lib/field";
import { nameWidth } from "@/app/lib/name-width";

function ProjectLinks({ project }: { project: Project }) {
  const t = useT();
  const newTab = <span className="sr-only">, {project.title}, {t(copy.opensNewTab)}</span>;

  return (
    <div className="flex flex-wrap gap-x-6">
      {project.demo ? (
        <a className="link inline-flex min-h-11 items-center" href={project.demo} target="_blank" rel="noreferrer">
          {t(project.demoLabel ?? copy.liveDemo)}
          {newTab}
        </a>
      ) : null}
      {project.links.map(([label, href]) => (
        <a key={href} className="link inline-flex min-h-11 items-center" href={href} target="_blank" rel="noreferrer">
          {t(label)}
          {newTab}
        </a>
      ))}
      {project.sourceNotice ? <p className="py-2.5">{t(project.sourceNotice)}</p> : null}
    </div>
  );
}

/**
 * One poster per large project, in the colour of the app itself. On a wide
 * screen the next poster is pasted over this one.
 */
function Placard({ project }: { project: Project }) {
  const t = useT();
  const story = casePath(project.variant);
  const picture = (
    <Screen
      id={project.screen ?? project.variant}
      alt={t(project.coverAlt ?? dual(`Tampilan ${project.title}`, `${project.title} interface`))}
      sizes="(min-width: 1180px) 65vw, 100vw"
    />
  );

  return (
    <article className="placard field" style={{ ...fieldStyle(project), ...nameWidth(project.title) }} aria-labelledby={`${project.variant}-title`}>
      <h3 data-name id={`${project.variant}-title`} className="project-name font-display font-extrabold">
        <ProjectName title={project.title} />
      </h3>
      <div className="placard-screen">
        {story ? (
          <a href={story} onClick={carryName} tabIndex={-1} aria-hidden="true" className="block">
            {picture}
          </a>
        ) : (
          picture
        )}
      </div>
      <div className="placard-text">
        <div className="grid gap-y-[0.8em]">
          <p>{t(project.note)}</p>
          {project.decision ? <p>{t(project.decision.text)}</p> : null}
        </div>
        <Foot project={project} story={story} />
      </div>
    </article>
  );
}

function Foot({ project, story }: { project: Project; story: string | null }) {
  const t = useT();
  return (
    <div>
      {story ? (
        <a
          href={story}
          onClick={carryName}
          className="say -mt-[0.35em] inline-flex min-h-11 items-center text-[clamp(21px,1.9vw,36px)] underline decoration-[3px] underline-offset-[7px] hover:decoration-[6px]"
        >
          {t(dual("Lihat cara kerjanya", "See how it works"))}
          <span className="sr-only">: {project.title}</span>
        </a>
      ) : null}
      <p className="mt-1 max-w-[60ch] text-[16px] leading-[1.5] 2xl:text-[18px]">{stackLine(project)}</p>
      <div className="text-[16px] 2xl:text-[18px]">
        <ProjectLinks project={project} />
      </div>
    </div>
  );
}

export function ProjectsSection() {
  const t = useT();
  const big = projects.filter((project) => project.featured);
  const rest = projects.filter((project) => !project.featured);
  /** The link that had the focus when the whole window lost it. */
  const left = useRef<Element | null>(null);

  /** A link on a poster that is pasted over would take the focus where nobody can see it. */
  const bringBack = ({ target }: FocusEvent<HTMLDivElement>) => {
    const returned = target === left.current;
    left.current = null;
    if (returned || !target.matches(":focus-visible")) return;
    const placard = target.closest(".placard");
    // Phones and short windows have no pile: everything there is already in view.
    if (placard && getComputedStyle(placard).position === "sticky") placard.previousElementSibling?.scrollIntoView({ behavior: "instant" });
  };

  return (
    <section id="work" className="scroll-mt-14 bg-ink" aria-labelledby="work-title">
      <h2 id="work-title" className="head max-w-[24ch] px-(--edge) pt-[clamp(64px,6vw,120px)] pb-[clamp(36px,3.6vw,72px)] text-[clamp(31px,4.4vw,86px)]">
        {t(
          dual(
            `${projects.length} proyek pribadi. Warna tiap poster diambil dari aplikasinya.`,
            `${projects.length} personal projects. Each poster takes its colour from the app itself.`,
          ),
        )}
      </h2>

      <div onFocus={bringBack} onBlur={({ target }) => (left.current = document.activeElement === target ? target : null)}>
        {big.map((project) => (
          <Fragment key={project.variant}>
            {/* Stays where it is in the page, so a link to the project still finds it. */}
            <div id={`project-${project.variant}`} className="scroll-mt-14" />
            <Placard project={project} />
          </Fragment>
        ))}
      </div>

      <h3 className="say px-(--edge) pt-[clamp(56px,5vw,100px)] pb-3 text-[clamp(21px,2.2vw,44px)]">
        {t(dual(`${rest.length} proyek lain, lebih kecil atau lebih lama.`, `${rest.length} other projects, smaller or older.`))}
      </h3>
      <ul className="pb-[clamp(48px,4.6vw,90px)]">
        {rest.map((project) => (
          <li
            key={project.variant}
            id={`project-${project.variant}`}
            className="scroll-mt-20 px-(--edge) py-[clamp(18px,1.5vw,30px)] desk:grid desk:grid-cols-[38vw_minmax(0,1fr)_25vw] desk:gap-x-[2.2vw] desk:hover:bg-acid desk:hover:text-ink"
          >
            <h4 className="font-display text-[clamp(40px,5vw,96px)] leading-[0.92] font-extrabold tracking-[-0.04em]">{project.title}</h4>
            <p className="max-w-[58ch] max-desk:mt-3">{t(project.note)}</p>
            <div className="max-desk:mt-2">
              <p className="text-[16px]">{stackLine(project)}</p>
              <ProjectLinks project={project} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
