const $=s=>document.querySelector(s),root=$('#root'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let data,slide=0,tick,poll,toastTimer,notes=[],playing,danOn=false
const logo='<a class="logo" href="#首页">墨屿<b>雅集</b></a>',nav=['首页','热门','关注','图片','视频','音频'],tabs=['我的作品','收藏','关注创作者','关注作品','浏览历史','创作中心','数据中心','消息','丹青足迹','空间装扮','印章册','系列画册']
const link=(x,label=x)=>'<a href="#'+encodeURIComponent(x)+'" class="'+(place()==x?'active':'')+'">'+esc(label)+'</a>'
function place(){
 try{return decodeURIComponent(location.hash.slice(1))||'首页'}
 catch{history.replaceState(null,'',location.pathname+'#首页');return '首页'}
}
function toast(s){
 const open=document.querySelector('dialog[open]')
 if(open){
  let hint=open.querySelector('.dialogTip')
  if(!hint){hint=document.createElement('div');hint.className='dialogTip';hint.setAttribute('role','alert');open.prepend(hint)}
  hint.textContent=s;clearTimeout(hint.hideTimer);hint.hideTimer=setTimeout(()=>hint.remove(),3500);return
 }
 $('#tip').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#tip').textContent='',2600)}
let requestQueue=Promise.resolve()
function api(op,obj={},keepalive=false){
 const send=()=>requestArt(op,obj,keepalive)
 if(['seen','unread','people','authorInfo','notes','view','progress'].includes(op))return send()
 const pending=requestQueue.then(send)
 requestQueue=pending.catch(()=>{})
 return pending
}
async function requestArt(op,obj,keepalive){
 const before=data?.uid
 let body=obj
 if(!(obj instanceof FormData)){body=new FormData;for(let k in obj)body.append(k,obj[k])}
 let r=await fetch('/api/'+op,{method:'POST',headers:{'X-Art':1},body,keepalive})
 if(r.status==401){
  if(data?.uid===before){data=null;playing=null;auth()}
  throw Error('请先登录')
 }
 if(!r.ok)throw Error(r.status===404?'内容已不存在，请刷新后重试':r.status==413?'文件超过 256 MB':['edit','upload'].includes(op)?'请检查文件格式、作品名称和印章':'操作失败，请重试')
 let res=await r.json()
 if(res.error)throw Error(res.error)
 if(res.works)data=res
 return res
}
window.onunhandledrejection=e=>{if(e.reason.message!='请先登录')toast(e.reason.message)}
let navigation=0
function paint(html){
 navigation++
 for(const modal of document.querySelectorAll('dialog[open]'))modal.close()
 for(const proof of root.querySelectorAll('.proof[data-url]'))URL.revokeObjectURL(proof.dataset.url)
 root.querySelectorAll('video,audio').forEach(media=>media.pause())
 clearTimeout(streamTimer);clearInterval(tick);clearInterval(poll);root.innerHTML=html;folio();ink()
 window.scrollTo(0,0)
 root.className='fx'+Math.floor(Math.random()*3)
 root.animate([{opacity:.15,filter:'blur(9px)'},{opacity:1,filter:'blur(0px)'}],{duration:500})
}
function welcomeProfile(){
 paint(`<section class="gate"><div class="paper">${logo}<h1>初遇墨屿</h1><p>选择头像与昵称，或跳过使用数字昵称 <b>${esc(data.me)}</b>。</p><form>${fields()}<button class="solid">保存并继续　→</button><button type="button" id="skipProfile">跳过</button></form></div></section>`)
 bindFaces()
 $('#skipProfile').onclick=interests
 $('form').onsubmit=async e=>{
  e.preventDefault()
  await api('profile',new FormData(e.target))
  interests()
 }
}
function shareWork(w,filename){
 const panel=document.createElement('dialog')
 panel.className='shareBox'
 const temporary=w.url.startsWith('blob:')
 const local=['localhost','127.0.0.1','::1','[::1]'].includes(location.hostname)
 const url=location.origin+location.pathname+'#w'+w.id
 const title='《'+w.title+'》 · '+w.name
 const native=typeof navigator.share==='function'
 panel.innerHTML=`<div><b>转发作品</b><button aria-label="关闭" class="dismiss">×</button></div>
 <p>${esc(title)}</p>
 <button class="solid sendFile">分享原文件</button>
 <a class="download" href="${esc(w.url)}" download="${esc(filename)}">保存${w.kind}到设备</a>
 ${temporary?'':`<div class="linkRow">${native?'<button class="sendLink">系统分享链接</button>':''}<button class="copyLink">复制作品链接</button></div>`}
 <small>${temporary?'临时投稿仅在当前页面可用。':local?'本机链接仅能在这台设备上打开。':'作品链接需有站点访问权限才能打开。'}给微信、QQ 等应用中的好友发送作品，建议分享原文件。</small>
 <p role="status"></p>`
 document.body.append(panel)
 const find=s=>panel.querySelector(s),hint=find('[role=status]'),fileButton=find('.sendFile')
 const controller=new AbortController()
 panel.onclose=()=>{controller.abort();panel.remove()}
 find('.dismiss').onclick=()=>panel.close()
 panel.onclick=e=>{if(e.target===panel&&e.target.getBoundingClientRect().top>e.clientY)panel.close()}
 panel.showModal()
 function fallback(){
  fileButton.hidden=true
  find('.download').classList.add('solid')
  hint.textContent='当前设备无法直接分享文件。请保存后，在微信、QQ 或其他应用中发送。'
 }
 async function send(payload){
  try{await navigator.share(payload);panel.close()}
  catch(e){if(e.name!=='AbortError')hint.textContent='未能打开系统分享，请保存文件后发送。'}
 }
 if(!temporary){
  if(native)find('.sendLink').onclick=()=>send({title,text:title,url})
  find('.copyLink').onclick=async()=>{
   try{await navigator.clipboard.writeText(title+' '+url);hint.textContent='链接已复制，可粘贴到聊天窗口。'}
   catch{prompt('复制作品链接',url)}
  }
 }
 if(!native||!navigator.canShare)return fallback()
 fileButton.disabled=true;fileButton.textContent='正在准备文件…'
 fetch(w.url,{signal:controller.signal}).then(async r=>{
  if(!r.ok)throw Error()
  const blob=await r.blob()
  const file=new File([blob],filename.replace(/[\\/]/g,'_'),{type:blob.type})
  const payload={files:[file]}
  if(!navigator.canShare(payload))return fallback()
  fileButton.disabled=false;fileButton.textContent='分享原文件到其他应用'
  fileButton.onclick=()=>send(payload)
  hint.textContent='在系统面板选择微信、QQ、邮件等已支持的应用。'
 }).catch(()=>{if(panel.isConnected)fallback()})
}

function auth(reg=false){
 paint(`<section class="gate"><div class="paper">${logo}<small>东 方 艺 术 空 间</small>
 <h1>${reg?'初遇墨屿':'山水有相逢'}</h1>
 <div class="row"><button id="in" class="${reg?'':'active'}">登录</button><button id="up" class="${reg?'active':''}">注册</button></div>
 <form><input name="name" autocomplete="username" placeholder="用户名 · 2 至 20 字" minlength="2" maxlength="20" required><input type="password" name="pw" minlength="8" maxlength="128" autocomplete="${reg?'new':'current'}-password" placeholder="密码 · 至少 8 位" required>
 <button class="solid">${reg?'注册账号':'登录墨屿'}　→</button></form></div></section>`)
 $('#in').onclick=()=>auth();$('#up').onclick=()=>auth(true)
 $('form').onsubmit=async e=>{e.preventDefault()
 const f=e.target,b=f.querySelector('.solid');if(b.disabled)return
 b.disabled=true
 try{await api(reg?'register':'login',new FormData(f));if(reg)welcomeProfile();else render()}finally{b.disabled=false}}
}
function header(){return masthead()}
const marked=(k,w)=>data.marks.some(m=>m.k==k&&m.w==(k=='follow'?w.author:w.id))
const work=id=>data.works.find(w=>w.id==id)
const href=w=>'#w'+w.id
function matches(q){
 const chars=[...new Set(q.toLowerCase().replace(/\s/g,''))]
 return data.works.map(w=>[w,chars.reduce((n,c)=>n+(w.title.toLowerCase().includes(c)?4:w.name.toLowerCase().includes(c)?2:(w.descr+(w.topic||"")+w.kind).toLowerCase().includes(c)?1:0),0)+(w.title.toLowerCase().includes(q.toLowerCase())?10:0)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
}
function bind(){
 bind5()
 $('#menu').onclick=()=>{let open=$('header').classList.toggle('toggle');$('#menu').innerHTML=icon7(open?'close':'menu')}
 let s=$('.search input')
 s.oninput=s.onfocus=()=>$('#suggest').innerHTML=s.value.trim()?matches(s.value.trim()).slice(0,6).map(w=>link('搜索/'+s.value.trim(),w.title+' · '+w.name)).join('')||link('搜索/'+s.value.trim(),'搜索作品及用户'):''
 s.onkeydown=e=>{if(!e.isComposing&&e.key=='Enter'&&s.value.trim()){location.hash=encodeURIComponent('搜索/'+s.value.trim());s.blur()}}
 bindPreviews()
}
function bindPreviews(){
 document.querySelectorAll('.card video').forEach(v=>{
 let timer
 v.parentElement.onmouseenter=()=>timer=setTimeout(()=>{if(v.isConnected&&v.parentElement.matches(':hover'))v.play().catch(()=>{})},1000)
 v.parentElement.onmouseleave=()=>{clearTimeout(timer);v.pause();v.currentTime=0}
 })
}
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function card(w){
 return `<a class="card" href="${href(w)}"><div class="frame">${w.kind=='视频'?`<video muted playsinline loop preload="metadata" src="${w.url}" ${w.url.startsWith('/static')?'poster="'+w.cover+'"':''}></video>`:`<img src="${w.cover}" alt="">`}${w.kind!='图片'?'<em>'+(w.kind=='视频'?'▷ ':'♫ ')+w.kind+'</em>':''}
 ${w.stamped?seal(w):""}${w.dur?'<progress max="'+w.dur+'" value="'+w.pos+'"></progress>':''}</div>
 <div class="caption7"><h3>${w.featured?"荐 · ":""}${esc(w.title)}</h3><p>${esc(w.descr)}</p><small><span class="by7">${w.avatar?portrait(w.avatar,w.name):''}${esc(w.name)}</span> <span class="figures7">${icon7(w.kind==='图片'?'eye':'play')}${w.views} ${icon7('like')}${w.likes}</span></small>${w.dur?'<small>已观看 '+time(w.pos)+' / '+time(w.dur)+'</small>':''}</div></a>`
}
function render(){
 if(!data)return auth()
 if(data.first||place()=='兴趣设置')return interests()
 if(place()=='编辑资料')return editProfile()
 if(place()==='私人庭院'||place().startsWith('庭院/')){history.replaceState(null,'','#首页')}
 const p=place(),all=data.works,hot=[...all].sort((a,b)=>(b.likes*4+b.views+b.saves*3)-(a.likes*4+a.views+a.saves*3)||a.id-b.id)
 document.documentElement.style.setProperty('--mood',p==='首页'&&feeling()?'#'+feeling()[2]:'transparent')
 if(p==='游艺阁'||p.startsWith('游艺阁/'))return hall105(p.split('/')[1])
 if(pages6.includes(p)||p==='印章册'||p.startsWith('画册/'))return world6(p)
 if(/^w\d+$/.test(p)){
  const target=work(p.slice(1))
  if(target)return detail(target)
  paint(header()+'<main><h2>作品已下架或不存在</h2>'+link('首页','返回首页')+'</main>');bind();return
 }
 let list=all,top='',title=p,space=tabs.includes(p)
 if(p=='首页'){top='<section id="hero"></section>'+portals();title=feeling()?feeling()[0]+' · 为你推荐':'为你推荐';list=moodSort(picks())}
 if(p=='热门')list=hot
 if(nav.slice(3).includes(p))list=all.filter(w=>w.kind==p)
 if(p=='关注')list=all.filter(w=>marked('follow',w)||marked('track',w))
 if(p.startsWith('搜索/'))return searchPage(p.slice(3))
 if(p.startsWith('作者/')){list=all.filter(w=>w.author==p.slice(3));list.sort((a,b)=>b.featured-a.featured);if(!list.length)return emptyCreator104(p)
 top=faceBanner(list[0],false);title=(list[0]?.name||'作者')+' 的作品'}
 if(space){
 top=menu5()
 if(p==='收藏')return savedPage(top)
 if(tabs.indexOf(p)>=5)return dashboard(p,top)
 list=all.filter(w=>[w.author==data.uid,marked('save',w),marked('follow',w),marked('track',w),w.stamp][tabs.indexOf(p)])
 if(p=='我的作品')list.sort((a,b)=>b.featured-a.featured)
 if(p=='浏览历史')list.sort((a,b)=>b.stamp-a.stamp)
 if(p=='关注创作者')list=data.creators||[...new Map(list.map(w=>[w.author,w])).values()]
 }
 const showcase=['首页','图片','热门','关注','视频','音频'].includes(p)
 let content=`<div class="heading"><h2>${esc(title)}</h2>${showcase?switch7(p):''}</div><div class="grid ${showcase?'exhibit7':''}">${list.map(w=>p=='关注创作者'?link('作者/'+w.author,w.name+' 的作品 →'):card(w)).join('')||'<p>这里还没有作品。</p>'}</div>`
 if(p=='投稿')content=`<form class="upload"><h2>发布作品</h2>${upload103()}<div class="step7">作品资料</div><input name="title" required maxlength="60" placeholder="作品名称"><textarea name="descr" placeholder="说说创作背后的故事…" maxlength="500"></textarea><select name="topic" aria-label="作品分类"><option value="">选择作品题材</option>${data.categories.slice(0,6).map(t=>'<option>'+t+'</option>').join('')}</select>${stampForm({})}<button class="solid">发布作品</button></form>`
 paint(header()+'<main class="'+(p==='首页'?'home7':'')+'">'+top+content+'</main>');bind()
 if(p.startsWith('作者/'))addFollow104(list[0])
 if($('.exhibit7'))layout7()
 if($('#gallery')){$('#gallery').onclick=()=>gallery()}
 if($('#hero')){
 const seen=new Set();carousel(moodSort(hot).filter(w=>w.kind=='图片'&&!marked('hide',w)&&!seen.has(w.cover)&&seen.add(w.cover)).slice(0,6))

 }
 if(space)$('#out').onclick=async()=>{await api('logout');data=null;history.replaceState(null,'','/');auth()}
 if(p=='投稿')bindStamp($('form'))
 if(p=='投稿')$('form').onsubmit=async e=>{e.preventDefault();let b=$('form .solid');b.disabled=true;try{const body=new FormData(e.target);await validate103(body);await api('upload',body);location.hash='我的作品';toast('作品已发布')}finally{b.disabled=false}}
}
function save(){
 if(!playing)return
 let {v,w}=playing
 if(!playing.ready||!Number.isFinite(v.duration)||v.duration<=0)return
 w.pos=v.currentTime;w.dur=v.duration
 return api('progress',{w:w.id,source:w.url,pos:w.pos,dur:w.dur},true).catch(e=>{if(e.message!=='请先登录')toast('进度保存失败，请检查网络')})
}
let streamTimer
const metric=w=>w.kind==='图片'?'浏览':'播放'
function searchPage(q){
 paint(header()+`<main class="results"><div class="heading"><h2>“${esc(q)}” 的搜索结果</h2><small id="total"></small></div><div class="tabs filters">${['综合','视频','图片','用户','音频'].map(x=>'<button>'+x+'</button>').join('')}</div><div class="grid" id="hits"></div></main>`)
 const box=$('#hits'),list=matches(q),buttons=[...document.querySelectorAll('.filters button')]
 let mode
 async function choose(b){
  buttons.forEach(x=>x.classList.toggle('active',x===b))
  mode=b.textContent
  if(mode==='用户'){
   const {people}=await api('people',{q})
   if(!box.isConnected||mode!=='用户')return
   $('#total').textContent=people.length+' 位用户'
   box.innerHTML=people.map(a=>`<a class="person" href="#作者/${a.id}"><span class="avatar">${portrait(a.avatar,a.name)}</span><div><b>${esc(a.name)}</b><small>${a.total} 件作品</small></div></a>`).join('')||'<p>未找到相关用户</p>'
  }else{
   const shown=list.filter(w=>mode==='综合'||w.kind===mode)
   $('#total').textContent=shown.length+' 件作品'
   box.innerHTML=shown.map(card).join('')||'<p>暂无相关作品</p>'
   bindPreviews()
  }
 }
 buttons.forEach(b=>b.onclick=()=>choose(b))
 bind();choose(buttons[0]);$('.search input').value=q
 $('#suggest').onclick=()=>{$('.search input').blur();choose(buttons[0])}
}
async function detail(w){
 const video=w.kind=='视频',audio=w.kind=='音频',id=w.id
 const isImage=!video&&!audio
 const ext=w.url.split('.').pop().split('?')[0]
 const filename=w.title+(w.url.startsWith('blob:')?(w.suffix||''):'.'+ext)
 paint(header()+`<main class="detail"><div class="catalog7"><a href="#首页">墨屿</a>　/　${link(w.kind)}　/　${esc(w.topic||w.kind)}<span>NO. ${String(w.id).padStart(4,'0')}</span></div><div class="stage">${video?'<video controls playsinline src="'+w.url+'"></video>':audio&&w.backdrop?'<video class="film103" muted loop playsinline preload="metadata" poster="'+w.cover+'" src="'+w.backdrop+'"></video>':'<div class="viewport"><img src="'+w.cover+'" alt="'+esc(w.title)+'"></div>'}${w.stamped?seal(w):""}<div id="sky"></div>${audio?'<audio controls src="'+w.url+'"></audio>':''}</div>
 <div class="tools">${isImage?"<button id=immersive>⛶ 画廊</button>":""}<label class="switch"><input type="checkbox" role="switch" id="bullet"><span></span>弹幕</label>
 ${isImage?'<button id="smaller" aria-label="缩小">−</button><button id="scale" title="恢复原始比例">100%</button><button id="larger" aria-label="放大">＋</button>':'<label>倍速 <select id="speed">'+[0.5,0.75,1,1.25,1.5,1.75,2,3].map(x=>'<option '+(x===1?'selected':'')+' value="'+x+'">'+x+'×</option>').join('')+'</select></label>'}
 <a download="${esc(filename)}" href="${w.url}">↓ 下载${w.kind}</a></div>
 <section class="wall7"><h2>${esc(w.title)}</h2>${link('作者/'+w.author,w.name)}　<small>${metric(w)} <span id="count">${w.views}</span></small><p>${esc(w.descr)}</p></section>
 <div class="tabs" id="actions"></div><button id="reply" hidden></button><form class="talk"><input name="body" required maxlength="500" placeholder="写下你的评论…"><button class="solid">发送评论</button></form><div id="comments"></div></main>`)
 bind()
 let stage=$('.stage'),v=stage.querySelector(audio?'audio':'video'),last=0
 if(audio&&w.backdrop)couple103(v,stage.querySelector('.film103'))
 const anchors=detail6(w,stage,v)
 notes=[];danOn=false;streamTimer=null
 const sky=$('#sky'),seen=new Set()
 let lane=0
 function stream(){
  streamTimer=null
  if(!stage.isConnected||!danOn)return
  const n=[...notes].reverse().find(x=>!seen.has(x.id))
  if(!n)return
  seen.add(n.id)
  const el=document.createElement('i')
  el.textContent=n.body
  el.style.top=(5+lane++%4*17)+'%'
  sky.append(el)
  const distance=sky.clientWidth+el.offsetWidth+12
  const speed=Math.max(115,sky.clientWidth/6)
  const anim=el.animate([{transform:'translateX(0)'},{transform:'translateX(-'+distance+'px)'}],{duration:1000*distance/speed})
  anim.onfinish=()=>el.remove()
  streamTimer=setTimeout(stream,Math.max(1350,(el.offsetWidth+32)*1000/speed))
 }
 $('#bullet').onchange=e=>{
  danOn=e.target.checked;clearTimeout(streamTimer);streamTimer=null;seen.clear();sky.replaceChildren()
  if(danOn){stream();if(!notes.length)toast('暂无评论，新评论会自动飘过')}
 }
 if(v)$('#speed').onchange=e=>v.playbackRate=Number(e.target.value)
 if(isImage){
  $("#immersive").onclick=()=>gallery(id)
  const frame=$('.viewport'),img=$('.viewport img')
  let scale=100
  function zoom(next){
   const x=(frame.scrollLeft+frame.clientWidth/2)/frame.scrollWidth,y=(frame.scrollTop+frame.clientHeight/2)/frame.scrollHeight
   scale=Math.min(400,Math.max(25,next))
   $('#scale').textContent=scale+'%'
   img.style.width=scale+'%';img.style.maxHeight=68*scale/100+'vh'
   frame.scrollLeft=frame.scrollWidth*x-frame.clientWidth/2;frame.scrollTop=frame.scrollHeight*y-frame.clientHeight/2
   $('#smaller').disabled=scale===25;$('#larger').disabled=scale===400
  }
  $('#smaller').onclick=()=>zoom(scale-25);$('#larger').onclick=()=>zoom(scale+25)
  $('#scale').onclick=()=>zoom(100);img.ondblclick=()=>zoom(scale===100?200:100)
 }
 function actions(){
 let a=work(id)
 $('#actions').innerHTML=Object.entries({like:'♡ 点赞 '+a.likes,save:'☆ 收藏 '+a.saves,track:'关注作品',...(a.author==data.uid?{edit:'编辑作品'}:{follow:marked('follow',a)?'已关注作者':'关注作者'}),share:'↗ 转发',hide:marked('hide',a)?'恢复推荐':'不感兴趣'}).map(([k,t])=>'<button data-k="'+k+'" class="'+(k!='share'&&marked(k,a)?'active':'')+'">'+(k!='share'&&marked(k,a)?'✓ ':'')+t+'</button>').join('')
 }
 actions()
 $('#actions').onclick=async e=>{
 let k=e.target.dataset.k;if(!k)return
 if(k==='edit')return editArt(work(id))
 if(k==='follow')return follow104(e.target,w,actions)
 if(k=='share')return shareWork(w,filename)
 if(e.target.disabled)return
 e.target.disabled=true
 try{await api(k,{w:id})}finally{e.target.disabled=false}
 if(stage.isConnected){actions();if(k==='save'&&marked('save',work(id)))toast('已收藏，可到收藏页分夹整理')}
 }
 function show(r){
 if(!stage.isConnected)return
 notes=r.notes
 if(r.views!=null)$('#count').textContent=w.views=r.views
 if(danOn&&!streamTimer)stream()
 thread(w,show);anchors.timeline()
 }
 if(v){
 const session=playing={v,w,ready:false,loaded:false,viewed:false}
 function resume(){
  if(session!==playing||session.loaded)return
  if(w.pos&&w.pos<v.duration-1)v.currentTime=w.pos
  session.loaded=true;session.ready=session.viewed
 }
 if(v.readyState)resume();else v.onloadedmetadata=resume
 v.onpause=v.onseeked=()=>{if(playing===session)save()}
 v.ontimeupdate=()=>{
 if(playing===session&&Date.now()-last>4000){save();last=Date.now()}
 }
 }
 $('.talk').onsubmit=async e=>{
 e.preventDefault();let f=e.target,body=f.elements.body.value
 if(!body.trim())return toast('请输入评论')
 const submit=f.querySelector('button')
 if(submit.disabled)return
 submit.disabled=true
 try{
 show(await api('comment',{...anchors.draft(),w:id,body,n:f.dataset.reply||''}))
 if(!f.isConnected)return
 anchors.clear();delete f.dataset.reply;if($('#reply'))$('#reply').hidden=true;f.reset()
 }finally{submit.disabled=false}
 }
 const viewed=await api('view',{w:id})
 if(!stage.isConnected)return
 if(v&&playing?.v===v){playing.viewed=true;playing.ready=playing.loaded}
 show(viewed)
 let pending=false
 poll=setInterval(async()=>{
  if(document.hidden||pending||!stage.isConnected)return
  pending=true
  const snapshot=notes
  try{
   const result=await api('notes',{w:id})
   if(snapshot===notes)show(result)
  }catch(e){
   if(stage.isConnected&&e.message.includes('不存在')){clearInterval(poll);await api('feed');if(stage.isConnected)render()}
  }finally{pending=false}
 },6000)
}
window.onpagehide=save
window.onhashchange=async()=>{
 const turn=++navigation
 const pending=save();playing=null
 clearInterval(poll)
 await pending
 if(turn!==navigation)return
 if(!data)return auth()
 await api('feed')
 if(turn===navigation)render()
}
let lastMove=0
document.onpointermove=e=>{
 if(e.pointerType!='mouse'||Date.now()-lastMove<22||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 lastMove=Date.now()
 let dot=document.createElement('i')
 dot.className='drop';dot.style.left=e.clientX+'px';dot.style.top=e.clientY+'px'
 document.body.append(dot);dot.onanimationend=()=>dot.remove()
}
nature();api('feed').then(render).catch(e=>{if(e.message!='请先登录')toast(e.message)})
