import {english} from './i18n.mjs'

const preference='for-sake-of-goblin.language'
let isEnglish=false
export const translate=value=>isEnglish?english(value):String(value)

// Bind only source text and accessible labels. Never translate markup, IDs or saved state.
function visit(root,bind){
 const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(nodes.nextNode()){
  const node=nodes.currentNode
  if(!node.parentElement?.matches('script,style')&&/[\u3400-\u9fff]/.test(node.data))bind(node,'data')
 }
 for(const element of root.querySelectorAll('[title],[aria-label]')){
  for(const name of ['title','aria-label']){
   const attr=element.getAttributeNode(name)
   if(attr)bind(attr,'value')
  }
 }
}
export function localize(root){
 if(isEnglish)visit(root,(node,key)=>{node[key]=english(node[key])})
}
export function setupLanguage(button){
 const url=new URL(location.href)
 const lang=url.searchParams.get('lang')
 try{isEnglish=localStorage.getItem(preference)==='en'}catch{}
 if(lang==='en'||lang==='zh')isEnglish=lang==='en'
 const bindings=[]
 visit(document.body,(node,key)=>{
  const original=node[key]
  bindings.push(()=>{node[key]=translate(original)})
 })
 const render=()=>{
  document.documentElement.lang=isEnglish?'en':'zh-CN'
  document.title=isEnglish?'For sake of Goblin!':'为了哥布林！ · For sake of Goblin!'
  button.textContent=isEnglish?'中文':'EN'
  button.title=isEnglish?'切换到中文':'Switch to English'
  button.setAttribute('aria-label',button.title)
  button.lang=isEnglish?'zh-CN':'en'
  bindings.forEach(apply=>apply())
 }
 render()
 return {toggle(){
  isEnglish=!isEnglish
  try{localStorage.setItem(preference,isEnglish?'en':'zh')}catch{}
  if(url.searchParams.has('lang')){
   url.searchParams.set('lang',isEnglish?'en':'zh')
   try{history.replaceState(null,'',url)}catch{}
  }
  render()
 }}
}
