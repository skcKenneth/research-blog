// Original three-room replay. One illustrative day, not the benchmark average.
import {study} from './data-study.mjs'
export const levels=[.08,.36,.64,.92]
export const triples=levels.flatMap(a=>levels.flatMap(b=>levels.map(c=>[a,b,c])))
export const sum=v=>v[0]+v[1]+v[2]
export const schedule=Array.from({length:108},(_,k)=>study.blocks.map(rows=>rows.find(([a,b])=>a<=k&&k<b)?.[2]||0))
const attendance=schedule.map((_,k)=>study.blocks.map(rows=>rows.find(([a,b])=>a<=k&&k<b)?.[3]||0))
export const change=k=>k>=46&&k<53
export const limit=(k,reduced=1)=>reduced&&k>=39&&k<75?1.35:2.05
export const people=(k,move=1)=>attendance[k].map((n,j)=>n+(move&&change(k)?[13,-13,0][j]:0))
export const extra=(n,b)=>n>0?n+b:0
export const generation=n=>7.5*n
export const loss=(c,u)=>(.25+5.25*u)*(c-430)/12
export const update=(c,n,u)=>Math.max(430,c+generation(n)-loss(c,u))
export function request(i,c,row){
 return row.map((n,j)=>i===0?(n?.18+.0175*n:.08):Math.max(n?.26:.08,.08+.92*Math.min(1,Math.max(0,(c[j]-650)/500))))
}
export function scale(u,cap){
 if(sum(u)<=cap)return u.slice()
 return u.map(x=>.08+(x-.08)*(cap-.24)/(sum(u)-.24))
}
// Lexicographic enumeration and a single held triple throughout each forecast.
export function candidate(c,prev,k,u,buffer,detail=false){
 const h=Math.min(6,108-k),target=buffer===null?870:820
 const v=c.slice(),trace=[]
 let effort=0,switching=0,penalty=0
 for(let j=0;j<3;j++){
  effort+=4*h*u[j]**3
  switching+=2*(u[j]-prev[j])**2
 }
 for(let l=0;l<h;l++){
  for(let j=0;j<3;j++){
   const n=extra(schedule[k+l][j],buffer??0)
   v[j]=update(v[j],n,u[j])
   const weight=n>0?Math.max(n,8):.5
   penalty+=weight*(Math.max(0,v[j]-target)/250)**2
  }
  if(detail)trace.push(v.slice())
 }
 return {u,effort,switching,penalty,score:penalty+effort+switching,trace}
}
const cache=new Map()
export function run(policy=3,move=1,reduced=1,buffer=5){
 const key=[policy,move,reduced,policy===3?buffer:0].join('/')
 if(cache.has(key))return cache.get(key)
 const C=[study.initial.slice()],U=[],N=[],cap=[],exposed=[],weight=[]
 let peak=0,room=-1,when=-1,tally=0,count=0,energy=0,prev=[.08,.08,.08]
 for(let k=0;k<108;k++){
  const c=C[k],n=people(k,move),b=limit(k,reduced)
  cap.push(b);N.push(n)
  let u
  if(policy<2)u=scale(request(policy,c,schedule[k]),b)
  else{
   let best=Infinity
   for(const option of triples)if(sum(option)<=b+1e-10){
    const trial=candidate(c,prev,k,option,policy===2?null:buffer)
    if(trial.score<best){best=trial.score;u=option}
   }
  }
  U.push(u);prev=u
  const y=c.map((v,j)=>update(v,n[j],u[j]))
  C.push(y)
  for(let j=0;j<3;j++){
   energy+=.1*u[j]**3
   tally+=y[j]>1000?n[j]:0
   count+=n[j]
   if(y[j]>peak){peak=y[j];room=j;when=k+1}
  }
  exposed.push(tally);weight.push(count)
 }
 const result={C,U,N,cap,exposed,weight,tally,count,energy,peak,room,when,rate:tally/count}
 cache.set(key,result)
 return result
}
export function proposals(policy=3,k=48){
 const {C,U,cap}=run(policy)
 return triples.filter(u=>sum(u)<=cap[k]+1e-10)
  .map(u=>candidate(C[k],k===0?[.08,.08,.08]:U[k-1],k,u,policy===3?5:null,true))
  .sort((a,b)=>a.score-b.score)
}
