// One planar construction, three archived controller runs and separate numerical checks.
import {arm,target,alternate,allZero,lengths,mass,inertia,springs,methods,times,pose,energy,changes,overview,probes,relative,sample,fixed,indexAt} from './data.mjs'
export {lab} from './data.mjs'
export const nativePalette=true,offsets=[1,17,28,50,61]
const {sin,cos,PI,exp,max,min,abs,round,floor,sqrt,log,atan2,hypot}=Math,turn=2*PI
const wine='#7A1E3A',blue='#494A90',ink='#231F23',grey='#5E5256',rule='#BBAD9F',gold='#875607',leaf='#365E4A',paper='#FBF6E9'
const unit=x=>min(1,max(0,x)),M=(x,y,u)=>x+u*(y-x),S=(v,l=0,r=1)=>{const u=unit((v-l)/(r-l));return u*u*(3-2*u)}
const span=(q,a,b,w=.3)=>S(q,a,a+w)*(1-S(q,b-w,b))
const xy=(a,b,t)=>[M(a[0],b[0],t),M(a[1],b[1],t)],shift=(a,x,y=0)=>[a[0]+x,a[1]+y]
const polar=(p,r,a)=>shift(p,r*cos(a),-r*sin(a))

const rate=(x,l,r)=>unit((x-l)/(r-l))
function brush(c,L){
 c.lineJoin=c.lineCap='round'
 function fade(a,f){
  if(a<.001)return
  const old=c.globalAlpha;c.globalAlpha*=unit(a);f();c.globalAlpha=old
 }
 function curve(fn,col=wine,w=3,n=100,end=1,start=0,dash=[]){
  if(end<=start)return
  c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath()
  for(let k=0;k<=n;k++)c[k?'lineTo':'moveTo'](...fn(M(start,end,k/n)))
  c.stroke();c.setLineDash([])
 }
 function seg(a,b,col=grey,w=2,dash=[]){
  c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath()
  c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([])
 }
 function arrow(a,b,col=ink,w=4){
  const x=b[0]-a[0],y=b[1]-a[1],l=hypot(x,y)
  if(l<1)return
  const angle=atan2(-y,x),r=min(l*.48,w*3.3)
  seg(a,b,col,w)
  for(const s of [-1,1])seg(b,polar(b,r,angle+PI+s*.49),col,w)
 }
 function dot(p,r=6,col=gold){c.fillStyle=col;c.beginPath();c.arc(...p,r,0,turn);c.fill()}
 function halo(p,r=8,col=gold){
  dot(p,2.55*r,col+'13');dot(p,1.7*r,col+'25');dot(p,r+2,paper);dot(p,r,col)
 }
 function ring(p,r,col=rule,w=2){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(...p,r,0,turn);c.stroke()
 }
 function text(str,x,y,r=28,col=ink,m=1020){
  if(c.globalAlpha<=.5)return
  c.font='500 '+r+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
  const alpha=c.globalAlpha;c.globalAlpha*=S(alpha,.5,.8)
  c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y,m);c.globalAlpha=alpha
 }
 function words(z,e,x,y,col=ink,size=25,w=380){
  if(L!=='en')text(z,x,y-(L==='both'?.65*size:0),size,col,w)
  if(L!=='zh')text(e,x,y+(L==='both'?.65*size:0),size,col,w)
 }
 function brace(a,b,col=gold,w=2.5){
  seg(a,b,col,w)
  const x=a[0]===b[0]?8:0,y=x?0:8
  for(const p of [a,b])seg(shift(p,-x,-y),shift(p,x,y),col,w)
 }
 function trace(fn,x,col=gold,r=7){
  for(let i=11;i>0;i--)seg(fn(max(0,x-i*.005)),fn(max(0,x-(i-1)*.005)),col+'93',(13-i)*.55)
  halo(fn(x),r,col)
 }
 return {c,fade,curve,seg,arrow,dot,halo,ring,text,words,brace,trace}
}

const sky='#287E97',sun='#D69722'
const tick=(g,p,q,col=gold,r=8)=>g.ring(p,r*(2+.35*sin(5*q)),col+'93',2)
function poly(g,pts,fill,stroke=undefined,w=1.5){
 const c=g.c;c.fillStyle=fill;c.beginPath()
 pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.closePath();c.fill()
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}



