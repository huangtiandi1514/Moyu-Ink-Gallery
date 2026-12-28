const poems105=[
  ['王维','山居秋暝','明月松间照','清泉石上流'],
  ['孟浩然','春晓','夜来风雨声','花落知多少'],
  ['柳宗元','江雪','孤舟蓑笠翁','独钓寒江雪'],
  ['李白','静夜思','举头望明月','低头思故乡'],
  ['王之涣','登鹳雀楼','欲穷千里目','更上一层楼'],
  ['杜甫','春夜喜雨','随风潜入夜','润物细无声'],
  ['王维','鹿柴','返景入深林','复照青苔上'],
  ['孟浩然','宿建德江','野旷天低树','江清月近人'],
  ['李白','独坐敬亭山','相看两不厌','只有敬亭山'],
  ['王维','竹里馆','深林人不知','明月来相照'],
  ['李白','夜宿山寺','危楼高百尺','手可摘星辰'],
  ['杜甫','绝句','泥融飞燕子','沙暖睡鸳鸯'],
  ['贾岛','寻隐者不遇','只在此山中','云深不知处'],
  ['白居易','问刘十九','晚来天欲雪','能饮一杯无'],
  ['王维','鸟鸣涧','人闲桂花落','夜静春山空'],
  ['孟浩然','过故人庄','绿树村边合','青山郭外斜']
 ]
 function mix105(a){
  for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
function verse104(box){
 const key='moyu.poems.v105.'+(typeof account==='string'&&account?'demo.'+account:data.uid)
 let state
 try{state=JSON.parse(localStorage.getItem(key))}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
 function start(last){
  const deck=mix105(poems105.map((_,i)=>i))
  if(deck[0]===last)deck.push(deck.shift())
  state={deck,index:0,solved:0,n:0,help:false}
 }
 const count=poems105.length
 if(!Array.isArray(state?.deck)||state.deck.length!==count||new Set(state.deck).size!==count||state.deck.some(i=>!Number.isInteger(i)||!poems105[i])||
    !Number.isInteger(state.index)||!poems105[state.deck[state.index]]||
    !Number.isInteger(state.n)||state.n<0||state.n>5||typeof state.help!=='boolean'||
    !Number.isInteger(state.solved)||state.solved<0||state.solved>state.index+Number(state.n===5))start()
 function next(){
  if(state.index===count-1)start(state.deck[state.index])
  else Object.assign(state,{index:state.index+1,n:0,help:false})
  draw()
 }
 function draw(){
  save()
  const [author,title,line,answer]=poems105[state.deck[state.index]]
  const tiles=mix105([...answer])
  if(tiles.join('')===answer)tiles.reverse()
  box.innerHTML=`<small>诗 卷　 /　${state.index+1} ・ ${count}</small><h2>拾字成诗</h2>
   <p>${author}《${title}》</p><strong>${line}</strong>
   <output aria-label="下句">${'<i></i>'.repeat(5)}</output>
   <nav aria-label="候选字">${tiles.map(c=>'<button>'+c+'</button>').join('')}</nav>
   <p role="status">按诗句顺序点选汉字，补全下句</p><button class="guide104">提示一字</button>`
  const cells=box.querySelectorAll('i'),keys=[...box.querySelectorAll('nav button')],status=box.querySelector('[role=status]'),guide=box.lastElementChild
  function finish(){
   const last=state.index===count-1
   status.textContent=last?'本卷已成 · 独立完成 '+state.solved+' / '+count+' 首':'妙笔成诗 · '+line+'，'+answer+'。'
   box.querySelector('nav').hidden=true
   guide.textContent=last?'开启新一轮 ↻':'下一首 →'
   guide.onclick=()=>{if(!outdated())next()}
  }
  function outdated(){
   let latest
   try{latest=localStorage.getItem(key)}catch{return false}
   if(!latest||latest===snapshot)return false
   verse104(box);return true
  }
  let snapshot=JSON.stringify(state)
  function choose(key){
   if(key.disabled||outdated())return
   if(key.textContent!==answer[state.n]){
    status.textContent='再想一想，第'+(state.n+1)+'字该是什么？'
    key.classList.add('miss104');return
   }
   keys.forEach(k=>k.classList.remove('miss104'))
   cells[state.n++].textContent=key.textContent;key.disabled=true
   status.textContent='已拾 '+state.n+' / 5 字'
   if(state.n===5){if(!state.help)state.solved++;finish();guide.focus({preventScroll:true})}
   save();snapshot=JSON.stringify(state)
  }
  keys.forEach(key=>key.onclick=()=>choose(key))
  const matching=c=>keys.find(k=>!k.disabled&&k.textContent===c)
  guide.onclick=()=>{state.help=true;choose(matching(answer[state.n]))}
  for(let i=0;i<state.n;i++){cells[i].textContent=answer[i];matching(answer[i]).disabled=true}
  if(state.n===5)finish()
 }
 if(state.n===5&&state.index<count-1)next()
 else draw()
}

const games105=[
 ['飞花令','以字为令，吟一句含令字的诗',5,flower105],
 ['成语接龙','首尾相接，一气连成八环',6,chain105],
 ['拾字成诗','拾起散字，续写五言下句',4,verse104],
 ['灯下猜谜','品读谜面，猜出一个汉字',3,riddles105],
 ['丹青对影','翻开画签，找出六对山水',1,pairs105],
 ['九宫归画','移动八块画片，复原一幅画',0,puzzle105]
]
function hall105(name){
 const current=games105.find(g=>g[0]===name)
 const body=current?`<div class="gameBar"><a href="#游艺阁">← 游艺阁</a><span>${name}</span><a href="#首页">首页 ↗</a></div>
 <section id="play105" class="${name==='拾字成诗'?'verse104':'table105'}" style="--scene:url(/static/${current[2]}.jpg)"></section>`:
 `<section class="hallHero"><small>墨 屿　 /　 卷 外 雅 趣</small><h1>游艺阁</h1><p>六席雅玩，任选一席入局。</p></section>
 <section class="seats105">${games105.map(([title,desc,img],i)=>`<a href="#游艺阁/${title}" style="--scene:url(/static/${img}.jpg)"><small>〇${'一二三四五六'[i]}</small><b>${title}</b><span>${desc}</span><em>↗</em></a>`).join('')}</section>`
 paint(header()+'<main class="hall105">'+body+'</main>');bind()
 if(current)current[3]($('#play105'))
}
function board105(box,title,rules){
 box.innerHTML=`<h1>${title}</h1><p>${rules}</p><section class="playArea"></section><p role="status"></p><section class="tools105"></section>`
 const [area,tools]=box.querySelectorAll('section')
 function button(label,fn,parent=tools){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b
 }
 return {area,tools,button,say:text=>box.querySelector('[role=status]').textContent=text}
}
const verses105=[...new Set(poems105.flatMap(a=>a.slice(2)).concat(
 '春眠不觉晓 处处闻啼鸟 好雨知时节 当春乃发生 人面桃花相映红 桃花依旧笑春风 春风又绿江南岸 明月何时照我还 春风不度玉门关 春江水暖鸭先知 春色满园关不住 一枝红杏出墙来 海上生明月 天涯共此时 床前明月光 疑是地上霜 月落乌啼霜满天 江枫渔火对愁眠 烟花三月下扬州 故人西辞黄鹤楼 小楼一夜听春雨 牧童遥指杏花村 接天莲叶无穷碧 映日荷花别样红 桃花潭水深千尺 日照香炉生紫烟 遥看瀑布挂前川 黄河之水天上来 白日依山尽 黄河入海流 空山新雨后 天气晚来秋 两岸青山相对出 孤帆一片日边来 千山鸟飞绝 万径人踪灭 山重水复疑无路 柳暗花明又一村 好风凭借力 风吹草低见牛羊 忽如一夜春风来 千树万树梨花开 迟日江山丽 春风花草香 两个黄鹂鸣翠柳 一行白鹭上青天 明月松间照 湖光秋月两相和 潭面无风镜未磨'.split(' ')))]
function flower105(box){
 const {area,tools,button,say}=board105(box,'飞花令','每局五令。输入含令字的完整单句，或从候选诗句中选答。')
 const orders=mix105([...'花月春山风天日']).slice(0,5),used=new Set()
 let i=0,free=0
 function ask(){
  const c=orders[i],valid=verses105.filter(v=>v.includes(c)&&!used.has(v))
  tools.replaceChildren()
  area.innerHTML=`<small>第 ${i+1} 令 / 5</small><strong class="order105">${c}</strong><form><input autocomplete="off" aria-label="诗句" maxlength="32" placeholder="输入含「${c}」的诗句"><button>应令</button></form>`
  say('按内置诗库判定 · 同一句不可复用')
  function answer(raw,choice){
   const text=raw.replace(/[，。？！、；,.?!;\s]/g,'')
   if(!text.includes(c))return say('这句还缺一个「'+c+'」')
   if(used.has(text))return say('本局已用过这句，请换一句')
   if(!valid.includes(text))return say('内置诗库未收录这句，可换一句或查看候选')
   used.add(text);if(!choice)free++
   tools.replaceChildren();area.innerHTML='<strong>'+text+'</strong>'
   say('应令成功 · 自填 '+free+' 句')
   if(++i===orders.length)button('五令已成 · 再来一局',()=>flower105(box))
   else button('下一令 →',ask)
  }
  area.querySelector('form').onsubmit=e=>{e.preventDefault();answer(area.querySelector('input').value,false)}
  button('查看候选',()=>{
   tools.replaceChildren()
   const choices=mix105(verses105.filter(v=>!v.includes(c)&&!used.has(v))).slice(0,3)
   mix105([...choices,mix105(valid)[0]]).forEach(v=>button(v,()=>answer(v,true)))
  })
 }
 ask()
}
const idioms105=[...new Set((
 '山清水秀 秀外慧中 中流砥柱 柱石之臣 臣门如市 市井之徒 徒有虚名 名落孙山 '+
 '山高水长 长驱直入 入木三分 分秒必争 争先恐后 后来居上 上善若水 水漫金山 '+
 '一心一意 意气风发 发扬光大 大快人心 心口如一 一鸣惊人 人山人海 海纳百川 川流不息 息息相关 关怀备至 至高无上 上下一心 心无二用 用心良苦 苦尽甘来 来日方长 长年累月 月白风清 清风明月 月下老人 人生如梦 梦寐以求 求同存异 异口同声 声东击西 西窗剪烛 烛照数计 计上心来 来龙去脉 脉脉含情 情投意合 合二为一 '+
 '画龙点睛 画蛇添足 足智多谋 谋事在人 人定胜天 天长地久 久别重逢 逢凶化吉 吉祥如意 意味深长 长话短说 说一不二 二话不说 说三道四 四海为家 家喻户晓 晓之以理 理直气壮 壮志凌云 云开见日 日新月异 异想天开 开门见山').split(' '))]
function links105(last,used,left){
 if(!left)return [last]
 return idioms105.filter(t=>t[0]===last.at(-1)&&!used.includes(t)&&
  (left===1||links105(t,[...used,t],left-1).length))
}
function chain105(box){
 const {area,tools,button,say}=board105(box,'成语接龙','用上一个成语的尾字开头，同字相接，不可重复。')
 const used=[mix105(idioms105.filter(t=>links105(t,[t],8).length))[0]]
 function turn(){
  const last=used.at(-1),left=9-used.length
  area.innerHTML='<small>已接 '+(8-left)+' / 8 环</small><strong>'+last.slice(0,3)+'<mark>'+last.at(-1)+'</mark></strong><p>'+used.slice(0,-1).join(' → ')+'</p>'
  tools.replaceChildren()
  if(!left){say('八环相扣，接龙成功！');button('再来一局',()=>chain105(box));return}
  const right=mix105(links105(last,used,left)).slice(0,2)
  const wrong=mix105(idioms105.filter(t=>t[0]!==last.at(-1)&&!used.includes(t))).slice(0,4-right.length)
  say('选出以「'+last.at(-1)+'」开头的成语')
  mix105([...right,...wrong]).forEach(t=>{
   const b=button(t,()=>{
    if(!right.includes(t)){b.disabled=true;say('首字不符，再试一次');return}
    used.push(t);turn()
   })
  })
 }
 turn()
}
function riddles105(box){
 const {area,tools,button,say}=board105(box,'灯下猜谜','每局五谜，每题猜一个字。')
 const all=['两人并肩立 从','一人倚木 休','一口咬断牛尾巴 告','山上还有山 出','日月同辉 明','小在土上坐 尘','三口叠成塔 品','左边是水右边山 汕','千里相逢 重','人字头下藏朵云 会','半个月亮 胖','一边红一边绿，一边喜风一边喜雨 秋','门里站个人 闪','门内一张口 问','木字头上添一撇 禾','四面都是山，山山都相连 田','田下藏颗心 思'].map(x=>x.split(' '))
 const deck=mix105([...all]).slice(0,5)
 let i=0,score=0
 function ask(){
  tools.replaceChildren()
  const [r,a]=deck[i]
  area.innerHTML='<small>灯谜 '+(i+1)+' / 5</small><strong>'+r+'</strong>'
  say('猜一字 · 已答对 '+score+' 题')
  const choices=mix105([...new Set(all.map(x=>x[1]))].filter(c=>c!==a)).slice(0,3)
  mix105([...choices,a]).forEach(c=>button(c,()=>{
   if(c===a)score++
   say((c===a?'猜中了！':'谜底是「'+a+'」')+'　答对 '+score+' / '+(++i)+' 题')
   tools.replaceChildren()
   button(i===5?'再猜一轮':'下一谜 →',i===5?()=>riddles105(box):ask)
  }))
 }
 ask()
}
function pairs105(box){
 const {area,button,say}=board105(box,'丹青对影','翻开画签，找齐六对相同的画作。')
 area.classList.add('pairs105')
 let first,lock=false,turns=0,found=0
 const pics=mix105([0,1,2,3,4,5,6]).slice(0,6)
 mix105([...pics,...pics]).forEach((id,i)=>{
  const tile=button('墨',()=>{
   if(lock||tile===first)return
   tile.innerHTML='<img src="/static/'+id+'.jpg" alt="画作'+id+'">'
   tile.setAttribute('aria-label','画作'+id)
   if(!first){first=tile;return}
   turns++
   if(first.dataset.pic===String(id)){
    first.disabled=tile.disabled=true;first=null;found++
   }else{
    lock=true
    setTimeout(()=>{
     for(const el of [first,tile]){el.textContent='墨';el.setAttribute('aria-label','画签'+el.dataset.slot)}
     first=null;lock=false
    },850)
   }
   say((found===6?'六对已齐！':'配对 '+found+' / 6')+'　翻看 '+turns+' 次')
  },area)
  tile.dataset.pic=id;tile.dataset.slot=i+1;tile.setAttribute('aria-label','画签'+(i+1))
 })
 button('重新洗牌',()=>pairs105(box))
}
function puzzle105(box,pic=Math.floor(Math.random()*7)){
 const {area,button,say}=board105(box,'九宫归画','点选空格相邻的画片移入空格，拼回原画。')
 const cells=[0,1,2,3,4,5,6,7,8]
 const solved=()=>cells.every((c,i)=>c===i)
 const neighbors=i=>cells.map((_,j)=>j).filter(j=>Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))===1)
 function shift(i){const hole=cells.indexOf(8);cells[hole]=cells[i];cells[i]=8}
 let moves=0,prev=-1,peek=false
 for(let k=0;k<24||solved();k++){
  const hole=cells.indexOf(8)
  shift(mix105(neighbors(hole).filter(j=>j!==prev))[0]);prev=hole
 }
 area.classList.add('tiles105')
 const hint=button('看原画',()=>{peek=!peek;hint.textContent=peek?'继续拼图':'看原画';draw()})
 button('换一幅',()=>puzzle105(box,(pic+1)%7))
 function draw(){
  area.replaceChildren()
  const end=solved()
  hint.hidden=end
  say((end?'画卷复原！':peek?'原画预览':'移动步数')+' · '+moves+' 步')
  cells.forEach((v,i)=>{
   const id=peek?i:v
   const tile=button('',()=>{shift(i);moves++;draw()},area)
   tile.disabled=peek||end||!neighbors(cells.indexOf(8)).includes(i)
   tile.setAttribute('aria-label',id===8&&!end&&!peek?'空格':'画片 '+(id+1))
   if(id!==8||peek||end)tile.style.background='url(/static/'+pic+'.jpg) '+(id%3*50)+'% '+Math.floor(id/3)*50+'% / 300% 300%'
  })
 }
 draw()
}
