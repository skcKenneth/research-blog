// Synthetic data only. The drawing never requires a network or simulator.
import {sample} from './data-archive.mjs'
export {sample}
export const unit=x=>Math.max(0,Math.min(1,x))
export const mix=(a,b,t)=>a+(b-a)*t
export const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const at=(v,x)=>{
  const n=v.length-1,a=Math.max(0,Math.min(x,n)),j=Math.min(n-1,Math.floor(a))
  return mix(v[j],v[j+1],a-j)
}
export const initial=[8,5,6,4,7,5],population=[1000,900,1100,950,1050,1000]
export const sum=v=>v.reduce((a,b)=>a+b,0)
export const split=k=>[8+k,5-k,...initial.slice(2)]
// Intersect [6,10] × [3,7] with a ≤ x+y ≤ b. Region 3 stays exactly
// at six for this illustrative slice of the allowed initial states.
const crop=(v,s,keep)=>{
 const z=[]
 for(const [j,u] of v.entries()){
   const w=v[(j+1)%v.length],p=sum(u),q=sum(w)
   const ok=keep(p,s),other=keep(q,s)
   if(ok)z.push(u)
   if(ok!==other)z.push(u.map((a,k)=>mix(a,w[k],(s-p)/(q-p))))
 }
 return z
}
export function section(shift=0,report=19,error=0){
 const [x,y]=split(shift),a=report-error-6,b=report+error-6
 const lx=Math.max(6,a-7),hx=Math.min(10,b-3)
 const ly=Math.max(3,a-10),hy=Math.min(7,b-6)
 const empty=lx>hx||ly>hy
 const retained=!empty&&x+y>=a&&x+y<=b
 const square=[[6,3],[10,3],[10,7],[6,7]]
 const band=crop(crop(square,a,(u,v)=>u>=v),b,(u,v)=>u<=v)
 const box=empty?[]:[[lx,ly],[hx,ly],[hx,hy],[lx,hy]]
 const central=t=>t>=9&&t<=17?[[Math.max(6,t-7),Math.min(7,t-6)],[Math.min(10,t-3),Math.max(3,t-10)]]:[]
 return {x,y,a,b,lx,hx,ly,hy,empty,retained,band,box,square,edges:[central(a),central(b)],report,error}
}
// A balanced, deterministic 10 × 10 × 5 toy cloud, not the study's
// actual EnKF members. The scalar update uses bound one.
const toy=seq(500,j=>{
 const a=6.2+.4*(j%10),b=3.2+.4*(Math.floor(j/10)%10),c=4.4+.8*Math.floor(j/100)
 return {x:a+b+c,y:a,e:(j*173%500+.5)/250-1}
})
const cov=sum(toy.map(({x,y})=>(x-19)*(y-8)))/499
const variance=sum(toy.map(({x})=>(x-19)**2))/499
export const gain=cov/(variance+1/3)
export const cloud=toy.map(({x,y,e})=>({x,y,e,adjust:gain*(21+e-x)}))
export const ranks=cloud.map(c=>c.y+c.adjust).sort((a,b)=>a-b)
export const quantile=p=>at(ranks,499*p)
export const slices=[
 [sample.set.width,sample.enkf.width],...sample.widths,[sample.without,null]
]
// One-dimensional, local diagnostic using initial limits and bound one.
export const clipOne=(y,lo=6,hi=10)=>[Math.max(lo,y-1),Math.min(hi,y+1)]
