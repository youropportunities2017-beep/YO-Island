import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/center-cms.js';
const c=globalThis.YOCMS;
test('45 editable spaces, bounded plain text and safe links',()=>{
 assert.equal(c.ids.length,45);
 const d=c.normalize({version:1,rooms:{0:{intro:' hello ',cards:[{title:'Card',body:'<script>alert(1)</script>',url:'javascript:alert(1)'},{title:'Good',url:'https://example.org'},{title:'Auth',url:'https://user:pass@example.org'}]},7:{intro:'corridor'},49:{intro:'last'},50:{intro:'outside'}}});
 assert.deepEqual(Object.keys(d.rooms),['0','49']);assert.equal(d.rooms[0].intro,'hello');assert.equal(d.rooms[0].cards[0].url,'');assert.equal(d.rooms[0].cards[0].body,'<script>alert(1)</script>');assert.equal(d.rooms[0].cards[1].url,'https://example.org/');assert.equal(d.rooms[0].cards[2].url,'');
 assert.deepEqual(c.parse(JSON.stringify(d)),d);assert.throws(()=>c.parse('{"version":2,"rooms":{}}'));assert.throws(()=>c.parse('x'.repeat(500001)));
});
