(function(root){
'use strict';
const groups=Object.freeze([
 {id:'editorial',title:'Բովանդակություն և խմբագրում',icon:'📝',tabs:['contentStudio','contentLibrary','contentRevisions']},
 {id:'classification',title:'Դասակարգում և հայտնաբերում',icon:'🏷️',tabs:['contentTaxonomy','advancedLabels','smartCollections']},
 {id:'presentation',title:'Էջեր և նավարկություն',icon:'📄',tabs:['dynamicPages','dynamicMenu']},
 {id:'languages',title:'Լեզուներ և թարգմանություններ',icon:'🌐',tabs:['translations','languagePacks','multilingualContent']},
 {id:'city',title:'Քաղաք և հասանելիություն',icon:'🏙️',tabs:['worldControl','access','youth','hours','transport','environment','objects','buildings','roads']},
 {id:'legacy',title:'Առանձին բովանդակային բաժիններ',icon:'📚',tabs:['opportunities','events','notices','partners','programs','banners','staff','games','history']},
 {id:'system',title:'Տվյալներ և տեխնիկական վիճակ',icon:'⚙️',tabs:['backup','health']}
]);
function summary(state){const lib=root.YOContentLibrary,counts=lib.stats(state),terms=state.contentTaxonomy||[],collections=state.smartCollections||[],pages=state.dynamicPages||[];return {...counts,tags:terms.filter(t=>t.kind==='tag').length,categories:terms.filter(t=>t.kind==='category').length,collections:collections.length,activeCollections:collections.filter(c=>c.enabled).length,pages:pages.length,activePages:pages.filter(p=>p.enabled).length,menuGroups:(state.dynamicMenu||[]).filter(g=>g.enabled).length,revisions:(state.contentRevisions||[]).length}}
function recent(state,limit=5){return (state.contentRevisions||[]).slice(0,limit).map(e=>({id:e.id,type:e.type,title:e.after?.title||e.before?.title||'',action:e.action,at:e.at,recordId:e.recordId}))}
root.YOCMSDashboard=Object.freeze({groups,summary,recent});
})(globalThis);
