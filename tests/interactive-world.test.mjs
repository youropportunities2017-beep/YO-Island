import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/interactive-world.js';
const w=globalThis.YOInteractiveWorld;
test('interactive landmarks resolve only known and open destinations',()=>{
 assert.equal(w.objects.length,5);
 for(const o of w.objects){assert.equal(w.resolve('world:'+o.id),o);assert.equal(w.resolve('world:'+o.id,[o.district]),null)}
 for(const v of [null,'world:unknown','room-enter:0','center','__proto__'])assert.equal(w.resolve(v),null);
});
