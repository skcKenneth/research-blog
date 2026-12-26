// Probability model with abstract tickets. All paths shown below are newly
// drawn for this lesson. The table contains study aggregates only.
export const sizes=[20,50,100,250,500],weights=[0,.002,.005,.01,.02,.05]
export const total=2500
export const fixed=[
 [62,71,76,84,112,238],
 [30,34,49,60,93,254],
 [14,21,32,40,95,217],
 [4,9,33,42,97,231],
 [2,20,21,45,106,248]
]
// Rounded mean of the absolute gap at round 500. Each entry uses 1,800 runs.
export const exchange=[0,.01,.10],gaps=[[.894,.286,.016],[1,.509,.051]]
export const diversity=[[500,.417],[50,.381],[25,.345],[10,.252]]
export const clamp=(x,l=0,r=1)=>Math.min(r,Math.max(l,x))
export const weighted=(p,s)=>p*(1+s)/(1+p*s)
export const mixPair=(p,q,m)=>[p+m*(q-p),q+m*(p-q)]
export const H=p=>2*p*(1-p)
export const decay=(n,t,p=.5)=>H(p)*(1-1/(2*n))**t
export function squeeze(n,t){
 const slow=clamp(t-39,0,10)
 return .5*(1-1/(2*n))**slow*.999**(t-slow)
}
export function kimura(n,s,x=1){
 return s===0?x/(2*n):Math.expm1(-2*s*x)/Math.expm1(-4*n*s)
}
export function wilson(k,r=total){
 const z=1.959963984540054,p=k/r
 const h=z*Math.sqrt(p*(1-p)/r+z*z/(4*r*r)),c=p+z*z/(2*r),d=1+z*z/r
 return [Math.max(0,(c-h)/d),Math.min(1,(c+h)/d)]
}
export function mass(C,q){
 if(q===1)return Array.from({length:C+1},(_,i)=>+(i===C))
 const m=[(1-q)**C]
 for(let j=1;j<=C;j++)m.push(m[j-1]*(C-j+1)/j*q/(1-q))
 return m
}
// Fixed pseudo-random streams let viewers repeat, rewind, or compare a
// matched batch under two choices of initial fraction or selection.
export function random(seed){
 let a=seed|0
 return ()=>{
   a=(a+0x6d2b79f5)|0
   let t=Math.imul(a^(a>>>15),1|a)
   t=t+Math.imul(t^(t>>>7),61|t)^t
   return ((t^(t>>>14))>>>0)/4294967296
 }
}
export const batches=[31,202,509]
export const horizon=100,paths=32
export const defaults={size:20,weight:5,initial:0,batch:0,round:100}
const cache=new Map()
export function history(options={}){
 const {size:N,weight,initial,batch}={...defaults,...options}
 if(![20,50,100].includes(N)||![0,1,5].includes(weight)||![0,1].includes(initial)||!Number.isInteger(batch)||batches[batch]===undefined)throw RangeError('Invalid draw')
 const key=[N,weight,initial,batch].join('.')
 if(cache.has(key))return cache.get(key)
 const C=2*N,first=initial?C/10:1,s=weight/100
 const count=Array.from({length:paths},()=>new Uint16Array(horizon+1))
 const trend=new Float64Array(horizon+1)
 const rows=Array.from({length:horizon+1},()=>({lost:0,fixed:0,mean:0,open:paths}))
 trend[0]=first/C
 for(let t=1;t<=horizon;t++)trend[t]=weighted(trend[t-1],s)
 for(let k=0;k<paths;k++){
   const draw=random(1511*batches[batch]+k)
   let x=first
   for(let t=0;t<=horizon;t++){
     if(t&&x>0&&x<C){
       const q=weighted(x/C,s)
       x=0
       for(let j=0;j<C;j++)if(draw()<q)x++
     }
     count[k][t]=x
     const a=rows[t]
     a.mean+=x/(C*paths)
     if(!x){a.lost++;a.open--}
     if(x===C){a.fixed++;a.open--}
   }
 }
 const result={N,C,s,first,count,trend,rows}
 if(cache.size>=6)cache.delete(cache.keys().next().value)
 cache.set(key,result)
 return result
}
export function inspect(options){
 const t=options.round??defaults.round
 if(!Number.isInteger(t)||t<0||t>horizon)throw RangeError('Invalid round')
 const h=history(options)
 return {...h.rows[t],t,h,trend:h.trend[t]}
}
