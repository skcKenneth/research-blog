// Original geometry, separate from the saved samples in data-archive.mjs.
import {samples} from './data-archive.mjs'
export {samples}
export const avg=(a,b)=>samples[0].slice(a,b).reduce((s,v)=>s+v,0)/(b-a)
export const centroid=[326,339],R=258,H=1.5*R,unit=H/120
const pi=Math.PI
export const axes=[0,1,2].map(i=>[-Math.sin(2*pi*i/3),-Math.cos(2*pi*i/3)])
export const vertices=axes.map(([x,y])=>[centroid[0]+R*x,centroid[1]+R*y])
export const reference=k=>[0,1,2].map(i=>40+20*Math.cos(k*pi/2-i*2*pi/3))
export const project=v=>[0,1].map(j=>v.reduce((s,a,i)=>s+vertices[i][j]*a/120,0))
export const foot=(v,i)=>project(v).map((a,j)=>a-unit*v[i]*axes[i][j])
export const delta=(k,mode=0)=>mode===1?8:k%2===1?0:24*(-.5)**(k/2)
export const displace=(v,d)=>[v[0]+d,v[1]-d/2,v[2]-d/2]
export const changed=(k,m=0)=>displace(reference(k),delta(k,m))
export const distance=(k,m=0)=>Math.abs(delta(k,m))
export const defaults={limit:5,check:4,mode:0}
// For 2 <= limit <= 12 the last miss for the decaying series lies at or
// before check 6. The constant series either passes at 0 or never passes.
export function stats(limit,mode=0){
 if(mode===1)return {first:8<limit?0:null,sustained:8<limit?0:null,peak:8}
 let k=0
 while(distance(k)>=limit)k+=2
 return {first:1,sustained:k-1,peak:24}
}

