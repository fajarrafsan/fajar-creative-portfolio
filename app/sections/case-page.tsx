"use client";

import { copy, projects, stackLine } from "@/app/content";
import { Code } from "@/app/components/code";
import { ProjectName } from "@/app/components/project-name";
import { Screen } from "@/app/components/screen";
import { caseCode, type SourceCode } from "@/app/lib/case-code";
import { carryName, receivesName } from "@/app/lib/carry-name";
import { cases, type Decision } from "@/app/lib/cases";
import { dual, useT } from "@/app/lib/i18n";
import { fieldStyle } from "@/app/lib/field";
import { nameWidth } from "@/app/lib/name-width";

/** A full page load on purpose: the browser then lands on the section by itself. */
const mainPage = (id: string) => `/#${id}`;

function DecisionRow({ decision, project }: { decision: Decision; project: string }) {
  const t = useT();
  const code: SourceCode | undefined = decision.code ? caseCode[decision.code] : undefined;

  return (
    <li className="desk:grid desk:grid-cols-[minmax(0,35vw)_minmax(0,1fr)]">
      <div className="px-(--edge) pt-2 pb-6 desk:py-[clamp(20px,1.8vw,36px)]">
        <h3 className="head max-w-[18ch] text-[clamp(29px,2.9vw,58px)]">{t(decision.title)}</h3>
        {code || decision.shot ? (
          <p className="mt-[clamp(12px,1.1vw,22px)] max-w-[50ch] text-[clamp(17px,1.2vw,22px)] leading-[1.5]">{t(decision.why)}</p>
        ) : null}
        {code ? (
          <a className="link mt-2 inline-flex min-h-11 items-center" href={code.href} target="_blank" rel="noreferrer">
            {t(dual(`Buka ${code.file}`, `Open ${code.file}`))}
            <span className="sr-only">, {t(copy.opensNewTab)}</span>
          </a>
        ) : null}
      </div>
      {code ? (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- without focus, a keyboard cannot scroll the long lines
        <div tabIndex={0} role="region" aria-label={code.file} className="overflow-x-auto bg-ink-soft py-[clamp(18px,1.8vw,36px)] focus-visible:-outline-offset-4" data-scroll>
          <div className="w-max min-w-full">
            <Code lines={code.lines} start={code.start} lit={code.lit} />
          </div>
        </div>
      ) : decision.shot ? (
        <Screen fill id={decision.shot} alt={t(dual(`Layar ${project}: ${t(decision.title)}`, `${project} screen: ${t(decision.title)}`))} sizes="(min-width: 1180px) 65vw, 100vw" />
      ) : (
        <p className="say max-w-[34ch] px-(--edge) pb-[clamp(36px,4vw,80px)] text-[clamp(22px,2.3vw,46px)] desk:py-[clamp(48px,5.4vw,108px)]">{t(decision.why)}</p>
      )}
    </li>
  );
}

