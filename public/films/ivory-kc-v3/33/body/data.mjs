// A dimensionless, finite-time numerical illustration. All trajectories are
// generated locally. The animated field samples are separate from the score.
export const length=80,sensor=24,site=34,monitor=48,level=.45,finish=85
export const grids=[[101,.08],[161,.04],[241,.025]]
export const examples=[[1,.004,.6],[.8,.0055,1.8],[1.27,.0027,2]]
export const labels=[['代表例','Reference'],['較慢例','Slower example'],['較快例','Faster example']]
export const kinds=[['無作用','None'],['局部','Local'],['全域','Global'],['短脈衝','Brief pulse']]
export const training={grid:9,eligible:15,n:42,quiet:40,amplitude:.325,duration:7.2,cost:4.18275}
export const held=[
 {n:90,quiet:21,cost:0,meanPeak:.707145819615405},
 {n:90,quiet:85,cost:4.18275,meanPeak:.14763544347948246},
 {n:90,quiet:90,cost:29.428224,meanPeak:.06756197337348172}
]
export const defaults={case:0,policy:1,time:85}
const store=new Map()
export const clamp=(x,l=0,r=1)=>Math.min(r,Math.max(l,x))
const interval=.4
export function trial(scenario=0,policy=1,grid=1,end=finish){
 if(end!==finish&&!(end===100&&scenario===0&&policy===1&&grid===1))throw Error('Only one continuation is defined')
 if(!examples[scenario]||!kinds[policy]||!grids[grid])throw Error('Invalid example')
 const key=scenario+'/'+policy+'/'+grid+'/'+end
 if(store.has(key))return store.get(key)
 const [D,R,delay]=examples[scenario],[n,dt]=grids[grid],dx=length/(n-1)
 const k=Math.ceil(end/dt),every=Math.round(interval/dt)
 const x=Array.from({length:n},(_,i)=>i*dx)
 const nearest=a=>x.reduce((j,u,i)=>Math.abs(u-a)<Math.abs(x[j]-a)?i:j,0)
 const seen=nearest(sensor),watch=nearest(monitor)
 const mask=x.map(t=>Math.abs(t-site)<=2.5)
 const width=mask.filter(Boolean).length*dx
 let u=Float64Array.from(x,z=>Number(z<=7)),future=new Float64Array(n)
 const v=new Float64Array(n)
 const frames=[],line=new Float64Array(k+1),maximum=new Float64Array(k+1)
 const duration=policy===3?1.6:7.2
 const amounts=[],ranges=[]
 let trigger=null,start=null,pass=null,energy=0,peak=0,peakAt=0,onCount=0,prev=false
 for(let j=0;j<=k;j++){
   const t=Math.min(j*dt,end)
   if(trigger===null&&u[seen]>level){
     trigger=t
     if(policy===1||policy===3)start=t+12+delay
   }
   const global=policy===2&&t>=12&&((t-12)%12)<=2.2
   const local=start!==null&&t>=start&&t<=start+duration
   const strength=local?.325:global?.16:0
   if(strength>0){
     onCount++
     energy+=(strength*strength)*dt*(global?n*dx:width)
     if(!prev)ranges.push([t,t])
     ranges.at(-1)[1]=t
   }
   prev=strength>0
   line[j]=u[watch]
   if(line[j]>peak){peak=line[j];peakAt=t}
   maximum[j]=peak
   if(pass===null&&line[j]>=level)pass=t
   if(j%every===0||j===k)frames.push({t,u:u.slice(),v:v.slice()})
   amounts.push(energy)
   if(j===k)break
   for(let i=0;i<n;i++){
     const a=u[i]
     const d=((i?u[i-1]:u[1])-2*a+(i===n-1?u[i-1]:u[i+1]))/(dx*dx)
     const q=a*(1-a)*(a-.1)-v[i]-(global||mask[i]?strength:0)
     const z=a+dt*(D*d+q)
     future[i]=z
     v[i]+=dt*R*(z-.5*v[i])
   }
   const old=u;u=future;future=old
 }
 const res={end,n,dt,dx,x,scenario,policy,grid,D,R,delay,frames,trigger,start,ranges,width,onCount,energy,peak,peakAt,pass,quiet:peak<level,line,maximum,amounts,seen,watch}
 if(store.size>=8)store.delete(store.keys().next().value)
 store.set(key,res)
 return res
}
export function frame(a,time){
 const t=clamp(time,0,a.end)
 const i=Math.min(a.frames.length-2,Math.floor(t/interval))
 const p=a.frames[i],q=a.frames[i+1],f=clamp((t-p.t)/(q.t-p.t))
 const blend=key=>Float64Array.from(p[key],(x,j)=>x+f*(q[key][j]-x))
 const j=t===a.end?a.line.length-1:Math.floor(t/a.dt+1e-9)
 return {t,u:blend('u'),v:blend('v'),m:a.line[j],max:a.maximum[j],energy:a.amounts[j],active:a.ranges.some(([s,e])=>t>=s&&t<=e)}
}
