import {replay} from './dataReplay.mjs'
import {study as S} from './data.mjs'
const mix=(a,b,p)=>a+(b-a)*p, clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>clamp(n)**2*(3-2*clamp(n))
const seq=n=>Array.from({length:n},(_,i)=>i)
const sig=(t,z=-20)=>1/(1+Math.exp(-z-40*t/(1+t)))
export const score=(t,z=-20,h=.5)=>.5-t+3*sig(t,z)-h*(t-.2)
const meshCache=new Map()
export function grid(n){
  if(!Number.isInteger(n)||n<2||n>200001)throw new RangeError('grid size')
  if(meshCache.has(n))return meshCache.get(n)
  let T=.4,v=score(T)
  for(let i=1;i<n;i++){
    const x=.4+1.6*i/(n-1),q=score(x)
    if(q>v){T=x;v=q}
  }
  if(meshCache.size>30)meshCache.clear()
  const out=Object.freeze([T,v]);meshCache.set(n,out);return out
}
const budgets=[32,128,512,2048]
const sizes=[5,6,7,8,9,10,11,12,13,14,15,16,17,...budgets,200001]
export function selectRun(design,n,rep){
  if(!(design===1||design===2)||!budgets.includes(n)||!Number.isInteger(rep)||rep<1||rep>32)throw new RangeError('run')
  return S.stress[4*(design-1)+budgets.indexOf(n)][rep-1]
}
const button=(key,label,value,options)=>({key,label,value,options})
export const lab={
  chapter:6,title:['最高分會倒退嗎？','Can the record fall?'],
  intro:['沿邊試比 8 點與 9 點。三維抽樣只用 32、128、512、2048 點，其他點數自動切回沿邊網格。移動試驗序號會選用三維抽樣。重設回到密網格。','Compare 8 and 9 grid points. The 3D designs use 32, 128, 512 or 2048 points. Other sizes switch to the edge grid. Moving the run slider selects a 3D design. Reset restores the dense grid.'],
  controls:[button('design',['設計','Design'],0,[[0,'邊上等距','Grid on edge'],[1,'獨立均勻','Uniform'],[2,'分層配對','Latin hypercube']]),
    button('n',['點數','Points'],200001,sizes.map(n=>[n,String(n),String(n)])),
    {key:'rep',label:['固定試驗序號','Fixed run'],value:1,min:1,max:32,step:1}],
  normalize(p,key){
    if(![0,1,2].includes(p.design))p.design=0
    if(!sizes.includes(p.n))p.n=p.design?2048:200001
    p.rep=Math.min(32,Math.max(1,Math.round(Number(p.rep)||1)))
    if(key==='n'&&!budgets.includes(p.n))p.design=0
    if(key==='rep'&&p.design===0)p.design=1
    if(p.design&&!budgets.includes(p.n))p.n=p.n===200001?2048:32
    if(!p.design)p.rep=1
  },
  readout(p){
    if(!p.design){
      const [T,v]=grid(p.n),a='T = '+T.toFixed(6)+'    J = '+v.toFixed(10)+'    U − J ≈ '+(S.U-v).toExponential(3)
      return ['沿邊即時計算。'+a+'。試比較相鄰點數。試驗序號只用於三維抽樣。','Live grid. '+a+'. Compare consecutive sizes. Run numbers apply only to 3D samples.']
    }
    const [t,z,h,v]=selectRun(p.design,p.n,p.rep),a='T = '+t.toFixed(5)+'   z = '+z.toFixed(4)+'   H = '+h.toFixed(4)+'   L − J ≈ '+(S.L-v).toFixed(6)
    return ['原文三維抽樣最佳點。'+a+'。差距大於 0.0001，未命中。','Recorded 3D winner. '+a+'. Above 0.0001 shortfall, so no hit.']
  }
}

// The body and the signature use the same true points and terminal state.
export const nativePalette=true
export const bounds=S.trace
export const defaults=Object.fromEntries(lab.controls.map(o=>[o.key,o.value]))
const {cos,sin,PI,exp,floor,max,min,abs,hypot,log10}=Math
const offset=[0,8,17,26,35,44,52]
const move=(q,a,b)=>smooth((q-a)/(b-a))
const curve=(fn,n=180)=>seq(n+1).map(i=>fn(i/n))
const f=(v,n=5)=>v.toFixed(n),edge=t=>score(t)
const aT=x=>.4+1.6*x
const raw=([t,z,h])=>[aT(t),-28+8*z,.5+1.5*h]
const norm=([t,z,h])=>[(t-.4)/1.6,(z+28)/8,(h-.5)/1.5]
const toy=t=>.23+.09*cos(10*t)+.34*exp(-48*(t-.22)**2)+.99*exp(-370*(t-.59)**2)
const sk=t=>[120+1040*t,485-252*toy(t)]
export const sketch=seq(7).map(i=>sk(i/6))
const boxPt=(t,z,h)=>[132+459*t+133*z,490-108*z-248*h]
const low=S.trace.at(-1)[2],gap=S.U-S.L
const [denseT,denseJ]=S.dense
const closest=S.stress.flat().reduce((a,b)=>a[3]>b[3]?a:b)
const winner=S.stress.flat().indexOf(closest)
const near=S.loc.map(([t,v])=>abs(v-S.L)<gap)
const ink='#231F23',dim='#645659',A='#086C70',mint='#086C56',B='#A12B4B',wine='#7A1E3A',
      gold='#8D5907',paper='#FBF6E9',violet='#514287',light='#D6C8B7'
const point=(p,r,h)=>[mix(p[0],r[0],h),mix(p[1],r[1],h)]
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const polar=(p,r,t)=>add(p,r*cos(t),r*sin(t))
const arc=(a,b,h,u)=>add(point(a,b,u),0,-4*h*u*(1-u))
const along=(a,v)=>point(a[Math.floor(v)],a[min(a.length-1,1+Math.floor(v))],v%1)

