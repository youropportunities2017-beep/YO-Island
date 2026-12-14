(function(root){
 'use strict';
 function point(x,z){if(!Number.isFinite(x)||!Number.isFinite(z))return null;x=Math.round(x*10)/10;z=Math.round(z*10)/10;return x*x/175**2+z*z/187**2<1?{x,z}:null}
 function nearest(x,z,districts){return districts.reduce((best,d)=>!best||Math.hypot(x-d[4],z-d[5])<Math.hypot(x-best[4],z-best[5])?d:best,null)?.[0]||'center'}
 function mount(svg,form,districts){
  const marker=svg.querySelector('#signDraft'),status=document.getElementById('signMapStatus'),x=form.elements.x,z=form.elements.z;
  function preview(){const p=x.value!==''&&z.value!==''?point(Number(x.value),Number(z.value)):null;marker.style.display=p?'':'none';if(p){marker.setAttribute('cx',p.x);marker.setAttribute('cy',p.z)}status.textContent=p?'X: '+p.x+' · Z: '+p.z:'Ընտրեք կղզու սահմաններում գտնվող կետ։'}
  function choose(a,b){const p=point(a,b);if(!p){status.textContent='Ընտրեք կղզու սահմաններում գտնվող կետ։';return}x.value=p.x;z.value=p.z;form.elements.district.value=nearest(p.x,p.z,districts);preview()}
  svg.addEventListener('click',e=>{const matrix=svg.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());choose(p.x,p.y)});
  svg.addEventListener('keydown',e=>{const moves={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(!moves[e.key])return;e.preventDefault();const [dx,dz]=moves[e.key],step=e.shiftKey?10:1;choose(Number(x.value)+dx*step,Number(z.value)+dz*step)});
  x.addEventListener('input',preview);z.addEventListener('input',preview);preview();
 }
 root.YOVisualObjects=Object.freeze({point,nearest,mount});
})(globalThis);
