// UI regression checks; all network requests stay on localhost. No appointments are submitted.
import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
// Contrast is checked from rendered colors, not a particular class or hex value.
const luminance=color=>{
 const channels=color.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{const n=v/255;return n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4});
 return channels[0]*0.2126+channels[1]*0.7152+channels[2]*0.0722;
};
async function checkPrimaryContrast(page,label) {
 const colors=await page.locator('main .btn-primary').evaluateAll(nodes=>nodes.filter(el=>el.getClientRects().length).map(el=>({text:el.textContent.trim(),foreground:getComputedStyle(el).color,background:getComputedStyle(el).backgroundColor})));
 for(const {text,foreground,background} of colors) {
  const values=[luminance(foreground),luminance(background)].sort((a,b)=>b-a);
  assert.ok((values[0]+0.05)/(values[1]+0.05)>=4.5,`Primary CTA contrast: ${label} ${text}`);
 }
}
// Composite translucent text over the rendered hero background before comparing.
async function checkServiceIntroContrast(page,label) {
 const {foreground,background}=await page.locator('main section').first().evaluate(section=>({foreground:getComputedStyle(section.querySelector('p')).color,background:getComputedStyle(section).backgroundColor}));
 const rgba=foreground.match(/[\d.]+/g).map(Number), bg=background.match(/[\d.]+/g).map(Number);
 assert.ok(bg.length===3 || bg[3]===1,'Hero has an opaque base background');
 const alpha=rgba[3]??1;
 const composite=`rgb(${rgba.slice(0,3).map((v,i)=>v*alpha+bg[i]*(1-alpha)).join(',')})`;
 const values=[luminance(composite),luminance(background)].sort((a,b)=>b-a);
 assert.ok((values[0]+0.05)/(values[1]+0.05)>=4.5,`Service intro contrast: ${label}`);
}
const server=await preview({preview:{host:'127.0.0.1',port:4194,strictPort:true}});
const browser=await chromium.launch();const base='http://127.0.0.1:4194';
try {
 const context=await browser.newContext({reducedMotion:'reduce'});
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 const p=await context.newPage();
 for(const width of [320,390,768,1440]) {
  await p.setViewportSize({width,height:900});
  for(const path of ['/','/about','/contact','/testimonials','/booking','/rhinoplasty','/gallery','/blog','/faq','/blog/questions-to-ask-before-rhinoplasty-consultation']) {
   await p.goto(base+path);await p.locator('#root[data-app-ready=true]').waitFor();
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`${width} ${path} overflow`);
   assert.equal(await p.locator('main h1').count(),1);
   await checkPrimaryContrast(p,`${width}px ${path}`);
   if(path==='/rhinoplasty') await checkServiceIntroContrast(p,`${width}px`);
  }
 }
 await p.setViewportSize({width:390,height:844});await p.goto(base+'/');
 await p.keyboard.press('Tab');assert.equal(await p.locator('.skip-link').evaluate(el=>el===document.activeElement),true);
 await p.keyboard.press('Enter');assert.equal(await p.locator('#main-content').evaluate(el=>el===document.activeElement),true);
 await p.locator('#mobile-menu-toggle').click();assert.equal(await p.locator('main').evaluate(el=>el.inert),true);
 assert.equal(await p.locator('#mobile-contact-bar').evaluate(el=>el.inert),true);
 assert.equal(await p.evaluate(()=>document.body.style.overflow),'hidden');
 for(let i=0;i<14;i++){await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.closest('#mobile-navigation')!==null || document.activeElement.id==='mobile-menu-toggle'),true);}
 await p.keyboard.press('Escape');assert.equal(await p.locator('#mobile-menu-toggle').getAttribute('aria-expanded'),'false');
 assert.equal(await p.locator('main').evaluate(el=>el.inert),false);assert.equal(await p.locator('#mobile-menu-toggle').evaluate(el=>el===document.activeElement),true);
 await p.goto(base+'/gallery');await p.locator('#root[data-app-ready=true]').waitFor();
 // The gallery must never substitute external or unrelated photos on failure.
 const externalGalleryImages=[];
 const recordGalleryImage=request=>{
  if(request.resourceType()==='image' && new URL(request.url()).origin!==base) externalGalleryImages.push(request.url());
 };
 p.on('request',recordGalleryImage);
 for(const width of [320,390,1440]) {
  await p.setViewportSize({width,height:844});
  const opener=p.getByRole('button',{name:'View full size',exact:true}).first();
  await opener.click();
  const dialog=p.getByRole('dialog',{name:'Gallery image viewer',exact:true});
  await dialog.waitFor({state:'visible'});
  const close=dialog.getByRole('button',{name:'Close lightbox',exact:true});
  assert.equal(await dialog.evaluate(el=>el.matches(':modal')),true,'Native modal makes background inert');
  assert.equal(await close.evaluate(el=>el===document.activeElement),true,'Viewer focuses its close control');
  assert.equal(await p.evaluate(()=>document.body.style.overflow),'hidden');
  await p.locator('#gallery-tab-all').evaluate(el=>el.focus());
  assert.equal(await close.evaluate(el=>el===document.activeElement),true,'Background cannot take focus');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`Viewer overflow ${width}`);
  assert.equal(await close.evaluate(el=>{const r=el.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}),true,'Usable visible close target');
  await p.keyboard.press('Escape');
  await dialog.waitFor({state:'detached'});
  assert.equal(await opener.evaluate(el=>el===document.activeElement),true,'Escape restores opener focus');
  assert.equal(await p.evaluate(()=>document.body.style.overflow),'');
 }
 await p.setViewportSize({width:390,height:844});
 assert.equal(await p.locator('main a[href="/booking"]').count(),1,'Gallery has a contextual consultation link');
 assert.equal(await p.locator('main a[href="/rhinoplasty"]').count(),1,'Gallery has a contextual service link');
 const slider=p.getByRole('slider').first();await slider.focus();const before=Number(await slider.getAttribute('aria-valuenow'));await p.keyboard.press('ArrowRight');assert.equal(Number(await slider.getAttribute('aria-valuenow')),before+5);await p.keyboard.press('Home');assert.equal(await slider.getAttribute('aria-valuenow'),'2');
 // Fail only the enlarged photo after opening a healthy comparison.
 await p.getByRole('button',{name:'View full size',exact:true}).first().click();
 const unavailableViewer=p.getByRole('dialog',{name:'Gallery image viewer',exact:true});
 await unavailableViewer.waitFor({state:'visible'});
 await p.route('**/gallery/unavailable-ui-test.webp',r=>r.fulfill({status:404,body:''}));
 await unavailableViewer.locator('img').evaluate(el=>{el.src='/gallery/unavailable-ui-test.webp';});
 await unavailableViewer.getByRole('status').waitFor();
 assert.equal(await unavailableViewer.locator('img').count(),0,'Failed image is not replaced with invented patient media');
 assert.deepEqual(externalGalleryImages,[],'Gallery never requests third-party image fallbacks');
 await unavailableViewer.getByRole('button',{name:'Close lightbox',exact:true}).click();
 await unavailableViewer.waitFor({state:'detached'});
 assert.equal(await p.evaluate(()=>document.body.style.overflow),'');
 await p.unroute('**/gallery/unavailable-ui-test.webp');
 // A backdrop click also closes the native modal and restores its opener.
 const backdropOpener=p.getByRole('button',{name:'View full size',exact:true}).first();
 await backdropOpener.click();
 const backdropViewer=p.getByRole('dialog',{name:'Gallery image viewer',exact:true});
 await backdropViewer.click({position:{x:4,y:4}});
 await backdropViewer.waitFor({state:'detached'});
 assert.equal(await backdropOpener.evaluate(el=>el===document.activeElement),true);
 await p.route('**/gallery/*',r=>r.fulfill({status:404,body:''}));await p.reload();await p.locator('#root[data-app-ready=true]').waitFor();await p.locator('main img').first().scrollIntoViewIfNeeded();await p.getByText('Comparison images are unavailable.',{exact:true}).first().waitFor();
 assert.deepEqual(externalGalleryImages,[]);
 p.off('request',recordGalleryImage);
 await p.unroute('**/gallery/*');
 await p.goto(base+'/booking');await p.locator('#root[data-app-ready=true]').waitFor();
 assert.equal(await p.locator('#floating-whatsapp-btn').count(),0,'No floating overlay on booking');
 assert.equal(await p.locator('#booking-call-now').getAttribute('href'),'tel:+923332572052');
 assert.equal(await p.getByRole('navigation',{name:'Quick contact'}).getByRole('link',{name:'Call',exact:true}).getAttribute('href'),'tel:+923332572052');
 await p.setViewportSize({width:768,height:900});await p.addStyleTag({content:'html{font-size:32px}'});
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Large text overflow');
 for (const selector of ['.consultation-intro','.consultation-contact','#booking-submit-btn']) {
  assert.equal(await p.locator(selector).evaluate(el=>el.getBoundingClientRect().right<=innerWidth && el.scrollWidth<=el.clientWidth+1),true,`Large text clipping: ${selector}`);
 }
 await p.goto(base+'/');await p.locator('#root[data-app-ready=true]').waitFor();
 assert.equal(await p.locator('.home-hero').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect?.getTiming().iterations===Infinity).length),0);
 assert.equal(await p.locator('#floating-whatsapp-btn').evaluate(el=>el.getAnimations({subtree:true}).length),0);
 await p.setViewportSize({width:1440,height:1000});
 await p.evaluate(()=>document.fonts.ready);
 assert.ok(await p.locator('h1').evaluate(el=>getComputedStyle(el).fontFamily.includes('DM Sans')));
 assert.ok(await p.locator('body').evaluate(el=>getComputedStyle(el).fontFamily.includes('DM Sans')));
 await p.locator('.conversation-section a[href="/booking"]').click();
 await p.locator('#booking-heading').waitFor();
 assert.equal(await p.evaluate(()=>window.scrollY),0,'New page opens at the top');
 await p.goto(base+'/');await p.locator('#root[data-app-ready=true]').waitFor();
 // Exercise navigation from the motion-free homepage into an animated lazy route.
 await p.getByRole('navigation',{name:'Main navigation',exact:true}).getByRole('link',{name:'Gallery',exact:true}).click();
 await p.getByRole('slider').first().waitFor();
 const dragSlider=p.getByRole('slider').first();
 await dragSlider.scrollIntoViewIfNeeded();
 const handle=await dragSlider.boundingBox(),container=await dragSlider.locator('..').boundingBox();
 await p.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2);await p.mouse.down();
 await p.mouse.move(container.x+container.width*.8,container.y+container.height/2,{steps:4});await p.mouse.up();
 assert.ok(Number(await dragSlider.getAttribute('aria-valuenow'))>=75,'Pointer drag survives animation-engine split');
 await p.getByRole('navigation',{name:'Main navigation',exact:true}).getByRole('link',{name:'FAQs',exact:true}).click();
 await p.locator('main h1').waitFor();
 await p.goto(base+'/blog/questions-to-ask-before-rhinoplasty-consultation');
 await p.locator('#root[data-app-ready=true]').waitFor();
 assert.equal(await p.locator('main h1').evaluate(el=>getComputedStyle(el).opacity),'1','Article title must not wait for an entrance animation');
 assert.equal(await p.locator('article p').first().evaluate(el=>getComputedStyle(el).opacity),'1','Article text is immediately readable');
 // Missing fonts must leave readable fallback text and usable layout.
 const fallback=await browser.newContext({viewport:{width:320,height:844}});
 await fallback.route('**/*',r=>new URL(r.request().url()).origin!==base || r.request().url().includes('/fonts/') ? r.abort() : r.continue());
 const fp=await fallback.newPage();await fp.goto(base+'/');await fp.locator('#root[data-app-ready=true]').waitFor();
 assert.ok((await fp.locator('main h1').innerText()).includes('Rhinoplasty'));
 assert.equal(await fp.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await fallback.close();
 const template=await readFile(new URL('../index.html',import.meta.url),'utf8');assert.equal(template.includes('fonts.googleapis.com'),false);
 for(const file of ['dm-sans-latin.woff2','dm-serif-display-latin.woff2'])assert.equal((await p.request.get(base+'/fonts/'+file)).status(),200);
 console.log('PASS: responsive routes, skip link, keyboard/escape/inert navigation, gallery keyboard/native modal/focus restoration/safe image failure, long names, large text, reduced motion, primary CTA and service-intro contrast, and local fonts.');
}finally {await browser.close();await new Promise(resolve=>server.httpServer.close(resolve));}
