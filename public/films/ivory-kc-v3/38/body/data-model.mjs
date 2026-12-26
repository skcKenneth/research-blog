// Abstract phase geometry and readings from reviewed public figures.
// The replay interpolates only between displayed SVG vertices.
import {display as d} from './data-public.mjs'
export const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const unit=x=>Math.max(0,Math.min(1,x))
export const mix=(x,y,t)=>x+(y-x)*t
export const bound=240,trials=20,sizes=d.rates,means=d.means,hits=d.hits
export const missing=trials-hits.at(-1)
export const total=means.at(-1)*trials,complete=total-missing*bound,only=complete/hits.at(-1)
export const paths=d.paths,tiles=d.tiles
export const fixed=x=>3/(1+x*x)
export const drift=([u,v])=>[fixed(v)-u,fixed(u)-v]
let s=1.2
for(let j=0;j<7;j++)s-=(s**3+s-3)/(3*s*s+1)
export const saddle=s,hi=(3+Math.sqrt(5))/2,lo=1/hi
export const stable=[[hi,lo],[lo,hi]],rest=[stable[0],[s,s],stable[1]]
export const ratio=([u,v])=>u+v?(u-v)/(u+v):null
export const side=([u,v],last=0)=>u-v>.5?1:v-u>.5?-1:last
export const published=d.traces.map(([n,t])=>n)
export const traces=Object.fromEntries(d.traces.map(([n,t])=>[n,t.map(([j,m])=>[j/4,m])]))
export const guide=(size,h)=>traces[size].find(([t,m])=>m<=h)
export const sampleAt=(size,t)=>{
 const p=traces[size]
 let l=0,r=p.length-1
 while(l+1<r){
   const k=(l+r)>>1
   if(p[k][0]<=t)l=k
   else r=k
 }
 const [a,x]=p[l],[b,y]=p[r]
 return mix(x,y,unit((t-a)/(b-a)))
}
export const read=({size,sample,level})=>{
 const first=guide(size,level),m=sampleAt(size,sample)
 const end=Math.min(220,Math.max(10,1.14*Math.max(first[0],sample)))
 return {first,end,m}
}
// Illustrative lattice paths. Explicit integer coordinates keep each
// change to one unit and separate the threshold from the normalized ratio.
export const sketch=[[8,1],[8,2],[7,2],[6,2],[6,1],[7,1],[7,2],[8,2],[7,2],[7,1]]
export const pass=[[8,1],[7,1],[7,2],[6,2],[5,2],[5,3],[4,3],[4,4],[3,4],[3,3],[3,4],[2,4],[2,3],[3,3],[4,3],[4,2]]
export const arrival=pass.findIndex(p=>side(p.map(k=>k/3))===-1)
