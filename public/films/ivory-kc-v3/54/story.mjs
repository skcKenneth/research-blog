import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#00647A'
function begin(g,f,L){
 const v=step(f,.48,.93)
 fade(g,1-step(f,.77,.978),()=>{
  // The two returns through the optical path share the same waist.
  for(const s of [-1,1]){
   const F=t=>{
    const a=t*Math.PI
    return [640+s*mix(403*Math.sin(a),32+176*(2*t-1)**2,v),mix(265-184*Math.cos(a),76+452*t,v)]
   }
   const u=step(f,.016,.58)
   for(let i=0;i<80*u;i++){
    const a=i/80,b=Math.min(u,(i+1)/80)
    line(g,F(a),F(b),s>0?blue:wine,i%7?1.6:3)
    if(!(i%8))dot(g,F(a),3.6,s>0?blue:wine)
   }
   glow(g,F(u),gold,5)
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
