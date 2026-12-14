import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
 await page.route('https://api.open-meteo.com/**',r=>r.abort());
 await page.goto('http://127.0.0.1:8765/index.html?engine=three&quality=low');
 await page.waitForFunction(()=>!!window.YOThree,null,{timeout:60000});
 await page.locator('#menuToggle').click();await page.locator('nav [data-view="center"]').click();await page.locator('#enterYouth3D').click();
 const action=a=>page.evaluate(a=>window.dispatchEvent(new CustomEvent('yo-room-action',{detail:a})),a);
 await action('youthlift');await page.locator('#content [data-room-enter="25"]').click();
 for(let id=26;id<=33;id++){
 await action('youthplan');await page.locator('#content [data-room-enter="'+id+'"]').click();await action('educationroom:'+id);
 await page.locator('#eventDraftTitle').fill('Փորձնական նախագիծ '+id);
 await page.locator('#eventDraftDuration').selectOption('90');
 await page.locator('[data-event-step="0"]').check();
 const promise=page.waitForEvent('download');await page.locator('[data-event-export]').click();const download=await promise;
 const d=JSON.parse(await readFile(await download.path(),'utf8'));
 assert.equal(d.room,id);assert.equal(d.title,'Փորձնական նախագիծ '+id);assert.equal(d.durationMinutes,90);assert.equal(d.checklist[0].done,true);assert.equal(d.status,'local-draft-not-submitted');
 await page.locator('[data-event-reset]').click();assert.equal(await page.locator('#eventDraftTitle').inputValue(),'');
 await page.locator('#close').click();await action('room-return');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
