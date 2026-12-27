// A rotating astrolabe and two gold stars release the first map.
import {opening,step,unit,mix,fade,line,glow,gold,wine,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,marks]=sections
const pose=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
function heavens(g,f,lang){
 fade(g,1-step(f,.64,.83),()=>{
   for(let i=0;i<72;i++){
     const u=i*Math.PI/36+.81*f,r=i%6===0?221:211
     const v=k=>[640+1.79*k*Math.cos(u),259+.85*k*Math.sin(u)]
     fade(g,step(f,.002*i,.3+.002*i),()=>{
       line(g,v(202),v(r),i%6===0?teal:wine,1.7)
       if(i===5||i===39)glow(g,v(r),gold,7)
     })
   }
 })
 opening(g,f,body.landing,()=>pose(g,0,lang),teal)
}
export function draw(g,s){
 if(s.params)return pose(g,0,s.lang,s.params)
 if(s.t<intro)return heavens(g,s.t/intro,s.lang)
 if(s.t<cut)return pose(g,s.t-intro,s.lang)
 const r=marks.slice(1).reduce((sum,t,j)=>sum+unit((s.t-cut-marks[j])/(t-marks[j])),0)
 body.answer(g,s.lang,r)
}
