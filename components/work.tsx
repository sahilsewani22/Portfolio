"use client";

import { useRef } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { NavLink } from "./page-transition";
import { MaskLine, Reveal, SectionLabel, ease, useMediaQuery } from "./ui";
import { ProjectMonitor } from "./project-visuals";
import { CategoryId, ProjectItem, projects, services } from "./portfolio-data";

function Card({ project, index, total }: { project: ProjectItem; index: number; total: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const desktop = useMediaQuery("(min-width: 900px)");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, desktop ? 0.92 : 1]);
  const dim = useTransform(scrollYProgress, [0, 1], [0, desktop ? 0.55 : 0]);

  return (
    <motion.div
      ref={ref}
      className="stack-item"
      style={{ ["--i" as string]: index }}
      layout="position"
      initial={{ opacity: 0, y: 60 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.7, ease }}
    >
      <motion.div style={{ scale }} className="stack-scale">
        <NavLink
          href={`/work/${project.id}`}
          className="project"
          data-cursor="View"
          style={{ ["--accent-p" as string]: project.accent }}
          aria-label={`${project.title} — view case study`}
        >
          <div className="project-copy">
            <p className="mono">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} · {project.status}
            </p>
            <h3>{project.title}</h3>
            <p className="project-cat">{project.category}</p>
            <p className="project-desc">{project.description}</p>
            <ul className="chips">
              {project.stack.slice(0, 3).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <span className="project-cta">
              View case study <ArrowUpRightIcon weight="bold" />
            </span>
          </div>
          <div className="project-visual">
            <ProjectMonitor src={project.images[project.cover].src} label={project.title} position={project.coverPosition} accent={project.accent} />
          </div>
          <motion.span className="project-dim" style={{ opacity: dim }} aria-hidden="true" />
        </NavLink>
      </motion.div>
    </motion.div>
  );
}

export function Work({
  filter,
  setFilter,
}: {
  filter: CategoryId | "all";
  setFilter: (c: CategoryId | "all") => void;
}) {
  const list = projects.filter((p) => filter === "all" || p.categories.includes(filter));
    const chips: { id: CategoryId | "all"; label: string }[] = [
    { id: "all", label: "All" },
    ...services.map((s) => ({ id: s.id, label: s.label })),
  ];

  return (
    <section className="section work" id="work">
      <div className="wrap">
        <Reveal>
          <SectionLabel index="02 — ">Portfolio</SectionLabel>
        </Reveal>
        <h2 className="display">
          <MaskLine>Things I&apos;ve made</MaskLine>
          <MaskLine delay={0.1} className="dim">and ideas in progress.</MaskLine>
        </h2>

        <Reveal className="filters" delay={0.1}>
          <div role="group" aria-label="Filter projects">
            {chips.map((c) => (
              <button
                key={c.id}
                className={`filter ${filter === c.id ? "is-on" : ""}`}
                aria-pressed={filter === c.id}
                onClick={() => setFilter(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <span className="mono">{String(list.length).padStart(2, "0")} projects</span>
        </Reveal>

        <div className="stack">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <Card key={p.id} project={p} index={i} total={list.length} />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
