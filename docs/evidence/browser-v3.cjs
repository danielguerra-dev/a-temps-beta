const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:'Planifica un trajecte',exact:true}).waitFor(); await page.screenshot({path:'.qa/v3-home.png',fullPage:true}); await page.getByRole('button',{name:'Planifica un trajecte',exact:true}).click();
 await page.getByRole('combobox',{name:'Origen',exact:true}).fill('Catalunya');
 await page.getByRole('option').filter({hasText:'Barcelona - Plaça Catalunya'}).first().click();
 await page.getByRole('combobox',{name:'Destinació',exact:true}).fill('Sarrià');
 await page.getByRole('option').filter({hasText:/^SarriàEstació/}).first().click();
 await page.getByRole('button',{name:'Cercar itineraris',exact:true}).click();
 await page.getByRole('button',{name:'Desar com a ruta habitual'}).first().waitFor({timeout:30000});
 await page.screenshot({path:'.qa/v3-results.png',fullPage:true}); await page.getByRole('button',{name:'Veure recorregut',exact:true}).first().click();
 await page.locator('.leaflet-tile-loaded').first().waitFor({timeout:20000}); await page.waitForTimeout(1200); await page.screenshot({path:'.qa/v3-route-mobile.png',fullPage:true}); console.log('Map tiles loaded:',await page.locator('.leaflet-tile-loaded').count()); for(const width of [320,390,844]) { await page.setViewportSize({width,height:844}); assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false); }
 await page.getByRole('button',{name:/Tornar/}).first().click();
 await page.getByRole('button',{name:'Desar com a ruta habitual'}).first().click();
 await page.reload();await page.getByText('Veure recorregut desat',{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 assert.deepEqual(errors,[]);
 console.log('PASS real official search -> live OTP -> details -> save -> reload; mobile390px; no pageerrors');
}finally{await browser.close()}})().catch(e=>{console.error(e.message);process.exit(1)});
