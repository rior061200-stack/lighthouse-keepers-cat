/* The Lighthouse Keeper's Cat — original point & click adventure.
   No external assets, no network requests. All art is inline SVG. */
'use strict';

/* ---------- tiny WebAudio bleeps (created only after a user gesture) ---------- */
let audioCtx = null, soundOn = true;
function beep(freq, dur, type, vol, when) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + (when || 0);
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* audio unavailable — game still plays */ }
}
const sfx = {
  click: () => beep(520, 0.07, 'triangle', 0.08),
  take:  () => { beep(660, 0.09, 'sine', 0.12); beep(880, 0.12, 'sine', 0.12, 0.09); },
  use:   () => { beep(440, 0.1, 'triangle', 0.1); beep(660, 0.14, 'triangle', 0.1, 0.1); },
  bad:   () => beep(160, 0.25, 'sawtooth', 0.07),
  win:   () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.28, 'sine', 0.13, i * 0.13)),
  lose:  () => [392, 330, 262, 196].forEach((f, i) => beep(f, 0.3, 'triangle', 0.1, i * 0.16)),
  meow:  () => { beep(740, 0.12, 'sine', 0.1); beep(990, 0.16, 'sine', 0.09, 0.1); }
};

/* ---------- item icons (small inline SVGs) ---------- */
const ICONS = {
  key: '<svg viewBox="0 0 48 48"><circle cx="15" cy="15" r="8" fill="none" stroke="#e8b73c" stroke-width="5"/><path d="M21 21 L40 40 M34 34 l5-5 M39 39 l4-4" stroke="#e8b73c" stroke-width="5" stroke-linecap="round"/></svg>',
  oil: '<svg viewBox="0 0 48 48"><path d="M14 18 h14 l6 8 v12 a4 4 0 0 1-4 4 H18 a4 4 0 0 1-4-4 V18z" fill="#4c8a35"/><path d="M28 18 L38 8" stroke="#4c8a35" stroke-width="5" stroke-linecap="round"/><path d="M16 26 h12" stroke="#d9f0c9" stroke-width="3" stroke-linecap="round"/></svg>',
  apple: '<svg viewBox="0 0 48 48"><path d="M24 14 C16 6 6 14 9 26 C11 35 18 42 24 40 C30 42 37 35 39 26 C42 14 32 6 24 14z" fill="#d94f3d"/><path d="M24 14 C24 8 28 5 33 4" stroke="#7d5732" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M28 10 q8-4 10 3 q-6 5-10-3" fill="#4c8a35"/></svg>',
  matches: '<svg viewBox="0 0 48 48"><rect x="8" y="16" width="32" height="20" rx="3" fill="#b5763a"/><rect x="8" y="16" width="32" height="8" fill="#8a5a2b"/><rect x="12" y="8" width="4" height="12" rx="2" fill="#e8cfa3"/><circle cx="14" cy="7" r="3" fill="#d94f3d"/><rect x="22" y="8" width="4" height="12" rx="2" fill="#e8cfa3"/><circle cx="24" cy="7" r="3" fill="#d94f3d"/></svg>',
  rag: '<svg viewBox="0 0 48 48"><rect x="10" y="12" width="28" height="24" rx="4" fill="#7fb3e8"/><path d="M10 20 h28 M10 28 h28" stroke="#5b8fc4" stroke-width="3"/><path d="M18 12 v24" stroke="#a8c8ec" stroke-width="3"/></svg>',
  look: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="13" fill="none" stroke="#ffe9a8" stroke-width="4"/><circle cx="24" cy="24" r="5" fill="#ffe9a8"/><path d="M34 34 L44 44" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round"/></svg>',
  talk: '<svg viewBox="0 0 48 48"><path d="M8 12 h32 v20 H26 l-8 8 v-8 H8 z" fill="#ffe9a8"/><circle cx="17" cy="22" r="2.6" fill="#2a2113"/><circle cx="25" cy="22" r="2.6" fill="#2a2113"/><circle cx="33" cy="22" r="2.6" fill="#2a2113"/></svg>',
  walk: '<svg viewBox="0 0 48 48"><path d="M24 6 L38 24 L24 42 L10 24 Z" fill="#8fd07a" stroke="#2f4a61" stroke-width="2"/><path d="M24 14 L24 34" stroke="#2f4a61" stroke-width="3"/></svg>',
  take: '<svg viewBox="0 0 48 48"><path d="M14 10 h20 v12 a10 10 0 0 1-20 0 z" fill="#ffe9a8"/><path d="M24 32 v8" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round"/></svg>',
  use: '<svg viewBox="0 0 48 48"><path d="M12 36 L28 20 M28 20 l8-8 M28 20 l-2 10 M28 20 l10-2" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="12" r="4" fill="#ffe9a8"/></svg>',
  lock: '<svg viewBox="0 0 48 48"><rect x="12" y="20" width="24" height="18" rx="3" fill="#d9a441"/><path d="M16 20 v-6 a8 8 0 0 1 16 0 v6" fill="none" stroke="#d9a441" stroke-width="4"/></svg>'
};
const ITEM_NAMES = { key: 'Brass Key', oil: 'Oil Can', apple: 'Red Apple', matches: 'Matches', rag: 'Clean Rag' };

