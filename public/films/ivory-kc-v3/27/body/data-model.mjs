// Synthetic, dimensionless default. No estimators, empirical units or operating targets.
const {abs,exp,sqrt,tanh}=Math
export const fold=Math.asinh(1)
export const material=T=>1/(1+exp(2*T))
export const release=T=>8*(1-material(T))
export const coolant=T=>2*T-release(T)
export const left=coolant(fold),right=coolant(-fold)
export const slope=T=>2-4*(1-tanh(T)**2)
export function roots(dial){
 if(!Number.isFinite(dial)||dial< -6||dial> -2)throw Error('Outside the illustrated range')
 const out=[]
 for(const [a,b,sign] of [[-4,-fold,1],[-fold,fold,-1],[fold,4,1]]){
   const first=coolant(a),last=coolant(b)
   if(sign*(dial-first)<-1e-12||sign*(dial-last)>1e-12)continue
   let l=a,r=b
   for(let j=0;j<55;j++){
     const m=(l+r)/2
     if(sign*(coolant(m)-dial)<0)l=m
     else r=m
   }
   let v=abs(first-dial)<1e-12?a:abs(last-dial)<1e-12?b:(l+r)/2
   if(abs(v)<1e-13)v=0
   if(!out.length||v-out.at(-1)>1e-10)out.push(v)
 }
 return out
}
export const base=roots(-4)
export function rates(T){
 const k=exp(2*T),x=material(T),u=-1-k,v=-2*k*x,w=.8*k,y=-.2+1.6*k*x
 const mean=.5*(u+y),span=sqrt(Math.max(0,((u-y)/2)**2+v*w))
 return [mean-span,abs(abs(T)-fold)<1e-12?0:mean+span]
}
export const recovery=T=>{const z=rates(T)[1];return z<0?-1/z:Infinity}
export const coldSamples=[-1.6130081300813004,-.885365853658536]
export function rhs(x,T,d){
 const r=x*exp(Math.max(-50,Math.min(50,2*T)))
 return [1-x-r,.1*(d-2*T+8*r)]
}
export const ramp=t=>-2.4-3.2*Math.abs(t/210-1)
export const change=(i,j)=>j===0?-5.6+3.2*i/99:-2.4-3.2*i/99
export function rk([x,T],h,d,m=d,e=d,clip=false){
 const [a,b]=rhs(x,T,d),[c,f]=rhs(x+h*a/2,T+h*b/2,m)
 const [u,v]=rhs(x+h*c/2,T+h*f/2,m),[w,y]=rhs(x+h*u,T+h*v,e)
 const X=x+h*(a+2*c+2*u+w)/6,Y=T+h*(b+2*f+2*v+y)/6
 return clip?[Math.min(1.2,Math.max(X,0)),Math.min(6,Math.max(-6,Y))]:[X,Y]
}
export const starts=[[0,0],[1,0],[.5,-2],[.5,2],[.5,0],[0,3],[1,3]]
export const classify=T=>T>.8?'hot':'cold'
export const signs=T=>Math.abs(Math.abs(T)-fold)<1e-11?0:Math.sign(rates(T)[1])
export function inspect(p){
 const T=p.T,d=coolant(T),list=roots(d)
 return {T,d,list,x:material(T),state:signs(T),rate:rates(T)[1]}
}
