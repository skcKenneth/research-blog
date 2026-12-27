// Speeds are in m/s, distances in m. This independent one-lane experiment
// deliberately isolates IDM. The separate two-lane audit uses the archived code.
export const initialPair=[[6,145.16129032258067,0,146.0319614037976,0],[7,145.16129032258067,1,146.20789216348425,0]]
export const overlaps=[[0,7,6,-4.824069],[0,17,16,-4.843747],[0,21,20,-4.832958],[0,25,24,-4.776595],[0,29,28,-4.850304],[0,33,32,-4.920459],[0,47,46,-4.693311],[0,53,52,-4.904452],[1,5,4,-4.938662],[1,18,19,-4.790237],[1,26,27,-4.763336],[1,30,31,-4.695272],[1,38,39,-4.770008],[1,45,44,-4.997067],[1,56,57,-4.94252]]
export const overrides=[39,39,39,39,39,39,39,39,39,28,29,29,29,29,29,28,28,28,28,28]
export const L=1500,length=5
export const clamp=x=>Math.max(0,Math.min(1,x))
export const defaults=Object.freeze({n:60,share:20,kick:4,dt:.1,time:30})
export const human=Object.freeze({a:1,b:1.5,T:1.6,v0:30}),auto=Object.freeze({a:2,b:2,T:.6,v0:30})
export const gap=(me,leader)=>((leader-me)%L+L)%L-length
export const target=(v,vl,{T,a,b}=human)=>2+v*T+v*(v-vl)/(2*Math.sqrt(a*b))
export const accel=(v,vl,s,k=human)=>s<=.1?-8:k.a*(1-(v/k.v0)**4-(target(v,vl,k)/s)**2)
export const equilibrium=(v,k=human)=>target(v,v,k)/Math.sqrt(1-(v/k.v0)**4)
export function mobil(back){
 const mine=accel(15,15,42)-accel(15,13,22)
 const old=accel(15,13,57)-accel(15,15,30)
 const after=accel(16,15,back),other=after-accel(16,15,back+47)
 const incentive=mine+.2*(old+other)
 return {mine,old,other,after,incentive,pass:back>0&&after>=-4&&incentive>.2}
}
// Fit the first 16 local space-time speed minima. No speed or direction is supplied a priori.
export function regression(events){
 const n=events.length
 const mt=events.reduce((s,r)=>s+r.t,0)/n,mx=events.reduce((s,r)=>s+r.x,0)/n
 const slope=events.reduce((s,r)=>s+(r.t-mt)*(r.x-mx),0)/events.reduce((s,r)=>s+(r.t-mt)**2,0)
 return {slope,intercept:mx-slope*mt}
}
export function simulate({n,share,kick,dt}){
 const K=Array.from({length:n},(_,i)=>((i+1)*share/100|0)>(i*share/100|0)?auto:human)
 let lo=0,hi=30
 for(let k=0;k<64;k++){
   const u=(hi+lo)/2
   if(K.reduce((s,k)=>s+length+equilibrium(u,k),0)>L)hi=u;else lo=u
 }
 const eq=lo,x=new Float64Array(n),v=new Float64Array(n),a=new Float64Array(n)
 x[0]=730
 for(let i=1;i<n;i++)x[i]=x[i-1]-length-equilibrium(eq,K[i])
 v.fill(eq);v[0]-=kick
 const rows=[],events=[]
 let minGap=Infinity,minA=Infinity,minT=Infinity
 const m=Math.round(1/dt)
 for(let j=0;j<=180*m;j++){
   let delta=0
   for(let i=0;i<n;i++){
     const k=i?i-1:n-1,u=v[i],g=x[k]+(i?0:L)-x[i]-length
     a[i]=accel(u,v[k],g,K[i])
     if(g<minGap)minGap=g
     if(a[i]<minA)minA=a[i]
     if(u>v[k])minT=Math.min(minT,g/(u-v[k]))
     if(i<16&&j<=39*m&&(!events[i]||events[i].v>u))events[i]={t:j*dt,x:x[i],v:u}
     delta+=(u-eq)**2
   }
   if(j%m===0)rows.push({x:x.slice(),v:v.slice(),rms:Math.sqrt(delta/n)})
   if(j===180*m)break
   for(let i=0;i<n;i++){v[i]=Math.max(0,v[i]+dt*a[i]);x[i]+=dt*v[i]}
 }
 const mean=r=>r.reduce((s,o)=>s+o.rms,0)/r.length
 const early=mean(rows.slice(0,30)),late=mean(rows.slice(-30))
 return {n,share,kick,dt,K,eq,rows,events,fit:regression(events),minGap,minA,minT,early,late,ratio:late/early}
}
// A bounded numerical cache, independent of seek order. Lab time changes do not resimulate.
const cache=new Map()
export function run(p={}){
 const params={...defaults,...p}
 const key=[params.n,params.share,params.kick,params.dt].join('/')
 if(!cache.has(key)){
   if(cache.size===5)cache.delete(cache.keys().next().value)
   cache.set(key,simulate(params))
 }
 return cache.get(key)
}
export function frame(r,t){
 const time=180*clamp(t/180),j=Math.min(179,Math.floor(time)),u=time-j
 const a=r.rows[j],b=r.rows[j+1],blend=(x,y)=>x+(y-x)*u
 const x=a.x.map((v,k)=>blend(v,b.x[k])),v=a.v.map((v,k)=>blend(v,b.v[k]))
 const rms=Math.sqrt(v.reduce((s,x)=>s+(x-r.eq)**2,0)/r.n)
 return {x,v,rms}
}
