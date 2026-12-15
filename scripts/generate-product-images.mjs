// Tạo ảnh minh họa SVG cho sản phẩm mẫu, lưu vào public/products/<id>.svg
// Chạy: node scripts/generate-product-images.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "products");
mkdirSync(OUT, { recursive: true });

const RED = "#e60012";
const DARK = "#1c1c1f";

/* ---------------- Các hình vẽ thiết bị ---------------- */

function tower({ body = "#2b2b30", glow = RED, scale = 1 }) {
  const fans = [210, 290, 370]
    .map(
      (y) => `<circle cx="478" cy="${y}" r="20" fill="none" stroke="${glow}" stroke-width="6"/>
      <circle cx="478" cy="${y}" r="6" fill="${glow}"/>`
    )
    .join("");
  const ram = [0, 1, 2, 3]
    .map((i) => `<rect x="${396 + i * 12}" y="180" width="7" height="70" rx="2" fill="${glow}" opacity=".85"/>`)
    .join("");
  return `<g transform="translate(400 320) scale(${scale}) translate(-400 -320)">
    <rect x="290" y="120" width="220" height="380" rx="18" fill="${body}" stroke="${DARK}" stroke-width="4"/>
    <rect x="304" y="136" width="150" height="348" rx="10" fill="#101018"/>
    <circle cx="350" cy="215" r="34" fill="#2a2a33" stroke="${glow}" stroke-width="4"/>
    <circle cx="350" cy="215" r="12" fill="${glow}"/>
    ${ram}
    <rect x="314" y="300" width="130" height="38" rx="6" fill="#30303a"/>
    <rect x="314" y="334" width="130" height="5" rx="2" fill="${glow}"/>
    <rect x="314" y="420" width="130" height="48" rx="6" fill="#24242c"/>
    ${fans}
    <rect x="465" y="150" width="26" height="8" rx="4" fill="${glow}"/>
    <rect x="300" y="496" width="40" height="10" rx="4" fill="${DARK}"/>
    <rect x="460" y="496" width="40" height="10" rx="4" fill="${DARK}"/>
  </g>`;
}

function laptop({ body = "#26262b", a = RED, b = "#5b0b14" }) {
  return `<defs><linearGradient id="scr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect x="230" y="140" width="340" height="230" rx="14" fill="${body}"/>
    <rect x="246" y="156" width="308" height="196" rx="6" fill="url(#scr)"/>
    <path d="M300 320 L360 230 L400 290 L430 250 L500 320 Z" fill="#fff" opacity=".25"/>
    <circle cx="470" cy="210" r="18" fill="#fff" opacity=".35"/>
    <path d="M190 378 L610 378 L645 425 L155 425 Z" fill="${body}"/>
    <rect x="155" y="425" width="490" height="10" rx="5" fill="${DARK}"/>
    <rect x="250" y="388" width="300" height="6" rx="3" fill="${a}" opacity=".7"/>
    <rect x="350" y="404" width="100" height="12" rx="4" fill="#3a3a42"/>`;
}

function psConsole({ panel = "#f7f7f9", stripes = false, disc = true }) {
  const stripe = stripes
    ? `<rect x="300" y="250" width="200" height="6" fill="${DARK}"/>
       <rect x="300" y="290" width="200" height="6" fill="${DARK}"/>
       <rect x="300" y="330" width="200" height="6" fill="${DARK}"/>`
    : "";
  return `<g>
    <rect x="378" y="130" width="44" height="370" rx="10" fill="${DARK}"/>
    <path d="M378 122 C330 140 312 200 314 310 C316 420 330 470 378 500 Z" fill="${panel}" stroke="#d8d8de" stroke-width="3"/>
    <path d="M422 122 C470 140 488 200 486 310 C484 420 470 470 422 500 Z" fill="${panel}" stroke="#d8d8de" stroke-width="3"/>
    <clipPath id="wings"><path d="M378 122 C330 140 312 200 314 310 C316 420 330 470 378 500 Z M422 122 C470 140 488 200 486 310 C484 420 470 470 422 500 Z"/></clipPath>
    <g clip-path="url(#wings)">${stripe}</g>
    ${disc ? `<rect x="320" y="400" width="54" height="8" rx="4" fill="#cfcfd6"/>` : ""}
    <rect x="392" y="150" width="16" height="16" rx="3" fill="${RED}"/>
    <ellipse cx="400" cy="506" rx="70" ry="10" fill="${DARK}"/>
  </g>`;
}

