// The four incident edges fold from the signature into the exposure question.
import {opening,step,unit,mix,fade,line,dot,glow,teal,wine,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,marks]=sections
const pose=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
function openingGraph(g,f,lang){
 const [x,y]=body.landing
 const shrink=step(f,.536,.935)
 fade(g,1-step(f,.791,.945),()=>{
   for(let j=0;j<4;j++){
     const p=step(f,.02+.069*j,.37+.063*j)
     const angle=(j/2-.75)*Math.PI+(1-p)*.28
     const col=j%2===0?wine:teal
     const X=mix(422,36,shrink)*Math.cos(angle)
     const Y=mix(247,36,shrink)*Math.sin(angle)
     const a=[x+X,y+Y],b=[x+X*(1-.47*p),y+Y*(1-.47*p)]
     fade(g,p,()=>{
       line(g,a,b,col,2.5,[7,6])
       if(j%2===0)glow(g,b,gold,4.8)
       dot(g,a,17,col);dot(g,a,14,paper)
       if(j%2===0)dot(g,a,10.6,col)
     })
   }
 })
 opening(g,f,body.landing,()=>pose(g,0,lang),teal)
}
export function draw(g,s){
 if(s.params)return pose(g,0,s.lang,s.params)
 if(s.t<intro)return openingGraph(g,s.t/intro,s.lang)
 if(s.t<cut)return pose(g,s.t-intro,s.lang)
 const r=marks.slice(1).reduce((sum,t,j)=>sum+unit((s.t-cut-marks[j])/(t-marks[j])),0)
 body.answer(g,s.lang,r)
}
