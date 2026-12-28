// Shared page composition. Keep the existing media and form nodes and their state.
let releasePreview=()=>{}
function folio(){
 releasePreview()
 const main=root.querySelector('main'),p=place(),gate=$('.gate')
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(main?.classList.contains('home7'))return
 const tag=(text)=>'<span class="folioTag">'+esc(text)+'</span>'
 const num=n=>String(n).padStart(2,'0')
 const make=(name,html)=>{
  const el=document.createElement('div')
  el.className=name;el.innerHTML=html;return el
 }
 const heading=$('.heading'),title=heading?.querySelector('h2')
 const stamp=(h,text)=>{
  if(!h)return
  h.classList.add('flowTitle')
  h.insertAdjacentHTML('beforebegin',tag(text))
 }
 if(gate){
  gate.prepend(make('welcome9','<div class="flowTitle">墨屿</div>'+tag('MOYU　/　INK GALLERY')))
 }else if(main?.matches('.interests')){
  stamp(main.querySelector('h2'),'初见　/　PREFERENCES')
 }else if(main?.matches('.detail')){
  const w=work(p.slice(1)),gallery=data.works.filter(a=>a.kind===w.kind&&(a.id===w.id||!marked('hide',a)))
  const i=gallery.findIndex(a=>a.id===w.id)
  const nav9=make('flip9',gallery.length>1?'<a href="'+href(gallery[(i+gallery.length-1)%gallery.length])+'">← 上一件</a><span>'+num(i+1)+' / '+num(gallery.length)+'</span><a href="'+href(gallery[(i+1)%gallery.length])+'">下一件 →</a>':'')
  const desk=make('desk9','<div></div><div></div>')
  $('.stage').before(desk)
  desk.firstChild.append($('.stage'),$('.tools'))
  desk.lastChild.append($('.wall7'),$('#actions'),nav9)
  stamp($('.wall7 h2'),'作品档案　/　'+w.kind)
  desk.after(make('discussion9','作品评论'))
 }else if($('.upload')){
  const form=$('form'),post=p==='投稿'
  main.classList.add('atelier')
  const aside=make('preview9','<div class="draft9"></div><div>'+tag(post?'发布预览　/　PREVIEW':'个人空间　/　PROFILE')+'<h2 class="flowTitle"></h2></div>')
  main.prepend(aside)
  const field=form.elements[post?'title':'nick'],file=form.elements[post?'file':'picture']
  const caption=()=>aside.querySelector('h2').textContent=field.value.trim()||(post?'未题名':data.me)
  field.addEventListener('input',caption);caption()
  const mount=aside.firstChild
  function preview(type,url,owned=false){
   releasePreview()
   const media=document.createElement(type)
   if(type==='img')media.alt=''
   else {media.controls=true;media.preload='metadata';media.playsInline=true}
   media.src=url;mount.replaceChildren(media)
   releasePreview=()=>{if(owned)URL.revokeObjectURL(url);releasePreview=()=>{}}
  }
  if(!post&&data.avatar)preview('img',data.avatar)
  if(post)bindMedia103(form,mount)
  else file.addEventListener('change',()=>{
   const f=file.files[0]
   if(!f){releasePreview();mount.replaceChildren();if(!post&&data.avatar)preview('img',data.avatar);return}
   preview(f.type.startsWith('audio/')?'audio':f.type.startsWith('video/')?'video':'img',URL.createObjectURL(f),true)
  })
  form.querySelectorAll('[name=preset]').forEach(el=>el.addEventListener('change',()=>preview('img',el.value)))
 }else if($('.banner')){
  main.classList.add('space9')
  stamp($('.banner h2'),'创作者　/　PROFILE')
  title?.classList.add('flowTitle')
  if(p==='关注创作者')main.querySelectorAll('.grid>a').forEach(a=>a.classList.add('creator9'))
 }else if(main?.matches('.world')){
  const i=pages6.indexOf(p)
  const rail=main.querySelector('.portals')
  rail.querySelectorAll('a').forEach((a,j)=>{
   a.querySelector('svg')?.remove()
   a.insertAdjacentHTML('afterbegin','<span>'+num(j+1)+'</span>')
   a.style.setProperty('--panel','url(/static/'+[5,4,3,1,6][j]+'.jpg)')
  })
  title?.classList.add('flowTitle')
  heading?.insertAdjacentHTML('afterbegin',tag(i<0?'雅集':num(i+1)+' / 05'))
 }else if(main&&heading){
  const isSearch=main.matches('.results'),idx=nav.indexOf(p)
  const images=[0,3,6,1,2,4],labels=['','TRENDING','FOLLOWING','IMAGES','FILM','AUDIO']
  main.classList.add('browse9')
  const cover=make('cover9','<div>'+tag(isSearch?'检索　/　SEARCH':num(idx)+'　/　'+(labels[idx]||'GALLERY'))+'</div>')
  cover.style.setProperty('--panel','url(/static/'+(images[idx]??0)+'.jpg)')
  heading.before(cover)
  title.classList.add('flowTitle')
  cover.firstChild.append(title)
  if(isSearch){$('.filters').append($('#total'));heading.remove()}
  else{
   const grid=main.querySelector('.grid'),cards=[...grid.querySelectorAll('.card')]
   const controls=make('sort9',tag(cards.length+' 件作品'))
   if(cards.length){
    controls.insertAdjacentHTML('beforeend','<select aria-label="排序方式"><option value="">默认排序</option><option value="views">最多浏览</option><option value="likes">最多点赞</option><option value="id">最新发布</option></select>')
    const records=new Map(data.works.map(w=>[href(w),w]))
    controls.querySelector('select').onchange=e=>{
     const k=e.target.value,items=cards.slice()
     if(k)items.sort((a,b)=>records.get(b.hash)[k]-records.get(a.hash)[k])
     grid.append(...items)
    }
    const pick=make('pick9','<button>随机欣赏 '+icon7('arrow')+'</button>')
    pick.firstChild.onclick=()=>{location.hash=cards[Math.floor(Math.random()*cards.length)].hash}
    cover.append(pick)
   }else{
    grid.innerHTML=p==='关注'?'<p>关注喜欢的作者或作品后，就能在这里看到更新。 <a href="#热门">浏览热门 ↗</a></p>':'<p>暂无作品。 <a href="#投稿">发布作品 ↗</a></p>'
   }
   heading.prepend(controls)
  }
 }
 compose10(main,p,make)
 if(!quiet){
  root.insertAdjacentHTML('beforeend','<svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="water9" x="-25%" y="-25%" width="150%" height="150%"><feTurbulence baseFrequency=".007 .025" numOctaves="2" result="ink"/><feDisplacementMap in="SourceGraphic" in2="ink" scale="0" xChannelSelector="R" yChannelSelector="G"><animate attributeName="scale" values="0;32;0" dur=".95s" begin="indefinite"/></feDisplacementMap></filter></svg>')
  root.querySelectorAll('.flowTitle').forEach(h=>h.onpointerenter=()=>$('#water9 animate')?.beginElement?.())
 }
 if(main&&!main.matches('.interests')){
  const foot=make('colophon9','<a href="#首页" class="flowTitle">墨屿</a><a href="#热门">热门</a><a href="#投稿">投稿</a><button>回到顶部 ↑</button>')
  foot.querySelector('button').onclick=()=>window.scrollTo({top:0,behavior:quiet?'instant':'smooth'})
  main.after(foot)
 }
}

