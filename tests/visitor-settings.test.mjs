import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/visitor-settings.js';
const api=globalThis.YOVisitorSettings;
test('visitor settings have safe defaults and normalize invalid preferences',()=>{assert.deepEqual(api.normalize(null,'en'),{language:'en',camera:'first',volume:1,largeText:false,contrast:false,textSize:'normal',largeControls:false,motion:'auto'});assert.deepEqual(api.normalize({language:'invalid!',camera:'bad',volume:99,largeText:'yes',contrast:true}),{language:'hy',camera:'first',volume:1,largeText:false,contrast:true,textSize:'normal',largeControls:false,motion:'auto'});assert.equal(api.normalize({volume:-2}).volume,0)});
test('visitor settings persist separately and tolerate unavailable storage',()=>{const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};const p=api.save(storage,{language:'ru',camera:'aerial',volume:.4,largeText:true,contrast:true});assert.deepEqual(api.read(storage),p);assert.equal(map.has('yo-island-v1-preview'),false);assert.equal(api.read({getItem(){throw Error()}}).language,'hy')});

test('accessibility migrates legacy large text and honors system motion preference',()=>{assert.equal(api.normalize({largeText:true}).textSize,'large');assert.equal(api.normalize({textSize:'normal',largeText:true}).largeText,false);assert.equal(api.normalize({textSize:'extra'}).largeText,true);assert.equal(api.normalize({largeControls:true}).largeControls,true);assert.equal(api.reducedMotion({motion:'auto'},true),true);assert.equal(api.reducedMotion({motion:'full'},true),false);assert.equal(api.reducedMotion({motion:'reduce'},false),true)});

test('valid custom language code survives normalization',()=>{assert.equal(api.normalize({language:'fr'}).language,'fr');assert.equal(api.normalize({language:'pt-BR'}).language,'pt-BR')});
