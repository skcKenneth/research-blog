// Station choice uses archived synthetic geometry. Trips and inventory below are a teaching example.
import {points} from './data-series.mjs'
export const ids=[4,8,6],homes=[0,0,1,2,2,2],defaults={site:1,move:3,bays:8}
const int=(x,a,b)=>Math.min(b,Math.max(a,Math.round(x)))
export function distance(a,b){return Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1])}
export function catchment(site,r=.5){
 const hit=ids.map(id=>distance(ids[site],id)<=r)
 const people=ids.reduce((n,id,i)=>n+(hit[i]?points[id][2]:0),0)
 const requests=homes.map(h=>hit[h]),reachable=requests.filter(Boolean).length
 return {hit,people,requests,reachable}
}
export function plan(input={}){
 const p={...defaults,...input},site=int(p.site,0,2),move=int(p.move,0,5),bays=int(p.bays,7,10)
 const c=catchment(site),a=2+move,b=7-move,spaces=bays-b
 const rides=Math.min(c.reachable,a,spaces)
 const riders=c.requests.map((v,i)=>v&&c.requests.slice(0,i+1).filter(Boolean).length<=rides)
 return {...c,site,move,bays,a,b,spaces,rides,riders,miss:6-rides,endA:a-rides,endB:b+rides}
}
export const response=p=>[6*(1-.5*(p-1)),6/Math.sqrt(p),6*Math.exp(-.5*(p-1))]
export const score=(miss,n)=>Math.max(0,1-miss/n)
