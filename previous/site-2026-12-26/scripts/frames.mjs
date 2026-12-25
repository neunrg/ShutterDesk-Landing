// Draws the pictures of the contact sheet and of the blog: a small lit scene, turned into
// halftone dots like the rest of the page. Blog pictures also get a preview image for sharing. Run `npm run frames` after changing a scene.
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const W = 400, H = 300, CELL = 5, OUT = 2; // scene size, dot spacing, output scale
const DEFS = `<defs>
  <filter id="s"><feGaussianBlur stdDeviation="3"/></filter><filter id="m"><feGaussianBlur stdDeviation="9"/></filter><filter id="l"><feGaussianBlur stdDeviation="28"/></filter>
  <linearGradient id="side"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#999"/><stop offset="1" stop-color="#1c1c1c"/></linearGradient>
  <linearGradient id="down" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#333"/></linearGradient>
  <radialGradient id="ball" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#444"/></radialGradient></defs>`;
const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const wave = (i, k) => Math.abs(Math.sin(i * k) * 1000) % 1; // the same "random" every run

const SCENES = {
  wedding: `<ellipse cx="200" cy="150" rx="150" ry="110" fill="#4a4a4a" filter="url(#l)"/>
    ${many(16, (i) => `<circle cx="${wave(i, 12.9) * 400}" cy="${wave(i, 78.2) * 150}" r="${4 + wave(i, 3.7) * 9}" fill="#888" opacity=".6"/>`)}
    <path d="M78 300V72M322 300V72" stroke="#ddd" stroke-width="13"/><path d="M58 76Q200 -22 342 76" stroke="#fff" stroke-width="15" fill="none"/>
    ${many(13, (i) => `<path d="M${92 + i * 18} ${64 - Math.sin((i / 12) * Math.PI) * 32}v${22 + 26 * Math.abs(i - 6) / 6}" stroke="#ccc" stroke-width="5" stroke-dasharray="7 4"/>`)}
    <path d="M118 300q2-92 46-102q40 10 42 102z" fill="url(#side)"/><circle cx="164" cy="170" r="21" fill="#ddd"/><path d="M141 164q2-32 27-30q22 2 19 28q-24-10-46 2z" fill="#fff"/><path d="M170 134l12-19 4 21z" fill="#fff"/>
    <path d="M202 300q-4-80 22-120q8-30 32-26q24 6 26 48q22 48 20 98z" fill="url(#side)" opacity=".85"/><ellipse cx="243" cy="181" rx="16" ry="20" fill="#fff"/><path d="M226 178q4-22 20-20q18 4 16 28q-12-16-36-8z" fill="#2a2a2a"/>`,
  'pre-wedding': `<rect width="400" height="300" fill="#2d2d2d"/><circle cx="200" cy="150" r="125" fill="#777" filter="url(#l)"/><circle cx="200" cy="146" r="96" fill="#fff"/>
    <path d="M0 236q110-52 200-20t200-14v98H0z" fill="#000"/><path d="M0 262q120-32 210-8t190-6v52H0z" fill="#3c3c3c"/>
    <g fill="#000"><circle cx="172" cy="120" r="12"/><path d="M158 222l3-76q11-14 23 0l3 28 14 4-1 7-19-2-1 39z"/><circle cx="226" cy="128" r="11"/><path d="M237 122q9 12 5 30l-8-6z"/><path d="M205 222q10-34 11-72q10-10 20 1q2 40 16 71z"/><path d="M216 156l-18 20 4 6 18-16z"/></g>`,
  maternity: `<ellipse cx="190" cy="140" rx="170" ry="120" fill="#555" filter="url(#l)"/><ellipse cx="204" cy="176" rx="150" ry="98" fill="#000" filter="url(#m)"/><ellipse cx="200" cy="162" rx="148" ry="96" fill="#8a8a8a"/><ellipse cx="200" cy="162" rx="126" ry="78" fill="#3a3a3a"/>
    <path d="M92 158q10-52 64-46q90 0 140 32q28 22 2 46q-54 36-140 30q-60-6-66-62z" fill="url(#side)"/><path d="M168 112q-16 52 6 108M206 118q34 40-14 100M250 128q20 36-22 82" stroke="#444" stroke-width="5" fill="none"/>
    <circle cx="140" cy="160" r="37" fill="#fff"/><path d="M104 168q-8-50 40-50q30 4 34 32q-34-26-74 18z" fill="#666"/><path d="M122 164q7 6 14 0M146 158q7 6 14 0" stroke="#111" stroke-width="4" fill="none"/><path d="M138 180q6 5 12-1" stroke="#222" stroke-width="4" fill="none"/>`,
  portrait: `<ellipse cx="300" cy="120" rx="100" ry="120" fill="#4d4d4d" filter="url(#l)"/>
    <path d="M70 300q10-74 88-86h84q78 12 88 86z" fill="url(#side)"/><path d="M168 190h64v38q-32 26-64 0z" fill="#777"/>
    <ellipse cx="200" cy="130" rx="55" ry="70" fill="url(#side)"/><path d="M138 132q-12-86 62-90q74 4 62 90q-6-44-32-56q-44 14-70-2q-18 18-22 58z" fill="#242424"/><path d="M144 98q16-46 56-48" stroke="#999" stroke-width="5" fill="none" filter="url(#s)"/>
    <g fill="#1a1a1a"><ellipse cx="177" cy="128" rx="9" ry="4.5"/><ellipse cx="223" cy="128" rx="9" ry="4.5"/><path d="M182 168q18 12 36 0q-18-8-36 0z"/><path d="M200 128l6 26-10 2z" opacity=".6"/></g>`,
  event: `<rect width="400" height="300" fill="#111"/><g filter="url(#s)" opacity=".85"><path d="M60 0l-70 220h110z" fill="#777"/><path d="M150 0l-20 210h100z" fill="#bbb"/><path d="M250 0l-80 210h100z" fill="#bbb"/><path d="M340 0l-30 220h110z" fill="#777"/></g>
    <rect y="222" width="400" height="78" fill="#777"/><rect x="70" y="196" width="260" height="30" fill="#fff"/><g fill="#050505"><circle cx="200" cy="112" r="12"/><path d="M184 196l4-62q12-12 24 0l22-26 6 5-24 38 4 45h-12l-6-30-6 30z"/></g>
    ${many(15, (i) => `<circle cx="${i * 29}" cy="${258 + wave(i, 5.1) * 16}" r="17" fill="#000"/><rect x="${i * 29 - 21}" y="${273 + wave(i, 5.1) * 16}" width="42" height="40" rx="15" fill="#000"/>`)}
    <path d="M118 262l-8-44 8-3 12 40zM292 262l12-50 8 3-6 48z" fill="#000"/>`,
  product: `<ellipse cx="200" cy="120" rx="150" ry="120" fill="#5a5a5a" filter="url(#l)"/>
    <path d="M90 236v64h220v-64z" fill="url(#side)"/><ellipse cx="200" cy="236" rx="110" ry="22" fill="#ddd"/><ellipse cx="216" cy="238" rx="64" ry="10" fill="#444" filter="url(#s)"/>
    <rect x="146" y="102" width="108" height="132" rx="14" fill="url(#side)"/><rect x="158" y="136" width="84" height="88" rx="6" fill="#4a4a4a"/><rect x="172" y="156" width="56" height="38" fill="#fff"/><rect x="152" y="110" width="8" height="114" rx="4" fill="#fff"/>
    <rect x="184" y="86" width="32" height="18" fill="#999"/><rect x="172" y="44" width="56" height="44" rx="5" fill="url(#side)"/>`,
  food: `<rect width="400" height="300" fill="#2c2c2c"/><circle cx="208" cy="160" r="122" fill="#000" filter="url(#m)"/><circle cx="200" cy="150" r="118" fill="#eee"/><circle cx="200" cy="150" r="88" fill="#a2a2a2"/><circle cx="200" cy="150" r="82" fill="#d2d2d2"/>
    <path d="M150 168q-8-50 44-58q58-4 62 44q-4 44-54 46q-42 0-52-32z" fill="#3c3c3c"/><circle cx="180" cy="140" r="21" fill="url(#ball)"/><circle cx="220" cy="138" r="17" fill="url(#ball)"/><circle cx="206" cy="172" r="23" fill="url(#ball)"/>
    <path d="M160 178q14-34 34-32M232 176q0-30-20-44M186 116q16 6 20 22" stroke="#111" stroke-width="5" fill="none"/>
    <path d="M40 60v46q0 14 11 14v128M62 60v46q0 14-11 14M51 60v50" stroke="#fff" stroke-width="7" fill="none"/><path d="M352 248V60q-20 30-14 86h14" fill="#fff" stroke="#fff" stroke-width="6"/>`,
  film: `<rect width="400" height="300" fill="#1c1c1c"/><circle cx="250" cy="110" r="150" fill="#999" filter="url(#l)"/><circle cx="268" cy="104" r="74" fill="#fff" filter="url(#m)"/>
    <g fill="#000"><rect x="136" y="98" width="118" height="66" rx="6"/><path d="M254 116l46-20v70l-46-20z"/><circle cx="164" cy="70" r="31"/><circle cx="222" cy="66" r="35"/><rect x="104" y="112" width="34" height="24" rx="4"/><path d="M186 164h24l58 136h-16l-52-112-52 112h-16zM192 168h12v132h-12z"/></g>
    <g fill="#aaa"><circle cx="164" cy="70" r="9"/><circle cx="222" cy="66" r="10"/></g><path d="M0 290h400v10H0z" fill="#666"/>`,
};

