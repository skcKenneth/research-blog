import {opening,step,unit,mix,fade,line,dot,glow,gold,wine,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
function begin(g,f,L){
 const wave=step(f,.04,.62),fold=step(f,.59,.88)
 fade(g,1-step(f,.76,.93),()=>{
  for(const i of [0,1]){
   const track=t=>{const a=2*i-1;return [mix(640+a*(529-340*t),body.landing[0],fold),mix(289+66*Math.sin(t*7+i*2),body.landing[1],fold)]}
   for(let j=0;j<62*wave;j++){
    const u=track(j/62),v=track(Math.min(wave,(j+1)/62))
    line(g,u,v,i?teal:wine,3)
    if(j%15===0)dot(g,u,4.5,i?teal:wine)
   }
   glow(g,track(wave),gold,7)
  }
 })
 opening(g,f,body.landing,()=>play(g,0,L),teal)
}
export function draw(g,s){
 if(s.params)return play(g,0,s.lang,s.params)
 if(s.t<intro)return begin(g,s.t/intro,s.lang)
 if(s.t<cut)return play(g,s.t-intro,s.lang)
 const t=s.t-cut
 body.answer(g,s.lang,unit((t-A)/(B-A)),unit((t-B)/(C-B)),unit((t-C)/(D-C)),unit((t-D)/(E-D)))
}
