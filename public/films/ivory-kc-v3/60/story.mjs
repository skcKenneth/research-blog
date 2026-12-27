import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#00647A'



function begin(g,f,L){
 const grab=step(f,.025,.52),fly=step(f,.51,.947)
 fade(g,1-step(f,.81,.987),()=>{
  for(const side of [-1,1]){
   // A pair of gliding wingtips unroll from the KC roundel.
   const path=t=>[
    mix(640+side*(191+288*t),body.landing[0]+side*234*t,fly),
    mix(298-124*t+61*Math.sin(5*t+f*3),body.landing[1]+37*t+45*t*side,fly)]
   for(let i=0;i<72*grab;i++){
    line(g,path(i/72),path(Math.min((i+1)/72,grab)),side<0?wine:blue,2.8)
    if(i%6===0)line(g,path(i/72),[path(i/72)[0],path(i/72)[1]+mix(6,19,fly)],blue+'9c',1.7)
   }
   glow(g,path(grab),gold,5.5)
  }
 })
 opening(g,f,body.landing,()=>play(g,0,L),blue)
}
export function draw(g,s){
 if(s.params)return play(g,0,s.lang,s.params)
 if(s.t<intro)return begin(g,s.t/intro,s.lang)
 if(s.t<cut)return play(g,s.t-intro,s.lang)
 const t=s.t-cut
 body.answer(g,s.lang,unit((t-A)/(B-A)),unit((t-B)/(C-B)),unit((t-C)/(D-C)),unit((t-D)/(E-D)))
}
