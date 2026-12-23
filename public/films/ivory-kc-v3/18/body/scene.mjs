// One strip, one pair of coordinates. q is cue time. Sweeps of trial shapes,
// directional sections and coordinate changes do not trace optimizer iterates.
import {study} from './dataStudy.mjs'
import {model,energy,census,squared,strip,recorded,inspect,order,turnPoint} from './dataModel.mjs'
export const nativePalette=true
const paper='#FBF6E9',wine='#7A1E3A',ink='#231F23',grey='#625659',rule='#D0C0AE',gold='#875607',
  rose='#A12B4B',violet='#494A90',teal='#086C70'


const starts=[0,6,13,27,34,40,46,52,61]
const {sin,cos,sqrt,abs}=Math
const pi=Math.PI,seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const sat=x=>Math.max(0,Math.min(1,x))
const mix=(a,b,r)=>a+(b-a)*r
const at=(x,a,b)=>{const r=sat((x-a)/(b-a));return r*r*(3-2*r)}
const move=(a,b,r)=>a.map((z,j)=>mix(z,b[j],r))
const add=([x,y],u,v)=>[x+u,y+v]
const pick=(s,zh,en)=>s.lang==='zh'?zh:s.lang==='en'?en:zh+'  '+en
function state(s){
 const q=starts[s.chapter]+s.cue+sat(s.u)
 const S=(a,b)=>at(q,a,b),E=(a,b,c,d)=>S(a,b)*(1-S(c,d))
 const K=(...v)=>{for(let i=2;i<v.length;i+=2)if(q<=v[i])return mix(v[i-1],v[i+1],S(v[i-2],v[i]));return v.at(-1)}
 return {...s,q,S,E,K}
}
function fade(c,u,draw){if(u<.0002)return;c.save();const a=c.globalAlpha;c.globalAlpha=a*sat(u);draw();c.restore();c.globalAlpha=a}
function clip(c,x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function label(c,v,x,y,k=30,col=ink,align='center',math=false){
 c.font=math?'400 '+k+'px "Cambria Math","Microsoft JhengHei","Segoe UI Symbol",serif':
 '600 '+k+'px "Microsoft JhengHei","Segoe UI Symbol","Cambria Math",Arial,sans-serif'
 c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(String(v),x,y)
}
const eq=(c,v,x,y,k=35,col=ink,align='center')=>label(c,v,x,y,k,col,align,true)
const word=(c,s,zh,en,x,y,k=25,col=grey,align='center')=>label(c,pick(s,zh,en),x,y,k,col,align)
function path(c,pts,col=ink,w=3,pat=[]){
 if(pts.length<2)return
 c.beginPath();c.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
 if(!w){c.closePath();c.fillStyle=col;c.fill();return}
 c.lineWidth=w;c.strokeStyle=col;c.setLineDash(pat);c.stroke();c.setLineDash([])
}
const line=(c,a,b,col=grey,w=2,d=[])=>path(c,[a,b],col,w,d)
const guide=(c,a,b,col=grey,w=2)=>line(c,a,b,col,w,[5,7])
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function ball(c,p,col,r=6,w=0){
 if(r<=0)return;c.beginPath();c.arc(...p,r,0,2*pi)
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function glow(c,p,col=gold,r=7){
 for(const i of [3.3,2.4,1.7])ball(c,p,col+'16',r*i)
 ball(c,p,paper,r+2);ball(c,p,col,r)
}

function grad(c,a,b,k,l){
 const g=c.createLinearGradient(...a,...b)
 if(!g)return k
 g.addColorStop(0,k);g.addColorStop(1,l);return g
}
function arrow(c,a,b,col=wine,w=3,h=13){
 const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)
 if(n<.1)return
 const r=Math.min(.62,h/n),x=r*dx,y=r*dy
 line(c,a,add(b,-.6*x,-.6*y),col,w)
 path(c,[b,add(b,-x-.43*y,-y+.43*x),add(b,-x+.43*y,-y-.43*x)],col,0)
}
function ruler(c,a,b,col=gold,w=3){
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),x=7*Math.sin(angle),y=7*Math.cos(angle)
 line(c,a,b,col,w);for(const p of [a,b])line(c,add(p,-x,y),add(p,x,-y),col,w)
}


const fixed=(a,n=2)=>(abs(a)<.5*10**-n?0:a).toFixed(n).replace('-','−')
const points=(a,b,n,f)=>arr(n+1,i=>f(mix(a,b,i/n),i/n))
const point=q=>'('+q.map(x=>fixed(x,3)).join(', ')+')'
const codeName={L:'−q₁',R:'+q₁',U:'+q₂',D:'−q₂',o:'0'}
const labels=row=>row.map(k=>codeName[k]).join(', ')

export const lab={
 chapter:7,title:['逐個重播起點','Replay each recorded start'],
 intro:['重播零相位兩模態的已存最小化結果。選載荷、起點組別和次序。細點顯示至今採用的起點，帶點圓環標記當前起點，菱形標記它返回的平衡。實心圈是累積找回的極小值，空心圈是尚未找回的極小值。試比較第 1 組的 32、64、128 個起點。','Replay recorded zero-phase two-mode minimizations. Pick a load, bank and prefix length. Small dots are starts. The ring with a dot marks the current start. A diamond marks its return. Filled circles show recovered minima. Hollow circles mark missing minima. Try 32, 64 and 128 starts in bank 1.'],
 controls:[
 {key:'count',label:['用到第幾個起點','Starts included'],min:1,max:128,step:1,value:32},
 {key:'load',label:['平均載荷','Mean load'],options:[[76,'76','76'],[80,'80','80']],value:76},
 {key:'type',label:['起點配置','Start design'],value:0,options:[[0,'高斯隨機','Gaussian'],[1,'保留原點和坐標軸','Origin and axes included']]},
 {key:'bank',label:['配對組別','Paired bank'],min:1,max:10,step:1,value:1}],
 readout(p){
   const r=inspect(p),start=point(r.q),target=codeName[r.outcome],lost=labels(r.missed)
   return ['起點 '+start+'，返回 '+(target==='0'?'原點，並非極小值':target)+'。已找回 '+r.found.length+'/4 個極小值。'+(lost?'尚缺 '+lost+'。':'已找齊。')+' 顯示起點和終點，沒有紀錄中途軌跡。',
    'Start '+start+' returned '+(target==='0'?'the origin, which is not a minimum':target)+'. Recovered '+r.found.length+'/4 minima. '+(lost?'Missing '+lost+'.':'All four found.')+' Only endpoints are shown.']
 }
}

