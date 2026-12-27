const rec=k=>(data.records||[]).filter(r=>r.k===k)
const save6=(kind,fields={})=>api('create6',{...fields,kind})
const pages6=['今日心境','水墨河灯','系列画册','共绘长卷','艺术星空']
const portals=()=>journeys()
const params=f=>Object.fromEntries(new FormData(f))
const artOptions=(works,id=0)=>works.map(w=>'<option value="'+w.id+'" '+(id==w.id?'selected':'')+'>'+esc(w.title)+'</option>').join('')
function modal6(title,body){
 let d=document.createElement('dialog');d.className='shareBox pop6'
 d.innerHTML='<div><b>'+esc(title)+'</b><button aria-label="关闭">×</button></div>'+body
 document.body.append(d);d.querySelector('button').onclick=()=>d.close()
 d.onclose=()=>d.remove();d.showModal();return d
}
const states6=[
 ['平静','山水|水|竹|静|江','e0ede3',1],['孤独','夜|雨|月|舟','d6e0ec',4],
 ['开心','花|红|锦|春','fce4d7',5],['疲惫','林|风|竹|青','dceae6',6],
 ['思念','故|乡|古|村|月','f6e3c7',0],['热血','峰|剑|红|山','ecd0ba',3]]
function feeling(){return states6.find(x=>x[0]===rec('mood')[0]?.text)}
function moodSort(list){
 let m=feeling()
 if(!m)return list
 const score=a=>Number(new RegExp(m[1]).test(a.title+a.descr+a.topic))
 return list.sort((a,b)=>score(b)-score(a))
}
function page6(title,html){
 paint(header()+'<main class="world">'+portals()+'<div class="heading"><h2>'+esc(title)+'</h2>'+link('首页','回到首页 ↗')+'</div>'+html+'</main>');bind()
}
function world6(p){

 if(p.startsWith('画册/'))return openAlbum(+p.slice(3))
 if(p==='印章册'){page6(p,'<p>在投稿或空间装扮中设计并存入印章。点击款式可设为默认。</p><div id="stampShelf"></div>');stampShelf($('#stampShelf'));return}
 if(p==='今日心境'){
 page6(p,'<div class="moods">'+states6.map(m=>`<button style="background-image:linear-gradient(0deg,#101b1bc9,transparent),url(/static/${m[3]}.jpg)">${m[0]}${feeling()===m?' ✓':''}</button>`).join('')+'</div><button id="clearMood">恢复日常推荐</button>')
 document.querySelectorAll('.moods button,#clearMood').forEach((b,i)=>b.onclick=async()=>{await save6('mood',{text:states6[i]?.[0]||''});location.hash='首页'});return
 }
 if(p==='系列画册')albums6()

 if(p==='水墨河灯')river6()
 if(p==='共绘长卷')scroll6()
 if(p==='艺术星空')stars6()
}
function anchorButton(n){
 if(!n.anchor)return ''
 return '<button data-do="jump">'+(n.anchor==='time'?'▷ '+time(n.pos):'◎ 查看标记')+'</button>　'
}
function detail6(w,stage,v){
 const img=stage.querySelector('.viewport img'),form=$('.talk')
 const row=document.createElement('div');row.className='extras'
 row.innerHTML='<button id="pickPoint">'+(v?'◷ 标记当前时刻':'◎ 局部评论')+'</button><button hidden id="picked"></button>'+(img?'<button id="palette">提取色卡</button><button id="postcard">制作明信片</button>':'')+rec('album').filter(r=>r.ids.includes(w.id)).map(r=>link('画册/'+r.id,'画册 · '+r.text)).join('')
 form.before(row)
 let draft={},armed=false
 const pin=document.createElement('span');pin.className='point6';pin.hidden=true;stage.append(pin)
 let selected
 function point(x,y){
  selected=[+x,+y]
  const rect=img.getBoundingClientRect(),area=stage.getBoundingClientRect()
  const k=Math.min(rect.width/img.naturalWidth,rect.height/img.naturalHeight)
  const wid=img.naturalWidth*k,hei=img.naturalHeight*k
  pin.style.left=rect.left-area.left+rect.width/2+(x/10000-.5)*wid+'px'
  pin.style.top=rect.top-area.top+rect.height/2+(y/10000-.5)*hei+'px'
  pin.hidden=false
 }
 function clear(){
  selected=null;pin.hidden=true;draft={};armed=false;stage.classList.remove('aim')
  row.querySelector('#picked').hidden=true
 }
 const picked=$('#picked')
 picked.onclick=clear
 $('#pickPoint').onclick=()=>{
  clear();picked.hidden=false
  if(v){draft={timed:1,pos:v.currentTime};picked.textContent=time(v.currentTime)+' ×';form.elements.body.focus()}
  else{armed=true;stage.classList.add('aim');picked.textContent='点击图中位置 ×'}
 }
 if(img){
  img.addEventListener('click',e=>{
   if(!armed)return
   const r=img.getBoundingClientRect(),k=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight)
   const px=Math.round(10000*((e.clientX-r.left-r.width/2)/(k*img.naturalWidth)+.5)),py=Math.round(10000*((e.clientY-r.top-r.height/2)/(k*img.naturalHeight)+.5))
   if(![px,py].every(n=>n>=0&&n<=10000))return
   point(px,py);armed=false;stage.classList.remove('aim');draft={px,py};picked.textContent='已标记位置 ×';form.elements.body.focus()
  })
  img.parentNode.onscroll=()=>{if(selected)point(...selected)}
  if(window.ResizeObserver){let ro=new ResizeObserver(()=>{if(selected)point(...selected)});ro.observe(img)}
  $('#palette').onclick=()=>palette6(img)
  $('#postcard').onclick=()=>postcard6(img,w)
 }
 stage.jump=n=>{
  clear()
  if(v)v.currentTime=n.pos
  else{stage.querySelector('.viewport').scrollTo(0,0);$('#scale').click();point(...n.anchor.split(','));picked.hidden=false;picked.textContent='关闭标记 ×'}
  stage.scrollIntoView({block:'center',behavior:'smooth'})
 }
 const track=document.createElement('div')
 if(v){track.className='timeMarks';stage.after(track);v.addEventListener('loadedmetadata',timeline)}
 function timeline(){
  if(!v||!v.duration||!stage.isConnected)return
  const list=notes.filter(n=>n.anchor==='time')
  track.hidden=!list.length
  track.innerHTML=list.map(n=>'<button data-marker="'+n.id+'" style="left:'+Math.min(100,n.pos*100/v.duration)+'%" title="'+esc(time(n.pos)+' '+n.body)+'" aria-label="跳到 '+time(n.pos)+'"></button>').join('')
  track.onclick=e=>{const n=list.find(x=>x.id==e.target.dataset.marker);if(n){stage.jump(n);toast(n.body.slice(0,45))}}
 }
 return {draft:()=>draft,clear,timeline}
}
function palette6(img){
 const c=document.createElement('canvas');c.width=c.height=120
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0,120,120)
 const pixels=ctx.getImageData(0,0,120,120).data
 let colors=[]
 for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>100)colors.push([pixels[i],pixels[i+1],pixels[i+2]])
 if(!colors.length)return toast('没有可提取的颜色')
 let sets=[colors]
 while(sets.length<6){
  let best=-1,axis,range=0
  sets.forEach((s,j)=>[0,1,2].forEach(k=>{let a=s.map(c=>c[k]),r=(Math.max(...a)-Math.min(...a))*Math.sqrt(s.length);if(r>range){range=r;best=j;axis=k}}))
  if(best<0)break
  let s=sets.splice(best,1)[0].sort((a,b)=>a[axis]-b[axis]);sets.push(s.splice(0,Math.floor(s.length/2)),s)
 }
 let hex=sets.map(s=>'#'+[0,1,2].map(k=>Math.round(s.reduce((a,b)=>a+b[k],0)/s.length).toString(16).padStart(2,'0')).join(''))
 const d=modal6('画中取色','<p>点击色块复制 HEX 色值</p><section class="swatches">'+hex.map(h=>'<button><i style="background:'+h+'"></i>'+h+'</button>').join('')+'</section><small></small>')
 d.querySelectorAll('.swatches button').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.textContent);d.querySelector('small').textContent='已复制 '+b.textContent}catch{prompt('复制色值',b.textContent)}})
}
function postcard6(img,w){
 const d=modal6('寄一张明信片','<canvas width="1200" height="880"></canvas><input maxlength="26" placeholder="写一句寄语" value="山水有相逢"><input maxlength="12" aria-label="署名" value="'+esc(data.me)+'"><button class="solid">保存明信片 PNG</button>')
 const c=d.querySelector('canvas'),g=c.getContext('2d'),[line,author]=d.querySelectorAll('input')
 function draw(){
  g.fillStyle='#fff6e2';g.fillRect(0,0,1200,880)
  const k=Math.max(1110/img.naturalWidth,580/img.naturalHeight)
  g.drawImage(img,(img.naturalWidth-1110/k)/2,(img.naturalHeight-580/k)/2,1110/k,580/k,45,45,1110,580)
  g.fillStyle='#203332';g.font='bold 48px KaiTi,serif';g.fillText(line.value,50,726,1090)
  g.font='28px serif';g.fillText('墨屿  /  '+w.title+' · '+w.name,50,817,670)
  g.textAlign='right';g.fillStyle='#963e28';g.fillText(author.value,1140,817,390);g.textAlign='left'
 }
 draw();d.oninput=draw
 d.querySelector('.solid').onclick=()=>{const a=document.createElement('a');a.download=w.title+'-明信片.png';a.href=c.toDataURL();a.click()}
}
const spec6=['stampImage','seal','cut','ink','reverse','scale','corner','sx','sy','angle','alpha']
function stampShelf(box,form){
 box.innerHTML=rec('stamp').map(r=>'<span><button type="button" data-id="'+r.id+'">'+seal(r)+'</button><button type="button" aria-label="移除印章" data-del="'+r.id+'">×</button></span>').join('')||'<small>尚未收藏印章</small>'
 box.onclick=async e=>{
  let b=e.target.closest('button');if(!b)return
  if(b.dataset.del){if(confirm('从印章册移除这枚印章？')){await save6('remove',{record:b.dataset.del});stampShelf(box,form)}return}
  const r=rec('stamp').find(x=>x.id==b.dataset.id)
  const spec=Object.fromEntries(spec6.filter(k=>r[k]!=null).map(k=>[k,r[k]]))
  if(!form){await api('decor',{...spec,skin:data.skin});toast('已设为默认印章');return}
  form.elements.stampImage.value=''
  for(const [k,v] of Object.entries(spec))form.elements[k].value=v
  form.elements.seal.dispatchEvent(new Event('input',{bubbles:true}))
 }
}
function stamp6(form,lab,refresh){
 let proof=lab.querySelector('.proof'),file=form.elements.file
 if(file)file.addEventListener('change',()=>{
  if(proof.dataset.url)URL.revokeObjectURL(proof.dataset.url)
  delete proof.dataset.url;proof.style.removeProperty('background-image')
  let f=file.files[0];if(!f?.type.startsWith('image/'))return
  const url=URL.createObjectURL(f);proof.style.backgroundImage='url('+url+')';proof.style.backgroundSize='100% 100%'
  proof.dataset.url=url
 })
 lab.querySelectorAll('[name=corner]').forEach(b=>b.onclick=()=>{form.elements.sx.value=form.elements.sy.value=101;refresh({target:b})})
 function drag(e){
  let r=proof.getBoundingClientRect()
  for(let [key,val] of [['sx',(e.clientX-r.left)/r.width],['sy',(e.clientY-r.top)/r.height]])form.elements[key].value=Math.max(0,Math.min(100,Math.round(val*100)))
  refresh(e)
 }
 proof.onpointerdown=e=>{proof.setPointerCapture(e.pointerId);drag(e)}
 proof.onpointermove=e=>{if(proof.hasPointerCapture(e.pointerId))drag(e)}
 let shelf=lab.querySelector('.myStamps');stampShelf(shelf,form)
 lab.querySelector('.keepSeal').onclick=async()=>{
  let p=params(form)
  if(!p.seal.trim()&&!p.stampImage)return toast('请先输入印文')
  await save6('stamp',{text:p.seal,...Object.fromEntries(spec6.map(k=>[k,p[k]]))})
  stampShelf(shelf,form)
 }
}
function albums6(){
 page6('系列画册','<button class="solid" id="newBook">＋ 新建画册</button><section class="grid books">'+rec('album').map(a=>{
 const first=work(a.ids[0]);return first?`<a class="card" href="#画册/${a.id}"><div class="frame"><img src="${first.cover}" alt=""><em>${a.ids.length} 件</em></div><h3>${esc(a.text)}</h3>${esc(a.name)}</a>`:''
 }).join('')+'</section>')
 $('#newBook').onclick=()=>editBook()
}
function editBook(book={}){
 let ids=(book.ids||[]).filter(id=>work(id)),source='全部'
 const d=modal6(book.id?'重新编排':'新建画册',`<form novalidate>
 <input name="title" maxlength="35" aria-label="画册名称" placeholder="画册名称" value="${esc(book.text)}">
 <section class="sources91">${['全部','我的作品','收藏','关注','点赞','已选'].map(s=>'<button type="button">'+s+'</button>').join('')}</section>
 <input type="search" placeholder="搜索作品、作者或题材" aria-label="搜索画册内容">
 <section class="pick91"></section>
 <small>按点选顺序排列，首件为封面。再次点击可移除。</small>
 <div class="commit91"><span role="alert"></span><button class="solid">保存画册</button></div></form>`)
 d.classList.add('album91')
 const get=s=>d.querySelector(s),form=get('form'),title=form.elements.namedItem('title'),search=get('[type=search]'),box=get('.pick91'),notice=get('[role=alert]'),save=get('.solid')
 const sources=[...d.querySelectorAll('.sources91 button')]
 function warn(msg){
  notice.textContent=msg
  notice.classList.toggle('warning',!!msg)
  if(!msg)notice.textContent='已选 '+ids.length+' / 100'
  else notice.scrollIntoView({block:'nearest'})
 }
 function draw(){
  const q=search.value.trim().toLowerCase()
  const pool=source==='已选'?ids.map(work).filter(Boolean):data.works
  const list=pool.filter(w=>{
   if(source==='我的作品'&&w.author!==data.uid)return false
   if(source==='收藏'&&!marked('save',w))return false
   if(source==='关注'&&!marked('follow',w)&&!marked('track',w))return false
   if(source==='点赞'&&!marked('like',w))return false
   return [w.title,w.name,w.kind,w.topic].join(' ').toLowerCase().includes(q)
  })
  sources.forEach(b=>b.setAttribute('aria-pressed',b.textContent===source))
  box.innerHTML=list.map(w=>{
   const i=ids.indexOf(w.id)
   return `<button type="button" data-id="${w.id}" aria-pressed="${i>=0}"><img loading="lazy" src="${esc(w.cover)}" alt=""><span>${esc(w.title)}<small>${esc(w.name)} · ${esc(w.kind)}</small></span><b>${i<0?'＋':i+1}</b></button>`
  }).join('')||'<small>暂无匹配作品，试试其他分类或关键词。</small>'
  warn('')
 }
 sources.forEach(b=>b.onclick=()=>{source=b.textContent;box.scrollTop=0;draw()})
 search.oninput=()=>{box.scrollTop=0;draw()}
 title.oninput=()=>warn('')
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  const id=+b.dataset.id,index=ids.indexOf(id)
  if(index>=0)ids.splice(index,1)
  else if(ids.length<100)ids.push(id)
  else return warn('最多选择 100 件作品')
  const y=box.scrollTop;draw();box.scrollTop=y
  box.querySelector('[data-id="'+id+'"]')?.focus({preventScroll:true})
 }
 draw()
 form.onsubmit=async e=>{
  e.preventDefault()
  if(save.disabled)return
  if(!title.value.trim())return warn(ids.length?'请填写画册名称':'请填写画册名称并选择作品')
  if(!ids.length)return warn('请至少选择一件作品')
  save.disabled=true
  try{
   await save6('album',{record:book.id||0,text:title.value.trim(),ids:ids.join(',')})
   if(d.open){d.close();render();toast('画册已保存')}
  }catch(error){warn(error.message||'保存失败，请重试')}
  finally{save.disabled=false}
 }
}
function openAlbum(id){
 const a=rec('album').find(x=>x.id===id)
 if(!a){history.replaceState(null,'','#系列画册');toast('画册不存在或已删除');return albums6()}
 page6(a.text,'<p>'+esc(a.name)+' · '+a.ids.length+' 件作品</p>'+(a.uid===data.uid?'<button id="sortBook">重新编排</button>　<button id="deleteBook">删除画册</button>':'')+'<div class="grid books">'+a.ids.map(work).filter(Boolean).map(card).join('')+'</div>')
 if($('#sortBook')){
 $('#sortBook').onclick=()=>editBook(a)
 $('#deleteBook').onclick=async()=>{if(confirm('删除画册，保留全部原作品？')){await save6('remove',{record:id});location.hash='系列画册'}}
 }
}
function river6(){
 const lights=rec('lamp'),available=lights.filter(x=>x.until<=Date.now()),fav=rec('favorite')
 page6('水墨河灯',`<section class="river"><canvas aria-hidden="true"></canvas><div class="riverTitle">一盏灯，一段心事</div><div class="lanterns"></div><button class="phase" aria-label="切换水景"></button></section>
 <div class="extras"><button class="solid" id="release">放一盏灯</button><button id="random">随机拾取</button><button id="favorites">收藏的灯 · ${fav.length}</button><button id="recheck">刷新河面</button></div>
 <div id="lamps"></div>`)
 renderRiver(available.slice(-14))
 const list=items=>$('#lamps').innerHTML=items.map(x=>x.until>Date.now()?'<p>待开启 · '+new Date(x.until).toLocaleString()+'</p>':'<button data-light="'+x.id+'">'+esc(x.name)+'　'+esc(x.text.slice(0,24)||work(x.work)?.title||'河灯')+'</button>').join('')||'<p>暂时没有河灯</p>'
 list(lights.slice().reverse())
 $('#favorites').onclick=()=>list(available.filter(x=>fav.some(f=>f.ref==x.id)))
 $('#random').onclick=()=>available.length?readLamp(available[Math.floor(Math.random()*available.length)]):toast('河面静静的，来放第一盏灯吧')
 $('#recheck').onclick=async()=>{await api('feed');render()}
 $('.world').onclick=e=>{let b=e.target.closest('[data-light]');if(b)readLamp(available.find(x=>x.id==b.dataset.light))}
 $('#release').onclick=()=>{
 const d=modal6('放一盏灯','<form><textarea name="text" maxlength="240" placeholder="写一段寄语，或附上一件作品"></textarea><select name="work"><option value="0">不附作品</option>'+artOptions(data.works)+'</select><label>开启时间 · 留空即刻可见<input type="datetime-local" name="until"></label><label><input type="checkbox" name="anon" value="1"> 匿名投放（附带作品仍显示作者）</label><button class="solid">放入河中</button></form>')
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();let f=params(e.target);if(!f.text.trim()&&!+f.work)return toast('请填写寄语或选择一件作品');await save6('lamp',{...f,until:Date.parse(f.until)||0});d.close();river6()}
 }
}
function readLamp(x){
 let mark=rec('favorite').find(f=>f.ref==x.id),a=work(x.work)
 const d=modal6(x.name+' 的河灯','<p>'+esc(x.text)+'</p>'+(a?link('w'+x.work,'查看作品 · '+a.title):'')+'<p><button id="favLight">'+(mark?'取消收藏':'收藏河灯')+'</button></p>'+rec('response').filter(r=>r.ref===x.id).map(r=>'<p>'+esc(r.name)+' · '+esc(r.text)+'</p>').join('')+'<form><input name="text" maxlength="240" required placeholder="回复这盏灯"><button class="solid">寄出回复</button></form>')
 if(a)d.querySelector('a').onclick=()=>d.close()
 $('#favLight').onclick=async()=>{await save6(mark?'remove':'favorite',{record:mark?.id||0,ref:x.id});d.close();river6()}
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();await save6('response',{ref:x.id,text:params(e.target).text});d.close();readLamp(x)}
}
function scroll6(year=0){
 const entries=rec('scroll'),years=[...new Set(entries.map(x=>x.year))].sort()
 const joined=entries.filter(x=>!year||x.year===year),byId=joined.map(x=>work(x.work)).filter(Boolean)
 const list=data.works.filter(w=>!year&&w.id<=7&&w.kind==='图片'&&w.url.startsWith('/static/')&&!byId.includes(w)).reverse().concat(byId)
 page6('共绘长卷','<div class="extras"><button id="prevPart">← 上一段</button><button id="nextPart">下一段 →</button><label>缩放 <input id="ratio" type="range" min="50" max="190" value="100"></label><button id="contribute">＋ 续画</button></div><div class="panorama">'+list.map(w=>`<a href="#w${w.id}"><img src="${w.url}" alt=""><span>${esc(w.title)} · ${esc(w.name)}</span></a>`).join('')+'</div><p>拖动长卷，点击画面查看作品。可用自己发布的图片续画。</p>'+joined.filter(x=>x.uid===data.uid&&work(x.work)).map(x=>'<button data-pull="'+x.id+'">撤下《'+esc(work(x.work).title)+'》　</button>').join(''))
 const box=$('.panorama')
 const select=document.createElement('select')
 select.setAttribute('aria-label','长卷年份')
 select.innerHTML='<option value="0">完整长卷</option>'+years.map(y=>'<option '+(year===y?'selected':'')+' value="'+y+'">'+y+' 年共绘</option>').join('')
 $('.world .extras').prepend(select);select.onchange=()=>scroll6(+select.value)
 
 $('#ratio').oninput=e=>box.style.setProperty('--zoom',e.target.value/100)
 for(const [id,s] of [['#prevPart',-1],['#nextPart',1]])$(id).onclick=()=>box.scrollBy({left:s*box.clientWidth*.7,behavior:'smooth'})
 let start=null,moved=false
 box.ondragstart=e=>e.preventDefault()
 box.onpointerdown=e=>{start=[e.clientX,box.scrollLeft];moved=false}
 box.onpointermove=e=>{if(start&&e.buttons){let dx=e.clientX-start[0];if(Math.abs(dx)>5){moved=true;box.setPointerCapture(e.pointerId);box.scrollLeft=start[1]-dx}}}
 box.onpointerup=box.onpointercancel=()=>start=null
 box.onclick=e=>{if(moved)e.preventDefault()}
 box.querySelectorAll('img').forEach(i=>i.draggable=false)
 $('#contribute').onclick=()=>{
 let choices=mine().filter(w=>w.kind==='图片'&&!list.includes(w))
 if(!choices.length){location.hash='投稿';toast('请先投稿一幅新图片');return}
 let d=modal6('为长卷续画','<select>'+artOptions(choices)+'</select><button class="solid">接入画尾</button>')
 d.querySelector('.solid').onclick=async()=>{await save6('scroll',{work:d.querySelector('select').value});d.close();render();$('.panorama').scrollLeft=$('.panorama').scrollWidth}
 }
 document.querySelectorAll('[data-pull]').forEach(b=>b.onclick=async()=>{await save6('remove',{record:b.dataset.pull});render()})
}
function stars6(){
 page6('艺术星空','<div class="extras"><button id="orbit">暂停旋转</button><button id="following">只看关注</button><span>拖动旋转星空 · 点击星星赏画</span></div><div id="stars"><canvas></canvas></div>')
 let sky=$('#stars'),canvas=sky.querySelector('canvas'),ctx=canvas.getContext('2d'),yaw=0,pitch=.1,stop=false,follow=false,start,moved=false
 let topics=[...new Set(data.works.map(w=>w.topic))]
 let stars=data.works.map((w,i)=>{
  const el=document.createElement('a')
  el.href=href(w);el.textContent=w.title;el.title=w.name+' · '+w.title;sky.append(el)
  el.onclick=e=>{if(moved)e.preventDefault()}
  el.onfocus=()=>{stop=true;$('#orbit').textContent='继续旋转'}
  const cluster=topics.indexOf(w.topic),theta=cluster*2.4+i*.17,phi=Math.asin(2*((cluster*.618+i*.07+.24)%1)-1)
  return {w,el,x:Math.cos(theta)*Math.cos(phi),y:Math.sin(phi),z:Math.sin(theta)*Math.cos(phi),size:Math.min(2,1+Math.log1p(w.views+w.likes*4)/6)}
 })
 const particles=Array.from({length:360},()=>[Math.random(),Math.random(),Math.random()])
 function draw(){
  if(!sky.isConnected)return
  let width=sky.clientWidth,h=sky.clientHeight
  if(canvas.width!==width||canvas.height!==h){canvas.width=width;canvas.height=h}
  ctx.clearRect(0,0,width,h);ctx.fillStyle='#eefbff'
  for(let [x,y,r] of particles){ctx.globalAlpha=.2+r*.75;ctx.fillRect((x+yaw*.02+100)%1*width,y*h,1+r,1+r)}
  let groups=new Map()
  for(let s of stars){
   let {w,el,x,y,z,size}=s
   el.hidden=follow&&!marked('follow',w);if(el.hidden)continue
   let X=x*Math.cos(yaw)+z*Math.sin(yaw),Z=z*Math.cos(yaw)-x*Math.sin(yaw)
   let Y=y*Math.cos(pitch)-Z*Math.sin(pitch),D=Z*Math.cos(pitch)+y*Math.sin(pitch)
   let k=3/(3-D),a=width/2+X*k*width*.365,b=h/2+Y*k*h*.39
   el.style.cssText='left:'+Math.max(46,Math.min(width-46,a))+'px;top:'+Math.max(24,Math.min(h-38,b))+'px;opacity:'+Math.min(1,(.65+D*.33)*size)+';z-index:'+Math.round(20+D*18)+';--star:'+Math.round(7*k*size)+'px'
   if(groups.has(w.topic)){
    ctx.beginPath();ctx.moveTo(...groups.get(w.topic));ctx.lineTo(a,b);ctx.strokeStyle='#c1dfff';ctx.globalAlpha=.25;ctx.stroke()
   }
   groups.set(w.topic,[a,b])
  }
  if(!stop&&!start&&!sky.querySelector('a:hover'))yaw+=.002
  requestAnimationFrame(draw)
 }
 sky.onpointerdown=e=>{moved=false;start=[e.clientX,e.clientY,yaw,pitch]}
 sky.onpointermove=e=>{if(start){let dx=e.clientX-start[0],dy=e.clientY-start[1];if(Math.abs(dx)+Math.abs(dy)>5){moved=true;sky.setPointerCapture(e.pointerId);yaw=start[2]+dx*.009;pitch=start[3]+dy*.009}}}
 sky.ondragstart=e=>e.preventDefault()
 sky.onpointerup=sky.onpointercancel=()=>start=null
 $('#orbit').onclick=e=>{stop=!stop;e.target.textContent=stop?'继续旋转':'暂停旋转'}
 $('#following').onclick=e=>{follow=!follow;e.target.textContent=follow?'全部星星':'只看关注';if(follow&&!stars.some(s=>marked('follow',s.w)))toast('还没有关注创作者')}
 draw()
}
