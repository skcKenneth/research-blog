// Rulers on the public piecewise linear drawings. No model fitting or solver runs.
import {curves,phase,scaling,maps} from './data-public.mjs'
export {curves,phase,scaling,maps}
export const mix=(a,b,u)=>a+u*(b-a),unit=a=>Math.min(1,Math.max(0,a))
export const eps=Array.from({length:9},(_,i)=>.002*300**(i/8))
export const sig=Array.from({length:9},(_,i)=>.05*400**(i/8))
export const coord=(path,x,j=0)=>{
 if(x<=path[0][j])return path[0][1-j]
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i]
  if(x<=b[j])return mix(a[1-j],b[1-j],(x-a[j])/(b[j]-a[j]))
 }
 return path.at(-1)[1-j]
}
export const gap=(pair,x)=>Math.abs(coord(pair[1],x)-coord(pair[0],x))
// Each difference is affine on the merged partition. Its maximum absolute value occurs at a vertex.
export const peaks=curves.map(pair=>pair.flat().reduce((m,[x])=>{
 const v=gap(pair,x)
 return v>m.gap?{gap:v,time:x}:m
},{time:0,gap:0}))
export const measure=(id,h)=>{
 const [full,reduced]=curves[id].map(p=>coord(p,h,1))
 return {full,reduced,h,shift:Math.abs(full-reduced)/full,peak:peaks[id]}
}
export const relation=s=>2*s/(1+2*s)
export const budget=([s,c])=>[s,.15*c,Math.max(0,1-s-.15*c)]
export const phaseAt=u=>{
 const x=unit(u)*(phase.length-1),i=Math.min(phase.length-2,Math.floor(x))
 return phase[i].map((v,k)=>mix(v,phase[i+1][k],x-i))
}
export const display=v=>v<.0001?'< 0.01':(100*v).toFixed(v<.01?2:1)
export const defaults={pair:1,level:50,limit:5}
export function bounds(p){
 const int=(k,lo,hi)=>Number.isFinite(+p[k])?Math.max(lo,Math.min(hi,Math.round(+p[k]))):defaults[k]
 return {pair:int('pair',0,2),level:int('level',10,90),limit:int('limit',1,45)}
}
export function verdict(p){
 const {pair,level,limit}=bounds(p),reading=measure(pair,.01*level)
 return {...reading,pair,level,limit,heightOK:100*reading.peak.gap<=limit,timeOK:100*reading.shift<=limit}
}
