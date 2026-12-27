// New classroom example, SI units. No measured lock or design recommendations.
export const A=100,H=6,base=A*H,K=10
export const clamp=t=>Math.min(1,Math.max(0,t))
export const defaults={count:1,ratio:1,empty:0,progress:100}
export const depth=(n,ratio=1)=>H/(n+1+1/ratio)
export const steady=(n,ratio=1)=>Array.from({length:n},(_,j)=>(n-j)*depth(n,ratio))
export const valve=(hc,hb,ratio=1)=>{
 const eq=(hc+ratio*hb)/(1+ratio)
 const gap=Math.abs(hc-hb)
 return {eq,dV:A*(hc-eq),seconds:2*Math.sqrt(gap)/(K*(1/A+1/(A*ratio))),rate:K*Math.sqrt(gap)}
}
export function state({count=1,ratio=1,empty=0,progress=100,start}={}){
 const n=count,total=2*n+2
 const initial=start|| (empty?Array(n).fill(0):steady(n,ratio))
 const levels=initial.slice()
 const volume=()=>A*(h+ratio*levels.reduce((a,b)=>a+b,0))
 const x=clamp(progress/100)*total
 let h=H,up=0,out=0,sent=0,returned=0
 const before=volume(),steps=[]
 for(let i=0;i<total;i++){
   const t=clamp(x-i),kind=i===n?'out':i===2*n+1?'up':i<n?'store':'return'
   const j=kind==='store'?i:kind==='return'?2*n-i:-1
   const hc=h,hb=j<0?null:levels[j],begin=volume()
   let v=0,rate=0,time=0,seconds=null
   if(j>=0){
     const a=valve(hc,hb,ratio)
     const f=t*(2-t)
     v=a.dV*f
     h-=v/A
     levels[j]+=v/(A*ratio)
     seconds=a.seconds;time=t*seconds;rate=a.rate*(1-t)
     if(v>0)sent+=v
     else returned-=v
   }else if(kind==='out'){
     v=A*h*t;out+=v;h-=v/A
   }else{
     v=-A*(H-h)*t;up-=v;h-=v/A
   }
   steps.push({kind,t,j,hc,hb,h,b:j<0?null:levels[j],v,rate,time,seconds,residual:volume()-begin+(j>=0?0:v)})
   if(i>=Math.floor(x))break
 }
 const after=volume()
 const phase=steps.at(-1)
 return {n,ratio,h,levels,initial,sent,returned,up,out,steps,phase,before,after,
   storage:after-before,residual:after-before+out-up,complete:x===total,avoided:x===total?base-up:null}
}
export function atStep(k,n=1,ratio=1,empty=0){
 return state({count:n,ratio,empty,progress:100*k/(2*n+2)})
}
export function match(t,linked=true){
 const share=linked?300*clamp(t)*(2-clamp(t)):0
 const out=linked?300*clamp(t-1):600*clamp(t)
 const up=linked?300*clamp(t-1):600*clamp(t-1)
 return {share,out,up,left:H-(share+out)/A,right:(share+up)/A}
}
// Incremental present benefit of basin 3 over basin 2 in fictitious accounting units.
export const value=(price,years=2)=>-60+Array.from({length:years},(_,k)=>(60*price-6)/(1.05**(k+1))).reduce((a,b)=>a+b,0)
export const curve=n=>100*(1-1/(1+n))*(.95-.05*Math.log(n))
export const samples=Array.from({length:30},(_,i)=>1+6*i/29)
export const matrix=Array.from({length:9},(_,j)=>j%3<Math.floor(j/3)?0:.95-.05*(j%3-Math.floor(j/3)))
export const mean=matrix.reduce((s,e)=>s+e,0)/9
export const heights=[9.8478986,2.24846583,2.50721574,3.76977425]
export const areas=[9.60026609,991.33794619,990.26594502,984.52797116,980.74370145,987.38177647]
// Left endpoint of each time interval for a first-order check of the changing rate.
export function integrate(m){
 let gap=4,moved=0
 for(let j=0;j<m;j++){
   const flow=K*Math.sqrt(Math.max(0,gap)),amount=flow*10/m
   gap-=amount*2/A
   moved+=amount
 }
 return moved
}
