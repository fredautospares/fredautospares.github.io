/* =========================================================
   Fred Auto Spares — original part illustrations
   Chrome-style vector art drawn for this site (no logos).
   Replace any card's art with a real photo by giving the part an
   "img" in app.js, e.g. img: "photos/c200-headlight.jpg".
========================================================= */
(() => {
  "use strict";

  // shared gradients, injected once into the page
  const DEFS = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="fa-chrome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#c9d0d8"/>
      <stop offset=".55" stop-color="#5f6872"/><stop offset=".75" stop-color="#aab3bd"/><stop offset="1" stop-color="#eef2f5"/>
    </linearGradient>
    <linearGradient id="fa-chrome-h" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5f6872"/><stop offset=".3" stop-color="#e9edf1"/>
      <stop offset=".55" stop-color="#8a939d"/><stop offset=".8" stop-color="#f6f8fa"/><stop offset="1" stop-color="#6b747e"/>
    </linearGradient>
    <linearGradient id="fa-steel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#a5aeb8"/><stop offset=".5" stop-color="#5a626b"/><stop offset="1" stop-color="#2f353c"/>
    </linearGradient>
    <linearGradient id="fa-dark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a4048"/><stop offset="1" stop-color="#0d1013"/>
    </linearGradient>
    <linearGradient id="fa-red" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff5a52"/><stop offset=".55" stop-color="#c4161c"/><stop offset="1" stop-color="#6e080b"/>
    </linearGradient>
    <linearGradient id="fa-glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#dff4ff" stop-opacity=".95"/><stop offset=".5" stop-color="#7cc7ff" stop-opacity=".45"/><stop offset="1" stop-color="#16324a" stop-opacity=".9"/>
    </linearGradient>
    <linearGradient id="fa-amber" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffcf6e"/><stop offset="1" stop-color="#ff8a00"/>
    </linearGradient>
    <linearGradient id="fa-tail" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff2a2a"/><stop offset=".6" stop-color="#a5060b"/><stop offset="1" stop-color="#3b0003"/>
    </linearGradient>
    <linearGradient id="fa-copper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffd2a1"/><stop offset=".5" stop-color="#c46b2a"/><stop offset="1" stop-color="#6b3210"/>
    </linearGradient>
    <linearGradient id="fa-leather" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a3a2a"/><stop offset=".5" stop-color="#2d1b13"/><stop offset="1" stop-color="#120a06"/>
    </linearGradient>
    <radialGradient id="fa-led" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#bfe6ff"/><stop offset="1" stop-color="#7cc7ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="fa-shadow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
  </defs></svg>`;

  let noShadow = false;
  const shadow = (cx = 100, cy = 138, rx = 70) => noShadow ? "" : `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="7" fill="url(#fa-shadow)"/>`;
  const spokes = (cx, cy, r1, r2, n, w, fill) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const p = (r, d) => `${(cx + Math.cos(a + d) * r).toFixed(1)},${(cy + Math.sin(a + d) * r).toFixed(1)}`;
    return `<polygon points="${p(r1, -w)} ${p(r2, -w * 0.45)} ${p(r2, w * 0.45)} ${p(r1, w)}" fill="${fill}"/>`;
  }).join("");
  const bolts = (cx, cy, r, n, br = 2.6) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r).toFixed(1)}" r="${br}" fill="url(#fa-chrome)" stroke="#2a3036" stroke-width=".6"/>`;
  }).join("");

  const ART = {
    wheel: () => `${shadow(100, 140, 62)}
      <circle cx="100" cy="75" r="62" fill="#0b0d10"/>
      <circle cx="100" cy="75" r="58" fill="none" stroke="#1d2228" stroke-width="7"/>
      <circle cx="100" cy="75" r="50" fill="url(#fa-dark)"/>
      <circle cx="100" cy="75" r="49" fill="none" stroke="url(#fa-chrome)" stroke-width="3"/>
      ${spokes(100, 75, 12, 47, 5, 0.32, "url(#fa-chrome)")}
      ${spokes(100, 75, 14, 45, 5, 0.12, "#3a424b")}
      <circle cx="100" cy="75" r="13" fill="url(#fa-chrome)"/>
      ${bolts(100, 75, 8.5, 5, 1.8)}
      <circle cx="100" cy="75" r="4" fill="#1b2026"/>
      <path d="M58 52 A50 50 0 0 1 128 30" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>`,

    brake: () => `${shadow(100, 140, 64)}
      <circle cx="96" cy="75" r="58" fill="url(#fa-steel)"/>
      <circle cx="96" cy="75" r="56" fill="none" stroke="url(#fa-chrome)" stroke-width="2"/>
      ${Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2; return `<circle cx="${(96 + Math.cos(a) * 44).toFixed(1)}" cy="${(75 + Math.sin(a) * 44).toFixed(1)}" r="1.7" fill="#22272d"/>`; }).join("")}
      <circle cx="96" cy="75" r="30" fill="url(#fa-dark)"/>
      <circle cx="96" cy="75" r="22" fill="url(#fa-chrome)"/>
      ${bolts(96, 75, 14, 5, 2.4)}
      <circle cx="96" cy="75" r="6" fill="#15191d"/>
      <path d="M128 22 C162 34 168 70 160 100 L140 96 C146 74 142 50 120 38 Z" fill="url(#fa-red)" stroke="#3a0406" stroke-width="1"/>
      <rect x="139" y="50" width="14" height="5" rx="2" fill="#fff" fill-opacity=".85" transform="rotate(62 146 52)"/>
      <path d="M134 30 C150 40 156 58 154 76" stroke="#fff" stroke-opacity=".45" stroke-width="2" fill="none"/>`,

    pads: () => `${shadow(100, 136, 72)}
      <g transform="translate(18 28)">
        <path d="M6 20 Q60 -8 120 20 L112 70 Q60 52 14 70 Z" fill="url(#fa-steel)" stroke="#20252a"/>
        <path d="M14 30 Q60 10 110 30 L104 62 Q60 46 20 62 Z" fill="#2b2522"/>
        <path d="M60 22 L58 56" stroke="#121010" stroke-width="2"/>
      </g>
      <g transform="translate(58 56)">
        <path d="M6 20 Q60 -8 120 20 L112 70 Q60 52 14 70 Z" fill="url(#fa-chrome)" stroke="#20252a"/>
        <path d="M14 30 Q60 10 110 30 L104 62 Q60 46 20 62 Z" fill="#3a3330"/>
        <path d="M60 22 L58 56" stroke="#121010" stroke-width="2"/>
        <rect x="96" y="6" width="16" height="6" rx="3" fill="url(#fa-copper)"/>
      </g>`,

    headlight: () => `${shadow(100, 136, 78)}
      <path d="M14 96 C20 50 70 26 150 22 C176 21 190 34 186 56 C182 84 150 104 96 112 C52 118 12 116 14 96 Z" fill="url(#fa-dark)" stroke="url(#fa-chrome)" stroke-width="2.5"/>
      <path d="M24 94 C30 58 74 38 148 34 C168 33 176 42 173 58 C170 80 142 96 96 102 C58 106 22 108 24 94 Z" fill="url(#fa-glass)"/>
      <circle cx="132" cy="62" r="20" fill="#0c1117" stroke="url(#fa-chrome)" stroke-width="2"/>
      <circle cx="132" cy="62" r="14" fill="url(#fa-led)"/>
      <circle cx="86" cy="76" r="15" fill="#0c1117" stroke="url(#fa-chrome)" stroke-width="2"/>
      <circle cx="86" cy="76" r="10" fill="url(#fa-led)"/>
      <path d="M34 92 C56 72 104 56 166 50" stroke="#bfe6ff" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      <path d="M34 92 C56 72 104 56 166 50" stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none"/>
      <path d="M150 28 C170 30 178 38 176 50" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>`,

    taillight: () => `${shadow(100, 134, 78)}
      <path d="M16 40 L176 26 C186 26 190 34 188 44 L182 96 C180 106 172 110 162 108 L24 100 C14 99 10 92 12 82 Z" fill="url(#fa-tail)" stroke="url(#fa-chrome)" stroke-width="2.5"/>
      <path d="M30 50 L174 38 L170 62 L28 70 Z" fill="#ff4a4a" fill-opacity=".55"/>
      ${Array.from({ length: 7 }, (_, i) => `<rect x="${36 + i * 19}" y="${54 - i * 1.6}" width="12" height="4" rx="2" fill="#ffd6d6"/>`).join("")}
      <path d="M32 78 L168 72 L166 92 L34 94 Z" fill="#2a0204" fill-opacity=".7"/>
      <rect x="120" y="76" width="40" height="12" rx="3" fill="url(#fa-amber)" fill-opacity=".85"/>
      <path d="M26 44 L170 32" stroke="#fff" stroke-opacity=".45" stroke-width="1.6"/>`,

    engine: () => `${shadow(100, 140, 80)}
      <rect x="34" y="40" width="132" height="70" rx="8" fill="url(#fa-steel)" stroke="#1c2126"/>
      <rect x="44" y="20" width="112" height="28" rx="6" fill="url(#fa-dark)" stroke="url(#fa-chrome)" stroke-width="1.5"/>
      <rect x="58" y="25" width="84" height="16" rx="4" fill="url(#fa-chrome)"/>
      <text x="100" y="37" font-family="Arial, sans-serif" font-weight="700" font-size="9" text-anchor="middle" fill="#2a3036" letter-spacing="2">V6 &#183; 3.5</text>
      ${[0, 1, 2, 3].map(i => `<rect x="${48 + i * 28}" y="54" width="20" height="30" rx="3" fill="url(#fa-dark)"/><circle cx="${58 + i * 28}" cy="62" r="4" fill="url(#fa-chrome)"/>`).join("")}
      <circle cx="30" cy="92" r="16" fill="url(#fa-dark)" stroke="url(#fa-chrome)" stroke-width="2"/>
      <circle cx="30" cy="92" r="6" fill="url(#fa-chrome)"/>
      <path d="M30 76 C60 74 70 120 30 108" stroke="#111" stroke-width="3" fill="none"/>
      <rect x="40" y="108" width="122" height="18" rx="5" fill="url(#fa-dark)"/>
      <path d="M166 60 C186 60 186 90 166 92" stroke="url(#fa-chrome)" stroke-width="6" fill="none"/>`,

    turbo: () => `${shadow(100, 140, 70)}
      <path d="M70 75 m-44 0 a44 44 0 1 0 88 0 a44 44 0 1 0 -88 0" fill="url(#fa-steel)" stroke="#1d2227"/>
      <path d="M70 75 m-44 0 a44 44 0 0 1 44 -44 L114 31 L114 58 L84 58" fill="url(#fa-chrome)" opacity=".9"/>
      <circle cx="70" cy="75" r="24" fill="#14181c" stroke="url(#fa-chrome)" stroke-width="3"/>
      ${spokes(70, 75, 4, 22, 9, 0.18, "url(#fa-chrome)")}
      <circle cx="70" cy="75" r="4" fill="url(#fa-chrome)"/>
      <rect x="112" y="60" width="26" height="30" rx="4" fill="url(#fa-dark)"/>
      <circle cx="160" cy="75" r="30" fill="url(#fa-copper)" stroke="#4a2008" stroke-width="2"/>
      <circle cx="160" cy="75" r="14" fill="#2a160a"/>
      <rect x="146" y="100" width="28" height="22" rx="4" fill="url(#fa-copper)"/>`,

    gearbox: () => `${shadow(100, 140, 80)}
      <path d="M22 50 L70 30 L150 34 C172 36 182 54 180 74 L176 104 C174 116 164 122 150 122 L60 118 C40 116 26 104 24 88 Z" fill="url(#fa-steel)" stroke="#1b2025" stroke-width="1.5"/>
      <path d="M22 50 L70 30 L74 112 L60 118 C40 116 26 104 24 88 Z" fill="url(#fa-chrome)" opacity=".75"/>
      ${[0, 1, 2, 3, 4].map(i => `<path d="M${92 + i * 16} 38 L${90 + i * 16} 116" stroke="#2d343b" stroke-width="2"/>`).join("")}
      ${bolts(46, 74, 22, 10, 2.2)}
      <circle cx="46" cy="74" r="12" fill="url(#fa-dark)"/>
      <circle cx="46" cy="74" r="5" fill="url(#fa-chrome)"/>
      <rect x="120" y="86" width="42" height="18" rx="4" fill="url(#fa-dark)"/>
      <text x="141" y="99" font-family="Arial, sans-serif" font-size="9" font-weight="700" text-anchor="middle" fill="#c9d0d8">7G</text>`,

    shock: () => `${shadow(100, 142, 40)}
      <rect x="92" y="6" width="16" height="44" rx="4" fill="url(#fa-chrome-h)"/>
      <path d="M78 20 L122 20 L118 28 L82 28 Z" fill="url(#fa-dark)"/>
      ${Array.from({ length: 7 }, (_, i) => `<ellipse cx="100" cy="${40 + i * 11}" rx="30" ry="6" fill="none" stroke="url(#fa-red)" stroke-width="5"/>`).join("")}
      <rect x="86" y="50" width="28" height="74" rx="6" fill="url(#fa-steel)"/>
      <path d="M70 116 L130 116 L126 124 L74 124 Z" fill="url(#fa-dark)"/>
      <circle cx="100" cy="132" r="9" fill="url(#fa-dark)" stroke="url(#fa-chrome)" stroke-width="2"/>`,

    mirror: () => `${shadow(100, 138, 70)}
      <path d="M30 40 C40 20 150 16 172 34 C186 46 184 92 166 106 C140 124 52 122 34 104 C20 90 20 56 30 40 Z" fill="url(#fa-dark)" stroke="url(#fa-chrome)" stroke-width="2.5"/>
      <path d="M40 46 C50 30 146 28 164 42 C174 52 172 88 158 98 C136 112 58 110 44 98 C32 86 32 58 40 46 Z" fill="url(#fa-glass)"/>
      <path d="M52 50 L150 40" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>
      <path d="M40 92 C80 104 130 104 162 90" stroke="url(#fa-amber)" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M30 70 L8 78 L10 100 L34 96" fill="url(#fa-dark)"/>`,

    radiator: () => `${shadow(100, 140, 82)}
      <rect x="22" y="20" width="156" height="104" rx="6" fill="url(#fa-dark)" stroke="url(#fa-chrome)" stroke-width="2"/>
      <rect x="32" y="30" width="136" height="84" fill="#20262c"/>
      ${Array.from({ length: 22 }, (_, i) => `<path d="M${34 + i * 6.2} 30 L${34 + i * 6.2} 114" stroke="url(#fa-chrome)" stroke-width="1.4" opacity=".75"/>`).join("")}
      ${Array.from({ length: 6 }, (_, i) => `<path d="M32 ${38 + i * 14} L168 ${38 + i * 14}" stroke="#0e1114" stroke-width="2"/>`).join("")}
      <rect x="10" y="30" width="14" height="84" rx="4" fill="url(#fa-steel)"/>
      <rect x="176" y="30" width="14" height="84" rx="4" fill="url(#fa-steel)"/>
      <rect x="182" y="40" width="14" height="10" rx="3" fill="url(#fa-chrome)"/>`,

    alternator: () => `${shadow(100, 140, 64)}
      <circle cx="104" cy="76" r="50" fill="url(#fa-steel)" stroke="#1b2025" stroke-width="1.5"/>
      ${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<rect x="${(104 + Math.cos(a) * 36 - 3).toFixed(1)}" y="${(76 + Math.sin(a) * 36 - 9).toFixed(1)}" width="6" height="18" rx="2" fill="#20262c" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${(104 + Math.cos(a) * 36).toFixed(1)} ${(76 + Math.sin(a) * 36).toFixed(1)})"/>`; }).join("")}
      <circle cx="104" cy="76" r="22" fill="url(#fa-chrome)"/>
      ${Array.from({ length: 6 }, (_, i) => `<path d="M104 76 L${(104 + Math.cos(i) * 20).toFixed(1)} ${(76 + Math.sin(i) * 20).toFixed(1)}" stroke="#3c444c" stroke-width="2"/>`).join("")}
      <circle cx="104" cy="76" r="7" fill="url(#fa-dark)"/>
      <rect x="40" y="36" width="20" height="12" rx="3" fill="url(#fa-copper)"/>
      <path d="M160 60 L184 52 L186 64 L162 70 Z" fill="url(#fa-dark)"/>`,

    ecu: () => `${shadow(100, 138, 76)}
      <rect x="26" y="30" width="148" height="88" rx="8" fill="url(#fa-steel)" stroke="url(#fa-chrome)" stroke-width="2"/>
      ${Array.from({ length: 9 }, (_, i) => `<rect x="${36 + i * 15}" y="38" width="9" height="40" rx="2" fill="#2f363d"/>`).join("")}
      <rect x="40" y="86" width="72" height="24" rx="4" fill="url(#fa-dark)"/>
      ${Array.from({ length: 10 }, (_, i) => `<rect x="${45 + i * 6.4}" y="92" width="3" height="12" fill="url(#fa-copper)"/>`).join("")}
      <rect x="120" y="86" width="44" height="24" rx="4" fill="url(#fa-dark)"/>
      <circle cx="152" cy="98" r="4" fill="#3cff9a"/>
      <circle cx="138" cy="98" r="4" fill="#7cc7ff"/>`,

    steering: () => `${shadow(100, 140, 64)}
      <circle cx="100" cy="74" r="56" fill="none" stroke="url(#fa-leather)" stroke-width="15"/>
      <circle cx="100" cy="74" r="56" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="1" stroke-dasharray="2 3"/>
      <path d="M44 78 L80 84 C86 96 114 96 120 84 L156 78" stroke="url(#fa-chrome)" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M100 96 L100 128" stroke="url(#fa-chrome)" stroke-width="10" stroke-linecap="round"/>
      <circle cx="100" cy="80" r="20" fill="url(#fa-dark)" stroke="url(#fa-chrome)" stroke-width="2.5"/>
      <circle cx="100" cy="80" r="8" fill="none" stroke="url(#fa-chrome)" stroke-width="2"/>
      <rect x="64" y="72" width="12" height="7" rx="2" fill="#5a646e"/><rect x="124" y="72" width="12" height="7" rx="2" fill="#5a646e"/>`,

    seat: () => `${shadow(100, 140, 66)}
      <path d="M70 10 C96 6 112 10 116 22 L124 86 C126 96 118 102 108 102 L74 102 C64 102 58 96 58 86 L56 24 C56 16 62 11 70 10 Z" fill="url(#fa-leather)" stroke="#0a0604"/>
      ${[0, 1, 2, 3].map(i => `<path d="M${64} ${32 + i * 16} C80 ${36 + i * 16} 100 ${36 + i * 16} ${116} ${32 + i * 16}" stroke="#7a5640" stroke-opacity=".7" stroke-width="1.4" fill="none"/>`).join("")}
      <rect x="72" y="0" width="38" height="16" rx="7" fill="url(#fa-leather)" stroke="#0a0604"/>
      <path d="M50 100 C50 92 60 88 74 88 L152 92 C164 93 170 100 168 110 L164 120 C162 126 156 128 148 128 L62 126 C54 126 50 120 50 112 Z" fill="url(#fa-leather)" stroke="#0a0604"/>
      <path d="M60 108 L160 110" stroke="#7a5640" stroke-opacity=".7" stroke-width="1.4"/>
      <rect x="64" y="128" width="96" height="6" rx="3" fill="url(#fa-chrome-h)"/>`,

    injector: () => `${shadow(100, 140, 50)}
      <g transform="rotate(-28 100 75)">
        <rect x="88" y="4" width="24" height="26" rx="5" fill="url(#fa-dark)"/>
        <rect x="92" y="10" width="16" height="10" rx="2" fill="url(#fa-copper)"/>
        <rect x="84" y="30" width="32" height="44" rx="6" fill="url(#fa-chrome-h)"/>
        <rect x="84" y="46" width="32" height="6" fill="#2f363d"/>
        <rect x="90" y="74" width="20" height="40" rx="4" fill="url(#fa-steel)"/>
        <rect x="88" y="90" width="24" height="5" fill="#1b2025"/>
        <path d="M94 114 L106 114 L102 138 L98 138 Z" fill="url(#fa-chrome-h)"/>
      </g>`,

    cluster: () => `${shadow(100, 140, 82)}
      <path d="M14 104 C14 50 40 26 100 26 C160 26 186 50 186 104 Z" fill="url(#fa-dark)" stroke="url(#fa-chrome)" stroke-width="2.5"/>
      ${[[62, 80], [138, 80]].map(([cx, cy]) => `
        <circle cx="${cx}" cy="${cy}" r="32" fill="#06080a" stroke="url(#fa-chrome)" stroke-width="2"/>
        ${Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.8 + i * 0.14); return `<path d="M${(cx + Math.cos(a) * 26).toFixed(1)} ${(cy + Math.sin(a) * 26).toFixed(1)} L${(cx + Math.cos(a) * 30).toFixed(1)} ${(cy + Math.sin(a) * 30).toFixed(1)}" stroke="#d6e4ee" stroke-width="1.6"/>`; }).join("")}
        <path d="M${cx} ${cy} L${cx + 18} ${cy - 14}" stroke="#ff4a3a" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${cy}" r="4" fill="url(#fa-chrome)"/>`).join("")}
      <rect x="88" y="58" width="24" height="34" rx="3" fill="#0b1720" stroke="#7cc7ff" stroke-opacity=".5"/>
      <rect x="92" y="64" width="16" height="3" fill="#7cc7ff"/><rect x="92" y="72" width="12" height="3" fill="#7cc7ff" opacity=".6"/>`,

    door: () => `${shadow(100, 140, 76)}
      <path d="M30 60 L62 20 L170 20 C178 20 182 26 182 34 L182 116 C182 124 176 130 168 130 L38 130 C32 130 28 124 28 118 Z" fill="url(#fa-steel)" stroke="url(#fa-chrome)" stroke-width="2"/>
      <path d="M42 58 L68 30 L168 30 L168 60 Z" fill="url(#fa-glass)" stroke="#20262c" stroke-width="1.5"/>
      <path d="M40 74 L176 74" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
      <rect x="128" y="84" width="34" height="8" rx="4" fill="url(#fa-chrome-h)"/>
      <path d="M34 108 L178 108" stroke="#2b3238" stroke-width="2"/>`
  };

  window.FA_ART = {
    defs: DEFS,
    kinds: Object.keys(ART),
    svg(kind, cls = "", withoutShadow = false) {
      const draw = ART[kind] || ART.wheel;
      noShadow = withoutShadow;
      const out = `<svg class="part-art ${cls}" viewBox="0 0 200 150" role="img" aria-hidden="true">${draw()}</svg>`;
      noShadow = false;
      return out;
    }
  };
})();
