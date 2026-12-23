// Derived geometry for the teaching examples. Source masks never change.
import {camera, before, masks, throat, grid} from './data-story.mjs'
import {gaussianBlur} from './data-model.mjs'
export const sat=x=>Math.max(0,Math.min(1,x))
export const mix=(x,y,t)=>x+(y-x)*t
export const S=(x,a,b)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
export const V=(u,v,t)=>[mix(u[0],v[0],t),mix(u[1],v[1],t)]
export const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const turn=2*Math.PI
export const rotor=(a,r)=>[r*Math.cos(a),r*Math.sin(a)]
export const point=(p,a,r)=>{const [x,y]=rotor(a,r);return [x+p[0],y+p[1]]}
export const timeline=[0,8,20,32,44,55,63,72]
export const nested=[before,...masks.slice(1)]
export const plus=[throat(false),throat(true)]
export const demos=[camera(),...[3,8,12].map(resolution=>camera({resolution,boundaryNoise:0}))]
export const family=[demos[0].a,camera({fixture:7}).a,camera({fixture:8}).a]
export const perimeters=[
  ['####','####','####','####'],
  ['.#.#.','#####','#####','.#.#.','.#.#.']
].map(a=>grid(Uint8Array.from(a.join(''),c=>+(c==='#')),a.length))
export const spans=[[.08,.61],[.14,.21],[.25,.86],[.34,.50],[.44,.56],[.51,.92],[.56,.73],[.67,.96]]
export const gauges=[.28,.39,.45,.64,.78]
export function cell(i,n=13){return [i%n+.5,Math.floor(i/n)+.5]}
export function snap(g){
  const {n,mask}=g
  return range(n*n,i=>i).filter(i=>mask[i]).map(i=>cell(i,n))
}
const loopsCache=new WeakMap()
export function loops(g){
  if(loopsCache.has(g))return loopsCache.get(g)
  const {n,mask}=g,edges=[],joins=new Map(),out=[]
  function add(x,y,u,v,d){
    const e={a:[x,y],b:[u,v],d,seen:false}
    const k=x+(n+1)*y
    if(!joins.has(k))joins.set(k,[])
    joins.get(k).push(e);edges.push(e)
  }
  for(let i=0;i<mask.length;i++)if(mask[i]){
    const x=i%n,y=Math.floor(i/n)
    if(!mask[i-n])add(x,y,x+1,y,0)
    if(x===n-1||!mask[i+1])add(x+1,y,x+1,y+1,1)
    if(!mask[i+n])add(x+1,y+1,x,y+1,2)
    if(!x||!mask[i-1])add(x,y+1,x,y,3)
  }
  for(const root of edges)if(!root.seen){
    const p=[]
    let e=root
    while(!e.seen){
      e.seen=true;p.push(e.a)
      const s=joins.get(e.b[0]+(n+1)*e.b[1])
      // Turn right at a diagonal contact to preserve four-connected water.
      e=s.length===1?s[0]:s.find(c=>(c.d-e.d+4)%4===1)
    }
    p.push(p[0]);out.push(p)
  }
  loopsCache.set(g,out);return out
}
export function soften(src,num=3){
  let p=src.slice(0,-1)
  for(let j=0;j<num;j++)p=p.map((v,i)=>V(v,V(p[(i+p.length-1)%p.length],p[(i+1)%p.length],.5),.51))
  return p.concat([p[0]])
}
const groups=new WeakMap()
export function centres(g){
  if(groups.has(g))return groups.get(g)
  const {mask,n}=g,out=[],seen=new Set()
  for(let i=0;i<mask.length;i++)if(mask[i]&&!seen.has(i)){
    let u=0,v=0
    const queue=[i];seen.add(i)
    for(const j of queue){
      const [x,y]=cell(j,n);u+=x;v+=y
      for(const k of [j+n,j-n,...(x>.5?[j-1]:[]),...(x<n-1?[j+1]:[])])if(mask[k]&&!seen.has(k)){seen.add(k);queue.push(k)}
    }
    const avg=[u/queue.length,v/queue.length],dist=p=>(avg[0]-p[0])**2+(avg[1]-p[1])**2
    out.push({p:queue.map(j=>cell(j,n)).reduce((a,b)=>dist(a)<dist(b)?a:b),count:queue.length})
  }
  out.sort((a,b)=>b.count-a.count)
  groups.set(g,out);return out
}
// Average the same blurred pixels as the fixture. The demo has zero boundary noise here.
const blur=gaussianBlur(Float64Array.from(demos[0].a.mask),96,.8,.8,{wrap:false})
export function vote(n,x,y){
  let sum=0,k=96/n
  for(let j=0;j<k;j++)for(let i=0;i<k;i++)sum+=blur[(k*y+j)*96+k*x+i]
  return sum/k/k
}
export function disk(wide,x,y){
  const {g}=plus[+wide]
  let d=Infinity,ice
  for(let i=0;i<g.mask.length;i++)if(!g.mask[i]){
    const q=cell(i,15),r=Math.hypot(q[0]-x,q[1]-y)
    if(r<d){ice=q;d=r}
  }
  return {r:d,ice}
}
// An analytic double peak, separate from the fixed mask experiment.
const hump=(x,y)=>Math.exp(-((Math.min(Math.abs(x-2),Math.abs(x-10))/3.94)**2+((y-6)/4.15)**2))
export function score(x,y,blur=1,sample=1,noise=1){
  const axial=.25*(hump(x+1,y)+hump(x-1,y)+hump(x,y-1)+hump(x,y+1))
  const oblique=.25*(hump(x+.5,y+.5)+hump(x+.5,y-.5)+hump(x-.5,y+.5)+hump(x-.5,y-.5))
  return mix(mix(hump(x,y),axial,.65*blur),oblique,.7*sample)+.035*noise*Math.sin(x*35+y*57)
}
export const basic=range(169,i=>score(i%13,Math.floor(i/13)))
export const shifted=basic.map((v,i)=>Math.max(...range(169,j=>Math.abs(i%13-j%13)<=1&&Math.abs(Math.floor(i/13)-Math.floor(j/13))<=1?basic[j]:0)))
export const paired=[basic,shifted].map(f=>grid(Uint8Array.from(f,z=>+(z>=.5)),13))

