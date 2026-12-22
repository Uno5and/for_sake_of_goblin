const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const game=pathToFileURL(process.cwd()+'/index.html').href
const key='for-sake-of-goblin.v2'

async function verify(b){
 const context=await b.newContext({viewport:{width:1280,height:720}})
 const page=await context.newPage()
 page.setDefaultTimeout(12000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const click=s=>page.locator(s).first().click()
 const shot=async name=>{
  await page.waitForTimeout(430)
  await page.screenshot({path:'.devtools/en-'+name+'.jpg',quality:92})
 }
 async function check(label){
  const problems=await page.evaluate(()=>{
   const found=[]
   for(const el of document.querySelectorAll('body *:not(script):not(#language)')){
    if(!el.getClientRects().length||getComputedStyle(el).visibility==='hidden'||el instanceof SVGElement)continue
    const own=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.data)
    for(const text of [...own,el.title,el.getAttribute('aria-label')]){
     if(/[\u3400-\u9fff]/.test(text))found.push(text)
    }
    if(el.matches('button,.leaf,section,.bookDock,header,footer,.lab,.actions,.stock,.metrics,nav')&&el.scrollWidth>el.clientWidth+2){
     found.push('overflow '+(el.id||el.className)+' '+el.scrollWidth+'/'+el.clientWidth+' '+el.innerText.slice(0,36))
    }
   }
   return found
  })
  if(problems.length)errors.push([label,...problems])
 }
 await page.goto(game+'?lang=en')
 await shot('intro')
 await check('intro')
 assert.equal(await page.getAttribute('html','lang'),'en')
 await click('[data-story=touch]')
 await check('arrival')
 await click('[data-action=start]')
 await shot('village')
 await click('#pause')
 await shot('screen')
 await check('game')
 await click('.tag[data-open="3"]')
 await click('details summary')
 await click('#language')
 assert.match(await page.textContent('h2'),/传送门/)
 assert(await page.isVisible('details[open]'))
 await click('#language')
 await check('portal')
 await click('[data-action=deliver]')
 await check('order')
 await click('.close:visible')
 await click('#journal')
 await check('log')
 await click('#language')
 await page.reload()
 assert.equal(await page.getAttribute('html','lang'),'zh-CN')
 await click('#language')
 await page.goto(game)
 assert.equal(await page.getAttribute('html','lang'),'en')
 assert.equal(await page.textContent('#g2'),'3')
 await click('#pause')
 for(const width of [1280,390,320]){
  await page.setViewportSize({width,height:width===390?844:720})
  await shot('hud-'+width)
  await check('hud '+width)
  for(const i of [0,1,2,3,4]){
   await click('.tag[data-open="'+i+'"]')
   for(const fold of await page.locator('#panel summary').all())await fold.click()
   await check('building '+i+' at '+width)
   if(width===320||i===2)await shot('site'+i+'-'+width)
   await click('.close:visible')
  }
  await click('#lab button')
  await click('[data-tab="0"]')
  await shot('research-'+width)
  await check('research '+width)
  await click('[data-tab="11"]')
  await check('skills '+width)
  await click('[data-open="7"]')
  await check('management '+width)
  await click('.close:visible')
  await click('.quest')
  for(let tab=0;tab<5;tab++){
   await click('nav [data-page="'+tab+'"]')
   await check('book '+tab+' at '+width)
   if(tab===2)await shot('ledger-'+width)
  }
  await click('.close:visible')
 }
 const {newGame}=await import('../sim.mjs')
 const state=newGame(()=>.15)
 state.started=true;state.tech.fill(true);state.story=20
 state.gold=10000;state.genes.fill(100);state.heat=92
 state.levels.fill(10);state.level=10;state.time=45
 await page.addInitScript(([k,data])=>localStorage.setItem(k,JSON.stringify(data)),[key,state])
 await page.reload()
 await shot('discovery')
 await check('story')
 await click('#language')
 await click('#language')
 assert.equal(await page.locator('[data-action=resolve]').count(),2)
 await click('[data-action=resolve]')
 await click('.close:visible')
 await click('#pause')
 await shot('max')
 await check('max')
 await click('.tag[data-open="2"]')
 await check('all raids')
 await shot('raids')
 await context.close()
 assert.deepEqual(errors,[])
 console.log('English story, HUD, saves, switching, mobile layouts and panels OK')
}
;(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
 try{await verify(b)}finally{await b.close()}
})()
