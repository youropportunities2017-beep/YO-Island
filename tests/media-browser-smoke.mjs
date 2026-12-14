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
 await action('youthlift');await page.locator('#content [data-room-enter="43"]').click();
 for(let id=44;id<=49;id++){
 await action('youthplan');await page.locator('#content [data-room-enter="'+id+'"]').click();await action('educationroom:'+id);
 assert.equal(await page.locator('[data-media-field]').count(),3);
 await page.locator('[data-media-field="0"]').fill('Փորձնական թեմա');
 if(id===44||id===45){await page.locator('[data-media-segment="0"]').fill('5');await page.locator('[data-media-segment="1"]').fill('20');await page.locator('[data-media-segment="2"]').fill('5')}
 const promise=page.waitForEvent('download');await page.locator('[data-media-export]').click();const download=await promise;const d=JSON.parse(await readFile(await download.path(),'utf8'));
 assert.equal(d.room,id);assert.equal(d.fields[0].value,'Փորձնական թեմա');assert.equal(d.status,'local-draft-not-published');if(id===44||id===45)assert.equal(d.totalMinutes,30);
 await page.locator('[data-media-reset]').click();assert.equal(await page.locator('[data-media-field="0"]').inputValue(),'');
 await page.locator('#close').click();await action('room-return');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
