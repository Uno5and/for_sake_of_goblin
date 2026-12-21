// Progress within a campaign is separate from the ancestry carried to the next one.
export const paths=[
 {id:'industry',name:'深矿工坊',effect:'矿产 +35%，矿工疲劳积累加快 15%。'},
 {id:'war',name:'战鼓军团',effect:'战死额外获得 1 战斗基因和 1 孢子。'},
 {id:'trade',name:'异界商会',effect:'日常委托基础报酬 +30%，每单多得 1 交易基因。'},
 {id:'faith',name:'白须神殿',effect:'老体荣耀献祭额外获得 1 信仰和 2 英灵。'},
 {id:'chaos',name:'混沌氏族',effect:'暴走献祭额外获得 3 英灵，镇压暴走获得 2 孢子。'}
]
export const spiritsFor=(s,type)=>({
 flat:1,blast:1,shame:2,offer:s.path==='faith'?5:3,panic:s.path==='chaos'?4:1
})[type]??0
export const blessings=[
 {id:'wealth',name:'祖传金库',effect:'开局金币 +40'},
 {id:'seeds',name:'远古菌床',effect:'开局孢子 +4'},
 {id:'fertility',name:'生生不息',effect:'孵化速度 +8%'}
]
export const baseLineage=()=>({cycles:0,points:0,wealth:0,seeds:0,fertility:0})
export const defaults=()=>({
 path:'',pathDay:0,spirits:0,coolant:0,lastSpecial:0,specialOrders:0,specialPeople:0,
 lineage:baseLineage()
})
export function checkProgress(s){
 const natural=n=>Number.isSafeInteger(n)&&n>=0
 if(!['pathDay','spirits','coolant','lastSpecial','specialOrders','specialPeople'].every(k=>natural(s[k]))||
    s.path!==''&&!paths.some(p=>p.id===s.path)||s.pathDay>33||
    s.lastSpecial>Math.floor((s.time+45)/90)||s.specialOrders>s.lastSpecial||
    s.coolant>s.specialOrders||s.specialPeople<s.specialOrders*3||s.specialPeople>s.specialOrders*5)
  throw Error('部落传承记录异常')
 if(!s.lineage||!Object.keys(baseLineage()).every(k=>natural(s.lineage[k]))||
    blessings.some(b=>s.lineage[b.id]>5))throw Error('轮回记录异常')
}
export function reward(s){
 if(!s.won&&!s.lost)return 0
 return 3+Math.floor(s.tech.filter(Boolean).length/3)+Math.floor(s.peak/25)+
  Math.min(4,Math.floor(s.specialOrders/2))+(s.won?5:0)+(s.hard?2:0)
}
export function bless(s,n){
 const b=blessings[n]
 if(!b||s.started||s.won||s.lost)return
 const rank=s.lineage[b.id]
 if(rank>=5||s.lineage.points<rank+1)return
 s.lineage.points-=rank+1
 s.lineage[b.id]++
 if(b.id==='wealth')s.gold+=40
 if(b.id==='seeds')s.spores+=4
}

const commissions=['雪窖搬运队','冰泉勘探队','霜龙护送队']
export function special(s){
 const id=Math.floor((s.time+45)/90)
 const end=id*90
 const active=id>0&&s.time<end&&s.lastSpecial!==id&&!s.won&&!s.lost
 const index=(id+2)%3
 return {id,active,name:commissions[index],count:3+index,
  left:Math.ceil((active?end:end+45)-s.time)}
}
