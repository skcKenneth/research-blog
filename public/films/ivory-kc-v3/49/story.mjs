// The hinge opens into the put payoff. The pen lands on the final contact node.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {value,price,edge,payoff} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math,blue='#514287'
const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const point=(s,v)=>[144+(s-54)*11.8,511-9.45*v]
const contact=s=>point(s,payoff(s))
function open(g,f,L){
 const swing=step(f,.49,.956)
 fade(g,1-step(f,.85,.98),()=>{
  const P=(i,s)=>{
   const r=205+(i%5?0:14)
   const a=(i/48*1.68+.66)*PI
   const arc=[640+1.58*r*cos(a),275+r*sin(a)]
   return between(arc,contact(s),swing)
  }
  for(let i=0;i<=48;i++){
   const show=step(f,i*.009,.182+i*.009)
   const s=i<24?54+46*i/24:100+40*(i-24)/24
   const p=P(i,s),c=s<edge?gold:blue
   fade(g,show,()=>{
    if(i>0){
     const before=i<=24?54+46*(i-1)/24:100+40*(i-25)/24
     line(g,P(i-1,before),p,c+'55',2.3)
    }
    dot(g,p,i%6?3.1:5.9,c)
   })
  }
 })
 opening(g,f,body.landing,()=>paint(g,0,L),blue)
}
function words(g,L,z,e,x,y,col=ink,r=25,w=430){
 if(L!=='en')text(g,z,x,y-(L==='both'?r*.66:0),r,col,'center','bold',w)
 if(L!=='zh')text(g,e,x,y+(L==='both'?r*.66:0),r,col,'center','bold',w)
}
function close(g,t,L){
 paint(g,original.duration-.001,L)
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 const sweep=step(a,.03,.95),label=step(b,.06,.95),right=step(c,.05,.69),height=step(c,.57,.99)
 const answer=step(d,.02,.9)
 g.lineCap='round'
 const focus=contact(mix(54,edge,sweep))
 fade(g,sweep,()=>{line(g,contact(54),focus,gold,9);glow(g,focus,gold,10)})
 const mark=point(edge,0)
 fade(g,label,()=>{
  line(g,body.landing,between(body.landing,mark,label),gold,2.5,[7,5])
  dot(g,mark,7,gold)
  text(g,'≈ 71.8',mark[0]-84,398,32,gold,'center','bold')
 })
 const s=mix(edge,100,right),p=point(s,value(s)),v=contact(s)
 fade(g,step(c,.02,.18),()=>{
  line(g,v,p,blue,4)
  glow(g,p,wine,9);dot(g,v,7,blue)
  fade(g,height,()=>{
   line(g,p,[779,p[1]],wine,2.4)
   text(g,price.toFixed(3),872,p[1]-10,37,wine,'center','bold')
   text(g,'Φ = 0',545,477,25,blue,'center','bold')
  })
 })
 fade(g,answer,()=>{
  line(g,[855-209*answer,266],[855+209*answer,266],blue,2.4)
  words(g,L,'門檻隨時間與參數改變','The boundary depends on time and inputs',855,320,blue,23,555)
 })
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 close(g,s.t-cut,s.lang)
}
