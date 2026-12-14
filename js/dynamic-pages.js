(function(root){
'use strict';
const limit=30,collectionLimit=6,menuLimit=6;
const text=(v,n)=>typeof v==='string'&&v.length<=n&&!/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v);
function normalize(input,collections){if(!Array.isArray(input)||input.length>limit)throw Error('Սխալ էջերի ցանկ։');const ids=new Set(),known=new Set((collections||[]).map(c=>c.id));const pages=input.map(p=>{if(!p||typeof p.id!=='string'||!/^page-[a-z0-9-]{1,48}$/.test(p.id)||ids.has(p.id)||!text(p.title,100)||!p.title.trim()||!text(p.description,500)||!text(p.intro,4000)||typeof p.enabled!=='boolean'||typeof p.menu!=='boolean'||!Array.isArray(p.collections)||p.collections.length>collectionLimit||new Set(p.collections).size!==p.collections.length||p.collections.some(id=>!known.has(id)))throw Error('Սխալ էջ կամ հավաքածու։');ids.add(p.id);return {id:p.id,title:p.title.trim(),description:p.description.trim(),intro:p.intro.trim(),enabled:p.enabled,menu:p.menu,collections:p.collections.slice()}});if(pages.filter(p=>p.enabled&&p.menu).length>menuLimit)throw Error('Մենյուում կարող է լինել մինչև 6 լրացուցիչ էջ։');return pages}
function upsert(input,p,collections){const rows=normalize(input,collections),i=rows.findIndex(v=>v.id===p.id);return normalize(i<0?[...rows,p]:rows.map((v,j)=>j===i?p:v),collections)}
function active(state){return normalize(state.dynamicPages||[],state.smartCollections||[]).filter(p=>p.enabled)}
function sections(state,p,options){const page=normalize([p],state.smartCollections||[])[0],collections=root.YOSmartCollections.normalize(state.smartCollections||[],state.contentTaxonomy||[]);return page.collections.map(id=>collections.find(c=>c.id===id)).filter(c=>c?.enabled).map(c=>({collection:c,rows:root.YOSmartCollections.results(state,c,options)}))}
function canRemoveCollection(state,id){return !(state.dynamicPages||[]).some(p=>p.collections.includes(id))}
root.YODynamicPages=Object.freeze({limit,collectionLimit,menuLimit,normalize,upsert,active,sections,canRemoveCollection});
})(globalThis);
