import {data} from './data-replay.mjs'
export {data}
export const order=['uniform','dwr','residual']
export const sup=['uniform','residual','dwr']
export const names={ref:['參考解','Reference'],uniform:['均勻','Uniform'],residual:['殘差','Residual'],dwr:['目標導向','DWR'],pilot:['試算','Pilot']}
export const tol=1.5
export const cutoff=data.ref.event+tol
export const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
const mix=(x,y,p)=>x+p*(y-x)
export function kinematics(t){
  const r=1/(1+Math.exp((45-t)/8)),b=1+.45*r,L=Math.exp(.01*t)*b
  return {L,relative:.01+.45*r*(1-r)/(8*b),scale:1/(L*L)}
}
export function sample(key,t){
  const {rows,mesh}=data[key]
  t=clamp(t,rows[0][0],rows.at(-1)[0])
  let l=0,r=rows.length-1
  while(r-l>1){
    const i=(l+r)>>1
    if(rows[i][0]>t)r=i
    else l=i
  }
  const a=rows[l],b=rows[r],u=(t-a[0])/(b[0]-a[0])
  const field=j=>a[j].map((v,i)=>mix(v,b[j][i],u)/10000)
  const g=mix(a[3],b[3],u)
  // Interpolate modal powers, then impose the recorded difference to remove
  // last-place error at the stored zero. Signs are fixed on these trajectories.
  const sum=mix(a[1]**2+a[2]**2,b[1]**2+b[2]**2,u)
  const a6=Math.sqrt(Math.max(0,(sum-g)/2)),a7=-Math.sqrt(Math.max(0,(sum+g)/2))
  return {t,mesh,a6,a7,g,u:field(4),v:field(5)}
}
export function inspect(key,t,x){
  const frame=sample(key,t)
  const {mesh,u}=frame
  const e=clamp(mesh.findIndex(z=>z>x)-1,0,mesh.length-2)
  const i=x>=1?mesh.length-2:e
  const h=mesh[i+1]-mesh[i]
  return {frame,i,h,value:mix(u[i],u[i+1],clamp((x-mesh[i])/h,0,1))}
}
export function choice(params){
  const p={...defaults,...params}
  const key=sup[p.scheme],t=p.time,x=p.mark
  const ref=inspect('ref',t,x),trial=inspect(key,t,x),pilot=inspect('pilot',t,x)
  const event=data[key].event,gap=event-data.ref.event
  return {key,t,x,ref,trial,pilot,event,gap,passed:Math.abs(gap)<=tol}
}
export function bisected(key){
  const mesh=data[key].mesh
  return Array.from({length:24},(_,i)=>i).filter(i=>mesh.some(x=>Math.abs(x-(i+.5)/24)<1e-10))
}
export const defaults=Object.freeze({scheme:0,time:47,mark:.4,coarse:1})
export const lab={
  chapter:4,
  title:['哪張網格先過零？','Which mesh crosses first?'],
  intro:[
    '拖動時間，觀察左邊波形和右邊的過零時刻。選擇另一張 36 格網格，再打開 24 格試算比較。移動左圖的垂直線，查看不同位置的數值。數值取自原設定重播的插值。',
    'Move time to compare the field and its zero crossing. Choose a 36-element mesh and overlay the 24-element pilot. Move the vertical line in the left plot to inspect different positions. Values interpolate a replay of the original study.'
  ],
  controls:[
    {key:'scheme',label:['正式網格','Production mesh'],value:0,options:[[0,'均勻','Uniform'],[1,'殘差','Residual'],[2,'目標導向','DWR']]},
    {key:'time',label:['模擬時間','Simulation time'],min:42,max:54,step:.01,value:47},
    {key:'mark',label:['空間位置','Position'],min:0,max:1,step:.01,value:.4},
    {key:'coarse',label:['24 格試算','24-element pilot'],value:1,options:[[1,'疊加','Overlay'],[0,'隱藏','Hide']]}
  ],
  format(k,v){return v.toFixed(2)},
  readout(p){
    const {key,t,x,ref,trial,pilot,event,gap}=choice(p)
    const a=y=>y.toFixed(3),b=y=>y.toFixed(2)
    return [0,1].map(i=>'t = '+b(t)+' · ξ = '+b(x)+' · u '+names.ref[i]+' '+a(ref.value)+
      ' | '+names[key][i]+' '+a(trial.value)+(p.coarse?' | '+names.pilot[i]+' '+a(pilot.value):'')+
      ' · h = '+trial.h.toFixed(4)+' · G = '+a(trial.frame.g)+
      (i?' · Crossing ':' · 過零 ')+event.toFixed(4)+(i?' · delay ':' · 延遲 ')+gap.toFixed(4)+
      (i?' exceeds the 1.5 limit.':' 超出 1.5 上限。'))
  }
}
