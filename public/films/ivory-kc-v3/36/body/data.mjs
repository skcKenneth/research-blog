// A small teaching lattice with a fixed random stream. Measurements are
// recomputed directly from the current arrangement. No imported study frames.
export const side=30,block=6,border=3,sweeps=80
export const patterns=['AABBBABAABBABAAB','BABBBAAAAAABBBAB','ABAAABBBBBBAAABA','ABABABABABABABAB','ABABBABAABABBABA']
export const names=[['混合','Mixed'],['圓點居中','Circle core'],['菱形居中','Diamond core'],['條紋','Stripes']]
export const variants=[['基準','Baseline'],['無周長懲罰','No perimeter cost'],['持續移動','Persistent motion'],['外圍代價接近','Closer rim costs']]
export const defaults={start:0,rule:0,sweep:0}
export const clamp=(x,l=0,r=1)=>Math.max(l,Math.min(r,x))
export const scores={
 // Rounded chart coordinates and summary quantities, checked against the
 // local experiment by test.mjs. These never drive the teaching lattice.
 count:[[464,432],[190,547]],
 sweeps:[0,5,20,35,40,80,120,160,200,240,280,320],
 sorting:[0,0.1478,0.197,0.261,0.2893,0.301,0.3676,0.4176,0.3879,0.4195,0.4569,0.5022],
 comparison:[[.5022,.2552],[.5773,.1947],[.4990,.275],[.6391,.4242]],
 gammas:[3,7,11,15,19],activity:[0,1.25,2.5,3.75,5],
 averages:[[-0.116,0.006,-0.04,0.013,0.033],[0.138,0.104,0.231,0.181,0.054],[0.184,0.232,0.169,0.228,0.254],[0.303,0.335,0.365,0.254,0.332],[0.45,0.594,0.523,0.455,0.538]],
 logTimes:[35,50,70,90,110,130,150,170,190,210,230,260],
 meanLength:[10.393,10.807,11.569,12.427,13.238,14.036,14.579,15.654,16.003,16.562,16.586,17.677],
 firstLengths:[10.10,10.92,10.71,9.48,10.76],
 exponent:.3001007333,intercept:3.285666457,
 starts:[[.4732,.2599],[.2143,.0598],[.2143,.1702],[.5,.3781]],
 changes:[-624,838,297.4]
}
export const costs=(rule=0)=>rule===3?[[0,12,10],[12,8,28],[10,28,12]]:[[0,20,4],[20,8,28],[4,28,12]]
export const P=(delta,T=8)=>delta<=0?1:Math.exp(-delta/T)
const N=side,cardinal=[-1,1,-N,N],adjacent=[...cardinal,-N-1,-N+1,N-1,N+1]
const bitLinks=adjacent.map(a=>adjacent.reduce((out,b,j)=>out+Number([1,N-1,N,N+1].includes(Math.abs(a-b)))*(1<<j),0))
export const connected=Array.from({length:256},(_,m)=>{
 if(m===0)return true
 let reach=m&-m
 for(;;){
   const old=reach
   for(let i=0;i<8;i++)if(reach&(1<<i))reach|=m&bitLinks[i]
   if(old===reach)return reach===m
 }
})
export function initial(start=0){
 const layout=patterns[start],map=new Uint8Array(N*N)
 const type=Uint8Array.from([0,...[...layout].map(i=>i==='A'?1:2)])
 for(let y=0;y<24;y++)for(let x=0;x<24;x++)map[(y+3)*N+x+3]=1+(x/6|0)+(y/6|0)*4
 return {map,type}
}
export function measure(map,type,full=true){
 let mixed=0,same=0,rimA=0,rimB=0,total=0
 const area=new Uint16Array(17),perim=new Uint16Array(17)
 const x=new Float64Array(17),y=new Float64Array(17)
 const edges=[]
 for(let k=0;k<map.length;k++){
   const i=map[k],a=type[i],X=k%N,Y=k/N|0
   if(i){area[i]++;x[i]+=X+.5;y[i]+=Y+.5;total++}
   for(let h=0;h<2;h++){
     if((h?Y:X)>=N-1)continue
     const j=map[k+(h?N:1)],b=type[j]
     if(i===j)continue
     if(i)perim[i]++
     if(j)perim[j]++
     const kind=!i||!j?(a+b===1?2:3):a===b?0:1
     if(kind===1)mixed++
     else if(kind===0)same++
     else if(kind===2)rimA++
     else rimB++
     if(full)edges.push([X+1-h,Y+h,X+1,Y+1,kind])
   }
 }
 const fraction=mixed/Math.max(1,mixed+same),outer=rimA/Math.max(1,rimA+rimB)
 const L=total/Math.max(1,mixed)
 const mid=[]
 for(let i=1;i<=16;i++)mid[i]=[x[i]/area[i],y[i]/area[i]]
 if(full){
   // The nearest occupied site keeps an identifying glyph inside a concavity.
   const dist=new Float64Array(17).fill(Infinity),correct=[]
   for(let k=0;k<map.length;k++){
     const i=map[k]
     if(!i)continue
     const X=k%N+.5,Y=(k/N|0)+.5,dx=X-mid[i][0],dy=Y-mid[i][1]
     const d=dx*dx+dy*dy
     if(dist[i]>d){correct[i]=[X,Y];dist[i]=d}
   }
   for(let i=1;i<=16;i++)if(map[Math.floor(mid[i][1])*N+Math.floor(mid[i][0])]!==i)mid[i]=correct[i]
 }
 return {mixed,same,rimA,rimB,total,fraction,outer,L,area,perim,mid,edges}
}
const runs=new Map()
export function study(start=0,rule=0){
 if(!names[start]||!variants[rule])throw Error('Unlisted teaching case')
 const id=4*start+rule
 if(runs.has(id))return runs.get(id)
 let seed=8106
 function rand(){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   return seed/4294967296
 }
 const {map,type}=initial(start)
 const begin=measure(map,type,false)
 const area=begin.area.slice(),p=begin.perim.slice()
 const weights=costs(rule)
 const theta=Array.from({length:17},()=>rand()*Math.PI*2)
 const pressure=rule===1?0:.05
 const frames=[],moves=[]
 const attempts=(N-2)*(N-2)
 for(let s=0;s<=sweeps;s++){
   const m=measure(map,type,false)
   const index=1-m.fraction/begin.fraction
   frames.push({map:map.slice(),fraction:m.fraction,mixed:m.mixed,same:m.same,rimA:m.rimA,rimB:m.rimB,outer:m.outer,index,L:m.L,total:m.total})
   if(s===sweeps)break
   const delta=[]
   for(let k=0;k<attempts;k++){
     const dst=(1+Math.floor(rand()*(N-2)))*N+1+Math.floor(rand()*(N-2))
     const src=dst+adjacent[Math.floor(rand()*8)]
     const i=map[dst],j=map[src]
     if(i===j||i&&area[i]<=.35*36)continue
     let mask=0,ci=0,cj=0,sum=0
     for(let a=0;a<8;a++){
       const h=map[dst+adjacent[a]],q=type[h]
       if(h!==i)sum-=weights[type[i]][q]
       else {mask|=1<<a;if(a<4)ci++}
       if(h!==j)sum+=weights[type[j]][q]
       else if(a<4)cj++
     }
     if(i&&!connected[mask])continue
     const di=2*ci-4,dj=4-2*cj
     if(i)sum+=2*(1-2*(area[i]-36))+pressure*di*(2*(p[i]-24)+di)
     if(j)sum+=2*(1+2*(area[j]-36))+pressure*dj*(2*(p[j]-24)+dj)
     if(j&&rule===2){
       const x=dst%N-src%N,y=(dst/N|0)-(src/N|0)
       sum-=2.5*(x*Math.cos(theta[j])+y*Math.sin(theta[j]))/Math.hypot(x,y)
     }
     if(sum>0&&rand()>=P(sum))continue
     map[dst]=j
     if(i){area[i]--;p[i]+=di}
     if(j){area[j]++;p[j]+=dj}
     delta.push([k,dst,src,j])
   }
   if(rule===2)for(let j=1;j<=16;j++){
     const a=2*Math.PI*rand(),k=Math.sqrt(1-.92**2)
     theta[j]=Math.atan2(.92*Math.sin(theta[j])+k*Math.sin(a),.92*Math.cos(theta[j])+k*Math.cos(a))
   }
   moves.push(delta)
 }
 const result={start,rule,type,frames,moves,attempts}
 if(runs.size>=6)runs.delete(runs.keys().next().value)
 runs.set(id,result)
 return result
}
export function state(run,time=0){
 const t=clamp(time,0,sweeps),k=Math.floor(t),q=(t-k)*run.attempts
 const map=run.frames[k].map.slice()
 let recent=null
 for(const event of run.moves[k]||[]){
   if(event[0]>=q)break
   map[event[1]]=event[3];recent=event
 }
 const m=measure(map,run.type)
 return {...m,t,map,type:run.type,index:1-m.fraction/run.frames[0].fraction,recent}
}
