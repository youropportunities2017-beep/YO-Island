'use strict';
const CITY_KEY='yo-island-v1-preview';
const CITY_DEFAULTS={closed:['heritage','education','innovation','international','civil','business','media','arts','eco','coast','residential'],cityClosed:false,weatherMode:'live',manual:'clear',banners:[],hours:{},closedBuildings:['services','expo'],notices:[],lang:'hy',closures:[],buildings:[],opportunities:[],events:[],partners:[],staff:[],games:[],programs:[],history:[],roads:[],beacon:'blue',festival:false,mourning:false,transport:{segment:24,dwell:6},rooms:{},floorAccess:{},phase:1};
function cityRead(){try{const saved=JSON.parse(localStorage.getItem(CITY_KEY)||'{}');const merged={...structuredClone(CITY_DEFAULTS),...saved};if(!saved.phase){merged.closed=[...CITY_DEFAULTS.closed];merged.closedBuildings=[...new Set([...CITY_DEFAULTS.closedBuildings,...(saved.closedBuildings||[])])];merged.phase=1;citySave(merged)}return merged}catch{return structuredClone(CITY_DEFAULTS)}}
function citySave(s){localStorage.setItem(CITY_KEY,JSON.stringify(s))}
function cityClosedAt(s,kind,id,now=Date.now()){return (s.closures||[]).some(c=>c.kind===kind&&c.target===id&&(!c.start||Date.parse(c.start)<=now)&&(!c.end||Date.parse(c.end)>now))}
function cityHourOpen(s,id,now=new Date()){let h=s.hours?.[id];if(!h||h.always)return true;let t=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Yerevan',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);return h.start===h.end|| (h.start<h.end?t>=h.start&&t<h.end:t>=h.start||t<h.end)}
function cityDistrictClosed(s,id){return s.cityClosed||cityClosedAt(s,'city','all')||s.closed.includes(id)||cityClosedAt(s,'district',id)||!cityHourOpen(s,id)}
function cityBuildingClosed(s,id,district){return cityDistrictClosed(s,district)||s.closedBuildings.includes(id)||cityClosedAt(s,'building',id)||!cityHourOpen(s,id)}

function youthFloorOpen(s,n){return !cityBuildingClosed(s,'youth','center')&&n===1&&s.floorAccess?.[n]!==false}
function youthRoomOpen(s,i){return youthFloorOpen(s,1)&&s.rooms?.[i]!==false}
