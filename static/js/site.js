// Project page behaviour: synced teaser, before/after video sliders, and the filterable clip gallery.
// Clip metadata comes from static/videos/clips.js (window.CLIPS), written by the video script.
(function () {
  const CLIPS = window.CLIPS || {};
  const src = (id) => `static/videos/${id}.mp4`;
  const poster = (id) => `static/videos/${id}.jpg`;

  // Play several videos from the start together, then keep them within 0.08 s of the first.
  function playTogether(videos) {
    videos.forEach((v) => { v.currentTime = 0; v.play().catch(() => {}); });
    const lead = videos[0];
    const keep = () => videos.slice(1).forEach((v) => {
      if (Math.abs(v.currentTime - lead.currentTime) > 0.08) v.currentTime = lead.currentTime;
    });
    lead.addEventListener("timeupdate", keep);
  }
  document.querySelectorAll(".play").forEach((b) => b.addEventListener("click", () => {
    playTogether([...document.querySelectorAll(`${b.dataset.target} video`)]);
  }));

  // Before/after sliders: two synced videos; the right one is clipped to the right of the divider.
  document.querySelectorAll(".cmp").forEach((box) => {
    const left = document.createElement("video");
    const right = document.createElement("video");
    for (const [v, id] of [[left, box.dataset.left], [right, box.dataset.right]]) {
      Object.assign(v, { muted: true, playsInline: true, loop: true, preload: "metadata", src: src(id), poster: poster(id) });
    }
    right.className = "top";
    const bar = document.createElement("div"); bar.className = "bar";
    const knob = document.createElement("div"); knob.className = "knob"; knob.textContent = "↔";
    const ll = document.createElement("span"); ll.className = "lab l"; ll.textContent = box.dataset.leftLabel;
    const rl = document.createElement("span"); rl.className = "lab r"; rl.textContent = box.dataset.rightLabel;
    const ctrl = document.createElement("button"); ctrl.className = "ctrl"; ctrl.textContent = "▶ play";
    box.append(left, right, bar, knob, ll, rl, ctrl);
    box.setAttribute("role", "slider"); box.setAttribute("tabindex", "0");
    box.setAttribute("aria-label", `${box.dataset.leftLabel} versus ${box.dataset.rightLabel}`);
    let pos = 50;
    const set = (p) => {
      pos = Math.max(0, Math.min(100, p));
      right.style.clipPath = `inset(0 0 0 ${pos}%)`;
      bar.style.left = knob.style.left = `${pos}%`;
      box.setAttribute("aria-valuenow", Math.round(pos));
    };
    const fromEvent = (e) => {
      const r = box.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    let dragging = false;
    box.addEventListener("pointerdown", (e) => { if (e.target === ctrl) return; dragging = true; box.setPointerCapture(e.pointerId); fromEvent(e); });
    box.addEventListener("pointermove", (e) => dragging && fromEvent(e));
    box.addEventListener("pointerup", () => { dragging = false; });
    box.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") set(pos - 5);
      if (e.key === "ArrowRight") set(pos + 5);
    });
    let playing = false;
    ctrl.addEventListener("click", () => {
      if (playing) { left.pause(); right.pause(); ctrl.textContent = "▶ play"; }
      else { playTogether([left, right]); ctrl.textContent = "❚❚ pause"; }
      playing = !playing;
    });
    set(50);
  });

  // Gallery cards, built from the clip index.
  function card(id, c) {
    const el = document.createElement("article");
    el.className = "clip";
    el.dataset.category = c.category || "";
    const o = c.outcome || {};
    const badges = [
      o.collision ? `<span class="badge bad">collision${o.first_contact ? " · " + shortBody(o.first_contact.pair) : ""}</span>` : `<span class="badge good">no contact</span>`,
      o.success ? `<span class="badge good">task done</span>` : `<span class="badge">task not done</span>`,
      ...(c.tags || []).map((t) => `<span class="badge">${t}</span>`),
    ].join("");
    el.innerHTML = `<video muted playsinline loop controls preload="none" poster="${poster(id)}" src="${src(id)}"></video>
      <div class="body"><h3>${c.title}</h3><p>${c.caption}</p><div class="badges">${badges}</div></div>`;
    return el;
  }
  function shortBody(pair) {
    const name = (pair || "").split(":")[1] || "";
    return name.replace("robot0_", "").replace("gripper0_", "").replace("_main", "").replace(/_/g, " ");
  }
  const gallery = document.getElementById("gallery");
  const wins = document.getElementById("wins");
  const failures = Object.entries(CLIPS).filter(([, c]) => c.kind === "failure");
  failures.forEach(([id, c]) => gallery.appendChild(card(id, c)));
  Object.entries(CLIPS).filter(([, c]) => c.kind === "success").forEach(([id, c]) => wins.appendChild(card(id, c)));

  // Filter chips, one per tag used by a failure clip.
  const chips = document.getElementById("chips");
  const ORDER = ["Wrong state", "Late views", "Specification gap", "Stalls", "Coasting", "Mode switch", "Breadth", "Two policies", "No filter"];
  const present = new Set(failures.map(([, c]) => c.category));
  const tags = ["all", ...ORDER.filter((t) => present.has(t))];
  tags.forEach((t) => {
    const b = document.createElement("button");
    b.className = "chip"; b.textContent = t; b.setAttribute("aria-pressed", t === "all");
    b.addEventListener("click", () => {
      chips.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", x === b));
      gallery.querySelectorAll(".clip").forEach((el) => {
        el.style.display = t === "all" || el.dataset.category === t ? "" : "none";
      });
    });
    chips.appendChild(b);
  });

  // Play a gallery video while it is on screen, pause it when it scrolls away.
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.5 });
  document.querySelectorAll(".clip video").forEach((v) => io.observe(v));
})();
