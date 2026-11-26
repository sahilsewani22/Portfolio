"use client";

import { useEffect, useRef, useState } from "react";
import { createIntro } from "./intro-engine";

/* plays once per visit (a full page load); client-side navigation back to home won't replay it */
let played = false;

export function Intro({ onReveal }: { onReveal: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(played);

  useEffect(() => {
    if (played) {
      onReveal();
      return;
    }
    const el = root.current;
    if (!el) return;
    const stop = createIntro(
      el,
      () => onReveal(),
      () => { played = true; setGone(true); }
    );
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;

  return (
    <div id="intro-root" ref={root}>
      <div id="intro">
        <div className="layer on" id="gate">
          <canvas id="gstars" />
          <div className="gtop"><span>PORTFOLIO &mdash; 2026</span><span>ENTER THE EXPERIENCE</span></div>
          <div id="hold" role="button" tabIndex={0} aria-label="Tap to enter the portfolio">
            <svg viewBox="0 0 120 120"><circle className="r0" cx="60" cy="60" r="54" /><circle className="r1" id="ring" cx="60" cy="60" r="54" /></svg>
            <span id="hl">TAP</span>
          </div>
          <small>Tap to enter &middot; headphones recommended</small>
        </div>
        <div className="layer" id="boot" />
        <div className="layer" id="enter" />
        <canvas className="cv" id="warp" />
        <canvas className="cv" id="noise" width={160} height={90} />
        <div className="layer" id="decl">
          <svg id="lock" viewBox="0 0 64 76" aria-hidden="true"><path id="shk" d="M20 34V22a12 12 0 0 1 24 0v12" /><rect className="b" x="8" y="32" width="48" height="40" rx="8" /><circle cx="32" cy="48" r="5" fill="#050505" /><rect x="30" y="50" width="4" height="12" rx="2" fill="#050505" /></svg>
          <div id="dec" />
          <div id="pb"><i id="pbf" /></div>
          <div id="pct">0%</div>
        </div>
        <div id="slit" />
        <div id="flash" />
      </div>
      <button id="mute" type="button">SOUND: ON</button>
      <input type="range" id="vol" min={0} max={100} defaultValue={90} aria-label="Volume" />
      <button id="skip" type="button">Skip intro</button>
    </div>
  );
}
