// Unit initial mass in compartment 0. r = 1, shared removal d = .1.
// All functions evaluate the synthetic models, never measured data.
export const survival = t => Math.exp(-.1*t)
export function event(t,k){
  let w=Math.exp(-t)
  for(let j=1;j<=k;j++) w*=t/j
  return w
}
// Poisson tail. Sum the small tail directly to avoid cancellation near t = 0.
export function arrival(m,t){
  if(m===1) return -Math.expm1(-t)
  if(t<m){
    let w=event(t,m),sum=w,k=m
    while(w>Number.EPSILON*sum){w*=t/++k;sum+=w}
    return sum
  }
  let w=Math.exp(-t),sum=w
  for(let k=1;k<m;k++){w*=t/k;sum+=w}
  return 1-sum
}
export const sensor=(m,t)=>survival(t)*arrival(m,t)
export function tanks(m,t){
  const S=survival(t)
  return [0,1,2,3,4,5].map(i=>i===5?sensor(m,t):i<m?S*event(t,i):0)
}
export const mix=(p,t)=>p*sensor(1,t)+(1-p)*sensor(5,t)
export const derivative=(m,t,d=.1)=>Math.exp(-d*t)*(event(t,m-1)-d*arrival(m,t))
export function zero(fn,a,b){
  const start=fn(a)
  if(start===0)return a
  if(start*fn(b)>0)throw new Error('No bracket')
  for(let j=0;j<56;j++){
    const f=(a+b)/2
    if(fn(f)*start>0)a=f
    else b=f
  }
  return (a+b)/2
}
// F_m / F'_m is strictly increasing by its positive-coefficient tail series.
const peaks={1:Math.log(11),5:zero(t=>derivative(5,t),1,10)}
export const within=(m,T)=>Math.min(peaks[m],T)
export function peak(m,T){return sensor(m,within(m,T))}
export const decision=(lo,hi,theta)=>lo>theta?1:hi<=theta?0:null
// The lab has a discrete slider grid, checked separately for near-equality.
export function alarm(m,T,theta){return peak(m,T)>theta}
export const first=zero(t=>sensor(1,t)-.55,0,1)
export function splitPeak(p){ // Used only with p in [.90,.95] and T=3.
  const t=zero(x=>p*derivative(1,x)+(1-p)*derivative(5,x),2,3)
  return [t,mix(p,t)]
}
// Figure 4. Half-open plotting cells use both endpoints to bound all values.
export const multiF=t=>.25*arrival(1,t)+.75*arrival(7,t)
export const multi=t=>Math.exp(-.25*t)*multiF(t)
export const extrema=[[1,2],[2,4.5],[4.5,7]].map(([a,b])=>zero(t=>.25*derivative(1,t,.25)+.75*derivative(7,t,.25),a,b))
export function envelope(step){
  const samples=[[0,0]],cells=[]
  let lo=0,hi=0
  for(let j=0;j*step<10;j++){
    const a=j*step,b=Math.min(10,a+step),v=multi(b),upper=Math.exp(-.25*a)*multiF(b)
    lo=Math.max(lo,v);hi=Math.max(hi,upper)
    samples.push([b,v]);cells.push([a,b,upper])
  }
  return {lo,hi,samples,cells}
}
// Reported aggregate counts from the article table, not a fresh simulation.
export const cases = {pairs:2304,queries:6912,changed:172,same:6740,
  certified:[3147,4029,4284,6473],remaining:439}
