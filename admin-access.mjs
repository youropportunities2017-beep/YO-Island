// Cloudflare Access assertion verification; deny access if unconfigured.
import {createRemoteJWKSet,jwtVerify} from 'jose';
const names=new Set(['admin','cms-core','cms-connection','world-studio']);
export function adminPage(path){
 const match=/^\/(admin|cms-core|cms-connection|world-studio)(?:\.html|\/)?$/.exec(path);
 return match&&names.has(match[1])?match[1]:null;
}
const headers={'Content-Type':'text/plain; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
const jwks=new Map();
export async function verifyAccessJWT(token,issuer,audience,keySet){
 const {payload}=await jwtVerify(token,keySet,{issuer,audience,algorithms:['RS256'],requiredClaims:['exp','sub','aud','iss']});
 return payload;
}
async function verify(token,issuer,audience){
 if(!jwks.has(issuer))jwks.set(issuer,createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs'),{timeoutDuration:5000}));
 return verifyAccessJWT(token,issuer,audience,jwks.get(issuer));
}
export async function serveAdmin(request,env,pages,verifyToken=verify){
 const name=adminPage(new URL(request.url).pathname);
 if(!name)return null;
 const deny=(status,msg)=>new Response(msg,{status,headers});
 if(request.method!=='GET'&&request.method!=='HEAD')return deny(405,'Method not allowed');
 const issuer=env.YO_ACCESS_TEAM_DOMAIN,audience=env.YO_ACCESS_AUD,emails=typeof env.YO_ADMIN_EMAILS==='string'?env.YO_ADMIN_EMAILS.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean):[];
 if(typeof issuer!=='string'||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||typeof audience!=='string'||!audience.trim()||!emails.length)return deny(503,'Վարչական մուտքը դեռ կարգավորված չէ։');
 if(new URL(request.url).protocol!=='https:')return deny(403,'HTTPS required');
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token||token.length>16000)return deny(403,'Վարչական մուտքի հաստատում է պահանջվում։');
 try{
  const p=await verifyToken(token,issuer,audience);
  if(typeof p.email!=='string'||!emails.includes(p.email.trim().toLowerCase())||typeof p.sub!=='string'||!p.sub)return deny(403,'Access denied');
 }catch{return deny(403,'Access denied')}
 if(typeof pages[name]!=='string')return deny(503,'Admin page unavailable');
 // Canonical HTML path ensures relative asset and navigation URLs remain correct.
 if(new URL(request.url).pathname!==('/'+name+'.html'))return new Response(null,{status:302,headers:{...headers,Location:'/'+name+'.html'}});
 return new Response(request.method==='HEAD'?null:pages[name],{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
}
