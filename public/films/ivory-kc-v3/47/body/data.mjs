// All live examples are synthetic classroom histories. No outcome is a
// performance estimate. A tape is indexed by the event, never by call order.
export {cells,scope,weak} from './data-records.mjs'
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const fidelity=w=>(1+3*w)/4
export const decay=(w,T,dt=1)=>w*Math.exp(-dt/T)
export const ceiling=(T,n=2)=>fidelity(.98**4*.99**3*Math.exp(-n/T))
export const limits=[2,4,8,12,20,Infinity],triples=[]
for(const a of limits)for(const b of limits)for(const d of limits)if(a<=b&&b<=d)triples.push([a,b,d])
export const gates=[[Infinity,Infinity,Infinity],[2,2,2],[8,8,8],[2,4,8]]
export const defaults={trace:0,rule:1,life:20,slot:4}
export const lives=[8,20,50]
export const bound=(hits,n)=>{
 if(!n)return 0
 const z=1.6448536269514722,p=hits/n,d=1+z*z/n
 return Math.max(0,(p+z*z/(2*n)-z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n)))/d)
}
export function times(waits){
 const a=waits.slice().sort((a,b)=>a-b)
 const n=Math.floor(.95*a.length)
 const mean=x=>x.reduce((s,v)=>s+v,0)/x.length
 return {mean:mean(a),tail:mean(a.slice(n)),n}
}
export const waits=Array.from({length:100},(_,k)=>3+Math.floor(29*(k/100)**2+94*(k/100)**25))
export const wilsonXY=({life,k})=>[life,bound(k,20000)]
const by=(a,b)=>a.left-b.left
const copy=a=>a.map(v=>({...v})).sort(by)
export function run(tape,lives,cut,p=[.5,.5,.5,.5],q=[.5,.5,.5]){
 const steps=[]
 let links=[],discards=0,failures=0
 for(const [i,draw] of tape.entries()){
   const before=copy(links)
   for(const a of links){
     a.age++
     a.visibility=decay(a.visibility,Math.min(...lives.slice(a.left,a.right)))
   }
   const aged=copy(links),events=[]
   for(let j=0;j<4;j++){
     if(!links.some(z=>z.left<=j&&j<z.right)&&draw.generation[j]<p[j]){
       links.push({left:j,right:j+1,age:0,visibility:.98})
       events.push('generate:'+j+'-'+(j+1))
     }
   }
   links.sort(by)
   const operations=[],used=new Set()
   for(const j of [1,3,2]){
     const a=links.find(v=>v.right===j),b=links.find(v=>v.left===j)
     if(a&&b&&!used.has(a)&&!used.has(b)){
       used.add(a);used.add(b)
       const ok=draw.swap[j-1]<q[j-1]
       const out={left:a.left,right:b.right,age:0,visibility:.99*a.visibility*b.visibility}
       operations.push({a,b,ok,out})
       events.push('swap:'+a.left+'-'+j+'-'+b.right+(ok?':success':':failure'))
       if(!ok)failures++
     }
   }
   const built=links.slice()
   links=links.filter(a=>!used.has(a)).concat(operations.filter(o=>o.ok).map(o=>o.out))
   const expired=z=>z.right-z.left<4&&z.age>cut[z.right-z.left-1]
   const removed=links.filter(expired)
   for(const z of removed){discards++;events.push('discard:'+z.left+'-'+z.right)}
   links=copy(links.filter(z=>!expired(z)))
   const end=links.find(z=>z.right-z.left===4)
   const score=end?fidelity(end.visibility):null
   steps.push({slot:i+1,before,aged,built,operations,removed,events,links:copy(links),score,discards,failures})
   if(end)break
 }
 return steps
}
// Prescribed outcomes for a late neighbor, a consumed pair and a rapid join.
const delayed=[[1,7],[0,7],[0,7],[0,7],[14,7],[0,7],[1,7],[15,7]]
const failed=[[15,6],[3,7],[0,7]]
const instant=[[15,7],[0,7]]
const toDraws=(mask,n)=>Array.from({length:n},(_,k)=>mask&(1<<k)?.1:.9)
export function tape(id){
 if(id<3)return [delayed,failed,instant][id].map(([a,b])=>({generation:toDraws(a,4),swap:toDraws(b,3)}))
 // Two repeatable, small independent classroom illustrations. No private
 // study seed, pseudorandom stream or run array is used.
 let z=[724,101][id-3]
 const draw=()=>((z=(1664525*z+1013904223)>>>0)/4294967296)
 return Array.from({length:12},()=>({generation:Array.from({length:4},draw),swap:Array.from({length:3},draw)}))
}
export const example=(trace=0,rule=1,life=20)=>run(tape(trace),Array(4).fill(life),gates[rule])
export function inspect(p={}){
 const {trace,rule,life,slot}={...defaults,...p}
 if(![0,1,2,3,4].includes(trace)||!gates[rule]||!Number.isInteger(rule)||!lives.includes(life)||!Number.isInteger(slot)||slot<1||slot>12)throw RangeError('Choose an illustrated setting')
 const steps=example(trace,rule,life),n=Math.min(slot,steps.length)
 return {trace,life,rule,slot,steps,step:steps[n-1]}
}
