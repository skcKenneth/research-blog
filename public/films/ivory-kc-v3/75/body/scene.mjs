// Two separate universes. The teaching fork always balances. The archived graph is audited as saved.
import {range,sum,fmt,sign,split,route,eq,opt,clean,marks,ranks,outcomes,inspect,options,pairs,nodes,edges,flows,targets,balances,one,allError,roadTime,originLink} from './data.mjs'
export {lab} from './data.mjs'
export const nativePalette=true,offsets=[1,14,23,38,49,60],landing=[105,310]
const {sin,cos,PI,exp,max,min,abs,round,floor,sqrt,log,atan2,hypot}=Math,turn=2*PI
const wine='#7A1E3A',blue='#086C70',ink='#231F23',grey='#5E5256',rule='#BBAD9F',gold='#875607',leaf='#236743',paper='#FBF6E9'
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

function box(g,p,w,h,color,stroke,wid=2){
 const [x,y]=p
 poly(g,[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],color,stroke,wid)
}

function band(g,x,y,w,h,col){if(abs(w)>.001)box(g,[x+w/2,y],abs(w),h,col)}

const rust='#9B4421'
const label=(g,z,e,x,y,col=grey,w=525,r=24)=>g.words(z,e,x,y,col,r,w)
function rect(g,x,y,w,h,c,o=null,d=1){box(g,[x+w/2,y+h/2],w,h,c,o,d)}

