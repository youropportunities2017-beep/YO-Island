import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../js/content-studio.js';
import '../js/content-library.js';
import '../js/cms-dashboard.js';
const api=globalThis.YOCMSDashboard;
test('dashboard counts all local records and active structures',()=>{const state={opportunities:[{title:'A'},{title:'B',contentStatus:'draft'}],notices:[{title:'C',contentStatus:'archived'}],contentTaxonomy:[{kind:'tag'},{kind:'category'}],smartCollections:[{enabled:true},{enabled:false}],dynamicPages:[{enabled:false}],dynamicMenu:[{enabled:true}],contentRevisions:[{id:'r1',after:{title:'A'}}]};assert.deepEqual(api.summary(state),{total:3,published:1,draft:1,archived:1,tags:1,categories:1,collections:2,activeCollections:1,pages:1,activePages:0,menuGroups:1,revisions:1});assert.equal(api.summary({}).total,0)});
test('recent activity is bounded and does not modify state',()=>{const state={contentRevisions:Array.from({length:9},(_,i)=>({id:'r'+i,type:'notices',after:{title:'Title '+i},action:'edit'}))};assert.equal(api.recent(state).length,5);assert.equal(api.recent(state)[0].title,'Title 0');assert.equal(state.contentRevisions.length,9)});
test('dashboard tool groups contain unique navigation targets',()=>{const tabs=api.groups.flatMap(g=>g.tabs);assert.equal(new Set(tabs).size,tabs.length);for(const id of ['contentStudio','contentLibrary','advancedLabels','smartCollections','dynamicMenu','backup','health'])assert.ok(tabs.includes(id))});
