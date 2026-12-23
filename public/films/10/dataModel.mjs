import {study} from './dataStudy.mjs'

export const designs=study.designs
export const noise=.65
export const avg=values=>values.reduce((sum,x)=>sum+x,0)/values.length
export const pairs=[[0,1],[0,2],[1,2]]

// Cubic Hermite interpolation of the dense DOP853 samples. The integer times
// used in the experiment lie exactly on stored knots. Motion between samples
// is for presentation only and never extends the observation vector.
export function state(design,m,t){
  const [x,v]=study.traces[design][m],p=(t-10)*8,i=Math.min(63,Math.max(0,Math.floor(p)))
  const u=Math.min(1,Math.max(0,p-i)),a=x[i],b=x[i+1],d=v[i]/8,e=v[i+1]/8
  const h=3*(b-a)-2*d-e,k=2*(a-b)+d+e
  return {x:a+u*(d+u*(h+u*k)),v:8*(d+u*(2*h+3*u*k))}
}
export function sample(design,t){
  const rows=[0,1,2].map(j=>state(design,j,t))
  const gaps=pairs.map(([a,b])=>Math.abs(rows[a].x-rows[b].x))
  return {rows,gaps,span:Math.max(...gaps)}
}
export function drive(design,t){
  const [A,w]=designs[design]
  return A*Math.sin(w*t)
}
export function mechanisms(design,t){
  return [0,1,2].map(j=>{
    const [mu,beta]=study.first[j],{x,v}=state(design,j,t)
    return j===0?mu*(1-x*x)*v:j===1?mu*(1-v*v)*v:-beta*x**3
  })
}
export function measures(design,m){
  const series=Array.from({length:9},(_,i)=>state(design,m,10+i))
  const x=series.map(z=>z.x),mean=avg(x)
  return [x[8],mean,Math.sqrt(avg(x.map(a=>(a-mean)**2))),.35*series[8].v]
}
export function analyse(design){
  const rows=study.library[design],ratio=[],pw=pairs.map(()=>[])
  for(let feature=0;feature<4;feature++){
    const groups=rows.map(model=>model.map(a=>a[feature]))
    const means=groups.map(avg),centre=avg(means)
    const within=groups.map((z,i)=>avg(z.map(a=>(a-means[i])**2)))
    const between=avg(means.map(m=>(m-centre)**2))
    ratio.push(between/(noise**2+avg(within)))
    pairs.forEach(([a,b],i)=>pw[i].push((means[a]-means[b])**2/(noise**2+.5*(within[a]+within[b]))))
  }
  const across=avg(ratio),comparisons=pw.map(avg)
  const floor=Math.min(...comparisons)
  return {ratio,comparisons,across,floor,score:.72*across+.28*floor}
}
export const scores=designs.map((_,d)=>analyse(d))
export const brier=(p,j)=>p.reduce((a,x,i)=>a+(x-Number(i===j))**2,0)
