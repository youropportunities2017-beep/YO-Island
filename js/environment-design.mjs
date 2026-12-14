// Lightweight exterior improvements, relative to the existing tower footprint.
// No change to city map, collision coordinates or entrance placement.
export function towerExterior(b){
 if(!b||![b.x,b.z,b.w,b.d,b.h].every(Number.isFinite)||b.w<8||b.d<8||b.h<24)return [];
 const {x,z,w,d,h}=b,f=z+d/2,parts=[];
 const box=(...args)=>parts.push(args);
 // Inlaid approach, below the walking surface clearance threshold.
 box(x,.20,f+3.5,w*.52,.035,6,'#c6d4d5');
 for(const side of [-1,1]){
  box(x+side*w*.27,.23,f+3.5,.12,.025,6,'#5895a4');
  // Facade-mounted fins and canopy trim, clear of the entrance.
  box(x+side*w*.46,7,f+.10,.14,h-10,.16,'#c3dadd');
  box(x+side*w*.34,5.93,f+1.9,.13,.12,3.8,'#719ca9');
  for(let j=0;j<6;j++)box(x+side*w*.43,8+j*(h-13)/6,f+.19,w*.08,.14,.20,'#a4d7e0');
 }
 box(x,5.93,f+3.78,w*.69,.13,.12,'#c8e0e2');
 return parts;
}
export function plazaInlays(){
 const a=[];
 for(const side of [-1,1]){
  // Flush decorative planting-zone borders and promenade paving.
  for(const z of [15,21,27,33,39])a.push([side*6.1,.19,z,.22,.035,2.2,'#779d85']);
  for(const z of [12,18,24,30,36])a.push([side*3.65,.19,z,.18,.035,1.15,'#d8c9aa']);
 }
 return a;
}
