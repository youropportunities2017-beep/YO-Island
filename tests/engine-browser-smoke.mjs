import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for(const backend of ['three','babylon']){
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  page.on('pageerror',e=>console.log('PAGE ERROR:',e.message));
  // Keep tests deterministic and independent of live informational APIs.
  await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
  await page.route('https://api.open-meteo.com/**',r=>r.abort());
  await page.goto('http://127.0.0.1:8765/?engine='+backend,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!!window.YOThree,{timeout:60000});
  await page.locator('#menuToggle').click();await page.locator('nav [data-view="center"]').click();
  await page.locator('#enterYouth3D').click();
  const expected=backend==='three'?'Three.js':'Babylon.js';
  await page.waitForFunction(name=>window.YOEnginePreviewStats?.backend===name,expected,{timeout:60000});
  await page.waitForFunction(()=>window.YOEnginePreviewStats?.samples>=15,{timeout:60000});
  console.log('RECEPTION',JSON.stringify(await page.evaluate(()=>window.YOEnginePreviewStats)));
  // Exercise shared navigation via the same event dispatched by the renderers.
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('yo-room-action',{detail:'youthplan'})));
  await page.locator('#content [data-room-enter="1"]').click();
  await page.waitForFunction(()=>window.YORendererStatus==='WebGL · Three.js'&&document.getElementById('location').textContent.includes('Տաղավար'),null,{timeout:30000});
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('yo-room-action',{detail:'room-return'})));
  await page.waitForFunction(name=>window.YOEnginePreviewStats?.backend===name,expected,{timeout:30000});
  assert.equal(await page.evaluate(()=>window.YOEnginePreviewStats.backend),expected);
  console.log('PASS:',backend,'reception / room / reception');
  await page.close();
 }
} finally {await browser.close()}
