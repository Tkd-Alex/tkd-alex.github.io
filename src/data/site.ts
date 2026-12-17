// Hand-written facts about Alessandro. GitHub numbers come from github.json,
// the full record of links lives in log.yaml.

export const profile = {
  name: 'Alessandro Maggio',
  handle: 'Tkd-Alex',
  headline: 'Security engineer who builds.',
  role: 'IT Security Auditor',
  location: 'Rome',
  short:
    "I'm Alessandro, an IT Security Auditor based in Rome. I review APIs, cloud setups and access rights by day. After hours I build things: bots, reverse-engineered smart-home integrations and business solutions that have run real shops for ten years.",
  cv: '/CV-Europass-20250313-woPIL-Maggio-IT.pdf',
};

export const contacts = [
  { label: 'GitHub', href: 'https://github.com/Tkd-Alex', text: 'Tkd-Alex' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/aalessandromaggio', text: 'aalessandromaggio' },
  { label: 'Email', href: 'mailto:aalessandromaggio@gmail.com', text: 'aalessandromaggio@gmail.com' },
  { label: 'Telegram', href: 'https://t.me/TkdAlex', text: '@TkdAlex' },
  { label: 'X', href: 'https://x.com/TkdAxel', text: '@TkdAxel' },
];

export const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/writing/', label: 'Writing' },
  { href: '/about/', label: 'About' },
  { href: '/log/', label: 'Log' },
];

// Featured open source, in the order shown. `repo` joins with github.json.
// Featured projects, in display order. `cover` is a screenshot; projects without one get
// `code`, a few real lines from the project shown as a terminal. `wide` spans two columns.
export type Featured = {
  repo: string;
  owner?: string;
  title: string;
  summary: string;
  note?: string;
  links?: { label: string; href: string }[];
  article?: string;
  cover?: string;
  code?: string[];
  wide?: boolean;
};

export const featured: Featured[] = [
  {
    repo: 'Twitch-Channel-Points-Miner-v2',
    title: 'Twitch Channel Points Miner v2',
    summary:
      'Watches streams, claims bonuses, follows raids and bets on predictions so the channel points pile up without a browser.',
    note: 'No longer maintained here; the community carries it on in a fork.',
    links: [
      { label: 'Docker Hub', href: 'https://hub.docker.com/r/tkdalex/twitch-channel-points-miner-v2' },
      { label: 'PyPI', href: 'https://pypi.org/project/Twitch-Channel-Points-Miner-v2/' },
      { label: 'Community fork', href: 'https://github.com/rdavydov/Twitch-Channel-Points-Miner-v2' },
    ],
    cover: '/images/projects/twitch-miner.webp',
    wide: true,
  },
  {
    repo: 'ChibaTunnel',
    title: 'ChibaTunnel',
    summary:
      'A desktop dVPN client for the Sentinel network: browse nodes on a globe, pay per GB or hour, connect over six protocols.',
    links: [{ label: 'Website', href: 'https://chibatunnel.xyz/' }],
    article: '/writing/chibatunnel/',
    cover: '/images/projects/chibatunnel.webp',
  },
  {
    repo: 'tuya-vacuum-local',
    title: 'tuya-vacuum-local',
    summary:
      'A Home Assistant integration for a Tuya-based robot vacuum, built on a reverse-engineered local protocol. No cloud.',
    article: '/writing/tuya-vacuum-local/',
    code: [
      '# 0x52: select rooms, start cleaning',
      'AA 00 LL 52 01 <n>',
      '  <id> 05 00 02 00 <passes>',
      '  <suction> <water> FF 00 FF 01',
      '# 0x53: the robot reports back',
    ],
  },
  {
    repo: 'netmap',
    title: 'Netmap',
    summary: 'Maps every device on a home network to its access point and signal strength, and keeps Uptime Kuma in sync.',
    article: '/writing/netmap/',
    cover: '/images/projects/netmap.webp',
  },
  {
    repo: 'dvpn-node-spawner',
    title: 'dVPN Node Spawner',
    summary: 'A dashboard to deploy and manage Sentinel dVPN nodes on your own servers over SSH.',
    links: [{ label: 'MathNodes write-up', href: 'https://mathnodes.com/index.php/2023/10/15/introducing-node-spawner/' }],
    cover: '/images/projects/dvpn-node-spawner.webp',
  },
  {
    repo: 'VintedScanner-Hardware-Enricher',
    title: 'VintedScanner Hardware Enricher',
    summary: 'Scores second-hand mini PCs on Vinted and prices the upgrades that would make a cheap one worth buying.',
    article: '/writing/vinted-scanner/',
    cover: '/images/projects/vinted-scanner.webp',
    wide: true,
  },
  {
    repo: 'sentinel-js-sdk',
    owner: 'sentinel-official',
    title: 'Sentinel JS SDK',
    summary: "The official JavaScript SDK of the Sentinel dVPN chain. I wrote it, and upgraded it to the v12 hub in 2026.",
    links: [{ label: 'npm', href: 'https://www.npmjs.com/package/@sentinel-official/sentinel-js-sdk' }],
    code: [
      '$ npm i @sentinel-official/sentinel-js-sdk',
      '',
      'import { SentinelClient }',
      '  from "@sentinel-official/sentinel-js-sdk";',
      'const client =',
      '  await SentinelClient.connect(rpc);',
    ],
  },
];

