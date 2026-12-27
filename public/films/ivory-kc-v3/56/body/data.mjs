// Dimensionless teaching examples. No ephemerides, archive coordinates or target model.
export const count=100, sectors=24, last=599
export const periods=Array.from({length:count},(_,i)=>96+8*i/(count-1))
export const phase=(T,h)=>60*h*(1/T-1/100)
export const sector=(x,s=sectors)=>((Math.floor(x*s+.5)%s)+s)%s
export function clock(h,spread=1) {
 const bins=Array(sectors).fill(0)
 const marks=periods.map((period,i)=>{
  const T=100+spread*(period-100),turns=phase(T,h),j=sector(turns)
  bins[j]++
  return {i,T,turns,j}
 })
 return {marks,h,bins,busy:bins.filter(Boolean).length}
}
export const selected=p=>clock(p.frame/last*24,p.spread)
export const capAngle=theta=>theta/Math.PI
export const capArea=theta=>(1-Math.cos(theta))/2
// All toy ellipses have the same initial turning radius 1. No orientation on Earth.
export function ellipse(T,t){
 const a=(T/100)**(2/3),e=Math.abs(1-1/a),flip=T>=100?1:-1
 const M=2*Math.PI*t/T+(flip<0?Math.PI:0)
 let E=M
 for(let k=0;k<5;k++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E))
 const x=flip*a*(Math.cos(E)-e),y=flip*a*Math.sqrt(1-e*e)*Math.sin(E)
 return {a,e,E,M,x,y,r:Math.hypot(x,y),lo:Math.min(1,2*a-1),hi:Math.max(1,2*a-1)}
}
export const miss=u=>Math.hypot(2*u-1,.6)
export const interval=86400/last
export const magnitude=x=>x<0?0:2/(1+x)**3
export const areaDensity=x=>x<=0?0:Math.exp(-2*Math.log(x)**2)/(x*Math.sqrt(Math.PI/2))
