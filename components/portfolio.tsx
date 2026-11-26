"use client";

import { useState } from "react";
import { About } from "./about";
import { CodingStatsSection } from "./coding-stats";
import { Contact } from "./contact";
import { Doors } from "./doors";
import { Hero } from "./hero";
import { Intro } from "./intro";
import { scrollToHash } from "./page-transition";
import { CategoryId } from "./portfolio-data";
import { Work } from "./work";

/** Home page: composes every section and wires the doors → portfolio filter. */
export function Portfolio() {
  const [filter, setFilter] = useState<CategoryId | "all">("all");
  /* the hero's entrance animation waits until the intro screen shatters */
  const [revealed, setRevealed] = useState(false);

  const seeWork = (c: CategoryId) => {
    setFilter(c);
    window.setTimeout(() => scrollToHash("work"), 60);
  };

  return (
    <main id="main">
      <Intro onReveal={() => setRevealed(true)} />
      {revealed ? <Hero /> : <section className="hero" id="home" aria-hidden="true" />}
      <About />
      <Doors onSeeWork={seeWork} />
      <Work filter={filter} setFilter={setFilter} />
      <CodingStatsSection />
      <Contact />
    </main>
  );
}
