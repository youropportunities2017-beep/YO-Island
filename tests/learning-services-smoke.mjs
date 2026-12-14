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
 await action('youthlift');await page.locator('#content [data-room-enter="7"]').click();
 for(let id=8;id<=15;id++){
  await action('youthplan');await page.locator('#content [data-room-enter="'+id+'"]').click();
  await action('educationroom:'+id);
  assert.equal(await page.locator('[data-learning-step]').count(),4);
  await page.locator('[data-learning-step="0"]').check();
  assert.equal(await page.locator('#learningBar').getAttribute('max'),'4');
  assert.equal(await page.locator('#learningBar').evaluate(e=>e.value),1);
  await page.locator('#close').click();await action('educationroom:'+id);
  assert.equal(await page.locator('[data-learning-step="0"]').isChecked(),true);
  await page.locator('[data-learning-reset]').click();assert.equal(await page.locator('#learningBar').evaluate(e=>e.value),0);
  await page.locator('#close').click();await action('room-return');
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: eight learning activities, progress and reset');
}finally{await browser.close()}
