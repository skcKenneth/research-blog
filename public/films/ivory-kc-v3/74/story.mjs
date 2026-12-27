// Three displaced traces turn into the pen's first archived ordinate.
import {opening,step,unit,mix,fade,line,glow,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[a,b,c,d,e]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const green='#365E4A'
function begin(g,f,L){
 const u=step(f,.045,.597),v=step(f,.578,.94)
 fade(g,(1-step(f,.78,.953))*step(f,.01,.16),()=>{
   for(const i of [0,1,2]){
     const color=[green,wine,'#155C8A'][i],phi=i*2*Math.PI/3
     const at=s=>[mix(1165-1053*s,body.landing[0],v),mix(283+120*Math.sin(s*3*Math.PI+phi),body.landing[1],v)]
     let a=at(0)
     for(let j=1;j<=96;j++){
       const b=at(j*u/96)
       const x=(a[0]+b[0])/2
       if(Math.abs(x-640)>174)line(g,a,b,color+'9D',2.9)
       a=b
     }
     if(Math.abs(a[0]-640)>168)glow(g,a,color,5.4)
   }
 })
 opening(g,f,body.landing,()=>play(g,0,L),green)
}
export function draw(g,s){
 if(s.params)return play(g,0,s.lang,s.params)
 if(s.t<intro)return begin(g,s.t/intro,s.lang)
 if(s.t<cut)return play(g,s.t-intro,s.lang)
 const t=s.t-cut
 body.answer(g,s.lang,unit((t-a)/(b-a)),unit((t-b)/(c-b)),unit((t-c)/(d-c)),unit((t-d)/(e-d)))
}

