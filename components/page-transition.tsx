"use client";

import {
  AnchorHTMLAttributes,
  MouseEvent,
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";

/**
 * Curtain-style page transitions.
 *  - first load: curtain lifts to reveal the page
 *  - navigation: curtain rises, route changes underneath, curtain lifts away
 * Same-page hash links never trigger the curtain — they smooth-scroll.
 */

type Phase = "intro" | "idle" | "cover" | "reveal";
type Ctx = { go: (href: string) => void };

const TransitionContext = createContext<Ctx>({ go: () => {} });
export const usePageTransition = () => useContext(TransitionContext);

const curtainEase = [0.76, 0, 0.24, 1] as const;

export function scrollToHash(id: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
  if (!id || id === "home") {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior, block: "start" });
}

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("intro");
  const pending = useRef(false);
  const lastPath = useRef(pathname);

  /* Intro: lift the curtain shortly after hydration */
  useEffect(() => {
    const t = window.setTimeout(() => setPhase("reveal"), 750);
    return () => window.clearTimeout(t);
  }, []);

  /* Route finished changing underneath the curtain → lift it */
  useEffect(() => {
    if (pathname !== lastPath.current) {
      lastPath.current = pathname;
      if (pending.current) {
        pending.current = false;
        const t = window.setTimeout(() => setPhase("reveal"), 180);
        return () => window.clearTimeout(t);
      }
    }
  }, [pathname]);

  const go = useCallback(
    (href: string) => {
      const target = href.split("#")[0] || "/";
      const hash = href.includes("#") ? href.split("#")[1] : "";

      // same page → just scroll
      if (target === pathname) {
        scrollToHash(hash);
        window.history.replaceState(null, "", hash ? `${target}#${hash}` : target);
        return;
      }
      if (pending.current) return;
      pending.current = true;
      setPhase("cover");
      window.setTimeout(() => router.push(href), 620);
      // safety net: never leave the curtain stuck
      window.setTimeout(() => {
        if (pending.current) {
          pending.current = false;
          setPhase("reveal");
        }
      }, 4000);
    },
    [pathname, router]
  );

  const y =
    phase === "cover" ? "0%" : phase === "reveal" ? "-100%" : phase === "intro" ? "0%" : "100%";
  const instant = phase === "idle" || phase === "intro";

  return (
    <TransitionContext.Provider value={{ go }}>
      {children}
      <motion.div
        className="curtain"
        aria-hidden="true"
        initial={{ y: "0%" }}
        animate={{ y }}
        transition={{ duration: instant ? 0 : phase === "cover" ? 0.62 : 0.85, ease: curtainEase }}
        onAnimationComplete={() => phase === "reveal" && setPhase("idle")}
      >
        <span className="curtain-mark">SS</span>
        <span className="curtain-line" />
      </motion.div>
    </TransitionContext.Provider>
  );
}

/**
 * One link component for the whole site.
 *  - "#id" / "/#id" → smooth scroll (or curtain + scroll when coming from another page)
 *  - "/path"       → curtain transition
 *  - everything else (mailto:, https:) → normal anchor
 */
export function NavLink({
  href,
  children,
  onClick,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) {
  const { go } = usePageTransition();
  const external = /^(https?:|mailto:|tel:)/.test(href);

  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || external) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    go(href.startsWith("#") ? `/${href}` : href);
  };

  return (
    <a
      href={href}
      onClick={handle}
      {...(external && /^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children}
    </a>
  );
}
