// Abstract delivery demonstration on the archived square grid. Only circles are shared with the study.
// Every admitted edge must pass both the grid cost and exact closed-disc exclusion.
export const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t))
export const zones=[[1.2,3.5,.4],[3.8,1,.35],[2.5,4.2,.3]]
export const pts=[[1,1.4],[1.3,6],[3.2,6.6],[6.8,6],[7,2],[3,2.3]]
export const hubs=[pts[0],[4.5,3.4],[6.6,3.3]]
export const labels='HABCDE'
export const defaults={hub:1,radius:100,payload:1,budget:500,metric:1,halo:1}
const sq=x=>x*x
export function field(x,y,k=1){
 let s=.02*(Math.sin(x*2.5)*Math.cos(y*1.8)+Math.sin(.7*x+.9*y))
 for(const [a,b,r] of zones){
   const d=sq(x-a)+sq(y-b)
   if(d<=sq(k*r))return Infinity
   s+=5*Math.exp(-sq(Math.sqrt(d)-r*k)/.045)
 }
 return s
}
export const at=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
export function leg(a,b,k=1){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
 let clearance=Infinity
 for(const [x,y,r] of zones){
   const t=d?clamp(((x-a[0])*dx+(y-a[1])*dy)/(d*d)):0
   const [u,v]=at(a,b,t)
   clearance=Math.min(clearance,Math.hypot(u-x,v-y)-k*r)
 }
 const samples=Array.from({length:100},(_,i)=>{
   const [x,y]=at(a,b,i*(1/99)),cell=t=>.16*clamp(Math.floor(t/8*50),0,49)
   return field(cell(x),cell(y),k)
 })
 const c=d*(1+samples.reduce((s,h)=>s+h,0)/100)
 return {d,clearance,c,ok:clearance>1e-12&&Number.isFinite(c),samples}
}
function orders(set){return set.length?set.flatMap(x=>orders(set.filter(y=>x!==y)).map(p=>[x,...p])):[[]]}
const perms=orders([1,2,3,4,5]),cached=new Map()
export function table(hub=1,radius=100){
 const key=hub+'-'+radius
 if(cached.has(key))return cached.get(key)
 const nodes=[hubs[hub-1],...pts.slice(1)],edges=nodes.map(()=>[])
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)edges[i][j]=edges[j][i]=leg(nodes[i],nodes[j],radius/100)
 const trips=[]
 for(const a of perms){
   const order=[0,...a,0],links=order.slice(1).map((v,i)=>edges[order[i]][v])
   if(links.every(l=>l.ok)){
     const d=links.reduce((s,h)=>s+h.d,0),c=links.reduce((s,h)=>s+h.c,0)
     trips.push({order,links,d,c,code:order.map(i=>labels[i]).join('')})
   }
 }
 const r={nodes,edges,trips}
 cached.set(key,r)
 return r
}
export function solve(params={}){
 const {hub,radius,payload,budget,metric}={...defaults,...params}
 const t=table(hub,radius),power=272+50*payload
 const sorted=[...t.trips].sort((a,b)=>Math.round(((metric?a.c:a.d)-(metric?b.c:b.d))*1e9))
 const ok=sorted.filter(a=>a.c*power/60<=budget)
 const best=ok[0]||[...sorted].sort((a,b)=>Math.round((a.c-b.c)*1e9))[0]
 const wh=best?.c*power/60
 return {...t,power,ok:!!ok.length,count:ok.length,best,wh,margin:budget-wh}
}