const inks=[wine,blue,leaf],home=[346,414],mag=158
const project=(o,k,[x,y])=>[o[0]+k*x,o[1]-k*y]
function model(q,o=home,k=mag){
 const {points,centers,angles,V}=arm(q),view=p=>project(o,k,p)
 return {p:points.map(view),m:centers.map(view),a:angles,V}
}
export const landing=model(target).p[3]
function band(g,x,y,w,h,col){
 if(w<=0||h<=0)return
 poly(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col)
}
function bull(g,P,r=29,col=gold){
 g.ring(P,r,col+'90',2.2)
 for(let i=0;i<4;i++)g.seg(polar(P,r-6,i*PI/2),polar(P,r+7,i*PI/2),col,2.1)
}
function joint(g,p,col,r=16){
 g.dot(p,r+2,paper);g.dot(p,r,col);g.dot(p,r*.67,paper);g.dot(p,r*.35,col)
 for(let t=0;t<8;t+=2)g.dot(polar(p,.82*r,t*PI/4),1.25,paper)
}
function link(g,a,b,col,r=1){
 const x=b[0]-a[0],y=b[1]-a[1],l=hypot(x,y)
 if(l<1)return
 const local=(t,d)=>shift(xy(a,b,t),d*y/l*r,-d*x/l*r)
 const body=[local(.02,-12),local(.02,12),local(.22,14),local(.88,9),local(1,6),local(1,-6),local(.88,-9),local(.22,-14)]
 poly(g,body,col+'22',col,2.8*r)
 g.seg(local(.11,5),local(.86,3),col,3.8*r)
 g.seg(local(.12,-6),local(.85,-4),col+'83',1.6*r)
 for(let j=0;j<3;j++)g.dot(local(.59+.065*j,-1),2.2*r,col)
}
function rig(g,Q,{ghost=false,col=null,centers=0}={}){
 const {p,m}=Q
 if(ghost){
  for(let i=0;i<3;i++)g.seg(p[i],p[i+1],col||grey,3,[7,7])
  for(const pt of p)g.ring(pt,11,col||grey,2)
  return
 }
 const o=p[0]
 poly(g,[shift(o,-43,27),shift(o,-18,0),shift(o,18,0),shift(o,43,27)],ink+'24',ink,2.3)
 for(let i=-2;i<=2;i++)g.seg(shift(o,13*i,27),shift(o,13*i-6,34),ink,2)
 for(let i=0;i<3;i++)link(g,p[i],p[i+1],col||inks[i])
 for(let i=0;i<3;i++)joint(g,p[i],col||inks[i],20-i*2)
 g.halo(p[3],7.7,gold)
 g.fade(centers,()=>m.forEach((v,i)=>g.halo(v,5+mass[i]*1.8,gold)))
}
function stroke(g,o,r,a,b,col,u=1){
 const fn=t=>polar(o,r,M(a,b,t))
 g.curve(fn,col,3.5,70,u);g.trace(fn,u,col,5)
}
const corner=[217,512],scale=211
function poseAt(q){
 const f=S(q,2.88,3.92),base=target[0]*S(q,4.94,5.97)
 const angles=target.map((x,i)=>x*(1-f)+[base,target[1]*S(q,5.93,6.94),target[2]*S(q,7.85,8.95)][i])
 return model(angles,xy(home,corner,f),M(mag,scale,f))
}
function opening(g,q){
 const {fade,seg,text,words}=g
 const Q=poseAt(q),{p,a}=Q
 const t=S(q,2.85,3.97),lift=S(q,1.91,2.85)
 fade(1-t,()=>{
  bull(g,landing,23+6*sin(q*3))
  fade(1-lift,()=>{
   stroke(g,p[0],mag,.785,1.42,blue,S(q,1,1.97))
   words('手肘可以移到哪裏？','Where else can the elbow go?',947,296,ink,29,534)
  })
  fade(lift,()=>{
   g.arrow(landing,polar(landing,79*lift,target[0]),gold,4.8)
   words('筆尖與方向固定','Fixed tip and heading',926,296,gold,29,535)
  })
 })
 fade(span(q,2.97,4.1),()=>{
  const path=u=>poseAt(2.88+u*1.04).p[3]
  g.curve(path,gold+'B2',3.5,80,rate(q,2.88,3.92))
 })
 fade(span(q,3.89,5.11),()=>{
  for(let i=0;i<3;i++){
   const u=S(q,3.91+i*.24,4.34+i*.24),x=shift(p[i],0,-71),y=shift(p[i+1],0,-71)
   g.brace(x,xy(x,y,u),inks[i])
   fade(u,()=>text(lengths[i]+' m',...shift(xy(x,y,.5),0,-32),29,inks[i]))
  }
  const v=S(q,4.21,4.94)
  g.seg([217,258],[217+506*v,258],gold,4)
  fade(v,()=>text('2.4 m',467,214,34,gold))
 })
 if(q>4.85&&q<6.25)fade(span(q,4.86,6.25,.25),()=>{
  for(let j=0;j<3;j++)g.curve(t=>polar(p[0],scale*[1,1.8,2.4][j],a[0]*t),inks[j],2.8,72)
  seg(p[0],[725,512],rule,2,[5,5])
 })
 fade(span(q,5.79,8.15),()=>{
  seg(p[1],polar(p[1],310,a[0]),grey,2,[6,6])
  stroke(g,p[1],95,a[0],a[1],gold)
  for(let i=0;i<2;i++){
   const v=S(q,6.8+i*.4,7.42+i*.4),y=199+87*i
   fade(v,()=>{
    g.seg([808,y],[808+265*a[i]/1.35,y],inks[i],6)
    text(i?'q₁ + q₂':'q₁',957,y-41,31,inks[i])
   })
  }
  fade(S(q,7.36,7.94),()=>text('0.785 + 0.524 = 1.309',941,410,32,ink))
 })
 fade(S(q,7.94,8.45),()=>{
  seg(p[2],polar(p[2],138,a[1]),grey,2,[5,6])
  stroke(g,p[2],75,a[1],a[2],leaf)
  text('q₃ = '+fixed(a[2]-a[1])+' rad',930,214,36,leaf)
  fade(S(q,8.84,9.41),()=>text('q₁ + q₂ + q₃ = q₁',931,331,36,ink))
  const v=S(q,8.85,9.92)
  for(const j of [0,2]){
   const x=polar(p[j],37,a[j]+PI/2)
   seg(x,polar(x,155*v,a[j]),gold,4)
  }
 })
 rig(g,Q)
}
function physics(g,q){
 const {fade,text,words,seg}=g
 const t=S(q,9.8,10.93),pre=S(q,10.84,11.85),lift=S(q,11.88,12.95)
 const bend=S(q,13.87,14.96)-.79*S(q,15.1,15.95)
 const spin=.24*S(q,12.87,13.85)
 const qt=[target[0]-.55*t+.39*lift+spin,.524+1.32*bend,-.524+.2*bend]
 const Q=model(qt,corner,scale),{p,m,V}=Q,A=inertia(qt)
 const u=span(q,9.78,12.84),v=span(q,12.79,14.95)
 fade(span(q,11.86,12.9),()=>{
  for(let i=0;i<3;i++){
   const bottom=[m[i][0],corner[1]]
   g.seg(bottom,m[i],inks[i]+'9A',3,[5,5])
   g.dot(bottom,5,inks[i])
  }
  seg(corner,[780,corner[1]],rule,2)
 })
 fade(v,()=>{
  for(let i=0;i<3;i++){
   const [x,y]=m[i],r=hypot(x-p[0][0],y-p[0][1])
   const a=atan2(p[0][1]-y,x-p[0][0]),t=S(q,12.82,13.67)
   seg(p[0],m[i],inks[i],2,[5,5])
   g.curve(h=>polar(p[0],r,a-.27*t*(1-h)),inks[i]+'B3',3,40)
   g.arrow(m[i],polar(m[i],.215*r*t,a+PI/2),inks[i],3)
  }
 })
 rig(g,Q,{centers:t})
 fade(span(q,9.88,11.93),()=>{
  for(let i=0;i<3;i++){
   const y=160+i*134,x=785,l=313
   const u=S(q,10.76+i*.23,11.42+i*.23)
   seg([x,y],[x+l,y],inks[i]+'75',6)
   const h=[.5,.4,.3][i]
   seg([x,y],[x+l*h*u,y],inks[i],6)
   g.halo([x+l*h*u,y],8,gold)
   fade(u,()=>text(round(h*100)+'%',x+l*h,y-41,30,inks[i]))
  }
 })
 fade(span(q,11.93,12.97,.21),()=>{
  words('重力位能','Potential energy',936,175,ink,26,448)
  text('V = Σ m g y',935,302,38,wine)
  text(V.toFixed(2)+' J',935,406,41,blue)
 })
 fade(v,()=>{
  words('繞底座的慣量','Base-axis inertia',932,161,ink,27,450)
  text('M₁₁ = '+A[0][0].toFixed(2),930,272,39,wine)
  text('kg·m²',930,340,26,grey)
  seg([774,420],[1100,420],rule,2)
  seg([774,420],[774+39*A[0][0],420],wine,9)
 })
 fade(span(q,14.82,16.12,.26),()=>{
  const x=806,y=224
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const n=A[i][j],h=[x+143*i,y+103*j],col=i===j?wine:blue
   g.dot(h,7+13*sqrt(abs(n)),col+'2A')
   text(fixed(n,2),...h,28,col)
  }
  words('質量矩陣','Mass matrix',945,102,ink,26)
 })
 fade(S(q,15.87,16.35),()=>{
  const a=S(q,15.96,16.83)
  const T=.5*A[0][0]*a*a
  words('瞬時示例','Instantaneous example',942,123,grey,23)
  text('ω₁ = '+a.toFixed(2)+' rad/s',948,210,29,wine)
  text('L = T − V',947,305,43,ink)
  text(T.toFixed(2)+' − '+V.toFixed(2)+' J',946,387,33,blue)
  stroke(g,p[0],76,.1,.1+a,wine)
 })
}
function balance(g,q){
 const {fade,text,words}=g
 const a=S(q,16.88,17.94),u=S(q,17.92,18.86)
 const Q=model([.44+.36*u,.95,-.69],corner,scale)
 rig(g,Q,{centers:1})
 for(let i=0;i<3;i++){
  const v=S(q,16.76+.25*i,17.48+.25*i)
  g.arrow(Q.m[i],shift(Q.m[i],0,v*49*mass[i]),gold,4)
  stroke(g,Q.p[i],43+i*5,.1,.1+1.98*v,inks[i])
 }
 fade(a,()=>{
  words('關節力矩','Joint torques',924,148,ink,28)
  text('M q̈ + C q̇ + g + f = τ',924,271,34,wine)
 })
 fade(u,()=>text('M q̈ = τ − C q̇ − g − f',924,394,34,blue))
}

