// Mobile-friendly expandable visitor menu. No settings or credentials are persisted.
(function(){
 const toggle=document.getElementById('menuToggle'),menu=document.getElementById('cityMenu');
 if(!toggle||!menu)return;
 function label(open){
  return (open?'✕ ':'☰ ')+window.YOLocalization.t(open?'closeMenu':'menu',document.documentElement.lang);
 }
 function setOpen(open){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=label(open)}
 toggle.addEventListener('click',()=>setOpen(menu.hidden));
 menu.addEventListener('click',e=>{if(e.target.closest('button[data-view]'))setOpen(false)});
 document.addEventListener('yo-language-change',()=>setOpen(!menu.hidden));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setOpen(false);toggle.focus()}});
 setOpen(false);
})();