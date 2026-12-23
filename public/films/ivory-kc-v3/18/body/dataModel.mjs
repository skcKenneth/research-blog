import {study} from './dataStudy.mjs'
const {PI,sin,cos,sqrt,abs}=Math
const k=PI**2
export function model(N,phi=0,prior=false){
  const C=prior?14000:4,S=prior?42:1
  const a=.5*(k*k+480-N*k),b=176*N*.18*PI/105*sin(phi),d=.5*(.94*16*k*k+480-4*N*k*(1+.09*cos(phi)))
  const u=.375*(C+S*k*k),v=.375*(C+16*S*k*k),w=.75*(C+4*S*k*k)
  return {N,C,S,phi,a,b,d,u,v,w}
}
export function energy({a,b,d,u,v,w},[x,y]){
  return (a*x*x+d*y*y)/2+b*x*y+(u*x**4+v*y**4+2*w*x*x*y*y)/4
}
export function gradient({a,b,d,u,v,w},[x,y]){
  return [x*(a+u*x*x+w*y*y)+b*y,y*(d+v*y*y+w*x*x)+b*x]
}
export function curvature({a,b,d,u,v,w},[x,y]){
  const A=a+3*u*x*x+w*y*y,D=d+3*v*y*y+w*x*x,B=b+2*w*x*y
  const r=Math.hypot(A-D,2*B),eigen=[(A+D-r)/2,(A+D+r)/2]
  return {A,D,B,eigen,index:eigen.filter(x=>x< -1e-7).length,near:eigen.some(x=>abs(x)<=1e-7)}
}
export function squared({a,b,d,u,v,w}){
  if(b!==0)throw Error('Only zero phase admits this squared-axis enumeration')
  const det=u*v-w*w
  return [(w*d-v*a)/det,(w*a-u*d)/det]
}
export function census(M){
  const {a,d,u,v}=M,[s,t]=squared(M),rows=[]
  const add=(key,x,y)=>{
    const q=[x,y],H=curvature(M,q)
    rows.push({key,q,H,index:H.index,min:H.index===0&&!H.near,E:energy(M,q)})
  }
  add('o',0,0)
  if(a< -1e-10)for(const x of [-1,1])add(x>0?'R':'L',x*sqrt(-a/u),0)
  if(d< -1e-10)for(const y of [-1,1])add(y>0?'U':'D',0,y*sqrt(-d/v))
  if(s>1e-10&&t>1e-10)for(const x of [-1,1])for(const y of [-1,1])add((x>0?'R':'L')+(y>0?'U':'D'),x*sqrt(s),y*sqrt(t))
  return rows
}
export function strip(q,t){return q.reduce((z,v,j)=>z+v*sin((j+1)*PI*t),0)}
export const order=['L','R','D','U']
export const recorded=(type,rep,idx)=>type&&idx<5?study.axes[idx]:study.starts[rep][idx]
export function inspect({load,type,bank,count}){
  const rep=bank-1,returns=study.hits[load][rep+10*type].slice(0,count)
  const found=order.filter(k=>returns.includes(k)),missed=order.filter(k=>!returns.includes(k))
  const q=recorded(type,rep,count-1)
  const outcome=returns.at(-1),node=census(model(load)).find(c=>c.key===outcome)
  return {q,outcome,node,found,missed,returns}
}
export function turnPoint(phi,t){
  const f=({a,b,d,u,v,w})=>-b*v*t**4+(d*w-a*v)*t**3+(d*u-a*w)*t+b*u
  const f0=f(model(0,phi)),N=f0/(f0-f(model(1,phi)))
  const {a,b,u,w}=model(N,phi),x=sqrt(-(a+b*t)/(u+w*t*t))
  return {N,q:[x,t*x]}
}
export function complete(load,type,count){
  return Array.from({length:10},(_,j)=>inspect({load,type,count,bank:j+1}).found.length)
}