// Inner exhibitions — leave homepage and existing event targets intact.
function compose10(main,p,make){
 const banner=$('.banner'),cover=$('.cover9'),heading=$('.heading')
 const cards=[...(main?.querySelectorAll('.grid>.card,.grid>div>.card')||[])]
 const works=cards.map(a=>work(a.hash.slice(2))).filter(Boolean)
 function ribbon(items,active,select){
  const rail=make('ribbon10','')
  items.forEach(w=>{
   const el=document.createElement(select?'button':'a')
   if(select)el.onclick=()=>select(w)
   else el.href=href(w)
   el.title=w.title
   el.setAttribute('aria-label',w.title)
   el.setAttribute('aria-current',String(w===active))
   const img=new Image();img.src=w.cover;img.alt='';img.loading='lazy'
   el.append(img);rail.append(el)
  })
  return rail
 }
 if(cover&&works.length){
  const items=works.filter(w=>!marked('hide',w)).slice(0,6)
  if(items.length){
   cover.classList.add('feature10')
   const panel=make('piece10','<a><img alt=""></a>')
   const info=make('label10','<a class="flowTitle"></a><span></span><p></p><a class="visit10"></a>')
   const pick=cover.querySelector('.pick9')
   cover.firstChild.append(info)
   if(pick)info.append(pick)
   cover.append(panel)
   const rail=ribbon(items,items[0],show)
   if(items.length>1)panel.append(rail)
   function show(w){
    panel.firstChild.href=info.firstChild.href=info.querySelector('.visit10').href=href(w)
    panel.querySelector('img').src=w.cover
    panel.querySelector('img').alt=w.title
    info.firstChild.textContent=w.title
    info.querySelector('span').textContent=w.name+'　/　'+(w.topic||w.kind)
    info.querySelector('p').textContent=w.descr
    info.querySelector('.visit10').textContent=({图片:'入画欣赏',视频:'播放视频',音频:'聆听作品'})[w.kind]||'查看作品'
    Array.from(rail.children).forEach((b,i)=>b.setAttribute('aria-current',String(items[i]===w)))
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
     panel.querySelector('img').animate([{opacity:.6,transform:'scale(1.04)'},{opacity:1,transform:'none'}],{duration:640,easing:'ease-out'})
   }
   show(items[0])
  }
 }
 if(main?.matches('.results')){
  const topics=make('topics10','<span>按题材找</span>')
  data.categories.slice(0,6).forEach(t=>{
   const a=document.createElement('a');a.textContent=t;a.href='#搜索/'+encodeURIComponent(t);topics.append(a)
  })
  cover.append(topics)
 }
 if(main?.matches('.detail')){
  const w=work(p.slice(1))
  const peers=data.works.filter(v=>v.kind===w.kind&&!marked('hide',v)&&v.id!==w.id)
  if(peers.length){
   const strip=make('more10','<span>同类作品</span>')
   strip.append(ribbon(peers.slice(0,12),null))
   $('.flip9').after(strip)
  }
 }
 if(banner){
  const author=p.startsWith('作者/')?p.slice(3):data.uid
  const own=data.works.filter(w=>w.author==author)
  const sum=key=>own.reduce((n,w)=>n+(+w[key]||0),0)
  banner.children[1].append(make('stats10','<span>'+own.length+' 件作品</span><span>'+sum('views')+' 次浏览与播放</span><span>'+sum('likes')+' 次获赞</span>'))
  if(works.length===cards.length&&works.length&&heading){
   const find=make('find10','<input type="search" placeholder="筛选作品或作者" aria-label="筛选作品或作者"><span aria-live="polite"></span>')
   heading.append(find)
   find.firstChild.oninput=()=>{
    const q=find.firstChild.value.trim().toLowerCase()
    let count=0
    works.forEach((w,i)=>{
     const item=cards[i].parentElement.matches('.grid')?cards[i]:cards[i].parentElement;item.hidden=![w.title,w.topic,w.name].join(' ').toLowerCase().includes(q)
     if(!item.hidden)count++
    })
    find.lastChild.textContent=q?count+' 件':''
   }
  }
 }
 if(main?.matches('.atelier')){
  const form=main.querySelector('form')
  for(const [k,label] of Object.entries({title:'作品名称',descr:'创作故事',nick:'显示昵称',bio:'个人简介'})){
   const field=form.elements[k];if(!field)continue
   const meter=make('count10','<label for="field10'+k+'">'+label+'</label><span></span>')
   field.id='field10'+k;field.before(meter)
   const count=()=>meter.lastChild.textContent=field.value.length+' / '+field.maxLength
   field.addEventListener('input',count);count()
  }
  const file=form.elements.file
  if(file){
   const drop=make('drop10','<button type="button">选择或拖入作品</button>')
   $('.draft9').after(drop)
   drop.firstChild.onclick=()=>file.click()
   file.addEventListener('change',()=>drop.firstChild.textContent=file.files[0]?.name||'选择或拖入'+form.elements.kind.value)
   const area=$('.preview9')
   area.ondragover=e=>{e.preventDefault();area.classList.add('over10')}
   area.ondragleave=()=>area.classList.remove('over10')
   area.ondrop=e=>{
    e.preventDefault();area.classList.remove('over10')
    const files=e.dataTransfer.files
    if(files.length!==1||!file.accept.split(',').some(x=>files[0].name.toLowerCase().endsWith(x)))return toast('请拖入一个'+form.elements.kind.value+'文件')
    file.files=files;file.dispatchEvent(new Event('change',{bubbles:true}))
   }
  }
 }
 if(main?.matches('.world')){
  const page=pages6.indexOf(p)
  if(page>=0)heading.querySelector('.folioTag').textContent=['心境','寄语','典藏','共创','探索'][page]+'　/　'+['MOOD','LANTERNS','ALBUMS','SCROLL','STARS'][page]
 }
}

