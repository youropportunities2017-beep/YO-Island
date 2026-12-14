import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const block of [false,true]){
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
  await page.route('https://api.open-meteo.com/**',r=>r.abort());
  if(block)await page.route('https://cdn.3dassets.dev/**',r=>r.abort());
  await page.goto('http://127.0.0.1:8765/?engine=three&models=1');
  await page.waitForFunction(()=>!!window.YOThree,null,{timeout:60000});
  await page.locator('#menuToggle').click();await page.locator('nav [data-view="center"]').click();
  await page.locator('#enterYouth3D').click();
  await page.waitForFunction(()=>window.YORoomAssetStatus?.loaded+window.YORoomAssetStatus?.failed>=2,null,{timeout:60000});
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('yo-room-action',{detail:'youthplan'})));
  await page.locator('#content [data-room-enter="1"]').click();
  await page.waitForFunction(()=>window.YORoomAssetStatus?.loaded+window.YORoomAssetStatus?.failed>=8,null,{timeout:60000});
  const result=await page.evaluate(()=>window.YORoomAssetStatus);
  console.log('ASSETS',JSON.stringify(result));
  assert.equal(result.loaded,block?0:8);
  assert.equal(result.failed,block?8:0);
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('yo-room-action',{detail:'room-return'})));
  await page.waitForFunction(()=>window.YOEnginePreviewStats?.backend==='Three.js');
  await page.close();
 }
}finally{await browser.close()}