export function draw(c,s){
 const q=s.params?52.99:offset[s.chapter]+s.cue+s.u
 const L=(zh,en)=>s.lang==='zh'?zh:s.lang==='en'?en:zh+'   '+en
 const E=(a,b)=>move(q,a,b),W=(a,b,d,e)=>E(a,b)*(1-E(d,e))
 c.lineCap='round';c.lineJoin='round'
 function show(t,fn){if(t<=.00001)return;const a=c.globalAlpha;c.globalAlpha*=clamp(t);fn();c.globalAlpha=a}
 function text(str,x,y,size=29,col=ink,align='center',width=1160,font='math'){
   c.font='500 '+size+'px '+(font==='math'?'"Cambria Math","Microsoft JhengHei","Segoe UI Symbol",serif':'"Microsoft JhengHei","Segoe UI",Arial,sans-serif')
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(String(str),x,y,width)
 }
 const label=(t,x,y,size=25,col=dim,width=1160)=>text(t,x,y,size,col,'center',width,'sans')
 function path(pts,col=ink,width=3,dash=[],fill=false){
   if(pts.length<2)return
   c.beginPath();c.moveTo(...pts[0])
   for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
   if(fill){c.closePath?.();c.fillStyle=col;c.fill();return}
   c.lineWidth=width;c.strokeStyle=col;c.setLineDash(dash);c.stroke();c.setLineDash([])
 }
 const line=(a,b,col=light,w=2,d=[])=>path([a,b],col,w,d)
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function dot([x,y],r,col,w=0){
   if(r<.01)return
   c.beginPath();c.arc(x,y,r,0,2*PI)
   if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function mark(p,col=gold,r=8,diamond=false){
   dot(p,2.1*r,col+'24');dot(p,r+2,paper)
   if(diamond)path(seq(4).map(i=>polar(p,r+1,i*PI/2)),col,1,[],true)
   else dot(p,r,col)
 }
 function echo(p,h,col=gold,r=9){
   if(h>0&&h<1)show(4*h*(1-h),()=>dot(p,r+20*h,col,2.4))
 }
 function arrow(p,r,col,w=3){
   const x=r[0]-p[0],y=r[1]-p[1],d=hypot(x,y)
   if(d<1)return
   const k=min(.48,13/d),a=k*x,b=k*y
   line(p,add(r,-a*.65,-b*.65),col,w)
   path([r,add(r,-a+b*.43,-b-a*.43),add(r,-a-b*.43,-b+a*.43)],col,1,[],true)
 }
 function span(a,b,col=ink,w=3){
   line(a,b,col,w)
   const vertical=abs(a[0]-b[0])<abs(a[1]-b[1]),u=vertical?7:0,v=vertical?0:7
   for(const p of [a,b])line(add(p,-u,-v),add(p,u,v),col,2)
 }
 function trail(fn,t,col=gold,r=6,diamond=false){
   for(let i=18;i>0;i--){
     const a=clamp(t-.006*i),b=clamp(t-.006*(i-1))
     if(b>a)line(fn(a),fn(b),col+'85',r*(1-i/20))
   }
   mark(fn(t),col,r,diamond)
 }
 function fly(p,r,h,t,col=gold,sz=6){
   if(t>0&&t<1)show(move(t,0,.11)*(1-move(t,.89,1)),()=>trail(u=>arc(p,r,h,u),t,col,sz))
 }
 function trace(points,t,col,w=3,dash=[]){
   const v=clamp(t)*(points.length-1),stop=along(points,v)
   path([...points.slice(0,Math.floor(v)+1),stop],col,w,dash)
   return stop
 }
 function clip(x,y,w,h,fn){
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()
 }
 const ax=t=>117+685*(t-.4)/1.6
 const rule=(y,col,g=1)=>line([117,y],[117+685*g,y],col,2.9)
 function axis(Y,labels=true){
   line([117,Y(0)],[802,Y(0)],dim,1.6);line([117,130],[117,477],dim,1.6)
   if(labels){
     for(let i=0;i<5;i++){
       const t=.4+.4*i
       line([ax(t),Y(0)],[ax(t),Y(0)+7],dim,1.6)
       text(f(t,1),ax(t),509,23,dim)
     }
     text('T',845,506,26,dim);text('J',84,114,27,dim)
   }
 }
 function opening(){
   const q1=E(1,1.9),unveil=E(1.91,2.96),more=E(2.95,4.74),shrink=E(7.02,7.69)
   const extra=[.0417,.125,.208,.289,.375,.458,.541,.625,.708,.791,.875,.958,.565,.61,.575,.597,.58,.59]
   const n=min(extra.length,Math.floor(more*18.5))
   let best=sketch[1]
   for(let j=0;j<n;j++)if(sk(extra[j])[1]<best[1])best=sk(extra[j])
   const lo=best[1],hi=485-252*mix(1.57,1.328,E(5.87,6.91))
   const moveBox=E(7.17,8.04)
   show(1-shrink,()=>{
     const start=E(0,.93)
     line([120,485],[1160,485],light)
     if(unveil){
       const pts=curve(sk,344),tip=trace(pts,unveil,ink,3.6)
       if(unveil<1){
         const area=pts.slice(0,1+floor(unveil*344))
         path([[120,485],...area,tip,[tip[0],485]],A+'12',1,[],true)
         mark(tip,A,7)
       }
     }
     for(const [i,p]of sketch.entries()){
       const h=E(.06+i*.1,.37+i*.1)
       show(.53+.47*h,()=>{
         line([p[0],485],p,dim+'8B',2,[3,6])
         dot(p,7,i===1?gold:A)
       })
       echo(p,h,i===1?gold:A,11)
     }
     show(1-E(.88,1.27),()=>{
       const p=along(sketch,6*start)
       text('?',p[0],p[1]-67,53,wine)
     })
     for(let j=0;j<n;j++){
       const p=sk(extra[j])
       dot(p,5,A);echo(p,clamp((more*18.5-j-1)*.83),A,6)
     }
     show(q1,()=>{
       line([mix(best[0],120,q1),lo],[mix(best[0],1160,q1),lo],gold,2.7)
       mark(best,gold,9);text('L',84,lo+8,33,gold)
     })
     show(W(1.5,1.96,4.79,5.12),()=>label(L('已取樣的最高點','Best sample'),625,544,27,gold))
     const top=E(4.91,5.89)
     show(top,()=>{
       const end=120+1040*top
       box(120,hi,end-120,lo-hi,B+'14')
       line([120,hi],[end,hi],B,3);mark([end,hi],B,6)
       text('U',1196,hi,32,B)
       const p=sk(E(5.83,7.14))
       span([p[0],hi],p,B,2.4);mark(p,A,7)
       text('L ≤ max ≤ U',642,543,34,ink)
     })
     show(W(6.85,7.06,7.39,7.8),()=>label(L('示意曲線','Illustration'),968,73,24,dim))
   })
   if(q>7){
     for(const [y,h,col]of [[lo,0,gold],[hi,1,B]]){
       const a=point([120,y],boxPt(0,0,h),moveBox),b=point([1160,y],boxPt(1,0,h),moveBox)
       show(1-E(7.86,8.15),()=>{line(a,b,col,3);dot(a,6,col);dot(b,6,col)})
     }
   }
 }
 // The two monotone directions collapse successively. A last horizontal
 // edge straightens directly into the T-axis of the next construction.
 function wire(P,col=light,w=2){
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     line(P(0,i,j),P(1,i,j),col,w);line(P(i,0,j),P(i,1,j),col,w);line(P(i,j,0),P(i,j,1),col,w)
   }
 }
 function cuboid(){
   const grow=E(7.34,8.29),lockZ=E(11.04,12.83),lockH=E(14.9,15.83),exit=E(16.21,17.14)
   const t=.59*E(7.97,8.47)-.59*E(8.59,9.04)+E(9.04,9.93)-.3125*E(9.98,10.92)
   const z=.58*E(8.19,8.67)-.58*E(10,10.86)+lockZ
   const H=.67*E(8.43,8.91)-.67*E(10.02,10.91)+E(12.94,13.92)-lockH
   const P=(a,b,d)=>boxPt(a,mix(b,1,lockZ)*grow,d*(1-lockH)),face=(i,j)=>P(i,0,j)
   const actual=boxPt(t,z,H)
   show(grow*(1-exit),()=>{
     wire(boxPt,light,1.8)
     const surf=[P(0,0,0),P(1,0,0),P(1,0,1),P(0,0,1)]
     path(surf,A+'17',1,[],true)
     for(let i=1;i<9;i++){
       line(face(i/9,0),face(i/9,1),A+'35',1.3)
       line(face(0,i/9),face(1,i/9),A+'35',1.3)
     }
     wire(P,A,2.1)
     const p=boxPt(0,0,0),a=boxPt(t,0,0),b=boxPt(t,z,0)
     line(p,a,A,5);line(a,b,gold,5);line(b,actual,B,5);mark(actual,ink,8)
     text('T',347,542,34,A)
     text('0.4',132,529,26,dim);text('2',591,529,26,dim)
     text('z',705,466,32,gold);text('H',84,365,32,B)
     const values=['T = '+f(aT(t),2),'z = '+f(-28+8*z,2),'H = '+f(.5+1.5*H,2)]
     show(1-E(10.69,11.01),()=>{
       for(let j=0;j<3;j++){
         const y=222+98*j,v=[t,z,H][j],col=[A,gold,B][j]
         line([846,y],[1180,y],light,3)
         line([846,y],[846+334*v,y],col,4);mark([846+334*v,y],col,7)
         text(values[j],1005,y-37,29,col)
       }
       show(W(8.93,9.26,9.78,10.02),()=>text('0.4 ≤ T ≤ 2',1012,498,30,A))
       show(E(9.97,10.43),()=>label(L('無單位','Dimensionless'),1012,506,27,wine,435))
     })
     show(E(9.81,10.37),()=>text('J = 0.5 − T + 3r − H(T − 0.2)',937,81,31,ink))
     const alongZ=E(10.73,11.12)*(1-E(12.72,13.07)),alongH=E(12.94,13.29)*(1-E(15.8,16.09))
     for(const [i,weight]of [alongZ,alongH].entries())show(weight,()=>{
       const F=u=>i?score(1.5,-20,.5+1.5*u):sig(1.5,-28+8*u)
       const X=u=>840+336*u,Y=v=>i?358-92*v:422-185*v
       const pos=u=>[X(u),Y(F(u))],u=i?H:z,col=i?B:gold
       line([840,441],[1176,441],dim);line([840,441],[840,210],dim)
       path(curve(pos),col+'50',3)
       const head=trace(curve(pos),u,col,4)
       line([X(u),441],head,col,1.6,[5,6]);mark(head,col,7)
       line(actual,head,col+'8D',1.6,[4,5])
       text(i?'0.5':'−28',840,476,24,dim);text(i?'2':'−20',1176,476,24,dim)
       text(i?'J(H)':'r(z)',874,185,27,col)
       text('T = 1.5',1106,185,27,A)
       text(i?'∂J/∂H = −(T − 0.2) < 0':'∂J/∂z = 3r(1 − r) > 0',1002,540,28,col)
       if(!i)show(E(11.88,12.58),()=>arrow(pos(.55),pos(.83),gold,3))
       else show(E(13.92,14.76),()=>text('T ≥ 0.4 > 0.2',427,70,30,wine))
     })
     show(W(10.64,11.11,12.71,13.21),()=>text('r = 1 / (1 + exp(−z − 40T / (1 + T)))',402,70,26,gold))
     show(E(16.02,16.29),()=>text('z = −20       H = 0.5',966,310,33,A))
   })
   show(E(14.96,15.77)*(1-E(17.05,17.37)),()=>{
     const left=point(boxPt(0,1,0),[ax(.4),389],exit),right=point(boxPt(1,1,0),[ax(2),389],exit)
     line(left,right,A,5);dot(left,6,A);dot(right,6,A)
     const u=mix(.6875,0,E(15.62,16.09))+E(16.11,16.97)
     mark(point(left,right,u),gold,8)
     show(W(15.66,16,16.38,16.81),()=>text('?',mix(left[0],right[0],u),left[1]-44,39,gold))
   })
 }
 const L0=S.trace[0][0],K=30/1.4**2-1.5,U1=L0+.4*K,U2=3*sig(2)
 function cap(){
   const stretch=E(20.73,21.58),sum=E(21.89,22.53),steady=E(24.51,25.23),settle=E(25.73,26.04)
   const scale=mix(mix(mix(162,36,stretch),58,sum),86,steady)
   const base=mix(mix(389,331,sum),383,steady),Y=v=>base-scale*v
   const truePoint=t=>[ax(t),Y(edge(t))]
   const fixed=[.4,1.2,2],x=E(19,19.94)*.4+.4+.8*E(20.04,20.98)
   const nearest=fixed.reduce((a,b)=>abs(x-a)<abs(x-b)?a:b)
   show(E(16.91,17.28)*(1-settle),()=>{
     axis(Y)
     const tip=trace(curve(t=>truePoint(aT(t)),246),E(16.95,17.87),ink,3.7)
     if(q<17.9)mark(tip,A,6)
     for(let i=0;i<3;i++){
       const a=fixed[[0,2,1][i]]
       const u=E(17.05+i*.27,17.46+i*.27)
       show(u,()=>{
         const p=point([ax(a),base],truePoint(a),u)
         line([ax(a),base],p,dim,1.7,[5,5]);mark(p,gold,6)
         echo(p,u,gold)
       })
     }
     const goldLine=E(17.86,18.84),a=truePoint(1.2)
     show(goldLine,()=>{
       line(point(a,[117,a[1]],goldLine),[mix(a[0],802,goldLine),a[1]],gold,2.7)
       mark(a,gold,8);text('L',84,Y(L0),28,gold)
     })
     show(1-E(21.78,22.11),()=>{
       text('w = 1.6',1037,150,31,dim)
       show(goldLine,()=>text('L ≈ '+f(L0),1037,219,32,gold))
       show(E(18.92,19.37),()=>{
         const p=truePoint(x),b=[p[0],456],a=[ax(nearest),456]
         line(p,b,A,1.8,[4,6]);span(b,a,A,3);mark(p,A,7)
         dot(a,5,gold);text('|ΔT| = '+f(abs(x-nearest),3),1037,287,28,A)
         show(E(19.99,20.78),()=>{
           text('|ΔT| ≤ w / 4',1037,348,28,A)
           for(let i=0;i<4;i++){
             const h=E(19.96+i*.12,20.35+i*.12)
             const p=[ax(.4+.4*i),548],r=[ax(.8+.4*i),548]
             span(p,point(p,r,h),i%2?violet:A,2.4)
           }
         })
         show(E(20.95,21.32),()=>{
           text('|f ′| ≤ K',1037,406,27,ink)
           text('U₁ = L + Kw / 4',1037,466,30,B)
           const v=E(21.25,21.98)
           const p0=[ax(1.2),Y(L0)],top=[ax(1.2+.4*v),Y(L0+.4*K*v)]
           const base=[top[0],p0[1]]
           path([p0,top,base],B+'21',1,[],true)
           path([p0,top,base],B,3);mark(top,B,6)
           show(v,()=>rule(Y(U1),B,v))
         })
       })
     })
     show(sum,()=>{
       const up=t=>3*sig(t),down=t=>.6-1.5*t,at=(t,fn)=>[ax(t),Y(fn(t))]
       const high=E(22.07,23.46),low=E(22.22,23.75)
       const a=at(aT(high),up),b=at(aT(1-low),down)
       show(1-steady,()=>{
         path(curve(t=>point(truePoint(aT(t)),at(aT(t),up),sum)),A,3.8)
         path(curve(t=>point(truePoint(aT(t)),at(aT(t),down),sum)),violet,3.8)
         mark(point(truePoint(aT(high)),a,sum),A,8);mark(point(truePoint(aT(1-low)),b,sum),violet,8)
         text('3r(T) ↑',1020,139,30,A)
         text('0.6 − 1.5T ↓',1020,201,30,violet)
         show(E(22.95,23.42),()=>{
           text('U₂ = 3r(2) + 0',1020,277,29,B)
           text('≈ '+f(U2),1020,331,30,B)
           fly(a,[925,277],60,E(23.27,23.81),A)
           fly(b,[1116,277],-69,E(23.48,23.96),violet)
         })
         text('f(T) = 3r(T) + 0.6 − 1.5T',455,552,28,ink)
       })
       show(E(23.47,23.99),()=>{
         const h=E(23.48,24.32)
         line([802,Y(U2)],[mix(802,117,h),Y(U2)],B,3.5)
         mark([mix(802,117,h),Y(U2)],B,7)
         show(W(23.98,24.28,24.84,25.12),()=>{
           text('min ( '+f(U1,3)+', '+f(U2,3)+' )',1021,416,28,ink)
           label(L('向外修約','Outward guard'),1021,486,24,B)
         })
       })
     })
     const rise=E(24.95,25.48),fall=E(25.42,25.92)
     for(let i=0;i<2;i++){
       const start=i?2:.92,end=i?1.46:1.19,p=i?fall:rise,col=i?B:A
       show(p,()=>{
         const tip=trace(curve(t=>truePoint(mix(start,end,t))),p,col,6)
         mark(tip,col,7)
         label(i?L('遞減取左端','Falling, use left'):L('遞增取右端','Rising, use right'),1026,218+111*i,26,col,396)
       })
     }
   })
 }
 // Scale changes are continuous. Every active cell, ceiling and sample
 // comes from one discrete state of the archived queue.
 const jumps=[25.9,27.36,28.14,28.55,29.47,30.14,30.49,30.89,31.76,33.03,33.22,33.4,33.6,33.78]
 const superP=['1','10⁻¹','10⁻²','10⁻³','10⁻⁴','10⁻⁵','10⁻⁶','10⁻⁷']
 const gapPos=(i,v)=>[921+21*i,137-45*log10(v)]
 function bisection(){
   const n=max(0,jumps.filter(t=>q>=t).length-1),[l,u,t,active]=S.trace[n]
   const [ol,ou,,old]=S.trace[max(0,n-1)]
   const advance=E(jumps[n],min(jumps[n]+.48,(jumps[n+1]??40)-.01))
   const width=i=>min(1.6,1.6*.5**max(0,i-2)*1.46)
   const w=mix(width(max(0,n-1)),width(n),advance)
   const start=max(.4,min(2-w,low-w*.51))
   const yLow=(a,b)=>a-(b-a)*min(2.52,2.06/(b-a))
   const bottom=mix(yLow(ol,ou),yLow(l,u),advance)
   const top=mix(ou+.32*(ou-ol),u+.32*(u-l),advance)
   const X=x=>117+685*(x-start)/w,Y=v=>467-347*(v-bottom)/(top-bottom)
   const pts=curve(a=>[X(start+a*w),Y(edge(start+a*w))],310)
   const focus=active[0],mid=(focus[0]+focus[1])/2
   const split=E(jumps[n]+.01,(jumps[n+1]??35.02))
   const exit=E(34.68,35.11)
   fly([802,125], [802,Y(u)],10,E(25.76,26.34),B)
   fly([ax(1.2),264], [X(1.2),Y(l)],14,E(25.74,26.31),gold)
   show(E(25.98,26.24)*(1-exit),()=>{
     clip(114,110,691,364,()=>{
       for(const [j,[a,b,y]]of active.entries()){
         const col=j?A:B,h=Y(y)
         if(b<start||a>start+w||h>473)continue
         const left=max(116,X(a)),right=min(803,X(b))
         box(left,h,right-left,473-h,col+'11')
         line([left,h],[right,h],col,j?2.7:4.4)
         for(const x of [a,b])line([X(x),h],[X(x),473],col+'94',1.6,[4,6])
       }
       if(n>0)show(1-advance,()=>{
         const [a,b,y]=old[0],m=(a+b)/2
         line([X(a),Y(y)],[X(b),Y(y)],dim,2,[6,5])
         for(const j of [a,m]){
           const right=j+(b-a)/2
           if(!active.some(([x])=>x===j))path([[X(j),Y(l)],[X(right),Y(l)],[X(right),472],[X(j),472]],dim+'28',1,[],true)
         }
       })
       path(pts,ink,3.8)
       line([117,Y(l)],[802,Y(l)],gold,2.8,[7,4])
       mark([X(t),Y(l)],gold,8)
       if(n!==13){
         const h=mix(Y(u),471,split)
         line([X(mid),Y(u)],[X(mid),h],wine,2,[3,5]);mark([X(mid),h],wine,6,true)
       }else{
         const x=mix(focus[0],focus[1],E(33.89,34.91))
         line([X(x),Y(u)],[X(x),Y(edge(x))],B,2.4)
         mark([X(x),Y(edge(x))],A,6)
       }
     })
     const sweep=E(26,26.93)
     span([91,Y(l)],[91,mix(Y(l),Y(u),sweep)],wine,2.1)
     text('U ≈ '+f(u,10),295,71,27,B)
     text('L ≈ '+f(l,10),648,71,27,gold)
     text('T ∈ ['+f(start,6)+', '+f(start+w,6)+']',456,512,26,dim)
     label(L('分割','Splits')+'  '+n+'      '+L('在列','Listed')+'  '+active.length,456,559,24,ink)
     for(let i=0;i<8;i++){
       const y=gapPos(0,10**(-i))[1]
       line([917,y],[1198,y],i===6?A:light,i===6?2.4:1.6,i===6?[6,4]:[])
       text(superP[i],896,y,22,i===6?A:dim,'right')
     }
     text('U − L',1054,69,32,wine)
     const curve=S.trace.slice(0,n+1).map(([a,b],j)=>gapPos(j,b-a))
     path(curve,wine,3)
     for(const p of curve)dot(p,4,wine)
     mark(curve[n],n===13?A:B,7)
     echo(curve[n],advance,B,8)
     const val=u-l
     text(n<3?f(val,4):val.toExponential(4),1054,501,31,n===13?A:B)
     text(n===13?'< 10⁻⁶':'> 10⁻⁶',1054,552,27,n===13?A:B)
     show(W(28.78,29.13,29.46,29.79),()=>{
       const from=[X(1.6),Y(l)],to=[X(2),Y(l)]
       if(from[0]<801){
         line(from,[min(to[0],800),from[1]],dim,3)
         const h=E(28.87,29.56)
         arrow(from,add(from,0,74*h),dim,3)
       }
     })
     if(n===8)echo([X(t),Y(l)],E(31.98,32.94),gold,16)
     show(W(30.87,31.12,31.66,31.9),()=>{
       const x=1165,y=gapPos(0,1e-4)[1]
       arrow([x,y],[x,y+45*E(31,31.72)],A,3.2)
     })
   })
 }
 const chartX=j=>197+133*j,chartY=v=>166-70*log10(v)
 const winnerPos=(j,row,rep)=>[chartX(j)-44+88*rep/31,chartY(S.L-row[3])]
 const win=winnerPos(floor(winner/32),closest,winner%32)
 function draws(){
   const flatten=E(35.6,36.55),zIn=E(35.03,35.53)
   const P=(x,y,h)=>point(boxPt(x,y,h),[135+618*x,473-344*y],flatten)
   const exit=E(37.76,38.16)
   const morph=E(34.77,35.44)
   show(W(34.69,34.88,35.23,35.55),()=>{
     const a=point([117,245],P(0,1,0),morph),b=point([802,245],P(1,1,0),morph)
     line(a,b,A,3.5)
     for(const v of [0,.5,1])dot(point(a,b,v),6,A)
   })
   for(const [j,x]of [.13,.46,.87].entries()){
     const a=point([117,245],[802,245],x)
     fly(a,P(x,1,0),54,E(34.85+.05*j,35.47+.05*j),A,6)
   }
   show(zIn*(1-exit),()=>{
     wire(P,dim+'9D',1.9)
     line(P(0,1,0),P(1,1,0),A,3.3)
     text('T',453,558,31,A);text('z',69,313,31,gold)
     show(1-flatten,()=>text('H',92,191,29,B))
     for(let j=0;j<=32;j++){
       show(flatten,()=>{
         line(P(j/32,0,0),P(j/32,1,0),light,1.1)
         line(P(0,j/32,0),P(1,j/32,0),light,1.1)
       })
     }
     for(const [i,{points,index}]of replay.samples.entries()){
       const col=i?violet:A
       show(i?E(36.88,37.24):1-E(36.79,37.05),()=>{
         const counts=[seq(32).fill(0),seq(32).fill(0)]
         for(const [j,p]of points.entries()){
           const v=i?E(36.95+.017*j,37.32+.017*j):E(35.02+.024*j,35.43+.024*j)
           if(v===0)continue
           const [x,y]=P(...p),a=counts[0][floor(32*p[0])]++,b=counts[1][floor(32*p[1])]++
           const px=[x,491+11*a],py=[117-10*b,y]
           show(v,()=>{
             if(i){
               const joint=point([x,491],[x,y],v),joint2=point([117,y],[x,y],v)
               line(joint,[x,y],col+'8B',1.6);line(joint2,[x,y],col+'8B',1.6)
               dot(joint,4,col);dot(joint2,4,col)
             }
             dot([x,y],7,paper);dot([x,y],5.4,col)
             show(flatten,()=>{dot(px,4.2,col);dot(py,4.2,col)})
           })
         }
         label(i?L('拉丁超立方','Latin hypercube'):L('獨立均勻','Independent uniform'),999,153,27,col,438)
         text('n = 32',1005,221,35,col)
         show(flatten,()=>{
           label(L('非空區段','Occupied strips'),1006,308,26,dim)
           for(let k=0;k<2;k++)text((k?'z':'T')+'      '+counts[k].filter(Boolean).length+' / 32',1007,369+62*k,30,col)
           label(L('省略 H','H hidden'),1007,522,24,dim)
         })
         show(i?E(37.59,37.81):W(36.34,36.6,36.82,37),()=>mark(P(...points[index]),gold,8))
       })
     }
   })
   for(let i=0;i<2;i++){
     const {points,index}=replay.samples[i]
     const p=winnerPos(4*i,S.stress[4*i][0],0)
     fly(P(...points[index]),p,62,E(37.73+i*.08,38.5+i*.05),i?violet:A)
   }
 }
 function stress(){
   const focus=E(41.36,41.98)*(1-E(42.88,43.43))
   const appear=E(37.97,38.43)*(1-E(43.65,43.98))
   show(appear*(1-move(focus,.02,.46)),()=>{
     for(let k=0;k<=4;k++){
       const y=chartY(10**(-k)),hit=k===4
       const v=hit?E(39.8,40.85):1
       line([134,y],[134+1058*v,y],hit?B:light,hit?3:1.7,hit?[6,6]:[])
       text(['1','0.1','0.01','0.001','10⁻⁴'][k],112,y,23,hit?B:dim,'right')
     }
     label(L('獨立均勻','Uniform'),396,81,27,A)
     label(L('拉丁超立方','Latin hypercube'),922,81,27,violet)
     for(let i=0;i<8;i++){
       const col=i<4?A:violet,x=chartX(i)
       text(budgets[i%4],x,487,25,col)
       for(const [j,row]of S.stress[i].entries()){
         const v=E(37.94+.118*i+.013*j,38.4+.118*i+.013*j)
         const p=winnerPos(i,row,j)
         show(v,()=>dot(p,4.6*v,col))
       }
       const result=E(40.32+.123*i,40.75+.123*i)
       show(result,()=>text('0 / 32',x,415,24,B))
     }
     const idx=min(7,floor(E(38.91,39.97)*8))
     const j=min(31,floor(E(39,39.95)*32))
     const p=winnerPos(idx,S.stress[idx][j],j)
     show(W(38.91,39.27,39.95,40.25),()=>{
       line([p[0],347],p,gold,2.5);mark(p,gold)
     })
     show(W(37.99,38.28,38.73,39.04),()=>label(L('每組 32 次','32 runs per group'),639,552,27,dim))
     show(W(39.02,39.23,39.72,40.07),()=>label(L('短差','Shortfall')+'     L − J',639,552,29,ink))
     show(W(40.03,40.35,41.42,41.94),()=>label(L('命中','Hit')+'    L − J ≤ 0.0001',639,552,27,B))
     show(E(42.91,43.29),()=>label(L('固定試驗','Fixed runs')+'    min (L − J) ≈ '+f(S.L-closest[3]),639,553,26,ink))
     show(E(40.95,41.37),()=>mark(win,gold,7))
     echo(win,E(43.01,43.84),gold,14)
   })
   const [t,z,h,v]=closest,route=[[t,z,h],[t,-20,h],[t,-20,.5],[denseT,-20,.5]]
   const toBox=p=>boxPt(...norm(p)),at=(i,y)=>[842+111*i,422-210*(y-v)/(S.L-v)]
   fly(win,toBox(route[0]),67,E(41.39,41.97),gold,7)
   fly(toBox(route[0]),win,52,E(42.99,43.43),gold,7)
   show(move(focus,.18,.95),()=>wire(boxPt,light,1.8))
   show(move(focus,.48,1),()=>{
     wire(boxPt,light)
     line(boxPt(0,1,0),boxPt(1,1,0),A,4)
     // Expand the tiny distance to the limiting corner in data coordinates.
     const lens=p=>[337+3100*(p[0]-t)+1260*(p[1]-z),310-678*(p[1]-z)-4589*(p[2]-h)]
     const centre=[340,257]
     line(toBox(route[0]),add(centre,102,67),dim,1.6,[6,5])
     dot(centre,126,paper);dot(centre,126,dim,2.3)
     const u=E(41.91,42.29)+E(42.25,42.61)+E(42.56,42.94)
     label(L('座標示意','Coordinate moves'),340,78,24,dim)
     for(let i=0;i<4;i++){
       const p=route[i],col=[gold,gold,B,A][i],pos=at(i,score(...p))
       const h=clamp(u-i+1)
       if(i){
         const a=route[i-1],b=p.map((v,k)=>mix(a[k],v,h))
         line(lens(a),lens(b),col,3.6);line(toBox(a),toBox(b),col,3)
         line(at(i-1,score(...a)),at(i-1+h,score(...b)),col,3)
         if(h>0&&h<1){mark(lens(b),col,6);mark(at(i-1+h,score(...b)),col,6)}
       }
       show(h,()=>{dot(lens(p),6,col);dot(toBox(p),5,col);mark(pos,col,7)})
       text(['J','z','H','T'][i],pos[0],463,26,col)
     }
     if(u<3){
       const i=floor(u),p=route[i].map((x,j)=>mix(x,route[i+1][j],u-i))
       text('J ≈ '+f(score(...p)),1004,131,29,A)
     }else text('J ≈ '+f(denseJ),1004,131,29,A)
     text('T ≈ '+f(t,3)+'      z ≈ '+f(z,3)+'      H ≈ '+f(h,3),425,550,26,dim)
     text('L − J₀ ≈ '+f(S.L-v),1007,550,26,gold)
   })
 }
 const lastSpot=([t,z])=>[121+(t-.48)*2060,183+(1-z)*1174]
 const strip=(i,v)=>[132+20.9*i,431-v*177]
 function projected(){
   const frame=5*E(43.91,45),k=min(5,floor(frame)),[base,rawStep,back]=replay.steps[k]
   const u=k===5?E(45.02,45.46):smooth(frame-k),r=E(45.45,45.85)
   const p=base.map((a,i)=>mix(mix(a,rawStep[i],u),back[i],r))
   const start=E(43.94,44.27),collapse=E(45.78,46.3)
   const reconnect=E(43.65,44.19)
   show(W(43.61,43.81,44.03,44.29),()=>{
     const a=point([134,446],[108,183],reconnect),b=point([1192,446],[788,183],reconnect)
     line(a,b,A,2.5,[6,5]);dot(a,5,A);dot(b,5,A)
   })
   fly([801,446],lastSpot(replay.steps[0][0]),52,reconnect,A)
   show(start*(1-collapse),()=>{
     const z=183
     for(let i=0;i<=8;i++){
       const x=108+85*i
       line([x,z],[x,509],light,1.1)
     }
     for(let i=1;i<=5;i++)line([108,z+65*i],[788,z+65*i],light,1.1)
     line([108,z],[788,z],A,3)
     text('z = −20',653,142,29,A);text('T',816,509,26,A);text('z',75,333,28,gold)
     for(let j=0;j<k;j++){
       const [a,,d]=replay.steps[j]
       arrow(lastSpot(a),lastSpot(d),A,3.7);dot(lastSpot(a),5.5,A)
     }
     const pos=lastSpot(p)
     line(lastSpot(base),pos,gold,4)
     if(k===5)show(u,()=>{
       const a=lastSpot(rawStep),b=lastSpot(back)
       line(a,b,B,2,[4,5]);dot(a,7,B,2)
       show(r,()=>arrow(a,b,B,3))
     })
     mark(pos,k===5&&r>.9?A:gold,7)
     label(L('搜尋','Search')+'  3',1031,104,26,dim)
     for(const [i,v]of raw(p).entries()){
       text(['T','z','H'][i]+' = '+f(v,5),1031,225+i*70,31,i===1&&v>-20?B:ink)
     }
     label(r>.8?L('已投影','Projected'):L('上坡方向','Uphill step'),1031,457,25,r>.8?A:gold)
     text('z ≤ −20',1030,532,27,A)
   })
   fly(lastSpot(replay.steps[5][2]),strip(2,S.loc[2][1]),46,E(45.87,46.43),A,7)
 }
 function local(){
   const begin=E(46.14,46.52),end=E(51.78,52.08),ignore=E(48.94,49.82)
   const byT=E(49.5,50.6),turn=E(50.09,51.8)
   show(begin*(1-end),()=>{
     const Y=v=>strip(0,v)[1]
     for(let i=0;i<=3;i++){
       const y=Y(i/2)
       line([116,y],[807,y],light,1.6);text(f(i/2,1),95,y+5,22,dim,'right')
     }
     const high=Y(S.L)
     line([116,high],[807,high],gold,2.6,[5,6])
     text('L',87,high+19,24,gold)
     show(1-move(byT,.01,.49),()=>{
       for(const i of [0,7,15,23,31])text(i+1,strip(i,0)[0],514,23,dim)
       label(L('起點編號','Start number'),454,557,24,dim)
     })
     for(const [i,[t,v]]of S.loc.entries()){
       const col=near[i]?A:B
       const h=E(45.99+i*.024,46.29+i*.024)
       const to=point(strip(i,v),[ax(t),Y(v)],byT)
       const a=to
       show(h*(near[i]?1:1-ignore),()=>{
         line([a[0],Y(0)],point([a[0],Y(0)],a,h),col+'62',2);dot(a,6,col)
         const when=near[i]?47:48
         echo(a,E(when+i/49,when+.35+i/49),col)
         if(!near[i])fly(a,[1019,414],-42,E(48+.016*i,48.47+.016*i),B,5)
       })
     }
     show(1-E(46.75,47.05),()=>{
       label(L('固定起點','Fixed starts'),1029,187,28,dim)
       text('32',1029,276,56,ink)
       label('400  '+L('步','steps'),1029,364,28,A)
     })
     for(let i=0;i<2;i++)show(W(47+i,47.23+i,47.75+i,48+i),()=>{
       const col=i?B:A,n=near.filter(v=>v!==!!i).length
       text(n+' / 32',1026,204,48,col)
       text(i?'T = 0.4':'|J − L| < U − L',1026,295,29,col)
       text(i?L('左端點','Left endpoint'):'T ≈ 1.29532',1026,377,28,ink)
     })
     show(E(49,49.46),()=>{
       text('19 / 32',1023,131,39,A)
       text('J ≈ '+f(S.loc[2][1],10),1023,473,27,gold)
       line([851,426],[1195,426],gold,3.2)
       const h=E(49.12,50.1),y=mix(389,236,h)
       line([851,y],[1195,y],B,2.7,[6,6])
       text('U  ?',1023,y-43,31,B)
       show(move(byT,.5,1),()=>{
         text('0.4',117,493,25,dim);text('2',802,493,25,dim)
         text('T',455,525,30,dim)
         const x=ax(aT(turn))
         line([x,high],[x,431],B,2,[5,5]);mark([x,431],B,6)
         path(curve(v=>[ax(aT(v*turn)),Y(edge(aT(v*turn)))]),ink,3)
         echo([ax(S.loc[2][0]),high],E(50.78,51.53),gold)
       })
     })
   })
 }
 // The laboratory always reports the actual selected samples. A mesh
 // above pixel resolution is drawn as a continuous trace only at this scale.
 function gridPlot(n,design=0,rep=1){
   const demo=!s.params&&q<53,old=!s.params&&q>=57
   const [t,z,h,value]=design?selectRun(design,n,rep):[grid(n)[0],-20,.5,grid(n)[1]]
   const bottom=design?min(-.55,...seq(241).map(j=>score(aT(j/240),z,h)))-.12:-.55
   const Y=v=>476-343*(v-bottom)/(1.67-bottom)
   const scores=x=>score(x,z,h),at=(x,alt=false)=>[ax(x),Y(alt?scores(x):edge(x))]
   const full=curve(v=>at(aT(v)),288),reveal=demo?E(51.95,52.82):1
   axis(Y,!old||q<58.95)
   path(full,A,3.8)
   text('0',91,Y(0),23,dim)
   if(design){
     const col=design===1?A:violet,p=at(t,true)
     path(curve(v=>at(aT(v),true)),dim,3,[6,4])
     span(p,at(t),B,2.4);dot(at(t),6,A);mark(p,B,8,true)
     label((design===1?L('獨立均勻','Uniform'):L('拉丁超立方','Latin hypercube'))+'    n = '+n+'     #'+rep,448,72,27,col,763)
     label(L('抽樣最佳點','Best sample'),1046,111,27,B,377)
     for(const [i,v]of [t,z,h,value].entries())text(['T','z','H','J'][i]+' ≈ '+f(v,6),1044,192+62*i,30,i===3?B:ink)
     text('L − J ≈ '+f(S.L-value,6),1044,457,29,wine)
     text('> 0.0001',1044,516,28,B)
     label(L('青線為最佳邊，虛線固定樣本的 z 與 H','Teal uses the best edge. Dashes fix the sample’s z and H.'),612,561,23,dim)
     return
   }
   const n0=old?n-1:null
   const step=old?[57,57.32,57.68,58.32][n-6]:0
   const drawN=old?E(step,step+(n===9?.49:.29)):reveal
   if(old){
     for(let j=0;j<n0;j++)dot(at(aT(j/(n0-1))),7,dim,1.9)
     const a=at(grid(n0)[0]);dot(a,13,dim,2.2)
     line([117,a[1]],[802,a[1]],dim,1.8,[6,5])
   }
   if(n<300){
     for(let j=0;j<n;j++){
       const p=at(aT(j/(n-1))),u=clamp(1.9*drawN-.9*j/(n-1))
       show(u,()=>{
         const x=p[0],r=point([x,Y(0)],p,u)
         line([x,Y(0)],r,old?A+'6D':gold+'5F',1.8);dot(p,n>45?3:6,old?A:gold)
       })
     }
   }else{
     const tip=trace(full,drawN,gold,3.9)
     if(drawN<1)mark(tip,gold,8)
     for(let j=0;j<min(96*drawN,96);j++){
       const y=aT(Math.round(j/95*(n-1))/(n-1))
       dot(at(y),2.3,gold)
     }
   }
   label(L('沿邊網格','Edge grid')+'    n = '+n.toLocaleString('en-US'),449,72,28,ink)
   const p=at(t)
   if(old){
     const prev=grid(n0)[1]
     show(drawN,()=>{mark(p,A,8);rule(Y(value),A)})
     label(L('舊網格','Old grid')+'    '+n0,1034,149,26,dim)
     text(f(prev,8),1034,206,33,dim)
     label(L('新網格','New grid')+'    '+n,1034,302,26,A)
     show(drawN,()=>{
       text(f(value,8),1034,362,33,A)
       text('ΔJ ≈ '+(value>prev?'+':'')+f(value-prev,6),1034,466,28,value<prev?B:A)
       echo(p,drawN,A)
     })
     label(L('空圈為舊點，實心為新點','Hollow marks are old. Solid marks are new.'),653,560,23,dim)
   }else{
     line([117,Y(S.U)],[802,Y(S.U)],B,2,[6,6])
     show(reveal,()=>{
       mark(p,gold,9)
       label(L('網格最高分','Best grid score'),1038,120,27,gold)
       text('T = '+f(t,6),1038,190,29,dim)
       text('J ≈ '+f(value,10),1038,246,30,gold)
       text('U ≈ '+f(S.U,10),1038,344,29,B)
       text('L ≈ '+f(S.L,10),1038,403,29,A)
       text('U − J ≈ '+(S.U-value).toExponential(3),1038,488,28,wine)
       label(n>300?L('密集樣本合併成線','Dense samples merge into a line'):L('兩端固定','Endpoints fixed'),440,559,24,dim)
     })
   }
 }
 function summit(){
   const zoom=E(53,53.86)*(1-E(56.45,57.02)),extra=E(53.79,54.76)*(1-E(55.46,56.28))
   const spanT=.8*exp(-7.55*zoom-2.83*extra)
   const centre=mix(1.2,denseT,E(53,53.22)*(1-E(56.86,57.02)))
   const left=max(.4,centre-spanT),right=min(2,centre+spanT)
   const X=t=>117+685*(t-left)/(right-left)
   const scale=343/2.22*exp(Math.log((171/gap)/(343/2.22))*zoom+5.99*extra)
   const blend=v=>mix(476-343*(S.L+.55)/2.22,381,zoom)-(v-S.L)*scale
   const centreY=blend(S.L),edgeY=blend(S.U)
   const a=[X(low),centreY],p=[X(denseT),blend(denseJ)]
   show(E(53.1,53.32)*(1-E(56.78,57.04)),()=>{
     clip(115,113,691,358,()=>{
       box(117,max(112,edgeY),685,centreY-max(112,edgeY),B+'14')
       rule(centreY,gold)
       rule(edgeY,B)
       path(curve(u=>[X(mix(left,right,u)),blend(edge(mix(left,right,u)))],370),ink,3.5)
       const count=min(128,Math.floor((right-left)/.000008))
       for(let j=0;j<=count;j++){
         const t=denseT+Math.round((mix(left,right,j/count)-denseT)/.000008)*.000008
         const y=blend(edge(t))
         if(y>110&&y<477)dot([X(t),y],3.8,A)
       }
       line(a,p,gold,2,[5,4]);mark(a,gold,7);mark(p,A,7)
       echo(p,E(53.33,54.09),A,12)
       echo(a,E(54.64,55.48),gold,11)
       const sweep=E(54.96,55.96)
       if(sweep>0&&sweep<1)mark(point(a,p,sweep),gold,6)
     })
     show(W(53.66,53.94,56.74,56.97),()=>{
       text('L',87,centreY+9,25,gold)
       text(edgeY>127?'U':'↑ U',84,max(129,min(edgeY,centreY-24)),24,B)
       text(f(left,7),117,502,24,dim,'left');text(f(right,7),802,502,24,dim,'right')
       text('T',448,502,27,dim)
       text('ΔT = 0.000008',453,556,26,A)
     })
     label(L('密網格最高點','Best dense grid point'),1040,123,26,A,383)
     for(const [i,v]of [S.U,denseJ,S.L].entries())text(['U','J','L'][i]+' ≈ '+f(v,13),1034,212+i*65,28,[B,A,gold][i])
     text('J − L ≈ '+(denseJ-S.L).toExponential(3),1035,421,27,A)
     show(1-E(55.83,56.16),()=>text('L < J < U',1036,500,32,ink))
     show(E(56.1,56.65),()=>{
       label(L('若 J > U，需複核','If J > U, recheck'),1035,507,26,B,388)
       const x=mix(117,802,E(56,56.86))
       if(edgeY>113){dot([x,edgeY],7,B);line([x,edgeY],[x,centreY],B+'8B',2,[4,5])}
     })
   })
 }
 function finish(){
   const onset=E(58.82,59.17),a=E(59,59.85),roof=E(59.89,60.81)
   const t=mix(.4,low,a),Y=v=>476-343*(v+.55)/2.22,p=[ax(t),Y(edge(t))]
   show(onset,()=>{
     axis(Y,q>=58.95)
     path(curve(u=>[ax(aT(u)),Y(edge(aT(u)))],286),ink,3.8)
     line([p[0],Y(0)],p,gold,2.2,[5,5])
     rule(p[1],gold);mark(p,gold,9)
     show(E(59.06,59.32),()=>text('T = '+f(t,7),437,74,32,gold))
     show(E(59.06,59.32),()=>text('z = −20       H = 0.5',456,560,26,dim))
     const x=1016,y=446,r=mix(151,283,roof)
     line([858,y],[1175,y],gold,3.5)
     show(a,()=>text('L ≈ '+f(S.L,11),x,494,27,gold))
     show(roof,()=>{
       box(858,r,317,y-r,B+'11')
       line([858,r],[1175,r],B,3.5)
       text('U ≈ '+f(S.U,11),x,r-42,27,B)
       text('L ≤ max J ≤ U',x,(y+r)/2,30,wine)
       show(E(60.31,60.85),()=>{
         text('U − L ≈ '+gap.toExponential(4),x,137,27,A)
         span([1192,r],[1192,y],A,2.2)
       })
     })
     fly(p,[858,y],82,E(59.68,60.38),gold)
   })
 }
 if(s.params)return gridPlot(s.params.n,s.params.design,s.params.rep)
 if(q<8.15)opening()
 if(q>=7.33&&q<17.38)cuboid()
 if(q>=16.9&&q<26.32)cap()
 if(q>=25.87&&q<35.36)bisection()
 if(q>=34.69&&q<38.61)draws()
 if(q>=37.92&&q<44.14)stress()
 if(q>=43.61&&q<46.44)projected()
 if(q>=45.99&&q<52.25)local()
 if(q>=51.8&&q<53.22){
   fly([ax(S.loc[2][0]),strip(2,S.L)[1]],[ax(denseT),167.87],27,E(51.83,52.3),gold)
   show(W(52.02,52.28,53,53.15),()=>gridPlot(200001))
   fly([ax(denseT),167.87],[459,217],18,E(53,53.28),A)
 }
 if(q>=52.9&&q<57.19)summit()
 if(q>=56.91&&q<59.21)show(W(56.99,57.25,58.82,59.06),()=>gridPlot(q<57.32?6:q<57.68?7:q<58.32?8:9))
 if(q>=58.81)finish()
}
