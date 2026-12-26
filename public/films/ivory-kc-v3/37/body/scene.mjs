import {solve,frame,fraction,power,perfect,blend,compare,rates,volumes,ties,defaults} from './data-model.mjs'
export {defaults}
export const nativePalette=true,offsets=[0,8,16,24,32,40,48,56]
const {PI,sin,cos,exp,log10,sqrt,abs}=Math,T=2*PI
const wine='#7A1E3A',sea='#00647A',gold='#875607',pale='#625055',faint='#CCBEAC',ink='#231F23',paper='#FBF6E9',iris='#514287'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),mix=(a,b,f)=>a+(b-a)*f,clip=f=>Math.max(0,Math.min(1,f))
const add=(p,x,y)=>[p[0]+x,p[1]+y],to=(p,q,u)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)]
const step=(t,a,b)=>{const x=clip((t-a)/(b-a));return x*x*(3-2*x)}
const span=(t,a,b,c,d)=>step(t,a,b)*(1-step(t,c,d))
function at(t,...v){
 for(let j=2;j<v.length;j+=2)if(t<v[j])return mix(v[j-1],v[j+1],step(t,v[j-2],v[j]))
 return v.at(-1)
}
const num=(v,d=3)=>v.toFixed(d).replace('-','−')
const L=(s,z,e)=>s.lang==='zh'?z:s.lang==='en'?e:z+'   '+e
// Give successive labels separate turns while the drawing stays in motion.
function word(g,t,since,fn){
 const u=Math.min(...since.map(a=>abs(t-a)))
 fade(g,step(u,.005,.081),fn)
}
const fade=(g,f,fn)=>{if(f<.001)return;g.save();g.globalAlpha*=clip(f);fn();g.restore()}
function text(g,x,y,str,c=ink,n=25,w=480,anchor='center'){
 // Carry the drawing across a join while the old and new labels take turns.
 const a=g.globalAlpha
 if(a<=.5)return
 g.globalAlpha=a*step(a,.5,.91)
 g.fillStyle=c;g.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
 g.textAlign=anchor;g.textBaseline='middle';g.fillText(String(str),x,y,w)
 g.globalAlpha=a
}
function path(g,p,c,w=2,dash=[],fill=false){
 if(p.length<2)return
 g.beginPath();g.moveTo(...p[0])
 for(let j=1;j<p.length;j++)g.lineTo(...p[j])
 if(fill){g.closePath();g.fillStyle=c;g.fill();return}
 g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.stroke()
 if(dash.length)g.setLineDash([])
}
const line=(g,p,q,c=faint,w=2,d=[])=>path(g,[p,q],c,w,d)
const curve=(g,f,u=1,c=wine,w=3,n=144,d=[])=>path(g,seq(n+1,i=>f(u*i/n)),c,w,d)
const fill=(g,p,c)=>path(g,p,c,1,[],true)
function dot(g,p,c=wine,r=7,b=null,w=2){
 if(r<=0)return
 g.beginPath();g.arc(...p,r,0,T)
 if(c){g.fillStyle=c;g.fill()}
 if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}
}
function mark(g,p,i=0,r=7){
 if(i===0)dot(g,p,wine,r,paper,2)
 else {
  const a=r*1.15
  const z=[add(p,0,-a),add(p,a,0),add(p,0,a),add(p,-a,0),add(p,0,-a)]
  fill(g,z,paper);path(g,z,sea,2.7)
 }
}
function halo(g,p,r=7,c=gold){
 dot(g,p,c+'20',r*2.25);dot(g,p,c,r,paper);dot(g,p,paper,r*.34)
}
function ring(g,p,u,c=gold){
 if(u<=0||u>=1)return
 fade(g,4*u*(1-u),()=>dot(g,p,null,8+26*u,c,2))
}
function arrow(g,a,b,c=gold,w=2.7){
 const l=Math.hypot(a[0]-b[0],a[1]-b[1])
 if(l<1)return
 const u=Math.atan2(a[1]-b[1],a[0]-b[0]),v=s=>add(b,Math.min(.61*l,14)*cos(u+s),Math.min(.61*l,14)*sin(u+s))
 line(g,a,b,c,w);path(g,[v(.47),b,v(-.47)],c,w)
}
function tip(g,f,t,c=gold){
 if(t<=0||t>=1)return
 for(let j=9;j>0;j--)dot(g,f(Math.max(0,t-j*.004)),c+'49',6-j*.5)
 halo(g,f(t),6,c)
}
function axis(g,x,y,w,h,name='t'){
 line(g,[x,y-h],[x,y],pale+'af',1.8)
 arrow(g,[x,y],[x+w,y],pale,1.9)
 text(g,x+w+22,y,name,pale,23,51)
}
const val=(v,x)=>{const k=clip(x)*(v.length-1);return mix(v[Math.floor(k)],v[Math.ceil(k)],k%1)}
function brace(g,a,b,y,c,u=1){
 if(u===0)return
 const z=mix(a,b,u)
 line(g,[a,y],[z,y],c,2.8)
 for(const x of [a,z])line(g,[x,y-7],[x,y+7],c,2.6)
}
const base=compare(),{run,ref,mark:pin,simple}=base
export const landing=[704,468-ref*345/.68]
export const lab={
 chapter:7,title:['兩條曲線，一個金點','Two curves, one gold pin'],
 intro:['封閉球體模型。移動探針，改變金點、傳質強度或外部體積。平方根外推值可超過 1。','In a closed sphere model, move the probe, change the pin, transfer or receiver volume. The square root may extrapolate above 1.'],
 controls:[
  {key:'tick',label:['探針 τ','Probe τ'],min:0,max:64,step:1,value:16},
  {key:'tie',label:['金點 τ₀','Pin τ₀'],value:1,options:ties.map((v,i)=>[i,'1/'+(64/v),'1/'+(64/v)])},
  {key:'rate',label:['表面傳質 Bi','Surface transfer Bi'],value:1,options:rates.map((v,i)=>[i,String(v),String(v)])},
  {key:'volume',label:['外部與球體體積比 V','Receiver / sphere volume V'],value:0,options:volumes.map((v,i)=>[i,String(v),String(v)])}
 ],
 format:(k,v)=>k==='tick'?num(v/64,4):String(v),
 readout(p){
  const {run:r,t,state,simple,gap}=compare({...defaults,...p})
  const a=num(state.released,5),b=num(simple(t),5),d=num(gap,5),c=num(r.limit,4)
  return ['擴散 '+a+'，平方根 '+b+'。外推差值 '+d+'，擴散平衡上限 '+c+'。','Diffusion '+a+', square root '+b+'. Difference '+d+'. Diffusion limit '+c+'.']
 }
}
function wipe(g,t,a,b,fn,other){
 const f=step(t,a,b)
 fade(g,1-f,fn);fade(g,f,other)
}
const rgb=(p,q,u)=>'rgb('+p.map((v,i)=>Math.round(mix(v,q[i],clip(u)))).join(',')+')'
const tint=(u,w=false)=>rgb([248,242,230],w?[122,30,58]:[0,100,122],u)
const polar=(o,r,a)=>add(o,r*cos(a),r*sin(a))
function arc(g,o,r,u,c,w=3,a=-PI/2){
 if(u<=0||r<.01)return
 g.beginPath();g.arc(...o,r,a,a+u*T);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function sample(g,a,b,v,c=gold){
 for(let j=0;j<7;j++){
  const h=v-j*.02
  if(h>0&&h<1)dot(g,to(a,b,h),c,(5-j*.56)*span(v,0,.11,.89,1))
 }
}
function pointer(g,p,Q,c=gold,w=2){
 line(g,p,Q,c,w,[4,6]);dot(g,p,c,5,paper,1.7)
}
function cylinder(g,o,r,C,edge=sea){
 dot(g,o,tint(C),r,edge,2.3)
 curve(g,u=>add(o,r*cos(T*u),r*.31*sin(T*u)),1,edge+'a5',1.6,96,[5,6])
 curve(g,u=>add(o,r*.31*cos(T*u),r*sin(T*u)),1,edge+'82',1.6,96,[4,5])
}
const core=[280,294],outside=203
// A cross-section drawn with the exact spherical volume ratio. The interior and
// the well mixed receiver use the same concentration scale.
function shells(g,a,R=run,o=core,z=outside,{mesh=1,showFlow=0,guide=0,drift=0}={}){
 const b=z/Math.cbrt(1+R.volume),n=a.c.length
 dot(g,o,tint(a.bulk),z,sea,2.4)
 for(let k=n;k>0;k--)dot(g,o,tint(a.c[k-1]),b*k/n)
 if(mesh>0)fade(g,mesh,()=>{
  for(let k=1;k<n;k++)dot(g,o,null,b*k/n,'#FBF6E952',k%4===0?1.25:.72)
 })
 dot(g,o,null,b,paper,4.4);dot(g,o,null,b,wine,2)
 if(showFlow>0){
  for(let j=0;j<12;j++){
   const theta=T*(j+.5)/12,l=Math.min(1,a.J/6)
   const p=polar(o,b-28,theta),q=polar(o,b+Math.min(30,z-b-5),theta)
   fade(g,showFlow*Math.min(1,2*l),()=>{
    arrow(g,p,q,paper,4.8);arrow(g,p,q,wine,2.5)
    sample(g,p,q,(drift+(j%3)/3)%1,wine)
   })
  }
 }
 if(guide>0)fade(g,guide,()=>{
  const p=add(o,b,0)
  line(g,o,p,paper,6);line(g,o,p,ink,2.3)
  for(let j=0;j<=n;j+=4)dot(g,add(o,b*j/n,0),ink,3,paper,1)
  dot(g,p,wine,6,paper)
 })
 return b
}
function key(g,x,y,v,c,style=0,w=215,size=25){
 const d=style?[9,6]:[]
 line(g,[x,y],[x+47,y],c,3.6,d)
 if(!style)dot(g,[x+23,y],c,6,paper)
 else mark(g,[x+23,y],1,6)
 text(g,x+62,y,v,c,size,w,'left')
}
function axes(g,x=592,y=468,w=560,h=345,n='τ',yName='F'){
 axis(g,x,y,w+12,h,n)
 text(g,x-16,y-h-19,yName,wine,27,112)
}
function shellNote(g,s,T,sub){
 text(g,280,49,T,wine,27,463)
 text(g,280,551,sub,sea,26,469)
}
function unroll(g,t){
 const a=step(t,1,1.95),b=step(t,2,2.95),S=704+336*a
 const lead=[704,468],height=468-landing[1]
 line(g,landing,lead,gold,2.5,[5,5])
 line(g,[592,468],lead,gold,5)
 fade(g,step(t,.93,1.12),()=>{
  for(let i=0;i<4;i++){
   const x=592+112*i
   if(x>=S)continue
   brace(g,x+4,Math.max(x+4,Math.min(x+108,S)),498,gold)
  }
  line(g,[S,468],[S,468-height*(1+b)],gold,3,[5,6])
  const y=468-height
  for(let j=0;j<2;j++)if(!j||b>0){
   const p=468-j*height,q=p-height*(j?b:1)
   line(g,[S+14,p],[S+14,q],gold,2.7)
   for(const v of [p,q])line(g,[S+7,v],[S+21,v],gold,2.6)
  }
  halo(g,[S,y-height*b],7,gold)
  text(g,1040,538,'4τ₀',gold)
  word(g,t,[2],()=>text(g,1110,y-23,t<2?'?':'2F₀',gold,25,115))
 })
}
function opening(g,s,t){
 const w=step(t,4.84,5.11),collapse=step(t,5.01,6.65),revive=step(t,6.92,7.88)
 const x=u=>592+560*u,y=v=>468-v*345/.68
 const a=frame(run,pin)
 fade(g,1-w+revive,()=>{
  shells(g,a,run,core,outside,{mesh:step(t,7,7.94),showFlow:1-step(t,1.8,3.1),drift:t*.63})
  arc(g,core,outside+9,ref*step(t,0,.87),wine,6)
  shellNote(g,s,L(s,'球體與接收空間','Sphere and receiver'),'F₀ = '+num(ref,4))
 })
 fade(g,1-w,()=>{
  axes(g)
  const f=step(t,0,.95)
  curve(g,u=>[x(.2*u),y(fraction(run,u*pin))],f,wine,4.8)
  tip(g,u=>[x(.2*u),y(fraction(run,u*pin))],f,wine)
  fade(g,1-step(t,3.1,3.89),()=>unroll(g,t))
  const shape=(u,n=.5)=>[x(u),y(ref*(5*u)**n)]
  const draw=step(t,1.92,2.91)
  curve(g,u=>shape(u),draw,sea,4,163,[12,6]);tip(g,u=>shape(u),draw,sea)
  fade(g,step(t,2.01,2.34),()=>{
   const n=at(t,4,.5,4.38,.32,4.85,.588,5,.5)
   const f=step(t,3.23,3.92)
   word(g,t,[4],()=>text(g,873,70,t<4?'F = k √τ':'F = k τⁿ     n = '+num(n,2),sea,34,538))
   fade(g,f*(1-step(t,3.82,4.05)),()=>{
    const p=shape(.2),q=shape(.61)
    pointer(g,p,[878,384],gold)
    text(g,955,398,'k = F₀ / √τ₀',gold,27,264)
    dot(g,q,null,8+(1-f)*26,sea,2.6)
   })
   fade(g,step(t,3.92,4.1),()=>{
    for(const h of [.31,.39,.45,.53,.58])curve(g,u=>shape(u,h),1,iris+'57',2)
    curve(g,u=>shape(u,n),1,wine,4.4)
    halo(g,shape(.88,n),7,wine)
   })
  })
  text(g,704,539,'τ₀',gold)
  halo(g,landing,9);ring(g,landing,t%1)
 })
 fade(g,w*(1-revive),()=>{
  const o=core,r=185,B=1-.5*collapse
  dot(g,o,wine+'10',r,wine,2)
  for(let i=1;i<=5;i++)dot(g,o,null,r*(1-i*.1),wine+'52',1.35)
  cylinder(g,o,r*B,.72)
  arrow(g,o,add(o,r*B,0),paper,3.7)
  dot(g,o,paper,5)
  shellNote(g,s,L(s,'半徑均勻縮小','Uniform radius loss'),'R / R₀ = '+num(B,2))
  const X=v=>592+520*v,Y=v=>468-330*v
  axes(g,592,468,520,334,'kτ')
  text(g,854,64,'F = 1 − (1 − kτ)³',wine,34)
  curve(g,u=>[X(u),Y(1-(1-u)**3)],1,wine+'66',2)
  curve(g,u=>[X(u),Y(1-(1-u)**3)],1-B,wine,4)
  const p=[X(1-B),Y(1-B**3)]
  line(g,p,[p[0],468],wine,2,[5,6])
  pointer(g,p,[590,p[1]],gold);halo(g,p)
  text(g,884,554,'V / V₀ = '+num(B**3,3),sea,29)
  for(let j=0;j<8;j++){
   const p=[784+j*41,377]
   dot(g,p,paper,13,sea,2)
   dot(g,p,sea,13*sqrt(clip(B**3*8-j)))
  }
 })
 fade(g,revive,()=>profile(g,s,a,step(t,7,8.01),0))
}
function profile(g,s,a,f=1,bulb=0,h=0){
 const x=u=>592+442*u,Y=c=>469-329*c,n=a.c.length
 axes(g,592,469,560,349,'r / R','C')
 const pivot=[x(1),Y(a.wall)],ext=[x(1),Y(a.bulk)],A=[x(0),Y(a.c[0])]
 const q=[A,...a.c.map((v,j)=>[x((j+.5)/n),Y(v)]),pivot]
 const cutoff=1+Math.floor((q.length-1)*f)
 const points=q.slice(0,cutoff)
 points.push(to(q[cutoff-1],q[cutoff]||pivot,f*(q.length-1)%1))
 fill(g,[[x(0),469],...points,[points.at(-1)[0],469]],sea+'14')
 path(g,points,sea,4)
 points.slice(1,-1).forEach(p=>dot(g,p,sea,3.6,paper,1))
 line(g,[x(1),123],[x(1),469],pale,2,[4,8])
 line(g,ext,add(ext,111,0),wine,4.1)
 line(g,pivot,ext,gold,3.3,[5,5]);halo(g,pivot,7)
 dot(g,ext,wine,7,paper,2)
 text(g,592,506,'0',pale,23);text(g,x(1),506,'1',pale,23)
 text(g,814,66,L(s,'球內濃度','Interior profile'),sea,25,403)
 text(g,1117,66,'Cᵦ = '+num(a.bulk,2),wine,24,192)
 if(bulb>0)fade(g,bulb,()=>{
  const q=add(pivot,35,0),b=add(ext,35,0)
  line(g,q,b,gold,3)
  for(const p of [b,q])line(g,add(p,-9,0),add(p,9,0),gold,3)
  if(b[1]-q[1]>53)text(g,1135,(b[1]+q[1])/2,'ΔC',gold,26,92)
  text(g,864,551,'ΔC = C(1) − Cᵦ = '+num(a.wall-a.bulk,3),gold,26,532)
 })
 if(h>0){
  const j=Math.min(n-1,Math.floor(h*n))
  halo(g,q[j+1],6);dot(g,core,null,(j+.5)*outside/Math.cbrt(2)/n,gold,3)
 }
}
function transport(g,s,t){
 const z=at(t,8,pin,9.29,0,9.68,0,10.6,.026,11.99,.055,12.88,.082,13.95,.163,15,.369,15.96,1)
 const a=frame(run,z),b=step(t,13.87,14.14)
 const u=step(t,10.95,11.95),j=at(t,8,0,8.9,1,9.08,0,10.02,.99,10.98,.42,12,1,12.33,0)
 const r=shells(g,a,run,core,outside,{mesh:1,guide:1-b,showFlow:step(t,9.5,10.35),drift:t*1.56})
 text(g,280,49,L(s,'等體積，無外流','Equal volumes, no drain'),wine,27,463)
 word(g,t,[11,12,15],()=>text(g,280,551,t<11?'τ = Dt / R²':t<12?'A = 4πr²':t<15?'Bi = 3     V = 1':'F∞ = 1 / 2',sea,26,469))
 if(t>10.94&&t<12.11)fade(g,span(t,10.94,11.09,11.93,12.11),()=>{
  const r0=r*(.3+.7*u)
  dot(g,core,null,r0,gold,5)
  curve(g,f=>add(core,r0*cos(T*f),.38*r0*sin(T*f)),1,paper,2.5)
 })
 fade(g,1-b,()=>profile(g,s,a,1,step(t,11.95,12.44),j))
 fade(g,b,()=>{
  axes(g);text(g,869,71,'F = 1 − M',wine,31)
  const pos=v=>[592+560*v,468-623*fraction(run,v)]
  line(g,[592,156.5],[1152,156.5],pale,1.8,[6,7])
  text(g,543,156.5,'½',pale,26)
  curve(g,pos,z,wine,4.5);halo(g,pos(z),7)
  const k=step(t,15.02,15.94)
  const p=[607,554],q=[1137,554],cut=to(p,q,a.mass)
  line(g,p,cut,sea,14);line(g,cut,q,wine,14);dot(g,cut,gold,7,paper,2)
  text(g,719,510,'M = '+num(a.mass),sea,24)
  text(g,1031,510,'F = '+num(a.released),wine,24)
  if(k>0)ring(g,cut,k)
  halo(g,pos(pin))
 })
}
// The gold point travels continuously through a change to logarithmic paper.
function logarithms(g,s,t){
 const k=step(t,16.9,17.96),zoom=step(t,15.91,16.83)
 const center=to(core,[264,298],zoom)
 const lo=1/64,hi=.5,low=1/16
 const scale=frame(run,at(t,16,1,16.96,pin,18,.03125,19,.034,19.89,pin,20.98,pin,21.70,pin*2,21.98,pin*2,22.69,pin*4,23.03,pin*4,23.25,.053,24,.23))
 const z=scale.t
 const x=v=>592+560*mix(v*(1+zoom),Math.log2(v/lo)/5,k)
 const y=v=>468-mix(623*v,354*Math.log2(v/low)/4,k)
 const P=v=>[x(v),y(fraction(run,v))],H=v=>[x(v),y(simple(v))]
 const lowT=mix(.0001,lo,k),highT=1-.5*zoom
 axes(g,592,468,560,370,'τ','F')
 curve(g,v=>P(mix(lowT,highT,v)),1,wine,4.8,272)
 halo(g,P(pin),8);ring(g,P(pin),step(t,16,16.94))
 fade(g,step(t,17.56,17.93),()=>{
  for(let i=0;i<6;i++){
   const v=lo*2**i,q=x(v)
   text(g,q,505,'1/'+Math.round(1/v),pale,21)
   line(g,[q,472],[q,104],pale+'5f',1.5,[5,7])
  }
  for(let i=0;i<5;i++){
   const h=y(low*2**i)
   line(g,[592,h],[1152,h],pale+'56',1.5,[5,7])
   text(g,544,h,i<4?'1/'+(16/2**i):'1',pale,20,63)
  }
  text(g,863,554,L(s,'每一格都加倍','Each step doubles the value'),pale,24,560)
 })
 fade(g,step(t,17.94,18.13),()=>{
  const b=step(t,18,18.92),Q=f=>H(lo*2**(5*f))
  curve(g,Q,b,sea,3.2,143,[9,6]);tip(g,Q,b,sea)
  key(g,605,46,'k √τ',sea,1,111)
  key(g,863,46,L(s,'擴散','Diffusion'),wine,0,274)
 })
 const n=power(run,z),slope=n*354/4/(560/5),p=P(z)
 const window=step(t,22.96,23.18),D=51+26*window
 fade(g,step(t,18.92,19.21),()=>{
  if(window>0){
   const l=z/1.51,r=z*1.51,a=P(l),b=P(r)
   fill(g,[[a[0],468],a,b,[b[0],468]],gold+'20')
   line(g,a,b,gold,4);dot(g,a,gold);dot(g,b,gold)
  }
  fade(g,1-window,()=>{
   const a=add(p,-D,slope*D),b=add(p,D,-slope*D),q=[b[0],a[1]]
   fill(g,[a,q,b],gold+'24');path(g,[a,q,b],gold,2.6,[6,5])
   line(g,a,b,gold,4.7);halo(g,p)
  })
 })
 const b=step(t,18.77,19.06)
 fade(g,1-b,()=>{
  shells(g,scale,run,center,197,{mesh:1,showFlow:.74,drift:t})
  text(g,255,49,L(s,'封閉球體','Closed sphere'),sea,26,392)
  word(g,t,[18],()=>text(g,255,550,t<18?'τ₀ = 1/16':'n = 1/2',gold,29))
 })
 fade(g,b,()=>{
  text(g,277,83,'n = d log F / d log τ',wine,31,419)
  const l=[90,405],a=[434,405],q=[434,405-344*slope]
  const m=window?(Math.log(fraction(run,z*1.51)/fraction(run,z/1.51))/(2*Math.log(1.51))):n
  q[1]=405-344*m*354/4/(560/5)
  fill(g,[l,a,q],gold+'1b');path(g,[l,a,q],gold,2.4,[6,5]);line(g,l,q,wine,4.7)
  dot(g,l,gold);dot(g,q,wine);arc(g,l,51,Math.atan((405-q[1])/344)/T,gold,3.1,-Math.atan((405-q[1])/344))
  text(g,262,437,'Δ log τ',pale,23)
  text(g,420,q[1]-35,'Δ log F',wine,23,132)
  ring(g,p,t%1,gold)
  text(g,263,505,window>.5?L(s,'區間斜率','Window slope')+'  '+num(m,2):'n ≈ '+num(n,2),gold,34,446)
  text(g,262,559,'τ = '+num(z,4),pale,23)
 })
}
// A separate, deterministic sketch. No points or fitted coefficients from
// the study appear in this diagram.
const synth=seq(20,i=>{const t=(i+1)/64;return [t,fraction(run,t)+.023*sin(14.4*i)+.014*cos(5*i+.3)]})
function tradeRun(){
 const other=solve(12,1)
 let a=0,b=pin
 for(let j=0;j<28;j++)if(fraction(other,(a+b)/2)<ref)a=(a+b)/2;else b=(a+b)/2
 return {other,ratio:(a+b)/(2*pin)}
}
const trade=tradeRun()
function compareFit(g,s,t){
 const focus=step(t,25.88,26.28),shift=step(t,30.84,31.17)
 const X=v=>mix(mix(592,120,focus),592,shift)+mix(mix(560,1035,focus),560,shift)*v/.3125
 const y=v=>mix(468-598*v,442-505*v,focus)
 const end=step(t,23.91,24.87),turn=step(t,24.98,25.93),unroll=step(t,26.82,27.78)
 const F=v=>ref*(v/pin)**(.5-.153*turn)
 const ideal=v=>[X(v),y(fraction(run,v))],fit=v=>[X(v),y(F(v))]
 fade(g,1-focus,()=>{
  text(g,272,86,L(s,'垂直偏差示意','Illustrative residuals'),pale,26,449)
  line(g,[76,282],[470,282],pale,2)
  synth.forEach(([u,value],i)=>{
   const h=995*(value-F(u)),x=86+19.6*i
   if((i+1)/20<=end){line(g,[x,282],[x,282-h],h>=0?wine:sea,5.8);dot(g,[x,282-h],h>=0?wine:sea,4)}
  })
  text(g,269,456,'Σ (Fᵢ − ŷᵢ)²',wine,30)
  text(g,268,540,turn>0?'AIC = 2k − 2 log L̂':'F = k √τ',gold,28,417)
  axes(g)
  text(g,868,64,turn>.45?'F = k τⁿ':'F = k √τ',sea,31)
  curve(g,fit,.3125,sea,3.5,112,[8,6])
 })
 fade(g,1-shift,()=>{
  const Y=i=>mix(y(synth[i][1]),354,focus*step(t,26.2,26.88))
  if(focus>.04){
   const k=step(t,27.83,28.29),b=step(t,28.81,29.35)
   fade(g,focus,()=>text(g,640,60,L(s,'合成研究，流程示意','Synthetic study, schematic'),pale,25,776))
   fade(g,step(t,26.94,27.34),()=>{
    const P=j=>[X(.015625+.296875*j),243-128*(1-exp(-3*j))]
    curve(g,P,1,pale+'5d',2.4,172,[5,6]);curve(g,P,.63*unroll,sea,5.1)
    halo(g,P(.63*unroll),7,sea)
    text(g,158,122,L(s,'五個擬合','Five fits'),sea,24,243,'left')
    text(g,758,204,L(s,'無雜訊參考曲線前段','Earlier clean reference'),sea,24,623)
    const Z=step(t,27.46,27.99)
    for(let i=0;i<5;i++){
     const p=[290+i*50,213],q=[290+i*50,256]
     if(Z>0){arrow(g,p,to(p,q,Z),sea,2);dot(g,to(p,q,Z),sea,4)}
    }
   })
   fade(g,k,()=>{
    text(g,641,284,L(s,'有限接收空間，直接擬合','Finite receiver, fitted directly'),wine,24,811)
    const l=169,r=mix(169,1155,step(t,28.07,28.95))
    brace(g,l,r,314,wine);halo(g,[r,314],5,wine)
   })
   text(g,641,411,L(s,'同一組評分點','Same scoring points')+'   N = 20',pale,25,644)
   fade(g,b,()=>{
    line(g,[640,449],[640,479],gold,2.5)
    word(g,t,[30],()=>text(g,640,514,t<30?'AIC = −179.924':L(s,'擬合條件有別','Different fitting conditions'),wine,31,763))
    if(t>29&&t<30)brace(g,500,780,552,gold,span(t,29.06,29.78,29.91,30))
    if(t>=30)fade(g,step(t,30,30.31),()=>{
     for(let i=0;i<6;i++){
      const angle=T*i/6,q=.78*step(t,30,30.81)
      dot(g,[1115+cos(angle)*76*q,516+sin(angle)*53*q],null,7,gold,2.7)
     }
     text(g,1115,516,'?',gold,23,50)
    })
   })
  }
  synth.forEach(([u,v],i)=>{
   const p=[X(u),Y(i)],start=fit(u),f=step(end,(i-.5)/20,(i+.93)/20)
   if(f<=0)return
   if(focus<1)line(g,start,to(start,p,f),gold,2.5)
   const a=to(start,p,f)
   dot(g,a,wine,7,paper,2)
   if(t>26&&t<27&&i===Math.floor((t-26)*20))halo(g,a,8)
  })
 })
 fade(g,shift,()=>{
  const z=at(t,31,.31,31.48,pin,32,.189)
  axes(g,592,442,560,305)
  const alt=v=>[X(v),y(fraction(trade.other,trade.ratio*v))]
  curve(g,ideal,.3125,wine,4);curve(g,alt,.3125,sea,4,185,[9,6])
  line(g,[X(z),442],[X(z),120],gold,2,[6,7])
  halo(g,ideal(z),7,wine);mark(g,alt(z),1,7)
  key(g,619,68,'Bi = 3',wine);key(g,896,68,'Bi = 12',sea,1)
  const v=frame(run,z),w=frame(trade.other,trade.ratio*z)
  shells(g,v,run,[158,289],108,{mesh:0});shells(g,w,trade.other,[412,289],108,{mesh:0})
  text(g,279,72,L(s,'等體積示例','Equal-volume example'),pale,25,436)
  text(g,158,440,'D₁ = 1',wine,24);text(g,412,440,'D₂ ≈ '+num(trade.ratio,2),sea,24)
  text(g,867,530,'Bi = kₘ R / D',gold,30)
 })
}
function sizes(g,s,t){
 const u=step(t,31.94,32.89),shift=step(t,36.11,36.94)
 const z=at(t,32,0,33,.002,34,.011,35,.03125,35.84,.125,36.08,.125,36.99,.083,38,.038,39,.13,40,.30)
 const a=[142,294],b=to([410,289],[386,294],u),r=77,R=r*(1+u)
 const X=v=>592+560*v/.34375,Y=v=>468-351*v
 const P=(v,i)=>[X(v),Y(i===2?blend(v):perfect(v,i+1))]
 const reveal=step(t,32.9,33.99)
 // Spheres here represent radii, with average shade tied to remaining mass.
 for(const [o,h] of [[a,r],[b,R]]){
  const m=1-perfect(z,h/r)
  cylinder(g,o,h,m)
  if(reveal>0)fade(g,reveal,()=>dot(g,o,null,h-2.4,paper,4))
  arrow(g,o,add(o,h,0),wine,2.7);dot(g,o,wine,5)
  text(g,o[0],o[1]-h-28,h===r?'R':num(h/r,1)+' R',wine,25)
 }
 word(g,t,[36],()=>text(g,284,56,t<36?L(s,'固定擴散係數','Fixed diffusivity'):L(s,'相同初始濃度','Equal initial concentrations'),sea,25,477))
 word(g,t,[34],()=>fade(g,1-shift,()=>text(g,277,543,t<34?'C(R) = 0':'T ∝ R² / D',gold,30)))
 fade(g,shift,()=>{
  const v=step(t,37,37.93)
  for(let j=0;j<9;j++){
   const o=to(j?b:a,[89+47*j,515],step(v,j/15,j/15+.45))
   dot(g,o,j?sea:wine,14,paper,2)
  }
  text(g,280,567,'R³ + (2R)³ = 9R³',gold,26)
 })
 axes(g);key(g,597,53,'R',wine,0,62);key(g,755,53,'2R',sea,1,91)
 const U=step(t,37.96,38.93)
 for(let i=0;i<2;i++){
  const q=v=>P(v,i),grow=step(t,32.94,34.18)
  if(grow>0)curve(g,v=>q(v*.34375),grow,i?sea:wine,3.6,185,i?[9,5]:[])
  mark(g,q(z),i,8)
 }
 if(t<36.7)fade(g,span(t,33.87,34.12,36.11,36.63),()=>{
  const f=.03125,h=Y(perfect(f)),a=X(f),b=X(f*4)
  line(g,[592,h],[b,h],gold,2.2,[5,6])
  for(const x of [a,b]){
   line(g,[x,h],[x,468],gold,2,[5,5]);dot(g,[x,h],gold,6,paper)
   text(g,x,511,x===a?'τ*':'4τ*',gold,23)
  }
  brace(g,592,b,551,gold,step(t,34.84,35.83))
 })
 fade(g,U,()=>{
  curve(g,v=>P(v*.34375,2),1,gold,4)
  halo(g,P(z,2),7,gold)
  text(g,1050,53,L(s,'合併','Blend'),gold,26,232)
  text(g,860,544,'F = (F₁ + 8F₂) / 9',gold,30)
 })
}
function account(g,s,t){
 const z=at(t,40,.013,41,.045,43,.073,44,.25,45,.36)
 const n=t<44.33?12:24,r=solve(3,1,n),a=frame(r,z),b=step(t,42.76,43.14),k=step(t,43.93,44.14)
 const h=shells(g,a,r,core,outside,{mesh:1,showFlow:.54,drift:t*1.37})
 const idx=at(t,41.87,19,42.35,1,42.95,23)
 if(t<43.11)fade(g,1-b,()=>{
  dot(g,core,null,h*idx/24,paper,7)
  dot(g,core,null,h*idx/24,gold,3)
  const p=polar(core,h*idx/24,-.4),q=polar(core,h*idx/24,.4)
  line(g,p,[657,156],gold,2,[6,7]);line(g,q,[657,426],gold,2,[6,7]);halo(g,p,6);halo(g,q,6)
 })
 text(g,280,49,L(s,'封閉模型','Closed model'),wine,27,463)
 word(g,t,[44],()=>text(g,280,551,t<44?'M + F = 1':'N = '+n,sea,26,469))
 fade(g,1-b,()=>{
  const u=step(t,40,40.9),x=875
  const surface=(x,v)=>[x+34*sin(PI*v),150+272*v]
  const left=seq(51,i=>surface(x-215,i/50)),mid=seq(51,i=>surface(x,i/50)),right=seq(51,i=>surface(x+210,i/50))
  fill(g,[...left,...mid.slice().reverse()],tint(.77))
  fill(g,[...mid,...right.slice().reverse()],tint(.35))
  path(g,mid,wine,5)
  const flow=(t-40)*1.34
  for(let j=0;j<4;j++){
   const p=surface(x,.14+j*.24),a=add(p,-77,0),b=add(p,77,0)
   arrow(g,a,b,paper,5.7);arrow(g,a,b,wine,2.7)
   sample(g,a,b,(flow+j/4+2)%1,gold)
  }
  text(g,879,77,L(s,'共用界面放大圖','Shared face, enlarged'),wine,26,612)
  const merge=step(t,42,42.8)
  text(g,756+36*merge,483,'− J',wine,31)
  text(g,1020-36*merge,483,'+ J',sea,31)
  word(g,t,[42],()=>fade(g,u,()=>text(g,881,559,t<42?'ΔMᵢ = (Jᵢ₋₁ − Jᵢ) Δτ':'− J + J = 0',ink,27,526)))
 })
 fade(g,b*(1-k),()=>{
  text(g,875,86,L(s,'內部與接收空間','Interior and receiver'),sea,24,576)
  const ctr=[867,303],r=142
  arc(g,ctr,r,a.mass,sea,49);arc(g,ctr,r,a.released,wine,49,-PI/2+a.mass*T)
  halo(g,polar(ctr,r,-PI/2+a.mass*T))
  text(g,...ctr,'1.0000',ink,37)
  text(g,721,539,'M = '+num(a.mass,4),sea,26)
  text(g,1033,539,'F = '+num(a.released,4),wine,26)
 })
 fade(g,k,()=>{
  const R=solve(3,1,12),A=solve(3,1,24)
  const x=v=>592+560*v/.375,y=v=>452-600*v
  const f=step(t,44.12,44.91)
  axes(g,592,452,560,323)
  curve(g,u=>[x(u*.375),y(fraction(R,u*.375))],1,wine,5.3)
  curve(g,u=>[x(u*.375),y(fraction(A,u*.375))],f,sea,3.2,163,[11,6])
  halo(g,[x(f*.375),y(fraction(A,f*.375))],7,sea)
  key(g,613,67,'12',wine);key(g,873,67,'24',sea,1)
  line(g,[x(.25),y(fraction(A,.25))],[x(.25),452],gold,2,[5,6])
  text(g,858,525,'F(¼)  '+num(fraction(R,.25),5)+'  →  '+num(fraction(A,.25),5),gold,26,596)
 })
}
function study(g,s,t){
 const u=step(t,45,45.94),v=step(t,46,46.93),e=step(t,47,47.92)
 // Qualitative transfers only. No arbitrary split of the reported 0.9750.
 const a=[257,293],r=154
 dot(g,a,sea+'12',r+43,sea,2)
 dot(g,a,wine+'10',r,wine,2)
 for(let j=1;j<=8;j++)dot(g,a,null,r*j/9,wine+'33',1.5)
 text(g,...a,'M',wine,40)
 text(g,a[0],a[1]-r-23,'B',sea,28)
 for(let j=0;j<12;j++){
  const A=polar(a,r-24,T*(j+.5)/12),B=polar(a,r+30,T*(j+.5)/12)
  arrow(g,A,B,wine,2.3);sample(g,A,B,(t*1.25+j/3)%1,wine)
 }
 const p=add(a,r+43,0),q=[720,293]
 arrow(g,p,to(p,q,u),gold,3.5)
 if(u>0)for(let i=0;i<3;i++)sample(g,p,to(p,q,u),((t-45)+i/3)%1,sea)
 text(g,256,50,L(s,'研究主算例示意','Study run, schematic'),wine,25,433)
 text(g,254,541,'M + B + Q = 1',wine,28)
 fade(g,step(t,45.08,45.75),()=>{
  text(g,599,250,'Q',gold,33)
  text(g,957,59,L(s,'已離開球體','Outside the sphere'),pale,25,473)
  const o=[960,292]
  dot(g,o,null,160,faint,31)
  g.save();g.lineCap='butt';arc(g,o,160,.975*v,wine,31);g.restore()
  if(v>0&&v<1)ring(g,polar(o,160,-PI/2+.975*v*T),v,wine)
  text(g,960,266,'F = B + Q',ink,29,224)
  fade(g,step(t,46.48,46.93),()=>text(g,960,331,'0.9750',wine,42))
  fade(g,step(t,47.03,47.36),()=>{
   text(g,866,532,'max |M + B + Q − 1| ≈ 3.11 × 10⁻¹³',gold,27,660)
   brace(g,982,1165,566,gold,e)
  })
 })
}
function averages(g,s,t){
 const r=183,threshold=Math.cbrt(.5),R=r*threshold
 const u=step(t,49,49.94),d=at(t,50,0,50.96,.28,51.61,.19,52.33,.31,53,.21,54,.27,54.88,.12,55.9,0)
 const P=[282,297],c=.55
 const v=step(t,48,48.96)
 dot(g,P,tint(c-d),r,sea,2.3);dot(g,P,tint(c+d),R)
 arc(g,P,r+8,v,sea,4)
 fade(g,u,()=>{
  dot(g,P,null,R,paper,5);dot(g,P,null,R,wine,2)
  arrow(g,P,add(P,R,0),paper,4.4);dot(g,P,wine,6,paper)
  text(g,281,548,'r* / R = ∛(1/2) ≈ 0.794',gold,26,449)
 })
 text(g,282,55,L(s,'假設截面','Illustrative snapshot'),sea,26,448)
 const x=q=>592+555*q,y=v=>462-343*v
 const w=step(t,52.88,53.76),a=c+d,b=c-d
 axes(g,592,462,555,350,w>.5?'r/R':'Vᵣ / V','C')
 function split(h){
  return mix(h**3,h,w)
 }
 const L0=x(0),M=x(split(threshold)),R0=x(1)
 fill(g,[[L0,462],[L0,y(a)],[M,y(a)],[M,462]],sea+'22')
 fill(g,[[M,462],[M,y(b)],[R0,y(b)],[R0,462]],wine+'15')
 line(g,[M,123],[M,462],pale,1.6,[5,6])
 path(g,[[L0,y(a)],[M,y(a)],[M,y(b)],[R0,y(b)]],sea,4)
 line(g,[L0,y(c)],[R0,y(c)],wine,3.5,[10,7])
 text(g,874,60,'C̄ = ½ ('+num(a,2)+' + '+num(b,2)+') = 0.55',wine,26,559)
 const f=at(t,48,0,49,.55,49.94,threshold,51,1,52,.3,53,0,54,1,55,.19,56,.52)
 const h=f<threshold?a:b,p=[x(split(f)),y(h)]
 halo(g,p);dot(g,P,null,r*f,gold,3)
 line(g,p,[p[0],462],gold,2,[5,6])
 text(g,869,547,w>.5?L(s,'按半徑讀取濃度','Concentration by radius'):L(s,'按體積份額讀取濃度','Concentration by volume share'),pale,23,631)
 if(w<.5&&u>.5){text(g,728,420,'½',sea,27);text(g,1013,420,'½',wine,27)}
}
// The probe and the movie call exactly the same comparison. Neither curve
// is capped at one. Both graph ranges adapt to include the unbounded law.
export function diagram(g,s,p=defaults,beacon=0){
 const model=compare(p)
 return plot(g,s,model,beacon)
}
function plot(g,s,{run:R,mark:m,t,state:a,ref:f,simple:h,gap},v){
 const z=Math.min(1,Math.max(.3125,t*1.13)),top=Math.max(.68,h(z)*1.07,R.limit*1.14)
 const X=a=>592+560*a/z,Y=v=>468-345*v/top
 const curveF=u=>[X(u),Y(fraction(R,u))],root=u=>[X(u),Y(h(u))]
 const B=curveF(t),H=root(t),M=[X(m),Y(f)]
 shells(g,a,R,core,outside,{mesh:1,showFlow:t===0?0:1,drift:v})
 shellNote(g,s,'Bi = '+num(R.bi,1)+'      V = '+num(R.volume,R.volume%1?2:0),'F∞ = V / (1 + V) = '+num(R.limit,3))
 axes(g)
 key(g,593,51,L(s,'擴散','Diffusion'),wine,0,194,23)
 key(g,856,51,L(s,'平方根','Square root'),sea,1,240,23)
 const limit=Y(R.limit)
 line(g,[592,limit],[1152,limit],gold,2.1,[5,7])
 text(g,541,limit,'F∞',gold,21,60)
 if(top>1&&R.limit<.94&&Y(R.limit)-Y(1)>23){
  line(g,[592,Y(1)],[1152,Y(1)],pale,1.4,[4,9])
  text(g,541,Y(1),'1',pale,20)
 }
 const N=156
 const dots=seq(N+1,i=>mix(m,t,i/N))
 fill(g,[...dots.map(curveF),...dots.reverse().map(root)],gold+'21')
 curve(g,u=>curveF(z*u),1,wine,4.4,168)
 curve(g,u=>root(z*u*u),1,sea,3.7,164,[10,7])
 line(g,[M[0],468],M,gold,2,[6,6])
 line(g,[B[0],468],[B[0],117],pale,1.6,[3,7]);line(g,B,H,gold,4)
 mark(g,B,0,9);mark(g,H,1,7)
 halo(g,M,7.6);ring(g,M,v%1)
 text(g,728,509,'F = '+num(a.released,4),wine,27,246)
 text(g,1026,509,'k√τ = '+num(h(t),4),sea,26,281)
 text(g,865,559,'τ = '+num(t,4)+'      Δ = '+num(gap,4),gold,25,543)
 return {M,B,H,limit}
}
function experiment(g,s,t){
 const z=at(t,56,.18,56.95,pin,57.94,.295,59,.25,60,.135,60.92,.32,61.96,1,62.87,pin,63.98,.25)
 const m=at(t,58,pin,58.35,.125,58.72,.03125,59,pin)
 const bi=at(t,59,3,59.34,.5,59.68,12,60,3)
 const volume=at(t,60,1,60.60,3,61.01,3,61.48,1)
 const R=solve(bi,volume),state=frame(R,z),a=fraction(R,m),h=x=>a*sqrt(x/m)
 plot(g,s,{run:R,t:z,state,mark:m,ref:a,simple:h,gap:h(z)-state.released},t)
}
const scenes=[opening,transport,logarithms,compareFit,sizes,(g,s,t)=>wipe(g,t,44.91,45.11,()=>account(g,s,t),()=>study(g,s,t)),averages,experiment]
export function draw(g,s){
 g.lineJoin='round';g.lineCap='round'
 if(s.params)return diagram(g,s,{...defaults,...s.params})
 const t=offsets[s.chapter]+s.cue+s.u
 for(let j=0;j<scenes.length;j++){
  const a=offsets[j],b=offsets[j+1]
  const f=(j?step(t,a-.105,a+.105):1)*(b?1-step(t,b-.105,b+.105):1)
  fade(g,f,()=>scenes[j](g,s,t))
 }
}
