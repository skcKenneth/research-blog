import {scales,budgets,graphs,samples,summary} from './data-audit.mjs'
export {scales,budgets,graphs,samples,summary}
export const det=q=>.1*(q-2)*(q-5)
export const trace=q=>-.2-1.1*q
export const growth=q=>(trace(q)+Math.sqrt(Math.max(0,trace(q)**2-4*det(q))))/2
export const inBand=q=>q>2+1e-9&&q<5-1e-9
export const interval=(s,e)=>e>=0&&e<1?[Math.max(0,s/(1+e)),s/(1-e)]:null
export const inside=([a,b])=>a>2+1e-9&&b<5-1e-9
export const outside=([a,b])=>b<=2-1e-9||a>=5+1e-9
export function certify(s,e){
  if(!(e>=0&&e<1)||!s.length)return '?'
  const bins=s.map(x=>interval(x,e))
  return bins.some(inside)?'yes':bins.every(outside)?'no':'?'
}

// Matrix exponential for a real 2 x 2 block. Handles oscillatory, real
// and repeated roots, and maps zero time to the actual initial state.
export function evolve(q,t,u=.055,v=.015){
  const h=trace(q)/2,d2=h*h-det(q),d=Math.sqrt(Math.abs(d2)),z=d*t
  const c=d2>=0?Math.cosh(z):Math.cos(z)
  const s=d<1e-9?t:(d2>0?Math.sinh(z):Math.sin(z))/d
  const f=Math.exp(h*t)
  return [f*(c*u+s*((.8-.1*q-h)*u+v)),f*(c*v+s*(-1.8*u+(-1-q-h)*v))]
}
export const commonMode=q=>[1,growth(q)-.8+.1*q]

// A triangle with common edge weight w. The third edge closes the path.
// rho is the *ordered spectral* split. For this triangle only, the
// original Laplacian on the nonconstant subspace is a scalar matrix.
export function triangle(w=.6,counts=[1,1,0]){
  const k=counts.reduce((a,b)=>a+b,0)
  const weights=counts.map(n=>n*3*w/k)
  const [a,b,c]=weights
  const split=Math.hypot(a-b,b-c,c-a)/Math.sqrt(2)
  const x=3*w,q=[x,x],s=[Math.max(0,x-split),x+split]
  const e=Math.round(split/x*1e12)/1e12
  return {q,s,e,weights,cert:certify(s,e),bins:s.map(z=>interval(z,e))}
}
export function energy(xs,weights){
  return weights.reduce((v,w,i)=>v+w*(xs[i]-xs[(i+1)%3])**2,0)
}
// Circle of mean-zero profiles in an orthonormal basis of the two modes.
export function profile(angle){
  const a=Math.cos(angle)/Math.sqrt(2),b=Math.sin(angle)/Math.sqrt(6)
  return [a-b,2*b,-a-b]
}

