const { chromium } = require('playwright');
const [,, base, outdir, ...routes] = process.argv;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { localStorage.setItem('pressbox.v1', JSON.stringify({ onboarded: true, homeState: 'TX', following: ['wl', 'lt', 'al', 'north-crowley-tx'], board: [], picks: {} })); });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  for (const r of routes) {
    const [path, name, full] = r.split('|');
    await p.goto(base + path, { waitUntil: 'networkidle' }).catch(() => {});
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${outdir}/${name}.png`, fullPage: false });
    if (full) {
      const h = await p.evaluate(() => Math.max(...[...document.querySelectorAll('div')].map((d) => d.scrollHeight)));
      await p.setViewportSize({ width: 393, height: Math.min(h, 6000) });
      await p.waitForTimeout(600);
      await p.screenshot({ path: `${outdir}/${name}-full.png`, fullPage: true });
      await p.setViewportSize({ width: 393, height: 852 });
    }
  }
  console.log('ERRORS', JSON.stringify([...new Set(errs)].slice(0, 15), null, 1));
  await b.close();
})();
