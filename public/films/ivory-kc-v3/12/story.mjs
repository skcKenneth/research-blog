// One gold node becomes a ruler for the error in the predicted event.
import {opening,step,mix,line,dot,glow,fade,text,paper,ink,gold,teal,wine,red} from './identity.mjs'
import * as scene from './body/scene.mjs'
import {data,order,names,tol} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=scene.lab
const [intro,cut,[A,B,C,D,F]]=sections
const body=(g,t,lang,p=null)=>scene.draw(g,stateAt(original,t,lang,p,lab))
const tone={uniform:teal,dwr:'#514287',residual:red},grey='#625659'
const dash={uniform:[],dwr:[12,6],residual:[3,7]}
const T=data.ref.event,delay=k=>data[k].event-T
const choose=(lang,z,e)=>lang==='zh'?z:lang==='en'?e:z+'  '+e
const num=(g,str,x,y,col,size=31)=>text(g,str,x,y,size,col)
function mark(g,k,x,y,r){
 for(const [s,col] of [[r+2,paper],[r,tone[k]]]){
   if(k==='uniform')dot(g,[x,y],s,col)
   else{
     g.save();g.translate(x,y)
     if(k==='dwr'){g.rotate(Math.PI/4);g.scale(Math.SQRT1_2,Math.SQRT1_2)}
     g.fillStyle=col;g.fillRect(-s,-s,2*s,2*s);g.restore()
   }
 }
}
function prologue(g,f,lang){
 const spread=step(f,.52,.963),reveal=step(f,.18,.535)
 const mesh=data.pilot.mesh,aim=[104+1072*mesh[12],430]
 const at=u=>{
   const a=2*Math.PI*(u-.25),r=164+7*Math.sin(12*a)*(1-spread)
   return [mix(640+r*Math.cos(a),104+1072*u,spread),mix(293+r*Math.sin(a),430,spread)]
 }
 fade(g,1-step(f,.835,.995),()=>{
   mesh.forEach((u,i)=>fade(g,step(reveal*mesh.length,i,i+1),()=>{
     if(i)line(g,at(mesh[i-1]),at(u),teal+'8c',1.4)
     dot(g,at(u),i===12?6:3.5,i===12?gold:teal)
   }))
 })
 opening(g,f,aim,()=>body(g,0,lang),teal)
}
function close(g,t,lang){
 const hand=step(t,.48,1.24),expand=step(t,1.24,B-.22)
 const scan=step(t,B+.2,C-.48),focus=step(t,C+.08,C+2.24)
 const beyond=step(t,C+2.25,D-.2),all=step(t,D+.1,F-1.3)
 if(t<1.24)body(g,original.duration-.0001,lang)
 if(!hand)return
 // One common linear axis keeps the reference, tolerance and delays aligned.
 const center=mix(698,494,expand),scale=mix(94,146,expand)
 const X=h=>center+h*scale,end=X(tol),left=X(-tol),right=X(delay('residual'))
 const span=mix(410,162,expand)
 fade(g,hand,()=>{
   g.fillStyle=paper;g.fillRect(0,0,1280,590)
   g.fillStyle='#EDD39678';g.fillRect(left,111,end-left,373)
   line(g,[center,94],[center,497],gold,3.4)
   line(g,[end,111],[end,490],gold,2.2,[6,6])
   fade(g,expand,()=>line(g,[left,111],[left,490],gold,2.2,[6,6]))
   num(g,T.toFixed(2),center,61,gold,34)
   num(g,'+'+tol,end,69,gold,28)
   fade(g,expand,()=>num(g,'−'+tol,left,69,gold,28))
   fade(g,step(t,B,B+.45)*(1-step(t,C-.6,C+.1)),()=>{
     for(const s of [-1,1]){
       line(g,[center,107],[X(s*scan*tol),107],gold,4)
       glow(g,[X(s*scan*tol),107],gold,5)
     }
   })
   for(const [i,k] of order.entries()){
     const y=160+140*i,col=tone[k],delta=delay(k),x=X(delta)
     const pick=i===0?focus:step(all,.15*(i-1),.8+.15*(i-1))
     fade(g,i?1-.57*focus*(1-pick):1,()=>{
       text(g,choose(lang,...names[k]),mix(97,37,expand),y-45,25,col,'left','bold',span+35)
       const start=mix(93,37,expand)
       line(g,[start,y],[start+span,y],col,2)
       for(const u of data[k].mesh){
         const p=start+span*u
         line(g,[p,y-8],[p,y+8],col,mix(1.8,1.4,expand))
         dot(g,[p,y],mix(2.7,1.4,expand),col)
       }
       line(g,[start+span,y],[center,y],col+'57',1.6,[4,6])
       line(g,[center,y],[x,y],col,4.5,dash[k])
       mark(g,k,x,y,8+3*pick)
       num(g,'+'+delta.toFixed(2),x,y-35,col,34)
       // The lower bracket measures the excess from the allowed right edge.
       const length=i?pick:beyond
       fade(g,length,()=>{
         const v=mix(end,x,length)
         line(g,[end,y+18],[end,y+40],wine,2.6)
         line(g,[end,y+29],[v,y+29],wine,2.6)
         line(g,[v,y+18],[v,y+40],wine,2.6)
         fade(g,step(length,.68,1),()=>num(g,'+'+(delta-tol).toFixed(2),(end+x)/2,y+54,wine,28))
       })
     })
   }
   const r=mix(1146,right+39,expand),a=mix(558,left-27,expand)
   line(g,[a,519],[r,519],grey,2.2)
   for(const d of [-1,1])line(g,[r-12,519+6*d],[r,519],grey,2.2)
   num(g,'t',r+27,519,ink)
   text(g,choose(lang,'本次測試','This test'),mix(277,128,expand),546,27,wine,'center','sans',226)
   fade(g,step(beyond,.06,.53),()=>{
     text(g,choose(lang,'超出容許範圍','Beyond tolerance'),811,559,26,wine,'center','sans',510)
   })
 })
}
export function draw(g,s){
 if(s.params)return body(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return body(g,s.t-intro,s.lang)
 close(g,s.t-cut,s.lang)
}
