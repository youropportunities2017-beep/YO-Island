(function(root){
 'use strict';
 const boards=Object.freeze([
 {id:'news',title:'Հայտարարություններ և նորություններ',view:'youthupdates',label:'Նորություններ'},
 {id:'deadlines',title:'Թեժ վերջնաժամկետներ',view:'youthhot',label:'Թեժ վերջնաժամկետներ'},
 {id:'events',title:'Առաջիկա միջոցառումներ',view:'world-events',label:'Միջոցառումներ'}
 ].map(Object.freeze));
 const clean=v=>String(v??'').replace(/\s+/g,' ').trim().slice(0,100);
 function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const t=Date.parse(s+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s}
 const types=Object.freeze({event:'Միջոցառում',exhibition:'Ժամանակավոր ցուցահանդես',theme:'Թեմատիկ օր',festival:'Փառատոն'});
 function range(e){if(!e||!clean(e.title)||!validDate(e.date))return null;const end=e.endDate||e.date;return validDate(end)&&end>=e.date?{start:e.date,end}:null}
 function schedule(events,today,closed=[]){if(!validDate(today))return [];return (Array.isArray(events)?events:[]).flatMap(e=>{const r=range(e);if(!r||closed.includes(e.district))return [];return [{...e,endDate:r.end,kind:Object.hasOwn(types,e.kind)?e.kind:'event',phase:r.end<today?'past':r.start>today?'upcoming':'active'}]}).sort((a,b)=>a.date.localeCompare(b.date))}
 function upcoming(events,today,closed=[]){return schedule(events,today,closed).filter(e=>e.phase!=='past')}
 function snapshot({notices=[],recent=[],hot=[],events=[],today,closed=[],status='loading'}={}){
 const n=[...notices,...recent].filter(x=>x&&clean(x.title));
 const e=upcoming(events,today,closed),active=e.filter(v=>v.phase==='active');
 return {news:n.length?clean(n[0].title):['live','cached'].includes(status)?'Նոր հայտարարություններ չկան':'Տվյալների աղբյուրը չի թարմացվել',deadlines:'Թեժ վերջնաժամկետներ · '+(hot.length||(['live','cached'].includes(status)?'0':'Տվյալներ չկան')),events:active.length?'Այսօր · '+clean(active[0].title):'Առաջիկա միջոցառումներ · '+e.length};
 }
 const palettes=Object.freeze({exhibition:'#59a7d4',theme:'#67b6a0',festival:'#e5b85d'});
 function theme(events,today,closed=[],suspended=false){
  if(suspended||closed.includes('center'))return null;
  const active=schedule(events,today,closed).find(e=>e.phase==='active'&&e.district==='center'&&e.decor!=='off'&&(Object.hasOwn(palettes,e.decor)||Object.hasOwn(palettes,e.kind)));
  if(!active)return null;
  const preset=Object.hasOwn(palettes,active.decor)?active.decor:active.kind;
  return {title:clean(active.title),color:palettes[preset],preset};
 }
 function resolve(action){return boards.find(b=>action==='board:'+b.id)||null}
 root.YOSmartBoards=Object.freeze({boards,snapshot,upcoming,schedule,range,types,theme,resolve});
})(globalThis);
