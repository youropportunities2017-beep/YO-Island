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
   box(0,0,-8,8,.32,3,accent);
   sign(room.layout==='cinema'?'ԴԻՏՄԱՆ ԷԿՐԱՆ':room.layout==='music'?'ԵՐԱԺՇՏԱԿԱՆ ԲԵՄ':room.layout==='conference'?'ՀԱՄԱԺՈՂՈՎԻ ԲԵՄ':room.layout==='stage'?'ՆԵՐԿԱՅԱՑՄԱՆ ԲԵՄ':'ՎԻԿՏՈՐԻՆԱ',0,2.6,-10.6,9,1.8,0,'educationroom:'+id);
   for(const side of [-1,1])for(const z of [-4,0,4]){box(side*5.8,0,z,2.1,.48,1.1,accent);box(side*5.8,.48,z+.45,2.1,.7,.15,accent)}
   }else if(['radio','podcast','media'].includes(room.layout)){
   for(const side of [-1,1])for(const z of [-5,0,5]){
    box(side*6.4,0,z,2.8,.75,1.8,accent);box(side*6.4,.75,z,2.9,.12,1.9,'#d1c5b4');
    box(side*6.4,0,z+1.3,.65,.45,.65,'#536d7b');
    if(room.layout==='media'){box(side*6.4,.87,z-.5,1.4,.72,.12,'#1c344b');box(side*6.4,.87,z+.3,1.25,.08,.42,'#263d50')}
    else{box(side*6.4,.87,z-.25,.16,.08,.16,'#192f3e');box(side*6.4,.95,z-.25,.07,.38,.07,'#647d83');box(side*6.4,1.33,z-.25,.16,.2,.16,'#344c59');box(side*7.9,0,z,.12,2.9,2.7,'#697e8a')}
   }
   sign(room.layout==='radio'?'ՌԱԴԻՈ ՍՏՈՒԴԻԱ':room.layout==='podcast'?'ՓՈԴՔԱՍԹ ՍՏՈՒԴԻԱ':'ՄԵԴԻԱ ՍՏՈՒԴԻԱ',0,2.8,-10.55,9,1.1,0,'educationroom:'+id);
  }else if(room.layout==='countries'){
   for(const side of [-1,1])for(const z of [-6,0,6]){
    box(side*7.4,0,z,1.0,.9,2.7,accent);sign('ԵՐԿՐՆԵՐ ԵՎ ՄՇԱԿՈՒՅԹՆԵՐ',side*8.45,2.2,z,3.5,1.35,-side*Math.PI/2,'educationroom:'+id)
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
   for(const side of [-1,1])for(const z of [-6,0,6]){box(side*7.3,0,z,1.1,.9,2.4,accent);sign('ՑՈՒՑԱԴՐՈՒԹՅՈՒՆ',side*8.48,2.25,z,3.5,1.6,-side*Math.PI/2,'educationroom:'+id)}
  }else if(room.layout==='lounge'){
   for(const side of [-1,1])for(const z of [-5,1,6]){box(side*6.4,0,z,2.8,.45,1.4,accent);box(side*7.55,.45,z,.35,.75,1.4,accent);box(side*5.2,0,z,.8,.45,.8,'#d5c6ac')}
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
