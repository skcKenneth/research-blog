// The gold trace joins the balance point of six equal credit shares.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {points,frontier} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math
const blue='#494A90'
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



const {landing,main,balance}=body
const shades=[wine,blue,gold]
const coin=(g,p,c,r)=>{
 dot(g,p,r,paper);hoop(g,p,r,c,2.8);dot(g,p,r*.6,c+'4A')
 line(g,[p[0]-r*.25,p[1]],[p[0]+r*.25,p[1]],c,2.5)
}
function open(g,f,lang){
 const collapse=step(f,.57,.942)
 const anchor=[[193,437],[1087,437],[640,66]]
 const V=anchor.map((p,j)=>between(p,main[j],collapse))
 const hand=(u,k)=>[landing[0]+64*cos(.35+k*PI/3-.8*u),landing[1]+64*sin(.35+k*PI/3-.8*u)]
 fade(g,1-step(f,.795,.942),()=>{
  for(let i=0;i<3;i++){
    const q=V[i],b=V[(i+1)%3],p=between(q,b,step(f,.033+i*.098,.28+i*.092))
    line(g,q,p,shades[i]+'9C',2.5)
    const u=step(f,.39+i*.043,.59+i*.04)
    fade(g,u,()=>glow(g,q,shades[i],6.2))
    for(let k=0;k<2;k++){
      const progress=step(f,.08*i+.021*k,.35+i*.069+k*.024)
      const h=between([q[0]+(i===1?-38:38)*(k-.5),q[1]+(i===2?42:48)],hand(0,2*i+k),collapse)
      fade(g,progress,()=>{
        const z=between(V[(i+2)%3],h,progress)
        coin(g,z,shades[i],14)
      })
    }
  }
 })
 opening(g,f,landing,()=>paint(g,0,lang),blue)
}
const label=(g,s,x,y,c=ink,n=28,w=386)=>text(g,s,x,y,n,c,'center','bold',w)
const place=q=>[179+843*(q.rel-.4)/.6,482-754*q.disc]
const color=i=>i===27?wine:i===15?blue:frontier.some(p=>p.i===i)?gold:pale
function selected(g,j,t,lang){
 const c=color(j),p=points[j],a=place(p)
 const x=j===15?729:449,y=j===15?112:414
 const names=j===15?['平均分配','Equal split']:['只獎新穎','Novelty alone']
 fade(g,t,()=>{
   glow(g,a,c,9.4)
   words(g,lang,...names,x,y-22,24,c,262)
   label(g,'('+p.rel.toFixed(3)+', '+p.disc.toFixed(3)+')',x,y+41,c,26,261)
   line(g,[x+(j===15?124:-135),y],a,c,1.8,[5,6])
 })
}
function ending(g,t,lang){
 const frac=(a,b)=>unit((t-a)/(b-a))
 const u=frac(A,B),v=frac(B,C),w=frac(C,D),z=frac(D,F)
 g.lineCap=g.lineJoin='round'
 if(t<=.02)return body.finalAnswer(g,{lang})
 const a=2*step(u,.02,.79)
 const weight=[a,4-a,2]
 const unfold=step(v,.05,.51),back=step(w,.24,.89),rel=unfold*(1-back)
 const edge=step(w,.66,.96)
 fade(g,1-rel,()=>body.returnToTriangle(g,lang,weight,edge))
 fade(g,step(u,.08,.37)*(1-step(v,.01,.24)),()=>{
  const p=balance(weight)
  for(let i=0;i<6;i++){
    const j=Math.floor(i/2)
    const b=main[j],target=[b[0]+(i%2-.5)*40,b[1]+(j===2?85:52)]
    const start=[main[1][0]+(i+1.5)*42,main[1][1]+52]
    const u=j?1:step(a,.5*i,1.51+.39*i)
    const q=between(start,target,u)
    if(j===0)q[1]-=74*sin(PI*u)
    coin(g,q,shades[j],13)
  }
  glow(g,p,gold,8.3)
  fade(g,step(u,.62,.9),()=>label(g,'2 · 2 · 2',969,228,blue,37,297))
 })
 if(rel>0){
  fade(g,rel,()=>{
   line(g,[179,82],[179,482],pale,2);line(g,[179,482],[1038,482],pale,2)
   words(g,lang,'發現率','Discovery',222,49,22,pale,306)
   words(g,lang,'可靠性','Reliability',745,559,23,pale,279)
  })
  fade(g,step(v,.35,.59)*(1-step(w,.084,.32)),()=>{
    const q=place(points[15]),p=place(points[27])
    const dx=step(v,.54,.8),dy=step(v,.73,.99)
    const h=[mix(p[0],q[0],dx),p[1]],end=[q[0],mix(p[1],q[1],dy)]
    g.fillStyle=blue+'12';g.fillRect(p[0],end[1],h[0]-p[0],p[1]-end[1])
    line(g,p,h,blue,3,[7,6])
    if(dy>0)line(g,h,end,blue,3,[7,6])
    glow(g,dy>0?end:h,blue,5.8)
    selected(g,27,step(v,.44,.6),lang)
    selected(g,15,step(v,.62,.83),lang)
  })
  for(const q of points){
    const p=balance(q.w),dest=place(q),c=color(q.i)
    const on=frontier.includes(q)
    const span=on?step(w,.22,.79):back
    const change=unfold*(1-span)
    const arc=(x)=>{
      const p2=between(p,dest,x)
      p2[1]+=sin(PI*x)*(q.w[0]-q.w[2])*8
      return p2
    }
    fade(g,(on?1:1-.68*step(w,.05,.32))*step(rel,.03,.21),()=>{
      if(on&&w>0){
        path(g,sample(51,x=>arc(mix(change,Math.min(1,change+.31),x))),gold+'A5',2.8,[5,6])
        hoop(g,arc(change),12,gold,2)
      }
      dot(g,arc(change),on?6.8:5.1,c)
    })
  }
 }
 if(edge>0)fade(g,edge,()=>{
   const draw=step(w,.67,.99)
   line(g,main[2],between(main[2],main[1],draw),gold,3.7)
   for(const q of frontier)glow(g,balance(q.w),gold,6.8)
   words(g,lang,'新穎份額','Novelty shares',1045,183,24,wine,357)
   label(g,'0 / 6',1045,258,wine,40,237)
   line(g,[946,282],[790,316],wine,1.8,[5,6])
   fade(g,step(z,.01,.4),()=>{
     words(g,lang,'模擬的平均值','Simulated means',243,163,25,blue,356)
     label(g,'4 / 28',243,236,blue,36,212)
     const p=balance([2,2,2])
     const radius=18+14*step(z,.17,.92)
     hoop(g,p,radius,blue,2.4)
   })
 })
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