function spring(g,q){
 const {text,fade,seg,words}=g
 const r=123,o=[405,305]
 const view=([x,y])=>project(o,r,[x,y])
 const angle=2*PI*rate(q,19,20.94)
 const bead=()=>[o[0]+r*cos(angle),303]
 const exact=t=>polar(o,r,-turn*t)
 const split=S(q,19.89,20.6)
 fade(1-split,()=>{
  seg([108,248],[108,358],ink,5)
  for(let j=0;j<5;j++)seg([86,261+j*21],[108,248+j*21],ink,2)
  g.curve(t=>[M(108,bead()[0],t),303+18*sin(30*PI*t)*min(1,t*16,(1-t)*16)],blue,3,250)
  g.halo(bead(),13,wine)
 })
 fade(split,()=>{
  g.arrow([145,305],[667,305],rule,2.4)
  g.arrow([405,552],[405,61],rule,2.4)
  text('x',685,303,25,ink);text('v',375,56,25,ink)
  g.curve(exact,blue,3,100,split)
  fade(1-S(q,20.73,20.94),()=>g.trace(exact,angle/turn,gold,8))
 })
 const title=()=>words('彈簧示例','Spring example',947,83,grey,24)
 title()
 fade(1-S(q,20.86,21.26),()=>{
  text('x′ = v',948,228,38,wine)
  text('v′ = −x',944,332,38,blue)
  fade(split,()=>text('x² + v² = 1',947,452,36,ink))
 })
 const origin=[836,224],d=260
 fade(span(q,20.92,23.87,.21),()=>{
  const u=S(q,20.87,21.97),v=S(q,21.87,22.68),a=S(q,22.84,23.73)
  const end=[origin[0]+d,origin[1]+d*.2]
  g.curve(t=>polar(origin,d,M(.22,-.42,t)),blue+'99',2.2)
  seg(origin,[end[0],origin[1]],blue,3)
  seg([end[0],origin[1]],[end[0],origin[1]+d*.2*u],wine,4)
  seg(origin,xy(origin,end,v),gold,3)
  g.halo(xy([end[0],origin[1]],end,u),6,wine)
  text('1',963,185,30,blue)
  text('h',1135,251,30,wine)
  fade(v,()=>text('1² + h²',950,375,38,ink))
  fade(a,()=>text('h = 0.2   →   ×1.04',948,491,32,wine))
  seg(o,exact(0),blue,3)
  seg(exact(0),view([1,-.2*u]),wine,3);g.halo(view([1,-.2*u]),7,wine)
 })
 const drawRun=(idx,k,col)=>{
  const pts=springs[idx]
  for(let i=0;i<k;i++){
   const p=view(pts[i]),b=xy(p,view(pts[i+1]),min(1,k-i))
   seg(p,b,col,3);g.dot(p,2.5,col)
  }
  const n=floor(k)
  const pt=pts[n],end=xy(view(pt),view(pts[min(n+1,pts.length-1)]),k-n)
  g.halo(view(pt),6,col)
  g.dot(end,3,col)
  return pt[0]**2+pt[1]**2
 }
 fade(span(q,23.68,26.09),()=>{
  const k=1+29*rate(q,23.82,24.89),l=60*rate(q,24.99,25.87)
  const val=drawRun(0,k,wine)
  text('E / E₀',950,171,34,ink)
  text('h = 0.2',831,269,29,wine)
  text('n = '+floor(k),831,315,23,wine)
  text(val.toFixed(3),1053,269,36,wine)
  fade(S(q,24.88,25.14),()=>{
   const v=drawRun(1,l,leaf)
   text('h = 0.1',831,393,29,leaf)
   text('n = '+floor(l),831,439,23,leaf)
   text(v.toFixed(3),1053,393,36,leaf)
  })
 })
 fade(S(q,25.9,26.18),()=>{
  const k=30*rate(q,26.93,27.81),u=S(q,25.93,26.93)
  const val=drawRun(2,k,leaf)
  for(let i=0;i<4;i++){
   const p=[790+102*i,299],l=[1,2,2,1][i]
   const t=S(u,.18*i,.18*i+.38)
   fade(t,()=>{
    g.arrow(p,shift(p,-7*i,-48*l*t),[wine,blue,leaf,gold][i],4)
    text(l+'',p[0],336,30,[wine,blue,leaf,gold][i])
   })
  }
  text('RK4   ·   h = 0.2',949,420,31,ink)
  fade(S(q,26.92,27.33),()=>text('E / E₀ = '+val.toFixed(6),942,501,31,leaf))
 })
}
const runs=methods.map(([r])=>times.map((_,i)=>pose(r,i)))
const tips=runs.map(path=>path.map(q=>model(q,corner,scale).p[3]))
function samples(g,point,first,last,col,w){
 if(last<=first)return
 const c=g.c
 c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(...point(first))
 for(let i=first+1;i<=last;i++)c.lineTo(...point(i))
 c.stroke()
}
const last=times.length-1,errSeries=methods.map(([run])=>times.map((_,index)=>sample({run,index}).value))
function drawModel(g,run,i,Q,trail=true){
 const T=model(target,corner,scale),col=inks[run]
 rig(g,T,{ghost:true})
 if(trail)samples(g,j=>tips[run][j],0,i,col+'8B',2.5)
 rig(g,Q,{col})
 bull(g,T.p[3],25,gold)
}
function replay(g,q,p=null){
 const {text,fade,words,seg,halo}=g
 const run=p?+p.run:q<33?0:q<35?1:2
 const ms=q<30?0:q<33?M(0,1200,rate(q,30,31.64))+8799*rate(q,31.64,32.78):q<35?M(0,1700,rate(q,33.12,34.57))+8299*rate(q,34.57,34.84):M(0,3500,rate(q,35.08,36.67))+6499*rate(q,36.67,36.91)
 const index=p?+p.index:indexAt(ms),a=sample({run,index}),Q=model(a.q,corner,scale)
 const alpha=p?1:(1-span(q,32.83,33.17,.17))*(1-span(q,34.83,35.17,.17))
 const begin=p?1:S(q,28.02,29.03)
 const col=inks[run],x=t=>746+429*t/10000,y=v=>282-145*v
 const tests=target.map((t,i)=>[t,inks[i],i])
 fade(1-begin,()=>{
  const T=model(target,corner,scale)
  rig(g,T,{ghost:true})
  const v=S(q,27.79,28.87)
  g.curve(t=>xy(T.p[min(2,floor(t*3))],T.p[min(2,floor(t*3))+1],3*t-min(2,floor(t*3))),gold,3,75,v)
  words('固定目標','Fixed target',941,283,ink,31)
 })
 fade(begin*alpha,()=>{
  drawModel(g,run,index,Q)
  words(...methods[run].slice(1),958,63,col,26,455)
  text('t = '+(a.ms/1000).toFixed(3)+' s',423,564,29,ink)
  const u=p?1:S(q,28.92,29.8)
  seg([746,124],[746,393],rule,2)
  seg([746,y(0)],[1175,y(0)],rule,1.8)
  for(const [v,color,j]of tests){
   seg([746,y(v)],[M(746,1175,u),y(v)],color+'AB',2,[6,6])
   samples(g,i=>[x(times[i]),y(runs[run][i][j])],0,index,color,2.7)
   halo([x(a.ms),y(a.q[j])],5,color)
   const X=784+158*j
   fade(p?1:S(q,28.83+j*.19,29.26+j*.19),()=>{
    text('e'+'₁₂₃'[j],X,492,25,color)
    text(fixed(a.error[j],4),X,539,27,color)
   })
  }
  for(const val of [0,2,4,6,8,10])text(String(val),x(1000*val),417,21,grey)
  text('s',1214,417,21,grey)
  text('q (rad)',724,104,22,grey)
  text('e = q* − q  (rad)',956,454,23,grey)
 })
}
function bars(g,q){
 const {text,fade,words,seg,halo}=g
 const f=S(q,36.85,37.86),a=S(q,37.87,38.95),b=S(q,38.91,39.92),c=S(q,40.82,41.71)
 const top=[159,304,449],tip=t=>[350+760*t,309]
 fade(1-a,()=>{
  seg(tip(0),tip(f),wine,3)
  for(let j=0;j<=60*f;j++)seg(shift(tip(j/60),0,-7),shift(tip(j/60),0,7),grey,1.5)
  halo(tip(f),8)
  words('同一取樣網格','Same sample grid',661,146,ink,30)
  text('10 000 × 0.001 s',661,439,35,wine)
 })
 fade(a,()=>{
  const X=337
  for(let i=0;i<3;i++){
   const s=overview[i],y=top[i],v=M(s.score/.5,s.effort/32000,c)
   words(...methods[i].slice(1),190,y,inks[i],25,283)
   const point=[X+634*v,y]
   seg([X,y],[X+642,y],rule,1.4)
   for(let j=0;j<3;j++){
    const p=[X+634*s.rms[j]/.5,y+32*(j-1)]
    const t=xy([X,p[1]],p,a)
    const end=xy(t,point,b)
    seg([X,end[1]],end,inks[i],b>0?4+4*b:4)
    halo(end,6,inks[i])
   }
   fade(b*(1-c),()=>text(s.score.toFixed(4),1103,y,33,inks[i]))
   fade(c,()=>text(s.effort.toFixed(2),1103,y,31,inks[i]))
  }
  fade(1-b,()=>text('RMS = √( Σ e² / 10 000 )',649,66,30,ink))
  fade(b*(1-c),()=>words('三關節的平均 RMS（rad）','Mean joint RMS (rad)',639,65,ink,25,527))
  fade(c,()=>text('Σ ‖τ‖² Δt   (N²·m²·s)',649,67,33,ink))
  fade(span(q,39.98,40.95,.16),()=>{
   const v=S(q,39.92,40.89)
   seg([1034,338],[1034+142*v,338],gold,4)
  })
  fade(S(q,41.99,42.53),()=>{
   const z=S(q,41.97,42.91)
   text('N²·m²·s  ≠  J',643,548,32,gold)
   seg([524,578],[524+242*z,578],gold,2.5)
  })
 })
}

