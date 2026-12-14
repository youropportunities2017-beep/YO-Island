// Render quality only: never changes navigation, access or service availability.
export const QUALITY=Object.freeze({
 low:Object.freeze({maxRatio:.8,particles:180,far:380}),
 balanced:Object.freeze({maxRatio:1.1,particles:360,far:700}),
 high:Object.freeze({maxRatio:1.5,particles:600,far:1100})
});
const levels=['low','balanced','high'];
export function createOptimizer({mode='auto',deviceRatio=1,memory=0,cores=0}={}){
 if(!['auto',...levels].includes(mode))mode='auto';
 let level=mode==='auto'?((memory>0&&memory<=4)||(cores>0&&cores<=4)?0:2):levels.indexOf(mode);
 let frames=[],previous=null,lastChange=-Infinity,slow=0,fast=0,fps=null;
 function profile(){const name=levels[level],p=QUALITY[name];return {mode,name,ratio:Math.min(Math.max(.5,deviceRatio||1),p.maxRatio),particles:p.particles,far:p.far,fps}}
 return {
  sample(t){
   if(!Number.isFinite(t))return profile();
   const dt=previous===null?0:t-previous;previous=t;
   if(dt<=0||dt>250){frames=[];slow=fast=0;return profile()}
   frames.push(dt);
   if(frames.length<90)return profile();
   fps=Math.round(1000/(frames.reduce((a,b)=>a+b,0)/frames.length));frames=[];
   if(mode==='auto'){
    slow=fps<30?slow+1:0;fast=fps>=55?fast+1:0;
    if(t-lastChange>=8000&&((slow>=2&&level>0)||(fast>=4&&level<2))){level+=slow>=2?-1:1;lastChange=t;slow=fast=0}
   }
   return profile();
  },
  setMode(next){if(!['auto',...levels].includes(next)||next===mode)return profile();mode=next;if(mode!=='auto')level=levels.indexOf(mode);previous=null;frames=[];slow=fast=0;fps=null;lastChange=-Infinity;return profile()},
  reset(){previous=null;frames=[];slow=fast=0;fps=null},
  profile
 };
}
