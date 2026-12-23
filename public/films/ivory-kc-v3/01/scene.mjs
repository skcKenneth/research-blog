import {opening,mix,step,text,line,glow,fade,wine,ink,pale,teal,gold} from './identity.mjs'
import * as scene from './body/scene.mjs'
import {runs} from './body/data.mjs'
import {stateAt,journalContext} from '../frames.mjs'
import {original,notes,sections} from './timing.mjs'
export const lab=scene.lab, nativePalette=true
const [inTime,outTime,close]=sections
const stock=(g,t,lang,p=null)=>scene.draw(journalContext(g,original),stateAt(original,t,lang,p,lab))
const means=[512,1024].map(n=>runs.find(v=>v.n===n&&v.d===64).late)
const first=[293+210*step(0,-.28,.34),162]
const pct=v=>(v*500-100).toFixed(2).replace('-','−')+'%'
const small=(g,t,x,y,size=24,c=pale,align='center')=>text(g,t,x,y,size,c,align,'sans')
function ending(g,t,lang){
 const [A,B,C,D,F]=close
 const old=1-step(t,B-.28,B+1.1)
 fade(g,old,()=>{
   stock(g,original.duration-.0001,lang)
   const u=step(t,A+.15,A+1.91)
   for(const [j,x] of [128,256].entries()){
     const v=runs.find(v=>v.n===x&&v.d===64).full
     const y=j?369:239
     fade(g,step(t,A+.12,A+.52)*(1-step(t,A+2.22,B-.15)),()=>glow(g,[mix(161+940*(v-.17)/.03,1101,u),y],gold,7))
   }
   fade(g,step(t,A+.55,A+1.1),()=>text(g,'[ 0, 128 ]     ·     [ 0, 256 ]',640,540,30,pale))
 })
 if(t<B-.3)return
 // Keep the benchmark. The new pair is separately identified by grid and window.
 const turn=step(t,F+.60,F+2.40)
 const vanish=1-step(t,F+.36,F+1.30)
 const tx=1101,y0=148,y1=450
 fade(g,step(t,B+.1,B+1.02)*vanish,()=>{
   line(g,[tx,y0],[tx,y1],gold,3,[7,8])
   text(g,'1/5',tx,102,45,gold)
 })
 const iris='#514287',final=step(t,C+2.30,C+4.12)
 const seen=step(t,B+.78,B+2.92)
 const x=means.map(v=>281+(tx-281)*(v-.17)/.03)
 const y=[217,421]
 for(let j=0;j<2;j++){
   const a=step(t,B+.76+j*.44,B+1.68+j*.44),col=j?iris:teal,n=j?1024:512,sgn=j?1:-1
   const left=x[j],row=y[j],right=mix(left,tx,final)
   fade(g,a*vanish,()=>{
     line(g,[left,row],[tx,row],col+'3a',1.65,[5,6])
     line(g,[left,row],[right,row],col,4.2)
     glow(g,[left,row],col,8);glow(g,[tx,row],gold,7)
     text(g,'N = '+n,157,row-15,28,col)
     text(g,'[ '+(n/2)+', '+n+' ]',157,row+27,24,pale)
     text(g,means[j].toFixed(6),left,row+sgn*60,37,col)
     fade(g,step(t,C+2.86,C+4.2),()=>{
       text(g,pct(means[j]),816,row+sgn*38,35,col)
       const u=step(t,D+2.30,D+4.72)
       fade(g,step(t,D+2.24,D+2.61)*(1-step(t,D+4.8,F)),()=>glow(g,[mix(left,tx,u),row],gold,8))
     })
   })
 }
 fade(g,seen*vanish,()=>{
   text(g,'[ T/2, T ]',332,77,34,ink)
   line(g,[x[0],y[0]],[x[0],319],teal,1.8,[5,6])
   line(g,[x[1],y[1]],[x[1],319],iris,1.8,[5,6])
   const zoom=step(t,C-.3,C+1.5)
   const z=means.map((v,j)=>mix(x[j],640+(v-(means[0]+means[1])/2)*9800000,zoom))
   for(let j=0;j<2;j++){
     const col=j?iris:teal
     const bend=mix(y[j],j?390:246,zoom)
     line(g,[x[j],y[j]],[z[j],bend],col+'92',1.65,[6,6])
     line(g,[z[j],bend],[z[j],319],col+'92',1.65,[6,6])
     glow(g,[z[j],319],col,6.5)
   }
   fade(g,step(t,C+.63,C+1.57),()=>{
     const pulse=step(t,D,D+1.16)*(1-step(t,D+1.9,D+2.61))
     line(g,[z[1]+9,319],[z[0]-9,319],wine,2+4*pulse)
     text(g,'Δ ≈ '+(means[0]-means[1]).toFixed(6),640,278,33,wine)
     small(g,'局部放大   ·   Detail',640,365,24)
   })
 })
 // The benchmark becomes a rule under the reference. Only the paper remains.
 if(t<=F+.33)return
 const ref=notes.endReferences[0]
 const pen=[mix(tx,427,turn),mix(y1,145,turn)]
 fade(g,step(t,F+.33,F+1.10),()=>{
   line(g,[mix(tx,853,turn),mix(y0,145,turn)],pen,gold,2.5)
   fade(g,1-step(t,F+2.18,F+2.55),()=>glow(g,pen,gold,6))
 })
 fade(g,step(t,F+1.60,F+2.37),()=>small(g,'參考文獻   ·   Reference',640,93,37,wine))
 fade(g,step(t,F+2.00,F+2.72),()=>text(g,ref.authors+'  ('+ref.year+')',640,211,44,wine,'center','serif'))
 ref.lines.forEach((part,i)=>fade(g,step(t,F+2.25+i*.14,F+3.08+i*.14),()=>{
   text(g,part,640,295+60*i,47,ink,'center','serif',1150)
 }))
 fade(g,step(t,F+2.94,F+3.78),()=>text(g,ref.identifier,640,518,42,teal,'center','serif'))
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<inTime)return opening(g,s.t/inTime,first,()=>stock(g,0,s.lang))
 if(s.t<outTime)return stock(g,s.t-inTime,s.lang)
 ending(g,s.t-outTime,s.lang)
}
