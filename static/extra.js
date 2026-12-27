const portrait=(url,name)=>url?'<img class="face" src="'+esc(url)+'" alt="">':esc(Array.from(name)[0])
function fields(edit=false){
 return `<input name="nick" placeholder="显示昵称（选填）" maxlength="20" value="${edit?esc(data.me):''}" ${edit?'required':''}>
 <div class="faces">${[0,1,2,3,4,5,6].map(i=>`<label><input type="radio" name="preset" value="/static/${i}.jpg" aria-label="头像${i+1}"><img src="/static/${i}.jpg" alt=""></label>`).join('')}</div>
 <label class="choose">上传自定义头像<input name="picture" type="file" accept=".jpg,.jpeg,.png,.gif,.webp"></label>`
}
function bindFaces(){
 const pic=$('[name=picture]')
 pic.onchange=()=>{if(pic.files.length)document.querySelectorAll('.faces input').forEach(x=>x.checked=false)}
 $('.faces').onchange=()=>pic.value=''
}
function editProfile(){
 paint(header()+`<main class="upload"><h2>编辑资料</h2><form><div class="avatar">${portrait(data.avatar,data.me)}</div>${fields(true)}<textarea name="bio" maxlength="120" placeholder="个人简介">${esc(data.bio)}</textarea><button class="solid">保存资料</button>${link('我的作品','取消')}</form></main>`)
 bind();bindFaces()
 $('form').onsubmit=async e=>{e.preventDefault();await api('profile',new FormData(e.target));location.hash='我的作品'}
}
function interests(){
 paint(`<main class="interests">${logo}<h2>想在墨屿遇见什么？</h2><p>可多选，随时能在个人空间调整。我们会结合浏览、收藏和相似用户的喜好推荐作品。</p>
 <form><div class="options">${data.categories.map((t,i)=>`<label><input type="checkbox" name="topics" value="${t}" ${data.topics.includes(t)?'checked':''}><img src="/static/${[1,5,3,6,4,0,2,1][i]}.jpg" alt=""><strong>${t}</strong></label>`).join('')}</div>
 <button class="solid">进入推荐画廊　→</button><button type="button" id="skip">暂不选择，看看全部</button></form></main>`)
 async function done(f){await api('topics',f);history.replaceState(null,'','/#首页');render()}
 $('form').onsubmit=e=>{e.preventDefault();done(new FormData(e.target))}
 $('#skip').onclick=()=>done({})
}
let pass=0
function ink(){
 document.querySelector('#ink')?.remove()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.id='ink';c.width=420;c.height=Math.max(100,Math.min(740,420*innerHeight/innerWidth));document.body.append(c)
 const mode=pass++%3,W=c.width,H=c.height,F=ctx.createImageData(W,H),arr=F.data
 const field=new Float32Array(W*H),rand=Math.random
 // 多层噪声叠加模拟宣纸纤维与墨晕边缘
 for(let step of [64,32,16,8,4,2]){
  const cols=Math.ceil(W/step)+1,grid=Float32Array.from({length:cols*(Math.ceil(H/step)+1)},()=>rand()-.5)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   let i=Math.floor(y/step)*cols+Math.floor(x/step),u=x%step/step,v=y%step/step
   field[y*W+x]+=((grid[i]*(1-u)+grid[i+1]*u)*(1-v)+(grid[i+cols]*(1-u)+grid[i+cols+1]*u)*v)*Math.sqrt(step)*.024
  }
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let j=y*W+x,u=x/W,v=y/H
  field[j]+=mode==0?Math.hypot(u-.47,v-.46)*1.3:mode==1?u*.78+v*.22:Math.min(Math.hypot(u-.2,v-.8),Math.hypot(u-.8,v-.2))*1.45
  let shade=rand()*16+8
  arr[j*4]=shade;arr[j*4+1]=shade+13;arr[j*4+2]=shade+11
 }
 let then=performance.now()
 function draw(now){
  if(!c.isConnected)return
  let t=(now-then)/950
  if(t>=1){c.remove();return}
  let front=t*1.95,back=(t-.29)*2.05
  for(let i=0;i<field.length;i++){
   let d=Math.min(front-field[i],field[i]-back)
   arr[4*i+3]=d<0?0:d<.04?72:d<.11?138:220
  }
  ctx.putImageData(F,0,0);requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
