// Sinh ảnh minh họa SVG (sắc nét ở mọi độ phân giải) cho dữ liệu mẫu.
const PALETTES = [
  ["#0B1F4B", "#1E3A8A", "#38BDF8"],
  ["#0F172A", "#1D4ED8", "#F59E0B"],
  ["#102A5C", "#2563EB", "#F472B6"],
  ["#0B1F4B", "#0EA5E9", "#A3E635"],
  ["#111C44", "#4F46E5", "#FDE68A"],
  ["#0A2540", "#0891B2", "#FB7185"],
];

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function wrap(text: string, max: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max) {
      if (cur) lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

/** Ảnh sản phẩm 800x800 */
export function productArt(title: string, label: string, variant = 0) {
  const h = hash(title) + variant;
  const [bg, mid, accent] = PALETTES[h % PALETTES.length];
  const shape = h % 4;
  const lines = wrap(title, 16);
  const motif =
    shape === 0
      ? `<circle cx="600" cy="220" r="170" fill="${accent}" opacity=".9"/><circle cx="660" cy="160" r="70" fill="#fff" opacity=".2"/>`
      : shape === 1
        ? `<rect x="440" y="80" width="300" height="300" rx="48" transform="rotate(18 590 230)" fill="${accent}" opacity=".9"/>`
        : shape === 2
          ? `<path d="M480 380 L640 80 L800 380 Z" fill="${accent}" opacity=".9"/><path d="M560 380 L680 170 L800 380Z" fill="#fff" opacity=".18"/>`
          : `<g fill="${accent}" opacity=".9">${Array.from({ length: 5 }, (_, i) => `<rect x="${470 + i * 56}" y="${380 - (i + 2) * 45}" width="40" height="${(i + 2) * 45}" rx="10"/>`).join("")}</g>`;
  const text = lines
    .map((l, i) => `<text x="64" y="${520 + i * 64}" font-size="56" font-weight="800" fill="#fff" font-family="Segoe UI, Arial, sans-serif">${esc(l)}</text>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${mid}"/></linearGradient>
<pattern id="d" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="2" fill="#fff" opacity=".08"/></pattern></defs>
<rect width="800" height="800" fill="url(#g)"/><rect width="800" height="800" fill="url(#d)"/>
${motif}
<rect x="64" y="420" width="72" height="8" rx="4" fill="${accent}"/>
${text}
<text x="64" y="740" font-size="26" font-weight="600" fill="#fff" opacity=".75" font-family="Segoe UI, Arial, sans-serif" letter-spacing="4">${esc(label.toUpperCase())}</text>
<text x="736" y="740" text-anchor="end" font-size="26" font-weight="800" fill="#fff" font-family="Segoe UI, Arial, sans-serif">TD</text>
</svg>`;
}

/** Banner 1600x600 */
export function bannerArt(title: string, sub: string, idx: number) {
  const [bg, mid, accent] = PALETTES[idx % PALETTES.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 600" width="1600" height="600">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${mid}"/></linearGradient></defs>
<rect width="1600" height="600" fill="url(#g)"/>
<circle cx="1280" cy="300" r="250" fill="${accent}" opacity=".85"/>
<rect x="1060" y="120" width="260" height="360" rx="24" fill="#fff" opacity=".95" transform="rotate(-8 1190 300)"/>
<rect x="1100" y="170" width="180" height="120" rx="12" fill="${mid}" transform="rotate(-8 1190 300)"/>
<rect x="1100" y="310" width="180" height="16" rx="8" fill="${bg}" opacity=".5" transform="rotate(-8 1190 300)"/>
<rect x="1100" y="340" width="120" height="16" rx="8" fill="${bg}" opacity=".3" transform="rotate(-8 1190 300)"/>
<g opacity=".08" fill="#fff">${Array.from({ length: 12 }, (_, i) => `<circle cx="${80 + i * 80}" cy="560" r="6"/>`).join("")}</g>
<text x="0" y="0" font-size="1" fill="none">${esc(title)} ${esc(sub)}</text>
</svg>`;
}

export function logoArt() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 56" width="220" height="56">
<rect x="0" y="4" width="48" height="48" rx="12" fill="#0B1F4B"/>
<path d="M12 18h24M24 18v22" stroke="#38BDF8" stroke-width="6" stroke-linecap="round"/>
<text x="60" y="38" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="800" fill="#0B1F4B">TD<tspan fill="#2563EB"> DESIGN</tspan></text>
</svg>`;
}
