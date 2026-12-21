import {skills,tactics,upgradeGate,recipes,battleTime,godChance,mineBonus,special,paths,levelCaps,tradeGenes,policies,compost,batchSize,recovering,sites,prayer,offeringFaith,day,cap,price,old,life,slots,hatchTime,queue,available,elders,risk,income,traits,nameOf,portalPool,payment,wars,candidate,DAY,LIMIT} from './sim.mjs'
import {researchHTML} from './research.mjs'
import {icon} from './icons.mjs'
export const actButton=(a,t,n=1,disabled=false,c='')=>`<button class="${c}" data-action="${a}" data-n="${n}" ${disabled?'disabled':''}>${t}</button>`
export const openButton=(i,t)=>`<button data-open="${i}">${t}</button>`
const row=(...b)=>'<div class="row">'+b.join('')+'</div>'
const info=t=>'<div class="info">'+t+'</div>'
const para=t=>'<p>'+t+'</p>'
const label=t=>'<h3>'+t+'</h3>'
const bar=p=>'<div class="bar"><div style="width:'+Math.min(100,p)+'%"></div></div>'
const toggle=(a,on,t,n=1)=>actButton(a,(on?'☑ ':'☐ ')+t,n,false,on?'on':'')
const count=(a,t,v)=>row(actButton(a,'−',-1),t+' '+v,actButton(a,'+',1))
const warn=t=>'<p class="warn">'+t+'</p>'
const researchLink=(n,title)=>'<button data-open="6" data-tab="'+n+'">'+title+' · '+recipes[n][0]+' ›</button>'
const pct=(s,n)=>Math.min(100,s.heat+n*(s.hard?1.2:1)).toFixed(1)
export function panelHTML(i,s,tab){
 if(i===6)return researchHTML(s,tab)
 if(i===8){
  let menu='<button class="close" data-open="-1">×</button><h2>英灵殿</h2>'
  menu+=info('本局英灵 '+s.spirits+'　·　第 '+(s.lineage.cycles+1)+' 世')
  menu+=para('矿难、战死、暴走 +1　老死 +2　荣耀 +3')
  menu+=row(actButton('tribute','10 英灵换 6 孢子',0,s.spirits<10),actButton('tribute','10 英灵换 50 金币',1,s.spirits<10))
  menu+=label('经营流派 · '+(s.pathDay===day(s)?'明日可改选':'每日可选一次'))
  for(const [j,path] of paths.entries()){
   const active=s.path===path.id
   menu+='<div class="doctrine">'+actButton('path',active?'✓ '+path.name:path.name,j,active||s.pathDay===day(s),active?'on':'')+'<span>'+path.effect+'</span></div>'
  }
  return menu
 }
 if(i===7){
  let menu='<button class="close" data-open="-1">×</button><h2>部落管理</h2>'
  menu+=info('腐土坑 Lv.'+s.level+'　金币 '+s.gold+'　已启用 '+policies.filter(r=>s[r.id]===2).length+' / '+policies.length)
  menu+=row(openButton(8,'英灵殿 · '+s.spirits+' 英灵'))+para('研发后立即启用，之后可免费开关。')
  policies.forEach(({id,name,cost,level,desc},index)=>{
   if(id==='placate'&&!s.tech[skills.pie]){menu+=row(researchLink(skills.pie,name));return}
   const locked=s.level<level
   const control=s[id]?toggle('policy',s[id]===2,s[id]===2?'已启用':'已关闭',index):
    actButton('policy',locked?'需腐土坑 Lv.'+level:'研发 · '+cost+' 金币',index,locked||s.gold<cost,'primary')
   menu+='<div class="recipe"><strong>'+name+'</strong><p>'+desc+'</p>'+row(control)+'</div>'
  })
  return menu+row(openButton(6,'返回基因研究'))
 }
 const free=available(s).length,aged=elders(s),q=queue(s,i)
 const team=info('可派成年体 '+free+'　空闲老体 '+aged.length)
 const person=typeof i==='string'?s.people.find(p=>p.id===Number(i.split(':')[1])):null
 const title=sites[i]?sites[i][0]+'　Lv.'+s.levels[i]+' / '+levelCaps[i]+(s.levels[i]===levelCaps[i]?' · 满级':''):person?nameOf(person):'部落成员'
 let h='<button class="close" data-open="-1">×</button><h2>'+title+'</h2>'
 if(sites[i]&&s.levels[i]<10){
  const gate=upgradeGate(s,i)
  const perk=['孵化提速',s.levels[1]<3?'矿位 +1':'矿产 +15%','加快出征','报酬 +15%','孢子 +1 · 神降率 +3%'][i]
  h+=row(gate===undefined?actButton('upgrade',perk+' · '+price(s,i)+' 金币',i,s.gold<price(s,i),'primary'):researchLink(gate,'升级需研究'))
 }
 if(i===0){
  const period=hatchTime(s)
  h+=info('存活 / 上限 '+s.people.length+' / '+cap(s)+'　孢子 '+s.spores+'　每批最多 '+batchSize(s)+' 只'+bar(s.hatch*100)+
  (!s.auto?'已暂停':s.people.length>=s.target?'已达目标人口':!s.spores?'等待孢子':'下批孵化还需 '+((1-s.hatch)*period).toFixed(1)+' 秒'))
  if(recovering(s))h+=para('人口恢复期 · 孵化速度 ×2，狂热自然下降，暂停自动出征和交付。')
  h+=row(toggle('auto',s.auto,'自动孵化'))+count('target','目标人口',s.target)
  h+=row(actButton('fullTarget','目标设为上限',1,s.target===cap(s)),actButton('compost','买 '+compost.spores+' 孢子 · '+compost.gold+' 金币',1,s.gold<compost.gold))
  if(s.level<10){
   const next={...s,level:s.level+1}
   h+=para('下一级 · 容量 '+cap(s)+' → '+cap(next)+'，每批 '+batchSize(next)+' 只，周期 '+period.toFixed(1)+' → '+hatchTime(next).toFixed(1)+' 秒')
  }
 }
 if(i===1){
  const active=q.slice(0,slots(s))
  h+=row(toggle('autoMine',s.autoMine,'自动补充矿工'),s.autoMine?'补满 '+slots(s)+' 个矿位':'仅调派空闲成年体')
  h+=row(openButton(7,s.rotate===2?'监工轮班中 · 管理':'研发矿坑监工'))
  h+=info('矿位 '+active.length+' / '+slots(s)+'　排队 '+(q.length-active.length)+'　+'+active.reduce((a,p)=>a+income(s,p),0).toFixed(1)+' 金币/秒'+(s.rest?'<br>全矿休息 '+Math.ceil(s.rest)+' 秒':''))
  if(mineBonus(s))h+=para('深矿增产 +'+mineBonus(s)+'%')
  for(const p of active)h+=row(openButton('person:'+p.id,nameOf(p)),(p.travel?'赶路中':'疲劳 '+Math.min(100,Math.round(p.work))+'%　猝死 '+(risk(s,p)*100).toFixed(1)+'%/秒'),actButton('rest','休息',p.id))
  h+=team+row(actButton('mine','派 1 只',1,!free),actButton('mine','派 3 只',3,free<3),actButton('return','全撤',1,!q.length))
  h+=label('强制加班 · 12 秒')+para('产量 ×3，猝死率 ×4，狂热将升至 '+pct(s,24)+'%')
  if(pct(s,24)>=90)h+=warn('继续加班将使狂热达到预警线！')
  h+=row(actButton('over',s.over?'加班中 '+Math.ceil(s.over)+' 秒':'强制加班',1,!!(s.over||s.rest||!q.length),'red'))
 }
 if(i===2){
  h+=row(toggle('autoCamp',s.autoCamp,'自动补充兵员'),'保留 '+s.reserve+' 只空闲劳力')
  if(s.autoCamp)h+=count('campTarget','待战目标',s.campTarget)
  h+=info('待出征 '+q.length+'　间隔 '+battleTime(s)+' 秒　'+(q.length?'下次 '+Math.ceil(Math.max(q[0].travel,s.battle))+' 秒':'暂无队伍'))
  h+=wars.map(([name,r,g,d],j)=>j&&!s.tech[tactics[j]]?row(researchLink(tactics[j],name)):row(toggle('war',j===s.war,name,j),r+'% 战死 · 战斗 +'+(g+Number(s.path==='war'))+' · 狂热 +'+(s.hard?d*1.2:d).toFixed(1))).join('')
  if(pct(s,wars[s.war][3])>=90)h+=warn('下一次战死可能使狂热达到预警线！')
  h+=team+row(actButton('fight','派 1 只',1,!free),actButton('fight','派 3 只',3,free<3),actButton('return','全撤',2,!q.length))
  h+=row(toggle('gate',!s.gate,'狂热 ≥65% 允许插队'))+count('limit','自主报名上限',s.limit)+count('reserve','保留劳力',s.reserve)
 }
 if(i===3){
  const pool=portalPool(s)
  const task=special(s)
  if(task.active){
   const usable=pool.length>=task.count&&s.people.length-task.count>=3
   h+='<div class="express"><strong>特派 · '+task.name+'　'+task.left+' 秒</strong>'
   h+=para('手动交付 · 冷却剂 +1')
   h+=row(actButton('special','送出 '+task.count+' 人',task.id,!usable,'primary'),
    pool.length<task.count?'还缺 '+(task.count-pool.length)+' 人':usable?'交付后剩 '+(s.people.length-task.count)+' 人':'至少保留 3 人')+'</div>'
  }else h+=info('冷却剂 ×'+s.coolant+'　'+(s.time+task.left<LIMIT?'下次特派 '+task.left+' 秒':'本局特派已结束'))
  if(!s.tech[skills.coolant])h+=row(researchLink(skills.coolant,'使用冷却剂'))
  h+=row(toggle('autoPortal',s.autoPortal,'自动补充并交付'),'仅消耗空闲成年体')
  if(s.autoPortal){
   h+=count('portalKeep','传送后保留空闲',s.portalKeep)
   h+=s.sources[0]?para('矿坑和兵营优先。每次交付一份人数足够的委托，跨天继续。'):warn('请勾选空闲来源，否则自动交付暂停。')
  }
  h+=info('今日委托 '+s.tasks.filter(t=>t.done).length+' / 3　'+(s.time>=LIMIT-DAY?'最后一天':Math.ceil(DAY-s.time%DAY)+' 秒后换单'))
  h+=para('传送来源 · 永久离场')
  h+=row(...[4,0,2,1].map(j=>toggle('source',s.sources[j],['祭坛','空闲','兵营','矿坑'][[4,0,2,1].indexOf(j)],j)))
  h+=label('当前可传送 '+pool.length+' 只')
  for(const t of s.tasks){
   h+='<div class="recipe"><strong>'+t.title+'</strong><br>'
   if(t.done)h+='<b>✓ 已交付</b>'
   else {
    h+='报酬 '+payment(s,t)+' 金币 · 交易 +'+tradeGenes(s,t)
    h+=row(actButton('deliver','传送 '+t.count+' 只',t.id,pool.length<t.count,'primary'),pool.length<t.count?'还缺 '+(t.count-pool.length)+' 只':'余 '+(s.people.length-t.count)+' 人 · 在岗调离 '+pool.slice(0,t.count).filter(p=>p.job===1||p.job===2).length)
   }
   h+='</div>'
  }
 }
 if(i===4){
  h+=row(...['荣耀献祭','信仰研究','造神仪式'].map((t,k)=>'<button class="'+(k===tab?'on':'')+'" data-tab="'+k+'">'+t+'</button>'))
  if(tab!==2){
   const prayed=s.prayedDay===day(s)
   h+=row(actButton('pray',prayed?'今日已祈福':'每日祈福 · '+prayer.gold+' 金币换 '+prayer.faith+' 信仰',1,prayed||s.gold<prayer.gold,'primary'),'信仰 '+s.genes[3])
  }
  if(tab===0){
   const next=Math.min(...s.people.filter(p=>!old(p)).map(p=>Math.ceil(p.mature-p.age)))
   h+=info('空闲老体 '+aged.length+'　排队 '+q.length+'　下次变老 '+(Number.isFinite(next)?next+' 秒':'—'))
   h+=para('老体献祭得信仰 +'+offeringFaith(s)+'、孢子 +'+((s.tech[1]?9:6)+s.levels[4]-1)+'，狂热 +'+(s.hard?'7.2':'6')+'。自然老死狂热 −9。暴走中的成年体不给信仰。')
   for(const p of aged)h+=row(openButton('person:'+p.id,nameOf(p)),(p.safe?'已保护 · ':'')+'余寿 '+life(p)+' 秒 · 信仰 +'+offeringFaith(s,p))
   h+=row(actButton('offer','献祭最年长者',1,!aged.some(p=>!p.safe)),actButton('offer','献祭全部',cap(s),!aged.some(p=>!p.safe)))
   h+=row(toggle('autoOffer',s.autoOffer,'自动献祭余寿 ≤9 秒的未保护老体'))
  }
  if(tab===1)h+=info('荣耀献祭 '+s.stats.offer+' 次 · 信仰 '+s.genes[3])+row(openButton(6,'查看基因树'))
  if(tab===2){
   const p=candidate(s),duration=p?.trait===7?15:30
   h+=info((s.tech[10]?'✓':'◇')+' 禁忌基因　'+s.gold+' / 200 金币<br>候选老体 · '+(p?nameOf(p):'等待空闲老体'))
   h+=label('成功率 '+(s.ritual?s.odds:godChance(s))+'% · 已失败 '+s.failures+' 次')
   h+=para('保留 3 人，避免预警。失败消耗祭品和金币，可重试。')
   h+=row(actButton('god',s.ritual?'造神中 · '+Math.ceil(s.ritual)+' 秒':'开启仪式 · '+duration+' 秒',1,!!s.ritual||!s.tech[10]||s.gold<200||!p,'primary'))
   if(!s.tech[10])h+=row(openButton(6,'研究禁忌基因'))
  }
 }
 if(person){
  const p=person,[name,desc]=traits[p.trait]
  h+='<div class="portrait">'+icon('face')+'</div>'+info((old(p)?'老体':'成年体')+' · '+['闲置','矿坑','兵营','','祭坛'][p.job]+' · 余寿 '+life(p)+' 秒<br>'+name+' · '+desc)
  h+=para('贡献 '+p.earned+' 金币 · 疲劳 '+Math.round(p.work)+'%')
  if(!p.job)h+=warn(p.id===s.rioter?'暴乱中 · 敲锣制止':'无聊 '+Math.floor(p.idle)+' / 60 秒 · 派工或敲锣')
  h+=row(actButton('worker','挖矿',p.id),actButton('soldier','出征',p.id),actButton('rest','休息',p.id))
  h+=row(toggle('protect',p.safe,'重点保护',p.id))
 }else if(typeof i==='string')h+=para('该成员已离开部落。')
 return h
}
