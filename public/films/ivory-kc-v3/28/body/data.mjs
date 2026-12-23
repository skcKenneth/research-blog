// Dimensionless redrawing of one fixed mathematical section. There are no
// equipment inputs, raw scenario rows or operating set-points in this module.
// x is shifted and scaled temperature, u is the fraction remaining. The
// manuscript's scalar residual in these units is X(x) - L(x).
export const draws=160, total=144, limit=8, high=142
export const initialSlice=28, checkSlice=50
export const rate=x=>Math.exp(.01625554096538906+24.983676414997078*x/(7+x))
export const conversion=x=>1-1/(1+rate(x))
export const removal=(x,j)=>.72895*x+.636935-.0048995*j
export const gap=(x,j)=>conversion(x)-removal(x,j)
const beta=4.184100418410042
const logSlope=x=>24.983676414997078*7/(7+x)**2
export function spectrum(x){
  const k=rate(x),a=-1-k,b=-conversion(x)*logSlope(x)
  const c=beta*k,d=beta*(-.72895-b)
  const trace=a+d,det=a*d-b*c,disc=trace*trace-4*det
  return {a,b,c,d,det,trace,disc,largest:(trace+Math.sqrt(Math.max(0,disc)))/2}
}
function zero(fn,a,b){
  let lo=fn(a)
  if(Math.abs(lo)<1e-14)return a
  if(Math.abs(fn(b))<1e-14)return b
  for(let i=0;i<55;i++){
    const m=.5*(a+b),r=fn(m)
    if(r*lo<=0)b=m
    else{lo=r;a=m}
  }
  return .5*(a+b)
}
const derivative=x=>conversion(x)*(1-conversion(x))*logSlope(x)-.72895
const bounds=[-1.5,zero(derivative,-1,0),zero(derivative,0,1.5),4.5]
// Split at both turning points to keep the narrow middle pair separate.
// The integer locations reproduce the fixed study sweep. Fractional j is
// solely an illustrative continuation between two displayed samples.
export function roots(j){
  const out=[]
  for(let i=1;i<bounds.length;i++){
    const lo=bounds[i-1],hi=bounds[i]
    if(gap(lo,j)*gap(hi,j)>0)continue
    const x=zero(t=>gap(t,j),lo,hi)
    if(out.length&&Math.abs(x-out.at(-1).x)<1e-9)continue
    const e=spectrum(x)
    out.push({x,level:conversion(x),growth:e.largest,stable:e.largest<0})
  }
  return out
}
export function bracket(points){
  const dx=6/(points-1),x=roots(checkSlice)[0].x
  const l=-1.5+dx*Math.floor((x+1.5)/dx)
  return [l,l+dx]
}
// A separate fixed-section teaching trajectory, parameterized in normalized
// time. This is not the study's recorded independent BDF discrepancy.
export function path(steps=40000){
  const p=[[0,1]],h=1/steps
  let x=0,u=1
  for(let n=1;n<=7*steps;n++){
    const r1=rate(x)*u,a1=beta*(r1-removal(x,checkSlice)),b1=1-u-r1
    const v2=u+.5*h*b1,w2=x+.5*h*a1,r2=rate(w2)*v2,a2=beta*(r2-removal(w2,checkSlice)),b2=1-v2-r2
    const v3=u+.5*h*b2,w3=x+.5*h*a2,r3=rate(w3)*v3,a3=beta*(r3-removal(w3,checkSlice)),b3=1-v3-r3
    const v4=u+h*b3,w4=x+h*a3,r4=rate(w4)*v4,a4=beta*(r4-removal(w4,checkSlice)),b4=1-v4-r4
    x+=h*(a1+2*a2+2*a3+a4)/6
    u+=h*(b1+2*b2+2*b3+b4)/6
    if(n%(steps/1000)===0)p.push([x,u])
  }
  return p
}
// New anonymous reductions by exact flag count. Only the number of candidates
// and the top 10th percentile score in each eligible bin enter the animation.
// A genuine empty bin has null score. Scores are rounded after selection.
export const bins=[[11,.040819],[6,1.110344],[5,1.236059],[9,1.258679],[0,null],[1,.139541],[1,1.202067],[3,.932239],[2,.764573]].map(([size,score],flags)=>({flags,size,score}))
export function choose(cap){
  let count=0,best=null
  for(const row of bins){
    if(row.flags>cap)break
    count+=row.size
    if(row.size&&(!best||row.score>best.score))best=row
  }
  return {cap,count,flags:best.flags,score:best.score}
}
export const A=1.7930044549939572,B=1.2931507460775522
export const loss=1-B/A,low=choose(limit).flags
