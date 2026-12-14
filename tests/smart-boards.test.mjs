import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/smart-boards.js';
const b=globalThis.YOSmartBoards;
test('board data excludes past, undated, invalid and closed-district events',()=>{
 const events=[{title:'Past',date:'2026-12-13'},{title:'Future',date:'2026-12-15'},{title:'Today',date:'2026-12-14'},{title:'No date'},{title:'Invalid',date:'2026-02-30'},{title:'Closed',date:'2026-12-16',district:'coast'}];
 assert.deepEqual(b.upcoming(events,'2026-12-14',['coast']).map(e=>e.title),['Today','Future']);
 const s=b.snapshot({notices:[{title:'Notice'}],recent:[{title:'New'}],hot:[{}],events,today:'2026-12-14',closed:['coast']});
 assert.equal(s.news,'Notice');assert.match(s.deadlines,/1$/);assert.equal(s.events,'Այսօր · Today');
 assert.equal(b.resolve('board:events').view,'world-events');assert.equal(b.resolve('board:unknown'),null);
});

test('multi-day events remain active through the final date',()=>{const e={title:'Expo',date:'2026-12-12',endDate:'2026-12-16',kind:'exhibition'};assert.equal(b.upcoming([e],'2026-12-14')[0].phase,'active');assert.equal(b.upcoming([e],'2026-12-17').length,0);assert.equal(b.range({...e,endDate:'2026-12-11'}),null);assert.match(b.snapshot({status:'offline'}).deadlines,/Տվյալներ չկան$/)});

test('scheduled plaza theme is reversible, respects disabled decor and closures',()=>{const e={title:'Expo',date:'2026-12-12',endDate:'2026-12-16',kind:'exhibition',district:'center'};assert.equal(b.theme([e],'2026-12-14').preset,'exhibition');assert.equal(b.theme([e],'2026-12-17'),null);assert.equal(b.theme([e],'2026-12-11'),null);assert.equal(b.theme([e],'2026-12-14',['center']),null);assert.equal(b.theme([e],'2026-12-14',[],true),null);assert.equal(b.theme([{...e,decor:'off'}],'2026-12-14'),null);assert.equal(b.theme([{...e,decor:'festival'}],'2026-12-14').preset,'festival');assert.equal(b.theme([{...e,district:'coast'}],'2026-12-14'),null)});
