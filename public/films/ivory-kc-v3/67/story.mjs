// Three waterlines rise around the KC pen before it touches the chamber surface.
import {opening,step,unit,mix,fade,line,glow,gold,wine,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,marks]=sections
const pose=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
function relay(g,f,lang){
 fade(g,1-step(f,.55,.83),()=>{
   for(let k=0;k<3;k++){
     const c=[wine,teal,gold][k],u=step(f,.075*k,.48+.075*k)
     const at=x=>[640-463*Math.cos(x*2*Math.PI),264+82*Math.sin(x*2*Math.PI)+(k-1)*45-42*u]
     const n=96
     for(let i=0;i<u*n;i++)line(g,at(i/n),at(Math.min(u,(i+1)/n)),c+'91',2.8)
     if(u>0)glow(g,at(u),c,5)
   }
 })
 opening(g,f,body.landing,()=>pose(g,0,lang),teal)
}
export function draw(g,s){
 if(s.params)return pose(g,0,s.lang,s.params)
 if(s.t<intro)return relay(g,s.t/intro,s.lang)
 if(s.t<cut)return pose(g,s.t-intro,s.lang)
 const r=marks.slice(1).reduce((sum,t,j)=>sum+unit((s.t-cut-marks[j])/(t-marks[j])),0)
 body.answer(g,s.lang,r)
}