const sample=(f,n=120)=>seq(n+1,i=>f(i/n))
const neg=q=>q.map(x=>-x)
const col=m=>m.min?teal:m.index===1?gold:violet
const local=(R,key)=>R.find(a=>a.key===key)
function diamond(c,p,r=17,hue=gold){
 const a=[add(p,0,-r),add(p,r,0),add(p,0,r),add(p,-r,0),add(p,0,-r)]
 path(c,a,paper,8);path(c,a,hue,3.8)
}
function symbol(c,p,m,r=10,on=true){
 const hue=on?col(m):rose
 if(m.min||m.H.near){
   ball(c,p,paper,r+3)
   if(on&&m.min)ball(c,p,hue,r)
   else ball(c,p,hue,r-1.3,3.3)
 }else{
   const seg=m.index===1?[[.87,.87],[.87,-.87]]:[[1.13,0],[0,1.13]]
   for(const w of [8.5,4.4])for(const [x,y] of seg)line(c,add(p,x*r,y*r),add(p,-x*r,-y*r),w>5?paper:hue,w)
 }
}
function ribbon(c,z,x,y,w,h,hue=wine,d=13,cut=1,shape=t=>strip(z,t)){
 const V=t=>[x+(t-.5)*w,y-h*shape(t)],crown=sample(i=>V(i*cut),154)
 const a=crown.map(p=>add(p,-d*.68,d*.47)),b=crown.map(p=>add(p,d*.68,-d*.47))
 path(c,[...a,...b.slice().reverse()],grad(c,[0,y-80],[0,y+80],hue+'50',hue+'A5'),0)
 path(c,a,hue,d*.12+1.4);path(c,b,hue,d*.13+1.5)
 for(let i=0;i<a.length;i+=7)line(c,a[i],b[i],hue+'8B',1.2)
 path(c,crown,hue,d*.12+1.7)
 return V
}
function bend(c,z,x,y,w,h,hue=wine,d=15){
 guide(c,[x-w/2,y],[x+w/2,y],grey+'80')
 const V=ribbon(c,z,x,y,w,h,hue,d)
 for(const t of [0,1]){ball(c,V(t),paper,8);ball(c,V(t),ink,5)}
 return V
}
// On each ray solve Q r⁴ + 2 K r² = 4 E. Split negative sublevels where
// the two positive radii coalesce. Reflecting one quadrant is exact at φ=0.
const angles=seq(119,i=>[cos(i*pi/236),sin(i*pi/236)])
const depths=[.20,.08,0,-.05,-.10,-.16,-.22,-.28,-.30,-.305,-.31,-.36,-.44,-.52,-.61,-.70,-.79,-.88,-.95,-.99]
const palette=['#F6EBDF','#F3E4D7','#EEDBCD','#EAD0C7','#E6C3BF','#DFB5B5','#D9A8AA','#D29CA2','#D0979D','#CD929A','#C98D96','#C4848F','#BB7986','#B16B7B','#A85C70','#9F4E64','#963E58','#8B304C','#7D203F','#691333']
const cache=new Map()
function levels(M,R){
 const key=M.N+'/'+M.C
 if(cache.has(key))return cache.get(key)
 const {a,d,u,v,w}=M,base=-Math.min(...R.map(m=>m.E))
 const rays=angles.map(([x,y])=>[x,y,a*x*x+d*y*y,u*x**4+2*w*x*x*y*y+v*y**4])
 const out=[]
 for(const [i,h] of depths.entries()){
   let top=[],bottom=[]
   const emit=()=>{if(top.length>1)out.push({top,bottom,i});top=[];bottom=[]}
   for(const [x,y,k,Q] of rays){
     const disc=k*k+4*Q*h*base
     if(disc<0){emit();continue}
     const r=sqrt(disc),A=sqrt((r-k)/Q),B=sqrt(Math.max(0,(-r-k)/Q))
     top.push([x*A,y*A]);if(h<0)bottom.push([x*B,y*B])
   }
   emit()
 }
 if(cache.size>=8)cache.delete(cache.keys().next().value)
 cache.set(key,out)
 return out
}
function atlas(c,M,x=640,y=310,sx=165,sy=150,opacity=1,roll=1){
 const R=census(M),pos=([a,b])=>[x+sx*a,y-sy*b]
 fade(c,opacity,()=>{
   const rows=levels(M,R)
   for(const {top,bottom,i} of rows){
     const k=sat(roll*1.31-.31*i/depths.length)
     if(k<.001)continue
     fade(c,k,()=>{
       for(const u of [-1,1])for(const v of [-1,1]){
         const f=([a,b])=>pos([a*u*(.4+.6*k),b*v])
         const a=top.map(f),b=bottom.map(f)
         const poly=[...a,...(b.length?b.slice().reverse():[[x,y]])]
         path(c,poly,palette[i],0)
         if(i%2===0){
           const hue=i>10?paper+'48':wine+'50'
           path(c,a,hue,1.35);path(c,b,hue,1.35)
         }
       }
     })
   }
   const dx=2.45*sx*(M.C===4?1:.077),dy=1.62*sy*(M.C===4?1:.16)
   guide(c,[x-dx,y],[x+dx,y],ink+'98',1.8)
   guide(c,[x,y-dy],[x,y+dy],ink+'98',1.8)
 })
 return {M,R,pos,x,y,sx,sy}
}
function roots(c,A,fn=()=>1,size=10){
 for(const m of A.R)fade(c,fn(m),()=>symbol(c,A.pos(m.q),m,size))
}
function sweep(c,m,p,t){
 const r=16+12*t
 ball(c,p,paper,r,6);ball(c,p,col(m),r,2.8)
}


