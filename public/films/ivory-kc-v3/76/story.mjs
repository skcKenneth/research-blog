import {opening,step,unit,mix,fade,line,dot,glow,gold,wine,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
function begin(g,f,L){
 const u=step(f,.025,.56),v=step(f,.57,.91)
 fade(g,1-step(f,.74,.94),()=>{
  for(let i=0;i<2;i++){
   const track=t=>{
    const x=(2*i-1)*(562-387*t)
    return [mix(640+x,body.landing[0],v),mix(276+67*Math.sin(t*5+i*1.3),body.landing[1],v)]
   }
   for(let k=0;k<u*70;k++){
    const b=track(k/70),c=track(Math.min((k+1)/70,u))
    line(g,b,c,i?teal:wine,3)
    if(k%12===0)dot(g,b,3.8,i?teal:wine)
   }
   glow(g,track(u),gold,6)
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