const BLOG = {
  calendar: `<ellipse cx="190" cy="140" rx="190" ry="130" fill="#4a4a4a" filter="url(#l)"/><rect x="92" y="46" width="222" height="222" rx="8" fill="#000" filter="url(#m)"/><rect x="86" y="36" width="222" height="222" rx="8" fill="#ddd"/><rect x="86" y="36" width="222" height="50" rx="8" fill="#777"/>
    ${many(4, (i) => `<rect x="${116 + i * 50}" y="22" width="12" height="30" rx="6" fill="#fff"/>`)}${many(24, (i) => `<rect x="${103 + (i % 6) * 33}" y="${102 + Math.floor(i / 6) * 37}" width="23" height="25" fill="${[9, 10, 15, 16, 21].includes(i) ? '#222' : '#9a9a9a'}"/>`)}
    <circle cx="180" cy="189" r="33" fill="none" stroke="#000" stroke-width="9"/>`,
  crowd: `<rect width="400" height="300" fill="#161616"/><g filter="url(#m)"><circle cx="100" cy="96" r="80" fill="#888"/><circle cx="300" cy="96" r="80" fill="#888"/></g>
    ${[0, 200].map((x) => `<path d="M${x + 22} 238v-120q78-116 156 0v120z" fill="url(#down)"/><path d="M${x + 44} 238v-108q56-84 112 0v108z" fill="#1a1a1a"/>${many(9, (i) => `<circle cx="${x + 28 + i * 18}" cy="${112 - Math.sin((i / 8) * Math.PI) * 62}" r="7" fill="#fff"/>`)}<circle cx="${x + 84}" cy="160" r="14" fill="#ccc"/><path d="M${x + 62} 238q0-58 22-58t22 58z" fill="#ccc"/><circle cx="${x + 116}" cy="166" r="13" fill="#fff"/><path d="M${x + 92} 238q4-52 24-52t26 52z" fill="#fff"/>`).join('')}
    <rect y="238" width="400" height="62" fill="#777"/>${many(14, (i) => `<circle cx="${i * 31}" cy="${266 + wave(i, 7.3) * 12}" r="15" fill="#000"/><rect x="${i * 31 - 19}" y="${279 + wave(i, 7.3) * 12}" width="38" height="40" rx="14" fill="#000"/>`)}`,
  receipt: `<ellipse cx="180" cy="140" rx="180" ry="130" fill="#4a4a4a" filter="url(#l)"/><path d="M84 28h144v232l-14-12-15 12-14-12-15 12-14-12-15 12-14-12-15 12-14-12-14 12z" fill="#eee"/>
    <rect x="102" y="50" width="70" height="13" fill="#333"/>${many(5, (i) => `<rect x="102" y="${84 + i * 21}" width="${[60, 74, 48, 66, 54][i]}" height="7" fill="#777"/><rect x="184" y="${84 + i * 21}" width="28" height="7" fill="#777"/>`)}<rect x="102" y="194" width="110" height="5" fill="#222"/><rect x="102" y="210" width="42" height="14" fill="#222"/><rect x="166" y="210" width="46" height="14" fill="#222"/>
    <rect x="246" y="108" width="98" height="150" rx="12" fill="url(#side)"/><rect x="258" y="120" width="74" height="30" rx="3" fill="#111"/>${many(12, (i) => `<rect x="${259 + (i % 3) * 26}" y="${162 + Math.floor(i / 3) * 23}" width="19" height="15" rx="3" fill="#1c1c1c"/>`)}`,
  lock: `<ellipse cx="200" cy="140" rx="180" ry="130" fill="#505050" filter="url(#l)"/><rect x="62" y="26" width="196" height="240" fill="#e4e4e4"/><rect x="80" y="44" width="160" height="204" fill="#3a3a3a"/><circle cx="160" cy="118" r="36" fill="url(#side)"/><path d="M96 248q4-78 64-82q60 4 64 82z" fill="url(#side)"/><path d="M122 116q-4-50 40-50t36 48q-14-22-36-24q-26 4-40 26z" fill="#111"/>
    <rect x="214" y="158" width="128" height="108" rx="12" fill="#000" filter="url(#m)"/><path d="M240 168v-30q0-38 38-38t38 38v30" fill="none" stroke="#fff" stroke-width="17"/><rect x="216" y="160" width="124" height="100" rx="12" fill="url(#ball)"/><circle cx="278" cy="202" r="14" fill="#000"/><path d="M272 206h12l5 32h-22z" fill="#000"/>`,
  drone: `<rect width="400" height="300" fill="#2a2a2a"/><circle cx="210" cy="110" r="120" fill="#888" filter="url(#l)"/><path d="M0 300v-46h60v-30h34v30h40v-54l66-34 66 34v54h40v-30h34v30h60v46z" fill="#000"/>${many(9, (i) => `<rect x="${146 + (i % 5) * 24}" y="${222 + Math.floor(i / 5) * 26}" width="11" height="15" fill="#fff"/>`)}
    <g fill="#000"><path d="M160 92q40-22 80 0l8 26q-48 20-96 0z"/><path d="M166 98L92 72l3-9 78 22zM234 98l74-26-3-9-78 22z"/><rect x="88" y="54" width="12" height="28" rx="4"/><rect x="300" y="54" width="12" height="28" rx="4"/><path d="M160 120l-12 30M240 120l12 30" stroke="#000" stroke-width="6"/><circle cx="200" cy="132" r="15"/></g><circle cx="200" cy="133" r="6" fill="#fff"/><ellipse cx="94" cy="52" rx="56" ry="6" fill="#fff"/><ellipse cx="306" cy="52" rx="56" ry="6" fill="#fff"/>`,
  contract: `<ellipse cx="200" cy="140" rx="190" ry="130" fill="#484848" filter="url(#l)"/><g transform="rotate(-7 160 150)"><rect x="80" y="26" width="168" height="236" fill="#eee"/><rect x="100" y="48" width="86" height="13" fill="#333"/>${many(6, (i) => `<rect x="100" y="${80 + i * 17}" width="${[128, 120, 128, 96, 124, 70][i]}" height="6" fill="#888"/>`)}<path d="M104 224q14-34 24-6t18-10 14 10 26-8" stroke="#000" stroke-width="6" fill="none"/><rect x="100" y="236" width="104" height="4" fill="#444"/></g>
    <g transform="rotate(9 290 110)"><rect x="236" y="48" width="116" height="136" fill="#fff"/><rect x="246" y="58" width="96" height="94" fill="#333"/><circle cx="280" cy="98" r="14" fill="#ddd"/><circle cx="308" cy="102" r="13" fill="#fff"/><path d="M256 152q2-38 24-38t24 38zM286 152q4-34 22-34t24 34z" fill="#ccc"/></g><path d="M212 214l96 52 14-18-96-52-24-2z" fill="#fff"/><path d="M202 194l24 2-14 18z" fill="#111"/>`,
};

