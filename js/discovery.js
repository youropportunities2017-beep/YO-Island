(function(root){
 'use strict';
 const tasks=Object.freeze([
  {id:'reception',title:'Ծանոթացիր ընդունարանին',description:'Մտիր 3D ընդունարան։',view:'center',event:'room:0'},
  {id:'map',title:'Բացահայտիր քաղաքի քարտեզը',description:'Բացիր քաղաքի քարտեզը և ուսումնասիրիր թաղամասերը։',view:'map',event:'panel:map'},
  {id:'lift',title:'Ծանոթացիր վերելակին',description:'Բացիր հարկերի ցանկը։',view:'youthlift',event:'panel:youthlift'},
  {id:'learning',title:'Այցելիր ուսումնական հարկը',description:'Մտիր երկրորդ հարկի միջանցք կամ սրահ։',view:'floor2',event:'floor:2'},
  {id:'opportunities',title:'Բացահայտիր հնարավորությունները',description:'Բացիր հնարավորությունների սրահի տեղեկությունները։',view:'youthroom:2',event:'panel:youthroom:2'},
  {id:'media',title:'Այցելիր մեդիայի հարկը',description:'Մտիր վեցերորդ հարկի միջանցք կամ սրահ։',view:'floor6',event:'floor:6'}
 ].map(Object.freeze));
 const key='yo-discovery-v1';
 function normalize(input){return Array.isArray(input)?tasks.filter(t=>input.includes(t.id)).map(t=>t.id):[]}
 function read(storage){try{return normalize(JSON.parse(storage.getItem(key)||'[]'))}catch{return []}}
 function save(storage,done){try{storage.setItem(key,JSON.stringify(normalize(done)))}catch{}}
 function record(done,event){return normalize([...normalize(done),...tasks.filter(t=>t.event===event).map(t=>t.id)])}
 root.YODiscovery=Object.freeze({tasks,normalize,read,save,record});
})(globalThis);
