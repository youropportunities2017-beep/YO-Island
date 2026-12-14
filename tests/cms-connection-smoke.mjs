import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {chromium} from 'playwright';
const dir=await mkdtemp(join(tmpdir(),'yo-connection-')),token=randomBytes(32).toString('hex');
const child=spawn(process.env.PYTHON||'python',['backend/server.py','--db',join(dir,'test.sqlite3'),'--port','0'],{env:{...process.env,YO_DEV_TOKEN:token},stdio:['ignore','pipe','pipe']});
const exited=once(child,'exit');let timer,browser;
try{
 const origin=await new Promise((resolve,reject)=>{let output='';timer=setTimeout(()=>reject(Error('Backend startup timeout')),10000);child.once('error',reject);child.once('exit',code=>reject(Error('Backend exited '+code)));child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/http:\/\/127\.0\.0\.1:\d+/);if(match)resolve(match[0])})});
 const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
 const make=async title=>{const res=await fetch(origin+'/api/v1/admin/content',{method:'POST',headers,body:JSON.stringify({type:'opportunity',title,bodyText:'Fictional test',locale:'hy'})});assert.equal(res.status,201);return res.json()};
 await make('Private test draft');const published=await make('Public test record');assert.equal((await fetch(origin+'/api/v1/admin/content/'+published.id+'/publish',{method:'POST',headers,body:JSON.stringify({expectedVersion:1})})).status,200);
 const staticResponse=await fetch(origin+'/cms-connection.html');assert.equal(staticResponse.status,200);assert.match(staticResponse.headers.get('content-security-policy'),/connect-src 'self'/);assert.equal((await fetch(origin+'/backend/schema.sql')).status,404);
 browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/cms-connection.html');await page.evaluate(()=>localStorage.setItem('yo-island-v1-preview','unchanged'));
 await page.locator('#connect').click();await page.waitForFunction(()=>document.querySelector('#status').dataset.state==='ok');assert.equal(await page.locator('#adminRows article').count(),0);
 await page.locator('#mode').selectOption('server');await page.locator('#token').fill('x'.repeat(32));await page.locator('#connect').click();await page.waitForFunction(()=>document.querySelector('#status').dataset.state==='error');assert.equal(await page.locator('#refresh').isDisabled(),true);
 await page.locator('#token').fill(token);await page.locator('#connect').click();await page.waitForFunction(()=>document.querySelector('#status').dataset.state==='ok');assert.equal(await page.locator('#adminRows article').count(),2);assert.equal(await page.locator('#publicRows article').count(),1);assert.doesNotMatch(await page.locator('#publicRows').textContent(),/Private test draft/);assert.equal(await page.locator('#token').inputValue(),'');assert.equal(await page.evaluate(secret=>JSON.stringify({...localStorage,...sessionStorage}).includes(secret),token),false);
 await page.locator('#refresh').click();await page.waitForFunction(()=>document.querySelector('#status').dataset.state==='ok');await page.locator('#disconnect').click();assert.equal(await page.locator('#adminRows article').count(),0);assert.equal(await page.locator('#refresh').isDisabled(),true);
 assert.equal(await page.evaluate(()=>localStorage.getItem('yo-island-v1-preview')),'unchanged');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);
 console.log('PASS: local mode, failed authorization, server read, public isolation, disconnect and mobile width');
}finally{clearTimeout(timer);if(browser)await browser.close();if(child.exitCode===null){child.kill();await exited}await rm(dir,{recursive:true,force:true})}
