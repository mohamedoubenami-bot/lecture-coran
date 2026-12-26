const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'], proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
  const errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 860 }, ignoreHTTPSErrors: false }), p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file:///home/user/app/dist/lecture-du-coran.html'); await p.waitForSelector('.v'); await p.waitForTimeout(600);
  await p.screenshot({ path: '/tmp/a1.png' });
  await p.locator('#v2 .w').nth(0).click(); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/a2.png' });
  await p.selectOption('#sourate', '2'); await p.waitForTimeout(800); await p.locator('#v2 .w').nth(6).click(); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/a3.png' });
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: 'dark', isMobile: true, hasTouch: true }), q = await m.newPage(); q.on('pageerror', e => errs.push('M ' + e.message));
  await q.goto('file:///home/user/app/dist/lecture-du-coran.html'); await q.waitForSelector('.v'); await q.waitForTimeout(500); await q.screenshot({ path: '/tmp/m1.png' });
  await q.locator('#v2 .w').nth(1).tap(); await q.waitForTimeout(400); await q.screenshot({ path: '/tmp/m2.png' });
  console.log('largeur', await q.evaluate(() => document.documentElement.scrollWidth), errs); await b.close();
})();
