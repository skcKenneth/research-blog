// The small drawing is a new deterministic timing experiment. The replay is separate.
export {counts,sweep,peakPairs,pairedCurves,meanField} from './data-records.mjs'
export const clamp=x=>Math.min(1,Math.max(0,x))
export const letters='ABCDEFGH'
export const defaults={mask:7,lag:0,focus:7,round:3}
export const links=[['AB','BC','CD','DE','EF','FH'],['BG','CG','EG'],['GH','DG']].map(row=>row.map(e=>[...e].map(c=>letters.indexOf(c))))
export const enabled=(mask,k)=>Boolean(mask&(1<<k))
export const blueRoute=[[0,1,0],[1,2,0],[2,3,0],[3,4,0],[4,5,0],[5,7,0]]
export const shortcut=[[0,1,0],[1,6,1],[6,7,2]]
export function schedule(path,lag){
 let next=0,prev=-1
 return path.map(([a,b,k])=>{
   const from=next,wait=prev<0||prev===k?0:lag,start=next+wait
   next=start+1
   const result={a,b,k,prev,from,start,end:next,wait}
   prev=k
   return result
 })
}
export function arrivals(mask,lag){
 // State of a copy includes its most recent layer. Pay on the next handoff.
 const d=new Map(),queue=[{i:0,k:-1,t:0,path:[]}]
 const best=Array(8).fill(null)
 while(queue.length){
   queue.sort((a,b)=>a.t-b.t||a.path.length-b.path.length)
   const c=queue.shift(),key=c.i+'-'+c.k
   if(d.has(key))continue
   d.set(key,c.t)
   if(best[c.i]===null)best[c.i]=c
   for(let k=0;k<links.length;k++)if(enabled(mask,k))for(const edge of links[k]){
     if(!edge.includes(c.i))continue
     const i=edge[0]+edge[1]-c.i
     const t=c.t+1+(c.k!==-1&&k!==c.k?lag:0)
     queue.push({i,k,t,path:[...c.path,[c.i,i,k]]})
   }
 }
 return best
}
export function solve(params={}){
 const p={...defaults,...params}
 const routes=arrivals(p.mask,p.lag),chosen=routes[p.focus]
 const times=routes.map(r=>r?.t??null)
 return {times,ready:times.filter(t=>t!==null&&t<=p.round).length,
    path:chosen?.path??[],steps:schedule(chosen?.path??[],p.lag),arrival:chosen?.t??null}
}
// A local calculation using only the named branch of the archived program.
export const logistic=v=>1/(1+Math.exp(-v))
export function local(){
 const degrees=links.map(es=>es.filter(e=>e.includes(1)).length)
 const active=links.map(es=>es.filter(e=>e.includes(1)&&(e.includes(0)||e.includes(6))).length)
 const sum=xs=>xs.reduce((s,x)=>s+x,0),k=sum(degrees),n=sum(active)
 const congestion=1/(1+n/k),beta=.08
 const [a,b]=degrees.map((v,i)=>v?beta*congestion*active[i]/v:0)
 const payoff=.5*k-.1,share=logistic(payoff)
 return {degrees,active,k,n,congestion,beta,a,b,overlap:a*b,any:a+b-a*b,payoff,share,review:.2,next:.2*share}
}
