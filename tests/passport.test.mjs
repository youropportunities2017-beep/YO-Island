import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/passport.js';
const p=globalThis.YOPassport;
test('legacy passport migration, unique room history, and deletion',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 assert.equal(p.read(storage),null);
 assert.equal(p.visit(null,8),null);
 const old={name:'Visitor',id:'YO-test',stamps:['2026-12-01T12:00:00Z'],coins:0};
 assert.ok(p.save(storage,old));
 let c=p.read(storage);assert.deepEqual(c.rooms,[]);assert.equal(c.stamps.length,1);
 for(let i=0;i<50;i++)c=p.visit(c,i);
 assert.equal(c.rooms.length,45);assert.deepEqual(p.visit(c,8),c);
 assert.deepEqual(p.visit(c,99),c);
 assert.ok(p.save(storage,c));assert.deepEqual(p.read(storage),c);
 assert.ok(p.remove(storage));assert.equal(p.read(storage),null);
 assert.equal(p.save({setItem(){throw Error('blocked')}},old),false);
});