export const mystore = [
  {
    name: 'myStore Gioielleria',
    client: { name: 'Perdichizzi 1907', href: 'https://www.gioielleriaperdichizzi.it/pages/chi-siamo' },
    since: '2016',
    stack: 'Laravel 11 on Octane and FrankenPHP, AngularJS, Python services, Docker',
    covers:
      'Four jewellery stores: sales, invoicing, repairs, barcode labels, two-way Shopify sync, about 28 supplier-catalog scrapers and gold-price repricing.',
    commits: '≈2,500',
  },
  {
    name: 'myStore Cart',
    client: { name: 'Perdichizzi 1907', href: 'https://www.gioielleriaperdichizzi.it/pages/chi-siamo' },
    since: '2017, rebuilt 2024',
    stack: 'Ionic 8, Angular 18, Capacitor 6, PWA',
    covers: 'The shop-floor app: scan a tag, check stock and photos, build the cart for the till.',
    commits: '≈160',
  },
  {
    name: 'myStore Cartolibreria',
    client: { name: 'Cartolibreria Giannetto', href: 'https://www.cartolibreriagiannetto.it/' },
    since: '2025',
    stack: 'Angular 19, Flask, MySQL, Docker',
    covers:
      'A stationery and bookshop: point of sale, customer and supplier accounts, school textbook adoptions from Ministry of Education open data, and the backend of the customer app on Google Play.',
    commits: '≈900',
  },
];

export type Period = { start: string; end?: string };

