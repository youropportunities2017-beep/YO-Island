// YO Admin Security: GitHub identity verification. No repository scopes.
const ORIGIN = 'https://yo-island.youropportunities2017.workers.dev';
const CALLBACK = ORIGIN + '/auth/github/callback';
const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const cookies = r => Object.fromEntries((r.headers.get('Cookie') || '').split(';').map(v=>v.trim().split(/=(.*)/s).slice(0,2)).filter(v=>v.length===2));
const cookie = (name,value,age) => name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
const response = (body,status=200,headers={}) => new Response(body,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',...headers}});
async function key(env) { return crypto.subtle.importKey('raw',enc.encode(env.ADMIN_SESSION_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']); }
async function sign(value,env){return value+'.'+b64(await crypto.subtle.sign('HMAC',await key(env),enc.encode(value)));}
async function verify(token,env){
 if(!token || !/^[A-Za-z0-9_.-]+$/.test(token))return null;
 const i=token.lastIndexOf('.');if(i<0)return null;
 const value=token.slice(0,i),sig=token.slice(i+1);
 try{const raw=Uint8Array.from(atob(sig.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));return await crypto.subtle.verify('HMAC',await key(env),raw,enc.encode(value))?value:null;}catch{return null;}
}
export function configured(env){return !!(env.GITHUB_CLIENT_ID&&env.GITHUB_CLIENT_SECRET&&/^\d+$/.test(env.GITHUB_ADMIN_ID||'')&&(env.ADMIN_SESSION_SECRET||'').length>=43);}
export async function authenticated(request,env){
 if(!configured(env)||new URL(request.url).origin!==ORIGIN)return false;
 const value=await verify(cookies(request)['__Host-yo-session'],env);if(!value)return false;
 const [kind,id,expires,nonce]=value.split('.');
 return kind==='session'&&id===env.GITHUB_ADMIN_ID&&Number(expires)>Date.now()&&!!nonce;
}
export async function authRoute(request,env){
 const url=new URL(request.url);
 if(!url.pathname.startsWith('/auth/'))return null;
 if(url.origin!==ORIGIN||!configured(env))return response('Authentication unavailable',503);
 if(url.pathname==='/auth/github/login'&&request.method==='GET'){
  const state=random(),verifier=random();
  const challenge=b64(await crypto.subtle.digest('SHA-256',enc.encode(verifier)));
  const flow=await sign('flow.'+state+'.'+verifier+'.'+(Date.now()+600000),env);
  const target=new URL('https://github.com/login/oauth/authorize');
  target.search=new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,redirect_uri:CALLBACK,state,code_challenge:challenge,code_challenge_method:'S256'}).toString();
  return response(null,302,{Location:target.toString(),'Set-Cookie':cookie('__Host-yo-flow',flow,600)});
 }
 if(url.pathname==='/auth/github/callback'&&request.method==='GET'){
  const flow=await verify(cookies(request)['__Host-yo-flow'],env);
  const clear=cookie('__Host-yo-flow','',0);
  const fail=(status=403)=>response('Sign-in failed',status,{'Set-Cookie':clear});
  if(!flow)return fail();
  const [kind,state,verifier,expires]=flow.split('.');
  const code=url.searchParams.get('code');
  if(kind!=='flow'||state!==url.searchParams.get('state')||Number(expires)<=Date.now()||!code)return fail();
  try{
   const exchange=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:CALLBACK,code_verifier:verifier}),signal:AbortSignal.timeout(10000)});
   if(!exchange.ok)return fail(502);
   const token=(await exchange.json()).access_token;if(!token)return fail();
   const identity=await fetch('https://api.github.com/user',{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','User-Agent':'YO-Island'},signal:AbortSignal.timeout(10000)});
   if(!identity.ok)return fail(502);
   const user=await identity.json();if(String(user.id)!==env.GITHUB_ADMIN_ID)return fail();
   const session=await sign('session.'+user.id+'.'+(Date.now()+3600000)+'.'+random(),env);
   const result=response(null,303,{Location:'/admin.html'});
   result.headers.append('Set-Cookie',clear);result.headers.append('Set-Cookie',cookie('__Host-yo-session',session,3600));return result;
  }catch{return fail(502);}
 }
 if(url.pathname==='/auth/logout'&&request.method==='POST'){
  if(request.headers.get('Origin')!==ORIGIN)return response('Forbidden',403);
  return response(null,303,{Location:'/','Set-Cookie':cookie('__Host-yo-session','',0)});
 }
 return response('Not found',404);
}
