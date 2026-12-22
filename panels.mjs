import {skills,tactics,upgradeGate,recipes,battleTime,godChance,mineBonus,special,paths,levelCaps,tradeGenes,policies,compost,batchSize,recovering,sites,prayer,offeringFaith,day,cap,price,old,life,slots,hatchTime,queue,available,elders,risk,income,traits,nameOf,portalPool,payment,wars,candidate,DAY,LIMIT} from './sim.mjs'
import {researchHTML} from './research.mjs'
import {battleGenes,spiritsFor} from './sim.mjs'
import {icon} from './icons.mjs'
export const actButton=(a,t,n=1,disabled=false,c='')=>`<button class="${c}" data-action="${a}" data-n="${n}" ${disabled?'disabled':''}>${t}</button>`
export const openButton=(i,t)=>`<button data-open="${i}">${t}</button>`
const row=(...b)=>'<div class="row">'+b.join('')+'</div>'
const info=t=>'<div class="info">'+t+'</div>'
const para=t=>'<p>'+t+'</p>'
const label=t=>'<h3>'+t+'</h3>'
const bar=p=>'<div class="bar"><div style="width:'+Math.min(100,p)+'%"></div></div>'
const toggle=(a,on,t,n=1)=>'<button class="switch '+(on?'on':'')+'" aria-pressed="'+on+'" data-action="'+a+'" data-n="'+n+'">'+t+'</button>'
const names={coin:'金币',spore:'孢子',sword:'战斗基因',coinGene:'交易基因',fire:'狂热',star:'信仰'}
const amount=(k,v)=>'<span class="amount" title="'+names[k]+'"><span class="sr">'+names[k]+'</span>'+icon(k)+v+'</span>'
const metrics=(...items)=>'<div class="metrics">'+items.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'
const fold=(id,title,body,note='')=>'<details data-fold="'+id+'"><summary>'+title+'<span>'+note+'</span></summary>'+body+'</details>'
const count=(a,t,v)=>row(actButton(a,'−',-1),t+' '+v,actButton(a,'+',1))
const warn=t=>'<p class="warn">'+t+'</p>'
const researchLink=(n,title)=>'<button class="requires" data-open="6" data-tab="'+n+'">'+title+'<span>'+icon('dna')+recipes[n][0]+' ›</span></button>'
const pct=(s,n)=>Math.min(100,s.heat+n*(s.hard?1.2:1)).toFixed(1)
export function panelHTML(i,s,tab){
 if(i===6)return researchHTML(s,tab)
 if(i===8){
  let menu='<button class="close" data-open="-1">×</button><h2>英灵殿</h2>'
  menu+=info('本局英灵 '+s.spirits+'　·　第 '+(s.lineage.cycles+1)+' 世')
  menu+=fold('spirits','英灵来源',para('矿难、战死 +1　老死 +2　荣耀 +'+spiritsFor(s,'offer')+'　暴走献祭 +'+spiritsFor(s,'panic')))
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
  menu+=row(openButton(8,'英灵殿 · '+s.spirits+' 英灵'))
  policies.forEach(({id,name,cost,level,desc},index)=>{
   if(id==='placate'&&!s.tech[skills.pie]){menu+=row(researchLink(skills.pie,name));return}
   const locked=s.level<level
   const control=s[id]?toggle('policy',s[id]===2,s[id]===2?'已启用':'已关闭',index):
    actButton('policy',locked?'需腐土坑 Lv.'+level:'研发 · '+cost+' 金币',index,locked||s.gold<cost,'primary')
   menu+='<div class="order"><div><b>'+name+'</b><div>'+['疲劳 35% 轮换','狂热 80% 画饼','暴走时敲锣'][index]+'</div></div>'+control+'</div>'
  })
  return menu+fold('policy','运作规则',policies.map(r=>para(r.desc)).join(''))+row(openButton(6,'返回研究'))
 }
 const free=available(s).length,aged=elders(s),q=queue(s,i)
 const person=typeof i==='string'?s.people.find(p=>p.id===Number(i.split(':')[1])):null
 const title=sites[i]?sites[i][0]:person?nameOf(person):'部落成员'
 const badge=sites[i]?icon(['spore','pick','sword','coinGene','star'][i]):''
 const level=sites[i]?'<small>Lv. '+s.levels[i]+' / '+levelCaps[i]+'</small>':''
 let h='<button class="close" data-open="-1" aria-label="关闭">×</button><h2>'+badge+title+level+'</h2>'
 let upgrade=''
 if(sites[i]&&s.levels[i]<levelCaps[i]){
  const gate=upgradeGate(s,i)
  const perk=['孵化提速',s.levels[1]<3?'矿位 +1':'矿产 +15%','加快出征','报酬 +15%','孢子 +1 · 神降率 +3%'][i]
  upgrade='<div class="upgrade">'+(gate===undefined?
   actButton('upgrade','升级 · '+perk+' '+amount('coin',price(s,i)),i,s.gold<price(s,i),'primary'):
   researchLink(gate,'升级'))+'</div>'
 }
 const dispatch=key=>'<div class="dispatch"><span>可派 <b>'+free+'</b></span>'+
  actButton(key,'派 1',1,!free)+actButton(key,'派 3',3,free<3)+actButton('return','全撤',i,!q.length)+'</div>'
 if(i===0){
  const period=hatchTime(s)
  const status=!s.auto?'已暂停':s.people.length>=s.target?'已达标':!s.spores?'缺孢子':((1-s.hatch)*period).toFixed(1)+' 秒'
  h+=metrics(['存活 / 上限',s.people.length+' / '+cap(s)],['每批最多',batchSize(s)+' 人'],['下一批',status])
  h+=bar(s.hatch*100)
  if(recovering(s))h+=info('恢复期 · 孵化 ×2 · 自动出征与交付暂停')
  h+=row(toggle('auto',s.auto,'自动孵化'),actButton('fullTarget','目标拉满',1,s.target===cap(s)))
  h+=count('target','目标人口',s.target)
  h+=row(actButton('compost',amount('coin',compost.gold)+' 换 '+amount('spore',compost.spores),1,s.gold<compost.gold))
  if(s.level<10){
   const next={...s,level:s.level+1}
   h+=fold('hatch','下一级预览',metrics(['容量',cap(next)],['每批最多',batchSize(next)],['孵化周期',hatchTime(next).toFixed(1)+' 秒']))
  }
 }
 if(i===1){
  const active=q.slice(0,slots(s))
  const rate=active.reduce((a,p)=>a+income(s,p),0).toFixed(1)
  h+=metrics(['矿位',active.length+' / '+slots(s)],['排队',q.length-active.length],['金币 / 秒','+'+rate])
  if(s.rest)h+=info('休息中 · '+Math.ceil(s.rest)+' 秒')
  h+=dispatch('mine')
  h+=row(toggle('autoMine',s.autoMine,'自动补位'),openButton(7,s.rotate===2?'轮班中 ›':'矿坑监工 ›'))
  const roster=active.map(p=>'<div class="worker">'+openButton('person:'+p.id,nameOf(p))+
   '<div>'+(p.travel?'赶路中':'疲劳 '+Math.round(p.work)+'%'+bar(p.work))+'</div>'+
   '<span>猝死 '+(risk(s,p)*100).toFixed(1)+'%/秒</span>'+actButton('rest','休息',p.id)+'</div>').join('')
  const high=Math.max(0,...active.map(p=>risk(s,p)*100))
  h+=fold('miners','在岗 '+active.length+' 人',roster||para('暂无矿工'),active.length?'最高猝死率 '+high.toFixed(1)+'%/秒':'')
  if(mineBonus(s))h+=para('深矿增产 +'+mineBonus(s)+'%')
  h+='<div class="overtime">'+actButton('over',s.over?'加班 '+Math.ceil(s.over)+' 秒':'加班 12 秒',1,!!(s.over||s.rest||!q.length),'red')+
   '<span>产量 ×3　猝死 ×4<br>狂热 → '+pct(s,24)+'%</span></div>'
  if(pct(s,24)>=90&&!s.over)h+=warn('加班将触发预警')
 }
 if(i===2){
  h+=metrics(['待战',q.length],['间隔',battleTime(s)+' 秒'],['出征倒计时',q.length?Math.ceil(Math.max(q[0].travel,s.battle))+' 秒':'—'])
  h+=dispatch('fight')
  h+=row(toggle('autoCamp',s.autoCamp,'自动补员'),toggle('gate',!s.gate,'65% 插队'))
  h+='<div class="wars">'
  for(const [j,[name,r,,d]] of wars.entries()){
   if(j&&!s.tech[tactics[j]])h+=researchLink(tactics[j],name)
   else h+='<div>'+toggle('war',j===s.war,name,j)+'<span>'+r+'% 战死</span>'+
    amount('sword','+'+battleGenes(s,j,q[0]))+amount('fire','+'+Number((s.hard?d*1.2:d).toFixed(1)))+'</div>'
  }
  h+='</div>'
  if(pct(s,wars[s.war][3])>=90)h+=warn('下次战死可能触发预警')
  h+=fold('camp','兵员设置',(s.autoCamp?count('campTarget','待战目标',s.campTarget):'')+
   count('limit','报名上限',s.limit)+count('reserve','保留劳力',s.reserve),'保留 '+s.reserve+' 人')
 }
 if(i===3){
  const pool=portalPool(s),task=special(s)
  h+=metrics(['可传送',pool.length+' 人'],['已交付',s.tasks.filter(t=>t.done).length+' / 3'],['换单',s.time>=LIMIT-DAY?'最后一天':Math.ceil(DAY-s.time%DAY)+' 秒'])
  const send=(t,key)=>{
   const spare=s.people.length-t.count,short=t.count-pool.length
   const working=pool.slice(0,t.count).filter(p=>p.job===1||p.job===2).length
   const blocked=key==='special'&&spare<3
   const hint=short>0?'缺 '+short+' 人':blocked?'需留 3 人':'余 '+spare+' 人'+(working?' · 调离 '+working:'')
   return '<div>'+actButton(key,'送 '+t.count+' 人',t.id,short>0||blocked,'primary')+'<small>'+hint+'</small></div>'
  }
  if(task.active)h+='<div class="order express"><div><b>'+task.name+' · '+task.left+'s</b><br>手动特派 · 冷却剂 +1</div>'+send(task,'special')+'</div>'
  h+=row(toggle('autoPortal',s.autoPortal,'自动交付'),'<span>传送即永久离场</span>')
  if(s.autoPortal&&!s.sources[0])h+=warn('已暂停 · 请开启空闲来源')
  for(const t of s.tasks){
   h+='<div class="order"><div><b>'+t.title+'</b>'+
    (t.done?'':'<div class="pay">'+amount('coin',payment(s,t))+amount('coinGene','+'+tradeGenes(s,t))+'</div>')+
    '</div>'+(t.done?'<span>✓ 已交付</span>':send(t,'deliver'))+'</div>'
  }
  h+=fold('sources','传送来源',row(...[4,0,2,1].map(j=>toggle('source',s.sources[j],['空闲','矿坑','兵营','','祭坛'][j],j)))+
   (s.autoPortal?count('portalKeep','保留空闲',s.portalKeep)+para('自动交付仅用空闲成年体。'):''),
   [4,0,2,1].filter(j=>s.sources[j]).map(j=>['空闲','矿坑','兵营','','祭坛'][j]).join(' · ')||'未选择')
  if(!task.active)h+=para('冷却剂 ×'+s.coolant+'　'+(s.time+task.left<LIMIT?'特派倒计时 '+task.left+' 秒':'特派结束'))
  if(!s.tech[skills.coolant])h+=researchLink(skills.coolant,'冷却剂')
 }
 if(i===4){
  h+='<div class="rites">'+['献祭','信仰','造神'].map((t,k)=>'<button class="'+(k===tab?'on':'')+'" data-tab="'+k+'">'+t+'</button>').join('')+'</div>'
  if(tab!==2){
   const prayed=s.prayedDay===day(s)
   h+=row(actButton('pray',prayed?'今日已祈福':'祈福 '+amount('coin',prayer.gold)+' → '+amount('star','+'+prayer.faith),1,prayed||s.gold<prayer.gold),'信仰 '+s.genes[3])
  }
  if(tab===0){
   const next=Math.min(...s.people.filter(p=>!old(p)).map(p=>Math.ceil(p.mature-p.age)))
   h+=metrics(['空闲老体',aged.length],['排队',q.length],['下次变老',Number.isFinite(next)?next+' 秒':'—'])
   h+=row('献祭',amount('star','+'+offeringFaith(s)),amount('spore','+'+((s.tech[1]?9:6)+s.levels[4]-1)),amount('fire',s.hard?'+7.2':'+6'))
   const eligible=aged.filter(p=>!p.safe)
   h+=row(actButton('offer','最年长者',1,!eligible.length),actButton('offer','全部献祭 · '+eligible.length,cap(s),!eligible.length,'red'))
   h+=row(toggle('autoOffer',s.autoOffer,'余寿 ≤9 秒自动献祭'))
   if(aged.length)h+=fold('elders','老体名单',aged.map(p=>row(openButton('person:'+p.id,nameOf(p)),p.safe?'已保护':'余 '+life(p)+' 秒',amount('star','+'+offeringFaith(s,p)))).join(''),'未保护 '+eligible.length)
  }
  if(tab===1)h+=info('荣耀献祭 '+s.stats.offer+' 次 · 自然老死狂热 −9')+row(openButton(6,'基因研究'))
  if(tab===2){
   const p=candidate(s),duration=p?.trait===7?15:30
   h+=metrics(['成功率',(s.ritual?s.odds:godChance(s))+'%'],['失败',s.failures+' 次'],['时长',Math.ceil(s.ritual||duration)+' 秒'])
   if(!s.tech[10])h+=researchLink(10,'造神')
   h+=info(s.ritual?'仪式中 · 留足 3 人，避免预警':'候选 · '+(p?nameOf(p):'无空闲老体')+'　'+amount('coin',s.gold+' / 200'))
   h+=warn('失败消耗老体和金币，可重试')
   h+=row(actButton('god',s.ritual?'仪式进行中':'开启仪式',1,!!s.ritual||!s.tech[10]||s.gold<200||!p,'primary'))
  }
 }
 h+=upgrade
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
