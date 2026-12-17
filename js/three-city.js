import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {placeRoomAsset} from './room-assets.js';
import {createOptimizer} from './auto-optimizer.mjs?v=269';
import {roomBlueprint,assembleScene} from './scene-builder.mjs';
import {applyReceptionDetails} from './reception-design.mjs';
import {applyInteriorDetails} from './interior-design.mjs';
import {educationScene} from './education-scene.mjs?v=interior4';
import {lightingProfile,surfaceProfile} from './interior-lighting.mjs?v=1';
import {towerExterior,plazaInlays} from './environment-design.mjs?v=1';
import {landscapePlan} from './landscape-design.mjs?v=1';
const optimizer=createOptimizer({mode:window.YOAdaptive.initial(localStorage,location.search).quality,deviceRatio:window.devicePixelRatio||1,memory:navigator.deviceMemory||0,cores:navigator.hardwareConcurrency||0});
let renderSize={w:0,h:0,ratio:0};
import {loadStudio,roomSpec,prefabShell,prefabChair,prefabTerminal} from './world-kit.mjs';
const studioConfig=loadStudio({getItem:key=>localStorage.getItem(key)},new URLSearchParams(location.search).get('studio')==='1');
let renderer,scene,view,world,sun,ambient,sea,beacon,vehicles=new Map(),signature='';
let webglFailed=false;
let seasonalLand=null, seasonalTrees=[], seasonalLeaves=null;
let latestScreens=[],latestLabels=[];
let mapDistrictMeshes=new Map(),mapRoomStatus=null,mapModel=null,mapModelKey='',mapVehicles=new Map();
let boothPosterScreens=[],boothPosterLabels=[];let boothBrandMeshes=[],boothLogoMeshes=[],boothLogoKeys=[];let boothScreens=[],boothLabels=[],boothStatus=[],topicScreens=[],topicLabels=[];
let lobbyDoors=[],lobbyScreen=null,lobbyMessage='';
let rainLines=null, youthInterior=null, youthRooms=new Map();
let precipitation=null, weatherGeometry=null, avatar=null;
let harborFlame=null, harborGlow=null, waterTime={value:0};
let parkFountain=null, towerClock=null, towerScreen=null, towerScreenText='', nightLights=[];
let smartBoards=[];
let eventDecor=null;
const materials=new Map(), cube=new THREE.BoxGeometry(1,1,1);
function mat(color,metal=0,rough=.8){let k=[color,metal,rough].join();if(!materials.has(k))materials.set(k,new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough}));return materials.get(k)}
function mesh(geo,m,x,y,z,parent=world){let o=new THREE.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o}
function box(x,y,z,w,h,d,c,parent=world,metal=0){let o=mesh(cube,mat(c,metal,metal?.25:.8),x,y+h/2,z,parent);o.scale.set(w,h,d);return o}
function cylinder(x,y,z,r,h,c,parent=world){return mesh(new THREE.CylinderGeometry(r,r,h,32),mat(c),x,y+h/2,z,parent)}
function sphere(x,y,z,r,c,parent=world){return mesh(new THREE.SphereGeometry(r,12,8),mat(c),x,y,z,parent)}
function road(a,b,w){let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(!l)return;let x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;let o=box(x,.02,z,w+.9,.09,l,'#ddd9cc');o.rotation.y=Math.atan2(dx,dz);o=box(x,.12,z,w,.035,l,'#596773');o.rotation.y=Math.atan2(dx,dz);for(let j=4;j<l;j+=9){let q=j/l;let p=box(a[0]+dx*q,.16,a[1]+dz*q,.12,.02,3,'#e8d9ad');p.rotation.y=o.rotation.y}}
function signSurface(text,x,y,z,w,h,bg='#092e4c',fg='#e8f6ff'){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const g=canvas.getContext('2d');
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.MeshBasicMaterial({map:texture});mesh(new THREE.PlaneGeometry(w,h),m,x,y,z);
 function draw(value){g.fillStyle=bg;g.fillRect(0,0,1024,256);g.strokeStyle='#79c8d4';g.lineWidth=5;g.strokeRect(10,10,1004,236);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='bold 62px system-ui';g.fillText(String(value).slice(0,100),512,128,960);texture.needsUpdate=true}
 draw(text);return draw
}
function youthTower(b){
 const {x,z,w,d,h}=b, f=z+d/2;
 const blue='#16496c',glass='#377f9c',silver='#c5dde0';
 box(x,0,z,w+.6,.45,d+.6,'#c9d4d3');
 box(x,.45,z,w,7,d,blue,world,.25);
 // Curved central shaft, flanked by vertical structural fins.
 let shaft=mesh(new THREE.CylinderGeometry(w*.39,w*.45,h-8,12),mat(glass,.55,.22),x,(h+8)/2,z);shaft.scale.z=d/w*.9;
 for(let side of [-1,1]){
  box(x+side*w*.39,7,z,w*.16,h-9,d*.66,blue,world,.3);
  box(x+side*w*.47,2,z,.35,h-3,d*.68,silver,world,.4);
  box(x+side*w*.34,7,f-1,.25,h-8,.28,'#9de4ef');
 }
 for(let floor=1;floor<=6;floor++){
  let y=7+floor*(h-10)/6;
  let band=mesh(new THREE.CylinderGeometry(w*.43,w*.43,.25,12),mat(silver,.4),x,y,z);band.scale.z=d/w*.93;
  for(let j=0;j<9;j++){let a=j*Math.PI*2/9;let pane=box(x+Math.sin(a)*w*.40,y-4,z+Math.cos(a)*d*.37,.18,3.3,.3,'#b1dae3',world,.25);pane.rotation.y=a}
 }
 box(x,1,f+.06,w*.42,4.5,.22,'#8acbd8',world,.5);
 for(let j=-1;j<=1;j++)box(x+j*w*.14,1,f+.22,.16,4.5,.2,'#d4e7e8');
 box(x,5.5,f+1.9,w*.7,.42,3.8,silver,world,.35);
 for(let side of [-1,1])box(x+side*w*.31,.4,f+2.9,.28,5.2,.28,'#b9d0d5');
 for(const part of towerExterior(b))box(...part);
 signSurface('YO YOUTH CENTER',x,6.55,f+3.95,w*.7,1.5);world.children[world.children.length-1].userData.action='world:center';
 towerScreen=signSurface('Բարի գալուստ YO Island',x,10.0,f+.28,w*.72,3.5);towerScreenText='';world.children[world.children.length-1].userData.action='board:news';
 for(const [id,dx,label] of [['deadlines',-7,'Թեժ վերջնաժամկետներ'],['events',7,'Առաջիկա միջոցառումներ']]){
  const draw=signSurface(label,x+dx,3.2,f+.85,5.5,1.1,'#153e54');
  world.children[world.children.length-1].userData.action='board:'+id;smartBoards.push({id,draw,last:label})
 }
 const logo=new THREE.TextureLoader().load('assets/yo-logo.webp');logo.colorSpace=THREE.SRGBColorSpace;
 mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({map:logo,transparent:true}),x,14,f+.3);
 const clockGroup=new THREE.Group();clockGroup.position.set(x,19,f+.4);world.add(clockGroup);
 mesh(new THREE.CircleGeometry(2.7,48),new THREE.MeshBasicMaterial({color:'#f1f0df'}),0,0,0,clockGroup);
 let rim=mesh(new THREE.TorusGeometry(2.7,.10,8,48),mat('#d2ad54'),0,0,.06,clockGroup);
 for(let j=0;j<12;j++){let a=j*Math.PI/6;let tick=box(Math.sin(a)*2.35,Math.cos(a)*2.35-.16,.07,.12,.32,.08,'#163a54',clockGroup);tick.rotation.z=-a}
 let hour=new THREE.Group(),minute=new THREE.Group();clockGroup.add(hour,minute);
 box(0,0,.15,.16,1.3,.07,'#163a54',hour);box(0,0,.25,.12,2,.07,'#163a54',minute);towerClock={hour,minute};
 let deck=mesh(new THREE.CylinderGeometry(w*.49,w*.4,1.2,12),mat(silver,.4),x,h-.4,z);deck.scale.z=d/w;
 let rail=mesh(new THREE.TorusGeometry(w*.45,.12,8,48),mat('#b6e4e9'),x,h+.6,z);rail.rotation.x=Math.PI/2;rail.scale.y=d/w;
 cylinder(x,h,z,1,5,'#b5c8cd');
 beacon=sphere(x,h+7,z,2.3,'#67d6ff');let ring=mesh(new THREE.TorusGeometry(3.8,.13,8,48),mat('#a9e5ff',.4),x,h+7,z);ring.rotation.x=Math.PI/3;beacon.userData.ring=ring;
}
function facadeGlow(x,y,z,w,h,d,color){
 const m=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.15});nightLights.push(m);
 const o=mesh(cube,m,x,y+h/2,z);o.scale.set(w,h,d);return o
}
function administrativeCenter(b){
 const {x,z,w,d,h}=b,f=z+d/2,blue='#285b76',silver='#c6d9dc';
 box(x,0,z,w+.6,.45,d+.6,'#c7d0c9');
 box(x,.45,z,w,4.5,d,blue,world,.25);
 for(let j=0;j<5;j++){
  let y=4.95+j*3.7,ww=w-j*.85,dd=d-j*.65;
  box(x,y,z,ww,3.4,dd,'#377e98',world,.45);
  box(x,y+3.4,z,ww+.5,.3,dd+.5,silver,world,.25);
  for(let k=0;k<7;k++)for(let side of [-1,1]){
   let xx=x-ww*.42+k*ww*.14;
   box(xx,y+.4,z+side*(dd/2+.04),ww*.105,2.6,.12,'#99c6d4',world,.3);
   box(xx,y+.2,z+side*(dd/2+.11),.13,3.05,.14,'#d3e5e5');
  }
 }
 for(let side of [-1,1]){
  box(x+side*w*.43,.45,z, .4,21,d*.8,silver,world,.3);
  facadeGlow(x+side*w*.43,1,f+.12,.13,3.3,.12,'#78c9dc');
 }
 box(x,.45,f+.08,w*.38,3.8,.18,'#83c5d4',world,.3);
 box(x,4.3,f+.8,w*.55,.35,1.6,silver);
 signSurface('YO ADMIN & SERVICES',x,5.4,f+.23,w*.76,1.6);world.children[world.children.length-1].userData.action='world:services';
 box(x,23.4,z,w*.65,.3,d*.65,'#699365');
 box(x,23.7,z,w*.37,1.1,d*.35,'#39738a',world,.3);
}
function expoCenter(b){
 const {x,z,w,d,h}=b,f=z+d/2;
 box(x,0,z,w+.5,.4,d+.5,'#d2d4c8');
 box(x,.4,z,w,7.5,d,'#638d9c',world,.25);
 // Five sculptural roof segments over the exhibition hall.
 for(let j=0;j<5;j++){
  let xx=x-w*.4+j*w*.2;
  let arch=mesh(new THREE.CylinderGeometry(w*.113,w*.113,d,20,1,false,0,Math.PI),mat('#d0e1df',.3,.38),xx,8,z);
  arch.rotation.x=Math.PI/2;arch.rotation.z=-Math.PI/2;
  // The repeated vaults are supported by visible facade mullions.
  box(xx,0,f+.08,.23,8,.22,'#d1dfe0');
  box(xx,1,f+.04,w*.16,4.8,.1,'#74b2c7',world,.3);
  facadeGlow(xx,6.5,f+.2,w*.14,.12,.1,'#7bdbdf');
 }
 box(x,7.5,f+.45,w+.3,.35,1.3,'#d8e3e1');
 box(x,.4,f+.12,w*.33,4.8,.2,'#a6d6df',world,.25);
 signSurface('YO EXPO',x,6.1,f+.25,w*.5,1.8);world.children[world.children.length-1].userData.action='world:expo';
 for(let side of [-1,1])box(x+side*w*.39,.4,z,1.1,8,d,'#b9d3d5');
}
function stoneLighthouse(b){
 const {x,z,w,d,h}=b;
 cylinder(x,0,z,5.2,.7,'#b5aa94');
 mesh(new THREE.CylinderGeometry(2.4,4.3,h,24),mat('#b5a48a'),x,h/2+.7,z);
 for(let y=2;y<h;y+=2.1){let rad=4.3-(y/h)*1.9;let ring=mesh(new THREE.TorusGeometry(rad,.075,5,32),mat('#91836e'),x,y,z);ring.rotation.x=Math.PI/2}
 cylinder(x,h+.7,z,3,.55,'#d3c3a7');
 for(let j=0;j<8;j++){let a=j*Math.PI/4;cylinder(x+2.55*Math.cos(a),h+1.25,z+2.55*Math.sin(a),.13,2.8,'#655748')}
 mesh(new THREE.ConeGeometry(3.1,1.8,24),mat('#77614c'),x,h+4.7,z);
 harborFlame=mesh(new THREE.SphereGeometry(.7,12,10),new THREE.MeshBasicMaterial({color:'#ffb64c'}),x,h+2.6,z);
 harborGlow=new THREE.PointLight('#ff9e40',0,16,2);harborGlow.position.copy(harborFlame.position);world.add(harborGlow);
 signSurface('YO LIGHTHOUSE',x,1.8,z+4.35,4,.9,'#675943');
}
function harborDetails(){
 const shore='#d5c6a6',wood='#9d7853';
 // Curved shore walk follows the island edge, rather than intersecting the residential district.
 for(let i=0;i<26;i++){let a=1.32+i*.018,b=a+.018;let p=[181*.92*Math.cos(a),193*.92*Math.sin(a)],q=[181*.92*Math.cos(b),193*.92*Math.sin(b)];let dx=q[0]-p[0],dz=q[1]-p[1];let o=box((p[0]+q[0])/2,.04,(p[1]+q[1])/2,4,.18,Math.hypot(dx,dz)+.3,shore);o.rotation.y=Math.atan2(dx,dz)}
 box(-12,-.05,190,7,.7,25,wood);
 box(-12,-.05,200,24,.7,5,wood);
 for(let z=181;z<=202;z+=4)for(let x of [-15,-9])cylinder(x,-.5,z,.18,1.8,'#65503d');
 for(let x of [-29,-20,0,9]){cylinder(x,0,174,.12,3.6,'#415765');facadeGlow(x,3.5,174,.42,.25,.42,'#ffe2a5')}
 for(let x of [-30,7]){box(x,.35,170,3,.3,.9,wood);box(x-1,0,170,.3,.4,.7,'#5a6465');box(x+1,0,170,.3,.4,.7,'#5a6465')}
 function boat(x,z,col){let hull=mesh(new THREE.CylinderGeometry(1,1,1,6),mat(col),x,.2,z);hull.scale.set(2,1,4.2);box(x,.65,z,2.7,.35,5,'#e4dfd3');box(x,1,z-1,1.8,1.25,2.2,'#e8edf0');box(x,1.4,z+.18,1.5,.55,.1,'#42798c')}
 boat(-23,206,'#315e80');boat(0,207,'#477b69');
 signSurface('YO HARBOUR',-12,2.5,177,7,1.5);world.children[world.children.length-1].userData.action='world:harbor';
}
function building(b){if(b.kind==='lighthouse'){stoneLighthouse(b);return}if(b.kind==='tower'){youthTower(b);return}if(b.kind==='admin'){administrativeCenter(b);return}if(b.kind==='expo'){expoCenter(b);return}let {x,z,w,d,h,id,kind}=b;const classical=['heritage','education'].includes(id), glass=['center','business','media','innovation'].includes(id), korean=kind==='korean';let c=classical?'#d1b99a':glass?'#477f9b':b.color;
box(x,0,z,w+.8,.5,d+.8,'#c5c8bc');box(x,.5,z,w,h-.5,d,c,world,glass?.35:0);
for(let y=3;y<h-1;y+=4){for(let j=0;j<4;j++){let xx=x-w*.36+j*w*.24;for(let sign of [-1,1])box(xx,y,z+sign*(d/2+.025),w*.16,2.2,.10,glass?'#9bd1df':'#314d60',world,.3)}for(let j=0;j<3;j++)for(let sign of [-1,1])box(x+sign*(w/2+.025),y,z-d*.3+j*d*.3,.10,2,d*.18,'#7fa9b8',world,.3)}
if(glass){for(let j=0;j<5;j++)box(x-w*.45+j*w*.225,.5,z+d/2+.13,.20,h-.5,.25,'#c4d9df');box(x,h,z,w+.45,.35,d+.45,'#b9cfd6')}
if(classical){box(x,h-.5,z,w+1,.6,d+1,'#ead9be');for(let j=0;j<5;j++)cylinder(x-w*.42+j*w*.21,.5,z+d/2+.65,.38,Math.min(h-1,7),'#eee0c7')}
if(korean||classical){let roof=mesh(new THREE.ConeGeometry(1,3,4),mat(korean?'#304b50':'#9a5748'),x,h+1.5,z);roof.rotation.y=Math.PI/4;roof.scale.set(w*.79,1,d*.79)}
if(id==='eco'){box(x,h,z,w,.4,d,'#608e56');for(let j=0;j<3;j++)box(x-w*.28+j*w*.28,h+.4,z,w*.2,.15,d*.72,'#214e70')}
if(kind==='observatory')sphere(x,h,z,w*.4,'#e2edf1');
if(kind==='lighthouse'){cylinder(x,h,z,2,7,'#c5ae8b');sphere(x,h+7.7,z,1.25,'#f5b55d')}
if(kind==='tower'){box(x,h,z,w*.73,1,d*.73,'#dce6e5');cylinder(x,h+1,z,1,5,'#c7a34f');beacon=sphere(x,h+7,z,2.3,'#67d6ff');let ring=mesh(new THREE.TorusGeometry(3.8,.12,8,40),mat('#a9e5ff',.4),x,h+7,z);ring.rotation.x=Math.PI/2;beacon.userData.ring=ring;box(x,1,z+d/2+.2,w*.65,4,.4,'#153e57');box(x,7,z+d/2+.22,w*.7,4,.3,'#102e49')}
}
function parkDetails(){
 const green='#658c54',stone='#e0d9c6';
 // Curved garden promenade, planted islands, and the Tree of Future.
 for(let j=0;j<48;j++){let a=j*Math.PI/24,b=(j+1)*Math.PI/24;let p=[26*Math.cos(a),26*Math.sin(a)],q=[26*Math.cos(b),26*Math.sin(b)];let dx=q[0]-p[0],dz=q[1]-p[1];let o=box((p[0]+q[0])/2,.19,(p[1]+q[1])/2,2.6,.09,Math.hypot(dx,dz)+.12,stone);o.rotation.y=Math.atan2(dx,dz)}
 for(let x of [-20,20])for(let z of [-6,29]){cylinder(x,.19,z,3.1,.2,stone);cylinder(x,.39,z,2.8,.14,green);for(let j=0;j<7;j++){let a=j*Math.PI*2/7;sphere(x+2*Math.cos(a),.8,z+2*Math.sin(a),.5,['#d9a8b5','#f1d28c','#ece9d9'][j%3])}}
 cylinder(-23,.2,32,3.3,.35,stone);cylinder(-23,.55,32,.55,5.2,'#806244');sphere(-23,6.8,32,3.4,'#578f58');sphere(-24.8,5.9,32,2.4,'#73a964');sphere(-21.1,6.2,32,2.3,'#719b58');
 for(let j=0;j<12;j++){let a=j*Math.PI/6,x=29*Math.cos(a),z=29*Math.sin(a);cylinder(x,.2,z,.11,4,'#344d5c');box(x,4.2,z,.7,.18,.7,'#e9dfbc');sphere(x,4.1,z,.22,'#fff1c3')}
}
function atmosphere(data,quality){
 if(!precipitation){
  weatherGeometry=new THREE.BufferGeometry();
  weatherGeometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(600*3),3));
  precipitation=new THREE.Points(weatherGeometry,new THREE.PointsMaterial({color:'#e8f5ff',size:.12,transparent:true,opacity:.8,depthWrite:false}));
  precipitation.frustumCulled=false;scene.add(precipitation);rainLines=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:'#c3e4f5',transparent:true,opacity:.65,depthWrite:false}));rainLines.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(600*6),3));rainLines.frustumCulled=false;scene.add(rainLines);
  avatar=new THREE.Group();scene.add(avatar);
  box(0,.75,0,.65,.9,.38,'#28628a',avatar);
  sphere(0,1.92,0,.26,'#c9a58b',avatar);
  for(let side of [-1,1]){box(side*.18,0,0,.24,.75,.28,'#263c50',avatar);box(side*.46,.78,0,.20,.78,.24,'#28628a',avatar)}
 }
 if(data.inside){precipitation.visible=false;rainLines.visible=false;avatar.visible=false;return}
 let kind=data.weatherKind||'clear',snow=kind==='snow',wet=!data.reducedMotion&&(['rain','freezing','thunder'].includes(kind)||snow);
 precipitation.visible=wet&&snow;rainLines.visible=wet&&!snow;
 if(wet){let arr=weatherGeometry.attributes.position,t=data.t*.001,wind=Math.min(4,(data.wind||0)*.08);
  const count=Math.min(arr.count,quality.particles);weatherGeometry.setDrawRange(0,count);rainLines.geometry.setDrawRange(0,count*2);
  for(let i=0;i<count;i++){let x=((i*17.31+t*wind)%46+46)%46-23,z=(i*9.73)%46-23,y=((i*3.71-t*(snow?1.3:12))%22+22)%22;arr.setXYZ(i,data.camera.x+x,y,data.camera.z+z)}
  arr.needsUpdate=true;if(!snow){let lines=rainLines.geometry.attributes.position;for(let i=0;i<count;i++){let x=arr.getX(i),y=arr.getY(i),z=arr.getZ(i);lines.setXYZ(i*2,x,y,z);lines.setXYZ(i*2+1,x-wind*.08,y+.65,z+.04)}lines.needsUpdate=true}precipitation.material.size=snow?.34:.095;precipitation.material.color.set(snow?'#ffffff':'#b9d8ed');
 }
 let season=data.season||'summer';
 if(seasonalLand)seasonalLand.material=mat(({winter:'#d5e0df',spring:'#91b879',summer:'#83a96d',autumn:'#a5a06b'})[season]);
 for(let i=0;i<seasonalTrees.length;i++)seasonalTrees[i].material=mat(({winter:['#b7c9c5','#d5e0df'],spring:['#75ad66','#a1c87b'],summer:['#4c8054','#61985c'],autumn:['#ba8348','#b65f38','#d2a653']})[season][i%(({autumn:3})[season]||2)]);
 if(kind==='thunder'){sun.intensity=.1;ambient.intensity=data.day?.8:.45}
 avatar.visible=data.cameraView==='third';avatar.position.set(data.camera.x,0,data.camera.z);avatar.rotation.y=-data.camera.yaw;
}
function buildEducationRoom(i){
 const g=new THREE.Group();scene.add(g);youthRooms.set(i,g);
 const layout=educationScene(i,window.YOUpperFloors.byRoom(i));
 const B=(x,y,z,w,h,d,color)=>{const o=box(x,y,z,w,h,d,color,g),p=surfaceProfile(color);o.material=mat(color,p.metal,p.rough);if(y>3.8&&h<=.1&&['#ffffff','#e7f2f3'].includes(color)){o.material=mat(color,0,.55).clone();o.material.emissive.set(color);o.material.emissiveIntensity=.35;o.userData.ceiling=true}return o};
 prefabShell(B,layout.accent);
 const prev=world;world=g;
 for(const cmd of layout.commands){
  if(cmd.type==='box'){const o=B(...cmd.args);if(cmd.action)o.userData.action=cmd.action}
  else {const [label,x,y,z,w,h,rot]=cmd.args;signSurface(label,x,y,z,w,h,layout.accent);const o=g.children[g.children.length-1];o.rotation.y=rot;if(cmd.action)o.userData.action=cmd.action}
 }
 world=prev;
 const roomLayout=window.YOUpperFloors.get(i)?.layout||'corridor',p=lightingProfile(roomLayout),hemi=new THREE.HemisphereLight(p.sky,p.ground,p.ambient);g.add(hemi);
 const key=new THREE.DirectionalLight(p.key,p.keyIntensity);key.position.set(-5,8,5);g.add(key);
 const fill=new THREE.DirectionalLight(p.fill,p.fillIntensity);fill.position.set(5,6,-5);g.add(fill);
 g.userData.indoorLighting={roomLayout,hemi,key,fill};
 return g;
}
function buildYouthRoom(i){
 if(i>=7)return buildEducationRoom(i);
 const g=new THREE.Group();scene.add(g);youthRooms.set(i,g);
 const B=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,g);
 const spec=roomSpec(i,studioConfig),accent=spec.accent;
 prefabShell(B,accent);
 const old=world;world=g;signSurface(spec.title,0,3.65,-10.8,14,1,'#153950');signSurface('ԾԱՌԱՅՈՒԹՅՈՒՆՆԵՐ · ՍԵՂՄԵՔ ՄՈՒՏՔ',0,2.4,-10.7,10,.8);world=old;
 const sign=(label,x,y,z,w,h,rot=0)=>{const prev=world;world=g;const draw=signSurface(label,x,y,z,w,h,accent);g.children[g.children.length-1].rotation.y=rot;world=prev;return draw};
 const chair=(x,z)=>prefabChair(B,x,z);
 if(i===1){
  for(let side of [-1,1])for(let j=0;j<3;j++){
   const z=-6+j*5,n=j+(side>0?3:0),action='booth:'+(n+1);
   // Open-front exhibition stand: backwall, side counter, consultation area.
   B(side*6.55,0,z,4.2,.07,4.3,'#c8dedb');
   B(side*8.35,.07,z,.16,3.15,4.2,'#e9f1ef');
   B(side*8.22,.1,z,.14,.15,4.2,'#397f78');
   boothBrandMeshes[n]=B(side*6.7,.07,z-1.25,2.5,.96,1.05,'#397f78');boothBrandMeshes[n].userData.action=action;
   B(side*6.7,1.03,z-1.25,2.65,.12,1.2,'#f8faf9').userData.action=action;
   const logo=mesh(new THREE.PlaneGeometry(.68,.68),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true}),side*8.24,2.0,z-1.45,g);logo.rotation.y=-side*Math.PI/2;logo.visible=false;logo.userData.action=action;boothLogoMeshes[n]=logo;
   for(const edge of [-1,1]){B(side*8.05,.07,z+edge*2.08,.18,3.12,.18,'#397f78');B(side*4.65,.07,z+edge*2.08,.18,3.12,.18,'#397f78')}
   B(side*6.35,3.19,z,3.6,.17,4.35,'#28645e');
   const lamp=mesh(cube,new THREE.MeshBasicMaterial({color:'#e6fff7'}),side*6.35,3.15,z,g);lamp.scale.set(3.25,.06,3.9);
   boothScreens[n]=sign('ՏԱՂԱՎԱՐ '+(n+1),side*4.54,2.91,z,3.8,.48,-side*Math.PI/2);g.children[g.children.length-1].userData.action=action;
   boothPosterScreens[n]=sign('Կազմակերպության ներկայացում',side*8.18,1.95,z+.45,2.65,1.32,-side*Math.PI/2);g.children[g.children.length-1].userData.action=action;
   boothStatus[n]=B(side*4.54,3.38,z,.16,.15,3.8,'#b5c4c5');boothStatus[n].userData.action=action;
   // Brochure rack with individually visible leaflets.
   B(side*7.75,.07,z-1.83,.34,1.25,.58,'#476f71').userData.action=action;
   for(let k=0;k<3;k++){B(side*7.51,.48+k*.27,z-1.83,.25,.055,.6,'#e4ece9');B(side*7.39,.54+k*.27,z-1.83,.06,.19,.45,k%2?'#a6c9db':'#c6ddc5').userData.action=action}
   // Small discussion table, stools and information terminal.
   const pedestal=cylinder(side*6.9,.07,z+1.15,.12,.72,'#738c8b',g), tabletop=cylinder(side*6.9,.79,z+1.15,.58,.09,'#eff6f3',g);tabletop.userData.action=action;placeRoomAsset(g,'table',{x:side*6.9,z:z+1.15,y:.07,width:1.16,depth:1.16,height:.81,action,fallback:[pedestal,tabletop]});
   for(const dx of [-.78,.78]){cylinder(side*(6.9+dx),.07,z+1.15,.25,.4,'#457c75',g)}
   B(side*5.65,1.15,z-1.25,.58,.42,.13,'#253c47').userData.action=action;
   sign('ՄԱՆՐԱՄԱՍՆԵՐ',side*5.31,.65,z-1.25,.9,.33,-side*Math.PI/2);g.children[g.children.length-1].userData.action=action;

  }
  for(let side of [-1,1]){B(side*4.4,4.3,0,.12,.08,19,'#9dd9cf');B(side*3.2,.02,0,.055,.025,19,'#94c4bb')}
  sign('ԳՈՐԾԸՆԿԵՐ ԿԱԶՄԱԿԵՐՊՈՒԹՅՈՒՆՆԵՐ',0,1.1,-10.65,12,.7);
 }else if(i===2){
  const topics=['Կրթաթոշակներ','Երիտասարդական ծրագրեր','Դասընթացներ','Մրցույթներ','Դրամաշնորհներ','Այլ հնարավորություններ'];
  for(let side of [-1,1])for(let j=0;j<3;j++){let z=-5+j*5;B(side*8.6,.7,z,.15,2.5,3.8,accent);topicScreens[j+(side>0?3:0)]=sign(topics[j+(side>0?3:0)],side*8.4,2,z,3.3,1.6,-side*Math.PI/2);g.children[g.children.length-1].userData.action='topic:'+(j+(side>0?3:0))}
  // Orbital Calendar: shared public calendar, no duplicated dataset.
  cylinder(0,0,-1,1.35,.8,'#183e60',g);
  cylinder(0,.8,-1,2.25,.18,'#397d9d',g);
  const dial=document.createElement('canvas');dial.width=dial.height=1024;const dc=dial.getContext('2d');
  dc.fillStyle='#102d4c';dc.fillRect(0,0,1024,1024);
  const months=['Հուն','Փետ','Մար','Ապր','Մայ','Հուն','Հուլ','Օգս','Սեպ','Հոկ','Նոյ','Դեկ'];
  for(let j=0;j<12;j++){const a=j*Math.PI/6-Math.PI/2;dc.beginPath();dc.arc(512,512,480,a-.245,a+.245);dc.arc(512,512,285,a+.245,a-.245,true);dc.closePath();dc.fillStyle=j%2?'#235b80':'#326f91';dc.fill();dc.fillStyle='#fff';dc.font='bold 52px sans-serif';dc.textAlign='center';dc.textBaseline='middle';dc.fillText(months[j],512+382*Math.cos(a),512+382*Math.sin(a))}
  dc.fillStyle='#fff';dc.font='bold 52px sans-serif';dc.textAlign='center';dc.fillText('YO ORBITAL',512,480);dc.font='42px sans-serif';dc.fillText('CALENDAR',512,548);
  const tex=new THREE.CanvasTexture(dial);tex.colorSpace=THREE.SRGBColorSpace;const top=mesh(new THREE.CircleGeometry(2.21,64),new THREE.MeshBasicMaterial({map:tex}),0,1,-1,g);top.rotation.x=-Math.PI/2;top.userData.action='annualcalendar';
  const ring=mesh(new THREE.TorusGeometry(2.28,.045,8,64),new THREE.MeshBasicMaterial({color:'#7ad8ef'}),0,.98,-1,g);ring.rotation.x=Math.PI/2;
  sign('ԱՄԵՆԱՄՅԱ ԾՐԱԳՐԵՐԻ ՕՐԱՑՈՒՅՑ',0,1.8,-3.25,4.3,.65);g.children[g.children.length-1].userData.action='annualcalendar';
  const panels=[['Վերջին հրապարակումներ',0,-10.65,9,'youthlatest'],['Վերջնաժամկետների օրացույց',-5.3,9.9,5,'youthdeadlines'],['Թեժ վերջնաժամկետներ',5.3,9.9,5,'youthhot']];
  for(const [label,x,z,w,action] of panels){sign(label,x,2.8,z,w,1.1,z>0?Math.PI:0);g.children[g.children.length-1].userData.action=action;B(x,0,z+(z>0?-.35:.35),w,.8,.6,action==='youthhot'?'#ae6c3d':'#254e71')}
  for(let side of [-1,1]){B(side*5.5,0,-8,2.4,.85,1.4,'#d9e5ed');chair(side*5.5,-6.8);B(side*8.2,4.15,0,.12,.1,19,'#88c7de')}

 }else if(i===3){
  B(0,0,-5,6.5,.83,4.8,'#234c65');B(0,.83,-5,6.4,.12,4.7,'#397e9c');
  const base=mesh(new THREE.CylinderGeometry(2.1,2.1,.12,64),mat('#83ae85'),0,1.01,-5,g);base.scale.x=1.38;base.userData.action='map';
  mapModel=new THREE.Group();g.add(mapModel);mapModelKey='';mapVehicles.clear();mapDistrictMeshes.clear();
  const edge=mesh(new THREE.TorusGeometry(2.13,.035,8,64),new THREE.MeshBasicMaterial({color:'#b2e9ed'}),0,1.07,-5,g);edge.rotation.x=Math.PI/2;edge.scale.x=1.38;
  sign('YO ISLAND · ԻՆՏԵՐԱԿՏԻՎ ՄԱՆՐԱԿԵՐՏ',0,2.2,-10.65,12,1);g.children[g.children.length-1].userData.action='map';
  sign('ՔԱՂԱՔԻ ՔԱՐՏԵԶ',-8.6,2.35,-3,5,2,-(-1)*Math.PI/2);g.children[g.children.length-1].userData.action='map';
  sign('ԿԵՆՏՐՈՆԻ ՀԱՏԱԿԱԳԻԾ',8.6,2.35,-3,5,2,-Math.PI/2);g.children[g.children.length-1].userData.action='youthplan';
  sign('ՏՐԱՆՍՊՈՐՏ ԵՎ ԵՐԹՈՒՂԻՆԵՐ',0,2.4,10.65,6,1,Math.PI);g.children[g.children.length-1].userData.action='transport';
  mapRoomStatus=sign('Բաց / փակ թաղամասեր',0,.9,-10.65,9,.55);
  for(let side of [-1,1]){B(side*6.5,0,3,2.2,.48,1,'#477d92');B(side*6.5,.48,3.42,2.2,.5,.15,'#477d92')}
 }else{
  assembleScene(roomBlueprint(spec),{box:B,sign,chair,terminal:t=>prefabTerminal(B,sign,g,t),action:a=>g.children[g.children.length-1].userData.action=a,screen:(i,draw)=>latestScreens[i]=draw});
 }
 applyInteriorDetails(i,accent,{box:(...args)=>{const o=B(...args);o.userData.decoration=true;if(args[1]>=4.05)o.userData.ceiling=true;return o},ring:(x,y,z,r,t,color)=>{const o=mesh(new THREE.TorusGeometry(r,t,8,48),mat(color),x,y,z,g);o.rotation.x=Math.PI/2;o.userData.decoration=true;o.userData.ceiling=true;return o}});
 B(0,0,10.7,2.8,3,.15,'#32657a').userData.action='room-return';sign('ԵԼՔ · ԸՆԴՈՒՆԱՐԱՆ',0,3.25,10.55,3.7,.55,Math.PI);g.children[g.children.length-1].userData.action='room-return';const l=new THREE.HemisphereLight('#ffffff','#e0e9ec',1.2);g.add(l);return g;
}
function buildYouthInterior(){
 youthInterior=new THREE.Group();scene.add(youthInterior);const g=youthInterior;
 const B=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,g);
 B(0,-.25,0,24,.25,28,'#d5dfe0');B(0,5.8,0,24,.2,28,'#e4ebeb').userData.ceiling=true;
 B(-12,0,0,.25,6,28,'#d8e4e4');B(12,0,0,.25,6,28,'#d8e4e4');B(0,0,-14,24,6,.25,'#e2e9e8');B(0,0,14,24,.45,.25,'#b2cfda');B(0,5.2,14,24,.8,.25,'#d1e3e8');
 const glazing=new THREE.MeshStandardMaterial({color:'#87b5cc',transparent:true,opacity:.38,metalness:.15,roughness:.2,depthWrite:false});
 for(let j=-5;j<=5;j++){if(j===0)continue;let pane=mesh(cube,glazing,j*2,.45+2.375,13.95,g);pane.scale.set(1.85,4.75,.12);B(j*2-1,.45,13.8,.12,4.75,.18,'#335e75')}
 B(0,0,13.85,2.1,4.5,.16,'#416f86').userData.action='center-exit';
 for(let j=-5;j<=5;j++)B(j*2,0,0,.025,.015,28,'#aebdc0');
 for(let j=-6;j<=6;j++)B(0,.015,j*2,24,.015,.025,'#aebdc0');
 for(let z of [-10,-5,0,5,10]){B(-10.8,0,z,.45,5.8,.5,'#346b84');B(10.8,0,z,.45,5.8,.5,'#346b84');B(0,5.65,z,8,.1,.25,'#f7ffff')}
 B(0,0,-8,5,1.1,1.4,'#195575').userData.action='youthguide';B(0,.22,-7.27,4.65,.72,.08,'#e5e8df').userData.action='youthguide';B(0,.12,-7.2,4.7,.065,.06,'#77d1e7');for(let i=-4;i<=4;i++)B(i*.48,.24,-7.18,.055,.67,.05,'#b4c9cb');B(0,1.1,-8,5.3,.12,1.6,'#c4d9df').userData.action='youthguide';
 B(0,1.22,-8,.85,.55,.12,'#263e4f');B(0,.015,8,4,.035,5,'#305f7d');
 const old=world;world=g;
 signSurface('YO • ԸՆԴՈՒՆԱՐԱՆ',0,3.7,-13.8,9,1.4);
 const logoTexture=new THREE.TextureLoader().load('assets/yo-logo.webp');logoTexture.colorSpace=THREE.SRGBColorSpace;mesh(new THREE.PlaneGeometry(1.45,1.45),new THREE.MeshBasicMaterial({map:logoTexture,transparent:true}),0,2.05,-13.65,g);
 for(let side of [-1,1]){B(side*10.9,.3,0,.12,.15,25,'#325d74');B(side*10.9,4.9,0,.12,.1,25,'#8fc8d8')}
 for(let z of [-10,-4,2,8]){B(0,5.55,z,7,.18,1,'#264e63');const light=new THREE.MeshBasicMaterial({color:'#e2faff'});let strip=mesh(cube,light,0,5.52,z,g);strip.scale.set(6.6,.05,.45)}

 B(8,0,-13.45,3.2,3.5,.35,'#829ca9');B(7.25,.15,-13.2,1.43,3,.15,'#bcd0d8').userData.action='youthlift';B(8.75,.15,-13.2,1.43,3,.15,'#bcd0d8').userData.action='youthlift';B(9.85,1.1,-13.1,.25,.8,.12,'#295b78').userData.action='youthlift';
 signSurface('ՎԵՐԵԼԱԿ · 1',8,3.95,-13.1,3.3,.65);g.children[g.children.length-1].userData.action='youthlift';
 B(-8,0,-13.35,3.8,2.8,.18,'#aac5cc').userData.action='youthplan';signSurface('ՀԱՏԱԿԱԳԻԾ',-8,3.2,-13.1,3.8,.7);g.children[g.children.length-1].userData.action='youthplan';signSurface('ՍԵՂՄԵՔ · 6 ՍՐԱՀ',-8,1.7,-13.19,3.4,.75);g.children[g.children.length-1].userData.action='youthplan';
 for(let side of [-1,1]){B(side*.15,0,-9.35,.23,.86,.25,'#283744');B(side*.15,0,-9.23,.24,.12,.43,'#1d2931');let arm=mesh(new THREE.CapsuleGeometry(.10,.47,4,8),mat('#244c6c'),side*.39,1.12,-9.35,g);arm.rotation.z=side*.12;sphere(side*.43,.8,-9.35,.095,'#c4a38c',g)}
 let torso=mesh(new THREE.CapsuleGeometry(.29,.43,5,12),mat('#244c6c'),0,1.24,-9.35,g);B(0,1.33,-9.065,.16,.3,.035,'#e2e8eb');B(0,1.43,-9.04,.06,.23,.025,'#3c829e');
 cylinder(0,1.5,-9.35,.11,.16,'#c4a38c',g);let head=sphere(0,1.82,-9.35,.23,'#c4a38c',g);head.scale.set(.9,1.12,.9);let hair=sphere(0,1.94,-9.38,.218,'#394854',g);hair.scale.set(1,.55,1);for(let side of [-1,1])sphere(side*.075,1.84,-9.15,.025,'#283744',g);
 signSurface('ԹՎԱՅԻՆ ՈՒՂԵՑՈՒՅՑ',0,2.55,-9.1,3.5,.6);g.children[g.children.length-1].userData.action='youthguide';signSurface('ԻՆՉՊԵ՞Ս ԿԱՐՈՂ ԵՄ ՕԳՆԵԼ',0,.7,-7.16,3.7,.52);g.children[g.children.length-1].userData.action='youthguide';

 signSurface('Սովորիր, գործիր, ստեղծիր ապագան',0,4.8,-13.75,13,.8);
 signSurface('ԵԼՔ',0,3.6,13.8,4,.8);let exitSign=g.children[g.children.length-1];exitSign.rotation.y=Math.PI;exitSign.userData.action='center-exit';
 for(let side of [-1,1]){B(side*5.8,.02,-1,3,.04,9,'#c1d6da');for(let z of [-4,3]){B(side*7.6,0,z,.8,.65,.8,'#e0e6e5');sphere(side*7.6,1.12,z,.65,'#568b69',g)}B(side*4,5.55,-2,.12,.15,18,'#a5e6f4')}
 lobbyScreen=signSurface('Բարի գալուստ YO',-4.4,2.7,-13.4,3,.7);signSurface('YO · ԾԱՌԱՅՈՒԹՅՈՒՆՆԵՐ',4.4,2.7,-13.4,3,.7);
 const rooms=['Տաղավարներ','Հնարավորություններ','Քարտեզ','Շարժունություն','Կամավորություն','Հայտարարություններ'];
 for(let i=0;i<6;i++){let side=i<3?-1:1,z=7-(i%3)*7,x=side*11.8;
 B(x,0,z-1.25,.26,3.15,.2,'#235674');B(x,0,z+1.25,.26,3.15,.2,'#235674');B(x,3,z,.26,.16,2.7,'#235674');B(x+side*.06,.02,z,.08,2.98,2.25,'#173746').userData.action='room-enter:'+(i+1);const a=B(x-side*.2,0,z-.53,.14,2.8,1.03,'#88bccb'),b=B(x-side*.2,0,z+.53,.14,2.8,1.03,'#88bccb');const indicator=B(x-side*.35,3.15,z,.16,.16,1.5,'#62bc83');lobbyDoors.push({a,b,indicator,x,z,i:i+1});for(const door of [a,b,indicator])door.userData.action='room-enter:'+(i+1);
 signSurface(rooms[i],x-side*.24,3.65,z,3.8,.75);g.children[g.children.length-1].rotation.y=-side*Math.PI/2;g.children[g.children.length-1].userData.action='room-enter:'+(i+1);
 }
 for(let side of [-1,1]){const seat=B(side*6,.4,10,3,.45,1.1,'#477d92'),back=B(side*6,.85,10.45,3,.65,.2,'#477d92'),base=B(side*6,0,10,3,.4,.9,'#b0bdc1');placeRoomAsset(g,'sofa',{x:side*6,z:10,width:3,depth:1.1,height:1.5,fallback:[seat,back,base]});cylinder(side*9,0,-11,.55,.7,'#a7b7b3',g);sphere(side*9,1.3,-11,.7,'#61935d',g)}
 applyReceptionDetails({box:B,ring:(x,y,z,r,t,color)=>{const o=mesh(new THREE.TorusGeometry(r,t,8,64),mat(color),x,y,z,g);o.rotation.x=Math.PI/2;o.userData.ceiling=true;return o}});
 world=old;
 const light=new THREE.HemisphereLight('#ffffff','#d1e0df',1.3);g.add(light);
}
function buildEventDecor(){
 const g=new THREE.Group();world.add(g);g.visible=false;
 const cloth=new THREE.MeshStandardMaterial({color:'#67b6a0',emissive:'#67b6a0',emissiveIntensity:.12,roughness:.85});
 for(const side of [-1,1])for(const z of [24,30,36]){
  const x=side*8;box(x,0,z,.12,3.4,.12,'#c5d4d9',g);
  const flag=mesh(cube,cloth,x+side*.72,2.9,z,g);flag.scale.set(1.32,.82,.055);
 }
 const prior=world;world=g;
 const draw=signSurface('YO · Միջոցառում',0,4.1,13.95,7,.8,'#153e54');const sign=g.children[g.children.length-1];sign.userData.action='board:events';
 world=prior;eventDecor={g,cloth,draw,last:null};
}
function updateEventDecor(theme,day){
 if(!eventDecor)return;eventDecor.g.visible=!!theme;
 if(!theme){eventDecor.last=null;return}
 const k=theme.title+'|'+theme.color;
 if(eventDecor.last!==k){eventDecor.cloth.color.set(theme.color);eventDecor.cloth.emissive.set(theme.color);eventDecor.draw(theme.title);eventDecor.last=k}
 eventDecor.cloth.emissiveIntensity=day?.12:.6;
}
function buildCustomSigns(data){
 for(const o of window.YOObjects.visible(data.customSigns,data.closed)){
  const group=new THREE.Group();group.position.set(o.x,0,o.z);group.rotation.y=o.yaw*Math.PI/180;group.scale.setScalar(o.scale);world.add(group);
  const previous=world;world=group;
  const preset={matte:[0,.95],metal:[.65,.32],wood:[0,.8],stone:[0,.95]}[o.material];
  const shades={wood:'#a68157',stone:'#a8a5a0'};
  const B=(x,y,z,w,h,d,color)=>{const part=box(x,y,z,w,h,d,o.color||shades[o.material]||color);if(preset)part.material=mat(o.color||shades[o.material]||color,...preset);return part};
  if(o.kind==='terminal'){
   B(0,0,0,.85,.16,.8,'#456475');
   B(0,.16,0,.65,1.6,.48,'#294f64');
   B(0,1.15,0,1.1,.9,.35,'#d2dfe2');
   signSurface(o.title,0,1.6,.19,1.0,.7,'#153e54');
   group.children[group.children.length-1].userData.action='custom:'+o.id;
  }else if(o.kind==='bench'){
   for(const x of [-.85,.85])B(x,0,0,.15,.48,.55,'#456475');
   B(0,.48,0,2.2,.12,.62,'#a68157');
   B(0,.62,-.28,2.2,.48,.11,'#a68157');
  }else if(o.kind==='lamp'){
   B(0,0,0,.3,.12,.3,'#456475');B(0,.12,0,.12,3.1,.12,'#456475');
   const light=new THREE.MeshStandardMaterial({color:'#ffefcb',emissive:'#ffdf94',emissiveIntensity:.2});
   nightLights.push(light);mesh(cube,light,0,3.25,0,group).scale.set(.46,.24,.46);
  }else if(o.kind==='bin'){
   B(0,0,0,.75,.9,.65,'#477c60');B(0,.9,0,.8,.12,.7,'#263f37');B(0,.7,.34,.38,.13,.04,'#172d29');
  }else if(o.kind==='bollard'){
   B(0,0,0,.38,.12,.38,'#637484');B(0,.12,0,.23,.9,.23,'#637484');B(0,.8,0,.25,.12,.25,'#e9d7a4');
  }else if(o.kind==='planter'){
   B(0,0,0,1.2,.5,1.2,'#9a806b');B(0,.49,0,1.06,.07,1.06,'#594a3a');
   for(const x of [-.28,.28])for(const z of [-.28,.28])mesh(new THREE.SphereGeometry(.32,8,6),mat('#79a467'),x,.77,z,group);
  }else{
   B(0,0,0,.16,2.25,.16,'#456475');
   signSurface(o.title,0,2.5,.16,3.2,1.15,'#153e54');
   group.children[group.children.length-1].userData.action='custom:'+o.id;
  }
  world=previous;
 }
}
function rebuild(data){smartBoards=[];eventDecor=null;if(world){scene.remove(world);world.traverse(o=>{if(o.geometry&&o.geometry!==cube)o.geometry.dispose()})}world=new THREE.Group();scene.add(world);vehicles.clear();nightLights=[];seasonalTrees=[];harborFlame=null;harborGlow=null;
let land=mesh(new THREE.CylinderGeometry(181,181,2,96),mat('#83a96d'),0,-1,0);land.scale.z=193/181;seasonalLand=land;
for(let [a,b,w] of data.roads)road(a,b,w);
cylinder(0,.04,0,27,.13,'#e5dfcf');parkDetails();
for(const part of plazaInlays())box(...part);
 // Inlaid radial paving and illuminated pedestrian approach.
 for(let j=0;j<24;j++){let a=j*Math.PI/12;let p=box(18*Math.sin(a),.18,18*Math.cos(a),.11,.025,17,'#bac1ba');p.rotation.y=a}
 for(let side of [-1,1])for(let z of [15,21,27,33,39]){let x=side*5;box(x,0,z,.28,1,.28,'#304f61');let m=new THREE.MeshStandardMaterial({color:'#e9f6ff',emissive:'#8edaff',emissiveIntensity:.2});nightLights.push(m);mesh(new THREE.SphereGeometry(.18,8,6),m,x,1.05,z)}
 signSurface('Սովորիր, գործիր, ստեղծիր ապագան',-12,2.0,35,7,1.6);world.children[world.children.length-1].userData.action='world:plaza';

// Central park illuminated fountain, independent from the two plaza pools.
const fx=-21,fz=-13;
cylinder(fx,.05,fz,5.8,.35,'#d9d1bd');
cylinder(fx,.4,fz,5.2,.12,'#367f9e');
let rim=mesh(new THREE.TorusGeometry(5.45,.27,8,48),mat('#e0d7c2'),fx,.57,fz);rim.rotation.x=Math.PI/2;
cylinder(fx,.5,fz,1.1,.6,'#c7c4b9');
let jetGeo=new THREE.BufferGeometry();jetGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(13*24*3),3));
let jetMat=new THREE.PointsMaterial({color:'#9be8ff',size:.19,transparent:true,opacity:.9,depthWrite:false});
let jets=new THREE.Points(jetGeo,jetMat);jets.frustumCulled=false;jets.position.set(fx,.65,fz);world.add(jets);
let glow=new THREE.PointLight('#59caff',0,16,2);glow.position.set(fx,1.1,fz);world.add(glow);
let lamps=[];for(let j=0;j<12;j++){let a=j*Math.PI/6;let m=new THREE.MeshStandardMaterial({color:'#c4f3ff',emissive:'#59caff',emissiveIntensity:.2});lamps.push(mesh(new THREE.SphereGeometry(.17,8,6),m,fx+4.6*Math.cos(a),.64,fz+4.6*Math.sin(a)))}
parkFountain={jets,glow,lamps};
for(let x of [-14,14]){cylinder(x,.18,18,5,.35,'#c6c8bb');cylinder(x,.54,18,4.5,.04,'#65bbd1');cylinder(x,.58,18,.18,2,'#b1e8f1')}
const landscape=landscapePlan();for(const part of landscape.boxes)box(...part);for(const flower of landscape.flowers)sphere(...flower);
for(let x of [-9,9]){cylinder(x,0,12,.08,8,'#d9e0e5');for(let j=0;j<3;j++)box(x+1.2,7.4-j*.48,12,2.4,.48,.09,x<0?['#d94a45','#235bb0','#e9a445'][j]:['#083477','#ffffff','#609c65'][j])}
harborDetails();for(let b of data.buildings)building(b);buildEventDecor();buildCustomSigns(data);
for(let [x,z] of data.trees){cylinder(x,0,z,.35,3,'#806244');seasonalTrees.push(sphere(x,4,z,2.3,'#4c8054'),sphere(x+.8,5,z-.3,1.5,'#61985c'))}
for(let d of data.districts){if(data.closed.includes(d[0]))continue;box(d[4]-7,0,d[5]+19,4,2.5,3,'#28667f');box(d[4]-7,2.5,d[5]+19,4.5,.3,3.5,'#d1e6df')}
}
function refreshMiniature(data){
 if(!mapModel)return;
 const sx=.0145,sz=.0105,py=1.09,pz=-5;
 const key=JSON.stringify([data.buildings,data.roads,data.districts,data.trees]);
 if(key!==mapModelKey){
  mapModelKey=key;mapModel.clear();mapDistrictMeshes.clear();mapVehicles.clear();
  for(const [a,b,w] of data.roads){const dx=(b[0]-a[0])*sx,dz=(b[1]-a[1])*sz,l=Math.hypot(dx,dz);if(!l)continue;const o=box((a[0]+b[0])*sx/2,py,pz+(a[1]+b[1])*sz/2,Math.max(.028,w*.012),.012,l,'#657783',mapModel);o.rotation.y=Math.atan2(dx,dz);o.userData.action='map'}
  for(const b of data.buildings){const id=data.districts.some(d=>d[0]===b.id)?b.id:data.districts.reduce((best,d)=>Math.hypot(d[4]-b.x,d[5]-b.z)<Math.hypot(best[4]-b.x,best[5]-b.z)?d:best)[0];const o=box(b.x*sx,py+.014,pz+b.z*sz,Math.max(.035,b.w*sx),Math.max(.035,b.h*.013),Math.max(.035,b.d*sz),b.color||'#60889b',mapModel);o.userData.action='mapdistrict:'+id}
  for(const d of data.districts){const marker=cylinder(d[4]*sx,py+.02,pz+d[5]*sz,.075,.085,'#4bcba0',mapModel);marker.userData.action='mapdistrict:'+d[0];mapDistrictMeshes.set(d[0],marker)}
  for(const [x,z] of data.trees){const o=sphere(x*sx,py+.035,pz+z*sz,.027,'#487c55',mapModel);o.userData.action='map'}
 }
 const active=new Set();for(const v of data.routes||[]){if(!Number.isFinite(v.x)||!Number.isFinite(v.z))continue;active.add(v.id);let o=mapVehicles.get(v.id);if(!o){o=box(0,py+.06,0,.06,.045,.095,v.color||'#e6be57',mapModel);o.userData.action='transport';mapVehicles.set(v.id,o)}o.position.x=v.x*sx;o.position.z=pz+v.z*sz;o.visible=true}for(const [id,o] of mapVehicles)o.visible=active.has(id);
}
window.YOThree={setQuality(value){return optimizer.setMode(value)},pick(clientX,clientY){const outdoor=world?.visible===true;const room=outdoor?world:youthInterior?.visible?youthInterior:Array.from(youthRooms.values()).find(g=>g.visible);if(!renderer||!view||!room?.visible)return null;const rect=renderer.domElement.getBoundingClientRect();if(!rect.width||!rect.height)return null;const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),view);const hits=ray.intersectObjects(room.children,true).filter(hit=>{let o=hit.object;while(o){if(!o.visible||o.userData.decoration)return false;if(o===room)break;o=o.parent}return true});const action=hits[0]?.object?.userData?.action||null;return outdoor?((window.YOInteractiveWorld?.resolve(action)||window.YOSmartBoards?.resolve(action)||typeof action==='string'&&action.startsWith('custom:'))?action:null):action},render(data){if(webglFailed){window.YORendererStatus='Canvas · WebGL error';return false}try{if(!renderer){renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(optimizer.profile().ratio);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';data.canvas.parentNode.insertBefore(renderer.domElement,data.canvas);data.canvas.style.position='relative';scene=new THREE.Scene();view=new THREE.PerspectiveCamera(65,1,.2,1100);ambient=new THREE.HemisphereLight('#d8efff','#6f7760',2);scene.add(ambient);sun=new THREE.DirectionalLight('#fff0d3',2.2);sun.position.set(-100,160,80);scene.add(sun);const waterMat=new THREE.MeshStandardMaterial({color:'#438ca9',metalness:.22,roughness:.38});waterMat.onBeforeCompile=shader=>{shader.uniforms.yoTime=waterTime;shader.fragmentShader='uniform float yoTime;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat yoWave=sin(gl_FragCoord.x*.05+gl_FragCoord.y*.13+yoTime)*sin(gl_FragCoord.y*.09-yoTime*.7); diffuseColor.rgb += vec3(.025,.045,.055)*yoWave;')};sea=mesh(new THREE.PlaneGeometry(1600,1600),waterMat,0,-.3,0,scene);sea.rotation.x=-Math.PI/2}
let sig=JSON.stringify([data.buildings,data.roads,data.closed,data.customSigns]);if(sig!==signature){rebuild(data);signature=sig}
let w=data.canvas.clientWidth,h=data.canvas.clientHeight;if(!w||!h)return false;const quality=optimizer.sample(data.t);if(renderSize.ratio!==quality.ratio){renderer.setPixelRatio(quality.ratio);renderSize.ratio=quality.ratio;renderSize.w=0}if(renderSize.w!==w||renderSize.h!==h){renderer.setSize(w,h,false);renderSize.w=w;renderSize.h=h}view.far=data.inside?100:quality.far;
view.aspect=w/h;view.updateProjectionMatrix();let p=data.camera;if(data.cameraView==='aerial'){view.position.set(p.x- Math.sin(p.yaw)*65,115,p.z+Math.cos(p.yaw)*65);view.lookAt(p.x,0,p.z)}
else if(data.cameraView==='third'){view.position.set(p.x-Math.sin(p.yaw)*8,5.8,p.z+Math.cos(p.yaw)*8);view.lookAt(p.x+Math.sin(p.yaw)*6,1.8,p.z-Math.cos(p.yaw)*6)}
else{view.position.set(p.x,2.8,p.z);view.lookAt(p.x+Math.sin(p.yaw)*30,3.1,p.z-Math.cos(p.yaw)*30)}

let cloudy=['cloud','rain','snow','fog','freezing','thunder'].includes(data.weatherKind),sky=data.day?(cloudy?'#a8b6c0':'#b9ddec'):(cloudy?'#293746':'#162b46');scene.background=new THREE.Color(sky);scene.fog=new THREE.FogExp2(sky,data.fog?.017:cloudy?.006:.003);ambient.intensity=data.day?(cloudy?1.4:2):.65;sun.intensity=data.day?(cloudy?.65:2.2):.25;
atmosphere(data,quality);
if(data.inside){
 if(!youthInterior)buildYouthInterior();
 world.visible=false;sea.visible=false;youthInterior.visible=!data.room;if(!data.room){for(const d of lobbyDoors){const open=!data.roomClosed?.includes(d.i),near=open&&Math.hypot(data.camera.x-d.x,data.camera.z-d.z)<3.8;d.a.position.z+=(d.z-.53-(near?.85:0)-d.a.position.z)*.12;d.b.position.z+=(d.z+.53+(near?.85:0)-d.b.position.z)*.12;d.indicator.material=mat(open?'#62bc83':'#c44e4e')}const msg=data.lobbyMessage||'Բարի գալուստ YO';if(lobbyScreen&&msg!==lobbyMessage){lobbyMessage=msg;lobbyScreen(msg)}}if(data.room&&!youthRooms.has(data.room))buildYouthRoom(data.room);for(const [i,g] of youthRooms)g.visible=i===data.room;if(data.room===1)for(let i=0;i<6;i++){let label=data.boothNames?.[i]||'ՏԱՂԱՎԱՐ '+(i+1);if(boothScreens[i]&&boothLabels[i]!==label){boothScreens[i](label);boothLabels[i]=label}if(boothStatus[i])boothStatus[i].material=mat(data.boothOccupied?.[i]?'#68c998':'#aebfc2');const brand=data.boothBrand?.[i]||{};const poster=data.boothOccupied?.[i]?(brand.focus||label):'Ազատ տաղավար';if(boothPosterScreens[i]&&boothPosterLabels[i]!==poster){boothPosterScreens[i](poster);boothPosterLabels[i]=poster}if(boothBrandMeshes[i])boothBrandMeshes[i].material=mat(/^#[0-9a-f]{6}$/i.test(brand.color||'')?brand.color:'#397f78');const logo=boothLogoMeshes[i],url=typeof brand.logo==='string'&&(brand.logo.startsWith('https://')||brand.logo==='assets/yo-logo.webp')?brand.logo:'';if(logo&&boothLogoKeys[i]!==url){boothLogoKeys[i]=url;logo.visible=false;if(logo.material.map){logo.material.map.dispose();logo.material.map=null;logo.material.needsUpdate=true}if(url)new THREE.TextureLoader().load(url,tex=>{if(boothLogoKeys[i]!==url){tex.dispose();return}tex.colorSpace=THREE.SRGBColorSpace;logo.material.map=tex;logo.material.needsUpdate=true;logo.visible=true},undefined,()=>{})}}if(data.room===2){const names=['Կրթաթոշակներ','Երիտասարդական ծրագրեր','Դասընթացներ','Մրցույթներ','Դրամաշնորհներ','Այլ հնարավորություններ'];for(let i=0;i<6;i++){const label=names[i]+' · '+(data.topicCounts?.[i]??0);if(topicScreens[i]&&topicLabels[i]!==label){topicScreens[i](label);topicLabels[i]=label}}}if(data.room===3){refreshMiniature(data);for(const [id,o] of mapDistrictMeshes)o.material=mat(data.closed.includes(id)?'#89979d':'#4bcba0');const label='Բաց՝ '+(12-data.closed.length)+' / 12 թաղամաս';if(mapRoomStatus&&mapRoomStatus.last!==label){mapRoomStatus(label);mapRoomStatus.last=label}}if(data.room===6)for(let i=0;i<6;i++){let title=data.latestTitles?.[i]||'Դեռ հրապարակում չկա';if(latestScreens[i]&&latestLabels[i]!==title){latestScreens[i](title);latestLabels[i]=title}}precipitation.visible=false;rainLines.visible=false;avatar.visible=false;
 scene.background=new THREE.Color('#e4ebed');scene.fog=null;ambient.intensity=2.5;sun.intensity=.7;
 const interior=data.room?youthRooms.get(data.room):youthInterior, overhead=data.cameraView==='aerial';
 const lights=interior?.userData.indoorLighting;if(lights){const p=lightingProfile(lights.roomLayout,quality.name);ambient.intensity=.28;sun.intensity=0;lights.hemi.intensity=p.ambient;lights.key.intensity=p.keyIntensity;lights.fill.visible=p.fillEnabled;lights.fill.intensity=p.fillIntensity}
 const limitX=data.room?8.8:11.8,limitZ=data.room?10.8:13.8;
 for(const o of interior.children){if(o.userData.ceiling)o.visible=!overhead;else if(o.isMesh&&o.position.y>4.25)o.visible=!overhead}
 const clamp=(v,m)=>Math.max(-m,Math.min(m,v));
 if(overhead){view.position.set(0,Math.max(32,36/view.aspect),.01);view.lookAt(0,0,0);avatar.visible=true}
 else if(data.cameraView==='third'){view.position.set(clamp(p.x-Math.sin(p.yaw)*2.6,limitX),2.9,clamp(p.z+Math.cos(p.yaw)*2.6,limitZ));view.lookAt(p.x+Math.sin(p.yaw)*1.3,1.3,p.z-Math.cos(p.yaw)*1.3);avatar.visible=true}
 else{view.position.set(p.x,1.7,p.z);view.lookAt(p.x+Math.sin(p.yaw)*10,1.7,p.z-Math.cos(p.yaw)*10)}
 avatar.position.set(p.x,0,p.z);avatar.rotation.y=-p.yaw;
}else{world.visible=true;sea.visible=true;if(youthInterior)youthInterior.visible=false;for(const g of youthRooms.values())g.visible=false}
if(!data.inside){waterTime.value=data.reducedMotion?0:data.t*.001;if(harborFlame){harborFlame.visible=!data.day;harborFlame.scale.set(.8,1.1+(data.reducedMotion?0:.09*Math.sin(data.t*.003)),.8);harborGlow.intensity=data.day?0:18}
if(parkFountain){let {jets,glow,lamps}=parkFountain;let p=jets.geometry.attributes.position;let time=data.t*.001;let hue=(time/24)%1;let color=new THREE.Color().setHSL(hue,.75,.62);if(data.mourning)color.set('#e3edf5');jets.material.color.copy(data.day?new THREE.Color('#a9e7fa'):color);glow.color.copy(color);glow.intensity=data.day?0:28;for(let lamp of lamps){lamp.material.emissive.copy(color);lamp.material.emissiveIntensity=data.day?.15:2}let k=0;for(let j=0;j<13;j++){let a=j*Math.PI/6;for(let n=0;n<24;n++){let u=(n/24+time*.38)%1;let r=j===12?.08:3.5*(1-u);p.setXYZ(k++,Math.cos(a)*r,(j===12?5:3.2)*4*u*(1-u),Math.sin(a)*r)}}p.needsUpdate=true}
if(towerClock){let parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Yerevan',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()).split(':').map(Number);towerClock.hour.rotation.z=-(parts[0]%12+parts[1]/60)*Math.PI/6;towerClock.minute.rotation.z=-parts[1]*Math.PI/30}
 if(towerScreen){let next=data.boards?.news||data.notice||'Բարի գալուստ YO Island';if(next!==towerScreenText){towerScreen(next);towerScreenText=next}}for(const b of smartBoards){const next=data.boards?.[b.id];if(next&&next!==b.last){b.draw(next);b.last=next}}
for(let m of nightLights)m.emissiveIntensity=data.day?.15:2.0;
updateEventDecor(data.eventTheme,data.day);
if(beacon){beacon.material=mat(data.beacon||'#67d6ff',.25);beacon.userData.ring.rotation.z=data.t*.0004}
const active=new Set();for(let v of data.routes){if(v.type==='metro')continue;active.add(v.id);let o=vehicles.get(v.id);if(!o){o=new THREE.Group();world.add(o);box(0,0,0,3,2.7,6,v.color,o);box(0,1.4,3.05,2.5,.8,.12,'#9ed2e2',o);vehicles.set(v.id,o)}o.position.set(v.x,.15,v.z);o.visible=true}for(let [id,o] of vehicles)o.visible=active.has(id);}
renderer.domElement.style.display='block';data.canvas.style.opacity='0';renderer.render(scene,view);window.YOQualityStatus={...quality,width:renderer.domElement.width,height:renderer.domElement.height,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,inside:data.inside};window.YORendererStatus='WebGL · Three.js';return true}catch(e){webglFailed=true;window.YORendererStatus='Canvas · WebGL error';console.warn('YO Three fallback',e);this.hide(data.canvas);return false}},hide(canvas){if(renderer)renderer.domElement.style.display='none';optimizer.reset();canvas.style.opacity='1';window.YOQualityStatus=null}};
