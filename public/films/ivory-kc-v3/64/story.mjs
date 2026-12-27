import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#086C70'




function begin(g,f,L){
 const u=step(f,.08,.75),v=step(f,.37,.91)
 fade(g,1-step(f,.76,.97),()=>{
  for(let j=0;j<3;j++){
   const point=t=>{
    const a=Math.PI*2*(t+.333*j+f*.04)
    // Compress just the vertical reach before the spirals become circles.
    // The lowest possible glow is 291 + 166 + 3.2*4.5 = 471.4.
    const rx=mix(93+198*t,142+6*j,v),ry=mix(88+78*t,142+6*j,v)
    return [mix(641,body.landing[0],v)+rx*Math.cos(a),mix(291,body.landing[1],v)+ry*Math.sin(a)]
   }
   for(let i=0;i<112*u;i++)line(g,point(i/112),point(Math.min(u,(i+1)/112)),j?blue:wine,2.1)
   glow(g,point(u),gold,4.5)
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
