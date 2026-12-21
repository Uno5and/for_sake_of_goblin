import {newGame, LIMIT, day, tasksFor, automationDefaults} from './sim.mjs'
export const key='for-sake-of-goblin.v2'
export function restore(raw){
 const s={...automationDefaults,prayedDay:0,...JSON.parse(raw)},base=newGame()
 if(!s||s.version!==2||!Number.isFinite(s.time)||s.time<0||s.time>LIMIT)throw Error('存档版本或时间异常')
 for(const [k,v] of Object.entries(base)){
  if(Array.isArray(v)){
   if(!Array.isArray(s[k])||v.length&&k!=='people'&&k!=='log'&&s[k].length!==v.length)throw Error(k)
  }else if(typeof s[k]!==typeof v)throw Error(k)
 }
 const validNumbers=(obj,ref)=>Object.keys(ref).every(k=>typeof ref[k]==='number'?Number.isFinite(obj[k]):typeof obj[k]===typeof ref[k])
 if(!validNumbers(s.stats,base.stats)||s.people.some(p=>!validNumbers(p,base.people[0])||!Number.isInteger(p.trait)||p.trait<0||p.trait>7||![0,1,2,4].includes(p.job)))throw Error('人口或统计异常')
 if(![...s.genes,...s.levels].every(Number.isFinite)||![-1,0,1,2,3].includes(s.event)||![0,1,2,3].includes(s.war))throw Error('存档字段异常')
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
