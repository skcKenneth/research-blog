// Dimensionless P10 replay. A time slider interpolates between solver states.
// No source results or web resources are fetched at run time.
export const schemes = ['godunov', 'rusanov', 'muscl_godunov']
export const counts = [50,100,200,400]
export const names = ['Godunov', 'Rusanov', 'MUSCL–Godunov']
const clip = v=>Math.min(1,Math.max(0,v))
const lerp = (a,b,t)=>a+(b-a)*t
export const shock = time=>1-.05*time
export const flow = rho=>rho*(1-rho)
export const minmod = (a,b)=>a*b>0?Math.sign(a)*Math.min(Math.abs(a),Math.abs(b)):0
export function flux(a,b,k){
  if(k===1)return (flow(a)+flow(b)-Math.max(Math.abs(1-2*a),Math.abs(1-2*b))*(b-a))/2
  return Math.min(a<=.5?flow(a):.25,b<=.5?.25:flow(b))
}
export function reference(i,n,t){
  return lerp(.95,.1,clip(shock(t)*n/2-i))
}
// Contours use straight lines between centers. The P10 profiles are monotone.
export function contour(u,level){
  let l=0,r=u.length-1
  while(r-l>1){
    const m=(l+r)>>1
    if(u[m]<level)l=m
    else r=m
  }
  return (l+.5+(level-u[l])/(u[r]-u[l]))*2/u.length
}
export function probe(u){
  // For all four grids x=0.8 is halfway between two adjacent centers.
  const i=.4*u.length
  return (u[i-1]+u[i])/2
}
export function track(d,theta=.8){
  if(d.tracks.has(theta))return d.tracks.get(theta)
  const {times,history,signal}=d
  const length=new Float64Array(history.length)
  const area=new Float64Array(history.length)
  let index,arrival
  for(let j=0;j<history.length;j++){
    length[j]=2-contour(history[j],theta)
    if(j===0)continue
    area[j]=area[j-1]+(times[j]-times[j-1])*(length[j-1]+length[j])/2
    if(index===undefined&&signal[j-1]<theta&&signal[j]>=theta){
      index=j
      arrival=lerp(times[j-1],times[j],(theta-signal[j-1])/(signal[j]-signal[j-1]))
    }
  }
  const result={index,arrival,delay:arrival-4,area,length,theta}
  if(d.tracks.size<20)d.tracks.set(theta,result)
  return result
}
export function sample(d,t){
  const {dt,times,history,n}=d
  let j=Math.max(0,Math.min(times.length-2,Math.floor(t/dt)))
  while(j>0&&times[j]>t)j--
  while(j<times.length-2&&times[j+1]<t)j++
  const u=clip((t-times[j])/(times[j+1]-times[j]))
  const a=history[j],b=history[j+1]
  const state=new Float64Array(n)
  for(let i=0;i<n;i++)state[i]=lerp(a[i],b[i],u)
  return {t,j,u,state,reading:probe(state)}
}
const saved=new Map()
export function solve(k=0,n=50){
  if(!counts.includes(n)||!schemes[k])throw new RangeError('P10 grid or scheme')
  const key=k*1000+n
  if(saved.has(key))return saved.get(key)
  const dx=2/n,dt=.8*dx/.9
  const a=new Float64Array(n+2),p=new Float64Array(n+2),f=new Float64Array(n+1)
  let u=new Float64Array(n)
  u.fill(.1,0,n/2);u.fill(.95,n/2)
  const times=[0],history=[u],signal=[probe(u)]
  let t=0,maxResidual=0,work=0
  function update(v,h){
    a[0]=.1;a[n+1]=.95;a.set(v,1)
    if(k===2)for(let i=1;i<=n;i++)p[i]=minmod(a[i]-a[i-1],a[i+1]-a[i])
    for(let i=0;i<=n;i++)f[i]=flux(a[i]+.5*p[i],a[i+1]-.5*p[i+1],k)
    const next=new Float64Array(n)
    for(let i=0;i<n;i++)next[i]=v[i]+h*((f[i]-f[i+1])/dx)
    work++
    return next
  }
  while(t<6-1e-15){
    const h=Math.min(dt,6-t)
    let z=update(u,h),rate=f[0]-f[n]
    if(k===2){
      z=update(z,h)
      rate=(rate+f[0]-f[n])/2
      for(let i=0;i<n;i++)z[i]=(u[i]+z[i])/2
    }
    let delta=0
    for(let i=0;i<n;i++)delta+=z[i]-u[i]
    maxResidual=Math.max(maxResidual,Math.abs(delta*dx-h*rate))
    t+=h;u=z
    times.push(t);history.push(u);signal.push(probe(u))
  }
  let norm=0
  for(let i=0;i<n;i++)norm+=dx*Math.abs(u[i]-reference(i,n,6))
  const width=contour(u,.85)-contour(u,.2)
  const d={k,n,dx,dt,times,history,signal,width,norm,work,maxResidual,tracks:new Map()}
  d.base=track(d)
  saved.set(key,d)
  return d
}
// Equal-mass markers advect at q/rho on either side of the exact front.
export function parcel(label,t){
  if(label>=0)return 1+label/.95+.05*t
  const joined=-label/.095
  return t<joined?1+label/.1+.9*t:shock(joined)+.05*(t-joined)
}
