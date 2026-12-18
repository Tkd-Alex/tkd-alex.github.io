// Fetches public GitHub numbers for the site and writes src/data/github.json.
// Runs in CI before `astro build` (GITHUB_TOKEN is set there) and locally via `npm run stats`.
// If a fetch fails, the previous github.json is kept so the build never breaks.
import { readFile, writeFile } from 'node:fs/promises';
import { execSync } from 'node:child_process';

const USER = 'Tkd-Alex';
const OUT = new URL('../src/data/github.json', import.meta.url);
const DOCKER_IMAGE = 'tkdalex/twitch-channel-points-miner-v2';
const PYPI_PACKAGE = 'twitch-channel-points-miner-v2';
const NPM_PACKAGES = ['@sentinel-official/sentinel-js-sdk'];
// Forks that are featured on the site: shown in the project table with my commits,
// but left out of the language and commit totals because most of their code isn't mine.
const FEATURED_FORKS = ['VintedScanner-Hardware-Enricher'];
// Repos whose GitHub language numbers are misleading, left out of the language chart only:
// TopShoutout-Tools vendors a whole WordPress install (themes and plugins I didn't write),
// Cpp-Exercise-2012 is C++ that GitHub detects as PHP.
// Repos owned by others where I'm the main author: shown as projects with my commits,
// left out of every total.
const FEATURED_EXTERNAL = ['sentinel-official/sentinel-js-sdk'];
const LANGUAGE_EXCLUDE = ['TopShoutout-Tools', 'Cpp-Exercise-2012'];

function token() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execSync('gh auth token', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
}

const TOKEN = token();
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'alessandromaggio-it-build',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub ${res.status} on ${path}`);
  return { status: res.status, body: res.status === 204 ? null : await res.json() };
}

// All-time PyPI downloads: pypistats keeps only 180 days, pepy.tech counts everything.
// Its badge is public and needs no key; the number is the last text in the SVG.
async function pypiTotal(name) {
  try {
    const res = await fetch(`https://static.pepy.tech/personalized-badge/${name}?units=none&period=total`);
    if (!res.ok) return null;
    const texts = [...(await res.text()).matchAll(/<text[^>]*>([\d,]+)<\/text>/g)];
    return texts.length ? Number(texts.at(-1)[1].replace(/,/g, '')) : null;
  } catch {
    return null;
  }
}

// All-time npm downloads, asked for in 18-month ranges (the API's limit) from the first publish.
async function npmTotal(name) {
  const meta = await optionalJson(`https://registry.npmjs.org/${name}`);
  if (!meta?.time?.created) return null;
  const day = (d) => d.toISOString().slice(0, 10);
  let total = 0;
  for (let from = new Date(meta.time.created); from < new Date(); ) {
    const to = new Date(from);
    to.setUTCDate(to.getUTCDate() + 540);
    const range = await optionalJson(`https://api.npmjs.org/downloads/range/${day(from)}:${day(to)}/${name}`);
    if (!range) return null;
    total += range.downloads.reduce((s, d) => s + d.downloads, 0);
    from = new Date(to);
    from.setUTCDate(from.getUTCDate() + 1);
  }
  return total;
}

// /stats/contributors answers 202 while GitHub computes it; retry a few times.
async function contributorStats(fullName) {
  for (let i = 0; i < 6; i++) {
    const { status, body } = await gh(`/repos/${fullName}/stats/contributors`);
    if (status === 200 && Array.isArray(body)) return body;
    if (status === 204) return [];
    await new Promise((r) => setTimeout(r, 2000));
  }
  return [];
}

async function optionalJson(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'alessandromaggio-it-build' } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// Contributions per day from the GitHub calendar, one year per query (the API's limit).
// With "Private contributions" on in the profile settings, the calendar counts private
// repos too, as bare numbers: no repo names, nothing else leaks. It's the same data
// anyone sees on the profile page, so the default Actions token is enough.
async function contributionDays(since) {
  const days = [];
  for (let year = Number(since.slice(0, 4)); year <= new Date().getUTCFullYear(); year++) {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        query: `query($login: String!, $from: DateTime!, $to: DateTime!) {
          user(login: $login) { contributionsCollection(from: $from, to: $to) {
            contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`,
        variables: { login: USER, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
      }),
    });
    const body = res.ok ? await res.json() : null;
    const weeks = body?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
    if (!weeks) throw new Error(`GitHub GraphQL ${res.status} on the ${year} calendar`);
    for (const w of weeks) for (const d of w.contributionDays) if (d.date.startsWith(String(year))) days.push(d);
  }
  return days;
}

