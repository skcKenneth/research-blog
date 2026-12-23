// Fixed recorded cases, plus one in-sample reconstruction. No live model fitting.
import {record} from './data-fields.mjs'
const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
function decode(str,n=2){
  const out=new Float64Array(str.length/n)
  for(let j=0;j<out.length;j++){
    let z=0
    for(let k=n-1;k>=0;k--)z=64*z+alphabet.indexOf(str[j*n+k])
    out[j]=n===2?(z-900)/3200:(z-100000)/100000
  }
  return out
}
const unpack=str=>decode(str)
export const run={...record,matrix:decode(record.matrix),movie:record.movie.map(unpack),evolving:record.evolving.map(unpack),
  projected:record.projected.map(unpack),sources:record.sources.map(unpack),
  cases:record.cases.map(c=>({...c,methods:c.methods.map(m=>({...m,maps:m.maps.map(unpack),
    traces:m.traces.map(str=>decode(str,3))}))}))}
export const titles=[['名義對照','Control'],['延後','Delay'],['移源','Source'],['通風','Flow'],['合併','Combined'],['訓練 A','Training A']]
export const methods=[['全階','Full grid'],['POD','POD'],['POD-DEIM','POD-DEIM'],['查表','Lookup']]
export const names=['名義對照','延後脈衝','移動源頭','通風改變','合併改變','訓練 A 重算']
export const tests=run.cases.slice(0,5)
export const limits=[.05,.08,40]
export const clamp=x=>Math.min(1,Math.max(0,x))
export const lerp=(a,b,r)=>a+(b-a)*r
export const ease=x=>clamp(x)**2*(3-2*clamp(x))
export const at=(row,t)=>{const x=clamp(t/1800)*900,i=Math.floor(x);return lerp(row[i],row[Math.min(i+1,900)],x-i)}
export const interpolate=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u))
export function film(t){
  const x=clamp((t-420)/792)*66,i=Math.min(65,Math.floor(x))
  return interpolate(run.movie[i],run.movie[i+1],x-i)
}
export function elapsed(row,t){
  // Count discrete 2 s observations. Full-run readouts use the original unrounded endpoints.
  let steps=0,area=0
  for(let j=0;j<=Math.min(900,Math.floor(t/2));j++){
    if(row[j]>=.12)steps++
    if(j)area+=row[j]+row[j-1]
  }
  return [steps*2,area]
}
export const pulse=(t,t0)=>.5*(Math.tanh((t-t0)/24)-Math.tanh((t-t0-360)/24))
export const cell=k=>[(k%36+.5)*8/36,(Math.floor(k/36)+.5)*5/24]
export const rankBy=f=>tests.map((c,k)=>k).sort((i,j)=>f(tests[j])-f(tests[i]))
export const errorOrder=rankBy(c=>c.methods[2].errors[0]),warningOrder=rankBy(c=>c.score)
export const speedOrder=rankBy(c=>c.speed).reverse()
export const rho=1-6*errorOrder.reduce((sum,k,i)=>sum+(i-warningOrder.indexOf(k))**2,0)/(5*(25-1))
export const pct=(x,n=2)=>(100*x).toFixed(n)+'%'
export const presets={case:0,method:2,zone:1,frame:1}
export function study(params){
  const c=run.cases[params.case],ref=c.methods[0],model=c.methods[params.method],z=params.zone
  return {c,ref,model,z,t:c.start+180*params.frame,reference:ref.traces[z],prediction:model.traces[z],
    duration:[ref.durations[z],model.durations[z]],areas:[ref.areas[z],model.areas[z]],errors:model.errors}
}