export function CasePage({ slug }: { slug: string }) {
  const t = useT();
  const index = Math.max(0, cases.findIndex((item) => item.slug === slug));
  const story = cases[index];
  const next = cases[(index + 1) % cases.length];
  const project = projects.find((item) => item.variant === story.variant) ?? projects[0];
  const nextProject = projects.find((item) => item.variant === next.variant) ?? projects[0];
  const newTab = <span className="sr-only">, {t(copy.opensNewTab)}</span>;

  return (
    <main id="content">
      <section style={fieldStyle(project)} className="field px-(--edge) pt-[calc(56px+clamp(22px,2vw,40px))] pb-[clamp(24px,2.2vw,44px)]" aria-labelledby="case-title">
        <h1 data-name id="case-title" style={{ ...nameWidth(project.title), ...receivesName }} className="case-name font-display font-extrabold">
          <ProjectName title={project.title} />
        </h1>
        <div className="mt-[clamp(20px,2vw,40px)] grid gap-x-[4vw] gap-y-5 desk:grid-cols-[minmax(0,1fr)_27.7vw]">
          <p className="say max-w-[46ch] text-pretty text-[clamp(21px,2.1vw,42px)]">{t(story.summary)}</p>
          <div className="text-[clamp(16px,1.15vw,21px)]">
            <p className="font-semibold">{t(project.type)}</p>
            <p className="mt-1">{stackLine(project)}</p>
            <div className="mt-1 flex flex-wrap gap-x-6">
              {project.links.map(([label, href]) => (
                <a key={href} className="link inline-flex min-h-11 items-center" href={href} target="_blank" rel="noreferrer">
                  {t(label)}
                  {newTab}
                </a>
              ))}
              {project.demo ? (
                <a className="link inline-flex min-h-11 items-center" href={project.demo} target="_blank" rel="noreferrer">
                  {t(project.demoLabel ?? copy.liveDemo)}
                  {newTab}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <Screen id={story.lead} alt={t(dual(`Layar ${project.title}, dengan data contoh`, `A ${project.title} screen, with sample data`))} sizes="100vw" eager />

      <section className="bg-paper text-ink desk:grid desk:grid-cols-[minmax(0,31vw)_minmax(0,1fr)]" aria-labelledby="flow-title">
        <div className="px-(--edge) pt-[clamp(56px,5.4vw,108px)]">
          <h2 id="flow-title" className="head max-w-[12ch] text-[clamp(31px,3.1vw,60px)] desk:sticky desk:top-[88px]">
            {t(story.flowTitle)}
          </h2>
        </div>
        <ol className="flow px-(--edge) pt-6 pb-[clamp(48px,5vw,100px)] desk:pt-[clamp(56px,5.4vw,108px)] desk:pl-[2vw]">
          {story.flow.map((step) => (
            <li key={step.id} className="say max-w-[30ch] py-[0.42em] text-[clamp(24px,3vw,60px)] leading-[1.1]">
              {t(step)}
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-ink pt-[clamp(48px,4.6vw,92px)]" aria-labelledby="decisions-title">
        <h2 id="decisions-title" className="sr-only">
          {t(dual("Keputusan yang saya ambil", "Decisions I made"))}
        </h2>
        <ul className="grid gap-y-[clamp(40px,1.111vw,24px)] desk:gap-y-1.5">
          {story.decisions.map((decision) => (
            <DecisionRow key={decision.title.id} decision={decision} project={project.title} />
          ))}
        </ul>
        {story.shots.length ? (
          <div className="grid gap-x-1.5 pt-[clamp(40px,4.6vw,92px)] desk:grid-cols-2">
            {story.shots.map(({ key, caption }) => (
              <figure key={key} className="m-0">
                <Screen id={key} alt={`${project.title}: ${t(caption)}`} sizes="(min-width: 1180px) 50vw, 100vw" />
                <figcaption className="px-(--edge) pt-3 pb-6 text-[clamp(16px,1.15vw,21px)]">{t(caption)}</figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </section>

      <section className="grid gap-x-[4vw] gap-y-7 bg-paper px-(--edge) pt-[clamp(56px,5vw,100px)] pb-[clamp(56px,5vw,100px)] text-ink desk:grid-cols-[minmax(0,27vw)_minmax(0,1fr)]" aria-labelledby="open-title">
        <h2 id="open-title" className="head text-[clamp(31px,3.1vw,60px)]">
          {t(dual("Yang belum beres", "Not finished yet"))}
        </h2>
        <div className="text-[clamp(18px,1.55vw,30px)] leading-[1.42]">
          <ul className="grid max-w-[56ch] gap-y-[0.8em]">
            {story.open.map((item) => (
              <li key={item.id}>{t(item)}</li>
            ))}
          </ul>
          <p className="mt-[1.6em] max-w-[70ch] text-[clamp(16px,1.15vw,21px)]">
            {t(story.count)}{" "}
            {t(dual("Layar di halaman ini diambil dari aplikasi aslinya, dengan data contoh.", "The screens on this page come from the real app, with sample data."))}
          </p>
        </div>
      </section>

      <a href={`/proyek/${next.slug}`} onClick={carryName} style={fieldStyle(nextProject)} className="next field group block px-(--edge) pt-[clamp(22px,2vw,40px)] pb-[clamp(22px,2vw,40px)]">
        <span className="say block text-[clamp(21px,2.1vw,42px)] underline decoration-[3px] underline-offset-[7px] group-hover:decoration-[6px]">{t(dual("Berikutnya", "Next"))}</span>
        <span data-name style={nameWidth(nextProject.title)} className="case-name font-display mt-[0.12em] block font-extrabold">
          <ProjectName title={nextProject.title} />
        </span>
      </a>
      <footer className="flex flex-wrap items-center justify-between gap-x-8 px-(--edge) py-3 text-[16px]">
        <a href={mainPage("work")} className="link inline-flex min-h-11 items-center">
          {t(dual("Semua proyek", "All projects"))}
        </a>
        <a href={mainPage("contact")} className="link inline-flex min-h-11 items-center">
          {t(dual("Hubungi saya", "Get in touch"))}
        </a>
      </footer>
    </main>
  );
}
