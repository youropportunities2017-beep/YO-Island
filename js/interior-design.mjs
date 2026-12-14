// Shared interior design vocabulary. Decorative layers do not change room geometry,
// movement limits, service permissions or existing interactive surfaces.
const palettes={
 1:{trim:'#397f78',light:'#cbf8e9',wood:'#bca080',theme:'exhibition'},
 2:{trim:'#325f9a',light:'#bde9ff',wood:'#bdad96',theme:'orbital'},
 3:{trim:'#637d70',light:'#d6f4cb',wood:'#bba68b',theme:'map'},
 4:{trim:'#326c94',light:'#bceeff',wood:'#b5a18a',theme:'mobility'},
 5:{trim:'#b47d3c',light:'#fff0c7',wood:'#c8a77c',theme:'volunteer'},
 6:{trim:'#795e91',light:'#e8d7ff',wood:'#bdad9b',theme:'media'}
};
export function interiorDetails(id,accent){
 const p=palettes[id];if(!p)return [];
 const items=[],box=(...args)=>items.push({type:'box',args}),ring=(...args)=>items.push({type:'ring',args});
 const trim=accent||p.trim;
 // Perimeter finishes and overhead architectural lighting.
 for(const side of [-1,1]){
  box(side*8.82,4.06,0,.11,.14,21,trim);
  box(side*8.72,4.01,0,.06,.06,20.8,p.light);
  box(side*8.85,.05,0,.08,.1,21,p.wood);
  for(const z of [-9,9]){box(side*8.84,.2,z,.08,3.55,.45,p.wood);box(side*8.77,.3,z,.05,3.35,.045,trim)}
  // Slim rear wall fins outside central displays.
  for(const x of [7.4,7.7,8])box(side*x,.25,-10.82,.09,3.7,.06,p.wood);
 }
 // Rear fascia above all existing signs; clear entrance and return door.
 box(0,4.12,-10.8,16.7,.12,.1,trim);
 box(0,4.08,-10.73,15.6,.045,.04,p.light);
 box(0,4.1,10.78,16.6,.12,.08,trim);
 for(const z of [-7,0,7]){
  box(0,4.32,z,9.4,.055,.55,trim);
  box(0,4.28,z,8.6,.04,.22,p.light);
 }
 // Individually styled overhead elements, avoiding furniture and walking lanes.
 if(id===1){for(const side of [-1,1])for(const z of [-6,-1,4])box(side*6.35,4.25,z,3.1,.055,2.8,p.light)}
 if(id===2){ring(0,4.25,-1,2.9,.045,p.light);ring(0,4.2,-1,2.55,.055,trim)}
 if(id===3){ring(0,4.25,-5,3.2,.055,p.light);ring(0,4.18,-5,2.85,.05,trim)}
 if(id===4){for(const side of [-1,1])box(side*2.8,4.25,0,.14,.055,17,p.light)}
 if(id===5){for(const z of [-5,2])for(const side of [-1,1])box(side*5.7,4.23,z,3.2,.07,2.1,p.light)}
 if(id===6){for(const side of [-1,1])for(const z of [-5,0,5])box(side*6,4.22,z,3.5,.07,1.7,p.light)}
 // Fine floor inlays at the entry: negligible height, noninteractive.
 for(const side of [-1,1])box(side*2.1,.016,6,.045,.009,7,p.wood);
 return items;
}
export function applyInteriorDetails(id,accent,adapter){
 for(const cmd of interiorDetails(id,accent))adapter[cmd.type](...cmd.args);
}
