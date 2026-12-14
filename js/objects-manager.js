(function(root){
 'use strict';
 const limit=24;
 const kinds=Object.freeze({sign:'Տեղեկատվական ցուցանակ',terminal:'Թվային տերմինալ',bench:'Նստարան',lamp:'Լուսատու',planter:'Ծաղկաման',bin:'Թափոնների տարա',bollard:'Սահմանազատող սյուն'});
 const materials=Object.freeze({original:'Սկզբնական',matte:'Անփայլ',metal:'Մետաղական',wood:'Փայտանման',stone:'Քարանման'});
 function appearance(o){const scale=Number(o.scale??1);return {scale:Number.isFinite(scale)?Math.max(.5,Math.min(2,scale)):1,color:typeof o.color==='string'&&/^#[0-9a-f]{6}$/i.test(o.color)?o.color.toLowerCase():'',material:Object.hasOwn(materials,o.material)?o.material:'original'}}
 const interactive=o=>o.kind==='sign'||o.kind==='terminal';
 const views=Object.freeze({map:'Քաղաքի քարտեզ',center:'Երիտասարդական կենտրոն',youthlatest:'Վերջին հրապարակումներ',youthhot:'Թեժ վերջնաժամկետներ',youthupdates:'Ծանուցումներ','world-events':'Միջոցառումներ',directory:'Հանրային տեղեկատու',guide:'Ուղեցույց'});
 const districts=Object.freeze(['center','heritage','education','innovation','international','civil','business','media','arts','eco','coast','residential']);
 const text=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 const layers=Object.freeze({information:'Տեղեկատվական',decor:'Դեկորատիվ',lighting:'Լուսավորություն',green:'Կանաչապատում',festive:'Տոնական'});
 const defaultLayer=kind=>kind==='sign'||kind==='terminal'?'information':kind==='lamp'?'lighting':kind==='planter'?'green':'decor';
 function validLayer(id){return typeof id==='string'&&(Object.hasOwn(layers,id)||/^layer-[a-z0-9-]{1,48}$/.test(id))}
 function layerList(input){const seen=new Set();return (Array.isArray(input)?input:[]).filter(v=>v&&typeof v.id==='string'&&/^layer-[a-z0-9-]{1,48}$/.test(v.id)&&text(v.title,60)&&!seen.has(v.id)&&seen.add(v.id)).slice(0,12).map(v=>({id:v.id,title:text(v.title,60)}))}
 function layerCatalog(input){return {...layers,...Object.fromEntries(layerList(input).map(v=>[v.id,v.title]))}}
 function disabledLayers(input){return [...new Set((Array.isArray(input)?input:[]).filter(validLayer))].sort().slice(0,17)}
 function activeObjects(input,disabled=[]){const off=disabledLayers(disabled);return list(input).filter(o=>!off.includes(o.layer))}
 function parseLayerTime(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))return null;const t=Date.parse(value+':00+04:00');return Number.isFinite(t)&&formatLayerTime(t)===value?t:null}
 function formatLayerTime(t){if(!Number.isFinite(t)||Math.abs(t)>8.63e15)return '';return new Date(t+4*3600000).toISOString().slice(0,16)}
 function scheduleList(input){const seen=new Set();return (Array.isArray(input)?input:[]).filter(v=>v&&validLayer(v.id)&&Number.isSafeInteger(v.start)&&Number.isSafeInteger(v.end)&&v.start<v.end&&!!formatLayerTime(v.start)&&!!formatLayerTime(v.end)&&!seen.has(v.id)&&seen.add(v.id)).slice(0,17).map(v=>({id:v.id,start:v.start,end:v.end})).sort((a,b)=>a.id.localeCompare(b.id))}
 function setSchedule(input,id,start,end){const a=parseLayerTime(start),b=parseLayerTime(end);if(!validLayer(id)||a===null||b===null||a>=b)return null;return scheduleList([...scheduleList(input).filter(v=>v.id!==id),{id,start:a,end:b}])}
 function effectiveDisabled(manual,schedules,now=Date.now()){return disabledLayers([...disabledLayers(manual),...scheduleList(schedules).filter(v=>now<v.start||now>=v.end).map(v=>v.id)])}
 function normalize(o){
  if(!o||!/^sign-[a-z0-9-]{1,48}$/.test(o.id)||!text(o.title,80)||(o.kind!==undefined&&!Object.hasOwn(kinds,o.kind))||!districts.includes(o.district))return null;
  if(o.x===''||o.z===''||o.x==null||o.z==null)return null;
  const kind=o.kind||'sign';if((kind==='sign'||kind==='terminal')&&!Object.hasOwn(views,o.view))return null;
  const x=Number(o.x),z=Number(o.z),yaw=Number(o.yaw??0);
  if(![x,z,yaw].every(Number.isFinite)||x*x/175**2+z*z/187**2>=1||Math.abs(yaw)>360)return null;
  return {id:o.id,title:text(o.title,80),description:text(o.description,500),kind,layer:validLayer(o.layer)?o.layer:defaultLayer(kind),view:kind==='sign'||kind==='terminal'?o.view:null,district:o.district,x,z,yaw,...appearance(o),hidden:o.hidden===true};
 }
 function list(input){const seen=new Set();return (Array.isArray(input)?input:[]).map(normalize).filter(o=>o&&!seen.has(o.id)&&seen.add(o.id)).slice(0,limit)}
 function visible(input,closed=[]){return list(input).filter(o=>!o.hidden&&!closed.includes(o.district))}
 function resolve(action,input,closed=[]){if(typeof action!=='string'||!action.startsWith('custom:'))return null;return visible(input,closed).find(o=>interactive(o)&&action==='custom:'+o.id)||null}
 function upsert(input,raw){const o=normalize(raw);if(!o)return null;const items=list(input),i=items.findIndex(v=>v.id===o.id);if(i>=0)items[i]=o;else if(items.length<limit)items.push(o);else return null;return items}
 function filter(input,{query='',kind='',district='',status=''}={}){const q=String(query).trim().toLowerCase();return list(input).filter(o=>(!kind||o.kind===kind)&&(!district||o.district===district)&&(!status||(status==='hidden'?o.hidden:!o.hidden))&&(!q||[o.title,o.description,kinds[o.kind],o.district].some(v=>v.toLowerCase().includes(q))))}
 function duplicate(input,id,newId){const items=list(input),o=items.find(v=>v.id===id);if(!o||items.some(v=>v.id===newId)||items.length>=limit)return null;const offsets=[[3,0],[-3,0],[0,3],[0,-3],[6,0],[-6,0],[0,6],[0,-6]];for(const [dx,dz] of offsets){const x=o.x+dx,z=o.z+dz;if(items.some(v=>Math.hypot(v.x-x,v.z-z)<2))continue;const copy=normalize({...o,id:newId,title:o.title.slice(0,65)+' (կրկնօրինակ)',x,z});if(copy)return upsert(items,copy)}return null}
 const presets=Object.freeze({
 park:Object.freeze({title:'Այգի',parts:Object.freeze([['bench',-4,0,0],['bench',4,0,180],['lamp',0,-4,0],['planter',-4,-4,0],['planter',4,-4,0],['bin',0,4,0]].map(Object.freeze))}),
 plaza:Object.freeze({title:'Հրապարակ',parts:Object.freeze([['sign',0,-4,0],['terminal',4,-4,0],['lamp',-4,-4,0],['lamp',-4,4,0],['planter',4,4,0]].map(Object.freeze))}),
 street:Object.freeze({title:'Փողոց',parts:Object.freeze([['lamp',-6,0,0],['lamp',0,0,0],['lamp',6,0,0],['bollard',-6,4,0],['bollard',0,4,0],['bollard',6,4,0]].map(Object.freeze))}),
 rest:Object.freeze({title:'Հանգստի գոտի',parts:Object.freeze([['bench',-3,0,90],['bench',3,0,-90],['planter',0,-3,0],['bin',0,3,0]].map(Object.freeze))})
 });
 const presetLimit=12;
 function customList(input){const seen=new Set();return (Array.isArray(input)?input:[]).flatMap(p=>{if(!p||typeof p.id!=='string'||!/^custom-[a-z0-9-]{1,48}$/.test(p.id)||seen.has(p.id)||!text(p.title,60)||!Array.isArray(p.parts)||p.parts.length<1||p.parts.length>12)return [];const parts=p.parts.map(v=>{if(!v||![v.x,v.z].every(Number.isFinite)||Math.hypot(v.x,v.z)>100)return null;return normalize({...v,id:'sign-template',district:'center'})});if(parts.some(v=>!v))return [];seen.add(p.id);return [{id:p.id,title:text(p.title,60),parts}]}).slice(0,presetLimit)}
 function capturePreset(input,ids,id,title,custom=[]){const existing=customList(custom),items=list(input);if(existing.length>=presetLimit||existing.some(p=>p.id===id)||!Array.isArray(ids))return null;const selected=items.filter(o=>ids.includes(o.id));if(!selected.length||selected.length!==new Set(ids).size||selected.length>12)return null;const origin=selected[0],p=customList([{id,title,parts:selected.map(o=>({...o,x:Math.round((o.x-origin.x)*10)/10,z:Math.round((o.z-origin.z)*10)/10,hidden:false}))}])[0];return p?[...existing,p]:null}
 function catalog(custom=[]){return {...presets,...Object.fromEntries(customList(custom).map(p=>[p.id,p]))}}
 function planPreset(input,key,anchor,custom=[]){
  const all=catalog(custom),preset=Object.hasOwn(all,key)?all[key]:null,items=list(input);
  if(!preset||!anchor||!districts.includes(anchor.district)||[anchor.x,anchor.z].some(v=>v==null||v===''))return {ok:false,error:'position',objects:[]};
  const x=Number(anchor.x),z=Number(anchor.z),yaw=Number(anchor.yaw??0);
  if(![x,z,yaw].every(Number.isFinite)||Math.abs(yaw)>360)return {ok:false,error:'position',objects:[]};
  if(items.length+preset.parts.length>limit)return {ok:false,error:'capacity',objects:[]};
  const a=yaw*Math.PI/180,objects=[];
  for(const [i,part] of preset.parts.entries()){const [kind,dx,dz,rot]=Array.isArray(part)?part:[part.kind,part.x,part.z,part.yaw];
   const px=Math.round((x+dx*Math.cos(a)+dz*Math.sin(a))*10)/10,pz=Math.round((z-dx*Math.sin(a)+dz*Math.cos(a))*10)/10;
   const o=normalize({...(!Array.isArray(part)?part:{title:kinds[kind]+' · '+preset.title,kind,view:'map'}),id:'sign-preview-'+i,district:anchor.district,x:px,z:pz,yaw:(yaw+rot)%360,hidden:false});
   if(!o)return {ok:false,error:'position',objects:[]};
   if([...items,...objects].some(v=>Math.hypot(v.x-o.x,v.z-o.z)<Math.max(2,v.scale+o.scale)))return {ok:false,error:'collision',objects:[]};
   objects.push(o);
  }
  return {ok:true,objects};
 }
 function applyPreset(input,key,anchor,ids,custom=[]){const p=planPreset(input,key,anchor,custom),items=list(input);if(!p.ok||!Array.isArray(ids)||ids.length!==p.objects.length||new Set(ids).size!==ids.length||ids.some(id=>items.some(o=>o.id===id)))return null;const additions=p.objects.map((o,i)=>normalize({...o,id:ids[i]}));return additions.every(Boolean)?[...items,...additions]:null}
 function bulkPlan(input,ids,{dx=0,dz=0,rotation=0,visibility='keep'}={}){
  const items=list(input);
  if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||!['keep','hide','show'].includes(visibility)||[dx,dz,rotation].some(v=>v===''||v==null))return {ok:false,error:'selection',objects:[]};
  const selected=items.filter(o=>ids.includes(o.id));if(selected.length!==ids.length)return {ok:false,error:'selection',objects:[]};
  dx=Number(dx);dz=Number(dz);rotation=Number(rotation);if(![dx,dz,rotation].every(Number.isFinite)||Math.abs(rotation)>360)return {ok:false,error:'position',objects:[]};
  const pivot=selected.reduce((p,o)=>({x:p.x+o.x/selected.length,z:p.z+o.z/selected.length}),{x:0,z:0}),a=rotation*Math.PI/180;
  const moving=!!(dx||dz||rotation),objects=selected.map(o=>{const x=o.x-pivot.x,z=o.z-pivot.z;return normalize({...o,x:moving?Math.round((pivot.x+x*Math.cos(a)+z*Math.sin(a)+dx)*10)/10:o.x,z:moving?Math.round((pivot.z-x*Math.sin(a)+z*Math.cos(a)+dz)*10)/10:o.z,yaw:(o.yaw+rotation)%360,hidden:visibility==='keep'?o.hidden:visibility==='hide'})});
  if(objects.some(o=>!o))return {ok:false,error:'position',objects:[]};
  const others=items.filter(o=>!ids.includes(o.id));if(moving&&objects.some(o=>others.some(v=>Math.hypot(v.x-o.x,v.z-o.z)<Math.max(2,v.scale+o.scale))))return {ok:false,error:'collision',objects:[]};
  return {ok:true,objects};
 }
 function bulkApply(input,ids,options){const p=bulkPlan(input,ids,options);if(!p.ok)return null;return list(input).map(o=>p.objects.find(v=>v.id===o.id)||o)}
 const historyLimit=20;
 function snapshot(s){return {interactiveObjects:list(s?.interactiveObjects),customObjectPresets:customList(s?.customObjectPresets),customObjectLayers:layerList(s?.customObjectLayers),disabledObjectLayers:disabledLayers(s?.disabledObjectLayers),objectLayerSchedules:scheduleList(s?.objectLayerSchedules)}}
 function same(a,b){return JSON.stringify(snapshot(a))===JSON.stringify(snapshot(b))}
 function historyList(h){const clean=a=>(Array.isArray(a)?a:[]).slice(-historyLimit).filter(e=>e&&e.before&&e.after&&typeof e.label==='string'&&Number.isFinite(e.at)).map(e=>({before:snapshot(e.before),after:snapshot(e.after),label:text(e.label,100),at:e.at}));return {past:clean(h?.past),future:clean(h?.future)}}
 function recordHistory(h,before,after,label,at=Date.now()){const history=historyList(h);if(same(before,after))return history;const last=history.past.at(-1);if(last&&!same(last.after,before))history.past=[];return {past:[...history.past,{before:snapshot(before),after:snapshot(after),label:text(label,100)||'Օբյեկտների փոփոխություն',at}].slice(-historyLimit),future:[]}}
 function travelHistory(h,current,direction){const history=historyList(h);if(!['undo','redo'].includes(direction))return null;const from=direction==='undo'?history.past:history.future,to=direction==='undo'?history.future:history.past,entry=from.at(-1);if(!entry||!same(current,direction==='undo'?entry.after:entry.before))return null;from.pop();to.push(entry);return {state:snapshot(direction==='undo'?entry.before:entry.after),history}}
 const profileLimit=12;
 const profileDefaults=Object.freeze({season:'auto',decorMode:'auto',weatherMode:'live',manual:'clear',beacon:'blue',festival:false});
 const builtinProfiles=Object.freeze({normal:{title:'Սովորական',settings:{...profileDefaults},festive:false},winter:{title:'Ամանորյա',settings:{...profileDefaults,season:'winter',beacon:'gold',festival:true},festive:true},festival:{title:'Փառատոնային',settings:{...profileDefaults,beacon:'purple',festival:true},festive:true},official:{title:'Պաշտոնական',settings:{...profileDefaults,beacon:'white'},festive:false}});
 function profileSettings(s){const pick=(v,allowed,fallback)=>allowed.includes(v)?v:fallback;return {season:pick(s?.season,['auto','winter','spring','summer','autumn'],'auto'),decorMode:pick(s?.decorMode,['auto','off'],'auto'),weatherMode:pick(s?.weatherMode,['live','manual'],'live'),manual:pick(s?.manual,['clear','cloud','rain','snow','fog'],'clear'),beacon:pick(s?.beacon,['blue','green','purple','gold','white'],'blue'),festival:s?.festival===true,disabledObjectLayers:disabledLayers(s?.disabledObjectLayers),objectLayerSchedules:scheduleList(s?.objectLayerSchedules)}}
 function profileList(input){const seen=new Set();return (Array.isArray(input)?input:[]).filter(p=>p&&typeof p.id==='string'&&/^profile-[a-z0-9-]{1,48}$/.test(p.id)&&text(p.title,60)&&p.settings&&!seen.has(p.id)&&seen.add(p.id)).slice(0,profileLimit).map(p=>({id:p.id,title:text(p.title,60),settings:profileSettings(p.settings)}))}
 function captureProfile(input,id,title,state){const items=profileList(input);if(items.length>=profileLimit||items.some(p=>p.id===id))return null;const p=profileList([{id,title,settings:state}])[0];return p?[...items,p]:null}
 function profileCatalog(input){return {...builtinProfiles,...Object.fromEntries(profileList(input).map(p=>[p.id,p]))}}
 function profilePatch(key,state){const all=profileCatalog(state?.worldProfiles);if(!Object.hasOwn(all,key))return null;const p=all[key];if(Object.hasOwn(builtinProfiles,key)){const off=disabledLayers(state?.disabledObjectLayers).filter(v=>v!=='festive');if(!p.festive)off.push('festive');return profileSettings({...p.settings,disabledObjectLayers:off,objectLayerSchedules:scheduleList(state?.objectLayerSchedules).filter(v=>v.id!=='festive')})}return profileSettings(p.settings)}
 const profileScheduleLimit=20;
 function profileSchedules(input){const seen=new Set();return (Array.isArray(input)?input:[]).filter(v=>v&&typeof v.id==='string'&&/^schedule-[a-z0-9-]{1,48}$/.test(v.id)&&typeof v.profile==='string'&&(Object.hasOwn(builtinProfiles,v.profile)||/^profile-[a-z0-9-]{1,48}$/.test(v.profile))&&Number.isSafeInteger(v.start)&&Number.isSafeInteger(v.end)&&v.start<v.end&&!!formatLayerTime(v.start)&&!!formatLayerTime(v.end)&&!seen.has(v.id)&&seen.add(v.id)).slice(0,profileScheduleLimit).map(v=>({id:v.id,profile:v.profile,start:v.start,end:v.end})).sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id))}
 function setProfileSchedule(input,entry,state){const items=profileSchedules(input),start=parseLayerTime(entry?.start),end=parseLayerTime(entry?.end);if(start===null||end===null||start>=end||!Object.hasOwn(profileCatalog(state?.worldProfiles),entry?.profile))return null;const others=items.filter(v=>v.id!==entry.id);if(others.length>=profileScheduleLimit||others.some(v=>start<v.end&&end>v.start))return null;const next=profileSchedules([...others,{id:entry.id,profile:entry.profile,start,end}]);return next.length===others.length+1?next:null}
 function scheduledProfile(state,now=Date.now()){if(state?.worldProfileSchedulesPaused===true)return null;const entry=profileSchedules(state?.worldProfileSchedules).find(v=>now>=v.start&&now<v.end&&Object.hasOwn(profileCatalog(state?.worldProfiles),v.profile));return entry?{entry,patch:profilePatch(entry.profile,state)}:null}
 function effectiveProfile(state,now=Date.now()){return scheduledProfile(state,now)?.patch||profileSettings(state)}
 root.YOObjects=Object.freeze({limit,kinds,materials,appearance,interactive,views,districts,normalize,list,visible,resolve,upsert,filter,duplicate,presets,planPreset,applyPreset,presetLimit,customList,capturePreset,catalog,bulkPlan,bulkApply,historyLimit,snapshot,historyList,recordHistory,travelHistory,layers,defaultLayer,layerList,layerCatalog,disabledLayers,activeObjects,parseLayerTime,formatLayerTime,scheduleList,setSchedule,effectiveDisabled,profileLimit,builtinProfiles,profileSettings,profileList,captureProfile,profileCatalog,profilePatch,profileScheduleLimit,profileSchedules,setProfileSchedule,scheduledProfile,effectiveProfile});
})(globalThis);