async function main() {
  const previous = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{}'));

  const { body: profile } = await gh(`/users/${USER}`);
  const days = await contributionDays(profile.created_at);
  const contributionsByWeek = {};
  const contributionsByYear = {};
  for (const d of days) {
    if (!d.contributionCount) continue;
    const t = new Date(`${d.date}T00:00:00Z`);
    const sunday = new Date(t.getTime() - t.getUTCDay() * 86_400_000).toISOString().slice(0, 10);
    contributionsByWeek[sunday] = (contributionsByWeek[sunday] || 0) + d.contributionCount;
    const y = t.getUTCFullYear();
    contributionsByYear[y] = (contributionsByYear[y] || 0) + d.contributionCount;
  }
  const { body: allRepos } = await gh(`/users/${USER}/repos?per_page=100&type=owner`);
  const own = allRepos.filter((r) => !r.fork && r.name !== `${USER.toLowerCase()}.github.io`);
  const forks = allRepos.filter((r) => r.fork && FEATURED_FORKS.includes(r.name));
  const external = [];
  for (const full of FEATURED_EXTERNAL) external.push({ ...(await gh(`/repos/${full}`)).body, external: true });

  const languages = {};
  const commitsByYear = {};
  const commitsByWeek = {};
  const repos = [];

  for (const r of [...own, ...forks, ...external]) {
    const isFork = r.fork || Boolean(r.external);
    if (!isFork && !LANGUAGE_EXCLUDE.includes(r.name)) {
      const { body: langs } = await gh(`/repos/${USER}/${r.name}/languages`);
      for (const [lang, bytes] of Object.entries(langs)) languages[lang] = (languages[lang] || 0) + bytes;
    }

    const stats = await contributorStats(r.full_name);
    const mine = stats.find((c) => c.author && c.author.login.toLowerCase() === USER.toLowerCase());
    let commits = 0;
    for (const w of mine?.weeks ?? []) {
      if (!w.c) continue;
      commits += w.c;
      if (isFork) continue;
      const year = new Date(w.w * 1000).getUTCFullYear();
      commitsByYear[year] = (commitsByYear[year] || 0) + w.c;
      const week = new Date(w.w * 1000).toISOString().slice(0, 10);
      commitsByWeek[week] = (commitsByWeek[week] || 0) + w.c;
    }

    repos.push({
      name: r.name,
      owner: r.owner.login,
      description: r.description,
      url: r.html_url,
      homepage: r.homepage || null,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      commits,
      created: r.created_at.slice(0, 10),
      pushed: r.pushed_at.slice(0, 10),
      archived: r.archived,
      fork: isFork,
    });
  }

  const { body: prs } = await gh(
    `/search/issues?q=${encodeURIComponent(`author:${USER} type:pr is:merged -user:${USER}`)}&per_page=100`,
  );
  const externalRepos = {};
  for (const pr of prs.items) {
    const name = pr.repository_url.split('/').slice(-2).join('/');
    externalRepos[name] = (externalRepos[name] || 0) + 1;
  }

  const docker = await optionalJson(`https://hub.docker.com/v2/repositories/${DOCKER_IMAGE}/`);
  const pypi = await optionalJson(`https://pypistats.org/api/packages/${PYPI_PACKAGE}/recent`);
  const pypiAll = await pypiTotal(PYPI_PACKAGE);
  const npmAll = (await Promise.all(NPM_PACKAGES.map(npmTotal))).reduce(
    (s, n) => (s === null || n === null ? null : s + n),
    0,
  );

  const data = {
    fetchedAt: new Date().toISOString(),
    profile: {
      login: profile.login,
      followers: profile.followers,
      publicRepos: profile.public_repos,
      since: profile.created_at.slice(0, 10),
    },
    totals: {
      stars: own.reduce((s, r) => s + r.stargazers_count, 0),
      forks: own.reduce((s, r) => s + r.forks_count, 0),
      commits: repos.filter((r) => !r.fork).reduce((s, r) => s + r.commits, 0),
      externalPrsMerged: prs.total_count,
      dockerPulls: docker?.pull_count ?? previous.totals?.dockerPulls ?? null,
      pypiLastMonth: pypi?.data?.last_month ?? previous.totals?.pypiLastMonth ?? null,
      pypiDownloads: pypiAll ?? previous.totals?.pypiDownloads ?? null,
      npmDownloads: npmAll ?? previous.totals?.npmDownloads ?? null,
      contributions: days.reduce((sum, d) => sum + d.contributionCount, 0),
    },
    // All GitHub contributions (commits, pull requests, issues, reviews), private repos
    // included as counts only. Sunday-starting weeks with at least one, oldest first.
    contributionsByWeek: Object.entries(contributionsByWeek)
      .map(([week, count]) => ({ week, count }))
      .sort((a, b) => a.week.localeCompare(b.week)),
    contributionsByYear: Object.entries(contributionsByYear)
      .map(([year, count]) => ({ year: Number(year), count }))
      .sort((a, b) => a.year - b.year),
    languages: Object.entries(languages)
      .map(([name, bytes]) => ({ name, bytes }))
      .sort((a, b) => b.bytes - a.bytes),
    commitsByYear: Object.entries(commitsByYear)
      .map(([year, commits]) => ({ year: Number(year), commits }))
      .sort((a, b) => a.year - b.year),
    // Sunday-starting weeks with at least one commit, oldest first.
    commitsByWeek: Object.entries(commitsByWeek)
      .map(([week, commits]) => ({ week, commits }))
      .sort((a, b) => a.week.localeCompare(b.week)),
    externalContributions: Object.entries(externalRepos)
      .map(([repo, prs]) => ({ repo, prs }))
      .sort((a, b) => b.prs - a.prs),
    repos: repos.sort((a, b) => b.stars - a.stars),
  };

  await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log(
    `github.json: ${repos.length} repos (${forks.length} featured forks), ${data.totals.stars} stars, ${data.totals.commits} commits, ${data.totals.contributions} contributions, ${data.languages.length} languages`,
  );
}

main().catch((err) => {
  console.error(`Stats fetch failed, keeping the previous github.json: ${err.message}`);
  process.exit(0);
});
