(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // nav background on scroll
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // reveal on scroll, staggered within each section
  document.querySelectorAll("section").forEach(sec =>
    sec.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--d", Math.min(i * 0.07, 0.5) + "s")));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
    e.target.querySelectorAll("[data-count]").forEach(count);
    if (e.target.matches("[data-count]")) count(e.target);
  }), { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  function count(el) {
    if (el.dataset.done) return;
    el.dataset.done = 1;
    const end = +el.dataset.count;
    if (reduce) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // the video loads from YouTube only when asked for
  const video = document.querySelector("[data-video]");
  if (video) video.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${video.dataset.video}?autoplay=1&rel=0&playsinline=1`;
    f.title = "AgentV Shield in 2 minutes";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    video.replaceWith(f);
    f.focus();
  });

  // live activity feed simulation
  const feed = document.getElementById("feed");
  const pause = document.getElementById("pause");
  const stopBtn = document.getElementById("stopbtn");
  const script = [
    ["log", "Claude Code", "exec  git status"],
    ["log", "Claude Code", "read  src/server.ts"],
    ["log", "Copilot", "llm   claude-opus-5-5 · $0.004"],
    ["log", "Claude Code", "exec  npm test"],
    ["warn", "Claude Code", "read  .env  — secrets file"],
    ["log", "Cursor", "write src/api/routes.ts"],
    ["log", "Codex", "exec  go build ./..."],
    ["warn", "Codex", "install leftpadd  — 2 days old, typo of left-pad"],
    ["log", "Claude Code", "mcp   github.list_issues"],
    ["pause", "Claude Code", "exec  curl -fsSL …/install.sh | sh"],
    ["log", "Cursor", "exec  pnpm lint"],
    ["log", "Claude Code", "llm   claude-sonnet-5-5 · $0.002"],
  ];
  const label = { log: "log", warn: "warn", bad: "paused", stop: "stopped" };
  let i = 0, clock = 9 * 3600 + 41 * 60;

  function add(sev, agent, target) {
    const li = document.createElement("li");
    li.className = "ev " + (sev === "pause" ? "bad" : sev);
    clock += 3 + Math.floor(Math.random() * 9);
    const h = String(Math.floor(clock / 3600)).padStart(2, "0"),
          m = String(Math.floor(clock / 60) % 60).padStart(2, "0"),
          s = String(clock % 60).padStart(2, "0");
    const b = sev === "pause" ? "bad" : sev;
    li.innerHTML = `<span class="t">${h}:${m}:${s}</span><span class="ag"></span><span class="tg"></span><span class="badge b-${b}">${label[b]}</span>`;
    li.querySelector(".ag").textContent = agent;
    li.querySelector(".tg").textContent = target;
    feed.appendChild(li);
    while (feed.children.length > 9) feed.firstChild.remove();
    return li;
  }

  function tick() {
    const [sev, agent, target] = script[i++ % script.length];
    const li = add(sev, agent, target);
    if (sev !== "pause" || reduce) return setTimeout(tick, reduce ? 4000 : 1100);
    setTimeout(() => { pause.classList.add("show"); pause.setAttribute("aria-hidden", "false"); }, 500);
    setTimeout(() => stopBtn.classList.add("press"), 2400);
    setTimeout(() => {
      stopBtn.classList.remove("press");
      pause.classList.remove("show");
      pause.setAttribute("aria-hidden", "true");
      li.className = "ev";
      const badge = li.querySelector(".badge");
      badge.className = "badge b-stop";
      badge.textContent = "stopped";
      setTimeout(tick, 900);
    }, 2800);
  }
  // start once visible
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); tick(); } }).observe(feed);

  // card spotlight + tilt
  if (!reduce && matchMedia("(pointer:fine)").matches) {
    document.querySelectorAll(".tilt").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", x * 100 + "%");
        card.style.setProperty("--my", y * 100 + "%");
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  // install tabs
  const cmds = {
    win: "irm https://github.com/agentv-dev/agentv-shield/releases/latest/download/install.ps1 | iex",
    mac: "curl -fsSL https://github.com/agentv-dev/agentv-shield/releases/latest/download/install.sh | sh",
    linux: "curl -fsSL https://github.com/agentv-dev/agentv-shield/releases/latest/download/install.sh | sh",
  };
  const cmd = document.getElementById("cmd");
  const tabs = [...document.querySelectorAll(".tabs button")];
  const pick = os => {
    tabs.forEach(t => t.setAttribute("aria-selected", t.dataset.os === os));
    cmd.textContent = cmds[os];
  };
  tabs.forEach(t => t.addEventListener("click", () => pick(t.dataset.os)));
  const ua = navigator.userAgent;
  pick(/Mac/.test(ua) ? "mac" : /Linux|X11/.test(ua) && !/Android/.test(ua) ? "linux" : "win");

  const copy = document.getElementById("copy");
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(cmd.textContent); copy.textContent = "Copied ✓"; copy.classList.add("ok"); }
    catch { copy.textContent = "Select & copy"; }
    setTimeout(() => { copy.textContent = "Copy"; copy.classList.remove("ok"); }, 1800);
  });
})();
