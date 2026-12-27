// A note released from the KC pen enters the first neighborhood.
import {opening,step,unit,mix,fade,line,glow,gold,wine,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,marks]=sections
const pose=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
function relay(g,f,lang){
 fade(g,1-step(f,.64,.82),()=>{
   for(let k=0;k<3;k++){
     const n=12,a=i=>[640+474*Math.cos(i/n*2*Math.PI+.48*f),246+139*Math.sin(i/n*2*Math.PI+.48*f)+51*(k-1)]
     const t=step(f,k*.078,.48+.078*k),col=[wine,teal,gold][k]
     for(let j=0;j<Math.ceil(t*n);j++){
       const v=a(j),b=a(Math.min(j+1,n*t))
       line(g,v,b,col+'A8',2.4);glow(g,v,col,3.7)
       if(j===Math.ceil(t*n)-1)glow(g,b,col,6)
     }
     if(k>0)for(const j of [1,5,8,10])if(j<t*n)line(g,a(j),[a(j)[0],a(j)[1]-51],gold,2,[4,5])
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
