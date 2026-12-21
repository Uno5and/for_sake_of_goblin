const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const key='for-sake-of-goblin.v2'
;(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(4500)
  p.on('pageerror',e=>{process.exitCode=1;console.log(e.stack)})
  const click=sel=>p.locator(sel).first().click()
  const shot=name=>p.screenshot({path:'.devtools/'+name+'.jpg',quality:92})
  await p.addInitScript(()=>{
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(dest,...rest){
    if(dest===this.context.destination){
     const probe=this.context.createAnalyser()
     connect.call(this,probe)
     window.peak=()=>{
      const data=new Float32Array(probe.fftSize)
      probe.getFloatTimeDomainData(data)
      return Math.max(...data.map(Math.abs))
     }
    }
    return connect.call(this,dest,...rest)
   }
  })
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  await p.waitForTimeout(650);await shot('intro')
  await click('[data-story=touch]')
  await click('[data-action=start]')
  await p.waitForTimeout(480);await shot('screen')
  await p.waitForFunction(()=>window.peak?.()>.001)
  await click('#sound');await click('#mute')
  await p.waitForTimeout(450)
  assert(await p.evaluate(()=>window.peak()<.00001))
  await click('#mute');await click('#sound')
  await p.waitForFunction(()=>window.peak()>.001)
  console.log('Audio signal, mute and resume OK')
  await click('#pause')
  for(const [x,y,name] of [[324,451,'腐土坑'],[377,191,'矿坑'],[888,202,'兵营'],[640,333,'祭坛'],[975,435,'传送门']]){
   await p.mouse.click(x,y)
   assert.match(await p.locator('h2').textContent(),new RegExp(name))
   await click('.close:visible')
  }
  await p.mouse.click(745,366)
  assert(await p.isDisabled('#gong'))
  for(let i=0;i<5;i++){
   await click('.tag[data-open="'+i+'"]')
   assert.equal(await p.locator('h2').isVisible(),true)
   if(i>=1&&i<=3){
    const selector='[data-action="'+['','autoMine','autoCamp','autoPortal'][i]+'"]'
    await click(selector)
    assert.equal(await p.locator('.tag[data-open="'+i+'"]').getAttribute('data-auto'),'true')
    await click(selector)
   }
   await click('.close:visible')
  }
  await click('.tag[data-open="3"]')
  assert.equal(await p.locator('[data-action=deliver]').count(),3)
  await click('[data-action=deliver]')
  assert.equal(await p.textContent('#g2'),'3')
  await p.reload()
  assert.equal(await p.textContent('#g2'),'3')
  await click('.tag[data-open="3"]')
  assert.equal(await p.locator('[data-action=deliver]').count(),2)
  await shot('orders')
  await click('.close:visible')
  await click('.quest')
  await p.waitForTimeout(470);await shot('guide')
  await click('nav [data-page="2"]')
  assert((await p.textContent('#book')).includes('人力账簿'))
  assert.match(await p.textContent('#book'),/存活 \/ 容量上限/)
  assert.match(await p.textContent('#book'),/近 60 秒/)
  await shot('census')
  await click('.close:visible')
  if(!await p.isDisabled('#gong'))await click('#gong')
  assert(await p.isDisabled('#gong'))
  await p.setViewportSize({width:390,height:844})
  await shot('mobile')
  const book=await p.locator('.quest').boundingBox(),journal=await p.locator('#journal').boundingBox()
  assert(journal.y>book.y+book.height&&Math.abs(journal.x-book.x)<1)
  await click('#journal')
  assert((await p.textContent('#book')).includes('部落日志'))
  await click('.close:visible')
  await click('.quest')
  await p.waitForTimeout(400);await shot('phone-book')
  await click('.close:visible')
  await p.setViewportSize({width:1280,height:720})
  console.log('Intro, HUD, book, building labels, portal, persistence, gong OK')
  if(process.argv[2]){
   const {newGame,tasksFor}=await import('../sim.mjs')
   // Supply isolated save fixtures immediately before game startup.
   const go=async data=>{
    await p.goto('about:blank')
    const ctx=await b.newContext()
    const pg=await ctx.newPage()
    await pg.addInitScript(([k,v])=>{
     if(sessionStorage.getItem('seeded'))return
     localStorage.setItem(k,v)
     sessionStorage.setItem('seeded','1')
    },[key,typeof data==='string'?data:JSON.stringify(data)])
    await pg.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
    return pg
   }
   for(const blocked of [false,true]){
    const ctx=await b.newContext()
    const pg=await ctx.newPage()
    pg.setDefaultTimeout(6000)
    await pg.addInitScript(blocked=>{
     if(blocked)Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})
     else localStorage.setItem('goblin.tycoon.v1','untouched')
    },blocked)
    await pg.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
    await pg.click('[data-story=touch]')
    await pg.click('[data-action=start]')
    if(blocked){
     await pg.click('.quest')
     await pg.click('nav [data-page="1"]')
     assert.match(await pg.textContent('#book'),/不可用/)
    }
    else assert.equal(await pg.evaluate(()=>localStorage.getItem('goblin.tycoon.v1')),'untouched')
    await ctx.close()
   }
   console.log('Legacy key and unavailable storage OK')
   const legacy=newGame(()=>.15)
   legacy.started=true;legacy.heat=70;legacy.gate=true
   delete legacy.calm;delete legacy.warning;delete legacy.changes
   const alertPage=await go(legacy)
   await alertPage.click('#pause')
   await alertPage.click('#speed')
   await alertPage.click('#speed')
   assert.equal(await alertPage.textContent('#speed'),'4×')
   await alertPage.click('.tag[data-open="1"]')
   await alertPage.click('[data-action="over"]')
   await alertPage.click('.close:visible')
   await alertPage.click('#pause')
   await alertPage.waitForFunction(()=>document.querySelector('#speed').disabled)
   assert.equal(await alertPage.textContent('#speed'),'1×')
   await alertPage.locator('#danger').filter({hasText:'预警'}).waitFor({timeout:5000})
   await alertPage.keyboard.press('e')
   await alertPage.waitForFunction(()=>!document.querySelector('#speed').disabled)
   await alertPage.context().close()
   console.log('Legacy save, 4x warning and gong OK')
   const research=newGame()
   research.started=true;research.gold=200;research.genes=[4,5,3,1]
   const tree=await go(research)
   tree.setDefaultTimeout(5000)
   await tree.click('#pause')
   await tree.click('.tag[data-open="4"]')
   await tree.click('[data-action="pray"]')
   assert(await tree.isDisabled('[data-action="pray"]'))
   await tree.click('.close:visible')
   await tree.click('#lab button')
   assert.equal(await tree.locator('.branch').count(),11)
   assert.equal(await tree.locator('.tree>svg path').count(),10)
   await tree.click('.branch.ready[data-node="1"]')
   assert.equal(await tree.textContent('#g3'),'0')
   await tree.click('.branch.lit[data-node="1"]')
   await tree.click('.branch.locked[data-node="10"]')
   assert((await tree.innerText('.inspection')).includes('不朽血脉'))
   await tree.screenshot({path:'.devtools/research.jpg'})
   await tree.setViewportSize({width:390,height:844})
   await tree.click('.branch.ready[data-node="0"]')
   assert.equal(await tree.locator('.branch.lit').count(),2)
   await tree.reload()
   await tree.click('.tag[data-open="4"]')
   assert(await tree.isDisabled('[data-action="pray"]'))
   await tree.click('.close:visible')
   await tree.click('#lab button')
   assert.equal(await tree.locator('.branch.lit').count(),2)
   await tree.context().close()
   console.log('Prayer, research links, mobile activation and save/load OK')
   for(const won of [false,true]){
    const s=newGame();s.started=true;s.time=1979.85;s.nextEvent=2000;s.tasks=tasksFor(33);s.ritual=won?.15:0
    const pg=await go(s)
    await pg.getByText(won?'神的第一口呼吸':'最后一份祭品').waitFor({timeout:5000})
    await pg.waitForTimeout(500)
    await pg.screenshot({path:'.devtools/'+(won?'won':'lost')+'.jpg'})
    await pg.context().close()
   }
   const s=newGame();s.started=true;s.time=59.95;s.tasks[0].done=true
   const pg=await go(s)
   await pg.waitForFunction(()=>document.querySelector('#day').textContent.includes('第 2 '),undefined,{timeout:5000})
   await pg.click('.tag[data-open="3"]')
   assert.equal(await pg.locator('[data-action=deliver]').count(),3)
   await pg.context().close()
   for(const data of ['{}','{bad']){
    const pg=await go(data)
    assert(await pg.locator('[data-story=touch]').isVisible())
    assert(await pg.evaluate(()=>Object.keys(localStorage).some(k=>k.includes('.backup.'))))
    await pg.context().close()
   }
   console.log('Both endings, daily reset, corrupt saves OK')
  }
 }finally{await b.close()}
})()
