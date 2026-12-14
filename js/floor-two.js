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

 // Unified registry: preserve second-floor IDs and add floor three.
(function(root){
 const two=root.YOFloorTwo;
 const names=['Վիկտորինա','Գործընկերների խաղեր','Կինոթատրոն','Երաժշտություն','Հանգիստ','Մշակույթ','Ստեղծագործություն','Ցուցահանդեսներ'];
 const layouts=['quiz','games','cinema','music','lounge','gallery','creative','gallery'];
 const colors=['#447fa0','#7568a0','#404e76','#9a647f','#548b78','#ac8058','#52839b','#8e785a'];
 const descriptions=['Կրթական վիկտորինաների նախատեսվող տարածք։','Գործընկերների խաղերի նախատեսվող տարածք։','Ֆիլմերի և դիտումների նախատեսվող սրահ։','Երաժշտական միջոցառումների նախատեսվող տարածք։','Հանգստի և ազատ ժամանակի տարածք։','Մշակութային նախաձեռնությունների տարածք։','Ստեղծագործական աշխատանքի տարածք։','Թեմատիկ ցուցահանդեսների տարածք։'];
 const rooms=Object.freeze(names.map((title,i)=>Object.freeze({id:17+i,title,layout:layouts[i],accent:colors[i],description:descriptions[i]})));
 const doors=Object.freeze(rooms.map((r,i)=>Object.freeze({id:r.id,side:i<4?-1:1,z:[7,2,-3,-8][i%4]})));
 const eventNames=['Նախաձեռնություններ','Նախագծեր','Համաժողով','Դասընթաց','Քննարկում','Ներկայացում','Մրցույթ','Ամրագրում'];
 const eventLayouts=['creative','consult','conference','study','discussion','stage','quiz','consult'];
 const eventColors=['#4a8b83','#487b99','#655e91','#527e9e','#8b795d','#7d5c91','#a27e47','#558478'];
 const eventRooms=Object.freeze(eventNames.map((title,i)=>Object.freeze({id:26+i,title,layout:eventLayouts[i],accent:eventColors[i],description:title+' · նախատեսվող երիտասարդական ծառայությունների տարածք։'})));
 const eventDoors=Object.freeze(eventRooms.map((r,i)=>Object.freeze({id:r.id,side:i<4?-1:1,z:[7,2,-3,-8][i%4]})));
 const sectorNames=['Համագործակցության կենտրոն','Գրասենյակներ','Coworking','Դրամաշնորհներ','Մասնագիտական գրադարան','Գործընկերություն','Գործիքներ','Արխիվ'];
 const sectorLayouts=['discussion','office','cowork','grant','library','discussion','lab','archive'];
 const sectorColors=['#387e81','#527b93','#547b68','#a58149','#8b745b','#687b9e','#486b90','#77738a'];
 const sectorDescriptions=['Երիտասարդական կազմակերպությունների համագործակցության տարածք։','Կազմակերպությունների համար նախատեսվող աշխատանքային գրասենյակներ։','Համատեղ աշխատանքի և նախագծերի մշակման տարածք։','Երիտասարդական դրամաշնորհների և ֆինանսավորման տեղեկատվական տարածք։','Երիտասարդական աշխատանքի մասնագիտական ռեսուրսների տարածք։','Գործընկերային նախաձեռնությունների և կապերի տարածք։','Երիտասարդական աշխատողների թվային գործիքների տարածք։','Երիտասարդական ոլորտի նյութերի և ծրագրերի արխիվի տարածք։'];
 const sectorRooms=Object.freeze(sectorNames.map((title,i)=>Object.freeze({id:35+i,title,layout:sectorLayouts[i],accent:sectorColors[i],description:sectorDescriptions[i]})));
 const sectorDoors=Object.freeze(sectorRooms.map((r,i)=>Object.freeze({id:r.id,side:i<4?-1:1,z:[7,2,-3,-8][i%4]})));
 const mediaNames=['Ռադիո','Փոդքասթ','Մեդիա','Միջազգային համագործակցություն','Երկրներ','EXPO'];
 const mediaLayouts=['radio','podcast','media','discussion','countries','gallery'];
 const mediaColors=['#496a9b','#906c86','#477d94','#43847b','#9e8155','#627b97'];
 const mediaDescriptions=['Երիտասարդական ռադիոյի նախատեսվող ստուդիա։','Հարցազրույցների և փոդքասթների նախատեսվող ստուդիա։','Երիտասարդական մեդիա բովանդակության ստեղծման տարածք։','Միջազգային երիտասարդական համագործակցության տարածք։','Երկրների և մշակույթների մասին տեղեկատվական տարածք։','Միջազգային կազմակերպությունների և նախաձեռնությունների ցուցահանդեսային տարածք։'];
 const mediaRooms=Object.freeze(mediaNames.map((title,i)=>Object.freeze({id:44+i,title,layout:mediaLayouts[i],accent:mediaColors[i],description:mediaDescriptions[i]})));
 const mediaDoors=Object.freeze(mediaRooms.map((r,i)=>Object.freeze({id:r.id,side:i<3?-1:1,z:[7,0,-7][i%3]})));
 const floors=Object.freeze([Object.freeze({floor:2,hall:7,title:'Կրթություն և ինքնազարգացում',rooms:two.rooms,doors:two.doors,get:two.get}),Object.freeze({floor:3,hall:16,title:'Ժամանց և մշակույթ',rooms,doors,get:id=>rooms.find(r=>r.id===id)}),Object.freeze({floor:4,hall:25,title:'Նախաձեռնություններ և միջոցառումներ',rooms:eventRooms,doors:eventDoors,get:id=>eventRooms.find(r=>r.id===id)}),Object.freeze({floor:5,hall:34,title:'Երիտասարդական ոլորտի զարգացում',rooms:sectorRooms,doors:sectorDoors,get:id=>sectorRooms.find(r=>r.id===id)}),Object.freeze({floor:6,hall:43,title:'Մեդիա և միջազգային համագործակցություն',rooms:mediaRooms,doors:mediaDoors,get:id=>mediaRooms.find(r=>r.id===id)})]);
 const byFloor=n=>floors.find(f=>f.floor===n);
 const byRoom=id=>floors.find(f=>f.hall===id||f.rooms.some(r=>r.id===id));
 const get=id=>byRoom(id)?.get(id);
 const name=id=>get(id)?.title||(byRoom(id)?byRoom(id).title+' · միջանցք':undefined);
 root.YOUpperFloors=Object.freeze({floors,byFloor,byRoom,get,name});
})(globalThis);