function threshold(g,q){
 const {fade,text,words,halo,seg}=g
 const roll=S(q,43.85,44.91),out=S(q,47.75,48.16)
 const left=141,right=1142
 // Focus first on the adaptive curve, then broaden the window to the full run.
 const lower=M(1000,0,out),upper=M(4000,10000,out),cap=M(13,106,out)
 const X=t=>M(left,right,(t-lower)/(upper-lower)),Y=v=>493-310*v/cap
 const cut=Y(2)
 const draw=b=>{
  const a=indexAt(lower)
  samples(g,i=>[X(times[i]),Y(errSeries[2][i])],a,b,leaf,3.6)
  halo([X(times[b]),Y(errSeries[2][b])],7,leaf)
 }
 fade(1-roll,()=>{
  words('最大相對誤差','Largest relative error',640,115,ink,30,568)
  const u=S(q,42.88,43.86)
  for(let i=0;i<3;i++){
   const t=S(q,42.87+i*.22,43.6+i*.22),x=347+293*i
   g.curve(t=>polar([x,302],75,PI/2-turn*t),inks[i],6,70,t)
   text('e'+'₁₂₃'[i],x,302,38,inks[i])
  }
  fade(u,()=>text('max | eᵢ / qᵢ* |  <  2%',640,486,38,ink))
 })
 fade(roll,()=>{
  const t=q<45?1000+148*rate(q,43.92,45):q<46?1148+116*rate(q,45,45.8):q<47?1264+24*rate(q,46,46.77):min(9999,1288+2712*rate(q,47,47.67)+6000*rate(q,47.69,48.14))
  band(g,left,cut,right-left,493-cut,blue+'18')
  seg([left,493],[right,493],rule,2.4)
  seg([left,cut],[right,cut],blue,2.6,[6,5])
  text('2%',92,cut,28,blue)
  for(const z of [1,2,3,4])text(z+'',X(z*1000),534,23,ink)
  fade(S(out,.987,1),()=>{for(const z of [0,6,8,10])text(z+'',X(z*1000),534,23,ink)})
  text('s',1191,534,24,grey)
  // Resolve the latest completed sample once, including fractional frame times.
  const n=indexAt(min(t,upper)),r=times[n],v=errSeries[2][n]
  if(out<1)draw(n)
  else{
   for(let j=2;j>=0;j--){
    const u=j===2?1:j===1?rate(q,48,48.67):rate(q,48.52,49.49)
    const end=indexAt(10000*u)
    samples(g,i=>[X(times[i]),Y(errSeries[j][i])],0,end,inks[j],2.7)
    if(u>0)halo([X(times[end]),Y(errSeries[j][end])],5,inks[j])
   }
  }
  fade(1-out,()=>{
   words('自適應 · 最大相對誤差','Adaptive · Largest relative error',644,62,leaf,24,651)
   text((r/1000).toFixed(3)+' s',477,134,32,leaf)
   text(v.toFixed(4)+'%',776,134,32,v<2?blue:wine)
   for(const mark of changes[2])if(r>=mark){
    const point=[X(mark),Y(2)]
    g.dot(point,5,paper);g.ring(point,5,mark===1288||mark===2835?wine:blue,2.5)
   }
   const extra=span(q,45.56,47,.16)
   if(r>=1230&&r<=1320)fade(extra,()=>{
    const start=indexAt(1230)
    const pt=i=>[663+5.2*(times[i]-1230),268-40*(errSeries[2][i]-2)]
    seg([663,268],[1131,268],blue,2,[6,6])
    for(let i=start+1;i<=n;i++)seg(pt(i-1),pt(i),leaf,4)
    halo(pt(n),6,leaf)
    text('2%',623,268,23,blue)
    for(const mark of [1264,1288])if(r>=mark){
     const a=pt(indexAt(mark))
     seg(a,[a[0],211],gold,2,[4,5])
     text(mark+'',a[0],190,24,gold)
    }
    text('ms',1100,190,23,grey)
    seg([X(1264),Y(2)-10],[663,304],rule,1.8,[5,6])
   })
   if(r>=3353)fade(S(q,47.51,47.7),()=>{
    const x=X(3353)
    seg([x,cut-10],[x,355],leaf,2.5,[5,4])
    text('3.353 s',x,323,28,leaf)
   })
  })
  fade(out,()=>{
   words('自適應 · 3.353 s','Adaptive · 3.353 s',638,81,leaf,23,302)
   fade(S(q,48.14,48.76),()=>words('計算力矩 · 1.177 s','Computed torque · 1.177 s',248,81,blue,23,397))
   fade(S(q,48.77,49.27),()=>words('比例微分 · 從未入界','PD · Never inside',1025,81,wine,23,367))
   fade(S(q,49.13,49.72),()=>text('9.999 s → 10.00 s',944,168,29,wine))
  })
 })
}
function ledger(g,q){
 const {text,words,fade,seg,halo}=g
 const i=indexAt(130*rate(q,49.89,50.92)+970*rate(q,50.92,51.63)+8899*rate(q,51.63,51.96))
 const Q=model(pose(1,i),corner,scale)
 rig(g,Q,{centers:1})
 for(const p of Q.m)seg(p,[p[0],corner[1]],gold+'75',2,[4,6])
 const [T,V,W]=energy[i].map(v=>v/1e5)
 const w=S(q,52.81,53.91),e=T+V
 text('t = '+(times[i]/1000).toFixed(3)+' s',425,567,25,ink)
 words('計算力矩','Computed torque',932,68,ink,26)
 const x=698,L=7.5
 band(g,x,177,V*L,33,blue)
 band(g,x+V*L,177,T*L,33,wine)
 text('V = '+V.toFixed(2)+' J',810,135,28,blue)
 text('T = '+T.toFixed(2)+' J',1081,135,28,wine)
 seg([x,211],[x+65*L,211],rule,2)
 text('ΔE = '+e.toFixed(2)+' J',831,259,33,ink)
 fade(span(q,51.89,53.04),()=>{
  const v=S(q,52.01,52.88)
  g.arrow([x,340],[x+320*v,340],gold,4.5)
  words('馬達輸入','Motor work',930,423,gold,25)
 })
 fade(w,()=>{
  const v=W
  band(g,x,323,v*L*w,28,leaf)
  seg([x,354],[x+65*L,354],rule,2)
  fade(S(w,.92,1),()=>text('W = '+v.toFixed(2)+' J',935,397,34,leaf))
 })
 fade(span(q,53.87,54.96,.23),()=>{
  const v=rate(q,53.81,54.89)
  text('∫ (τ · q̇ − f · q̇) dt',927,508,33,leaf)
  seg([775,549],[775+300*v,549],leaf,3.2)
 })
 fade(S(q,54.92,55.33),()=>{
  const u=S(q,55,55.8)
  text('ΔE − W = '+fixed(e-W,2)+' J',943,507,33,wine)
  seg([x+e*L,220],[x+e*L,235+67*u],gold,2)
  seg([x+W*L,316],[x+W*L,301-67*u],gold,2)
 })
}
function coupling(g,q){
 const {fade,text,seg,words}=g
 const a=S(q,55.87,56.82),f=S(q,56.87,57.78),o=[183,496]
 const Q=model([0,a*PI/2,0],o,223)
 rig(g,Q)
 words('獨立檢查','Separate test',369,75,grey,25)
 const A=[Q.p[0],Q.p[1]]
 fade(a,()=>{
  for(const p of A)stroke(g,p,61,.03,1.23,blue)
  text('q̇ = (1, 1, 0) rad/s',369,558,27,ink)
 })
 fade(span(q,56.76,58.66),()=>{
  for(const v of [-1,1]){
   const d=v*.18*f
   rig(g,model([d,PI/2+d,0],o,223),{ghost:true,col:v<0?wine:blue})
  }
  words('示意放大','Exaggerated offsets',157,168,grey,21,217)
 })
 const b=S(q,57.78,58.96)
 fade(1-b,()=>{
  text(a<1?'q₂ = '+(a*90).toFixed(1)+'°':'q = (0, π/2, 0)',909,179,38,ink)
  fade(f,()=>text('M(q + ε q̇) − M(q − ε q̇)',913,319,31,blue))
  fade(f,()=>{seg([715,357],[1100,357],blue,2.5);text('2 ε',910,398,30,blue)})
 })
 fade(b,()=>{
  const pick=q<60.29?0:q<60.62?1:2,[eps,x,y,gap]=probes[pick]
  text('ε = 10'+['⁻⁴','⁻⁵','⁻⁶'][pick]+' s',925,101,31,ink)
  for(const [i,val]of [x,y].entries()){
   const u=S(q,58.79+i*.35,59.49+i*.35),h=226+i*135
   text(i?'q̇ᵀ C q̇':'½ q̇ᵀ Ṁ q̇',779,h-56,31,inks[i])
   seg([690,h],[1127,h],rule,2)
   seg([1127,h],[1127+val*u*139,h],inks[i],10)
   fade(u,()=>text(fixed(val,2)+' W',1043,h-56,31,inks[i]))
  }
  fade(S(q,59.76,60.22),()=>{
   const left=1127+x*139,right=1127+y*139
   g.brace([left,443],[right,443],gold)
   text(fixed(abs(gap),2)+' W',(left+right)/2,512,38,gold)
   g.ring([right,443],11+6*sin(8*q),gold,2)
  })
 })
}