// Synthetic 512² illustration. The trigger is the first BOTH-crossing rank,
// found on the illustration itself. It does not reproduce a held-out stack.
import {crossing} from './data-story.mjs'
export function rankField(n=512){
  const f=Float64Array.from({length:n*n},(_,i)=>{
    const x=(i%n+.5)/n,y=(Math.floor(i/n)+.5)/n
    const a=x-.56-.14*Math.sin(7*y-.9)-.026*Math.sin(36*y)
    const b=y-.53+.082*Math.sin(11*x)+.02*Math.cos(36*x)
    return .18-Math.min(Math.abs(a),Math.abs(b))+.068*Math.sin(19*x+13*y)+.059*Math.sin(23*y-14*x)+.037*Math.cos(21*x+25*y)+.019*Math.sin(79*x-45*y)+.009*Math.sin(77*x+104*y)+.007*Math.cos(139*x+99*y)
  })
  const order=f.slice().sort().reverse()
  const at=k=>Uint8Array.from(f,x=>+(x>=order[k-1]))
  const mask=k=>{const m=at(k);return {mask:m,n,lr:crossing(m,n,false),tb:crossing(m,n,true)}}
  let l=0,r=n*n
  while(r>l+1){
    const k=(r+l)>>1,m=mask(k)
    if(m.lr.length&&m.tb.length)r=k
    else l=k
  }
  const g=mask(r),prev=mask(l)
  const cache=new Map()
  function step(k){
    const i=Math.round(sat(k)*92)
    if(!cache.has(i)){
      const count=Math.max(1,Math.round(i*r/92)),a=at(count),runs=[]
      for(let j=0;j<a.length;){
        if(!a[j]){j++;continue}
        const m=j
        do{j++}while(j%n&&a[j])
        runs.push([m%n,Math.floor(m/n),j-m])
      }
      cache.set(i,{n,runs,count})
    }
    return cache.get(i)
  }
  return {step,rank:r,prev,g}
}
