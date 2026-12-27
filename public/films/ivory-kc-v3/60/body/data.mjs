import {days,summaries} from './data-day.mjs'
export const heightEnergy=(z,m=75)=>9.81*m*z/3.6e6
export const power=(v,vz=0)=>{
 const parasitic=.5*.088*25*.02*v**3
 const induced=2*(75*9.81)**2/(Math.PI*.95*(22.5**2/25)*.088*25*v)
 const total=Math.max(0,(parasitic+induced+75*9.81*vz)/.85+150)
 return {parasitic,induced,total}
}
export const mixAngle=(a,b,t)=>Math.atan2((1-t)*Math.sin(a)+t*Math.sin(b),(1-t)*Math.cos(a)+t*Math.cos(b))
export const irradiance=minute=>minute<360||minute>1080?0:11016*Math.sin(Math.PI*(minute-360)/720)
// Plotted coordinates are rounded to 1 m. The replay also records the exact daily peak and mean.
export const radius=({x,y},i)=>i?Math.hypot(x[i-1],y[i-1])/1000:0
export function measure(w,n){
 const d=days[w],record=summaries[w]
 let max=0,peak=0,mean=0
 for(let i=1;i<=n;i++){
  const r=radius(d,i);mean+=r
  if(r>max){max=r;peak=i}
 }
 // Meter rounding ties calm steps 601 and 623. Only use the true peak once it has occurred.
 if(n>=record.peakIndex){max=record.maximum;peak=record.peakIndex}
 if(n===record.steps)mean=record.mean
 else if(n)mean/=n
 return {mean,max,peak,soc:n?d.soc[n-1]/1000:50}
}
// Diagram of one two-dimensional quadratic. Actual particle coordinates were not archived.
// A fixed seed makes scrubbing fully deterministic.
function example(){
 let seed=6003
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const score=([x,y])=>x*x+1.6*y*y
 let state=Array.from({length:30},()=>{
  const p=[rand()*1.6-.8,rand()*1.1-.55]
  return {p,v:[rand()*.36-.18,rand()*.24-.12],b:p}
 })
 const frames=[]
 for(let j=0;j<=18;j++){
  const best=state.reduce((l,r)=>score(l.b)<score(r.b)?l:r).b
  const arrows=[]
  const next=state.map(({p,b,v})=>{
   const x=v.map(a=>.5*a),y=b.map((a,i)=>1.5*rand()*(a-p[i])),z=best.map((a,i)=>1.5*rand()*(a-p[i]))
   arrows.push([x,y,z])
   v=v.map((_,i)=>x[i]+y[i]+z[i])
   p=p.map((a,i)=>a+v[i])
   return {p,v,b:score(p)<score(b)?p:b}
  })
  frames.push({state,best,arrows})
  state=next
 }
 return frames
}
export const swarm=example()
