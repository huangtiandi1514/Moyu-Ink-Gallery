const paths7={
 menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19',
 send:'M12 16V3m-5 5 5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5',
 like:'M12 21S2 14.6 2 8.4C2 3 9 1 12 6c3-5 10-3 10 2.4C22 14.6 12 21 12 21Z',
 save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',
 bell:'M3 17h18l-2-3V9a7 7 0 0 0-14 0v5l-2 3ZM10 20q2 3 4 0M12 2V1',
 eye:'M2 12Q12-3 22 12 12 27 2 12Z M15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 arrow:'M3 12h18m-7-7 7 7-7 7',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 gallery:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M7 15l4-5 3 3 2-2 2 4',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 4h5v5H3zM12 6h9M3 15h5v5H3zM12 17h9',
 music:'M9 18V6l11-3v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 play:'M6 4v16l13-8Z',pause:'M8 5v14M16 5v14',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 sun:'M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 share:'M13 4h7v7m0-7L9 15M9 5H4v15h15v-5',
 search:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0m-2 5 6 6',
}
function icon7(k){return '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths7[k]+'"/></svg>'}
const illustrations=[
 '<circle cx="36" cy="17" r="10" fill="#ba4934" stroke="none"/><path d="M2 33Q14 30 20 19L26 23 36 11Q45 26 57 32L0 36" fill="#71918b" opacity=".46"/><path d="M2 32L17 21 23 25 31 16 46 33M13 33L36 29M6 37H49M20 41H39M8 11q4-2 6 1 2-4 5-4"/>',
 '<path d="M29 32Q16 23 29 6Q41 21 29 32" fill="#dfad8f"/><path d="M29 33Q10 31 10 12Q24 13 29 33M29 33Q48 31 48 12Q35 13 29 33" fill="#f8e7cc"/><path d="M28 33Q12 18 3 22Q11 36 28 33M30 33Q46 18 55 22Q47 36 30 33" fill="#bd5842"/><path d="M5 37H52M17 41H44"/><circle cx="29" cy="18" r="3" fill="#b4442b" stroke="none"/>',
 '<g transform="rotate(-9 30 24)"><path d="M10 9h37v28H10Z" fill="#91a29b"/><path d="M14 5h35v28H14Z" fill="#f3ead5"/><path d="M20 5v28M11 10h6m-6 6h6m-6 6h6m-6 6h6M41 9v10m-5-10v6"/><path d="M24 30l9-10 4 3 3-3 7 10" fill="#81928b"/><circle cx="28" cy="15" r="3" fill="#ba4934" stroke="none"/></g>',
 '<path d="M6 10h46v24H6Z" fill="#f9efda"/><path d="M8 31l10-11 4 4 6-8 8 11 5-6 10 10" fill="#90a39c"/><path d="M5 6h5v32H5zm44 0h5v32h-5z" fill="#cfa780"/><path d="M7 3v3m0 32v3M52 3v3m0 32v3"/><circle cx="39" cy="16" r="3" fill="#bb4833" stroke="none"/>',
 '<circle cx="29" cy="22" r="17" fill="#87a9a5" opacity=".28"/><path d="M7 28l13-16 11 11L45 7M31 23l9 13 11-11M9 16h6m-3-3v6M30 6v6m-3-3h6"/><g fill="#b44c37" stroke="none"><circle cx="7" cy="28" r="2.5"/><circle cx="20" cy="12" r="2.5"/><circle cx="40" cy="36" r="3"/><circle cx="51" cy="25" r="2.5"/><path d="M45 1l1.5 5L52 7l-5.5 1-1.5 6-1-6-5-1 5-1Z"/></g><circle cx="31" cy="23" r="3" fill="#ffe7ad"/>'
]
function journeys(){
 return '<div class="portals">'+pages6.map((p,i)=>'<a class="'+(place()===p?'active':'')+'" href="#'+p+'"><svg viewBox="0 0 58 44" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">'+illustrations[i]+'</svg>'+p+'</a>').join('')+'</div>'
}
function switch7(p){
 return '<div class="view7">'+(['首页','图片'].includes(p)?'<button id="gallery">'+icon7('gallery')+'沉浸画廊</button><span></span>':'')+'<button title="平铺浏览" aria-label="平铺浏览" data-layout="grid">'+icon7('grid')+'</button><button title="展签列表" aria-label="展签列表" data-layout="list">'+icon7('list')+'</button></div>'
}
function layout7(){
 const grid=$('.exhibit7'),home=!!$('.home7'),cards=[...grid.querySelectorAll('.card')]
 const modes=$('.view7'),key=home?'moyuHomeLayout':'moyuLayout'
 let index=0,rotating=!matchMedia('(prefers-reduced-motion: reduce)').matches,release=()=>{}
 if(home&&cards.length){
  modes.insertAdjacentHTML('beforeend','<button data-layout="wheel" title="回旋画廊"><svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="5" width="8" height="14" rx="1"/><path d="M5 6L2 8V16L5 18M19 6L22 8V16L19 18"/></svg>回旋</button><button data-layout="stars" title="星河画境"><svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M10 3Q10 12 2 13Q10 13 10 22Q11 13 19 13Q11 12 10 3ZM19 1V9M15 5H23"/></svg>星河</button>')
 }
 const buttons=[...modes.querySelectorAll('[data-layout]')]
 function change(mode){
  release();release=()=>{}
  grid.classList.toggle('ledger',mode==='list')
  grid.classList.toggle('wheel92',mode==='wheel')
  grid.classList.toggle('stars92',mode==='stars')
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===mode)))
  if(mode==='stars'){
   const sky=document.createElement('div')
   sky.className='sky92';sky.setAttribute('aria-hidden','true')
   sky.innerHTML=Array.from({length:72},(_,i)=>'<i style="left:'+((i*47.75)%100)+'%;top:'+((i*i*2.36+7)%100)+'%;animation-delay:-'+(i%17)*.26+'s"></i>').join('')
   grid.append(sky)
   release=()=>sky.remove()
  }
  if(mode!=='wheel')return
  const bar=document.createElement('div'),n=cards.length
  bar.className='spin92'
  bar.innerHTML='<button aria-label="上一件">'+icon7('prev')+'</button><output></output><button aria-label="下一件">'+icon7('next')+'</button><button class="auto92"></button>'
  grid.after(bar)
  bar.hidden=n<2
  const [prev,next,auto]=bar.querySelectorAll('button')
  const label=bar.querySelector('output')
  let timer,start=null,dragged=false,visible=false
  function run(){
   clearInterval(timer)
   auto.innerHTML=icon7(rotating?'pause':'play')
   auto.setAttribute('aria-label',rotating?'暂停回旋':'自动回旋')
   if(rotating&&visible&&n>1)timer=setInterval(()=>{
    if(!grid.isConnected)return clearInterval(timer)
    if(!document.hidden&&!start&&!grid.matches(':hover,:focus-within')&&!document.querySelector('dialog[open]'))turn(1)
   },5200)
  }
  function turn(step){
   index=(index+step+n)%n
   label.textContent=String(index+1).padStart(2,'0')+'  /  '+String(n).padStart(2,'0')
   cards.forEach((card,i)=>{
    let d=(i-index+n)%n
    if(d>n/2)d-=n
    const depth=Math.abs(d),side=Math.sign(d)
    card.dataset.distance=d
    card.style.setProperty('--shift',side*[0,81,131,170][Math.min(depth,3)]+'%')
    card.style.setProperty('--depth',-Math.min(depth,3)*105+'px')
    card.style.setProperty('--yaw',-side*Math.min(depth,1)*39+'deg')
    card.style.setProperty('--rank',String(5-Math.min(depth,4)))
    card.tabIndex=d===0?0:-1
    card.inert=depth>2
    if(depth>2)card.classList.add('far92');else card.classList.remove('far92')
   })
  }
  function step(d){turn(d);run()}
  prev.onclick=()=>step(-1);next.onclick=()=>step(1)
  auto.onclick=()=>{rotating=!rotating;run()}
  function keys(e){
   if(!['ArrowRight','ArrowLeft'].includes(e.key))return
   e.preventDefault();step(e.key==='ArrowRight'?1:-1)
   if(grid.contains(e.target))cards[index].focus({preventScroll:true})
  }
  grid.onkeydown=bar.onkeydown=keys
  grid.ondragstart=e=>e.preventDefault()
  grid.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   start={x:e.clientX,y:e.clientY};dragged=false
  }
  grid.onpointermove=e=>{
   if(start&&Math.abs(e.clientX-start.x)>10&&!grid.hasPointerCapture(e.pointerId))grid.setPointerCapture(e.pointerId)
  }
  grid.onpointercancel=grid.onpointerleave=()=>start=null
  grid.onpointerup=e=>{
   if(!start)return
   const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null
   if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){dragged=true;step(-Math.sign(dx))}
  }
  grid.onclick=e=>{
   const card=e.target.closest('.card')
   if(dragged&&e.detail){e.preventDefault();dragged=false;return}
   if(card&&+card.dataset.distance){e.preventDefault();step(+card.dataset.distance)}
  }
  const observer=new IntersectionObserver(([entry])=>{if(!grid.isConnected||!bar.isConnected){observer.disconnect();clearInterval(timer);return}visible=entry.isIntersecting;run()})
  observer.observe(grid)
  turn(0);run()
  release=()=>{
   observer.disconnect();clearInterval(timer);bar.remove()
   grid.onpointerdown=grid.onpointerup=grid.onpointermove=grid.onpointercancel=grid.onpointerleave=grid.ondragstart=grid.onclick=grid.onkeydown=null
   for(const card of cards){
    card.inert=false;card.removeAttribute('tabindex');card.classList.remove('far92');delete card.dataset.distance
    for(const prop of ['--shift','--depth','--rank','--yaw'])card.style.removeProperty(prop)
   }
  }
 }
 const saved=localStorage[key]||(home?localStorage.moyuLayout:null)
 change(buttons.some(b=>b.dataset.layout===saved)?saved:home&&cards.length>1?'wheel':'grid')
 for(const b of buttons)b.onclick=()=>{
  const mode=b.dataset.layout
  if(b.getAttribute('aria-pressed')==='true')return
  localStorage[key]=mode;change(mode)
 }
}
function masthead(){
 return `<header>${logo}<nav>${nav.map(x=>link(x)).join('')}${link('游艺阁')}</nav><div class="search">${icon7('search')}<input type="search" placeholder="搜索作品、创作者" aria-label="搜索"><div id="suggest"></div></div>
 <div class="mode"><button id="weather" title="切换四季">${seasons[season]}</button><button id="night" aria-label="切换昼夜">${icon7(localStorage.moyuNight==='1'?'sun':'moon')}</button><a href="#消息" title="消息中心" class="bell" aria-label="消息中心">${icon7('bell')}${data.inbox.some(n=>!n.seen)?'<i></i>':''}</a><a class="fav" aria-label="收藏夹" title="收藏夹" href="#收藏">${icon7('save')}</a></div>
 <a class="post" href="#投稿">${icon7('send')}投稿</a><a class="avatar" href="#我的作品" title="个人空间" aria-label="个人空间">${portrait(data.avatar,data.me)}</a><button id="menu" aria-label="折叠导航栏">${icon7('menu')}</button></header>`
}
function carousel(list){
 const box=$('#hero')
 const screens=document.createElement('section')
 screens.className='screens8'
 screens.innerHTML=pages6.map((p,i)=>`<a href="#${p}" style="--art:url(/static/${[5,4,3,1,6][i]}.jpg)"><span>0${i+1}</span><b>${p}</b>${icon7('arrow')}</a>`).join('')
 $('.home7 .portals').replaceWith(screens)

 const end=document.createElement('footer')
 end.className='end8'
 end.innerHTML=`<button>回到卷首 ${icon7('arrow')}</button><a class="hallLink" href="#游艺阁">游艺阁 · 更多游戏 ↗</a><section class="verse104" aria-label="拾字成诗"></section>`
 $('.home7').append(end)
 verse104(end.querySelector(".verse104"))

 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 end.querySelector('button').onclick=()=>window.scrollTo({top:0,behavior:quiet?'instant':'smooth'})
 if(!list.length){box.remove();return}
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,first=null
 const count=list.length,num=i=>String(i).padStart(2,'0')
 box.innerHTML=`<a class="scene"></a><div class="controls7"><button class="prev" aria-label="上一张">${icon7('prev')}</button><span class="counter7"></span><button class="next" aria-label="下一张">${icon7('next')}</button><button class="pause7"></button></div>
 <div class="rail7">${list.map((w,i)=>`<button data-i="${i}" title="${esc(w.title)}" aria-label="第${i+1}幅 ${esc(w.title)}"><img src="${w.cover}" alt=""></button>`).join('')}</div>`
 box.insertAdjacentHTML('beforeend',`
 <svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="inkWave" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".003 .017" numOctaves="2" seed="9" result="noise"/>
 <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G"><animate attributeName="scale" values="0;66;18;0" keyTimes="0;0.24;0.62;1" begin="indefinite" dur="1.35s"/></feDisplacementMap></filter></svg>
 <div class="modes8"><button class="clean8" aria-pressed="false">${icon7("eye")}<span>净赏</span></button><button class="tone8"><i></i><span></span></button></div>
 <button class="down8" aria-label="探索墨屿">往下探索 ${icon7('arrow')}</button>`)
 const tone=$('.tone8'),bar=$('header')
 function tint(){
  const raw=localStorage.moyuColor==='1'
  box.classList.toggle('raw',raw)
  tone.querySelector('span').textContent=raw?'水墨':'原色'
  tone.title=raw?'切换水墨预览':'查看原色'
 }
 tint()
 tone.onclick=()=>{localStorage.moyuColor=box.classList.contains('raw')?'0':'1';tint()}
 const clean=$('.clean8')
 clean.onclick=()=>{
  const on=box.classList.toggle('clean')
  clean.setAttribute('aria-pressed',on)
  clean.querySelector('span').textContent=on?'显示题字':'净赏'
  if(!on)wave()
 }
 $('.down8').onclick=()=>screens.scrollIntoView({behavior:quiet?'instant':'smooth'})
 function wave(){if(!quiet)box.querySelector('animate')?.beginElement?.()}
 end.onpointerenter=wave
 const sync=()=>bar.classList.toggle('float8',window.scrollY<45)
 sync()
 window.addEventListener('scroll',function follow(){
  if(!box.isConnected){window.removeEventListener('scroll',follow);return}
  sync()
 },{passive:true})
  const scene=box.querySelector('.scene'),ctrl=box.querySelector('.pause7')
 function reset(){
  clearInterval(tick)
  ctrl.setAttribute('aria-label',paused?'继续轮播':'暂停轮播')
  ctrl.innerHTML=icon7(paused?'play':'pause')
  if(!paused&&count>1)tick=setInterval(()=>{if(!document.hidden&&box.getBoundingClientRect().bottom>0&&!document.querySelector('dialog[open]'))move(slide+1)},7500)
 }
 function move(n){
  slide=(count+n)%count
  const w=list[slide]
  scene.href=href(w)
  scene.setAttribute('aria-label','欣赏《'+w.title+'》 · '+w.name)
  const old=scene.querySelector('.heroArt')
  if(old){old.className='heroArt past8';scene.before(old);setTimeout(()=>old.remove(),1100)}
  scene.innerHTML=`<img class="heroArt" src="${esc(w.cover)}" alt=""><div class="brand8"><h1>墨屿</h1><i>雅集</i><small>MOYU　·　INK GALLERY</small><strong>入画欣赏 ${icon7('arrow')}</strong></div>
   <div class="label8"><small>热门精选　/　${esc(w.topic||w.kind)}</small><div>${esc(w.title)}</div><span>${esc(w.name)}</span></div>`
  scene.querySelector('h1').onpointerenter=wave
  wave()
  box.querySelector('.counter7').innerHTML='<b>'+num(slide+1)+'</b><i></i>'+num(count)
  box.querySelectorAll('.rail7 button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===slide)))
  reset()
 }
 box.querySelector('.prev').onclick=()=>move(slide-1)
 box.querySelector('.next').onclick=()=>move(slide+1)
 ctrl.onclick=()=>{paused=!paused;reset()}
 box.querySelector('.rail7').onclick=e=>{const b=e.target.closest('button');if(b)move(+b.dataset.i)}
 box.onkeydown=e=>{if(e.key==='ArrowLeft')move(slide-1);if(e.key==='ArrowRight')move(slide+1)}
 scene.ontouchstart=e=>first=e.touches[0].clientX
 scene.ontouchend=e=>{let dx=e.changedTouches[0].clientX-first;if(Math.abs(dx)>50){if(e.cancelable)e.preventDefault();move(slide-Math.sign(dx))}}
 move(0)
}
