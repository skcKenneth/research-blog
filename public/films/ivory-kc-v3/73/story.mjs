import {opening,step,unit,mix,fade,line,dot,glow,gold,wine,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
function begin(g,f,L){
 const t=step(f,.02,.59),u=step(f,.55,.91)
 fade(g,1-step(f,.79,.96),()=>{
  for(const j of [-1,1]){
   const x=640+j*mix(273,155,u),y=mix(283,338,u),r=mix(94,99,u)
   const path=a=>[x+r*Math.cos(a),y+r*Math.sin(a)]
   for(let k=0;k<t*64;k++){
    const a=k*Math.PI/32+f*5
    line(g,path(a),path(Math.min(k+1,t*64)*Math.PI/32+f*5),j>0?teal:wine,4)
    if(k%8===0)line(g,[x,y],path(a),teal,1.5)
   }
   glow(g,path(2*Math.PI*t+f*5),gold,5)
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