function portal() {
  return `<ellipse cx="255" cy="320" rx="80" ry="95" fill="#f5f5f7" stroke="#d4d4da" stroke-width="3"/>
    <ellipse cx="545" cy="320" rx="80" ry="95" fill="#f5f5f7" stroke="#d4d4da" stroke-width="3"/>
    <rect x="290" y="235" width="220" height="150" rx="16" fill="${DARK}"/>
    <rect x="302" y="247" width="196" height="126" rx="8" fill="${RED}"/>
    <path d="M320 360 L380 290 L420 335 L450 305 L490 360 Z" fill="#fff" opacity=".3"/>
    <circle cx="245" cy="290" r="18" fill="#2c2c32"/>
    <circle cx="555" cy="350" r="18" fill="#2c2c32"/>
    <g fill="#9a9aa4"><circle cx="555" cy="270" r="7"/><circle cx="575" cy="290" r="7"/><circle cx="535" cy="290" r="7"/><circle cx="555" cy="310" r="7"/></g>
    <path d="M228 345 h34 M245 328 v34" stroke="#9a9aa4" stroke-width="10" stroke-linecap="round"/>`;
}

function vr() {
  return `<ellipse cx="400" cy="290" rx="190" ry="110" fill="none" stroke="#d8d8de" stroke-width="26"/>
    <rect x="250" y="230" width="300" height="140" rx="60" fill="#f7f7f9" stroke="#d4d4da" stroke-width="3"/>
    <rect x="272" y="250" width="256" height="100" rx="46" fill="${DARK}"/>
    <rect x="300" y="290" width="200" height="6" rx="3" fill="${RED}" opacity=".9"/>
    <circle cx="250" cy="440" r="42" fill="none" stroke="#f7f7f9" stroke-width="14"/>
    <circle cx="550" cy="440" r="42" fill="none" stroke="#f7f7f9" stroke-width="14"/>
    <circle cx="250" cy="440" r="42" fill="none" stroke="#d4d4da" stroke-width="2"/>
    <circle cx="550" cy="440" r="42" fill="none" stroke="#d4d4da" stroke-width="2"/>`;
}

function discDrive() {
  return `<rect x="270" y="250" width="260" height="130" rx="18" fill="#f7f7f9" stroke="#d4d4da" stroke-width="3"/>
    <rect x="270" y="250" width="260" height="34" rx="16" fill="${DARK}"/>
    <rect x="310" y="330" width="180" height="8" rx="4" fill="#cfcfd6"/>
    <circle cx="500" cy="267" r="6" fill="${RED}"/>
    <circle cx="400" cy="200" r="46" fill="none" stroke="#c9c9cf" stroke-width="3"/>
    <circle cx="400" cy="200" r="46" fill="#ececf0" opacity=".9"/>
    <circle cx="400" cy="200" r="10" fill="#fff" stroke="#c9c9cf" stroke-width="3"/>`;
}

function xboxTall({ body = DARK, disc = true }) {
  const dots = Array.from({ length: 9 }, (_, i) => `<circle cx="${352 + i * 12}" cy="150" r="3.5" fill="${RED}"/>`).join("");
  return `<rect x="330" y="125" width="140" height="375" rx="16" fill="${body}" stroke="${DARK}" stroke-width="4"/>
    <rect x="336" y="131" width="128" height="40" rx="10" fill="#0c0c10"/>
    ${dots}
    <circle cx="352" cy="200" r="8" fill="#fff" opacity=".85"/>
    ${disc ? `<rect x="378" y="196" width="76" height="6" rx="3" fill="#55555e"/>` : ""}
    <rect x="345" y="500" width="110" height="10" rx="5" fill="${DARK}"/>`;
}

