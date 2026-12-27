// Two incoming ripple trains converge on the first crest measurement.
import {opening,step,unit,mix,fade,line,glow,gold,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,marks]=sections
const pose=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
function seaward(g,f,lang){
 const [x,y]=body.landing,blue='#155C8A'
 const land=step(f,.54,.94)
 fade(g,1-step(f,.78,.934),()=>{
   for(let i=0;i<2;i++){
     const progress=step(f,.07+i*.1,.61+i*.06)
     const point=t=>[mix(i?1182:83,i?847:429,t)*(1-land)+x*land,y+(1-land)*((i?1:-1)*46+23*Math.sin(t*14-11*f)+9*Math.sin(39*t+14*f))]
     fade(g,progress,()=>{
       for(let k=1;k<=74;k++)line(g,point(progress*(k-1)/74),point(progress*k/74),i?wine:blue,2.6)
       glow(g,point(progress),gold,5.5)
     })
   }
 })
 opening(g,f,body.landing,()=>pose(g,0,lang),blue)
}
export function draw(g,s){
 if(s.params)return pose(g,0,s.lang,s.params)
 if(s.t<intro)return seaward(g,s.t/intro,s.lang)
 if(s.t<cut)return pose(g,s.t-intro,s.lang)
 const r=marks.slice(1).reduce((sum,t,j)=>sum+unit((s.t-cut-marks[j])/(t-marks[j])),0)
 body.answer(g,s.lang,r)
}
