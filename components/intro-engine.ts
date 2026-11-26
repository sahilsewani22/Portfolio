/* eslint-disable */
// @ts-nocheck
/*
 * Cinematic intro engine (ported from jack-portfolio v12).
 * tap ring → boot log → "entering the Sahilverse" warp → static + ACCESS GRANTED decode → the screen SHATTERS
 * and the real portfolio is waiting underneath. Everything is synthesized (no audio files).
 * onReveal() fires the moment the screen shatters; onDone() when the overlay is fully gone.
 */
export function createIntro(root: HTMLElement, onReveal: () => void, onDone: () => void): () => void {
  const $ = (s: string) => root.querySelector(s) as HTMLElement;
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  let ac: AudioContext | undefined, master: GainNode, snd = false, skipped = false, started = false, warpOn = false, noiseOn = false, revealed = false, dead = false;
  const timers: number[] = [];
  const w = async (ms: number) => { await wait(ms); if (skipped) throw 0; };
  const reveal = () => { if (!revealed) { revealed = true; onReveal(); } };

  /* ---------- sound design ---------- */
  function initAudio() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.9;
    const comp = ac.createDynamicsCompressor(), dl = ac.createDelay(1), fb = ac.createGain(), wg = ac.createGain();
    dl.delayTime.value = 0.32; fb.gain.value = 0.4; wg.gain.value = 0.28;
    master.connect(comp); master.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wg); wg.connect(comp); comp.connect(ac.destination); ac.resume();
  }
  const env = (g, t, a, d, v) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  function tone(f, d = 0.1, type = "sine", v = 0.06, a = 0.005) {
    if (!snd) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f; env(g, t, a, d, v); o.connect(g).connect(master); o.start(t); o.stop(t + a + d + 0.05);
  }
  function nz(d) { const n = ac.sampleRate * d, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function whoosh(d = 1.4, v = 0.04, f1 = 300, f2 = 2500) {
    if (!snd) return; const t = ac.currentTime, s = nz(d), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = "bandpass"; f.Q.value = 0.7; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(g).connect(master); s.start(t);
  }
  const riser = (d = 2) => whoosh(d, 0.05, 200, 4000);
  const boom = () => whoosh(1, 0.05, 120, 900);
  function hum(d = 9) {
    if (!snd) return; const t = ac.currentTime, f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = "lowpass"; f.frequency.setValueAtTime(120, t); f.frequency.exponentialRampToValueAtTime(900, t + d); env(g, t, d * 0.6, d * 0.4, 0.06); f.connect(g).connect(master);
    [55, 55.6, 82.4].forEach((x) => { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = x; o.connect(f); o.start(t); o.stop(t + d + 0.1); });
  }
  const drop = () => {
    if (!snd) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(40, t + 1.2); env(g, t, 0.05, 1.2, 0.12); o.connect(g).connect(master); o.start(t); o.stop(t + 1.4);
  };
  function glitchTick() {
    if (!snd) return; tone(200 + Math.random() * 2000, 0.025, "square", 0.022);
    if (Math.random() < 0.3) { const t = ac.currentTime, s = nz(0.03), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = "highpass"; f.frequency.value = 4000; env(g, t, 0.002, 0.025, 0.05); s.connect(f).connect(g).connect(master); s.start(t); }
  }
  function glitchLock(i) {
    if (!snd) return; const t = ac.currentTime, s = nz(0.05), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = "bandpass"; f.frequency.value = 3000; env(g, t, 0.002, 0.04, 0.12); s.connect(f).connect(g).connect(master); s.start(t);
    tone(700 + i * 70, 0.07, "square", 0.04); tone(1400 + i * 70, 0.05, "square", 0.02);
  }
  function hiss(d) {
    if (!snd) return; const t = ac.currentTime, s = nz(d), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = "highpass"; f.frequency.value = 3500; g.gain.setValueAtTime(0.022, t); g.gain.setTargetAtTime(0.0001, t + d - 0.5, 0.15); s.connect(f).connect(g).connect(master); s.start(t);
  }
  const sparkle = (f) => { tone(f, 0.4, "sine", 0.07); tone(f * 2, 0.28, "triangle", 0.03); };
  const tick = () => tone(600 + ((Math.random() * 5) | 0) * 130, 0.05, "sine", 0.028);
  function endSound() {
    if (!ac || ac.state === "closed") return; snd = false; master.gain.setTargetAtTime(0, ac.currentTime, 0.45);
    $("#mute").style.display = "none"; $("#vol").style.display = "none"; setTimeout(() => { try { ac.close(); } catch (e) {} }, 3500);
  }

  const A = (el, k, o) => el.animate(k, { fill: "forwards", ...o });
  function teardown() {
    if (dead) return; dead = true;
    root.style.display = "none";
    document.documentElement.style.overflow = ""; document.body.style.overflow = "";
    timers.forEach((t) => clearTimeout(t));
    onDone();
  }
  function finish() {
    skipped = true; warpOn = noiseOn = false;
    if (ac && master) master.gain.setTargetAtTime(0, ac.currentTime, 0.05); snd = false; endSound();
    try { root.getAnimations({ subtree: true }).forEach((a) => a.cancel()); } catch (e) {}
    reveal(); teardown();
  }

  async function typeBoot(el, txt) {
    for (const c of txt) { el.insertBefore(document.createTextNode(c), el.querySelector(".cur")); tick(); await w(16 + Math.random() * 14); }
  }

  /* ---------- visuals ---------- */
  function warp() {
    const c = $("#warp") as HTMLCanvasElement, x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
    const cx = c.width / 2, cy = c.height / 2, S = [...Array(450)].map(() => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
    let sp = 0.004; warpOn = true; x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height);
    (function f() {
      if (!warpOn) return; x.fillStyle = "rgba(0,0,0,.32)"; x.fillRect(0, 0, c.width, c.height);
      S.forEach((s) => {
        const pz = s.z; s.z -= sp;
        if (s.z <= 0.01) { s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; s.z = 1; return; }
        const k = cx * 0.3, x0 = cx + s.x / pz * k, y0 = cy + s.y / pz * k, x1 = cx + s.x / s.z * k, y1 = cy + s.y / s.z * k;
        x.strokeStyle = "rgba(" + (s.x > 0.7 ? "240,215,140" : "255,255,255") + "," + Math.min(1, 1.2 - s.z) + ")";
        x.lineWidth = 0.6 + (1 - s.z) * 2.2; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
      });
      requestAnimationFrame(f);
    })();
    return (v) => (sp = v);
  }
  function noiseLoop() {
    const c = $("#noise") as HTMLCanvasElement, x = c.getContext("2d"); noiseOn = true;
    (function f() {
      if (!noiseOn) return; const d = x.createImageData(160, 90);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0); requestAnimationFrame(f);
    })();
  }
  function openLock() {
    const lk = $("#lock"), sh = $("#shk"); lk.style.setProperty("--c", "var(--acc)");
    sh.style.transition = "transform .4s cubic-bezier(.3,1.5,.5,1)"; sh.style.transform = "translateY(-10px) rotate(-30deg)";
    tone(1800, 0.03, "square", 0.035); setTimeout(() => tone(1150, 0.06, "square", 0.03), 70);
  }
  async function decode() {
    const T = "ACCESS GRANTED", el = $("#dec"), lk = $("#lock"), cs = "█▓▒░#@$%&*+=?/<>01", lock = [...T].map((_, i) => i * 150 + 1100), t0 = performance.now(), endT = lock[lock.length - 1] + 60;
    let last = -1, step = 0, opened = false;
    await new Promise((res) => {
      (function f() {
        if (skipped) return res(null);
        const t = performance.now() - t0; let out = "", done = true;
        [...T].forEach((c, i) => {
          if (c === " ") out += " ";
          else if (t >= lock[i]) { out += c; if (last < i) { last = i; glitchLock(i); } }
          else { out += cs[(Math.random() * cs.length) | 0]; done = false; }
        });
        el.textContent = out; if (!opened && last >= T.length - 2) { opened = true; openLock(); }
        const pr = Math.min(1, t / endT), k = Math.floor(pr * 10);
        $("#pbf").style.width = pr * 100 + "%"; $("#pct").textContent = Math.round(pr * 100) + "%"; if (k > step) { step = k; tone(420 + k * 70, 0.06, "square", 0.02); }
        if (!done) glitchTick();
        el.style.transform = Math.random() < 0.25 ? "translateX(" + (Math.random() * 24 - 12) + "px)" : "none";
        if (!opened) lk.style.transform = Math.random() < 0.3 ? "translate(" + (Math.random() * 6 - 3) + "px," + (Math.random() * 4 - 2) + "px)" : "none";
        if (done) { $("#pbf").style.width = "100%"; $("#pct").textContent = "100%"; res(null); } else setTimeout(f, 45);
      })();
    });
  }
  /* the screen is cut into shards that fly apart — the real site is already waiting behind them */
  function shatter() {
    const C = 7, R = 5, P = [], nzc = $("#noise") as HTMLCanvasElement, cv = document.createElement("canvas");
    cv.width = 160; cv.height = 90; const cx = cv.getContext("2d"); cx.fillStyle = "#050505"; cx.fillRect(0, 0, 160, 90); cx.globalAlpha = 0.55; cx.drawImage(nzc, 0, 0);
    const url = cv.toDataURL(), src = $("#decl"), shards = [];
    for (let r = 0; r <= R; r++) { P[r] = []; for (let c = 0; c <= C; c++) { let x = c / C * 100, y = r / R * 100; if (c > 0 && c < C) x += (Math.random() - 0.5) * 9; if (r > 0 && r < R) y += (Math.random() - 0.5) * 12; P[r][c] = [x, y]; } }
    const tris = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const a = P[r][c], b = P[r][c + 1], d = P[r + 1][c], e = P[r + 1][c + 1]; Math.random() < 0.5 ? tris.push([a, b, e], [a, e, d]) : tris.push([a, b, d], [b, e, d]); }
    tris.forEach((t) => {
      const sh = document.createElement("div"); sh.className = "shard";
      sh.style.clipPath = "polygon(" + t.map((q) => q[0] + "% " + q[1] + "%").join(",") + ")";
      sh.style.background = "url(" + url + ") center/100% 100%"; sh.appendChild(src.cloneNode(true)); $("#intro").appendChild(sh);
      const mx = (t[0][0] + t[1][0] + t[2][0]) / 3 - 50, my = (t[0][1] + t[1][1] + t[2][1]) / 3 - 50, dist = Math.hypot(mx, my * 0.7);
      A(sh, [{ transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1 }, { transform: "translate(" + mx * (0.5 + Math.random() * 0.9) + "vw," + (my * (0.5 + Math.random() * 0.9) + 30 + Math.random() * 40) + "vh) rotate(" + (Math.random() - 0.5) * 120 + "deg) scale(.6)", opacity: 0 }], { duration: 1000 + Math.random() * 400, delay: dist * 7, easing: "cubic-bezier(.4,0,.9,.6)" });
      shards.push(sh);
    });
    /* the black screen is gone, only the shards remain — the site shows through the gaps */
    $("#intro").style.background = "transparent"; root.style.background = "transparent";
    $("#noise").classList.remove("on"); $("#decl").classList.remove("on"); noiseOn = false;
    timers.push(window.setTimeout(() => shards.forEach((x) => x.remove()), 2300));
    if (snd) {
      const t = ac.currentTime, n = nz(0.9), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = "highpass"; f.frequency.value = 2200; env(g, t, 0.003, 0.8, 0.07); n.connect(f).connect(g).connect(master); n.start(t);
      for (let k = 0; k < 9; k++) setTimeout(() => tone(2200 + Math.random() * 3800, 0.12 + Math.random() * 0.15, "sine", 0.025 + Math.random() * 0.02, 0.002), k * 45 + Math.random() * 60);
    }
  }

  /* ---------- the show ---------- */
  async function run() {
    try {
      $("#gate").classList.remove("on"); $("#gate").style.display = "none"; $("#skip").style.display = "block"; $("#mute").style.display = "block"; $("#vol").style.display = "block";
      const bt = $("#boot"); bt.classList.add("on"); bt.innerHTML = '<div><span class="cur"></span></div>';
      const lines = ["SAHIL OS v1.0 — booting…", "[ OK ] Mounted /dev/creativity", "[ OK ] Loaded React, Tailwind, Git", "[ OK ] Linked Figma → code", "[ OK ] Reached target: Frontend Developer"];
      for (let i = 0; i < lines.length; i++) {
        const d = bt.lastElementChild, cur = d.querySelector(".cur");
        if (lines[i].startsWith("[ OK ]")) { const sp = document.createElement("span"); sp.className = "ok"; sp.textContent = "[ OK ]"; d.insertBefore(sp, cur); sparkle(1175); await typeBoot(d, lines[i].slice(6)); }
        else await typeBoot(d, lines[i]);
        if (i < lines.length - 1) { cur.remove(); const n = document.createElement("div"); n.innerHTML = '<span class="cur"></span>'; bt.appendChild(n); }
        await w(200);
      }
      await w(600); bt.classList.remove("on");
      /* entering the Sahilverse */
      const en = $("#enter"); en.classList.add("on"); hum(6.5);
      for (const c of "ENTERING THE SAHILVERSE") { en.textContent += c; tone(110 + Math.random() * 30, 0.12, "square", 0.02); await w(70); }
      await w(500);
      const sl = $("#slit"); sl.style.display = "block"; riser(1.5);
      await A(sl, [{ width: "0px" }, { width: "70vw" }], { duration: 650, easing: "ease-in" }).finished; if (skipped) throw 0;
      $("#warp").classList.add("on"); const setSp = warp();
      await A(sl, [{ width: "70vw", height: "2px" }, { width: "140vw", height: "140vh" }], { duration: 750, easing: "cubic-bezier(.6,0,.9,.4)" }).finished; if (skipped) throw 0;
      en.classList.remove("on"); sl.style.display = "none"; boom();
      A($("#flash"), [{ opacity: 1 }, { opacity: 0 }], { duration: 1000, easing: "ease-out" }); riser(2.6);
      for (let t = 0; t <= 2600; t += 40) { setSp(0.004 + Math.pow(t / 2600, 2) * 0.1); await w(40); }
      warpOn = false; $("#warp").classList.remove("on");
      /* static + glitch decode */
      $("#noise").classList.add("on"); noiseLoop(); hiss(5); await w(450);
      $("#decl").classList.add("on"); await decode();
      tone(990, 0.18, "sine", 0.05); tone(1318.5, 0.35, "sine", 0.035);
      A($("#pbf"), [{ filter: "brightness(1)" }, { filter: "brightness(2.4)" }, { filter: "brightness(1)" }], { duration: 500 });
      $("#dec").style.transform = "none"; $("#lock").style.transform = "none";
      await w(450);
      /* the screen breaks → the portfolio comes up */
      shatter(); reveal(); drop();
      A($("#flash"), [{ opacity: 0.5 }, { opacity: 0 }], { duration: 300 });
      $("#skip").style.display = "none";
      await w(2300); endSound(); teardown();
    } catch (e) { if (!skipped) { console.error(e); finish(); } }
  }
  function start() { if (started) return; started = true; snd = true; if (!ac) initAudio(); run(); }

  /* tap-to-enter ring */
  const hold = $("#hold"), ring = $("#ring"), hl = $("#hl"), D = 2400; let busy = false;
  const set = (v) => { ring.style.strokeDashoffset = 339.3 * (1 - v); hl.textContent = String(Math.round(v * 100)).padStart(3, "0"); };
  function go() {
    if (busy || started || dead || skipped) return; busy = true; if (!ac) { initAudio(); snd = true; } hold.classList.add("run");
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = 110; g.gain.value = 0.0001; o.connect(g).connect(master); o.start(t);
    const t0 = performance.now();
    (function f() {
      if (dead) { try { o.stop(); } catch (e) {} return; }
      const v = Math.min(1, (performance.now() - t0) / D), e = v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; set(e);
      o.frequency.setTargetAtTime(110 + e * 330, ac.currentTime, 0.05); g.gain.setTargetAtTime(0.0001 + e * 0.07, ac.currentTime, 0.05);
      if (v >= 1) { hl.textContent = "ENTER"; const n = ac.currentTime; g.gain.setTargetAtTime(0.0001, n, 0.08); o.stop(n + 0.6); start(); return; }
      requestAnimationFrame(f);
    })();
  }
  const onKey = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
  const onDown = (e: Event) => { e.preventDefault(); go(); };
  hold.addEventListener("pointerdown", onDown);
  addEventListener("keydown", onKey);
  /* drifting stars on the first screen */
  const c = $("#gstars") as HTMLCanvasElement, x = c.getContext("2d"); let W, H, Pp = [];
  const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight; Pp = [...Array(110)].map(() => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + 0.3, v: Math.random() * 0.25 + 0.05 })); };
  rs(); addEventListener("resize", rs);
  (function f() { if (started || dead) return; x.clearRect(0, 0, W, H); Pp.forEach((q) => { q.y -= q.v; if (q.y < 0) { q.y = H; q.x = Math.random() * W; } x.fillStyle = "rgba(255,255,255," + (0.25 + q.r * 0.2) + ")"; x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.fill(); }); requestAnimationFrame(f); })();

  $("#skip").onclick = finish;
  $("#mute").onclick = () => { if (!ac || ac.state === "closed") return; snd = !snd; master.gain.setTargetAtTime(snd ? $("#vol").value / 100 : 0, ac.currentTime, 0.05); $("#mute").textContent = "SOUND: " + (snd ? "ON" : "OFF"); };
  $("#vol").oninput = () => { if (ac && ac.state !== "closed" && snd) master.gain.setTargetAtTime($("#vol").value / 100, ac.currentTime, 0.05); };

  document.documentElement.style.overflow = "hidden"; document.body.style.overflow = "hidden";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) finish();

  return () => { skipped = true; dead = true; hold.removeEventListener("pointerdown", onDown); warpOn = noiseOn = false; removeEventListener("keydown", onKey); removeEventListener("resize", rs); try { if (ac && ac.state !== "closed") ac.close(); } catch (e) {} document.documentElement.style.overflow = ""; document.body.style.overflow = ""; };
}
