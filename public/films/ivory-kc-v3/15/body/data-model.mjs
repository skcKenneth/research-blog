import {records,audit} from './data-cases.mjs'
export {audit}
export const contrasts=[1,10,100,1000],periods=[1,2,4,8,16,32]
export const methods=['harmonic','early_fit','arithmetic']
export const names=[['調和','Harmonic'],['早期擬合','Early fit'],['算術','Arithmetic']]
export const labels={adequate:['達標','Adequate'],grey:['灰區','Grey'],breakdown:['失準','Breakdown'],control:['對照','Control']}
export const clamp=(a,b=0,c=1)=>Math.max(b,Math.min(c,a))
export const harmonic=k=>2/(k+1)
export const arithmetic=k=>(1+1/k)/2
export const defaults=Object.freeze({contrast:1000,periods:1,method:0,tau:.212})
const lerp=(a,b,t)=>a+(b-a)*t
// Unit-length, unit initial concentration slab. Both boundaries are sinks.
export function series(t,r){
  if(t<=0)return 0
  let sum=0
  const p=Math.PI**2*t*r
  for(let n=1;n<1024;n+=2){
    const term=Math.exp(-n*n*p)/(n*n)
    sum+=term
    if(term<1e-20)break
  }
  return 1-(8/Math.PI**2)*sum
}
const modelCurves=new Map(),trials=new Map()
function analytic(r){
  if(!modelCurves.has(r))modelCurves.set(r,Array.from({length:601},(_,i)=>series(i/1000,r)))
  return modelCurves.get(r)
}
export function value(y,t){
  const q=clamp(t*1000,0,600),i=Math.min(599,Math.floor(q))
  return lerp(y[i],y[i+1],q-i)
}
export function crossing(y,v){
  const k=y.findIndex(z=>z>=v)
  if(k<0)return null
  if(k===0)return 0
  return (k-1+(v-y[k-1])/(y[k]-y[k-1]))/1000
}
export function classify(k,err){
  if(k===1)return 'control'
  if(err.every(e=>e<=.02))return 'adequate'
  if(err.some(e=>e>=.05))return 'breakdown'
  return 'grey'
}
export function trial(k,n,method=0){
  const id=k+'_'+n,tag=id+'_'+method
  if(trials.has(tag))return trials.get(tag)
  const item=records[id],F=item.release.map(v=>v/1e8)
  const ratio=[1,item.fitRatio,arithmetic(k)/harmonic(k)][method]
  const M=analytic(ratio)
  const gap=M.map((v,i)=>Math.abs(v-F[i]))
  const widest=Math.max(...gap),peak=gap.indexOf(widest)
  const e=[.5,.9].map(q=>crossing(F,q)),pred=[.5,.9].map(q=>crossing(M,q))
  const err=[widest,...e.map((v,i)=>Math.abs(pred[i]-v)/v)]
  const [lo,hi]=item.fitIndices
  const obj={k,n,method,ratio,F,M,gap,peak,err,e,pred,lo,hi,refine:item.refinement,
    early:Math.max(...gap.slice(lo,hi+1)),late:Math.max(...gap.slice(hi+1)),
    field:item.field,verdict:classify(k,err)}
  trials.set(tag,obj)
  return obj
}
// Profiles are from the same 256-volume solve, compressed by reflection.
// Each display column is the average of two adjacent volumes.
export function profile(d,t){
  const a=d.field
  if(!a)throw Error('No field for this trial')
  const r=clamp(t*1000,0,600)
  const j=Math.max(1,a.findIndex(x=>x[0]>=r))
  const p=a[j-1],q=a[j],u=(r-p[0])/(q[0]-p[0])
  const left=p.slice(1).map((v,i)=>lerp(v,q[i+1],u)/1e4)
  return [...left,...left.slice().reverse()]
}
// A different, steady boundary-value problem has c(0)=1 and c(1)=0.
export function steady(x,k,n){
  const z=clamp(x)*n,i=Math.floor(z),u=z-i
  const slow=Math.min(.25,u)+Math.max(0,u-.75)
  return 1-(i+harmonic(k)*(k*slow+u-slow))/n
}
export const heterogeneous=contrasts.slice(1).flatMap(k=>periods.map(n=>trial(k,n)))
export const lab={
  chapter:5,
  title:['哪一段相差最遠？','Where is the largest gap?'],
  intro:[
    '先保持快慢比 1,000，對照 1 和 32 個週期。調整時間，留意左圖垂直線上的差距。右圖曲線的最高點標示整段記錄中最大的流出比例差。試把調和平均改為早期擬合。',
    'Keep contrast at 1,000 and compare 1 with 32 periods. Move the time cursor in the left plot. The peak on the right marks the largest fraction gap on the recorded grid. Then switch to the early fit.'
  ],
  controls:[
    {key:'contrast',label:['快慢比 κ','Contrast κ'],value:1000,options:contrasts.map(k=>[k,k===1?'1 · 對照':String(k),k===1?'1 · Control':String(k)])},
    {key:'periods',label:['週期數 N','Periods N'],value:1,options:periods.map(n=>[n,String(n),String(n)])},
    {key:'method',label:['比較模型','Comparator'],value:0,options:names.map((n,i)=>[i,...n])},
    {key:'tau',label:['無因次時間 τ','Dimensionless time τ'],min:0,max:.6,step:.001,value:.212}
  ],
  format(k,v){return k==='tau'?Number(v).toFixed(3):String(v)},
  readout(p){
    const d=trial(p.contrast,p.periods,p.method),t=p.tau
    const f=n=>n.toFixed(5),pct=n=>(100*n).toFixed(2)+'%'
    return [0,1].map(i=>
      'τ = '+t.toFixed(3)+(i?' · Resolved F ':' · 逐層 F ')+f(value(d.F,t))+
      ' · '+names[d.method][i]+' '+f(value(d.M,t))+
      ' · |ΔF| '+f(value(d.gap,t))+
      (i?' · Max ':' · 最大 ')+f(d.err[0])+' @ τ = '+(d.peak/1000).toFixed(3)+
      (i?' · Relative timing error ':' · 相對時間誤差 ')+'50% '+pct(d.err[1])+' / 90% '+pct(d.err[2])+
      ' · '+labels[d.verdict][i])
  }
}
