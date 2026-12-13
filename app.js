/* =========================================================
   Fred Auto Spares — site interactions
   Edit the DATA section to change models, categories or parts.
========================================================= */
(() => {
  "use strict";

  /* ======================== DATA ======================== */
  const WHATSAPP = "256703995201";          // Fred's WhatsApp number (no +)
  const PHONE = "+256703995201";

  const MODELS = [
    { id: "a", name: "A-Class", note: "Hatchback", gens: [["W176", "2012–2018"], ["W177", "2018–present"]] },
    { id: "c", name: "C-Class", note: "Saloon · Estate · Coupé", gens: [["W203", "2000–2007"], ["W204", "2007–2014"], ["W205", "2014–2021"], ["W206", "2021–present"]] },
    { id: "e", name: "E-Class", note: "Saloon · Estate · Coupé", gens: [["W211", "2002–2009"], ["W212", "2009–2016"], ["W213", "2016–2023"]] },
    { id: "s", name: "S-Class", note: "Luxury saloon", gens: [["W220", "1998–2005"], ["W221", "2005–2013"], ["W222", "2013–2020"]] },
    { id: "cla", name: "CLA", note: "4-door coupé", gens: [["C117", "2013–2019"], ["C118", "2019–present"]] },
    { id: "ml", name: "ML / GLE", note: "SUV", gens: [["W164 ML", "2005–2011"], ["W166 ML / GLE", "2011–2019"], ["V167 GLE", "2019–present"]] },
    { id: "glk", name: "GLK / GLC", note: "Compact SUV", gens: [["X204 GLK", "2008–2015"], ["X253 GLC", "2015–2022"]] },
    { id: "gl", name: "GL / GLS", note: "7-seat SUV", gens: [["X164 GL", "2006–2012"], ["X166 GL / GLS", "2012–2019"]] },
    { id: "g", name: "G-Class", note: "Off-roader", gens: [["W463", "1990–2018"], ["W463 (new)", "2018–present"]] },
    { id: "spr", name: "Sprinter", note: "Van · Bus", gens: [["W906", "2006–2018"], ["W907", "2018–present"]] },
    { id: "vito", name: "Vito / V-Class", note: "Van · MPV", gens: [["W639", "2003–2014"], ["W447", "2014–present"]] },
    { id: "other", name: "Other / not sure", note: "Any model", gens: [] }
  ];

  const CATS = [
    { id: "engine", name: "Engine", art: "engine" },
    { id: "transmission", name: "Gearbox", art: "gearbox" },
    { id: "brakes", name: "Brakes", art: "brake" },
    { id: "suspension", name: "Suspension", art: "shock" },
    { id: "lighting", name: "Lighting", art: "headlight" },
    { id: "body", name: "Body", art: "door" },
    { id: "electrical", name: "Electrical", art: "ecu" },
    { id: "cooling", name: "Cooling", art: "radiator" },
    { id: "interior", name: "Interior", art: "cluster" },
    { id: "wheels", name: "Wheels", art: "wheel" }
  ];

  // img: "photos/file.jpg" replaces the illustration with a real photo
  const PARTS = [
    { id: "engine", name: "Complete engines", cat: "engine", art: "engine", desc: "Petrol and diesel engines, including M271, M274, M272 and OM651 units.", fits: ["C-Class", "E-Class", "ML", "Sprinter"], tags: "motor engine block m271 m274 m272 m276 om651 om642 cdi kompressor" },
    { id: "turbo", name: "Turbochargers", cat: "engine", art: "turbo", desc: "Original turbos for CDI diesels and turbo petrol engines.", fits: ["C-Class", "E-Class", "ML", "Sprinter"], tags: "turbo charger boost cdi diesel" },
    { id: "injector", name: "Fuel injectors", cat: "engine", art: "injector", desc: "Piezo and solenoid injectors, sold individually or as sets.", fits: ["CDI models", "CGI models"], tags: "injector nozzle fuel piezo" },
    { id: "gearbox", name: "7G-Tronic gearboxes", cat: "transmission", art: "gearbox", desc: "722.9 automatic gearboxes, plus valve bodies and conductor plates.", fits: ["C-Class", "E-Class", "S-Class", "ML"], tags: "gearbox transmission 7g tronic 722.9 automatic valve body conductor plate" },
    { id: "wheels", name: "Original alloy wheels", cat: "wheels", art: "wheel", desc: "16\" to 20\" original alloys, single wheels or full sets.", fits: ["All models"], tags: "rim rims alloy wheel wheels tyre" },
    { id: "brakes", name: "Brake discs & calipers", cat: "brakes", art: "brake", desc: "Front and rear discs and calipers, standard and sport.", fits: ["All models"], tags: "brake disc rotor caliper" },
    { id: "pads", name: "Brake pads", cat: "brakes", art: "pads", desc: "Front and rear pad sets with wear sensors.", fits: ["All models"], tags: "brake pads pad sensor" },
    { id: "airmatic", name: "Airmatic air struts", cat: "suspension", art: "shock", desc: "Air suspension struts for models with Airmatic.", fits: ["S-Class", "E-Class", "ML", "GL"], tags: "airmatic air suspension strut bag" },
    { id: "shocks", name: "Shock absorbers & springs", cat: "suspension", art: "shock", desc: "Standard and sport shocks, springs and top mounts.", fits: ["C-Class", "E-Class", "GLK", "Sprinter"], tags: "shock absorber spring suspension strut mount" },
    { id: "headlights", name: "Xenon & LED headlights", cat: "lighting", art: "headlight", desc: "Halogen, xenon and LED headlights, left and right.", fits: ["C-Class", "E-Class", "ML", "GLE"], tags: "headlight headlamp xenon led light lamp front" },
    { id: "taillights", name: "Tail lights", cat: "lighting", art: "taillight", desc: "Rear lights for saloons, estates and SUVs.", fits: ["All models"], tags: "tail light rear lamp back light stop" },
    { id: "mirrors", name: "Side mirrors", cat: "body", art: "mirror", desc: "Power-fold mirrors with indicators, glass and covers.", fits: ["All models"], tags: "mirror wing side mirror glass" },
    { id: "doors", name: "Doors & body panels", cat: "body", art: "door", desc: "Doors, bonnets, boot lids, wings and bumpers, in many colours.", fits: ["All models"], tags: "door bonnet hood bumper fender wing boot panel body" },
    { id: "radiator", name: "Radiators & cooling", cat: "cooling", art: "radiator", desc: "Radiators, condensers, fans, water pumps and thermostats.", fits: ["All models"], tags: "radiator cooling fan water pump thermostat condenser overheating" },
    { id: "alternator", name: "Alternators & starters", cat: "electrical", art: "alternator", desc: "Alternators and starter motors for petrol and diesel models.", fits: ["All models"], tags: "alternator starter motor battery charging" },
    { id: "ecu", name: "ECUs & control modules", cat: "electrical", art: "ecu", desc: "Engine ECUs, SAM modules, ignition switches (EZS) and more.", fits: ["All models"], tags: "ecu computer module sam ezs ignition control unit" },
    { id: "cluster", name: "Instrument clusters", cat: "interior", art: "cluster", desc: "Speedometer clusters for petrol and diesel models.", fits: ["C-Class", "E-Class", "ML"], tags: "cluster speedometer dashboard dash instrument" },
    { id: "steering", name: "Steering wheels", cat: "interior", art: "steering", desc: "Leather and multifunction steering wheels.", fits: ["All models"], tags: "steering wheel multifunction" },
    { id: "seats", name: "Leather seats", cat: "interior", art: "seat", desc: "Front and rear leather seats, with or without electric adjustment.", fits: ["C-Class", "E-Class", "S-Class", "ML"], tags: "seat seats leather interior" }
  ];

  /* ======================== HELPERS ======================== */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const wa = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const toastEl = $("#toast");
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }
  const artFor = p => p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy">` : FA_ART.svg(p.art);

  // any link with data-wa="message" becomes a real WhatsApp link
  $$("a[data-wa]").forEach(a => { a.href = wa(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });

  /* ======================== ART + LOADER ======================== */
  document.body.insertAdjacentHTML("afterbegin", FA_ART.defs);
  $("#loaderArt").innerHTML = FA_ART.svg("brake", "", true);
  $("#heroWheel").innerHTML = FA_ART.svg("wheel", "spin", true);
  const done = () => { document.body.classList.remove("loading"); setTimeout(() => document.body.classList.add("ready"), 250); };
  addEventListener("load", () => setTimeout(done, 400));
  setTimeout(done, 3200);
  $("#year").textContent = new Date().getFullYear();

  /* ======================== HEADER / MENU ======================== */
  const header = $(".header"), burger = $(".burger"), menu = $("#menu");
  function setMenu(open) {
    menu.classList.toggle("open", open); burger.classList.toggle("on", open);
    burger.setAttribute("aria-expanded", String(open)); document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  $$("#menu a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  const progress = $(".progress");
  const wheel = $("#heroWheel .spin");
  let spinBase = 0, lastT = performance.now();
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle("solid", y > 40);
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    // process line fills as you scroll through it
    const proc = $("#process");
    if (proc) {
      const r = proc.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / (r.height + 120)));
      proc.style.setProperty("--p", p.toFixed(3));
      $$(".pstep", proc).forEach((s, i) => s.classList.toggle("lit", p > i / 3 + 0.05));
    }
  }
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
  onScroll();

  // hero wheel: slow idle spin + spins faster as you scroll
  if (wheel && !reduce) {
    (function spin(t) {
      const dt = t - lastT; lastT = t;
      spinBase += dt * 0.012;
      wheel.style.transform = `rotate(${(spinBase + scrollY * 0.35) % 360}deg)`;
      requestAnimationFrame(spin);
    })(performance.now());
  }

  /* ======================== REVEAL ======================== */
  const groups = new Map();
  $$(".rv").forEach(el => { const l = groups.get(el.parentElement) || []; l.push(el); groups.set(el.parentElement, l); });
  groups.forEach(l => l.forEach((el, i) => el.style.setProperty("--d", `${Math.min(i * 0.08, 0.5)}s`)));
  const revObs = "IntersectionObserver" in window && !reduce ? new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); revObs.unobserve(en.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
  const reveal = el => revObs ? revObs.observe(el) : el.classList.add("in");
  $$(".rv").forEach(reveal);

  /* ======================== POINTER EFFECTS ======================== */
  if (fine && !reduce) {
    document.body.classList.add("has-pointer");
    const light = $(".cursor-light");
    let lx = innerWidth / 2, ly = innerHeight / 2, tx = lx, ty = ly;
    addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() { lx += (tx - lx) * 0.1; ly += (ty - ly) * 0.1; light.style.transform = `translate3d(${lx}px,${ly}px,0)`; requestAnimationFrame(loop); })();

    const tilt = $(".stage-tilt"), hero = $(".hero");
    hero.addEventListener("pointermove", e => {
      const px = e.clientX / innerWidth - 0.5, py = e.clientY / innerHeight - 0.5;
      tilt.style.transform = `rotateY(${px * 18}deg) rotateX(${-py * 14}deg)`;
    });
    hero.addEventListener("pointerleave", () => { tilt.style.transform = ""; });

    document.addEventListener("pointermove", e => {
      const m = e.target.closest && e.target.closest(".magnetic");
      $$(".magnetic.pulled").forEach(b => { if (b !== m) { b.style.transform = ""; b.classList.remove("pulled"); } });
      if (!m) return;
      const r = m.getBoundingClientRect();
      m.classList.add("pulled");
      m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
  }

  /* ======================== HERO LIGHT STREAKS ======================== */
  const cv = $("#streaks");
  if (cv && cv.getContext) {
    const ctx = cv.getContext("2d");
    let W, H, dpr, streaks = [], run = true;
    const make = () => ({
      x: Math.random() * W, y: H * (0.15 + Math.random() * 0.8), len: 60 + Math.random() * 240,
      v: 1.5 + Math.random() * 5, w: Math.random() < 0.15 ? 2 : 1, hue: Math.random() < 0.25 ? "255,255,255" : "124,199,255", a: 0.15 + Math.random() * 0.5
    });
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      streaks = Array.from({ length: Math.round(Math.min(70, W / 22)) }, make);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const s of streaks) {
        s.x += s.v * (1 + scrollY / 600);
        if (s.x - s.len > W) { Object.assign(s, make()); s.x = -s.len; }
        const g = ctx.createLinearGradient(s.x - s.len, 0, s.x, 0);
        g.addColorStop(0, `rgba(${s.hue},0)`); g.addColorStop(1, `rgba(${s.hue},${s.a})`);
        ctx.strokeStyle = g; ctx.lineWidth = s.w;
        ctx.beginPath(); ctx.moveTo(s.x - s.len, s.y); ctx.lineTo(s.x, s.y); ctx.stroke();
      }
      if (run) requestAnimationFrame(draw);
    }
    size();
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(size, 150); });
    if (reduce) { run = false; draw(); }
    else {
      new IntersectionObserver(([en]) => { const was = run; run = en.isIntersecting; if (run && !was) requestAnimationFrame(draw); }).observe(cv);
      requestAnimationFrame(draw);
    }
  }

  /* ======================== MODELS MARQUEE ======================== */
  const track = $("#modelsTrack");
  const mHtml = MODELS.filter(m => m.id !== "other").map(m => `<span>${esc(m.name)}<em>${esc(m.gens.map(g => g[0].split(" ")[0]).join(" · "))}</em></span>`).join("");
  track.innerHTML = mHtml + mHtml;

  /* ======================== PART FINDER ======================== */
  const F = { step: 0, model: null, gen: null, cat: null, cond: "Best available" };
  const stepsBtns = $$(".steps-bar button"), steps = $$(".fstep");
  const back = $("#fBack"), sendBtn = $("#fSend");

  $("#modelOpts").innerHTML = MODELS.map(m => `<button type="button" class="opt" data-model="${m.id}"><b>${esc(m.name)}</b><small>${esc(m.note)}</small></button>`).join("");
  $("#catOpts").innerHTML = CATS.map(c => `<button type="button" class="opt cat" data-cat="${c.id}">${FA_ART.svg(c.art)}<b>${esc(c.name)}</b></button>`).join("")
    + `<button type="button" class="opt cat" data-cat="other"><svg class="part-art" viewBox="0 0 200 150" aria-hidden="true"><circle cx="100" cy="72" r="44" fill="none" stroke="url(#fa-chrome)" stroke-width="5"/><text x="100" y="92" font-size="56" font-weight="800" text-anchor="middle" fill="#cfd6de" font-family="Arial">?</text></svg><b>Something else</b></button>`;

  function go(n) {
    F.step = n;
    steps.forEach((s, i) => s.classList.toggle("on", i === n));
    stepsBtns.forEach((b, i) => {
      b.classList.toggle("on", i === n);
      b.classList.toggle("done", i < n);
      b.disabled = i > maxStep();
    });
    back.hidden = n === 0;
    sendBtn.hidden = n !== 3;
    if (n === 3) updateSummary();
  }
  const maxStep = () => (F.model ? (F.model.id === "other" || F.gen ? (F.cat ? 3 : 2) : 1) : 0);
  stepsBtns.forEach(b => b.addEventListener("click", () => { const n = +b.dataset.go; if (n <= maxStep()) go(n); }));
  back.addEventListener("click", () => go(F.model && F.model.id === "other" && F.step === 2 ? 0 : Math.max(0, F.step - 1)));

  function pickModel(id, silent) {
    F.model = MODELS.find(m => m.id === id) || null; F.gen = null;
    $$("#modelOpts .opt").forEach(o => o.classList.toggle("sel", o.dataset.model === id));
    $("#modelLabel").textContent = F.model ? `· ${F.model.name}` : "";
    $("#genOpts").innerHTML = (F.model ? F.model.gens : []).map(([code, yrs]) => `<button type="button" class="opt" data-gen="${esc(code)}"><b>${esc(code)}</b><small>${esc(yrs)}</small></button>`).join("")
      + `<button type="button" class="opt" data-gen="Not sure"><b>Not sure</b><small>Fred will check with your VIN</small></button>`;
    if (!silent) setTimeout(() => go(F.model.id === "other" ? 2 : 1), 220);
  }
  function pickGen(code, silent) {
    const g = F.model && F.model.gens.find(x => x[0] === code);
    F.gen = g ? `${g[0]} (${g[1]})` : "Not sure";
    $$("#genOpts .opt").forEach(o => o.classList.toggle("sel", o.dataset.gen === code));
    if (!silent) setTimeout(() => go(2), 220);
  }
  function pickCat(id, silent) {
    F.cat = CATS.find(c => c.id === id) || { id: "other", name: "Something else", art: "wheel" };
    $$("#catOpts .opt").forEach(o => o.classList.toggle("sel", o.dataset.cat === id));
    if (!silent) setTimeout(() => { go(3); $("#fPart").focus({ preventScroll: true }); }, 220);
  }
  $("#modelOpts").addEventListener("click", e => { const o = e.target.closest("[data-model]"); if (o) pickModel(o.dataset.model); });
  $("#genOpts").addEventListener("click", e => { const o = e.target.closest("[data-gen]"); if (o) pickGen(o.dataset.gen); });
  $("#catOpts").addEventListener("click", e => { const o = e.target.closest("[data-cat]"); if (o) pickCat(o.dataset.cat); });
  $("#condSeg").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    F.cond = b.dataset.v; $$("#condSeg button").forEach(x => x.classList.toggle("sel", x === b)); updateSummary();
  });
  ["#fPart", "#fVin", "#fName"].forEach(s => $(s).addEventListener("input", updateSummary));

  function finderMessage() {
    const part = $("#fPart").value.trim(), vin = $("#fVin").value.trim(), name = $("#fName").value.trim();
    const car = F.model ? (F.model.id === "other" ? "Mercedes-Benz (model to confirm)" : `Mercedes-Benz ${F.model.name}${F.gen && F.gen !== "Not sure" ? ` ${F.gen}` : ""}`) : "Mercedes-Benz";
    return [
      "Hello Fred, I'm looking for a part (via your website):",
      `• Car: ${car}`,
      `• Part: ${F.cat ? F.cat.name : ""}${part ? ` – ${part}` : ""}`,
      `• Condition: ${F.cond}`,
      vin ? `• VIN / chassis: ${vin}` : "",
      name ? `Name: ${name}` : ""
    ].filter(Boolean).join("\n");
  }
  function updateSummary() {
    const part = $("#fPart").value.trim();
    $("#finderSummary").innerHTML = `${FA_ART.svg(F.cat ? F.cat.art : "wheel")}
      <dl>
        <dt>Car</dt><dd>${esc(F.model ? F.model.name : "-")}${F.gen && F.gen !== "Not sure" ? ` <span class="muted">${esc(F.gen)}</span>` : ""}</dd>
        <dt>Part</dt><dd>${esc(F.cat ? F.cat.name : "-")}${part ? ` – ${esc(part)}` : ""}</dd>
        <dt>Condition</dt><dd>${esc(F.cond)}</dd>
        ${$("#fVin").value.trim() ? `<dt>VIN</dt><dd>${esc($("#fVin").value.trim())}</dd>` : ""}
      </dl>`;
    sendBtn.href = wa(finderMessage());
  }
  sendBtn.target = "_blank"; sendBtn.rel = "noopener";
  go(0);

  /* ======================== CATALOGUE ======================== */
  const grid = $("#grid"), chipsEl = $("#catChips"), searchEl = $("#catSearch");
  let activeCat = "all";
  const usedCats = CATS.filter(c => PARTS.some(p => p.cat === c.id));
  chipsEl.innerHTML = `<button type="button" class="on" data-c="all">All parts</button>` + usedCats.map(c => `<button type="button" data-c="${c.id}">${esc(c.name)}</button>`).join("");

  const ASK_ICON = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>`;
  const PLUS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
  const CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

  function matches(p, q) {
    if (!q) return true;
    const hay = `${p.name} ${p.desc} ${p.fits.join(" ")} ${p.tags} ${(CATS.find(c => c.id === p.cat) || {}).name}`.toLowerCase();
    // model codes like W204 or C200 count as matching any part that fits that class
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(w) || /^(w|x|c|v)\d{3}$|^[a-z]{1,3}\d{3}$/.test(w));
  }
  function renderGrid() {
    const q = searchEl.value.trim();
    const list = PARTS.filter(p => (activeCat === "all" || p.cat === activeCat) && matches(p, q));
    const tray = store.get("fas-tray", []);
    grid.innerHTML = list.length ? list.map(p => `
      <article class="card rv" data-id="${p.id}">
        <div class="card-media">${artFor(p)}<span class="badge">Genuine used</span><span class="badge cat-b">${esc((CATS.find(c => c.id === p.cat) || {}).name || "")}</span></div>
        <div class="card-body">
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.desc)}</p>
          <div class="fits">${p.fits.map(f => `<span>${esc(f)}</span>`).join("")}</div>
          <div class="card-actions">
            <a class="ask" href="${wa(`Hello Fred, do you have ${p.name.toLowerCase()} available? My car: `)}" target="_blank" rel="noopener">${ASK_ICON}Ask price</a>
            <button type="button" class="add${tray.includes(p.id) ? " in" : ""}" data-add="${p.id}" aria-label="Add ${esc(p.name)} to enquiry list" title="Add to enquiry list">${tray.includes(p.id) ? CHECK : PLUS}</button>
          </div>
        </div>
      </article>`).join("")
      : `<div class="empty"><b>No match in the catalogue</b>, but Fred can probably still find it.<br><br><a class="btn btn-wa" href="${wa(`Hello Fred, I'm looking for: ${q}. My car: `)}" target="_blank" rel="noopener">Ask Fred about "${esc(q)}"</a></div>`;
    $$(".card", grid).forEach(reveal);
  }
  chipsEl.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    activeCat = b.dataset.c; $$("button", chipsEl).forEach(x => x.classList.toggle("on", x === b)); renderGrid();
  });
  let st; searchEl.addEventListener("input", () => { clearTimeout(st); st = setTimeout(renderGrid, 120); });
  renderGrid();

  // card spotlight + tilt
  if (fine && !reduce) {
    grid.addEventListener("pointermove", e => {
      const c = e.target.closest(".card"); if (!c) return;
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty("--mx", `${x}px`); c.style.setProperty("--my", `${y}px`);
      c.style.transform = `rotateX(${(-(y / r.height - 0.5) * 6).toFixed(2)}deg) rotateY(${((x / r.width - 0.5) * 8).toFixed(2)}deg) translateY(-6px)`;
    });
    grid.addEventListener("pointerout", e => {
      const c = e.target.closest(".card"); if (c && !c.contains(e.relatedTarget)) c.style.transform = "";
    });
  }

  /* ======================== ENQUIRY LIST ======================== */
  const trayBtn = $("#trayBtn"), trayEl = $("#tray"), trayList = $("#trayList"), trayCount = $("#trayCount"), traySend = $("#traySend"), trayCar = $("#trayCar");
  trayCar.value = store.get("fas-car", "");
  function trayMessage() {
    const ids = store.get("fas-tray", []);
    const items = ids.map(id => PARTS.find(p => p.id === id)).filter(Boolean);
    const car = trayCar.value.trim();
    return `Hello Fred, please check availability and prices for these parts (via your website):\n${items.map((p, i) => `${i + 1}. ${p.name}`).join("\n")}${car ? `\nMy car: ${car}` : "\nMy car: "}`;
  }
  function renderTray(bump) {
    const ids = store.get("fas-tray", []);
    trayCount.textContent = ids.length;
    trayBtn.classList.toggle("show", ids.length > 0);
    if (!ids.length) trayEl.classList.remove("open");
    if (bump) { trayBtn.classList.remove("bump"); void trayBtn.offsetWidth; trayBtn.classList.add("bump"); }
    trayList.innerHTML = ids.map(id => PARTS.find(p => p.id === id)).filter(Boolean).map(p => `
      <li>${FA_ART.svg(p.art)}<span>${esc(p.name)}<small>${esc(p.fits.join(", "))}</small></span><button type="button" data-rm="${p.id}" aria-label="Remove ${esc(p.name)}">✕</button></li>`).join("");
    traySend.href = wa(trayMessage());
  }
  function toggleTray(id, force) {
    const ids = store.get("fas-tray", []);
    const has = ids.includes(id);
    const add = force === undefined ? !has : force;
    const next = add ? (has ? ids : [...ids, id]) : ids.filter(x => x !== id);
    store.set("fas-tray", next);
    renderTray(add && !has);
    $$(`[data-add="${id}"]`).forEach(b => { b.classList.toggle("in", add); b.innerHTML = add ? CHECK : PLUS; });
    if (add && !has) toast("Added to your enquiry list ✓");
    return next;
  }
  grid.addEventListener("click", e => { const b = e.target.closest("[data-add]"); if (b) toggleTray(b.dataset.add); });
  trayList.addEventListener("click", e => { const b = e.target.closest("[data-rm]"); if (b) toggleTray(b.dataset.rm, false); });
  trayBtn.addEventListener("click", () => { const o = !trayEl.classList.contains("open"); trayEl.classList.toggle("open", o); trayBtn.setAttribute("aria-expanded", String(o)); });
  $("#trayClear").addEventListener("click", () => { store.get("fas-tray", []).forEach(id => toggleTray(id, false)); });
  trayCar.addEventListener("input", () => { store.set("fas-car", trayCar.value); traySend.href = wa(trayMessage()); });
  traySend.target = "_blank"; traySend.rel = "noopener";
  renderTray();

  /* ======================== SHARED WITH FRED AI ======================== */
  window.FAS = {
    WHATSAPP, PHONE, MODELS, CATS, PARTS, wa, esc,
    tray: () => store.get("fas-tray", []).map(id => PARTS.find(p => p.id === id)).filter(Boolean),
    trayMessage, addToTray: id => toggleTray(id, true),
    openFinder(modelId, catId) {
      if (modelId) pickModel(modelId, true);
      if (catId) pickCat(catId, true);
      document.getElementById("finder").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      go(modelId ? (catId ? 3 : (modelId === "other" ? 2 : 1)) : 0);
    },
    showCategory(catId) {
      const b = chipsEl.querySelector(`[data-c="${catId}"]`) || chipsEl.querySelector('[data-c="all"]');
      b.click();
      document.getElementById("parts").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }
  };
})();
