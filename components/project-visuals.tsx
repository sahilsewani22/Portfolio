"use client";

import { useState } from "react";

/** Monitor mockup that frames a real screenshot. Falls back to a tinted placeholder if the image is missing. */
export function ProjectMonitor({
  src,
  label,
  position = "center top",
  accent = "#888",
}: {
  src: string;
  label: string;
  position?: string;
  accent?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="monitor">
      <div className="monitor-screen">
        <div className="monitor-glass" style={{ background: `linear-gradient(145deg, ${accent}55, #0b0b0b)` }}>
          {!failed && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="monitor-img"
              src={src}
              alt={`${label} — screenshot`}
              style={{ objectPosition: position }}
              loading="lazy"
              onError={() => setFailed(true)}
            />
          )}
        </div>
      </div>
      <div className="monitor-neck" />
      <div className="monitor-base" />
    </div>
  );
}
