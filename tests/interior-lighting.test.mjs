import assert from 'node:assert/strict';
import {test} from 'node:test';
import {lightingProfile,surfaceProfile} from '../js/interior-lighting.mjs';
test('interior lighting is bounded and adaptive',()=>{
 for(const layout of ['corridor','library','lounge','gallery','lab','radio','podcast','cinema','music']){
  const low=lightingProfile(layout,'low'),mid=lightingProfile(layout,'balanced'),high=lightingProfile(layout,'high');
  assert.equal(low.fillEnabled,false);assert.equal(low.fillIntensity,0);assert.equal(mid.fillEnabled,true);assert.ok(high.fillIntensity>mid.fillIntensity);
  assert.ok(low.keyIntensity<=mid.keyIntensity);
  for(const p of [low,mid,high])for(const k of ['ambient','keyIntensity','fillIntensity'])assert.ok(Number.isFinite(p[k])&&p[k]>=0&&p[k]<=2);
 }
 assert.equal(lightingProfile('cinema').kind,'cinema');assert.equal(lightingProfile('library').kind,'warm');assert.equal(lightingProfile('radio').kind,'studio');
 for(const color of ['#c5a47d','#40535e','#587b85','#ffffff']){const p=surfaceProfile(color);assert.ok(p.metal>=0&&p.metal<=1&&p.rough>=0&&p.rough<=1)}
});
