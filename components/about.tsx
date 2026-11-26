"use client";

import { Fragment, useEffect, useRef } from "react";
import { motion, MotionValue, useInView, useScroll, useTransform } from "framer-motion";
import { Reveal, SectionLabel, ease } from "./ui";
import { Achievements } from "./achievements";
import { marquee, person, skills, stats } from "./portfolio-data";

const statement =
  "I learn best by building, so I keep joining hackathons and making small projects.";


/* ---- Break & fall: hovering text in About shatters it letter by letter, then it re-assembles ---- */
function seedOf(w: string) {
  let h = 0;
  for (let i = 0; i < w.length; i++) h = (h * 31 + w.charCodeAt(i)) % 997;
  return h;
}

function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function BreakText({ text, seed = 0 }: { text: string; seed?: number }) {
  let n = seed * 1000;
  return (
    <span className="bt" aria-label={text}>
      {text.split(" ").map((w, wi) => (
        <Fragment key={wi}>
        {wi > 0 ? " " : null}
        <span className="bt-w" aria-hidden="true">
          {w.split("").map((ch, ci) => {
            n++;
            const r1 = seeded(n), r2 = seeded(n + 0.5), r3 = seeded(n + 0.9);
            return (
              <span
                key={ci}
                className="bt-c"
                style={{
                  ["--dx" as string]: `${(r1 - 0.5) * 70}px`,
                  ["--dy" as string]: `${70 + r2 * 110}px`,
                  ["--r" as string]: `${(r3 - 0.5) * 50}deg`,
                  ["--d" as string]: `${Math.round(r2 * 260)}ms`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </span>
        </Fragment>
      ))}
    </span>
  );
}

function useBreakOnHover(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers = new WeakMap<Element, number>();
    let raf = 0;
    let last: PointerEvent | null = null;

    const shatter = (x: number, y: number, target: EventTarget | null) => {
      const host = (target as Element | null)?.closest?.(".bt");
      if (!host) return;
      host.querySelectorAll<HTMLElement>(".bt-c").forEach((c) => {
        if (c.classList.contains("is-fall")) return;
        const b = c.getBoundingClientRect();
        const dx = x - (b.left + b.width / 2);
        const dy = y - (b.top + b.height / 2);
        if (dx * dx + dy * dy > 72 * 72) return;
        c.classList.add("is-fall");
        window.clearTimeout(timers.get(c));
        timers.set(c, window.setTimeout(() => c.classList.remove("is-fall"), 2600 + Math.random() * 1200));
      });
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (last) shatter(last.clientX, last.clientY, last.target);
      });
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerdown", onMove);
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onMove);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

function Word({ w, range, progress }: { w: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className="word">
      <BreakText text={w} seed={seedOf(w)} />{" "}
    </motion.span>
  );
}

function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = statement.split(" ");
  return (
    <p className="statement" ref={ref}>
      {words.map((w, i) => (
        <Word key={i} w={w} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 2) / words.length)]} />
      ))}
    </p>
  );
}

function SkillRow({ name, status, i }: { name: string; status: string; i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  return (
    <li ref={ref} className="skill-row">
      <span>{name}</span>
      <span className="mono">{status}</span>
      <motion.i
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 1.3, delay: 0.05 * i, ease }}
      />
    </li>
  );
}

function Counter({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const num = parseInt(value, 10);
  const suffix = value.replace(String(num), "");

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1400);
      if (out.current) out.current.textContent = Math.round(num * (1 - Math.pow(1 - p, 4))) + suffix;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, num, suffix]);

  return (
    <div ref={ref} className="stat">
      <span ref={out} className="stat-value">{value}</span>
      <span className="mono">{label}</span>
    </div>
  );
}

export function About() {
  const ref = useRef<HTMLElement>(null);
  useBreakOnHover(ref);
  return (
    <section className="section about" id="about" ref={ref}>
      <div className="wrap">
        <Reveal>
          <SectionLabel index="01 — ">About</SectionLabel>
        </Reveal>
        <Statement />

        <div className="about-grid">
          <Reveal className="about-copy">
            <p className="lead"><BreakText text={person.shortBio} seed={1} /></p>
            <p>
              <BreakText
                seed={2}
                text="I like taking a rough idea and making it something people can actually click through. Hackathons and team projects have given me a taste of product thinking, UI design, frontend integration and AI apps."
              />
            </p>
            <p>
              <BreakText
                seed={3}
                text="Right now I'm focused on React and frontend work, AI apps, and getting more comfortable with open source."
              />
            </p>
          </Reveal>
          <div>
            <Reveal>
              <h3 className="mono h-mono">Toolkit</h3>
            </Reveal>
            <ul className="skills">
              {skills.map((s, i) => (
                <SkillRow key={s.name} name={s.name} status={s.status} i={i} />
              ))}
            </ul>
          </div>
        </div>

        <div className="about-lists">
          <Reveal>
            <h3 className="mono h-mono">Education</h3>
            <ul className="rows">
              <li>
                <b>B.Tech, Computer Science Engineering (AI)</b>
                <span>Newton School of Technology · Rishihood University, Sonipat</span>
                <span className="mono">Currently pursuing</span>
              </li>
            </ul>
          </Reveal>
        </div>

        <div className="about-lists">
          <Reveal>
            <h3 className="mono h-mono">Open source</h3>
            <ul className="rows">
              <li>
                <b>Open-source enthusiast, learning in public</b>
                <span>
                  <BreakText
                    seed={4}
                    text="I enjoy reading real-world codebases, understanding how large projects are organised, and picking up the Git and pull-request workflow. I'm working towards my first open-source contributions, starting with documentation fixes and good-first-issues."
                  />
                </span>
                <span className="mono">Git · GitHub · Pull requests · Issues</span>
              </li>
            </ul>
          </Reveal>
        </div>

        <Achievements />

        <div className="stats">
          {stats.map((s) => (
            <Counter key={s.label} value={s.value} label={s.label} />
          ))}
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marquee, ...marquee, ...marquee, ...marquee].map((m, i) => (
            <span key={i}>
              {m} <em>✦</em>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

