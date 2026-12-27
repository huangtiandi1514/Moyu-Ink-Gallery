// The painted shore is cached. The water samples it in moving horizontal bands.
function renderRiver(letters){
 const host=document.querySelector('.river'),canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d')
 const shore=document.createElement('canvas'),g=shore.getContext('2d'),toggle=host.querySelector('.phase')
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const phases=['暮霞','月夜','晓雾'],sky=[
 ['#413962','#b56e80','#ffd299','#4b394f','#211e37'],
 ['#061329','#194560','#83b5b6','#123149','#07172c'],
 ['#44687c','#a7b8b2','#ffdda5','#416069','#163445']]
 const sin=Math.sin,cos=Math.cos,pi=Math.PI
 let seed=781,random=()=>((seed=seed*16807%2147483647)/2147483647)
 let dust=Array.from({length:135},()=>[random(),random(),random(),random()])
 let W,H,bank,prev=-1e5,offset=.94,target=.94,phase=.94,last=0,dirty=true,paused=false
 let ripples=[]
 function blend(a,b,t){
  const rgb=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t))
  return 'rgb('+rgb.join(',')+')'
 }
 function halo(c,x,y,r,col){
  let bloom=c.createRadialGradient(x,y,0,x,y,r)
  bloom.addColorStop(0,col);bloom.addColorStop(1,'rgba(255,190,100,0)')
  c.fillStyle=bloom;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function circle(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()
 }
 function pagoda(x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#101d29'
  g.fillRect(-.7,-83,1.4,84)
  for(let i=0;i<5;i++){
   let w=20-i*2.2,h=-14*i-12
   g.fillStyle='#0c1a24';g.fillRect(-w*.52,h,w*1.04,15)
   g.beginPath();g.moveTo(-w,h-4);g.quadraticCurveTo(-w*.65,h,0,h-12);g.quadraticCurveTo(w*.66,h,w,h-4);g.lineTo(w*.69,h+1);g.lineTo(-w*.69,h+1);g.fill()
   for(let j=-1;j<=1;j++)g.fillStyle='#ffcd78',g.fillRect(j*3.7-1,h+4,1.8,4)
  }
  g.restore()
 }
 function paint(t,pal,moon,night){
  seed=1153
  const bg=g.createLinearGradient(0,0,0,bank)
  bg.addColorStop(0,pal[0]);bg.addColorStop(.74,pal[1]);bg.addColorStop(1,pal[2])
  g.fillStyle=bg;g.fillRect(0,0,W,bank)
  for(let [x,y,a,b] of dust){
   g.globalAlpha=night*(.4+.3*sin(a*20+t*b))
   circle(g,x*W,y*bank*.74,.3+a,'#fff6ca')
  }
  g.globalAlpha=1
  const y=bank*(.34+.29*(1-night)),rad=Math.min(W*.052,H*.062)
  halo(g,moon,y,rad*4.2,'#ffdb9eac')
  circle(g,moon,y,rad,blend('#ffd091','#fff7d7',night))
  for(let i=0;i<4;i++){
   const color=blend(pal[3],pal[4],i/3)
   g.fillStyle=color;g.globalAlpha=.4+.18*i;g.beginPath();g.moveTo(0,bank)
   let jag=0
   for(let x=0;x<=W+2;x+=2){
    let u=x/W
    jag=jag*.86+(random()-.5)*2.1
    let mass=(.5+.22*sin(u*16+i*2)+.11*cos(u*37+i)+.035*sin(u*101+4*i)+.014*cos(u*217))*(.28+.86*Math.abs(u-.55))
    let h=bank*(.11-.033*i+mass*(.75-.11*i)+.31*Math.pow(Math.abs(u-.5)*2,5))
    g.lineTo(x,Math.min(bank,bank-h+jag))
   }
   g.lineTo(W,bank);g.closePath();g.fill()
   g.globalAlpha=1
   for(let m=0;m<6;m++){
    let x=W*((m*.21+i*.22+.03*sin(t*.19+m))%1)
    g.save();g.translate(x,bank*(.72+i*.067)+7*sin(m));g.scale(1,.08)
    halo(g,0,0,W*.29,'rgba(212,226,211,.24)');g.restore()
   }
  }
  g.fillStyle=pal[4];g.fillRect(0,bank-4,W,4)
  const unit=Math.min(W/850,H/500)
  for(let i=0;i<90;i++){
   const x=W*(i<45?random()*.36:1-random()*.26),h=(random()*12+4)*unit
   g.fillStyle=pal[4];g.fillRect(x-8*unit,bank-h,16*unit,h)
   g.beginPath();g.moveTo(x-12*unit,bank-h);g.lineTo(x,bank-h-6*unit);g.lineTo(x+12*unit,bank-h);g.fill()
   if(random()<.7){
    halo(g,x,bank-h*.5,7,'#ffac4c91')
    g.fillStyle='#ffda94';g.fillRect(x,bank-h*.5,1+random()*3,1+unit)
   }
  }
  pagoda(W*.19,bank-4,Math.max(.65,unit*1.2))
  // Bare sweeping branches above the near bank.
  function twig(x,y,len,ang,depth){
   if(depth<=0)return
   const ex=x+len*cos(ang),ey=y+len*sin(ang)
   g.strokeStyle=pal[4];g.lineWidth=.25+depth*depth*.19;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+len*.54*cos(ang-.18),y+len*.54*sin(ang-.18),ex,ey);g.stroke()
   if(depth<4)for(let i=0;i<12;i++){
    g.globalAlpha=.37+random()*.5
    circle(g,ex+(random()-.5)*38*unit,ey+(random()-.5)*17*unit,(1+random()*3)*unit,pal[4])
   }
   g.globalAlpha=1
   twig(ex,ey,len*.78,ang+random()*.76-.27,depth-1)
   twig(ex,ey,len*.64,ang-random()*.87,depth-1)
  }
  twig(-5,bank*.36,Math.min(100,W*.077),-.24,7)
 }
 const spots=[[.52,.83],[.22,.67],[.79,.71],[.44,.56],[.9,.87],[.1,.88],[.67,.59],[.34,.79],[.7,.9],[.15,.55],[.88,.56],[.43,.93],[.59,.69],[.32,.62]]
 function lotus(c,x,y,s,t,i){
  c.save();c.translate(x,y);c.scale(s,s)
  const hue=i%3,light=['#ff8040','#ff9679','#ffc453'][hue],base=['#ab3221','#bf4250','#b8581a'][hue]
  for(let j=0;j<3;j++){
   c.strokeStyle='rgba(255,204,130,'+(.32-j*.078)+')'
   c.beginPath();c.ellipse(0,3,38+j*8+4*sin(t*1.4+j),4+j*2,0,0,pi*2);c.stroke()
  }
  halo(c,0,-8,71+3*sin(t*3),'#ff883975')
  for(let j=0;j<20;j++){
   c.globalAlpha=(1-j/21)*(.32+.17*cos(t*3+j*2))
   c.fillStyle=j%2?light:'#ffea85';const len=8+22*(1-j/21)+7*sin(j*1.8+t)
   c.fillRect(-len/2+7*sin(t*2+j),5+j*2.2,len,1.6)
  }
  c.globalAlpha=1;c.rotate(.038*sin(t*1.6+i))
  function petal(angle,w,h,front){
   c.save();c.translate(0,3);c.rotate(angle)
   const grad=c.createLinearGradient(0,0,0,-h)
   grad.addColorStop(0,base);grad.addColorStop(.58,front?light:'#ffba58');grad.addColorStop(1,'#fff3bb')
   c.fillStyle=grad;c.strokeStyle='#ffe491';c.lineWidth=.75
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-4,-w*.7,-h*.6,0,-h);c.bezierCurveTo(w*.7,-h*.58,w,-3,0,0);c.fill();c.stroke()
   c.strokeStyle='#ffebad87';c.beginPath();c.moveTo(0,-2);c.lineTo(0,-h*.91);c.stroke();c.restore()
  }
  for(let a of [-1.21,1.21,-.84,.84,-.54,.54])petal(a,10,31,false)
  halo(c,0,-22,31,'#ffffb2')
  c.fillStyle='#fffed5';c.beginPath();c.moveTo(0,-17);c.quadraticCurveTo(-8,-21,2*sin(t*5),-35-1.5*cos(6*t));c.quadraticCurveTo(9,-20,0,-17);c.fill()
  for(let a of [-1.22,1.22,-.74,.74,0])petal(a,10,a===0?15:23,true)
  c.restore()
 }
 const box=host.querySelector('.lanterns')
 box.innerHTML=letters.map((x,i)=>'<button data-light="'+x.id+'" aria-label="拾取河灯 '+(i+1)+'"></button>').join('')
 if(!letters.length)box.innerHTML='<button aria-label="放一盏灯"></button>'.repeat(3)
 const buttons=[...box.children]
 if(!letters.length)buttons.forEach(b=>b.onclick=()=>document.querySelector('#release').click())
 function draw(ms){
  if(!host.isConnected)return
  if(!still)requestAnimationFrame(draw)
  if(!dirty&&ms-last<40)return
  last=ms
  const t=still?0:ms/1000
  if(!paused&&!still)target=offset+t/42
  phase=still?target:phase+(target-phase)*.08
  const index=Math.floor(phase)%3,part=phase%1,f=part*part*(3-2*part)
  const night=(index===0?f:index===1?1-f:0)
  const pal=sky[index].map((c,j)=>blend(c,sky[(index+1)%3][j],f))
  const label=phases[Math.round(phase)%3]+'　↻'
  if(toggle.textContent!==label)toggle.textContent=label
  if(W!==host.clientWidth||H!==host.clientHeight){
   W=host.clientWidth;H=host.clientHeight;bank=Math.floor(H*.45)
   canvas.width=W;canvas.height=H;shore.width=W;shore.height=bank;dirty=true
  }
  const moon=W*(.7+.055*sin(t*.052))
  if(dirty||t-prev>.23){paint(t,pal,moon,night);prev=t;dirty=false}
  ctx.drawImage(shore,0,0)
  ctx.fillStyle=pal[4];ctx.fillRect(0,bank,W,H-bank)
  for(let j=0;j<H-bank;j+=2){
   let u=j/(H-bank),dx=(.5+u*9)*(sin(j*.39+t*2)+sin(j*.83-t*1.2))
   const src=Math.max(0,bank-1-Math.floor((bank-2)*Math.pow(u,.77)))
   ctx.globalAlpha=.8-.53*u
   ctx.drawImage(shore,0,src,W,1,dx-12,bank+j,W+24,2)
  }
  ctx.globalAlpha=1
  for(let [a,b,k,v] of dust){
   ctx.globalAlpha=.17+.17*Math.sin(t*1.3+a*49)
   ctx.fillStyle='#9bdbdf';ctx.fillRect(a*W+sin(t+k*20)*8,bank+b*(H-bank),5+v*45,.7)
   ctx.globalAlpha=.37+.27*sin(k*80+t*2)
   ctx.fillStyle='#ffdc99';ctx.fillRect(moon+(a-.5)*(24+b*H*.37)+sin(t+k*22)*9,bank+b*(H-bank),2+v*12,.6+b)
   if(a<.22){ctx.globalAlpha=.45+.4*sin(t*1.7+k*20);circle(ctx,b*W+12*sin(t*.5+v*13),H*(.4+k*.51)+6*cos(t*.57+b*19),.7+v,'#ffdf86')}
  }
  ctx.globalAlpha=1
  for(let r of ripples){
   const k=(ms-r.ms)/1500;ctx.strokeStyle='rgba(255,224,165,'+Math.max(0,.52*(1-k))+')'
   ctx.beginPath();ctx.ellipse(r.x,r.y,6+65*k,2+15*k,0,0,pi*2);ctx.stroke()
  }
  ripples=ripples.filter(r=>ms-r.ms<1500)
  const count=letters.length||3
  for(let i=0;i<count;i++){
   let [u,v]=spots[i]
   if(count>6&&W<610){
    const columns=Math.min(5,Math.max(4,Math.floor(W/80))),rows=Math.ceil(count/columns)
    u=((i%columns)+.5)/columns;v=.55+Math.floor(i/columns)*.37/(rows-1)
   }
   let s=(.45+(v-.5)*1.65)*Math.min(1.35,W/605+.29)*(letters.length?1:.72)
   const x=u*W+sin(t*.34+3*i)*Math.min(W*.024,22),y=v*H+sin(t*1.2+i*2)*2.6
   const b=buttons[i]
   if(b){b.style.left=x+'px';b.style.top=y-10*s+'px';b.style.width=Math.max(44,s*68)+'px'}
   lotus(ctx,x,y,b?.matches(':hover,:focus-visible')?s*1.18:s,t+i*3,i)
  }
 }
 toggle.onclick=()=>{target=Math.round(target)+1;offset=target-performance.now()/42000;dirty=true;if(still)draw(performance.now())}
 host.addEventListener('pointerdown',e=>{let r=host.getBoundingClientRect();if(e.clientY-r.top>bank&&!still)ripples.push({x:e.clientX-r.left,y:e.clientY-r.top,ms:performance.now()})})
 offset-=performance.now()/42000
 draw(performance.now())
}