function xboxFlat({ body = "#f7f7f9", vent = DARK, round = 18 }) {
  const rings = [44, 32, 20].map((r) => `<circle cx="480" cy="315" r="${r}" fill="none" stroke="#3b3b44" stroke-width="3"/>`).join("");
  return `<rect x="230" y="235" width="340" height="165" rx="${round}" fill="${body}" stroke="#cfcfd6" stroke-width="3"/>
    <circle cx="480" cy="315" r="58" fill="${vent}"/>
    ${rings}
    <circle cx="270" cy="270" r="8" fill="${RED}"/>
    <rect x="258" y="360" width="90" height="6" rx="3" fill="#bdbdc6"/>
    <rect x="250" y="400" width="300" height="10" rx="5" fill="#b0b0ba"/>`;
}

function switchConsole({ left = RED, right = "#00b2e3", dock = null, box = false }) {
  const dockSvg = dock
    ? `<rect x="320" y="300" width="160" height="150" rx="14" fill="${dock}" stroke="#cfcfd6" stroke-width="3"/>`
    : "";
  const boxSvg = box
    ? `<g transform="rotate(-8 590 400)"><rect x="560" y="330" width="80" height="120" rx="8" fill="${RED}" stroke="#fff" stroke-width="5"/>
       <rect x="572" y="350" width="56" height="40" rx="4" fill="#fff" opacity=".9"/>
       <path d="M576 420 h48" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`
    : "";
  return `${dockSvg}
    <rect x="228" y="225" width="80" height="160" rx="36" fill="${left}"/>
    <rect x="270" y="225" width="38" height="160" fill="${left}"/>
    <rect x="492" y="225" width="80" height="160" rx="36" fill="${right}"/>
    <rect x="492" y="225" width="38" height="160" fill="${right}"/>
    <rect x="300" y="225" width="200" height="160" rx="10" fill="${DARK}"/>
    <rect x="314" y="239" width="172" height="132" rx="6" fill="#2b2b33"/>
    <path d="M330 355 L385 290 L420 330 L445 305 L475 355 Z" fill="#fff" opacity=".22"/>
    <circle cx="268" cy="270" r="15" fill="#2c2c32"/>
    <circle cx="532" cy="335" r="15" fill="#2c2c32"/>
    <g fill="#2c2c32"><circle cx="532" cy="262" r="7"/><circle cx="550" cy="280" r="7"/><circle cx="514" cy="280" r="7"/><circle cx="532" cy="298" r="7"/></g>
    <g fill="#2c2c32"><circle cx="268" cy="322" r="6"/><circle cx="252" cy="338" r="6"/><circle cx="284" cy="338" r="6"/><circle cx="268" cy="354" r="6"/></g>
    ${boxSvg}`;
}

function controller({ body = "#f7f7f9", accent = DARK, touchpad = false }) {
  return `<path d="M250 300 C250 245 295 225 340 230 L460 230 C505 225 550 245 550 300 L580 405 C592 450 545 470 518 438 L482 392 L318 392 L282 438 C255 470 208 450 220 405 Z"
      fill="${body}" stroke="#bfbfc8" stroke-width="4"/>
    ${touchpad ? `<rect x="355" y="245" width="90" height="56" rx="10" fill="${accent}" opacity=".9"/>` : `<circle cx="400" cy="265" r="16" fill="${accent}"/>`}
    <circle cx="345" cy="345" r="26" fill="#2c2c32"/><circle cx="345" cy="345" r="14" fill="#44444d"/>
    <circle cx="455" cy="345" r="26" fill="#2c2c32"/><circle cx="455" cy="345" r="14" fill="#44444d"/>
    <path d="M290 292 h40 M310 272 v40" stroke="#55555e" stroke-width="13" stroke-linecap="round"/>
    <g><circle cx="505" cy="270" r="10" fill="${RED}"/><circle cx="527" cy="292" r="10" fill="#55555e"/><circle cx="483" cy="292" r="10" fill="#55555e"/><circle cx="505" cy="314" r="10" fill="#55555e"/></g>`;
}

