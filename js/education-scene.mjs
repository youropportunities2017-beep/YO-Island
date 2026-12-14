// Second-floor reusable room scenes. Keep furniture out of the central walking lane.
export function educationScene(id,catalog){
 const floorNo=typeof catalog.floor==='number'?catalog.floor:2;
 const floorColors={2:'#326c94',3:'#82619a',4:'#a27942',5:'#387e81',6:'#596ca2'};
 const room=catalog.get(id),accent=room?.accent||floorColors[floorNo]||'#326c94',commands=[];
 const box=(...args)=>commands.push({type:'box',args});
 const sign=(label,x,y,z,w,h,rot=0,action=null)=>commands.push({type:'sign',args:[label,x,y,z,w,h,rot],action});
 // Reusable lightweight furniture; all solid pieces stay outside the walking lane.
 const wood='#c5a47d',frame='#40535e',seat='#587b85';
 const desk=(x,z,w=2.5,d=1.6)=>{
  box(x,.72,z,w,.12,d,wood);
  for(const dx of [-1,1])for(const dz of [-1,1])box(x+dx*(w/2-.12),0,z+dz*(d/2-.12),.09,.72,.09,frame);
 };
 const chair=(x,z)=>{
  box(x,.43,z,.64,.13,.64,seat);box(x,.56,z+.29,.64,.51,.10,seat);
  for(const dx of [-1,1])for(const dz of [-1,1])box(x+dx*.24,0,z+dz*.24,.065,.43,.065,frame);
 };
 const monitor=(x,z)=>{
  box(x,.84,z,.30,.06,.25,frame);box(x,.90,z,.08,.25,.08,frame);
  box(x,1.13,z,1.05,.60,.12,'#253c4f');box(x,1.19,z+.065,.91,.48,.018,'#7ea8b8');
  box(x,.84,z+.49,.62,.035,.22,frame);
 };
 const bookcase=(side,z)=>{
  box(side*7.9,0,z,.16,2.72,3.18,wood);
  for(const dz of [-1,1])box(side*7.61,0,z+dz*1.52,.64,2.72,.10,wood);
  for(let j=0;j<5;j++)box(side*7.61,j*.6,z,.64,.08,3.12,wood);
  for(let j=0;j<4;j++)for(let k=0;k<5;k++)box(side*7.61,.08+j*.6,z-1.12+k*.49,.34,.28+(k%3)*.06,.32,['#466f88','#ae8660','#719b89','#8579a2','#b7a76b'][k]);
 };
 if(id===(catalog.hall??7)){
  sign('ՀԱՐԿ '+(typeof catalog.floor==='number'?catalog.floor:2)+' · '+(catalog.title||'Կրթություն և ինքնազարգացում'),0,3.6,-10.7,15,1);
  sign('ՀԱՏԱԿԱԳԻԾ',0,1.8,-10.7,5,.9,0,'youthplan');
  // Flat wayfinding bands do not change the existing collision geometry.
  for(const side of [-1,1]){
   box(side*4.9,.018,0,.18,.025,20.4,accent);
   box(side*8.38,3.86,0,.12,.12,20.3,accent);
  }
  for(const z of [-8,-4,0,4,8])box(0,3.9,z,4.8,.07,.16,'#e7f2f3');
  sign('ՀԱՐԿ '+floorNo+' · '+catalog.doors.length+' ՍՐԱՀ',0,3.48,10.59,5.3,.65,Math.PI,'youthplan');
  for(const d of catalog.doors){
   const x=d.side*8.65;
   const doorAccent=catalog.get(d.id).accent||accent;
   for(const edge of [-1,1])box(d.side*8.45,0,d.z+edge*1.42,.22,3.16,.19,doorAccent);
   box(d.side*8.45,2.98,d.z,.22,.18,3.02,doorAccent);
   box(d.side*7.65,.022,d.z,1.30,.025,2.7,doorAccent);
   box(d.side*8.39,1.18,d.z+.98,.13,.13,.10,'#f4ddad');
   box(x,0,d.z,.17,2.8,2.6,doorAccent);commands[commands.length-1].action='room-enter:'+d.id;
   sign(catalog.get(d.id).title,d.side*8.49,3.35,d.z,3.8,.65,-d.side*Math.PI/2,'room-enter:'+d.id);
   sign('ՄՈՒՏՔ · '+String(catalog.doors.indexOf(d)+1).padStart(2,'0'),d.side*8.34,1.75,d.z,2.4,.55,-d.side*Math.PI/2,'room-enter:'+d.id);
  }
  for(const x of [-1.55,1.55])box(x,0,10.52,.18,3.2,.16,accent);
  box(0,3.03,10.52,3.25,.18,.16,accent);
  box(0,.025,9.35,2.8,.025,1.7,accent);
  box(0,0,10.7,2.8,3,.15,'#7599aa');commands[commands.length-1].action='youthlift';
  sign('ՎԵՐԵԼԱԿ',0,2.15,10.59,2.6,.7,Math.PI,'youthlift');
 }else if(room){
  sign(room.title,0,3.6,-10.7,13,1);
  sign('ՏԵՂԵԿԱՏՎՈՒԹՅՈՒՆ ԵՎ ԾԱՌԱՅՈՒԹՅՈՒՆՆԵՐ',0,2,-10.65,11,.8,0,'educationroom:'+id);
  if(['cinema','music','quiz','conference','stage'].includes(room.layout)){
   const cinema=room.layout==='cinema',music=room.layout==='music';
   const upholstery=cinema?'#683f55':music?'#52728a':accent;
   box(0,0,-8,8,.32,3,accent);
   box(0,.32,-9.44,7.8,.09,.12,wood);
   // Stage furnishings stay behind the existing collision boundary.
   if(cinema){
    box(0,.32,-10.38,8.6,3.05,.13,'#25303e');
    box(0,.62,-10.25,7.8,2.65,.08,'#c4d6dd');
   }else if(music){
    for(const x of [-2.6,2.6]){box(x,.32,-8.9,1.1,1.55,.8,'#283947');box(x,.54,-8.48,.72,.64,.06,'#5a7181');}
    box(0,.32,-8.6,.26,.08,.26,frame);box(0,.4,-8.6,.06,1.18,.06,frame);box(0,1.58,-8.6,.19,.18,.16,'#263947');
   }else{
    box(2.65,.32,-8.8,.8,1.12,.62,wood);box(2.65,1.44,-8.8,1.0,.1,.8,frame);
    box(2.65,1.54,-8.8,.07,.22,.07,frame);
   }
   sign(cinema?'ԴԻՏՄԱՆ ԷԿՐԱՆ':music?'ԵՐԱԺՇՏԱԿԱՆ ԲԵՄ':room.layout==='conference'?'ՀԱՄԱԺՈՂՈՎԻ ԲԵՄ':room.layout==='stage'?'ՆԵՐԿԱՅԱՑՄԱՆ ԲԵՄ':'ՎԻԿՏՈՐԻՆԱ',0,2.6,-10.12,7.2,1.25,0,'educationroom:'+id);
   // Rows of individual seats, with a wide central aisle.
   for(const side of [-1,1])for(const z of [-4,-1,2,5])for(const offset of [0,1]){
    const x=side*(5.25+offset*1.55);
    box(x,0,z,.82,.35,.82,frame);box(x,.35,z,1.12,.18,.9,upholstery);
    box(x,.53,z+.40,1.12,.72,.16,upholstery);
    for(const dx of [-.56,.56]){box(x+dx,.30,z,.11,.42,.70,frame);box(x+dx,.72,z,.16,.10,.68,wood)}
   }
   for(const side of [-1,1]){box(side*4.48,.02,0,.10,.025,11.7,'#d1b990');for(const z of [-6,-2,2,6])box(side*8.40,1.5,z,.12,.46,1.2,'#a9bdc5')}
  }else if(['radio','podcast','media'].includes(room.layout)){
   const studio=room.layout!=='media';
   for(const side of [-1,1])for(const z of [-5,0,5]){
    const x=side*6.4;desk(x,z,2.8,1.9);chair(x,z+1.36);
    monitor(x,z-.45);
    if(studio){
     box(x+.66,.84,z+.08,.28,.06,.26,frame);
     box(x+.66,.90,z+.08,.06,.38,.06,frame);
     box(x+.66,1.28,z+.08,.17,.20,.17,'#344c59');
     box(x-.64,.84,z+.12,.58,.09,.46,'#263947');
     for(let k=0;k<4;k++)box(x-.84+k*.13,.93,z+.12,.05,.025,.14,'#a9bdc5');
    }else{
     box(x+.75,.84,z+.1,.32,.23,.30,frame);box(x+.75,.90,z+.27,.18,.15,.05,'#7397ab');
    }
    for(let j=0;j<3;j++)box(side*8.28,.65+j*.67,z,.14,.55,2.7,j%2?accent:'#667782');
   }
   sign(room.layout==='radio'?'ՌԱԴԻՈ ՍՏՈՒԴԻԱ':room.layout==='podcast'?'ՓՈԴՔԱՍԹ ՍՏՈՒԴԻԱ':'ՄԵԴԻԱ ՍՏՈՒԴԻԱ',0,2.8,-10.55,9,1.1,0,'educationroom:'+id);
  }else if(room.layout==='countries'){
   for(const side of [-1,1])for(const [i,z] of [-6,0,6].entries()){
    box(side*7.4,0,z,1.0,.88,2.7,wood);box(side*7.4,.88,z,1.12,.10,2.82,'#e6ddcd');
    box(side*8.31,0,z,.14,3.0,3.5,accent);
    sign(['ԿՐԹՈՒԹՅՈՒՆ','ՄՇԱԿՈՒՅԹ','ՀԱՄԱԳՈՐԾԱԿՑՈՒԹՅՈՒՆ'][i],side*8.20,2.37,z,3.16,1.4,-side*Math.PI/2,'educationroom:'+id);
    box(side*7.35,.98,z-.60,.34,.26,.60,'#8aaeb3');
    box(side*7.35,.98,z+.6,.42,.035,.72,'#f4f0e7');
   }
  }else if(['office','cowork','grant'].includes(room.layout)){
   for(const side of [-1,1])for(const z of [-5,0,5]){
    desk(side*6.4,z,2.7,1.75);chair(side*6.4,z+1.35);monitor(side*6.4,z-.35);
    if(room.layout==='office')box(side*7.8,0,z,.18,1.7,3.2,'#9bb3b8');
    if(room.layout==='cowork')box(side*6.4,0,z-1.25,.66,.45,.65,'#48636d');
    if(room.layout==='grant')sign('ԴՐԱՄԱՇՆՈՐՀՆԵՐ',side*8.48,2.3,z,3.5,1.2,-side*Math.PI/2,'educationroom:'+id);
   }
  }else if(room.layout==='discussion'){
   for(const side of [-1,1])for(const z of [-5,0,5]){box(side*6.4,0,z,2.8,.72,2.2,accent);box(side*6.4,.72,z,2.9,.12,2.3,'#dfd4bf');for(const offset of [-1.5,1.5])box(side*6.4,0,z+offset,.65,.48,.65,'#597580')}
  }else if(room.layout==='gallery'){
   for(const side of [-1,1])for(const [i,z] of [-6,0,6].entries()){
    if(id===49){
     // Six unassigned exhibition booths; no fictional partner identities.
     box(side*7.25,0,z,1.65,.06,3.8,accent);
     box(side*8.32,.06,z,.15,3.05,3.8,accent);
     for(const dz of [-1.78,1.78])box(side*6.30,.06,z+dz,.14,2.96,.14,frame);
     box(side*7.28,3.02,z,2.08,.14,3.8,accent);
     box(side*7.02,.06,z+.80,1.28,.95,1.25,wood);
     box(side*7.02,1.01,z+.80,1.36,.10,1.33,'#f1e9db');
     sign('ՏԱՂԱՎԱՐ '+String(i+1+(side>0?3:0)).padStart(2,'0'),side*6.18,2.62,z,2.9,.54,-side*Math.PI/2,'educationroom:'+id);
    }else{
     box(side*8.27,.45,z,.12,2.75,3.75,wood);
     sign(id===22?'ՄՇԱԿՈՒԹԱՅԻՆ ԲԱԺԻՆ '+(i+1):'ՑՈՒՑԱԴՐՈՒԹՅՈՒՆ '+(i+1),side*8.18,2.15,z,3.45,1.8,-side*Math.PI/2,'educationroom:'+id);
     box(side*7.25,0,z,1.0,.86,1.55,accent);box(side*7.25,.86,z,1.12,.09,1.67,'#e6ddcd');
     box(side*7.25,.95,z,.45,.35,.65,'#a8bdc0');
    }
   }
  }else if(room.layout==='lounge'){
   for(const side of [-1,1])for(const z of [-5,1,6]){
    const x=side*6.5;
    box(x,0,z,2.7,.25,1.42,frame);
    for(const dz of [-.44,.44])box(x,.25,z+dz,2.33,.20,.85,accent);
    box(side*7.62,.45,z,.36,.74,1.65,accent);
    for(const dz of [-.74,.74])box(x,.45,z+dz,2.55,.27,.18,accent);
    box(side*5.15,0,z,.70,.36,.82,frame);box(side*5.15,.36,z,.88,.10,1.0,wood);
    box(side*7.8,0,z-1.6,.50,.48,.50,'#a78359');
    box(side*7.8,.48,z-1.6,.13,.76,.13,'#597d6a');
    for(const dx of [-.16,.16])box(side*7.8+dx,.84,z-1.6,.30,.35,.30,'#6a9b75');
   }
  }else {
  for(const side of [-1,1]){
   for(const z of [-5,0,5]){
    if(['library','archive'].includes(room.layout)){
     bookcase(side,z);
    }else{
     desk(side*6.2,z,2.65,1.7);chair(side*6.2,z+1.3);
     if(['lab','games','creative'].includes(room.layout))monitor(side*6.2,z-.35);
     else{box(side*6.2,.84,z-.24,.40,.055,.30,'#f3efe3');box(side*6.2+.36,.84,z-.24,.08,.025,.34,accent)}
     if(room.layout==='quiet')box(side*7.5,.84,z,.1,.8,1.6,'#9db8a9');
    }
   }
   sign(['library','archive'].includes(room.layout)?'ՌԵՍՈՒՐՍՆԵՐ':'ՏԵՂԵԿԱՏՎՈՒԹՅՈՒՆ',side*8.47,2.1,-3,3.8,1.2,-side*Math.PI/2,'educationroom:'+id);
  }
  }
  box(0,0,10.7,2.8,3,.15,'#32657a');commands[commands.length-1].action='room-return';
  sign('ԵԼՔ · ՄԻՋԱՆՑՔ',0,2.1,10.58,2.6,.7,Math.PI,'room-return');
 }else throw Error('Unknown education scene');
 return {accent,commands};
}
