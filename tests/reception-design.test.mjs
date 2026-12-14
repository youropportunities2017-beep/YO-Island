import {test} from 'node:test';
import assert from 'node:assert/strict';
import {receptionDetails,applyReceptionDetails} from '../js/reception-design.mjs';
test('reception details stay in existing perimeter or furniture footprint',()=>{
 const items=receptionDetails();assert.ok(items.length>60);
 for(const {type,args} of items){
  if(type==='ring'){const [x,y,z,r,t]=args;assert.ok(y-t>4.25);assert.ok(Math.abs(x)+r+t<12);assert.ok(Math.abs(z)+r+t<14);continue}
  const [x,y,z,w,h,d]=args;
  assert.ok([x,y,z,w,h,d].every(Number.isFinite));
  assert.ok(w>0&&h>0&&d>0);
  assert.ok(Math.abs(x)-w/2>11.3||y>4.25||h<.02||(Math.abs(Math.abs(x)-7.6)<.01&&[-4,3].includes(z))||(Math.abs(Math.abs(x)-2.4)<.01&&Math.abs(z+7.285)<.01));
 }
 const assembled=[];applyReceptionDetails({box:(...args)=>assembled.push({type:'box',args}),ring:(...args)=>assembled.push({type:'ring',args})});assert.deepEqual(assembled,items)
});