/* ---------- Mara, the keeper (drawn once, positioned per scene) ---------- */
const MARA_SVG = `<svg viewBox="0 0 110 190" width="110" height="190" aria-hidden="true">
  <ellipse cx="55" cy="182" rx="34" ry="7" fill="rgba(0,0,0,.3)"/>
  <path d="M38 178 L42 150 L68 150 L72 178 Z" fill="#5b4632"/>
  <path d="M36 152 C30 110 34 78 55 74 C76 78 80 110 74 152 C66 158 44 158 36 152Z" fill="#f2c230"/>
  <path d="M36 152 C30 110 34 78 55 74 L55 158 C44 158 38 156 36 152Z" fill="#e0aa1e"/>
  <circle cx="55" cy="58" r="20" fill="#f2c9a0"/>
  <path d="M33 56 C30 34 42 26 55 26 C68 26 80 34 77 56 C70 46 40 46 33 56Z" fill="#f2c230"/>
  <path d="M30 58 Q55 44 80 58 L80 52 Q55 38 30 52Z" fill="#d9a41e"/>
  <circle cx="47" cy="58" r="2.6" fill="#2a2113"/><circle cx="63" cy="58" r="2.6" fill="#2a2113"/>
  <path d="M49 68 Q55 72 61 68" stroke="#2a2113" stroke-width="2" fill="none" stroke-linecap="round"/>
  <circle cx="42" cy="66" r="4" fill="#e89a7a" opacity=".7"/><circle cx="68" cy="66" r="4" fill="#e89a7a" opacity=".7"/>
  <path d="M40 96 Q30 120 34 138" stroke="#f2c230" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M70 96 Q80 120 76 138" stroke="#f2c230" stroke-width="9" fill="none" stroke-linecap="round"/>
</svg>`;

