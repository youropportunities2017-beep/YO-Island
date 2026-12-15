import test from 'node:test';
import assert from 'node:assert/strict';
import {authRoute,authenticated,configured} from '../admin-auth.mjs';
const origin='https://yo-island.youropportunities2017.workers.dev';
const env={GITHUB_CLIENT_ID:'test-client',GITHUB_CLIENT_SECRET:'test-only',GITHUB_ADMIN_ID:'123',ADMIN_SESSION_SECRET:'test-only-secret-not-for-production-0123456789abcdef'};
const req=(path,options)=>new Request(origin+path,options);
test('missing configuration and anonymous sessions fail closed',async()=>{
 assert.equal(configured({}),false);
 assert.equal(await authenticated(req('/admin.html'),env),false);
 assert.equal((await authRoute(req('/auth/github/login'),{})).status,503);
});
test('login creates secure state cookie and PKCE challenge',async()=>{
 const r=await authRoute(req('/auth/github/login'),env);
 assert.equal(r.status,302);
 const u=new URL(r.headers.get('location'));
 assert.equal(u.origin,'https://github.com');
 assert.equal(u.searchParams.get('code_challenge_method'),'S256');
 assert.ok(u.searchParams.get('state'));
 assert.match(r.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Lax/);
 assert.equal(u.searchParams.get('scope'),null);
});
test('callback without state cookie and tampered session rejected',async()=>{
 assert.equal((await authRoute(req('/auth/github/callback?code=fake&state=fake'),env)).status,403);
 assert.equal(await authenticated(req('/admin.html',{headers:{Cookie:'__Host-yo-session=session.123.9999999999999.fake.invalid'}}),env),false);
});
test('logout rejects cross-origin request',async()=>{
 assert.equal((await authRoute(req('/auth/logout',{method:'POST',headers:{Origin:'https://example.org'}}),env)).status,403);
 const r=await authRoute(req('/auth/logout',{method:'POST',headers:{Origin:origin}}),env);
 assert.equal(r.status,303);
 assert.match(r.headers.get('set-cookie'),/Max-Age=0/);
});
test('unrelated public route untouched',async()=>{
 assert.equal(await authRoute(req('/'),env),null);
 assert.equal(await authRoute(req('/api/blogger-feed'),env),null);
});
