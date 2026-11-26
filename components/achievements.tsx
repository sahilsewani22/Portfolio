"use client";

import { PointerEvent, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FlagBannerIcon, MedalIcon, RocketLaunchIcon, SealCheckIcon } from "@phosphor-icons/react";
import { MaskLine, Reveal, ease } from "./ui";
import { Achievement, achievements } from "./portfolio-data";

const icons = { flag: FlagBannerIcon, rocket: RocketLaunchIcon, medal: MedalIcon, seal: SealCheckIcon } as const;

function Card({ a, i }: { a: Achievement; i: number }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const Icon = icons[a.icon];

  /* cursor spotlight + gentle 3D tilt */
  const move = (e: PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const b = el.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width;
    const py = (e.clientY - b.top) / b.height;
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    if (!reduce) el.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * 6}deg) rotateY(${(px - 0.5) * 8}deg) translateY(-4px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <motion.article
      ref={ref}
      className={`ach ${i === 0 ? "ach-lead" : ""}`}
      style={{ ["--ach" as string]: a.color }}
      initial={{ opacity: 0, y: 56 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.9, delay: 0.08 * i, ease }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <span className="ach-shine" aria-hidden="true" />
      <header className="ach-top">
        <span className="ach-medal" aria-hidden="true">
          <Icon weight="duotone" />
        </span>
        <span className="ach-badge">{a.badge}</span>
        <span className="ach-year mono">{a.year}</span>
      </header>
      <p className="ach-event mono">{a.event}</p>
      <h4>{a.headline}</h4>
      <p className="ach-detail">{a.detail}</p>
      <ul className="ach-tags">
        {a.tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </motion.article>
  );
}

export function Achievements() {
  return (
    <div className="achievements" aria-labelledby="ach-title">
      <h3 id="ach-title" className="ach-title">
        <MaskLine>Hackathons &amp;</MaskLine>
        <MaskLine delay={0.08}>competitions</MaskLine>
      </h3>
      <Reveal>
        <p className="ach-sub">
          Four hackathons and competitions in a single year — each one a new problem, a new team and a prototype built against a deadline.
        </p>
      </Reveal>
      <div className="ach-grid">
        {achievements.map((a, i) => (
          <Card key={a.event} a={a} i={i} />
        ))}
      </div>
    </div>
  );
}
