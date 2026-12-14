const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const hour=3600000,day=24*hour;
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
async function authorized(req,env){
 const token=req.headers.get('Authorization')||'';
 if(!env.BOOKING_ADMIN_TOKEN||token.length>1024||!token.startsWith('Bearer '))return false;
 const a=await digest(token.slice(7)),b=await digest(env.BOOKING_ADMIN_TOKEN);
 let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
 return diff===0;
}
async function body(req){
 if(!req.headers.get('Content-Type')?.startsWith('application/json'))throw Error('invalid_body');
 const raw=await req.text();if(raw.length>8192)throw Error('invalid_body');const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('invalid_body');return parsed;
}
async function challenge(token,env){
 if(!env.BOOKING_TURNSTILE_SECRET||typeof token!=='string'||token.length>2048)return false;
 const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.BOOKING_TURNSTILE_SECRET,response:token})});
 const data=await r.json();return data.success===true;
}
export async function bookingAPI(req,env){
 const url=new URL(req.url),path=url.pathname,method=req.method;
 if(!env.BOOKINGS_DB)return json({error:'database_not_configured'},503);
 const db=env.BOOKINGS_DB,now=Date.now(),admin=path.startsWith('/api/booking/admin/');
 if(admin&&!(await authorized(req,env)))return json({error:'unauthorized'},401);
 try{
 if(path==='/api/booking/venues'&&method==='GET'){
  const {results}=await db.prepare('SELECT id,name,floor,enabled FROM venues ORDER BY floor,id').all();
  return json({venues:results,sitekey:env.BOOKING_TURNSTILE_SITEKEY||null,submissions:!!(env.BOOKING_TURNSTILE_SECRET&&env.BOOKING_TURNSTILE_SITEKEY&&env.BOOKING_ADMIN_TOKEN)});
 }
 if(path==='/api/booking/calendar'&&method==='GET'){
  const {results}=await db.prepare("SELECT id,venue_id,title,start_ms,end_ms FROM bookings WHERE status='approved' AND end_ms>? AND start_ms<? ORDER BY start_ms LIMIT 500").bind(now,now+90*day).all();
  return json({events:results});
 }
 if(path==='/api/booking/availability'&&method==='GET'){
  const id=url.searchParams.get('venue'),date=url.searchParams.get('date')||'';
  const from=Date.parse(date+'T00:00:00+04:00');
  if(!id||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(from)||new Date(from+4*hour).toISOString().slice(0,10)!==date||from+day<=now||from>now+90*day)return json({error:'invalid_booking'},400);
  const venue=await db.prepare('SELECT enabled FROM venues WHERE id=?').bind(id).first();
  if(!venue?.enabled)return json({error:'venue_closed'},409);
  const {results}=await db.prepare("SELECT start_ms,end_ms FROM bookings WHERE venue_id=? AND status='approved' AND start_ms<? AND end_ms>? ORDER BY start_ms").bind(id,from+day,from).all();
  return json({busy:results,now_ms:now,day_start_ms:from,day_end_ms:from+day});
 }
 if(path==='/api/booking/request'&&method==='POST'){
  if(!env.BOOKING_ADMIN_TOKEN||!env.BOOKING_TURNSTILE_SITEKEY||!env.BOOKING_TURNSTILE_SECRET)return json({error:'submissions_disabled'},503);
  const v=await body(req);const title=typeof v.title==='string'?v.title.trim():'';
  const start=Number(v.start_ms),end=Number(v.end_ms);
  if(typeof v.venue_id!=='string'||title.length<3||title.length>120||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<now||start>now+90*day||end-start<30*60000||end-start>4*hour||Math.floor((start+4*hour)/day)!==Math.floor((end-1+4*hour)/day)||start% (15*60000)!==0||end%(15*60000)!==0)return json({error:'invalid_booking'},400);
  if(!await challenge(v.challenge,env))return json({error:'challenge_failed'},403);
  const venue=await db.prepare('SELECT enabled FROM venues WHERE id=?').bind(v.venue_id).first();
  if(!venue?.enabled)return json({error:'venue_closed'},409);
  const id=crypto.randomUUID(),ticket=crypto.randomUUID()+crypto.randomUUID(),hash=await digest(ticket);
  const res=await db.prepare(`INSERT INTO bookings(id,venue_id,title,start_ms,end_ms,status,created_ms,ticket_hash)
   SELECT ?,?,?,?,?,'pending',?,? WHERE EXISTS(SELECT 1 FROM venues WHERE id=? AND enabled=1)
   AND NOT EXISTS(SELECT 1 FROM bookings WHERE venue_id=? AND status='approved' AND start_ms<? AND end_ms>?)
   AND (SELECT COUNT(*) FROM bookings WHERE venue_id=? AND status='pending' AND start_ms<? AND end_ms>?)<5`).bind(id,v.venue_id,title,start,end,now,hash,v.venue_id,v.venue_id,end,start,v.venue_id,end,start).run();
  if(!res.meta.changes)return json({error:'slot_unavailable'},409);
  return json({id,ticket,status:'pending'},201);
 }
 if(path==='/api/booking/status'&&method==='POST'){
  const v=await body(req);if(typeof v.ticket!=='string'||v.ticket.length!==72)return json({error:'invalid_ticket'},400);
  const row=await db.prepare('SELECT id,venue_id,title,start_ms,end_ms,status FROM bookings WHERE ticket_hash=?').bind(await digest(v.ticket)).first();
  return row?json(row):json({error:'not_found'},404);
 }
 if(path==='/api/booking/cancel'&&method==='POST'){
  const v=await body(req);if(typeof v.ticket!=='string'||v.ticket.length!==72)return json({error:'invalid_ticket'},400);
  const r=await db.prepare("UPDATE bookings SET status='cancelled' WHERE ticket_hash=? AND status IN ('pending','approved') AND start_ms>?").bind(await digest(v.ticket),now).run();
  return r.meta.changes?json({ok:true,status:'cancelled'}):json({error:'decision_unavailable'},409);
 }
 if(path==='/api/booking/admin/requests'&&method==='GET'){
  const {results}=await db.prepare('SELECT id,venue_id,title,start_ms,end_ms,status,created_ms FROM bookings ORDER BY CASE WHEN status='pending' AND start_ms>unixepoch()*1000 THEN 0 ELSE 1 END, created_ms DESC LIMIT 200').all();
  return json({bookings:results});
 }
 if(path==='/api/booking/admin/venue'&&method==='POST'){
  const v=await body(req);if(typeof v.id!=='string'||typeof v.enabled!=='boolean')return json({error:'invalid_venue'},400);
  const r=await db.prepare('UPDATE venues SET enabled=? WHERE id=?').bind(v.enabled?1:0,v.id).run();
  return r.meta.changes?json({ok:true}):json({error:'not_found'},404);
 }
 if(path==='/api/booking/admin/decision'&&method==='POST'){
  const v=await body(req);
  if(typeof v.id!=='string'||!['approved','rejected','cancelled'].includes(v.status))return json({error:'invalid_decision'},400);
  const r=await db.prepare(`UPDATE bookings SET status=? WHERE id=? AND
    ((status='pending' AND ? IN ('approved','rejected')) OR (status='approved' AND ?='cancelled'))
    AND (?<>'approved' OR (start_ms>? AND EXISTS(SELECT 1 FROM venues WHERE id=bookings.venue_id AND enabled=1)))`)
   .bind(v.status,v.id,v.status,v.status,v.status,now).run();
  return r.meta.changes?json({ok:true}):json({error:'decision_unavailable'},409);
 }
 return json({error:'not_found'},404);
 }catch(e){if(String(e).includes('booking_overlap'))return json({error:'slot_unavailable'},409);
 if(e instanceof SyntaxError||String(e).includes('invalid_body'))return json({error:'invalid_body'},400);
 return json({error:'server_error'},500);}
}
