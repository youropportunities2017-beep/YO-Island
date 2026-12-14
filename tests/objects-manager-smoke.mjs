import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const admin=await context.newPage(),city=await context.newPage(),errors=[];
 for(const page of [admin,city])page.on('pageerror',e=>errors.push(e.message));
 await admin.goto('http://127.0.0.1:8765/admin.html');
 await admin.locator('[data-tab="objects"]').click();
 await admin.locator('[name="title"]').fill('Test sign');await admin.locator('[name="scale"]').fill('1.5');await admin.locator('[name="color"]').fill('#397f78');await admin.locator('[name="material"]').selectOption('metal');
 await admin.locator('[name="description"]').fill('Local sign preview');
 await admin.locator('#signMap').scrollIntoViewIfNeeded();
 const p=await admin.locator('#signMap').evaluate(svg=>{const m=svg.getScreenCTM();const p=new DOMPoint(2,32).matrixTransform(m);return {x:p.x,y:p.y}});await admin.touchscreen.tap(p.x,p.y);
 assert.ok(Math.abs(Number(await admin.locator('[name="x"]').inputValue())-2)<2);
 assert.ok(Math.abs(Number(await admin.locator('[name="z"]').inputValue())-32)<2);
 await admin.locator('#signMap').focus();await admin.keyboard.press('ArrowRight');
 await admin.locator('#editor button').click();
 await admin.locator('[data-sign-edit]').waitFor();
 await city.goto('http://127.0.0.1:8765/index.html?engine=three&quality=low');
 const list=async()=>{await city.locator('#menuToggle').click();await city.locator('nav [data-view="guide"]').click();await city.locator('[data-view="world-objects"]').click()};
 await list();assert.equal(await city.locator('[data-world-object^="custom:"]').count(),1);
 await city.locator('[data-world-object^="custom:"]').click();assert.match(await city.locator('#content h2').textContent(),/YO Island/);
 await city.locator('#close').click();
 await admin.locator('[data-sign-edit]').click();assert.equal(await admin.locator('[name="scale"]').inputValue(),'1.5');assert.equal(await admin.locator('[name="color"]').inputValue(),'#397f78');assert.equal(await admin.locator('[name="material"]').inputValue(),'metal');await admin.locator('[name="title"]').fill('Moved sign');await admin.locator('[name="x"]').fill('3');await admin.locator('#editor button').click();
 await list();await city.getByText('Moved sign',{exact:true}).waitFor();
 await admin.locator('[data-sign-toggle]').click();await city.locator('[data-world-object^="custom:"]').waitFor({state:'detached'});
 await admin.locator('[data-sign-toggle]').click();await city.locator('[data-world-object^="custom:"]').waitFor();
 assert.deepEqual(errors,[]);console.log('PASS: create, edit, hide, restore and cross-tab directory');
}finally{await browser.close()}
