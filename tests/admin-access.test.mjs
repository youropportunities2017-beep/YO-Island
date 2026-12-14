import {test} from 'node:test';
import assert from 'node:assert/strict';
import {serveAdmin,adminPage} from '../admin-access.mjs';
const pages={admin:'<h1>Private admin</h1>','cms-core':'core','cms-connection':'connection','world-studio':'world'};
const env={YO_ACCESS_TEAM_DOMAIN:'https://example.cloudflareaccess.com',YO_ACCESS_AUD:'test-audience',YO_ADMIN_EMAILS:'owner@example.test'};
const request=(path,token,method='GET')=>new Request('https://example.test'+path,{method,headers:token?{'Cf-Access-Jwt-Assertion':token}:{}});
const valid=async()=>({email:'owner@example.test',sub:'test-user'});
test('all administrative pages are closed when configuration or verified identity is absent',async()=>{
 for(const name of Object.keys(pages)){for(const path of ['/'+name,'/'+name+'.html','/'+name+'/']){
  assert.equal((await serveAdmin(request(path),{},pages)).status,503);
  assert.equal((await serveAdmin(request(path),env,pages)).status,403);
 }}
 assert.equal(await serveAdmin(request('/'),env,pages),null);
 assert.equal(await serveAdmin(request('/api/blogger-feed'),env,pages),null);
 assert.equal(adminPage('/admin.html/extra'),null);
 assert.equal((await serveAdmin(request('/admin.html','forged'),env,pages,async()=>{throw Error('bad signature')})).status,403);
 assert.equal((await serveAdmin(request('/admin.html','bad-user'),env,pages,async()=>({email:'visitor@example.test',sub:'visitor'}))).status,403);
});
test('allowed verified identity gets private HTML, aliases redirect only after verification',async()=>{
 const r=await serveAdmin(request('/admin.html','verified'),env,pages,valid);
 assert.equal(r.status,200);assert.equal(await r.text(),pages.admin);assert.match(r.headers.get('cache-control'),/no-store/);
 const redirect=await serveAdmin(request('/cms-core','verified'),env,pages,valid);assert.equal(redirect.status,302);assert.equal(redirect.headers.get('location'),'/cms-core.html');
 assert.equal(await (await serveAdmin(request('/admin.html','verified','HEAD'),env,pages,valid)).text(),'');
 assert.equal((await serveAdmin(request('/admin.html','verified','POST'),env,pages,valid)).status,405);
});

test('cryptographic verification rejects expired, wrong audience and wrong signing key',async()=>{
 const {generateKeyPair,SignJWT,exportJWK,createLocalJWKSet}=await import('jose');
 const {privateKey,publicKey}=await generateKeyPair('RS256',{extractable:true});
 const other=await generateKeyPair('RS256');
 const keySet=createLocalJWKSet({keys:[{...await exportJWK(publicKey),kid:'test-key',alg:'RS256'}]});
 const {verifyAccessJWT}=await import('../admin-access.mjs');
 const make=(key,aud,expiry)=>new SignJWT({email:'owner@example.test'}).setProtectedHeader({alg:'RS256',kid:'test-key'}).setIssuer(env.YO_ACCESS_TEAM_DOMAIN).setAudience(aud).setSubject('owner').setExpirationTime(expiry).sign(key);
 const check=token=>verifyAccessJWT(token,env.YO_ACCESS_TEAM_DOMAIN,env.YO_ACCESS_AUD,keySet);
 assert.equal((await check(await make(privateKey,env.YO_ACCESS_AUD,'5m'))).sub,'owner');
 await assert.rejects(check(await make(privateKey,'wrong-audience','5m')));
 await assert.rejects(check(await make(privateKey,env.YO_ACCESS_AUD,1)));
 await assert.rejects(check(await make(other.privateKey,env.YO_ACCESS_AUD,'5m')));
});
