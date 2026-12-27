// Five envelope marks fold into a gold depot.
import {opening,step,unit,mix,fade,line,glow,gold,wine,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,marks]=sections
const pose=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
function letters(g,f,lang){
 fade(g,1-step(f,.72,.94),()=>{
   for(let i=0;i<5;i++){
     const a=i*Math.PI*.4-1.48+f*.68,h=step(f,.01+i*.04,.26+i*.04),k=step(f,.5+i*.03,.94)
     const x=mix(640+441*Math.cos(a),body.landing[0],k)
     const y=mix(263+178*Math.sin(a),body.landing[1],k)
     const r=27*h*(1-k),m=(u,v)=>[x+r*u,y+r*v]
     const box=[[-1,-.66],[1,-.66],[1,.66],[-1,.66],[-1,-.66],[0,.15],[1,-.66]]
     fade(g,h,()=>{for(let j=1;j<box.length;j++)line(g,m(...box[j-1]),m(...box[j]),i===0?teal:wine,2.7)})
     if(!i)glow(g,m(0,.15),gold,4)
   }
 })
 opening(g,f,body.landing,()=>pose(g,0,lang),teal)
}
export function draw(g,s){
 if(s.params)return pose(g,0,s.lang,s.params)
 if(s.t<intro)return letters(g,s.t/intro,s.lang)
 if(s.t<cut)return pose(g,s.t-intro,s.lang)
 const r=marks.slice(1).reduce((sum,t,j)=>sum+unit((s.t-cut-marks[j])/(t-marks[j])),0)
 body.answer(g,s.lang,r)
}
