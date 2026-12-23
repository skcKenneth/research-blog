import {study} from './data-study.mjs'
export const words=study.words
export const reel=[words[0].concat(words[0]),words[1],words[2]]
export const seed=[.5001,.51,.49,.7,.2,.95,.05]
export const defaults={policy:1,slot:8,delay:1,beta:4,start:1}
export const clamp=x=>Math.max(0,Math.min(1,x))
export const mix=(a,b,x)=>a+(b-a)*x
export const step=(v,a=0,b=1)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)}
export const mean=z=>(z[0]+z[1]+z[2]+z[3])/4
export const response=(x,b=4)=>1/(1+Math.exp(b*(2*x-1)))
export function next(z,g,beta=4){
  const h=z.length===4?mean(z):z.at(-1)
  const w=z.slice()
  w[g-1]=response(h,beta)
  if(z.length>4)w[4]=mean(z)
  if(z.length===6)w[5]=z[4]
  return w
}
export function gaps(word,group){
  const seen=word.flatMap((v,i)=>v===group?[i]:[])
  return seen.map((v,i)=>(seen[i+1]??seen[0]+word.length)-v)
}
export const longest=w=>Math.max(...[1,2,3,4].flatMap(g=>gaps(w,g)))
const cache=new Map()
// Only integer slots are model states. Plot interpolation never enters the recurrence.
export function simulate(policy,delay=1,beta=4,start=1,until=400){
  const key=[policy,delay,beta,start].join('/')
  let out=cache.get(key)
  if(!out){
    if(cache.size>=20)cache.delete(cache.keys().next().value)
    const z=Array(4+delay).fill(seed[start])
    out={x:[seed[start]],z:[z],word:words[policy]};cache.set(key,out)
  }
  while(out.x.length<=until){
    const k=out.x.length-1,z=next(out.z[k],out.word[k%out.word.length],beta)
    out.x.push(mean(z));out.z.push(z)
  }
  return out
}
export function inspect(params){
  const {policy,slot:k,delay,beta,start}=params
  const {x,z,word}=simulate(policy,delay,beta,start,Math.max(k+1,400))
  return {x,z:z[k],k,group:word[k%word.length],mean:x[k],seen:delay?z[k].at(-1):x[k],
    after:x[k+1],gap:longest(word),policy}
}
// Homotopy ending in the exact Cayley transformation. The pole is excluded.
export function cayley([x,y],t=1){
  const a=1+t*x,b=t*y,d=a*a+b*b
  return d<1e-16?null:[((x-t)*a+y*b)/d,(y*a-(x-t)*b)/d]
}
