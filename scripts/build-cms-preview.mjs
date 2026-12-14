import {cp,mkdir,rm,stat} from 'node:fs/promises';
const sources=['index.html','admin.html','center-cms.html','world-studio.html','css','js','assets'];
for(const source of sources)await stat(new URL('../'+source,import.meta.url));
const dist=new URL('../dist-cms/',import.meta.url);
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});
for(const source of sources)await cp(new URL('../'+source,import.meta.url),new URL(source,dist),{recursive:true});
console.log('CMS preview static assets ready in dist-cms. No deployment performed.');
