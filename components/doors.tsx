"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { BrainIcon, CheckIcon, CodeIcon, RocketLaunchIcon, ShieldCheckIcon } from "@phosphor-icons/react";
import { MaskLine, PillButton, Reveal, ease, useMediaQuery } from "./ui";
import { CategoryId, services } from "./portfolio-data";

const doorIcons = { frontend: CodeIcon, ai: BrainIcon, security: ShieldCheckIcon, product: RocketLaunchIcon } as const;

/* where the glass panel sits for each door: it covers the neighbouring (blurred) doors, never the open one */
const panelSpan = [
  { left: "27%", right: "23%" },
  { left: "52%", right: "0%" },
  { left: "0%", right: "52%" },
  { left: "25%", right: "27%" },
] as const;

export function Doors({ onSeeWork }: { onSeeWork: (c: CategoryId) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [active, setActive] = useState<number | null>(null);
  const leave = useRef<number | undefined>(undefined);
  const current = active === null ? null : services[active];

  const hold = (i: number) => {
    window.clearTimeout(leave.current);
    setActive(i);
  };
  const release = () => {
    window.clearTimeout(leave.current);
    leave.current = window.setTimeout(() => setActive(null), 260);
  };

  /* touch screens can't hover: keep the first door open so the panel is never empty */
  useEffect(() => {
    if (inView && !canHover) setActive((a) => a ?? 0);
  }, [inView, canHover]);

  useEffect(() => () => window.clearTimeout(leave.current), []);

  return (
    <section className="section doors" aria-labelledby="doors-title">
      <div className="wrap">
        <h2 id="doors-title" className="display">
          <MaskLine>What's waiting</MaskLine>
          <MaskLine delay={0.1}>behind the doors<span className="accent">?</span></MaskLine>
        </h2>
        <Reveal>
          <p className="doors-sub">{canHover ? "Hover a door — it opens by itself." : "Tap a door to open it."}</p>
        </Reveal>

        <div
          className={`doors-stage ${inView ? "is-in" : ""} ${current && canHover ? "has-active" : ""}`}
          ref={ref}
          onPointerLeave={(e) => e.pointerType === "mouse" && release()}
          onPointerEnter={() => window.clearTimeout(leave.current)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null) && canHover) release();
          }}
        >
          <div className="doors-row" role="tablist" aria-label="Disciplines">
            {services.map((s, i) => {
              const open = inView && i === active;
              const Icon = doorIcons[s.id];
              return (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={open}
                  aria-controls="door-panel"
                  className={`door ${open ? "is-open" : ""}`}
                  style={{ ["--door" as string]: s.color, ["--door-deep" as string]: s.deep, ["--i" as string]: i }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && hold(i)}
                  onFocus={() => hold(i)}
                  onClick={() => hold(i)}
                >
                  <span className="door-frame">
                    <span className="door-room">
                      <span className="door-rays" />
                      <span className="door-icon"><Icon weight="duotone" /></span>
                      <span className="door-motes"><i /><i /><i /><i /><i /><i /></span>
                    </span>
                    <span className="door-leaf">
                      <span className="door-inset" />
                      <span className="door-plate">{s.plate}</span>
                      <span className="door-handle" />
                    </span>
                  </span>
                  <span className="door-floor" />
                  <span className="door-spill" />
                  <span className="door-num mono">{s.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {current && active !== null && (
              <motion.div
                key={current.id}
                className="door-panel"
                id="door-panel"
                role="tabpanel"
                aria-live="polite"
                style={{
                  ["--door" as string]: current.color,
                  ["--pl" as string]: panelSpan[active].left,
                  ["--pr" as string]: panelSpan[active].right,
                }}
                initial={{ opacity: 0, scale: 0.94, y: 18, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.97, filter: "blur(8px)", transition: { duration: 0.18 } }}
                transition={{ duration: 0.45, ease }}
              >
                <h3>{current.title}</h3>
                <p className="mono kicker">{current.kicker}</p>
                <p className="blurb">{current.blurb}</p>
                <ul>
                  {current.items.map((it) => (
                    <li key={it}>
                      <span className="tick"><CheckIcon weight="bold" /></span>
                      {it}
                    </li>
                  ))}
                </ul>
                <PillButton variant="light" onClick={() => onSeeWork(current.id)}>
                  See {current.label} projects
                </PillButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
