(function(root){
 'use strict';
 const key='yo-citizen-demo';
 const halls=new Set([7,16,25,34,43]);
 const validRoom=id=>Number.isInteger(id)&&id>=0&&id<=49&&!halls.has(id);
 function normalize(raw){
  if(!raw||typeof raw.name!=='string'||typeof raw.id!=='string'||!raw.name.trim())return null;
  const rooms=Array.isArray(raw.rooms)?[...new Set(raw.rooms.filter(validRoom))]:[];
  const stamps=Array.isArray(raw.stamps)?raw.stamps.filter(v=>typeof v==='string'&&Number.isFinite(Date.parse(v))).slice(-100):[];
  return {name:raw.name.trim().slice(0,32),id:raw.id.slice(0,40),stamps,rooms,coins:0};
 }
 function read(storage){try{return normalize(JSON.parse(storage.getItem(key)||'null'))}catch{return null}}
 function save(storage,profile){try{const p=normalize(profile);if(!p)return false;storage.setItem(key,JSON.stringify(p));return true}catch{return false}}
 function visit(profile,id){const p=normalize(profile);if(!p||!validRoom(id))return p;return {...p,rooms:[...new Set([...p.rooms,id])]}}
 function remove(storage){try{storage.removeItem(key);return true}catch{return false}}
 root.YOPassport=Object.freeze({normalize,read,save,visit,remove,validRoom});
})(globalThis);
