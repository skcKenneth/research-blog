// One total, one remaining direction. The nineteen points on the outer
// arc separate into the same three stacks that began the construction.
import {opening,step,mix,unit,fade,line,dot,glow,text,wine,gold,ink,paper,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {section,initial,sum,seq} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {sin,cos,PI}=Math
const purple='#494A90',green='#365E4A',ash='#64565C'
const fam=[wine,teal,purple]
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const blend=(p,r,k)=>[mix(p[0],r[0],k),mix(p[1],r[1],k)]
const first=initial.slice(0,3),total=sum(first)
const span=(t,a,b,c,d)=>step(t,a,b)*(1-step(t,c,d))
const z0=section(),low=z0.lx,high=z0.hx
const lbl=(g,v,x,y,c,n=30,w=470)=>text(g,String(v),x,y,n,c,'center','bold',w)
function pair(g,lang,z,e,x,y,c){
 if(lang!=='en')lbl(g,z,x,y-(lang==='both'?17:0),c,28)
 if(lang!=='zh')lbl(g,e,x,y+(lang==='both'?17:0),c,27)
}
function ring(g,p,r,c,w=2.4){
 g.beginPath();g.arc(...p,r,0,PI*2);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function trace(g,f,t,c,w=2.6,n=42){
 if(t<=0)return
 g.beginPath();g.moveTo(...f(0))
 for(let j=1;j<=n;j++)g.lineTo(...f(t*j/n))
 g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function launch(g,u,lang){
 opening(g,u,body.landing,()=>stock(g,0,lang),green)
 // Group the nineteen samples on a semicircle. Their order keeps the
 // left stack on the left while the pen finds the middle stack.
 fade(g,span(u,.263,.382,.893,.985),()=>{
   const curve=i=>add([640,293],169*cos(PI*(1+i/(total-1))),169*sin(PI*(1+i/(total-1))))
   const start=step(u,.274,.572),tuck=step(u,.58,.864)
   fade(g,1-tuck,()=>trace(g,k=>curve(k*(total-1)),start,green,1.9))
   for(let i=0;i<total;i++){
     const j=i<8?0:i<13?1:2,k=i-[0,8,13][j]
     const to=[366+274*j,432-32*k],from=curve(i)
     const v=j===1?step(u,.675+.007*k,.868+.009*k):step(u,.586+.008*k,.858+.006*k)
     const p=add(blend(from,to,v),j===1?92*sin(PI*v):0,-27*sin(PI*v))
     const col=j===1&&k>2?gold:fam[j]
     const a=step(start,(i-.4)/18,(i+.35)/18.5)
     fade(g,a,()=>{
        dot(g,p,4.7+6.4*v,col)
        if(j===1&&k===4)ring(g,p,8+10*v,gold)
     })
   }
 })
}
function slice(g,x,w,fn){
 g.save();g.beginPath();g.rect(x,0,w,598);g.clip();fn();g.restore()
}
function triangle(g,a,b,c,col){
 g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c)
 g.closePath();g.fillStyle=col;g.fill()
}
// The four mobile units are ordered by the count in the first stack.
// A unit in flight has fractional weight at the two ends. The gold dot
// on the graph always represents the interpolated allocation.
const bar=(j,k)=>[754+162*j,329-23*k]
const orbit=(k,t)=>add(blend(bar(1,6-k),bar(0,6+k),t),0,-(77-4*k)*sin(PI*t))
function stacks(g,z,a,b,c,d,lang){
 const enter=step(a,.192,.834)
 const collapse=step(d,.041,.594)
 const phase=z.x-low
 const transfer=k=>unit(phase-k)
 fade(g,step(a,.131,.322),()=>{
   for(let j=0;j<3;j++){
     const p=bar(j,0)
     const width=45*enter
     line(g,add(p,-width,21),add(p,width,21),fam[j],3.3)
     for(let i=0;i<[6,3,6][j];i++){
       const f=step(a,.17+.031*i,.482+.043*i)
       const v=blend([916,132],bar(j,i),f)
       dot(g,v,8.7,fam[j])
     }
     fade(g,step(a,.55,.862),()=>lbl(g,['I₁','I₂','I₃'][j],p[0],393,fam[j],29))
   }
   for(let k=0;k<4;k++){
     const f=step(a,.315+.043*k,.637+.067*k)
     const u=transfer(k),p=blend([916,132],orbit(k,u),f)
     const moving=u>0&&u<1
     const col=k>=2?gold:moving?green:u>.5?wine:teal
     if(moving){
       fade(g,.35,()=>trace(g,t=>orbit(k,t),1,col,1.9))
       ring(g,p,14,col,2)
     }
     dot(g,p,8.9,col)
   }
   fade(g,step(a,.192,.52),()=>{
     const len=76*enter
     for(const side of [-1,1])line(g,[916+side*40,72],[916+side*(40+len),72],gold,3.2)
     lbl(g,total,916,70,ink,41)
   })
   const left=Number(z.x.toFixed(2)),right=13-left
   fade(g,step(a,.615,.945),()=>{
     const value=[left,Number(right.toFixed(2)),6]
     for(let j=0;j<3;j++){
       lbl(g,value[j],bar(j,0)[0],444,fam[j],31)
       if(j)lbl(g,'+',bar(j,0)[0]-81,444,ash,27)
     }
   })
   fade(g,step(a,.71,.942)*(1-step(c,.095,.27)),()=>{
     lbl(g,'I₁ + I₂ = 13',916,530,green,34)
   })
   fade(g,step(c,.169,.379),()=>{
     lbl(g,low+' ≤ I₁ ≤ '+high,916,mix(530,492,collapse),wine,35)
   })
   fade(g,step(d,.44,.674),()=>pair(g,lang,'模型與誤差限制成立','Within the model and error limits',916,550,green))
 })
}
function answer(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 const old=()=>stock(g,original.duration-.00001,lang)
 if(a<.003)return old()
 const shift=2*step(b,.064,.883)-4*step(c,.012,.438)+4*step(c,.495,.945)-2*step(d,.137,.847)
 const z=section(shift)
 // Reuse the very same clipped square, readout tick marks, dotted
 // projections, gold point and test as the lab and the final question.
 slice(g,0,682,()=>stock(g,0,lang,{shift,report:total,error:0}))
 fade(g,1-step(a,.006,.216),()=>slice(g,682,598,old))
 const lo=body.xy([z.lx,z.hy]),hi=body.xy([z.hx,z.ly])
 const point=body.xy([z.x,z.y])
 const sweep=step(a,.143,.948)
 fade(g,span(a,.073,.3,.802,.994),()=>{
   const corner=blend(lo,hi,sweep)
   fade(g,.065,()=>{
     triangle(g,lo,[lo[0],hi[1]],corner,wine)
     triangle(g,lo,[hi[0],lo[1]],corner,teal)
   })
   line(g,lo,corner,green,4.2)
   glow(g,corner,green,5.8)
 })
 const cover=step(c,.021,.44),complete=step(c,.49,.941)
 fade(g,step(c,.005,.11),()=>{
   const x=q=>body.xy([q,3])[0]
   const y=573,p=[x(z.x),y]
   const l=body.xy([6,3])[0],r=body.xy([10,3])[0]
   // The range is traced as each allocation is visited.
   const start=mix(r,l,cover)
   line(g,[start,y],[r,y],wine,5.7)
   for(const j of seq(5,k=>low+k)){
     if(x(j)<start-.01)continue
     dot(g,[x(j),y],5.5,wine)
     fade(g,(1-step(d,.02,.56))*.74,()=>ring(g,body.xy([j,13-j]),10,green,2.5))
   }
   line(g,point,[p[0],501],wine,2,[4,5])
   fade(g,step(c,.45,.82),()=>line(g,[l,y+13],[mix(l,r,complete),y+13],gold,3.1))
   const release=step(t,F+3.76,F+5.06)
   if(release>0)fade(g,1-release,()=>ring(g,point,18,wine,2.6))
   glow(g,add(blend(p,[640,127],release),91*sin(PI*release),0),gold,6.5)
 })
 stacks(g,z,a,b,c,d,lang)
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 g.lineJoin='round';g.lineCap='round'
 answer(g,s.t-cut,s.lang)
}
