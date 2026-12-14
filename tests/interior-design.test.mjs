import assert from 'node:assert/strict';
import {test} from 'node:test';
import {interiorDetails,applyInteriorDetails} from '../js/interior-design.mjs';
test('all six rooms use reusable, bounded decorative layouts',()=>{
 for(let id=1;id<=6;id++){
  const items=interiorDetails(id,'#123456');assert.ok(items.length>=30);
  assert.ok(items.some(v=>v.args.includes('#123456')));
  for(const {type,args} of items){
   if(type==='ring'){const [x,y,z,r,t]=args;assert.ok(y-t>=4);assert.ok(Math.abs(x)+r+t<9);assert.ok(Math.abs(z)+r+t<11);continue}
   const [x,y,z,w,h,d]=args;
   assert.ok([x,y,z,w,h,d].every(Number.isFinite));assert.ok(w>0&&h>0&&d>0);
   assert.ok(Math.abs(x)+w/2<=9&&Math.abs(z)+d/2<=11);
   assert.ok(y>=4||Math.abs(x)-w/2>=8.4||Math.abs(z)-d/2>=10.4||h<=.012);
  }
  const result=[];applyInteriorDetails(id,'#123456',{box:(...args)=>result.push({type:'box',args}),ring:(...args)=>result.push({type:'ring',args})});
  assert.deepEqual(result,items);
 }
 assert.deepEqual(interiorDetails(0),[]);
});
test('thematic rooms have distinct layouts',()=>{
 const layouts=Array.from({length:6},(_,i)=>JSON.stringify(interiorDetails(i+1)));
 assert.equal(new Set(layouts).size,6);
});
