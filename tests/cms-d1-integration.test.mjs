import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Miniflare} from 'miniflare';
import {cmsApi} from '../js/cms-api.mjs';
test('CMS uses real local D1 storage with atomic revisions',async()=>{
 const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response("ok")}}',compatibilityDate:'2025-01-01',d1Databases:['YO_CMS_DB']});
 try{
 const db=await mf.getD1Database('YO_CMS_DB');
 const migration=await readFile(new URL('../migrations/center-cms/0001_init.sql',import.meta.url),'utf8');
 for(const sql of migration.split(';').map(x=>x.trim()).filter(Boolean))await db.prepare(sql).run();
 const secret='test-local-only-not-production-secret-123456789';
 const env={YO_CMS_DB:db,YO_CMS_ADMIN_TOKEN:secret};
 const url='https://example.test/api/center-cms';
 const read=()=>cmsApi(new Request(url),env);
 const write=(revision,title)=>cmsApi(new Request(url,{method:'PUT',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify({revision,data:{version:1,rooms:{8:{intro:title,cards:[]}}}})}),env);
 assert.equal((await (await read()).json()).revision,0);
 const results=await Promise.all([write(0,'first'),write(0,'second')]);
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 const published=await (await read()).json();assert.equal(published.revision,1);assert.ok(['first','second'].includes(published.data.rooms[8].intro));
 assert.equal((await write(1,'updated')).status,200);
 assert.equal((await (await read()).json()).data.rooms[8].intro,'updated');
 }finally{await mf.dispose()}
});
