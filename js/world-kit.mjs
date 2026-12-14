// Portable declarative room definitions and reusable layout primitives.
export const STUDIO_KEY='yo-world-studio-v1';
export const ROOM_TYPES=[
 {id:0,title:'Ընդունարան',accent:'#235674',services:['guide','lift','floorplan'],terminals:[]},
 {id:1,title:'Կազմակերպությունների տաղավարներ',accent:'#397f78',services:['partners'],terminals:[]},
 {id:2,title:'Հնարավորությունների սրահ',accent:'#325f9a',services:['opportunities','calendar'],terminals:[]},
 {id:3,title:'Քաղաքի քարտեզ',accent:'#637d70',services:['map','transport'],terminals:[]},
 {id:4,title:'Շարժունության կենտրոն',accent:'#326c94',services:['mobility','transport','map','guide'],terminals:[
 {side:-1,z:-4,label:'ՄԵՏՐՈ ԵՎ ԵՐԹՈՒՂԻՆԵՐ',action:'transport'},
 {side:1,z:-4,label:'ԵՐԻՏԱՍԱՐԴԱԿԱՆ ՇԱՐԺՈՒՆՈՒԹՅՈՒՆ',action:'youthroom:4'},
 {side:-1,z:4,label:'ՔԱՂԱՔԻ ՔԱՐՏԵԶ',action:'map'},
 {side:1,z:4,label:'ԹՎԱՅԻՆ ՈՒՂԵՑՈՒՅՑ',action:'roomguide:4'}]},
 {id:5,title:'Կամավորության կենտրոն',accent:'#b47d3c',services:['volunteer','calendar','guide'],terminals:[
 {side:-1,z:-5,label:'ԿԱՄԱՎՈՐԱԿԱՆ ՀՆԱՐԱՎՈՐՈՒԹՅՈՒՆՆԵՐ',action:'youthroom:5'},
 {side:1,z:-5,label:'ԿԱՄԱՎՈՐԱԿԱՆ ԾՐԱԳՐԵՐ',action:'youthroom:5'},
 {side:-1,z:2,label:'ԱՌԱՋԻԿԱ ՎԵՐՋՆԱԺԿԵՏՆԵՐ',action:'youthdeadlines'},
 {side:1,z:2,label:'ԹՎԱՅԻՆ ՈՒՂԵՑՈՒՅՑ',action:'roomguide:5'}]},
 {id:6,title:'Հայտարարությունների սրահ',accent:'#795e91',services:['notices'],terminals:[]}
];
const copy=v=>JSON.parse(JSON.stringify(v));
export function defaults(){return {version:1,rooms:ROOM_TYPES.slice(1).map(r=>({id:r.id,accent:r.accent,terminals:r.terminals.map(t=>({label:t.label}))}))}}
export function validate(input){
 if(!input||input.version!==1||!Array.isArray(input.rooms)||input.rooms.length!==6)throw Error('Invalid studio version or room count');
 const rooms=ROOM_TYPES.slice(1).map(r=>{
  const matches=input.rooms.filter(v=>v&&v.id===r.id);
  if(matches.length!==1)throw Error('Duplicate or missing room '+r.id);
  const v=matches[0];
  if(typeof v.accent!=='string'||!/^#[0-9a-f]{6}$/i.test(v.accent))throw Error('Invalid accent '+r.id);
  if(!Array.isArray(v.terminals)||v.terminals.length!==r.terminals.length)throw Error('Invalid terminal count '+r.id);
  const terminals=v.terminals.map(t=>{if(!t||typeof t.label!=='string'||!t.label.trim()||t.label.length>100)throw Error('Invalid terminal label');return {label:t.label.trim()}});
  return {id:r.id,accent:v.accent,terminals};
 });
 return {version:1,rooms};
}
export function loadStudio(storage,enabled){
 if(!enabled)return defaults();
 try{return validate(JSON.parse(storage.getItem(STUDIO_KEY)))}catch{return defaults()}
}
export function roomSpec(id,config=defaults()){
 const r=ROOM_TYPES.find(v=>v.id===id);if(!r)throw Error('Unknown room');
 const edit=config.rooms.find(v=>v.id===id);
 return {...copy(r),accent:edit?.accent||r.accent,terminals:r.terminals.map((t,i)=>({...t,label:edit?.terminals[i]?.label||t.label}))}
}
export function prefabShell(B,accent){
 B(0,-.2,0,18,.2,22,'#d6e0e3');B(0,4.5,0,18,.2,22,'#e7eef1').userData.ceiling=true;
 B(-9,0,0,.25,4.5,22,'#e6ebed');B(9,0,0,.25,4.5,22,'#e6ebed');B(0,0,-11,18,4.5,.25,accent);B(0,0,11,18,4.5,.25,'#d8e4ea');
 for(const z of [-7,0,7])B(0,4.38,z,9,.08,.25,'#ffffff');
 B(0,.015,6,4,.025,7,accent);
}
export function prefabChair(B,x,z){B(x,0,z,.65,.45,.65,'#344b5d');B(x,.45,z+.28,.65,.6,.12,'#7396a4')}
export function prefabTerminal(B,sign,g,{side,z,label,action,accent}){
 B(side*8.72,.52,z,.24,2.65,3.9,accent);B(side*8.58,.7,z,.12,2.24,3.55,'#173746');
 sign(label,side*8.45,2.05,z,3.25,1.48,-side*Math.PI/2);
 const screen=g.children[g.children.length-1];screen.userData.action=action;return screen;
}
export function buildingPlan(floors,rooms,style){
 if(!Number.isInteger(floors)||floors<1||floors>12||!Number.isInteger(rooms)||rooms<1||rooms>12||!['modern','eco','futuristic'].includes(style))throw Error('Invalid building plan');
 return {version:1,kind:'planning-only',style,floors:Array.from({length:floors},(_,i)=>({floor:i+1,rooms:Array.from({length:rooms},(_,j)=>({id:'f'+(i+1)+'-r'+(j+1),template:'generic',side:j%2===0?'left':'right',row:Math.floor(j/2),status:'planned'}))}))};
}
