// Independent dimensionless teaching example. Equal shell widths, no loss
// outside the sphere, no raw study arrays. Backward Euler on symmetric fluxes.
export const rates=[.5,3,12],volumes=[1,3,12],ties=[2,4,8],intervals=128
export const defaults={rate:1,volume:0,tie:1,tick:16}
export const series=(n,f)=>Array.from({length:n},(_,j)=>f(j))
const mix=(a,b,u)=>a+u*(b-a)
const clamp=x=>Math.min(1,Math.max(0,x))
const cache=new Map()
export function solve(bi=3,volume=1,n=24,steps=4096){
 const key=[bi,volume,n,steps].join('/')
 if(cache.has(key))return cache.get(key)
 if(!(bi>0&&volume>0&&n>=2&&steps%intervals===0))throw Error('Invalid example')
 const cells=series(n+1,i=>i<n?((i+1)**3-i**3)/n**3:volume)
 // Center-to-center conductance, then two resistances in series at the wall.
 const flow=series(n+2,i=>i>n?0:i===n?3/(1/bi+.5/n):3*i*i/n)
 const lower=flow.map(x=>x/steps)
 const diag=new Float64Array(n+1),back=new Float64Array(n+1)
 for(let j=0;j<=n;j++){
  diag[j]=1/(cells[j]+lower[j]+lower[j+1]-(j?lower[j]*back[j-1]:0))
  back[j]=diag[j]*lower[j+1]
 }
 const c=new Float64Array(n+1).fill(1);c[n]=0
 let residual=0
 const frames=[]
 for(let k=0;k<=steps;k++){
  if(k){
   for(let j=0;j<=n;j++)c[j]=(c[j]*cells[j]+(j?lower[j]*c[j-1]:0))*diag[j]
   for(let j=n-1;j>=0;j--)c[j]+=back[j]*c[j+1]
  }
  if(k%(steps/intervals))continue
  const mass=cells.slice(0,n).reduce((a,v,j)=>a+v*c[j],0)
  const released=c[n]*volume,t=k/steps,J=flow[n]*(c[n-1]-c[n])
  const wall=c[n]+J/(3*bi)
  residual=Math.max(residual,Math.abs(mass+released-1))
  frames.push({t,released,bulk:c[n],wall,J,mass,c:Array.from(c.slice(0,n))})
 }
 const result={bi,volume,n,steps,cells,frames,residual,limit:volume/(1+volume)}
 if(cache.size>18)cache.delete(cache.keys().next().value)
 cache.set(key,result)
 return result
}
export function frame(run,t){
 const v=clamp(t)*intervals,j=Math.floor(v),f=v-j,a=run.frames[j]
 if(!f)return a
 const b=run.frames[j+1],p={t,c:a.c.map((x,k)=>mix(x,b.c[k],f))}
 for(const k of ['released','bulk','mass','wall','J'])p[k]=mix(a[k],b[k],f)
 return p
}
export function fraction(run,t){
 const v=clamp(t)*intervals
 return mix(run.frames[Math.floor(v)].released,run.frames[Math.ceil(v)].released,v%1)
}
export function power(run,t){
 if(t<=0)return null
 const a=frame(run,t)
 return t*a.J/a.released
}
export function compare(p=defaults){
 const run=solve(rates[p.rate],volumes[p.volume])
 const mark=ties[p.tie]/64,t=p.tick/64,ref=fraction(run,mark)
 const simple=x=>ref*Math.sqrt(x/mark)
 const state=frame(run,t)
 return {run,t,mark,ref,simple,state,gap:simple(t)-state.released}
}
// Analytic perfect receiver series. Two illustrative radii measured relative
// to the smaller one. Equal counts mean weights 1 and 8 by volume.
export function perfect(t,r=1){
 if(t<=0)return 0
 let sum=0
 for(let j=1;j<=96;j++)sum+=Math.exp(-(Math.PI**2)*t*j*j/(r*r))/(j*j)
 return 1-6*sum/(Math.PI**2)
}
export function blend(t){return (perfect(t)+8*perfect(t,2))/9}
