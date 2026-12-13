/* Read-only public Blogger feed. No API key or credentials. */
(function(){
 const source='https://youropportunities2017.blogspot.com';
 const endpoint='/api/blogger-feed';
 const cacheKey='yo-blogger-feed-v1';
 let items=[],status='loading',updated=0,error='',busy=false;
 try{let v=JSON.parse(localStorage.getItem(cacheKey));if(Array.isArray(v?.items)){items=v.items;updated=v.updated||0;status='cached'}}catch{}
 function category(labels,title){let t=labels.join(' ').toLowerCase();let s=t+' '+title.toLowerCase();if(/կամավոր|volunteer|\besc\b/.test(s))return 'volunteer';if(/կրթաթոշակ|scholarship/.test(s))return 'scholarship';if(/դրամաշնորհ|grant/.test(s))return 'grant';if(/մրցույթ|competition|contest/.test(s))return 'competition';if(/դասընթաց|training|course/.test(s))return 'training';if(/երիտասարդ|պատանեկան|youth/.test(s))return 'youth';return 'other'}
 function normalize(e){let title=String(e.title?.$t||'');let labels=(e.category||[]).map(v=>String(v.term||''));let url=(e.link||[]).find(v=>v.rel==='alternate')?.href||'';let doc=new DOMParser().parseFromString(String(e.content?.$t||e.summary?.$t||''),'text/html');let raw=(doc.body.textContent||'').replace(/\s+/g,' ').trim();let deadline=raw.match(/⏳\s*Վերջնաժամկետը[^!\n]{0,100}/u)?.[0]||'';return {id:e.id?.$t,title,labels,category:category(labels,title),description:raw.slice(0,420)+(raw.length>420?'…':''),deadline,url,published:e.published?.$t,source:'Blogger',district:'center'}}
 async function refresh(){if(busy)return;busy=true;error='';try{let ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000);let response;try{response=await fetch(endpoint,{signal:ctrl.signal,credentials:'omit',cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);let data=await response.json();if(!data.feed)throw Error('Invalid feed');items=(data.feed.entry||[]).map(normalize).filter(v=>v.title&&v.url);updated=Date.now();status='live';try{localStorage.setItem(cacheKey,JSON.stringify({items,updated}))}catch{}}finally{clearTimeout(timer)}}catch(e){error=String(e.message||e);status=updated?'cached':'offline'}finally{busy=false}window.dispatchEvent(new Event('yo-feed-update'))}
 window.YOFeed={get items(){return items},get status(){return status},get updated(){return updated},get error(){return error},refresh,source};
 refresh();setInterval(refresh,15*60*1000);
})();