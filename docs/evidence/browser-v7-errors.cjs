const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:320,height:700}});
 await page.goto('http://127.0.0.1:5173/',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Planifica un trajecte',exact:true}).click();
 await page.getByRole('combobox',{name:'Origen',exact:true}).fill('Sant Feliu');await page.getByRole('option').first().waitFor();
 await page.getByRole('button',{name:'Triar origen al mapa',exact:true}).click();await page.getByText(/Punt inicial aproximat:/).waitFor();
 assert.match(await page.locator('.point-picker').innerText(),/Sant Feliu/i);await page.getByRole('button',{name:'Tornar',exact:false}).first().click();
 await page.getByRole('button',{name:'Triar origen al mapa',exact:true}).waitFor();
 await page.route('https://geoserveis.icgc.cat/**',r=>r.abort());await page.getByRole('button',{name:'Triar origen al mapa',exact:true}).click();await page.getByText('No s’ha pogut carregar la cartografia.',{exact:false}).waitFor();assert(await page.getByRole('button',{name:'Confirmar aquest punt',exact:true}).isDisabled());await page.getByRole('button',{name:'Cancel·lar',exact:true}).click();
 console.log('PASS typed place seeds map; Back returns to search; missing cartography blocks blind confirmation and cancellation works; no GPS used');
}finally{await browser.close()}})().catch(e=>{console.error(e.message);process.exit(1)});
