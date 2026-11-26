"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDownIcon } from "@phosphor-icons/react";
import { NavLink } from "./page-transition";
import { MaskLine, PillButton, ease } from "./ui";
import { person, roles } from "./portfolio-data";

/* Spiral-bound notepad that flips through roles */
function FlipTag() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % roles.length), 2600);
    return () => window.clearInterval(t);
  }, [reduce, i]);

  return (
    <button
      className="flip-tag"
      onClick={() => setI((n) => (n + 1) % roles.length)}
      aria-label={`Role: ${roles[i]}. Click for the next role.`}
      data-cursor="Flip"
    >
      <span className="flip-rings" aria-hidden="true">
        {Array.from({ length: 13 }).map((_, k) => (
          <i key={k} />
        ))}
      </span>
      <span className="flip-page">
        {/* invisible copies reserve the widest width so the layout never jumps */}
        <span className="flip-sizer" aria-hidden="true">
          {roles.map((r) => (
            <span key={r}>{r}</span>
          ))}
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={roles[i]}
            className="flip-text"
            initial={{ rotateX: 88, opacity: 0 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: -88, opacity: 0 }}
            transition={{ duration: 0.45, ease }}
          >
            {roles[i]}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

/* Hero right side: tilted, endlessly scrolling project posters (hover pauses a column and straightens the card) */
const posterA = [
  { img: "isolated-eval-1", name: "IsolatedEval" },
  { img: "vanrakshak-1", name: "VanRakshak" },
  { img: "nirmaan-1", name: "NIRMAAN" },
  { img: "repoguard-poster", name: "RepoGuard" },
];
const posterB = [
  { img: "repoguard-1", name: "RepoGuard" },
  { img: "nirmaan-2", name: "NIRMAAN" },
  { img: "vanrakshak-2", name: "VanRakshak" },
  { img: "isolated-eval-2", name: "IsolatedEval" },
];

function PosterColumn({ items, dir }: { items: typeof posterA; dir: "up" | "down" }) {
  return (
    <div className={`pcol ${dir}`}>
      <div className="ptrack">
        {[...items, ...items].map((p, i) => (
          <NavLink key={i} href="/#work" className="pcard" aria-hidden={i >= items.length ? true : undefined} tabIndex={i >= items.length ? -1 : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/images/projects/${p.img}.jpg`} alt={i < items.length ? `${p.name} screenshot` : ""} draggable={false} loading="eager" />
            <span className="pcap mono">{p.name}<em>↗</em></span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}

function PosterStage() {
  return (
    <div className="pstage" aria-label="Selected projects">
      <div className="pglow" aria-hidden="true" />
      <div className="pcols">
        <PosterColumn items={posterA} dir="up" />
        <PosterColumn items={posterB} dir="down" />
      </div>
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const portraitY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-8%"]);

  return (
    <section className="hero" id="home" ref={ref}>
      <div className="hero-glow" aria-hidden="true" />
      <motion.div className="hero-inner" style={{ y: copyY }}>
        <div className="hero-copy">
          <h1 className="hero-title">
            <MaskLine delay={1.15}>Hi, I&apos;m</MaskLine>
            <MaskLine delay={1.25}>{person.name}.</MaskLine>
            <MaskLine delay={1.35} className="dim">I am a</MaskLine>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4, duration: 0.9, ease }}
          >
            <FlipTag />
          </motion.div>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.55, duration: 0.9, ease }}
          >
            <PillButton href="/#contact">Get in touch</PillButton>
            <NavLink href="/#work" className="text-link">
              See my work
            </NavLink>
          </motion.div>

          <motion.p
            className="hero-intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8, duration: 1 }}
          >
            {person.intro}
          </motion.p>
        </div>

        <motion.div
          className="hero-portrait"
          style={{ y: portraitY }}
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1.2, ease }}
        >
          <PosterStage />
        </motion.div>
      </motion.div>

      <div className="hero-foot mono">
        <span>Open to collaborate</span>
        <span>Newton School of Technology</span>
        <NavLink href="/#about" className="scroll-hint">
          Scroll to explore <ArrowDownIcon weight="bold" />
        </NavLink>
      </div>
    </section>
  );
}
