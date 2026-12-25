const { chromium } = require('/home/hatch/workspace/betgram/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname;
const mime = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.md':'text/plain'};
const srv = http.createServer((req,res)=>{
  let p = decodeURIComponent(req.url.split('?')[0]); if(p.endsWith('/')) p += 'index.html';
  const f = path.join(root,p);
  fs.readFile(f,(e,d)=>{ if(e){res.writeHead(404);res.end();} else {res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(d);} });
});
(async()=>{
  await new Promise(r=>srv.listen(0,r));
  const port = srv.address().port;
  const browser = await chromium.launch();
  const results = {};
  for (const [name, vp] of [['mobile',{width:390,height:844}],['desktop',{width:1440,height:950}]]) {
    const page = await browser.newPage({viewport:vp});
    const errs=[]; page.on('pageerror',e=>errs.push(String(e).slice(0,160)));
    await page.goto(`http://127.0.0.1:${port}/`,{waitUntil:'load',timeout:20000});
    await page.waitForTimeout(800);
    const base = await page.evaluate(()=>({
      nav: document.body.dataset.nav,
      links: document.querySelectorAll('.pi-menu-links a').length,
      icons: document.querySelectorAll('.pi-menu-links a svg').length,
      missing: [...document.querySelectorAll('.pi-menu-links a')].filter(a=>!document.querySelector(a.getAttribute('href'))).length,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
      sidebar: !!document.querySelector('[class*=sidebar],.n15-links,.pi-links'),
      headerTop: Math.round(document.querySelector('header.nav').getBoundingClientRect().top),
      hero3d: !!document.querySelector('.ring3d'),
    }));
    await page.screenshot({path:path.join(root,`pi-editorial-${name}.png`)});
    // deep scroll, header must follow, then open overlay there
    await page.evaluate(()=>scrollTo(0,1800)); await page.waitForTimeout(500);
    const deepHeaderTop = await page.evaluate(()=>Math.round(document.querySelector('header.nav').getBoundingClientRect().top));
    await page.click('#menuBtn'); await page.waitForTimeout(600);
    const open = await page.evaluate(()=>({
      open: document.getElementById('menu').classList.contains('open'),
      ariaHidden: document.getElementById('menu').getAttribute('aria-hidden'),
      expanded: document.getElementById('menuBtn').getAttribute('aria-expanded'),
      label: document.querySelector('.pi-menu-label')?.textContent,
      bodyLock: document.body.classList.contains('pi-menu-open'),
      menuRect: (()=>{const r=document.getElementById('menu').getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})(),
    }));
    await page.screenshot({path:path.join(root,`pi-editorial-${name}-open.png`)});
    // click each huge link: must close and land
    const landings = [];
    for (const href of ['#market','#booking','#trust','#proof','#roadmap']) {
      const isOpen = await page.evaluate(()=>document.getElementById('menu').classList.contains('open'));
      if (!isOpen) { await page.click('#menuBtn'); await page.waitForTimeout(450); }
      await page.click(`.pi-menu-links a[href="${href}"]`);
      await page.waitForTimeout(900);
      landings.push(await page.evaluate((h)=>{
        const el=document.querySelector(h); const r=el.getBoundingClientRect();
        return {href:h, closed:!document.getElementById('menu').classList.contains('open'),
          label:document.querySelector('.pi-menu-label')?.textContent,
          top:Math.round(r.top), y:Math.round(scrollY)};
      }, href));
    }
    // Escape closes
    await page.click('#menuBtn'); await page.waitForTimeout(400);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    const escClosed = await page.evaluate(()=>!document.getElementById('menu').classList.contains('open'));
    results[name] = {base, deepHeaderTop, open, landings, escClosed, errs};
    await page.close();
  }
  console.log(JSON.stringify(results,null,2));
  await browser.close(); srv.close();
})();
