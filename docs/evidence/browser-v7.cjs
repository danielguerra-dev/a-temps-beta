const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:390,height:844},timezoneId:'Europe/Madrid'});const errors=[],plans=[],points=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});page.on('request',r=>{if(r.url().endsWith('/api/plan'))plans.push(r.postDataJSON());if(r.url().endsWith('/api/coverage'))points.push(r.postDataJSON().place)});
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:'Planifica un trajecte',exact:true}).click();
 await page.getByRole('button',{name:'Triar origen al mapa',exact:true}).click();
 await page.locator('.leaflet-tile-loaded').first().waitFor();await page.waitForTimeout(500);
 await page.locator('.point-picker-map').focus();for(let i=0;i<12;i++){await page.keyboard.press('ArrowRight');await page.waitForTimeout(300)}await page.waitForTimeout(700);
 await page.getByRole('button',{name:'Confirmar aquest punt',exact:true}).click();await page.getByRole('alert').filter({hasText:'Fora de la zona de servei'}).waitFor();
 assert.equal(plans.length,0);await page.getByRole('button',{name:'Cancel·lar',exact:true}).click();
 await page.getByRole('combobox',{name:'Origen',exact:true}).fill('Sant Andreu');await page.getByRole('option').filter({hasText:'Sant Andreu, Barcelona'}).first().click();
 await page.getByRole('button',{name:'Triar origen al mapa',exact:true}).click();await page.locator('.leaflet-tile-loaded').first().waitFor();await page.waitForTimeout(500);
 await page.locator('.point-picker-map').click({position:{x:200,y:160}});await page.waitForTimeout(200);
 await page.route('**/api/coverage',r=>r.abort());await page.getByRole('button',{name:'Confirmar aquest punt',exact:true}).click();await page.getByRole('alert').filter({hasText:'connectar'}).waitFor();await page.unroute('**/api/coverage');
 await page.getByRole('button',{name:'Confirmar aquest punt',exact:true}).click();await page.getByRole('combobox',{name:'Origen',exact:true}).waitFor();
 await page.getByRole('combobox',{name:'Destinació',exact:true}).fill('Sagrada Família');await page.getByRole('option').filter({hasText:'la Sagrada Família, Barcelona'}).first().click();
 await page.getByRole('button',{name:'Triar destinació al mapa',exact:true}).click();await page.locator('.leaflet-tile-loaded').first().waitFor();await page.waitForTimeout(600);
 await page.getByRole('button',{name:'Zoom in'}).click();await page.waitForTimeout(400);
 await page.screenshot({path:'.qa/v7-point-picker.png',fullPage:true});
 await page.getByRole('button',{name:'Confirmar aquest punt',exact:true}).click();await page.getByRole('combobox',{name:'Destinació',exact:true}).waitFor();
 assert.equal(plans.length,0);
 await page.locator('input[type=datetime-local]').fill('2026-12-07T10:00');await page.getByRole('button',{name:'Cercar itineraris',exact:true}).click();await page.getByRole('button',{name:'Veure recorregut',exact:true}).first().waitFor({timeout:30000});
 assert.equal(plans[0].from.lat,points[points.length-2].lat);assert.equal(plans[0].to.lon,points.at(-1).lon);
 await page.screenshot({path:'.qa/v7-results.png',fullPage:true});await page.getByRole('button',{name:'Veure recorregut',exact:true}).first().click();await page.locator('.leaflet-tile-loaded').first().waitFor();await page.waitForTimeout(1000);
 await page.screenshot({path:'.qa/v7-route.png',fullPage:true});
 for(const width of [320,390,844]){await page.setViewportSize({width,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)}
 await page.getByRole('button',{name:'Desar com a ruta habitual',exact:true}).click();await page.reload();await page.getByText('Veure recorregut desat',{exact:true}).waitFor();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('a-temps-real-v1')));assert.equal(saved[0].from.lat,plans[0].from.lat);assert.equal(saved[0].to.lon,plans[0].to.lon);assert.deepEqual(errors,[]);
 console.log('PASS real picker: outside rejection, cancel, tap/zoom, offline API error, coverage confirmation, exact route coordinates, live TMB planning/map, save/reload; widths320/390/844; no JS errors');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