export const defaults={method:0,draws:110,instance:0,scale:.12,view:1}
export function group(method,k){return summary.find(r=>r[0]===method&&r[1]===k)}
export function baseCases(method,k){return samples.filter(r=>r[1]===method&&r[2]===k)}
const labels={
  yes:['證實有失穩','Instability certified'],
  no:['排除嚴格失穩','No growing mode'],
  '?':['未能判定','Inconclusive']
}
export const verdict=(x,i)=>x?[ '有失穩','Growing mode' ][i]:['無嚴格失穩','No growing mode'][i]
export const outcome=(s,i)=>labels[s][i]
const cache=new Map()
export function inspect(params={}){
  const v={...defaults,...params}
  const {method,draws,instance,scale,view}=v
  const id=[method,draws,instance,scale,view].join('|')
  if(cache.has(id))return cache.get(id)
  const j=Math.floor(instance/6),g=graphs[j]
  const row=samples.find(x=>x[0]===j&&x[1]===method&&x[2]===draws&&x[3]===instance%6)
  if(!row||!scales.includes(scale)||![0,1].includes(view))throw Error('outside recorded design')
  const e=row[4],s=row[6].map(z=>z*scale),q=g.q.map(z=>z*scale)
  const bins=s.map(z=>interval(z,e))
  const hit=q.some(inBand),alarm=s.some(inBand),cert=certify(s,e)
  const dist=x=>Math.min(Math.abs(x-2),Math.abs(x-5))
  // Pick a proof witness when possible. For a changed verdict, show
  // the first rank whose band membership changed. No fabricated modes.
  let rank=cert==='yes'?bins.findIndex(inside):s.findIndex((x,i)=>inBand(q[i])!==inBand(x))
  if(rank<0)rank=s.reduce((i,x,j)=>dist(x)<dist(s[i])?j:i,0)
  const counts=Array.from(row[5],ch=>parseInt(ch,36))
  const kept=counts.filter(Boolean).length
  const edges=g.edges.map(([a,b,w,p],i)=>[a,b,w*scale*(view?counts[i]/(draws*(method?1/g.edges.length:p)):1)])
  const result={v,graph:g,edges,kept,e,q,s,rank,bins,hit,alarm,cert,counts,
                group:group(method,draws),code:row[7][scales.indexOf(scale)]}
  if(cache.size>=48)cache.delete(cache.keys().next().value)
  cache.set(id,result)
  return result
}
export const lab={
 chapter:3,
 title:['少了邊，警報會改變嗎？','Can fewer edges change the alarm?'],
 intro:[
  '先切換原圖與抽樣圖，對照原圖一行的圓點與抽樣一行的方點。把尺度從 0.12 改為 0.08，再試 700 次與 0.20。比較兩圖判斷及證書。數據按原研究種子重算，沒有重新抽樣。',
  'Switch graph views and compare the circled point in the source row with the square in the sampled row. Change scale from 0.12 to 0.08, then try 700 draws at 0.20. Compare both verdicts with the certificate. These cases were reconstructed from the fixed seeds.'
 ],
 controls:[
  {key:'view',label:['網絡','Graph'],value:1,options:[[0,'原圖','Original'],[1,'抽樣圖','Sampled']]},
  {key:'method',label:['抽樣方法','Sampler'],value:0,options:[[0,'有效電阻','Resistance'],[1,'均勻','Uniform']]},
  {key:'draws',label:['抽樣次數','Draws'],value:110,options:budgets.map(k=>[k,String(k),String(k)])},
  {key:'scale',label:['權重尺度','Weight scale'],value:.12,options:scales.map(x=>[x,x.toFixed(2),x.toFixed(2)])},
  {key:'instance',label:['圖種子與重複編號','Graph seed and replicate'],value:0,
    options:graphs.flatMap(({seed},i)=>Array.from({length:6},(_,j)=>[6*i+j,'圖 '+seed+' · 重複 '+j,'Graph '+seed+' · rep '+j]))}
 ],
 readout(params){
   const {q,s,rank:r,e,bins,hit,alarm,cert,group:a,graph,kept}=inspect(params)
   const range=bins[r]?'['+bins[r].map(x=>x.toFixed(3)).join(', ')+']':'—'
   return [0,1].map(i=>{
     const key='  q = '+q[r].toFixed(3)+' · s = '+s[r].toFixed(3)+' · ε = '+e.toFixed(3)+' · I = '+range
     const title=i?'Original / sampled':'原圖／抽樣圖'
     return title+'  '+verdict(hit,i)+' / '+verdict(alarm,i)+' · '+outcome(cert,i)+
       (i?' · retained edges ':' · 保留邊數 ')+kept+'/'+graph.edges.length+' · '+(i?'rank ':'排位 ')+(r+1)+key+
       (i?' | All 180 evaluations · disagreements ':' | 同方法與預算的 180 次評估 · 不一致 ')+a[4]+
       (i?' · conclusive ':' · 證書有結論 ')+a[5]
   })
 }
}
