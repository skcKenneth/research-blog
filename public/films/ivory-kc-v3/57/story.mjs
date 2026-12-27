// A ring of traffic unrolls into the first front bumper.
import {opening,step,unit,mix,fade,line,glow,gold,wine,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,marks]=sections
const pose=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
function loop(g,f,lang){
 const a=step(f,.57,.96)
 fade(g,1-step(f,.74,.949),()=>{
   for(let i=0;i<24;i++){
     const show=step(f,.02+i*.009,.34+i*.009)
     const pos=u=>[mix(640+444*Math.cos(u),body.landing[0],a),mix(274+190*Math.sin(u),body.landing[1],a)]
     const u=2*Math.PI*i/24+f*2.6
     fade(g,show,()=>{
       line(g,pos(u-.058),pos(u+.024),i%5===0?teal:wine,6)
       if(i===0)glow(g,pos(u+.024),gold,5)
     })
   }
 })
 opening(g,f,body.landing,()=>pose(g,0,lang),teal)
}
export function draw(g,s){
 if(s.params)return pose(g,0,s.lang,s.params)
 if(s.t<intro)return loop(g,s.t/intro,s.lang)
 if(s.t<cut)return pose(g,s.t-intro,s.lang)
 const r=marks.slice(1).reduce((sum,t,j)=>sum+unit((s.t-cut-marks[j])/(t-marks[j])),0)
 body.answer(g,s.lang,r)
}
