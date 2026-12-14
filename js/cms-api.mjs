import './center-cms.js';
const LIMIT=500000;
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const reply=(data,status=200)=>Response.json(data,{status,headers});
async function authorized(request,env){
 if(typeof env.YO_CMS_ADMIN_TOKEN!=='string'||env.YO_CMS_ADMIN_TOKEN.length<32)return false;
 const h=request.headers.get('Authorization')||'';
 if(!h.startsWith('Bearer ')||h.length>1024)return false;
 const enc=new TextEncoder(),hash=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)));
 const a=await hash(h.slice(7)),b=await hash(env.YO_CMS_ADMIN_TOKEN);let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
async function boundedBody(request){
 if(Number(request.headers.get('Content-Length'))>LIMIT)throw Error('size');
 const reader=request.body?.getReader();if(!reader)throw Error('body');let n=0,parts=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>LIMIT){await reader.cancel();throw Error('size')}parts.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(n);let i=0;for(const p of parts){bytes.set(p,i);i+=p.byteLength}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
export async function cmsApi(request,env){
 if(!['GET','PUT'].includes(request.method))return reply({error:'method'},405);
 if(request.method==='PUT'&&!(await authorized(request,env)))return reply({error:'unauthorized'},401);
 if(!env.YO_CMS_DB)return reply({error:'not-configured'},503);
 const db=env.YO_CMS_DB;
 try{
  if(request.method==='GET'){
   const row=await db.prepare('SELECT revision, content FROM center_cms WHERE id=1').first();
   if(!row)return reply({error:'not-initialized'},503);
   return reply({revision:row.revision,data:globalThis.YOCMS.normalize(JSON.parse(row.content))});
  }
  const ct=request.headers.get('Content-Type')||'';if(!ct.toLowerCase().startsWith('application/json'))return reply({error:'content-type'},415);
  const origin=request.headers.get('Origin');if(origin&&origin!==new URL(request.url).origin)return reply({error:'origin'},403);
  let body,data;try{body=await boundedBody(request);if(!Number.isSafeInteger(body?.revision)||body.revision<0)throw Error('revision');data=globalThis.YOCMS.parse(JSON.stringify(body.data));}catch{return reply({error:'invalid-draft'},400)}
  const result=await db.prepare('UPDATE center_cms SET content=?,revision=revision+1 WHERE id=1 AND revision=?').bind(JSON.stringify(data),body.revision).run();
  if(result.meta.changes!==1)return reply({error:'revision-conflict'},409);
  return reply({revision:body.revision+1,data});
 }catch{return reply({error:'storage-unavailable'},503)}
}
