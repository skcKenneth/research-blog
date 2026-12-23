import {study} from './dataStudy.mjs'
export const [ign,ext]=study.folds
export const half=study.uncertainty.damkohler_half_width
export const da=x=>ign.damkohler+half*x
export const standard=d=>(d-ign.damkohler)/half
export const cross=standard(study.cross)
export const equilibrium=t=>t/(8-t)*Math.exp(-20*t/(20+t))
export function bracket(d,b='cold',steps=52){
  let lo=b==='hot'?ext.temperature:b==='mid'?ign.temperature:0
  let hi=b==='hot'?8:b==='mid'?ext.temperature:ign.temperature
  for(let i=0;i<steps;i++){
    const t=(lo+hi)/2
    if((equilibrium(t)<d)!==(b==='mid')) lo=t
    else hi=t
  }
  return [lo,hi]
}
export function branch(d,b){
  if(d===ign.damkohler&&b!=='hot')return ign.temperature
  if(d===ext.damkohler&&b!=='cold')return ext.temperature
  const [a,z]=bracket(d,b)
  return (a+z)/2
}
// When x=0 the open cold endpoint is a limit, never the default response.
export const reference=(x,left=x<0)=>branch(da(x),left?'cold':'hot')/8
export function basis(x,n){
  let a=1,b=x
  if(n===0)return 1
  for(let j=2;j<=n;++j){const c=((2*j-1)*x*b-(j-1)*a)/j;a=b;b=c}
  return b
}
export function evalFit(f,x,last=f.degree){
  let a=1,b=x,y=f.coefficients[0]
  if(last>=1)y+=b*f.coefficients[1]
  for(let j=2;j<=last;++j){
    const c=((2*j-1)*x*b-(j-1)*a)/j
    y+=c*f.coefficients[j]
    a=b;b=c
  }
  return y
}
export const globalY=(x,n=15)=>evalFit(study.global,x,n)
export const splitY=(x,left=x<0)=>left?evalFit(study.left,2*x+1):evalFit(study.right,2*x-1)
export function inspect(x,mode){
  const base=reference(x),value=mode?splitY(x):globalY(x)
  return {x,d:da(x),base,value,error:Math.abs(base-value),
    invalid:value<0||value>1,miss:(value>=.8)!==(base>=.8)}
}