const formats103={图片:'.jpg,.jpeg,.png,.gif,.webp',视频:'.mp4,.webm',音频:'.mp3,.m4a,.wav,.ogg,.flac'}
function kind103(f){
 if(!f)return ''
 const suffix='.'+f.name.split('.').pop().toLowerCase()
 return Object.keys(formats103).find(k=>formats103[k].split(',').includes(suffix))||''
}
function couple103(audio,film){
 film.muted=true;film.loop=true;film.playsInline=true
 function align(){
  if(!Number.isFinite(film.duration)||!film.duration)return
  film.currentTime=audio.currentTime%film.duration
  film.playbackRate=audio.playbackRate
 }
 function start(){align();film.play().catch(()=>{})}
 film.addEventListener('loadedmetadata',()=>{if(!audio.paused)start();else align()})
 audio.addEventListener('playing',start)
 for(const event of ['waiting','ended','pause'])audio.addEventListener(event,()=>film.pause())
 for(const event of ['seeked','ratechange'])audio.addEventListener(event,align)
}
function upload103(){
 return '<fieldset class="media103"><legend>作品类型</legend>'+Object.keys(formats103).map((k,i)=>'<label><input type="radio" name="kind" value="'+k+'" '+(!i?'checked':'')+'><span>'+icon7(['gallery','play','music'][i]) +k+'</span></label>').join('')+'</fieldset>'+
 '<label class="source103"><b id="fileTitle">上传图片</b><input name="file" type="file" required><small id="fileTypes"></small></label>'+
 '<div class="source103" id="companion" hidden><label for="visual103"><b>音频配画</b>　选填</label><input id="visual103" type="file" name="visual" accept="'+formats103.图片+','+formats103.视频+'"><small>可选一张图片或一段视频。视频静音循环播放。</small><button type="button" hidden id="clear103">移除配画</button></div><small>单次投稿合计上限 256 MB</small>'
}
function bindMedia103(form,mount){
 const {file,kind,visual}=form.elements,clear=$('#clear103')
 const title=$('#fileTitle'),types=$('#fileTypes'),group=$('#companion')
 function update(){
  const primary=file.files[0],extra=visual.files[0]
  clear.hidden=!extra
  releasePreview();mount.replaceChildren()
  const urls=[]
  function add(f,tag){
   const el=document.createElement(tag)
   el.src=URL.createObjectURL(f);urls.push(el.src)
   if(tag==='img')el.alt='配图预览'
   else{el.playsInline=true;el.preload='metadata';el.controls=true}
   mount.append(el)
   return el
  }
  releasePreview=()=>{urls.forEach(u=>URL.revokeObjectURL(u));releasePreview=()=>{}}
  const audio=kind.value==='音频'
  mount.classList.toggle('sound103',audio)
  let film
  if(audio&&extra){
   if(kind103(extra)==='视频'){
    film=add(extra,'video');film.controls=false;film.muted=true
   }else add(extra,'img')
  }
  if(primary){
   const el=add(primary,audio?'audio':kind.value==='视频'?'video':'img')
   if(film)couple103(el,film)
  }
 }
 function reset(){
  file.value=visual.value=''
  file.accept=formats103[kind.value]
  title.textContent='上传'+kind.value
  types.textContent=file.accept.replaceAll('.','').split(',').join(' / ').toUpperCase()
  group.hidden=visual.disabled=kind.value!=='音频'
  const b=$('.drop10 button');if(b)b.textContent='选择或拖入'+kind.value
  file.dispatchEvent(new Event('change',{bubbles:true}))
 }
 form.querySelectorAll('[name=kind]').forEach(r=>r.onchange=reset)
 for(const field of [file,visual])field.addEventListener('change',()=>{
  const f=field.files[0]
  if(f&&!(field===file?kind103(f)===kind.value:['图片','视频'].includes(kind103(f)))){
   field.value='';toast(field===file?'请上传'+kind.value+'文件':'配画仅支持图片或视频')
  }
  update()
 })
 clear.onclick=()=>{visual.value='';update()}
 reset()
}
async function validate103(body){
 const file=body.get('file'),visual=body.get('visual'),kind=body.get('kind')
 if(!file?.size||kind103(file)!==kind)throw Error('请上传有效的'+kind+'文件')
 if(visual?.name&&(!visual.size||kind!=='音频'||!['图片','视频'].includes(kind103(visual))))throw Error('配画仅支持图片或视频')
 if(file.size+(visual?.size||0)>256*1024**2)throw Error('投稿文件合计超过 256 MB')
}