const routeColours=[wine,blue]
function car(g,p,dir,col,s=1){
 const at=(x,y)=>shift(p,s*(x*cos(dir)-y*sin(dir)),s*(x*sin(dir)+y*cos(dir)))
 const body=[[-13,-4],[-9,-7],[7,-7],[14,-4],[14,4],[7,7],[-9,7],[-13,4]].map(z=>at(...z))
 poly(g,body,col,paper,1.2)
 poly(g,[at(2,-5),at(6,-4),at(6,4),at(2,5)],paper+'DE')
 g.seg(at(-6,-4),at(-6,4),ink,1.8)
 g.dot(at(10,-3),1.4,sun);g.dot(at(10,3),1.4,sun)
}
const lane=(i,t,cx=370,cy=310,w=530,H=119)=>[cx+w*(t-.5),cy+(i?1:-1)*H*sin(PI*t)]
function travel(g,i,r,q,cx=370,cy=310,w=530,H=119){
 const item=i?r.b:r.a,col=routeColours[i],fn=t=>lane(i,t,cx,cy,w,H)
 const tangent=t=>atan2((i?1:-1)*PI*H*cos(PI*t),w)
 g.curve(fn,col+'20',25,56);g.curve(fn,col+'81',2,70,1,0,[10,9])
 // Every route has the same normalized path coordinate. Relative traversal rates
 // use inverse minutes. Token count is schematic and labels give the actual rate.
 const n=item.f*item.minutes/1050
 const phase=motionAt(q,i)%1
 for(let j=0;j<Math.ceil(n);j++){
  const u=(phase+j*.61803398875)%1
  const z=unit(n-j)*S(u,.018,.084)*(1-S(u,.926,.988))
  g.fade(z,()=>car(g,fn(u),tangent(u),col,w/503))
 }
}
function road(g,q,r,mode='normal'){
 const active=mode==='hero'
 for(let i of [0,1])travel(g,i,r,q,370,310,530,119)
 for(let j=0;j<2;j++){
  const p=lane(0,j)
  g.dot(p,19,ink);g.dot(p,14,paper);g.dot(p,7,j?blue:gold)
 }
 if(active)g.fade(1-S(q,2.82,2.95),()=>{
  const u=S(q,1,2.92),p=lane(0,u)
  g.curve(t=>lane(0,t),gold+'94',5,62,u,max(0,u-.12))
  g.halo(p,6,gold);car(g,p,atan2(-119*PI*cos(PI*u),530),gold,1.15)
 })
 for(const [i,item] of [r.a,r.b].entries()){
  const col=routeColours[i],y=i?488:139
  g.text((i?'B':'A')+'   '+item.L+' km',213,y,29,col,211)
  g.text(fmt(item.f,1)+' veh/h',455,y,29,col,247)
 }
 g.text(fmt(r.a.minutes,3)+' min',370,251,31,wine)
 g.text(fmt(r.b.minutes,3)+' min',370,370,31,blue)
 band(g,148,310,444*r.x,16,wine)
 band(g,148+444*r.x,310,444*(1-r.x),16,blue)
 g.halo([148+444*r.x,310],4,gold)
}
function intro(g,q){
 const x=shareAt(q)
 const r=split(x)
 road(g,q,r,q<=2.95?'hero':'normal')
 label(g,'假設雙路線','Illustrative routes',371,58,grey,488)
 label(g,'一小時內進入','One-hour cohort',941,94,ink)
 g.text('1 000',936,195,58,gold)
 const z=S(q,3.55,4.63)
 g.fade(1-z,()=>{
  const t=S(q,1.09,2.38)
  g.fade(1-t,()=>g.text('−8 veh·h ?',944,364,44,wine))
  for(let i of [0,1]){
   const y=311+i*139,k=S(q,2.3+i*.32,3.18+i*.32),n=i?8:5
   g.fade(t,()=>{
    for(let j=0;j<n;j++)band(g,765+j*47,y,39*unit(k*n-j),27,routeColours[i])
    g.text(n+' km',941,y+54,29,routeColours[i])
   })
  }
 })
 g.fade(z,()=>{
  const k=S(q,5.86,6.64)
  g.text(fmt(r.a.f,1)+' + '+fmt(r.b.f,1),946,308,35,ink)
  g.text('= 1000 veh/h',947,376,33,ink)
  g.fade(k,()=>g.text('C = 1000 veh/h',946,497,31,leaf))
 })
}
// Phase integrates inverse latency, keeping every vehicle moving forward during a change in flow.
export function shareAt(q){
 if(q<7)return eq.x+(.5-eq.x)*S(q,3.18,4.07)+.1*S(q,4.89,5.84)
 if(q<14)return .6+.4*S(q,9.72,10.57)-(1-eq.x)*S(q,10.94,12.29)
 if(q<23.3)return eq.x*(1-S(q,21.055,21.67))+S(q,21.72,22.72)
 return M(eq.x,opt.x,S(q,67.83,69.02))
}
const cycles=[[0],[0]]
for(let k=0;k<7500;k++){
 const {a,b}=split(shareAt((k+.5)/100))
 cycles[0].push(cycles[0][k]+.025/a.minutes)
 cycles[1].push(cycles[1][k]+.025/b.minutes)
}
export function motionAt(q,i){
 const k=min(7499,floor(q*100))
 return M(cycles[i][k],cycles[i][k+1],q*100-k)
}
function latency(g,q){
 const r=split(shareAt(q))
 road(g,q,r)
 label(g,'示例 · 每路容量 1000 輛/小時','Example · capacity 1000 veh/h per road',366,57,grey,582,23)
 const u=S(q,9.9,10.63)
 g.fade(1-u,()=>{
  label(g,'文章路段公式','Article · BPR function',951,89,grey,457)
  const add=S(q,8.76,9.53)
  for(const [i,it] of [r.a,r.b].entries()){
   const c=routeColours[i],y=196+i*184,k=S(q,7.73+i*.25,8.53+i*.25)
   g.text((i?'B  ':'A  ')+it.m+' min',796,y,30,c)
   g.fade(k,()=>g.text((q<=9.72?fmt(it.y,2):'(f/C)')+'⁴ = '+fmt(it.y**4,4),1054,y,28,c))
   const w=393*it.y
   band(g,759,y+44,M(w,w*it.y**3,k),18,c)
   g.fade(add,()=>g.text('+ '+fmt(it.delay,3)+' min',956,y+94,28,c))
  }
  g.fade(add,()=>g.text('t = t₀ (1 + 0.15 (f/C)⁴)',949,555,33,ink))
 })
 g.fade(u,()=>timePlot(g,r,0,q))
}
function timePlot(g,r,m,q){
 const X=x=>739+x*427
 const val=a=>M(a.minutes,a.marginal,m)
 label(g,...(m>.5?['邊際時間 · 分鐘','Marginal cost · min']:['每程時間 · 分鐘','Trip time · min']),946,66,ink,555)
 const expand=M(1,2.95,m),y=v=>473-(v-9)*119/expand
 g.seg([739,475],[1170,475],grey,2);g.seg([739,475],[739,106],grey,2)
 for(let v of [9,10,11,12,14,16])if(y(v)>121)g.text(String(v),703,y(v),23,grey,52)
 for(const i of [0,1]){
  const p=t=>[X(t),y(val(route(i,1000*(i?1-t:t))))]
  const col=routeColours[i]
  g.curve(p,col,3.2,106);g.halo(p(r.x),6,col)
 }
 const target=m?opt:eq
 if((m===0||m===1)&&abs(r.x-target.x)<.00001)g.ring([X(r.x),y(val(r.a))],13+4*sin(5*q),gold,3)
 g.seg([X(r.x),y(min(val(r.a),val(r.b)))],[X(r.x),475],gold,2,[6,6])
 g.text('0',739,511,23,grey);g.text('100%',1163,511,23,grey)
 g.text('A   '+fmt(r.x*100,2)+'%',948,545,31,gold)
}
function factors(g,q){
 const r=eq
 road(g,q,r)
 label(g,'使用者均衡 · 雙路示例','User equilibrium · two routes',353,59,grey,555)
 const bands=S(q,15.7,16.53),trip=S(q,17.7,18.65),total=S(q,19.63,20.57)
 g.fade(1-bands,()=>{
  label(g,'時間由分鐘換成小時','Convert minutes to hours',947,98,ink,527)
  for(const [i,it] of [r.a,r.b].entries()){
   const y=226+i*185,c=routeColours[i]
   const a=S(q,13.84+i*.56,14.97+i*.57)
   g.text(it.L+' × 60 / '+fmt(it.minutes,3),950,y,32,c)
   band(g,737,y+41,8*it.speed*a,14,c)
   g.fade(a,()=>g.text(fmt(it.speed)+' km/h',957,y+91,32,c))
  }
 })
 g.fade(bands*(1-trip),()=>{
  label(g,'文章示例 · 每車公里 CO₂','Article · grams CO₂ per vehicle-km',955,80,ink,522)
  const x=v=>750+7.4*v,y=e=>444-3.6*(e-180)
  g.seg([750,480],[1165,480],grey,2)
  for(let k of [0,20,40])g.text(String(k),x(k),516,23,grey)
  g.text('km/h',1144,517,23,grey)
  for(const [k,ef] of [250,200,180].entries()){
   const z=[0,20,40,55]
   g.seg([x(z[k]),y(ef)],[x(z[k+1]),y(ef)],k?routeColours[k-1]:rust,4)
   g.text(String(ef),x(z[k])+61,y(ef)-47,31,k?routeColours[k-1]:rust)
  }
  for(const [i,it] of [r.a,r.b].entries()){
   const h=S(q,16.34+i*.52,17.08+i*.51)
   g.fade(h,()=>{
    const xx=x(it.speed),yy=y(it.factor)
    g.seg([xx,480],[xx,yy],gold,2,[4,4]);g.halo([xx,yy],6,gold)
    g.text(fmt(it.speed,0),xx,559,24,routeColours[i])
   })
  }
 })
 g.fade(trip,()=>{
  label(g,'每程 CO₂','CO₂ per trip',944,83,ink)
  for(const [i,it] of [r.a,r.b].entries()){
   const a=S(q,18+i*.37,18.81+i*.37),y=165+i*151,c=routeColours[i]
   for(let j=0;j<it.L;j++)band(g,764+48*j,y,42*unit(a*it.L-j),it.factor/6,c)
   g.fade(a,()=>g.text(it.L+' × '+it.factor+' g = '+fmt(it.trip)+' kg',952,y+73,32,c))
  }
  g.fade(total,()=>g.text(fmt(r.co2,1)+' kg/h',949,511,42,gold))
 })
}
function lineMass(g,q){
 const x=shareAt(q)
 const r=split(x)
 road(g,q,r)
 label(g,'示例 · 速度區間保持不變','Example · unchanged speed bands',361,57,grey,570)
 for(const [i,it] of [r.a,r.b].entries())g.text(fmt(it.speed,1)+' km/h',i?510:217,559,25,routeColours[i])
 label(g,'總 CO₂ · 公斤/小時','Total CO₂ · kg/h',947,73,ink)
 const p=u=>[772+384*u,170+256*u]
 g.seg([772,138],[772,439],grey);g.seg([772,439],[1177,439],grey)
 g.seg(p(0),p(1),blue,4)
 g.halo(p(x),7,gold)
 for(const i of [0,1]){
  g.text(i?'1000':'1440',718,p(i)[1],23,grey)
  g.text(i?'100%':'0%',p(i)[0],477,23,grey)
 }
 g.text('A '+fmt(100*x,1)+'%   ·   '+fmt(r.co2,1),960,548,30,ink)
}
function area(g,q){
 const x=eq.x-(eq.x-.68)*S(q,25.89,27.47),r=split(x)
 const W=812,L=112,y=m=>465-33*m
 const a=S(q,22.8,24.82),k=S(q,24.85,25.55)
 label(g,'一小時內進入 · 行程分鐘','One-hour cohort · minutes per trip',502,62,ink,722)
 g.seg([L,465],[L,102],grey,2);g.seg([L,465],[L+W,465],grey,2)
 for(let v of [0,5,10])g.text(String(v),78,y(v),24,grey)
 for(const [j,it] of [r.a,r.b].entries()){
  const pos=L+(j?W*r.x:0),w=W*it.f/1000,c=routeColours[j]
  rect(g,pos,y(it.minutes*a),w,33*it.minutes*a,c+'32',c,2.6)
  g.fade(a,()=>{
   if(w>185&&a===1)g.text(fmt(it.minutes,3)+' min',pos+w/2,290,30,c)
   g.text(j?'B':'A',pos+w/2,214,29,c)
   g.text((j?'B  ':'A  ')+fmt(it.f,1),1065,165+j*112,30,c)
  })
 }
 g.seg([L+W*x,118],[L+W*x,462],gold,3,[6,4])
 for(let j=0;j<20;j++)g.seg([L+W*j/20,466],[L+W*j/20,478],grey,1.7)
 g.text('0',L,516,24,grey);g.text('1000',L+W,516,24,grey)
 label(g,'車輛數目','Vehicles',483,535,grey,409)
 g.fade(k,()=>{
  g.text('Σ (N × t) / 60',1062,381,27,ink,222)
  g.text(fmt(r.time)+' veh·h',1064,454,32,gold,275)
 })
 const drop=S(q,25.93,26.86)
 g.fade(drop,()=>{
  const h=y(r.a.minutes)-y(eq.a.minutes)
  rect(g,L,y(eq.a.minutes),W*x,h,sun+'88',gold,1.2)
  g.brace([L,y(eq.a.minutes)],[L+W*x,y(eq.a.minutes)],gold)
  g.text('−'+fmt(eq.a.minutes-r.a.minutes,3)+' min',398,104,25,gold)
 })
}
function marginal(g,q){
 const t=S(q,30.61,31.75)
 const x=.68+(eq.x-.68)*S(q,27.78,28.82)+(opt.x-eq.x)*S(q,31.58,32.59)
 const r=split(x)
 timePlot(g,r,t,q)
 const u=S(q,28.86,29.89)
 label(g,'多一點流量 · 示意','A small flow increase',353,68,ink,550)
 const width=400*x,h=r.a.minutes*21,base=441
 rect(g,105,base-h,width,h,wine+'2F',wine,2)
 const grow=24*S(q,28.18,28.92),dh=(route(0,r.a.f+2.5*grow).minutes-r.a.minutes)*21*u
 rect(g,105+width,base-h-dh,grow,h+dh,sun+'76',gold)
 rect(g,105,base-h-dh,width,dh,blue+'73',blue)
 g.text('f × t',105+width*.5,338,38,wine)
 g.fade(S(q,29.18,29.89),()=>g.text('t + f dt/df',356,128,32,blue))
 g.fade(1-t,()=>g.text('f t = f t₀ + 0.15 t₀ f⁵ / C⁴',350,519,30,ink,557))
 g.fade(t,()=>g.text('t₀ (1 + 0.75 (f/C)⁴)',350,519,33,blue,560))
 g.fade(t,()=>g.halo([105+width,base-h-dh],6,gold))
}
const axis=(g,d=1000)=>{
 const {series}=outcomes(d),T=series.map(v=>v.time),E=series.map(v=>v.co2)
 const l=floor(min(...T))-1,r=Math.ceil(max(...T))+1,b=floor(min(...E))-40,t=Math.ceil(max(...E))+40
 const P=v=>[132+558*(v.time-l)/(r-l),486-354*(v.co2-b)/(t-b)]
 g.seg([132,116],[132,486],grey);g.seg([132,486],[708,486],grey)
 g.text('CO₂ kg',119,79,24,ink)
 g.text('veh·h',532,542,26,ink)
 for(const i of [0,1]){
  g.text(String(i?t:b),81,i?132:486,22,grey)
  g.text(String(i?r:l),i?690:132,524,23,grey)
 }
 g.curve(u=>P(split(u,d)),rule,3.5,128)
 return P
}
function trade(g,q){
 const P=axis(g)
 const x=.27+.23*S(q,33.94,34.84)+(opt.x-.5)*S(q,35.03,35.79)+(1-opt.x)*S(q,35.96,37.14)
 const r=split(x),p=P(r),other=P(split(.5))
 const u=S(q,35.96,37.14)
 g.fade(S(q,34.88,35.44),()=>{
  g.seg(other,[p[0],other[1]],rust,2,[5,5]);g.seg(other,[other[0],p[1]],rust,2,[5,5])
  g.ring(other,9,wine,3)
 })
 g.curve(t=>P(split(M(opt.x,1,t))),blue,5,95,u)
 g.halo(p,7,gold)
 const layers=S(q,37.8,38.94)
 g.fade(1-layers,()=>{
  label(g,'一小時算例','One-hour example',977,91,grey,464)
  g.text('A   '+fmt(x*100,2)+'%',957,207,36,wine)
  g.text(fmt(r.time)+' veh·h',956,297,37,ink)
  g.text(fmt(r.co2)+' kg CO₂',954,385,36,blue)
  g.fade(u,()=>label(g,'帕累托前緣','Pareto frontier',955,498,blue,427))
  g.fade(span(q,34.89,35.97),()=>label(g,'兩者都減少','Both decrease',953,498,rust,448))
 })
 const levels=ranks(marks.map(v=>[v.time,v.co2]))
 g.fade(layers,()=>{
  label(g,'候選分法 · 分層示意','Candidate splits · rank example',977,86,ink,515)
  for(const [i,m] of marks.entries()){
   const a=S(q,38.77+i*.029,39.32+i*.029),p=P(m),v=levels[i]
   g.dot(p,6,v?rust:blue)
   const count=levels.slice(0,i).filter(t=>t===v).length
   const to=[829+count*53,175+v*69]
   g.fade(a,()=>g.dot(xy(p,to,a),9,v?rust:blue))
  }
  for(let i=0;i<=5;i++)g.text(String(i+1),778,175+i*69,22,grey)
 })
}
const savedPoint=([x,y])=>[161+(x-12755)*10.23,471-(y/1000-4200)*4.08]
function archivePlot(g,q){
 label(g,'存檔原始欄位 · 單位待核','Archive · reported units under review',443,60,grey,733)
 const X=x=>savedPoint([x,4200000])[0],Y=y=>savedPoint([12755,1000*y])[1],origin=savedPoint(pairs[0])
 g.seg([161,105],[161,471],grey);g.seg([161,471],[766,471],grey)
 g.text('CO₂ kg/h',170,99,23,ink)
 for(let i of [4200,4240,4280])g.text(String(i),108,Y(i),23,grey)
 for(let i of [12760,12780,12800])g.text(String(i),X(i),509,23,grey)
 label(g,'報告時間欄','Reported time metric',467,557,grey,539,22)
 const vx=S(q,40.91,41.82),vy=S(q,41.88,42.84),dom=S(q,42.81,43.71),sc=S(q,43.92,44.69)
 g.fade(dom,()=>rect(g,origin[0],108,761-origin[0],origin[1]-108,blue+'14'))
 if(vx>0){const x=M(758,origin[0],vx);g.seg([x,120],[x,471],gold,2.5,[6,5])}
 if(vy>0){const y=M(108,origin[1],vy);g.seg([162,y],[760,y],gold,2.5,[6,5])}
 for(const [i,e] of pairs.entries()){
  const p=savedPoint(e)
  const a=S(q,39.73+i*.10,40.12+i*.10)
  g.fade(a,()=>{
   if(i)g.dot(p,6,wine)
   else{g.halo(p,7,gold);g.ring(p,14+2*sin(4*q),gold,2.4)}
  })
 }
 g.fade(1-sc,()=>{
  label(g,'存檔第 0 點','Stored point 0',1004,115,gold,434)
  g.text(fmt(pairs[0][0],1),1000,223,34,ink)
  g.text(fmt(pairs[0][1]/1000,2)+' kg/h',1002,314,34,blue)
  g.fade(dom,()=>{g.text('8 / 8',1000,418,45,wine);label(g,'兩項都較高','Higher on both axes',1002,501,wine,433)})
 })
 const choose=S(q,46.61,47.43)
 g.fade(sc*(1-choose),()=>{
  label(g,'搜尋中 · 加入罰分','During search · penalty',1000,103,ink,438)
  g.text('T / 10 000',1003,209,33,ink)
  g.text('E(g/h) / 100 000',1001,296,28,ink)
  const a=S(q,44.64,45.85)
  g.seg([827,361],[M(827,1173,a),361],wine,3)
  g.fade(a,()=>{
   g.text('+ noise + 0.01 P',1001,418,31,wine)
   g.text('P = Σ |A f − b|',1000,509,31,ink)
  })
 })
 g.fade(choose,()=>{
  label(g,'缺少權重時補上','Inserted if absent',997,148,grey,436)
  g.text('λ = 0.500',998,268,46,wine)
  const z=S(q,47.73,48.67)
  g.fade(z,()=>label(g,'車流可行嗎？','Feasible flows?',1003,431,ink,411))
 })
}
const loc=i=>[153+(i-1)%4*148,132+floor((i-1)/4)*122]
export function linkPoint(i,j,t){
 const bend=sin(PI*t),p=xy(loc(i),loc(j),t)
 if(i===4&&j===1)return shift(p,0,-83*bend)
 if(i===11&&j===1)return shift(p,-60*bend,26*bend)
 if(i===13&&j===5)return shift(p,-60*bend)
 if(i===13&&j===15)return shift(p,0,41*bend)
 return p
}
function diagram(g,q){
 const a=S(q,48.75,49.76),u=S(q,49.85,50.75),incoming=S(q,54.79,55.74),real=S(q,56.63,57.65)
 const grow=S(q,51.58,52.96)
 const x=one
 const direct=edges.map((e,k)=>({e,k})).filter(({e})=>e[0]===1||e[1]===1)
 const bound=incoming<.5?x.outCap:x.inCap
 for(let k=0;k<edges.length;k++){
  const [i,j]=edges[k]
  if(i===1||j===1)continue
  const P=t=>linkPoint(i,j,t)
  g.fade((1-.74*u)*unit(3*a-k*.057),()=>{
   g.curve(P,grey+'96',2.2,45)
   g.arrow(P(.59),P(.69),grey,2.5)
  })
 }
 // Curved inlets leave the nearest intersections unobstructed.
 for(const {e,k} of direct){
  const [i,j]=e,inv=j===1
  const P=t=>linkPoint(i,j,t)
  const col=inv?blue:wine,on=real+(1-real)*(inv?incoming:1-incoming)
  g.curve(P,col+'41',9,60)
  g.fade(.23+.77*on,()=>{
   g.curve(P,col,3.3,60)
   g.arrow(P(.58),P(.68),col,4)
   const v=(q*.61+k*.173)%1
   g.dot(P(v),5,col)
  })
 }
 for(let i of nodes){
  const p=loc(i)
  const colour=i===1?gold:[2,5].includes(i)?wine:[4,11].includes(i)?blue:grey
  g.dot(p,23,colour);g.dot(p,20,paper)
  g.text(String(i),...p,24,colour)
 }
 g.ring(loc(1),28+3*sin(3*q),gold,3)
 label(g,'15 節點 · 35 有向路段','15 nodes · 35 directed links',357,563,grey,583,23)
 g.fade(1-S(real,0,.59),()=>{
  const show=S(q,50.75,51.65),shifted=incoming
  label(g,...(shifted<.5?['節點 1 · 要求淨流出','Node 1 · target net outflow']:['反向檢查 · 要求淨流入','Sign check · target net inflow']),940,72,ink,535)
  g.fade(1-show,()=>{
   g.text('out − in = b',936,239,37,wine)
   g.text('b > 0',936,367,37,gold)
  })
  g.fade(show,()=>{
   g.text(fmt(x.b,1)+' veh/h',939,159,34,ink)
   const change=1-abs(2*incoming-1),value=bound*grow
   band(g,727,230,438,30,rule+'56')
   band(g,727,230,438*value/x.b,30,incoming<.5?wine:blue)
   g.fade(S(q,52.96,53.31)*(1-change),()=>{
    const [c,d]=direct.filter(({e})=>incoming<.5?e[0]===1:e[1]===1).map(({e})=>e[4])
    g.text(fmt(c,2)+' + '+fmt(d,2),951,317,30,grey)
    g.text('≤ '+fmt(bound,2)+' veh/h',952,394,35,incoming<.5?wine:blue)
    g.fade(S(q,53.66,54.46),()=>g.text('Δ  '+sign(bound-x.b,1)+' veh/h',948,509,33,rust))
   })
  })
 })
 g.fade(S(real,.35,1),()=>{
  label(g,'存檔方案 · 節點 1','Selected flows · node 1',954,68,ink,507)
  for(const [j,z] of [x.out,x.input,x.net,x.b].entries()){
   const y=166+j*86,c=[wine,blue,ink,gold][j]
   label(g,...[['流出','Out'],['流入','In'],['淨流出','Net out'],['目標','Target']][j],783,y,c,166,22)
   g.text(fmt(z,2)+' veh/h',1049,y,29,c)
  }
  const t=S(q,57.78,58.78)
  g.fade(t,()=>g.text('Δ  '+sign(one.diff,2)+' veh/h',958,535,35,wine))
 })
}
function delays(g,q){
 const u=S(q,59.73,60.82),r=roadTime(originLink,.8*u)
 const d=S(q,61.83,62.7),v=S(q,62.94,63.74)
 label(g,'路段 1 → 2 · 單位測試','Link 1 → 2 · unit check',355,75,ink,555)
 g.seg([105,203],[602,203],rule+'88',25)
 for(let i of range(7)){
  const z=((q*.316)+i/7)%1
  g.fade(u,()=>car(g,[122+439*z,203],0,wine,.88))
 }
 for(const [i,x] of [104,603].entries()){g.dot([x,203],25,paper);g.ring([x,203],23,ink,3);g.text(String(i+1),x,203,27,ink)}
 g.text('f/C  =  '+fmt(80*u,1)+'%',350,303,33,wine)
 g.text(fmt(r.base,5)+' h',351,389,34,ink)
 g.fade(S(q,60.86,61.67),()=>g.text('≈ '+fmt(3600*r.base,1)+' s',347,477,37,blue))
 label(g,'延誤項註解 · 秒','Delay comment · seconds',935,75,ink,490)
 g.fade(d,()=>{
  g.text('+'+fmt(r.delay,1)+' s',933,163,33,rust)
  label(g,'直接相加','Raw addition',925,251,wine,430)
  band(g,713,308,r.raw*60*4.74,19,wine)
  g.text(fmt(r.raw*60)+' min',942,353,30,wine)
 })
 g.fade(v,()=>{
  label(g,'秒除以 3600 再相加','Divide seconds by 3600 first',930,432,blue,499)
  band(g,713,487,r.converted*60*4.74,19,blue)
  g.text(fmt(r.converted*60)+' min',943,538,32,blue)
 })
}
function fleet(g,q){
 label(g,'存檔 · 同一時速 5 km/h','Archive · same speed of 5 km/h',359,77,ink,551)
 const data=[337.5,450,900,675]
 for(let j=0;j<4;j++){
  const x=200+j*133,z=data[j],y=470-z*.335*S(q,64.73+j*.13,65.52+j*.13)
  g.seg([x,470],[x,y],j%2?blue:wine,38)
  car(g,[x,510],0,j%2?blue:wine,1.25)
  g.fade(S(q,65.52+j*.13,65.81+j*.13),()=>g.text(fmt(z,1),x,y-43,26,ink))
 }
 label(g,'四種車 · CO₂ 克/公里','Four classes · g CO₂/km',397,563,grey,530,22)
 label(g,'各車種比例？','Fleet shares?',942,145,ink,420)
 const u=S(q,65.77,66.68)
 g.fade(u,()=>{
  for(let i=0;i<3;i++)label(g,...[['實際需求','Measured demand'],['本地排放因子','Local factors'],['社區負擔','Neighborhood burden']][i],936,271+105*i,blue,492)
  g.seg([748,502],[M(748,1118,u),502],gold,3)
 })
}
function result(g,q,r,a,b,d,h){
 road(g,q,r)
 label(g,'雙路線示例 · 1000 程','Two-route example · 1000 trips',361,65,grey,552)
 label(g,'由均衡到最低總時間','Equilibrium to least total time',948,81,ink,540)
 g.text(fmt(eq.x*100,2)+'%  →  '+fmt(r.x*100,2)+'%',947,177,34,gold)
 g.fade(1-S(a),()=>{
  g.text(fmt(r.time)+' veh·h',952,301,38,wine)
  g.text(fmt(r.co2)+' kg CO₂',952,411,38,blue)
 })
 g.fade(S(a),()=>{
  g.text(fmt(eq.time)+'  →  '+fmt(opt.time)+' veh·h',952,266,29,wine,525)
  g.fade(S(b),()=>g.text('Δ  '+sign(opt.time-eq.time)+' veh·h',953,340,36,wine))
  g.fade(S(d),()=>g.text('Δ  '+sign(opt.co2-eq.co2)+' kg CO₂',950,433,35,blue))
  g.fade(S(h),()=>label(g,'假設算例 · 未經實地校準','Illustration · no field calibration',944,540,grey,541))
 })
}
function last(g,q){
 const t=S(q,67.83,69.02)
 result(g,M(q,70,S(q,69.49,70)),split(M(eq.x,opt.x,t)),0,0,0,0)
}
export function answer(c,L,a,b,d,h){
 result(brush(c,L),70+a+b+d+h,opt,a,b,d,h)
}
function labView(g,p){
 const r=inspect(p),P=axis(g,p.demand),sel=outcomes(p.demand)
 g.curve(t=>P(split(M(sel.optimal.x,1,t),p.demand)),blue,4,80)
 // Coincident optima keep a single true center. Draw a separate stroke for each.
 const plans=[sel.equilibrium,sel.optimal,sel.clean],colors=[gold,blue,wine]
 const rings=plans.map((a,j)=>({p:P(a),r:10+7*plans.slice(j+1).filter(b=>b.x===a.x).length,col:colors[j]}))
 const tied=rings.filter((v,j)=>plans[j].x===sel.clean.x)
 g.halo(P(r),5,ink)
 for(const {p,r,col} of rings)g.ring(p,r,col,4)
 if(tied.length>1){
  for(const {r,col} of tied)g.ring([340,69],r,col,4)
  label(g,'同一分流比例','Same split',515,69,grey,266,23)
 }
 label(g,options[p.mode][1],options[p.mode][2],966,70,ink,460)
 for(let i of [0,1]){
  const it=i?r.b:r.a
  const y=i?307:173
  g.text((i?'B   ':'A   ')+fmt(it.f,1)+' veh/h',872,y,28,routeColours[i],218)
  g.text(fmt(it.minutes,3)+' min',1118,y,26,ink,207)
  band(g,769,y+45,422,15,rule+'73')
  band(g,769,y+45,422*it.f/p.demand,15,routeColours[i])
 }
 g.text(fmt(r.time)+' veh·h',978,438,37,wine)
 g.text(fmt(r.co2)+' kg CO₂',978,523,37,blue)
 label(g,'一小時算例','One-hour example',281,559,grey,261,22)
}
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







const scenes=[intro,latency,factors,lineMass,area,marginal,trade,archivePlot,diagram,delays,fleet,last]
const joins=[
 [7,[940,475],[810,194]],[14,[1133,353],[880,219]],[21,[967,486],[749,166]],
 [23,[1156,418],[121,458]],[28,[537,152],[348,315]],[34,[999,367],[461,217]],
 [40,[771,257],savedPoint(pairs[0])],[49,savedPoint(pairs[0]),loc(1)],
 [60,loc(1),[104,203]],[65,[925,459],[332,301]],[67,[397,345],landing]
]
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return labView(g,s.params)
 for(let j=0;j<joins.length;j++){
  const [n,A,B]=joins[j]
  if(q<n-.26)return scenes[j](g,q)
  if(q<=n+.26)return bridge(g,q,n-.26,n+.26,A,B,()=>scenes[j](g,q),()=>scenes[j+1](g,q))
 }
 last(g,q)
}
