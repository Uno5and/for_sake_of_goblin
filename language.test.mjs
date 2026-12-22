import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {english} from './i18n.mjs'
import {bookHTML} from './book.mjs'
import {panelHTML} from './panels.mjs'
import {newGame,recipes,tasksFor,tales,events,traits,act,tick,heatTier,milestones} from './sim.mjs'

test('英文版覆盖所有书页、研究、事件、建筑、订单和族人',()=>{
 const untranslated=new Set()
 const check=value=>{
  const en=english(value)
  if(/[\u3400-\u9fff]/.test(en))untranslated.add(value.trim()+' → '+en.trim())
 }
 const markup=html=>{
  html.split(/<[^>]+>/).forEach(check)
  for(const m of html.matchAll(/(?:aria-label|title)="([^"]+)"/g))check(m[1])
 }
 markup(readFileSync('game.html','utf8'))
 const s=newGame(()=>.15)
 for(const id of ['intro','arrival','reset','end','lineage',0,1,2,3,4])markup(bookHTML(id,s,true))
 s.hard=true;s.won=true;s.lineage.wealth=5
 for(const id of [1,'end','lineage'])markup(bookHTML(id,s,false))
 s.won=false
 for(const i of tales.keys())markup(bookHTML('gene',{...s,story:i},true))
 for(const i of events.keys())markup(bookHTML('event',{...s,event:i},true))
 for(const [title,,a,b] of events){
  for(const decision of [a,b])check('第15天 · '+title+' · '+decision)
 }
 for(const msg of [
  '暴乱 #11 · 5 秒后袭击 · 敲锣 [E]','预警 4 秒 · 满 100% 后暴走 [Q/E]',
  '3 人无聊 · 派工或敲锣 [E]','造神 65% · 还需 18 秒 · 不足 3 人，仪式暂停',
  '金币','暴走！使用冷却剂 [R]','矿坑监工已启用','第8天 · 雪窖搬运队出发，冷却剂 +1',
  '第3天 · 传送门特派 · 冰泉勘探队，限时 45 秒。','无上荣耀！ 信仰 +5',
  '第2天 · 石耳 #11 因长期无聊而自杀。 · 英灵 +0','腐土坑 升至 10 级','5/5 排18 · 自动',
  '成年体 +8','狂热 −38 · 铜锣已就绪','最后 28 秒！','预警 · 100% 将暴走 [E]'
 ])check(msg)
 for(const ready of [false,true]){
  s.tech.fill(ready);s.genes.fill(ready?100:0)
  s.gold=ready?2000:0;s.levels.fill(ready?7:1)
  s.autoCamp=s.autoPortal=s.autoMine=ready
  s.time=ready?45:0
  for(const i of [0,1,2,3,4,7,8])markup(panelHTML(i,s,0))
  for(const tab of [1,2])markup(panelHTML(4,s,tab))
  for(const i of recipes.keys())markup(panelHTML(6,s,i))
  traits.forEach((_,i)=>{s.people[i].trait=i})
  for(const p of s.people)markup(panelHTML('person:'+p.id,s,0))
  markup(bookHTML(4,s,true))
 }
 for(let day=1;day<=33;day++){
  s.tasks=tasksFor(day);s.time=(day-1)*60+45
  markup(panelHTML(3,s,0))
 }
 for(const n of [0,25,50,70,85,95])check(heatTier({...s,heat:n})[0])
 for(const [msg] of milestones(s))check(msg)
 const run=newGame(()=>.15)
 act(run,'start',0)
 for(let i=0;i<4000;i++){
  if(run.event>=0)act(run,'choose',1)
  tick(run,.05,()=>{},()=>.02)
  if(i%100===0)run.log.forEach(check)
 }
 assert.deepEqual([...untranslated],[])
})
test('英文日志保留数字、姓名和收益，中文存档不变',()=>{
 assert.equal(english('第8天 · 石耳 #11 壮烈下班。战斗 +3 · 英灵 +1'),'Day 8 · Stonear #11 died on duty. +3 Combat · Spirits +1')
 assert.equal(english('第 3 / 33 天'),'Day 3 / 33')
 assert.equal(english('12 / 20'),'12 / 20')
 assert.equal(english('第4天 · 自动交付 · 恶龙的晚餐 · 金币 +128，交易 +3'),'Day 4 · Auto deliver · Dragon Dinner · Gold +128, Trade +3')
})