// Each shape contracts to its signed point. Use the same three selections at
// the opening and the close to distinguish three possible denominators.
function choose(c,s,A,r,alpha=1){
 const filter=[m=>m.E< -200,m=>m.min,()=>true],a=[[2,'最低','Lowest'],[4,'谷底','Minima'],[9,'平衡','Equilibria']]
 fade(c,alpha,()=>{
   const stage=seq(3,i=>1-at(abs(r-i),0,1))
   for(const m of A.R){
     const w=stage.reduce((v,f,i)=>v+(filter[i](m)?f:0),0)
     fade(c,w,()=>sweep(c,m,A.pos(m.q),w*.5))
   }
   for(const [j,[n,z,e]] of a.entries()){
     const w=stage[j],x=946+12*w,y=166+148*j,hue=w>.3?wine:grey
     fade(c,.55+.45*w,()=>{
       eq(c,n,x,y,51+13*w,hue,'left')
       word(c,s,z,e,x+57,y,26,hue,'left')
     })
     line(c,[x,y+45],[x+244*w,y+45],wine,3)
   }
 })
}
function first(c,s){
 const {q,S,E,K}=s,M=model(80-6*S(13,13.92))
 const open=S(1.72,2.62),homing=S(3.78,4.42),fold=S(5.57,6.5)
 const x=640-163*homing-111*fold
 const A=atlas(c,M,x,310,173-23*homing-34*fold,152,open,S(1.92,3.73))
 const m=A.R[4]
 fade(c,1-S(2.41,2.69),()=>{
   const w=(985-146*S(0,.95))*(1-open),h=159*S(0,.96)*(1-open)
   const y=310-open*m.q[1]*A.sy
   guide(c,[640-w/2,y],[640+w/2,y],grey+'80')
   ribbon(c,m.q,640,y,w,h,wine,26*(1-open))
   fade(c,S(.9,1.12),()=>{
     const reverse=1-2*S(1,1.78)
     ribbon(c,m.q,640,620-y,w,h*reverse,teal,23*(1-open))
   })
   fade(c,1-S(.93,1.28),()=>{
     for(const j of [-1,1])arrow(c,[640+j*591,310],[640+j*(w/2+29),310],wine,7,20)
   })
   fade(c,E(1.2,1.7,1.96,2.29),()=>eq(c,'E(q) = E(−q) ≈ '+fixed(m.E),640,561,37,wine))
 })
 const show=S(1.93,2.5)*(1-S(5.64,6.14))
 fade(c,show,()=>{
   for(const [j,m] of A.R.entries()){
     const point=A.pos(m.q),i=(j+5)%9
     fade(c,S(2.15+i*.075,2.35+i*.075),()=>{
       fade(c,E(2.24+i*.075,2.36+i*.075,3.04,3.2),()=>sweep(c,m,point,.55))
       symbol(c,point,m,11)
     })
   }
   fade(c,E(2.7,2.99,3.7,4.08),()=>{
     eq(c,'∇E = 0',100,88,36,ink,'left')
     word(c,s,'9 個平衡','9 equilibria',100,134,29,wine,'left')
     const u=S(3,3.93),z=m.q.map(x=>u*x),p=A.pos(z)
     line(c,[A.x,A.y],p,paper,5);line(c,[A.x,A.y],p,wine,2.4)
     glow(c,p,teal)
     path(c,[p,[946,p[1]],[1086,p[1]-58]],ink,1.7)
     eq(c,'E = '+fixed(energy(M,z),1),1044,p[1]-84,30,ink,'left')
   })
   choose(c,s,A,2*S(4.07,4.97)-2*S(5.09,5.95),S(3.92,4.36)*(1-S(5.63,6.02)))
 })
 if(q<=5.6)return
 const a=K(5.6,0,6.89,1.35,7.89,-1.35,8.23,0,8.76,0,9.3,1.17,9.98,1.17,10.96,-.9,11.92,1.29,12.94,1.88,13.84,0)
 const b=K(5.6,m.q[1],6.89,0,7.89,0,8.3,-.55,8.92,.73,9.98,.73,10.96,-.43,11.92,.69,12.94,.98,13.84,0)
 const z=[a,b],p=A.pos(z),x0=A.pos([a,0]),y0=A.pos([0,b])
 fade(c,S(5.93,6.35)*(1-S(13.67,14)),()=>{
   guide(c,x0,p,teal);guide(c,y0,p,violet)
   for(const [i,[to,hue]] of [[x0,teal],[y0,violet]].entries()){
     line(c,[x,310],to,paper,7)
     arrow(c,[x,310],to,hue,4)
     eq(c,(i?'q₂ = ':'q₁ = ')+fixed(z[i]),x+(i?154:-154),61,32,hue)
   }
   const centre=951,B=300
   fade(c,E(5.92,6.42,10.72,11.14),()=>eq(c,'y(t) = q₁ sin(πt) + q₂ sin(2πt)',centre,73,34))
   const read=K(5.6,.25,6.86,.5,7.9,.5,8.29,.25,8.92,.5,9.25,0,9.98,1,10.98,0,12.87,1,13.97,.5)
   const t=E(8.72,9.22,9.91,10.32)
   const level=B+57*t,H=98-31*t-28*E(11.53,12.3,13.2,13.67)
   const base=centre+488*(read-.5)
   const V=bend(c,z,centre,level,488,H,Math.abs(b)<.0001?teal:Math.abs(a)<.0001?violet:wine)
   fade(c,t,()=>{
     path(c,sample(u=>[centre+488*(u-.5),level-H*strip([a],u)]),teal,3.6,[10,5])
     path(c,sample(u=>[centre+488*(u-.5),level-H*strip([0,b],u)]),violet,3.6,[6,6])
   })
   const low=[base,level],mid=[base,level-H*strip([a],read)]
   line(c,low,mid,teal,5);line(c,mid,V(read),violet,5)
   glow(c,V(read),gold,7)
   fade(c,E(8.12,8.42,8.94,9.27),()=>{ball(c,V(.5),paper,10);ball(c,V(.5),violet,7)})
   fade(c,E(6.29,6.7,10.7,11.05),()=>eq(c,'t = '+fixed(read),centre,500,33,gold))
   fade(c,E(11,11.35,11.88,12.09),()=>{
     eq(c,'−N(t) y′(t)² / 2',centre,65,36,wine)
     const dy=-H*pi*(a*cos(pi*read)+2*b*cos(2*pi*read))
     const u=Math.min(.117,50/Math.max(1,abs(dy)))
     line(c,add(V(read),-488*u,-dy*u),add(V(read),488*u,dy*u),rose,4)
     word(c,s,'壓縮項','Compression',centre,488,26)
     eq(c,fixed(-M.N*pi**2*(a*a+4.36*b*b)/4,1),centre,538,35,wine)
   })
   fade(c,E(12,12.2,12.91,13.3),()=>{
     eq(c,'(C y⁴ + S y′⁴) / 4',centre,65,36,wine)
     word(c,s,'四次項','Quartic term',centre,488,26)
     eq(c,fixed((M.u*a**4+M.v*b**4+2*M.w*a*a*b*b)/4,1),centre,538,35,wine)
   })
   fade(c,E(5.62,6.3,6.8,7.3),()=>guide(c,p,V(0),grey))
   fade(c,S(13.22,13.83),()=>eq(c,'∇E(0, 0) = 0',centre,487,37,violet))
   glow(c,p,gold,10)
 })
}


