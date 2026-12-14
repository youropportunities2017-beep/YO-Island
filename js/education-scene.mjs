// Second-floor reusable room scenes. Keep furniture out of the central walking lane.
export function educationScene(id,catalog){
 const room=catalog.get(id),accent=room?.accent||'#326c94',commands=[];
 const box=(...args)=>commands.push({type:'box',args});
 const sign=(label,x,y,z,w,h,rot=0,action=null)=>commands.push({type:'sign',args:[label,x,y,z,w,h,rot],action});
 if(id===7){
  sign('ՀԱՐԿ 2 · ԿՐԹՈՒԹՅՈՒՆ ԵՎ ԻՆՔՆԱԶԱՐԳԱՑՈՒՄ',0,3.6,-10.7,15,1);
  sign('ՀԱՏԱԿԱԳԻԾ',0,1.8,-10.7,5,.9,0,'youthplan');
  for(const d of catalog.doors){
   const x=d.side*8.65;
   box(x,0,d.z,.17,2.8,2.6,'#8dbac6');commands[commands.length-1].action='room-enter:'+d.id;
   sign(catalog.get(d.id).title,d.side*8.49,3.35,d.z,3.8,.65,-d.side*Math.PI/2,'room-enter:'+d.id);
   sign('ՄՈՒՏՔ',d.side*8.48,1.45,d.z,1.8,.55,-d.side*Math.PI/2,'room-enter:'+d.id);
  }
  box(0,0,10.7,2.8,3,.15,'#7599aa');commands[commands.length-1].action='youthlift';
  sign('ՎԵՐԵԼԱԿ · ՀԱՐԿ 1',0,2.15,10.59,2.6,.7,Math.PI,'youthlift');
 }else if(room){
  sign(room.title,0,3.6,-10.7,13,1);
  sign('ՏԵՂԵԿԱՏՎՈՒԹՅՈՒՆ ԵՎ ԾԱՌԱՅՈՒԹՅՈՒՆՆԵՐ',0,2,-10.65,11,.8,0,'educationroom:'+id);
  for(const side of [-1,1]){
   for(const z of [-5,0,5]){
    if(room.layout==='library'){
     box(side*7.6,0,z,.65,2.7,3.2,accent);
     for(let j=0;j<4;j++){box(side*7.2,.2+j*.6,z,.32,.07,3.1,'#cbb393');for(let k=0;k<6;k++)box(side*7.1,.3+j*.6,z-1.15+k*.45,.2,.34,.25,['#466f88','#ae8660','#719b89'][k%3])}
    }else{
     box(side*6.2,0,z,2.5,.72,1.6,accent);
     box(side*6.2,.72,z,2.65,.12,1.7,'#dfd4bf');
     box(side*6.2,0,z+1.25,.66,.45,.65,'#597580');
     box(side*6.2,.45,z+1.51,.66,.53,.12,'#597580');
     if(room.layout==='lab')box(side*6.2,.84,z-.35,1.05,.65,.12,'#213d53');
     if(room.layout==='quiet')box(side*7.5,.84,z,.1,.8,1.6,'#9db8a9');
    }
   }
   sign(room.layout==='library'?'ՌԵՍՈՒՐՍՆԵՐ':'ՏԵՂԵԿԱՏՎՈՒԹՅՈՒՆ',side*8.47,2.1,-3,3.8,1.2,-side*Math.PI/2,'educationroom:'+id);
  }
  box(0,0,10.7,2.8,3,.15,'#32657a');commands[commands.length-1].action='room-return';
  sign('ԵԼՔ · ՄԻՋԱՆՑՔ',0,2.1,10.58,2.6,.7,Math.PI,'room-return');
 }else throw Error('Unknown education scene');
 return {accent,commands};
}