mkdirSync('public/frames', { recursive: true });
mkdirSync('public/og', { recursive: true });
await Promise.all(
  Object.entries({ ...SCENES, ...BLOG }).map(async ([name, scene]) => {
    const cols = W / CELL, rows = H / CELL;
    const grey = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${DEFS}<rect width="${W}" height="${H}" fill="#0c0c0c"/>${scene}</svg>`)).greyscale().resize(cols, rows, { kernel: 'cubic' }).raw().toBuffer({ resolveWithObject: true });
    let dots = '';
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const light = grey.data[(y * cols + x) * grey.info.channels] / 255;
        if (light > 0.07) dots += `<circle cx="${(x + 0.5) * CELL}" cy="${(y + 0.5) * CELL}" r="${(Math.sqrt(light) * CELL * 0.52).toFixed(2)}"/>`;
      }
    const { size } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * OUT}" height="${H * OUT}" fill="#f3efe6">${dots}</svg>`)).webp({ quality: 50, alphaQuality: 60, effort: 6 }).toFile(`public/frames/${name}.webp`);
    if (name in BLOG) {
      const wide = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-85 0 571 300" width="1200" height="630"><defs><radialGradient id="b" cx="0" cy="0" r=".7"><stop offset="0" stop-color="#1f3a68"/><stop offset="1" stop-color="#0c0e13" stop-opacity="0"/></radialGradient><radialGradient id="g" cx="1" cy="0" r=".7"><stop offset="0" stop-color="#4a3320"/><stop offset="1" stop-color="#0c0e13" stop-opacity="0"/></radialGradient></defs><path d="M-85 0h571v300H-85z" fill="#0c0e13"/><path d="M-85 0h571v300H-85z" fill="url(#b)"/><path d="M-85 0h571v300H-85z" fill="url(#g)"/><g fill="#f3efe6">${dots}</g><g transform="translate(-66 18) scale(.36) translate(-8 -8)"><path fill="#f3f3f3" d="M88 8H32A24 24 0 0 0 8 32V45.4L24 54.6V32A8 8 0 0 1 32 24H78.8ZM8 88H64A24 24 0 0 0 88 64V50.6L72 41.4V64A8 8 0 0 1 64 72H17.2Z"/><circle cx="48" cy="48" r="12" fill="#3ddc97"/></g></svg>`;
      await sharp(Buffer.from(wide)).png({ palette: true, colours: 64 }).toFile(`public/og/${name}.png`);
    }
    console.log(name, `${Math.round(size / 1024)} kB`);
  }),
);
