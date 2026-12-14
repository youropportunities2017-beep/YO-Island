import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const width of [320,360,390,720]){
  const page=await browser.newPage({viewport:{width,height:760},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await page.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{}'}));
  await page.route('https://api.open-meteo.com/**',r=>r.abort());
  await page.goto('http://127.0.0.1:8765/index.html?engine=three&quality=low');
  await page.locator('#menuToggle').waitFor();
  assert.equal(await page.locator('#cityMenu').isVisible(),false);
  const before=await page.locator('main').boundingBox();
  const controls=await page.locator('.controls').boundingBox(),actions=await page.locator('.actions').boundingBox();
  assert.ok(controls.x+controls.width<=actions.x,'controls overlap at '+width);
  assert.equal(await page.locator('.controls button').count(),4);
  for(const b of await page.locator('.controls button').all()){const r=await b.boundingBox();assert.ok(r.width>=34&&r.height>=36&&r.x>=0&&r.x+r.width<=width)}
  await page.locator('#menuToggle').click();
  assert.equal(await page.locator('#menuToggle').getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('#cityMenu').isVisible(),true);
  assert.ok(await page.locator('nav [data-view="youthupdates"]').textContent().then(s=>s.includes('Ծանուցումներ')));
  await page.locator('nav [data-view="center"]').click();
  assert.equal(await page.locator('#cityMenu').isVisible(),false);
  await page.locator('#close').click();
  const after=await page.locator('main').boundingBox();
  assert.ok(Math.abs(before.height-after.height)<=2);
  await page.close();
 }
 console.log('PASS: 320, 360, 390 and 720px controls and collapsed menu');
}finally{await browser.close()}
