// Synthetic teaching graph. Node numbers in captions start at one.
// Recreate the linked lab's deterministic rank patterns and signed gap.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const ids=Array.from({length:18},(_,i)=>i)
export const links=ids.flatMap(i=>[1,2].map(d=>[i,i-i%6+(i+d)%6])).concat([[2,6],[4,11],[8,12],[10,17]])
export const local=ids.map(i=>links.filter(p=>p.includes(i)).map(([a,b])=>a===i?b:a).sort((a,b)=>a-b))
export const baseline=ids.map(i=>10+.22*Math.sin(1.9*i))
export const direct=2
export const defaults={coverage:35,spillover:3,seed:4}
export const count=coverage=>Math.round(.18*coverage)
export function assignment(coverage,seed){
 const rank=ids.map(i=>Math.sin(1.71*((i+1)*(seed+2))))
 const selected=ids.slice().sort((i,j)=>rank[j]-rank[i]).slice(0,count(coverage))
 return ids.map(i=>+selected.includes(i))
}
export const mean=a=>a.reduce((n,v)=>n+v,0)/a.length
export function model(z,gamma=3){
 const hits=local.map(ns=>ns.reduce((a,j)=>a+z[j],0))
 const E=hits.map((k,i)=>k/local[i].length)
 const Y=ids.map(i=>baseline[i]+direct*z[i]+gamma*E[i])
 const groups=[0,1].map(v=>ids.filter(i=>z[i]===v))
 const fields=groups.map(ns=>{
   if(!ns.length)return null
   const avg=M=>mean(ns.map(i=>M[i]))
   return {n:ns.length,b:avg(baseline),e:avg(E),y:avg(Y)}
 })
 let gap=null,delta=null,off=null
 if(fields.every(Boolean)){
  gap=fields[1].y-fields[0].y
  delta=fields[1].e-fields[0].e
  off=fields[1].b-fields[0].b
 }
 return {z,gamma,hits,E,Y,groups,fields,gap,delta,off,direct,policy:direct+gamma}
}
export function inspect(p={}){
 const {coverage,spillover,seed}={...defaults,...p}
 if(!Number.isInteger(coverage)||coverage<15||coverage>80||coverage%5||!Number.isInteger(seed)||seed<1||seed>12||!Number.isInteger(spillover*4)||spillover<0||spillover>6)throw new RangeError('Unsupported teaching setting')
 return model(assignment(coverage,seed),spillover)
}
export const offsets=[0,12,26,34,47,53,59]
export const A=inspect(), B=inspect({seed:9}), C=inspect({coverage:40,spillover:6})
export function change(m,i,value){
 const z=m.z.slice()
 z[i]=value
 return model(z,m.gamma)
}
export const own=change(A,0,1), extra=change(A,2,1), off=model(ids.map(()=>0)), all=model(ids.map(()=>1))
// Additional analytic illustration. Each entry is a joint count for node 1.
export function choose(n,k){
 if(k<0||k>n)return 0
 let x=1
 for(let i=1;i<=k;i++)x=x*(n+1-i)/i
 return x
}
export const total=choose(18,6)
export const ways=[0,1].map(z=>[0,1,2,3,4].map(k=>choose(4,k)*choose(13,6-k-z)))
export const whole=[[2,0,0,0,0],[0,0,0,0,1]]