export const experience = [
  {
    role: 'IT Security Auditor',
    org: 'Poste Italiane',
    orgHref: 'https://www.posteitaliane.it/',
    unit: 'Internal Control',
    start: '2025-03',
    place: 'Rome',
    points: [
      'Application security, code review and security testing of REST APIs',
      'Automated compliance checks against AWS, Azure and OpenShift/Kubernetes guidelines',
      'Automated hardening checks for operating systems, middleware and databases',
      'Access audits for least privilege and need to know; log analysis for data flows and PII',
    ],
  },
  {
    role: 'Cyber Security Analyst',
    org: 'Sogei',
    orgHref: 'https://www.sogei.it/',
    unit: 'CERT',
    start: '2022-09',
    end: '2025-03',
    place: 'Rome',
    points: [
      'Security event handling',
      'Configured and extended TheHive, Cortex and MISP; automated the workflows',
      'Built analyzers for threat intelligence sources (IPInfo, Recorded Future, VirusTotal, TS-Way)',
      'Integrated TheHive with Microsoft Teams and Exchange; custom reports and dashboards',
    ],
  },
  {
    role: 'Research fellow',
    org: 'University of Catania',
    orgHref: 'https://www.unict.it/',
    unit: 'Text data analysis, supervised by Prof. Giampaolo Bella',
    start: '2021-09',
    end: '2022-08',
    place: 'Catania',
    points: [],
  },
  {
    role: 'Full-stack developer',
    org: 'Freelance',
    unit: 'Management software and loyalty apps for local businesses',
    start: '2014-01',
    place: 'Sicily and remote',
    points: [
      'Led several commercial projects for clients between 2018 and 2021',
      'Built and runs the myStore suite since 2016',
      '2021–2022: co-founded and wrote Panda Scripts and Eclipse AIO, checkout automation sold to a Discord community, with an Akamai bot-protection bypass and browser-matching TLS fingerprints',
    ],
  },
  {
    role: 'Backend developer, internship',
    org: 'ViralTips Ltd',
    unit: 'Malta, remote',
    start: '2019-09',
    end: '2019-10',
    place: 'Remote',
    points: ['Flask REST APIs, PayPal payments, MongoDB and Redis, scraping and automation'],
  },
  {
    role: 'Mobile developer, internship',
    org: 'Neteurope',
    unit: 'Offline-first cross-platform app for a management system',
    start: '2017-08',
    end: '2017-08',
    place: 'Italy',
    points: [],
  },
  {
    role: 'IT technician, internship',
    org: 'Local computer shops',
    unit: 'Repairs, networks, websites',
    start: '2009',
    end: '2013',
    place: 'Barcellona Pozzo di Gotto',
    points: [],
  },
];

export const education = [
  {
    degree: 'MSc Computer Science, Networks and Security',
    school: 'University of Catania',
    years: '2018–2021',
    grade: '110 cum laude',
    thesis: 'Vulnerability assessment and penetration testing of instant messaging apps',
    advisors: 'Prof. Giampaolo Bella; Nando Pappalardo (YITH)',
  },
  {
    degree: 'BSc Computer Science',
    school: 'University of Catania',
    years: '2014–2018',
    grade: '100/110',
    thesis: 'A Telegram bot to organise meetings between friends and colleagues',
    advisors: 'Prof. Emiliano Tramontana',
    href: "https://github.com/Tkd-Alex/Telegram-WhatWeDo-Bot",
  },
  {
    degree: 'Diploma in Computer Science',
    school: 'ITT "N. Copernico", Barcellona Pozzo di Gotto',
    years: '2009–2014',
    thesis: 'SchoolSocial, a social network for sharing notes between teachers and students',
  },
];

export const certifications: { name: string; issuer: string; date: string; id: string; href?: string; via?: string }[] = [
  { name: 'Penetration Testing, Threat Hunting, and Cryptography', issuer: 'IBM', date: 'Jan 2025', id: 'H6VPKBSB29OL', href: 'https://www.coursera.org/account/accomplishments/verify/H6VPKBSB29OL', via: 'Coursera' },
  { name: 'Automate Cybersecurity Tasks with Python', issuer: 'Google', date: 'Jan 2025', id: 'OWLAK537EVKI', href: 'https://www.coursera.org/account/accomplishments/certificate/OWLAK537EVKI', via: 'Coursera' },
  { name: 'Recorded Future Certified Analyst', issuer: 'Recorded Future', date: 'Dec 2024', id: 'RFCA-002349' },
  { name: 'Cyber Incident Response Specialization', issuer: 'Infosec', date: 'Jan 2023', id: 'VJ6LPSXHMNZK', href: 'https://www.coursera.org/account/accomplishments/specialization/VJ6LPSXHMNZK', via: 'Coursera' },
  { name: 'Technical Deep Dive with Incident Response Tools', issuer: 'Infosec', date: 'Jan 2023', id: '2XF4CQ7MJ22Z', href: 'https://www.coursera.org/account/accomplishments/verify/2XF4CQ7MJ22Z', via: 'Coursera' },
  { name: 'Stages of Incident Response', issuer: 'Infosec', date: 'Dec 2022', id: 'LMXBTY63GJQB', href: 'https://www.coursera.org/account/accomplishments/verify/LMXBTY63GJQB', via: 'Coursera' },
  { name: 'Cyber Incident Response', issuer: 'Infosec', date: 'Oct 2022', id: 'KS99F4FNU9ZS', href: 'https://www.coursera.org/account/accomplishments/verify/KS99F4FNU9ZS', via: 'Coursera' },
  { name: 'Introduction to programming with Python (3rd ed.)', issuer: 'EduOpen', date: 'Oct 2022', id: 'wV43CSzfHn' },
];

