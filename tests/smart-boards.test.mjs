import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/smart-boards.js';
const b=globalThis.YOSmartBoards;
test('board data excludes past, undated, invalid and closed-district events',()=>{
 const events=[{title:'Past',date:'2026-12-13'},{title:'Future',date:'2026-12-15'},{title:'Today',date:'2026-12-14'},{title:'No date'},{title:'Invalid',date:'2026-02-30'},{title:'Closed',date:'2026-12-16',district:'coast'}];
 assert.deepEqual(b.upcoming(events,'2026-12-14',['coast']).map(e=>e.title),['Today','Future']);
 const s=b.snapshot({notices:[{title:'Notice'}],recent:[{title:'New'}],hot:[{}],events,today:'2026-12-14',closed:['coast']});
 assert.equal(s.news,'Notice');assert.match(s.deadlines,/1$/);assert.match(s.events,/2$/);
 assert.equal(b.resolve('board:events').view,'world-events');assert.equal(b.resolve('board:unknown'),null);
});
