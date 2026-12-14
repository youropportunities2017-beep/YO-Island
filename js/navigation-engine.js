/* Shared indoor collision rules and bounded grid routing. */
(function(root){
 'use strict';
 function walkable(room,x,z){
  if(!Number.isInteger(room)||room<0||room>49||!Number.isFinite(x)||!Number.isFinite(z))return false;
  if(!room)return !(x<-11.3||x>11.3||z<-13.2||z>13.2||(Math.abs(x)<3&&z>-9&&z<-7)||(Math.abs(x)>4.4&&Math.abs(x)<7.6&&z>9.2&&z<10.8));
  if(Math.abs(x)>8.4||Math.abs(z)>10.4)return false;
  if(room===2&&Math.hypot(x,z+1)<2.6)return false;
  if(room===3&&Math.abs(x)<3.6&&z>-7.7&&z<-2.3)return false;
  if(room===1){const ax=Math.abs(x);if(ax>7.95)return false;for(const row of [-6,-1,4]){if(ax>5.05&&Math.abs(z-(row-1.25))<.9)return false;if(Math.abs(ax-6.9)<1.15&&Math.abs(z-(row+1.15))<.85)return false;if(ax>4.35&&ax<4.95&&Math.abs(Math.abs(z-row)-2.08)<.34)return false}}
  if(((room>=8&&room!==16&&room!==25&&room!==34&&room!==43)||[4,5].includes(room))&&Math.abs(x)>4.3)return false;
  if([17,19,20,28,31,32].includes(room)&&Math.abs(x)<4.3&&z<-6.1)return false;
  return true;
 }
 function segment(room,a,b){
  if(!a||!b||!walkable(room,a.x,a.z)||!walkable(room,b.x,b.z))return false;
  const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.12);
  for(let i=1;i<n;i++)if(!walkable(room,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
  return true;
 }
 function route(room,start,end){
  if(!start||!end||!walkable(room,start.x,start.z)||!walkable(room,end.x,end.z))return null;
  if(segment(room,start,end))return [{x:end.x,z:end.z}];
  const step=.5,key=(x,z)=>x+','+z,point=(x,z)=>({x:x*step,z:z*step});
  function near(p){const a=Math.round(p.x/step),b=Math.round(p.z/step),out=[];for(let x=a-2;x<=a+2;x++)for(let z=b-2;z<=b+2;z++){const q=point(x,z);if(segment(room,p,q))out.push({x,z,d:Math.hypot(p.x-q.x,p.z-q.z)})}return out.sort((a,b)=>a.d-b.d)}
  const starts=near(start),ends=near(end),goals=new Set(ends.map(p=>key(p.x,p.z)));if(!starts.length||!ends.length)return null;
  const open=[],cost=new Map(),parent=new Map(),h=(x,z)=>Math.hypot(x*step-end.x,z*step-end.z);
  for(const s of starts){const k=key(s.x,s.z);cost.set(k,s.d);parent.set(k,null);open.push({...s,k,g:s.d,f:s.d+h(s.x,s.z)})}
  for(let iter=0;open.length&&iter<10000;iter++){
   open.sort((a,b)=>b.f-a.f);const cur=open.pop();if(cur.g!==cost.get(cur.k))continue;
   if(goals.has(cur.k)){const result=[{x:end.x,z:end.z}];let k=cur.k;while(k!==null){const [x,z]=k.split(',').map(Number);result.unshift(point(x,z));k=parent.get(k)}let from=start,clean=[];while(result.length){let j=result.length-1;while(j>0&&!segment(room,from,result[j]))j--;if(!segment(room,from,result[j]))return null;from=result[j];clean.push(from);result.splice(0,j+1)}return clean}
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    const x=cur.x+dx,z=cur.z+dz,k=key(x,z),g=cur.g+step*Math.hypot(dx,dz);
    if(g>=(cost.get(k)??Infinity)||!segment(room,point(cur.x,cur.z),point(x,z)))continue;
    cost.set(k,g);parent.set(k,cur.k);open.push({x,z,k,g,f:g+h(x,z)});
   }
  }
  return null;
 }
 function exitPoint(room){return {x:0,z:room===0?12:9.5}}
 root.YONavigation=Object.freeze({walkable,segment,route,exitPoint});
})(globalThis);
