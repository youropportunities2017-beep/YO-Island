/* Reusable higher-floor registry. Floor two is opt-in architectural preview only. */
(function(root){
 'use strict';
 const defs=[
 ['Ուսումնական սրահ','classroom','#347d94','Ուսումնական նյութեր և դասընթացներ'],
 ['Լուռ սրահ','quiet','#638b76','Անհատական ուսում և կենտրոնացում'],
 ['Գրադարան','library','#9b7958','Գրքեր և կրթական ռեսուրսներ'],
 ['Լեզուներ','language','#526f9b','Լեզուների ուսուցման ռեսուրսներ'],
 ['Թվային հմտություններ','lab','#397a83','Թվային գործիքներ և հմտություններ'],
 ['Կարիերա','career','#936d81','Կարիերայի կողմնորոշում և զարգացում'],
 ['Հայտադիմումներ','application','#507c92','Հայտերի պատրաստման ռեսուրսներ'],
 ['Քաղաքացիական կրթություն','civic','#8b8055','Քաղաքացիական կրթություն և մասնակցություն']
 ];
 const rooms=Object.freeze(defs.map(([title,template,accent,description],i)=>Object.freeze({id:i+7,floor:2,title,template,accent,description})));
 const get=id=>rooms.find(r=>r.id===id)||null;
 const available=(id,{preview,centerOpen,floorOpen,roomOpen})=>!!get(id)&&preview===true&&centerOpen===true&&floorOpen!==false&&roomOpen!==false;
 root.YOUpper=Object.freeze({rooms,get,available});
})(globalThis);