// People I've worked with, linked to their own or institutional pages.
export const people: { name: string; who: string; with: string; links: { label: string; href: string }[] }[] = [
  {
    name: 'Giampaolo Bella',
    who: 'Full Professor of Cyber Security at the University of Catania, PhD from Cambridge, director of the Catania node of the CINI Cybersecurity Lab.',
    with: 'Advisor of my master\'s thesis and supervisor of my research fellowship.',
    links: [
      { label: 'University page', href: 'https://www.dmi.unict.it/giamp/' },
      { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=yBoGdJUAAAAJ' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/giampaolo-bella-a905315a/' },
    ],
  },
  {
    name: 'Nando Pappalardo',
    who: 'Founder and CEO of YITH, the WooCommerce plugin company acquired by Newfold Digital in 2022.',
    with: 'Co-advisor of my master\'s thesis.',
    links: [
      { label: 'WordPress.org', href: 'https://profiles.wordpress.org/nandopappalardo/' },
      { label: 'YITH acquisition', href: 'https://wptavern.com/newfold-digital-acquires-yith-to-expand-woocommerce-expertise' },
    ],
  },
  {
    name: 'Emiliano Tramontana',
    who: 'Full Professor of Computer Science at the University of Catania, teaching Software Engineering since 2004.',
    with: 'Advisor of my bachelor\'s thesis.',
    links: [
      { label: 'University page', href: 'https://web.dmi.unict.it/docenti/emiliano.alessio.tramontana' },
      { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=MFQB4UwAAAAJ' },
    ],
  },
  {
    name: 'Stefano Borzì',
    who: 'Full-stack engineer with a PhD in Computer Science, contract professor at the University of Catania, founder of AzerothCore and UNICT-DEVS.',
    with: 'Co-author of the Stringology paper, the Database Exercise System and the Telegram bots workshops.',
    links: [
      { label: 'Website', href: 'https://stefanoborzi.dev/' },
      { label: 'LinkedIn', href: 'https://se.linkedin.com/in/stefanoborzi' },
      { label: 'GitHub', href: 'https://github.com/Helias' },
    ],
  },
  {
    name: 'Pietro Biondi',
    who: 'PhD in automotive security at the University of Catania, author of the TOUCAN and CINNAMON protocols for in-vehicle networks.',
    with: 'A close friend since university, and one of the people who mattered most to me in those years. We studied together, played CTFs on the same team and went to GDG Catania events side by side.',
    links: [
      { label: 'Website', href: 'https://pietrobiondi.github.io/' },
      { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=hzxroXwAAAAJ' },
    ],
  },
  {
    name: 'freQniK',
    who: 'Founder of MathNodes and core developer of Meile, the dVPN client for the Sentinel network.',
    with: 'I rebuilt the Meile v2 interface and co-developed the Sentinel Python SDK with the MathNodes team.',
    links: [
      { label: 'MathNodes team', href: 'https://mathnodes.com/index.php/mathnodes-team/' },
      { label: 'GitHub', href: 'https://github.com/freQniK' },
    ],
  },
];
