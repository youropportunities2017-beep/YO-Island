(function(root){
'use strict';
const maxBytes=2*1024*1024,format='yo-city-backup',version=1,rollbackKey='yo-city-backup-previous-v1';
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const fail=message=>{throw new Error(message)};
const safeString=v=>typeof v==='string'&&v.length<=20000&&!/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(v);
function safeTree(v,depth=0){if(depth>14)fail('Տվյալների կառուցվածքը չափազանց խորն է։');if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)||safeString(v))return;if(Array.isArray(v)){if(v.length>2000)fail('Չափազանց շատ գրառումներ։');v.forEach(x=>safeTree(x,depth+1));return}if(plain(v)){for(const [k,x] of Object.entries(v)){if(!/^[a-zA-Z0-9_-]{1,100}$/.test(k)||['__proto__','constructor','prototype'].includes(k))fail('Անթույլատրելի դաշտ։');safeTree(x,depth+1)}return}fail('Անթույլատրելի տվյալ։')}
function validate(data,defaults,api){
 if(!plain(data))fail('Պահուստային տվյալները սխալ են։');safeTree(data);
 const extras={yoBoothSeeded:true,audioAllowed:true,audioVolume:.3,lobbyMessage:''},schema={...defaults,...extras};
 for(const [k,v] of Object.entries(data)){if(!Object.hasOwn(schema,k))fail('Անծանոթ դաշտ՝ '+k);const d=schema[k];if(Array.isArray(d)?!Array.isArray(v):d===null?v!==null&&!plain(v):plain(d)?!plain(v):typeof v!==typeof d)fail('Դաշտի սխալ տեսակ՝ '+k)}
 if(!Array.isArray(data.interactiveObjects)||!Array.isArray(data.closed)||!Array.isArray(data.partners))fail('Ֆայլը քաղաքի ամբողջական պահուստ չէ։');
 const s={...structuredClone(defaults),...structuredClone(data)};
 const enumCheck=(k,allowed)=>{if(!allowed.includes(s[k]))fail('Սխալ կարգավորում՝ '+k)};
 enumCheck('season',['auto','winter','spring','summer','autumn']);enumCheck('weatherMode',['live','manual']);enumCheck('manual',['clear','cloud','rain','snow','fog']);enumCheck('beacon',['blue','green','purple','gold','white']);enumCheck('decorMode',['auto','off']);enumCheck('lang',['hy','en','ru']);
 if(s.closed.some(v=>!api.districts.includes(v))||s.closedBuildings.some(v=>!['youth','services','expo'].includes(v)))fail('Սխալ փակ տարածք։');
 const number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 if(!number(s.transport.segment,12,120)||!number(s.transport.dwell,1,30)||s.transport.dwell>s.transport.segment-2)fail('Տրանսպորտի սխալ կարգավորում։');
 for(const k of ['rooms','floorAccess'])for(const [id,v] of Object.entries(s[k]))if(!/^\d+$/.test(id)||typeof v!=='boolean'||+id<(k==='rooms'?0:1)||+id>(k==='rooms'?49:6))fail('Սրահի սխալ կարգավորում։');
 for(const [id,v] of Object.entries(s.hours))if(!plain(v)||typeof v.always!=='boolean'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.end))fail('Աշխատանքային ժամերի սխալ ձևաչափ։');
 const terms=s.contentTaxonomy||[];if(terms.length||s.contentTaxonomy&&!Array.isArray(s.contentTaxonomy)){if(!root.YOContentTaxonomy)fail('Դասակարգման մոդուլը բացակայում է։');s.contentTaxonomy=root.YOContentTaxonomy.normalize(terms)}
 if(s.smartCollections?.length){if(!root.YOSmartCollections)fail('Հավաքածուների մոդուլը բացակայում է։');s.smartCollections=root.YOSmartCollections.normalize(s.smartCollections,terms)}
 if(s.dynamicPages?.length){if(!root.YODynamicPages)fail('Էջերի մոդուլը բացակայում է։');s.dynamicPages=root.YODynamicPages.normalize(s.dynamicPages,s.smartCollections||[])}
 if(!Array.isArray(s.dynamicMenu))fail('Սխալ մենյուի ցանկ։');if(s.dynamicMenu.length){if(!root.YODynamicMenu)fail('Մենյուի մոդուլը բացակայում է։');s.dynamicMenu=root.YODynamicMenu.normalize(s.dynamicMenu,s)}
 const rowKeys=['banners','notices','opportunities','events','partners','staff','games','programs','history'];
 for(const k of rowKeys)for(const v of s[k]){if(!plain(v)||typeof v.title!=='string'||!v.title.trim()||v.district!==undefined&&!api.districts.includes(v.district))fail('Սխալ գրառում՝ '+k);if(v.taxonomyCategory!==undefined||v.taxonomyTags!==undefined){if(!root.YOContentTaxonomy)fail('Դասակարգման մոդուլը բացակայում է։');root.YOContentTaxonomy.validateAssignment(terms,v)}for(const [field,val] of Object.entries(v)){if(typeof val!=='string'&&typeof val!=='number'&&typeof val!=='boolean'&&val!==null)fail('Գրառման սխալ դաշտ՝ '+field);if(/url$/i.test(field)&&val&&!(typeof val==='string'&&(/^(https?:\/\/)[^\s"'<>]+$/i.test(val)||/^assets\/[a-zA-Z0-9_./-]+$/.test(val))))fail('Անթույլատրելի հղում։')}}
 const revisions=s.contentRevisions||[];if(!Array.isArray(revisions)||revisions.length>400||new TextEncoder().encode(JSON.stringify(revisions)).length>512*1024)fail('Սխալ խմբագրական պատմություն։');const revisionIds=new Set();for(const e of revisions){if(!plain(e)||typeof e.id!=='string'||revisionIds.has(e.id)||!rowKeys.includes(e.type)||typeof e.recordId!=='string'||!e.recordId||typeof e.at!=='string'||!Number.isFinite(Date.parse(e.at))||!['create','edit','duplicate','batch','restore'].includes(e.action)||!plain(e.after)||e.before!==null&&!plain(e.before))fail('Սխալ խմբագրական պատմություն։');revisionIds.add(e.id);for(const v of [e.before,e.after].filter(Boolean)){if(v.id!==e.recordId||typeof v.title!=='string'||!v.title.trim())fail('Սխալ պատմության գրառում։');if(v.taxonomyCategory!==undefined||v.taxonomyTags!==undefined){if(!root.YOContentTaxonomy)fail('Դասակարգման մոդուլը բացակայում է։');root.YOContentTaxonomy.validateAssignment(terms,v)}for(const [k,val] of Object.entries(v)){if(val!==null&&!['string','number','boolean'].includes(typeof val))fail('Սխալ պատմության դաշտ։');if(/url$/i.test(k)&&val&&!(typeof val==='string'&&(/^(https?:\/\/)[^\s\"'<>]+$/i.test(val)||/^assets\/[a-zA-Z0-9_./-]+$/.test(val))))fail('Անթույլատրելի հղում։')}}}s.contentRevisions=revisions;
 for(const v of s.closures)if(!plain(v)||!['city','district','building'].includes(v.kind)||!(v.kind==='city'?v.target==='all':v.kind==='district'?api.districts.includes(v.target):['youth','services','expo'].includes(v.target))||[v.start,v.end].some(t=>t&&!(typeof t==='string'&&Number.isFinite(Date.parse(t)))))fail('Փակման սխալ գրառում։');
 for(const v of s.buildings)if(!plain(v)||!api.districts.includes(v.id)||typeof v.label!=='string'||!number(v.x,-181,181)||!number(v.z,-193,193)||!['w','d','h'].every(k=>number(v[k],2,70))||!/^#[a-fA-F0-9]{6}$/.test(v.color)||v.kind!=='office')fail('Շինության սխալ գրառում։');
 for(const v of s.roads)if(!Array.isArray(v)||v.length!==3||!v.slice(0,2).every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>number(n,-1000,1000)))||!number(v[2],1,20))fail('Ճանապարհի սխալ գրառում։');
 const normalizers={interactiveObjects:api.list,customObjectPresets:api.customList,customObjectLayers:api.layerList,disabledObjectLayers:api.disabledLayers,objectLayerSchedules:api.scheduleList,worldProfiles:api.profileList,worldProfileSchedules:api.profileSchedules};
 for(const [k,fn] of Object.entries(normalizers)){const next=fn(s[k]);if(next.length!==s[k].length)fail('Անվավեր կամ կրկնվող գրառում՝ '+k);s[k]=next}
 const h=api.historyList(s.objectHistory);if(!Array.isArray(s.objectHistory.past)||!Array.isArray(s.objectHistory.future)||h.past.length!==s.objectHistory.past.length||h.future.length!==s.objectHistory.future.length)fail('Սխալ փոփոխությունների պատմություն։');s.objectHistory=h;
 if(s.previousWorldProfile)s.previousWorldProfile=api.profileSettings(s.previousWorldProfile);
 if(s.audioVolume!==undefined&&!number(s.audioVolume,0,.65))fail('Ձայնի սխալ մակարդակ։');
 s.yoBoothSeeded=true;return s
}
function encode(s,at=new Date().toISOString()){return JSON.stringify({format,version,exportedAt:at,data:s},null,2)}
function decode(raw,defaults,api){if(typeof raw!=='string'||new TextEncoder().encode(raw).length>maxBytes)fail('Ֆայլը գերազանցում է 2 ՄԲ սահմանը։');let doc;try{doc=JSON.parse(raw)}catch{fail('JSON ֆայլը չի կարդացվում։')}if(!plain(doc))fail('Սխալ JSON կառուցվածք։');if(Object.hasOwn(doc,'format')&&(doc.format!==format||doc.version!==version))fail('Չաջակցվող պահուստային տարբերակ։');return validate(doc.format===format?doc.data:doc,defaults,api)}
function replace(storage,key,current,next){const raw=JSON.stringify(next),prior=JSON.stringify(current);storage.setItem(rollbackKey,prior);storage.setItem(key,raw);return next}
function summary(s){return {objects:s.interactiveObjects.length,buildings:s.buildings.length,roads:s.roads.length,partners:s.partners.length,opportunities:s.opportunities.length,events:s.events.length,profiles:s.worldProfiles.length,schedules:s.worldProfileSchedules.length}}
root.YOCityBackup=Object.freeze({format,version,maxBytes,rollbackKey,encode,decode,replace,summary});
})(globalThis);
