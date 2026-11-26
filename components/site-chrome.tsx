"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpIcon, ArrowUpRightIcon, ListIcon, XIcon } from "@phosphor-icons/react";
import { NavLink } from "./page-transition";
import { ease } from "./ui";
import { navigation, person } from "./portfolio-data";

/* ───────── Theme (pull-cord bulb) ───────── */
type Theme = "dark" | "light";

/* soft mechanical "click" so the pull feels real (only ever runs after a user gesture) */
let audio: AudioContext | null = null;
function clickSound(lightsOn: boolean) {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    audio = audio ?? new AC();
    const t = audio.currentTime;
    const blip = (f0: number, f1: number, vol: number, len: number, type: OscillatorType) => {
      const o = audio!.createOscillator();
      const g = audio!.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + len);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(audio!.destination);
      o.start(t);
      o.stop(t + len + 0.02);
    };
    blip(lightsOn ? 2200 : 1500, lightsOn ? 700 : 260, 0.05, 0.05, "square");
    blip(lightsOn ? 520 : 180, 90, 0.09, 0.09, "sine");
    if (lightsOn) blip(1760, 1760, 0.018, 0.5, "sine"); // faint filament "ting"
  } catch {}
}

function PullCord() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [ripple, setRipple] = useState(0);
  const bulb = useRef<HTMLButtonElement>(null);
  const last = useRef(0);
  const y = useMotionValue(0);
  const rot = useMotionValue(0);
  const spring = useSpring(y, { stiffness: 380, damping: 16 });
  const swing = useSpring(rot, { stiffness: 120, damping: 5, mass: 1 });
  const lineH = useTransform(spring, (v) => 210 + v);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);

  const toggle = () => {
    const now = performance.now();
    if (now - last.current < 300) return; // tap + key can both fire — only count one
    last.current = now;

    const next: Theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    const apply = () => {
      document.documentElement.dataset.theme = next;
      setTheme(next);
      try {
        localStorage.setItem("theme", next);
      } catch {}
    };

    clickSound(next === "light");
    setRipple((n) => n + 1);
    rot.set(next === "light" ? 16 : -16); // kick the string so it keeps swinging
    window.setTimeout(() => rot.set(0), 70);

    const rect = bulb.current?.getBoundingClientRect();
    const ox = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
    const oy = rect ? rect.top + rect.height * 0.62 : 120;
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!doc.startViewTransition || reduce) {
      apply();
      return;
    }
    /* the new theme spreads out from the bulb like light filling a room */
    const radius = Math.hypot(Math.max(ox, window.innerWidth - ox), Math.max(oy, window.innerHeight - oy));
    const vt = doc.startViewTransition(() => flushSync(apply));
    vt.ready
      .then(() =>
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${ox}px ${oy}px)`, `circle(${radius}px at ${ox}px ${oy}px)`] },
          { duration: 1100, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
        )
      )
      .catch(() => {});
  };

  const lit = theme === "light";

  return (
    <div className="cord" data-theme-state={theme}>
      <motion.div className="cord-swing" style={{ rotate: swing }}>
        <div className="cord-sway">
          <motion.span className="cord-line" style={{ height: lineH }} aria-hidden="true" />
          <motion.button
            ref={bulb}
            className="cord-bead"
            style={{ y: spring }}
            role="switch"
            aria-checked={lit}
            aria-label={lit ? "Light theme on. Switch to dark theme" : "Dark theme on. Switch to light theme"}
            onPan={(_, i) => {
              y.set(Math.min(80, Math.max(0, i.offset.y)));
              rot.set(Math.max(-14, Math.min(14, i.offset.x / 5)));
            }}
            onPanEnd={(_, i) => {
              if (i.offset.y > 34) toggle();
              y.set(0);
              rot.set(0);
            }}
            onTap={() => {
              y.set(16);
              window.setTimeout(() => y.set(0), 110);
              toggle();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggle();
              }
            }}
          >
            <span className="bulb-glow" aria-hidden="true" />
            {ripple > 0 && (
              <motion.span
                key={ripple}
                className="bulb-ripple"
                aria-hidden="true"
                initial={{ scale: 0.3, opacity: 0.9 }}
                animate={{ scale: 16, opacity: 0 }}
                transition={{ duration: 1.1, ease }}
              />
            )}
            <svg className="bulb" viewBox="0 0 28 40" width="28" height="40" aria-hidden="true">
              <rect className="bulb-cap" x="9" y="0" width="10" height="11" rx="2" />
              <path className="bulb-ridge" d="M9 3.5h10M9 7h10" />
              <path className="bulb-glass" d="M10 10v5.5a11 11 0 1 0 8 0V10z" />
              <path className="bulb-filament" d="M12 16v7l1 2 1-2 1 2 1-2v-7" />
            </svg>
            <span className="cord-hint mono" aria-hidden="true">{lit ? "Lights out" : "Let there be light"}</span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

/* ───────── Custom cursor ───────── */
function Cursor() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState("");
  const [hover, setHover] = useState(false);
  const x = useSpring(useMotionValue(-100), { stiffness: 500, damping: 40, mass: 0.4 });
  const y = useSpring(useMotionValue(-100), { stiffness: 500, damping: 40, mass: 0.4 });

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setEnabled(true);
    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement | null;
      const l = t?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
      setLabel(l);
      setHover(!!t?.closest("a,button,[role='button']"));
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [x, y]);

  useEffect(() => {
    setLabel("");
    setHover(false);
  }, [pathname]);

  if (!enabled) return null;
  return (
    <motion.div
      className={`cursor ${label ? "has-label" : ""} ${hover ? "is-hover" : ""}`}
      style={{ x, y }}
      aria-hidden="true"
    >
      <span>{label}</span>
    </motion.div>
  );
}

/* ───────── Header ───────── */
export function SiteChrome() {
  const pathname = usePathname();
  const [active, setActive] = useState("home");
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(v > 24);
    setHidden(v > 240 && v > prev && !open);
  });

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  /* active section tracking (home only) */
  useEffect(() => {
    if (pathname !== "/") {
      setActive(pathname.startsWith("/work") ? "work" : "");
      return;
    }
    const ids = navigation.map((n) => n.href.slice(1));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    const t = window.setTimeout(
      () => ids.forEach((id) => document.getElementById(id) && io.observe(document.getElementById(id)!)),
      900
    );
    return () => {
      window.clearTimeout(t);
      io.disconnect();
    };
  }, [pathname]);

  return (
    <>
      <header className={`site-header ${hidden ? "is-hidden" : ""} ${scrolled ? "is-scrolled" : ""}`}>
        <nav className="nav" aria-label="Main navigation">
          <NavLink href="/#home" className="nav-mark" aria-label="Home">
            SS
          </NavLink>
          <ul className="nav-links">
            {navigation.map((item) => {
              const id = item.href.slice(1);
              return (
                <li key={id}>
                  <NavLink
                    href={`/${item.href}`}
                    className={active === id ? "is-current" : ""}
                    aria-current={active === id ? "true" : undefined}
                  >
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
          <button
            className="menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <XIcon size={22} /> : <ListIcon size={22} />}
          </button>
        </nav>
      </header>

      <PullCord />
      <Cursor />

      <AnimatePresence>
        {open && (
          <motion.aside
            className="mobile-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease }}
            aria-label="Mobile navigation"
          >
            <ul>
              {navigation.map((item, i) => (
                <motion.li
                  key={item.label}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease }}
                >
                  <NavLink href={`/${item.href}`} onClick={() => setOpen(false)}>
                    <span className="mono">0{i + 1}</span>
                    {item.label}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            <p className="mono mobile-menu-foot">{person.email || person.location}</p>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

/* ───────── Footer ───────── */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-row">
        <p className="mono">
          © {new Date().getFullYear()} {person.name} · Designed and built by me.
        </p>
        <ul className="footer-links">
          <li><NavLink href="/resume">Resume</NavLink></li>
          <li><NavLink href={person.github}>GitHub</NavLink></li>
          <li><NavLink href={person.linkedin}>LinkedIn</NavLink></li>
          <li><NavLink href={person.codeforces}>Codeforces</NavLink></li>
          <li><NavLink href={person.leetcode}>LeetCode</NavLink></li>
          <li><NavLink href="/privacy">Privacy</NavLink></li>
          <li><NavLink href="/terms">Terms</NavLink></li>
        </ul>
        <NavLink href="/#home" className="to-top">
          Back to top <ArrowUpIcon weight="bold" />
        </NavLink>
      </div>
    </footer>
  );
}

export { ArrowUpRightIcon };
