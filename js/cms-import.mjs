export const MAX_IMPORT_BYTES=5*1024*1024;
const fail=message=>{throw Error(message)};
function limit(items){if(!items.length||items.length>500)fail('1–500 records required');return items}
function plain(html){
 // Never attach untrusted markup to a live document or load external URLs.
 return String(html??'').replace(/<\s*(script|style)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,'').replace(/<\s*br\s*\/?\s*>|<\/\s*(p|div|li|h[1-6]|tr)\s*>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39);/g,m=>({'&amp;':'&','&lt;':'‹','&gt;':'›','&quot;':'"','&apos;':"'",'&#39;':"'",'&nbsp;':' '})[m]).trim();
}
function csv(text){
 const rows=[];let row=[],cell='',state='start';
 const field=()=>{row.push(cell);cell='';state='start'};
 const line=()=>{field();if(row.some(v=>v.trim()))rows.push(row);row=[];if(rows.length>501)fail('Too many CSV rows')};
 for(let i=0;i<text.length;i++){const c=text[i];
  if(state==='quoted'){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else state='closed'}else cell+=c;continue}
  if(c===','){field();continue}
  if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;line();continue}
  if(state==='closed')fail('Invalid CSV after closing quote');
  if(c==='"'){if(state!=='start')fail('Invalid CSV quote');state='quoted'}else{cell+=c;state='plain'}
 }
 if(state==='quoted')fail('Unclosed CSV quote');if(row.length||cell||state==='closed')line();
 if(rows.length<2)fail('CSV header and rows required');
 const headers=rows.shift().map(x=>x.trim());if(new Set(headers).size!==headers.length||!headers.includes('title')||!headers.includes('bodyText'))fail('CSV requires title,bodyText headers');
 return rows.map(r=>{if(r.length!==headers.length)return null;return Object.fromEntries(headers.map((h,i)=>[h,r[i]]))});
}
function normalize(row,defaults){if(!row||typeof row!=='object'||Array.isArray(row))return null;return {title:row.title,bodyText:row.bodyText,type:row.type||defaults.type,locale:row.locale||defaults.locale}}
function xml(text,format,defaults){
 if(/<!\s*(DOCTYPE|ENTITY)\b/i.test(text))fail('XML DTD/entities not allowed');
 if(typeof DOMParser==='undefined')fail('XML parser requires a browser');
 const doc=new DOMParser().parseFromString(text,'application/xml');if(doc.getElementsByTagName('parsererror').length)fail('Malformed XML');
 const direct=(e,name,ns)=>Array.from(e.children).find(n=>n.localName===name&&(!ns||n.namespaceURI===ns))?.textContent??'';
 let items;
 if(format==='blogger'){
  const atom='http://www.w3.org/2005/Atom';
  if(doc.documentElement.localName!=='feed'||doc.documentElement.namespaceURI!==atom)fail('Blogger Atom feed expected');
  items=Array.from(doc.getElementsByTagNameNS(atom,'entry')).filter(e=>Array.from(e.children).some(n=>n.localName==='category'&&n.getAttribute('term')==='http://schemas.google.com/blogger/2008/kind#post')).map(e=>({title:direct(e,'title',atom),bodyText:plain(direct(e,'content',atom))}));
 }else{
  if(doc.documentElement.localName!=='rss')fail('WordPress WXR RSS expected');
  items=Array.from(doc.getElementsByTagName('item')).filter(e=>Array.from(e.children).some(n=>n.localName==='post_type'&&n.namespaceURI?.startsWith('http://wordpress.org/export/')&&n.textContent==='post')).map(e=>({title:direct(e,'title'),bodyText:plain(direct(e,'encoded','http://purl.org/rss/1.0/modules/content/'))}));
 }
 return limit(items).map(r=>normalize(r,defaults));
}
export function parseImport(raw,format,defaults={type:'opportunity',locale:'hy'}){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_IMPORT_BYTES)fail('File exceeds 5 MiB');
 const text=raw.replace(/^\uFEFF/,'');
 if(format==='csv')return limit(csv(text)).map(r=>normalize(r,defaults));
 if(format==='json'){let data;try{data=JSON.parse(text)}catch{fail('Malformed JSON')}if(!Array.isArray(data))fail('JSON array required');return limit(data).map(r=>normalize(r,defaults))}
 if(format==='blogger'||format==='wordpress')return xml(text,format,defaults);
 fail('Unsupported format');
}
