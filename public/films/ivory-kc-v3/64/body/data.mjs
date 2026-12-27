// Archive replays and deliberately separate teaching examples.
import {population,saved,pairs} from './data-runs.mjs'
export {population,saved,pairs}
export const article=[86.44,96.06]
export const wells=Array.from({length:8},(_,i)=>[(Math.floor(i/3)+1)*2.5,(i%3+1)*2.5])
export const step=(n,c)=>{
 const e=n+.5,h=.08*e
 return {n:Math.max(0,n-h),c:Math.max(0,Math.min(1,c+.01*(1-c)-.5*h*c)),h}
}
export const isolated=[{n:5,c:1,h:0}]
for(let j=0;j<38;j++){
 const {n,c}=isolated.at(-1)
 isolated.push(step(n,c))
}
export const rest=[isolated[8].c]
for(let j=0;j<260;j++)rest.push(rest.at(-1)+.01*(1-rest.at(-1)))
export const weight=d=>Math.exp(-d*d/4.5)
export function share(d){
 const a=weight(1),b=weight(d)
 return a/(a+b)
}
export const scores=(penalty=0)=>[2-2*penalty,2.2/2.1-penalty/3.5]
export const supply=(x,g=.2)=>x*(1-x/10)-g*x
export const roots=h=>h>1.6?[]:h===1.6?[4]:[4-Math.sqrt(16-10*h),4+Math.sqrt(16-10*h)]
export const ranked=metric=>population.reduce((a,b)=>b[metric]>a[metric]?b:a)
export const policies=[[0,'貪心','Greedy'],[1,'合作','Cooperative']]
export const names=['種子','Seed']
export const signed=x=>x===0?'0.00':Math.abs(x)<.005?'≈ 0':(x<0?'−':'+')+Math.abs(x).toFixed(2)
export function sample({seed,policy,step}){
 const [g,c]=pairs[+seed],index=+step,trace=(+policy===1?c:g),row=trace[index]
 return {x:row.slice(1,7).map(x=>x/1000),n:row.slice(7,15).map(x=>x/1000),c:row.slice(15).map(x=>x/1000),
  G:g[index][0],C:c[index][0],diff:c[index][0]-g[index][0],index,trace}
}
export const gaps=pairs.map(([g,c])=>c[200][0]-g[200][0])
export const mean=gaps.reduce((x,y)=>x+y,0)/gaps.length
export const lab={
 title:['同一起點，兩種策略','Same start, two strategies'],
 intro:['重播原程式的三組新合成實驗。切換左圖策略，對照兩隊累計淨收益。種子相同，起點與隨機數相同。英文文章的 11% 優勢未獲重現。','Replay three new synthetic pairs. Switch the policy on the map and compare both cumulative net payoffs. A shared seed fixes starts and draws. The reported 11% advantage remains unverified.'],
 chapter:4,
 controls:[
  {key:'seed',label:names,value:0,options:[0,1,2].map(x=>[x,'種子 '+x,'Seed '+x])},
  {key:'policy',label:['地圖上的策略','Policy on map'],value:0,options:policies},
  {key:'step',label:['模型步數','Simulation step'],value:200,min:0,max:200,step:1}
 ],
 readout(p){
  const {G,C,diff,index}=sample(p),s=signed(diff),g=G.toFixed(2),c=C.toFixed(2)
  const result=s.startsWith('≈')?s:'= '+s
  return ['種子 '+p.seed+'，第 '+index+' 步。貪心 '+g+'，合作 '+c+'。合作 − 貪心 '+result+'。先相減，再四捨五入。',
   'Seed '+p.seed+', step '+index+'. Greedy '+g+', cooperative '+c+'. Cooperative − Greedy '+result+'. Subtract before rounding.']
 }
}
