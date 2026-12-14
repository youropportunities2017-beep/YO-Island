import { bookingAPI } from './booking-api.js';
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname.startsWith('/api/booking/'))return bookingAPI(request,env);
  if(url.pathname!=='/api/blogger-feed')return env.ASSETS.fetch(request);
  if(request.method!=='GET')return new Response('Method not allowed',{status:405});
  const sources=['https://youropportunities2017.blogspot.com/feeds/posts/default?alt=json&max-results=100','https://youropportunities2017.blogspot.com/feeds/posts/default?alt=json&max-results=25'];
  for(const source of sources){try{
   const upstream=await fetch(source,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(8000)});
   if(!upstream.ok)continue;
   const data=await upstream.json();if(!data.feed)continue;
   return Response.json(data,{headers:{'Cache-Control':'public, max-age=120','X-YO-Feed':'blogger'}});
  }catch{}}
  return Response.json({error:'Blogger feed unavailable'},{status:502,headers:{'Cache-Control':'no-store'}});
 }
};