function headset({ body = DARK, accent = RED }) {
  return `<path d="M285 345 C280 170 520 170 515 345" fill="none" stroke="${body}" stroke-width="30" stroke-linecap="round"/>
    <path d="M300 230 C340 190 460 190 500 230" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
    <rect x="245" y="300" width="80" height="140" rx="36" fill="${body}"/>
    <rect x="475" y="300" width="80" height="140" rx="36" fill="${body}"/>
    <rect x="315" y="315" width="22" height="110" rx="10" fill="#45454e"/>
    <rect x="463" y="315" width="22" height="110" rx="10" fill="#45454e"/>
    <circle cx="285" cy="370" r="18" fill="${accent}"/><circle cx="515" cy="370" r="18" fill="${accent}"/>
    <path d="M262 420 C240 470 300 490 340 470" fill="none" stroke="${body}" stroke-width="10" stroke-linecap="round"/>
    <circle cx="345" cy="468" r="10" fill="${body}"/>`;
}

function keyboard() {
  let keys = "";
  const wasd = new Set(["1-2", "2-1", "2-2", "2-3"]);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 14; c++) {
      const fill = wasd.has(`${r}-${c}`) ? RED : "#3a3a43";
      keys += `<rect x="${200 + c * 29}" y="${262 + r * 27}" width="24" height="22" rx="4" fill="${fill}"/>`;
    }
  }
  return `<rect x="180" y="240" width="440" height="165" rx="18" fill="${DARK}"/>
    ${keys.replace(/<rect x="(\d+)" y="370"[^>]*\/>/g, "")}
    <rect x="287" y="370" width="226" height="22" rx="4" fill="#3a3a43"/>
    <rect x="200" y="370" width="80" height="22" rx="4" fill="#3a3a43"/>
    <rect x="520" y="370" width="80" height="22" rx="4" fill="#3a3a43"/>
    <rect x="190" y="405" width="420" height="6" rx="3" fill="${RED}" opacity=".8"/>`;
}

