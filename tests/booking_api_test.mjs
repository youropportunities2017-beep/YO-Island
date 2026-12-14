import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
if (!globalThis.crypto) globalThis.crypto=webcrypto;
const code=readFileSync(new URL('../booking-api.js',import.meta.url),'utf8');
const {bookingAPI}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../migrations/0001_venues.sql',import.meta.url),'utf8'));
function wrap(sql,args=[]){
 const statement=db.prepare(sql);
 return {bind:(...a)=>wrap(sql,a),all:async()=>({results:statement.all(...args)}),
 first:async()=>statement.get(...args)||null,run:async()=>({meta:{changes:Number(statement.run(...args).changes)}})};
}
const env={BOOKINGS_DB:{prepare:sql=>wrap(sql)},BOOKING_ADMIN_TOKEN:'test-token-only',BOOKING_TURNSTILE_SITEKEY:'test-sitekey',BOOKING_TURNSTILE_SECRET:'test-secret'};
const origin='https://preview.example';
async function call(path,data,admin=false,context=env){
 const headers={};if(data!==undefined)headers['Content-Type']='application/json';if(admin)headers.Authorization='Bearer test-token-only';
 const res=await bookingAPI(new Request(origin+'/api/booking/'+path,{method:data===undefined?'GET':'POST',headers,body:data===undefined?undefined:JSON.stringify(data)}),context);
 return {status:res.status,data:await res.json()};
}
test('booking lifecycle with SQLite-backed D1 adapter',async t=>{
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async()=>Response.json({success:true});
 t.after(()=>{globalThis.fetch=originalFetch;db.close()});
 const date=new Date(Date.now()+2*86400000+4*3600000).toISOString().slice(0,10);
 const start=Date.parse(date+'T10:00:00+04:00'),end=start+3600000;
 const input={venue_id:'conference',title:'Test event',start_ms:start,end_ms:end,challenge:'test'};
 assert.equal((await call('venues',undefined,false,{})).status,503);
 assert.equal((await call('admin/requests')).status,401);
 assert.equal((await call('request',null)).status,400);
 assert.equal((await call('request',input)).status,409);
 assert.equal((await call('admin/venue',{id:'conference',enabled:true},true)).status,200);
 assert.equal((await call('availability?venue=conference&date='+date)).data.busy.length,0);
 const a=await call('request',input),b=await call('request',{...input,title:'Second event'});
 assert.equal(a.status,201);assert.equal(b.status,201);
 assert.equal((await call('calendar')).data.events.length,0);
 assert.equal((await call('status',{ticket:a.data.ticket})).data.status,'pending');
 assert.equal((await call('admin/decision',{id:a.data.id,status:'approved'},true)).status,200);
 assert.equal((await call('admin/decision',{id:b.data.id,status:'approved'},true)).status,409);
 assert.equal((await call('request',input)).status,409);
 const publicEvents=(await call('calendar')).data.events;
 assert.equal(publicEvents.length,1);assert.equal(publicEvents[0].title,'Test event');
 assert.equal(Object.hasOwn(publicEvents[0],'ticket_hash'),false);
 assert.equal((await call('availability?venue=conference&date='+date)).data.busy.length,1);
 assert.equal((await call('cancel',{ticket:a.data.ticket})).status,200);
 assert.equal((await call('calendar')).data.events.length,0);
 assert.equal((await call('admin/decision',{id:b.data.id,status:'approved'},true)).status,200);
 assert.equal((await call('status',{ticket:b.data.ticket})).data.status,'approved');
 assert.equal((await call('admin/decision',{id:b.data.id,status:'cancelled'},true)).status,200);
 assert.equal((await call('request',input,false,{...env,BOOKING_TURNSTILE_SECRET:''})).status,503);
});
