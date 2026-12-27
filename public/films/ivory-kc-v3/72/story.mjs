import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#236743'
function begin(g,f,L){
 const r=step(f,.08,.58),z=step(f,.55,.94)
 const point=(a,u)=>[mix(640,body.landing[0],z)+mix(218,23,z)*Math.cos(a)*u,mix(337,body.landing[1],z)-mix(222,24,z)*Math.sin(a)*u]
 fade(g,1-step(f,.74,.97),()=>{
  for(let i=0;i<56*r;i++)line(g,point(i*Math.PI/56,1),point(Math.min(i+1,56*r)*Math.PI/56,1),blue,2.2)
  for(let j=0;j<=10*r;j++){
   const a=j*Math.PI/10
   for(const m of [-1,1]){
    const mid=point(a+.053*m,.915)
    line(g,point(a,1),mid,blue,2.2)
    line(g,mid,point(a,.839),blue,2.2)
   }
   dot(g,point(a,1),3,gold)
  }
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
