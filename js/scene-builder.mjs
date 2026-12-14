// Declarative reusable room scenes. No engine-specific objects in the blueprints.
const box=(...args)=>({type:'box',args}),sign=(...args)=>({type:'sign',args}),chair=(...args)=>({type:'chair',args});
export function roomBlueprint(spec){
 const {id,accent}=spec,commands=[];
 if(id===4){
  for(const side of [-1,1])commands.push(box(side*6,0,-4,2.5,1.1,2,accent),box(side*6,1.1,-4,1.9,1.2,.15,'#25455d'),sign(side<0?'ՄԵՏՐՈ':'ՔԱՂԱՔԱՅԻՆ ՏՐԱՆՍՊՈՐՏ',side*6,1.75,-3.89,1.7,.9),box(side*6,0,4,3,.48,1.1,'#587d93'));
  commands.push(sign('ԵՐԹՈՒՂԻՆԵՐ · ՏԵՂԵԿԱՏՎՈՒԹՅՈՒՆ',0,1.1,-10.6,12,.8));
 }else if(id===5){
  for(const side of [-1,1])for(const z of [-5,2])commands.push(box(side*5.7,0,z,3,.85,2,accent),box(side*5.7,.85,z,3.2,.12,2.2,'#e3dbcc'),chair(side*5.7,z+1.65));
  commands.push(sign('ՏԵՂԱԿԱՆ ԵՎ ՄԻՋԱԶԳԱՅԻՆ ԿԱՄԱՎՈՐՈՒԹՅՈՒՆ',0,1.1,-10.65,13,.75));
 }else if(id===6){
  commands.push(sign('YO · ՊԱՇՏՈՆԱԿԱՆ ՀԱՅՏԱՐԱՐՈՒԹՅՈՒՆՆԵՐ',0,1.5,-10.65,13,1.2));
  for(const side of [-1,1])for(let j=0;j<3;j++)commands.push({...sign('ՏԵՂԵԿԱՏՎԱԿԱՆ ՎԱՀԱՆԱԿ',side*8.45,2,[-5,0,5][j],3.5,1.8,-side*Math.PI/2),screen:j+(side>0?3:0),action:'youthupdates'});
  commands.push({...sign('ԲՈԼՈՐ ՀԱՅՏԱՐԱՐՈՒԹՅՈՒՆՆԵՐԸ',0,2.6,-10.55,8,.8),action:'youthroom:6'});
  for(const z of [-2,2])for(const side of [-1,1])commands.push(box(side*5.5,0,z,2.8,.48,.8,accent));
 }else return null;
 for(const t of spec.terminals)commands.push({type:'terminal',args:[{...t,accent}]});
 return {version:1,room:id,commands};
}
export function assembleScene(blueprint,adapter){
 if(!blueprint||blueprint.version!==1)throw Error('Invalid scene');
 for(const cmd of blueprint.commands){
  if(!['box','sign','chair','terminal'].includes(cmd.type))throw Error('Unknown component');
  const result=adapter[cmd.type](...cmd.args);
  if(cmd.action)adapter.action(cmd.action);
  if(Number.isInteger(cmd.screen))adapter.screen(cmd.screen,result);
 }
}
