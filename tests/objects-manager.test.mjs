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

test('decorative objects never open a destination; terminals retain allowlisted links',()=>{for(const kind of ['bench','lamp','planter','bin','bollard']){const o=m.normalize({...sign,kind});assert.equal(o.view,null);assert.equal(m.resolve('custom:sign-test',[o]),null)}const t=m.normalize({...sign,kind:'terminal'});assert.equal(m.resolve('custom:sign-test',[t]).view,'map');assert.equal(m.normalize({...sign,kind:'invalid'}),null);assert.equal(m.normalize({...sign,kind:'terminal',view:'admin'}),null)});

test('appearance uses safe defaults and bounds',()=>{assert.deepEqual(m.appearance({}),{scale:1,color:'',material:'original'});assert.deepEqual(m.appearance({scale:9,color:'#AABBCC',material:'metal'}),{scale:2,color:'#aabbcc',material:'metal'});assert.deepEqual(m.appearance({scale:0,color:'bad',material:'bad'}),{scale:.5,color:'',material:'original'});assert.equal(m.normalize({...sign,scale:1.4,material:'wood'}).scale,1.4)});

test('catalog filters compose and match title or description',()=>{const items=[sign,{...sign,id:'sign-b',title:'Other',description:'Test description',kind:'bench',district:'eco',hidden:true}];assert.equal(m.filter(items,{query:'TEST'}).length,2);assert.equal(m.filter(items,{query:'test',kind:'bench',district:'eco',status:'hidden'})[0].id,'sign-b');assert.equal(m.filter(items,{status:'visible'}).length,1);assert.equal(m.filter(items,{kind:'lamp'}).length,0)});
test('duplicate preserves appearance, avoids occupied position and honors bounds and capacity',()=>{const source={...sign,scale:1.5,color:'#abcdef',material:'wood',hidden:true};const items=[source,{...sign,id:'sign-block',x:3}];const result=m.duplicate(items,source.id,'sign-copy');assert.equal(result.length,3);const copy=result[2];assert.equal(copy.x,-3);assert.equal(copy.scale,1.5);assert.equal(copy.color,'#abcdef');assert.equal(copy.hidden,true);assert.equal(m.duplicate(items,source.id,'sign-block'),null);assert.equal(m.duplicate(items,'missing','sign-copy'),null);assert.equal(m.duplicate(Array.from({length:24},(_,i)=>({...sign,id:'sign-'+i})), 'sign-0','sign-copy'),null)});

test('presets preview without mutation, rotate and apply atomically',()=>{const anchor={x:30,z:40,yaw:90,district:'center'},input=[];const p=m.planPreset(input,'park',anchor);assert.equal(p.ok,true);assert.equal(p.objects.length,6);assert.equal(p.objects[0].x,30);assert.equal(p.objects[0].z,44);assert.equal(input.length,0);const ids=p.objects.map((_,i)=>'sign-preset-'+i),result=m.applyPreset(input,'park',anchor,ids);assert.equal(result.length,6);assert.equal(result[0].id,ids[0]);assert.equal(m.applyPreset(result,'park',anchor,ids),null);assert.equal(m.applyPreset([], 'park',anchor,ids.map(()=>ids[0])),null)});
test('presets reject invalid bounds, capacity and occupied positions',()=>{const anchor={x:0,z:32,yaw:0,district:'center'};assert.equal(m.planPreset([], 'park',{...anchor,x:999}).error,'position');assert.equal(m.planPreset([], 'park',{...anchor,z:''}).error,'position');assert.equal(m.planPreset([{...sign,x:-4}], 'park',anchor).error,'collision');assert.equal(m.planPreset(Array.from({length:20},(_,i)=>({...sign,id:'sign-'+i})), 'park',anchor).error,'capacity');for(const key of Object.keys(m.presets))assert.equal(m.planPreset([],key,anchor).ok,true)});

test('custom preset captures relative layout, preserves appearance and can be reused',()=>{const input=[{...sign,scale:1.5,color:'#abcdef',material:'wood'},{...sign,id:'sign-b',kind:'bench',x:6,z:32,yaw:90}];const custom=m.capturePreset(input,input.map(o=>o.id),'custom-test','My layout');assert.equal(custom.length,1);assert.equal(custom[0].parts[1].x,6);assert.equal(custom[0].parts[0].scale,1.5);assert.equal(m.customList(JSON.parse(JSON.stringify(custom))).length,1);const anchor={x:50,z:60,yaw:90,district:'eco'};const p=m.planPreset(input,'custom-test',anchor,custom);assert.equal(p.ok,true);assert.equal(p.objects[1].z,54);assert.equal(p.objects[0].color,'#abcdef');assert.equal(p.objects[0].view,'map');assert.equal(p.objects[0].district,'eco');assert.equal(p.objects[1].yaw,180);const placed=m.applyPreset(input,'custom-test',anchor,['sign-new-a','sign-new-b'],custom);assert.equal(placed.length,4);assert.equal(input.length,2)});
test('custom preset rejects invalid ids and selections',()=>{assert.equal(m.capturePreset([sign],['missing'],'custom-test','x'),null);assert.equal(m.capturePreset([sign],[sign.id],'custom-test',''),null);assert.equal(m.capturePreset([sign],[sign.id],'bad','x'),null);assert.equal(m.customList([{id:'custom-bad',title:'x',parts:[{...sign,x:500}]}]).length,0);assert.equal(m.planPreset([],'custom-test',{x:50,z:60,district:'center'},[]).ok,false)});

test('bulk operations preserve layout around centroid and apply all at once',()=>{const input=[sign,{...sign,id:'sign-b',x:6,yaw:90}];const ids=input.map(o=>o.id);const plan=m.bulkPlan(input,ids,{dx:10,dz:8,rotation:90,visibility:'hide'});assert.equal(plan.ok,true);assert.deepEqual(plan.objects.map(o=>[o.x,o.z,o.yaw,o.hidden]),[[13,43,90,true],[13,37,180,true]]);assert.equal(input[0].x,0);const moved=m.bulkApply(input,ids,{dx:10,dz:8,rotation:90,visibility:'hide'});assert.deepEqual(moved,plan.objects);assert.ok(m.bulkApply(moved,ids,{visibility:'show'}).every(o=>!o.hidden))});
test('bulk rejects invalid selection, bounds and occupied destinations without partial updates',()=>{const input=[sign,{...sign,id:'sign-b',x:10}];assert.equal(m.bulkPlan(input,[],{}).error,'selection');assert.equal(m.bulkPlan(input,[sign.id,sign.id],{}).error,'selection');assert.equal(m.bulkPlan(input,[sign.id],{dx:999}).error,'position');assert.equal(m.bulkPlan(input,[sign.id],{dx:10}).error,'collision');assert.equal(m.bulkApply(input,[sign.id],{dx:10}),null);assert.equal(input[0].x,0);assert.equal(m.bulkPlan(input,[sign.id],{visibility:'hide'}).ok,true)});
