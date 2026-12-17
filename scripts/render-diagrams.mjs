// Renders src/diagrams/*.mmd to public/images/writing/*.svg with the site's dark palette.
// Run locally (`npm run diagrams`) and commit the SVGs, so CI never needs a browser.
// Uses a locally installed Chrome; set CHROME_PATH if it lives elsewhere.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

const SRC = 'src/diagrams';
const OUT = 'public/images/writing';
const chrome = process.env.CHROME_PATH || '/usr/bin/google-chrome-stable';

const tmp = mkdtempSync(join(tmpdir(), 'mmd-'));
const config = join(tmp, 'config.json');
const puppeteer = join(tmp, 'puppeteer.json');
writeFileSync(
  config,
  JSON.stringify({
    theme: 'base',
    fontFamily: 'Geist, system-ui, sans-serif',
    themeVariables: {
      darkMode: true,
      background: '#13171a',
      primaryColor: '#1e2428',
      primaryTextColor: '#f4f4ef',
      primaryBorderColor: '#343d42',
      lineColor: '#a2aaa5',
      secondaryColor: '#13171a',
      tertiaryColor: '#13171a',
      clusterBkg: '#13171a',
      clusterBorder: '#343d42',
      edgeLabelBackground: '#13171a',
      fontSize: '15px',
    },
    flowchart: { curve: 'basis', padding: 14 },
  }),
);
writeFileSync(puppeteer, JSON.stringify({ executablePath: chrome, args: ['--no-sandbox'] }));

for (const f of readdirSync(SRC).filter((f) => f.endsWith('.mmd'))) {
  const out = join(OUT, `${basename(f, '.mmd')}.svg`);
  execFileSync(
    'npx',
    ['-y', '@mermaid-js/mermaid-cli@11', '-i', join(SRC, f), '-o', out, '-c', config, '-p', puppeteer, '-b', '#13171a', '-q'],
    { stdio: 'inherit', env: { ...process.env, PUPPETEER_SKIP_DOWNLOAD: '1' } },
  );
  console.log(`rendered ${out}`);
}