// Quadratic germ in principal coordinates. At the axis equilibria b=0 and
// q₁q₂=0, so the two principal directions are exactly the coordinate axes.
// One common displacement scale is used for both directions of each patch.
function patch(c,U,V,a,b,r,h=1){
 const den=Math.max(50,abs(a),abs(b)),cs=cos(r),sn=sin(r)
 const P=(x,y)=>[U+122*(cs*x-sn*y),V+59*(sn*x+cs*y)-87*h*(a*x*x+b*y*y)/den]
 for(let j=0;j<16;j++){
   const y=j/8-1,v=y+.125
   const p=sample(t=>P(2*t-1,y),24),q=sample(t=>P(1-2*t,v),24)
   path(c,[...p,...q],v>0?teal+'26':violet+'23',0)
 }
 for(const k of [0,1]){
   const hue=k?violet:teal
   const curve=(x,t)=>k?P(x,t):P(t,x)
   for(let i=-8;i<=8;i++)path(c,sample(t=>curve(i/8,2*t-1),32),i?hue+'60':hue,i?1.3:4)
   for(const d of [-1,1])arrow(c,curve(0,.82*d),curve(0,d),hue,3)
 }
 glow(c,[U,V],gold,7)
}
function curvatureView(c,s,A,m,f=1){
 const {S,q}=s,[x,y]=A.pos(m.q)
 const h=m.H,r=.43+.19*sin(2.4*q)
 guide(c,[x+15,y],[776,274],gold,2)
 sweep(c,m,[x,y],.35+.17*sin(4*q))
 patch(c,963,274,h.A,h.D,r,f)
 eq(c,'H = ∇²E',963,67,37)
 eq(c,'λ₁ = '+fixed(h.A,1),838,491,30,teal)
 eq(c,'λ₂ = '+fixed(h.D,2),1084,491,30,violet)
 const t=h.near?['臨界','Critical']:m.min?['谷底','Minimum']:m.index===1?['鞍點','Saddle']:['兩方向下降','Downhill in both directions']
 word(c,s,...t,963,554,28,col(m))
}
function squarePlot(c,s,A){
 const {S,E,q}=s,M=A.M,[u,v]=squared(M)
 const X=x=>736+x*149,Y=y=>407-y*1540,P=[X(u),Y(v)]
 const w=S(24.86,25.5)
 fade(c,w*(1-S(27.62,28.19)),()=>{
   rect(c,X(0),134,452,Y(0)-134,grad(c,[0,134],[0,Y(0)],teal+'0D',teal+'24'))
   arrow(c,[X(0),509],[X(0),117],grey,2.3)
   arrow(c,[X(0)-7,Y(0)],[X(3.14),Y(0)],grey,2.3)
   eq(c,'q₂²',X(0),84,32,violet);eq(c,'q₁²',X(3.19),365,32,teal)
   for(const x of [1,2,3]){line(c,[X(x),401],[X(x),413]);eq(c,x,X(x),441,25,grey)}
   clip(c,X(0),134,452,370,()=>{
     for(const [i,{hue,fn}] of [{hue:teal,fn:x=>-(M.a+M.u*x)/M.w},{hue:violet,fn:x=>-(M.d+M.w*x)/M.v}].entries()){
       const k=S(25.11+i*.13,25.74+i*.13)
       line(c,[X(0),Y(fn(0))],[X(k*3.1),Y(fn(k*3.1))],hue,4.5)
     }
     fade(c,S(25.58,25.95),()=>{
       guide(c,[P[0],Y(0)],P,wine);guide(c,[X(0),P[1]],P,wine)
       glow(c,P,v>0?teal:rose,9)
     })
   })
   fade(c,S(25.58,25.95),()=>{
     eq(c,'('+fixed(u,3)+', '+fixed(v,4)+')',960,550,36,v>0?teal:rose)
     if(v<0)arrow(c,[P[0]+63,483],add(P,14,10),rose,3)
   })
 })
 fade(c,E(26.04,26.25,26.8,27.15),()=>{
   const k=S(26.16,26.8)
   for(const m of A.R.filter(r=>r.key.length===2)){
     const end=A.pos(m.q)
     const p=move(P,end,k);p[1]+=(m.q[1]<0?1:-1)*120*sin(pi*k)
     guide(c,p,end,gold+'AA',1.9);symbol(c,p,m,9)
   }
 })
}
function count(c,s){
 const {q,K,E,S}=s
 const N=K(14,74,19,74,19.95,75.54,20.68,80,26.89,80,27.74,74,29.99,74,30.91,75.57,31.96,80,33.33,80,33.85,90,34.67,90)
 const prior=q>=33.26
 const k=E(32.97,33.26,33.26,33.55)
 // The alternate study is a discrete switch. Collapse the map to the
 // common origin while changing units, without blending study records.
 const M=model(N,0,prior),zoom=E(14.76,15.77,16.6,17.28),morph=S(33.89,34.26)
 const sx=(prior?1200:116)*(1-.31*k),sy=(prior?926:152)*(1-.31*k)
 const x=366+147*morph,y=310-8*morph
 const A=atlas(c,M,x,y,sx,sy,(1-.25*k)*(1-morph))
 fade(c,S(14,14.45)*(1-S(33.68,34.12)),()=>{
   eq(c,'N = '+fixed(N,N%1?2:0),79,71,32,wine,'left')
   fade(c,E(20.17,20.9,33,33.22),()=>eq(c,'φ = 0',554,71,32,violet))
 })
 if(q<17.42){
   const angle=pi*K(14,0,14.9,1,15.85,1.23,16.99,1.5)
   const ray=t=>[cos(angle)*t,sin(angle)*t],L=.89-.41*zoom
   const Z=t=>[963+t/L*218,212-219*energy(M,ray(t))/(-energy(M,[0,L]))]
   fade(c,E(14,14.4,16.89,17.35),()=>{
     line(c,A.pos(ray(-L)),A.pos(ray(L)),paper,8)
     line(c,A.pos(ray(-L)),A.pos(ray(L)),gold,4)
     const a=sample(u=>Z((2*u-1)*L))
     path(c,[...a,[1181,212],[745,212]],grad(c,[0,200],[0,438],wine+'38',wine+'09'),0)
     path(c,a,wine,5)
     guide(c,[733,212],[1193,212],grey)
     glow(c,Z(0),gold,8);glow(c,[x,y],gold,9)
     eq(c,'E′(0) = 0',963,124,39,wine)
     const t=.42*E(15,15.89,15.95,16.65)
     fade(c,E(15,15.22,16.14,16.45),()=>{
       const p=A.pos(ray(t)),b=Z(t)
       line(c,p,b,gold+'B5',1.8,[6,7]);glow(c,p,teal);glow(c,b,teal)
       eq(c,'ΔE = '+fixed(energy(M,ray(t))),963,525,35,teal)
     })
     fade(c,S(16.46,16.84),()=>word(c,s,'原點起步','Start at zero',963,525,29,violet))
   })
 }
 const marked=(j)=>[E(17.07,17.48,17.9,18.02),E(18.02,18.23,18.49,18.58),E(18.58,18.73,19.91,20.17)][j]
 for(const [j,i] of [0,4,2].entries())fade(c,marked(j),()=>curvatureView(c,s,A,A.R[i],S(16.93,17.56)))
 fade(c,E(16.94,17.65,20.02,20.39),()=>roots(c,A))
 fade(c,E(20.2,20.57,24.63,25.04),()=>{
   eq(c,'∇E = 0',958,113,42,ink)
   for(const [j,t] of ['q₁ (a + u q₁² + w q₂²) = 0','q₂ (d + w q₁² + v q₂²) = 0'].entries()){
     const y=228+93*j
     eq(c,t,958,y,34,j?violet:teal)
     const k=S(21+j*.22,21.55+j*.22)
     ruler(c,[761,y+33],[761+(35+291*S(24,24.57))*k,y+33],gold,3)
   }
   const f=E(21.94,22.41,23,23.34),b=E(23.27,23.56,23.89,24.04)
   fade(c,f,()=>eq(c,'q₂ = 0     q₁ = ±√(−a/u)',959,481,36,teal))
   fade(c,b,()=>eq(c,'q₁ = 0     q₂ = ±√(−d/v)',959,481,36,violet))
   fade(c,S(24.05,24.51),()=>eq(c,'q₁ q₂ ≠ 0',959,481,37,gold))
   for(const m of A.R.slice(1,5)){
     const t=m.q[0]?S(22.21,22.85):S(23.16,23.88)
     if(t>0)arrow(c,[x,y],A.pos(m.q.map(z=>z*t)),m.q[0]?teal:violet,3)
   }
 })
 if(q>20){
   const a=E(20.31,20.96,21.16,21.86)
   fade(c,a,()=>roots(c,A,m=>at(q,20.19+.059*A.R.indexOf(m),20.51+.059*A.R.indexOf(m))))
   if(q>=24.8&&q<28.2)squarePlot(c,s,A)
   const u=S(21.88,22.19),v=S(22.51,22.91),w=S(23.48,23.94)
   fade(c,(1-k)*(1-morph),()=>roots(c,A,m=>m.key==='o'?u:m.key.length===2?S(26.66,26.85):m.q[0]?v:w))
 }
 fade(c,E(28.1,28.45,28.87,29.05),()=>{
   const t=S(28.05,28.89)
   for(const [i,m] of A.R.entries()){
     const p=move(A.pos(m.q),[768+91*i,310],t)
     symbol(c,p,m,13)
   }
   eq(c,'1 + 2 + 2 = 5',950,419,42)
 })
 fade(c,E(29.05,29.37,31.52,31.81),()=>{
   curvatureView(c,s,A,A.R[2])
   sweep(c,A.R[1],A.pos(A.R[1].q),.41)
   for(const m of A.R.slice(1,3)){
     const p=A.pos(m.q),h=27+52*S(29.26,29.96)
     for(const d of [-1,1])arrow(c,add(p,0,18*d),add(p,0,h*d),m.min?teal:rose,3)
   }
 })
 fade(c,E(31.82,32.12,33.93,34.14)*(1-k),()=>{
   eq(c,'C = '+M.C+'    S = '+M.S,960,87,30,grey)
   const pair=A.R[prior?4:q<32.47?2:4]
   for(const j of [1,-1])fade(c,(1-S(33.92,34.14))*(1-E(32.31,32.47,32.47,32.6)),()=>ribbon(c,pair.q,959,278,442,j*64*(prior?8:1),j===1?wine:teal,11))
   const t=prior?S(33.33,33.95):S(31.87,32.91)
   for(const m of A.R)if(m.min&&abs(m.E-pair.E)<.0001)sweep(c,m,A.pos(m.q),t)
   word(c,s,A.R.length+' 個平衡',A.R.length+' equilibria',957,459,30,ink)
   word(c,s,A.R.filter(m=>m.min).length+' 個谷底',A.R.filter(m=>m.min).length+' minima',957,523,30,teal)
 })
}

