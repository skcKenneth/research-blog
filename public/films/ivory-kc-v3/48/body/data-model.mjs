// Standardized continuous teaching models. The audit of the separate
// synthetic backtest stays under work/48. No histories or fitted code.
const {exp,sqrt,PI,atan,sin}=Math
const r3=sqrt(3)
export const norm=x=>exp(-x*x/2)/sqrt(2*PI)
export const student=x=>8/(3*PI*r3)*(1+x*x/3)**-3
export function survival(x){
 if(x<0)return 1-survival(-x)
 if(x>8)return 0
 let s=x,a=x
 for(let n=1;n<130;n++){
  a*=x*x/(2*n+1)
  s+=a
  if(a<1e-17*s)break
 }
 return Math.max(0,.5-s*norm(x))
}
export function studentTail(x){
 const angle=atan(x/r3)
 return .5-(angle+2*sin(2*angle)/3+sin(4*angle)/12)/PI
}
export function quantile(tail,p){
 let lo=0,hi=8
 for(let k=0;k<47;k++){
  const x=(lo+hi)/2
  if(tail(x)>1-p)lo=x
  else hi=x
 }
 return (lo+hi)/2
}
export function values(p=.99){
 const n=quantile(survival,p),t=quantile(studentTail,p)
 return {p,n,t,s:studentTail(n),en:norm(n)/(1-p),et:2/(PI*r3*(1+t*t/3)**2*(1-p))}
}
export const defaults={level:99,width:1,focus:1}
const number=(x,f,a,b)=>Number.isFinite(+x)?Math.max(a,Math.min(b,+x)):f
export function read(p={}){
 const level=number(p.level,99,95,99.5),width=number(p.width,1,.5,2),focus=Math.round(number(p.focus,1,0,1))
 const v=values(level/100)
 return {...v,width,level,focus,normal:[v.n*width,v.en*width],heavy:[v.t*width,v.et*width]}
}
export const demo=values()
export const counts=[68,81,62,55,35,31,31],target=36
export const exceptionPairs=[14,0],ratio=1.6031
export const levels=[95,97.5,99,99.5],historical=[149,78,35,20]
// A single section through the public stress surface, df = 3.2.
// Each row is a jump probability in percent and a rounded ES ratio.
export const slice=[[0,1.4913],[0.5,1.6328],[1,1.7903],[2,1.9055],[4,2.0067],[7,1.9568]]
// Re-binned cutoff histogram, 2.60 + 0.07k, summaries to 4 decimals.
export const bins=[0,1,7,81,34,95,116,1,94,90,30,28,0,55,12,5,1,0,0,0]
export const bounds=[2.8321,3.0887,3.6279]
