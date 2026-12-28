const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const memory=new Map()
const context={data:{uid:1},localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}}
const {poems105,verse104,links105,idioms105,verses105}=vm.runInNewContext(fs.readFileSync(__dirname+'/../static/games.js','utf8')+';({poems105,verse104,links105,idioms105,verses105})',context)
const box={
 set innerHTML(html){
  this.title=html.match(/《([^》]+)》/)[1]
  this.lastElementChild={focus(){}}
  this.tiles=Array.from(html.matchAll(/<button>(.)<\/button>/g),m=>({textContent:m[1],classList:{remove(){}}}))
  this.cells=Array.from({length:5},()=>({}))
 },
 querySelectorAll(k){return k==='i'?this.cells:this.tiles},
 querySelector(){return {}}
}
verse104(box)
for(let r=0;r<50;r++){
 const titles=new Set()
 for(let i=0;i<poems105.length;i++){
  const title=box.title
  assert(!titles.has(title));titles.add(title)
  const answer=poems105.find(p=>p[1]===title)[3]
  for(const ch of answer){
   verse104(box)
   assert.equal(box.title,title)
   box.tiles.find(b=>!b.disabled&&b.textContent===ch).onclick()
  }
  assert.equal(box.cells.map(c=>c.textContent).join(''),answer)
  if(i===poems105.length-1){
   assert.match(box.lastElementChild.textContent,/新一轮/)
   box.lastElementChild.onclick()
   assert.notEqual(box.title,title)
  }else if(i%2)verse104(box)
  else box.lastElementChild.onclick()
 }
}
function verify(path){
 if(path.length===9)return 1
 const options=links105(path.at(-1),path,9-path.length)
 assert(options.length)
 return options.reduce((n,c)=>{assert(!path.includes(c));assert.equal(c[0],path.at(-1).at(-1));return n+verify([...path,c])},0)
}
const paths=idioms105.filter(c=>links105(c,[c],8).length).reduce((n,c)=>n+verify([c]),0)
for(const c of '花月春山风天日')assert(verses105.filter(v=>v.includes(c)).length>=5)
console.log('50 full decks OK, '+paths+' complete chains, '+verses105.length+' verses')

// Stale tabs cannot undo answers saved in a different tab.
const other=Object.create(box)
verse104(other)
box.lastElementChild.onclick()
other.lastElementChild.onclick()
const key=[...memory.keys()][0],saved=()=>JSON.parse(memory.get(key))
assert.equal(saved().n,1)
assert.equal(other.cells[0].textContent,box.cells[0].textContent)
memory.set(key,JSON.stringify({...saved(),n:93}))
verse104(box)
assert.equal(saved().n,0)
console.log('Cross-tab progress and corrupt save recovery OK')

// Exercise each game controller with minimal view objects.
function container(){
 return {items:[],classList:{add(){}},replaceChildren(){this.items=[]},
  querySelector(){return {}},set innerHTML(html){this.html=html;this.items=[]}}
}
let ui
context.board105=()=>{
 const tools=container(),area=container()
 ui={area,tools,say(t){ui.status=t},button(label,onclick,parent=tools){
  const b={label,onclick,style:{},dataset:{},setAttribute(k,v){this[k]=v}}
  parent.items.push(b);return b
 }}
 return ui
}
const play=name=>vm.runInNewContext(name+'({})',context)
for(let run=0;run<20;run++){
 play('flower105')
 for(let i=0;i<5;i++){
  const c=ui.area.html.match(/含「(.)」/)[1]
  ui.tools.items[0].onclick()
  ui.tools.items.find(b=>b.label.includes(c)).onclick()
  assert.match(ui.status,/应令成功/)
  if(i<4)ui.tools.items[0].onclick()
 }
 play('chain105')
 for(let i=0;i<8;i++){
  const c=ui.status.match(/「(.)」/)[1]
  ui.tools.items.find(b=>b.label.startsWith(c)).onclick()
 }
 assert.match(ui.status,/接龙成功/)
 play('riddles105')
 const clues=new Set()
 for(let i=0;i<5;i++){
  clues.add(ui.area.html.match(/<strong>(.*)<\/strong>/)[1])
  assert.equal(new Set(ui.tools.items.map(b=>b.label)).size,4)
  ui.tools.items[0].onclick()
  if(i<4)ui.tools.items[0].onclick()
 }
 assert.equal(clues.size,5)
 play('pairs105')
 const cards=ui.area.items.slice().sort((a,b)=>a.dataset.pic-b.dataset.pic)
 assert.equal(cards.length,12)
 for(const card of cards){card.dataset.pic=String(card.dataset.pic);card.onclick()}
 assert.match(ui.status,/六对已齐/)
 play('puzzle105')
 const order=()=>ui.area.items.map(b=>b['aria-label'])
 const before=order()
 assert.equal(new Set(before).size,9)
 ui.tools.items[0].onclick()
 assert(ui.area.items.every(b=>b.disabled))
 ui.tools.items[0].onclick()
 assert.deepEqual(order(),before)
 ui.area.items.find(b=>!b.disabled).onclick()
 assert.notDeepEqual(order(),before)
}
console.log('All six game controllers OK')
