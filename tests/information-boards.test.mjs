import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/information-boards.js';
const b=globalThis.YOInformationBoards;
test('boards use actual titles, count deadlines and distinguish unknown source',()=>{
 const s=b.snapshot({status:'live',notices:[{title:'  Notice  '}],latest:[{title:'Latest'}],hot:[{},{}],events:[{title:'Event'}]});
 assert.match(s.notices,/Notice$/);assert.match(s.latest,/Latest$/);assert.match(s.deadlines,/2$/);assert.match(s.events,/Event$/);
 assert.match(b.snapshot({status:'offline'}).deadlines,/Տվյալներ չկան$/);
 assert.match(b.snapshot({status:'live'}).deadlines,/0$/);
 assert.ok(b.snapshot({latest:[{title:'a'.repeat(500)}]}).latest.length<110);
});
