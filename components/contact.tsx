"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { NavLink } from "./page-transition";
import { MaskLine, PillButton, Reveal, SectionLabel, ease } from "./ui";
import { person } from "./portfolio-data";

const socials = [
  { name: "GitHub", href: person.github },
  { name: "LinkedIn", href: person.linkedin },
  { name: "Codeforces", href: person.codeforces },
  { name: "LeetCode", href: person.leetcode },
];

const hasEmail = person.email.trim().length > 0;

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [state, setState] = useState<{ error?: string; ok?: string }>({});

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
    } catch {
      const t = document.createElement("textarea");
      t.value = person.email;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setState({ error: "Please tell me your name." });
    if (!/^\S+@\S+\.\S+$/.test(email)) return setState({ error: "Please enter a valid email address." });
    if (msg.trim().length < 12) return setState({ error: "Add a little more to your message." });
    const subject = encodeURIComponent(`Hello from ${name.trim()}`);
    const body = encodeURIComponent(`${msg.trim()}\n\n— ${name.trim()} (${email.trim()})`);
    window.location.href = `mailto:${person.email}?subject=${subject}&body=${body}`;
    setState({ ok: "Opening your email app — your message is ready to send." });
  };

  return (
    <section className="section contact" id="contact">
      <div className="wrap">
        <Reveal><SectionLabel index="04 — ">Contact</SectionLabel></Reveal>
        <h2 className="display contact-title">
          <MaskLine>Let&apos;s build</MaskLine>
          <MaskLine delay={0.1} className="dim">something together.</MaskLine>
        </h2>

        <Reveal className="contact-cta">
          <p>
            I&apos;m open to internships, hackathon teams and open-source work. If you&apos;re building something,
            or just want to talk tech, drop me a message.
          </p>
          <div className="hero-actions">
            <PillButton href={hasEmail ? `mailto:${person.email}?subject=Hello%20Sahil` : person.linkedin}>
              {hasEmail ? "Say hello" : "Message on LinkedIn"}
            </PillButton>
            <NavLink href="/#work" className="text-link">See my projects</NavLink>
          </div>
        </Reveal>

        <div className="contact-grid">
          <Reveal>
            {hasEmail && (
              <>
            <p className="mono h-mono">Email</p>
            <div className="email-row">
              <a className="email" href={`mailto:${person.email}`} data-cursor="Write">{person.email}</a>
              <button className="copy-btn" onClick={copy} aria-label="Copy email address">
                {copied ? <CheckIcon weight="bold" /> : <CopyIcon />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
              </>
            )}
            <p className="mono h-mono" style={hasEmail ? { marginTop: "2.4rem" } : undefined}>Find me online</p>
            <ul className="socials">
              {socials.map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.name}
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          {hasEmail && (
          <Reveal delay={0.1}>
            <form className="form" onSubmit={submit} noValidate>
              <label>
                <span className="mono">Your name</span>
                <input value={name} onChange={(e) => { setName(e.target.value); setState({}); }} placeholder="Jane Cooper" autoComplete="name" />
              </label>
              <label>
                <span className="mono">Email</span>
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setState({}); }} placeholder="you@company.com" autoComplete="email" />
              </label>
              <label>
                <span className="mono">Message</span>
                <textarea rows={4} value={msg} onChange={(e) => { setMsg(e.target.value); setState({}); }} placeholder="What would you like to talk about?" />
              </label>
              <AnimatePresence mode="wait">
                {(state.error || state.ok) && (
                  <motion.p
                    key={state.error ?? state.ok}
                    className={`form-msg ${state.error ? "err" : "ok"}`}
                    role={state.error ? "alert" : "status"}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ ease }}
                  >
                    {state.error ?? state.ok}
                  </motion.p>
                )}
              </AnimatePresence>
              <PillButton type="submit" variant="light">Send message</PillButton>
            </form>
          </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
