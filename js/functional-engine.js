/* Shared service definitions for visitor panels and 3D interaction. */
(function(root){
 'use strict';
 const service=(id,label,view)=>Object.freeze({id,label,view});
 const services=Object.freeze({
  guide:service('guide','Թվային ուղեցույց','youthguide'),
  lift:service('lift','Վերելակ','youthlift'),
  floorplan:service('floorplan','Հատակագիծ','youthplan'),
  partners:service('partners','Գործընկեր կազմակերպություններ','youthroom:1'),
  opportunities:service('opportunities','Հնարավորություններ','youthroom:2'),
  calendar:service('calendar','Ամենամյա օրացույց','annualcalendar'),
  deadlines:service('deadlines','Վերջնաժամկետներ','youthdeadlines'),
  hot:service('hot','Թեժ վերջնաժամկետներ','youthhot'),
  latest:service('latest','Վերջին հրապարակումներ','youthlatest'),
  map:service('map','Քաղաքի քարտեզ','map'),
  transport:service('transport','Տրանսպորտ','transport'),
  mobility:service('mobility','Երիտասարդական շարժունություն','youthroom:4'),
  volunteer:service('volunteer','Կամավորական հնարավորություններ','youthroom:5'),
  notices:service('notices','Հայտարարություններ','youthroom:6'),
  updates:service('updates','Կենտրոնի ծանուցումներ','youthupdates')
 });
 const roomServices=Object.freeze([
  ['guide','lift','floorplan'],['partners'],['opportunities','calendar','deadlines','hot','latest'],['map','floorplan','transport'],['mobility','transport','map'],['volunteer','deadlines'],['notices','updates']
 ].map(Object.freeze));
 function list(room){return (roomServices[room]||[]).map(id=>services[id]);}
 // A closed room or center must be rejected by the caller before dispatch.
 function resolve(room,action,districtIds=[]){
  if(!Number.isInteger(room)||room<0||room>6||typeof action!=='string')return null;
  if(room===0){
   if(/^room-enter:[1-6]$/.test(action))return {kind:'enter',room:Number(action.split(':')[1])};
   if(action==='center-exit')return {kind:'exit'};
  }else if(action==='room-return')return {kind:'return'};
  if(list(room).some(s=>s.view===action))return {kind:'panel',view:action};
  if((room===1&&/^booth:[1-6]$/.test(action))||
     (room===2&&/^topic:[0-5]$/.test(action))||
     (room===3&&action.startsWith('mapdistrict:')&&districtIds.includes(action.slice(12)))||
     ([4,5].includes(room)&&action==='roomguide:'+room))
   return {kind:'panel',view:action};
  return null;
 }
 root.YOFunctional=Object.freeze({services,list,resolve});
})(globalThis);
