// Six offset shelf edges collapse into the printed decimal.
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
   for(let j=0;j<6;j++){
     const c=j%2===0?green:wine
     for(const side of [0,1]){
       const at=t=>[mix(side?1160-296*t:120+296*t,body.landing[0],v),mix(165+43*j+58*t,body.landing[1],v)]
       line(g,at(0),at(u),c+'A8',2.8)
       glow(g,at(u),c,4.7)
     }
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

