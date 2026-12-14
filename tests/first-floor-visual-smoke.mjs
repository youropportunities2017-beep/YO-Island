import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
 await page.route('https://api.open-meteo.com/**',r=>r.abort());
 await page.goto('http://127.0.0.1:8765/index.html?engine=three&quality=low');
 await page.waitForFunction(()=>!!window.YOThree,null,{timeout:60000});
 await page.locator('#menuToggle').click();await page.locator('nav [data-view="center"]').click();
 await page.locator('#enterYouth3D').click();
 await page.waitForFunction(()=>window.YOQualityStatus?.inside&&window.YOQualityStatus?.drawCalls>0);
 await mkdir('preview-screenshots',{recursive:true});
 await page.screenshot({path:'preview-screenshots/00-reception.png'});
 const rooms=['Տաղավար','Հնարավորություններ','Քարտեզ','Շարժունություն','Կամավորություն','Հայտարարություններ'];
 for(let i=1;i<=6;i++){
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('yo-room-action',{detail:'youthplan'})));
  await page.locator('#content [data-room-enter="'+i+'"]').click();
  await page.waitForFunction(name=>window.YORendererStatus==='WebGL · Three.js'&&document.getElementById('location').textContent.includes(name),rooms[i-1],{timeout:30000});
  await page.screenshot({path:'preview-screenshots/0'+i+'-room.png'});
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('yo-room-action',{detail:'room-return'})));
  await page.waitForFunction(()=>document.getElementById('location').textContent.includes('Ընդունարան'));
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: all six first-floor rooms and reception rendered');
}finally{await browser.close()}
