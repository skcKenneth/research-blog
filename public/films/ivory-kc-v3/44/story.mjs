// The pen retraces a detour. Its starting position is the body’s one-unit mark.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {mean,optimum} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math
const blue='#365E4A'
const between=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)]
function words(g,lang,z,e,x,y,size=26,col=ink,width=350){
 if(lang!=='en')text(g,z,x,y-(lang==='both'?size*.67:0),size,col,'center','bold',width)
 if(lang!=='zh')text(g,e,x,y+(lang==='both'?size*.63:0),size,col,'center','bold',width)
}
function hoop(g,p,r,col,w=2){
 g.beginPath();g.arc(...p,r,0,2*PI);g.lineWidth=w;g.strokeStyle=col;g.stroke()
}
function bracket(g,x,X,y,col=gold){
 line(g,[x,y],[X,y],col,3)
 for(const xx of [x,X])line(g,[xx,y-8],[xx,y+8],col,2.7)
}
function path(g,pts,col,w,dash=[]){
 if(pts.length<2)return
 g.save()
 g.setLineDash(dash)
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.lineWidth=w
 g.beginPath();g.moveTo(...pts[0])
 for(let k=1;k<pts.length;k++)g.lineTo(...pts[k])
 g.stroke()
 g.restore()
}
const sample=(N,fn)=>Array.from({length:N},(_,j)=>fn(j/(N-1),j))
const gray='#d8c9bb'
const {landing,finishPos}=body
function open(g,f,lang){
 const release=step(f,.56,.881)
 const roll=step(f,.005,.599)
 // A nonperiodic wandering line threads the outside of the signature.
 // At the alarm the line recedes and its tip returns to the initial ring.
 const edge=t=>{
   const x=370+253*(body.sketch(0,t)-1)
   const y=307-215*sin(PI*t)+25*sin(3*PI*t)
   return [x,y]
 }
 const finish=edge(roll)
 const unwind=u=>{
   const k=between(finish,landing,u)
   k[1]+=118*sin(PI*u)
   return k
 }
 fade(g,1-step(f,.813,.943),()=>{
   const curve=sample(279,u=>edge(roll*u))
   const m=unwind(release)
   fade(g,1-.81*release,()=>{
      path(g,curve,blue+'9B',3.4)
      const sink=step(f,.22,.54)
      fade(g,sink,()=>path(g,curve.map(([x,y],j)=>[x,y-19*sin(j*.49)*sin(PI*j/278)]),blue+'5D',1.5))
   })
   hoop(g,landing,12,wine,2.4)
   if(release>0)path(g,sample(128,u=>unwind(u*release)),wine,3,[7,5])
   fade(g,step(f,.476,.571)*(1-step(f,.649,.807)),()=>{
      const y=finish[1],x=finish[0]
      line(g,[x,y-42],[x,y+42],wine,3.1)
      hoop(g,finish,18+12*sin(PI*step(f,.486,.739)),gold,2)
   })
   glow(g,m,release>0?wine:blue,7.4)
 })
 opening(g,f,body.landing,()=>paint(g,0,lang),blue)
}
const optimumFree=optimum()
const X=r=>172+98.8*r,Y=m=>541-146*Math.log(m/.25)
const xy=(r,v)=>[X(r),Y(mean(r,v))]
const mark=xy(optimumFree.rate,0)
const trial=xy(2.5,4)
const stay=xy(0,4)
function ending(g,t,lang){
 const frac=(a,b)=>unit((t-a)/(b-a))
 const u=frac(A,B),v=frac(B,C),w=frac(C,D),z=frac(D,F)
 const leave=step(u,.031,.245)
 const turn=step(u,.035,.68)
 const bend=step(v,.015,.396)
 g.lineJoin=g.lineCap='round'
 fade(g,1-leave,()=>body.finalAnswer(g,{lang}))
 const rewind=f=>[mix(finishPos[0],landing[0],f),307-147*sin(PI*f)]
 const p=rewind(turn)
 fade(g,leave*(1-bend),()=>{
   // Continue the body's final trajectory, including the target at zero.
   const left=[body.targetX,307]
   line(g,left,[1181,307],gray,2)
   for(const r of [12,23])hoop(g,left,r,wine,2.5)
   dot(g,left,4,wine)
   for(const sign of [-1,1])line(g,[left[0],307+16*sign],[left[0],307+32*sign],wine,2.4)
   hoop(g,landing,16,gold,2.5)
   words(g,lang,'目標','Target',body.targetX,394,24,wine,145)
   words(g,lang,'起點','Start',landing[0],231,24,gold,171)
   path(g,sample(133,q=>rewind(q*turn)),gold,3,[7,5])
   const plot=q=>[mix(landing[0],finishPos[0],q),533-31*(body.sketch(0,q)-1)]
   const T=sample(202,plot)
   path(g,T,blue,3)
   line(g,finishPos,plot(1),blue,1.7,[6,6])
   dot(g,plot(1),6,blue)
   const cut=step(u,.3,.65)
   fade(g,cut*(1-step(v,.002,.136)),()=>{
     for(const k of [-1,1])line(g,[finishPos[0]-11,307+11*k],[finishPos[0]+11,307-11*k],wine,3)
     words(g,lang,'截斷這段繞路','Cut the detour short',832,79,27,wine,564)
   })
   // A fresh schematic path at the same scale lands on the target.
   const f=step(u,.634,1)
   const now=x=>[body.targetX+body.unitPixels*body.sketch(2,x),307-46*sin(5*x*PI)*sin(PI*x)]
   fade(g,step(u,.645,.719),()=>{
     path(g,sample(201,j=>now(f*j)),wine,3.1)
     glow(g,now(f),wine,6)
   })
 })
 // The gold marker moves into the r-axis construction. A moving pointer
 // traces exact means while the completed prefixes keep their positions.
 const rate=mix(.042,optimumFree.rate,step(v,.296,.795))
 const spot=between(p,xy(rate,0),bend)
 fade(g,step(v,.034,.444),()=>compare(g,v,w,z,lang))
 fade(g,step(u,.001,.05),()=>{
   glow(g,spot,gold,8.4)
   hoop(g,spot,14+9*sin(PI*step(v,.619,.999)),gold,2)
 })
}

