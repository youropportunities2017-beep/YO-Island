import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
 await page.route('https://api.open-meteo.com/**',r=>r.abort());
 await page.goto('http://127.0.0.1:8765/index.html?engine=three&quality=low');
 await page.waitForFunction(()=>!!window.YOThree,null,{timeout:60000});
 await page.locator('#menuToggle').click();await page.locator('nav [data-view="center"]').click();await page.locator('#enterYouth3D').click();
 const action=a=>page.evaluate(a=>window.dispatchEvent(new CustomEvent('yo-room-action',{detail:a})),a);
 await action('youthlift');await page.locator('#content [data-room-enter="16"]').click();
 for(let id=19;id<=24;id++){
  await action('youthplan');await page.locator('#content [data-room-enter="'+id+'"]').click();await action('educationroom:'+id);
  assert.equal(await page.locator('[data-culture-card]').count(),3);
  for(let i=0;i<3;i++){await page.locator('[data-culture-card="'+i+'"]').click();assert.ok((await page.locator('#cultureDetail').textContent()).length>10)}
  assert.match(await page.locator('#content').textContent(),/Բացահայտված՝ 3 \/ 3/);
  await page.locator('[data-culture-reset]').click();assert.equal(await page.locator('#cultureDetail').count(),0);
  await page.locator('#close').click();await action('room-return');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