function mouse() {
  return `<path d="M400 160 C472 160 505 235 505 320 C505 425 462 480 400 480 C338 480 295 425 295 320 C295 235 328 160 400 160 Z" fill="${DARK}"/>
    <path d="M400 165 L400 290" stroke="#3a3a43" stroke-width="4"/>
    <rect x="390" y="205" width="20" height="44" rx="10" fill="${RED}"/>
    <path d="M300 300 C320 296 320 360 300 356" fill="none" stroke="${RED}" stroke-width="6" stroke-linecap="round"/>
    <path d="M330 440 C360 465 440 465 470 440" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
}

function monitor() {
  return `<defs><linearGradient id="scr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${RED}"/><stop offset="1" stop-color="#3a0710"/></linearGradient></defs>
    <rect x="190" y="130" width="420" height="250" rx="12" fill="${DARK}"/>
    <rect x="202" y="142" width="396" height="214" rx="4" fill="url(#scr)"/>
    <path d="M230 340 L320 250 L380 310 L430 265 L560 340 Z" fill="#fff" opacity=".22"/>
    <circle cx="520" cy="200" r="24" fill="#fff" opacity=".3"/>
    <rect x="385" y="380" width="30" height="70" fill="#2c2c32"/>
    <path d="M320 470 L480 470 L460 450 L340 450 Z" fill="#2c2c32"/>`;
}


/* ---------------- Linh kiện PC ---------------- */

function cpu({ lid = "#c9ccd3", label = "CPU", accent = RED }) {
  const pins = Array.from({ length: 9 }, (_, i) =>
    `<rect x="${262 + i * 32}" y="150" width="8" height="22" fill="#d4a017"/><rect x="${262 + i * 32}" y="468" width="8" height="22" fill="#d4a017"/>
     <rect x="230" y="${182 + i * 32}" width="22" height="8" fill="#d4a017"/><rect x="548" y="${182 + i * 32}" width="22" height="8" fill="#d4a017"/>`
  ).join("");
  return `${pins}
    <rect x="250" y="170" width="300" height="300" rx="16" fill="#2f6f3e"/>
    <rect x="290" y="210" width="220" height="220" rx="14" fill="${lid}" stroke="#9a9ea8" stroke-width="4"/>
    <text x="400" y="315" text-anchor="middle" font-family="Arial" font-size="44" font-weight="800" fill="${accent}">${label}</text>
    <rect x="330" y="340" width="140" height="10" rx="5" fill="#9a9ea8"/>
    <rect x="350" y="362" width="100" height="10" rx="5" fill="#9a9ea8"/>`;
}

function mainboard({ pcb = "#1d2430", accent = RED }) {
  return `<rect x="215" y="130" width="370" height="380" rx="14" fill="${pcb}" stroke="${DARK}" stroke-width="4"/>
    <rect x="320" y="175" width="110" height="110" rx="8" fill="#9aa0aa"/><rect x="345" y="200" width="60" height="60" rx="6" fill="#6b7280"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${458 + i * 22}" y="165" width="12" height="160" rx="3" fill="#0f141c" stroke="${accent}" stroke-width="2"/>`).join("")}
    <rect x="240" y="160" width="60" height="140" rx="8" fill="#2b3340" stroke="${accent}" stroke-width="3"/>
    <rect x="245" y="345" width="300" height="18" rx="4" fill="#0f141c" stroke="${accent}" stroke-width="2"/>
    <rect x="245" y="410" width="300" height="14" rx="4" fill="#0f141c"/>
    <rect x="460" y="440" width="90" height="50" rx="8" fill="#2b3340"/><circle cx="505" cy="465" r="14" fill="${accent}" opacity=".8"/>
    <rect x="250" y="450" width="160" height="10" rx="4" fill="#3b4452"/>`;
}

function ramStick({ body = "#26262b", rgb = true, accent = RED }) {
  const stick = (y) => `<g transform="translate(0 ${y})">
    <rect x="190" y="0" width="420" height="90" rx="8" fill="${body}"/>
    ${rgb ? `<rect x="190" y="0" width="420" height="16" rx="8" fill="${accent}"/>` : ""}
    <path d="M215 40 L330 40 L350 70 L455 70" stroke="#55555e" stroke-width="6" fill="none"/>
    <rect x="200" y="90" width="400" height="22" fill="#2f6f3e"/>
    ${Array.from({ length: 24 }, (_, i) => `<rect x="${206 + i * 16.5}" y="96" width="9" height="16" fill="#d4a017"/>`).join("")}
    <rect x="392" y="90" width="12" height="22" fill="#fdecee"/>
  </g>`;
  return stick(180) + stick(330);
}

function gpu({ body = "#2b2b30", fans = 2, accent = RED }) {
  const w = fans === 3 ? 470 : 400;
  const x0 = 400 - w / 2;
  const fan = (cx) => `<circle cx="${cx}" cy="320" r="62" fill="#18181c" stroke="${accent}" stroke-width="4"/>
    ${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M${cx} 320 L${cx + 50 * Math.cos((a * Math.PI) / 180)} ${320 + 50 * Math.sin((a * Math.PI) / 180)}" stroke="#44444c" stroke-width="12" stroke-linecap="round"/>`).join("")}
    <circle cx="${cx}" cy="320" r="16" fill="${accent}"/>`;
  const centers = fans === 3 ? [400 - 150, 400, 400 + 150] : [400 - 95, 400 + 95];
  return `<rect x="${x0}" y="225" width="${w}" height="190" rx="18" fill="${body}" stroke="${DARK}" stroke-width="4"/>
    ${centers.map(fan).join("")}
    <rect x="${x0 + 30}" y="415" width="${w - 120}" height="20" fill="#2f6f3e"/>
    ${Array.from({ length: 14 }, (_, i) => `<rect x="${x0 + 40 + i * 16}" y="418" width="9" height="15" fill="#d4a017"/>`).join("")}
    <rect x="${x0 - 22}" y="215" width="22" height="210" rx="4" fill="#9aa0aa"/>`;
}

function psu({ body = "#26262b", accent = RED }) {
  return `<rect x="230" y="200" width="340" height="250" rx="16" fill="${body}" stroke="${DARK}" stroke-width="4"/>
    <circle cx="400" cy="325" r="95" fill="#18181c" stroke="#44444c" stroke-width="6"/>
    ${[0, 1, 2, 3, 4].map((i) => `<circle cx="400" cy="325" r="${20 + i * 17}" fill="none" stroke="#3a3a42" stroke-width="5"/>`).join("")}
    <circle cx="400" cy="325" r="14" fill="${accent}"/>
    <rect x="250" y="215" width="70" height="20" rx="6" fill="${accent}"/>
    <rect x="500" y="420" width="50" height="16" rx="4" fill="#3a3a42"/>`;
}

function cooler({ aio = false, accent = RED }) {
  if (aio) {
    return `<rect x="210" y="150" width="380" height="110" rx="14" fill="#26262b" stroke="${DARK}" stroke-width="4"/>
      ${[0, 1, 2].map((i) => `<circle cx="${275 + i * 125}" cy="205" r="44" fill="#18181c" stroke="${accent}" stroke-width="4"/><circle cx="${275 + i * 125}" cy="205" r="12" fill="${accent}"/>`).join("")}
      <path d="M300 260 C300 340 360 330 360 380" stroke="#2c2c32" stroke-width="16" fill="none"/>
      <path d="M340 260 C340 330 420 330 420 380" stroke="#2c2c32" stroke-width="16" fill="none"/>
      <rect x="330" y="370" width="140" height="120" rx="22" fill="#26262b" stroke="${DARK}" stroke-width="4"/>
      <circle cx="400" cy="430" r="42" fill="#101018"/><circle cx="400" cy="430" r="30" fill="${accent}" opacity=".85"/>`;
  }
  const fins = Array.from({ length: 16 }, (_, i) => `<rect x="250" y="${165 + i * 17}" width="300" height="7" rx="2" fill="#c9ccd3"/>`).join("");
  return `${fins}
    <rect x="280" y="160" width="10" height="300" fill="#b87333"/><rect x="330" y="160" width="10" height="300" fill="#b87333"/>
    <rect x="460" y="160" width="10" height="300" fill="#b87333"/><rect x="510" y="160" width="10" height="300" fill="#b87333"/>
    <rect x="330" y="200" width="140" height="210" rx="16" fill="#18181c" stroke="${accent}" stroke-width="4"/>
    <circle cx="400" cy="305" r="56" fill="#26262b"/><circle cx="400" cy="305" r="14" fill="${accent}"/>
    <rect x="320" y="460" width="160" height="24" rx="6" fill="#9aa0aa"/>`;
}

function ssd({ accent = RED }) {
  return `<rect x="160" y="250" width="480" height="140" rx="10" fill="#1a1a1f"/>
    <rect x="200" y="275" width="110" height="90" rx="6" fill="#33333b"/><rect x="330" y="275" width="110" height="90" rx="6" fill="#33333b"/>
    <rect x="460" y="285" width="70" height="70" rx="6" fill="#44444c"/>
    <rect x="160" y="250" width="480" height="20" rx="8" fill="${accent}"/>
    <rect x="600" y="270" width="40" height="100" fill="#2f6f3e"/>
    ${Array.from({ length: 6 }, (_, i) => `<rect x="${612}" y="${278 + i * 15}" width="20" height="8" fill="#d4a017"/>`).join("")}
    <circle cx="175" cy="320" r="10" fill="#fdecee"/>`;
}

function monitorV({ a = RED, b = "#3a0710", curved = false, wide = false }) {
  const x = wide ? 150 : 190;
  const w = wide ? 500 : 420;
  const screen = curved
    ? `<path d="M${x} 140 Q400 110 ${x + w} 140 L${x + w} 380 Q400 352 ${x} 380 Z" fill="${DARK}"/>
       <path d="M${x + 12} 152 Q400 124 ${x + w - 12} 152 L${x + w - 12} 366 Q400 340 ${x + 12} 366 Z" fill="url(#scr2)"/>`
    : `<rect x="${x}" y="130" width="${w}" height="250" rx="12" fill="${DARK}"/>
       <rect x="${x + 12}" y="142" width="${w - 24}" height="214" rx="4" fill="url(#scr2)"/>`;
  return `<defs><linearGradient id="scr2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    ${screen}
    <path d="M${x + 40} 340 L${x + 130} 250 L${x + 190} 310 L${x + 240} 265 L${x + w - 40} 340 Z" fill="#fff" opacity=".22"/>
    <rect x="385" y="378" width="30" height="72" fill="#2c2c32"/>
    <path d="M320 470 L480 470 L460 450 L340 450 Z" fill="#2c2c32"/>`;
}

/* ---------------- Khung ảnh chung ---------------- */

function frame(brand, drawing) {
  const w = brand.length * 13 + 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <rect width="800" height="600" fill="#ffffff"/>
  <circle cx="400" cy="315" r="235" fill="#fdecee"/>
  <circle cx="400" cy="315" r="235" fill="none" stroke="#f9d3d8" stroke-width="2" stroke-dasharray="6 10"/>
  <ellipse cx="400" cy="525" rx="210" ry="18" fill="#000" opacity=".07"/>
  ${drawing}
  <rect x="${768 - w}" y="32" width="${w}" height="40" rx="20" fill="${RED}"/>
  <text x="${768 - w / 2}" y="59" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" fill="#fff">${brand}</text>
</svg>
`;
}

/* ---------------- Danh sách sản phẩm ---------------- */

const items = {
  // PC Gaming
  "pc-gz-starter": ["GameZone", tower({})],
  "pc-gz-pro": ["GameZone", tower({ glow: "#ff3b4f" })],
  "pc-gz-ultra": ["GameZone", tower({ body: "#18181c", glow: "#ffb400" })],
  "pc-gz-mini": ["GameZone", tower({ scale: 0.78 })],
  "pc-gz-snow": ["GameZone", tower({ body: "#f4f4f6", glow: "#00b2e3" })],
  "pc-gz-creator": ["GameZone", tower({ body: "#202026", glow: "#a259ff" })],
  // Laptop
  "laptop-rog-strix-g16": ["ASUS", laptop({})],
  "laptop-legion-5": ["Lenovo", laptop({ body: "#3a3d45", a: "#ff5b2e", b: "#4a1408" })],
  "laptop-nitro-v15": ["Acer", laptop({ a: "#e60012", b: "#111" })],
  "laptop-msi-katana-15": ["MSI", laptop({ body: "#1d1d22", a: "#ff2a3c", b: "#2a0006" })],
  "laptop-hp-victus-16": ["HP", laptop({ body: "#33363d", a: "#2b9cff", b: "#0a2a55" })],
  "laptop-dell-g15": ["Dell", laptop({ body: "#2b2e33", a: "#00c2a8", b: "#063a33" })],
  // PlayStation
  "ps5-slim": ["Sony", psConsole({})],
  "ps5-pro": ["Sony", psConsole({ stripes: true, disc: false })],
  "ps5-slim-digital": ["Sony", psConsole({ disc: false })],
  "ps-portal": ["Sony", portal()],
  "ps-vr2": ["Sony", vr()],
  "ps5-disc-drive": ["Sony", discDrive()],
  // Xbox
  "xbox-series-x": ["Microsoft", xboxTall({})],
  "xbox-series-x-digital": ["Microsoft", xboxTall({ body: "#f4f4f6", disc: false })],
  "xbox-series-s": ["Microsoft", xboxFlat({})],
  "xbox-series-s-1tb": ["Microsoft", xboxFlat({ body: "#2a2a30", vent: "#0e0e12" })],
  "xbox-360-slim": ["Microsoft", xboxFlat({ body: "#f4f4f6", vent: "#c9c9cf", round: 60 })],
  "xbox-one-s-used": ["Microsoft", xboxFlat({ body: "#eeeeF2", vent: "#55555e", round: 10 })],
  // Nintendo
  "switch-2": ["Nintendo", switchConsole({ left: "#2c2c32", right: "#2c2c32", dock: DARK })],
  "switch-oled": ["Nintendo", switchConsole({ left: "#f4f4f6", right: "#f4f4f6", dock: "#f7f7f9" })],
  "switch-lite": ["Nintendo", switchConsole({ left: "#ffcf3a", right: "#ffcf3a" })],
  "switch-v2": ["Nintendo", switchConsole({})],
  "switch-2-bundle": ["Nintendo", switchConsole({ left: "#2c2c32", right: "#2c2c32", box: true })],
  "switch-pro-controller": ["Nintendo", controller({ body: "#2c2c32", accent: "#55555e" })],
  // Phụ kiện
  dualsense: ["Sony", controller({ touchpad: true })],
  "xbox-controller": ["Microsoft", controller({ body: "#2c2c32", accent: "#f4f4f6" })],
  "hyperx-cloud-3": ["HyperX", headset({})],
  "keyboard-gpro-tkl": ["Logitech", keyboard()],
  "mouse-deathadder-v3": ["Razer", mouse()],
  "monitor-tuf-27": ["ASUS", monitor()],
  // Linh kiện
  "cpu-i5-14400f": ["Intel", cpu({ label: "i5", accent: "#0068b5" })],
  "cpu-i7-14700k": ["Intel", cpu({ label: "i7", accent: "#0068b5" })],
  "cpu-ryzen5-7600": ["AMD", cpu({ label: "R5", lid: "#d8dade" })],
  "cpu-ryzen7-7800x3d": ["AMD", cpu({ label: "R7", lid: "#d8dade" })],
  "main-b760m-ddr4": ["MSI", mainboard({})],
  "main-z790-ddr5": ["ASUS", mainboard({ pcb: "#14141a", accent: "#ff2a3c" })],
  "main-b650m-ddr5": ["Gigabyte", mainboard({ pcb: "#1b1f26", accent: "#ff8a00" })],
  "main-b650-itx": ["ASUS", mainboard({ pcb: "#121216", accent: "#a259ff" })],
  "ram-ddr4-16gb": ["Kingston", ramStick({ rgb: false })],
  "ram-ddr5-32gb": ["G.SKILL", ramStick({ body: "#c9ccd3", accent: "#a259ff" })],
  "ram-ddr5-64gb": ["Corsair", ramStick({ accent: "#ffcf3a" })],
  "vga-rtx4060": ["Gigabyte", gpu({ accent: "#76b900" })],
  "vga-rtx4070s": ["ASUS", gpu({ accent: "#76b900", body: "#33363d" })],
  "vga-rx7800xt": ["AMD", gpu({ accent: RED, fans: 2, body: "#1f1f24" })],
  "vga-rtx4080s": ["MSI", gpu({ accent: "#76b900", fans: 3 })],
  "vga-rtx3060-used": ["MSI", gpu({ accent: "#9aa0aa" })],
  "psu-650w-bronze": ["Cooler Master", psu({ accent: "#b87333" })],
  "psu-850w-gold": ["Corsair", psu({ accent: "#ffcf3a" })],
  "case-matx-mesh": ["Xigmatek", tower({ scale: 0.85, glow: "#00b2e3" })],
  "case-atx-o11": ["Lian Li", tower({ body: "#f4f4f6", glow: "#a259ff" })],
  "cooler-ak620": ["DeepCool", cooler({})],
  "cooler-aio-360": ["NZXT", cooler({ aio: true, accent: "#a259ff" })],
  "ssd-990-1tb": ["Samsung", ssd({})],
  // Màn hình
  "monitor-aoc-24g2": ["AOC", monitorV({ a: "#ff5b2e", b: "#4a1408" })],
  "monitor-lg-27gr75q": ["LG", monitorV({ a: RED, b: "#2a0006" })],
  "monitor-samsung-g5-32": ["Samsung", monitorV({ a: "#2b9cff", b: "#0a2a55", curved: true, wide: true })],
  "monitor-asus-xg27acs": ["ASUS", monitorV({ a: "#ff2a3c", b: "#14141a" })],
  "monitor-msi-oled-4k": ["MSI", monitorV({ a: "#a259ff", b: "#0b0b12", wide: true })],
  // Hàng đã qua sử dụng
  "ps5-slim-used": ["Sony", psConsole({})],
  "laptop-tuf-f15-used": ["ASUS", laptop({ body: "#3a3d45", a: "#ffb400", b: "#3a2a00" })],
};

for (const [id, [brand, drawing]] of Object.entries(items)) {
  writeFileSync(join(OUT, `${id}.svg`), frame(brand, drawing));
}
console.log(`Đã tạo ${Object.keys(items).length} ảnh trong public/products/`);
