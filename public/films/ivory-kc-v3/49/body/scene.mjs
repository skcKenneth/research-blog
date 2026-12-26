import {price,edge,greeks,first,boundaries,audit,refinement,prices,fine,sensitivity,vols,rates,take,payoff,pick,value,gap,slice,split,teaching,dots,tree} from './data.mjs'
export const nativePalette=true
const ink='#231F23',paper='#FBF6E9',wine='#7A1E3A',gold='#875607',leaf='#514287',pale='#625055',grid='#CBBFB2',amber='#D79B35'
const {sin,cos,PI,exp,log,sqrt,abs,max,min,round,floor}=Math,TAU=2*PI
const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u
const at=(t,a,b=a+1)=>clamp((t-a)/(b-a))
function S(t,a,b=a+1){const u=at(t,a,b);return u*u*(3-2*u)}
const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const poly=(k,fn)=>Array.from({length:k+1},(_,i)=>fn(i/k,i))
const pc=(x,d=2)=>(100*x).toFixed(d)+'%'
function fade(g,a,fn){if(a<.001)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function trail(g,P,c,w=2,d=[]){
 if(P.length<2)return
 g.beginPath();g.moveTo(...P[0])
 for(let i=1;i<P.length;i++)g.lineTo(...P[i])
 g.setLineDash(d);g.lineWidth=w;g.strokeStyle=c;g.stroke();if(d.length)g.setLineDash([])
}
const line=(g,a,b,...args)=>trail(g,[a,b],...args)
function dot(g,[x,y],r,c,outline=0){
 if(r<=.05)return
 g.beginPath();g.arc(x,y,r,0,TAU)
 if(outline){g.strokeStyle=c;g.lineWidth=outline;g.stroke()}
 else {g.fillStyle=c;g.fill()}
}
function diamond(g,[x,y],r,c=gold){
 g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.fillStyle=c;g.fill()
}
function bead(g,p,c=wine,r=12){
 for(const k of [2.7,1.8])dot(g,p,r*k,c+'14')
 dot(g,p,r+1.8,paper);dot(g,p,r,c);dot(g,[p[0]-.24*r,p[1]-.29*r],.23*r,paper+'CC')
}
function txt(g,v,x,y,r=27,c=ink,w=1120){
 g.textAlign='center';g.textBaseline='middle'
 g.font='600 '+r+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
 g.fillStyle=c;g.fillText(String(v),x,y,w)
}
function say(g,L,zh,en,x,y,c=ink,r=25,w=520){
 if(L!=='en')txt(g,zh,x,y-(L==='both'?.66*r:0),r,c,w)
 if(L!=='zh')txt(g,en,x,y+(L==='both'?.66*r:0),r,c,w)
}
function span(g,a,b,y,c,r=5){
 line(g,[a,y],[b,y],c,r)
 for(const x of [a,b])line(g,[x,y-12],[x,y+12],c,3)
}

const pos=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)]
const X=s=>144+(s-54)*11.8,Y=v=>511-9.45*v
const base=s=>[X(s),Y(payoff(s))],curve=(g,fn,c,w=5,s=54,t=140)=>trail(g,poly(172,a=>[X(mix(s,t,a)),Y(fn(mix(s,t,a)))]),c,w)
export const landing=base(edge)
const next=greeks.find(a=>a[0]>edge+.01)[0]
const branchAt=[263,308]
function axes(g){
 line(g,[144,70],[144,511],pale,2);line(g,[144,511],[1164,511],pale,2.4)
 for(let s=60;s<=140;s+=10){
  const x=X(s)
  line(g,[x,508],[x,519],pale,2);txt(g,s,x,548,24,pale)
 }
 for(let i=0;i<=40;i+=10){
  const y=Y(i)
  line(g,[143,y],[1163,y],grid+'77',1.3)
  txt(g,i,102,y,23,pale)
 }
 txt(g,'S',1203,511,29,ink);txt(g,'V',107,63,28,ink)
}
function floorline(g,f=1){
 const B=base(100)
 trail(g,[base(54),B,base(140)],ink,3.7)
 fade(g,f,()=>dot(g,B,8,wine))
}
function valueGraph(g,fn=value,s=edge,amount=1){
 axes(g)
 for(let i=0;i<=80;i++){
  const a=54+86*i/80,p=base(a),v=[X(a),Y(fn(a))]
  line(g,p,v,leaf+'16',7)
 }
 floorline(g)
 curve(g,fn,wine,5.5)
 fade(g,amount,()=>{
  line(g,base(54),base(s),gold,7)
  bead(g,base(s),gold,11)
 })
}
function start(g,L,q){
 const right=S(q,1,2.08),lens=S(q,1.86,2.76),back=S(q,3.2,4.09),show=S(q,4,4.9),leave=S(q,8.52,9.36)
 const probe=mix(edge,next,right),p=base(probe),D=gap(probe)
 const t=mix(54,80,S(q,4,5.58))+30*S(q,5.7,6.85)-10*S(q,7,7.87),e=base(t)
 fade(g,1-leave,()=>{
  axes(g);floorline(g)
  fade(g,1-back,()=>{
   curve(g,value,wine,5.6);line(g,base(54),landing,gold,7)
   dot(g,p,24+44*right,gold+'88',3)
   bead(g,p,gold)
   const mag=14000,baseY=304
   fade(g,lens,()=>{
    line(g,[p[0]+12,p[1]-48],[722,101],gold+'A8',2,[6,6])
    line(g,[p[0]+43,p[1]+10],[722,baseY],gold+'A8',2,[6,6])
    const x=722+380*S(q,1.92,2.81)
    const a=x
    line(g,[722,baseY],[1127,baseY],ink,3.5)
    line(g,[722,baseY],[x,baseY-(x-722)*gap(next)*mag/380],wine,4)
    line(g,[a,baseY],[a,baseY-(a-722)*gap(next)*mag/380],gold,4)
    for(const y of [baseY,baseY-(a-722)*gap(next)*mag/380])dot(g,[a,y],8,gold)
    dot(g,[a,baseY],13+16*sin(PI*S(q,2.77,3.75)),gold+'88',2.5)
    say(g,L,'放大收益差距','Magnified payoff gap',912,92,leaf,24,385)
    txt(g,'V − Φ',888,175,32,wine)
   })
  })
  fade(g,back,()=>{
   trail(g,[base(54),base(min(100,t)),e],wine,5.7)
   line(g,[e[0],511],e,leaf,3,[5,5])
   fade(g,show*(1-S(q,7.6,8.01)),()=>{
    txt(g,'Φ = max(100 − S, 0)',875,112,39,wine)
    txt(g,'S = '+t.toFixed(0)+'     Φ = '+payoff(t).toFixed(0),875,196,34,leaf)
    if(q>6.95)dot(g,base(100),14+38*S(q,7,7.85),gold+'88',3)
   })
   fade(g,S(q,7.96,8.47),()=>{
    const w=S(q,8.02,8.94)
    for(let i=0;i<18;i++){
     const x=619+28*i
     if(i===17)diamond(g,[x,125],10,gold)
     dot(g,[x,251],6+2*w,leaf)
    }
    line(g,[619,125],[1095,125],gold,2)
    line(g,[619,251],[619+476*w,251],leaf,5)
    say(g,L,'歐式','European',488,125,gold,23,171)
    say(g,L,'美式','American',488,251,leaf,23,171)
   })
  })
 })
 if(back>0)fade(g,back,()=>bead(g,between(e,branchAt,leave),gold))
}
function fork(g,L,q){
 const reveal=S(q,9.36,10.69),ave=S(q,10.88,11.91),payout=S(q,11.8,12.92)
 const move=S(q,13.84,15.19),discount=S(q,12.95,13.87),choose=S(q,16.46,17.40),close=S(q,17.65,17.97)
 const d=20+10*move,{low,high,wait}=split(d),Y1=s=>306-(s-84)*6.56
 const B=[800,306],labels=1-close
 const turn=S(q,17.97,18.61),run=S(q,18.9,19.42)
 const origin=between(branchAt,base(80),turn)
 const lo=[800,Y1(low)],hi=[800,Y1(high)]
 // The same two terminal prices become points (S, payoff(S)).
 // Send the lower price around the left edge so the endpoints never cross.
 const lower=between(lo,base(low),turn)
 lower[0]=mix(lo[0],base(low)[0],1-(1-turn)**2.5)
 lower[1]+=74*sin(PI*turn)
 const upper=between(hi,base(high),turn)
 fade(g,1-S(q,17.97,18.52),()=>{
  fade(g,reveal*labels,()=>say(g,L,'兩個日期的示例','Two-date example',299,61,pale,22,440))
  const v=mix((100-low)/2,wait,discount)
  for(const [s,P,c] of [[low,lower,wine],[high,upper,leaf]]){
   const Q=between(origin,P,reveal)
   line(g,origin,Q,c,5.6)
   fade(g,reveal*labels,()=>{
    txt(g,Math.round(s),862,P[1],32,c)
    fade(g,payout,()=>txt(g,'Φ = '+Math.round(payoff(s)),1051,P[1],31,c))
    if(s===low)fade(g,S(q,14.74,15.1),()=>dot(g,Q,17+16*sin(PI*S(q,15,16.91)),gold+'AA',2.5))
   })
   fade(g,ave*labels,()=>{
    line(g,P,between(P,B,ave),pale,2,[6,7])
    dot(g,B,8,gold)
   })
  }
  fade(g,ave*labels,()=>txt(g,'80 × 1.05 = 84',978,305,30,gold))
  fade(g,payout*labels,()=>{
   const dy=492
   txt(g,'20',118,dy,30,ink)
   line(g,[185,dy],[185+20*18,dy],ink,5)
   line(g,[545,dy-13],[545,dy+69],ink,2,[6,5])
   line(g,[185,dy+60],[185+18*v,dy+60],wine,7)
   bead(g,[185+18*v,dy+60],wine,9)
   txt(g,v.toFixed(2),111,dy+60,27,wine)
   fade(g,discount,()=>txt(g,'÷ 1.05',393,415,28,leaf))
   fade(g,choose,()=>txt(g,'max(20, '+wait.toFixed(2)+')',970,558,30,wine))
  })
  fade(g,S(q,9.4,9.92)*labels,()=>txt(g,'80',192,308,37,gold))
  const retreat=S(q,17,17.84)
  if(retreat>0)fade(g,labels,()=>bead(g,between(lo,branchAt,retreat),wine,10))
 })
 fade(g,S(q,17.97,18.63),()=>axes(g))
 if(turn>0){
  // Draw the kink, without suggesting linear interpolation across the strike.
  const a=S(q,18.61,18.9),b=S(q,18.61,19.14)
  if(a)line(g,base(54),base(54+26*a),gold,6)
  if(b)line(g,base(114),base(114-14*b),wine,5.5)
  if(run){
   line(g,base(80),base(80+20*run),gold,6)
   line(g,base(114),base(114+26*run),wine,5.5)
  }
  fade(g,S(q,18.55,19.1),()=>txt(g,'K = 100      θ = 0.00',845,71,29,ink))
 }
 fade(g,1-S(q,18.83,19.42),()=>{
  bead(g,between(origin,lower,reveal),wine,9)
  bead(g,between(origin,upper,reveal),leaf,9)
 })
 bead(g,run?base(80+20*run):origin,gold)
}
function surface(g,L,q){
 const begin=S(q,17.94,18.94),change=S(q,19.58,21.28),state=round(360*change)
 const s=boundaries[state][0],fn=slice(change)
 const x=mix(132,edge,S(q,20.79,22.71))
 fade(g,begin*(1-S(q,23.1,24)),()=>{
  const k=S(q,19.42,19.92)
  txt(g,'K = 100      θ = '+change.toFixed(2),845,71,29,ink)
  fade(g,k,()=>txt(g,'r = 5%      q = 2%      σ = 25%',845,130,28,pale))
  fade(g,S(q,20,20.9),()=>txt(g,'V ≥ Φ',904,218,44,wine))
 })
 fade(g,begin,()=>{
  fade(g,1-S(q,23.45,24),()=>{for(let i=1;i<=6;i++)if(change>.065*i)curve(g,slice(change-.065*i),leaf+'2C',1.7)})
  valueGraph(g,fn,s,0)
  line(g,base(54),base(s),gold,6)
  if(q>20.85){
   const p=base(x),v=[X(x),Y(fn(x))]
   fade(g,S(q,20.85,21.7)*(1-S(q,22.5,23.06)),()=>{
    line(g,p,v,leaf,6);dot(g,p,9,ink);bead(g,v,wine,9)
   })
  }
  fade(g,S(q,22.86,23.69),()=>{
   const t=S(q,22.91,24),a=base(min(100,s+28*t))
   line(g,base(s),a,amber,5,[5,6]);dot(g,a,8,amber)
  })
 })
 bead(g,base(s),gold,12)
}

