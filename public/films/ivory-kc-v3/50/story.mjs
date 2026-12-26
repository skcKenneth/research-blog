// One sheet of paper carries a way of doing research to the next lab.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {trends,knots} from './body/data.mjs'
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


const {landing}=body
function open(g,f,lang){
 const release=step(f,.58,.907)
 fade(g,1-step(f,.784,.943),()=>{
   for(let j=0;j<2;j++){
    const left=j===0
    const x=left?318:962
    const col=left?wine:blue
    const anchor=[x,322]
    const end=between(anchor, left ? landing : [1145,180],release)
    const keep=left?1:1-step(f,.57,.75)
    for(let i=0;i<3;i++){
      const a=step(f,.04+i*.108,.36+i*.108)
      const to=between([x+(left?-152:152),138+156*i],left ? landing : [1164,182],release)
      const P=u=>{
       const q=between(end,to,u)
       q[1]+=49*(i-1)*(1-release)*sin(PI*u)
       return q
      }
      fade(g,a*(1-step(f,.565,.76)),()=>{
       path(g,sample(46,q=>P(q*a)),col+'93',2.4,[6,6])
       body.originalPage(g,lang,P(a),.65*a,col,left?.36:.82)
       glow(g,P(a),gold,4.4)
      })
    }
    const v=step(f,0,.27)
    fade(g,v*keep,()=>{
      body.originalPage(g,lang,end,mix(1.19,1.13,release),col,left?.36:.82)
      glow(g,end,gold,7)
    })
   }
 })
 opening(g,f,landing,()=>paint(g,0,lang),blue)
}
const say=(g,s,x,y,col=ink,n=30,w=344)=>text(g,s,x,y,n,col,'center','bold',w)
function history(g,j,u,join,split,lang){
 const q=trends[2*j],c=j?blue:wine
 const y=181+216*j
 const left=400,right=976,W=right-left
 const lo=y+61,hi=y-61
 const marked=step(u,.68,.97)
 const dotAt=k=>[mix(left,right,knots[k]/179),mix(mix(lo,hi,q.line[k]),y,join)]
 const pts=knots.map((_,k)=>dotAt(k))
 const last=(pts.length-1)*step(u,.06,.81)
 const n=Math.floor(last)
 const shown=pts.slice(0,n+1)
 if(n<pts.length-1)shown.push(between(pts[n],pts[n+1],last-n))
 const tail=shown.at(-1)
 fade(g,1-join,()=>{
  line(g,[left,lo+2],[right,lo+2],gray,2.5)
  line(g,[left,lo],[left,hi],gray,2.5)
  path(g,shown,c,4.2)
  glow(g,tail,c,7.4)
  fade(g,marked*(1-step(join,.12,.31)),()=>{
    const h=mix(lo,hi,q.e)
    line(g,[right-55,h],[right,h],gold,5.2)
    say(g,'e ≈ '+q.e,1103,y+7,c,28,217)
  })
 })
 fade(g,step(u,.05,.43),()=>{
   say(g,q.audit+'%     P = '+q.P,292,y-65,c,24,188)
 })
 if(join>0){
   const S=left+W*(1-q.fdr)
   const h=34*join
   g.fillStyle=blue;g.fillRect(left,y-h,S-left,2*h)
   g.fillStyle=wine;g.fillRect(S,y-h,right-S,2*h)
   glow(g,[S,y],gold,6.8)
   fade(g,step(join,.49,.94),()=>{
    say(g,'e ≈ '+q.e,292,y+60,c,23,188)
    say(g,q.fdr.toFixed(4),1103,y,wine,32,208)
    const a=mix(S,right,split)
    bracket(g,S,a,y+55,wine)
   })
 }
}
function ending(g,t,lang){
 const frac=(a,b)=>unit((t-a)/(b-a))
 const u=frac(A,B),v=frac(B,C),w=frac(C,D),z=frac(D,F)
 g.lineCap=g.lineJoin='round'
 const shift=step(u,.01,.38)
 if(shift<1)fade(g,1-shift,()=>{g.translate(-250*shift,36*shift);body.finalAnswer(g,{lang})})
 const source=between(landing,[118,294],shift)
 if(shift>0)fade(g,shift,()=>{
  const fold=step(w,.04,.56)
  for(const j of [0,1]){
   const h=j?v:u
   if(h<=0)continue
   const toward=step(h,.01,.47)
   const anchor=[400,181+216*j]
   const curve=x=>{
    const q=between(source,anchor,x)
    q[1]+=29*(j?1:-1)*sin(PI*x)
    return q
   }
   const col=j?blue:wine
   path(g,sample(42,a=>curve(a*toward)),col+'99',2.6,[7,6])
   fade(g,1-step(h,.27,.46),()=>body.originalPage(g,lang,curve(toward),.67,col,j?.82:.36))
   fade(g,step(h,.164,.34),()=>{
     history(g,j,h,fold,step(w,.49+j*.16,.83+j*.15),lang)
   })
  }
  body.originalPage(g,lang,source,mix(1.62,1.21,shift),wine,.36)
  glow(g,source,gold,8.4)
  fade(g,1-step(w,0,.28),()=>{
   words(g,lang,'平均投入','Mean effort',699,63,25,ink,464)
   words(g,lang,'代數','Generation',721,537,23,pale,426)
   say(g,'0',400,538,pale,24,85);say(g,'179',976,538,pale,24,103)
  })
  fade(g,step(w,.29,.62),()=>{
   words(g,lang,'真陽性','True positives',503,65,25,blue,314)
   words(g,lang,'假陽性比例','False share of positives',958,65,25,wine,435)
  })
  const mark=step(z,.01,.83)
  if(mark>0)fade(g,step(z,0,.29),()=>{
   const l=mix(976,400,mark)
   line(g,[976,481],[l,481],gold,2.8)
   glow(g,[l,481],gold,5.6)
   words(g,lang,'合成模型未計抽查成本','Simulation excludes audit costs',666,546,26,pale,871)
  })
 })
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
