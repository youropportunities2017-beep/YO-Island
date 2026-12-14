import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/objects-manager.js';
const m=globalThis.YOObjects;
const sign={id:'sign-test',title:'Test',view:'map',district:'center',x:0,z:32,yaw:0};
test('editable signs are bounded and only link to allowed views',()=>{
 assert.deepEqual(m.upsert([],sign),[{...sign,description:'',kind:'sign',scale:1,color:'',material:'original',hidden:false}]);
 const items=m.upsert([],sign);
 assert.equal(m.upsert(items,{...sign,x:4})[0].x,4);
 assert.equal(m.resolve('custom:sign-test',items).title,'Test');
 assert.equal(m.resolve('custom:sign-test',items,['center']),null);
 assert.equal(m.resolve('custom:sign-test',m.upsert(items,{...sign,hidden:true})),null);
 assert.equal(m.upsert(items,{...sign,view:'admin'}),null);
 assert.equal(m.upsert(items,{...sign,z:999}),null);
 assert.equal(m.upsert(items,{...sign,x:''}),null);
 assert.equal(m.upsert(items,{...sign,id:'__proto__'}),null);
 assert.equal(m.list([sign,sign]).length,1);
 assert.equal(m.list(Array.from({length:30},(_,i)=>({...sign,id:'sign-'+i}))).length,24);
});

test('decorative objects never open a destination; terminals retain allowlisted links',()=>{for(const kind of ['bench','lamp','planter']){const o=m.normalize({...sign,kind});assert.equal(o.view,null);assert.equal(m.resolve('custom:sign-test',[o]),null)}const t=m.normalize({...sign,kind:'terminal'});assert.equal(m.resolve('custom:sign-test',[t]).view,'map');assert.equal(m.normalize({...sign,kind:'invalid'}),null);assert.equal(m.normalize({...sign,kind:'terminal',view:'admin'}),null)});

test('appearance uses safe defaults and bounds',()=>{assert.deepEqual(m.appearance({}),{scale:1,color:'',material:'original'});assert.deepEqual(m.appearance({scale:9,color:'#AABBCC',material:'metal'}),{scale:2,color:'#aabbcc',material:'metal'});assert.deepEqual(m.appearance({scale:0,color:'bad',material:'bad'}),{scale:.5,color:'',material:'original'});assert.equal(m.normalize({...sign,scale:1.4,material:'wood'}).scale,1.4)});
