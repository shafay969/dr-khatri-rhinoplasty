// Local-only integration checks. All submissions are intercepted; no patient data or email is sent.
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright';
const server = await preview({preview:{host:'127.0.0.1',port:4204,strictPort:true}});
const browser = await chromium.launch();
const base = 'http://127.0.0.1:4204';
try {
 const context = await browser.newContext({reducedMotion:'reduce'});
 let outcome = 'success', submissions = [];
 await context.route('**/*', async route => {
  if(new URL(route.request().url()).origin !== base) return route.abort();
  if(route.request().method() === 'POST') {
   submissions.push(new URLSearchParams(route.request().postData()));
   if(outcome === 'network') return route.abort('failed');
   return route.fulfill({status:outcome === 'error' ? 503 : 200,body:'intercepted'});
  }
  return route.continue();
 });
 const page = await context.newPage();
 const load = async () => { await page.goto(base); await page.locator('[data-app-ready="true"]').waitFor(); };
 const fill = async () => {
  await page.locator('#review-name').fill('Local QA');
  await page.getByLabel('Your review', {exact:true}).fill('Local synthetic feedback for an intercepted test only.');
  await page.getByLabel('Your rating').selectOption('1');
 };
 await load();
 assert.equal(await page.locator('#share-your-experience [name="publication-consent"]').isChecked(),false);
 await fill();
 await page.getByRole('button',{name:'Send my feedback'}).click();
 assert.equal(submissions.length,0,'Processing consent is mandatory');
 await page.locator('[name="processing-consent"]').check();
 await page.getByRole('button',{name:'Send my feedback'}).click();
 await page.getByText('Thank you. Your feedback has been received privately.',{exact:false}).waitFor();
 assert.equal(submissions.length,1);
 assert.equal(submissions[0].get('rating'),'1','All ratings accepted');
 assert.equal(submissions[0].has('publication-consent'),false,'Private feedback remains private');
 assert.equal(submissions[0].get('form-name'),'patient-feedback');
 assert.equal(await page.locator('#review-message').inputValue(),'');
 await load(); await fill(); await page.locator('[name="processing-consent"]').check();
 await page.locator('[name="publication-consent"]').check(); outcome = 'error';
 await page.getByRole('button',{name:'Send my feedback'}).click();
 await page.getByRole('alert').waitFor();
 assert.ok((await page.locator('#review-message').inputValue()).includes('synthetic'));
 assert.equal(submissions[1].get('publication-consent'),'yes');
 outcome = 'network';
 await page.getByRole('button',{name:'Send my feedback'}).click();
 await page.getByText('We could not confirm receipt.',{exact:false}).waitFor();
 assert.ok(await page.getByRole('button',{name:'Send my feedback'}).isDisabled(),'Ambiguous receipt cannot accidentally be resubmitted');
 for(const width of [320,390,1280]) {
  await page.setViewportSize({width,height:900});
  for(const path of ['/','/gallery','/testimonials']) {
   await page.goto(base+path); await page.locator('[data-app-ready="true"]').waitFor();
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${width} ${path} overflow`);
   const sliders=page.locator('[role="slider"]').filter({hasNot:page.locator('[aria-disabled="true"]')});
   for(let i=0;i<await sliders.count();i++) {
    const slider=sliders.nth(i), container=slider.locator('..');
    const newPhotos=await container.locator('img[src*="patient-2"]').count();
    if(!newPhotos)continue;
    await container.scrollIntoViewIfNeeded();
    await page.waitForFunction(el=>[...el.querySelectorAll('img')].every(im=>im.complete&&im.naturalWidth>0),await container.elementHandle());
    for(const key of ['Home','ArrowRight','End']) {
     await slider.focus();await page.keyboard.press(key);
     const boxes=await container.locator('img').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,naturalWidth:el.naturalWidth,naturalHeight:el.naturalHeight};}));
     assert.deepEqual(boxes[0],boxes[1],'Same-sized photos occupy the identical comparison frame');
    }
    assert.equal(await slider.getAttribute('aria-valuenow'),'98');
    const box=await container.boundingBox();await page.mouse.move(box.x+box.width*.25,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.75,box.y+box.height*.5,{steps:5});await page.mouse.up();
    assert.ok(Number(await slider.getAttribute('aria-valuenow'))>=70,'Pointer drag moves the comparison');
   }
   if(path==='/gallery')assert.equal(await page.locator('img[src*="patient-2"]').count(),2,'Only one new gallery pair');
   if(path==='/testimonials') {
    assert.equal(await page.locator('img[src*="patient-2"]').count(),6,'Three testimonial comparison pairs');
    await page.getByText('Kainat',{exact:true}).waitFor();
   }
  }
 }
 await context.close();
 console.log('PASS: intercepted review consent, all ratings, private/public choice, success/reset, failure retention, uncertain receipt; new gallery/testimonial counts, responsive frames, keyboard and pointer sliders. No live submissions.');
} finally { await browser.close(); await new Promise(resolve=>server.httpServer.close(resolve)); }
