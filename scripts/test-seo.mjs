// Validate built output and real browser behavior without contacting patients.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat, readdir, mkdir } from 'node:fs/promises';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'dist');
const origin = 'https://drvijaykhatri.com';
const xml = await readFile(resolve(dist, 'sitemap.xml'), 'utf8');
const sitemapEntries = [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g)];
assert.equal(sitemapEntries.length, (xml.match(/<loc>/g) || []).length, 'Recognize every sitemap entry');
const surgeonGuide = sitemapEntries.find(([, loc]) => loc === `${origin}/blog/how-to-choose-a-rhinoplasty-surgeon-in-karachi`);
assert.ok(surgeonGuide?.[2], 'The surgeon-selection guide has a recorded sitemap modification date');
const routes = sitemapEntries.map(([, loc]) => new URL(loc));
assert.equal(routes.length, new Set(routes.map(String)).size);
assert.ok(routes.length >= 9);
const titles = new Set();
const descriptions = new Set();
for (const [, loc, lastmod] of sitemapEntries) {
  const url = new URL(loc);
  assert.equal(url.origin, origin);
  assert.equal(url.search + url.hash, '');
  const html = await readFile(url.pathname === '/' ? resolve(dist, 'index.html') : resolve(dist, `.${url.pathname}.html`), 'utf8');
  const title = html.match(/<title[^>]*>(.*?)<\/title>/s)?.[1];
  const desc = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/)?.[1];
  assert.ok(title && desc, `Missing metadata: ${url}`);
  assert.ok(!titles.has(title), `Duplicate title: ${url}`);
  assert.ok(!descriptions.has(desc), `Duplicate description: ${url}`);
  titles.add(title); descriptions.add(desc);
  assert.equal((html.match(/<title[\s>]/g) || []).length, 1, `Duplicate title tags: ${url}`);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `Heading: ${url}`);
  assert.ok(html.includes(`rel="canonical" href="${url}"`), `Canonical: ${url}`);
  assert.ok(!/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html), `Accidental noindex: ${url}`);
  assert.ok(!html.includes('Loading page…'), `Unresolved route: ${url}`);
  for (const preload of html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"/g)) {
    assert.ok(preload[1].startsWith('/assets/'), `Unexpected module origin: ${url}`);
    await stat(resolve(dist, `.${preload[1]}`));
  }
  const structuredData = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .map(([, block]) => JSON.parse(block));
  const article = structuredData.find((item) => item['@type'] === 'BlogPosting');
  assert.equal(lastmod, article?.dateModified, `Sitemap and article modification dates differ: ${url}`);
  if (lastmod) {
    assert.match(lastmod, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(lastmod >= article.datePublished, `Update predates publication: ${url}`);
    assert.ok(html.includes(`Updated <time datetime="${lastmod}">`), `Visible update date missing: ${url}`);
  }
}
const errorHTML = await readFile(resolve(dist, '404.html'), 'utf8');
assert.match(errorHTML, /noindex/);
const redirects = await readFile(resolve(dist, '_redirects'), 'utf8');
assert.match(redirects, /\/\* \/404\.html 404/);
assert.ok(redirects.includes('/doctor/dr-vijay-khatri.jpg /doctor/portrait.webp 301'), 'Legacy portrait must redirect instead of becoming a 404');
assert.ok(redirects.indexOf('/doctor/dr-vijay-khatri.jpg') < redirects.indexOf('/* /404.html'), 'Asset redirect precedes fallback');
await stat(resolve(dist, 'doctor/portrait.webp'));
assert.match(await readFile(resolve(dist, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/drvijaykhatri\.com\/sitemap\.xml/);
for (const forbidden of ['docs', '.agents', '.seo-private', 'scripts', 'AGENTS.md']) {
  assert.ok(!(await readdir(dist)).includes(forbidden), `Internal files in deployment: ${forbidden}`);
}

// This server models static file shadowing and the checked-in 404 rule; the
// actual Netlify preview must also be checked before production approval.
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = resolve(dist, `.${path}`);
    if (!file.startsWith(dist + '/') && file !== dist) { res.writeHead(403).end(); return; }
    let code = 200;
    try { if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html'); await stat(file); }
    catch {
      try { file = resolve(dist, `.${path}.html`); await stat(file); }
      catch { file = resolve(dist, '404.html'); code = 404; }
    }
    const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.xml':'application/xml'};
    res.writeHead(code, {'Content-Type': types[extname(file)] || 'application/octet-stream'});
    res.end(await readFile(file));
  } catch { res.writeHead(500).end(); }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;
// Validate the actual page trail against its canonical, title and JSON-LD.
async function checkBreadcrumb(page, path, mode) {
  const blocks = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((text) => JSON.parse(text));
  const trails = blocks.filter((item) => item['@type'] === 'BreadcrumbList');
  const posts = blocks.filter((item) => item['@type'] === 'BlogPosting');
  assert.equal(trails.length, 1, `One breadcrumb schema: ${mode} ${path}`);
  assert.equal(posts.length, 1, `Existing article schema retained: ${mode} ${path}`);
  const title = (await page.locator('main h1').textContent()).trim();
  const expected = [
    { name: 'Home', url: `${origin}/` },
    { name: 'Journal', url: `${origin}/blog` },
    { name: title, url: `${origin}${path}` },
  ];
  assert.equal(posts[0].headline, title);
  assert.equal(posts[0].mainEntityOfPage, expected[2].url);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), expected[2].url);
  assert.equal(trails[0].itemListElement.length, 3);
  for (const [index, item] of trails[0].itemListElement.entries()) {
    assert.equal(item['@type'], 'ListItem');
    assert.equal(item.position, index + 1);
    assert.equal(item.name, expected[index].name);
    assert.equal(item.item, expected[index].url);
  }
  const nav = page.getByRole('navigation', {name:'Breadcrumb', exact:true});
  assert.equal(await nav.count(), 1);
  assert.equal(await nav.locator('ol > li').count(), 3);
  assert.equal(await nav.getByRole('link').count(), 2, 'Current page is text, not a redundant self-link');
  assert.equal(await nav.getByRole('link', {name:'Home', exact:true}).getAttribute('href'), '/');
  assert.equal(await nav.getByRole('link', {name:'Journal', exact:true}).getAttribute('href'), '/blog');
  assert.equal((await nav.locator('[aria-current="page"]').textContent()).trim(), title);
  assert.equal(await nav.locator('svg:not([aria-hidden="true"])').count(), 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Breadcrumb overflow: ${mode} ${path}`);
}

// Verify actual content access, native keyboard behavior and schema parity.
// The same checks run on the initial HTML with JavaScript disabled.
async function checkFAQ(page, mode) {
  const schema = (await page.locator('script[type="application/ld+json"]').allTextContents())
    .map((text) => JSON.parse(text)).find((item) => item['@type'] === 'FAQPage');
  const entries = page.locator('main details');
  assert.equal(schema.mainEntity.length, 17, `FAQ count: ${mode}`);
  assert.equal(await entries.count(), schema.mainEntity.length, `All answers in HTML: ${mode}`);
  for (let i = 0; i < schema.mainEntity.length; i++) {
    const entry = entries.nth(i);
    assert.equal((await entry.locator('summary').textContent()).trim(), schema.mainEntity[i].name);
    assert.equal((await entry.locator('p').textContent()).trim(), schema.mainEntity[i].acceptedAnswer.text);
  }
  const first = entries.nth(0), second = entries.nth(1);
  if (await first.getAttribute('open') === null) {
    await first.locator('summary').focus();
    await page.keyboard.press('Enter');
  }
  // Reset through native keyboard controls so this works across repeated widths.
  if (await second.getAttribute('open') !== null) {
    await second.locator('summary').focus();
    await page.keyboard.press('Space');
  }
  await second.locator('summary').focus();
  assert.equal(await second.locator('summary').evaluate((node) => document.activeElement === node), true);
  await page.keyboard.press('Enter');
  assert.equal(await second.getAttribute('open'), '', `Enter opens FAQ: ${mode}`);
  assert.equal(await first.getAttribute('open'), null, `One expanded answer: ${mode}`);
  assert.equal(await second.locator('p').isVisible(), true, `Readable answer: ${mode}`);
  await page.keyboard.press('Space');
  assert.equal(await second.getAttribute('open'), null, `Space closes FAQ: ${mode}`);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `FAQ overflow: ${mode}`);
  for (const href of ['/rhinoplasty', '/blog/rhinoplasty-cost-in-karachi-what-drives-the-price', '/blog/how-to-choose-a-rhinoplasty-surgeon-in-karachi']) {
    assert.equal(await page.getByRole('navigation', {name:'Related rhinoplasty information'}).locator(`a[href="${href}"]`).count(), 1);
  }
}
let browser;
try {
  browser = await chromium.launch();
  const raw = await browser.newContext({ javaScriptEnabled: false, viewport:{width:390,height:844} });
  for (const path of ['/', '/about', '/faq', '/rhinoplasty', '/booking', ...routes.filter((url) => url.pathname.startsWith('/blog/')).map((url) => url.pathname)]) {
    const page = await raw.newPage();
    await page.goto(base + path);
    assert.ok((await page.locator('main').innerText()).length > 150, `Missing static content: ${path}`);
    await page.locator('main h1').waitFor({state:'visible'});
    const hiddenHeadings = await page.locator('main h1, main h2, main h3').evaluateAll((headings) => headings.filter((heading) => {
      if (!heading.getClientRects().length) return false; // Intentional responsive display:none.
      for (let node = heading; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (Number(style.opacity) === 0 || style.visibility === 'hidden') return true;
      }
      return false;
    }).map((heading) => heading.textContent));
    assert.deepEqual(hiddenHeadings, [], `Invisible static headings: ${path}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `Mobile overflow: ${path}`);
    if (path.startsWith('/blog/')) {
      for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await checkBreadcrumb(page, path, `no JavaScript, ${width}px`);
      }
    }
    if (path === '/faq') {
      for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await checkFAQ(page, `no JavaScript, ${width}px`);
      }
    }
    await page.close();
  }
  const context = await browser.newContext({ viewport:{width:390,height:844}, reducedMotion:'reduce' });
  await context.route('**/*', (route) => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const relatedGraph = new Map();
  for (const url of routes) {
    assert.equal((await page.goto(base + url.pathname)).status(), 200);
    await page.locator('#root[data-app-ready="true"]').waitFor();
    await page.locator('main h1').waitFor();
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), String(url));
    const internal = await page.locator('a[href^="/"]').evaluateAll((links) => links.map((a) => new URL(a.href).pathname));
    const known = new Set(routes.map((item) => item.pathname));
    for (const link of internal) assert.ok(known.has(link) || extname(link), `Unknown internal link ${link} on ${url}`);
    if (url.pathname.startsWith('/blog/')) {
      await checkBreadcrumb(page, url.pathname, 'JavaScript');
      const related = await page.getByRole('heading', {name:'More from The Journal', exact:true})
        .locator('..').locator('a[href^="/blog/"]').evaluateAll((links) => links.map((link) => new URL(link.href).pathname));
      assert.equal(related.length, 3, `Three related articles: ${url}`);
      assert.equal(new Set(related).size, 3, `Unique related articles: ${url}`);
      assert.ok(!related.includes(url.pathname), `No self-related article: ${url}`);
      relatedGraph.set(url.pathname, related);
    }
    for (const href of await page.locator('a[href*="wa.me"]').evaluateAll((links) => links.map((a) => a.href))) {
      const link = new URL(href);
      assert.match(link.pathname, /^\/\d+$/);
      assert.equal(link.searchParams.get('text'), "Hi, I'd like to arrange a consultation.");
    }
  }
  for (const target of relatedGraph.keys()) {
    const incoming = [...relatedGraph].filter(([, links]) => links.includes(target));
    assert.ok(incoming.length > 0, `Every article has contextual incoming reading links: ${target}`);
  }
  for (const slug of ['open-vs-closed-rhinoplasty-explained', 'non-surgical-rhinoplasty-vs-surgery-karachi']) {
    assert.ok([...relatedGraph].filter(([, links]) => links.includes(`/blog/${slug}`)).length >= 2,
      `Previously overlooked topic has multiple contextual links: ${slug}`);
  }
  await page.goto(base + '/blog/rhinoplasty-cost-in-karachi-what-drives-the-price');
  await page.locator('#root[data-app-ready="true"]').waitFor();
  let trail = page.getByRole('navigation', {name:'Breadcrumb', exact:true});
  await trail.getByRole('link', {name:'Home', exact:true}).focus();
  await page.keyboard.press('Tab');
  const journal = trail.getByRole('link', {name:'Journal', exact:true});
  assert.equal(await journal.evaluate((node) => node === document.activeElement), true, 'Breadcrumb keyboard order');
  assert.equal(await journal.evaluate((node) => getComputedStyle(node).outlineStyle), 'solid', 'Visible breadcrumb keyboard focus');
  await page.keyboard.press('Enter');
  await page.locator('link[rel="canonical"][href="https://drvijaykhatri.com/blog"]').waitFor({state:'attached'});
  await page.goto(base + '/blog/rhinoplasty-cost-in-karachi-what-drives-the-price');
  await page.locator('#root[data-app-ready="true"]').waitFor();
  trail = page.getByRole('navigation', {name:'Breadcrumb', exact:true});
  await trail.getByRole('link', {name:'Home', exact:true}).click();
  await page.locator('link[rel="canonical"][href="https://drvijaykhatri.com/"]').waitFor({state:'attached'});
  await page.goto(base + '/faq');
  await page.locator('#root[data-app-ready="true"]').waitFor();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await checkFAQ(page, `JavaScript, ${width}px`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/booking');
  await page.locator('#root[data-app-ready="true"]').waitFor();
  assert.equal(await page.locator('input[type=file],input[type=email],textarea').count(), 0);
  const externalRequests = [];
  const recordRequest = request => { if (!request.url().startsWith(base)) externalRequests.push(request.url()); };
  page.on('request', recordRequest);
  await page.locator('#appointment-date').fill(new Date(Date.now()+86400000).toISOString().slice(0,10));
  await page.locator('#appointment-time').click();
  await page.getByLabel('Time hour', {exact:true}).selectOption('6');
  await page.getByLabel('Time minute', {exact:true}).selectOption('30');
  await page.getByLabel('Time period', {exact:true}).selectOption('PM');
  await page.getByRole('button', {name:'Use this time',exact:true}).click();
  assert.match(await page.locator('#appointment-time').innerText(), /6:30 PM/);
  await page.getByRole('button', {name:'Continue',exact:true}).click();
  await page.locator('#appointment-name').fill('Demo Patient');
  await page.locator('#appointment-phone').fill('+000 00000000');
  await page.getByLabel('Booking question (optional)').fill('Fee & joining details?');
  assert.equal(await page.locator('#request-appointment').isDisabled(), true);
  await page.getByRole('checkbox').check();
  await page.locator('#request-appointment').click();
  const bookingLink = new URL(await page.locator('#booking-whatsapp-handoff').getAttribute('href'));
  assert.equal(bookingLink.pathname, '/923332572052');
  assert.match(bookingLink.searchParams.get('text'), /Name: Demo Patient/);
  assert.match(bookingLink.searchParams.get('text'), /18:30 Pakistan time/);
  assert.match(bookingLink.searchParams.get('text'), /Fee & joining details\?/);
  assert.deepEqual(externalRequests, [], 'Details stay local until the patient opens WhatsApp');
  await page.getByRole('button', {name:'Edit details',exact:true}).click();
  assert.equal(await page.locator('#appointment-name').inputValue(), 'Demo Patient');
  page.off('request', recordRequest);
  await page.goto(base + '/contact');
  await page.locator('#root[data-app-ready="true"]').waitFor();
  assert.doesNotMatch(await page.locator('main').innerText(), /10:00 AM|Clinic Hours|drop by/i);
  const contactSchema = await page.locator('script[type="application/ld+json"]').allTextContents();
  assert.ok(contactSchema.some((text) => JSON.parse(text)['@type'] === 'Person'));
  assert.ok(!contactSchema.some((text) => /MedicalBusiness|openingHours/.test(text)));
  await page.goto(base + '/booking');
  await page.locator('#root[data-app-ready="true"]').waitFor();
  assert.equal(await page.locator('#booking-call-now').getAttribute('href'), 'tel:+923332572052');
  assert.equal(await page.locator('#booking-submit-btn').getAttribute('target'), '_blank');
  assert.match(await page.locator('main').innerText(), /contact you to confirm your time/);
  assert.equal(await page.locator('#newsletter-email').count(), 0);
  await page.locator('#mobile-menu-toggle').click();
  assert.equal(await page.locator('#mobile-menu-toggle').getAttribute('aria-expanded'), 'true');
  await page.locator('#mobile-navigation').getByRole('link', {name:'Contact', exact:true}).click();
  await page.locator('link[rel="canonical"][href="https://drvijaykhatri.com/contact"]').waitFor({state:'attached'});
  assert.equal(await page.locator('#mobile-menu-toggle').getAttribute('aria-expanded'), 'false');
  // Inspect destinations without navigating to WhatsApp or placing a call.
  assert.equal((await page.goto(base + '/not-a-real-page-seo-test')).status(), 404);
  await page.locator('#root[data-app-ready="true"]').waitFor();
  await page.locator('main h1').waitFor();
  assert.match(await page.locator('main h1').innerText(), /not found/i);
  assert.equal((await page.goto(base + '/blog/not-a-real-post-seo-test')).status(), 404);
  await page.locator('#root[data-app-ready="true"]').waitFor();
  await page.locator('main h1').waitFor();
  assert.match(await page.locator('main h1').innerText(), /not found/i);
  assert.deepEqual(errors, []);
  // A slow initial route chunk must leave the full static page in place.
  // This catches the measured startup fallback/footer layout-shift regression.
  const slowContext = await browser.newContext({viewport:{width:390,height:844}, reducedMotion:'reduce'});
  await slowContext.route('**/*', (route) => new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort());
  await slowContext.route('**/assets/Booking-*.js', async (route) => {
    await new Promise((done) => setTimeout(done, 900));
    await route.continue();
  });
  const slowPage = await slowContext.newPage();
  slowPage.on('console', message => { if (message.type() === 'error') console.error('Slow-start browser:', message.text()); });
  slowPage.on('pageerror', error => console.error('Slow-start page:', error.message));
  await slowPage.goto(base + '/booking', {waitUntil:'domcontentloaded'});
  await slowPage.waitForTimeout(100);
  assert.equal(await slowPage.locator('main h1').innerText(), 'Book your consultation now');
  assert.equal(await slowPage.getByRole('status').filter({hasText:'Loading page'}).count(), 0, 'No initial loading placeholder may replace the static page');
  const footerBefore = await slowPage.locator('footer').boundingBox();
  await slowPage.locator('#root[data-app-ready="true"]').waitFor();
  const footerAfter = await slowPage.locator('footer').boundingBox();
  assert.ok(Math.abs(footerBefore.y - footerAfter.y) < 2, 'Initial route startup must not move the footer');
  await slowContext.close();
  await mkdir(resolve(root,'.seo-private/screenshots'), {recursive:true});
  await page.goto(base + '/booking');
  await page.locator('#root[data-app-ready="true"]').waitFor();
  await page.screenshot({path:resolve(root,'.seo-private/screenshots/booking-mobile.png'),fullPage:true});
  console.log(`PASS: ${routes.length} prerendered routes, metadata, JSON-LD, all15article breadcrumb/schema agreement with/withoutJS and working parent navigation, crawlable links and contextual incoming coverage for all 15 articles, all 17 FAQ answers and native keyboard access with/without JS at mobile/desktop sizes, no-JS/mobile content, private output boundaries, consultation privacy, mobile navigation, stable slow-chunk startup and 404 behavior.`);
} finally {
  await browser?.close();
  await new Promise((done) => server.close(done));
}
