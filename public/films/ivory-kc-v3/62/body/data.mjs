import {paths} from './data-pair.mjs'
export const count=n=>n*(n-1)/2
export function chord(intervals){
 const xs=Array.from({length:intervals+1},(_,i)=>8*i/intervals-4)
 return {xs,inside:xs.filter(x=>Math.hypot(x,3)<5).length}
}
// Classroom contribution game, no interpretation as maneuver commands.
export const best=b=>(3-b)/2
export const loss=(a,b)=>(a+b-3)**2+a**2
// Isotropic teaching example. Radial probability by conditioning on a
// Poisson count in the exact noncentral chi-square mixture, two dimensions.
export function disk(sigma){
 const u=.5/sigma**2,v=4*u
 let outer=Math.exp(-v),pois=Math.exp(-u),cdf=pois,p=0
 for(let j=0;j<75;j++){
  p+=outer*Math.max(0,1-cdf)
  outer*=v/(j+1);pois*=u/(j+1);cdf+=pois
 }
 return p
}
// Fixed equal-probability samples from a round Gaussian for illustration.
// Only disk(sigma), independent of these drawing points, feeds the percentage.
export const cloud=Array.from({length:500},(_,j)=>{
 const a=j*Math.PI*(3-Math.sqrt(5)),r=Math.sqrt(-2*Math.log(1-(j+.5)/500))
 return [r*Math.cos(a),r*Math.sin(a)]
})
export const views=[[0,'原始路徑','Unchanged'],[1,'原型輸出','Prototype']]
export const zoom=[[0,'全部 721 點','All 721 points'],[1,'最初 11 點','First 11 points']]
export function sample({run,detail,progress}){
 const p=paths[+run],last=+detail?10:720
 const index=Math.round(last*progress/100)
 let i=0,hits=0
 for(let j=0;j<=index;j++){
  if(p.range[j]<p.range[i])i=j
  if(p.range[j]<5e6)hits++
 }
 return {last,index,hits,d:p.range[index]/1e6,min:p.range[i]/1e6,at:i}
}
