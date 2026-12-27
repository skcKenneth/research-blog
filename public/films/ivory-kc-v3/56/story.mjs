import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#00647A'

function begin(g,f,L){
 const progress=step(f,.037,.67),rise=step(f,.45,.93)
 fade(g,1-step(f,.73,.968),()=>{
  for(let i=0;i<2;i++){
   const a=t=>Math.PI*2*t+(i?1:-1)*rise*.54
   const p=t=>[mix(640,403,rise)+Math.cos(a(t))*mix(372,222,rise),mix(287,305,rise)+Math.sin(a(t))*mix(i?172:151,222,step(f,.735,.925))]
   const col=i?blue:wine
   for(let j=0;j<120*progress;j++){
    line(g,p(j/120),p(Math.min((j+1)/120,progress)),col,j%5?1.9:3.6)
    if(j%5===0)dot(g,p(j/120),3.8,col)
   }
   glow(g,p(progress),gold,5)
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
