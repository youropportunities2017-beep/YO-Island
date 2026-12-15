import {cp, mkdir, rm, lstat, readFile} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(dirname(fileURLToPath(import.meta.url))),dist=join(root,'dist');
const entries=['index.html','admin.html','world-studio.html','cms-core.html','cms-connection.html','cms-local-preview.html','cms-backup.html','cms-import.html','css','js','assets'];
for(const name of entries){const info=await lstat(join(root,name));if(info.isSymbolicLink())throw Error('Unexpected symbolic link: '+name)}
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
for(const name of entries)await cp(join(root,name),join(dist,name),{recursive:true,filter:async source=>{const info=await lstat(source);if(info.isSymbolicLink())throw Error('Unexpected symbolic link');return true}});
for(const file of ['index.html','cms-core.html','cms-connection.html','cms-local-preview.html','cms-backup.html','cms-import.html']){const content=await readFile(join(dist,file),'utf8');if(!content.includes('3.09 Alpha'))throw Error('Incorrect preview version: '+file)}
const visitor=await readFile(join(dist,'index.html'),'utf8');
if(/href\s*=\s*["'](?:admin|cms-core|cms-connection|cms-backup|cms-import|world-studio)\.html/i.test(visitor))throw Error('Administrative navigation leaked into visitor page');
console.log('YO 3.09 static preview assembled in dist (no backend or database included).');
