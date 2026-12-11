const { chromium } = require('playwright-core'); const fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
 const p=await b.newPage({viewport:{width:800,height:600}});
 p.on('console',m=>console.log(m.text())); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file:///workspace/pixelpop-work/logo-bundle/index.html');
 await p.waitForFunction('window.logoReady');
 const r=await p.evaluate(o=>window.renderLogo(o), JSON.parse(process.argv[2]||'{}'));
 fs.writeFileSync(process.argv[3]||'logo.png', Buffer.from(r.url.split(',')[1],'base64'));
 console.log(r.width,r.dist);
 await b.close();
})();
