import {opening,step,unit,mix,fade,line,dot,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,E]]=sections
const play=(g,t,L,p=null)=>body.draw(g,stateAt(original,t,L,p,lab))
const blue='#494A90'




function begin(g,f,L){
 const u=step(f,.03,.61),v=step(f,.51,.91)
 fade(g,1-step(f,.74,.96),()=>{
  for(const j of [-1,1]){
   const path=t=>{
    const a=j===1?-.2+t*1.27:Math.PI+.2-t*1.27
    return [mix(640+230*Math.cos(a),body.landing[0]+65*Math.cos(a),v),
      mix(309-211*Math.sin(a),body.landing[1]-65*Math.sin(a),v)]
   }
   for(let i=0;i<55*u;i++)line(g,path(i/55),path(Math.min((i+1)/55,u)),j===1?blue:wine,2.8)
   const p=path(u)
   line(g,path(0),p,j===1?blue+'8E':wine+'8E',2,[5,5])
   dot(g,path(0),4,blue);glow(g,p,gold,5)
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
