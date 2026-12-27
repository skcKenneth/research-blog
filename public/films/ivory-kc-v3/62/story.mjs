import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#00647A'




function begin(g,f,L){
 const sweep=step(f,.04,.57),fold=step(f,.52,.94)
 fade(g,1-step(f,.8,.97),()=>{
  // A pair of orbital arcs opens into a measuring circle and a chord.
  for(const s of [-1,1]){
   const path=t=>{
    const a=Math.PI*(s===1?.705+.59*t:-.295+.59*t)
    return [mix(640+s*(173+302*t),body.landing[0]+222*Math.cos(a),fold),
            mix(277+s*125*Math.sin(3*t),body.landing[1]+222*Math.sin(a),fold)]
   }
   for(let i=0;i<96*sweep;i++){
    const u=i/96,p=path(u)
    line(g,p,path(Math.min(u+1/96,sweep)),s===1?blue:wine,2.4)
    if(i%12===0)dot(g,p,3.5,gold)
   }
   glow(g,path(sweep),gold,6)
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
