(function(root){
'use strict';
const key='yo-visitor-settings-v1';
function normalize(v,fallback='hy'){const valid=c=>typeof c==='string'&&/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(c);return {language:valid(v?.language)?v.language:valid(fallback)?fallback:'hy',camera:['first','third','aerial'].includes(v?.camera)?v.camera:'first',volume:typeof v?.volume==='number'&&Number.isFinite(v.volume)?Math.max(0,Math.min(1,v.volume)):1,largeText:v?.textSize==='large'||v?.textSize==='extra'||v?.textSize===undefined&&v?.largeText===true,contrast:v?.contrast===true,textSize:v?.textSize==='extra'?'extra':v?.textSize==='large'||v?.textSize===undefined&&v?.largeText===true?'large':'normal',largeControls:v?.largeControls===true,motion:['auto','reduce','full'].includes(v?.motion)?v.motion:'auto'}}
function read(storage,fallback){try{return normalize(JSON.parse(storage.getItem(key)||'{}'),fallback)}catch{return normalize(null,fallback)}}
function save(storage,v){const p=normalize(v);try{storage.setItem(key,JSON.stringify(p))}catch{}return p}
function reducedMotion(p,system=false){return p?.motion==='reduce'||p?.motion!=='full'&&system===true}
root.YOVisitorSettings=Object.freeze({key,normalize,read,save,reducedMotion});
})(globalThis);
