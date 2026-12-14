import {STUDIO_KEY,ROOM_TYPES,defaults,validate,loadStudio,buildingPlan,roomSpec} from './world-kit.mjs';
import {roomBlueprint} from './scene-builder.mjs';
const $=id=>document.getElementById(id);
let config=loadStudio({getItem:key=>localStorage.getItem(key)},true),selected=1,plan=null;
const status=s=>$('status').textContent=s;
for(const r of ROOM_TYPES.slice(1)){const o=document.createElement('option');o.value=r.id;o.textContent=r.title;$('room').append(o)}
function current(){return config.rooms.find(r=>r.id===selected)}
function render(){
 const r=current(),spec=ROOM_TYPES[selected];$('room').value=selected;$('accent').value=r.accent;$('swatch').style.background=r.accent;$('services').textContent='Գործառույթներ՝ '+window.YOFunctional.list(selected).map(s=>s.label).join(' · ');
 const blueprint=roomBlueprint(roomSpec(selected,config));$('sceneExport').disabled=!blueprint;$('sceneInfo').textContent=blueprint?blueprint.commands.length+' վերօգտագործվող բաղադրիչ · Scene Builder':'Այս սրահը դեռ ունի անհատական կառուցվածք';
 $('terminals').replaceChildren();r.terminals.forEach((t,i)=>{const l=document.createElement('label'),input=document.createElement('input');input.id='terminal-'+i;input.maxLength=100;input.value=t.label;l.htmlFor=input.id;l.textContent='Տերմինալ '+(i+1)+' · '+spec.terminals[i].action;input.addEventListener('input',()=>t.label=input.value);$('terminals').append(l,input)});
}
$('room').addEventListener('change',()=>{selected=Number($('room').value);render()});
$('accent').addEventListener('input',()=>{current().accent=$('accent').value;$('swatch').style.background=current().accent});
function store(){try{const validated=validate(config);localStorage.setItem(STUDIO_KEY,JSON.stringify(validated));config=validated;status('Պահպանված է։ Բացեք 3D նախադիտումը։');return true}catch(e){status('Չհաջողվեց պահպանել՝ '+e.message);return false}}
$('save').onclick=()=>store();
function download(obj,name){const u=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('export').onclick=()=>{try{download(validate(config),'yo-room-studio.json');status('JSON փաթեթը պատրաստ է։')}catch(e){status(e.message)}};
$('sceneExport').onclick=()=>{try{const bp=roomBlueprint(roomSpec(selected,validate(config)));if(bp)download(bp,'yo-room-scene-'+selected+'.json')}catch(e){status(e.message)}};
$('reset').onclick=()=>{if(confirm('Վերականգնե՞լ սկզբնական կարգավորումները։')){config=defaults();render();store()}};
$('import').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>65536)throw Error('Ֆայլը չափազանց մեծ է');config=validate(JSON.parse(await f.text()));render();status('Ներմուծված է։ Սեղմեք պահպանել։')}catch(err){status('Ներմուծման սխալ՝ '+err.message)}finally{e.target.value=''}};
function generate(){try{plan=buildingPlan(Number($('floors').value),Number($('count').value),$('style').value);$('plan').replaceChildren();for(const f of [...plan.floors].reverse()){const div=document.createElement('div'),heading=document.createElement('strong'),rooms=document.createElement('div');div.className='floor';heading.textContent='Հարկ '+f.floor;rooms.className='rooms';for(const r of f.rooms){const el=document.createElement('span');el.className='room';el.textContent=r.id+' · '+r.side;rooms.append(el)}div.append(heading,rooms);$('plan').append(div)}$('planStatus').textContent=plan.floors.length+' հարկ · '+plan.floors.reduce((n,f)=>n+f.rooms.length,0)+' նախատեսվող սրահ';return true}catch(e){plan=null;$('plan').replaceChildren();$('planStatus').textContent=e.message;return false}}
$('generate').onclick=generate;$('planExport').onclick=()=>{if(generate())download(plan,'yo-building-plan.json')};
render();generate();
