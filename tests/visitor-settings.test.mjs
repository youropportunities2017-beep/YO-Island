import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/visitor-settings.js';
const api=globalThis.YOVisitorSettings;
test('visitor settings have safe defaults and normalize invalid preferences',()=>{assert.deepEqual(api.normalize(null,'en'),{language:'en',camera:'first',volume:1,largeText:false,contrast:false});assert.deepEqual(api.normalize({language:'bad',camera:'bad',volume:99,largeText:'yes',contrast:true}),{language:'hy',camera:'first',volume:1,largeText:false,contrast:true});assert.equal(api.normalize({volume:-2}).volume,0)});
test('visitor settings persist separately and tolerate unavailable storage',()=>{const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};const p=api.save(storage,{language:'ru',camera:'aerial',volume:.4,largeText:true,contrast:true});assert.deepEqual(api.read(storage),p);assert.equal(map.has('yo-island-v1-preview'),false);assert.equal(api.read({getItem(){throw Error()}}).language,'hy')});
