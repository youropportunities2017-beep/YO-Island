// Mobile-friendly expandable visitor menu. No settings or credentials are persisted.
(function(){
 const toggle=document.getElementById('menuToggle'),menu=document.getElementById('cityMenu');
 if(!toggle||!menu)return;
 function label(open){
  const lang=document.documentElement.lang;
  return (open?'✕ ':'☰ ')+(lang==='en'?(open?'Close menu':'Menu'):lang==='ru'?(open?'Закрыть меню':'Меню'):(open?'Փակել մենյուն':'Մենյու'));
 }
 function setOpen(open){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=label(open)}
 toggle.addEventListener('click',()=>setOpen(menu.hidden));
 menu.addEventListener('click',e=>{if(e.target.closest('button[data-view]'))setOpen(false)});
 document.getElementById('lang').addEventListener('change',()=>setOpen(!menu.hidden));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setOpen(false);toggle.focus()}});
 setOpen(false);
})();