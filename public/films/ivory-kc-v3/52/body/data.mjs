// Plot labels rounded from the study. No private paths, seeds or per-path records.
export const bands=[0,2,5,8,12,18]
export const worst=[9.402,9.286,8.978,8.766,8.738,9.256]
export const avg=[6.742,6.685,6.534,6.495,6.638,7.307]
export const volume=[329.62,314.97,270.97,228.37,187.45,151.48]
// Within each half-width the training dots are ordered by rank and rounded to tenths.
export const ranked=[
 [40,41,43,52,53,54,63,65,70,72,73,74,76,79,79,92,93,94],
 [40,40,43,51,52,54,63,65,70,71,72,72,76,79,79,91,93,93],
 [40,41,44,50,50,53,63,66,67,68,69,70,75,77,77,87,89,90],
 [43,44,46,49,51,54,64,64,65,65,67,73,74,75,76,85,87,88],
 [47,48,50,52,54,55,63,64,65,66,70,74,75,77,78,83,86,87],
 [56,57,57,59,60,64,68,70,71,75,80,81,83,83,85,85,89,93]
]
export const risk=[[5.961,6.058],[7.072,7.172],[10.138,9.215],[11.468,10.398],[12.946,11.392]]
export const turnover=[[330.30,187.02],[326.95,186.02],[366.33,214.15],[327.53,187.88],[362.36,213.00]]
export const means=[[9.517,8.847],[342.69,197.62]],saved=42.33
export const errors=[.2363,-.0214,-.4373,-.7350,.2018]
// Authored teaching sequence, with exact hundredth-unit arithmetic at the band edge.
export const targets=[50,58,53,62,63,59,49,56,45,50,57,72,61]
export function follow(width){
 let position=targets[0],amount=position,trades=1
 return targets.map((target,i)=>{
  const previous=position,trade=i>0&&Math.abs(target-position)>width
  if(trade){position=target;amount+=Math.abs(target-previous);trades++}
  return {target,position,previous,trade,amount,trades,miss:Math.abs(position-target)}
 })
}
export const losses=Array.from({length:40},(_,i)=>i<38?Math.round((i/37)**2*730)/100+i*.017:8+(i-38)*4)
export const weights=(n,h)=>{
 const w=Array.from({length:n},(_,i)=>(n-i)**(h-.5))
 const norm=Math.hypot(...w)
 return w.map(v=>v/norm)
}
export const impulses=[.41,-.85,.71,-1.54,.21,.95,-.51,1.26,-.24,-1.19,.73,1.62,-.58]
// Normal CDF for a classroom graph, with zero rates, K = 100 and volatility 0.2.
export function cdf(x){
 const a=Math.abs(x),t=1/(1+.2316419*a)
 const q=Math.exp(-a*a/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
 return x<0?q:1-q
}
export function call(s,time){
 if(time<=0)return {v:Math.max(0,s-100),delta:s>100?1:0}
 const a=.2*Math.sqrt(time),d=Math.log(s/100)/a+a/2,delta=cdf(d)
 return {delta,v:s*delta-100*cdf(d-a)}
}
