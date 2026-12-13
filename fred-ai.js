/* =========================================================
   Fred AI — floating parts assistant for Fred Auto Spares
   Understands models (C200, W204, ML350…), years, parts,
   symptoms and VINs; asks only for what's missing; hands Fred
   a complete request on WhatsApp.
========================================================= */
(() => {
  "use strict";
  const S = window.FAS;
  if (!S) return;
  const { PARTS, CATS, MODELS, wa, esc } = S;
  const CALL_AFTER_MIN = 15;

  /* ================= understanding ================= */
  const norm = s => String(s || "").toLowerCase().replace(/[‘’']/g, "").replace(/[^a-z0-9.\s-]/g, " ").replace(/-/g, " ").replace(/\s+/g, " ").trim();

  // model + generation detection (codes, model names, engine badges)
  const MODEL_RULES = [
    { id: "cla", re: /\bcla\s?\d{0,3}\b|\bc117\b|\bc118\b/ },
    { id: "glk", re: /\bglk\s?\d{0,3}\b|\bglc\s?\d{0,3}\b|\bx204\b|\bx253\b/ },
    { id: "gl", re: /\bgls?\s?\d{3}\b|\bgls\b|\bgl class\b|\bx164\b|\bx166\b/ },
    { id: "ml", re: /\bml\s?\d{0,3}\b|\bgle\s?\d{0,3}\b|\bm class\b|\bw164\b|\bw166\b|\bv167\b/ },
    { id: "g", re: /\bg\s?class\b|\bg\s?wagon\b|\bg\s?(500|55|63|350|400)\b|\bw463\b/ },
    { id: "spr", re: /\bsprinter\b|\bw906\b|\bw907\b|\b(208|210|211|213|215|216|308|311|313|315|316|318|319|413|416|515|516|518|519)\s?cdi\b/ },
    { id: "vito", re: /\bvito\b|\bviano\b|\bv\s?class\b|\bw639\b|\bw447\b/ },
    { id: "a", re: /\ba\s?class\b|\ba\s?(140|150|160|170|180|200|220|250|35|45)\b|\bw176\b|\bw177\b|\bw169\b/ },
    { id: "c", re: /\bc\s?class\b|\bc\s?(180|200|220|230|240|250|270|280|300|320|350|400|43|63)\b|\bw20[3-6]\b/ },
    { id: "e", re: /\be\s?class\b|\be\s?(200|220|230|240|250|270|280|300|320|350|400|500|550|63)\b|\bw21[0-3]\b/ },
    { id: "s", re: /\bs\s?class\b|\bs\s?(280|320|350|400|430|450|500|550|560|600|63|65)\b|\bw22[0-3]\b/ }
  ];
  const GEN_RE = /\b(w\d{3}|x\d{3}|v167|c11[78])\b/;
  function findModel(t) {
    for (const r of MODEL_RULES) if (r.re.test(t)) {
      const m = MODELS.find(x => x.id === r.id);
      const code = (t.match(GEN_RE) || [])[1];
      const gen = code && m.gens.find(g => g[0].toLowerCase().startsWith(code));
      const badge = (t.match(/\b(?:[a-z]{1,3})\s?(\d{2,3})\b/) || [])[0];
      return { model: m, gen: gen ? `${gen[0]} (${gen[1]})` : null, badge: badge && !/^(w|x|v)/.test(badge) ? badge.toUpperCase().replace(/\s/, "") : null };
    }
    if (/\b(benz|mercedes|merc|merz|benzi)\b/.test(t)) return { model: null, brandOnly: true };
    return null;
  }
  const findYear = t => { const m = t.match(/\b(19[89]\d|20[0-2]\d)\b/); return m ? m[1] : null; };
  const findVin = raw => { const m = String(raw).toUpperCase().match(/\b(W[A-Z0-9]{2}[A-Z0-9]{14})\b/); return m ? m[1] : null; };
  function genFromYear(model, year) {
    if (!model || !year) return null;
    const y = +year;
    const g = model.gens.find(([, r]) => { const [a, b] = r.split("–"); return y >= +a && y <= (/present/.test(b) ? 2100 : +b); });
    return g ? `${g[0]} (${g[1]})` : null;
  }

  // parts vocabulary (order matters: specific before general)
  const PART_WORDS = [
    ["pads", /\b(brake )?pads?\b/],
    ["airmatic", /\bairmatic\b|\bair (suspension|strut|bag|shock)s?\b/],
    ["gearbox", /\bgear ?box\b|\btransmission\b|\b7g\b|\b722\.9\b|\bvalve body\b|\bconductor plate\b|\btcu\b|\bauto(matic)? box\b/],
    ["turbo", /\bturbo(charger)?s?\b/],
    ["injector", /\binjectors?\b|\bnozzles?\b/],
    ["engine", /\bengines?\b|\bmotor\b|\bengine block\b|\bm27[1-6]\b|\bom6[0-5]\d\b|\bkompressor\b/],
    ["taillights", /\btail ?lights?\b|\brear lights?\b|\bback lights?\b|\bstop lights?\b|\btail ?lamps?\b/],
    ["headlights", /\bhead ?lights?\b|\bhead ?lamps?\b|\bxenon\b|\bfront lights?\b/],
    ["mirrors", /\bmirrors?\b/],
    ["doors", /\bdoors?\b|\bbonnet\b|\bhood\b|\bbumpers?\b|\bfenders?\b|\bwings?\b|\bboot lid\b|\btrunk\b|\bbody panels?\b|\bgrille\b/],
    ["radiator", /\bradiators?\b|\bwater pump\b|\bthermostat\b|\bcooling fan\b|\bcondenser\b|\bfan\b/],
    ["alternator", /\balternators?\b|\bstarter( motor)?\b|\bself starter\b|\bdynamo\b/],
    ["ecu", /\becu\b|\bcomputer\b|\bmodule\b|\bsam\b|\bezs\b|\bignition (switch|lock)\b|\bcontrol unit\b/],
    ["cluster", /\bcluster\b|\bspeedo(meter)?\b|\bdashboard\b|\binstrument\b/],
    ["steering", /\bsteering\b/],
    ["seats", /\bseats?\b/],
    ["wheels", /\brims?\b|\balloys?\b|\bwheels?\b/],
    ["brakes", /\bbrake discs?\b|\bdiscs?\b|\brotors?\b|\bcalipers?\b|\bbrakes?\b/],
    ["shocks", /\bshocks?\b|\bshock absorbers?\b|\babsorbers?\b|\bsprings?\b|\bstruts?\b|\bsuspension\b/]
  ];
  const findPart = t => { for (const [id, re] of PART_WORDS) if (re.test(t)) return PARTS.find(p => p.id === id); return null; };

  // symptoms → likely parts (always advise a proper diagnosis)
  const SYMPTOMS = [
    { re: /overheat|temperature (is )?high|boil|coolant leak/, parts: ["radiator"], txt: "Overheating is commonly caused by a <b>radiator</b>, <b>water pump</b>, <b>thermostat</b> or <b>cooling fan</b> problem." },
    { re: /squeal|squeak|grind(ing)? when brak|brakes? (are )?(noisy|weak|shak)|vibrat\w* when brak/, parts: ["pads", "brakes"], txt: "Noise or vibration when braking usually points to worn <b>brake pads</b> or <b>discs</b>." },
    { re: /sag|lean(ing)?|sitting low|drops? (at night|overnight)|airmatic (fault|warning|visit workshop)/, parts: ["airmatic"], txt: "A car that sags or leans is a classic sign of a leaking <b>Airmatic air strut</b> (or sometimes the compressor)." },
    { re: /not charging|battery (light|keeps dying|drain)|charging light/, parts: ["alternator"], txt: "A battery warning light or a battery that keeps going flat often means a failing <b>alternator</b>." },
    { re: /(wont|will not|doesnt|does not|not) start|no crank|clicking when/, parts: ["alternator", "ecu"], txt: "A no-start can come from the <b>starter motor</b>, battery or the <b>ignition switch (EZS)</b>." },
    { re: /limp mode|harsh shift|jerk(s|ing)? (when|while)? ?(chang|shift)|slipping|gear (problem|issue)|stuck in (gear|2nd|third)/, parts: ["gearbox"], txt: "Harsh shifting or limp mode on 7G-Tronic gearboxes is often the <b>conductor plate</b> or <b>valve body</b>. Sometimes it's just the fluid level." },
    { re: /loss of power|losing power|black smoke|white smoke|whistl/, parts: ["turbo", "injector"], txt: "Power loss or smoke can be caused by the <b>turbo</b> or <b>injectors</b>." },
    { re: /check engine|engine light|warning light|error code|fault code/, parts: ["ecu"], txt: "Warning lights have many causes. The <b>fault code</b> from a diagnostic scan tells you exactly which part is affected." }
  ];

  /* ================= intents ================= */
  const INTENTS = [
    { id: "greet", keys: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "greetings", "oli otya", "gyebale", "hallo", "yo"] },
    { id: "offer", keys: ["what do you sell", "what do you have", "what do you offer", "what parts", "which parts", "products", "catalogue", "catalog", "stock", "services", "bring on table", "bring to the table", "what can you do", "everything"] },
    { id: "models", keys: ["which models", "what models", "which cars", "what cars", "do you have parts for", "only mercedes", "all mercedes", "which mercedes"] },
    { id: "genuine", keys: ["genuine", "original", "oem", "fake", "copy", "copies", "quality", "real parts", "authentic"] },
    { id: "price", keys: ["price", "prices", "cost", "how much", "charge", "cheap", "expensive", "affordable", "discount", "negotiate", "best price", "quotation", "quote"] },
    { id: "delivery", keys: ["deliver", "delivery", "send it", "ship", "shipping", "transport", "courier", "courier guy", "pudo", "paxi", "postnet", "province", "out of town"] },
    { id: "location", keys: ["where are you", "location", "located", "address", "find you", "shop", "office", "come to", "visit", "directions", "where is"] },
    { id: "hours", keys: ["open", "opening", "hours", "close", "closing", "sunday", "saturday", "today", "time do you", "working hours"] },
    { id: "payment", keys: ["pay", "payment", "eft", "cash", "bank", "card", "transfer", "snapscan", "zapper", "deposit"] },
    { id: "warranty", keys: ["warranty", "guarantee", "return", "returns", "refund", "exchange", "doesnt work", "not working after"] },
    { id: "new", keys: ["new parts", "brand new", "new part", "aftermarket"] },
    { id: "otherbrand", keys: ["toyota", "bmw", "audi", "nissan", "honda", "subaru", "vw", "volkswagen", "land rover", "range rover", "lexus", "mazda", "isuzu", "mitsubishi", "ford", "hyundai", "kia", "porsche"] },
    { id: "vinhelp", keys: ["what is vin", "what is a vin", "where is the vin", "where do i find", "find the vin", "chassis number", "find my vin", "vin number", "where is chassis"] },
    { id: "fit", keys: ["will it fit", "does it fit", "fit my", "compatible", "compatibility", "same as", "interchange"] },
    { id: "sell", keys: ["sell my car", "buy my car", "scrap", "accident car", "write off", "do you buy", "sell you"] },
    { id: "human", keys: ["talk to fred", "speak to fred", "real person", "human", "call fred", "phone number", "contact", "whatsapp number", "call you", "your number"] },
    { id: "unavailable", keys: ["not replying", "no reply", "not answering", "not responding", "taking long", "still waiting", "offline", "not online", "no response", "ignored", "hasnt replied", "didnt reply"] },
    { id: "list", keys: ["my list", "enquiry list", "send my list", "send list", "what is in my list", "basket", "cart"] },
    { id: "finder", keys: ["part finder", "find a part", "help me find", "search part", "find part"] },
    { id: "thanks", keys: ["thanks", "thank you", "thank u", "webale", "appreciate", "ok", "okay", "great", "cool", "nice", "bye", "goodbye"] },
    { id: "how", keys: ["how are you", "how r u", "whats up", "hows it going", "how is business"] },
    { id: "who", keys: ["who are you", "are you a bot", "are you real", "are you human", "who made you", "are you ai"] },
    { id: "joke", keys: ["joke", "funny"] }
  ];
  function intentOf(t) {
    const tt = ` ${t} `;
    let best = null, bs = 0;
    for (const it of INTENTS) {
      let s = 0;
      for (const k of it.keys) if (tt.includes(` ${k} `)) s += 2 + k.split(" ").length;
      if ((it.id === "greet" || it.id === "thanks") && s) s = 1;
      if (it.id === "unavailable" && s) s += 10;
      if (it.id === "otherbrand" && s) s += 6;
      if (s > bs) { bs = s; best = it.id; }
    }
    return { id: best, score: bs };
  }

  /* ================= state ================= */
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} } };
  const req = { active: false, asked: null, model: null, modelText: null, gen: null, year: null, badge: null, part: null, partText: null, vin: null, vinAsked: false, name: null, nameAsked: false };
  let misses = 0;
  const resetReq = () => Object.assign(req, { active: false, asked: null, model: null, modelText: null, gen: null, year: null, badge: null, part: null, partText: null, vin: null, vinAsked: false, name: null, nameAsked: false });

  /* ================= UI ================= */
  const WA_ICON = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.2.5.1.6 0l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.1 1.3z"/></svg>`;
  const EMBLEM = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3l25 14.5v29L32 61 7 46.5v-29z" fill="#0b0d11" stroke="url(#em-chrome)" stroke-width="3"/><path d="M24 18h18v6H31v6h9v6h-9v11h-7z" fill="url(#em-ice)"/></svg>`;
  const css = `
  .fai,.fai *{box-sizing:border-box}
  .fai{position:fixed;right:22px;bottom:22px;z-index:6000;font-family:var(--font);line-height:1.5;color:#eef1f5}
  .fai-fab{position:relative;width:68px;height:68px;border-radius:50%;border:0;padding:0;cursor:pointer;display:grid;place-items:center;background:radial-gradient(circle at 30% 25%,#2a3038,#07080b 70%);box-shadow:0 20px 44px -12px #000,0 0 0 1px rgba(255,255,255,.14) inset;transition:transform .45s var(--ease)}
  .fai-fab:hover{transform:translateY(-3px) scale(1.06)}
  .fai-fab::before{content:"";position:absolute;inset:-4px;border-radius:50%;padding:2px;background:conic-gradient(from var(--fa,0deg),#fff,#7cc7ff,#3aa0ff,#c9d0d8,#fff);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:faiSpin 4s linear infinite}
  @property --fa{syntax:"<angle>";initial-value:0deg;inherits:false}
  @keyframes faiSpin{to{--fa:360deg}}
  .fai-fab::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 0 rgba(124,199,255,.5);animation:faiPing 2.6s infinite}
  @keyframes faiPing{70%{box-shadow:0 0 0 18px rgba(124,199,255,0)}100%{box-shadow:0 0 0 0 rgba(124,199,255,0)}}
  .fai-fab .em{width:40px;height:40px;transition:transform .5s,opacity .3s}
  .fai-fab .x{position:absolute;font-size:24px;opacity:0;transform:rotate(-90deg);transition:transform .5s,opacity .3s}
  .fai.open .fai-fab .em{opacity:0;transform:rotate(90deg) scale(.5)}
  .fai.open .fai-fab .x{opacity:1;transform:none}
  .fai.open .fai-fab::after{animation:none}
  .fai-on{position:absolute;right:4px;bottom:4px;width:14px;height:14px;border-radius:50%;background:#25d366;border:3px solid #07080b}
  .fai-teaser{position:absolute;right:4px;bottom:84px;width:260px;padding:14px 34px 14px 16px;border-radius:18px 18px 4px 18px;background:rgba(11,13,17,.95);border:1px solid rgba(255,255,255,.16);font-size:.9rem;cursor:pointer;box-shadow:0 20px 50px -20px #000;opacity:0;transform:translateY(12px) scale(.96);transform-origin:bottom right;pointer-events:none;transition:opacity .5s,transform .6s var(--ease)}
  .fai-teaser.show{opacity:1;transform:none;pointer-events:auto}
  .fai-teaser button{position:absolute;top:6px;right:8px;background:none;border:0;color:#8d96a3;font-size:18px;cursor:pointer}
  .fai-panel{position:absolute;right:0;bottom:86px;width:390px;height:min(640px,calc(100vh - 130px));display:flex;flex-direction:column;border-radius:26px;overflow:hidden;background:linear-gradient(180deg,rgba(17,20,26,.98),rgba(6,7,10,.99));border:1px solid rgba(255,255,255,.14);box-shadow:0 50px 100px -30px #000,0 0 70px -30px rgba(124,199,255,.45);opacity:0;visibility:hidden;transform:translateY(20px) scale(.92);transform-origin:bottom right;transition:opacity .35s,transform .55s var(--ease),visibility .55s}
  .fai.open .fai-panel{opacity:1;visibility:visible;transform:none}
  .fai-head{display:flex;align-items:center;gap:12px;padding:16px 16px 16px 18px;border-bottom:1px solid rgba(255,255,255,.1);background:radial-gradient(400px 120px at 0 0,rgba(124,199,255,.22),transparent 70%),linear-gradient(120deg,#151a22,#0a0c10)}
  .fai-head .av{position:relative;width:46px;height:46px;flex:none}
  .fai-head .av svg{width:46px;height:46px}
  .fai-head .av i{position:absolute;right:0;bottom:2px;width:11px;height:11px;border-radius:50%;background:#25d366;border:2px solid #0a0c10}
  .fai-head h4{margin:0;font-family:var(--display);font-size:1rem;letter-spacing:.01em}
  .fai-head h4 span{font-family:var(--font);font-size:.62rem;font-weight:800;letter-spacing:.08em;margin-left:6px;padding:2px 7px;border-radius:999px;background:var(--chrome);color:#0b0d10;vertical-align:2px}
  .fai-head p{margin:0;font-size:.76rem;color:#9fb0c4}
  .fai-head .tools{margin-left:auto;display:flex;gap:6px}
  .fai-head .tools button{width:34px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;cursor:pointer;font-size:15px}
  .fai-body{flex:1;overflow-y:auto;padding:18px 14px 8px;overscroll-behavior:contain}
  .fai-body::-webkit-scrollbar{width:6px}.fai-body::-webkit-scrollbar-thumb{background:rgba(255,255,255,.14);border-radius:6px}
  .fai-msg{display:flex;gap:8px;margin-bottom:12px;animation:faiIn .5s var(--ease) both}
  @keyframes faiIn{from{opacity:0;transform:translateY(10px)}}
  .fai-msg .b{max-width:86%;padding:11px 14px;font-size:.92rem;border-radius:18px;word-wrap:break-word}
  .fai-msg.bot .b{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);border-top-left-radius:6px}
  .fai-msg.bot .mini{width:28px;height:28px;flex:none;align-self:flex-end}
  .fai-msg.me{justify-content:flex-end}
  .fai-msg.me .b{background:linear-gradient(120deg,#3aa0ff,#1f6fd6);color:#fff;border-top-right-radius:6px}
  .fai-msg .b ul{margin:8px 0;padding-left:2px;list-style:none}.fai-msg .b li{margin:4px 0}
  .fai-msg .b a{color:#7cc7ff;font-weight:700;text-decoration:none}
  .fai-msg .b small{color:#8d96a3}
  .fai-acts{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 2px}
  .fai-btn{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;font-weight:800;font-size:.84rem;text-decoration:none!important;cursor:pointer;border:0;font-family:inherit;transition:transform .3s}
  .fai-btn:hover{transform:translateY(-2px)}
  .fai-btn svg{width:16px;height:16px}
  .fai-btn.wa{background:#25d366;color:#04210f!important;box-shadow:0 10px 24px -10px rgba(37,211,102,.9)}
  .fai-btn.call{background:var(--chrome);color:#0b0d10!important}
  .fai-btn.ghost{background:rgba(255,255,255,.08);color:#fff!important;border:1px solid rgba(255,255,255,.18)}
  .fai-sum{margin:10px 0;padding:10px 12px;border-radius:12px;background:rgba(124,199,255,.07);border:1px solid rgba(124,199,255,.25)}
  .fai-sum div{display:flex;gap:8px;font-size:.88rem}.fai-sum b{min-width:70px;color:#9fb0c4;font-weight:700}
  .fai-parts{display:grid;gap:8px;margin:10px 0}
  .fai-part{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}
  .fai-part .part-art{width:58px;flex:none}
  .fai-part span{flex:1;font-weight:800;font-size:.86rem;line-height:1.3}.fai-part span small{display:block;font-weight:600;font-size:.72rem}
  .fai-part a,.fai-part button{flex:none;padding:7px 10px;border-radius:10px;font-weight:800;font-size:.74rem;border:0;cursor:pointer;font-family:inherit}
  .fai-part a{background:#25d366;color:#04210f!important}
  .fai-part button{background:rgba(255,255,255,.1);color:#fff}
  .fai-typing{display:inline-flex;gap:4px;padding:14px 16px!important}
  .fai-typing i{width:7px;height:7px;border-radius:50%;background:#7cc7ff;animation:faiDot 1.2s infinite ease-in-out}
  .fai-typing i:nth-child(2){animation-delay:.15s;background:#c9d0d8}.fai-typing i:nth-child(3){animation-delay:.3s;background:#3aa0ff}
  @keyframes faiDot{0%,80%,100%{transform:translateY(0);opacity:.5}40%{transform:translateY(-6px);opacity:1}}
  .fai-chips{display:flex;gap:8px;padding:4px 14px 10px;overflow-x:auto;scrollbar-width:none}.fai-chips::-webkit-scrollbar{display:none}
  .fai-chips button{flex:none;padding:7px 13px;border-radius:999px;cursor:pointer;font:inherit;font-size:.8rem;font-weight:700;color:#dfe6ee;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.16);transition:background .3s,border-color .3s;animation:faiIn .5s both}
  .fai-chips button:hover{background:rgba(124,199,255,.14);border-color:rgba(124,199,255,.6)}
  .fai-form{display:flex;gap:8px;padding:12px 14px 10px;border-top:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.25)}
  .fai-form input{flex:1;min-width:0;padding:12px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#fff;font:inherit;font-size:16px;outline:none}
  .fai-form input:focus{border-color:#7cc7ff;box-shadow:0 0 0 4px rgba(124,199,255,.15)}
  .fai-form button{width:46px;height:46px;flex:none;border-radius:50%;border:0;cursor:pointer;display:grid;place-items:center;background:var(--chrome)}
  .fai-form svg{width:20px;height:20px;fill:none;stroke:#0b0d10;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  .fai-foot{text-align:center;font-size:.68rem;color:#6d7682;padding:0 0 10px;background:rgba(0,0,0,.25)}
  @media (max-width:520px){.fai{right:14px;bottom:14px}.fai-fab{width:60px;height:60px}.fai-panel{position:fixed;inset:auto 0 0 0;width:100%;height:88vh;height:88dvh;border-radius:24px 24px 0 0}.fai.open .fai-fab{opacity:0;pointer-events:none}.fai-teaser{width:230px;bottom:74px}}
  @media (prefers-reduced-motion:reduce){.fai *,.fai *::before,.fai *::after{animation:none!important;transition-duration:.01ms!important}}`;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

  const root = document.createElement("div");
  root.className = "fai";
  root.innerHTML = `
    <div class="fai-teaser" role="button" tabindex="0"><span class="tt">👋 Hi! I'm <b>Fred AI</b>. Tell me your Mercedes model and the part you need, and I'll check it with Fred for you.</span><button type="button" aria-label="Dismiss">×</button></div>
    <div class="fai-panel" role="dialog" aria-label="Chat with Fred AI">
      <div class="fai-head">
        <div class="av">${EMBLEM}<i></i></div>
        <div><h4>Fred AI<span>PARTS EXPERT</span></h4><p>Online · replies instantly</p></div>
        <div class="tools"><button type="button" class="reset" title="New chat" aria-label="New chat">↺</button><button type="button" class="close" title="Close" aria-label="Close chat">✕</button></div>
      </div>
      <div class="fai-body" aria-live="polite"></div>
      <div class="fai-chips"></div>
      <form class="fai-form" autocomplete="off">
        <input type="text" placeholder="e.g. Headlight for C200 W204 2012" aria-label="Type your message" maxlength="400">
        <button type="submit" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
      <div class="fai-foot">Fred AI can make mistakes · Fred confirms every part &amp; price on WhatsApp</div>
    </div>
    <button type="button" class="fai-fab" aria-label="Open Fred AI chat" aria-expanded="false"><span class="em">${EMBLEM}</span><span class="x">✕</span><span class="fai-on"></span></button>`;
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  const body = $(".fai-body"), chipsEl = $(".fai-chips"), form = $(".fai-form"), input = form.querySelector("input"), teaser = $(".fai-teaser"), fab = $(".fai-fab");

  function addMsg(who, html) {
    const row = document.createElement("div");
    row.className = `fai-msg ${who}`;
    row.innerHTML = who === "bot" ? `<div class="mini">${EMBLEM}</div><div class="b">${html}</div>` : `<div class="b"></div>`;
    if (who === "me") row.querySelector(".b").textContent = html;
    body.appendChild(row); body.scrollTop = body.scrollHeight;
    return row;
  }
  function setChips(list) {
    chipsEl.innerHTML = "";
    (list || []).forEach((c, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = c; b.style.animationDelay = `${i * 0.05}s`;
      b.addEventListener("click", () => send(c));
      chipsEl.appendChild(b);
    });
  }
  const waBtn = (label, text) => `<a class="fai-btn wa" href="${wa(text)}" target="_blank" rel="noopener" data-fai-wa>${WA_ICON}${label}</a>`;
  const callBtn = () => `<a class="fai-btn call" href="tel:${S.PHONE}">📞 Call Fred</a>`;
  const partCards = list => `<div class="fai-parts">${list.map(p => `<div class="fai-part">${FA_ART.svg(p.art)}<span>${esc(p.name)}<small>${esc(p.fits.join(", "))}</small></span><a href="${wa(`Hello Fred, do you have ${p.name.toLowerCase()} available? My car: `)}" target="_blank" rel="noopener" data-fai-wa>Ask</a><button type="button" data-fai-add="${p.id}">+ List</button></div>`).join("")}</div>`;
  body.addEventListener("click", e => {
    const b = e.target.closest("[data-fai-add]");
    if (b) { S.addToTray(b.dataset.faiAdd); b.textContent = "✓ Added"; b.disabled = true; }
    const go = e.target.closest("[data-fai-go]");
    if (go) {
      const [kind, a, c] = go.dataset.faiGo.split(":");
      if (matchMedia("(max-width:520px)").matches) open(false);
      if (kind === "finder") S.openFinder(a || null, c || null);
      if (kind === "cat") S.showCategory(a);
    }
  });
  // remember WhatsApp taps (for the 15-minute follow-up)
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest('a[href*="wa.me/"]')) LS.set("fai-wa-at", Date.now()); }, true);

  /* ================= replies ================= */
  const carLabel = () => {
    if (req.model) {
      const code = req.gen ? req.gen.split(" ")[0] : "";
      const yrs = req.gen ? (req.gen.match(/\(([^)]+)\)/) || [])[1] : "";
      const name = req.badge || req.model.name;
      return `Mercedes-Benz ${name}${code ? ` ${code}` : ""}${req.year ? `, ${req.year}` : yrs ? ` (${yrs})` : ""}`;
    }
    return req.modelText ? `Mercedes-Benz ${req.modelText}` : "Mercedes-Benz (model to confirm)";
  };
  const partLabel = () => req.partText || (req.part ? req.part.name : "");

  function absorb(raw, t) {
    // pull every detail we can from the message
    const fm = findModel(t);
    if (fm && fm.model && !req.model) { req.model = fm.model; req.gen = req.gen || fm.gen; req.badge = req.badge || fm.badge; }
    const y = findYear(t);
    if (y && !req.year) { req.year = y; if (!req.gen) req.gen = genFromYear(req.model, y); }
    const v = findVin(raw);
    if (v) { req.vin = v; req.vinAsked = true; }
    const p = findPart(t);
    if (p && !req.part) { req.part = p; if (!req.partText) req.partText = specificPart(raw, p); }
    return { fm, y, v, p };
  }
  function specificPart(raw, p) {
    // keep useful detail like "front left headlight" instead of just "headlights"
    const t = norm(raw);
    const side = (t.match(/\b(front|rear|back)\b/) || [])[1];
    const lr = (t.match(/\b(left|right|driver|passenger)\b/) || [])[1];
    const extra = [side, lr].filter(Boolean).join(" ");
    return extra ? `${p.name} (${extra})` : null;
  }

  function nextQuestion() {
    req.active = true;
    if (!req.model && !req.modelText) {
      req.asked = "model";
      return { html: `Which <b>Mercedes-Benz model</b> is it for? For example <i>C200</i>, <i>E350 W212</i>, <i>ML350</i> or <i>Sprinter</i>.`, chips: ["C-Class", "E-Class", "S-Class", "ML / GLE", "GLK / GLC", "Sprinter", "Not sure"] };
    }
    if (req.model && !req.gen && !req.year && req.model.gens.length && req.asked !== "year-done") {
      req.asked = "year";
      return { html: `Nice, a <b>${esc(req.model.name)}</b>. 👌 Which <b>year or generation</b>?`, chips: [...req.model.gens.map(g => g[0]), "Not sure"] };
    }
    if (!req.part && !req.partText) {
      req.asked = "part";
      return { html: `Which <b>part</b> do you need for your ${esc(carLabel())}?`, chips: ["Headlight", "Brake pads", "Gearbox", "Engine", "Shock absorbers", "Side mirror", "Something else"] };
    }
    if (!req.vinAsked) {
      req.asked = "vin";
      req.vinAsked = true;
      return { html: `Do you have the <b>chassis number (VIN)</b>? It lets Fred match the exact part, especially for engines, gearboxes, lights and modules. 🔍<br><small>Type it, or tap Skip.</small>`, chips: ["Skip", "Where do I find it?"] };
    }
    if (!req.nameAsked) {
      req.asked = "name"; req.nameAsked = true;
      return { html: `Last one: what's your <b>name</b>? 😊`, chips: ["Skip"] };
    }
    return finishReq();
  }
  function finishReq() {
    const msg = ["Hello Fred, I'm looking for a part (via Fred AI on your website):", `• Car: ${carLabel()}`, `• Part: ${partLabel()}`, req.vin ? `• VIN: ${req.vin}` : "", req.name ? `Name: ${req.name}` : ""].filter(Boolean).join("\n");
    const part = req.part;
    const name = req.name;
    const html = `Perfect${name ? `, ${esc(name.split(" ")[0])}` : ""}! 🎉 Here's your request:
      <div class="fai-sum"><div><b>Car</b>${esc(carLabel())}</div><div><b>Part</b>${esc(partLabel())}</div>${req.vin ? `<div><b>VIN</b>${esc(req.vin)}</div>` : ""}</div>
      Send it to Fred, and he'll confirm <b>availability, condition and price</b>:
      <div class="fai-acts">${waBtn("Send to Fred", msg)}${part ? `<button type="button" class="fai-btn ghost" data-fai-add="${part.id}">+ Enquiry list</button>` : ""}</div>`;
    resetReq();
    return { html, chips: ["Another part", "Is it genuine?", "Delivery?", "Payment?"] };
  }
  function absorbAnswer(raw, t) {
    // the message is an answer to our last question
    const skip = /^(skip|no|nope|not sure|dont know|i dont know|idk|none|n a|later|no thanks)$/.test(t);
    const before = { model: req.model, part: req.part, year: req.year, gen: req.gen, vin: req.vin };
    absorb(raw, t);
    switch (req.asked) {
      case "model":
        if (!req.model) {
          const chip = MODELS.find(m => norm(m.name) === t || norm(m.name).startsWith(t));
          if (chip && chip.id !== "other") req.model = chip;
          else req.modelText = skip ? null : raw.trim();
          if (skip) req.modelText = "(not sure)";
        }
        break;
      case "year": {
        if (!req.gen && !req.year) {
          const g = req.model.gens.find(x => norm(x[0]) === t || t.includes(norm(x[0]).split(" ")[0]));
          if (g) req.gen = `${g[0]} (${g[1]})`;
        }
        req.asked = "year-done";
        break;
      }
      case "part":
        if (!req.part || req.part === before.part) req.partText = skip ? "To be confirmed" : (req.partText || raw.trim());
        break;
      case "vin":
        if (!req.vin && !skip && raw.trim().length >= 11 && !/\s/.test(raw.trim())) req.vin = raw.trim().toUpperCase();
        break;
      case "name":
        if (!skip) req.name = raw.trim().replace(/^(my name is|i am|im|it s|its|this is)\s+/i, "").slice(0, 40);
        break;
    }
  }

  function unavailableAnswer() {
    const at = +LS.get("fai-wa-at") || 0, m = at ? (Date.now() - at) / 60000 : null;
    if (m !== null && m < CALL_AFTER_MIN) {
      const due = new Date(at + CALL_AFTER_MIN * 60000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      return `Thanks for your patience! 🙏 You messaged Fred about <b>${Math.max(1, Math.round(m))} min ago</b>. He's probably with a customer or out sourcing a part, but he reads every message personally.<br><br>⏰ If there's no reply by <b>${due}</b>, call him directly:<div class="fai-acts">${callBtn()}</div>Meanwhile, I can keep helping: tell me about any other part you need.`;
    }
    return `Sorry for the wait! 🙏 Fred would rather talk to you than miss you. The fastest way to reach him now is a <b>direct call</b>:<div class="fai-acts">${callBtn()}${waBtn("WhatsApp again", "Hello Fred, I sent a message earlier about a part. Please get back to me when you're free.")}</div>If he doesn't pick up, he's probably attending to a customer. Leave a message and he'll call you back.`;
  }

  const OFFER_HTML = () => `Here's what Fred Auto Spares supplies for <b>every Mercedes-Benz</b>, all <b>genuine used originals</b> 🔧
    <ul><li>⚙️ <b>Engines</b>, turbos &amp; injectors</li><li>🔁 <b>7G-Tronic gearboxes</b>, valve bodies &amp; conductor plates</li><li>🛑 <b>Brakes</b>: discs, calipers &amp; pads</li><li>🪂 <b>Suspension</b>: Airmatic struts &amp; shocks</li><li>💡 <b>Lights</b>: xenon/LED headlights &amp; tail lights</li><li>🚪 <b>Body</b>: doors, bumpers, bonnets &amp; mirrors</li><li>🔌 <b>Electrical</b>: ECUs, alternators &amp; starters</li><li>❄️ <b>Cooling</b>, 🪑 <b>interior</b> &amp; 🛞 <b>original alloys</b></li></ul>
    Which part are you after, and for which model? I'll check it with Fred.`;

  function respond(raw) {
    const t = norm(raw);
    const it = intentOf(t);
    const hasCarOrPart = findModel(t) || findPart(t);

    // answering one of our questions?
    if (req.active && req.asked) {
      const sideQ = /\?\s*$/.test(raw) && it.score >= 3 && !hasCarOrPart;
      if (/^(cancel|stop|never mind|nevermind|forget it)$/.test(t)) { resetReq(); return { html: "No problem, cancelled. 👍 What else can I help with?", chips: ["What parts do you have?", "Find a part"] }; }
      if (t === "where do i find it" || (it.id === "vinhelp" && req.asked === "vin")) {
        return { html: vinHelp() + `<br><br>Type it here when you have it, or tap Skip.`, chips: ["Skip"] };
      }
      if (!sideQ) { absorbAnswer(raw, t); return nextQuestion(); }
      const side = answerIntent(it.id, raw, t);
      const nq = nextQuestion();
      return { html: `${side.html}<br><br>↩️ <b>Back to your request:</b> ${nq.html}`, chips: nq.chips };
    }

    // symptoms ("my ML is overheating")
    const sym = SYMPTOMS.find(s => s.re.test(t));
    if (sym) {
      absorb(raw, t);
      const parts = sym.parts.map(id => PARTS.find(p => p.id === id)).filter(Boolean);
      req.part = null; req.partText = null;
      return {
        html: `I'm sorry about the trouble. 🔧 ${sym.txt}<br><br>A proper diagnosis by your mechanic (or a fault-code scan) will confirm the exact part, so you don't buy the wrong thing. Once you know, Fred can supply a <b>genuine used</b> replacement:${partCards(parts)}${req.model ? `I've noted your car: <b>${esc(carLabel())}</b>.` : "Which model is your car?"}`,
        chips: req.model ? ["I know the part", "Talk to Fred", "Another question"] : ["C-Class", "E-Class", "ML / GLE", "Sprinter"]
      };
    }

    // a part and/or car mentioned → start (or continue) a request
    if (hasCarOrPart && !["otherbrand", "genuine", "delivery", "payment", "warranty", "unavailable", "human", "location", "hours"].includes(it.id) || (hasCarOrPart && it.id === "price")) {
      absorb(raw, t);
      misses = 0;
      const lead = req.part
        ? `Great, <b>${esc(partLabel())}</b>${req.model ? ` for a <b>${esc(carLabel())}</b>` : ""}. Let me get the details so Fred can check. 🔍`
        : `Got it, a <b>${esc(carLabel())}</b>. 🚗`;
      const nq = nextQuestion();
      const price = it.id === "price" ? `<br><br>💰 Prices depend on the exact part and its condition, so Fred quotes each one individually. Let's get your details so he can give you an exact price.` : "";
      return { html: `${lead}${price}<br><br>${nq.html}`, chips: nq.chips };
    }

    if (it.id) { misses = 0; return answerIntent(it.id, raw, t); }

    // fallback: try the catalogue, then clarify
    misses++;
    const words = t.split(" ").filter(w => w.length > 3);
    const hits = PARTS.filter(p => words.some(w => `${p.name} ${p.tags}`.toLowerCase().includes(w))).slice(0, 3);
    if (hits.length) return { html: `Is it one of these you're looking for? 👇${partCards(hits)}Or tell me your model and the part, and I'll put the request together.`, chips: ["Find a part", "What parts do you have?"] };
    return {
      html: `I want to get this right for you. 🤔 Could you tell me <b>your Mercedes model</b> and <b>the part you need</b>? For example: <i>"Front bumper for E250 W212, 2014"</i>.${misses >= 2 ? `<br><br>Or talk to Fred directly:<div class="fai-acts">${waBtn("Ask Fred", `Hello Fred, I have a question from your website: ${raw}`)}</div>` : ""}`,
      chips: ["What parts do you have?", "Find a part", "Talk to Fred"]
    };
  }

  function vinHelp() {
    return `🔍 The <b>VIN (chassis number)</b> is a 17-character code that usually starts with <b>WDD</b>, <b>WDB</b> or <b>WDC</b>. You'll find it:
      <ul><li>📄 On your <b>logbook</b> (registration card)</li><li>🪟 At the bottom of the <b>windscreen</b>, driver's side</li><li>🚪 On the sticker inside the <b>driver's door frame</b></li></ul>`;
  }

  function answerIntent(id, raw, t) {
    switch (id) {
      case "greet": return { html: `Hello! 👋 Welcome to <b>Fred Auto Spares</b>. I'm Fred AI, here to help you find <b>genuine used Mercedes-Benz parts</b>.<br><br>Tell me your model and the part you need, for example <i>"Headlight for C200 W204"</i>, and I'll check it with Fred. 🔧`, chips: ["What parts do you have?", "Find a part", "Is it genuine?"] };
      case "offer": return { html: OFFER_HTML(), chips: ["Engine", "Gearbox", "Headlight", "Brake pads", "Airmatic"] };
      case "models": return { html: `Fred supplies parts for <b>Mercedes-Benz models only</b>, which is why he knows them so well. 🚗<br><br><b>Cars:</b> A-Class, C-Class, E-Class, S-Class, CLA<br><b>SUVs:</b> ML/GLE, GLK/GLC, GL/GLS, G-Class<br><b>Vans:</b> Sprinter, Vito/V-Class<br><br>Which one do you drive?`, chips: ["C-Class", "E-Class", "ML / GLE", "Sprinter", "Other"] };
      case "genuine": return { html: `Yes. ✅ Fred Auto Spares specialises in <b>genuine used original (OEM) parts</b>, taken from Mercedes-Benz vehicles. They're made to the same factory standard as when the car was new, which is why many owners prefer them to cheap copies.<br><br>Fred will tell you the <b>exact condition</b> of any part before you buy.`, chips: ["Find a part", "Price?", "Warranty?"] };
      case "price": return { html: `💰 Prices depend on the <b>exact part, model and condition</b>, so Fred quotes each part individually. A genuine used part usually costs much less than buying new.<br><br>Tell me your <b>model</b> and the <b>part</b>, and I'll prepare the request so Fred can give you an exact price.`, chips: ["Find a part", "Headlight", "Gearbox", "Engine"] };
      case "delivery": return { html: `🚚 Delivery and collection depend on where you are, so Fred arranges the best option with you directly. Many parts can be sent to you by courier, and you can also <b>collect in person</b>.<br><br>Tell Fred your location when you send your request.`, chips: ["Find a part", "Talk to Fred"] };
      case "location": return { html: `📍 For the shop location and directions, ask Fred on WhatsApp and he'll share them. That way you'll know the part is ready before you travel.<div class="fai-acts">${waBtn("Ask for directions", "Hello Fred, where is your shop located? I'd like to come and see a part.")}</div>`, chips: ["Find a part", "Opening hours?"] };
      case "hours": return { html: `🕘 For today's opening hours, it's best to check with Fred directly, especially before you travel. Here's a quick message ready for you:<div class="fai-acts">${waBtn("Ask Fred", "Hello Fred, are you open today? What time?")}</div>`, chips: ["Find a part", "Location?"] };
      case "payment": return { html: `💳 Fred confirms the payment options when he quotes your part. EFT, card or cash are the usual options, but please confirm with him first.<br><br>Tip: confirm the part's condition and fit (with your VIN) <b>before</b> paying.`, chips: ["Find a part", "Warranty?"] };
      case "warranty": return { html: `🛡️ Fair question! Return or exchange terms depend on the part (an engine is different from a mirror), so <b>Fred confirms the terms for your specific part before you buy</b>. Ask him when he quotes you, so everything is clear upfront.`, chips: ["Find a part", "Is it genuine?"] };
      case "new": return { html: `Fred specialises in <b>genuine used originals</b>: factory quality at a much better price than new. 💡 If you specifically need a brand-new part, ask him. He can advise on what's available.`, chips: ["Find a part", "Talk to Fred"] };
      case "otherbrand": return { html: `Fred Auto Spares specialises in <b>Mercedes-Benz only</b>. That focus is what makes him an expert on Benz parts. 🚗<br><br>If you also own a Mercedes, I'm all yours! For other brands, you're welcome to ask Fred whether he can point you to someone.`, chips: ["I have a Mercedes", "Talk to Fred"] };
      case "vinhelp": return { html: vinHelp() + `Sending it with your request helps Fred match the <b>exact part</b> the first time.`, chips: ["Find a part"] };
      case "fit": return { html: `🎯 The surest way to guarantee fit is your <b>VIN (chassis number)</b>. Fred checks the part against it before you buy. Parts can differ even within the same model and year.<br><br>Tell me your model and the part, and add your VIN if you have it.`, chips: ["Find a part", "Where do I find the VIN?"] };
      case "sell": return { html: `🤝 Interested in selling a Mercedes or its parts? Fred may be interested, depending on the model and condition. Send him the details and photos:<div class="fai-acts">${waBtn("Offer to Fred", "Hello Fred, I have a Mercedes-Benz / parts I'd like to sell. Model: , Year: , Condition: ")}</div>`, chips: ["Find a part"] };
      case "human": return { html: `Of course! Here's how to reach <b>Fred</b> directly: 👇<div class="fai-acts">${waBtn("WhatsApp Fred", "Hello Fred, I'm looking for a Mercedes-Benz part.")}${callBtn()}</div><small>${esc(S.PHONE.replace(/(\+256)(\d{3})(\d{3})(\d{3})/, "$1 $2 $3 $4"))}</small><br><br>Tip: if you tell me your model and part first, I'll prepare the message so Fred can answer straight away.`, chips: ["Find a part"] };
      case "unavailable": return { html: unavailableAnswer(), chips: ["Find a part", "Another part"] };
      case "list": {
        const items = S.tray();
        if (!items.length) return { html: `Your enquiry list is empty. Tap <b>+</b> on any part in the catalogue (or <b>+ List</b> here) to add it. Then send everything to Fred in one message. 📋`, chips: ["What parts do you have?", "Find a part"] };
        return { html: `📋 Your list has <b>${items.length} part${items.length > 1 ? "s" : ""}</b>:<ul>${items.map(p => `<li>• ${esc(p.name)}</li>`).join("")}</ul><div class="fai-acts">${waBtn("Send list to Fred", S.trayMessage())}</div>`, chips: ["Add another part"] };
      }
      case "finder": return { html: `Let's do it! 🔍 Tell me <b>your model</b> and <b>the part</b>, for example <i>"Gearbox for E350 W212"</i>. Or use the visual Part Finder:<div class="fai-acts"><button type="button" class="fai-btn ghost" data-fai-go="finder">Open Part Finder</button></div>`, chips: ["C-Class", "E-Class", "ML / GLE", "Sprinter"] };
      case "thanks": return { html: `You're welcome! 🙌 Anything else I can check for you? Fred has parts for every Mercedes-Benz.`, chips: ["Another part", "What parts do you have?"] };
      case "how": return { html: `I'm doing great, thanks for asking! 😊 Ready to hunt down some Mercedes parts. What are you driving?`, chips: ["C-Class", "E-Class", "ML / GLE", "Sprinter"] };
      case "who": return { html: `I'm <b>Fred AI</b> 🤖, the digital assistant for Fred Auto Spares. I help you find the right genuine Mercedes-Benz part and prepare your request, and <b>Fred himself</b> confirms availability and price on WhatsApp.`, chips: ["Find a part", "Talk to Fred"] };
      case "joke": return { html: `Why did the Mercedes go to therapy? 🚗 It had too many <b>unresolved issues</b> under the hood. 😄<br><br>Luckily, Fred has the parts to fix them! What are you driving?`, chips: ["Find a part"] };
    }
    return { html: OFFER_HTML(), chips: ["Find a part"] };
  }

  // chips that map to actions
  const CHIP_ACTIONS = {
    "Another part": () => { resetReq(); return nextQuestion(); },
    "Add another part": () => { resetReq(); return nextQuestion(); },
    "Find a part": () => { resetReq(); return nextQuestion(); },
    "I have a Mercedes": () => { resetReq(); return nextQuestion(); },
    "I know the part": () => { req.part = null; req.partText = null; return nextQuestion(); },
    "Something else": () => { req.asked = "part"; req.active = true; return { html: "No problem. Just type the part you need, e.g. <i>\"rear bumper\"</i> or <i>\"ABS pump\"</i>.", chips: [] }; },
    "Talk to Fred": () => answerIntent("human"),
    "Another question": () => ({ html: "Sure, ask away! 😊", chips: ["What parts do you have?", "Is it genuine?", "Delivery?"] }),
    "Where do I find the VIN?": () => answerIntent("vinhelp"),
    "Is it genuine?": () => answerIntent("genuine"), "Delivery?": () => answerIntent("delivery"), "Payment?": () => answerIntent("payment"),
    "Price?": () => answerIntent("price"), "Warranty?": () => answerIntent("warranty"), "Location?": () => answerIntent("location"),
    "Opening hours?": () => answerIntent("hours"), "What parts do you have?": () => answerIntent("offer"), "Other": () => { resetReq(); req.active = true; req.asked = "model"; return { html: "Which model is it? Type it, e.g. <i>CLK 200</i> or <i>Actros</i>.", chips: [] }; }
  };

  /* ================= conversation loop ================= */
  let queue = Promise.resolve(), started = false;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function send(text) {
    text = (text || "").trim(); if (!text) return;
    queue = queue.then(() => reply(text)).catch(() => {});
  }
  async function reply(text) {
    addMsg("me", text); setChips([]);
    const typing = addMsg("bot", `<span class="fai-typing"><i></i><i></i><i></i></span>`);
    const t0 = performance.now();
    let out;
    try {
      out = !req.active && CHIP_ACTIONS[text] ? CHIP_ACTIONS[text]() : (req.active && CHIP_ACTIONS[text] && /^(Talk to Fred|Something else|Where do I find the VIN\?)$/.test(text) ? CHIP_ACTIONS[text]() : respond(text));
    } catch (e) { out = { html: "Sorry, something went wrong on my side. Please try again, or message Fred directly.", chips: ["Talk to Fred"] }; }
    await sleep(Math.max(0, 650 + Math.min(out.html.length, 700) * 0.6 - (performance.now() - t0)));
    typing.remove(); addMsg("bot", out.html); setChips(out.chips);
  }
  function greet() {
    if (started) return; started = true;
    const h = new Date().getHours();
    addMsg("bot", `${h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"}! 👋 I'm <b>Fred AI</b>, your Mercedes-Benz parts assistant.<br><br>Tell me <b>your model</b> and <b>the part you need</b>, for example <i>"Headlight for C200 W204"</i> or <i>"My ML350 is sagging"</i>, and I'll get it checked with Fred. 🔧`);
    setChips(["What parts do you have?", "Find a part", "Is it genuine?", "Talk to Fred"]);
  }
  function open(state) {
    const o = typeof state === "boolean" ? state : !root.classList.contains("open");
    root.classList.toggle("open", o); fab.setAttribute("aria-expanded", String(o));
    teaser.classList.remove("show"); LS.set("fai-seen", "1");
    if (o) { greet(); if (matchMedia("(hover: hover)").matches) setTimeout(() => input.focus(), 350); }
  }
  fab.addEventListener("click", () => open());
  $(".close").addEventListener("click", () => open(false));
  $(".reset").addEventListener("click", () => { body.innerHTML = ""; resetReq(); misses = 0; started = false; greet(); });
  teaser.addEventListener("click", e => { if (e.target.closest("button")) { teaser.classList.remove("show"); LS.set("fai-seen", "1"); } else open(true); });
  form.addEventListener("submit", e => { e.preventDefault(); const v = input.value; input.value = ""; send(v); });
  addEventListener("keydown", e => { if (e.key === "Escape" && root.classList.contains("open")) open(false); });
  document.addEventListener("click", e => { const t = e.target.closest("[data-open-ai]"); if (t) { e.preventDefault(); open(true); } });
  if (!LS.get("fai-seen")) {
    setTimeout(() => { if (!root.classList.contains("open")) teaser.classList.add("show"); }, 7000);
    setTimeout(() => teaser.classList.remove("show"), 21000);
  }
})();
