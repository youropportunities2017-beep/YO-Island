(function(root){
'use strict';
const modules=Object.freeze({YOObjects:['list','historyList','effectiveProfile'],YOEnvironment:['options','theme'],YOSmartBoards:['range','snapshot'],YOVisualObjects:['mount'],YOCityBackup:['encode','decode','summary'],YOContentStudio:['validate','publicRows'],YOContentLibrary:['search','plan'],YOContentRevisions:['append','restore'],YOContentTaxonomy:['normalize','validateAssignment'],YOAdvancedLabels:['plan','record'],YOSmartCollections:['normalize','results'],YODynamicPages:['normalize','sections'],YODynamicMenu:['normalize','layout'],YOCMSDashboard:['summary','recent'],YOLocalization:['load','loadPacks'],YOContentTranslations:['project','decode']});
const bytes=v=>new TextEncoder().encode(v).length;
function inspect({raw=null,rollback=null,defaults,api,backup,globals=root,storageError=false,now=Date.now()}={}){
 const checks=[],add=(id,status,message)=>checks.push({id,status,message});
 let data=null,valid=null;
 if(storageError)add('storage','error','Դիտարկիչի տեղական հիշողությունն անհասանելի է։');
 else if(raw===null)add('storage','warning','Պահպանված տվյալներ դեռ չկան։');
 else {try{data=JSON.parse(raw);add('storage','ok','Տեղական տվյալները կարդացվում են։')}catch{add('storage','error','Պահպանված JSON-ը չի կարդացվում։')}}
 if(data!==null){try{valid=backup.decode(raw,defaults,api);add('integrity','ok','Տվյալների կառուցվածքը համապատասխանում է պահուստի ստուգման կանոններին։')}catch(e){add('integrity','error','Տվյալների ստուգումը չանցավ։ '+String(e.message||'').slice(0,240))}}
 else add('integrity','unknown','Ամբողջականությունը չի ստուգվել։');
 for(const [id,methods] of Object.entries(modules)){const available=methods.every(k=>typeof globals[id]?.[k]==='function');add(id,available?'ok':'error',available?'Պահանջվող գործառույթները հասանելի են։':'Պահանջվող գործառույթներից առնվազն մեկը բացակայում է։')}
 if(rollback!==null){try{backup.decode(rollback,defaults,api);add('rollback','ok','Նախորդ տեղական պահուստը կարդացվում է։')}catch{add('rollback','warning','Նախորդ պահուստը չի անցնում ստուգումը։')}}else add('rollback','warning','Նախորդ տեղական պահուստ չկա։');
 const size=typeof raw==='string'?bytes(raw):0,rollbackSize=typeof rollback==='string'?bytes(rollback):0;
 add('size',size>backup?.maxBytes?'warning':'ok',size>backup?.maxBytes?'Տվյալները գերազանցում են ներմուծման սահմանը։':'Տվյալների չափը ներմուծման սահմանում է։');
 if(valid){const layers=api.layerCatalog(valid.customObjectLayers),profiles=api.profileCatalog(valid.worldProfiles);const orphanObjects=api.list(valid.interactiveObjects).filter(o=>!Object.hasOwn(layers,o.layer)).length;const orphanSchedules=api.profileSchedules(valid.worldProfileSchedules).filter(o=>!Object.hasOwn(profiles,o.profile)).length;const orphanLayers=api.scheduleList(valid.objectLayerSchedules).filter(o=>!Object.hasOwn(layers,o.id)).length;add('references',orphanObjects+orphanSchedules+orphanLayers?'warning':'ok',orphanObjects+orphanSchedules+orphanLayers?'Չգտնված շերտեր կամ պրոֆիլներ՝ '+(orphanObjects+orphanSchedules+orphanLayers):'Շերտերի և պրոֆիլների հղումները վավեր են։')}
 return {format:'yo-city-health-report',version:1,checkedAt:new Date(now).toISOString(),scope:'local-admin',checks,storage:{cityBytes:size,rollbackBytes:rollbackSize,totalBytes:size+rollbackSize,importLimitBytes:backup?.maxBytes??null},counts:valid?backup.summary(valid):null};
}
root.YOCityHealth=Object.freeze({inspect,modules});
})(globalThis);
