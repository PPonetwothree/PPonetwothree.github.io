// Builds 1200x630 social preview cards (Open Graph / Twitter) for every post,
// plus a default card for the site and one for the About page.
// Output: assets/img/og/<slug>.jpg  (run from the repo root)
//
//   node scripts/og-images.js            # make missing cards only
//   node scripts/og-images.js --all      # rebuild every card
//
// Needs Node and Playwright (npm i -D playwright && npx playwright install chromium).
// Each post's front matter should have `image: /assets/img/og/<slug>.jpg`.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = process.cwd();
const outDir = path.join(root, 'assets/img/og');
const all = process.argv.includes('--all');
fs.mkdirSync(outDir, { recursive: true });

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fm = file => {
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/^---\n([\s\S]*?)\n---/);
  const get = k => { const r = m && m[1].match(new RegExp('^' + k + ':\\s*(.*)$', 'm')); return r ? r[1].trim().replace(/^["']|["']$/g, '') : ''; };
  return { title: get('title'), kicker: get('kicker'), thumbnail: get('thumbnail') };
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,500;9..144,700&family=Source+Serif+4:wght@400;600&display=swap');
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;background:#fff;overflow:hidden}
.card{display:grid;grid-template-columns:600px 600px;height:630px}
.art{position:relative;overflow:hidden;background:#f4f1ec}
.art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.txt{display:flex;flex-direction:column;padding:56px 56px 48px;border-left:1px solid #141414}
.kick{font:600 26px/1.2 'Source Serif 4',Georgia,serif;color:#c4361b}
h1{font:300 62px/1.04 Fraunces,Georgia,serif;letter-spacing:-.03em;color:#141414;margin:18px 0 18px}
h1.m{font-size:52px}h1.s{font-size:44px}
.sub{font:400 27px/1.32 Fraunces,Georgia,serif;color:#5f5f5f}
.foot{margin-top:auto;display:flex;gap:16px;justify-content:space-between;align-items:center;border-top:1px solid #141414;padding-top:20px}
.brand{font:700 25px/1 Fraunces,Georgia,serif;color:#141414;white-space:nowrap}
.url{font:400 18px/1 'Source Serif 4',Georgia,serif;color:#5f5f5f;white-space:nowrap}
.home{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:6px;background:#fff}
.home img{position:static;width:100%;height:100%;object-fit:cover}
`;

const page = ({ kicker, title, sub, art, home }) => {
  const size = title.length > 46 ? 's' : title.length > 30 ? 'm' : '';
  const artHtml = home
    ? `<div class="art home">${art.map(a => `<img src="${a}">`).join('')}</div>`
    : `<div class="art"><img src="${art}"></div>`;
  return `<!doctype html><meta charset="utf-8"><style>${css}</style>
  <div class="card">${artHtml}<div class="txt">
    <div class="kick">${esc(kicker)}</div>
    <h1 class="${size}">${esc(title)}</h1>
    ${sub ? `<p class="sub">${esc(sub)}</p>` : ''}
    <div class="foot"><span class="brand">Articles &amp; Musings</span><span class="url">pponetwothree.github.io</span></div>
  </div></div>`;
};

(async () => {
  const jobs = [];
  for (const f of fs.readdirSync(path.join(root, '_posts')).filter(f => f.endsWith('.md')).sort()) {
    const slug = f.slice(11, -3);
    const d = fm(path.join(root, '_posts', f));
    const [title, ...rest] = d.title.split(': ');
    if (!d.thumbnail) { console.warn('skip (no thumbnail):', f); continue; }
    jobs.push({ slug, kicker: d.kicker || 'Article', title, sub: rest.join(': '), art: d.thumbnail });
  }
  jobs.push({ slug: 'about', kicker: 'About', title: "Hi, I'm Aadi.", sub: 'Strategy, satellite imagery, machine learning and games with heart: what I build, and why.', art: '/assets/img/thumbs/about.svg' });
  const latest = jobs.filter(j => j.slug !== 'about').slice(-4).reverse().map(j => j.art);
  jobs.push({ slug: 'site', kicker: 'Essays & notes', title: 'Articles & Musings', sub: 'Strategy, defence, satellite imagery and machine learning, written up with the data and the doubts.', art: latest, home: true });

  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const tmp = path.join(root, '.og-render.html');
  let made = 0;
  for (const j of jobs) {
    const out = path.join(outDir, j.slug + '.jpg');
    if (!all && fs.existsSync(out)) continue;
    const fix = a => 'file://' + path.join(root, a);
    fs.writeFileSync(tmp, page({ ...j, art: Array.isArray(j.art) ? j.art.map(fix) : fix(j.art) }));
    await p.goto('file://' + tmp);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    await p.screenshot({ path: out, type: 'jpeg', quality: 86 });
    made++;
  }
  fs.rmSync(tmp, { force: true });
  await browser.close();
  console.log(`${made} card(s) written to assets/img/og/`);
})();
