// Renders the ^am$ brand kit: favicons, app icons and the README badge in public/ (served by the site),
// everything else (avatar, wordmark, lockup, banners) in brand/, kept in the repo but not published.
// Text is converted to outlines with the Geist fonts, so the SVGs look the same without the fonts
// installed. PNGs come from rsvg-convert, the .ico from ImageMagick. Run with `npm run brand`;
// the files are committed, so CI needs none of these tools.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import opentype from 'opentype.js';

const root = new URL('..', import.meta.url).pathname;
const pub = join(root, 'public');
const kit = join(root, 'brand');
mkdirSync(kit, { recursive: true });

const font = (dir, file) => {
  const buf = readFileSync(join(root, 'node_modules/geist/dist/fonts', dir, file));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};
const mono = font('geist-mono', 'GeistMono-Bold.ttf');
const sans = font('geist-sans', 'Geist-SemiBold.ttf');
const sansRegular = font('geist-sans', 'Geist-Regular.ttf');
const monoRegular = font('geist-mono', 'GeistMono-Regular.ttf');

const c = {
  bg: '#0C0F0E',
  raised: '#1E2428',
  face: '#2A3237',
  edge: '#343D42',
  text: '#F4F4EF',
  muted: '#A2AAA5',
  signal: '#1ED47A',
};

// Text as a path; `anchor` 'end' aligns the right edge to x.
function text(f, str, x, y, size, fill, anchor = 'start') {
  const width = f.getAdvanceWidth(str, size);
  const left = anchor === 'end' ? x - width : anchor === 'middle' ? x - width / 2 : x;
  return { svg: `<path d="${f.getPath(str, left, y, size).toPathData(2)}" fill="${fill}"/>`, width };
}

// The keycap from the logo, drawn in a 160x160 box. `small` is the 16 px cut: only the ^ and the light.
function key({ x = 0, y = 0, size = 160, small = false } = {}) {
  const s = size / 160;
  const legend = small
    ? `<polyline points="36,99.8 80,40 124,99.8" fill="none" stroke="${c.text}" stroke-width="22" stroke-linejoin="miter"/>
       <circle cx="122" cy="32" r="18" fill="${c.signal}"/>`
    : `<polyline points="30,50.4 45,30 60,50.4" fill="none" stroke="${c.text}" stroke-width="9" stroke-linejoin="miter"/>
       ${text(mono, 'am', 24, 116, 68, c.text).svg}
       <circle cx="122" cy="32" r="12" fill="${c.signal}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="0.75" y="0.75" width="158.5" height="158.5" rx="33" fill="${c.raised}" stroke="${c.edge}" stroke-width="1.5"/>
    <rect x="14" y="10" width="132" height="124" rx="24" fill="${c.face}"/>
    ${legend}
  </g>`;
}

