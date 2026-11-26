"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { NavLink } from "./page-transition";

export const ease = [0.22, 1, 0.36, 1] as const;

/* Fade + rise on scroll into view */
export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 44,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduce ? 0.2 : 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/* Masked line reveal for big headlines (observes the unclipped wrapper, not the clipped text) */
export function MaskLine({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: "some", margin: "0px 0px -8% 0px" });
  const reduce = useReducedMotion();
  return (
    <span ref={ref} className={`mask-line ${className}`}>
      <motion.span
        initial={false}
        animate={{ y: inView || reduce ? 0 : "110%" }}
        transition={{ duration: 1, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* Subtle magnetic pull toward the cursor */
export function Magnetic({
  children,
  strength = 0.25,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x, y, display: "inline-block" }}
      onMouseMove={(e) => {
        if (reduce || !ref.current) return;
        const b = ref.current.getBoundingClientRect();
        x.set((e.clientX - b.left - b.width / 2) * strength);
        y.set((e.clientY - b.top - b.height / 2) * strength);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* Pill button with a circular arrow knob — the reference's primary CTA */
export function PillButton({
  href,
  children,
  variant = "solid",
  onClick,
  type,
}: {
  href?: string;
  children: ReactNode;
  variant?: "solid" | "light" | "ghost";
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  const inner = (
    <>
      <span className="pill-label">{children}</span>
      <span className="pill-knob" aria-hidden="true">
        <ArrowUpRightIcon weight="bold" />
      </span>
    </>
  );
  return (
    <Magnetic strength={0.18}>
      {href ? (
        <NavLink href={href} className={`pill pill-${variant}`} onClick={onClick}>
          {inner}
        </NavLink>
      ) : (
        <button type={type ?? "button"} className={`pill pill-${variant}`} onClick={onClick}>
          {inner}
        </button>
      )}
    </Magnetic>
  );
}

export function useMediaQuery(query: string, initial = false) {
  const [match, setMatch] = useState(initial);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return match;
}

export function SectionLabel({ children, index }: { children: ReactNode; index?: string }) {
  return (
    <p className="label">
      <span className="label-arrow">↳</span> {index && <span className="label-index">{index}</span>}
      {children}
    </p>
  );
}
