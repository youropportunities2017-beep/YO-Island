import './three-city.js?v=environment2';
import {createBabylonReception} from './babylon-reception.js';
const original=window.YOThree;
const chosen=new URLSearchParams(location.search).get('engine')==='babylon'?'babylon':'three';
let loading=false,failed=false,adapter=null,active=false,samples=[],prev=0,shownBackend='';
const info=document.createElement('div');info.style.cssText='position:fixed;top:52px;right:8px;z-index:20;background:#12394e;color:white;padding:6px 8px;border-radius:8px;font:12px sans-serif;pointer-events:none';info.hidden=true;document.body.append(info);
function load(canvas){if(loading||failed||adapter)return;loading=true;const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/babylonjs@9.12.0/babylon.js';script.async=true;script.onload=()=>{try{adapter=createBabylonReception(window.BABYLON,canvas)}catch(e){failed=true;console.warn('Babylon preview init failed',e)}finally{loading=false}};script.onerror=()=>{loading=false;failed=true};document.head.append(script)}
function record(backend,data,details){if(shownBackend!==backend){samples=[];prev=0;shownBackend=backend}if(prev&&data.t-prev<250){samples.push(data.t-prev);if(samples.length>120)samples.shift()}prev=data.t;const fps=samples.length>=15?Math.round(1000/(samples.reduce((a,b)=>a+b,0)/samples.length)):null;info.hidden=false;info.textContent=backend+' · '+(fps===null?'FPS …':fps+' FPS')+(details?' · '+details.width+'×'+details.height:'');window.YOEnginePreviewStats={backend,fps,samples:samples.length,...details}}
function clear(){info.hidden=true;prev=0;samples=[];shownBackend=''}
if(original)window.YOThree={
 render(data){
 const lobby=data.inside&&!data.room&&data.cameraView==='first';
 if(chosen==='babylon'&&lobby){load(data.canvas);if(adapter&&!failed){try{if(!active){original.hide(data.canvas);active=true}if(adapter.render(data)){window.YORendererStatus='WebGL · Babylon.js reception preview';record('Babylon.js',data,adapter.stats());return true}}catch(e){failed=true;console.warn('Babylon preview render failed',e);adapter.dispose();adapter=null}}}
 if(active){adapter?.hide();active=false}
 const ok=original.render(data);
 if(lobby&&ok)record(chosen==='babylon'?(failed?'Three.js (fallback)':'Three.js (loading)'):'Three.js',data,null);else clear();
 return ok
 },
 pick(x,y){return active&&adapter?adapter.pick(x,y):original.pick(x,y)},
 hide(canvas){if(active){adapter?.hide();active=false}clear();original.hide(canvas)}
};

const qualitySelect=document.getElementById('qualitySelect');
if(qualitySelect){const q=new URLSearchParams(location.search).get('quality');qualitySelect.value=['low','balanced','high'].includes(q)?q:'auto';qualitySelect.addEventListener('change',()=>{const url=new URL(location.href);url.searchParams.set('quality',qualitySelect.value);location.assign(url.href)})}
