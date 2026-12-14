import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/center-cms.html');
 assert.equal(await page.locator('#cmsRoom option').count(),45);
 await page.locator('#cmsRoom').selectOption('44');await page.locator('#cmsIntro').fill('Փորձնական ներածություն');await page.locator('#cmsAdd').click();await page.locator('.cmsTitle').fill('Փորձնական ռեսուրս');await page.locator('.cmsBody').fill('<script>throw Error("unsafe")</script>');await page.locator('.cmsUrl').fill('javascript:alert(1)');
 await page.locator('#cmsSave').click();assert.equal(await page.locator('#cmsPreview script').count(),0);assert.equal(await page.locator('#cmsPreview a').count(),0);
 const promise=page.waitForEvent('download');await page.locator('#cmsExport').click();const download=await promise;const d=JSON.parse(await readFile(await download.path(),'utf8'));assert.equal(d.rooms[44].intro,'Փորձնական ներածություն');assert.equal(d.rooms[44].cards[0].url,'');
 await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));await page.route('https://api.open-meteo.com/**',r=>r.abort());
 await page.goto('http://127.0.0.1:8765/index.html?engine=three&quality=low');await page.waitForFunction(()=>!!window.YOThree,null,{timeout:60000});
 await page.locator('#menuToggle').click();await page.locator('nav [data-view="center"]').click();await page.locator('#enterYouth3D').click();
 const action=a=>page.evaluate(a=>window.dispatchEvent(new CustomEvent('yo-room-action',{detail:a})),a);
 await action('youthlift');await page.locator('#content [data-room-enter="43"]').click();await action('youthplan');await page.locator('#content [data-room-enter="44"]').click();await action('educationroom:44');
 assert.match(await page.locator('.cms-content').textContent(),/Փորձնական ռեսուրս/);assert.equal(await page.locator('.cms-content script').count(),0);
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
