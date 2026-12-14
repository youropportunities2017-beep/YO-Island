'use strict';
(function(){
 const $=id=>document.getElementById(id),cms=window.YOCMS,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let data=cms.read(),id=0,revision=null,busy=false;
 const roomName=n=>n<7?FLOORS[0][n+1]:window.YOUpperFloors.get(n)?.title;
 $('cmsRoom').innerHTML=Array.from({length:6},(_,i)=>'<optgroup label="'+esc('Հարկ '+(i+1)+' · '+FLOORS[i][0])+'">'+cms.ids.filter(n=>(n<7?1:window.YOUpperFloors.byRoom(n)?.floor)===i+1).map(n=>'<option value="'+n+'">'+esc(roomName(n))+'</option>').join('')+'</optgroup>').join('');
 function status(s){$('message').textContent=s}
 function card(v={}){const el=document.createElement('article');el.style.display='block';el.innerHTML='<label>Վերնագիր<input class="cmsTitle" maxlength="120" value="'+esc(v.title)+'"></label><label>Նկարագրություն<textarea class="cmsBody" maxlength="2000">'+esc(v.body)+'</textarea></label><label>Արտաքին հղում<input class="cmsUrl" type="url" maxlength="2000" value="'+esc(v.url)+'"></label><button class="danger" data-remove-card>Հեռացնել քարտը</button>';$('cmsCards').append(el)}
 function draft(){return {intro:$('cmsIntro').value,cards:Array.from($('cmsCards').children,e=>({title:e.querySelector('.cmsTitle').value,body:e.querySelector('.cmsBody').value,url:e.querySelector('.cmsUrl').value}))}}
 function preview(){const r=cms.normalize({version:1,rooms:{[id]:draft()}}).rooms[id];$('cmsPreview').innerHTML=r?'<p>'+esc(r.intro)+'</p>'+r.cards.map(c=>'<article style="display:block"><b>'+esc(c.title)+'</b><p>'+esc(c.body)+'</p>'+(c.url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(c.url)+'">Մանրամասներ</a>':'')+'</article>').join(''):'<p>Լրացուցիչ բովանդակություն չկա։</p>'}
 function load(){const r=data.rooms[id]||{intro:'',cards:[]};$('cmsIntro').value=r.intro;$('cmsCards').replaceChildren();r.cards.forEach(card);preview()}
 function save(){try{data=cms.save({version:1,rooms:{...data.rooms,[id]:draft()}});load();status('Պահպանված է այս դիտարկիչում։')}catch{status('Չհաջողվեց պահպանել։')}}
 $('cmsRoom').onchange=()=>{if(JSON.stringify(draft())!==JSON.stringify(data.rooms[id]||{intro:'',cards:[]})&&!confirm('Չպահպանված փոփոխությունները թողնե՞լ։')){$('cmsRoom').value=String(id);return}id=Number($('cmsRoom').value);load();status('')};
 $('cmsAdd').onclick=()=>{if($('cmsCards').children.length<20){card();preview()}else status('Առավելագույնը 20 քարտ մեկ սրահում։')};
 $('cmsCards').onclick=e=>{const b=e.target.closest('[data-remove-card]');if(b){b.closest('article').remove();preview()}};
 $('cmsCards').oninput=preview;$('cmsIntro').oninput=preview;$('cmsSave').onclick=save;
 $('cmsClear').onclick=()=>{if(!confirm('Մաքրե՞լ այս սրահի լրացուցիչ բովանդակությունը։'))return;$('cmsIntro').value='';$('cmsCards').replaceChildren();save()};
 $('cmsExport').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='yo-center-cms.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
 $('cmsImport').onchange=async()=>{const f=$('cmsImport').files[0];if(!f)return;try{if(f.size>500000)throw Error('size');const v=cms.parse(await f.text());if(confirm('Փոխարինե՞լ պահպանված բոլոր CMS տվյալները։')){data=cms.save(v);load();status('Ներմուծված է։')}}catch{status('Անվավեր CMS ֆայլ։')}finally{$('cmsImport').value=''}};
 function statusServer(s){$('cmsServerStatus').textContent=s}
 function lock(v){busy=v;$('cmsLoadServer').disabled=v;$('cmsCheckServer').disabled=v;$('cmsPublish').disabled=v||revision===null}
 async function checkServer(replace){if(busy)return;if(replace&&!confirm('Փոխարինե՞լ տեղական սևագիրը հանրային տարբերակով։'))return;lock(true);try{const v=await cms.fetchPublished();if(replace){data=cms.save(v.data);load()}revision=v.revision;statusServer('Հանրային տարբերակ՝ '+revision)}catch{revision=null;statusServer('Սերվերը հասանելի չէ կամ դեռ կարգավորված չէ։')}finally{lock(false)}}
 $('cmsCheckServer').onclick=()=>checkServer(false);
 $('cmsLoadServer').onclick=()=>checkServer(true);
 $('cmsPublish').onclick=async()=>{if(busy||revision===null)return;const token=$('cmsToken').value;$('cmsToken').value='';if(token.length<32){statusServer('Մուտքագրեք գաղտնի բանալին։');return}if(JSON.stringify(draft())!==JSON.stringify(data.rooms[id]||{intro:'',cards:[]})){statusServer('Նախ պահպանեք ընթացիկ սրահի սևագիրը։');return}if(!confirm('Փոխարինե՞լ բոլոր հանրային սրահների բովանդակությունը պահպանված տեղական տարբերակով։'))return;lock(true);try{const v=await cms.publish(revision,data,token);revision=v.revision;statusServer('Հրապարակված է՝ տարբերակ '+revision)}catch(e){revision=null;statusServer('Հրապարակումը չհաջողվեց։ '+e.message+'։ Ստուգեք հանրային տարբերակը։')}finally{lock(false)}};
 load();
})();
