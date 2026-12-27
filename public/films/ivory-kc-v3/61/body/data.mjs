import {stars,sky,groups,polar} from './data-sky.mjs'
export {stars,sky,groups,polar}
export const defaults=Object.freeze({k:2,cut:2,flux:1,single:0,focus:3})
export const clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t)),rad=Math.PI/180
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const scale=(a,t)=>a.map(x=>x*t),add=(a,b)=>a.map((x,i)=>x+b[i])
export const unit=a=>scale(a,1/Math.hypot(...a))
export const dir=(a,d)=>[Math.cos(a*rad)*Math.cos(d*rad),Math.sin(a*rad)*Math.cos(d*rad),Math.sin(d*rad)]
export const vector=row=>dir(row[1],row[2])
export const angle=(a,b)=>Math.acos(clamp(dot(a,b),-1,1))/rad
export const vec=stars.map(vector),bg=sky.map(vector),centers=groups.map(vector)
export function interp(a,b,t){
 const x=angle(a,b)*rad
 if(x<1e-9)return a
 return unit(add(scale(a,Math.sin((1-t)*x)),scale(b,Math.sin(t*x))))
}
export const polarVec=polar.map(vector)
export const extension=(t,arc)=>arc?interp(polarVec[0],polarVec[1],1+t):unit(add(scale(polarVec[1],1+t),scale(polarVec[0],-t)))
export const separation=centers.flatMap((a,i)=>centers.slice(i+1).map((b,j)=>[angle(a,b),i,i+j+1])).sort((a,b)=>a[0]-b[0])
export const dist=vec.map((a,i)=>vec.map((b,j)=>i===j?0:angle(a,b)))
const average=a=>a.reduce((s,v)=>s+v,0)/a.length
const fluxes=stars.map(s=>10**(-.4*s[3]))
const cache=new Map()
export function solve(params={}){
 const {cut,k,single,flux}={...defaults,...params}
 const key=[cut,k,single,flux].join('/')
 if(cache.has(key))return cache.get(key)
 const ids=stars.map((_,i)=>i).filter(i=>[stars[i][3]<=2.85,stars[i][3]<3,true][cut])
 const w=flux?fluxes:stars.map(()=>1)
 let branches=ids.map(i=>({ids:[i],h:0})),merges=[],cutNodes
 const compare=(l,r)=>{
   const a=l.ids.flatMap(i=>r.ids.map(j=>[dist[i][j],i,j])).sort((a,b)=>a[0]-b[0])
   return single?a[0]:a.at(-1)
 }
 while(branches.length>1){
   if(branches.length===k)cutNodes=[...branches]
   let best
   for(let i=0;i<branches.length;i++)for(let j=i+1;j<branches.length;j++){
     const a=branches[i],b=branches[j],[h,l,r]=compare(a,b)
     if(!best||best.h>h)best={a,b,h,l,r,ids:[...a.ids,...b.ids]}
   }
   branches=branches.filter(x=>x!==best.a&&x!==best.b)
   branches.push(best);merges.push(best)
 }
 cutNodes.sort((a,b)=>Math.min(...a.ids)-Math.min(...b.ids))
 const clusters=cutNodes.map(({ids})=>{
   const center=unit(ids.reduce((z,i)=>add(z,scale(vec[i],w[i])),[0,0,0]))
   const compactness=average(ids.map(i=>angle(vec[i],center)))
   const pairs=ids.flatMap((i,j)=>ids.slice(j+1).map(l=>[dist[i][l],i,l])).sort((a,b)=>a[0]-b[0])
   const tree=[],sets=ids.map(i=>[i])
   for(const edge of pairs){
     const a=sets.find(r=>r.includes(edge[1])),b=sets.find(r=>r.includes(edge[2]))
     if(a!==b){a.push(...b);sets.splice(sets.indexOf(b),1);tree.push(edge)}
   }
   return {ids,center,compactness,pairs,tree,diameter:pairs.at(-1)?.[0]||0,mst:tree.reduce((s,e)=>s+e[0],0)}
 })
 const detail=ids.map(i=>{
   const own=clusters.find(c=>c.ids.includes(i)),near=own.ids.filter(j=>j!==i)
   const a=near.length?average(near.map(j=>dist[i][j])):0
   const external=clusters.filter(c=>c!==own).map(c=>({ids:c.ids,d:average(c.ids.map(j=>dist[i][j]))})).sort((x,y)=>x.d-y.d)
   const b=external[0].d
   return {i,a,b,external,s:near.length?(b-a)/Math.max(a,b):0}
 })
 const score=detail.reduce((s,v)=>s+w[v.i]*v.s,0)/ids.reduce((s,i)=>s+w[i],0)
 const winner={ids,k,cut,single,flux,clusters,score,detail,merges,root:branches[0],order:branches[0].ids}
 cache.set(key,winner)
 return winner
}
