(function(root){
'use strict';
const studio=root.YOContentStudio,maxEntries=400,perRecord=20,maxBytes=512*1024;
const clone=v=>structuredClone(v),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function append(state,type,before,after,action,at=new Date().toISOString(),id=crypto.randomUUID()){
 if(!Object.hasOwn(studio.types,type)||!after?.id||!['create','edit','duplicate','batch','restore'].includes(action))throw Error('Սխալ փոփոխություն։');
 const old=before?{...clone(before),id:after.id}:null;
 if(same(old,after))return state;
 const entry={id,type,recordId:after.id,at,action,before:old,after:clone(after)};
 let entries=[entry,...(state.contentRevisions||[])],counts=new Map();
 entries=entries.filter(e=>{const k=e.type+':'+e.recordId,n=(counts.get(k)||0)+1;counts.set(k,n);return n<=perRecord}).slice(0,maxEntries);
 while(entries.length&&new TextEncoder().encode(JSON.stringify(entries)).length>maxBytes)entries.pop();
 return {...state,contentRevisions:entries}
}
function list(state,{type='',recordId='',query=''}={}){const q=query.trim().toLowerCase();return (state.contentRevisions||[]).filter(e=>(!type||e.type===type)&&(!recordId||e.recordId===recordId)&&(!q||[e.before?.title,e.after?.title,e.recordId].some(v=>String(v||'').toLowerCase().includes(q))))}
function compare(a,b){const keys=[...new Set([...Object.keys(a||{}),...Object.keys(b||{})])];return keys.filter(k=>!same(a?.[k],b?.[k])).map(k=>({field:k,before:a?.[k]??null,after:b?.[k]??null}))}
function restore(state,entryId,expected,{districts,eventRange,now=new Date().toISOString(),id=crypto.randomUUID()}={}){
 const e=(state.contentRevisions||[]).find(v=>v.id===entryId);if(!e?.before||!Object.hasOwn(studio.types,e.type))throw Error('Նախորդ տարբերակը հասանելի չէ։');
 const rows=state[e.type]||[],matches=rows.map((r,i)=>r.id===e.recordId?i:-1).filter(i=>i>=0);if(matches.length!==1)throw Error('Գրառումը չի գտնվել կամ կրկնվում է։');
 const i=matches[0],prior=rows[i];if(JSON.stringify(prior)!==expected)throw Error('Գրառումը փոխվել է։ Կրկին նախադիտեք։');
 const source={...e.before,contentStatus:studio.status(e.before)};if(root.YOContentTaxonomy)Object.assign(source,root.YOContentTaxonomy.validateAssignment(state.contentTaxonomy||[],source));
 const next=studio.validate(e.type,source,prior,rows,districts,eventRange,e.recordId,now);
 return append({...state,[e.type]:studio.apply(rows,i,next)},e.type,prior,next,'restore',now,id)
}
root.YOContentRevisions=Object.freeze({maxEntries,perRecord,maxBytes,append,list,compare,restore});
})(globalThis);
