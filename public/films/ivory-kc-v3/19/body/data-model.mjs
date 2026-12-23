import {rows} from './data-results.mjs'
export {rows}
export const example=rows[4]
export const defaults=Object.freeze({s:1,theta:.25,form:1,stage:2})
export const formNames=[['對角','Diagonal'],['完整','Full']]
export const stages=[['只看抽樣','Samples only'],['只驗左端','Left end only'],['驗證兩端','Check both ends'],['改用密網格最小值','Target the dense minimum']]
export const verdicts={
  samples:['只有抽樣證據','Finite samples only'],left:['尚欠右端','Right end unchecked'],
  all:['涵蓋整段','Entire segment covered'],fail:['這個 P 未能通過','This P fails the check'],
  fragile:['裕量不足以判定','No clear margin'],same:['兩端重合','Endpoints coincide']
}
export const blend=(a,b,t)=>a.map((v,i)=>(1-t)*v+t*b[i])
export const family=(r,theta)=>blend(r.ends[0],r.ends[1],theta)
export const sum=(x,y)=>x[0]*y[0]+x[1]*y[1]
export function mul([a,b,c,d],[x,y]){return [a*x+b*y,c*x+d*y]}
export const quad=(P,x)=>sum(x,mul(P,x))
export const unit=a=>[Math.cos(a),Math.sin(a)]
export function eigen([a,b,c,d]){
  // Either a symmetric matrix or a real 2-by-2 Metzler matrix here.
  const f=(a+d)/2,q=Math.sqrt(((a-d)/2)**2+b*c)
  return [f-q,f+q]
}
export const spectral=A=>-eigen(A)[1]
export const decay=(r,theta)=>spectral(family(r,theta))
export function residual([a,b,c,d],[p,q,_,r],alpha){
  const cross=b*p+c*r+(a+d+2*alpha)*q
  return [2*((a+alpha)*p+c*q),cross,cross,2*((d+alpha)*r+b*q)]
}
// Maximum eigenvector direction for a real symmetric 2 by 2 matrix.
export const angle=([a,b,c,d])=>.5*Math.atan2(b+c,a-d)
export function contour(P,phi,v=1){
  const x=unit(phi),scale=Math.sqrt(v/quad(P,x))
  return [x[0]*scale,x[1]*scale]
}
// exp(A t) x0 via two real, distinct eigenvalues of this family.
export function evolve(A,t,x0){
  const [u,v]=eigen(A),lo=Math.exp(u*t),hi=Math.exp(v*t),f=(hi-lo)/(v-u)
  return mul(A,x0).map((a,j)=>lo*x0[j]+f*(a-u*x0[j]))
}
// Roots of det(-(A'P + P A)/2 - alpha P) = 0.
export function limit(A,P){
  const [a,b,_,d]=residual(A,P,0).map(x=>-.5*x)
  const [p,q,,r]=P,x=p*r-q*q,y=d*p+a*r-2*b*q,z=a*d-b*b
  return (y-Math.sqrt(Math.max(0,y*y-4*x*z)))/(2*x)
}
export function measure(params){
  const {s,theta,stage,form}=params,row=rows[Math.round(s*4)],model=row.forms[form],P=model.P
  const alpha=stage===3?row.dense:model.alpha
  const A=family(row,theta),d=spectral(A),positive=eigen(P)[0]>0
  const L=row.ends.map(a=>residual(a,P,alpha)),values=L.map(m=>eigen(m)[1])
  const current=residual(A,P,alpha),largest=eigen(current)[1],direction=unit(angle(current))
  const tests=L.map(m=>quad(m,direction))
  const worst=Math.max(...values)
  // Never promote the unbuffered diagnostic to a verified benchmark result.
  const verdict=stage===0?'samples':stage===1?(s===0?'same':'left'):
    stage===3&&Math.abs(worst)<=1e-10?'fragile':positive&&alpha>0&&worst<=0?'all':'fail'
  return {s,theta,stage,form,P,alpha,positive,row,A,d,L,values,largest,direction,tests,verdict,current}
}
export const expo=v=>{
  if(Math.abs(v)<1e-14)return '≈ 0'
  return v.toExponential(2).replaceAll('-','−')
}
export const lab={
  chapter:5,
  title:['改一點，還能保證嗎？','Does a tiny change matter?'],
  intro:['先把檢查步驟調回「只看抽樣」，再逐一驗證兩端。移動 θ 看該點的譜衰減率。最後保持同一個 P，改用密網格最小值，留意殘差的正負。',
    'Start with samples only, then check one end and both ends. Move θ to read the local spectral rate. Finally use the dense minimum with the same P. Watch the signs of the residual eigenvalues.'],
  controls:[
    {key:'s',label:['失衡級別 s','Stress s'],options:rows.map(r=>[r.s,r.s.toFixed(2),r.s.toFixed(2)]),value:1},
    {key:'form',label:['能量矩陣 P','Energy matrix P'],options:formNames.map((n,i)=>[i,...n]),value:1},
    {key:'stage',label:['檢查步驟','Check'],options:stages.map((n,i)=>[i,...n]),value:2},
    {key:'theta',label:['右端權重 θ','Right weight θ'],min:0,max:1,step:.05,value:.25}
  ],
  format(k,v){return k==='theta'?Number(v).toFixed(2):String(v)},
  readout(p){
    const q=measure(p)
    return [0,1].map(i=>{
      const summary='θ = '+q.theta.toFixed(2)+' · d = '+q.d.toFixed(8)+' · '
      if(q.stage===0)return summary+(i?'25-point min ':'25 點最小值 ')+q.row.low.toFixed(8)+' · '+verdicts.samples[i]
      return summary+'α = '+q.alpha.toFixed(10)+' · '+(i?'Largest residual eigenvalue':'殘差最大特徵值')+
        (i?' · left ':' · 左 ')+expo(q.values[0])+(i?' · right ':' · 右 ')+(q.stage===1?'?':expo(q.values[1]))+
        ' · '+verdicts[q.verdict][i]
    })
  }
}
