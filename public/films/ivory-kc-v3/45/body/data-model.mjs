// Original two-cell calculation. A demonstration of the article's functions,
// with no field inputs, fitted coefficient estimates or study run data.
export const raw=[.8,.2,.55,.55],classes=[.8,.1,.06,.04]
export const reported=[[[0.341,0.01],[0.048,0.01]],[[0.111,0.013],[0.057,0.005],[0.017,0.005]],[[2.64,0.51],[0.54,0.21],[0.33,0.08]],[[0.877,0.028],[0.932,0.02]],[[87.46,2.2]]]
export const defaults={factor:4,budget:2,plan:1}
export const cap=1.5
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const rescale=(p,h)=>p/(p+h*(1-p))
export function temperature(v,T){
 const a=v.map(x=>x**(1/T)),s=a.reduce((x,y)=>x+y,0)
 return a.map(x=>x/s)
}
export const scores=h=>raw.map(p=>rescale(p,h))
export const sums=([p,q,r,s])=>[p+q,r+s]
export const distribution=(a,b)=>[(1-a)*(1-b),a*(1-b)+(1-a)*b,a*b]
export const quantile=(d,q=.95)=>d[0]>=q-1e-12?0:d[0]+d[1]>=q-1e-12?1:2
export const gain=(z,t)=>z*(1-Math.exp(-t))
export const value=(z,t,B=2)=>gain(z[0],t)+gain(z[1],B-t)
export const marginal=(z,t)=>z*Math.exp(-t)
export function place(z,B=2){
 const bound=Math.min(B,cap)
 const p=clamp(.5*(B+Math.log(z[0]/z[1])),B-bound,bound)
 return [p,B-p]
}
export function field(factor=4,budget=2){
 const s=scores(factor),z=sums(s)
 const pmf=[distribution(s[0],s[1]),distribution(s[2],s[3])]
 const upper=pmf.map(d=>quantile(d))
 const rows=[sums(raw),z,upper].map(weights=>{
  const t=place(weights,budget)
  return {weights,t,mean:value(z,t[0],budget),stress:value(upper,t[0],budget)}
 })
 return {s,z,pmf,upper,rows}
}
const num=(x,d,lo,hi)=>Number.isFinite(+x)?clamp(+x,lo,hi):d
export function read(p={}){
 const factor=num(p.factor,4,1,8),budget=num(p.budget,2,1,3),plan=Math.round(num(p.plan,1,0,2))
 const state=field(factor,budget)
 return {...state,...state.rows[plan],budget,factor,plan}
}