const svg = (w, h, body, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
  (bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : '') +
  body +
  '</svg>\n';

function save(name, content, pngs = []) {
  const file = join(name.startsWith('/') ? pub : kit, name.replace(/^\//, ''));
  writeFileSync(file, content.replace(/\n\s*/g, ''));
  for (const [out, w, h] of pngs) {
    const dest = join(out.startsWith('/') ? pub : kit, out.replace(/^\//, ''));
    execFileSync('rsvg-convert', ['-w', String(w), '-h', String(h ?? w), '-o', dest, file]);
  }
  console.log(name, pngs.map((p) => p[0]).join(' '));
}

// The ^am$ wordmark: drawn ^, "am", green $.
function wordmark(x, baseline, size) {
  const caret = (size * 0.62) / 30;
  const cx = x;
  const top = baseline - size * 0.72;
  const am = text(mono, 'am', cx + size * 0.66, baseline, size, c.text);
  const dollar = text(mono, '$', cx + size * 0.66 + am.width, baseline, size, c.signal);
  return {
    svg: `<polyline transform="translate(${cx} ${top}) scale(${caret})" points="2,20 15,3 28,20" fill="none" stroke="${c.text}" stroke-width="3.2" stroke-linejoin="miter"/>${am.svg}${dollar.svg}`,
    width: size * 0.66 + am.width + dollar.width,
  };
}

// Favicons and app icons.
save('/favicon.svg', svg(160, 160, key({ small: true })), [['/favicon-16.png', 16]]);
save('icon.svg', svg(160, 160, key()), [
  ['/favicon-32.png', 32],
  ['/favicon-48.png', 48],
  ['/icon-192.png', 192],
  ['/icon-512.png', 512],
  ['key-1024.png', 1024],
]);
save('icon-small.svg', svg(160, 160, key({ small: true })));
// Apple and Android mask icons need an opaque square with room around the key.
save('apple-touch-icon.svg', svg(180, 180, key({ x: 20, y: 20, size: 140 }), c.bg), [['/apple-touch-icon.png', 180]]);
save('icon-maskable.svg', svg(512, 512, key({ x: 106, y: 106, size: 300 }), c.bg), [['/icon-maskable-512.png', 512]]);
execFileSync('magick', [
  join(pub, 'favicon-16.png'),
  join(pub, 'favicon-32.png'),
  join(pub, 'favicon-48.png'),
  join(pub, 'favicon.ico'),
]);

// Profile picture: the key in the middle, safe inside a circle crop.
save('avatar.svg', svg(1024, 1024, key({ x: 262, y: 262, size: 500 }), c.bg), [['avatar-1024.png', 1024], ['avatar-400.png', 400]]);

// Wordmark alone, and the lockup used in the site header.
{
  const w = wordmark(40, 150, 140);
  save('wordmark.svg', svg(Math.ceil(w.width + 80), 200, w.svg), [['wordmark.png', Math.ceil(w.width + 80) * 2, 400]]);
}
{
  const name = text(sans, 'Alessandro Maggio', 190, 98, 64, c.text);
  const handle = text(monoRegular, 'Tkd-Alex', 192, 140, 30, c.muted);
  const width = Math.ceil(190 + name.width + 40);
  save('lockup.svg', svg(width, 180, key({ x: 10, y: 10, size: 160 }) + name.svg + handle.svg), [['lockup.png', width * 2, 360]]);
}

// Banners. LinkedIn and X put the profile photo over the bottom left, so the words sit on the right.
function banner(w, h, scale) {
  const right = w - 64 * scale;
  const title = text(sans, 'Security engineer who builds.', right, h / 2 + 4 * scale, 44 * scale, c.text, 'end');
  const name = text(sansRegular, 'Alessandro Maggio · IT Security Auditor, Rome', right, h / 2 + 50 * scale, 22 * scale, c.muted, 'end');
  const site = text(monoRegular, 'alessandromaggio.it', right, h / 2 + 86 * scale, 20 * scale, c.signal, 'end');
  const k = 120 * scale;
  return svg(
    w,
    h,
    `<rect y="${h - 6 * scale}" width="${w}" height="${6 * scale}" fill="${c.signal}"/>` +
      key({ x: right - title.width - k - 48 * scale, y: h / 2 - k / 2, size: k }) +
      title.svg +
      name.svg +
      site.svg,
    c.bg,
  );
}
save('banner-linkedin.svg', banner(1584, 396, 1.15), [['banner-linkedin.png', 1584, 396]]);
save('banner-x.svg', banner(1500, 500, 1.2), [['banner-x.png', 1500, 500]]);
save('github-social.svg', banner(1280, 640, 1.2), [['github-social.png', 1280, 640]]);

// README badge, shields style: the key on the left, the site on the right.
{
  const label = text(monoRegular, 'alessandromaggio.it', 30, 14.5, 11, c.text);
  const w = Math.ceil(30 + label.width + 8);
  save(
    '/badge.svg',
    svg(
      w,
      20,
      `<rect width="${w}" height="20" rx="4" fill="${c.raised}"/><rect x="0.5" y="0.5" width="${w - 1}" height="19" rx="3.5" fill="none" stroke="${c.edge}"/>` +
        key({ x: 4, y: 2, size: 16, small: true }) +
        `<rect x="24" y="4" width="1" height="12" fill="${c.edge}"/>` +
        label.svg,
    ),
  );
}