/* ---------- scenes: painted SVG backdrops ---------- */
function catSVG(x, y, s, asleep) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="34" ry="16" fill="#e8862e"/>
    <path d="M28 -6 q22 2 26 16 q-14 4 -26 -6z" fill="#e8862e"/>
    <circle cx="-26" cy="-16" r="15" fill="#e8862e"/>
    <path d="M-38 -26 l4 -10 8 8z M-20 -30 l8 -6 2 11z" fill="#e8862e"/>
    <path d="M-8 -20 q10 -8 20 -2" stroke="#b96a1e" stroke-width="3" fill="none"/>
    <path d="M4 -12 q10 -6 18 0" stroke="#b96a1e" stroke-width="3" fill="none"/>
    ${asleep
      ? '<path d="M-32 -18 q3 3 6 0 M-22 -18 q3 3 6 0" stroke="#5b4632" stroke-width="2" fill="none" stroke-linecap="round"/>'
      : '<circle cx="-30" cy="-18" r="2.4" fill="#2a2113"/><circle cx="-20" cy="-18" r="2.4" fill="#2a2113"/>'}
    <path d="M-34 -8 q4 3 8 0" stroke="#5b4632" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>`;
}

const SCENES = {
  cottage: {
    name: "The Keeper's Cottage",
    mara: { left: '6%', bottom: '16%' },
    svg: `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
      <rect width="1280" height="520" fill="url(#wallGrad)"/>
      <rect y="520" width="1280" height="200" fill="url(#woodGrad)"/>
      <path d="M0 560 H1280 M0 620 H1280 M0 680 H1280" stroke="#6b4a2f" stroke-width="3" opacity=".6"/>
      <g><rect x="90" y="80" width="270" height="230" rx="8" fill="#7d5732"/>
        <rect x="104" y="94" width="242" height="202" fill="url(#skyDay)"/>
        <rect x="104" y="230" width="242" height="66" fill="url(#seaGrad)"/>
        <path d="M104 240 q30 -12 60 0 t60 0 t60 0 t62 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
        <path d="M225 94 v202 M104 195 h242" stroke="#7d5732" stroke-width="10"/>
        <circle cx="300" cy="130" r="24" fill="#fff3b0"/></g>
      <g><rect x="880" y="280" width="310" height="240" fill="#9a8f80"/>
        <rect x="900" y="300" width="270" height="220" fill="#8a7f70"/>
        <rect x="950" y="360" width="170" height="160" rx="8" fill="#2a2113"/>
        <path d="M970 500 h130 l-14 -44 h-102z" fill="#7d5732"/>
        <path d="M985 470 q10 -26 22 -10 q6 -18 18 -4" stroke="#e8862e" stroke-width="5" fill="none" stroke-linecap="round"/>
        <rect x="870" y="262" width="330" height="22" rx="6" fill="#7d5732"/></g>
      <g><rect x="430" y="430" width="300" height="18" rx="6" fill="#a97c50"/>
        <rect x="448" y="448" width="16" height="110" fill="#7d5732"/><rect x="696" y="448" width="16" height="110" fill="#7d5732"/>
        <g transform="translate(560 408)"><circle cx="0" cy="0" r="11" fill="none" stroke="#e8b73c" stroke-width="6"/><path d="M8 8 L30 30 M24 24 l7-7 M28 28 l5-5" stroke="#e8b73c" stroke-width="6" stroke-linecap="round"/></g></g>
      <g><rect x="560" y="170" width="230" height="14" rx="5" fill="#7d5732"/>
        <path d="M600 128 h40 l16 18 v26 a6 6 0 0 1-6 6 h-44 a6 6 0 0 1-6-6 v-26z" fill="#4c8a35"/>
        <path d="M640 128 L662 104" stroke="#4c8a35" stroke-width="7" stroke-linecap="round"/></g>
      <ellipse cx="640" cy="640" rx="230" ry="36" fill="#a34d4d"/>
      <ellipse cx="640" cy="640" rx="180" ry="24" fill="#c06a5a"/>
      ${catSVG(700, 628, 1.5, true)}
      <g><rect x="1130" y="170" width="120" height="350" rx="8" fill="#7d5732"/>
        <rect x="1144" y="186" width="92" height="320" rx="4" fill="#a97c50"/>
        <circle cx="1226" cy="350" r="8" fill="#e8b73c"/></g>
      <g><rect x="420" y="90" width="120" height="90" rx="6" fill="#f7ecd2" stroke="#7d5732" stroke-width="6"/>
        <path d="M440 160 q40 -70 80 0" stroke="#3f7ea6" stroke-width="5" fill="none"/></g>
      <circle cx="640" cy="60" r="26" fill="#ffe9a8"/><path d="M640 96 v22" stroke="#7d5732" stroke-width="6"/>
    </svg>`,
    hotspots: [
      { id: 'key', x: 44, y: 57, icon: 'take', label: 'Brass key', show: s => !s.flags.keyTaken,
        act: s => { s.flags.keyTaken = true; s.inv.push('key'); sfx.take(); say('Mara', 'The shed key — I knew I left it on the table. One thing found, two to go.'); spend(s, 1); } },
      { id: 'oil', x: 49, y: 18, icon: 'take', label: 'Oil can', show: s => !s.flags.oilTaken,
        act: s => { s.flags.oilTaken = true; s.inv.push('oil'); sfx.take(); say('Mara', 'Lamp oil, full to the brim. The great lamp drinks a lot — this should do it.'); spend(s, 1); } },
      { id: 'cat', x: 55, y: 87, icon: 'talk', label: 'Biscuit the cat', show: () => true,
        act: s => {
          if (s.selected === 'apple') { useAppleOnCat(s); return; }
          sfx.meow();
          say('Biscuit', s.flags.catFed ? 'Purrr. Biscuit is full, warm and very pleased with herself.' : 'Mrrp? Biscuit blinks at you, then looks pointedly at her empty food bowl.');
        } },
      { id: 'fire', x: 82, y: 58, icon: 'look', label: 'Cold fireplace', show: () => true,
        act: s => say('Mara', 'The fire is out and the cottage is cold. No time for that — the lamp needs oil, not firewood.') },
      { id: 'window', x: 18, y: 24, icon: 'look', label: 'Window to the sea', show: () => true,
        act: s => say('Mara', 'Grey waves, black clouds. The storm will be here soon — the lamp must be lit first.') },
      { id: 'door-garden', x: 92, y: 48, icon: 'walk', label: 'Out to the garden', nav: 'garden', show: () => true,
        act: s => { sfx.click(); goTo(s, 'garden'); } }
    ]
  },

  garden: {
    name: 'The Cliff Garden',
    mara: { left: '42%', bottom: '8%' },
    svg: `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
      <rect width="1280" height="470" fill="url(#skyDay)"/>
      <circle cx="1080" cy="100" r="46" fill="#fff3b0"/>
      <g fill="#fff" opacity=".85"><ellipse cx="260" cy="110" rx="90" ry="26"/><ellipse cx="330" cy="130" rx="70" ry="20"/><ellipse cx="700" cy="80" rx="80" ry="22"/></g>
      <rect y="420" width="1280" height="60" fill="url(#seaGrad)"/>
      <path d="M0 440 q40 -10 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>
      <rect y="470" width="1280" height="250" fill="url(#grassGrad)"/>
      <ellipse cx="640" cy="700" rx="420" ry="46" fill="#e8d9b8" opacity=".85"/>
      <g><rect x="60" y="330" width="220" height="150" fill="url(#wallGrad)"/><path d="M40 340 L170 240 L300 340 Z" fill="#a34d4d"/>
        <rect x="140" y="400" width="60" height="80" fill="#7d5732"/><circle cx="192" cy="440" r="5" fill="#e8b73c"/>
        <rect x="90" y="360" width="50" height="50" fill="#bfe0f5" stroke="#7d5732" stroke-width="5"/></g>
      <g><rect x="560" y="330" width="26" height="150" fill="#7d5732"/>
        <circle cx="573" cy="280" r="95" fill="#4c8a35"/><circle cx="500" cy="330" r="60" fill="#5da244"/><circle cx="650" cy="330" r="62" fill="#5da244"/>
        <circle cx="520" cy="300" r="10" fill="#d94f3d"/><circle cx="600" cy="250" r="10" fill="#d94f3d"/><circle cx="640" cy="320" r="10" fill="#d94f3d"/><circle cx="480" cy="350" r="10" fill="#d94f3d"/></g>
      <g><rect x="920" y="360" width="220" height="130" fill="#8a5a2b"/><path d="M900 370 L1030 300 L1160 370 Z" fill="#6b4a2f"/>
        <rect x="1000" y="420" width="60" height="70" fill="#5b4632"/>
        <g transform="translate(1030 448)"><rect x="-14" y="-14" width="28" height="24" rx="3" fill="#d9a441"/><path d="M-10 -12 v-6 a10 10 0 0 1 20 0 v6" fill="none" stroke="#d9a441" stroke-width="4"/></g></g>
      <g><ellipse cx="330" cy="600" rx="70" ry="18" fill="#8a8f96"/><rect x="290" y="520" width="80" height="70" rx="8" fill="#9aa0a8"/>
        <path d="M280 525 L330 480 L380 525 Z" fill="#7d5732"/><rect x="322" y="470" width="16" height="60" fill="#7d5732"/>
        <rect x="310" y="540" width="40" height="26" fill="#6b4a2f"/></g>
      <path d="M1080 720 L1180 480 L1240 480 L1160 720 Z" fill="#d8cbb2"/>
      <path d="M1090 700 L1190 470" stroke="#c9b896" stroke-width="4" stroke-dasharray="14 10"/>
      <g id="garden-cat">${catSVG(790, 625, 1.0, false)}</g>
    </svg>`,
    hotspots: [
      { id: 'shed', x: 81, y: 62, icon: 'lock', label: 'Locked shed', show: s => !s.flags.shedOpen,
        act: s => {
          if (s.selected === 'key' || s.inv.includes('key')) {
            s.flags.shedOpen = true; s.inv = s.inv.filter(i => i !== 'key'); s.selected = null; sfx.use();
            say('Mara', 'Click! The shed swings open. Matches and a clean rag hang just inside — exactly what the lamp needs.');
            spend(s, 1);
          } else { sfx.bad(); say('Mara', 'Locked tight. The key must be somewhere in the cottage — I always leave it on the table.'); }
        } },
      { id: 'matches', x: 81, y: 62, icon: 'take', label: 'Matches', show: s => s.flags.shedOpen && !s.flags.matchesTaken,
        act: s => { s.flags.matchesTaken = true; s.inv.push('matches'); sfx.take(); say('Mara', 'Dry matches, thank goodness. A flame is the last thing the lamp needs.'); spend(s, 1); } },
      { id: 'rag', x: 85, y: 62, icon: 'take', label: 'Clean rag', show: s => s.flags.shedOpen && !s.flags.ragTaken,
        act: s => { s.flags.ragTaken = true; s.inv.push('rag'); sfx.take(); say('Mara', 'A clean rag for the lamp glass. Salt and soot make the light dim — this will shine it up.'); spend(s, 1); } },
      { id: 'tree', x: 45, y: 45, icon: 'take', label: 'Apple tree', show: s => !s.flags.appleTaken,
        act: s => { s.flags.appleTaken = true; s.inv.push('apple'); sfx.take(); say('Mara', 'A crisp red apple. Biscuit loves these — and a happy cat is good luck before a storm.'); spend(s, 1); } },
      { id: 'well', x: 26, y: 78, icon: 'look', label: 'Old well', show: () => true,
        act: s => say('Mara', 'The old well. Its bucket rope is frayed and the water is too brackish for the lamp — best leave it be.') },
      { id: 'cat2', x: 60, y: 85, icon: 'talk', label: 'Biscuit the cat', show: s => !s.flags.catFed,
        act: s => {
          if (s.selected === 'apple') { useAppleOnCat(s); return; }
          sfx.meow(); say('Biscuit', 'Mrrp! Biscuit weaves around your legs, hoping for a treat from the apple tree.');
        } },
      { id: 'path-light', x: 91, y: 70, icon: 'walk', label: 'Path to the lighthouse', nav: 'lighthouse', show: () => true,
        act: s => { sfx.click(); goTo(s, 'lighthouse'); } },
      { id: 'door-cottage', x: 13, y: 55, icon: 'walk', label: 'Back to the cottage', nav: 'cottage', show: () => true,
        act: s => { sfx.click(); goTo(s, 'cottage'); } }
    ]
  },

  lighthouse: {
    name: 'The Lighthouse',
    mara: { left: '38%', bottom: '6%' },
    svg: `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
      <rect width="1280" height="480" fill="url(#skyStorm)"/>
      <g fill="#5b6b7a"><ellipse cx="300" cy="120" rx="150" ry="40"/><ellipse cx="800" cy="80" rx="180" ry="44"/><ellipse cx="1150" cy="170" rx="140" ry="36"/></g>
      <path d="M250 130 q12 -12 24 0 M300 100 q12 -12 24 0 M950 150 q12 -12 24 0" stroke="#2a2113" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect y="470" width="1280" height="250" fill="url(#seaGrad)"/>
      <path d="M0 500 q40 -14 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" stroke="#cfe8f7" stroke-width="3" fill="none" opacity=".5"/>
      <path d="M0 720 L0 640 L220 600 L380 720 Z" fill="#6b6f75"/>
      <path d="M900 720 L1080 620 L1280 660 L1280 720 Z" fill="#5b5f66"/>
      <path d="M380 720 L520 660 L760 660 L900 720 Z" fill="#7d8187"/>
      <g><rect x="560" y="120" width="170" height="560" fill="url(#towerGrad)"/>
        <rect x="560" y="240" width="170" height="52" fill="#c05a4a"/><rect x="560" y="420" width="170" height="52" fill="#c05a4a"/>
        <rect x="540" y="96" width="210" height="26" rx="6" fill="#5b4632"/>
        <rect x="580" y="40" width="130" height="58" fill="#2a2113"/>
        <rect x="596" y="52" width="26" height="34" fill="#8a93a0"/><rect x="632" y="52" width="26" height="34" fill="#8a93a0"/><rect x="668" y="52" width="26" height="34" fill="#8a93a0"/>
        <path d="M570 40 L645 8 L720 40 Z" fill="#a34d4d"/>
        <rect x="620" y="580" width="60" height="100" rx="8" fill="#3c2f22"/>
        <circle cx="672" cy="632" r="6" fill="#e8b73c"/>
        <path d="M620 580 h60 M620 612 h60" stroke="#6b4a2f" stroke-width="4"/></g>
      <g><rect x="300" y="600" width="60" height="46" fill="#e8b73c"/><rect x="360" y="612" width="52" height="34" fill="#d9a441"/></g>
    </svg>`,
    hotspots: [
      { id: 'door', x: 50, y: 86, icon: 'lock', label: 'Stuck tower door', show: s => !s.flags.doorOpen,
        act: s => {
          if (s.selected === 'oil' || s.inv.includes('oil')) {
            s.flags.doorOpen = true; s.selected = null; sfx.use();
            say('Mara', 'A squeak, a groan — the oiled hinges give way! The tower stairs are open. Up we go. (The can still has plenty left for the lamp.)');
            spend(s, 1);
          } else { sfx.bad(); say('Mara', 'Stuck fast — salt rust has seized the hinges. This door needs oil, and I have an oil can somewhere…'); }
        } },
      { id: 'stairs', x: 50, y: 86, icon: 'walk', label: 'Climb to the lamp room', nav: 'lamproom', show: s => s.flags.doorOpen,
        act: s => { sfx.click(); goTo(s, 'lamproom'); } },
      { id: 'rocks', x: 12, y: 88, icon: 'look', label: 'Wave-battered rocks', show: () => true,
        act: s => say('Mara', 'The waves are already chewing the rocks. When the storm hits, no ship will see this coast without our light.') },
      { id: 'crates', x: 27, y: 86, icon: 'look', label: 'Supply crates', show: () => true,
        act: s => say('Mara', 'Spare wicks and rope, all soaked through. Nothing here will light a lamp — the oil and matches are what count.') },
      { id: 'path-garden', x: 88, y: 90, icon: 'walk', label: 'Back to the garden', nav: 'garden', show: () => true,
        act: s => { sfx.click(); goTo(s, 'garden'); } }
    ]
  },

  lamproom: {
    name: 'The Lamp Room',
    mara: { left: '8%', bottom: '6%' },
    svg: `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
      <rect width="1280" height="720" fill="#6b4a2f"/>
      <path d="M0 0 H1280 V720 H0 Z" fill="none"/>
      <path d="M180 0 V720 M420 0 V720 M860 0 V720 M1100 0 V720" stroke="#5b3d26" stroke-width="10" opacity=".7"/>
      <g><path d="M120 120 a120 150 0 0 1 240 0 V420 H120 Z" fill="#3c4a5c"/>
        <path d="M140 150 a100 120 0 0 1 200 0 V400 H140 Z" fill="url(#skyStorm)"/>
        <path d="M170 200 l-14 26 M210 180 l-14 26 M250 200 l-14 26 M290 180 l-14 26" stroke="#a8c8ec" stroke-width="4" stroke-linecap="round"/>
        <path d="M240 120 V400 M120 260 H360" stroke="#5b3d26" stroke-width="12"/></g>
      <g><path d="M920 120 a120 150 0 0 1 240 0 V420 H920 Z" fill="#3c4a5c"/>
        <path d="M940 150 a100 120 0 0 1 200 0 V400 H940 Z" fill="url(#skyStorm)"/>
        <path d="M970 200 l-14 26 M1010 180 l-14 26 M1050 200 l-14 26" stroke="#a8c8ec" stroke-width="4" stroke-linecap="round"/>
        <path d="M1040 120 V400 M920 260 H1160" stroke="#5b3d26" stroke-width="12"/></g>
      <g id="lamp-glow"></g>
      <g><ellipse cx="640" cy="640" rx="180" ry="26" fill="#4a3421"/>
        <rect x="600" y="560" width="80" height="80" rx="8" fill="#8a6a2f"/>
        <rect x="560" y="330" width="160" height="230" rx="26" fill="#c9a06b" stroke="#8a6a2f" stroke-width="6"/>
        <rect id="lamp-glass" x="584" y="352" width="112" height="186" rx="16" fill="#7d8a94" opacity=".9"/>
        <path id="lamp-flame" d="M640 500 q26 -40 0 -66 q-26 26 0 66z" fill="#ff9d2e" style="display:none"/>
        <ellipse id="lamp-wick" cx="640" cy="505" rx="14" ry="8" fill="#2a2113"/>
        <path d="M560 330 L640 280 L720 330 Z" fill="#8a6a2f"/>
        <rect x="632" y="252" width="16" height="30" fill="#5b4632"/></g>
      <g><path d="M950 560 L1010 470 L1070 560 Z" fill="#7d5732"/><rect x="940" y="556" width="140" height="12" rx="4" fill="#a97c50"/>
        <rect x="972" y="500" width="76" height="52" rx="4" fill="#f7ecd2" transform="rotate(-8 1010 526)"/>
        <path d="M982 512 h56 M982 524 h56 M982 536 h40" stroke="#5b6b7a" stroke-width="3" transform="rotate(-8 1010 526)"/></g>
      <g id="cat-sill"></g>
    </svg>`,
    hotspots: [
      { id: 'lamp', x: 50, y: 58, icon: 'use', label: 'The great lamp', show: () => true,
        act: s => {
          if (!s.flags.glassClean) {
            if (s.selected === 'rag' || s.inv.includes('rag')) {
              s.flags.glassClean = true; s.inv = s.inv.filter(i => i !== 'rag'); s.selected = null; sfx.use();
              say('Mara', 'The glass shines like new! Now the flame will throw its light for miles.');
              spend(s, 1);
            } else { sfx.bad(); say('Mara', 'The lamp glass is filmed with salt and soot — light would barely get through. It needs a good clean rag.'); }
          } else if (!s.flags.lampOiled) {
            if (s.selected === 'oil' || s.inv.includes('oil')) {
              s.flags.lampOiled = true; s.inv = s.inv.filter(i => i !== 'oil'); s.selected = null; sfx.use();
              say('Mara', 'Oil glugs into the reservoir. The wick drinks it up. One last thing: a flame.');
              spend(s, 1);
            } else { sfx.bad(); say('Mara', 'The reservoir is dry. The lamp needs oil before it can burn.'); }
          } else if (!s.flags.lampLit) {
            if (s.selected === 'matches' || s.inv.includes('matches')) {
              s.flags.lampLit = true; s.inv = s.inv.filter(i => i !== 'matches'); s.selected = null;
              sfx.win(); winGame(s);
            } else { sfx.bad(); say('Mara', 'Clean glass, full of oil — and nothing to light it with. Where are those matches?'); }
          } else { say('Mara', 'The great lamp burns bright and steady. Ships will see us tonight.'); }
        } },
      { id: 'logbook', x: 79, y: 70, icon: 'look', label: "Keeper's logbook", show: () => true,
        act: s => say('Mara', 'Grandad’s logbook: “Clean the glass. Fill the oil. Strike the match — in that order, or the light will smoke and die.”') },
      { id: 'window', x: 19, y: 36, icon: 'look', label: 'Storm window', show: () => true,
        act: s => say('Mara', 'Lightning over the black water. The storm is nearly here — ' + s.moves + ' moves left, keeper. Steady now.') },
      { id: 'cat3', x: 82, y: 56, icon: 'talk', label: 'Biscuit the cat', show: s => s.flags.catFed,
        act: s => { sfx.meow(); say('Biscuit', 'Purrr. Biscuit curls on the warm sill, watching the lamp with round, proud eyes.'); } },
      { id: 'stairs-down', x: 50, y: 90, icon: 'walk', label: 'Down to the tower door', nav: 'lighthouse', show: () => true,
        act: s => { sfx.click(); goTo(s, 'lighthouse'); } }
    ]
  }
};

/* ---------- game state ---------- */
function freshState() {
  return {
    scene: 'cottage', inv: [], selected: null, flags: {},
    moves: 30, over: false, won: false
  };
}
let state = freshState();

const $ = id => document.getElementById(id);
const stage = $('stage'), holder = $('scene-holder'), layer = $('hotspot-layer'),
      charEl = $('character'), dlgText = $('dialogue-text'), speakerEl = $('speaker'),
      invEl = $('inventory'), movesEl = $('moves-left'), stormBox = $('storm-box'),
      sceneNameEl = $('scene-name'), objectiveEl = $('objective');

function say(speaker, text) { speakerEl.textContent = speaker; dlgText.textContent = text; }

function spend(s, n) {
  s.moves -= n;
  if (s.moves <= 0 && !s.flags.lampLit) { s.moves = 0; loseGame(s); }
  render();
}
function goTo(s, scene) { s.scene = scene; spend(s, 1); }
function useAppleOnCat(s) {
  s.flags.catFed = true; s.inv = s.inv.filter(i => i !== 'apple'); s.selected = null;
  s.moves = Math.min(40, s.moves + 3); sfx.meow();
  say('Biscuit', 'Crunch! Biscuit gobbles the apple, purrs like a tiny engine, and trots off toward the lighthouse. You feel calmer — and quicker. (+3 moves)');
  render();
}
function hintFor(s) {
  if (!s.flags.keyTaken) return 'The shed key is on the cottage table. The lamp needs oil, matches and a clean lens — start by looking around the cottage.';
  if (!s.flags.oilTaken) return 'Take the oil can from the shelf — the lamp drinks oil, and the tower door may need some too.';
  if (!s.flags.shedOpen) return 'The shed in the garden is locked. That brass key should open it — matches and a rag are inside.';
  if (!s.flags.matchesTaken || !s.flags.ragTaken) return 'Inside the shed: matches for the flame, a rag for the glass. Take them both.';
  if (!s.flags.doorOpen) return 'The tower door is rusted shut. A drop of oil on those hinges will do it.';
  if (s.scene !== 'lamproom') return 'Climb the tower stairs to the lamp room. The lamp is waiting.';
  if (!s.flags.glassClean) return 'Clean the lamp glass with the rag first — Grandad’s rule.';
  if (!s.flags.lampOiled) return 'Now fill the lamp with oil.';
  if (!s.flags.lampLit) return 'Strike a match. Light the lamp, keeper!';
  return 'The light is lit!';
}
function winGame(s) {
  s.over = true; s.won = true;
  $('overlay-title').textContent = 'The Light Is Lit!';
  $('overlay-text').textContent = 'The great lamp blazes across the black water, and the ships turn safe toward shore. Biscuit purrs on the sill. You did it with ' + s.moves + ' moves to spare, keeper.';
  setTimeout(() => $('overlay').classList.remove('hidden'), 1400);
  say('Mara', 'Look at her burn! The whole coast can see us now. We did it, Biscuit.');
  renderLamp();
}
function loseGame(s) {
  s.over = true; s.won = false; sfx.lose();
  $('overlay-title').textContent = 'The Storm Arrived…';
  $('overlay-text').textContent = 'Rain hammers the glass and the lamp is still dark. The ships will have to wait for dawn. Take a breath, keeper — and try again, faster this time.';
  $('overlay').classList.remove('hidden');
  say('Mara', 'Too slow… the storm beat us. But a keeper never quits. Again!');
}
function renderLamp() {
  const glass = $('lamp-glass'), flame = $('lamp-flame'), glow = $('lamp-glow');
  if (!glass) return;
  if (state.flags.lampLit) {
    glass.setAttribute('fill', '#ffe98a'); glass.setAttribute('opacity', '1');
    flame.style.display = 'block';
    glow.innerHTML = '<circle cx="640" cy="440" r="260" fill="url(#glow)"/><path d="M640 400 L300 240 L300 560 Z" fill="url(#glow)" opacity=".5"/><path d="M640 400 L980 240 L980 560 Z" fill="url(#glow)" opacity=".5"/>';
  } else if (state.flags.glassClean) {
    glass.setAttribute('fill', '#cfe8f7'); glass.setAttribute('opacity', '.85');
  }
}

/* ---------- rendering ---------- */
function render() {
  const sc = SCENES[state.scene];
  sceneNameEl.textContent = sc.name;
  holder.innerHTML = sc.svg;
  if (state.scene === 'garden' && state.flags.catFed) {
    const gc = document.getElementById('garden-cat'); if (gc) gc.remove();
  }
  charEl.innerHTML = MARA_SVG;
  charEl.style.left = sc.mara.left; charEl.style.bottom = sc.mara.bottom;
  movesEl.textContent = state.moves;
  stormBox.classList.toggle('low', state.moves <= 8);
  objectiveEl.textContent = state.flags.lampLit
    ? 'The lamp is lit — the coast is safe!'
    : 'Goal: light the great lamp before the storm arrives.';
  layer.innerHTML = '';
  sc.hotspots.filter(h => h.show(state)).forEach(h => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'hotspot' + (h.nav ? ' nav' : '');
    b.style.left = h.x + '%'; b.style.top = h.y + '%';
    b.setAttribute('aria-label', h.label);
    b.setAttribute('data-hotspot', h.id);
    b.innerHTML = (ICONS[h.icon] || ICONS.look) + '<span class="tip">' + h.label + '</span>';
    b.addEventListener('click', () => { if (!state.over) h.act(state); render(); });
    layer.appendChild(b);
  });
  invEl.innerHTML = '';
  if (state.inv.length === 0) {
    const e = document.createElement('span');
    e.id = 'inventory-empty'; e.textContent = 'Empty — click glowing things to pick them up.';
    invEl.appendChild(e);
  }
  state.inv.forEach(id => {
    const slot = document.createElement('div');
    slot.className = 'inv-slot full' + (state.selected === id ? ' selected' : '');
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', 'Use ' + ITEM_NAMES[id]);
    b.setAttribute('data-item', id);
    b.innerHTML = ICONS[id] + '<span class="inv-name">' + ITEM_NAMES[id] + '</span>';
    b.addEventListener('click', () => {
      state.selected = state.selected === id ? null : id;
      sfx.click();
      say('Mara', state.selected ? ITEM_NAMES[id] + ' in hand. Now click something in the scene to use it there.' : ITEM_NAMES[id] + ' put away.');
      render();
    });
    slot.appendChild(b); invEl.appendChild(slot);
  });
  for (let i = state.inv.length; i < 5; i++) {
    const slot = document.createElement('div'); slot.className = 'inv-slot';
    invEl.appendChild(slot);
  }
  if (state.scene === 'lamproom') {
    renderLamp();
    const sill = $('cat-sill');
    if (sill && state.flags.catFed) sill.innerHTML = catSVG(1010, 380, 1.1, false);
  }
}

/* ---------- top buttons & character ---------- */
charEl.addEventListener('click', () => { if (!state.over) { sfx.click(); say('Mara', hintFor(state)); } });
charEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); charEl.click(); } });
$('sound-btn').addEventListener('click', e => {
  soundOn = !soundOn;
  e.currentTarget.textContent = 'Sound: ' + (soundOn ? 'On' : 'Off');
  e.currentTarget.setAttribute('aria-pressed', String(soundOn));
  if (soundOn) sfx.click();
});
$('help-btn').addEventListener('click', () => $('help-overlay').classList.remove('hidden'));
$('help-close').addEventListener('click', () => $('help-overlay').classList.add('hidden'));
$('restart-btn').addEventListener('click', () => {
  state = freshState();
  $('overlay').classList.add('hidden');
  say('Mara', 'The storm is coming and the great lamp is dark. I need oil, matches and a clean lens — and I’d better hurry.');
  render();
});
$('overlay-btn').addEventListener('click', () => {
  state = freshState();
  $('overlay').classList.add('hidden');
  say('Mara', 'The storm is coming and the great lamp is dark. I need oil, matches and a clean lens — and I’d better hurry.');
  render();
});

render();
