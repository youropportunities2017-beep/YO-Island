// Development repository contract. Does not read or migrate the current city store.
export const LOCAL_KEY='yo-cms-repository-sandbox-v1';
const TYPES=new Set(['opportunity','event','notice','partner','program','banner','staff','game','history']);
export class RepositoryError extends Error{
 constructor(status,message){super(message);this.name='RepositoryError';this.status=status}
}
const fail=(status,message)=>{throw new RepositoryError(status,message)};
const clone=v=>structuredClone(v);
function fields(v){
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).sort().join(',')!=='bodyText,locale,title,type')fail(422,'Invalid fields');
 const {type,title,bodyText,locale}=v;
 if(!TYPES.has(type)||!['hy','en','ru'].includes(locale)||typeof title!=='string'||typeof bodyText!=='string'||!title.trim()||[...title.trim()].length>120||[...bodyText].length>4000||/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(title+bodyText))fail(422,'Invalid content fields');
 return {type,title:title.trim(),bodyText:bodyText.trim(),locale};
}
function normalize(row){return {id:row.id,type:row.type,title:row.title,bodyText:row.body_text??row.bodyText,locale:row.locale,...(row.status!==undefined?{status:row.status,version:row.version,createdAt:row.created_at??row.createdAt,updatedAt:row.updated_at??row.updatedAt}:{}),publishedAt:row.published_at??row.publishedAt??null}}
function published(row){const {id,type,title,bodyText,locale,publishedAt}=row;return {id,type,title,bodyText,locale,publishedAt}}
function paging({limit=25,after='',query='',type='',status='',locale=''}={},admin=true){if(!Number.isInteger(limit)||limit<1||limit>100||typeof after!=='string'||after.length>100||typeof query!=='string'||[...query.trim()].length>120||typeof type!=='string'||type&&!TYPES.has(type)||typeof status!=='string'||status&&(!admin||!['draft','published','archived'].includes(status))||typeof locale!=='string'||locale&&!['hy','en','ru'].includes(locale))fail(400,'Invalid list filters');return {limit,after,query:query.trim(),type,status,locale}}
function page(rows,options,admin=true){const {limit,after,query,type,status,locale}=paging(options,admin),q=query.toLowerCase();const filtered=rows.filter(r=>(!type||r.type===type)&&(!status||r.status===status)&&(!locale||r.locale===locale)&&(!q||r.title.toLowerCase().includes(q)||r.bodyText.toLowerCase().includes(q)));const matches=filtered.filter(r=>r.id>after).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),items=matches.slice(0,limit);const result={items:clone(items),nextCursor:matches.length>limit?items.at(-1).id:null,total:filtered.length};if(admin){const counts={draft:0,published:0,archived:0,total:rows.length};for(const r of rows)if(Object.hasOwn(counts,r.status)&&r.status!=='total')counts[r.status]++;result.counts=counts}return result}
function find(rows,id){const row=rows.find(r=>r.id===id);if(!row)fail(404,'Not found');return row}
function batchInput(action,items,preview){if(!['publish','archive'].includes(action)||!Array.isArray(items)||!items.length||items.length>50||typeof preview!=='boolean'||items.some(i=>!i||Object.keys(i).sort().join(',')!=='expectedVersion,id'||typeof i.id!=='string'||!Number.isInteger(i.expectedVersion))||new Set(items.map(i=>i.id)).size!==items.length)fail(422,'Invalid batch');return {action,items,preview}}
export function localRepository(storage,{id=()=>crypto.randomUUID(),now=()=>new Date().toISOString()}={}){
 function read(){try{const raw=storage.getItem(LOCAL_KEY);if(raw===null)return {rows:[],revisions:[]};const data=JSON.parse(raw);if(!data||!Array.isArray(data.rows)||!Array.isArray(data.revisions))fail(500,'Invalid sandbox data');return data}catch(e){if(e instanceof RepositoryError)throw e;fail(500,'Cannot read sandbox')}}
 function write(data){try{storage.setItem(LOCAL_KEY,JSON.stringify(data))}catch{fail(507,'Cannot save sandbox')}}
 async function mutate(key,action,input,expectedVersion){
  const data=read(),at=now();let row;
  if(action==='create'){row={...fields(input),id:id(),status:'draft',version:1,createdAt:at,updatedAt:at,publishedAt:null};if(data.rows.some(r=>r.id===row.id))fail(409,'Duplicate ID');data.rows.push(row)}
  else{const old=find(data.rows,key);if(!Number.isInteger(expectedVersion))fail(422,'Version required');if(old.version!==expectedVersion)fail(409,'Version conflict');const required=action==='archive'?'published':'draft';if(old.status!==required)fail(409,'Invalid transition');row={...old,...(action==='edit'?fields(input):{status:action==='publish'?'published':'archived'}),version:old.version+1,updatedAt:at,publishedAt:action==='publish'?at:old.publishedAt};data.rows[data.rows.indexOf(old)]=row}
  data.revisions.push({contentId:row.id,version:row.version,action,snapshot:clone(row),createdAt:at});write(data);return clone(row)
 }
 async function batch(action,items,preview){batchInput(action,items,preview);const data=read(),required=action==='publish'?'draft':'published',target=action==='publish'?'published':'archived';const rows=items.map(i=>{const r=find(data.rows,i.id);if(r.status!==required||r.version!==i.expectedVersion)fail(409,'Batch conflict');return r});const plan=rows.map(r=>({id:r.id,title:r.title,version:r.version,from:required,to:target}));if(!preview){const at=now();for(const old of rows){const row={...old,status:target,version:old.version+1,updatedAt:at,publishedAt:action==='publish'?at:old.publishedAt};data.rows[data.rows.indexOf(old)]=row;data.revisions.push({contentId:row.id,version:row.version,action,snapshot:clone(row),createdAt:at})}write(data)}return {preview,items:plan,count:plan.length}}
 return Object.freeze({mode:'local',batch,async list(options){return page(read().rows,options)},async get(id){return clone(find(read().rows,id))},async publicList(options){return page(read().rows.filter(r=>r.status==='published').map(published),options,false)},async publicGet(id){const row=find(read().rows,id);if(row.status!=='published')fail(404,'Not found');return published(row)},create:input=>mutate(null,'create',input),edit:(id,input,version)=>mutate(id,'edit',input,version),publish:(id,version)=>mutate(id,'publish',null,version),archive:(id,version)=>mutate(id,'archive',null,version),async revisions(id){const d=read();find(d.rows,id);return clone(d.revisions.filter(r=>r.contentId===id).sort((a,b)=>b.version-a.version).slice(0,100))}})
}
export function serverRepository({origin='http://127.0.0.1:8766',token='',fetcher=globalThis.fetch}={}){
 let base;try{base=new URL(origin)}catch{fail(400,'Invalid server origin')}
 if(base.protocol!=='http:'||base.hostname!=='127.0.0.1'||!base.port||base.pathname!=='/'||base.search||base.hash||base.username||base.password)fail(400,'Only explicit loopback development origins are allowed');
 if(typeof token!=='string'||token.length<32)fail(401,'Development token required');
 const key=id=>encodeURIComponent(id);
 async function request(path,{method='GET',body,admin=true}={}){
  const headers={Accept:'application/json'};if(admin)headers.Authorization='Bearer '+token;if(body!==undefined)headers['Content-Type']='application/json';
  let response;try{response=await fetcher(base.origin+'/api/v1/'+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)})}catch{fail(503,'Development server unavailable')}
  let data;try{data=await response.json()}catch{fail(502,'Invalid server response')}
  if(!response.ok)fail(response.status,typeof data?.error==='string'?data.error:'Request failed');return data
 }
 async function list(path,options,admin){const p=paging(options,admin),data=await request(path+'?'+new URLSearchParams(p),{admin});return {items:data.items.map(normalize),nextCursor:data.nextCursor,total:data.total,...(admin?{counts:data.counts}:{})}}
 async function change(id,action,version){if(!Number.isInteger(version))fail(422,'Version required');return normalize(await request('admin/content/'+key(id)+'/'+action,{method:'POST',body:{expectedVersion:version}}))}
 return Object.freeze({mode:'server',async batch(action,items,preview){return request('admin/content/batch',{method:'POST',body:batchInput(action,items,preview)})},list:o=>list('admin/content',o,true),get:async id=>normalize(await request('admin/content/'+key(id))),publicList:o=>list('public/content',o,false),publicGet:async id=>normalize(await request('public/content/'+key(id),{admin:false})),create:async input=>normalize(await request('admin/content',{method:'POST',body:fields(input)})),edit:async(id,input,version)=>{if(!Number.isInteger(version))fail(422,'Version required');return normalize(await request('admin/content/'+key(id),{method:'PATCH',body:{...fields(input),expectedVersion:version}}))},publish:(id,v)=>change(id,'publish',v),archive:(id,v)=>change(id,'archive',v),async revisions(id){const data=await request('admin/content/'+key(id)+'/revisions');return data.items.map(r=>({contentId:r.content_id,version:r.version,action:r.action,snapshot:normalize(JSON.parse(r.snapshot)),createdAt:r.created_at}))}})
}
