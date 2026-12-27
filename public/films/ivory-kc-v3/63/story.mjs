// The second sine mode vanishes at KC's landing bead.
import {opening,step,unit,mix,fade,line,glow,gold,wine,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,marks]=sections
const pose=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
function rod(g,f,lang){
 fade(g,1-step(f,.63,.81),()=>{
   for(const j of [-1,1]){
     const end=step(f,.01,.54),col=j>0?wine:teal
     const v=x=>[100+1080*x,414-167*Math.sin(Math.PI*x)-98*j*Math.sin(2*Math.PI*x)*Math.exp(-1.6*f)]
     for(let i=0;i<96;i++){
       const x=end*i/96
       line(g,v(x),v(x+end/96),col,3)
       if(i%3===1)line(g,v(x),[v(x)[0],414],col+'2B',3.5)
     }
     glow(g,v(end),col,6)
   }
   fade(g,step(f,.3,.55),()=>glow(g,[640,247],gold,7))
 })
 opening(g,f,body.landing,()=>pose(g,0,lang),teal)
}
export function draw(g,s){
 if(s.params)return pose(g,0,s.lang,s.params)
 if(s.t<intro)return rod(g,s.t/intro,s.lang)
 if(s.t<cut)return pose(g,s.t-intro,s.lang)
 const r=marks.slice(1).reduce((sum,t,j)=>sum+unit((s.t-cut-marks[j])/(t-marks[j])),0)
 body.answer(g,s.lang,r)
}
