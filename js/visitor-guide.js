(function(root){
 'use strict';
 const steps=Object.freeze([
  {title:'Բարի գալուստ YO Island',body:'Բացահայտիր երիտասարդական կենտրոնը և քաղաքի հնարավորությունները։ Շրջայցը կարող ես բաց թողնել կամ կրկնել ցանկացած պահին։'},
  {title:'Տեղաշարժ և տեսախցիկ',body:'Սլաքներով շարժվիր, ↶ և ↷ կոճակներով շրջվիր։ Հպումով և քաշելով փոխիր տեսախցիկի ուղղությունը։ Համակարգչով կարող ես օգտագործել սլաքները կամ WASD կոճակները։'},
  {title:'Մուտք երիտասարդական կենտրոն',body:'Մենյուից ընտրիր Կենտրոն, ապա՝ Մտնել 3D ընդունարան։ Սրահները, հատակագիծը և վերելակը բացվում են նաև համապատասխան ցուցանակին հպվելիս։',view:'center',label:'Բացել կենտրոնը'},
  {title:'Վեց հարկ՝ տարբեր հնարավորություններով',body:'Վերելակով անցիր կրթության, մշակույթի, միջոցառումների, երիտասարդական ոլորտի կամ մեդիայի հարկերը։ Փակ տարածքները շրջայցը չի բացում։',view:'youthlift',label:'Բացել հարկերի ցանկը'},
  {title:'Քարտեզ և ծառայություններ',body:'Քարտեզով ընտրիր նպատակակետ, իսկ որոնմամբ գտիր քեզ հետաքրքրող հնարավորությունները։ Թեթև 3D կամ 2D ռեժիմը կարող ես ընտրել մենյուից՝ կենտրոնից դուրս։',view:'map',label:'Բացել քաղաքի քարտեզը'}
 ].map(Object.freeze));
 const key='yo-visitor-guide-v1';
 function dismissed(storage){try{return storage.getItem(key)==='1'}catch{return false}}
 function dismiss(storage){try{storage.setItem(key,'1')}catch{}}
 function step(i){return Math.max(0,Math.min(steps.length-1,Number.isInteger(i)?i:0))}
 root.YOVisitorGuide=Object.freeze({steps,step,dismissed,dismiss});
})(globalThis);
