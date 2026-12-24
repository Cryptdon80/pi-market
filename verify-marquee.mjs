import {spawn} from 'node:child_process';
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const root=path.dirname(new URL(import.meta.url).pathname);
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.md':'text/plain'};
const server=http.createServer((req,res)=>{let u=decodeURIComponent(new URL(req.url,'http://x').pathname);if(u==='/')u='/index.html';const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)){res.writeHead(404);return res.end('nf')}res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const profile='/tmp/pimarket-marquee-'+Date.now();
const chrome=spawn('/home/hatch/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome',['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
let wsUrl;for(let i=0;i<60;i++){try{const t=fs.readFileSync(profile+'/DevToolsActivePort','utf8').trim().split('\n');const list=await (await fetch(`http://127.0.0.1:${t[0]}/json/list`)).json();wsUrl=list[0].webSocketDebuggerUrl;break}catch{await new Promise(r=>setTimeout(r,250))}}
const ws=new WebSocket(wsUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
let id=0;const pending=new Map();const errors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push(m.params.entry.text)};
const send=(method,params={})=>new Promise(res=>{const i=++id;pending.set(i,res);ws.send(JSON.stringify({id:i,method,params}))});
const ev=async expr=>{const m=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(m.result.exceptionDetails)throw new Error(JSON.stringify(m.result.exceptionDetails));return m.result.result.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;const check=(n,ok,x='')=>{console.log(ok?'PASS':'FAIL',n,x);ok?pass++:fail++};
await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
await send('Page.navigate',{url:`http://127.0.0.1:${port}/`});await sleep(1600);
fs.mkdirSync(path.join(root,'screenshots'),{recursive:true});
const shot=async n=>{const m=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(root,'screenshots',n),Buffer.from(m.result.data,'base64'));console.log('shot',n)};
const tapXY=async(x,y)=>{await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await sleep(60);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(750)};
const tap=async sel=>{const pt=await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()`);await tapXY(pt.x,pt.y)};

await shot('home-390-marquee.png');
const mq=await ev(`(()=>{const m=document.querySelector('.marquee');m.scrollIntoView({block:'center'});const r=m.getBoundingClientRect();const cs=getComputedStyle(m);
 const tracks=[...document.querySelectorAll('.marquee-track')].map(t=>{const tr=t.getBoundingClientRect();return{top:Math.round(tr.top),left:Math.round(tr.left),w:Math.round(tr.width),h:Math.round(tr.height),anim:getComputedStyle(t).animationName,transform:getComputedStyle(t).transform}});
 const spans=[...document.querySelectorAll('.marquee-track span')].map(s=>{const sr=s.getBoundingClientRect();return{top:Math.round(sr.top),h:Math.round(sr.height),ws:getComputedStyle(s).whiteSpace}});
 return{h:Math.round(r.height),w:Math.round(r.width),display:cs.display,overflow:cs.overflowX,wrap:cs.flexWrap,ws:cs.whiteSpace,tracks,spanTops:[...new Set(spans.map(s=>s.top))],spanWs:[...new Set(spans.map(s=>s.ws))],scrollW:document.documentElement.scrollWidth}})()`);
console.log('marquee',JSON.stringify(mq));
check('marquee single row height under 60px',mq.h>20&&mq.h<60,'h='+mq.h);
check('marquee flex nowrap overflow hidden',mq.display==='flex'&&mq.wrap==='nowrap'&&mq.overflow==='hidden'&&mq.ws==='nowrap');
check('both tracks same row, wider than phone, animating',mq.tracks.length===2&&mq.tracks[0].top===mq.tracks[1].top&&mq.tracks[0].w>390&&mq.tracks.every(t=>t.anim==='piMarquee'));
check('all 10 phrases one line, nowrap',mq.spanTops.length===1&&mq.spanWs.join()==='nowrap');
check('no page overflow',mq.scrollW===390,'scrollW='+mq.scrollW);
await sleep(400);await shot('marquee-strip-390.png');
const t2=await ev(`getComputedStyle(document.querySelector('.marquee-track')).transform`);
check('marquee actually moves',t2!==mq.tracks[0].transform,t2);

// reduced motion: static clean row, duplicate hidden
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await sleep(300);
const rm=await ev(`(()=>{const ts=[...document.querySelectorAll('.marquee-track')];return{anim:getComputedStyle(ts[0]).animationName,second:getComputedStyle(ts[1]).display,h:Math.round(document.querySelector('.marquee').getBoundingClientRect().height)}})()`);
console.log('reduced',rm);
check('reduced motion static, duplicate hidden, still one row',rm.anim==='none'&&rm.second==='none'&&rm.h<60);
await send('Emulation.setEmulatedMedia',{features:[]});

// menu taps from page bottom, half page square, closes and lands
const state=()=>ev(`(()=>{const b=document.getElementById('menuBtn'),m=document.getElementById('menu'),br=b.getBoundingClientRect(),mr=m.getBoundingClientRect(),cs=getComputedStyle(m);
 return{bw:br.width,bgap:Math.round(innerWidth-br.right),by:Math.round(br.top),mw:Math.round(mr.width),mh:Math.round(mr.height),mtop:Math.round(mr.top),
 open:m.classList.contains('open'),opacity:cs.opacity,pe:cs.pointerEvents,aria:b.getAttribute('aria-expanded'),label:b.getAttribute('aria-label'),
 hash:location.hash,scrollY:Math.round(scrollY),scrollW:document.documentElement.scrollWidth}})()`);
for(const href of ['#market','#booking','#trust','#proof','#roadmap']){
  await ev(`scrollTo({top:document.body.scrollHeight,behavior:'instant'})`);await sleep(500);
  await tap('#menuBtn');let s=await state();console.log('open',href,s);
  check(`menu half page opens on screen ${href}`,s.open&&s.aria==='true'&&s.mw===359&&s.mh>=422&&s.mtop>=0&&s.mtop<200);
  if(href==='#market')await shot('menu-390-marquee.png');
  await tap(`#menu a[href="${href}"]`);await sleep(900);s=await state();
  const secTop=await ev(`Math.round(document.querySelector(${JSON.stringify(href)}).getBoundingClientRect().top)`);
  check(`link closes and lands ${href}`,!s.open&&s.aria==='false'&&s.hash===href&&secTop>-40&&secTop<220,'secTop='+secTop);
  await ev(`scrollTo({top:0,behavior:'instant'})`);await sleep(400);s=await state();
  check(`menu stays closed back at top ${href}`,!s.open&&s.opacity==='0');
}
// Escape closes
await tap('#menuBtn');await sleep(300);
await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});await sleep(400);
let s=await state();check('Escape closes menu',!s.open&&s.aria==='false');
// budget tool still responds
const budget=await ev(`(()=>{const i=document.getElementById('pm-hours');i.value='3';i.dispatchEvent(new Event('input',{bubbles:true}));return document.getElementById('pm-budget-out').textContent.trim().slice(0,80)})()`);
console.log('budget',budget);check('budget tool responds',budget.length>5);
const bodyText=await ev(`document.body.innerText.includes('stillj046')`);
check('no email pill in page',bodyText===false);
check('zero page errors',errors.length===0,errors.join(' | '));
console.log(`RESULT pass=${pass} fail=${fail}`);
ws.close();chrome.kill();server.close();
process.exit(fail?1:0);
