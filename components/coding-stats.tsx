"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowClockwiseIcon, ArrowUpRightIcon } from "@phosphor-icons/react";
import { MaskLine, Reveal, SectionLabel, ease } from "./ui";
import type { CodingStats } from "./coding-types";
import { codingOn } from "./portfolio-data";

type CF = Extract<CodingStats["codeforces"], { status: "ok" }>["data"];
type LC = Extract<CodingStats["leetcode"], { status: "ok" }>["data"];

const POLL_MS = 90_000;

/* ── helpers ── */
export const cfColor = (r: number | null) =>
  r == null ? "#8a8f98" : r < 1200 ? "#9aa0a6" : r < 1400 ? "#4fbf6b" : r < 1600 ? "#2fc6b8" : r < 1900 ? "#5b8cff" : r < 2100 ? "#c06bff" : r < 2400 ? "#ffa02e" : "#ff5a5a";

export const ago = (t: number, now: number) => {
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 48) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
};

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const shown = useRef(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const from = shown.current;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1200);
      const v = Math.round(from + (value - from) * (1 - Math.pow(1 - p, 4)));
      shown.current = v;
      setN(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);
  return <span ref={ref}>{n.toLocaleString("en-IN")}</span>;
}

function Sparkline({ points, color }: { points: number[]; color: string }) {
  if (points.length < 2) return <p className="cs-empty mono">Rating graph appears after your first rated contest</p>;
  const w = 320, h = 84, pad = 6;
  const min = Math.min(...points), max = Math.max(...points);
  const span = Math.max(1, max - min);
  const xy = points.map((p, i) => [pad + (i / (points.length - 1)) * (w - pad * 2), h - pad - ((p - min) / span) * (h - pad * 2)]);
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const last = xy[xy.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="cs-spark" role="img" aria-label="Codeforces rating over recent contests">
      <defs>
        <linearGradient id="cs-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.35" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${w - pad} ${h} L${pad} ${h} Z`} fill="url(#cs-fill)" />
      <motion.path d={d} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease }} />
      <circle cx={last[0]} cy={last[1]} r="4" fill={color} />
      <circle cx={last[0]} cy={last[1]} r="9" fill={color} opacity="0.25" className="cs-pulse" />
    </svg>
  );
}

function Ring({ s, t }: { s: LC["solved"]; t: LC["totals"] }) {
  const R = 52, C = 2 * Math.PI * R;
  const segs = [
    { k: "Easy", v: s.easy, c: "#3ecf8e" },
    { k: "Medium", v: s.medium, c: "#ffb84d" },
    { k: "Hard", v: s.hard, c: "#ff5f6d" },
  ];
  const total = Math.max(1, s.easy + s.medium + s.hard);
  let off = 0;
  return (
    <div className="cs-ring">
      <svg viewBox="0 0 130 130" aria-hidden="true">
        <circle cx="65" cy="65" r={R} fill="none" stroke="var(--line)" strokeWidth="9" />
        {segs.map((g) => {
          const len = (g.v / total) * C;
          const el = (
            <motion.circle key={g.k} cx="65" cy="65" r={R} fill="none" stroke={g.c} strokeWidth="9" strokeLinecap="butt"
              strokeDasharray={`${Math.max(0, len - 3)} ${C}`} strokeDashoffset={-off} transform="rotate(-90 65 65)"
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 }} />
          );
          off += len;
          return el;
        })}
      </svg>
      <div className="cs-ring-mid">
        <b><CountUp value={s.all} /></b>
        <span className="mono">of {t.all.toLocaleString("en-IN")}</span>
      </div>
    </div>
  );
}

function Heat({ cal }: { cal: Record<string, number> }) {
  const cells = useMemo(() => {
    const day = 86400;
    const today = Math.floor(Date.now() / 1000 / day) * day;
    const byDay: Record<number, number> = {};
    Object.entries(cal).forEach(([ts, n]) => (byDay[Math.floor(Number(ts) / day) * day] = n));
    const weeks = 22;
    const start = today - (weeks * 7 - 1) * day;
    return Array.from({ length: weeks * 7 }, (_, i) => byDay[start + i * day] ?? 0);
  }, [cal]);
  return (
    <div className="cs-heat" role="img" aria-label="LeetCode submissions over the last 22 weeks">
      {cells.map((n, i) => (
        <i key={i} data-l={n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 7 ? 3 : 4} />
      ))}
    </div>
  );
}

function Recent({ items, now }: { items: { name: string; at: number; url: string; rating?: number | null }[]; now: number }) {
  if (!items.length) return <p className="cs-empty mono">No accepted solutions yet</p>;
  return (
    <ul className="cs-recent">
      {items.map((r) => (
        <li key={r.url + r.at}>
          <a href={r.url} target="_blank" rel="noopener noreferrer">
            <span>{r.name}</span>
            {r.rating ? <em className="mono">{r.rating}</em> : null}
            <time className="mono">{ago(r.at, now)}</time>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Empty({ name, text }: { name: string; text: string }) {
  return (
    <div className="cs-card cs-card-empty">
      <h4>{name}</h4>
      <p>{text}</p>
    </div>
  );
}

function CodeforcesCard({ d, now }: { d: CF; now: number }) {
  const col = cfColor(d.rating);
  return (
    <motion.article className="cs-card" style={{ ["--cs" as string]: col }}
      initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease }}>
      <header className="cs-head">
        <div>
          <h4>Codeforces</h4>
          <a className="cs-handle mono" href={d.profileUrl} target="_blank" rel="noopener noreferrer">@{d.handle} <ArrowUpRightIcon weight="bold" /></a>
        </div>
        <span className="cs-rank">{d.rank ?? "unrated"}</span>
      </header>
      <div className="cs-big">
        <div>
          <b style={{ color: col }}>{d.rating != null ? <CountUp value={d.rating} /> : "—"}</b>
          <span className="mono">Rating</span>
        </div>
        <div>
          <b><CountUp value={d.solved} /></b>
          <span className="mono">Solved</span>
        </div>
        <div>
          <b>{d.maxRating != null ? d.maxRating : "—"}</b>
          <span className="mono">Peak{d.maxRank ? ` · ${d.maxRank}` : ""}</span>
        </div>
      </div>
      <Sparkline points={d.history} color={col} />
      <h5 className="mono">Recently solved</h5>
      <Recent items={d.recent} now={now} />
    </motion.article>
  );
}

function LeetCodeCard({ d, now }: { d: LC; now: number }) {
  const bars = [
    { k: "Easy", v: d.solved.easy, t: d.totals.easy, c: "#3ecf8e" },
    { k: "Medium", v: d.solved.medium, t: d.totals.medium, c: "#ffb84d" },
    { k: "Hard", v: d.solved.hard, t: d.totals.hard, c: "#ff5f6d" },
  ];
  return (
    <motion.article className="cs-card" style={{ ["--cs" as string]: "#ffa116" }}
      initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, delay: 0.1, ease }}>
      <header className="cs-head">
        <div>
          <h4>LeetCode</h4>
          <a className="cs-handle mono" href={d.profileUrl} target="_blank" rel="noopener noreferrer">@{d.username} <ArrowUpRightIcon weight="bold" /></a>
        </div>
        {d.contestRating ? <span className="cs-rank">Contest {d.contestRating}</span> : null}
      </header>
      <div className="cs-lc">
        <Ring s={d.solved} t={d.totals} />
        <ul className="cs-bars">
          {bars.map((b) => (
            <li key={b.k}>
              <span>{b.k}</span>
              <div><motion.i style={{ background: b.c }} initial={{ width: 0 }} whileInView={{ width: `${(b.v / Math.max(1, Math.max(d.solved.easy, d.solved.medium, d.solved.hard))) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease }} /></div>
              <b>{b.v}</b>
            </li>
          ))}
        </ul>
      </div>
      <div className="cs-mini">
        <span><b>{d.streak}</b> <em className="mono">day streak</em></span>
        <span><b>{d.activeDays}</b> <em className="mono">active days</em></span>
        {d.ranking ? <span><b>#{d.ranking.toLocaleString("en-IN")}</b> <em className="mono">global rank</em></span> : null}
      </div>
      <Heat cal={d.calendar} />
      <h5 className="mono">Recently solved</h5>
      <Recent items={d.recent} now={now} />
    </motion.article>
  );
}

