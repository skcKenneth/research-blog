// Dimensionless x0 = D = 1. Course summaries consist only of aggregated
// observations and unfinished counts at the stated horizons.
import {ticks,samples} from './data-records.mjs'
export {ticks}
export const rates=[0,.1,.5,1,2.5,5,10],drifts=[0,1,4],delays=[0,.1,.5,1],deadlines=[1,5,10,30,100]
export const defaults={drift:0,rate:2.5,delay:0,deadline:5},size=50000
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const {sqrt,exp,expm1,abs,PI}=Math
export const hazard=(r,v=0)=>r===0?0:2*r/(v+sqrt(v*v+4*r))
export const chance=(r,v=0)=>exp(-hazard(r,v))
export const restartCount=(r,v=0)=>expm1(hazard(r,v))
export const mean=(r,v=0,c=0)=>r===0?(v===0?Infinity:1/v):restartCount(r,v)*(1/r+c)
export function optimum(v=0,c=0){
 // The same numerical search interval as the study, minimized in log r
 // with a bounded golden-section search. Include no restart separately.
 let a=Math.log(.001),b=Math.log(100)
 const f=x=>mean(exp(x),v,c),rho=(sqrt(5)-1)/2
 for(let j=0;j<66;j++){
   const l=b-rho*(b-a),r=a+rho*(b-a)
   if(f(l)<f(r))b=r
   else a=l
 }
 const x=exp((a+b)/2)
 const rate=mean(0,v,c)<=mean(x,v,c)?0:x
 return {rate,time:mean(rate,v,c)}
}
export function record(rate=2.5,drift=0,delay=0){
 const i=rates.indexOf(rate),j=drifts.indexOf(drift),k=delays.indexOf(delay)
 if(Math.min(i,j,k)<0)throw RangeError('No measured setting')
 const [average,resets,median,p90,p99,restricted,counts]=samples[(j*7+i)*4+k]
 const theory=mean(rate,drift,delay)
 return {rate,drift,delay,average,resets,median,p90,p99,restricted,counts,theory}
}
export function inspect(p={}){
 const {rate,drift,delay,deadline}={...defaults,...p}
 const k=deadlines.indexOf(deadline)
 if(k<0)throw RangeError('Unknown horizon')
 const a=record(rate,drift,delay)
 return {...a,deadline,left:a.counts[ticks.indexOf(deadline)],limited:a.restricted[k]}
}
// erf(x) from the convergent series of its derivative. In the large-x
// tail the complementary-error continued fraction avoids cancellation.
export function survival(t){
 if(t<=0)return 1
 const x=.5/sqrt(t)
 if(x>7)return 1
 if(x>=2){
   let rest=0
   for(let n=62;n>=1;n--)rest=(n/2)/(x+rest)
   return 1-exp(-x*x)/(sqrt(PI)*(x+rest))
 }
 let sum=x,a=x
 for(let j=1;j<64;j++){
   a*=-x*x/j
   const term=a/(2*j+1)
   sum+=term
   if(abs(term)<1e-17)break
 }
 return 2*sum/sqrt(PI)
}
export function restricted(t){
 if(t<=0)return 0
 const s=survival(t)
 return t*s+sqrt(t/PI)*exp(-1/(4*t))-.5*(1-s)
}
export function percentile(f){
 let a=0,b=1
 if(!(f>0&&f<1))throw RangeError('Interior probabilities only')
 while(survival(b)>1-f)b*=2
 for(let i=0;i<62;i++){
  const m=(a+b)/2
  if(survival(m)>1-f)a=m
  else b=m
 }
 return (a+b)/2
}
