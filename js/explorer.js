(function(root){
 'use strict';
 const themes=Object.freeze([
 {id:'welcome',icon:'🏛️',title:'YO Ընդունարան',min:0,max:0},
 {id:'community',icon:'🤝',title:'Համայնք և հնարավորություններ',min:1,max:6},
 {id:'education',icon:'📚',title:'Կրթություն և ինքնազարգացում',min:8,max:15},
 {id:'culture',icon:'🎨',title:'Ժամանց և մշակույթ',min:17,max:24},
 {id:'initiatives',icon:'💡',title:'Նախաձեռնություններ և միջոցառումներ',min:26,max:33},
 {id:'youthwork',icon:'🌱',title:'Երիտասարդական ոլորտի զարգացում',min:35,max:42},
 {id:'media',icon:'🎙️',title:'Մեդիա և միջազգային համագործակցություն',min:44,max:49}
 ].map(Object.freeze));
 // Derived from opted-in passport visits only. No extra storage, score or ranking.
 function collection(profile){
 const rooms=root.YOPassport.normalize(profile)?.rooms||[];
 return themes.filter(t=>rooms.some(id=>id>=t.min&&id<=t.max)).map(({id,icon,title})=>({id,icon,title}));
 }
 root.YOExplorer=Object.freeze({themes,collection});
})(globalThis);
