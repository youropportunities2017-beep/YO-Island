import {authRoute, authenticated} from './admin-auth.mjs';
import admin from './admin.html';
import core from './cms-core.html';
import connection from './cms-connection.html';
import world from './world-studio.html';
import backup from './cms-backup.html';
const privatePages = new Map([['admin',admin],['cms-core',core],['cms-connection',connection],['world-studio',world],['cms-backup',backup]]);
const privateHeaders = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  const auth = await authRoute(request,env);
  if(auth) return auth;
  const match = /^\/([^/]+?)(?:\.html)?\/?$/.exec(url.pathname);
  if(match && privatePages.has(match[1])){
   if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405,headers:privateHeaders});
   if(!await authenticated(request,env))return new Response(null,{status:302,headers:{...privateHeaders,Location:'/auth/github/login'}});
   return new Response(request.method==='HEAD'?null:privatePages.get(match[1]),{headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8'}});
  }
  if(url.pathname!=='/api/blogger-feed'){
   if(url.pathname.startsWith('/api/'))return new Response('Not found',{status:404,headers:privateHeaders});
   return env.ASSETS.fetch(request);
  }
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