import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#9B4421'




function begin(g,f,L){
 const r=step(f,.08,.58),z=step(f,.55,.94)
 const point=(a,u)=>[mix(640,body.landing[0],z)+mix(222,25,z)*Math.cos(a)*u,mix(355,body.landing[1],z)-mix(242,25,z)*Math.sin(a)*u]
 fade(g,1-step(f,.76,.97),()=>{
  for(let i=0;i<48*r;i++)line(g,point(i*Math.PI/48,1),point(Math.min(i+1,48*r)*Math.PI/48,1),blue,2)
  for(let j=0;j<=12*r;j++)line(g,point(j*Math.PI/12,.91),point(j*Math.PI/12,1.08),gold,2)
  glow(g,point(Math.PI*r,1),gold,5)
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
