// SI model values from the archived defaults. No physical calibration.
import {target,times,states,energy,changes,overview,probes} from './data-replay.mjs'
export {target,times,states,energy,changes,overview,probes}
export const lengths=[1,.8,.6],mass=[2,1.5,1],fractions=[.5,.4,.3]
export const allZero=[0,0,0]
export function arm(q){
 const points=[[0,0]],centers=[],angles=[]
 let a=0
 for(let i=0;i<3;i++){
  a+=q[i]
  const [x,y]=points[i],dx=lengths[i]*Math.cos(a),dy=lengths[i]*Math.sin(a)
  points.push([x+dx,y+dy])
  centers.push([x+dx*fractions[i],y+dy*fractions[i]])
  angles.push(a)
 }
 const V=centers.reduce((v,p,i)=>v+mass[i]*9.81*p[1],0)
 return {points,centers,angles,V}
}
const [x,y]=arm(target).points[2]
const reflected=2*Math.atan2(y,x)-target[0]
export const alternate=[reflected,-target[1],target.reduce((x,y)=>x+y,0)-reflected+target[1]]
export function inertia(q){
 const {centers,points}=arm(q)
 // Cartesian Jacobian dot products plus the archive's specified spin inertia.
 return q.map((_,i)=>q.map((_,j)=>{
  let total=0
  for(let k=Math.max(i,j);k<3;k++){
   const [x,y]=centers[k]
   total+=mass[k]*((x-points[i][0])*(x-points[j][0])+(y-points[i][1])*(y-points[j][1])+lengths[k]**2/12)
  }
  return total
 }))
}
export function oscillate(method,h,N){
 const out=[[1,0]]
 const rk=method==='rk4',a=rk?1-h*h/2+h**4/24:1,b=rk?h-h**3/6:h
 for(let i=0;i<N;i++){
  const [x,v]=out.at(-1)
  out.push([a*x+b*v,a*v-b*x])
 }
 return out
}
export const springs=[oscillate('euler',.2,30),oscillate('euler',.1,60),oscillate('rk4',.2,30)]
export const methods=[[0,'比例微分','PD'],[1,'計算力矩','Computed torque'],[2,'自適應','Adaptive']]
export const pose=(r,i)=>states[r][i].slice()
export const relative=q=>100*Math.max(...target.map((v,j)=>Math.abs((q[j]-v)/v)))
export function indexAt(ms){
 let a=0,b=times.length-1
 while(a<b){const k=Math.ceil((a+b)/2);if(times[k]>ms)b=k-1;else a=k}
 return a
}
export function sample({run,index}){
 const q=pose(+run,+index)
 const error=q.map((a,j)=>target[j]-a)
 const value=relative(q)
 return {q,error,value,inside:value<2,ms:times[index]}
}
export const fixed=(x,k=3)=>Math.abs(x)<.5*10**-k?(0).toFixed(k):x.toFixed(k).replace('-','−')
export const lab={
 title:['追到目標，留得住嗎？','Can the arm stay on target?'],
 intro:['重播三關節模型。虛線是固定目標，實線是模擬姿勢。切換控制器，逐點比較各關節誤差。每個誤差都低於相應目標大小的 2% 才算入界。','Replay the three-joint simulation. Compare the dashed target with the solid arm, then switch controllers. All three absolute errors must be below 2% of their target magnitudes.'],
 chapter:2,
 controls:[{key:'run',label:['控制器','Controller'],value:2,options:methods},{key:'index',label:['模型取樣時間','Model sample time'],min:0,max:times.length-1,value:indexAt(1264),step:1}],
 format(key,val){return key==='index'?(times[val]/1000).toFixed(3)+' s':String(val)},
 readout(p){
  const {ms,error,value,inside}=sample(p)
  const x=error.map(a=>fixed(a,4)).join(', '),t=(ms/1000).toFixed(3)+' s',e=value.toFixed(4)+'%'
  return [t+'。目標角減模擬角為 '+x+' rad。最大相對誤差 '+e+'，'+(inside?'全部入界。':'仍有關節在界外。'),
    t+'. Target minus simulated angles in rad are '+x+'. Largest relative error '+e+'. '+(inside?'All inside.':'Outside the band.')]
 }
}
