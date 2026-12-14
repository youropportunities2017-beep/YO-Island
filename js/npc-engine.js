/* Deterministic, local-only digital guide profiles. No chat service or visitor data. */
(function(root){
 'use strict';
 const topics=[
  {id:'opportunities',room:2,label:'Գտնել ծրագրեր',answer:'Հնարավորությունների սրահում կարող եք ուսումնասիրել հրապարակումները, ծրագրերի տեսակները և դիմելու վերջնաժամկետները։',view:'youthroom:2'},
  {id:'partners',room:1,label:'Ծանոթանալ կազմակերպություններին',answer:'Տաղավարներում կարող եք գտնել գործընկերների ներկայացումները և նրանց հրապարակած տեղեկությունները։',view:'youthroom:1'},
  {id:'volunteer',room:5,label:'Կամավորական հնարավորություններ',answer:'Կամավորության սրահում ներկայացված են համապատասխան հրապարակումները։ Ստուգեք պայմանները սկզբնաղբյուրում։',view:'youthroom:5'},
  {id:'mobility',room:4,label:'Շարժունություն և տրանսպորտ',answer:'Շարժունության կենտրոնում կարող եք ուսումնասիրել երիտասարդական փոխանակումների մասին հրապարակումները և քաղաքի երթուղիները։',view:'youthroom:4'},
  {id:'notices',room:6,label:'Հայտարարություններ',answer:'Հայտարարությունների սրահում կարող եք կարդալ կենտրոնի հրապարակումները և պաշտոնական ծանուցումները։',view:'youthroom:6'},
  {id:'map',room:3,label:'Քաղաքի քարտեզ',answer:'Քարտեզի սրահում կարող եք տեսնել քաղաքի հասանելի տարածքները և մանրակերտը։',view:'youthroom:3'},
  {id:'deadlines',room:2,label:'Առաջիկա վերջնաժամկետներ',answer:'Օրացույցում տեսանելի են հրապարակված ծրագրերի առաջիկա վերջնաժամկետները։',view:'youthdeadlines'},
  {id:'plan',room:0,label:'Կենտրոնի հատակագիծ',answer:'Հատակագիծը ցույց է տալիս առաջին հարկի սրահներն ու հասանելիությունը։',view:'youthplan'}
 ].map(Object.freeze);
 const profiles=[
  ['reception','Ընդունարանի թվային երիտասարդական աշխատող','Ընտրեք անհրաժեշտ թեման։',['opportunities','partners','volunteer','mobility','notices','map','deadlines','plan']],
  ['partners','Տաղավարների թվային ուղեցույց','Ընտրեք տաղավար՝ կազմակերպության մասին տեղեկանալու համար։',['partners','plan']],
  ['opportunities','Հնարավորությունների թվային ուղեցույց','Ընտրեք ծրագրերի կատեգորիան կամ ստուգեք վերջնաժամկետները։',['opportunities','deadlines','plan']],
  ['map','Քարտեզի թվային ուղեցույց','Քարտեզում կարող եք տեսնել քաղաքի հասանելի տարածքները։',['map','mobility','plan']],
  ['mobility','Շարժունության թվային ուղեցույց','Ուսումնասիրեք երիտասարդական շարժունության հրապարակումներն ու երթուղիները։',['mobility','map','plan']],
  ['volunteer','Կամավորության թվային ուղեցույց','Դիտեք կամավորական ծրագրերը և դրանց պայմանները։',['volunteer','deadlines','plan']],
  ['notices','Հայտարարությունների թվային ուղեցույց','Այստեղ կարող եք կարդալ պաշտոնական հայտարարությունները։',['notices','plan']]
 ].map(([id,title,intro,ids],room)=>Object.freeze({id,title,intro,room,ids:Object.freeze(ids)}));
 function profile(room){return Number.isInteger(room)?profiles[room]||null:null}
 function choices(room,isOpen){const p=profile(room);if(!p||!isOpen(room))return [];return p.ids.map(id=>topics.find(t=>t.id===id)).filter(t=>isOpen(t.room))}
 function answer(room,id,isOpen){return choices(room,isOpen).find(t=>t.id===id)||null}
 root.YONPC=Object.freeze({profile,choices,answer,disclosure:'Նախապես սահմանված տեղեկատվական ուղեցույց է, ոչ թե կենդանի աշխատակից կամ ԱԲ զրուցակից։ Անձնական տվյալներ մի փոխանցեք։'});
})(globalThis);
