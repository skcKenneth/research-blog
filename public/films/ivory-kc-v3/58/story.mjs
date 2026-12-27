import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#00647A'


function begin(g,f,L){
 const rise=step(f,.028,.57),unroll=step(f,.53,.93)
 fade(g,1-step(f,.76,.96),()=>{
  const bend=step(f,.19,.46)
  for(const side of [-1,1]){
   const path=t=>[
    mix(640+side*(192+259*t),284+side*98*t,unroll),
    mix(364-196*t*bend+55*Math.sin(Math.PI*t),184+63*t,unroll)
   ]
   const colour=side===1?blue:wine
   for(let i=0;i<72*rise;i++){
    line(g,path(i/72),path(Math.min((i+1)/72,rise)),colour,2.4)
    if(i%8===0)dot(g,path(i/72),4.3,colour)
   }
   glow(g,path(rise),gold,5)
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
