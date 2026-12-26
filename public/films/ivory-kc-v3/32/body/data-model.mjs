// Unit-length nondimensional strip. Twenty-two sine modes enforce endpoint heights.
// Each stored column is an independent solve. No phase interpolation is used.
import {folds} from './data-folds.mjs'
import {search} from './data-search.mjs'
const {PI,sin,cos}=Math
export const K=480,C=14000,S=42,N=48,stiff=.12
export const targets=[.125,.375,.625,.875]
export const eta=[0,.06,.12,.18,.24]
export const phase=j=>PI*j/4
export const stiffness=x=>1+stiff*cos(4*PI*x)
export const load=(x,h=.18,f=0)=>N*(1+h*cos(4*PI*x+f))
export const critical=m=>(m*PI)**2+K/(m*PI)**2
export function sample(coeff,x){
 let y=0,d=0,dd=0
 for(let j=0;j<coeff.length;j++){
  const k=PI*(j+1),u=coeff[j]*sin(k*x)
  y+=u; d+=k*coeff[j]*cos(k*x);dd-=k*k*u
 }
 return [y,d,dd]
}
export function terms(x,[y,d,dd],h=.18,f=0){
 return [.5*stiffness(x)*dd**2,.5*K*y**2,.25*C*y**4,-.5*load(x,h,f)*d**2,.25*S*d**4]
}
export function oneMode(h=.18,f=0){
 // Exact integrals for y=a sin(2πx), retaining B modulation even at h=0.
 const k=2*PI
 const quadratic=(k**4*(1-stiff/2)+K-N*k**2*(1+h*cos(f)/2))/4
 const quartic=3*(C+S*k**4)/32
 const amplitude=Math.sqrt(Math.max(0,-quadratic/(2*quartic)))
 const energy=a=>a*a*(quadratic+quartic*a*a)
 return {quadratic,quartic,amplitude,energy}
}
// Same prominence threshold as the study. None of the 14 resolved profiles
// has a plateau, so checking both signed turning points suffices here.
function peaks(v){
 const t=Math.max(.08*(Math.max(...v)-Math.min(...v)),.0002),out=[]
 for(let i=1;i<v.length-1;i++){
  const sign=Math.sign(v[i]-v[i-1])
  if(!sign||sign*(v[i]-v[i+1])<=0)continue
  let p=Infinity
  for(const dir of [-1,1]){
   let drop=0
   for(let k=i+dir;k>=0&&k<v.length;k+=dir){
    const f=sign*(v[i]-v[k])
    if(f<0)break
    drop=Math.max(drop,f)
   }
   p=Math.min(p,drop)
  }
  if(p>=t)out.push(i)
 }
 return out
}
export function profile(coeff,h,f,intervals=300){
 const marks=[],curvature=[],cost=[0,0,0,0,0]
 let peak=0,at=0
 for(let k=0;k<=intervals;k++){
  const x=k/intervals,v=sample(coeff,x)
  marks.push(v[0]);curvature.push(Math.abs(v[2]))
  if(curvature[k]>peak){peak=curvature[k];at=x}
  terms(x,v,h,f).forEach((z,i)=>cost[i]+=z*((k===0||k===intervals)?.5:1)/intervals)
 }
 const extrema=peaks(marks).map(k=>k/intervals),energy=cost.reduce((a,b)=>a+b,0)
 return {coeff,h,f,marks,curvature,peak,at,cost,energy,extrema}
}
export const all=Array.from({length:40},(_,i)=>profile(folds.loaded[i]??[],eta[i>>3],phase(i%8)))
export const reference=profile(folds.reference,.18,0,400)
export const starts=search.start.map(q=>profile(q,.18,0,400))
export function score(extrema,second=.375){
 const pins=targets.slice();pins[1]=second
 if(!extrema.length)return {pins,nearest:[],distances:[],value:null}
 const nearest=pins.map(x=>extrema.reduce((p,q)=>Math.abs(x-p)<=Math.abs(x-q)?p:q))
 const distances=pins.map((x,i)=>Math.abs(x-nearest[i]))
 return {pins,nearest,distances,value:distances.reduce((a,b)=>a+b,0)/4}
}
export const defaults={amplitude:3,phase:2,second:375,view:0}
export function inspect(p){
 const item=all[p.amplitude*8+p.phase]
 return {item,report:score(item.extrema,p.second/1000),guide:oneMode(item.h,item.f)}
}