// The strip's span becomes the horizontal domain for the applied load.
// The folds are drawn parametrically from N(q₂/q₁), not fitted parabolas.
function shifting(c,s){
 const {q,S,E,K}=s
 const phi=pi*S(34.95,35.94)/8,M=model(80,phi),z=[1.2,.5]
 const u=S(34.03,34.56),v=S(36.59,37.03)
 // Unroll the load from the previous signed second mode. The morph is
 // a change of drawing coordinates, not an equilibrium branch.
 fade(c,E(33.91,34.11,34.28,34.58),()=>{
   const t=S(33.98,34.53)
   const a=census(model(90,0,true))[4].q[1]
   ribbon(c,move([0,8*a],z,t),mix(959,640,t),mix(278,427,t),mix(442,953,t),mix(64,61,t),violet,11)
 })
 const X=t=>640+(t-.5)*953*u,Y=(t,p=phi)=>222-74*cos(4*pi*t+p)
 fade(c,u*(1-v),()=>{
   eq(c,'N(t) = 80 [1 + 0.18 cos(4πt + φ)]',640,66,36,wine)
   guide(c,[X(0),222],[X(1),222])
   path(c,sample(t=>[X(t),Y(t,0)]),grey,3,[6,7])
   guide(c,[640,120],[640,552],grey+'AA')
   const pts=sample(t=>[X(t),Y(t)])
   path(c,[[X(0),301],...pts,[X(1),301]],grad(c,[0,150],[0,300],rose+'48',rose+'05'),0)
   path(c,pts,wine,5)
   const t=K(34,0,34.96,.5,35.86,.81,36.78,.3)
   for(const j of [t,1-t]){line(c,[X(j),Y(j)],[X(j),301],gold,2);glow(c,[X(j),Y(j)],gold,7)}
   fade(c,E(34.77,35.14,35.91,36.18),()=>eq(c,'b = '+fixed(M.b,3)+'      b q₁ q₂',640,570,33,violet))
   const ym=427,h=61*u
   const m=bend(c,z,640,ym,953*u,h,violet)
   fade(c,S(35.89,36.48),()=>{
     const a=1-2*S(35.91,36.57)
     ribbon(c,z,640,ym,953*u,h*a,teal,12)
   })
   const p=m(t)
   glow(c,p,teal)
   fade(c,S(36.11,36.42),()=>eq(c,'E(q) = E(−q) = '+fixed(energy(M,z),2),640,570,34,teal))
 })
 const open=S(36.98,37.28),end=S(39.68,40.11)
 const B=n=>176+(n-81)*98,L=t=>111+1830*(-t-.02)
 // Carry each shape into its two-mode projection at the first plotted
 // branch point. N is solved at that ratio and phase in turnPoint.
 for(const [j,r] of study.turns.entries()){
   const t=j?-.077:-.037,trial=turnPoint(r.phase,t)
   const k=S(36.78,37.04+.21*j),m=1-k
   const p=move([640,427],[B(trial.N),L(t)],k),hue=j?violet:teal
   fade(c,E(36.64,36.91,37.05+.21*j,37.26+.21*j),()=>{
     ribbon(c,move(j?z:neg(z),trial.q,k),...p,m*953,m*61,hue,11*m)
     glow(c,p,hue,6)
   })
   const close=S(39.63,40.32),axis=census(model(80))[2].q[0]
   const a=move([B(r.load),L(r.q[1]/r.q[0])],[640+(j?-1:1)*168*axis,310],close)
   fade(c,E(39.59,39.8,40.24,40.44),()=>{
     const sign=j?-1:1
     const shape=move(r.q,[sign*axis,0],close)
     ribbon(c,shape,...a,284*sin(pi*close),43*sin(pi*close),hue,8*sin(pi*close))
     glow(c,a,hue,7)
   })
 }

 fade(c,open*(1-end),()=>{
   for(const n of [82,84,86,88,90]){
     guide(c,[B(n),101],[B(n),497],rule,2)
     eq(c,n,B(n),526,27,grey)
   }
   for(const t of [-.05,-.10,-.15,-.20])eq(c,fixed(t),151,L(t),27,grey,'right')
   eq(c,'q₂/q₁',129,73,34)
   arrow(c,[176,497],[1145,497],grey,2);eq(c,'N',1185,498,33)
   for(const [j,r] of study.turns.entries()){
     const hue=j?violet:teal,k=S(37.02+.21*j,37.79+.21*j)
     const y=r.q[1]/r.q[0],t0=j?-.077:-.037,t1=j?-.175:-.197
     const fc=t=>[B(turnPoint(r.phase,t).N),L(t)],p=[B(r.load),L(y)]
     const a=sample(t=>fc(mix(t0,t1,t*k)),145)
     path(c,a,hue,5);glow(c,a.at(-1),hue,7)
     const w=S(38.16+.26*j,38.62+.29*j)
     eq(c,j?'φ = π/16':'φ = π/32',j?854:467,97,29,hue)
     fade(c,w,()=>{
       const g=95*w
       line(c,add(p,0,-g),add(p,0,g),gold,2.5,[7,6])
       ball(c,p,paper,14);ball(c,p,hue,9)
       const yy=p[1]+41
       eq(c,fixed(r.load,3),p[0]-25,yy,31,hue,'right')
     })
     const t=K(38.98,t0,39.72,y,40,t1)
     fade(c,E(38.95,39.16,39.7,40.06),()=>{glow(c,fc(t),gold,8);line(c,fc(t),add(fc(t),0,497-fc(t)[1]),gold,2,[6,5])})
   }
   fade(c,E(37.89,38.12,38.32,38.59),()=>word(c,s,'初掃折點  0 / 2','Turns flagged  0 / 2',640,575,28,rose))
   fade(c,S(38.54,38.88),()=>word(c,s,'另查折點  2 / 2','Turns verified  2 / 2',640,575,28,teal))
 })
}

