// Six public contrasts. Quota 9 and share 16% use the two-decimal prose
// values consistent with the independently verified numerical output.
export const rows=[
 [0,7,1,6.984],[0,8,28,7.233],[0,9,150,1.89],
 [1,.14,3,8.864],[1,.16,150,1.63],[2,.8,0,10.274]
]
export const levels=[8,.14,.8],dips=[0,18,24],horizon=48
export const defaults={rule:0,dip:1,sensor:0,probe:23}
export function growth(x,k=100){return .2*x*(1-x/k)*(x/20-1)}
export function demand(x,rule,h=levels[rule]){
 return rule===0?h:rule===1?h*x:h*Math.max(x-60,0)
}
export function transition(x,k,h){
 const g=growth(x,k),available=Math.max(0,x+g),taken=Math.min(h,available)
 return {g,available,taken,next:available-taken}
}
// A new deterministic illustration of the published recursion. Holding one
// capacity path fixed lets the viewer change just the response or observation.
export function capacity(t,dip=1){
 return 100+25*Math.sin(t*Math.PI/6)-((t===9||t===10)?dips[dip]:0)
}
export function run({rule=0,dip=1,sensor=0}={}){
 const path=[{P:70,t:0,total:0,mean:0}]
 let P=70,old=P,total=0,cross=null,first=null
 for(let i=0;i<horizon;i++){
  const seen=sensor===0?P:sensor===1?old:1.15*P
  const k=capacity(i,dip),H=demand(seen,rule)
  const a=transition(P,k,H)
  total+=a.taken;old=P;P=a.next
  if(cross===null&&P<20)cross=i+1
  if(first===null&&P<1)first=i+1
  path.push({...a,P,t:i+1,k,seen,H,total,mean:total/(i+1)})
 }
 return {path,first,cross}
}
export const zero=(p,n=150)=>(1-p)**n
export const upper=(n=150)=>1-Math.pow(.05,1/n)
export const wilson=(n=150,z=1.959963984540054)=>z*z/(n+z*z)
export const pairs=[[0,2],[1,2],[0,1]]
export function probe(p=defaults){
 const {rule,dip,sensor,probe}=p
 const [i,j]=pairs[rule]
 const a=run({rule:i,dip,sensor}),b=run({rule:j,dip,sensor})
 return {a,b,left:a.path[probe],right:b.path[probe],t:probe}
}
