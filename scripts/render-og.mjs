// Renders the link-preview images (1200x630) to public/og/*.png with the local Chrome.
// Run with `npm run og` after changing a page title or adding an article; the PNGs are committed,
// so CI doesn't need a browser. Set CHROME_PATH if Chrome lives elsewhere.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const chrome = process.env.CHROME_PATH || '/usr/bin/google-chrome-stable';
const out = join(root, 'public/og');
const font = (pkg, file) => `file://${join(root, 'node_modules/@fontsource-variable', pkg, 'files', file)}`;

// Only the fields the images need; the frontmatter values are single-line strings.
function frontmatter(file) {
  const head = readFileSync(file, 'utf8').split('---')[1];
  const get = (key) => {
    const m = head.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
    return m ? m[1].trim().replace(/^"(.*)"$/, '$1') : undefined;
  };
  return { title: get('title'), series: get('series'), volume: get('volume'), draft: get('draft') };
}

const pages = [
  { name: 'default', title: 'Security engineer who builds.', kicker: 'IT Security Auditor based in Rome' },
  { name: 'work', title: 'Work', kicker: 'Shop software, open source and ten years of commits' },
  { name: 'writing', title: 'Writing', kicker: 'Side projects, and how they were built' },
  { name: 'about', title: 'About', kicker: 'Background, work, study and security record' },
  { name: 'brand', title: 'Brand', kicker: 'The ^am$ key, wordmark, banners and colours' },
  { name: 'log', title: 'Log', kicker: 'Everything built, taught, won or cited since 2010' },
];
const dir = join(root, 'src/content/writing');
for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
  const fm = frontmatter(join(dir, f));
  if (fm.draft === 'true') continue;
  pages.push({
    name: `writing-${f.replace(/\.md$/, '')}`,
    title: fm.title,
    kicker: fm.volume !== undefined ? `${fm.series}, vol. ${fm.volume}` : 'Writing',
  });
}

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = ({ title, kicker }) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Geist; src: url(${font('geist', 'geist-latin-wght-normal.woff2')}); font-weight: 100 900; }
@font-face { font-family: 'Geist Mono'; src: url(${font('geist-mono', 'geist-mono-latin-wght-normal.woff2')}); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #0c0f0e; color: #f4f4ef; font-family: Geist;
  padding: 72px 80px; display: grid; grid-template-rows: auto 1fr auto; position: relative; overflow: hidden; }
body::after { content: ''; position: absolute; inset: auto 0 0 0; height: 6px; background: #1ed47a; }
header { display: flex; align-items: center; gap: 22px; font-size: 28px; color: #a2aaa5; }
header b { color: #f4f4ef; font-weight: 600; }
h1 { align-self: center; font-size: ${title.length > 48 ? 64 : 84}px; font-weight: 650; letter-spacing: -0.035em;
  line-height: 1.04; max-width: 1000px; text-wrap: balance; }
footer { display: flex; justify-content: space-between; font-family: 'Geist Mono'; font-size: 24px; color: #a2aaa5; }
</style></head><body>
<header>
  <svg width="72" height="72" viewBox="0 0 160 160">
    <rect x="0.75" y="0.75" width="158.5" height="158.5" rx="33" fill="#1E2428" stroke="#343D42" stroke-width="1.5"/>
    <rect x="14" y="10" width="132" height="124" rx="24" fill="#2A3237"/>
    <polyline points="30,50.4 45,30 60,50.4" fill="none" stroke="#F4F4EF" stroke-width="9"/>
    <text x="24" y="116" font-family="Geist Mono" font-weight="700" font-size="68" fill="#F4F4EF">am</text>
    <circle cx="122" cy="32" r="12" fill="#1ED47A"/>
  </svg>
  <span><b>Alessandro Maggio</b></span>
</header>
<h1>${escape(title)}</h1>
<footer><span>${escape(kicker)}</span><span>alessandromaggio.it</span></footer>
</body></html>`;

mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'og-'));
try {
  for (const p of pages) {
    const file = join(tmp, `${p.name}.html`);
    writeFileSync(file, html(p));
    execFileSync(chrome, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1200,630',
      '--virtual-time-budget=2000',
      `--screenshot=${join(out, `${p.name}.png`)}`,
      `file://${file}`,
    ], { stdio: 'ignore' });
    console.log(`og/${p.name}.png`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