// Two exact restrictions of the same energy on a common vertical scale.
// The pair of minima on each axis has equal height by sign symmetry.
function cuts(c,s){
 const {S,K,E,q}=s
 const N=K(44,80,44.99,90,45.42,90,46.21,80),M=model(N)
 const a=S(40,40.41),b=E(40.51,41.4,45.67,46.12)
 const A=atlas(c,M,640,310,168,152,a*(1-b)*(1-S(45.92,46.23)))
 fade(c,a*(1-b)*(1-S(45.92,46.23)),()=>roots(c,A))
 fade(c,a*(1-S(45.55,46.29)),()=>eq(c,'N = '+fixed(N,N%1?1:0),103,79,31,wine,'left'))
 for(const j of [0,1]){
   const m=A.R[j?4:2],hue=j?violet:teal,z=m.q[j]
   const f=t=>energy(M,j?[0,t]:[t,0])
   const y=151-.94*m.E,yy=t=>151-.94*f(t)
   const L=450/(sqrt(2)*z)
   const B=t=>move(A.pos(j?[0,t]:[t,0]),[640+t*L,yy(t)],b)
   // q₁ and q₂ each scaled by their own positive minimizer.
   const start=S(40.09+j*.15,40.52+j*.15),high=j?S(41.82,42.57):1
   const points=sample(t=>B((2*t-1)*sqrt(2)*z*start),180)
   fade(c,start*(1-S(45.87,46.44)),()=>{
     fade(c,b*(.09+.91*high),()=>{
       path(c,points,grad(c,[0,150],[0,y],hue+'08',hue+'2D'),0)
       path(c,points,hue,4.7,j?[13,6]:[])
     })
     for(const d of [-1,1]){
       const p=B(d*z)
       ball(c,p,paper,10);ball(c,p,hue,7.5)
       const k=E(41+j,41.33+j,41.78+j,42+j)
       fade(c,k,()=>{
         const t=d*z*(1+.21*sin(2*pi*q)),r=B(t)
         line(c,p,r,hue,2.9);glow(c,r,gold,6)
       })
     }
     fade(c,high*S(41.26,41.58)*(1-S(45.44,45.72)),()=>{
       eq(c,'±q'+(j?'₂':'₁')+'     E = '+fixed(m.E),640,y+8,32,hue)
     })
   })
 }
 fade(c,S(41.29,41.65)*(1-S(45.23,45.57)),()=>{
   guide(c,[185,151],[1095,151],grey)
   eq(c,'E = 0',1122,151,27,grey,'left')
   eq(c,'q / q*',640,93,31)
   for(const d of [-1,1]){
     const x=640+d*450/sqrt(2)
     eq(c,d>0?'+1':'−1',x,115,28)
   }
   const y=151-.94*A.R[2].E,z=151-.94*A.R[4].E
   fade(c,S(43,43.5),()=>{
     const m=K(43,y,43.91,z)
     ruler(c,[1088,y],[1088,m],gold,3)
     guide(c,[958,y],[1088,y],gold);guide(c,[958,z],[1088,z],gold)
     eq(c,'ΔE',1121,(y+z)/2,32,gold,'left')
   })
 })
 fade(c,E(44.95,45.28,45.62,45.92),()=>word(c,s,'停留多久？','Residence time?',640,572,28,wine))
}


