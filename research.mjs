import {unlockedSites,sites,recipes, genes, missing, day, prayer} from './campaign.mjs'
import {icon} from './icons.mjs'

// Coordinates on a 100 × 400 board. Edges always follow the recipe dependencies.
const positions=[
 [12.5,50],[62.5,50],[37.5,50],[87.5,50],
 [37.5,150],[12.5,150],[62.5,150],[87.5,150],
 [25,250],[75,250],[50,350]
]
const stamps=['pick','sword','spore','coinGene','spore','pick','sword','pie','face','star','crown']
const resources=['pick','sword','coinGene','star','coin']
export function readyNodes(s){
 return recipes.flatMap((_,i)=>!s.tech[i]&&!missing(s,i).length?[i]:[])
}
function edge(s,from,to){
 const [x,y]=positions[from],[X,Y]=positions[to]
 const route=Y-y>100?'V'+(y+50)+'H'+X:'V'+(Y-50)+'H'+X
 return '<path class="'+(s.tech[from]?'charged':'')+'" d="M'+x+' '+y+route+'V'+Y+'"/>'
}
function node(s,i){
 const [name,cost,g,desc,deps]=recipes[i]
 const [x,y]=positions[i]||[0,0]
 const locked=deps.some(k=>!s.tech[k])
 const state=s.tech[i]?'lit':locked?'locked':missing(s,i).length?'short':'ready'
 const ingredients=cost.map((v,j)=>v?genes[j][0]+v:'').filter(Boolean).join(' ')+' 金'+g
 const label={lit:'已研究',locked:'未解锁',short:'缺材料',ready:'可研究'}[state]
 const action=state==='ready'?'data-action="craft" data-n="'+i+'"':''
 return `<button class="branch ${state}" style="left:${x}%;top:${y/4}%" data-node="${i}" ${action}
 aria-label="${name}，${label}，${desc}，${ingredients}">
 <strong>${icon(stamps[i]||['spore','pick','sword','coinGene','star','sword','sword','sword','pie','star'][i-11])}${name}</strong>
 ${i>=11?'<span>'+desc+'</span>':''}
 ${s.tech[i]?'':locked?'<small>需 '+deps.filter(k=>!s.tech[k]).map(k=>recipes[k][0]).join('、')+'</small>':'<small>'+ingredients+'</small>'}</button>`
}
export function researchHTML(s,focus){
 const [name,cost,g,desc,deps]=recipes[focus]
 const needs=missing(s,focus)
 const resourcesBar=[...s.genes,s.gold].map((n,i)=>'<span>'+icon(resources[i])+(genes[i]||'金币')+' '+n+'</span>').join('')
 const arts=focus>=11
 const lines=recipes.slice(0,11).map((r,i)=>r[4].map(j=>edge(s,j,i)).join('')).join('')
 const nodes=positions.map((_,i)=>node(s,i)).join('')
 const price=cost.map((n,i)=>n?genes[i]+' ×'+n:'').filter(Boolean).join('　')+'　金币 ×'+g
 const grants=unlockedSites(focus).map(({site,level})=>sites[site][0]+' Lv.'+level).join('、')
 const parents=deps.length?'前置 · '+deps.map(i=>recipes[i][0]).join(' ＋ '):'基础研究'
 const requirement=s.tech[focus]?'已生效':needs.length?'缺 '+needs.join('、'):'可研究'
 return `<button class="close" data-open="-1" aria-label="关闭研究">×</button>
 <h2><button data-tab="0" class="${arts?'':'on'}">血脉</button>
 <button data-tab="11" class="${arts?'on':''}">技艺</button>
 <small>${s.tech.filter(Boolean).length} / ${recipes.length}</small><button data-open="7">部落管理</button></h2>
 <div class="stock">${resourcesBar}</div>
 ${arts?'<div class="arts">'+recipes.slice(11).map((_,j)=>node(s,j+11)).join('')+'</div>':'<div class="tree"><svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+nodes+'</div>'}
 <div class="inspection">
 <div><strong>${name} · ${desc}</strong><br>${grants||parents}　<b>${requirement}</b>${!s.tech[focus]&&deps.some(k=>!s.tech[k])?'<br>'+price:''}</div>
 <button data-open="4">${s.tech[10]?'前往造神':s.prayedDay===day(s)?'前往祭坛':'祈福 +'+prayer.faith+' 信仰 ›'}</button></div>`
}
