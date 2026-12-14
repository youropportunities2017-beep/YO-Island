(function(root){
 'use strict';
 const boards=Object.freeze([
 {id:'news',title:'Հայտարարություններ և նորություններ',view:'youthupdates',label:'Նորություններ'},
 {id:'deadlines',title:'Թեժ վերջնաժամկետներ',view:'youthhot',label:'Թեժ վերջնաժամկետներ'},
 {id:'events',title:'Առաջիկա միջոցառումներ',view:'world-events',label:'Միջոցառումներ'}
 ].map(Object.freeze));
 const clean=v=>String(v??'').replace(/\s+/g,' ').trim().slice(0,100);
 function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const t=Date.parse(s+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s}
 function upcoming(events,today,closed=[]){return (Array.isArray(events)?events:[]).filter(e=>e&&clean(e.title)&&validDate(e.date)&&validDate(today)&&e.date>=today&&!closed.includes(e.district)).slice().sort((a,b)=>a.date.localeCompare(b.date))}
 function snapshot({notices=[],recent=[],hot=[],events=[],today,closed=[]}={}){
 const n=[...notices,...recent].filter(x=>x&&clean(x.title));
 const e=upcoming(events,today,closed);
 return {news:n.length?clean(n[0].title):'Նոր հայտարարություններ չկան',deadlines:'Թեժ վերջնաժամկետներ · '+hot.length,events:'Առաջիկա միջոցառումներ · '+e.length};
 }
 function resolve(action){return boards.find(b=>action==='board:'+b.id)||null}
 root.YOSmartBoards=Object.freeze({boards,snapshot,upcoming,resolve});
})(globalThis);
