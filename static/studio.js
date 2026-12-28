const seasons=['春','夏','秋','冬','静'],mine=()=>data.works.filter(w=>w.author==data.uid)
const names91=['春 · 桃花','夏 · 流萤','秋 · 丹枫','冬 · 飞雪','静 · 关闭动效']
let season=Number(localStorage.moyuSeason??Math.floor(((new Date().getMonth()+10)%12)/3)),folder='*'
if(!seasons[season])season=0
// A single transparent surface survives navigation. Paint the ink textures only
// when the season changes, then move, stretch and fade them with the wind.
const seasonalInk=(()=>{
 const canvas=document.createElement('canvas')
 canvas.id='breeze'
 canvas.setAttribute('aria-hidden','true')
 document.body.prepend(canvas)
 const ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const tones=[
  ['#dc416b','#ff9da9','#ffede1','#783245'],
  ['#187862','#98e997','#fffbb0','#174c50'],
  ['#b83113','#ff8625','#ffd87f','#773315'],
  ['#547da8','#acdfff','#ffffff','#334e75']
 ]
 const tau=2*Math.PI,sin=Math.sin,cos=Math.cos,random=Math.random
 let w=0,h=0,dpr=1,clock=0,last=0,frame=0,current=-1,colors,swatches=[],particles=[],pulse=null
 let wind=0,visible=true,quietPage=false
 const clamp=x=>Math.min(1,Math.max(0,x))
 function paint(size,fn){
  const layer=document.createElement('canvas');layer.width=layer.height=size
  const c=layer.getContext('2d');c.translate(size/2,size/2);fn(c)
  return layer
 }
 function dot(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function ink(color){
  return paint(384,c=>{
   // Translucent wet edges formed by repeated, unevenly subdivided contours.
   const base=Array.from({length:22},(_,i)=>{
    const a=tau*i/22,r=85+random()*43
    return [r*cos(a),r*sin(a)]
   })
   for(let j=0;j<26;j++){
    let points=base
    for(let k=0;k<5;k++){
     const next=[]
     points.forEach(([x,y],i)=>{
      const [u,v]=points[(i+1)%points.length],f=31*Math.pow(.58,k)
      next.push([x,y],[(x+u)/2+(random()-.5)*f,(y+v)/2+(random()-.5)*f])
     })
     points=next
    }
    c.save()
    const s=.53+random()*.66
    c.scale(s,s);c.rotate((random()-.5)*.7)
    c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath()
    c.fillStyle=c.strokeStyle=color;c.globalAlpha=.049;c.fill()
    c.globalAlpha=.12;c.lineWidth=.65;c.stroke();c.restore()
   }
   for(let i=0;i<280;i++){
    const a=random()*tau,r=80+random()*98
    c.globalAlpha=random()*.65
    dot(c,r*cos(a),r*sin(a),.34+random()**5*3.5,color)
   }
  })
 }
 function sprite(i){
  return paint(96,c=>{
   const [deep,light,white,edge]=colors
   if(current===1||current===3&&i!==0){
    const glow=c.createRadialGradient(0,0,0,0,0,46)
    glow.addColorStop(0,white);glow.addColorStop(.2,light+'c0');glow.addColorStop(.55,deep+'55');glow.addColorStop(1,deep+'00')
    dot(c,0,0,46,glow);dot(c,0,0,current===3?14:7,white);return
   }
   if(current===3){
    c.lineCap='round';c.shadowColor=deep;c.shadowBlur=4
    for(let j=0;j<6;j++){
     c.strokeStyle=white;c.lineWidth=3;c.stroke(new Path2D('M0 0V-37 M-9 -29L0 -20L9 -29 M-5 -16L0 -11L5 -16'))
     c.rotate(tau/6)
    }
    return
   }
   const maple=current===2
   const path=new Path2D(maple?'M1 22L-25 27L-19 17L-43 -6L-21 -3L-28 -26L-9 -13L0 -43L9 -13L29 -27L22 -4L43 -7L20 16L27 26Z':'M0 34C-25 17 -34 -24 -7 -34L1 -25L8 -35C36 -20 21 17 0 34Z')
   const wash=c.createLinearGradient(-20,25,13,-31)
   wash.addColorStop(0,deep);wash.addColorStop(.48,i===1?deep:light);wash.addColorStop(1,i===1?light:white)
   const flower=!maple&&i===0
   if(flower)c.scale(.57,.57)
   for(let k=0;k<(flower?5:1);k++){
    c.save();if(flower)c.translate(0,-32)
    c.fillStyle=wash;c.fill(path);c.lineWidth=1.25;c.strokeStyle=edge+'85';c.stroke(path)
    c.strokeStyle=maple?edge+'c0':white+'c0';c.lineWidth=1.8
    c.stroke(new Path2D(maple?'M-5 42Q3 18 0 -32M1 18L22 -18M1 18L-21 -17M0 20L-34 0M0 20L34 0':'M0 32Q-10 7 -5 -20M0 30Q9 0 10 -14'))
    c.restore();c.rotate(tau/5)
   }
   if(flower)for(let k=0;k<12;k++){dot(c,0,random()*13,3,'#ffcf72');c.rotate(tau/12)}
  })
 }
 function size(){
  const r=canvas.getBoundingClientRect()
  if(!r.width||!r.height)return
  w=r.width;h=r.height
  dpr=Math.min(devicePixelRatio||1,1.6,Math.sqrt(2300000/(w*h)))
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  const count=Math.min(112,Math.round(29+w*h/21000))*(current===3?1.45:1)
  particles=Array.from({length:Math.round(count)},(_,i)=>({
   x:(i+random())/count,y:random(),phase:random()*tau,depth:.24+random()*.76,
   speed:.6+random()*.8,type:i%9===0?0:1+i%2
  }))
 }
 function stain(texture,x,y,rx,ry,angle,alpha){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha
  ctx.drawImage(texture,-rx,-ry,rx*2,ry*2);ctx.restore()
 }
 function draw(t,dt){
  ctx.clearRect(0,0,w,h)
  const normal=quietPage?.28:1,side=Math.min(w,h)
  wind*=Math.exp(-dt*1.7)
  // Broad washes drift across the paper, followed by fine, tapering dry strokes.
  for(let i=0;i<6;i++){
   const a=i*2.4+t*.105,x=w*(.5+.51*sin(a)),y=h*(.5+.46*cos(a*1.55+i))
   stain(swatches[i%3],x,y,w*(.34+.09*sin(a*2)),h*(.24+.09*cos(a)),.32*sin(a),normal*(.10+.065*cos(a*2)))
  }
  const sweep=t*.11
  ctx.lineCap='round'
  for(let j=0;j<11;j++){
   const y=h*(.5+.32*sin(sweep))+side*(j-5)*.004
   ctx.beginPath();ctx.moveTo(-w*.12,y)
   ctx.bezierCurveTo(w*.30,y+h*(.44*cos(sweep)+j*.011),w*.54,y-h*(.44+j*.008),w*1.12,y+h*.1)
   ctx.strokeStyle=j===3?'#f6d59e':colors[j%3]
   ctx.globalAlpha=normal*(j===3?.29:.08)*(.65+.35*sin(t*.42))
   ctx.lineWidth=j===3?1.2:j%4===0?3.5:.65;ctx.stroke()
  }
  if(pulse){
   const p=clamp((t-pulse.start)/2.65),r=Math.hypot(w,h)*(1-(1-p)**3)
   for(let i=0;i<7;i++){
    const a=i*2.4
    stain(swatches[i%3],pulse.x+r*.45*cos(a),pulse.y+r*.45*sin(a),r*.71+8,r*.41+6,a,normal*.34*(1-p)**2)
   }
   if(p===1)pulse=null
  }
  const fly=current===1,snow=current===3
  for(const p of particles){
   const {depth:z,phase:a,speed:s,type}=p
   const beat=t*s+a
   p.y+=dt*(fly?-1:1)*(10+z*36)*s/(h+100)
   p.x+=dt*((fly?6:15)+24*sin(t*.58+p.y*5)+wind)*z/(w+110)
   p.x=(p.x+1)%1;p.y=(p.y+1)%1
   const x=p.x*(w+110)-55+sin(beat*.93)*33*z
   const y=p.y*(h+100)-50+cos(beat*1.3)*(fly?29:9)*z
   const fade=clamp(Math.min(p.x,1-p.x,p.y,1-p.y)*16)
   const radius=(w<700?.8:1)*(4+z*z*(fly?20:snow?9:12))
   ctx.save();ctx.translate(x,y)
   ctx.globalAlpha=normal*fade*(.31+.64*z)*(fly?.66+.34*sin(beat*2.5):1)
   if(!fly){
    ctx.rotate(a+t*.35+sin(beat)*.94)
    if(!snow)ctx.scale(.23+.77*Math.abs(cos(beat*.84)),1)
   }
   ctx.drawImage(swatches[3+type],-radius,-radius,radius*2,radius*2);ctx.restore()
  }
  ctx.globalAlpha=1
 }
 function loop(now){
  frame=requestAnimationFrame(loop)
  if(now-last<32)return
  const dt=Math.min(.08,(now-last)/1000);last=now
  clock+=dt;draw(clock,dt)
 }
 function sync(){
  const run=visible&&!document.hidden&&!reduce.matches&&current>=0&&current<4
  quietPage=!!document.querySelector('.detail,.world .river,#stars,.atelier')
  if(!run){cancelAnimationFrame(frame);frame=0;return}
  if(!frame){size();last=performance.now();frame=requestAnimationFrame(loop)}
 }
 new ResizeObserver(()=>{if(frame)size()}).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
 new MutationObserver(sync).observe(document.getElementById('root'),{childList:true})
 document.addEventListener('visibilitychange',sync)
 reduce.addEventListener('change',sync)
 window.addEventListener('pointermove',e=>{if(frame)wind=Math.max(-110,Math.min(110,wind+e.movementX*.28))},{passive:true})
 return changed=>{
  if(current!==season){
   current=season;canvas.hidden=current===4
   pulse=null
   if(current<4){
    colors=tones[current]
    swatches=[ink(colors[0]),ink(colors[1]),ink('#263a3b'),sprite(0),sprite(1),sprite(2)]
    size()
    if(changed){
     const r=document.querySelector('#weather').getBoundingClientRect()
     pulse={x:r.left+r.width/2,y:r.top+r.height/2,start:clock}
     wind=-85
    }
   }else{ctx.clearRect(0,0,w,h);particles=[];swatches=[]}
  }
  sync()
 }
})()
function seasonLabel(){
 const btn=document.querySelector('#weather')
 if(!btn)return
 btn.title=names91[season]+' · 点击切换'
 btn.setAttribute('aria-label','切换四季，当前'+names91[season])
 btn.textContent=seasons[season]
}
function nature(changed=false){
 document.documentElement.classList.toggle('night',localStorage.moyuNight==='1')
 document.documentElement.dataset.season=season
 seasonLabel()
 seasonalInk(changed)
 if(changed){
  const btn=$('#weather')
  btn.querySelector('small')?.remove()
  const hint=document.createElement('small')
  hint.textContent=names91[season];btn.append(hint)
  setTimeout(()=>hint.remove(),1550)
 }
}
const cuts=['方正','双环','椭圆','八角','长款','海棠']
const outlines=[
 '<rect x="5" y="5" width="90" height="90" rx="4"/>',
 '<circle cx="50" cy="50" r="46"/>',
 '<ellipse cx="50" cy="50" rx="37" ry="46"/>',
 '<path d="M24 5H76L95 24V76L76 95H24L5 76V24Z"/>',
 '<rect x="28" y="3" width="44" height="94" rx="6"/>',
 '<path d="M50 4 Q67 4 72 17 Q96 17 92 41 Q101 56 85 69 Q85 91 65 88 Q50 102 35 88 Q15 91 15 69 Q-1 56 8 41 Q4 17 28 17 Q33 4 50 4Z"/>'
]
const inks=['#ad2b1f','#223532','#29675b','#a66c24','#334a82']
function seal(w){
 let chars=Array.from(String(w.seal||'').trim()).slice(0,4)
 const graphic=String(w.stampImage||"").match(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/)?.[0]
 if(!chars.length&&!graphic)return ''
 let shape=Number(w.cut)||0,ink=inks[w.ink]||inks[0],paper='#fff4db',fill=+w.reverse?ink:paper,fg=+w.reverse?paper:ink
 const outline=outlines[shape]||outlines[0],n=chars.length,long=shape===4,radial=[1,2,5].includes(shape)
 let size=long?Math.min(33,81/n):n===1?59:n===2?37:36
 if(radial&&!long)size*=shape===2?.77:.85
 const text=chars.map((v,i)=>{
 let step=size*1.02
 let x=50,y=50
 if(long||n===2)y+=(i-(n-1)/2)*step
 else if(n>2){x+=i<2?step/2:-step/2;y+=(n===3&&i===2?0:i%2-.5)*step}
 return '<text x="'+x+'" y="'+(y+size*.35)+'">'+esc(v)+'</text>'
 }).join('')
 const corner=Number(w.corner)||0,scale=[.8,1,1.32][Number(w.scale??1)]||1
 const free=Number(w.sx)<=100&&Number(w.sy)<=100
 const position=free?'--xx:'+Number(w.sx)+'%;--yy:'+Number(w.sy)+'%;':''
 return `<span class="imprint corner${corner} ${free?'free':''}" style="--factor:${scale};${position}--turn:${Number(w.angle??45)-45}deg;--opacity:${Number(w.alpha??100)/100}"  role="img" aria-label="印章 ${esc(chars.join(''))}">${graphic?'<img class="customMark" src="'+graphic+'" alt="">':`<svg viewBox="0 0 100 100"><g stroke="${ink}" stroke-width="5" fill="${fill}">${outline}</g><g transform="translate(5 5) scale(.9)" fill="none" stroke="${fg}" stroke-width="1.7">${outline}</g><g font-size="${size}" font-weight="bold" font-family="KaiTi,STKaiti,Noto Serif CJK SC,serif" fill="${fg}" text-anchor="middle">${text}</g></svg>` }</span>`
}
function stampForm(w,home=false){
 const o=w.stamped||home?w:data
 const choose=(key,labels,defaultKey=0)=>labels.map((name,i)=>`<label><input type="radio" name="${key}" value="${i}" ${Number(o[key]??defaultKey)===i?'checked':''}><span>${name}</span></label>`).join('')
 return `<section class="stampLab"><div class="stampTitle"><b>${home?'默认印章':'自定义印章'}</b>${home?'':`<label><input type="checkbox" name="stamped" value="1" ${w.stamped?'checked':''}> 添加印章</label>`}</div>
 <fieldset class="sealFields103"><div class="stampImport"><label>＋ 上传图片印章<input type="file" class="pickSeal" accept=".jpg,.jpeg,.png,.webp,image/png,image/jpeg,image/webp"></label><button type="button" class="useType">改用文字</button><button type="button" class="keepSeal">存入印章册</button></div>
 <input type="hidden" name="stampImage" value="${esc(o.stampImage||'')}">
 <small class="fileStatus" role="status">JPG、PNG、WebP · 最大 5 MB</small><div class="myStamps"></div>
 <div class="stampLead"><div class="proof"></div><label>印文 · 1 至 4 字<input name="seal" placeholder="如 墨屿山人" maxlength="4" value="${esc(o.seal||'')}"></label></div>
 <div class="cuts">${cuts.map((name,i)=>`<label><input type="radio" name="cut" value="${i}" ${i===Number(o.cut||0)?'checked':''}><span><i></i>${name}</span></label>`).join('')}</div>
 <div class="stampRow"><b>刻法</b>${choose('reverse',['朱文','白文'])}</div>
 <div class="stampRow inks"><b>印色</b>${choose('ink',inks.map((color,i)=>'<i style="background:'+color+'"></i>'+['朱砂','松烟','青玉','古金','靛蓝'][i]))}</div>
 <div class="stampRow"><b>大小</b>${choose('scale',['小','中','大'],1)}</div>
 <div class="stampRow"><b>位置</b>${choose('corner',['右上','左上','右下','左下'])}</div>
 <input type="hidden" name="sx" value="${Number(o.sx??101)}"><input type="hidden" name="sy" value="${Number(o.sy??101)}">
 <small>在预览图上拖动盖章，或选上方四角定位</small>
 <label>旋转 −45° 至 45°<input type="range" min="0" max="90" name="angle" value="${Number(o.angle??45)}"></label>
 <label>不透明度<input type="range" min="10" max="100" name="alpha" value="${Number(o.alpha??100)}"></label>
</fieldset></section>`
}
function bindStamp(form){
 const lab=form.querySelector('.stampLab'),enabled=form.elements.stamped,word=form.elements.seal
 function refresh(e){
  const settings=lab.querySelector('.sealFields103')
  settings.hidden=settings.disabled=!!enabled&&!enabled.checked
  if(e?.target?.classList?.contains('pickSeal'))return
  const custom=!!form.elements.stampImage.value
  lab.classList.toggle('hasGraphic',custom)
  word.required=!!enabled?.checked&&!custom
  word.setCustomValidity(word.required&&!word.value.trim()?'请输入印文':'')
  let spec=Object.fromEntries(new FormData(form))
  spec.seal=word.value.trim()||'墨屿'
  lab.querySelector('.proof').innerHTML=seal(spec)
  lab.querySelectorAll('.cuts i').forEach((el,i)=>el.innerHTML=seal({...spec,stampImage:'',cut:i}))
 }
 stamp6(form,lab,refresh)
 const picker=lab.querySelector('.pickSeal'),status=lab.querySelector('.fileStatus')
 const mark=form.elements.stampImage
 const changed=()=>mark.dispatchEvent(new Event('input',{bubbles:true}))
 lab.querySelector('.useType').onclick=()=>{mark.value='';changed();status.textContent='JPG、PNG、WebP · 最大 5 MB';word.focus()}
 picker.onchange=async()=>{
  const f=picker.files[0];picker.value=''
  if(!f)return
  if(f.size>5*1024*1024){status.textContent='请选择小于 5 MB 的图片';return}
  const submit=form.querySelector('.solid')
  submit.disabled=true
  try{
   status.textContent='读取图片中…'
   const bytes=new Uint8Array(await f.slice(0,12).arrayBuffer())
   const sig=String.fromCharCode(...bytes)
   const good=(/\.png$/i.test(f.name)&&sig.startsWith('\x89PNG\r\n\x1a\n'))||(/\.jpe?g$/i.test(f.name)&&sig.startsWith('\xff\xd8\xff'))||(/\.webp$/i.test(f.name)&&sig.startsWith('RIFF')&&sig.slice(8)==='WEBP')
   if(!good)throw Error()
   const img=await createImageBitmap(f)
   const c=document.createElement('canvas'),k=Math.min(1,256/Math.max(img.width,img.height))
   c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k))
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
   mark.value=c.toDataURL('image/png');changed();status.textContent='已载入 · '+f.name
  }catch{status.textContent='无法读取，请上传有效的 JPG、PNG 或 WebP 图片'}
  finally{submit.disabled=false}
 }
 lab.addEventListener('input',refresh)
 refresh()
}
function picks(){
 const hidden=data.works.filter(w=>marked('hide',w))
 const byTopic=t=>hidden.filter(w=>w.topic===t).length
 let pool=data.ranking.map(work).filter(w=>w&&!marked('hide',w)),out=[]
 const score=w=>-data.ranking.indexOf(w.id)-byTopic(w.topic)*4-(out.at(-1)?.author===w.author?5:0)-(out.at(-1)?.topic===w.topic?2:0)
 while(pool.length){let best=pool.slice(0,10).sort((a,b)=>score(b)-score(a))[0];out.push(best);pool.splice(pool.indexOf(best),1)}
 return out
}
let bellRequest=0
function showDot(on){
 const bell=$('.bell')
 if(!bell)return
 if(on&&!bell.querySelector('i'))bell.append(document.createElement('i'))
 if(!on)bell.querySelector('i')?.remove()
 bell.setAttribute('aria-label',on?'消息中心，有未读消息':'消息中心')
}
async function updateBell(through=0){
 if(!data||!$('.bell')||(!through&&document.hidden))return
 const uid=data.uid,request=++bellRequest
 try{
  const result=await api(through?'seen':'unread',{uid,through})
  if(uid!==data?.uid||uid!==result.uid)return
  if(through)for(const n of data.inbox)if(n.id<=through)n.seen=1
  if(request===bellRequest)showDot(result.unread)
 }catch{
  if(through&&request===bellRequest&&data?.uid===uid){
   showDot(true);toast('未能更新已读状态，请再点一次铃铛')
  }
 }
}
setInterval(()=>updateBell(),10000)
document.addEventListener('visibilitychange',()=>updateBell())
function bind5(){
 const bell=$('.bell')
 bell.onclick=async e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  showDot(false)
  if(place()==='消息'){
   e.preventDefault()
   try{await api('feed');if(place()==='消息')render()}
   catch(err){showDot(true);throw err}
  }
 }
 seasonLabel()
 $('#weather').onclick=()=>{season=(season+1)%seasons.length;localStorage.moyuSeason=season;nature(true)}
 $('#night').onclick=e=>{localStorage.moyuNight=localStorage.moyuNight==='1'?'0':'1';$('#night').innerHTML=icon7(localStorage.moyuNight==='1'?'sun':'moon');nature()}
}
function gallery(id){
 let pictures=data.works.filter(w=>w.kind==='图片'&&!marked('hide',w))
 if(id&&!pictures.some(w=>w.id===id))pictures.unshift(work(id))
 if(!pictures.length)return toast('暂无图片')
 let i=Math.max(0,pictures.findIndex(w=>w.id===id)),timer,start
 const g=document.createElement('dialog')
 g.className='cinema'
 g.innerHTML='<img alt=""><button class="left">‹</button><button class="right">›</button><footer><strong></strong><button class="play">自动播放</button><button class="full">全屏</button><button class="close">退出</button></footer>'
 document.body.append(g);g.showModal()
 const get=s=>g.querySelector(s)
 function move(step){
  i=(i+step+pictures.length)%pictures.length
  let w=pictures[i];get('img').src=w.url;get('strong').textContent=(i+1)+' / '+pictures.length+'　'+w.title+' · '+w.name
  get('img').animate([{opacity:0},{opacity:1}],{duration:500})
  if(id!==w.id)api('view',{w:w.id}).then(r=>{w.views=r.views})
 }
 function wake(){g.classList.remove('idle');clearTimeout(timer);timer=setTimeout(()=>g.classList.add('idle'),3200)}
 g.onpointermove=g.onpointerdown=wake
 g.ontouchstart=e=>start=e.touches[0].clientX
 g.ontouchend=e=>{let dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>55)move(dx>0?-1:1)}
 get('.left').onclick=()=>move(-1);get('.right').onclick=()=>move(1)
 get('.close').onclick=()=>g.close()
 get('.full').onclick=()=>document.fullscreenElement?document.exitFullscreen():g.requestFullscreen?.().catch(()=>{})
 if(!g.requestFullscreen)get('.full').hidden=true
 let auto
 get('.play').onclick=e=>{if(auto){clearInterval(auto);auto=null}else auto=setInterval(()=>move(1),5000);e.target.textContent=auto?'暂停':'自动播放'}
 g.onkeydown=e=>{wake();if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}
 g.onclose=()=>{clearInterval(auto);clearTimeout(timer);g.remove()}
 move(0);wake()
}
function faceBanner(a,self){
 return `<div class="profile banner" style="--profile-art:url('/static/${Number(a.skin)||0}.jpg')"><div class="avatar">${portrait(a.avatar,a.name)}</div><div><h2>${esc(a.name)} ${seal(self?a:{...a,...a.profileSeal})}</h2><small>${esc(a.bio)}</small></div>${self?link('编辑资料')+link('空间装扮')+link('兴趣设置')+'<button id="out">退出登录</button>':''}</div>`
}
function menu5(){return faceBanner({...data,name:data.me},true)+'<div class="tabs">'+tabs.map(x=>link(x)).join('')+'</div>'}
const options=(list,val)=>list.map(x=>'<option '+(x===val?'selected':'')+'>'+esc(x)+'</option>').join('')
function display5(p,top,body){
 paint(header()+'<main>'+top+'<div class="heading"><h2>'+p+'</h2></div>'+body+'</main>');bind()
 $('#out').onclick=async()=>{await api('logout');data=null;history.replaceState(null,'','/');auth()}
}
function dashboard(p,top){
 let own=mine(),sum=k=>own.reduce((n,w)=>n+(w[k]||0),0),stats=data.stats
 let measures=[['作品',own.length],['浏览与播放',sum('views')],['独立访客',stats.visitors],['获赞',sum('likes')],['被收藏',sum('saves')],['评论',sum('comments')],['粉丝',stats.fans],['活跃天数',stats.days]]
 if(p==='消息'){
  const through=Math.max(0,...data.inbox.map(n=>n.id))
  display5(p,top,'<section class="messages">'+(data.inbox.map(n=>!n.w?link('作者/'+n.actor,n.name+'　'+n.msg):'<a href="#w'+n.w+'">'+esc(n.name)+'　'+esc(n.msg)+'　《'+esc(work(n.w)?.title)+'》</a>').join('')||'<p>暂时没有新消息。</p>')+'</section>')
  showDot(false)
  if(through)updateBell(through)
  return
 }
 if(p==='空间装扮'){
  display5(p,top,`<form id="decor"><label>主页封面</label><div class="skins">${Array.from({length:7},(_,i)=>`<label><input type="radio" name="skin" value="${i}" ${i==data.skin?'checked':''}><img src="/static/${i}.jpg" alt="封面${i+1}"></label>`).join('')}</div>${stampForm(data,true)}<button class="solid">保存装扮</button></form><h3>已隐藏的作品</h3>`+data.works.filter(w=>marked('hide',w)).map(w=>'<button data-restore="'+w.id+'">恢复《'+esc(w.title)+'》　</button>').join(''))
  const f=$('#decor');bindStamp(f)
  f.oninput=()=>{let x=Object.fromEntries(new FormData(f));$('.banner').style.setProperty('--profile-art',"url('/static/"+x.skin+".jpg')");$('.banner h2').innerHTML=esc(data.me)+' '+seal(x)}
  f.onsubmit=async e=>{e.preventDefault();await api('decor',new FormData(f));render();toast('空间已更新')}
  document.querySelectorAll('[data-restore]').forEach(b=>b.onclick=async()=>{await api('hide',{w:b.dataset.restore});render()});return
 }
 if(p==='创作中心'){
  display5(p,top,'<a class="solid" href="#投稿">＋ 发布作品</a>'+own.map(w=>`<article class="manage" data-id="${w.id}"><img src="${w.cover}" alt=""><div><b>${esc(w.title)}</b><small>${w.kind} · ${w.views} 次${metric(w)}</small></div><button>${w.featured?'取消置顶':'置顶'}</button><button>编辑</button><button>删除</button></article>`).join(''))
  document.querySelectorAll('.manage').forEach(el=>el.onclick=async e=>{
   if(e.target.tagName!=='BUTTON')return
   const w=work(el.dataset.id),t=e.target.textContent
   if(t==='编辑')return editArt(w)
   if(t==='删除'&&!confirm('删除《'+w.title+'》及相关评论和记录？操作无法撤销。'))return
   await api(t==='删除'?'delete':'feature',{w:w.id});render()
  });return
 }
 if(p==='数据中心'||p==='丹青足迹'){
  const trail=p==='丹青足迹'
  display5(p,top,(trail?'<div class="land"><svg viewBox="0 0 1000 320" id="land"></svg>'+seal(data)+'</div><p>作品成峰，获赞开花，粉丝成林，收藏引鹤，活跃日拓宽河流。</p>':'')+'<section class="measures">'+measures.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</section>'+(trail?'':'<h3>作品首次访问次数 · 北京时间</h3><button id="week">近 7 天</button>　<button id="month">近 30 天</button><div id="chart"></div><h3>作品浏览排行</h3>'+own.sort((a,b)=>b.views-a.views).map(w=>'<p>'+esc(w.title)+'　'+w.views+' 次 · 获赞 '+w.likes+' · 收藏 '+w.saves+'</p>').join('')))
  if(trail){
   const repeat=(n,fn)=>Array.from({length:Math.min(80,n)},(_,i)=>fn(i+data.uid*17)).join('')
   $('#land').innerHTML='<defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#233f3b"/><stop offset="1" stop-color="#5a837a" stop-opacity=".06"/></linearGradient></defs>'+repeat(own.length,i=>`<g transform="translate(${i*137%830+85},250) scale(1,${.5+i*23%65/100})"><path d="M-188 10 Q-139 -5 -111 -46L-87 -53L-72 -86L-56 -81L-34 -141L-18 -147L0 -193L23 -160L26 -139L44 -148L75 -72L89 -85L127 -22L188 10Z" fill="url(#shade)"/><path d="M0 -187L-14 -119L-36 -95L-44 -63L-60 -45L-73 -23L-30 -60L-18 -86L-4 -96Z" fill="#f8ebd7aa"/></g>`)+`<path d="M550 225 Q270 258 740 316" stroke="#a6cdca" fill="none" stroke-width="${Math.min(55,stats.days+3)}"/>`+repeat(stats.fans,i=>`<g transform="translate(${i*119%940+20} 253)"><path d="M0 0v-48" stroke="#372e20" stroke-width="4"/><path d="M-39 -23L-12 -45L-31 -42L-9 -64L-20 -59L0 -97L23 -57L9 -62L32 -40L15 -43L37 -19Z" fill="#183f36"/></g>`)+repeat(sum('likes'),i=>`<text x="${i*97%970}" y="${262+i*17%50}" fill="#bd3828" font-size="24">✿</text>`)+repeat(sum('saves'),i=>`<path transform="translate(${i*83%900} ${35+i*29%92})" d="M0 0 Q10 0 18 10 Q26 0 38 -2 M10 12L19 10 Q33 10 35 6L42 6" stroke="#202d28" fill="none" stroke-width="3"/>`)
  }else{
   function plot(n){
    const items=Array.from({length:n},(_,i)=>{let date=new Date(Date.now()+28800000-(n-1-i)*86400000).toISOString().slice(0,10);return [date.slice(5),stats.trend.find(x=>x.day===date)?.total||0]})
    let max=Math.max(1,...items.map(x=>x[1]))
    $('#chart').innerHTML=items.map(([d,v])=>`<div>${v}<i style="height:${2+120*v/max}px"></i>${d}</div>`).join('')
   }
   $('#week').onclick=()=>plot(7);$('#month').onclick=()=>plot(30);plot(7)
  }return
 }
}
async function follow104(button,w,refresh){
 if(button.disabled)return
 const active=!marked('follow',w)
 button.disabled=true
 try{
  await api('creator',{author:w.author,active:+active})
  if(button.isConnected){refresh();toast((active?'已关注 ':'已取消关注 ')+w.name)}
 }finally{button.disabled=false}
}
function addFollow104(w){
 if(w.author==data.uid)return
 const b=document.createElement('button')
 b.className='creator104'
 function refresh(){
  const on=marked('follow',w)
  b.textContent=on?'已关注 · 取消关注':'＋ 关注作者'
  b.setAttribute('aria-pressed',String(on))
 }
 refresh();b.onclick=()=>follow104(b,w,refresh)
 $('.banner').append(b)
}
async function emptyCreator104(p){
 const author=Number(p.slice(3)),turn=navigation
 let person
 try{
  if(Number.isSafeInteger(author)&&author>0)person=(await api('authorInfo',{author})).person
 }catch(error){
  if(!data||place()!==p||turn!==navigation)return
  if(!error.message.includes('不存在'))toast(error.message)
 }
 if(!data||place()!==p||turn!==navigation)return
 if(!person){
  paint(header()+'<main><h2>暂时无法查看这位创作者</h2>'+link('首页','返回首页')+'</main>')
  bind();return
 }
 const w={...person,author}
 paint(header()+'<main>'+faceBanner(w,false)+'<p>这位创作者还没有发布作品。</p></main>')
 bind();addFollow104(w)
}
function editArt(w){
 if(w.author!=data.uid)return
 const dialog=document.createElement('dialog')
 dialog.className='shareBox stampDialog edit104'
 dialog.setAttribute('aria-label','编辑作品')
 dialog.innerHTML=`<form><h2>编辑作品</h2>
 <input type="hidden" name="w" value="${w.id}"><input type="hidden" name="source" value="${esc(w.url)}">
 <label>作品名称<input name="title" maxlength="60" required value="${esc(w.title)}"></label>
 <label>创作故事<textarea name="descr" maxlength="500">${esc(w.descr)}</textarea></label>
 <label>作品题材<select name="topic"><option value="">未分类</option>${options(data.categories.slice(0,6),w.topic)}</select></label>
 <label>替换${w.kind} · 留空保留原件<input name="file" type="file" accept="${formats103[w.kind]}"></label>
 ${w.kind==='音频'?`<label>更换配画 · 图片或视频<input name="visual" type="file" accept="${formats103.图片},${formats103.视频}"></label>
 <label><input type="checkbox" name="removeVisual" value="1"> 移除原配画</label>`:''}
 ${stampForm(w)}<button class="solid">保存修改</button><button type="button">取消</button></form>`
 document.body.append(dialog)
 const form=dialog.querySelector('form'),{file,visual,removeVisual}=form.elements
 if(visual){
  visual.onchange=()=>{if(visual.files.length)removeVisual.checked=false}
  removeVisual.onchange=()=>{if(removeVisual.checked)visual.value=''}
 }
 bindStamp(form)
 const proof=form.querySelector('.proof')
 if(w.kind==='图片'){proof.style.backgroundImage='url("'+w.cover+'")';proof.style.backgroundSize='cover'}
 dialog.onclose=()=>{if(proof.dataset.url)URL.revokeObjectURL(proof.dataset.url);dialog.remove()}
 form.querySelector(':scope > [type=button]').onclick=()=>dialog.close()
 form.onsubmit=async e=>{
  e.preventDefault()
  const submit=form.querySelector('.solid'),main=file.files[0],extra=visual?.files[0]
  if(main&&kind103(main)!==w.kind)return toast('请上传'+w.kind+'文件')
  if(extra&&!['图片','视频'].includes(kind103(extra)))return toast('请上传图片或视频作为配画')
  if((main?.size||0)+(extra?.size||0)>256*1024**2)return toast('文件合计超过 256 MB')
  if(submit.disabled)return
  submit.disabled=true
  try{
   if(playing?.w.id===w.id)playing.v.pause()
   await api('edit',new FormData(form))
   if(dialog.open){playing=null;dialog.close();render();toast('作品已更新')}
  }finally{submit.disabled=false}
 }
 dialog.showModal()
}
function savedPage(top){
 const folders=data.folders
 if(folder!=='*'&&!folders.includes(folder))folder='*'
 let list=data.works.filter(w=>marked('save',w)&&(folder==='*'||folder===w.folder))
 display5('收藏',top,`<div class="folderBar"><select id="folder"><option value="*">全部收藏</option>${options(folders,folder)}</select><button id="newFolder">＋ 新建收藏夹</button>${folder==='*'?'':'<button id="drop">删除此夹</button>'}</div><div class="grid">${list.map(w=>'<div>'+card(w)+'<select aria-label="移动到收藏夹" data-move="'+w.id+'"><option value="">未分类</option>'+options(folders,w.folder)+'</select></div>').join('')||'暂无收藏'}</div>`)
 $('#folder').onchange=e=>{folder=e.target.value;render()}
 $('#newFolder').onclick=async()=>{const name=prompt('收藏夹名称，最多 18 字')?.trim();if(!name||name==='*'||name.length>18)return toast('请填写有效名称');await api('folder',{folder:name});toast('收藏夹已就绪，请在作品下方选择');render()}
 if($('#drop'))$('#drop').onclick=async()=>{if(confirm('删除收藏夹？保留其中的收藏。')){await api('dropfolder',{folder});folder='*';render()}}
 document.querySelectorAll('[data-move]').forEach(el=>el.onchange=async()=>{await api('move',{folder:el.value,w:el.dataset.move});render()})
}
function thread(w,show){
 const box=$('#comments'),author=w.author===data.uid
 box.innerHTML=[...notes].sort((a,b)=>(b.pinned||0)-(a.pinned||0)).map(n=>{
 const parent=notes.find(x=>x.id==n.parent)
 return `<article data-note="${n.id}"><b>${n.pinned?'〔置顶〕':''}${esc(n.name)}</b>${parent?'<blockquote>回复 '+esc(parent.name)+' · '+esc(parent.body.slice(0,70))+'</blockquote>':''}<p>${esc(n.body)}</p>${anchorButton(n)}<button data-do="reply">回复</button>　<button data-do="heart">${n.liked?'♥':'♡'} ${n.hearts||0}</button>　${author?'<button data-do="pin">'+(n.pinned?'取消置顶':'置顶')+'</button>':''}</article>`
 }).join('')
 box.onclick=async e=>{
 const k=e.target.dataset.do;if(!k)return
 const n=Number(e.target.closest('article').dataset.note)
 if(k==='jump')return $('.stage').jump(notes.find(x=>x.id===n))
 if(k==='reply'){
 const form=$('.talk');form.dataset.reply=n;form.elements.body.focus()
 $('#reply').hidden=false;$('#reply').textContent='回复 '+notes.find(x=>x.id===n).name+'　× 取消'
 $('#reply').onclick=()=>{delete form.dataset.reply;$('#reply').hidden=true}
 }else show(await api(k,{w:w.id,n}))
 }
}
