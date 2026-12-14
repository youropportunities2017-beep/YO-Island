(function(root){
 'use strict';
 const seasons=Object.freeze(['auto','winter','spring','summer','autumn']);
 const modes=Object.freeze(['auto','off']);
 function season(value,month){return seasons.slice(1).includes(value)?value:month===12||month<=2?'winter':month<=5?'spring':month<=8?'summer':'autumn'}
 function theme(settings,today,closed=[]){
  if(settings.cityClosed||settings.mourning||closed.includes('center')||settings.decorMode==='off')return null;
  const event=root.YOSmartBoards.theme(settings.events,today,closed,false);
  return event||(settings.festival?{title:'YO Island · Տոնական օր',color:'#e5b85d',preset:'festival'}:null);
 }
 function options(settings){return {season:seasons.includes(settings.season)?settings.season:'auto',decorMode:modes.includes(settings.decorMode)?settings.decorMode:'auto'}}
 root.YOEnvironment=Object.freeze({seasons,modes,season,theme,options});
})(globalThis);
