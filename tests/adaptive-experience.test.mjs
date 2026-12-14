import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createOptimizer} from '../js/auto-optimizer.mjs';
import '../js/adaptive-experience.js';
const api=globalThis.YOAdaptive;
test('visitor graphics preferences persist separately and explicit URL quality overrides storage',()=>{const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};assert.equal(api.read(storage).quality,'auto');api.save(storage,{quality:'low',mode:'lite',fixed:'low'});assert.deepEqual(api.initial(storage),{quality:'low',mode:'lite',fixed:'low'});assert.equal(api.initial(storage,'?quality=high').quality,'high');assert.equal(api.initial(storage,'?quality=bad').quality,'low');assert.equal(api.toggle(api.read(storage),true,'low').quality,'auto');assert.equal(api.toggle(api.read(storage),false,'high').quality,'high');assert.equal(api.normalize({mode:'bad'}).mode,'3d')});
test('optimizer changes fixed and automatic modes live, preserving current level when entering auto',()=>{const o=createOptimizer({mode:'high',deviceRatio:2});assert.equal(o.setMode('low').name,'low');assert.equal(o.profile().ratio,.8);assert.equal(o.setMode('auto').mode,'auto');assert.equal(o.profile().name,'low');assert.equal(o.setMode('invalid').mode,'auto');assert.equal(o.setMode('balanced').name,'balanced');assert.equal(o.profile().ratio,1.1)});
