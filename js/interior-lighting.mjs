// Bounded indoor lighting presets. No dynamic shadow maps or extra textures on mobile.
const schemes=Object.freeze({
 neutral:Object.freeze({sky:'#f6fbff',ground:'#c7d4da',ambient:1.2,key:'#fff4df',fill:'#d6e7ff',strength:1.0}),
 warm:Object.freeze({sky:'#fff0d6',ground:'#c9b69f',ambient:1.05,key:'#ffe3ba',fill:'#e1edff',strength:.9}),
 studio:Object.freeze({sky:'#e4f0ff',ground:'#9daebd',ambient:1.05,key:'#eaf5ff',fill:'#bcd5ff',strength:1.15}),
 cinema:Object.freeze({sky:'#d8e3fc',ground:'#9c8a9e',ambient:.8,key:'#d7e4ff',fill:'#ffd7b0',strength:.72})
});
export function lightingProfile(layout,quality='balanced'){
 const kind=['cinema','music'].includes(layout)?'cinema':['lounge','gallery','library','archive','countries'].includes(layout)?'warm':['media','radio','podcast','lab'].includes(layout)?'studio':'neutral';
 const p=schemes[kind],level=['low','balanced','high'].includes(quality)?quality:'balanced';
 return {...p,kind,fillEnabled:level!=='low',keyIntensity:p.strength*(level==='low'?.72:1),fillIntensity:level==='high'?.43:level==='balanced'?.24:0};
}
const surfaces=Object.freeze({
 '#c5a47d':{metal:0,rough:.64},'#e6ddcd':{metal:0,rough:.65},'#40535e':{metal:.32,rough:.48},'#253c4f':{metal:.18,rough:.46},'#587b85':{metal:0,rough:.96},'#683f55':{metal:0,rough:.96},'#d6e0e3':{metal:0,rough:.73}
});
export function surfaceProfile(color){return {...(surfaces[color]||{metal:0,rough:.82})}}
