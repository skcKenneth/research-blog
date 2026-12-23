// Declared synthetic histories in article Figure 2. Densities, never cell masses.
export const N=256
const K=1/(2*Math.PI*.045)**2
export const bump=(x,c)=>Math.exp(K*(Math.cos(2*Math.PI*(x-c))-1))
const norm=Array.from({length:N},(_,i)=>bump(i/N,.28)+.65*bump(i/N,.58)).reduce((a,b)=>a+b)/N
export const initial=x=>(bump(x,.28)+.65*bump(x,.58))/norm
export const final=x=>(.65*bump(x,.28)+bump(x,.58))/norm
export const parts=(x,t)=>[bump(x,.28+.3*t)/norm,.65*bump(x,.58-.3*t)/norm]
export function motion(x,t){
  if(t===0)return initial(x)
  if(t===1)return final(x)
  const [r,l]=parts(x,t)
  return r+l
}
export function local(x,t){
  if(t===0)return initial(x)
  if(t===1)return final(x)
  return Math.exp((1-t)*Math.log(initial(x))+t*Math.log(final(x)))
}
export const profile=f=>Array.from({length:N},(_,i)=>f(i/N))
export const mass=y=>y.reduce((a,b)=>a+b)/N
export const A=profile(initial),B=profile(final)
export const shift=(x,d)=>initial(x-d)
export function measure(t,cell){
  const x=cell/N
  const moving=motion(x,t),stationary=local(x,t)
  return {moving,stationary,gap:Math.abs(moving-stationary)}
}
export const shortest=(a,b)=>Math.min(Math.abs(a-b),1-Math.abs(a-b))
export const category=f=>f<=.25?0:f>=.75?2:1
export const worst=f=>Math.max(f,1-f)
export function cellDemo(i,p){
  // Two separate hypothetical cells with the same change of +2 units.
  const flux=i?0:2*p,source=i?2*p:0
  return {inflow:i?0:3*p,outflow:i?0:p,source,total:2+flux+source}
}
