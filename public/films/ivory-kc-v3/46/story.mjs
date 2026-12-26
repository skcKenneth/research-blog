// KC's tip lands on the gold bracket. At the end the entire ruler winds into a probability ring.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {mid,aggregate,estimate} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math,leaf='#365E4A',tau=2*PI
const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const R=(x,y,r,p)=>[x+r*sin(tau*p),y-r*cos(tau*p)]
const ruler=(p,y=317)=>[110+1060*p,y]
function open(g,f,L){
 const wrap=step(f,.51,.925)
 fade(g,1-step(f,.84,.967),()=>{
  for(let j=0;j<=100;j++){
   const u=step(f,.004+.006*j,.148+.006*j)
   if(!u)continue
   const p=j/100,c=p<=mid?gold:leaf
   const point=r=>between(R(640,292,214+r,p),ruler(p,317+r),wrap)
   fade(g,u,()=>{
    line(g,point(-6),point((j%5?2:13)*u),c,j%5?1.8:3.4)
    if(j%25===0)dot(g,point(21),4,c)
   })
  }
 })
 opening(g,f,body.landing,()=>paint(g,0,L),leaf)
}
function words(g,L,z,e,x,y,col=ink,r=26,w=420){
 if(L!=='en')text(g,z,x,y-(L==='both'?r*.67:0),r,col,'center','bold',w)
 if(L!=='zh')text(g,e,x,y+(L==='both'?r*.67:0),r,col,'center','bold',w)
}
function close(g,t,L){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 const wrap=step(a,.04,.82),p0=step(b,0,.92),event=step(c,.03,.93),answer=step(d,.03,.88)
 const x=368,y=314,r=203
 const point=(p,v=0)=>between(ruler(p),R(x,y,r+v,p),wrap)
 g.lineCap=g.lineJoin='round'
 fade(g,1-step(a,.015,.3),()=>paint(g,original.duration-.001,L))
 fade(g,step(a,.015,.25),()=>{
  for(let j=0;j<240;j++){
   const p=j/240
   line(g,point(p),point((j+1)/240),p<mid?gold:'#CEBFB1',p<mid?12:6)
  }
  for(let j=0;j<100;j++){
   const k=j%25===0
   line(g,point(j/100,-(k?22:5)),point(j/100,k?24:7),k?ink:pale,k?3:1.5)
  }
  const ref=point(mid),sample=point(estimate,38)
  const ar=p=>point(mix(estimate,p,p0),38)
  for(let j=0;j<40;j++)line(g,ar(mix(...aggregate,j/40)),ar(mix(...aggregate,(j+1)/40)),wine,7)
  for(const p of aggregate)line(g,point(mix(estimate,p,p0),26),point(mix(estimate,p,p0),50),wine,3.4)
  line(g,[x,y],ref,gold+'88',2.5,[8,6]);glow(g,ref,gold,11);dot(g,sample,9,wine)
  // Once the rolling scale clears both lines of text, reveal the fraction inside it.
  fade(g,step(wrap,.93,1),()=>{
   text(g,'25.76%',x,y-36,52,gold,'center','bold')
   text(g,'≈ 1 / 4',x,y+49,39,ink,'center','math')
  })
  fade(g,step(a,.51,.92),()=>{
    const ox=927
    text(g,'25.76%',ox,128,47,gold,'center','bold')
    line(g,[ox,163],[ox,335],gold,3.7,[7,6])
    glow(g,[ox,234],gold,9)
    const X=p=>ox+12000*(p-mid),m=X(estimate)
    line(g,[ox,234],[mix(ox,m,p0),234],pale,2,[5,6])
    fade(g,p0,()=>{
     text(g,'26.33%',m,370,34,wine,'center','bold')
     line(g,[m,234],[m,326],wine,2.5)
     line(g,[X(mix(estimate,aggregate[0],p0)),234],[X(mix(estimate,aggregate[1],p0)),234],wine,6)
     for(const p of aggregate){
      const v=X(mix(estimate,p,p0))
      line(g,[v,220],[v,248],wine,3.1)
     }
     dot(g,[m,234],10,wine)
    })
    fade(g,event,()=>{
     text(g,'P(τ ≤ 12) ≈ 0.2576',ox,459,36,leaf,'center','math')
     line(g,[ox-170*event,490],[ox+170*event,490],leaf,2.1)
    })
    fade(g,answer,()=>words(g,L,'指定起點與合成模型','Given start and synthetic model',ox,548,pale,24,490))
  })
 })
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 close(g,s.t-cut,s.lang)
}
