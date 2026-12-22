import {skills,idleWarning,paths,special,nextCampaign,growth,alerting,canRush,recovering,sites,genes,cap,old,queue,elders,act,tick,day,DAY,LIMIT,heatTier,hatchTime,income,slots,milestones,ending,life} from './sim.mjs'
import {resize,draw,visual,hit,project,view} from './world.mjs'
import {icon} from './icons.mjs'
import {panelHTML} from './panels.mjs'
import {readyNodes} from './research.mjs'
import {offeringFaith} from './campaign.mjs'
import {bookHTML} from './book.mjs'
import {loadGame} from './save.mjs'
import {createAudio} from './audio.mjs'
import {setupLanguage,translate,localize} from './language.mjs'
const audio=createAudio()
const $=id=>document.getElementById(id),store=loadGame()
let s=store.state,paused=false,speed=1,opened=-1,tab=0,timeout,last='',page=null,dirty=true
let prev=performance.now(),acc=0,refresh=0
const save=()=>store.save(s)
addEventListener('pagehide',save)
setInterval(save,3000)
function notice(msg){
 $('notice').textContent=translate(msg)
 clearTimeout(timeout);timeout=setTimeout(()=>$('notice').textContent='',2800)
}
function floater(i,text){
 const [,c,x,z]=sites[i],m=document.createElement('div'),[u,v]=project(x,1,z)
 m.className='float';m.style.cssText='left:'+u+'px;top:'+v+'px;color:'+c
 m.textContent=translate(text);document.body.appendChild(m);setTimeout(()=>m.remove(),1500)
}
function fly(i,target,k){
 if(page!==null||document.hidden||document.querySelectorAll('.loot').length>=7)return
 const [, ,x,z]=sites[i],m=document.createElement('div'),[u,v]=project(x,1,z)
 m.className='loot';m.innerHTML=icon(k);document.body.appendChild(m)
 const end=$(target).getBoundingClientRect()
 const dx=end.x+end.width/2,dy=end.y+end.height/2
 const motion=m.animate([
  {transform:'translate('+u+'px,'+v+'px) scale(.5)'},
  {transform:'translate('+(u*.8+dx*.2)+'px,'+(v-64)+'px) scale(1.15)',offset:.28},
  {transform:'translate('+dx+'px,'+dy+'px) scale(.45)',opacity:.4}
 ],{duration:850,easing:'ease-in'})
 motion.onfinish=()=>m.remove()
}
function fx(type,p){
 visual(type==='victims'||type==='suicides'?'shame':type,p)
 if(type==='flat')fly(1,'g0','pick')
 if(type==='blast')fly(2,'g1','sword')
 if(type==='export')fly(3,'g2','coinGene')
 if(type==='pray'||type==='sacrifice'&&old(p))fly(4,'g3','star')
 const lines={blast:'壮烈下班！',flat:'压成了工牌！',shame:'竟然寿终正寝！',sacrifice:old(p)?'无上荣耀！':'神拒绝签收',cut:'让我先死！',survive:'竟然活着回来了！',over:'自愿加班 ×3',dawn:'新委托 ×3'}
 if(type==='sacrifice'&&old(p))lines.sacrifice+=' 信仰 +'+offeringFaith(s,p)
 if(lines[type])floater(({blast:2,flat:1,cut:2,over:1,survive:2,dawn:3})[type]??4,lines[type])
 if(type==='failed'){notice('造神失败 · 研究保留，可重试');audio.play('lost')}
 if(type==='riot')audio.play('rush')
 if(type==='suicides'||type==='victims')audio.play('shame')
 if(type==='eventSpecial')notice('传送门特派出现 · 限时 45 秒')
 audio.play(type==='eventSpecial'?'delivery':type)
 if(type==='event'||type==='god'||type==='lost'){save();showBook(type==='event'?'event':'end')}
}
document.querySelectorAll('[data-icon]').forEach(m=>m.innerHTML=icon(m.dataset.icon))
$('lab').innerHTML=genes.map((g,i)=>'<div class="gene" title="'+g+'基因">'+icon(['pick','sword','coinGene','star'][i])+'<div><small>'+g+'</small><b id="g'+i+'"></b></div></div>').join('')+'<button data-open="6">'+icon('dna')+'基因研究</button>'
const researchButton=$('lab').querySelector('button')
const tags=sites.slice(0,5).map(([name,c],i)=>{
 const b=document.createElement('button')
 b.className='tag'+([0,3].includes(i)?' front':'')
 b.style.setProperty('--c',c);b.dataset.open=i;b.innerHTML=name+'<span></span>'
 $('tags').append(b);return b
})
const language=setupLanguage($('language'))
function layout(){
 dirty=true
 const locations=[[-6.6,0,7.1],[-5.12,3.32,-4.6],[5,3.43,-4.7],[6.75,0,7.01],[0,2.94,0]]
 locations.forEach((v,i)=>{
  const [x,y]=project(...v),m=tags[i]
  m.style.left=x+'px';m.style.top=y+'px'
  m.hidden=y<55||y>innerHeight-62
 })
}
addEventListener('resize',()=>{
 document.querySelectorAll('.float,.loot').forEach(el=>el.remove())
 resize();layout()
})
function panel(){
 const el=$('panel')
 el.hidden=opened===-1
 if(el.hidden){last='';el.replaceChildren();return}
 const html=panelHTML(opened,s,tab)
 el.className=opened===6?'research':[2,3].includes(opened)?'left':''
 if(html===last)return
 const fragment=document.createElement('template')
 fragment.innerHTML=html
 localize(fragment.content)
 for(const fold of fragment.content.querySelectorAll('details')){
  fold.open=!!el.querySelector('details[data-fold="'+fold.dataset.fold+'"][open]')
 }
 const next=[...fragment.content.children],prev=[...el.children]
 if(prev.length!==next.length)el.replaceChildren(...next)
 else next.forEach((node,j)=>{if(node.outerHTML!==prev[j].outerHTML)prev[j].replaceWith(node)})
 last=html
}
function hud(){
 const set=(id,v)=>{
  const text=translate(v)
  if($(id).textContent!==text)$(id).textContent=text
 }
 const miners=queue(s,1),aged=s.people.filter(old),h=s.heat
 const earnings=miners.slice(0,slots(s)).reduce((a,p)=>a+income(s,p),0)
 const hatch=!s.auto?'已暂停':s.people.length>=s.target?'达标':!s.spores?'缺孢子':((1-s.hatch)*hatchTime(s)).toFixed(1)+'s'
 const clock=Math.floor(s.time%DAY*1440/DAY)
 set('day','第 '+day(s)+' / 33 天')
 set('hour',[Math.floor(clock/60),clock%60].map(x=>String(x).padStart(2,'0')).join(':'))
 $('sun').style.width=s.time%DAY/DAY*100+'%'
 set('task',milestones(s).find(([t,v,i])=>!v&&i!==5)?.[0]||'神已降临')
 set('gold',s.gold);set('spores',s.spores);set('pop',s.people.length+' / '+cap(s))
 set('income','+'+earnings.toFixed(1)+'/秒');set('hatch',hatch);set('idle','存活 / 上限')
 set('tier',heatTier(s)[0]);set('percent',Math.floor(h)+'%');$('meter').style.width=h+'%'
 $('meter').style.background=h>=80?'#e3371f':h>=65?'#fd8229':'#c3d949'
 s.genes.forEach((v,i)=>set('g'+i,v))
 researchButton.dataset.ready=readyNodes(s).length
 const remaining=Math.ceil(LIMIT-s.time)
 const countdown=Math.ceil(5-s.warning)
 const alert=countdown?'预警 '+countdown+' 秒 · 满 100% 后暴走':'预警 · 100% 将暴走'
 let message=''
 const bored=s.people.filter(p=>!p.job&&p.idle>=idleWarning)
 if(s.rioter)message='暴乱 #'+s.rioter+' · '+Math.ceil(s.strike)+' 秒后袭击 · '+(s.gong?'派工制止':'敲锣 [E]')
 else if(s.rush)message=!s.gong?'暴走！快敲铜锣 [E]':s.coolant&&s.tech[skills.coolant]&&!s.frost?'暴走！使用冷却剂 [R]':'暴走 · 铜锣冷却 '+Math.ceil(s.gong)+' 秒'
 else if(alerting(s))message=alert+(s.tech[skills.pie]?' [Q/E]':' [E]')
 else if(!s.people.length)message='底肥自救 · '+Math.ceil(8-s.rescue)+' 秒'
 else if(bored.length)message=bored.length+' 人无聊 · 派工或敲锣 [E]'
 else if(s.ritual)message='造神 '+s.odds+'% · 还需 '+Math.ceil(s.ritual)+' 秒'+(s.people.length<3?' · 不足 3 人，仪式暂停':'')
 else if(remaining<=120)message='最后 '+remaining+' 秒！'
 else if(s.calm)message='冷静期 · '+Math.ceil(s.calm)+' 秒'
 else if(recovering(s))message='人口恢复 · '+(s.auto&&s.spores&&s.people.length<s.target?'孵化速度 ×2':hatch)
 else if(canRush(s))message='狂热高涨 · 警惕插队'
 else if(aged.some(p=>life(p)<=9))message='有老体即将自然死亡'
 set('danger',message)
 document.body.classList.toggle('rush',urgent())
 set('pieInfo',s.pie?'冷却 '+Math.ceil(s.pie)+'s':'15 金币 · −'+(s.tech[7]?32:22))
 set('gongInfo',s.gong?'冷却 '+Math.ceil(s.gong)+'s':'震晕 · −38')
 const flow=growth(s)
 for(const k of ['gold','spores','population']){
  const n=flow[k],id='net-'+k
  set(id,(n>0?'+':'')+n)
  $(id).classList.toggle('decline',n<0)
 }
 const path=paths.find(p=>p.id===s.path)
 set('hall',(path?.name||'流派')+' · 英灵 '+s.spirits)
 $('pie').hidden=!s.tech[skills.pie]
 $('coolant').hidden=!s.tech[skills.coolant]
 $('coolant').disabled=!s.coolant||s.frost>0
 set('coolant',s.frost?'冷却 '+Math.ceil(s.frost)+'s':'冷却剂 ×'+s.coolant)
 $('journal').title=translate(s.log[0]||'部落日志')
 for(const k of ['pie','gong'])$(k).disabled=s[k]>0
 const counts=['Lv.'+s.level+' · '+hatch,Math.min(slots(s),miners.length)+'/'+slots(s)+(miners.length>slots(s)?' 排'+(miners.length-slots(s)):''),'待战 '+queue(s,2).length,s.tasks.filter(t=>!t.done).length+' 单','老体 '+elders(s).length]
 const mission=special(s)
 tags[3].classList.toggle('expressing',mission.active)
 if(mission.active)counts[3]='特派 '+mission.left+'s'
 for(const [i,enabled] of [false,s.autoMine,s.autoCamp,s.autoPortal].entries()){
  tags[i].dataset.auto=String(enabled)
  if(enabled&&!(i===3&&mission.active))counts[i]+=' · 自动'
 }
 tags.forEach((m,i)=>{m.lastChild.textContent=translate(counts[i]);m.classList.toggle('active',opened===i)})
 $('paused').hidden=!paused||page!==null;panel()
}
function controls(){
 $('speed').disabled=alerting(s)||s.rush
 $('pause').innerHTML=icon(paused?'play':'pause');$('speed').textContent=speed+'×'
 $('sound').innerHTML=icon(audio.prefs.mute?'mute':'sound')
 $('sound').title=translate('音乐与音效 · M 静音')
 $('mute').textContent=translate(audio.prefs.mute?'恢复声音 [M]':'全部静音 [M]')
}
function showBook(id){
 $('mixer').hidden=true
 audio.play('paper')
 page=id;opened=-1;panel();dirty=true;acc=0
 $('notice').textContent=''
 document.querySelectorAll('.float,.loot').forEach(m=>m.remove())
 $('veil').hidden=id===null
 renderBook()
 $('book').scrollTop=0
 document.body.classList.toggle('reading',id!==null)
}
function renderBook(){
 const id=page
 const container=id===null?document.querySelector('.controls'):$('veil')
 if($('language').parentElement!==container)container.append($('language'))
 $('book').className=typeof id==='number'?'guide':'story'
 $('book').innerHTML=id===null?'':bookHTML(id,s,store.stored)
 localize($('book'))
}
function closeBook(){
 if(!s.started||s.event>=0||s.story>=0)return
 showBook(ending(s)?'end':null)
}
function open(i){
 if(ending(s))return
 if(page!==null)showBook(null)
 $('notice').textContent=''
 if(i===5)i=4
 opened=i===opened?-1:i
 tab=i===6?(readyNodes(s)[0]??0):i===4&&s.tech[10]?2:0
 dirty=true;panel();$('panel').scrollTop=0
}
function action(key,n){
 if(page!==null&&!['choose','start','bless','resolve'].includes(key))return
 const msg=act(s,key,n,fx)
 if(['mine','fight','craft'].includes(key)&&(!msg||msg.startsWith('已调派')||msg.startsWith('合成成功')))audio.play(key)
 if(s.story>=0){tab=s.story;showBook('gene');save();return}
 if(key==='resolve'){
  const focus=tab
  showBook(null);open(6);tab=focus
 }
 if(key==='bless')showBook('lineage')
 if(key==='start'||key==='choose'&&s.event<0)showBook(null)
 if(msg&&key!=='resolve')notice(msg)
 syncSpeed()
 dirty=true;save();hud()
}
const canvas=document.querySelector('canvas')
let drag=null,moved=false,lastIncome=0
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];moved=false;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(drag){
  const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
  if(moved||Math.hypot(dx,dy)>4){view(dx,dy);layout();moved=true;drag=[e.clientX,e.clientY]}
 }else canvas.style.cursor=hit(e.clientX,e.clientY)!==-1?'pointer':'grab'
}
canvas.onpointercancel=canvas.onpointerup=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();view(0,0,e.deltaY<0?1.1:1/1.1);layout()}
for(const k of ['music','effects']){
 $(k).value=audio.prefs[k]
 $(k).oninput=()=>audio.adjust(k,Number($(k).value))
 $(k).onchange=()=>audio.play('coin')
}
addEventListener('pointerdown',audio.unlock)
addEventListener('keydown',audio.unlock)
function inspectNode(e){
 const node=e.target.closest('[data-node]')
 if(opened===6&&node&&tab!==Number(node.dataset.node)){
  tab=Number(node.dataset.node);panel()
 }
}
$('panel').addEventListener('pointerover',inspectNode)
$('panel').addEventListener('focusin',inspectNode)
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!e.target.closest('#mixer,#sound'))$('mixer').hidden=true
 if(b){
  const d=b.dataset
  if(b.id==='language'){
   language.toggle()
   last=''
   $('notice').textContent=''
   document.querySelectorAll('.float').forEach(m=>m.remove())
   renderBook()
  }
  if(d.node!==undefined)tab=Number(d.node)
  if(d.open!==undefined)open(d.open.includes(':')?d.open:Number(d.open))
  if(d.tab!==undefined)tab=Number(d.tab)
  if(d.action)action(d.action,Number(d.n??1))
  if(d.page!==undefined)showBook(Number(d.page))
  if(d.story==='touch')showBook('arrival')
  if(d.story==='close')closeBook()
  if(d.story==='reset')showBook('reset')
  if(d.story==='restart'||d.story==='rebirth'){
   s=nextCampaign(s,d.story==='rebirth')
   paused=false;speed=1;lastIncome=0
   save()
   if(store.stored)location.reload()
   else showBook(s.lineage.cycles?'lineage':'intro')
  }
  if(b.id==='pause')paused=!paused
  if(b.id==='speed')speed=speed===1?2:speed===2?4:1
  if(b.id==='sound')$('mixer').hidden=!$('mixer').hidden
  if(b.id==='mute')audio.adjust('mute',!audio.prefs.mute)
  if(b.id==='home'){view(0,0,0);layout()}
  controls();audio.play('click');hud()
 }else if(e.target===canvas&&!moved){
  const i=hit(e.clientX,e.clientY)
  if(i===5)action('gong',1);else open(i)
  if(i!==-1)audio.play('click')
 }else if(e.target===$('veil'))closeBook()
})
addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.code==='KeyM'){$('mute').click();return}
 if(e.code==='Escape'){if(!$('mixer').hidden)$('mixer').hidden=true;else if(page!==null)closeBook();else open(-1);return}
 if(e.code==='KeyB'&&s.started&&s.event<0){if(page===null)showBook(0);else closeBook();return}
 if(page!==null)return
 if(e.code==='Space'){e.preventDefault();$('pause').click()}
 if(e.code==='KeyE')$('gong').click()
 if(e.code==='KeyR'&&s.coolant)$('coolant').click()
 if(e.code==='KeyQ'&&s.tech[skills.pie])$('pie').click()
})
const urgent=()=>alerting(s)||s.rush||!!s.rioter
function syncSpeed(){
 if($('speed').disabled!==urgent())$('speed').disabled=urgent()
 if(urgent()&&speed!==1){
  speed=1
  acc=0
  controls()
 }
}
function loop(t){
 const running=!paused&&!document.hidden&&page===null&&!ending(s)
 const dt=running?Math.max(0,Math.min(.25,(t-prev)/1000))*(urgent()?1:speed):0
 prev=t;acc+=dt
 const born=s.stats.born
 while(acc>=.05&&page===null){
  acc-=.05
  tick(s,.05,fx)
  if(urgent()&&speed!==1)break
 }
 if(s.stats.born>born)floater(0,'成年体 +'+(s.stats.born-born))
 syncSpeed()
 audio.update(s,opened,page,paused)
 if(s.stats.mined>=lastIncome+5){
  lastIncome=s.stats.mined;fly(1,'gold','coin')
  if(opened===1)audio.play('coin')
 }
 if(dirty||dt){draw(s,dt,opened);dirty=false}
 if(t-refresh>150){hud();refresh=t}
 requestAnimationFrame(loop)
}
controls();hud();resize();layout()
if(s.won)visual('god',4)
if(s.story>=0)tab=s.story
showBook(ending(s)?'end':s.story>=0?'gene':s.event>=0?'event':s.started?null:s.lineage.cycles?'lineage':'intro')
if(s.recovered)notice('旧数据异常，原文已备份，已开启新局。')
if(!store.stored)notice('本机存储不可用，本局无法自动保存。')
requestAnimationFrame(loop)
