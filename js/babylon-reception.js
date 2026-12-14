// Experimental reception renderer. Existing app owns movement, access and actions.
// Right-handed coordinates match the Three.js world. No production deployment.
export function createBabylonReception(B, sourceCanvas) {
 const canvas=document.createElement('canvas');
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';
 canvas.setAttribute('aria-hidden','true');
 sourceCanvas.parentNode.insertBefore(canvas,sourceCanvas);
 let engine,scene,camera;
 try{
 engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false},false);
 engine.setHardwareScalingLevel(Math.max(1,1/Math.min(window.devicePixelRatio||1,1.5)));
 scene=new B.Scene(engine);scene.useRightHandedSystem=true;
 scene.clearColor=new B.Color4(.89,.92,.93,1);scene.skipPointerMovePicking=true;
 camera=new B.FreeCamera('visitor',new B.Vector3(0,1.7,11),scene);camera.minZ=.1;camera.maxZ=100;camera.fov=65*Math.PI/180;
 scene.activeCamera=camera;
 const light=new B.HemisphericLight('ambient',new B.Vector3(0,1,0),scene);light.intensity=.95;
 const fill=new B.DirectionalLight('fill',new B.Vector3(-.4,-1,.2),scene);fill.intensity=.35;
 const mats=new Map(),doors=[],signs=[];
 const material=(color)=>{if(!mats.has(color)){const m=new B.StandardMaterial(color,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=new B.Color3(.12,.12,.12);m.freeze();mats.set(color,m)}return mats.get(color)};
 const action=(mesh,id)=>{mesh.metadata={action:id};return mesh};
 const box=(x,y,z,w,h,d,c,id)=>{const m=B.MeshBuilder.CreateBox('fixture',{width:w,height:h,depth:d},scene);m.position.set(x,y+h/2,z);m.material=material(c);m.isPickable=true;if(id)action(m,id);return m};
 const sign=(label,x,y,z,w,h,rot=0,id)=>{const p=B.MeshBuilder.CreatePlane('sign',{width:w,height:h,sideOrientation:B.Mesh.DOUBLESIDE},scene);p.position.set(x,y,z);p.rotation.y=rot;const tex=new B.DynamicTexture('text',{width:1024,height:256},scene,true);const m=new B.StandardMaterial('sign-material',scene);m.diffuseTexture=tex;m.emissiveColor=new B.Color3(.65,.65,.65);m.specularColor=B.Color3.Black();m.backFaceCulling=false;p.material=m;const draw=value=>{const ctx=tex.getContext();ctx.fillStyle='#163c54';ctx.fillRect(0,0,1024,256);ctx.fillStyle='#f1faff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 54px sans-serif';while(ctx.measureText(value).width>980&&parseInt(ctx.font.split(' ')[1])>19){ctx.font='bold '+(parseInt(ctx.font.split(' ')[1])-2)+'px sans-serif'}ctx.fillText(value,512,128);tex.update()};draw(label);if(id)action(p,id);signs.push(p);return draw};
 box(0,-.25,0,24,.25,28,'#d5dfe0');box(0,5.8,0,24,.2,28,'#e4ebeb');
 box(-12,0,0,.25,6,28,'#d8e4e4');box(12,0,0,.25,6,28,'#d8e4e4');box(0,0,-14,24,6,.25,'#e2e9e8');
 box(0,0,14,24,.45,.25,'#b2cfda');box(0,5.2,14,24,.8,.25,'#d1e3e8');
 const glass=new B.StandardMaterial('glazing',scene);glass.diffuseColor=B.Color3.FromHexString('#87b5cc');glass.alpha=.38;
 for(let j=-5;j<=5;j++){if(!j)continue;let m=box(j*2,.45,13.95,1.85,4.75,.12,'#87b5cc');m.material=glass;box(j*2-1,.45,13.8,.12,4.75,.18,'#335e75')}
 box(0,0,13.85,2.1,4.5,.16,'#416f86','center-exit');sign('ԵԼՔ',0,4.8,13.7,3,.55,Math.PI,'center-exit');
 for(let j=-5;j<=5;j++)box(j*2,0,0,.025,.012,28,'#aebdc0');
 for(let j=-6;j<=6;j++)box(0,.012,j*2,24,.012,.025,'#aebdc0');
 for(let z of [-10,-5,0,5,10]){for(let s of [-1,1])box(s*10.8,0,z,.45,5.8,.5,'#346b84');box(0,5.65,z,8,.1,.25,'#f7ffff')}
 box(0,0,-8,5,1.1,1.4,'#195575','youthguide');box(0,1.1,-8,5.3,.12,1.6,'#c4d9df','youthguide');box(0,.015,8,4,.035,5,'#305f7d');
 sign('YO • ԸՆԴՈՒՆԱՐԱՆ',0,3.7,-13.8,9,1.4);
 sign('Սովորիր, գործիր, ստեղծիր ապագան',0,4.8,-13.75,13,.8);
 const logo=B.MeshBuilder.CreatePlane('YO logo',{size:1.45,sideOrientation:B.Mesh.DOUBLESIDE},scene);logo.position.set(0,2.05,-13.65);const lm=new B.StandardMaterial('logo-material',scene);lm.diffuseTexture=new B.Texture('assets/yo-logo.webp',scene);lm.diffuseTexture.hasAlpha=true;lm.useAlphaFromDiffuseTexture=true;lm.emissiveColor=B.Color3.White();logo.material=lm;
 box(8,0,-13.45,3.2,3.5,.35,'#829ca9','youthlift');for(let x of [7.25,8.75])box(x,.15,-13.2,1.43,3,.15,'#bcd0d8','youthlift');sign('ՎԵՐԵԼԱԿ · 1',8,3.95,-13.1,3.3,.65,0,'youthlift');
 box(-8,0,-13.35,3.8,2.8,.18,'#aac5cc','youthplan');sign('ՀԱՏԱԿԱԳԻԾ',-8,3.2,-13.1,3.8,.7,0,'youthplan');sign('ՍԵՂՄԵՔ · 6 ՍՐԱՀ',-8,1.7,-13.17,3.4,.75,0,'youthplan');
 sign('ԹՎԱՅԻՆ ՈՒՂԵՑՈՒՅՑ',0,2.55,-9.1,3.5,.6,0,'youthguide');sign('ԻՆՉՊԵ՞Ս ԿԱՐՈՂ ԵՄ ՕԳՆԵԼ',0,.7,-7.16,3.7,.52,0,'youthguide');
 // Simple guide figure, preserving the information desk action.
 box(0,.6,-9.35,.5,1.0,.35,'#244c6c','youthguide');const head=B.MeshBuilder.CreateSphere('guide',{diameter:.46,segments:12},scene);head.position.set(0,1.82,-9.35);head.material=material('#c4a38c');action(head,'youthguide');
 const welcome=sign('Բարի գալուստ YO',-4.4,2.7,-13.4,3,.7);
 sign('YO · ԾԱՌԱՅՈՒԹՅՈՒՆՆԵՐ',4.4,2.7,-13.4,3,.7);
 const names=['Տաղավարներ','Հնարավորություններ','Քարտեզ','Շարժունություն','Կամավորություն','Հայտարարություններ'];
 for(let i=0;i<6;i++){const side=i<3?-1:1,z=7-(i%3)*7,x=side*11.8,id='room-enter:'+(i+1);
 for(const dz of [-1.25,1.25])box(x,0,z+dz,.26,3.15,.2,'#235674',id);
 box(x,3,z,.26,.16,2.7,'#235674',id);box(x+side*.06,.02,z,.08,2.98,2.25,'#173746',id);
 const a=box(x-side*.2,0,z-.53,.14,2.8,1.03,'#88bccb',id),b=box(x-side*.2,0,z+.53,.14,2.8,1.03,'#88bccb',id),indicator=box(x-side*.35,3.15,z,.16,.16,1.5,'#62bc83',id);
 doors.push({a,b,indicator,x,z,i:i+1});sign(names[i],x-side*.24,3.65,z,3.8,.75,side*Math.PI/2,id)}
 for(const s of [-1,1]){box(s*5.8,.02,-1,3,.04,9,'#c1d6da');box(s*6,.4,10,3,.45,1.1,'#477d92');box(s*6,.85,10.45,3,.65,.2,'#477d92');box(s*6,0,10,3,.4,.9,'#b0bdc1');for(const z of [-4,3]){box(s*7.6,0,z,.8,.65,.8,'#e0e6e5');const plant=B.MeshBuilder.CreateSphere('plant',{diameter:1.3,segments:12},scene);plant.position.set(s*7.6,1.12,z);plant.material=material('#568b69')}}
 let msg='',visible=false,width=0,height=0;
 return {
 render(data){const w=sourceCanvas.clientWidth,h=sourceCanvas.clientHeight;if(!w||!h)return false;canvas.style.display='block';sourceCanvas.style.opacity='0';visible=true;if(width!==w||height!==h){width=w;height=h;engine.resize()}
 const p=data.camera;camera.position.set(p.x,1.7,p.z);camera.setTarget(new B.Vector3(p.x+Math.sin(p.yaw)*10,1.7,p.z-Math.cos(p.yaw)*10));
 for(const d of doors){const open=!data.roomClosed?.includes(d.i),near=open&&Math.hypot(p.x-d.x,p.z-d.z)<3.8;d.a.position.z+=(d.z-.53-(near?.85:0)-d.a.position.z)*.12;d.b.position.z+=(d.z+.53+(near?.85:0)-d.b.position.z)*.12;d.indicator.material=material(open?'#62bc83':'#c44e4e')}
 const next=data.lobbyMessage||'Բարի գալուստ YO';if(msg!==next){msg=next;welcome(next)}scene.render();return true},
 pick(x,y){if(!visible)return null;const r=canvas.getBoundingClientRect();const result=scene.pick((x-r.left)*engine.getRenderWidth()/r.width,(y-r.top)*engine.getRenderHeight()/r.height,m=>m.isPickable);return result?.pickedMesh?.metadata?.action||null},
 hide(){visible=false;canvas.style.display='none';sourceCanvas.style.opacity='1'},
 stats(){return {fps:Math.round(engine.getFps()),meshes:scene.meshes.length,width:engine.getRenderWidth(),height:engine.getRenderHeight()}},
 dispose(){scene.dispose();engine.dispose();canvas.remove()}
 };
 }catch(e){scene?.dispose();engine?.dispose();canvas.remove();throw e}
}
