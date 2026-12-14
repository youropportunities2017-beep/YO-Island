(function(root){
 'use strict';
 const clean=v=>typeof v==='string'?v.trim().replace(/\s+/g,' ').slice(0,76):'';
 const first=a=>Array.isArray(a)?a.map(v=>clean(v?.title)).find(Boolean)||'':'';
 function snapshot({notices=[],latest=[],hot=[],events=[],status='loading'}={}){
 const available=['live','cached'].includes(status);
 return Object.freeze({
 notices:'Հայտարարություն · '+(first(notices)||'Նոր հայտարարություն չկա'),
 latest:'Վերջին հրապարակում · '+(first(latest)||(available?'Տվյալներ չկան':'Աղբյուրը չի թարմացվել')),
 deadlines:'Թեժ վերջնաժամկետներ · '+(Array.isArray(hot)&&hot.length?hot.length:available?'0':'Տվյալներ չկան'),
 events:'Միջոցառումներ · '+(first(events)||'Տվյալներ չկան')
 });
 }
 root.YOInformationBoards=Object.freeze({snapshot});
})(globalThis);