function derivative(g,L,q){
 const t=mix(edge,60,S(q,24,25.36))+54*S(q,25.4,26.96),w=S(q,26.94,27.98)
 const fn=slice(1-w),s=boundaries[round((1-w)*360)][0],a=[X(t),Y(value(t))],delta=value(t,3),gamma=value(t,4)
 valueGraph(g,fn,s)
 fade(g,1-w,()=>{
  fade(g,1-S(q,24,24.5),()=>{line(g,base(edge),base(edge+28),amber,5,[5,6]);dot(g,base(edge+28),8,amber)})
  const r=4+7*S(q,24,24.93)
  const tangent=u=>[X(t+u),Y(value(t)+delta*u)]
  fade(g,S(q,24,24.3),()=>line(g,tangent(-min(r,t-54)),tangent(r),leaf,5))
  const off=S(q,24.1,24.87)
  fade(g,off,()=>{
   const mid=[tangent(r)[0],a[1]]
   trail(g,[a,mid,tangent(r)],gold,2.5,[6,5])
   txt(g,'Δ ≈ '+delta.toFixed(2),898,93,40,leaf)
   fade(g,S(q,25.77,26.69),()=>{
    txt(g,'Γ ≈ '+Math.max(gamma,0).toFixed(4),898,163,34,wine)
    const trace=u=>[X(u),319-5300*value(u,4)]
    line(g,[X(60),319],[X(t),319],leaf+'77',1.7,[5,6]);trail(g,poly(99,v=>trace(mix(60,t,v))),leaf,3.5)
    line(g,a,trace(t),gold,2,[7,6]);dot(g,trace(t),8,wine)
   })
  })
  fade(g,S(q,24,24.45),()=>bead(g,a,leaf,10))
 })
 if(w>0)dot(g,base(100),14+36*w,amber+'99',3)
}
const node=[387,330]
function spike(g,L,q){
 const up=S(q,28,28.91),bend=S(q,29.68,30.73),smooth=S(q,31.61,32.85),returning=S(q,33.36,34.16)
 const XO=s=>640+(s-100)*40,YO=(v,weight)=>mix(502-29*v,219-weight*507,bend)
 const point=(row,c)=>[XO(row[0]),YO(row[c],row[c+2])]
 const z=first.reduce((a,b)=>abs(a[0]-100)<abs(b[0]-100)?a:b)
 const posZ=point(z,1)
 fade(g,1-S(up,0,.58),()=>{valueGraph(g,payoff,100);dot(g,base(100),50,amber+'99',3)})
 fade(g,S(up,.42,1)*(1-returning),()=>{
  const y=YO(0,0)
  line(g,[126,92],[126,539],ink,2);line(g,[126,y],[1147,y],pale,2)
  for(let k=90;k<=110;k+=5){const x=XO(k);line(g,[x,y-7],[x,y+8],pale,2);txt(g,k,x,558,23,pale)}
  txt(g,'S',1193,y,26,pale)
  txt(g,bend>.5?'Γ':'V',89,77,29,ink)
  if(bend>.53){
   for(const h of [-.5,0,.2]){
    line(g,[127,YO(0,h)],[1148,YO(0,h)],grid,1.4,[5,7])
    txt(g,h,78,YO(0,h),22,pale)
   }
  }
  const span1=S(q,28.52,29.81),demo=first.map(r=>point(r,1)),fix=first.map(r=>point(r,2))
  const tip=round((demo.length-1)*span1)
  trail(g,demo.slice(0,tip+1),wine,4.5)
  fade(g,1-S(q,29.79,30.24),()=>bead(g,demo[tip],wine,8))
  const smoothAmount=(1-bend)*S(q,29.12,29.89)+smooth
  fade(g,S(q,28.45,29.24),()=>txt(g,'Crank–Nicolson',336,62,26,wine))
  fade(g,clamp(smoothAmount),()=>{
   const end=round((fix.length-1)*clamp(smoothAmount))
   trail(g,fix.slice(0,end+1),leaf,4.7)
   bead(g,fix[end],leaf,7)
   txt(g,'Rannacher',926,61,26,leaf)
  })
  fade(g,S(q,30.48,31.65),()=>{
   dot(g,posZ,19+12*sin(PI*S(q,30.82,32.18)),wine,3.6)
   txt(g,'−0.578',795,494,28,wine)
   fade(g,smooth,()=>txt(g,'+0.137',799,130,28,leaf))
  })
  fade(g,S(q,32.85,33.67),()=>{
   const prog=S(q,32.83,33.91)
   for(let j=0;j<4;j++){
    const x=191+76*j
    line(g,[x,345],[x+56*S(prog,.2*j,.2*j+.25),345],leaf,8)
   }
   txt(g,'½ + ½      ½ + ½',330,408,27,leaf)
  })
 })
 const p=between(base(100),[XO(100),YO(0,0)],up)
 fade(g,1-S(q,28.79,29.26),()=>bead(g,p,gold,11))
 if(returning>0)bead(g,between(posZ,node,returning),gold,11)
}
const center=[321,455]
function project(g,L,q){
 const show=S(q,34.16,34.78),down=S(q,34.17,34.84),lift=S(q,34.94,35.52),shift=S(q,35.7,36.81)
 const P=between([387,330+116*(down-lift)],center,shift)
 const height=236*(S(q,36.07,37.05)-S(q,37.05,37.23)+S(q,37.95,38.45)-S(q,38.51,38.95)+S(q,39.91,40.36)-S(q,40.4,40.75))
 const dual=226*(S(q,37.25,37.54)-S(q,37.55,37.92)+S(q,38.98,39.48)-S(q,39.51,39.88)+S(q,40.79,41.12))
 const finish=S(q,40.76,41.6)
 fade(g,(1-shift)*show,()=>{
  const ob=x=>330+.22*(x-387)
  line(g,[170,ob(170)],[1040,ob(1040)],ink,4.7)
  for(let i=-2;i<=6;i++){
   const x=387+105*i,y=ob(x)-Math.max(0,i-2)**2*11
   line(g,[x,ob(x)],[x,y],leaf+'55',3)
   dot(g,[x,y],8,i===0?gold:leaf)
  }
  const u=S(q,35.21,35.94)
  const point=[387+630*u,ob(387+630*u)-Math.max(0,6*u-2)**2*11]
  if(u>0)bead(g,point,leaf,8)
  txt(g,'V ← max(Φ, V*)',808,136,35,wine)
  txt(g,'Φ',1100,490,33,ink)
  line(g,[387,330],[387,446],wine,3,[6,6])
 })
 fade(g,shift*(1-S(finish,.23,1)),()=>{
  const [x,y]=center
  line(g,[x,y],[x+407,y],ink,3);line(g,[x,y],[x,112],ink,3)
  txt(g,'V − Φ',695,508,28,leaf)
  fade(g,S(q,36.92,37.52)*(1-S(q,40.87,41.18)),()=>txt(g,'AV − b',325,70,28,wine))
  fade(g,S(q,36.13,36.91),()=>txt(g,'V − Φ ≥ 0',953,174,30,leaf))
  fade(g,S(q,37,37.87),()=>txt(g,'AV − b ≥ 0',953,246,30,wine))
  fade(g,S(q,38.5,39.9),()=>txt(g,'(V − Φ)(AV − b) = 0',953,350,31,ink))
  fade(g,S(q,39.62,40.28),()=>say(g,L,'逐點互補','At each node',960,442,gold,23,360))
  line(g,center,[x+height,y],leaf,7)
  line(g,center,[x,y-dual],wine,7)
 })
 bead(g,between([P[0]+height,P[1]-dual],[169,217],finish),gold,11)
}
function residual(g,L,q){
 const trace=S(q,41.22,42.95),index=round(trace*359),pull=S(q,42.89,43.76)
 const A=i=>[169+i*2.58,251-13.5*audit[i][1]],B=i=>[169+i*2.58,548-3.15*audit[i][0]]
 fade(g,(1-pull)*S(q,41.18,41.85),()=>{
  for(const y of [251,548])line(g,[169,y],[1100,y],grid,2)
  const pts=audit.slice(0,index+1).map((_,i)=>i)
  trail(g,pts.map(A),wine,3.4);trail(g,pts.map(B),leaf,3.4)
  bead(g,B(index),leaf,7)
  txt(g,'τ',1146,252,25,ink);txt(g,'τ',1146,548,25,ink)
  say(g,L,'互補殘差','Residual',283,73,wine,23,300)
  say(g,L,'迭代數','Iterations',283,312,leaf,23,310)
  const end=S(q,42.23,42.91)
  fade(g,end,()=>{
   txt(g,'max ≈ 1.20 × 10⁻⁸',782,60,30,wine)
   txt(g,'max = 60',782,322,31,leaf)
   dot(g,B(1),14,leaf,3)
  })
 })
 const R=i=>[198+218*i,487-refinement[i][2]*114000]
 bead(g,between(A(index),R(0),pull),gold,11)
 const move=S(q,45.46,46.29),stage=4*at(q,43.66,45.88)
 fade(g,pull*(1-move),()=>{
  line(g,[140,487],[1130,487],pale,2)
  for(let i=0;i<5;i++){
   const [x,y]=R(i),[s,t,err]=refinement[i]
   txt(g,s+' × '+t,x,546,24,pale)
   const u=S(stage,i-.72,i)
   fade(g,u,()=>{
    line(g,[x,487],[x,y],wine+'33',9)
    txt(g,err.toFixed(6),x,y-45,25,wine)
   })
   if(i>0){
    const p=between(R(i-1),R(i),S(stage,i-1,i))
    fade(g,u,()=>dot(g,[x,y],8,wine))
    if(stage>i-1){line(g,R(i-1),p,wine,4.7);bead(g,p,wine,7)}
   }
  }
  txt(g,'|V − V(fine)|',891,107,33,wine)
 })
}