export function CodingStatsSection() {
  return codingOn ? <CodingInner /> : null;
}

export function useCodingStats() {
  const [data, setData] = useState<CodingStats | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/coding-stats", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setData(await res.json());
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
      setNow(Date.now());
    }
  }, []);

  /* load now, poll, and refresh the moment you come back from solving a problem on another tab */
  useEffect(() => {
    load();
    const poll = window.setInterval(load, POLL_MS);
    const tick = window.setInterval(() => setNow(Date.now()), 15_000);
    const vis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("focus", vis);
    return () => {
      window.clearInterval(poll);
      window.clearInterval(tick);
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("focus", vis);
    };
  }, [load]);

  return { data, failed, busy, now, load };
}

function CodingInner() {
  const { data, failed, busy, now, load } = useCodingStats();

  const cf = data?.codeforces;
  const lc = data?.leetcode;
  const anyLive = cf?.status === "ok" || lc?.status === "ok";

  return (
    <section className="section coding" id="coding" aria-labelledby="coding-title">
      <div className="wrap">
        <Reveal>
          <SectionLabel>Live from the arena</SectionLabel>
        </Reveal>
        <h2 id="coding-title" className="display">
          <MaskLine>Problems solved,</MaskLine>
          <MaskLine delay={0.1}>updated live<span className="accent">.</span></MaskLine>
        </h2>
        <Reveal>
          <div className="cs-bar">
            <p className="doors-sub">Solve a problem on Codeforces or LeetCode and it shows up here within a minute.</p>
            <button className={`cs-live ${busy ? "is-busy" : ""}`} onClick={load} aria-label="Refresh coding stats">
              <i aria-hidden="true" className={anyLive ? "on" : ""} />
              <span className="mono">{anyLive && data ? `Live · synced ${ago(data.updatedAt, now)}` : failed ? "Offline · retry" : "Connecting"}</span>
              <ArrowClockwiseIcon weight="bold" />
            </button>
          </div>
        </Reveal>

        {data?.demo && (
          <p className="cs-demo mono">Sample data for preview only · add your handles in components/portfolio-data.ts to go live</p>
        )}
        <div className="cs-grid">
          {!data ? (
            <>
              <div className="cs-card cs-skel" aria-hidden="true" />
              <div className="cs-card cs-skel" aria-hidden="true" />
            </>
          ) : (
            <>
              {cf?.status === "ok" ? <CodeforcesCard d={cf.data} now={now} /> : cf?.status === "error" ? <Empty name="Codeforces" text={`Couldn’t load right now (${cf.message}). It retries automatically.`} /> : null}
              {lc?.status === "ok" ? <LeetCodeCard d={lc.data} now={now} /> : lc?.status === "error" ? <Empty name="LeetCode" text={`Couldn’t load right now (${lc.message}). It retries automatically.`} /> : null}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
