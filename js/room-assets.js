import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
export const ROOM_ASSETS={
 sofa:{url:'https://cdn.3dassets.dev/assets/26141/v1/model.glb',source:'https://3dassets.dev/assets/office-lobby-and-facilities-visitor-sofa-three-seat-0919a142',license:'CC0-1.0'},
 table:{url:'https://cdn.3dassets.dev/assets/26143/v1/model.glb',source:'https://3dassets.dev/assets/office-lobby-and-facilities-lobby-coffee-table-ffa0acc3',license:'CC0-1.0'}
};
const enabled=new URLSearchParams(location.search).get('models')==='1';
let loaderPromise;
const cache=new Map();
const status=window.YORoomAssetStatus={enabled,loaded:0,failed:0,assets:{}};
function getModel(id){
 if(!cache.has(id)){
  loaderPromise??=import('https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/GLTFLoader.js').then(({GLTFLoader})=>new GLTFLoader());
  cache.set(id,loaderPromise.then(loader=>loader.loadAsync(ROOM_ASSETS[id].url)).then(gltf=>{
   const source=gltf.scene;
   source.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(source);
   const size=bounds.getSize(new THREE.Vector3());
   if(bounds.isEmpty()||![size.x,size.y,size.z].every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid model bounds');
   status.assets[id]='loaded';
   return {source,bounds,size};
  }).catch(e=>{status.assets[id]='failed';throw e}));
 }
 return cache.get(id);
}
// Retain existing collision envelopes and interaction meshes until a valid model is ready.
export function placeRoomAsset(parent,id,{x,z,y=0,width,depth,height,action,fallback=[]}){
 if(!enabled||!ROOM_ASSETS[id])return;
 getModel(id).then(({source,bounds,size})=>{
  const model=source.clone(true);
  const scale=Math.min(width/size.x,depth/size.z,height/size.y);
  if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid model scale');
  const center=bounds.getCenter(new THREE.Vector3());
  model.scale.setScalar(scale);
  model.position.set(x-center.x*scale,y-bounds.min.y*scale,z-center.z*scale);
  model.traverse(o=>{if(o.isMesh&&action)o.userData.action=action});
  parent.add(model);
  for(const old of fallback)old.visible=false;
  status.loaded++;
 }).catch(e=>{status.failed++;console.warn('YO model fallback:',id,e.message)});
}
