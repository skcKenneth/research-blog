import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#086C70'
function begin(g,f,L){
 const r=step(f,.05,.6),z=step(f,.55,.94)
 const point=(t,k)=>[mix(640,body.landing[0],z)+mix(446,43,z)*(t-.5),mix(345,body.landing[1],z)-mix(204,18,z)*Math.sin(t*Math.PI)+k*12*(1-z)]
 fade(g,1-step(f,.76,.97),()=>{
  for(let j of [-1,1]){
   const c=j>0?blue:wine
   for(let i=0;i<64*r;i++)line(g,point(i/64,j),point(Math.min(i+1,64*r)/64,j),c,2)
   glow(g,point(r,j),gold,5)
  }
  for(let j=0;j<24*r;j++)dot(g,point(j/24,0),2.1,blue)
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
