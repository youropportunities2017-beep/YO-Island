import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
 await page.route('https://api.open-meteo.com/**',r=>r.abort());
 await page.goto('http://127.0.0.1:8765/index.html?engine=three&quality=low');
 await page.waitForFunction(()=>window.YORendererStatus==='WebGL · Three.js',null,{timeout:60000});
 const hit=await page.evaluate(()=>{const r=document.getElementById('world').getBoundingClientRect();for(const fx of [.5,.45,.55,.4,.6])for(let fy=.12;fy<=.55;fy+=.015){const x=r.left+r.width*fx,y=r.top+r.height*fy;if(window.YOThree.pick(x,y)==='world:center')return {x,y}}return null});
 assert.ok(hit,'Tower sign is selectable from central plaza');
 await page.touchscreen.tap(hit.x,hit.y);await page.locator('#enterYouth3D').waitFor();
 await page.locator('#close').click();await page.locator('#menuToggle').click();await page.locator('nav [data-view="guide"]').click();
 await page.locator('[data-view="world-objects"]').click();assert.equal(await page.locator('[data-world-object]').count(),9);
 await page.locator('[data-world-object="world:plaza"]').click();await page.locator('#content h2').waitFor();assert.match(await page.locator('#content h2').textContent(),/YO Island/);
 await page.locator('#close').click();await page.locator('#menuToggle').click();await page.locator('nav [data-view="guide"]').click();await page.locator('[data-view="world-objects"]').click();await page.locator('[data-world-object="world:deadlines"]').click();assert.match(await page.locator('#content h2').textContent(),/Թեժ վերջնաժամկետներ/);await page.locator('#close').click();await page.locator('#menuToggle').click();await page.locator('nav [data-view="guide"]').click();await page.locator('[data-view="smart-boards"]').click();assert.equal(await page.locator('[data-world-object^="board:"]').count(),3);await page.locator('[data-world-object="board:events"]').click();assert.match(await page.locator('#content h2').textContent(),/Առաջիկա միջոցառումներ/);assert.deepEqual(errors,[]);
 console.log('PASS: outdoor tower tap and landmark directory');
}finally{await browser.close()}
