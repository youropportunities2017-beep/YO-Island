(function(root){
'use strict';
const tax=root.YOContentTaxonomy,lib=root.YOContentLibrary;
function stats(state){return tax.normalize(state.contentTaxonomy||[]).filter(t=>t.kind==='tag').map(t=>({...t,count:tax.used(state,t.id),historical:tax.used(state,t.id,true)-tax.used(state,t.id)}))}
function plan(state,refs,action,source,target,{now=new Date().toISOString(),makeId=()=>crypto.randomUUID()}={}){
 const terms=tax.normalize(state.contentTaxonomy||[]),ids=new Set(terms.filter(t=>t.kind==='tag').map(t=>t.id));
 if(!['add','remove','replace','merge'].includes(action)||!ids.has(source)||(['replace','merge'].includes(action)&&(!ids.has(target)||target===source)))throw Error('Ընտրեք վավեր պիտակներ։');
 if(action==='merge')refs=lib.records(state).filter(r=>tax.assignment(r.row).tags.includes(source)).map(lib.ref);
 if(!Array.isArray(refs)||refs.length>200)throw Error('Մեկ գործողության սահմանը 200 գրառում է։');
 const seen=new Set(),changes=[];let next=structuredClone(state);
 for(const ref of refs){const old=lib.resolve(state,ref),key=ref.type+':'+ref.index;if(seen.has(key))throw Error('Կրկնվող ընտրություն։');seen.add(key);const before=tax.assignment(old).tags;let after=before.slice();
 if(action==='add'&&!after.includes(source))after.push(source);
 if(action==='remove')after=after.filter(v=>v!==source);
 if(['replace','merge'].includes(action)&&after.includes(source))after=[...new Set(after.map(v=>v===source?target:v))];
 if(before.join(',')===after.join(','))continue;
 const row={...old,id:old.id||'content-'+makeId(),taxonomyTags:after.join(','),contentUpdatedAt:now};
 tax.validateAssignment(terms,row);next[ref.type][ref.index]=row;changes.push({type:ref.type,index:ref.index,title:old.title,before,after});
 }
 return {state:next,changes};
}
function record(plan,state,{now=new Date().toISOString(),makeId=()=>crypto.randomUUID()}={}){let next=plan.state;for(const c of plan.changes)next=root.YOContentRevisions.append(next,c.type,state[c.type][c.index],next[c.type][c.index],'batch',now,makeId());return next}
root.YOAdvancedLabels=Object.freeze({stats,plan,record});
})(globalThis);