function compare(g,v,w,z,lang){
 const on=step(v,.189,.979),from=step(w,.08,.76)
 const axisX=X(0),bottom=Y(.25)
 for(const a of [.25,.5,1,2,4]){
    const y=Y(a)
    line(g,[axisX,y],[X(10),y],gray,1.55,[4,6])
    text(g,String(a),108,y,25,pale,'center','bold',107)
 }
 for(const r of [0,2.5,5,7.5,10]){
    const x=X(r)
    line(g,[x,bottom+10],[x,bottom-9],pale,2)
    text(g,String(r),x,579,24,pale,'center','bold',98)
 }
 line(g,[axisX,100],[axisX,bottom],pale,2)
 line(g,[axisX,bottom],[X(10),bottom],pale,2)
 text(g,'r',1207,bottom,29,ink,'center','math',64)
 text(g,'E[T]',107,75,27,ink,'center','math',112)
 text(g,'c = 0',794,67,29,ink,'center','math',181)
 // Logarithmic spacing preserves the common vertical scale.
 const reach=.042+9.958*on
 const out=sample(300,a=>xy(.042+(reach-.042)*a*a,0))
 path(g,out,wine,4.9)
 dot(g,out.at(-1),6,wine)
 fade(g,step(v,.209,.446),()=>{
   text(g,'∞',axisX+44,64,38,wine,'center','math',80)
   line(g,[axisX+4,55],out[0],wine,2.7)
   path(g,[[axisX-4,66],[axisX+4,53],[axisX+12,66]],wine,2.7)
 })
 fade(g,step(v,.767,.92),()=>{
   const x=mark[0]
   line(g,[x,168],mark,gold,2.1,[6,6])
   text(g,'r* ≈ '+optimumFree.rate.toFixed(2),x,90,31,wine,'center','bold',301)
   text(g,'E[T] ≈ '+optimumFree.time.toFixed(3),x,143,29,ink,'center','math',348)
   words(g,lang,'沒有漂移','No drift',1039,88,24,wine,295)
   text(g,'v = 0',1039,151,26,wine,'center','math',210)
   line(g,[1039,176],xy((1039-axisX)/98.8,0),wine,2)
 })
 if(w===0)return
 const tip=2.5+7.5*step(w,.12,.667)
 const drift=sample(149,k=>xy(2.5+(tip-2.5)*k,4))
 const returnRate=2.5*(1-step(w,.38,.866))
 fade(g,step(w,.03,.28),()=>{
   const span=between(mark,trial,step(w,.04,.328))
   fade(g,1-step(w,.34,.62),()=>line(g,mark,span,gold,2.1,[5,5]))
   fade(g,1-step(w,.19,.33),()=>glow(g,span,gold,6.3))
 })
 fade(g,from,()=>{
   const tail=sample(70,k=>xy(mix(2.5,returnRate,k),4))
   path(g,drift,blue,4.8)
   path(g,tail,blue,4.8)
   dot(g,drift.at(-1),5,blue)
   glow(g,trial,blue,7.4)
   glow(g,tail.at(-1),gold,8)
   hoop(g,tail.at(-1),13+8*sin(PI*step(w,.713,1)),gold,2.2)
   fade(g,step(w,.12,.56),()=>{
      line(g,trial,[529,455],blue,2)
      text(g,'r = 2.5',626,409,28,blue,'center','bold',199)
      text(g,'E[T] ≈ '+mean(2.5,4).toFixed(3),626,454,28,ink,'center','math',271)
      words(g,lang,'較強漂移','Stronger drift',1020,329,24,blue,312)
      text(g,'v = 4',1020,390,26,blue,'center','math',185)
      line(g,[1020,410],xy((1020-axisX)/98.8,4),blue,2)
   })
   fade(g,step(w,.687,.926),()=>{
      line(g,stay,[244,471],gold,2)
      text(g,'r* = 0',285,408,28,blue,'center','bold',185)
      text(g,'E[T] = 0.25',285,454,28,ink,'center','math',220)
   })
 })
 // Read the same free-restart curves from high rates back to their minima.
 fade(g,step(z,.01,.105)*(1-step(z,.825,.998)),()=>{
    const q=step(z,.016,.962)
    for(const [v,start,col] of [[0,optimumFree.rate,wine],[4,0,blue]]){
      const r=mix(10,start,q)
      const a=xy(r,v)
      path(g,sample(48,k=>xy(mix(Math.min(r+2.3,10),r,k),v)),col+'5F',12)
      glow(g,a,col,7.8)
    }
 })
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
