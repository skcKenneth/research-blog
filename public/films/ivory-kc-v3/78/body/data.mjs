// Discrete rack experiment. No concurrent trips. A reservation is required at departure.
export const range=n=>Array.from({length:n},(_,i)=>i)
export const sum=a=>a.reduce((s,v)=>s+v,0)
export const fmt=(v,n=2)=>(Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('-','−')
export const peaks=[[0,'早上 A → B','Morning A → B'],[1,'傍晚 B → A','Evening B → A']]
export function plan({peak=0,extra=0,move=0,requests=6}={}){
 const cap=[6,6+extra],start=[2+move,5-move]
 const available=start[peak],space=cap[1-peak]-start[1-peak]
 const served=Math.min(requests,available,space)
 return {peak,cap,extra,move,requests,start,available,space,served,miss:requests-served,
         end:start.map((n,i)=>n+(peak===i?-1:1)*served)}
}
// Return the state of a single discrete event. Departure removes one unit, then arrival deposits it.
export function state(peak,m,rides=0,extra=0,requests=6){
 const move=Math.trunc(m),trip=Math.floor(rides),r=plan({peak,move,extra,requests})
 const truck=Math.abs(m-move)>1e-8,travelling=truck||rides-trip>1e-8
 const u=truck?Math.abs(m-move):rides-trip,from=truck?+(m>0):peak,to=1-from
 const stock=r.start.map((n,i)=>n+(i===peak?-1:1)*trip)
 if(travelling)stock[from]--
 return {...r,stock,road:+travelling,truck,from,to,u,trip}
}
export const lab={
 title:['早上搬四輛，傍晚也一樣嗎？','Do four transfers work in both directions?'],
 intro:['兩站各有六個車樁，A 站兩輛、B 站五輛。每輪先調車再逐程預留空樁。比較相同要求下原來和調動後的完成量。每次轉換時段均重設起始庫存。','Both racks start with six docks. A has two bikes and B has five. Add any extra docks to B, transfer bikes, then reserve a dock before each trip. Each scenario starts afresh. Compare the same requests with and without the transfer.'],
 chapter:2,
 controls:[
  {key:'peak',label:['時段與方向','Period and direction'],options:peaks,value:0},
  {key:'move',label:['調動單車','Truck transfer'],min:-1,max:4,step:1,value:4},
  {key:'extra',label:['B 站新增車樁','Extra docks at B'],min:0,max:2,step:1,value:0},
  {key:'requests',label:['同向要求','Requests'],min:1,max:9,step:1,value:6}
 ],
 format(k,v){return k==='move'?v===0?'0':(v<0?'A → B   ':'B → A   ')+Math.abs(v):String(v)},
 readout(p){
  const a=plan({...p,move:0}),r=plan(p),s=a.served+' → '+r.served
  return ['可完成 '+s+' 程，調動後仍有 '+r.miss+' 次未滿足。起點可用 '+r.available+' 輛，終點空樁 '+r.space+' 個。完成行程後 A、B 站各有 '+r.end.join('、')+' 輛。',
          'Trips served '+s+'. Unserved after transfer '+r.miss+'. Starting bikes '+r.available+', return spaces '+r.space+'. After the rides A and B hold '+r.end.join(' and ')+' bikes.']
 }
}
export const sites=[[0,0],[.010,0]],groups=[[-.005,0,30],[.005,.003,20],[.015,-.001,40],[.010,.009,10]]
export const radius=.0075
export function cover(a,b){
 const captured=groups.map(([x,y,n])=>sites.some(([u,v],i)=>Math.hypot(x-u,y-v)<=[a,b][i]&&[a,b][i]>0)?n:0)
 return {captured,total:sum(captured)}
}
export const records=[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>({a,b,coverage:cover(a*radius,b*radius).total,cost:(a+b)*200000}))
export const point=h=>[Math.cos(Math.PI*h/12),Math.sin(Math.PI*h/12)]
export const mean=(last,past=false)=>(46+(past?2:last))/24
export const prices=[6.667251267743031,22.49999426756923,199.98745245308717]
export const bundles=prices.map((v,i)=>v*(i?1:30))
export function gini(v){
 const total=sum(v)
 return total?sum(v.flatMap(x=>v.map(y=>Math.abs(x-y))))/(2*v.length*total):0
}
export const elasticity=[-.3,-.45,-.6]
export const response=(ratio,e)=>ratio**e
export const gross=(n,p=.6)=>n*p*2.3*.255
export const annual=(days=90)=>gross(860587*90/days)/1000
export const archive={r2:.8713547942707743,days:75,stations:20,placed:5,reported:0,moved:3.1,rate:.031,trips:860587,tonnes:302.8}
