import {moraleDefaults,skills,tactics,defaults,checkProgress,levelCaps,old,queue,newGame, LIMIT, day, tasksFor, automationDefaults} from './sim.mjs'
export const key='for-sake-of-goblin.v2'
export function restore(raw){
 const data=JSON.parse(raw)
 const s={...moraleDefaults(),...defaults(),...automationDefaults,prayedDay:0,warning:0,calm:0,changes:[],ledger:[],peak:data?.people?.length,...data},base=newGame()
 if(!s||s.version!==2||!Number.isFinite(s.time)||s.time<0||s.time>LIMIT)throw Error('存档版本或时间异常')
 if(Array.isArray(s.tech)&&s.tech.length===11){
  s.tech.push(...base.tech.slice(11))
  if(s.started){
   for(const i of [...tactics.slice(1),skills.pie,skills.coolant])s.tech[i]=true
   if(s.ritual)s.odds=100
  }else s.war=0
 }
 if(Array.isArray(s.people))for(const p of s.people)p.idle??=0
 for(const [k,v] of Object.entries(base)){
  if(Array.isArray(v)){
   if(!Array.isArray(s[k])||v.length&&k!=='people'&&k!=='log'&&s[k].length!==v.length)throw Error(k)
  }else if(typeof s[k]!==typeof v)throw Error(k)
 }
 const validNumbers=(obj,ref)=>Object.keys(ref).every(k=>typeof ref[k]==='number'?Number.isFinite(obj[k]):typeof obj[k]===typeof ref[k])
 if(!validNumbers(s.stats,base.stats)||s.people.some(p=>!validNumbers(p,base.people[0])||!Number.isInteger(p.trait)||p.trait<0||p.trait>7||![0,1,2,4].includes(p.job)))throw Error('人口或统计异常')
 if(![...s.genes,...s.levels].every(Number.isFinite)||![-1,0,1,2,3].includes(s.event)||![0,1,2,3].includes(s.war))throw Error('存档字段异常')
 if(!s.tech.every(v=>typeof v==='boolean')||s.war&&!s.tech[tactics[s.war]])throw Error('研究记录异常')
 if(!Number.isInteger(s.story)||s.story< -1||s.story>=0&&(!s.tech[s.story]||s.event>=0||s.won||s.lost))throw Error('故事记录异常')
 if(!Object.keys(moraleDefaults()).every(k=>k==='story'||Number.isFinite(s[k])&&s[k]>=0)||
    s.odds>100||s.attacks>3||s.people.some(p=>p.idle<0))throw Error('部落状态异常')
 checkProgress(s)
 if(s.levels.some((v,i)=>!Number.isInteger(v)||v<1||v>levelCaps[i])||s.level!==s.levels[0])throw Error('腐土坑等级异常')
 if(!Number.isInteger(s.peak)||s.peak<s.people.length||s.peak>100)throw Error('人口峰值异常')
 if(['rotate','placate','bell'].some(k=>![0,1,2].includes(s[k])))throw Error('管理设置异常')
 if(s.ledger.some((row,i)=>!Array.isArray(row)||row.length!==3||!row.every(Number.isFinite)||
    row[0]<0||row[0]>s.time||i&&row[0]<s.ledger[i-1][0]))throw Error('资源流水异常')
 if(!Number.isFinite(s.warning)||s.warning<0||s.warning>5||!Number.isFinite(s.calm)||s.calm<0||s.calm>10)throw Error('预警计时异常')
 if(s.changes.some((row,i)=>!Array.isArray(row)||row.length!==2||!Number.isFinite(row[0])||
    row[0]<0||row[0]>s.time||i&&row[0]<s.changes[i-1][0]||![1,-1].includes(row[1])))throw Error('人口流水异常')
 if(data.warning===undefined){
  // Legacy saves could leave a whole tribe queued even after the rush ended.
  const adults=s.people.filter(p=>!old(p)).length
  const keep=s.rush?Math.min(3,Math.max(0,adults-(s.hard?0:3))):0
  for(const p of queue(s,4).filter(p=>!old(p)).slice(keep)){
   p.job=0
   p.travel=0
  }
 }
 s.tasks=tasksFor(day(s)).map((t,i)=>{
  if(s.tasks[i]?.id!==t.id||typeof s.tasks[i].done!=='boolean')throw Error('委托异常')
  return {...t,done:s.tasks[i].done}
 })
 s.log=s.log.filter(t=>typeof t==='string'&&!/[<>]/.test(t))
 return s
}
export function loadGame(){
 let stored=true,state=newGame()
 try{
  const raw=localStorage.getItem(key)
  if(raw){
   try{state=restore(raw)}
   catch{localStorage.setItem(key+'.backup.'+Date.now(),raw);state.recovered=true}
  }
 }catch{stored=false}
 return {state, get stored(){return stored},save(s){
  if(!stored)return
  try{localStorage.setItem(key,JSON.stringify(s))}catch{stored=false}
 }}
}
