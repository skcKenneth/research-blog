// Eight seats pass round the pen as the two outer brackets meet the floor.
import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const green='#365E4A'
function start(g,f,L){
 const u=step(f,.1,.63),v=step(f,.58,.91)
 fade(g,(1-step(f,.81,.96))*step(f,.01,.13),()=>{
   for(const sign of [-1,1]){
     const left=sign===-1
     const x=640+sign*mix(453,212,v),y=mix(274,297,v)
     const edge=left?green:wine
     line(g,[x,y-212*u],[x,y+212*u],edge,2.7)
     for(const r of [-1,1])line(g,[x,y+r*212*u],[x-sign*212*u,y+r*212*u],edge,2.7)
     for(let i=0;i<4;i++){
       const a=step(f,.026+i*.101,.28+i*.11)
       const px=x-sign*(1-a)*88
       const py=y+(i-1.5)*102*a
       if(a>0)dot(g,[px,py],6*a,edge)
     }
     glow(g,[x-sign*212*u,y+sign*212*u],gold,5.5)
   }
 })
 opening(g,f,body.landing,()=>play(g,0,L),green)
}
export function draw(g,s){
 if(s.params)return play(g,0,s.lang,s.params)
 if(s.t<intro)return start(g,s.t/intro,s.lang)
 if(s.t<cut)return play(g,s.t-intro,s.lang)
 const t=s.t-cut
 body.answer(g,s.lang,unit((t-A)/(B-A)),unit((t-B)/(C-B)),unit((t-C)/(D-C)),unit((t-D)/(E-D)))
}

