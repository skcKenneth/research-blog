import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#086C70'
function begin(g,f,L){
 const u=step(f,.03,.59),s=step(f,.58,.955)
 const p=(a,k=1)=>[mix(640,body.landing[0],s)+mix(174,10,s)*k*Math.cos(a),mix(274,body.landing[1],s)+mix(174,10,s)*k*Math.sin(a)]
 fade(g,1-step(f,.79,.98),()=>{
  for(const k of [.957,1]){
   for(let j=0;j<128*u;j++)line(g,p(-1.57+j*Math.PI/64,k),p(-1.57+Math.min(128*u,j+1)*Math.PI/64,k),k===1?blue:wine,2.4)
  }
  for(let j=0;j<24*u;j++){
   const a=j*Math.PI/12-1.57
   line(g,p(a,.79),p(a,.95),blue,1.5)
   dot(g,p(a,1),j%6?2:4,gold)
  }
  glow(g,p(-1.57+u*2*Math.PI),gold,5)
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
