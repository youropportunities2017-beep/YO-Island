// Verify the actual helper functions independently of the graphics engine.
import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const three=readFileSync(new URL('../js/three-city.js',import.meta.url),'utf8');
function helper(name){
 const line=app.split('\n').find(s=>s.startsWith('function '+name+'('));
 assert.ok(line, name); return line;
}
test('all first-floor service panels and upper-floor navigation stay available',()=>{
 const ctx=vm.createContext({});
 vm.runInContext(helper('centerServiceView'),ctx);
 assert.equal(ctx.centerServiceView(0,{}),'center');
 for(let i=1;i<=6;i++)assert.equal(ctx.centerServiceView(i,{}),'youthroom:'+i);
 const upper={byRoom:id=>({floor:2,hall:7})};
 assert.equal(ctx.centerServiceView(7,upper),'floor2');
 assert.equal(ctx.centerServiceView(8,upper),'educationroom:8');
 assert.equal(ctx.centerServiceView(-1,upper),'center');
});
test('indoor fallback does not render exterior and clears on exit',()=>{
 const calls=[]; const el={hidden:true,parentElement:{classList:{toggle:(...a)=>calls.push(a)}}};
 const ctx=vm.createContext({$:()=>el,cancelRoute:()=>calls.push('cancel'),keys:{clear:()=>calls.push('keys')},window:{YOThree:{hide:()=>calls.push('hide')}},C:{},insideYouth:true,W:480,H:600,ctx:{fillRect:(...a)=>calls.push(['fill',...a])},render3D:t=>calls.push(['outdoor',t])});
 vm.runInContext(helper('updateCenterFallback')+'\n'+helper('renderCanvasFallback'),ctx);
 ctx.renderCanvasFallback(12);
 assert.equal(el.hidden,false);
 assert.ok(calls.some(x=>x==='cancel')); assert.ok(calls.some(x=>Array.isArray(x)&&x[0]==='fill'));
 assert.equal(calls.some(x=>Array.isArray(x)&&x[0]==='outdoor'),false);
 calls.length=0;ctx.renderCanvasFallback(13);assert.equal(calls.includes('cancel'),false);
 ctx.insideYouth=false;ctx.renderCanvasFallback(14);
 assert.equal(el.hidden,true);
 assert.ok(calls.some(x=>Array.isArray(x)&&x[0]==='outdoor'));
});
test('fallback controls, mode reset and single failed WebGL attempt are wired',()=>{
 for(const id of ['centerFallback','fallbackCurrent','fallbackExit'])assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(html,/data-view="youthlift"/);assert.match(html,/data-view="youthplan"/);
 assert.match(app,/fallbackCurrent'\)\)\$\('fallbackCurrent'\)\.onclick=\(\)=>showPanel\(centerServiceView\(youthRoom\)\)/);
 assert.match(app,/else updateCenterFallback\(false\);\$\('location'\)/);
 assert.match(three,/render\(data\)\{if\(webglFailed\)/);
 assert.match(three,/catch\(e\)\{webglFailed=true/);
});
