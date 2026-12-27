// Original nondimensional heat-rod example. No fitted operator or archive weights.
const {sin,exp,PI,sqrt,floor,min,max,abs}=Math
export const T=.35,B=.75,kappa=.1
export const defaults={N:0,count:2,sigma:.03,noise:1,probe:.25}
export const clamp=x=>min(1,max(0,x))
export const reports=[['熱','Heat',5.68e-11,'5.68 × 10⁻¹¹'],['伯格斯','Burgers',6.48e-6,'6.48 × 10⁻⁶'],['波動','Wave',4.84e-3,'4.84 × 10⁻³']]
export const sensor=[.5,.25,.75],offsets=[0,.012,-.006]
export const rate=(j,N=0)=>kappa*(N?(2*N*sin(PI*j/(2*N)))**2:(PI*j)**2)
export const wave=(j,x)=>Number.isInteger(j*x)?0:sin(j*PI*x)
export function mode(j,x,t=T,N=0){
 const a=exp(-rate(j,N)*t)
 if(!N)return a*wave(j,x)
 const i=floor(N*x),u=N*x-i
 return a*((1-u)*wave(j,i/N)+u*wave(j,(i+1)/N))
}
export const temp=(x,b=B,t=T,N=0)=>mode(1,x,t,N)+b*mode(2,x,t,N)
export const truth=x=>temp(x)
export const dt=x=>-rate(1)*mode(1,x)-rate(2)*B*mode(2,x)
export function curvature(x,N=0){
 if(!N)return -(PI**2)*(mode(1,x)+4*B*mode(2,x))
 return N*N*(truth(x-1/N)-2*truth(x)+truth(x+1/N))
}
export const residual=(x,N=0)=>dt(x)-kappa*curvature(x,N)
export const misfit=(b,count=1,N=0,noise=0)=>sensor.slice(0,count).reduce((s,x,i)=>s+(temp(x,b,T,N)-truth(x)-noise*offsets[i])**2,0)
export function posterior({N=0,count=2,sigma=.03,noise=1},weight=1){
 let a=sigma*sigma,d=0
 const obs=sensor.slice(0,count).map((x,i)=>{
   const y=truth(x)+noise*offsets[i]
   const g=mode(1,x,T,N),h=mode(2,x,T,N),w=i===0?1:weight
   a+=w*h*h;d+=w*h*(y-g)
   return {x,y,g,h}
 })
 const m=d/a,sd=sigma/sqrt(a),lo=m-1.96*sd,hi=m+1.96*sd
 return {obs,m,sd,lo,hi}
}
export const fieldError=(b,N=0)=>x=>temp(x,b,T,N)-truth(x)
export function rms(f){
 let s=0
 for(let i=0;i<=128;i++)s+=f(i/128)**2
 return sqrt(s/129)
}
export function solve(params={}){
 const a={...defaults,...params},result=posterior(a)
 const e=fieldError(result.m,a.N),x=a.probe
 return {...result,rmse:rms(e),bias:result.m-B,at:temp(x,result.m,T,a.N),error:e(x),covers:result.lo<=B&&B<=result.hi}
}
