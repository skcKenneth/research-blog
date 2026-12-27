import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#086C70'




function begin(g,f,L){
 const t=step(f,.03,.65),u=step(f,.51,.92)
 fade(g,1-step(f,.74,.95),()=>{
  for(const side of [-1,1]){
   const path=r=>[640+side*(1-u)*(187+149*Math.sin(r*Math.PI)),mix(140+r*292,290,u)]
   for(let i=0;i<55*t;i++)line(g,path(i/55),path(Math.min((i+1)/55,t)),side===1?blue:wine,2.9)
   for(let j=0;j<5;j++){
    if(t>(j+1)/6)dot(g,path((j+1)/6),3.9,side===1?blue:wine)
   }
   glow(g,path(t),gold,5)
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
