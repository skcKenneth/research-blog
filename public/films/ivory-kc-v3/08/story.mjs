// EP08 · One unchanged reading, then a separate audit of local intervals.
import {opening,mix,unit,step,text,line,dot,glow,fade,paper,wine,red,ink,pale,gold,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {projection} from './body/dataModel.mjs'
import {study} from './body/dataStudy.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const lab=body.lab,nativePalette=true
const [intro,cut,closing]=sections
const plate=(g,t,lang,p=null)=>body.draw(g,stateAt(original,t,lang,p,lab))
const violet='#514287',tau=2*Math.PI
const xy=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const label=(g,t,x,y,s,c)=>text(g,t,x,y,s,c,'center','sans')
const {truth,after,residual}=projection(40,0)
const total=truth[0]+truth[1]
const flags=study.hits.flatMap((row,d)=>Array.from(row,(bit,i)=>({d,i,hit:bit==='1'})))
const good=flags.filter(p=>p.hit),bad=flags.filter(p=>!p.hit)
const ordered=good.concat(bad),coverage=good.length/flags.length
const origError=study.arms[0].error,correctError=study.arms[2].error
const origGrid=(i,j)=>[487+34*j,176+34*i]
function span(g,a,b,y,c,w=2.5){
 line(g,[a,y],[b,y],c,w)
 for(const x of [a,b])line(g,[x,y-7],[x,y+7],c,w)
}
function ring(g,p,r,c,w=2){
 g.beginPath();g.arc(...p,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function echo(g,p,h,c,r=9){
 if(h>0&&h<1)fade(g,4*h*(1-h),()=>ring(g,p,r+16*h,c,2.6))
}
function prologue(g,f,lang){
 // Each point on the violet arc opens into a row of the actual first
 // picture. Paint behind the initials until the counters reach the grid.
 for(let i=0;i<10;i++){
   const k=(i+.5)/10,r=132+5.8*Math.sin(tau*5*k),a=Math.PI*(.23+1.54*k)
   const site=h=>[640+h*Math.cos(a),293+h*Math.sin(a)]
   fade(g,step(f,.314+.064*k,.414+.064*k)*(1-step(f,.625,.79)),()=>{
     dot(g,site(r),6.4,violet);dot(g,site(r),2.8,paper)
   })
   for(let j=0;j<10;j++){
     const h=step(f,.524+.011*j,.716+.003*i)
     if(!h)continue
     const start=site(r+h*(6+3.4*j))
     const u=step(f,.61+.006*j,.898+.006*i)
     const p=xy(start,origGrid(i,j),u)
     p[0]+=18*(j-4.5)*4*u*(1-u)
     fade(g,.76*h*(1-step(f,.871,.986)),()=>dot(g,p,2.1+7.65*u*u,violet))
   }
 }
 opening(g,f,origGrid(5,5),()=>plate(g,0,lang),violet)
}
const originalDiagonal=a=>[390+4.55*a,534-4.55*(100-a)]
function counters(g,u,v,z,shrink){
 const depart=step(u,.006,.218),layout=step(u,.029,.271)
 const center=[mix(257,224,shrink),mix(1023,1056,shrink)]
 const pitch=mix(34,16,shrink),row=mix(32,13.8,shrink)
 const firstY=mix(159,86,shrink),tallyY=mix(512,235,shrink)
 const station=(i,side)=>{
   const col=Math.floor(i/10)-(side?4:0)
   return [center[side]+pitch*(col-2.5),firstY+row*(i%10)]
 }
 const moved=[]
 let count=0
 for(let i=0;i<total;i++){
   const j=i-truth[0],eligible=j>=0&&j<residual[0]
   const shift=eligible?step(u,.276+j*.028,.57+j*.028):Number(j<0)
   const left=shift>=.5
   if(left)count++
   const start=originalDiagonal(i+.5),a=station(i,1),b=station(i,0)
   const at=x=>xy(start,xy(a,b,x),layout)
   const point=at(shift),radius=mix(2.6,mix(10.6,5.35,shrink),layout)
   if(eligible){
     moved.push(point)
     if(shift>0&&shift<1){
       // Each moving counter still belongs to one side. Counts change
       // together when it passes the midpoint of its own route.
       const h=4*shift*(1-shift)
       fade(g,h,()=>{
         for(let n=12;n>0;n--)line(g,at(unit(shift-n*.009)),at(unit(shift-(n-1)*.009)),gold+'91',5*(1-n/14))
         ring(g,point,radius+4,gold,2.4)
       })
     }
     const light=step(z,.52+j*.016,.76+j*.016)
     fade(g,4*light*(1-light),()=>ring(g,point,6+2*light,gold,2.3))
   }
   dot(g,point,radius,left?teal:violet)
 }
 const guide=mix(115,66,shrink)
 fade(g,depart,()=>{
   span(g,center[0]-3*pitch,center[1]+3*pitch,guide,wine)
   text(g,'x + y = '+total,640,mix(72,40,shrink),mix(41,31,shrink),wine)
 })
 fade(g,step(u,.173,.27),()=>{
   for(let j=0;j<2;j++){
     const c=j?violet:teal
     text(g,String(j?total-count:count),center[j],tallyY,mix(45,33,shrink),c)
     const h=step(v,.018,.283)
     fade(g,h,()=>{
       const dx=mix(94,72,shrink),p=j?-1:1
       text(g,j?'−15':'+15',center[j]+p*dx,tallyY,mix(33,25,shrink),gold)
     })
   }
 })
 fade(g,step(v,.057,.37)*(1-step(v,.64,.96)),()=>{
   const j=step(v,.117,.791)
   for(let i=0;i<moved.length;i++){
     const p=moved[i],a=step(j,.031*i,.46+.031*i)
     echo(g,p,a,gold,11)
     const source=station(i+truth[0],1)
     ring(g,source,10.6,gold+'78',1.9)
   }
 })
}
// The noiseless pair remains visible above the archived comparison. It
// illustrates a null direction, not a reconstruction of the six-area run.
function diagonal(g,v,z,shrink){
 const r=mix(156,71,shrink),cy=mix(310,150,shrink)
 const D=a=>[640+r*(a/50-1),cy+r*(a/50-1)]
 const p=D(truth[0]),q=D(after[0])
 const trace=step(v,.038,.414),run=step(v,.339,.851)
 fade(g,trace,()=>{
   line(g,D(0),D(100*trace),gold,2.8)
   for(let i=0;i<100*trace;i++)dot(g,D(i+.5),mix(2.35,1.12,shrink),i<40?teal:violet)
   const t=step(v,.175,.428)
   const at=xy(p,q,run)
   fade(g,t,()=>{
     line(g,p,[at[0],p[1]],red,2,[4,4])
     line(g,[at[0],p[1]],at,red,2,[4,4])
     glow(g,p,teal,mix(8.5,6,shrink))
     const lead=[p[0]+49,p[1]-29]
     line(g,[p[0]+9,p[1]-5],lead,teal+'B0',1.8)
     text(g,'('+truth.join(', ')+')',lead[0]+12,lead[1],mix(32,27,shrink),teal,'left')
   })
   fade(g,step(v,.345,.48),()=>{
     glow(g,at,violet,mix(8.5,6,shrink))
     fade(g,step(v,.592,.84),()=>{
       const lead=[q[0]-49,q[1]+29]
       line(g,[q[0]-9,q[1]+5],lead,violet+'B0',1.8)
       text(g,'('+after.join(', ')+')',lead[0]-12,lead[1],mix(32,27,shrink),violet,'right')
     })
   })
   const h=step(z,.619,.965)
   fade(g,4*h*(1-h),()=>glow(g,xy(p,q,h),gold,5))
 })
 return [p,q]
}
function errors(g,w,L){
 const fadeIn=step(w,.078,.201),pack=step(w,.242,.374)
 const x=372,k=659/origError
 fade(g,fadeIn*(1-pack),()=>{
   for(let j=0;j<2;j++){
     const y=365+98*j,c=j?teal:pale
     const value=j?correctError:origError
     const u=step(w,.072+.045*j,.211+.045*j)
     const end=x+value*k*u
     label(g,j?L('正確','Correct'):L('未更新','Open loop'),213,y,27,c)
     line(g,[x,y],[end,y],c,9)
     glow(g,[end,y],c,7)
     fade(g,step(u,.74,1),()=>text(g,value.toFixed(1),end+26,y,33,c,'left'))
   }
 })
 fade(g,fadeIn,()=>{
   text(g,'RMSE',mix(385,213,pack),mix(299,285,pack),29,ink)
   fade(g,step(pack,.776,1),()=>{
     text(g,origError.toFixed(1),344,285,30,pale)
     text(g,'→',421,285,29,gold)
     text(g,correctError.toFixed(1),491,285,30,teal)
   })
 })
}
const X=t=>95+1090*t
function audit(g,w,z,L){
 const reveal=step(w,.333,.426),sweep=step(w,.355,.755),fold=step(w,.722,.993)
 const y=410,x=X(coverage)
 // Every day/area flag has a persistent index, including the day-zero
 // entries. Their stable partition becomes a single normalized scale.
 fade(g,reveal,()=>{
   label(g,'90% '+L('區間','intervals'),950,285,28,ink)
   const day=d=>133+22.7*d
   fade(g,1-step(fold,0,.47),()=>{
     for(let i=0;i<6;i++)label(g,String(i+1),84,329+i*34,21,pale)
     for(const d of [0,11,22,33,44])label(g,String(d),day(d),534,22,pale)
     text(g,'6 × 45 = '+flags.length,636,566,26,ink)
   })
   if(sweep<1){
     const a=day(45*sweep)
     line(g,[a,312],[a,515],gold+'99',2)
   }
   for(const [j,flag]of ordered.entries()){
     const {d,i,hit}=flag
     const u=step(45*sweep,d,d+.92)
     if(!u)continue
     const a=step(fold,.14*j/269,.86+.14*j/269)
     const target=[X((j+.5)/ordered.length),y]
     const p=xy([day(d),329+i*34],target,a)
     p[1]+=Math.sin(Math.PI*a)*(hit?-27:27)
     const r=u*mix(6.35,1.83,a)
     if(hit)dot(g,p,r,teal)
     else{
       const [xx,yy]=p
       for(const sign of [-1,1])line(g,[xx-r,yy-sign*r],[xx+r,yy+sign*r],red,mix(2.6,1.55,a))
     }
   }
 })
 fade(g,step(w,.905,.994),()=>{
   span(g,X(0),x,384,teal)
   span(g,x+4,X(1),384,red)
   text(g,good.length+' / '+flags.length,mix(X(0),x,.5),347,32,teal)
   label(g,bad.length+' '+L('漏失','misses'),mix(x,X(1),.5),347,25,red)
 })
 // The target was a prespecified band, not the nominal interval level.
 const h=step(z,.158,.524),lo=X(.7),hi=X(.99),base=480
 fade(g,step(z,0,.179),()=>{
   line(g,[x,y-9],[x,base+13],red,3)
   text(g,(100*coverage).toFixed(1)+'%',x,536,36,red)
 })
 fade(g,h,()=>{
   const reach=mix(lo,hi,h)
   line(g,[X(0),base],[X(1),base],pale+'76',2)
   g.fillStyle=teal+'38';g.fillRect(lo,base-10,reach-lo,20)
   for(const a of [lo,reach])line(g,[a,base-16],[a,base+16],teal,3)
   text(g,'70%',lo,536,30,teal)
   fade(g,step(h,.6,1),()=>text(g,'99%',hi,536,30,teal))
   const gap=step(z,.271,.558)
   if(gap>0)span(g,x,mix(x,lo,gap),456,red,2.7)
 })
 return [[x,y],[lo,base]]
}
function ending(g,t,lang){
 const [A,B,C,D,F]=closing,jump=(a,b)=>unit((t-a)/(b-a))
 const u=jump(A,B),v=jump(B,C),w=jump(C,D),z=jump(D,F)
 const L=(zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+'   '+en
 if(!u)return plate(g,original.duration-.00001,lang)
 fade(g,1-step(u,0,.082),()=>plate(g,original.duration-.00001,lang))
 // The original diagonal spreads back into the opening counters.
 const shrink=step(w,0,.177)
 counters(g,u,v,z,shrink)
 const [p,q]=diagonal(g,v,z,shrink)
 errors(g,w,L)
 const [x,lo]=audit(g,w,z,L)
 for(const [a,pos,c]of [[.93,x,red],[1.76,lo,teal],[2.55,p,teal],[3.24,q,violet]]){
   echo(g,pos,step(t,F+a-.18,F+a+.83),c)
 }
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
