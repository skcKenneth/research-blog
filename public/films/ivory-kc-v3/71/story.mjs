import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const green='#365E4A'
function begin(g,f,L){
 const t=step(f,.03,.62),u=step(f,.55,.92)
 fade(g,1-step(f,.69,.91),()=>{
  for(let i=0;i<5;i++){
   const a=-Math.PI/2+2*Math.PI*i/5
   const path=r=>{
    const z=a+.254*Math.sin(2*Math.PI*r),v=(155+66*Math.sin(Math.PI*r))*(1-u)
    return [640+v*Math.cos(z),mix(276,302,u)+.81*v*Math.sin(z)]
   }
   for(let k=0;k<42*t;k++)line(g,path(k/42),path(Math.min((k+1)/42,t)),i%2?wine:green,2.24)
   glow(g,path(t),gold,4.25)
  }
 })
 opening(g,f,body.landing,()=>play(g,0,L),green)
}
export function draw(g,s){
 if(s.params)return play(g,0,s.lang,s.params)
 if(s.t<intro)return begin(g,s.t/intro,s.lang)
 if(s.t<cut)return play(g,s.t-intro,s.lang)
 const t=s.t-cut
 body.answer(g,s.lang,unit((t-A)/(B-A)),unit((t-B)/(C-B)),unit((t-C)/(D-C)),unit((t-D)/(E-D)))
}
