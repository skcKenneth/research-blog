// A single occupied room survives both handoffs. Its thirteen visitors illustrate
// one day. The estimates on the three rulers come from 120 separate matched days.
import {opening,unit,mix,step,fade,line,dot,text,ink,pale,wine,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {run,schedule} from './body/data-model.mjs'
import {study} from './body/data-study.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const plate=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {sin,cos,PI}=Math,air='#00647A',tau=2*PI,day=run(),k0=48
const count=day.N[k0][0],plan=schedule[k0][0],land=body.landing
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const add=(a,x,y)=>[a[0]+x,a[1]+y],to=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const label=(g,str,x,y,size,col=ink,width=457)=>text(g,String(str),x,y,size,col,'center','bold',width)
function path(g,pts,col,w=2,fill=false){
 if(!pts.length)return
 g.beginPath();g.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
 if(fill){g.closePath();g.fillStyle=col;g.fill();return}
 g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()
}
function spot(g,p,c,r=8){dot(g,p,r+1,paper);dot(g,p,r,c)}
function pulse(g,p,c,t,r=12){
 if(t<=0||t>=1)return
 fade(g,4*t*(1-t),()=>path(g,seq(49,j=>add(p,(r+19*t)*cos(tau*j/48),(r+19*t)*sin(tau*j/48))),c,2))
}
function marker(g,p,policy,r=12){
 const n=policy===2?3:4,col=policy===2?air:wine
 const pts=s=>seq(n,j=>add(p,s*sin(tau*j/n),-s*cos(tau*j/n)))
 path(g,pts(r+3),paper,1,true);path(g,pts(r),col,1,true)
}
function launch(g,f,lang){
 // Unroll thirteen places from the outer KC stroke into the actual first row.
 const release=step(f,.547,.657)*(1-step(f,.879,.981))
 fade(g,release,()=>{
  for(let i=0;i<count;i++){
   const a=.03+.94*(count-1-i)/(count-1),v=PI*(.23+1.54*a)
   const r=132+5.8*sin(10*PI*a)
   const start=[640+r*cos(v),293+r*sin(v)],end=add(land,1.42*21*i,0)
   const t=step(f,.584+.005*i,.865+.005*i)
   const pos=z=>add(to(start,end,z),0,-(50-4*i)*sin(PI*z))
   if(t>0&&t<1)path(g,seq(12,j=>pos(Math.max(0,t-.013*(11-j)))),air+'68',2.6)
   spot(g,pos(t),wine,4+4.8*t)
  }
 })
 opening(g,f,land,()=>plate(g,0,lang),air)
}
const place=(p,j,s=1)=>add(p,21*(j-6)*s,0)
function quietRoom(g,L,u,v,z,t){
 const f=step(u,.117,.75),x=mix(369,246,f),y=mix(252,156,f)
 const c=[x,y],a=mix(1.04,1,f),ellipse=h=>add(c,a*188*cos(tau*h),a*68*sin(tau*h))
 const hull=seq(97,j=>ellipse(j/96))
 path(g,hull,wine+'0B',1,true);path(g,hull,wine+'92',2)
 path(g,seq(49,j=>add(ellipse(j/96),0,9*a)),wine+'4a',2)
 for(const side of [0,.5])line(g,ellipse(side),add(ellipse(side),0,9*a),wine+'75',2)
 fade(g,step(u,.107,.162),()=>label(g,'A',x,y-54*a,26,wine,68))
 for(let j=0;j<count;j++){
  const p=place(c,j,a)
  spot(g,p,wine,mix(6.25,7.5,f))
  pulse(g,p,gold,step(u,.39+.034*j,.602+.032*j),7)
  pulse(g,p,wine,step(t,F+.088*j,F+.66+.088*j),7)
 }
 fade(g,step(u,.489,.773),()=>{
  label(g,L('例子','Example day'),x,52,25,pale,377)
  label(g,L('時間表','Plan')+'  '+plan,139,268,23,pale,191)
  label(g,L('在場','Present')+'  '+count,350,268,23,wine,214)
 })
 // Distinct shapes persist on each of the three rulers. +5 only applies at n>0.
 fade(g,step(v,.12,.465),()=>{
  line(g,[79,333],[410,333],gold+'88',2)
  marker(g,[90,385],2,13)
  label(g,L('時間表預測','Schedule MPC'),260,371,22,air,323)
  text(g,'870 ppm',259,409,27,ink)
 })
 fade(g,step(v,.342,.68),()=>{
  marker(g,[90,479],3,13)
  label(g,L('緩衝預測','Buffered MPC'),260,463,22,wine,323)
  text(g,'820 ppm    +5 (n > 0)',261,506,26,ink,'center','math',329)
 })
 fade(g,step(z,.16,.74),()=>line(g,[79,548],[79+331*step(z,.16,.87),548],gold,2.5))
}
function firstDay(g,L,u){
 // Same end-of-step marks as in the lab. Zoom to k = 48..52, five
 // person-time columns. The last of these readings is the single-day peak.
 const fit=step(u,.08,.63)
 const x=k=>mix(660+5*k,640+(k-49)*106,fit)
 const y=c=>mix(465-.157*(c-430),491-.296*(c-1000),fit)
 const P=k=>[x(k),y(day.C[k][0])]
 const length=step(u,.39,.939)*4
 g.save();g.beginPath();g.rect(539,73,661,441);g.clip()
 path(g,day.C.map((_,k)=>P(k)),wine+'95',3)
 line(g,[555,y(1000)],[1192,y(1000)],gold,2.6,[8,6])
 const n=Math.floor(length),end=to(P(49+n),P(50+n),length-n)
 path(g,[...seq(1+n,i=>P(49+i)),end],wine,4.2)
 spot(g,end,wine,8.5)
 for(let i=0;i<5;i++){
  const a=P(49+i),r=step(u,.338+.092*i,.58+.089*i)
  const target=add(a,0,268)
  line(g,add(a,0,21),to(add(a,0,21),target,r),wine+'36',2)
  for(let j=0;j<count;j++){
   const f=unit(1.7*r-.7*j/12)
   if(f===0)continue
   const p=add(a,0,34+j*17)
   dot(g,to(a,p,f),f*5.9,wine)
  }
 }
 g.restore()
 fade(g,step(u,.44,.779),()=>{
  label(g,L('13 人 × 5 步','13 people × 5 steps'),795,541,24,wine,426)
  label(g,'1,000 ppm',1105,538,22,gold,173)
 })
 fade(g,step(u,.669,.925),()=>{
  const peak=P(day.when)
  pulse(g,peak,gold,step(u,.741,1),11)
  label(g,L('峰值','Peak')+'    '+Math.round(day.peak)+' ppm',988,104,26,gold,426)
  line(g,[peak[0],130],add(peak,0,-14),gold,2)
 })
}
// The three domains are independent. Horizontal lengths are comparable only
// within a ruler. Always subtract the unrounded means in the same order.
const rows=[
 {i:0,scale:100,min:41.5,max:44,tick:.5,y:181,name:['超標人時佔比','Share over target'],unit:['百分點','pp'],suffix:'%',decimals:2},
 {i:2,scale:1,min:1843,max:1857,tick:2,y:345,name:['平均每日峰值','Mean daily peak'],unit:['ppm','ppm'],suffix:'',decimals:2},
 {i:1,scale:1,min:7.1,max:8.6,tick:.25,y:509,name:['風機估算','Fan estimate'],unit:['kWh/日','kWh/day'],suffix:'',decimals:3}
].map(r=>{
 const values=[study.means[2][r.i]*r.scale,study.means[3][r.i]*r.scale]
 const delta=study.paired[r.i][0]*r.scale
 const x=a=>mix(552,1018,(a-r.min)/(r.max-r.min))
 return {...r,values,delta,x}
})
function ruler(g,L,r,progress,echo,lang){
 const {i,min,max,tick,y,values:[a,b],delta,x}=r
 const starts=step(progress,.062,.302),travel=step(progress,.176,.815)
 const p=[x(a),y],q=[x(b),y],h=to(p,q,travel)
 fade(g,starts,()=>{
  label(g,L(...r.name),785,y-63,24,ink,502)
  line(g,[x(min),y],[x(max),y],pale+'7c',2)
  for(let j=0;j<=Math.round((max-min)/tick);j++){
   const X=x(min+tick*j)
   line(g,[X,y-7],[X,y+7],pale+'bb',1.8)
  }
  text(g,a.toFixed(r.decimals)+r.suffix,p[0],y+42,28,air)
  line(g,p,h,wine,4)
  if(travel>.076&&travel<.995){
   const dir=Math.sign(delta)
   for(let j=0;j<6;j++){
    const point=add(h,-dir*8*j,0)
    if((point[0]-p[0])*dir>0)dot(g,point,6-j*.7,wine)
   }
  }
  marker(g,p,2,14)
  if(travel>0){
   const end=add(h,0,-40*sin(PI*travel))
   marker(g,end,3,14)
   line(g,end,h,wine+'92',1.8)
  }
  fade(g,step(travel,.78,1),()=>{
   text(g,b.toFixed(r.decimals)+r.suffix,q[0],y+42,28,wine)
   pulse(g,q,wine,step(progress,.69,.98))
   if(echo>0&&echo<1)pulse(g,q,gold,echo)
  })
  fade(g,step(progress,.629,.969),()=>{
   const value=(delta<0?'−':'+')+Math.abs(delta).toFixed(2)
   label(g,value,1129,y-14,32,wine,179)
   const units=i===0?L(...r.unit):r.unit[lang==='zh'?0:1]
   label(g,units,1129,y+26,22,pale,184)
  })
 })
}
function answer(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 const L=(a,b)=>lang==='zh'?a:lang==='en'?b:a+'   '+b
 const join=step(u,.013,.121)
 if(join<1)fade(g,1-join,()=>plate(g,original.duration-.00001,lang))
 if(join===0)return
 fade(g,join,()=>{
  quietRoom(g,L,u,v,z,t)
  fade(g,1-step(v,.014,.199),()=>firstDay(g,L,u))
  // A separate 12 by 10 array counts the pairs used for all three means.
  fade(g,step(v,.121,.213)*(1-step(v,.424,.56)),()=>{
   const r=step(v,.119,.265),shrink=step(v,.377,.55)
   for(let j=0;j<120;j++){
    const k=j%12,d=(j-k)/12,f=unit(1.7*r-.7*j/119)
    if(f===0)continue
    const p=[680+k*37,125+d*36]
    const a=to(add(p,0,48*(1-f)),[856,78],unit(1.8*shrink-.8*j/119))
    line(g,add(a,-5*f,0),add(a,5*f,0),gold,1.6)
    dot(g,add(a,-6*f,0),4.1*f,air);dot(g,add(a,6*f,0),4.1*f,wine)
   }
  })
  fade(g,step(v,.192,.415),()=>{
   label(g,L('配對模擬','Paired simulations')+'   × 120',855,58,26,ink,606)
   line(g,[555,86],[555+587*step(v,.36,.613),86],gold+'89',2.2)
  })
  const phases=[unit((v-.451)/.549),w,z]
  rows.forEach((r,j)=>ruler(g,L,r,phases[j],step(t,F+.45+j*.77,F+1.5+j*.77),lang))
 })
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 answer(g,s.t-cut,s.lang)
}
