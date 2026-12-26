import {norm,student,survival,studentTail,quantile,values,read,defaults,demo,counts,target,ratio,exceptionPairs,levels,historical,slice,bins,bounds} from './data-model.mjs'
export {defaults}
export const nativePalette=true,offsets=[0,10,21,34,42,49,54,59]
const {PI,sin,cos,floor,max,min,abs,round}=Math,T=2*PI
const ink='#231F23',paper='#FBF6E9',wine='#7A1E3A',gold='#875607',green='#365E4A',ash='#655459',light='#C8BAA5',blue='#245A7B',rose='#A12B4B'
const clamp=x=>min(1,max(0,x)),step=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const span=(x,a,b,c,d)=>step(x,a,b)*(1-step(x,c,d))
const mix=(a,b,t)=>a+t*(b-a),to=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]
const sc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
const loc=(lang,a,b)=>lang==='en'?b:lang==='zh'?a:a+'   '+b
const value=(x,n=2)=>x.toFixed(n)
function fade(g,t,fn){if(t<=.001)return;g.save();g.globalAlpha*=clamp(t);fn();g.restore()}
function path(g,a,c,w=2,fill=false,dash=[]){
 if(a.length<2)return
 g.beginPath();g.moveTo(...a[0]);for(const p of a.slice(1))g.lineTo(...p)
 if(fill){g.closePath();g.fillStyle=c;g.fill()}else{
  if(dash.length)g.setLineDash(dash)
  g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;g.stroke()
  if(dash.length)g.setLineDash([])
 }
}
function line(g,a,b,c=ink,w=2,dash=[]){path(g,[a,b],c,w,false,dash)}
function dot(g,p,r,c=ink,w=0){
 if(!(r>0))return
 g.beginPath();g.arc(...p,r,0,T)
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function diamond(g,[x,y],r,c){
 const a=[[x+r,y],[x,y+r],[x-r,y],[x,y-r]]
 path(g,a,c,0,true)
}
function pin(g,p,c=gold,r=8){
 dot(g,p,r*2,c+'24');dot(g,p,r+1.8,paper);dot(g,p,r,c);dot(g,p,r*.28,paper)
}
function text(g,s,x,y,c=ink,n=26,w=500,math=false){
 if(g.globalAlpha<.045)return
 g.font=(math?'italic ':'600 ')+n+'px '+(math?'"Cambria Math",Georgia,serif':'"Microsoft JhengHei","Segoe UI Symbol",Arial,sans-serif')
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(String(s),x,y,w)
}
function brace(g,p,q,c=gold,w=2,h=7){
 line(g,p,q,c,w)
 for(const [x,y]of [p,q])line(g,[x,y-h],[x,y+h],c,w)
}
function motion(g,p,q,t,c=gold,r=6,arc=0){
 const point=u=>[mix(p[0],q[0],u),mix(p[1],q[1],u)-arc*sin(PI*u)]
 const k=clamp(t)
 for(let j=1;j<=8;j++)dot(g,point(max(0,k-j*.025)),r*(1-j*.101),c+'59')
 pin(g,point(k),c,r)
}
const base=438
const tiny={cx:315,w:67,lo:65,hi:604,h:603}
const sceneView=f=>({cx:mix(537,tiny.cx,f),w:mix(122,tiny.w,f),lo:mix(78,tiny.lo,f),hi:mix(1192,tiny.hi,f),h:mix(763,tiny.h,f)})
export const landing=[537+122*demo.n,base]
export const anchor=[tiny.cx+tiny.w*demo.n,base]
const X=(v,t)=>v.cx+v.w*t
function bell(g,v,options={}){
 const {q=demo.n,t=demo.t,k=1,u=0,fill=1,marker=1,track=-1,ghost=0,height=1,scaleText=1}=options
 const C=x=>v.cx+v.w*x*k
 const Y=(x,d)=>base-v.h*height*d(x)/k
 const limit=(v.hi-v.cx)/(k*v.w),left=(v.lo-v.cx)/(k*v.w)
 const sample=(a,b,fn,n=150)=>sc(n,f=>{const x=mix(a,b,f);return [C(x),Y(x,fn)]})
 const end=[C(q),base]
 line(g,[v.lo,base],[v.hi,base],ash,1.9)
 for(let i=-6;i<=6;i++)if(C(i)>=v.lo+6&&C(i)<=v.hi-6){
  line(g,[C(i),base-5],[C(i),base+6],light,2)
  fade(g,scaleText,()=>{if(i===0||abs(i)===2)text(g,i===0?'0':i<0?'−2':'2',C(i),base+27,ash,20,68)})
 }
 fade(g,ghost,()=>path(g,sample(left,limit,norm),green+'60',2,false,[6,6]))
 path(g,[...sample(left,limit,norm),[v.hi,base],[v.lo,base]],green+'10',0,true)
 if(fill&&q<limit)fade(g,fill,()=>{
  path(g,[end,...sample(q,limit,norm,65),[v.hi,base]],gold+'6F',0,true)
  for(let i=0;i<24;i++){
   const x=mix(q,limit,i/24)
   line(g,[C(x),base],[C(x),Y(x,norm)],gold+'9A',1.6)
  }
 })
 path(g,sample(left,limit,norm),green,4.1)
 fade(g,u,()=>{
  path(g,sample(left,limit,student),wine,4)
  if(t<limit){
   path(g,[[C(t),base],...sample(t,limit,student,56),[v.hi,base]],wine+'4C',0,true)
   line(g,[C(t),base],[C(t),base-94],wine,2.9)
   diamond(g,[C(t),base],9,wine)
  }
 })
 if(marker&&q<limit)fade(g,marker,()=>{
  line(g,[C(q),base],[C(q),base-144],gold,3.1)
  pin(g,end,gold,7.8)
 })
 if(track>0&&track<1){
  const x=mix(max(-3,left),min(3.5,limit),track),p=[C(x),Y(x,norm)]
  line(g,[p[0],base],p,green+'88',2,[4,5]);pin(g,p,green,6)
  fade(g,u,()=>pin(g,[C(x),Y(x,student)],wine,6))
 }
 return end
}
const beads=sc(99,(_,i)=>quantile(survival,.5+abs((i+.5)/100-.5))*(i<50?-1:1))
function intro(g,x,L){
 const v=sceneView(step(x,2.93,3.84))
 const k=1+.47*span(x,4,4.96,5.49,6.47),f=span(x,7.02,7.58,9.6,10)
 const a=bell(g,v,{k,u:f,t:demo.t,marker:1-step(x,3.79,4.12)+step(x,8.94,9.97),track:x>=8?span(x,8,9.43,9.43,10):-1})
 fade(g,1-step(x,2.76,3.3),()=>{
  const b=step(x,1.05,1.93)
  for(let i=0;i<100;i++){
   const z=beads[i],p=[X(v,z),544],q=[X(v,z),base-v.h*norm(z)]
   const s=step(x,.003+.005*i,.45+.005*i),u=step(b,0,.64+.0032*i)
   fade(g,s,()=>{
    const t=to(p,q,u)
    if(i%4===0&&t[1]<base)line(g,[t[0],base],t,green+'37',1.3)
    dot(g,t,i===99?6:3.1,i===99?gold:green)
   })
  }
  text(g,'99%',a[0],base-174,gold,27,100)
  fade(g,step(x,1,1.8),()=>{
   const b=step(x,2,2.95),p=[a[0]+mix(30,246,b),base-62]
   brace(g,[a[0],p[1]],p,wine,2)
   pin(g,p,wine,7)
   text(g,b<.06?'1%':'?',p[0],p[1]-37,wine,29,100)
  })
 })
 fade(g,span(x,3,3.66,4.78,5.1),()=>{
  const m=step(x,3.47,4.03)
  const z=mix(-1.49,1.49,m),w=X(v,z*k)
  line(g,[v.cx,base-43],[w,base-43],blue,3)
  pin(g,[w,base-43],blue)
  const y=228
  text(g,'L = −r',898,y,wine,47,368,true)
  brace(g,[769,309],[1027,309],ash)
  motion(g,[769,309],[1027,309],step(x,3.56,4.62),blue,7)
  text(g,L('損失增加','Increasing loss')+'  →',898,365,ink,25,505)
 })
 fade(g,span(x,5,5.31,6.83,7.15),()=>{
  const z=step(x,5,5.9),more=step(x,6,6.89)
  const p=[860,base],h=145*z
  for(const [i,c]of [green,wine].entries()){
   const x0=p[0]+165*i,top=base-h*(1+i*more)
   line(g,[x0,base],[x0,base-h],c+'36',68)
   line(g,[x0,base],[x0,top],c,5)
   if(i)line(g,[x0,base-h],[x0,top],wine+'48',68)
   pin(g,[x0,top],c,7)
   text(g,i?'r < 0':'r > 0',x0,480,c,25,151,true)
  }
  text(g,L('方差增量','Added variance'),938,71,ink,25,470)
  fade(g,z,()=>text(g,'αr²',860,249,green,24,141,true))
  fade(g,more,()=>text(g,'+ γr²',1025,110,wine,24,151,true))
 })
 fade(g,span(x,7,7.23,7.87,8.12),()=>{
  text(g,L('損失','Loss')+'   L = −σz − J',924,167,ink,30,468)
  const u=step(x,7.21,7.88)
  line(g,[706,356],[1176,356],light)
  for(let i=0;i<28;i++){
   const y=318+50*sin(5.7*i)*sin(i*1.45)
   const b=i===11?u*132:0
   line(g,[706+17*i,356],[706+17*i,y-b],b?wine:green,3)
   dot(g,[706+17*i,y-b],4,b?wine:green)
  }
  fade(g,u,()=>{
   line(g,[905,224],[930,224],wine,2)
   text(g,'−J',959,224,wine,26,54,true)
  })
 })
 fade(g,span(x,8,8.23,9.71,10.02),()=>{
  text(g,'7,600',934,78,ink,31,420)
  const names=[L('擬合','Fit'),L('測試','Test'),L('未使用','Unused')]
  for(let i=0;i<76;i++){
   const j=i<32?0:i<68?1:2,z=i-[0,32,68][j]
   const t=step(x,8.01+.0141*i,8.34+.0141*i)
   const a=[729+5.44*i,139],b=[713+11.7*z,227+124*j]
   line(g,[a[0],a[1]-8],[a[0],a[1]+8],light,2)
   if(t>0)dot(g,to(a,b,t),4.6,[green,wine,ash][j])
  }
  for(let i=0;i<3;i++)fade(g,step(x,9.23+.08*i,9.48+.08*i),()=>{
   text(g,names[i]+'  '+['3,200','3,600','800'][i],928,270+i*124,[green,wine,ash][i],24,479)
  })
 })
}
// The graph on the right shows the start of each tail under the same
// horizontal and vertical scales. Pins use the full infinite integrals.
function tails(g,L,v,k=1,unlock=1,balance=1,trace=0,shine=0){
 const q=mix(v.n,v.t,unlock)
 const left=min(v.n,q)-.11,right=max(4.55,v.et+.91)
 const X=z=>666+525*(z-left)/(right-left)
 const height=137/max(norm(left),student(left))
 for(const [j,d]of [norm,student].entries()){
  const c=j?wine:green,y=228+j*249,t=j?q:v.n,mean=j?v.et:v.en
  const P=z=>[X(z),y-height*d(z)]
  const base=[X(t),y]
  const pct=100*(j?studentTail(t):survival(t))
  const z0=mix(t,right,trace)
  path(g,[base,...sc(117,u=>P(mix(t,right,u))),[X(right),y]],c+'2F',0,true)
  for(let m=0;m<34;m++){
   const z=t+(right-t)*m/34
   line(g,[X(z),y],P(z),c+'70',1.3)
  }
  line(g,[X(left),y],[X(right),y],ash,1.5)
  path(g,sc(130,u=>P(mix(left,right,u))),c,3.2)
  line(g,[base[0],y-109],base,j?wine:gold,3.2)
  if(j)diamond(g,base,8,wine);else pin(g,base,gold,6.5)
  text(g,(j?'t₅':'N')+'   '+value(pct,2)+'%',1062,y-134,c,26,266)
  text(g,(j&&unlock<.9999?'q  ':'VaR  ')+value(t*k),752,y+67,c,24,166)
  if(trace>0&&trace<1){
   const a=P(z0)
   line(g,a,[a[0],y],gold,2)
   pin(g,a,c,5.2)
  }
  fade(g,balance,()=>{
   const pos=X(mix(t,mean,balance)),h=y+4
   line(g,[X(t),h],[X(right),h],c,3)
   path(g,[[pos,h+1],[pos-10,h+20],[pos+10,h+20]],c,0,true)
   line(g,[pos,h],[pos,y-52],c,2.1,[4,5])
   dot(g,[pos,h],5,c)
   text(g,'ES  '+value(k*mean),1031,y+67,c,25,190)
   const z=step(shine,j*.48,j*.48+.49)
   if(z>0&&z<1){
    brace(g,[X(t),y-69],[mix(X(t),pos,z),y-69],gold,2.1)
    pin(g,[mix(X(t),pos,z),y-69],gold,5)
   }
  })
 }
}
function theory(g,x,L){
 const level=.99-.04*span(x,20,20.48,20.51,21)
 const v=x>=20?values(level):demo
 const t=step(x,15,15.94)
 const a=bell(g,tiny,{u:step(x,10.57,11.46),q:v.n,t:mix(v.n,v.t,t),track:x<12?step(x,10,11.94):-1})
 fade(g,span(x,10.03,10.31,11.93,12.36),()=>{
  const r=step(x,10.4,11),y=319
  for(const j of [-1,1])line(g,[939+j*112*r,211],[939+j*112*r,431],ash,2,[5,5])
  brace(g,[939-112*r,y],[939+112*r,y],blue,3)
  pin(g,[939,y],gold)
  text(g,'μ = 0      σ = 1',939,139,ink,35,442,true)
  text(g,'−1',827,473,blue,23,81)
  text(g,'+1',1051,473,blue,23,81)
  fade(g,step(x,11,11.79),()=>text(g,'ν = 5',939,233,wine,32,184,true))
 })
 const zoom=step(x,12,12.78)
 fade(g,span(x,12,12.34,20.68,21.14),()=>{
  for(const [j,y]of [228,477].entries()){
   line(g,[a[0],base+2],[mix(a[0],668,zoom),mix(base+2,y,zoom)],j?wine+'61':green+'62',1.7,[4,7])
  }
 })
 fade(g,step(x,12.29,12.88)*(1-step(x,20.93,21.22)),()=>{
  const w=step(x,14,14.67),b=step(x,16.9,18.23)
  if(w<1){
   g.save();g.beginPath();g.rect(639,30,584,298+258*w);g.clip()
   tails(g,L,v,1,t,b,x<14?step(x,12.66,13.87):step(x,14,14.99));g.restore()
  }else{
   const trace=x<15?step(x,14,14.99):x<17?step(x,15.93,16.98):x<18?step(x,17,17.98):x<19?step(x,18,18.99):step(x,19,19.96)
   tails(g,L,v,1,t,b,trace,step(x,18.02,19.83))
  }
 })
 fade(g,span(x,10,10.23,20.75,21.12),()=>{
  text(g,'N',149,100,green,27,97,true)
  line(g,[104,100],[121,100],green,4)
  text(g,'t₅',452,100,wine,27,97,true)
  line(g,[409,100],[427,100],wine,4)
  text(g,'p = '+value(v.p*100,1)+'%',318,540,ink,27,428)
 })
 fade(g,span(x,15.75,16.61,19.55,20.02),()=>{
  const a=step(x,16,16.8)
  const t=step(x,17.01,17.93)
  const p=[mix(144,314,t),353],q=[mix(501,314,t),353]
  const draw=(x,y,c)=>{dot(g,[x,y],10,paper);dot(g,[x,y],7,c)}
  fade(g,a*(1-step(x,17.81,18.16)),()=>{
   line(g,p,q,ink,4)
   path(g,[[314,353],[301,373],[327,373]],gold,1,true)
   draw(...p,green);draw(...q,wine)
  })
 })
}
const gridPt=i=>[691+42*(i%12),157+44*floor(i/12)]
export function tally(g,n,t,previous=0){
 const hi=max(n,previous,target)
 for(let i=0;i<72;i++){
  const p=gridPt(i)
  dot(g,p,8.5,light,1.6)
  const u=n>=previous?step(t*max(1,n-previous),i-previous-.5,i-previous+1):1-step(t*(previous-n),previous-i-1,previous-i)
  const keep=i<min(n,previous),show=keep?1:i<max(n,previous)?u:0
  if(i<hi&&show>0){
   const c=i<target?green:wine
   dot(g,p,8.7*show,c)
   if(!keep&&show<1)dot(g,p,17*show,c+'57',1.6)
  }
 }
 const y=(gridPt(24)[1]+gridPt(36)[1])/2
 line(g,[661,y],[1189,y],gold,2.4)
 text(g,'36',1210,y,gold,21,49)
}
const title=(g,L,name,v,n=26)=>text(g,name+'   '+v,925,82,ink,n,546)
const layers=(g,x,a,b,fn,r=.22)=>fade(g,span(x,a,a+r,b-r,b),fn)
function countsView(g,x,L){
 if(x<=21.22)theory(g,x,L)
 else{
  const z=span(x,24,24.33,27.54,28.13),k=1+.41*z*(.65+.35*cos(T*x))
  const t=span(x,25,25.45,25.99,26.37)
  const l=.99-.04*span(x,32,32.35,32.46,33.22)+.005*span(x,33.22,33.66,33.76,34)
  bell(g,tiny,{k,q:x>=32?values(l).n:demo.n,u:1-step(x,21.22,21.83)+t,track:-1})
  fade(g,z,()=>text(g,L('示意','Sketch')+'   σ',319,562,ash,22,284))
 }
 layers(g,x,21.22,25.99,()=>{
  const i=x<22?0:x<23?1:x<24?2:x<25?3:4,n=[36,36,68,62,55][i],old=[0,36,36,68,62][i]
  const k=step(x,[21.22,22,23,24,25][i],[21.96,22.97,23.94,24.94,25.9][i])
  tally(g,n,k,old)
  if(i===1)fade(g,span(k,0,.09,.9,1),()=>motion(g,anchor,[929,451],k,gold,7,-51))
  const names=[L('預期','Expected'),L('固定高斯預期','Fixed Gaussian target'),L('固定高斯','Fixed Gaussian'),'GARCH · N','GARCH · t']
  fade(g,i===0?1-step(x,21.91,22):span(x,21+i,21.12+i,21.86+i,22+i),()=>{
   title(g,L,names[i],n)
  })
  if(!i)fade(g,1-step(x,21.83,22),()=>text(g,'3,600 × 1% = 36',924,488,gold,30,429))
  if(i===2)fade(g,k*(1-step(x,23.86,24)),()=>text(g,'68 − 36 = 32',924,488,wine,30,429))
  if(i>=3)fade(g,span(x,21+i,21.08+i,21.87+i,22+i),()=>{
   const y=535
   const wave=u=>[690+457*u,y-45-19*sin((3+u*.7)*T*u)-13*sin(15*u)]
   path(g,sc(98,u=>wave(u*k)),i===3?green:wine,3.5)
   pin(g,wave(k),gold,6.7)
   text(g,'σ',650,490,ash,22,46,true)
  })
 })
 layers(g,x,26,27.98,()=>{
  const k=step(x,26,26.96),u=step(x,27,27.89)
  text(g,L('示意','Sketch')+'    L ÷ σ',922,89,ash,26,464)
  const P=(i,p)=>[685+16*i,285-88*p]
  for(let i=0;i<31;i++){
   const z=sin(i*1.77)*.88+.32*sin(i*5),s=1+.68*sin(i*.33)
   const q=P(i,mix(s*z,z,k))
   line(g,P(i,0),q,green,2.9);dot(g,q,4.6,green)
  }
  line(g,[671,285],[1184,285],ash,1.7)
  const y=mix(175,127,u)
  line(g,[676,y],[1186,y],gold,3.6)
  motion(g,[676,y],[1186,y],k,gold,6)
  text(g,'q × σ',925,508,ink,33,379,true)
  brace(g,[825,554],[888+145*u,554],wine,2.4)
 })
 layers(g,x,28,29.02,()=>{
  const t=step(x,28.04,28.93)
  tally(g,35,t)
  title(g,L,L('過濾歷史','Filtered history'),35)
  fade(g,t,()=>text(g,'35 / 3,600 ≈ 0.972%',930,500,green,27,459))
 },.11)
 layers(g,x,29.02,32,()=>{
  const u=step(x,29.08,29.91),k=step(x,30,30.93),z=step(x,31,31.96)
  text(g,L('示意','Sketch'),924,95,ash,24)
  for(const [j,y]of [160,237].entries()){
   line(g,[656,y],[1197,y],light)
   for(let i=0;i<8;i++){
    const px=679+68*i-47*(i%2)*u*j
    dot(g,[px,y],8,j?wine:green)
    if(j&&i%2&&u>.5)line(g,[px-21,y+16],[px,y+16],wine,2)
   }
  }
  fade(g,k,()=>{
   text(g,L('相鄰越線對數','Adjacent pairs'),925,318,ink,25)
   for(let i=0;i<14;i++){
    const t=step(k*14,i-1,i+1)
    dot(g,[674+38*i,376],5.7*t,wine);dot(g,[687+38*i,376],5.7*t,wine)
   }
   text(g,L('固定高斯','Fixed Gaussian')+'   14',924,425,wine,25)
   text(g,L('過濾歷史','Filtered history')+'   0',924,479,green,25)
   for(let j=0;j<14;j++)fade(g,step(z*14,j-1,j+1),()=>brace(g,[671+38*j,396],[690+38*j,396],gold,1.6,3))
  })
 })
 layers(g,x,32,34,()=>{
  const n=4,X=i=>719+i*140,Y=m=>466-1.88*m
  text(g,L('過濾歷史','Filtered history'),924,65,green,26,511)
  for(let i=0;i<n;i++){
   const k=step(x,32+i*.42,32.41+i*.42)
   const expected=round(36*(100-levels[i])),seen=historical[i]
   const a=X(i)
   line(g,[a,466],[a,475],light,2)
   text(g,levels[i]+'%',a,508,ash,20,106)
   if(k<=0)continue
   line(g,[a-19,466],[a-19,Y(expected*k)],gold,4)
   line(g,[a+19,466],[a+19,Y(seen*k)],green,4)
   dot(g,[a-19,Y(expected*k)],6,gold);diamond(g,[a+19,Y(seen*k)],8,green)
   fade(g,k,()=>{
    text(g,expected,a-27,Y(expected*k)-27,gold,21,62)
    text(g,seen,a+27,Y(seen*k)-27,green,21,62)
   })
  }
  line(g,[659,466],[1191,466],ash,2)
  text(g,L('目標','Target')+'  ●',785,558,gold,21,231)
  text(g,L('實際','Observed')+'  ◆',1068,558,green,21,231)
 })
}
function stress(g,x,L){
 const v=step(x,34,34.92),p=step(x,35,35.87)
 const t=step(x,36,36.96),z=step(x,37,37.89)
 const shift=span(x,35.14,36.74,41.6,42),k=1+.32*v-.32*step(x,35,36)
 const view={...tiny,w:mix(67,60,shift),cx:mix(315,236,shift)}
 bell(g,view,{k,marker:1-v+step(x,41.19,42),u:0,track:x<35?step(x,34,35):-1,scaleText:1-shift})
 fade(g,shift,()=>{
  const x0=view.cx,w=demo.en*view.w
  const m=x0+w
  const at=[37,38,38.29,38.63,39,40]
  let target=1
  for(const [i,pt] of slice.entries()){
   const a=at[i],u=step(x,a,a+(i===0||i>=4?.83:.32))
   target=mix(target,pt[1],u)
  }
  const r=x0+w*target
  line(g,[m,376],[m,544],gold,2.1,[4,5])
  text(g,L('高斯預測','Gaussian ES')+'  = 1',319,76,gold,24,427)
  pin(g,[m,438],gold,6.8)
  fade(g,z,()=>{
   const y=519
   line(g,[x0,y],[r,y],wine+'33',17);line(g,[x0,y],[r,y],wine,3.6);diamond(g,[r,y],9,wine)
   text(g,L('樣本尾部平均','Sample tail mean'),315,565,wine,23,491)
  })
 })
 layers(g,x,34,36.93,()=>{
  const a=692,b=1157,y=466
  const c=mix(0,1,p)
  const z=(s)=>[mix(a,b,s),y-692*norm(6*(s-.5))]
  for(let j=0;j<28;j++){
   const u=j/27
   line(g,[mix(a,b,u),y],z(u),green+'8C',2.3)
  }
  path(g,sc(91,u=>z(v*u)),green,3.9)
  line(g,[a,y],[b,y],ash)
  brace(g,[924.5,362],[924.5+(b-a)*v/6,362],gold)
  text(g,'μ = 0',925,316,green,25,204,true)
  fade(g,c,()=>{
   text(g,L('每個設定','Per setting')+'   140,000',928,92,ink,26)
   text(g,'σ',963,400,gold,26,60,true)
  })
  fade(g,t,()=>text(g,'ν = 3.2',924,555,wine,26,179,true))
  motion(g,[a,500],[b,500],t,green,6,20)
 })
 layers(g,x,36.95,42,()=>{
  const P=([j,r])=>[678+j*69,445-(r-1)*269]
  text(g,L('尾部平均比','Tail mean ratio')+'    ν = 3.2',933,69,ink,26,542)
  line(g,[670,445],[1187,445],gold,2.7)
  text(g,'1',648,445,gold,21,42)
  text(g,L('跳躍機率','Jump probability'),928,549,ash,23,420)
  for(const [i,pt]of slice.entries()){
   const a=[37,38,38.29,38.63,39,40][i]
   const u=step(x,a,a+(i===0||i>=4?.83:.32))
   const [jx,jy]=P(pt),c=i===5?blue:wine
   if(i===0||i>=2)text(g,pt[0]+'%',jx,484,ash,20,79)
   if(u<=0)continue
   const q=[jx,mix(445,jy,u)]
   line(g,[jx,445],q,c+'48',13)
   line(g,[jx,445],q,c,2.4)
   if(i)line(g,P(slice[i-1]),to(P(slice[i-1]),P(pt),u),wine+'97',2.1,[6,6])
   pin(g,q,c,7)
   if(i===0||i>=4)fade(g,u,()=>text(g,value(pt[1]),i===0?jx-38:jx,i===4?jy-39:jy-31,c,24,111))
  }
  const q=step(x,41,41.87)
  fade(g,q,()=>{
   const [a,b]=[P(slice[4]),P(slice[5])]
   line(g,a,[b[0],a[1]],gold,2,[6,4])
   line(g,[b[0],a[1]],b,gold,3)
   dot(g,b,10+19*q,blue+'99',2)
  })
 })
}
function uncertainty(g,x,L){
 const u=step(x,42,42.85),v=step(x,43,43.85),a=step(x,44,44.79)
 const z=step(x,46,46.86),h=step(x,47,47.87)
 const q=demo.n,emp=span(x,42.36,43.17,48.68,49)
 fade(g,1-emp,()=>bell(g,tiny,{q,marker:1,track:x<43?u:-1}))
 fade(g,emp,()=>{
  const P=i=>[101+13.45*i,287-41*sin(1.39*i+.7)-23*cos(1.57*i)]
  const data=sc(34,(_,i)=>P(i))
  const move=step(x,43,43.87)
  const rise=step(x,44,45.86)
  const stop=span(x,44.3,45.82,47.9,48.91)
  const pts=data.map(([a,b],i)=>[a,b-86*move+stop*12*sin(i*.52)])
  text(g,L('相鄰觀測示意','Neighboring values · sketch'),332,87,ash,23,527)
  path(g,pts,wine+'88',2)
  for(const v of pts)dot(g,v,3.7,wine)
  brace(g,[101,314],[559,314],gold,2)
  const b=bounds,X=x=>mix(121,559,(x-2.6)/1.4)
  fade(g,rise,()=>{
   line(g,[104,463],[580,463],ash,2)
   const m=X(b[1]),l=X(b[0]),r=X(b[2])
   line(g,[m,463],[m,377],wine,3)
   pin(g,[m,463],gold,7)
   text(g,'VaR',324,534,ink,27,228)
   fade(g,h,()=>brace(g,[mix(m,l,h),418],[mix(m,r,h),418],gold,2.4))
  })
 })
 layers(g,x,42,45,()=>{
  text(g,L('區塊重抽','Block resampling'),926,83,ink,26)
  const N=35
  for(let k=0;k<3;k++)for(let i=0;i<N;i++){
   const y=160+56*k
   const p=[692+i*13.8,y+18*sin(1.39*i+.7*k)]
   const c=[green,wine,blue][k]
   fade(g,u,()=>dot(g,p,3.9,c))
   const target=[692+i*13.8,357+18*sin(1.39*i+.7*k)]
   if(k===1&&v>0)dot(g,to(p,target,v),4.4*v,c)
  }
  fade(g,v,()=>{
   brace(g,[690,397],[1164,397],gold)
   text(g,'35',925,427,gold,24,116)
  })
  for(let j=0;j<92&&a>0;j++){
   const t=step(a*92,j-4,j+1)
   if(!t)continue
   const p=[687+10.15*(j%47),489+36*floor(j/47)]
   line(g,p,[p[0],p[1]+(j===91?6:15)*t],[wine,green,blue,wine,wine][j%5],5)
  }
  fade(g,a,()=>text(g,'91 × 35 + 15 = 3,200',925,570,ink,21,423))
 },.16)
 layers(g,x,45,49,()=>{
  const X=s=>682+373*(s-2.6),Y=n=>460-2.62*n
  text(g,L('重抽分位數','Resampled cutoffs')+'   650',932,71,ink,25,539)
  const u=step(x,45,45.97)
  for(let i=0;i<20;i++){
   const px=X(2.635+.07*i),b=bins[i],f=step(u*24,i,i+5)
   const color=px<X(bounds[0])||px>X(bounds[2])?ash:green
   line(g,[px,460],[px,Y(b*f)],color+'36',17)
   for(let j=0;j<round(f*b);j++)dot(g,[px+((j%4)-1.5)*4.35,Y(j-j%4+1)],1.9,color)
  }
  line(g,[678,460],[1207,460],ash,2)
  for(const i of [2.6,3,3.5,4])text(g,i,X(i),491,ash,21,61)
  const m=X(bounds[1])
  fade(g,z,()=>{
   line(g,[m,460],[m,mix(460,125,z)],wine,3.5)
   text(g,value(bounds[1]),m,111,wine,23,95)
   pin(g,[m,460],wine,6.4)
  })
  const l=X(bounds[0]),r=X(bounds[2])
  fade(g,h,()=>{
   for(const p of [l,r])line(g,[p,153],[p,460],gold,2.2,[6,6])
   brace(g,[mix(m,l,h),538],[mix(m,r,h),538])
   for(const [a,x] of [[l,0],[r,2]])text(g,value(bounds[x]),a,570,gold,22,103)
   text(g,'95%',(l+r)*.5,571,ink,20,94)
  })
  fade(g,span(x,48,48.21,48.75,49),()=>{
   const u=step(x,48,48.85)
   motion(g,[m,460],[121+438*(bounds[1]-2.6)/1.4,463],u,gold,7,-34)
  })
 })
}
function shapes(g,x,L){
 const k=1+.46*span(x,49,49.72,49.8,50.76)
 fade(g,span(x,50.77,51.27,53.46,54),()=>text(g,'ν = 5',315,102,wine,27,116,true))
 bell(g,tiny,{k,u:span(x,50.77,51.27,53.46,54),track:x>53?step(x,53,54):-1})
 layers(g,x,49,54,()=>{
  const z=step(x,50,50.91),p=step(x,51,51.86)
  const u=step(x,52,52.98),q=step(x,53,53.91)
  const P=t=>[677+514*t,188-64*sin(PI*t)**2*(.7+.3*cos(43*t))]
  const w=step(x,49.01,49.88)
  path(g,sc(168,t=>P(t*w)),green,3)
  line(g,[677,188],[1190,188],ash,1.5)
  pin(g,P(x>=53?1-q:w),green,6)
  text(g,'σ',640,175,green,27,40,true)
  fade(g,z,()=>{
   const X=n=>716+203*(n-3.5)
   const a=X(4.2685),b=X(5)
   line(g,[685,379],[1186,379],ash,1.9)
   for(let i=0;i<21;i++){
    const n=i*.1+3.5
    line(g,[X(n),371],[X(n),389],light,2)
   }
   line(g,[a,380],[a,288],green,3)
   text(g,L('擬合','Fitted')+'  ν ≈ 4.27',a,255,green,24,344)
   pin(g,[a,380],green,7)
   fade(g,p,()=>{
    line(g,[b,380],[b,mix(380,462,p)],wine,3)
    diamond(g,[b,380],9*p,wine)
    text(g,L('連續衝擊','Continuous shock')+'  ν = 5',989,492,wine,23,431)
   })
   if(u>0)brace(g,[a,335],[mix(a,b,u),335],gold,2.4)
   if(q>0)motion(g,[b,380],[a,380],q,gold,5,-26)
  })
 })
}
// A common unit compares the two conditional means on one set of crossings.
export function severity(g,L,u,h,y=329){
 const x=706,end=273,t=x+end,z=x+end*mix(1,ratio,u)
 for(const [i,d,c] of [[0,t,green],[1,z,wine]]){
  const base=y+104*i
  const name=i?L('實際','Observed'):L('預測','Forecast')
  line(g,[x,base],[d,base],c+'25',25)
  line(g,[x,base],[d,base],c,4.3)
  pin(g,[d,base],c,7)
  text(g,name,x+73,base-37,c,22,230)
  fade(g,i?step(u,.75,1):1,()=>text(g,value(i?ratio:1),d,base-37,c,26,101))
 }
 fade(g,h,()=>{
  brace(g,[t,y+144],[mix(t,z,h),y+144],gold)
  text(g,'+ '+value(ratio-1),(t+z)/2,y+179,gold,25,154)
 })
}
function size(g,x,L){
 const u=step(x,54,54.89),a=step(x,55,55.83),b=step(x,56,56.91),h=step(x,57,57.87)
 bell(g,tiny,{q:demo.n+.58*span(x,58,58.51,58.58,59),track:x<55?u:-1})
 layers(g,x,54,59,()=>{
  fade(g,1-step(x,57.86,58.06),()=>text(g,L('固定高斯','Fixed Gaussian')+'   68',925,71,ink,26))
  for(let i=0;i<68;i++){
   const p=[693+(i%17)*29,124+22*floor(i/17)]
   const t=step(u*73,i-1,i+5)*(1-step(x,58+.033*(i%17),58.26+.033*(i%17)))
   const c=i<36?green:wine
   const q=to(anchor,p,t)
   if(t)dot(g,q,5.64*t,c)
  }
  fade(g,a*(1-step(x,57.8,58.33)),()=>{
   g.save();g.beginPath();g.rect(640,245,576,139+191*step(x,55.95,56.29));g.clip()
   severity(g,L,b,h,338);g.restore()
   if(a<1)motion(g,[939,176],[915,338],a,gold,7,0)
  })
  fade(g,span(x,57.84,58.11,58.8,58.98),()=>{
   const z=step(x,58,58.89)
   line(g,[674+503*z,109],[674+503*z,205],gold,3)
   text(g,L('換一條界線','A different cutoff')+'   ?',930,555,wine,26)
  })
 })
}
export function fixedBell(g){bell(g,tiny)}
export function finish(g,L,u=1){
 fixedBell(g)
 for(let i=0;i<36;i++){
  const p=[700+41*(i%12),221+41*floor(i/12)]
  dot(g,p,6.3,green)
 }
 text(g,L('目標','Target')+'   36',929,152,green,26)
 text(g,'?',938,417,gold,54,89)
 const v=1-u
 if(v>0)pin(g,[938+132*v,490],gold,5)
}
function joint(g,x,L){
 if(x>=61){
  const u=step(x,61,61.94)
  bell(g,tiny)
  for(let i=0;i<36;i++){
   const a=[699+14*i,i%2?343:227],b=[700+41*(i%12),221+41*floor(i/12)]
   dot(g,to(a,b,u),6.3*step(x,61,61.19),green)
  }
  fade(g,u,()=>{
   text(g,L('目標','Target')+'   36',929,152,green,26)
   text(g,'?',938,417,gold,54,89)
  })
  if(u<1)pin(g,[938+132*(1-u),490],gold,5*sin(PI*u))
  return
 }
 bell(g,tiny)
 layers(g,x,59,61,()=>{
  const t=step(x,59,59.91),k=step(x,60,60.93)
  text(g,L('示意','Sketch'),924,102,ash,24,435)
  for(let j=0;j<2;j++){
   const y=283+j*176
   line(g,[668,y],[1187,y],light,2)
   line(g,[668,y-73],[1187,y-73],gold,2,[5,5])
   for(let i=0;i<12;i++){
    const x=690+i*43,h=i===5?106*t:i===8?26+84*k*j:22+9*cos(i*13+j)
    line(g,[x,y],[x,y-h],j?green:wine,3)
    dot(g,[x,y-h],5.8,j?green:wine)
   }
  }
 })
}
export const lab={
 title:['同一個尾部面積','Holding the tail area fixed'],
 intro:['兩個教學分佈均值同為零。由 95% 調至 99%，看哪條界線先交換次序。比較金線或兩邊各自的重心。','Both examples have mean zero. Move from 95% to 99% and watch the cutoffs switch order. Compare one shared cutoff with equal tail areas.'],
 chapter:1,
 controls:[
  {key:'level',label:['分位水平','Quantile level'],min:95,max:99.5,step:.1,value:99},
  {key:'width',label:['共同標準差','Shared standard deviation'],min:.5,max:2,step:.05,value:1},
  {key:'focus',label:['比較方式','Comparison'],options:[[0,'共用高斯界線','One Gaussian cutoff'],[1,'同面積，分別找重心','Equal areas and balance points']],value:1}
 ],
 format(key,v){return key==='level'?value(Number(v),1)+'%':value(Number(v))},
 readout(p){
  const v=read(p),N=v.normal.map(x=>value(x)),S=v.heavy.map(x=>value(x))
  const a=value(100-v.level),b=value(v.s*100)
  return v.focus?[
    '每條右尾佔 '+a+'%。高斯界線 '+N[0]+'，尾部平均 '+N[1]+'。t 分佈界線 '+S[0]+'，尾部平均 '+S[1]+'。',
    'Each tail has '+a+'%. Gaussian cutoff '+N[0]+', tail mean '+N[1]+'. Student t cutoff '+S[0]+', tail mean '+S[1]+'.'
   ]:['同一條界線 '+N[0]+'。越線機率為高斯 '+a+'%，t 分佈 '+b+'%。','Shared cutoff '+N[0]+'. Probability beyond it is '+a+'% for Gaussian and '+b+'% for Student t.']
 }
}
function experiment(g,p,L){
 const v=read(p),k=v.width
 bell(g,{...tiny,w:44.3,h:327},{k,u:1,q:v.n,t:v.focus?v.t:v.n,marker:1,scaleText:0})
 text(g,'σ = '+value(v.width),313,76,ink,26,331)
 text(g,L('高斯','Gaussian')+'   N',168,513,green,22,239)
 text(g,'Student   t₅',482,513,wine,22,207)
 text(g,'p = '+value(v.level,1)+'%',318,569,gold,24,449)
 tails(g,L,v,v.width,v.focus,v.focus)
}
export function draw(g,s){
 const L=(a,b)=>loc(s.lang,a,b)
 if(s.params)return experiment(g,s.params,L)
 const x=offsets[s.chapter]+s.cue+s.u
 if(x<10)intro(g,x,L)
 else if(x<21)theory(g,x,L)
 else if(x<34)countsView(g,x,L)
 else if(x<42)stress(g,x,L)
 else if(x<49)uncertainty(g,x,L)
 else if(x<54)shapes(g,x,L)
 else if(x<59)size(g,x,L)
 else joint(g,x,L)
}