// Pull the four mixed saddle markers back through their analytic branch.
// Oblique load direction keeps both signs of q₁ visible at each load.
function branch(c,s,A){
 const {S,E,q}=s
 const lift=E(48.64,49.44,50.65,51.3),event=study.events[2]
 const k=S(48.88,50.65)
 const P=(m,t)=>{
   const n=event+t*t*(80-event),[a,b]=squared(model(n))
   const x=Math.sign(m.q[0])*sqrt(a),y=Math.sign(m.q[1])*sqrt(Math.max(0,b))
   return [A.x+x*A.sx+lift*(80-n)*66,A.y-y*(A.sy+329*lift)+lift*((80-n)*41-70)]
 }
 fade(c,lift,()=>{
   for(const m of A.R.filter(m=>m.key.length===2)){
     const pathAt=t=>P(m,t),p=pathAt(k)
     const points=sample(pathAt)
     path(c,points,rule,3.7)
     path(c,sample(t=>pathAt(k*t)),gold,4.8)
     for(let j=0;j<10*k;j++)ball(c,pathAt(j/10),gold,5.1)
     // Tangent based on two nearby evaluations, only an illustration.
     const r=pathAt(k+.001),t=move(p,r,131)
     fade(c,E(49.11,49.4,50.18,50.55),()=>arrow(c,p,t,teal,3.5))
     glow(c,p,violet,7)
   }
   const x=P(A.R[5],0),y=P(A.R[7],0)
   line(c,x,y,rule,2)
   eq(c,'N = '+fixed(event,3),.5*(x[0]+y[0]),x[1]+43,32,grey)
   eq(c,'N = '+fixed(event+k*k*(80-event)),A.x,82,34,ink)
   for(const j of [-1,1])eq(c,j>0?'+q₁':'−q₁',A.x+j*228,88,30,teal)
 })
}
function returns(c,s){
 const {q,S,K,E}=s
 const zoom=S(45.93,46.56),lift=E(48.64,49.44,50.65,51.3)
 const n=K(52.7,80,53.3,76)
 const A=atlas(c,model(n),640-230*zoom,310,168-38*zoom,152,zoom*(1-lift)*(1-S(54.83,55.37)))
 const arc=lift
 const a=study.primary[80].found
 fade(c,zoom*(1-arc)*(1-S(52.4,53.3)),()=>{
   for(const [i,m] of A.R.entries()){
     const p=A.pos(m.q),h=S(46+i*.113,46.29+i*.113)
     let u=a.minimize.includes(m.key)?h:m.key==='o'?S(47,47.56):S(50.69,51.23)
     fade(c,.29+.71*Math.max(u,S(48,48.38)),()=>symbol(c,p,m,10))
     fade(c,u*(1-S(51.78,52.24)),()=>diamond(c,p,19,col(m)))
     if(m.index===1)fade(c,E(47.82,48.23,48.49,49.03),()=>sweep(c,m,p,S(47.83,48.91)))
     fade(c,E(51+.081*i,51.14+.081*i,51.25+.081*i,51.51+.081*i),()=>sweep(c,m,p,S(51+.081*i,51.51+.081*i)))
   }
 })
 fade(c,E(46.31,46.64,48.55,48.82),()=>{
   eq(c,'N = 80',96,71,31,wine,'left')
   word(c,s,'找回的谷底','Minima found',977,143,29,teal)
   eq(c,a.minimize.length+' / 4',977,206,54,teal)
   fade(c,S(46.93,47.55),()=>{
     word(c,s,'所有已核實返回','Verified returns',977,313,28,violet)
     eq(c,a['optimizer-stationary'].length+' / 9',977,376,52,violet)
     const t=S(47.37,47.95)
     path(c,[[410,310],[504,202],[788,202]],violet+'9C',2,[6,6])
     fade(c,t*(1-S(47.88,48.13)),()=>eq(c,'+ ∇E(0) = 0',977,486,35,violet))
   })
   fade(c,S(48.02,48.43),()=>word(c,s,'漏掉 4 個鞍點','4 missed saddles',977,504,29,gold))
 })
 if(q>=48.6&&q<=51.34)branch(c,s,A)
 fade(c,E(49.89,50.21,51.79,52.09),()=>{
   word(c,s,'切線預測','Tangent predictor',1028,145,27,teal)
   eq(c,a['predictor-natural'].length+' / 9',1028,207,47,teal)
   fade(c,S(50.16,50.65),()=>{
     word(c,s,'偽弧長','Pseudo-arclength',1028,289,27,violet)
     eq(c,a.pal.length+' / 9',1028,351,47,violet)
   })
   fade(c,S(50.96,51.54),()=>word(c,s,'消去法新增 0','Deflation added 0',1028,475,27,gold))
 })
 fade(c,E(52.02,52.33,52.69,52.96),()=>{
   for(const [i,q] of study.axes.entries())fade(c,S(52+.1*i,52.2+.1*i),()=>glow(c,A.pos(q),gold,7.5))
   word(c,s,'主測試起點','Main test starts',971,217,27,wine)
   eq(c,'5 + 123 = 128',971,296,41)
 })
 if(q>52.84)replay(c,s,A)
}
function markReplay(c,A,p){
 const r=inspect(p),{q,node,found}=r
 for(let i=0;i<p.count;i++){
   const point=A.pos(recorded(p.type,p.bank-1,i))
   ball(c,point,paper,5.5);ball(c,point,ink,4)
 }
 for(const m of A.R.filter(m=>m.min))symbol(c,A.pos(m.q),m,12,found.includes(m.key))
 const a=A.pos(q),b=A.pos(node.q)
 ball(c,a,paper,12);ball(c,a,gold,10,3.7);ball(c,a,gold,3.9)
 diamond(c,b,22,ink)
 return r
}
function labDraw(c,s){
 const p=s.params,A=atlas(c,model(p.load),398,309,133,144),r=markReplay(c,A,p)
 const m=r.node,colour=m.min?teal:violet,x=973
 eq(c,'N = '+p.load,85,61,33,wine,'left')
 for(const [k,u,v] of [['L',-52,0],['R',54,0],['D',-165,71],['U',-165,-72]]){
   const b=local(A.R,k),a=add(A.pos(b.q),u,v)
   if(v)line(c,add(a,31,0),add(A.pos(b.q),-23,v*.25),ink,2)
   eq(c,codeName[k],...a,32,ink)
 }
 const dot=[792,90]
 ball(c,dot,gold,11,4);ball(c,dot,gold,4)
 word(c,s,'起點','Start',824,90,29,gold,'left')
 eq(c,p.count+' / 128',1177,90,33,gold,'right')
 eq(c,point(r.q),x,150,32)
 diamond(c,[792,240],17,ink)
 word(c,s,'返回','Return',824,240,29,colour,'left')
 eq(c,codeName[m.key],1177,240,35,colour,'right')
 bend(c,m.q,x,367,405,48,colour,12)
 word(c,s,'找回谷底','Minima found',x,513,28)
 eq(c,r.found.length+' / 4',x,570,48,teal)
}
function replay(c,s,A){
 const {q,S,E,K}=s,count=Math.round(1+31*S(53.82,54.93))
 const w=S(54.79,55.16),t=S(52.97,53.32)
 const p={load:76,bank:1,type:0,count}
 fade(c,t*(1-w),()=>{
   const r=markReplay(c,A,p)
   for(let j=count;j<32;j++){
     const a=A.pos(recorded(0,0,j))
     fade(c,sat(32*S(53.01,53.96)-j),()=>ball(c,a,ink+'92',4))
   }
   eq(c,'N = 76',96,71,31,wine,'left')
   word(c,s,'第 1 組','Bank 1',979,105,28,grey)
   eq(c,count+' / 32',979,174,43,gold)
   bend(c,r.node.q,979,320,413,53,col(r.node),12)
   eq(c,codeName[r.outcome],979,454,37,ink)
   word(c,s,'谷底','Minima',891,533,28,teal)
   eq(c,r.found.length+' / 4',1099,533,36,teal)
 })
}

// The ten columns are paired banks. Keep the four signed minima in their
// original compass directions as the first map contracts into this census.
function banks(c,s){
 const {q,K,S,E}=s
 const w=S(54.78,55.64),b=S(60.29,60.86)
 const type=q>=57&&q<58?1:0,load=q<58?76:80
 const count=q>=56&&q<57?Math.round(K(56,32,56.34,64,56.55,64,56.9,128)):32
 const rows=seq(10,j=>inspect({count,bank:j+1,type,load}))
 const all=rows.filter(r=>!r.missed.length).length
 const X=i=>141+i*111
 const Y=303
 const close=new Set([0,2,5,6]),lost=new Set([2,5])
 const dots=[[-34,0],[34,0],[0,37],[0,-37]]
 const base=atlas(c,model(76),410,310,130,152,0)
 const h=E(56.89,57,57,57.12)+E(57.88,58,58,58.14)
 fade(c,1-b,()=>{
   fade(c,S(55.27,55.59)*(1-h),()=>{
     eq(c,'N = '+load,141,94,34,wine)
     const name=type?['原點及坐標軸','Origin and axes']:['高斯起點','Gaussian']
     word(c,s,...name,641,94,29,grey)
     word(c,s,count+' 次',count+' starts',1095,94,27,gold)
   })
   const focus=K(55,0,55.61,9,56,0,56.93,9,57,0,57.91,9,58,0,58.96,9,59.34,2,59.72,5,60.1,9,60.94,0)
   const y=Y+108
   const ids=rows.map((r,i)=>i).filter(i=>rows[i].found.length===4)
   for(const [i,r] of rows.entries()){
     const j=ids.indexOf(i),active=j>=0
     const weight=1-at(abs(focus-i),0,1)
     const show=E(55.52,55.82,55.99,56.19)*(close.has(i)?1:0)+E(59,59.32,59.81,60.15)*(lost.has(i)?1:0)
     const z=X(i),a=S(54.79+.079*i,55.29+.079*i)
     fade(c,a,()=>{
       const p=[z,Y]
       const end=[z,y]
       line(c,[z,Y+56],end,active?teal:rule,2.5)
       if(active)ball(c,end,teal,6.7)
       else ball(c,end,grey,5,2.1)
       eq(c,i+1,z,205,28,weight>.5?ink:grey)
       for(const [k,key] of order.entries()){
         const q=local(base.R,key),f=add(p,...dots[k])
         const centre=move(p,[640,Y],b)
         const point=move(i===0?move(base.pos(q.q),f,w):move(p,f,a),add([640,Y],...dots[k]),b)
         line(c,centre,point,rule,2)
         symbol(c,point,q,(9.7+weight*1.6)*(1-.31*h),r.found.includes(key))
         if(!r.found.includes(key))fade(c,show,()=>ball(c,point,rose,17,2.5))
       }
       ball(c,p,active?teal:rule,3)
       fade(c,weight,()=>ball(c,p,ink,54,2.1))
     })
   }
   fade(c,S(55.26,55.62)*(1-h),()=>{
     line(c,[X(0),y],[X(9),y],teal+'75',2.6)
     word(c,s,'找齊四個谷底','All four minima',640,474,28,teal)
     eq(c,all+' / 10',640,539,52,teal)
   })
 })
}