const sampleTree=tree(6)
const trunk=[173,306]
function branches(g,L,q){
 const level=6*S(q,46.18,47.89),prev=6*(1-S(q,47.95,48.97)),leave=S(q,49.42,50.45)
 const P=(i,j)=>[173+142*i,306+39*(i-2*j)]
 fade(g,(1-leave)*S(q,46.29,46.91),()=>{
  for(let i=0;i<=6;i++)for(let j=0;j<=i;j++){
   const p=P(i,j)
   if(i>0&&level>=i-1){
    for(const k of [j-1,j])if(k>=0&&k<i){
     const start=P(i-1,k)
     line(g,start,between(start,p,S(level,i-1,i)),i===2&&j===1?gold:grid,i===2&&j===1?5:2.6)
    }
   }
   const t=i===0?1:S(level,i-1,i)
   if(t>0){
    const v=sampleTree[i][j],flag=v.wait!==null&&v.v>v.wait
    const color=i>=prev?(flag?wine:leaf):pale
    dot(g,p,8*t,color)
    if(i>=prev&&i<prev+1)dot(g,p,14*t,gold,3)
   }
  }
  fade(g,1-S(q,48.4,48.72),()=>{
   say(g,L,'六步示意','Six-step illustration',377,105,pale,23,420)
   fade(g,S(q,47.17,47.83),()=>txt(g,'u d = d u',414,486,32,gold))
  })
  fade(g,S(q,48.72,49.34),()=>{
   txt(g,'N = 750',346,138,35,wine)
   txt(g,'V ≈ 8.564',348,475,37,leaf)
  })
 })
 const t=S(q,46,46.3),y=487-refinement[0][2]*114000
 bead(g,between([198,y],trunk,t),gold,11)
}
const treeCase=[1033,175]
function paths(g,L,q){
 const open=S(q,50.45,51.58),fit=S(q,51.86,52.89),gapline=S(q,52.44,53.18),gather=S(q,53.15,54.13)
 const XX=s=>174+22.2*(s-60),YY=v=>523-10.2*v
 const sample=treeCase
 const guide=t=>mix(173,1090,t)
 fade(g,1-gather,()=>{
  for(const [i,[s,y]] of dots.entries()){
   const p=[XX(s),YY(y)]
   const path=t=>{
    const center=306+80*sin(5*t+i*.46)+58*cos(7*t+i*1.37)
    return [guide(t),mix(306,center,S(t,0,.4))]
   }
   const time=mix(.08,1,S(q,50.45,51.23))
   const z=poly(30,t=>path(t*time))
   const v=S(q,50.96,51.88)
   fade(g,(1-v)*S(q,50.41,50.68),()=>trail(g,z,leaf+'88',2.2))
   if(i===0)fade(g,open*(1-v),()=>line(g,[guide(.55),116],[guide(.55),500],gold,2.3,[7,6]))
   fade(g,open,()=>dot(g,between(path(.55),p,v),6.5,leaf+'B0'))
  }
  const plot=poly(96,t=>[XX(60+t*40*fit),YY(teaching(60+t*40*fit))])
  fade(g,fit,()=>{
   line(g,[174,523],[1067,523],ink,2)
   line(g,[174,523],[174,90],ink,2)
   trail(g,plot,leaf,5)
   txt(g,'S',1110,523,24,ink)
   txt(g,'60',174,557,23,pale);txt(g,'100',1067,557,23,pale)
   for(const [s,y] of dots)line(g,[XX(s),YY(y)],[XX(s),YY(teaching(s))],leaf+'77',1.6,[4,4])
  })
  fade(g,gapline,()=>line(g,[174,YY(40)],[XX(mix(60,100,gapline)),YY(40*(1-gapline))],wine,4))
  fade(g,open,()=>say(g,L,'教學示例','Illustrative sample',820,74,pale,24,400))
 })
 const p=between(trunk,[guide(.55),306],open)
 const chosen=[XX(93),YY(teaching(93))]
 const P=between(p,chosen,fit)
 bead(g,between(P,sample,gather),gold,11)
}
function compare(g,L,q){
 const t=S(q,54.13,55.94),move=S(q,55.66,56.41)
 const Xp=p=>177+957*(p-8.54)/.03
 const P=(p,i)=>[Xp(p),148+i*162]
 const labels=['PDE','CRR   750','LSM   30,000']
 fade(g,S(q,54.12,54.51)*(1-move),()=>{
  const xx=Xp(fine)
  line(g,[xx,96],[xx,506],gold,2.3,[6,5])
  txt(g,'V(fine) = '+fine.toFixed(5),xx,57,26,gold)
  for(const [i,p] of [prices[0],prices[2],prices[3]].entries()){
   const a=P(p,i),color=[wine,leaf,gold][i]
   const u=S(t,.16*i,.62+.16*i)
   line(g,[177,a[1]],[1135,a[1]],grid,2.5)
   const dotP=between([xx,a[1]],a,u)
   line(g,[xx,a[1]],dotP,color,6.1)
   bead(g,dotP,color,10)
   txt(g,labels[i],i===2?804:337,a[1]-37,28,color)
   txt(g,p.toFixed(5),a[0],a[1]+49,28,color)
  }
 })
 const P0=between(treeCase,P(prices[0],0),t)
 bead(g,between(P0,sPoint(0,2,0),move),gold,11)
}
const get=(v,r)=>take({vol:v,rate:r})
const sPoint=(v,r,k)=>[207+166*v,k?496-(get(v,r)[1]-30)*6.12:496-get(v,r)[0]*22.4]
export const lab={
 title:['價格與邊界會同向嗎？','Do price and boundary move together?'],
 intro:['選擇原研究六種利率及六種波動率。圓點量度股價 100 時的認沽價值，菱形標示行使邊界。這是合成模型的另一組網格。','Choose among the six studied rates and volatilities. Circles show put value at 100, diamonds show the boundary on this separate synthetic grid.'],
 chapter:4,
 controls:[{key:'vol',label:['波動率','Volatility'],value:0,options:vols.map((v,i)=>[i,v+'%',v+'%'])},{key:'rate',label:['利率','Rate'],value:2,options:rates.map((r,i)=>[i,r+'%',r+'%'])}],
 readout(params){
  const [v,b]=take(params),x=v.toFixed(3),y=b.toFixed(2)
  return ['認沽價值 '+x+'，行使邊界 '+y+'。樣本為原研究 141 × 140 網格的估計。','Put value '+x+', boundary '+y+'. Estimates on the 141 × 140 study grid.']
 }
}
function sensitivityView(g,L,p,amount=1,all=0,q=null){
 const {vol,rate}=p
 const x=207+166*vol
 const v=sPoint(vol,rate,0),b=sPoint(vol,rate,1)
 const [price,bound]=take(p)
 const end=q===null?1:S(q,56.24,57.92)
 const y1=496-22.4*price,y2=496-6.12*(bound-30)
 fade(g,amount,()=>{
  line(g,[207,496],[1037,496],ink,2)
  line(g,[207,91],[207,496],wine+'A8',2.5)
  line(g,[1037,91],[1037,496],leaf+'A8',2.5)
  for(let y=0;y<=15;y+=5)txt(g,y,151,496-y*22.4,22,wine)
  for(let y=30;y<=90;y+=15)txt(g,y,1096,496-(y-30)*6.12,22,leaf)
  txt(g,'V(100)',176,62,26,wine)
  txt(g,'S*',1071,62,26,leaf)
  txt(g,'r = '+rates[rate]+'%      σ = '+vols[vol]+'%',635,56,27,ink)
  for(let i=0;i<6;i++){
   const xi=207+166*i
   txt(g,vols[i]+'%',xi,541,23,pale)
   if(i!==vol)line(g,[xi,493],[xi,106],grid+'77',1.4,[3,6])
  }
  fade(g,all,()=>{
   for(let r=0;r<6;r++)if(r!==rate)for(let k=0;k<=1;k++){
    const pts=vols.map((_,i)=>sPoint(i,r,k))
    trail(g,pts,k?leaf+'3E':wine+'3E',1.9,k?[4,5]:[])
    for(const a of pts)k?diamond(g,a,5,leaf+'63'):dot(g,a,4,wine+'63')
   }
  })
  for(let k=0;k<=1;k++){
   const pts=vols.map((_,i)=>sPoint(i,rate,k)),c=k?leaf:wine
   const u=end*5,index=floor(u),B=between(pts[index],pts[min(5,index+1)],u-index)
   trail(g,pts.slice(0,index+1).concat([B]),c,3.7,k?[8,6]:[])
   pts.slice(0,index+1).forEach(a=>k?diamond(g,a,9,c):dot(g,a,7,c))
  }
  line(g,[x,108],[x,496],gold,2,[6,6])
  line(g,[207,y1],v,wine,1.8,[6,6]);line(g,b,[1037,y2],leaf,1.8,[6,6])
  txt(g,'V = '+price.toFixed(3),377,85,25,wine)
  txt(g,'S* = '+bound.toFixed(2),866,85,25,leaf)
  diamond(g,b,14,leaf)
  dot(g,b,21,leaf,2.5)
 })
 bead(g,v,wine,10)
}
function parameter(g,L,q){
 const shift=S(q,56.41,57.11),sweep=S(q,57.83,59.04),rate=2+round(3*S(q,59.81,60.94)),all=S(q,60.81,61.88)
 const vol=round(sweep*5),p={vol,rate}
 const leave=S(q,61.57,62.39)
 fade(g,1-leave,()=>sensitivityView(g,L,p,shift,all,q))
 if(q<57)fade(g,1-shift,()=>bead(g,sPoint(0,2,0),gold,11))
 const r=S(q,59,59.42)*(1-S(q,59.46,59.94))
 fade(g,r,()=>{
  const P=[620,257]
  for(const f of [-1,1])line(g,P,[808,257+f*(20+69*r)],gold,4)
  bead(g,P,gold,8)
 })
 fade(g,leave,()=>bead(g,between(sPoint(vol,rate,0),[175,108],leave),gold,11))
}
function term(g,L,q){
 const sweep=at(q,62.39,64.97),selected=round(360*(sweep<.4?.25*S(sweep,0,.4):sweep<.82?.25+.5*S(sweep,.4,.82):.75+.25*S(sweep,.82,1)))
 const position=(i,j)=>[175+i*2.54,108+(100-boundaries[i][j])*13.2]
 const grow=S(q,62.39,62.83),leave=S(q,64.93,65.66)
 fade(g,grow*(1-leave),()=>{
  line(g,[175,108],[175,519],ink,2);line(g,[175,519],[1090,519],ink,2)
  fade(g,1-S(q,64.91,65.16),()=>{
   for(const y of [70,80,90,100])txt(g,y,119,108+(100-y)*13.2,23,pale)
   for(let j=0;j<=4;j++)txt(g,j/4,175+j*228.6,559,23,pale)
   txt(g,'θ',1154,520,28,pale)
  })
  for(let j=0;j<2;j++){
   const pts=boundaries.slice(0,selected+1).map((_,i)=>position(i,j))
   const c=j?leaf:wine
   trail(g,pts,c,4.2,j?[7,5]:[])
   const p=pts.at(-1)
   dot(g,p,7.7,c)
   say(g,L,...(j?['變動','Varying']:['固定','Constant']),j?850:539,70,c,22,240)
   txt(g,boundaries[selected][j].toFixed(2),j?850:539,147,31,c)
  }
  line(g,position(selected,0),position(selected,1),gold,4)
 })
 bead(g,between(position(selected,0),landing,leave),gold,11)
}

