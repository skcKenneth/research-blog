// Episode 42. Public figure tallies and the signs in the article's prefix diagnostic.
// No sequence inputs or reconstruction routines. Counts were audited offline.
export const lengths=[100,250,500,1000,2000,5000]
export const names=['p','JC69','K80','log-det']
export const tallies=[
 [[88,88,100,114,119,120],[103,113,116,120,120,120],[102,111,116,120,120,120],[100,110,116,120,120,120]],
 [[19,3,0,0,0,0],[35,11,5,2,0,0],[32,11,2,1,0,0],[72,94,114,117,120,120]]
]
export const total=120,corner=[14,40],bootstrap=[null,250,250,250]
export const prefixSigns=Array.from({length:45},(_,i)=>i<20?1:-1)
export const defaults={scenario:1,size:5,method:1}
const check=(v,m,d)=>Number.isFinite(+v)?Math.max(0,Math.min(m,Math.round(+v))):d
export function read(p={}){
 const {scenario:a,size:b,method:c}=defaults
 const scenario=check(p.scenario,1,a),size=check(p.size,5,b),method=check(p.method,3,c)
 const series=tallies[scenario][method],hits=series[size]
 return {scenario,size,method,length:lengths[size],hits,misses:total-hits,series,
   matched:tallies[1-scenario][method][size],wrong:!!(scenario&&size===5&&method!==3)}
}
// Drawing coordinates give a symbolic additive tree. No fitted distances.
export const pairs=[[0,1,2,3],[0,2,1,3],[0,3,1,2]]
export const tips=[[-306,-174],[-190,119],[306,-174],[190,119]],nodes=[[-90,0],[90,0]]
export const edgeOf=i=>i>>1
export const measures=tips.map(([x,y],i)=>Math.hypot(x-nodes[edgeOf(i)][0],y))
export const bridge=nodes[1][0]-nodes[0][0]
export const spans=pairs.map(([a,b,c,d])=>[measures[a],measures[b],measures[c],measures[d],...((a>>1)!==(b>>1)?[bridge,bridge]:[])])
export const sum=spans.map(xs=>xs.reduce((x,y)=>x+y,0))
