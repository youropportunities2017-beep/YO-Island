(function(root){
 'use strict';
 const limit=24;
 const kinds=Object.freeze({sign:'Տեղեկատվական ցուցանակ',terminal:'Թվային տերմինալ',bench:'Նստարան',lamp:'Լուսատու',planter:'Ծաղկաման',bin:'Թափոնների տարա',bollard:'Սահմանազատող սյուն'});
 const materials=Object.freeze({original:'Սկզբնական',matte:'Անփայլ',metal:'Մետաղական',wood:'Փայտանման',stone:'Քարանման'});
 function appearance(o){const scale=Number(o.scale??1);return {scale:Number.isFinite(scale)?Math.max(.5,Math.min(2,scale)):1,color:typeof o.color==='string'&&/^#[0-9a-f]{6}$/i.test(o.color)?o.color.toLowerCase():'',material:Object.hasOwn(materials,o.material)?o.material:'original'}}
 const interactive=o=>o.kind==='sign'||o.kind==='terminal';
 const views=Object.freeze({map:'Քաղաքի քարտեզ',center:'Երիտասարդական կենտրոն',youthlatest:'Վերջին հրապարակումներ',youthhot:'Թեժ վերջնաժամկետներ',youthupdates:'Ծանուցումներ','world-events':'Միջոցառումներ',directory:'Հանրային տեղեկատու',guide:'Ուղեցույց'});
 const districts=Object.freeze(['center','heritage','education','innovation','international','civil','business','media','arts','eco','coast','residential']);
 const text=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 function normalize(o){
  if(!o||!/^sign-[a-z0-9-]{1,48}$/.test(o.id)||!text(o.title,80)||(o.kind!==undefined&&!Object.hasOwn(kinds,o.kind))||!districts.includes(o.district))return null;
  if(o.x===''||o.z===''||o.x==null||o.z==null)return null;
  const kind=o.kind||'sign';if((kind==='sign'||kind==='terminal')&&!Object.hasOwn(views,o.view))return null;
  const x=Number(o.x),z=Number(o.z),yaw=Number(o.yaw??0);
  if(![x,z,yaw].every(Number.isFinite)||x*x/175**2+z*z/187**2>=1||Math.abs(yaw)>360)return null;
  return {id:o.id,title:text(o.title,80),description:text(o.description,500),kind,view:kind==='sign'||kind==='terminal'?o.view:null,district:o.district,x,z,yaw,...appearance(o),hidden:o.hidden===true};
 }
 function list(input){const seen=new Set();return (Array.isArray(input)?input:[]).map(normalize).filter(o=>o&&!seen.has(o.id)&&seen.add(o.id)).slice(0,limit)}
 function visible(input,closed=[]){return list(input).filter(o=>!o.hidden&&!closed.includes(o.district))}
 function resolve(action,input,closed=[]){if(typeof action!=='string'||!action.startsWith('custom:'))return null;return visible(input,closed).find(o=>interactive(o)&&action==='custom:'+o.id)||null}
 function upsert(input,raw){const o=normalize(raw);if(!o)return null;const items=list(input),i=items.findIndex(v=>v.id===o.id);if(i>=0)items[i]=o;else if(items.length<limit)items.push(o);else return null;return items}
 function filter(input,{query='',kind='',district='',status=''}={}){const q=String(query).trim().toLowerCase();return list(input).filter(o=>(!kind||o.kind===kind)&&(!district||o.district===district)&&(!status||(status==='hidden'?o.hidden:!o.hidden))&&(!q||[o.title,o.description,kinds[o.kind],o.district].some(v=>v.toLowerCase().includes(q))))}
 function duplicate(input,id,newId){const items=list(input),o=items.find(v=>v.id===id);if(!o||items.some(v=>v.id===newId)||items.length>=limit)return null;const offsets=[[3,0],[-3,0],[0,3],[0,-3],[6,0],[-6,0],[0,6],[0,-6]];for(const [dx,dz] of offsets){const x=o.x+dx,z=o.z+dz;if(items.some(v=>Math.hypot(v.x-x,v.z-z)<2))continue;const copy=normalize({...o,id:newId,title:o.title.slice(0,65)+' (կրկնօրինակ)',x,z});if(copy)return upsert(items,copy)}return null}
 root.YOObjects=Object.freeze({limit,kinds,materials,appearance,interactive,views,districts,normalize,list,visible,resolve,upsert,filter,duplicate});
})(globalThis);