function inspect(g,L,q){
 const open=S(q,65.16,66.05),rise=S(q,66,67.19),rule=S(q,67,67.94),second=S(q,67.91,68.94),back=S(q,69.35,71.36)
 const candidates=greeks.filter(r=>r[0]>=70.52&&r[0]<=72.51)
 fade(g,open*(1-S(rise,0,.56))+S(back,.44,1),()=>{
  valueGraph(g,value,edge,0)
  const width=25+59*rise*(1-back)+42*sin(PI*S(q,71.16,72))
  dot(g,landing,width+1,gold+'7B',2.5)
  fade(g,back,()=>{
   txt(g,'K = 100        θ = 1',869,109,31,ink)
   say(g,L,'合成模型','Synthetic model',870,194,wine,24,408)
  })
 })
 fade(g,S(rise,.44,1)*(1-S(back,0,.56)),()=>{
  line(g,[131,477],[1148,477],ink,3)
  line(g,[131,477],[131,80],ink,2.7)
  txt(g,'V − Φ',160,56,25,ink)
  txt(g,'S',1190,479,27,ink)
  for(let i=0;i<=6;i+=2){
   const y=477-56*i
   txt(g,(i/1000).toFixed(3),82,y,21,pale)
   line(g,[131,y],[1148,y],grid,1.4,[5,7])
  }
  const C=131+1017*rule
  line(g,[131,365],[C,365],gold,4.5)
  for(const [i,r] of candidates.entries()){
   const x=248+264*i,y=477-gap(r[0])*56000
   const p=between(base(r[0]),[x,y],rise*(1-back))
   line(g,[p[0],477],p,leaf,4)
   dot(g,p,9,i<3?gold:wine)
   txt(g,r[0].toFixed(4),x,541,26,i<3?gold:wine)
   if(i===3){
    fade(g,second,()=>{
     dot(g,p,18+11*second,wine,3)
     txt(g,gap(r[0]).toFixed(4),x,98,27,wine)
    })
   }
  }
  fade(g,S(q,67.21,67.99),()=>txt(g,'≤ 0.002',645,292,33,gold))
  fade(g,S(q,68.9,69.58),()=>dot(g,[776,477],19+12*S(q,69.05,69.97),gold+'99',3))
 })
 const p=between(landing,[776,477],rise*(1-back))
 bead(g,p,gold,11)
}
const starts=[1,24,34,46,56,65]
export function draw(g,s){
 g.lineCap=g.lineJoin='round'
 if(s.params)return sensitivityView(g,s.lang,s.params)
 const q=starts[s.chapter]+s.cue+s.u,L=s.lang
 if(q<9.36)start(g,L,q)
 else if(q<19.42)fork(g,L,q)
 else if(q<24)surface(g,L,q)
 else if(q<28)derivative(g,L,q)
 else if(q<34.16)spike(g,L,q)
 else if(q<41.18)project(g,L,q)
 else if(q<41.6){project(g,L,q);fade(g,S(q,41.18,41.6),()=>residual(g,L,q))}
 else if(q<46.29)residual(g,L,q)
 else if(q<50.45)branches(g,L,q)
 else if(q<54.13)paths(g,L,q)
 else if(q<56.41)compare(g,L,q)
 else if(q<62.39)parameter(g,L,q)
 else if(q<65.16)term(g,L,q)
 else if(q<65.66){fade(g,S(q,65.16,65.66),()=>inspect(g,L,q));term(g,L,q)}
 else inspect(g,L,q)
}
