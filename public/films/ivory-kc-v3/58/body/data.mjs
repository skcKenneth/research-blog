// Cents per kWh throughout. D is base power before buyer response.
// Quotes reproduce pricing.py at zero discharge potential (storage at or below reserve).
export const duration=5/60,efficiency=.98
export const clip=x=>Math.max(5,Math.min(50,x))
export const scarcity=e=>e<20?20*(1-e/20):e<40?10*(1-(e-20)/20):0
export function quote(rule,S,D,E=20,previous=null){
 if(rule===2)return 15
 if(rule===1)return clip(12+8*((D-S)/Math.max(D,.1))**2)
 const add=Math.min(10,5*Math.max(0,D/225-.7)**2)
 const raw=10+add+scarcity(E)-(D>0?3*S/D:0)
 return clip(previous===null?raw:.9*raw+.1*previous)
}
export const wants=(D,p)=>[D/3*(p/15)**(-.6),2*D/3*(p/15)**(-.3)]
// Original response curves, followed by an explicit teaching allocation.
export function trade({rule,solar:S,load:D}){
 const price=quote(rule,S,D)
 const power=wants(D,price),orders=power.map(x=>x*duration)
 const asked=orders[0]+orders[1],offered=S*duration
 const sold=Math.min(asked,offered),share=sold/asked,got=orders.map(v=>v*share)
 return {price,gap:(D-S)/D,orders,power,asked,offered,sold,share,got,
  need:asked-sold,spare:offered-sold,bill:price*sold*1.02,receipt:price*sold*.98}
}
export const sales=(price,avg=10,risk=.02)=>price>avg*(1+risk)?.90:.30
export const score=units=>units.reduce((v,u)=>v+Math.abs(u-10)/10,0)/3
