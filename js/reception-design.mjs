// Reception visual upgrade: decorative elements stay within existing footprints,
// against perimeter walls or above walking clearance.
export function receptionDetails(){
 const items=[];
 const box=(...args)=>items.push({type:'box',args});
 const ring=(...args)=>items.push({type:'ring',args});
 for(const side of [-1,1]){
  // Wall-mounted timber accents between the existing door bays.
  for(const z of [-10.5,-3.5,3.5,10.5]){
   box(side*11.7,0.15,z,.13,3.9,1.8,'#c9ac87');
   for(let j=-3;j<=3;j++)box(side*11.6,.25,z+j*.22,.08,3.6,.055,'#896e50');
   box(side*11.52,3.95,z,.12,.08,1.65,'#c6f2e9');
  }
  // Perimeter planter accents on the existing planter footprint.
  for(const z of [-4,3]){
   box(side*7.6,.03,z,.81,.13,.81,'#376966');
   box(side*7.6,.52,z,.83,.065,.83,'#c5a477');
  }
  // Floating wayfinding strips, above all doors.
  box(side*11.2,4.55,0,.18,.12,24,'#365f6e');
  box(side*11.05,4.53,0,.07,.055,23.6,'#a6e9d9');
  // Reception desk detailing within the existing desk volume.
  box(side*2.4,.2,-7.285,.12,.76,.07,'#bfa078');
 }
 // Layered ceiling feature with light bands. No walkable obstruction.
 ring(0,5.35,-1,4.6,.085,'#bfa078');
 ring(0,5.25,-1,4.38,.045,'#d8fff5');
 ring(0,5.35,-1,3.4,.06,'#427d87');
 // Low-profile entrance floor inlays (not collision objects).
 box(0,.018,3,4.8,.012,.09,'#bfa078');
 box(0,.018,-4.5,4.8,.012,.09,'#bfa078');
 return items;
}
export function applyReceptionDetails(adapter){
 for(const item of receptionDetails())adapter[item.type](...item.args);
}
