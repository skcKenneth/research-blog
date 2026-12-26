// Closed forms from the stationary Gaussian two-stage model. Time is dimensionless.
export const rates=[.1,.2,.4,.7,1],dt=.25,q=.2,N=2048
const {exp,abs}=Math
export const decay=(r,t)=>exp(-r*abs(t))
export const varianceZ=a=>q*q/(2*a)
export const variance=(k,a)=>q*q/(2*a*k*(k+a))
export const spectrum=(w,k,a)=>q*q/((w*w+k*k)*(w*w+a*a))
export function rho(t,k,a){
 t=abs(t)
 return a===k?(1+k*t)*exp(-k*t):(a*exp(-k*t)-k*exp(-a*t))/(a-k)
}
// Unit displacement to Z alone. This impulse response is separate from rho.
export function impulse(t,k,a){
 return k===a?t*exp(-k*t):(exp(-k*t)-exp(-a*t))/(a-k)
}
export function meanPenalty(k,a,n=N){
 let sum=1
 for(let i=1;i<n;i++)sum+=2*(1-i/n)*rho(dt*i,k,a)
 return variance(k,a)*sum/n
}
export const defaults={rate:0,sense:0,lag:4}
export function predictions({rate,sense,lag}){
 const r=rates[rate],t=lag*dt
 const fn=(k,a)=>x=>sense===0?rho(x,k,a):decay(sense===1?a:k,x)
 const A=fn(r,1),B=fn(1,r)
 return {r,t,A,B,a:A(t),b:B(t)}
}
