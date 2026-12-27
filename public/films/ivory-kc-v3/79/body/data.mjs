// Shipboard capacity expires on departure. Record the queue *after* boarding.
export const visits=[18884882,16043768],probabilities=[.4,.3,.2,.1]
export const arrivals=[[6,4,2,0],[3,3,3,3],[0,2,4,6],[6,0,6,0]]
export const seats=[[3,3,3,3],[4,3,3,2],[4,4,3,1],[5,4,2,1],[1,3,4,4]]
export const pairs=[[5,3],[3,2],[3,4],[6,4]] // sign first, ordinary service second
export const sample=[0,2,0,1,3,1,2,0,0,0]
export const sum=a=>a.reduce((x,y)=>x+y,0)
export function manifest(pattern,mode){
 const a=arrivals[pattern],s=seats[mode],rows=[]
 let A=0,B=0
 for(let i=0;i<4;i++){
  A+=a[i]
  const before=A-B,taken=Math.min(before,s[i])
  B+=taken
  rows.push({before,taken,A,B,a:a[i],s:s[i],q:A-B})
 }
 const left=A-B,peak=Math.max(...rows.map(r=>r.q))
 // Only the three intervals *between* sailings are observed.
 const missed=sum(rows.slice(0,3).map(r=>r.q))
 return {rows,boarded:B,left,peak,missed,largest:Math.max(...s),total:left?null:missed}
}
export const trials=seats.slice(0,4).map((_,i)=>manifest(0,i))
export const efficient=(a,cap=Infinity)=>a.map((x,i)=>x.total!==null&&x.largest<=cap&&!a.some(y=>y.total!==null&&y.largest<=x.largest&&y.total<=x.total&&(y.total<x.total||y.largest<x.largest)))