function limits(g,q){
 const {fade,text,words}=g
 const u=S(q,60.84,61.91),v=S(q,61.9,62.91),b=S(q,62.9,63.86)
 const Q=model(target,corner,scale)
 rig(g,Q,{centers:v})
 const t=round(rate(q,60.9,61.91)*indexAt(2100))
 fade(span(q,61.82,62.98),()=>{
  const f=S(q,61.87,62.84),path=t=>xy(Q.p[0],Q.p[1],t)
  g.trace(path,f,blue,7)
  stroke(g,Q.p[1],50,.31,1.61,wine,f)
 })
 fade(1-v,()=>rig(g,model(pose(1,t),corner,scale),{ghost:true,col:blue}))
 fade(1-b,()=>{
  words('追蹤分數吻合','Tracking score matched',944,173,blue,26,485)
  text('0.0729 rad',945,257,38,blue)
  fade(u,()=>{
   words('功率檢查差值','Power check gap',945,373,wine,26,450)
   text('1.64 W',945,455,39,wine)
  })
 })
 fade(b,()=>{
  for(const [i,p] of Q.m.entries()){
   const dest=[787,171+i*117],z=S(q,62.95+i*.16,63.52+i*.16)
   g.seg(p,xy(p,dest,z),inks[i]+'A5',2.7,[6,5])
   g.halo(xy(p,dest,z),5,inks[i])
   const names=[['質量分布','Mass distribution'],['延遲','Delay'],['力矩限制','Torque limits']]
   words(...names[i],996,dest[1],inks[i],24,365)
  }
 })
}
function answerPose(g,u,a=0,b=0,c=0,h=0){
 const {fade,text,words,seg}=g
 const Q=model(target),other=model(alternate),[origin,elbow,wrist,tip]=Q.p
 const cue=S(u,0,.76)*(1-S(u,.75,1))
 fade(cue,()=>g.curve(t=>polar(tip,55,-turn*t),gold,3,70,u))
 const pinback=other.p[1]
 fade(S(b,0,.32),()=>stroke(g,origin,mag,0,turn,blue,S(b)))
 fade(S(c,0,.32),()=>stroke(g,wrist,.8*mag,0,turn,leaf,S(c)))
 fade(1-S(h,.13,.65),()=>rig(g,Q))
 fade(S(h,.13,.65),()=>{
  rig(g,Q,{ghost:true})
  rig(g,other)
 })
 bull(g,tip,22+6*u,gold)
 const v=S(a)
 g.arrow(tip,polar(tip,74*v,target[0]),gold,4)
 fade(v,()=>bull(g,wrist,28,blue))
 fade(u*(1-v),()=>words('同一個筆尖位置？','Same tip position?',945,261,ink,32,500))
 fade(v*(1-S(h)),()=>words('手腕固定','Wrist fixed',947,131,blue,28))
 fade(S(b)*(1-S(h)),()=>text('r₁ = 1 m',948,254,38,blue))
 fade(S(c)*(1-S(h)),()=>text('r₂ = 0.8 m',948,346,38,leaf))
 fade(S(c,.65,.98),()=>{
  g.seg(origin,wrist,grey,2,[5,5])
  for(const pt of [elbow,pinback])bull(g,pt,26,gold)
 })
 fade(S(h),()=>{
  words('兩個手肘位置','Two elbow positions',945,223,ink,30,536)
  words('筆尖與方向相同','One tip and heading',945,351,blue,28,505)
 })
}
export function answer(c,L,a,b,d,h){answerPose(brush(c,L),1,a,b,d,h)}
function settle(g,q){answerPose(g,S(q,63.82,65.91))}
// The same mark bridges a local change of scale or coordinates.
function bridge(g,q,a,b,from,to,oldDraw,newDraw,bend=-31){
 const h=S(q,a,b),p=t=>shift(xy(from,to,t),0,bend*sin(PI*t))
 g.fade(1-S(h,.12,.705),oldDraw)
 g.fade(S(h,.295,.88),newDraw)
 g.fade(S(h,.01,.29)*(1-S(h,.73,.99)),()=>{
  g.curve(p,blue+'6D',2.4,68,h)
  g.trace(p,h,gold,8)
 })
}



const scenes=[opening,physics,balance,spring,replay,bars,threshold,ledger,coupling,limits,settle]
const joins=[
 [10,[500,111],[499,106]],[17,[414,352],[410,367]],[19,[587,171],[527,303]],
 [28,[531,338],[495,131]],[37,[495,131],[350,309]],[43,[620,459],[637,302]],
 [50,[1142,340],[723,512]],[56,[713,339],[406,496]],[61,[717,440],[366,364]],[64,[499,110],landing]
]
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return replay(g,28,s.params)
 for(let j=0;j<joins.length;j++){
  const [n,A,B]=joins[j]
  if(q<n-.26)return scenes[j](g,q)
  if(q<=n+.26)return bridge(g,q,n-.26,n+.26,A,B,()=>scenes[j](g,q),()=>scenes[j+1](g,q))
 }
 settle(g,q)
}
