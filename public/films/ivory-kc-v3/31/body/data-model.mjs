// Synthetic, dimensionless. The article's original story uses the pulse.
// Coordinates are cell centres. The diagram interpolates display vertices only.
import {strips,symbols,info} from './data-event.mjs'
export const clamp=x=>Math.max(0,Math.min(1,x))
export const lerp=(x,y,u)=>x+(y-x)*u
export const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const thresholds=[.01,.025,.05,.10]
export const geometry=(t,p=.45)=>{
 const s=1/(1+Math.exp((45-t)/8))
 const length=Math.exp(.01*t)*(1+p*s)
 return {length,pulse:s,rate:.01+p*s*(1-s)/(8*(1+p*s))}
}
export const rate=n=>{
 const k2=(Math.PI*n)**2
 const a=.8-.0008*k2,b=-1-.02*k2
 return .5*(a+b)+Math.sqrt(Math.max(0,((a-b)/2)**2-1.8))
}
export const growth=sequence(25,rate)
export const unpack=s=>sequence(s.length/3,j=>
 ((symbols.indexOf(s[3*j])<<12)+(symbols.indexOf(s[3*j+1])<<6)+symbols.indexOf(s[3*j+2]))/1e5)
export const frames=strips.map(([t,encoded,peaks,mode,entropy],index)=>{
 const u=unpack(encoded),range=Math.max(...u)-Math.min(...u)
 return {t,u,index,range,peaks,mode,entropy,...geometry(t)}
})
export const last=frames.at(-1)
export const histories=thresholds.map((_,j)=>frames.map(({peaks})=>peaks[j].length))
export const events=histories.map(row=>row.flatMap((v,i)=>i&&v!==row[i-1]?[i]:[]))
export const atlas=info.grid.map(([count,change],j)=>{
 const i=Math.floor(j/6),r=j%6
 return {i,r,b:.72+.06*r,g:.004*i,seed:20260728+i*101+r,count,change}
})
export const interp=(v,x)=>{
 const y=clamp((x*v.length-.5)/(v.length-1))*(v.length-1)
 const i=Math.min(Math.floor(y),v.length-2)
 return lerp(v[i],v[i+1],y-i)
}
export const ref=info.ref.map(([n,h,error,residual,minimum,s,peaks])=>{
 const u=unpack(s),fine=unpack(info.ref.at(-1)[5])
 const delta=fine.map((v,j)=>interp(u,(j+.5)/fine.length)-v)
 return {n,h,error,residual,minimum,u,peaks,delta}
})
// At a non-integer animation position use linear interpolation only on
// the profile. Counters and detected marks always use a saved sample.
export function view(position,rule=1,relative=0){
 const i=Math.min(180,Math.max(position,0))
 const k=Math.floor(i),record=frames[k],next=frames[Math.min(k+1,180)]
 const a=i-k,t=lerp(record.t,next.t,a)
 return {record,t,u:a===0?record.u:record.u.map((v,i)=>lerp(v,next.u[i],a)),
   peaks:record.peaks[rule],count:record.peaks[rule].length,mode:record.mode,
   changes:events[rule].filter(j=>j<=k).length,
   cutoff:Math.max(.0005,record.range*thresholds[rule]),
   relative,rule,...geometry(t)}
}
export const finalPoint=42, power=info.power, prominence=info.prom, balance=info.balance
export const spectrum=(u,n)=>{
 const avg=u.reduce((a,b)=>a+b)/u.length
 return u.reduce((s,v,j)=>s+(v-avg)*Math.cos(Math.PI*n*(j+.5)/u.length),0)*2/u.length
}
