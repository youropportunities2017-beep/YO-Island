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
function normalize(row){return {id:row.id,type:row.type,title:row.title,bodyText:row.body_text??row.bodyText,locale:row.locale,...(row.status!==undefined?{status:row.status,version:row.version,createdAt:row.created_at??row.createdAt,updatedAt:row.updated_at??row.updatedAt,categoryId:row.categoryId??null,tagIds:row.tagIds??[]}:{}),publishedAt:row.published_at??row.publishedAt??null}}
function normalizeTerm(t){return {id:t.id,kind:t.kind,title:t.title,parentId:t.parent_id??null,version:t.version}}
function published(row){const {id,type,title,bodyText,locale,publishedAt}=row;return {id,type,title,bodyText,locale,publishedAt}}
function paging({limit=25,after='',query='',type='',status='',locale=''}={},admin=true){if(!Number.isInteger(limit)||limit<1||limit>100||typeof after!=='string'||after.length>100||typeof query!=='string'||[...query.trim()].length>120||typeof type!=='string'||type&&!TYPES.has(type)||typeof status!=='string'||status&&(!admin||!['draft','published','archived'].includes(status))||typeof locale!=='string'||locale&&!['hy','en','ru'].includes(locale))fail(400,'Invalid list filters');return {limit,after,query:query.trim(),type,status,locale}}
function page(rows,options,admin=true){const {limit,after,query,type,status,locale}=paging(options,admin),q=query.toLowerCase();const filtered=rows.filter(r=>(!type||r.type===type)&&(!status||r.status===status)&&(!locale||r.locale===locale)&&(!q||r.title.toLowerCase().includes(q)||r.bodyText.toLowerCase().includes(q)));const matches=filtered.filter(r=>r.id>after).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0),items=matches.slice(0,limit);const result={items:clone(items),nextCursor:matches.length>limit?items.at(-1).id:null,total:filtered.length};if(admin){const counts={draft:0,published:0,archived:0,total:rows.length};for(const r of rows)if(Object.hasOwn(counts,r.status)&&r.status!=='total')counts[r.status]++;result.counts=counts}return result}
function find(rows,id){const row=rows.find(r=>r.id===id);if(!row)fail(404,'Not found');return row}
function batchInput(action,items,preview){if(!['publish','archive'].includes(action)||!Array.isArray(items)||!items.length||items.length>50||typeof preview!=='boolean'||items.some(i=>!i||Object.keys(i).sort().join(',')!=='expectedVersion,id'||typeof i.id!=='string'||!Number.isInteger(i.expectedVersion))||new Set(items.map(i=>i.id)).size!==items.length)fail(422,'Invalid batch');return {action,items,preview}}
export function localRepository(storage,{id=()=>crypto.randomUUID(),now=()=>new Date().toISOString()}={}){
 function read(){try{const raw=storage.getItem(LOCAL_KEY);if(raw===null)return {rows:[],revisions:[],terms:[],collections:[],pages:[],menu:{version:1,groups:[]}};const data=JSON.parse(raw);if(!data||!Array.isArray(data.rows)||!Array.isArray(data.revisions))fail(500,'Invalid sandbox data');if(data.terms===undefined)data.terms=[];if(!Array.isArray(data.terms))fail(500,'Invalid taxonomy data');if(data.collections===undefined)data.collections=[];if(!Array.isArray(data.collections))fail(500,'Invalid collection data');if(data.pages===undefined)data.pages=[];if(!Array.isArray(data.pages))fail(500,'Invalid page data');if(data.menu===undefined)data.menu={version:1,groups:[]};if(!data.menu||!Number.isInteger(data.menu.version)||data.menu.version<1||!Array.isArray(data.menu.groups))fail(500,'Invalid menu data');data.rows=data.rows.map(r=>({...r,categoryId:r.categoryId??null,tagIds:r.tagIds??[]}));return data}catch(e){if(e instanceof RepositoryError)throw e;fail(500,'Cannot read sandbox')}}
 function write(data){try{storage.setItem(LOCAL_KEY,JSON.stringify(data))}catch{fail(507,'Cannot save sandbox')}}
 async function mutate(key,action,input,expectedVersion){
  const data=read(),at=now();let row;
  if(action==='create'){row={...fields(input),id:id(),status:'draft',version:1,createdAt:at,updatedAt:at,publishedAt:null,categoryId:null,tagIds:[]};if(data.rows.some(r=>r.id===row.id))fail(409,'Duplicate ID');data.rows.push(row)}
  else{const old=find(data.rows,key);if(!Number.isInteger(expectedVersion))fail(422,'Version required');if(old.version!==expectedVersion)fail(409,'Version conflict');const required=action==='archive'?'published':'draft';if(old.status!==required)fail(409,'Invalid transition');row={...old,...(action==='edit'?fields(input):{status:action==='publish'?'published':'archived'}),version:old.version+1,updatedAt:at,publishedAt:action==='publish'?at:old.publishedAt};data.rows[data.rows.indexOf(old)]=row}
  data.revisions.push({contentId:row.id,version:row.version,action,snapshot:clone(row),createdAt:at});write(data);return clone(row)
 }
 async function batch(action,items,preview){batchInput(action,items,preview);const data=read(),required=action==='publish'?'draft':'published',target=action==='publish'?'published':'archived';const rows=items.map(i=>{const r=find(data.rows,i.id);if(r.status!==required||r.version!==i.expectedVersion)fail(409,'Batch conflict');return r});const plan=rows.map(r=>({id:r.id,title:r.title,version:r.version,from:required,to:target}));if(!preview){const at=now();for(const old of rows){const row={...old,status:target,version:old.version+1,updatedAt:at,publishedAt:action==='publish'?at:old.publishedAt};data.rows[data.rows.indexOf(old)]=row;data.revisions.push({contentId:row.id,version:row.version,action,snapshot:clone(row),createdAt:at})}write(data)}return {preview,items:plan,count:plan.length}}
  function termTitle(value){if(typeof value!=='string'||![...value.trim()].length||[...value.trim()].length>80||/[<>\u0000-\u001f]/.test(value))fail(422,'Invalid term title');return value.trim()}
 function ensureUnique(terms,kind,parentId,title,except=null){if(terms.some(t=>t.id!==except&&t.kind===kind&&t.parentId===parentId&&t.title.toLowerCase()===title.toLowerCase()))fail(409,'Duplicate term')}
 async function createTerm(input){if(!input||Object.keys(input).sort().join(',')!=='kind,parentId,title'||!['category','tag'].includes(input.kind))fail(422,'Invalid term');const {kind,parentId}=input,title=termTitle(input.title),d=read();if(parentId!==null){if(typeof parentId!=='string'||kind!=='category')fail(422,'Invalid parent');const p=find(d.terms,parentId);if(p.kind!=='category'||p.parentId!==null)fail(422,'Only two category levels')}ensureUnique(d.terms,kind,parentId,title);const t={id:id(),kind,parentId,title,version:1};if(d.terms.some(x=>x.id===t.id))fail(409,'Duplicate ID');d.terms.push(t);write(d);return clone(t)}
 async function renameTerm(key,title,version){const d=read(),t=find(d.terms,key);if(!Number.isInteger(version))fail(422,'Version required');if(t.version!==version)fail(409,'Term version conflict');title=termTitle(title);ensureUnique(d.terms,t.kind,t.parentId,title,t.id);t.title=title;t.version++;write(d);return clone(t)}
 async function assignTaxonomy(key,categoryId,tagIds,version){if(!Number.isInteger(version)||(categoryId!==null&&typeof categoryId!=='string')||!Array.isArray(tagIds)||tagIds.length>24||tagIds.some(t=>typeof t!=='string')||new Set(tagIds).size!==tagIds.length)fail(422,'Invalid assignment');const d=read(),old=find(d.rows,key);if(old.status!=='draft'||old.version!==version)fail(409,'Draft version conflict');if(categoryId!==null&&find(d.terms,categoryId).kind!=='category')fail(422,'Category required');if(tagIds.some(t=>find(d.terms,t).kind!=='tag'))fail(422,'Tag required');const tags=[...tagIds].sort();if(old.categoryId===categoryId&&JSON.stringify(old.tagIds)===JSON.stringify(tags))return clone(old);const at=now(),row={...old,categoryId,tagIds:tags,version:old.version+1,updatedAt:at};d.rows[d.rows.indexOf(old)]=row;d.revisions.push({contentId:key,version:row.version,action:'edit',snapshot:clone(row),createdAt:at});write(d);return clone(row)}

 
 async function labels(){const d=read();return d.terms.filter(t=>t.kind==='tag').map(t=>{const rows=d.rows.filter(r=>r.tagIds.includes(t.id));return {id:t.id,title:t.title,version:t.version,total:rows.length,draft:rows.filter(r=>r.status==='draft').length,published:rows.filter(r=>r.status==='published').length,archived:rows.filter(r=>r.status==='archived').length}}).sort((a,b)=>a.title.localeCompare(b.title))}
 async function labelBatch(input){
  if(!input||Object.keys(input).sort().join(',')!=='action,fingerprint,items,preview,sourceId,targetId')fail(422,'Invalid label operation');
  const {action,sourceId:source,targetId:target,items,preview,fingerprint}=input;
  if(!['add','remove','replace','merge'].includes(action)||typeof preview!=='boolean'||typeof fingerprint!=='string'||!Array.isArray(items)||source===target||(action==='add'?source!==null:typeof source!=='string')||(action==='remove'?target!==null:typeof target!=='string')||(action==='merge'?items.length!==0:items.length<1||items.length>50))fail(422,'Invalid label operation');
  const d=read(),terms=[source,target].filter(x=>x!==null).map(key=>{const t=find(d.terms,key);if(t.kind!=='tag')fail(422,'Tag required');return t});
  let rows;
  if(action==='merge'){rows=d.rows.filter(r=>r.tagIds.includes(source));if(rows.length>500)fail(422,'Merge limited to 500 records')}
  else{const seen=new Set();rows=items.map(i=>{if(!i||Object.keys(i).sort().join(',')!=='expectedVersion,id'||typeof i.id!=='string'||!Number.isInteger(i.expectedVersion)||seen.has(i.id))fail(422,'Invalid selection');seen.add(i.id);const r=find(d.rows,i.id);if(r.status!=='draft'||r.version!==i.expectedVersion)fail(409,'Draft version conflict');return r})}
  const plan=rows.sort((a,b)=>a.id.localeCompare(b.id)).map(r=>{const before=[...r.tagIds].sort(),after=new Set(before);if(action==='add')after.add(target);else if(action==='remove')after.delete(source);else if(after.delete(source))after.add(target);if(after.size>24)fail(422,'Tag limit exceeded');const next=[...after].sort();return {id:r.id,title:r.title,status:r.status,version:r.version,before,after:next,changed:JSON.stringify(before)!==JSON.stringify(next)}});
  const signature=JSON.stringify([action,terms,plan]),changed=plan.filter(p=>p.changed);
  if(!preview){if(signature!==fingerprint)fail(409,'Label preview changed');if(changed.length){const at=now();for(const p of changed){const old=find(d.rows,p.id),row={...old,tagIds:p.after,version:old.version+1,updatedAt:at};d.rows[d.rows.indexOf(old)]=row;d.revisions.push({contentId:row.id,version:row.version,action:'edit',snapshot:clone(row),createdAt:at})}write(d)}}
  return {preview,fingerprint:signature,items:clone(plan),count:changed.length};
 }

 
 async function collections(){return clone(read().collections).sort((a,b)=>a.title.localeCompare(b.title)||a.id.localeCompare(b.id))}
 async function saveCollection(input,key=null){
  const keys='categoryId,description,enabled,match,query,tagIds,title,type';
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).sort().join(',')!==(key===null?keys:'categoryId,description,enabled,expectedVersion,match,query,tagIds,title,type'))fail(422,'Invalid collection');
  for(const [name,limit] of [['title',120],['description',500],['query',120]]){const v=input[name];if(typeof v!=='string'||[...v.trim()].length>limit||(name==='title'&&!v.trim())||/[<>\u0000-\u001f]/.test(v))fail(422,'Invalid collection text')}
  const {type,categoryId,tagIds,match,enabled}=input;
  if(typeof type!=='string'||(type&&!TYPES.has(type))||(categoryId!==null&&typeof categoryId!=='string')||!Array.isArray(tagIds)||tagIds.length>24||tagIds.some(t=>typeof t!=='string')||new Set(tagIds).size!==tagIds.length||!['all','any'].includes(match)||typeof enabled!=='boolean')fail(422,'Invalid collection filters');
  const d=read();if(categoryId!==null&&find(d.terms,categoryId).kind!=='category')fail(422,'Category required');if(tagIds.some(t=>find(d.terms,t).kind!=='tag'))fail(422,'Tag required');
  let version=1,old=null;
  if(key===null){key=id();if(d.collections.some(c=>c.id===key))fail(409,'Duplicate ID')}
  else{old=find(d.collections,key);if(!Number.isInteger(input.expectedVersion)||old.version!==input.expectedVersion)fail(409,'Collection version conflict');version=old.version+1}
  const c={id:key,title:input.title.trim(),description:input.description.trim(),type,categoryId,query:input.query.trim(),match,enabled,tagIds:[...tagIds].sort(),version};
  if(old)d.collections[d.collections.indexOf(old)]=c;else d.collections.push(c);
  write(d);return clone(c);
 }
 async function collectionResults(key,options={}){
  if(!options||typeof options!=='object'||Array.isArray(options)||Object.keys(options).some(k=>!['after','limit'].includes(k)))fail(400,'Invalid pagination');
  const {limit=25,after=''}=options;if(!Number.isInteger(limit)||limit<1||limit>100||typeof after!=='string'||after.length>100)fail(400,'Invalid pagination');
  const d=read(),c=find(d.collections,key);return collectionResult(d,c,{limit,after});
 }
 function collectionResult(d,c,{limit,after}){const q=c.query.toLowerCase();
  const rows=d.rows.filter(r=>r.status==='published'&&(!c.type||r.type===c.type)&&(!c.categoryId||r.categoryId===c.categoryId)&&(!q||r.title.toLowerCase().includes(q)||r.bodyText.toLowerCase().includes(q))&&(!c.tagIds.length||(c.match==='all'?c.tagIds.every(t=>r.tagIds.includes(t)):c.tagIds.some(t=>r.tagIds.includes(t)))));
  return {collection:clone(c),...page(rows.map(published),{limit,after},false)};
 }

 
 async function pages(){return clone(read().pages).sort((a,b)=>a.title.localeCompare(b.title)||a.id.localeCompare(b.id))}
 async function savePage(input,key=null){
  const keys='collectionIds,enabled,intro,title';
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).sort().join(',')!==(key===null?keys:'collectionIds,enabled,expectedVersion,intro,title'))fail(422,'Invalid page');
  const {title,intro,enabled,collectionIds}=input;
  if(typeof title!=='string'||![...title.trim()].length||[...title.trim()].length>120||typeof intro!=='string'||[...intro].length>4000||/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(title+intro)||typeof enabled!=='boolean'||!Array.isArray(collectionIds)||collectionIds.length>12||collectionIds.some(v=>typeof v!=='string')||new Set(collectionIds).size!==collectionIds.length)fail(422,'Invalid page fields');
  const d=read();for(const cid of collectionIds)find(d.collections,cid);
  let old=null,version=1;
  if(key===null){key=id();if(d.pages.some(p=>p.id===key))fail(409,'Duplicate ID')}
  else{old=find(d.pages,key);if(!Number.isInteger(input.expectedVersion)||old.version!==input.expectedVersion)fail(409,'Page version conflict');version=old.version+1}
  const p={id:key,title:title.trim(),intro:intro.trim(),enabled,collectionIds:[...collectionIds],version};
  if(old)d.pages[d.pages.indexOf(old)]=p;else d.pages.push(p);
  write(d);return clone(p);
 }
 async function pageResults(key){const d=read();return resolvePage(d,find(d.pages,key))}
 function resolvePage(d,p){const sections=[];
  for(const cid of p.collectionIds){const c=find(d.collections,cid);if(!c.enabled)continue;const r=collectionResult(d,c,{limit:10,after:''});sections.push({...r,collection:{id:c.id,title:c.title,description:c.description}})}
  return {page:clone(p),sections};
 }

 
 async function publicPageResults(key){const d=read(),p=find(d.pages,key);if(!p.enabled)fail(404,'Not found');const result=resolvePage(d,p);return {page:{id:p.id,title:p.title,intro:p.intro},sections:result.sections}}
 async function publicCollectionResults(key,options={}){const d=read(),c=find(d.collections,key);if(!c.enabled)fail(404,'Not found');if(!options||Object.keys(options).some(k=>!['limit','after'].includes(k)))fail(400,'Invalid pagination');const {limit=25,after=''}=options;const result=collectionResult(d,c,{limit,after});return {...result,collection:{id:c.id,title:c.title,description:c.description}}}
 async function menu(){return clone(read().menu)}
 async function saveMenu(input){
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).sort().join(',')!=='expectedVersion,groups'||!Number.isInteger(input.expectedVersion)||!Array.isArray(input.groups)||input.groups.length>12)fail(422,'Invalid menu');
  const d=read();if(d.menu.version!==input.expectedVersion)fail(409,'Menu version conflict');
  const title=(v,required)=>{if(typeof v!=='string'||[...v.trim()].length>120||(required&&!v.trim())||/[<>\u0000-\u001f]/.test(v))fail(422,'Invalid menu title');return v.trim()};
  let count=0;
  const groups=input.groups.map(g=>{
   if(!g||typeof g!=='object'||Array.isArray(g)||Object.keys(g).sort().join(',')!=='items,title,visible'||typeof g.visible!=='boolean'||!Array.isArray(g.items))fail(422,'Invalid group');
   const seen=new Set(),items=g.items.map(i=>{
    if(!i||typeof i!=='object'||Array.isArray(i)||Object.keys(i).sort().join(',')!=='pageId,title,visible'||typeof i.pageId!=='string'||typeof i.visible!=='boolean'||seen.has(i.pageId))fail(422,'Invalid menu item');
    find(d.pages,i.pageId);seen.add(i.pageId);if(++count>50)fail(422,'Menu item limit');
    return {pageId:i.pageId,title:title(i.title,false),visible:i.visible};
   });
   return {title:title(g.title,true),visible:g.visible,items};
  });
  d.menu={version:d.menu.version+1,groups};write(d);return clone(d.menu);
 }
 async function publicMenu(){
  const d=read(),enabled=new Map(d.pages.filter(p=>p.enabled).map(p=>[p.id,p.title]));
  return {groups:d.menu.groups.filter(g=>g.visible).map(g=>({title:g.title,items:g.items.filter(i=>i.visible&&enabled.has(i.pageId)).map(i=>({pageId:i.pageId,title:i.title||enabled.get(i.pageId)}))})).filter(g=>g.items.length)};
 }

 
 function importPlan(items){
  if(!Array.isArray(items)||!items.length||items.length>500)fail(422,'Import limit: 1–500 items');
  const d=read(),seen=new Set(d.rows.map(r=>JSON.stringify([r.type,r.locale,r.title,r.bodyText]))),plan=[];
  for(let i=0;i<items.length;i++){try{const row=fields(items[i]),key=JSON.stringify([row.type,row.locale,row.title,row.bodyText]);const duplicate=seen.has(key);seen.add(key);plan.push({index:i+1,status:duplicate?'duplicate':'ready',title:row.title,...(duplicate?{}:{row})})}catch(e){if(!(e instanceof RepositoryError))throw e;plan.push({index:i+1,status:'invalid',title:typeof items[i]?.title==='string'?items[i].title.slice(0,120):'',reason:e.message})}}
  return {d,plan};
 }
 async function previewImport(items){const {plan}=importPlan(items);return {items:clone(plan.map(({row,...p})=>p)),ready:plan.filter(p=>p.status==='ready').length,duplicates:plan.filter(p=>p.status==='duplicate').length,invalid:plan.filter(p=>p.status==='invalid').length,baseline:storage.getItem(LOCAL_KEY)}}
 async function applyImport(items,baseline){
  if(storage.getItem(LOCAL_KEY)!==baseline)fail(409,'Import preview is stale');
  const {d,plan}=importPlan(items),at=now(),created=[],ids=new Set(d.rows.map(r=>r.id));
  for(const p of plan.filter(p=>p.status==='ready')){const key=id();if(ids.has(key))fail(409,'Duplicate ID');ids.add(key);const row={...p.row,id:key,status:'draft',version:1,createdAt:at,updatedAt:at,publishedAt:null,categoryId:null,tagIds:[]};d.rows.push(row);d.revisions.push({contentId:key,version:1,action:'create',snapshot:clone(row),createdAt:at});created.push(key)}
  if(created.length)write(d);
  return {created:created.length,duplicates:plan.filter(p=>p.status==='duplicate').length,invalid:plan.filter(p=>p.status==='invalid').length};
 }

 return Object.freeze({mode:'local',batch,previewImport,applyImport,labels,labelBatch,collections,saveCollection,collectionResults,pages,savePage,pageResults,publicPageResults,publicCollectionResults,menu,saveMenu,publicMenu,async terms(){return clone(read().terms)},createTerm,renameTerm,assignTaxonomy,async list(options){return page(read().rows,options)},async get(id){return clone(find(read().rows,id))},async publicList(options){return page(read().rows.filter(r=>r.status==='published').map(published),options,false)},async publicGet(id){const row=find(read().rows,id);if(row.status!=='published')fail(404,'Not found');return published(row)},create:input=>mutate(null,'create',input),edit:(id,input,version)=>mutate(id,'edit',input,version),publish:(id,version)=>mutate(id,'publish',null,version),archive:(id,version)=>mutate(id,'archive',null,version),async revisions(id){const d=read();find(d.rows,id);return clone(d.revisions.filter(r=>r.contentId===id).sort((a,b)=>b.version-a.version).slice(0,100))}})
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
 return Object.freeze({mode:'server',async menu(){return request('admin/menu')},async saveMenu(input){return request('admin/menu',{method:'PATCH',body:input})},async publicMenu(){return request('public/menu',{admin:false})},async pages(){return (await request('admin/pages')).items},async savePage(input,id=null){return request('admin/pages'+(id?'/'+key(id):''),{method:id?'PATCH':'POST',body:input})},async pageResults(id){return request('admin/pages/'+key(id)+'/results')},async collections(){return (await request('admin/collections')).items},async saveCollection(input,id=null){return request('admin/collections'+(id?'/'+key(id):''),{method:id?'PATCH':'POST',body:input})},async collectionResults(id,options={}){return request('admin/collections/'+key(id)+'/results?'+new URLSearchParams(options))},async labels(){return (await request('admin/labels')).items},async labelBatch(input){return request('admin/labels/batch',{method:'POST',body:input})},async terms(){const data=await request('admin/taxonomy');return data.items.map(normalizeTerm)},async createTerm(input){return normalizeTerm(await request('admin/taxonomy',{method:'POST',body:input}))},async renameTerm(id,title,expectedVersion){return normalizeTerm(await request('admin/taxonomy/'+key(id),{method:'PATCH',body:{title,expectedVersion}}))},async assignTaxonomy(id,categoryId,tagIds,expectedVersion){return normalize(await request('admin/content/'+key(id)+'/taxonomy',{method:'PATCH',body:{categoryId,tagIds,expectedVersion}}))},async batch(action,items,preview){return request('admin/content/batch',{method:'POST',body:batchInput(action,items,preview)})},list:o=>list('admin/content',o,true),get:async id=>normalize(await request('admin/content/'+key(id))),publicList:o=>list('public/content',o,false),publicGet:async id=>normalize(await request('public/content/'+key(id),{admin:false})),create:async input=>normalize(await request('admin/content',{method:'POST',body:fields(input)})),edit:async(id,input,version)=>{if(!Number.isInteger(version))fail(422,'Version required');return normalize(await request('admin/content/'+key(id),{method:'PATCH',body:{...fields(input),expectedVersion:version}}))},publish:(id,v)=>change(id,'publish',v),archive:(id,v)=>change(id,'archive',v),async revisions(id){const data=await request('admin/content/'+key(id)+'/revisions');return data.items.map(r=>({contentId:r.content_id,version:r.version,action:r.action,snapshot:normalize(JSON.parse(r.snapshot)),createdAt:r.created_at}))}})
}
