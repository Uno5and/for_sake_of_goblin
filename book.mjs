import {unlockedSites,sites,tales,storyEffect,recipes,reward,blessings,growth,populationFlow,day,LIMIT,milestones,events,old,queue,life,available,cap,traits,nameOf,genes} from './sim.mjs'
import {openButton,actButton} from './panels.mjs'
const pair=(a,b)=>'<div class="pair"><span>'+a+'</span><strong>'+b+'</strong></div>'
const art=(n,caption)=>'<div class="print"><div class="art frame'+n+'"></div></div><div class="caption">◆　'+caption+'　◆</div>'
const heading=(label,title)=>'<div class="folio">◆　'+label+'　◆</div><h1>'+title+'</h1>'
const choice=(a,t)=>'<button class="primary" data-story="'+a+'">'+t+'</button>'
const page=(i,t)=>'<button data-page="'+i+'">'+t+'</button>'
const spread=(left,right)=>'<div class="leaf">'+left+'</div><div class="leaf">'+right+'</div>'
export function bookHTML(pageId,s,stored){
 const stats=s.stats
 const extra=(title,body)=>'<details class="ledger"><summary>'+title+'</summary>'+body+'</details>'
 if(pageId==='gene'){
  const i=s.story,[title,story,...choices]=tales[i]
  const buttons=choices.map((text,n)=>actButton('resolve',text+' · '+storyEffect(i,n)[0],n,false,n?'':'primary'))
  const grants=unlockedSites(i).map(({site,level})=>pair(sites[site][0],'可扩建至 '+level+' 级')).join('')
  return spread(art(1,'研究札记 · '+recipes[i][0]),heading('新基因 · '+recipes[i][3],title)+
   '<blockquote>'+story+'</blockquote>'+grants+'<div class="choices">'+buttons.join('')+'</div>')
 }
 if(pageId==='intro')return spread(art(0,'考古日志 · 最后一页'),heading('序章　遗址深处','为了哥布林！')+'<div class="english">For sake of Goblin!</div><p>我是一名考古学家。那天，岩壁后方露出一道缝隙。尽头是一座废弃的祭坛，石台上的书竟没有沾上一粒灰。</p><p>封皮上有四个字，我确定自己从没学过这种文字，却偏偏认得它。</p><blockquote>「萨满之书」</blockquote><div class="choices">'+choice('touch','触碰那本书　➜')+actButton('start','跳过序章',0)+'</div>')
 if(pageId==='arrival')return spread(art(1,'部落历 · 第一天'),heading('第一卷　误认','“萨满回来了！”')+'<p>指尖碰到封印，脚下的石板消失了。再睁眼时，数十只哥布林跪在我面前，递来一根比我还高的骨杖。</p><p>我刚想解释，书页自己翻开了。</p><blockquote>三十三日之内，培育哥布林之神。若神不至，便拿萨满献祭。</blockquote><p>先调派矿工，献祭老体，再研究技艺。</p><div class="choices">'+actButton('start','接过骨杖',0,false,'primary')+actButton('start','苦难 · 狂热增幅 +20%',1)+'</div>')
 if(pageId==='lineage'){
  const lineage=s.lineage
  let gifts=heading('第 '+(lineage.cycles+1)+' 世 · 可用祖灵点 '+lineage.points,'萨满轮回')
  gifts+='<p>每项祝福最多五级，消耗与下一等级相同的祖灵点。未用点数可保留。</p>'
  for(const [i,b] of blessings.entries()){
   const rank=lineage[b.id]
   gifts+=pair(b.name+' '+rank+'/5 · '+b.effect,actButton('bless',rank===5?'满级':'升级 · '+(rank+1)+' 点',i,rank===5||lineage.points<=rank))
  }
  gifts+=pair('开局物资',s.gold+' 金币 · '+s.spores+' 孢子')
  gifts+='<div class="choices">'+actButton('start','普通 · 接过骨杖',0,false,'primary')+actButton('start','苦难 · 狂热增幅 +20%',1)+'</div>'
  return spread(art(0,'每一世的名字，都留在书里。'),gifts)
 }
 if(pageId==='end')return spread(art(s.won?2:3,s.won?'神降 · 归途':'血月 · 第三十三夜'),heading('终章 · '+(s.won?'造神成功':'造神失败'),s.won?'神的第一口呼吸':'最后一份祭品')+(s.won?'<p>哥布林之神从石台上站起。族人欢呼着迎了上去。神俯下身，轻轻吹灭了祭坛的火。</p><p>连同所有屋舍、山谷和整个部落。</p><p>我倒在现世那座废弃的祭坛前。录音笔只过去了一秒。回放里，成百上千个声音在喊：“为了哥布林！”</p>':'<p>第三十三天的最后一缕光熄灭了。祭坛空空如也。</p><p>“书上说，得有一位神，或者一位萨满。”酋长仔细念了两遍，向我郑重地道了谢。</p><p>哥布林们杀死了我。那本书合上了，等待下一位考古学家。</p>')+pair('第 '+day(s)+' 天 · '+(s.hard?'苦难':'普通'),'研究 '+s.tech.filter(Boolean).length+' / '+s.tech.length)+pair('轮回可得','祖灵点 +'+reward(s))+'<p>轮回将重置本局，保留祖灵点和永久祝福。</p><div class="choices">'+page(2,'部落档案')+choice('rebirth','结算并轮回')+'</div>')
 if(pageId==='event'){
  const [title,desc,a,b]=events[s.event]
  return spread(art(1,'今日议事 · 等候裁决'),heading('部落请愿',title)+'<p>'+desc+'</p><blockquote>“萨满说得对。至于萨满说了什么，我们还在等。”</blockquote><div class="choices">'+actButton('choose',a,0,s.event===2&&s.gold<60,'primary')+actButton('choose',b,1)+'</div>')
 }
 if(pageId==='reset')return spread(art(0,'重新开始'),heading('确认','抹去本局记录？')+'<p>本轮战役将从第一天重新开始。本局不结算祖灵点，已有点数、永久祝福和旧版存档均保留。</p><div class="choices">'+choice('restart','确认重开')+page(0,'返回')+'</div>')
 const close='<button class="close" data-story="close">×</button>'
 const nav='<nav>'+['神谕','手册','统计','日志','名册'].map((n,j)=>'<button class="'+(pageId===j?'on':'')+'" data-page="'+j+'">'+n+'</button>').join('')+'</nav>'
 let left=heading('第 '+day(s)+' 天 · '+(s.hard?'苦难':'普通'),'萨满之书'),right=''
 if(pageId===0){
  left+=art(1,'神谕 · 三十三日之约')+'<p>神降之前，先让部落活下去。每个游戏日 60 秒，翻书时暂停。</p>'
  right=heading('剩余 '+Math.ceil(LIMIT-s.time)+' 秒','造神之路')+milestones(s).map(([t,ok,i])=>'<button class="mission" '+(i===5?'data-story="close"':'data-open="'+i+'"')+'>'+(ok?'✓':'◇')+'　'+t+'<span>›</span></button>').join('')
 }else if(pageId===1){
  left+=pair('孵化','1 孢子 / 人 · 低人口加速')+pair('基因','血脉强化 · 技艺解锁')
  left+=pair('建筑','分段解锁至 4 / 7 / 10 级')+pair('传送门','每日三单 · 特派另计')
  left+=pair('无聊','40 秒预警 · 60 秒有风险')+pair('干预','派工或敲锣，暴乱可止')
  left+='<p>造神需禁忌基因、200 金币和一名老体。升级祭坛可提高成功率，失败后可另选老体重试。</p>'
  right=heading('控制狂热','萨满守则')+pair('低于 20%','矿产 −20%，休息恢复加快')+pair('40% 起','增产 30%，疲劳加快')
  right+=pair('65% 起','增产 60%，抢着出征')+pair('80% 起','产量翻倍，矿难风险和基因收益提高')
  right+=pair('90% 起','预警，自动切到 1 倍速')+pair('达到 100%','预警满 5 秒后暴走')
  right+='<p>E 敲锣。技艺解锁 Q 画饼、R 冷却剂。每批最多 3 人，每 2 秒献祭 1 人。降至 70% 撤队，冷静 10 秒。'+(s.hard?'苦难模式不保留劳力。':'普通模式暴走献祭保留 3 名成年体。')+'</p>'
  right+='<p>空格暂停，B 翻书，Esc 关闭。拖拽平移，滚轮缩放，⌂ 复位。点击族人查看特性。</p>'+pair('自动保存',stored?'本机浏览器':'不可用，勿关闭页面')+choice('reset','重新开始')
 }else if(pageId===2){
  const flow=growth(s),signed=n=>(n>0?'+':'')+n
  const {born,left:departures,net}=populationFlow(s)
  const delta=(name,n)=>'<div>'+name+'<b class="'+(n<0?'loss':'')+'">'+signed(n)+'</b></div>'
  left=heading('第 '+day(s)+' 天 · '+(s.hard?'苦难':'普通'),'经营收支')
  left+='<div class="period">近 60 秒 · 净变化</div><div class="balance">'+delta('金币',flow.gold)+delta('孢子',flow.spores)+delta('人口',net)+'</div>'
  left+=pair('矿坑总收入',stats.mined+' 金币')+pair('传送总收入',stats.coins+' 金币')
  left+=pair('传送委托',stats.orders+' 单 · '+stats.export+' 人')+pair('特派交付',s.specialOrders+' 单 · '+s.specialPeople+' 人')
  left+=pair('英灵 / 冷却剂',s.spirits+' / '+s.coolant)
  left+=extra('基因与轮回',pair('剩余基因',genes.map((g,i)=>g+s.genes[i]).join(' '))+pair('轮回 / 可用祖灵点',s.lineage.cycles+' / '+s.lineage.points))
  const awards=[['孵化百人',stats.born>=100],['百人部落',s.peak>=100],['救场萨满',stats.stopped>0],['通商达人',stats.orders>=10],['造神者',s.won]]
  left+=extra('功绩 · '+awards.filter(([,v])=>v).length+' / '+awards.length,awards.map(([n,v])=>pair(n,v?'✓':'◇')).join(''))
  right=heading('部落统计','人力账簿')+pair('存活 / 容量上限',s.people.length+' / '+cap(s))
  right+='<div class="census"><i style="width:'+Math.min(100,s.people.length*100/cap(s))+'%"></i></div>'
  right+=pair('近 60 秒 · 出生 / 流失','+'+born+' / −'+departures)
  right+=pair('历史最高存活',s.peak+' 人')+pair('累计孵化',stats.born+' 人')
  right+=pair('空闲 / 矿坑 / 兵营 / 祭坛',[0,1,2,4].map(j=>queue(s,j).length).join(' / '))
  right+=pair('可调派成年体 / 老体',available(s).length+' / '+s.people.filter(old).length)
  right+=pair('30 秒内变老 / 老死',s.people.filter(p=>!old(p)&&p.mature-p.age<=30).length+' / '+s.people.filter(p=>life(p)<=30).length)
  right+=extra('伤亡与暴走',pair('矿难 / 战死',stats.flat+' / '+stats.blast)+pair('荣耀献祭 / 自然老死',stats.offer+' / '+stats.shame)+
   pair('暴走 / 成功镇压',stats.stampede+' / '+stats.stopped)+pair('暴走献祭',stats.panic)+pair('自杀 / 暴乱遇害',s.suicides+' / '+s.victims))
 }else if(pageId===3){
  left+=art(0,'考古笔记')+'<p>我误触废弃祭坛的萨满之书，成了这群哥布林的萨满。他们留给我 33 天，和一本还在书写的账。</p>'
  right=heading('最近五十条','部落日志')+s.log.map(t=>'<div class="pair">'+t+'</div>').join('')
 }else{
  left+='<p>空闲 40 秒预警，60 秒可能自杀或暴乱。敲锣清除无聊。保护不能阻止暴乱伤害。</p>'+traits.map(([t,d])=>pair(t,d)).join('')
  right=heading('部落成员','今日名册')+s.people.map(p=>'<button class="mission" data-open="person:'+p.id+'">'+nameOf(p)+'　'+traits[p.trait][0]+(!p.job?' · 无聊 '+Math.floor(p.idle)+'s':'')+'<span>余 '+life(p)+' 秒</span></button>').join('')
 }
 return close+nav+spread(left,right)
}
