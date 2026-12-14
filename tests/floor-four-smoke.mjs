import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
 await page.route('https://api.open-meteo.com/**',r=>r.abort());
 await page.goto('http://127.0.0.1:8765/index.html?engine=three&quality=low');
 await page.waitForFunction(()=>!!window.YOThree,null,{timeout:60000});
 await page.locator('#menuToggle').click();await page.locator('nav [data-view="center"]').click();
 await page.locator('#enterYouth3D').click();
 const action=a=>page.evaluate(a=>window.dispatchEvent(new CustomEvent('yo-room-action',{detail:a})),a);
 const locationHas=s=>page.waitForFunction(s=>window.YORendererStatus==='WebGL · Three.js'&&document.getElementById('location').textContent.includes(s),s,{timeout:30000});
 await action('youthlift');await page.locator('#content [data-room-enter="25"]').click();await locationHas('միջանցք');
 await mkdir('preview-screenshots',{recursive:true});await page.screenshot({path:'preview-screenshots/30-floor4-corridor.png'});
 const rooms=await page.evaluate(()=>window.YOUpperFloors.byFloor(4).rooms.map(r=>({id:r.id,title:r.title})));
 for(const r of rooms){
  await action('youthplan');await page.locator('#content [data-room-enter="'+r.id+'"]').click();await locationHas(r.title);
  await page.screenshot({path:'preview-screenshots/room-'+r.id+'.png'});
  await action('educationroom:'+r.id);await page.locator('#content h2').waitFor();assert.equal(await page.locator('#content h2').textContent(),r.title);
  await page.locator('#close').click();await action('room-return');await locationHas('միջանցք');
 }
 await action('youthlift');await page.locator('#content [data-room-enter="0"]').click();await locationHas('Ընդունարան');
 assert.deepEqual(errors,[]);
 console.log('PASS: fourth-floor lift, eight room scenes, service panels and return');
}finally{await browser.close()}
