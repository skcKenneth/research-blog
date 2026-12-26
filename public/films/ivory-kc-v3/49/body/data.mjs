import {greeks,sensitivity,stocks,layers,termChanges,trace} from './data-study.mjs'
export {price,edge,greeks,first,refinement,prices,fine,sensitivity} from './data-study.mjs'
export const rates=[1,2.8,4.6,6.4,8.2,10],vols=[14,20,26,32,38,44]
export const take=({rate,vol})=>sensitivity[vol*6+rate]
export const payoff=s=>Math.max(100-s,0)
export const mix=(a,b,f)=>a+f*(b-a)
export function pick(rows,s,col=1){
 let lo=0,hi=rows.length-1
 if(s<=rows[lo][0])return rows[lo][col]
 if(s>=rows[hi][0])return rows[hi][col]
 while(hi-lo>1){const j=(lo+hi)>>1;if(rows[j][0]<s)lo=j;else hi=j}
 return mix(rows[lo][col],rows[hi][col],(s-rows[lo][0])/(rows[hi][0]-rows[lo][0]))
}
export const value=(s,col=1)=>pick(greeks,s,col===1?1:col-1)
export const boundaries=Array.from({length:361},(_,i)=>termChanges.findLast(t=>t[0]<=i).slice(1))
export const audit=Array.from({length:360},(_,i)=>[pick(trace,i),pick(trace,i,2)])
export const gap=s=>Math.max(0,value(s)-payoff(s))
// Interpolate the archived surface only to draw motion between stored time slices.
export function slice(t){
 if(t>=1)return value
 if(t<=0)return payoff
 const row=stocks.map((s,i)=>[s,pick(layers,t,i+1)])
 return s=>Math.max(payoff(s),pick(row,s))
}
export const split=d=>({low:84-d,high:84+d,wait:(payoff(84-d)+payoff(84+d))/2/1.05})
// Two equally weighted teaching outcomes at each stock price. Their average
// equals this quadratic, which therefore also minimizes the squared error.
export const teaching=s=>6+.34*(100-s)+.004*(100-s)**2
export const dots=Array.from({length:24},(_,i)=>{
 const j=i>>1,s=61+3.4*j,d=2.6+2.2*Math.sin(1.7*j)**2
 return [s,teaching(s)+(i%2?d:-d)]
})
// Exact recombination in logarithmic stock coordinates. A separate 6-step sketch.
export function tree(n){
 const u=Math.exp(.25/Math.sqrt(n)),d=1/u,df=Math.exp(-.05/n),p=(Math.exp(.03/n)-d)/(u-d)
 const a=Array.from({length:n+1},(_,i)=>Array.from({length:i+1},(_,j)=>{
  const s=100*Math.exp(.25*(2*j-i)/Math.sqrt(n))
  return {s,v:payoff(s),wait:null}
 }))
 for(let i=n-1;i>=0;i--)for(let j=0;j<=i;j++){
  const node=a[i][j],wait=df*mix(a[i+1][j].v,a[i+1][j+1].v,p)
  node.wait=wait;node.v=Math.max(node.v,wait)
 }
 return a
}
