import {archive} from './data-series.mjs'
export const names=[['基準','Baseline'],['集約','Intensive'],['保育','Conservation'],['優化','Optimized']]
export const starts=[500,300,800,600]
export const groups=[['類蜜蜂型','Honeybee-like'],['專食型','Specialist'],['廣食型','Generalist']]
export const codes=['H','S','G']
export const weights=[.8,1,.3]
export const price=d=>d*Math.sqrt(d)/100
export const bonus=w=>Math.min(1,.16*w)
export const amount=(marks)=>Math.round(marks.reduce((s,[x,y,i])=>s+(x*x+y*y<25?weights[i]:0),0)*10)/10
export const total=a=>a.reduce((s,v)=>s+v,0)
export const all=archive.map(records=>{
 let sum=0
 return records.map(([h,s,g,y],k)=>{
  sum+=y
  const counts=[h,s,g],n=h+s+g,p=counts.map(v=>n?v/n:0)
  const b=[0,p[0],n?(h+s)/n:0,n?1:0]
  return {t:k+1,counts,n,rich:counts.filter(c=>c>0).length,p,b,y:y/100,sum:sum/100,d:n?1-total(p.map(x=>x*x)):null}
 })
})
export const integer=x=>String(x).replace(/\B(?=(\d{3})+(?!\d))/g,',')
export const pct=x=>x==null?'—':(100*x).toFixed(2)+'%'
export function pick(row,x) {
 if(!row.n)return -1
 return x<row.b[1]?0:x<row.b[2]?1:2
}
export const defaults={run:2,step:44,a:18.5,b:63}
export function sample({run,step,a,b}) {
 const row=all[run][step-1]
 const i=pick(row,a/100),j=pick(row,b/100)
 return {run,row,i,j,match:row.n?i===j:null}
}
