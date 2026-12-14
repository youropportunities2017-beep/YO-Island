// Garden upgrades use existing park furniture positions and planting islands.
export function landscapePlan(){
 const boxes=[],flowers=[];
 const box=(...args)=>boxes.push(args);
 for(const x of [-21,21])for(const z of [12,25]){
  for(const dx of [-1,1])box(x+dx,0,z,.22,.45,.74,'#546566');
  for(const dz of [-.32,0,.32])box(x,.45,z+dz,3,.12,.29,'#b08a60');
  for(const dx of [-1,1])box(x+dx,.57,z+.38,.12,.60,.13,'#546566');
  for(const y of [.76,1.02])box(x,y,z+.38,3,.20,.12,'#b08a60');
 }
 for(const x of [-20,20])for(const z of [-6,29]){
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   flowers.push([x+1.35*Math.cos(a),.70,z+1.35*Math.sin(a),.19,['#e7adba','#e8ca83','#f2e5d2'][i%3]]);
  }
 }
 // Flush markings for flexible open-air activities, not a booked event venue.
 for(const side of [-1,1])for(let i=0;i<4;i++)box(side*(7.5+i*.7),.19,26,.13,.025,3.2,'#d6c9aa');
 return {boxes,flowers};
}