// Modes are independent coordinates. Do not interpolate new fitted profiles:
// reveal the exact recorded correction across the old M2 shape at fixed load.
function refined(c,s){
 const {q,E,S,K}=s
 const load=q<64.94?76:80,r=study.refined[load]
 const mode=q<62.9?2:q<63.31?6:q<63.61?8:12
 const d=r[mode],source=r[2],correction=t=>strip(d.q,t)-strip(source.q,t)
 const a=S(60.68,61.16),b=S(65.71,66.04),h=E(64.76,64.94,64.94,65.14)
 const x=640,y=K(60,312,61.49,316,62,219,67,219,68,310)
 const w=mix(116,975,a),H=K(60,10,61.41,110,62.06,74)
 const x0=x-w/2
 const t=K(60.83,0,61.94,1,62.9,0,63.91,1,64.87,.08,65.84,.85,66.96,.5)
 fade(c,E(60.48,60.77,60.94,61.18),()=>{
   const m=census(model(76))[2],z=S(60.7,61.15),p=[674,303]
   const length=mix(0,w,z)
   ribbon(c,source.q,mix(p[0],x,z),mix(p[1],y,z),length,H*z,wine,11*z)
   symbol(c,move(p,[x,y-H*strip(source.q,.5)],z),m)
 })
 fade(c,a*(1-b),()=>{
   guide(c,[x0,y],[x0+w,y],grey)
   const P=u=>[x0+u*w,y-H*strip(source.q,u)]
   path(c,sample(P),grey,3.8,[8,6])
   const z=K(62.91,0,63.28,1,63.89,1)
   ribbon(c,d.q,x,y,w,H,wine,11,q<62.91?1:z)
   glow(c,[P(t)[0],y-H*strip(d.q,t)],gold,7.6)
   fade(c,1-h,()=>eq(c,'N = '+load,138,61,31,wine))
   eq(c,'M = '+mode,1135,61,31,violet)
   fade(c,E(60.85,61.15,61.97,62.2),()=>{
     for(const [i,val] of source.eigen.entries()){
       const x=450+i*380
       eq(c,'λ'+(i?'₂':'₁')+' = +'+fixed(val),x,470,35,teal)
       const r=78*S(61+.2*i,61.66+.2*i)
       path(c,sample(u=>[x+2*r*(2*u-1),407-r*(2*u-1)**2]),teal,4)
     }
   })
   fade(c,E(61.79,62.07,62.96,63.29),()=>{
     for(let j=1;j<=12;j++){
       const a=S(61.74+.081*j,61.95+.081*j),hue=j<=2?teal:violet
       const xx=200+176*((j-1)%6),yy=j>6?482:345
       fade(c,a,()=>{
         guide(c,[xx-74,yy],[xx+74,yy],rule)
         path(c,sample(t=>[xx-74+148*t,yy-30*sin(j*pi*t)]),hue,3)
         eq(c,j,xx,yy+62,25,hue)
       })
     }
   })
   fade(c,S(63.21,63.5)*(1-h),()=>{
     const Y=t=>351-1250*correction(t)
     guide(c,[x0,351],[x0+w,351],grey)
     path(c,sample(u=>[P(u)[0],Y(u)]),violet,3.9)
     label(c,'Δy',93,351,30,violet)
     line(c,P(t),[P(t)[0],Y(t)],gold,1.8,[6,5])
     glow(c,[P(t)[0],Y(t)],gold)
     const negative=d.eigen[0]<0,hue=negative?rose:teal
     eq(c,'λ min = '+(negative?'':'+')+fixed(d.eigen[0],3),362,506,38,hue)
     word(c,s,...(negative?['鞍點','Saddle']:['谷底','Minimum']),1012,505,29,hue)
     const step=K(63.6,0,64.81,1,65,0,65.93,1)
     const f=u=>[678+157*u,490-(negative?-66:66)*u*u]
     path(c,sample(u=>f(2*u-1)),hue,4.2)
     glow(c,f(step),hue,7)
   })
 })
 // Keep the M=12 result at N=80 as a fixed point, then stretch out
 // the load scale on both sides of its measured change of stability.
 const u=S(67.74,68.18)
 fade(c,E(65.65,65.96,66.24,66.48),()=>{
   const k=S(65.71,66.28),r=move([835,424],[1070,449],k)
   const e=move([678,490],[194+146*(study.events[12]-74),449],k)
   const l=move([521,424],[194,449],k)
   for(const [j,p] of [l,r].entries())path(c,sample(t=>{
     const a=move(e,p,t);a[1]+=66*(1-k)*t*(1-t);return a
   }),j||k<.45?teal:rose,4.2)
   glow(c,r,teal);glow(c,e,violet)
 })
 fade(c,E(67.35,67.57,68,68.21),()=>{
   const k=S(67.49,68.16),source=[1070,137]
   for(const m of census(model(80)))symbol(c,move(source,[477+150*m.q[0],310-152*m.q[1]],k),m)
 })
 fade(c,S(66.02,66.29)*(1-S(67.49,67.84)),()=>{
   const X=n=>194+146*(n-74)
   const modes=[2,4,6,8,12]
   for(const N of [74,76,78,80]){
     guide(c,[X(N),97],[X(N),492],N===76||N===80?gold:rule,2.3)
     eq(c,N,X(N),65,31,N===76||N===80?gold:grey)
   }
   eq(c,'N',1147,65,33,grey)
   for(const [i,m] of modes.entries()){
     const y=137+78*i,z=X(study.events[m]),col=i===0||i===4?violet:grey
     eq(c,'M'+m,116,y,30,col)
     line(c,[X(74),y],[z,y],rose+'B5',4.5)
     line(c,[z,y],[X(80),y],teal+'B5',4.5)
     ball(c,[z,y],paper,11);ball(c,[z,y],col,8)
     eq(c,fixed(study.events[m],4),1155,y,28,col)
     const k=K(66,-1,66.88,4,67.55,4)
     fade(c,1-at(abs(k-i),0,.85),()=>ball(c,[z,y],gold,18,2.5))
   }
   fade(c,S(66.95,67.35),()=>word(c,s,'局部修正','Local corrections',640,550,29,wine))
 })
 fade(c,u,()=>{
   const A=atlas(c,model(80),477,310,150,152)
   roots(c,A,()=>1,11)
   eq(c,'M = 2   N = 80   φ = 0',76,62,29,wine,'left')
   choose(c,s,A,K(68,0,68.43,1,68.97,2))
 })
}

// The signature uses the exact same contours, point symbols and strip.
export {atlas,roots,choose,symbol,ribbon,patch,diamond}
export function draw(c,opts){
 c.lineCap=c.lineJoin='round'
 if(opts.params){labDraw(c,opts);return}
 const s=state(opts),q=s.q
 if(q<14)first(c,s)
 else if(q<34.68)count(c,s)
 if(q>=33.75&&q<40.4)shifting(c,s)
 if(q>=39.91&&q<46.45)cuts(c,s)
 if(q>=45.93&&q<55.64)returns(c,s)
 if(q>=54.78&&q<61.22)banks(c,s)
 if(q>=60.4)refined(c,s)
}
