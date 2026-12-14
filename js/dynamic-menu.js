(function(root){
'use strict';
const groupLimit=8,itemLimit=10;
const views=Object.freeze({transport:'Տրանսպորտ',youthupdates:'Ծանուցումներ',search:'Որոնում',collections:'Հավաքածուներ','dynamic-pages':'Թեմատիկ էջեր',directory:'Տեղեկատու',guide:'Ուղեցույց',citizen:'Անձնագիր',performance:'Արտադրողականություն'});
const icons=Object.freeze(['📁','📚','🎓','🌐','🧭','📄','🔔','👥','🏢','⭐','💡','🔍','📅','⚙']);
const text=(v,n)=>typeof v==='string'&&v.length<=n&&!/[<>\u0000-\u001f]/.test(v);
function targets(state){return [...Object.entries(views).map(([view,title])=>({view,title,enabled:true})),...(state.dynamicPages||[]).map(p=>({view:'dynamic-page:'+p.id,title:p.title,enabled:p.enabled})),...(state.smartCollections||[]).map(c=>({view:'collection:'+c.id,title:c.title,enabled:c.enabled}))]}
function normalize(input,state){if(!Array.isArray(input)||input.length>groupLimit)throw Error('Սխալ մենյուի ցանկ։');const known=new Set(targets(state).map(v=>v.view)),ids=new Set(),used=new Set();return input.map(g=>{if(!g||typeof g.id!=='string'||!/^menu-[a-z0-9-]{1,48}$/.test(g.id)||ids.has(g.id)||!text(g.title,80)||!g.title.trim()||!icons.includes(g.icon)||typeof g.enabled!=='boolean'||!Array.isArray(g.items)||g.items.length>itemLimit)throw Error('Սխալ մենյուի խումբ։');ids.add(g.id);return {id:g.id,title:g.title.trim(),icon:g.icon,enabled:g.enabled,items:g.items.map(i=>{if(!i||!known.has(i.view)||used.has(i.view)||!text(i.title,80)||!icons.includes(i.icon)||typeof i.enabled!=='boolean')throw Error('Սխալ կամ կրկնվող մենյուի հղում։');used.add(i.view);return {view:i.view,title:i.title.trim(),icon:i.icon,enabled:i.enabled}})}})}
function upsert(input,g,state){const rows=normalize(input,state),i=rows.findIndex(v=>v.id===g.id);return normalize(i<0?[...rows,g]:rows.map((v,j)=>j===i?g:v),state)}
function move(input,index,delta){const next=input.slice(),to=index+delta;if(Number.isInteger(index)&&Number.isInteger(delta)&&Math.abs(delta)===1&&index>=0&&index<next.length&&to>=0&&to<next.length)[next[index],next[to]]=[next[to],next[index]];return next}
function layout(state){const groups=normalize(state.dynamicMenu||[],state),catalog=new Map(targets(state).map(t=>[t.view,t]));return {managed:groups.flatMap(g=>g.items.map(i=>i.view)),groups:groups.filter(g=>g.enabled).map(g=>({...g,items:g.items.filter(i=>i.enabled&&catalog.get(i.view)?.enabled).map(i=>({...i,defaultTitle:catalog.get(i.view).title}))})).filter(g=>g.items.length)}}
function referenced(state,view){return (state.dynamicMenu||[]).some(g=>g.items.some(i=>i.view===view))}
root.YODynamicMenu=Object.freeze({groupLimit,itemLimit,views,icons,targets,normalize,upsert,move,layout,referenced});
})(globalThis);
