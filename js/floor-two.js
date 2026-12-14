// Second floor: reusable learning-space catalog; the corridor is ID 7.
(function(root){
 const titles=['Ուսումնական սրահ','Լուռ սրահ','Գրադարան','Լեզուներ','Թվային հմտություններ','Կարիերա','Հայտադիմումներ','Քաղաքացիական կրթություն'];
 const descriptions=['Ուսումնական նյութեր և կրթական հնարավորություններ։','Անհատական ուսման և կենտրոնացման տարածք։','Կրթական ռեսուրսների և ընթերցանության տարածք։','Լեզուների ուսուցման հնարավորությունների տարածք։','Թվային հմտությունների զարգացման տարածք։','Կարիերայի և մասնագիտական զարգացման տարածք։','Ծրագրերի հայտադիմումների պատրաստման տարածք։','Քաղաքացիական կրթության և մասնակցության տարածք։'];
 const accents=['#326c94','#658a79','#a78359','#5077a4','#5362a0','#427f83','#92764d','#597d6a'];
 const rooms=Object.freeze(titles.map((title,i)=>Object.freeze({id:i+8,title,description:descriptions[i],accent:accents[i],layout:['study','quiet','library','study','lab','consult','consult','study'][i]})));
 const get=id=>rooms.find(r=>r.id===id);
 const floor=id=>Number.isInteger(id)&&id>=0&&id<=15?(id>=7?2:1):0;
 const name=id=>id===7?'Կրթություն և ինքնազարգացում · միջանցք':get(id)?.title;
 const doors=Object.freeze(rooms.map((r,i)=>Object.freeze({id:r.id,side:i<4?-1:1,z:[7,2,-3,-8][i%4]})));
 root.YOFloorTwo=Object.freeze({rooms,get,floor,name,doors});
})(globalThis);
