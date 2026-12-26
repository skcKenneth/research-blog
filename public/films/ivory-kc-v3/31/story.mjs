// The outer arc unfolds into samples 39–52 of the final profile.
// Its small shoulder is the only peak removed by the 5% rule.
import {opening,step,mix,unit,fade,line,dot,glow,text,wine,gold,ink,paper,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {last,prominence,power,spectrum,growth,thresholds} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {cos,sin,PI}=Math,tau=PI*2
const purple='#494A90',ash='#64565C',mist='#AB9E8D',sand='#DBCEBB'
const span=(t,a,b,c,d)=>step(t,a,b)*(1-step(t,c,d))
const move=(p,x,y)=>[p[0]+x,p[1]+y]
const blend=(p,r,k)=>[mix(p[0],r[0],k),mix(p[1],r[1],k)]
const L=118,W=1044
const N=last.u.length,peaks=last.peaks[1],j0=body.focus
const point=(i,y,h)=>[L+W*(i+.5)/N,y-h*last.u[i]]
const closeup=j=>[L+W*(j-39)/13,478-(last.u[j]-.83)*343]
const originalRule=100*thresholds[1],alternateRule=100*thresholds[2]
const goldHeight=100*prominence/last.range
const average=last.u.reduce((a,b)=>a+b,0)/N
const amp=spectrum(last.u,last.mode)
const fastest=growth.indexOf(Math.max(...growth))
const dark=i=>i===j0?gold:teal
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function label(g,s,x,y,col,n=32,w=380){
 text(g,String(s),x,y,n,col,'center','bold',w)
}
function pair(g,lang,z,e,x,y,col,n=27,w=306){
 if(lang!=='en')label(g,z,x,y-(lang==='both'?16:0),col,n,w)
 if(lang!=='zh')label(g,e,x,y+(lang==='both'?16:0),col,n-1,w)
}
function curve(g,v,col,w=3,d=[]){
 if(v.length<2)return
 g.save()
 g.lineJoin='round';g.lineCap='round';g.setLineDash(d)
 g.beginPath();g.moveTo(...v[0])
 for(let j=1;j<v.length;j++)g.lineTo(...v[j])
 if(w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 else{g.closePath();g.fillStyle=col;g.fill()}
 g.restore()
}
function ring(g,p,r,c,w=2.6){
 g.beginPath();g.arc(...p,r,0,tau);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function launch(g,v,lang){
 opening(g,v,body.landing,()=>stock(g,0,lang),purple)
 // Pull the ink in the same order as the samples along the strip.
 const start=step(v,.29,.568)
 fade(g,span(v,.282,.416,.841,.971),()=>{
   const points=[]
   for(let k=0;k<14&&k<=13*start;k++){
     const j=39+k,theta=PI*(1+k/13)
     const r=160+18*(last.u[j]-1)
     const origin=move([640,293],r*cos(theta),r*sin(theta))
     const f=step(v,.584+.004*k,.888+.003*k)
     points.push(blend(origin,closeup(j),f))
   }
   const a=step(v,.664,.88)
   if(a<1)fade(g,1-a,()=>curve(g,points,purple,2.9))
   fade(g,a,()=>curve(g,points,wine,4.4))
   points.forEach((p,k)=>{
     const c=a<.5?purple:wine
     dot(g,p,k===3?6:4.3,c)
   })
   fade(g,span(v,.82,.897,.914,.97),()=>ring(g,body.landing,20,gold,2.5))
 })
}
function marker(g,p,i,accepted,big){
 const c=dark(i),s=i===j0?8:6.1
 if(i===j0&&accepted)fade(g,.14,()=>dot(g,p,22.4,gold))
 if(accepted){dot(g,p,s+2.2,paper);dot(g,p,s,c)}
 if(i===j0)ring(g,p,15,gold,2.7)
 fade(g,big,()=>ring(g,p,17,c,2.4))
}
function profile(g,t,masked,wide){
 const y=mix(478,188,t),h=mix(169,62,t)
 const p=seq(N,i=>point(i,y,h))
 fade(g,.084,()=>curve(g,[[p[0][0],y],...p,[p.at(-1)[0],y]],wine,0))
 curve(g,p,wine,4)
 line(g,[L,y],[L+W,y],ash,2.2)
 for(let j=0;j<=10;j++){
   const x=L+W*j/10
   line(g,[x,y-3],[x,y+(j%5?7:13)],ash,j%5?1.6:2.4)
 }
 for(const i of peaks)marker(g,p[i],i,!masked||i!==j0,wide)
 return p
}
function answer(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 const old=()=>stock(g,original.duration-.00001,lang)
 if(a<=.002)return old()
 // Keep only the three numbers and question mark from the old picture.
 // Their profile and tick positions are preserved exactly below.
 fade(g,1-step(a,.002,.16),()=>{
   g.save();g.beginPath();g.rect(0,0,1280,76);g.rect(0,505,1280,95);g.clip()
   old();g.restore()
 })
 const stretch=step(b,.019,.365),fold=step(d,.069,.347)
 const compact=stretch*(1-fold)
 const release=step(t,F+3.76,F+5.06)
 const compare=span(d,.24,.418,.584,.836)
 const cutoff=mix(originalRule,alternateRule,compare)
 const masked=cutoff>goldHeight
 const shown=masked?last.peaks[2]:peaks
 const p=profile(g,compact+.35*fold,masked,1-step(a,.121,.672))
 const focal=p[j0]
 // A projection is a one-to-one accounting of accepted sample indices.
 // The open spot persists on the ruler if the gold summit fails the test.
 const lift=step(a,.55,.963),base=mix(478,188,compact+.35*fold)
 const row=mix(base,mix(538,442,fold)-mix(298,0,fold)*compact,lift)
 const spot=k=>[mix(p[peaks[k]][0],306+83.5*k,lift),row]
 const marks=step(a,.054,.235)
 fade(g,marks,()=>{
   fade(g,lift,()=>line(g,move(spot(0),-44,0),move(spot(8),44,0),mist,2.2))
   for(const [k,i] of peaks.entries()){
     const m=step(a,.041+.043*k,.25+.043*k),z=blend(p[i],spot(k),m)
     const color=dark(i)
     fade(g,(1-step(a,.61,.958))*m,()=>line(g,p[i],z,color,1.9,[4,6]))
     fade(g,m,()=>{
       dot(g,z,11,paper)
       if(i===j0&&masked)ring(g,z,8,gold,2.4)
       else dot(g,z,i===j0?9:7.7,color)
     })
   }
 })
 fade(g,step(a,.147,.339)*(1-span(c,.036,.146,.278,.391)),()=>{
   const z=shown.length
   pair(g,lang,z+' 峰',z+' peaks',1096,mix(538,row,lift),teal,27)
 })
 // The fixed unit interval fits five half-waves. Their shape has
 // arbitrary vertical scale. The linear rate is computed by the body.
 const fit=step(b,.207,.943)
 fade(g,step(b,.247,.335)*(1-step(c,.01,.226)),()=>{
   const pos=x=>[L+W*x,388-70*cos(fastest*PI*x)]
   line(g,[L,388],[L+W,388],ash,1.8,[5,6])
   for(let j=0;j<fastest;j++){
     const v=unit(fit*fastest-j)
     if(v<=0)break
     const wave=seq(39,k=>pos((j+v*k/38)/fastest))
     const z=wave.at(-1),start=wave[0],color=j%2?teal:purple
     curve(g,wave,color,4.3)
     fade(g,v,()=>{
       line(g,[start[0],308],[start[0],470],mist,1.8,[4,6])
       label(g,j+1,start[0]+W/(2*fastest),487,color,25)
     })
     if(v<1)glow(g,z,gold,7.2)
   }
   fade(g,step(b,.635,.893),()=>{
     label(g,'n = '+fastest,357,552,purple,32)
     label(g,'L = 1',631,552,ink,29)
     label(g,'λ ≈ '+growth[fastest].toFixed(3),908,552,wine,31)
   })
 })
 // Centering the final profile around its mean allows the true signed
 // cosine contribution to be drawn on the same scale.
 const mode=last.mode
 const sweep=step(c,.076,.79)
 const weight=power[mode]
 fade(g,step(c,.058,.255)*(1-step(d,.004,.178)),()=>{
   const mid=382,scale=79
   const wave=x=>[L+W*x,mid-scale*amp*cos(PI*mode*x)]
   const field=last.u.map((v,i)=>[p[i][0],mid-scale*(v-average)])
   const drop=step(c,.041,.398)
   fade(g,.55,()=>curve(g,field.map((z,i)=>blend(p[i],z,drop)),wine,3))
   line(g,[L,mid],[L+W,mid],ash,1.8,[5,6])
   if(sweep>0){
     curve(g,seq(218,j=>wave(j*sweep/217)),purple,4.2)
     glow(g,wave(sweep),gold,6.4)
   }
   fade(g,step(c,.28,.548),()=>{
     const height=step(c,.389,.938)
     const right=mix(333,938,weight*height)
     line(g,[333,542],[938,542],sand,13)
     line(g,[333,542],[right,542],purple,13)
     glow(g,[right,542],gold,7.6)
     label(g,'n = '+mode,198,542,purple,31)
     fade(g,step(c,.658,.926),()=>label(g,(weight*100).toFixed(1)+'%',1088,542,purple,32))
   })
 })
 // Hold the samples fixed while changing the cutoff in units of range.
 // This one peak has 4.58% prominence, between the two thresholds.
 fade(g,step(d,.19,.328),()=>{
   const x=k=>mix(316,958,k/6)
   const y=544
   const tick=[x(cutoff),y]
   const limit=[x(goldHeight),y]
   const slot=spot(peaks.indexOf(j0))
   const target=blend(limit,[640,127],release)
   fade(g,1-release,()=>{
     line(g,[316,y],[958,y],mist,3)
     line(g,[316,y],tick,wine,6)
     line(g,move(tick,0,-17),move(tick,0,16),wine,4)
     const col=masked?ash:gold
     line(g,move(limit,0,-19),move(limit,0,17),gold,3)
     label(g,'p ≈ '+goldHeight.toFixed(2)+'% Δu',171,y,gold,26)
     label(g,Number(cutoff.toFixed(2))+'% Δu',1104,y,wine,32)
     pair(g,lang,'模擬波形','Simulation',174,442,ash,25)
     ring(g,focal,22+5*compare,col,2.6)
     fade(g,.82,()=>line(g,move(focal,0,29),move(slot,0,-16),col,2.2,[4,7]))
     ring(g,slot,16,col,2.5)
   })
   glow(g,target,gold,6.8)
 })
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 g.lineJoin='round';g.lineCap='round'
 answer(g,s.t-cut,s.lang)
}
