import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:360,height:800},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
 await page.route('https://api.open-meteo.com/**',r=>r.abort());
 await page.goto('http://127.0.0.1:8765/index.html?engine=three&quality=low');
 const invite=page.locator('#firstVisitTour');await invite.waitFor();assert.equal(await page.locator('#panel').isVisible(),false);
 await invite.click();assert.match(await page.locator('.tour-count').textContent(),/1 \/ 5/);
 assert.equal(await page.locator('[data-tour-prev]').isDisabled(),true);
 await page.locator('[data-tour-next]').click();assert.match(await page.locator('.tour-count').textContent(),/2 \/ 5/);
 await page.locator('[data-tour-prev]').click();assert.match(await page.locator('.tour-count').textContent(),/1 \/ 5/);
 await page.locator('[data-tour-skip]').click();assert.equal(await invite.isVisible(),false);
 await page.reload();assert.equal(await invite.isVisible(),false);
 await page.locator('#menuToggle').click();await page.locator('nav [data-view="guide"]').click();await page.locator('#content [data-tour-start]').click();
 for(let i=1;i<5;i++)await page.locator('[data-tour-next]').click();
 assert.match(await page.locator('.tour-count').textContent(),/5 \/ 5/);
 await page.locator('[data-tour-next]').click();assert.equal(await page.locator('#panel').isVisible(),false);
 assert.deepEqual(errors,[]);
 console.log('PASS: optional first visit, previous/next, persistent dismissal, replay and completion');
}finally{await browser.close()}
