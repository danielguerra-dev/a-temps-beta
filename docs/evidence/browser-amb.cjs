const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{const evidence=JSON.parse(fs.readFileSync('docs/evidence/amb-live-plans.json','utf8'));const itinerary=evidence.cases[0].result.itineraries.find(i=>i.legs.some(l=>l.routeName==='L96'));
 const route={id:'amb-browser-check',name:'Castelldefels - Sant Boi',from:itinerary.from,to:itinerary.to,itinerary,schedule:{days:[1,2,3,4,5,6,7],time:'10:00'},signature:itinerary.legs.filter(l=>l.mode!=='WALK').map(l=>({routeName:l.routeName??'',fromStop:l.from.id,toStop:l.to.id})),alertsEnabled:false,savedAt:new Date().toISOString()};
 const browser=await chromium.launch({channel:'chrome',headless:true});try{const page=await browser.newPage({viewport:{width:390,height:844},timezoneId:'Europe/Madrid'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});await page.evaluate(r=>localStorage.setItem('a-temps-real-v1',JSON.stringify([r])),route);await page.reload();
 await page.getByRole('button',{name:'Veure recorregut desat',exact:true}).click();await page.getByText('Autobús · L96',{exact:true}).waitFor();await page.locator('.leaflet-tile-loaded').first().waitFor();await page.waitForTimeout(1000);
 assert(await page.getByText(/AMB Informació/).count());assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
 await page.screenshot({path:'.qa/amb-route-mobile.png',fullPage:true});console.log('PASS real stored OTP L96 renders as Autobús; map tiles and geometry; source attribution; no JS errors/overflow390');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exit(1)});
