// EP57. A front bumper on the road and a point on a trajectory are one object.
// q is an internal cue coordinate only. All visible seconds belong to model axes.
import {defaults,clamp,initialPair,overlaps,overrides,L,auto,human,accel,target,gap,mobil,run,frame} from './data.mjs'
export const nativePalette=true
const {sin,cos,PI,min,max,abs,floor}=Math,tau=2*PI
const wine='#7A1E3A',blue='#155C8A',teal='#086C70',gold='#875607',ink='#231F23',quiet='#625055',paper='#FBF6E9',grid='#BBAFA1',plum='#514287'
const mix=(a,b,u)=>a+(b-a)*u,pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const plus=([x,y],dx,dy)=>[x+dx,y+dy],polar=(p,r,a)=>plus(p,r*cos(a),r*sin(a))
const ease=(q,a,b)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
const span=(q,a,b,c,d)=>ease(q,a,b)*(1-ease(q,c,d))
const fmt=(x,n=2)=>x.toFixed(n).replace('-','−'),m=x=>fmt(x,3)+' m'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))

export const landing=[866,299]
function pen(c,lang){
 c.lineCap='round';c.lineJoin='round'
 function fade(v,f){
   if(v<=.00001)return
   const a=c.globalAlpha;c.globalAlpha*=clamp(v);f();c.globalAlpha=a
 }
 function txt(s,x,y,n=29,col=ink,w=485){
   c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
   c.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
   c.fillText(String(s),x,y,w)
 }
 function name(z,e,x,y,n=26,col=ink,w=360){
   if(lang!=='en')txt(z,x,y-(lang==='both'?.64*n:0),n,col,w)
   if(lang!=='zh')txt(e,x,y+(lang==='both'?.64*n:0),n,col,w)
 }
 function line(a,b,color,width=2,dash=[]){
   c.lineWidth=width;c.strokeStyle=color
   if(dash.length)c.setLineDash(dash)
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
   if(dash.length)c.setLineDash([])
 }
 function arc(p,r,color,width=2,f=1,b=-PI/2){
   if(r<=0||f<=0)return
   c.beginPath()
   if(f>=1)c.arc(...p,r,0,tau)
   else c.arc(...p,r,b,b+tau*f)
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function dot(p,r,color){if(r>0){c.beginPath();c.arc(...p,r,0,tau);c.fillStyle=color;c.fill()}}
 function glow(p,col,r=7){
    dot(p,2.9*r,col+'15');dot(p,1.85*r,col+'2F');dot(p,r+2,paper);dot(p,r,col)
 }
 function tip(a,b,color,w=3,n=11,dash=[]){
   line(a,b,color,w,dash)
   const d=Math.atan2(a[1]-b[1],a[0]-b[0])
   if(Math.hypot(a[1]-b[1],a[0]-b[0])<n)return
   for(const u of [-.56,.56])line(b,polar(b,n,d+u),color,w)
 }
 function bracket(p,q,col,w=2.6,h=9){
   const a=abs(p[0]-q[0])>abs(p[1]-q[1])
   line(p,q,col,w)
   for(const u of [p,q])line(plus(u,a?0:-h,a?-h:0),plus(u,a?0:h,a?h:0),col,w)
 }
 function spark(a,b,u,col=gold,r=6,arch=0){
   if(u<=0||u>=1)return
   const f=t=>plus(pair(a,b,t),0,arch*sin(t*PI))
   fade(min(1,10*u,10*(1-u)),()=>{
     for(let k=8;k>0;k--)line(f(max(0,u-k*.018)),f(max(0,u-(k-1)*.018)),col+'77',r*(1-k/9))
     glow(f(u),col,r)
   })
 }
 function pulse(p,u,col=gold,r=18){
   if(u>0&&u<1)fade(sin(PI*u),()=>arc(p,r+u*44,col,3.2*(1-u)+1))
 }
 function cross(p,r,col=quiet){for(const h of [1,-1])line(plus(p,-r,h*r),plus(p,r,-r*h),col,3.5)}
 return {fade,txt,name,line,arc,dot,glow,tip,bracket,spark,pulse,cross}
}

function tools(g,lang){
 const p=pen(g,lang)
 function path(a,col,w=3,fill=false,dash=[]){
   if(a.length<2)return
   g.beginPath();g.moveTo(...a[0]);for(let j=1;j<a.length;j++)g.lineTo(...a[j])
   if(fill){g.closePath();g.fillStyle=col;g.fill()}
   else {g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])}
 }
 function trace(f,t,col,w=3,dash=[],n=76){if(t>0)path(seq(n+1,i=>f(t*i/n)),col,w,false,dash)}
 function guide(a,b){p.line(a,b,grid,1.7,[5,7])}
 function roller(q,a,b,at,col=gold,r=7){
   const t=ease(q,a,b)
   p.fade(span(q,a,a+.18,b-.18,b),()=>{
     trace(x=>at(max(0,t-.13*(1-x))),1,col+'6F',4,[],10);p.glow(at(t),col,r)
   })
 }
 return {...p,path,trace,guide,roller,lang}
}

function track(t,k){
 for(let j=1;j<k.length;j++)if(t<k[j][0])return mix(k[j-1][1],k[j][1],ease(t,k[j-1][0],k[j][0]))
 return k.at(-1)[1]
}

const P=[313,309],R=211
const angle=x=>tau*(x/L-.25)
const ring=(x,r=R)=>polar(P,r,angle(x))
function car(p,front,a=0,len=48,col=ink,brake=0,automated=false){
 const {line,path,dot,fade}=p
 const at=(x,y)=>plus(front,len*(x*cos(a)-y*sin(a)),len*(x*sin(a)+y*cos(a)))
 const body=[[-.95,-.22],[-.15,-.22],[0,-.13],[0,.13],[-.15,.22],[-.95,.22],[-1,.14],[-1,-.14]]
 path(body.map(b=>at(...b)),col,0,true)
 if(len>=22){
   for(const j of [-1,1])for(const x of [-.82,-.22])line(at(x-.05,.227*j),at(x+.04,.227*j),ink,len*.045)
   for(const x of [-.69,-.31])line(at(x,-.137),at(x,.137),paper,len*.076)
   line(at(-.44,-.105),at(-.44,.105),col,len*.055)
   for(const j of [-1,1])dot(at(-.06,j*.12),len*.031,paper)
 }else line(at(-.22,-.1),at(-.22,.1),paper,len*.082)
 if(automated)dot(at(-.48,0),len*.107,paper)
 fade(brake,()=>{
   for(const j of [-1,1]){
     const pt=at(-.96,.13*j)
     dot(pt,.18*len,'#A12B4B36');dot(pt,.072*len,paper);dot(pt,.055*len,'#B02237')
   }
 })
}
function road(p,y,offset=0,lanes=1,h=98){
 const {line}=p
 for(let j=0;j<lanes;j++){
   const z=y+j*h
   line([102,z],[1176,z],'#E8E0CF',h-4)
   for(let i=0;i<12;i++){
     const x=71+i*92-((offset%92)+92)%92
     const a=max(x,75),b=min(x+45,1200)
     if(a<b)line([a,z-h*.44],[b,z-h*.44],quiet,2.7)
   }
 }
 line([70,y+h*(lanes-.55)],[1208,y+h*(lanes-.55)],grid,3)
}
function orbit(p,r=R,lanes=1){
 const {arc,dot}=p
 arc(P,r,'#E7DECF',lanes===1?31:63)
 for(let j=0;j<60;j++){
   const a=angle(j*25)
   const outer=r+(lanes===1?16:32)
   if(j%5===0)dot(polar(P,outer,a),3.3,quiet)
   if(lanes===2)arc(P,r,quiet,1.9,.009,a)
 }
 arc(P,r-(lanes===1?16:32),grid,1.7)
}
function start(p,q){
 const {fade,txt,name,bracket,line,glow,tip}=p
 const y=mix(299,183,ease(q,.9,2)),focus=ease(q,.82,2)
 const vl=15-2*ease(q,6,7),s=track(q,[[2,56],[3,56],[3.92,28],[7,28],[8,26]])
 const f=mix(866+43*q,309,focus),scale=mix(4,12,focus),l=f+(s+5)*scale
 const free=1-(15/30)**4,desired=target(15,vl),braking=(desired/s)**2
 road(p,y,q*138)
 fade(1-ease(q,.81,1.21),()=>{
   for(let j=5;j>=1;j--){
     const x=866-137*j+43*q
     const pulse=span(q,.16*j-.08,.16*j+.086,.16*j+.28,.16*j+.52)
     car(p,[x,y],0,60,teal,pulse)
     p.pulse([x-55,y],clamp((q-.16*j+.07)*2.6),wine,6)
   }
   p.roller(q,0,1.2,t=>[835-667*t,218-45*sin(PI*t)],wine,9)
   tip([701,410],[912+139*ease(q,0,1),410],teal,4)
   name('車流','Traffic',837,480,24,teal,276)
 })
 car(p,[f,y],0,5*scale+40*(1-focus),gold,1-ease(q,.19,.55)+ease(q,6.51,7.5))
 glow([f,y],gold,4.9)
 fade(focus,()=>{
   car(p,[l,y],0,scale*5,teal,ease(q,6,6.55))
   const z=y+76
   bracket([f,z],[l-5*scale,z],teal,3)
   txt('s = '+fmt(s,1)+' m',f+s*scale/2,z+36,27,teal,244)
   txt('15 m/s',max(111,f-26),y-86,25,gold,177)
   txt(fmt(vl,1)+' m/s',min(1127,l-31),y-86,25,teal,166)
 })
 fade(span(q,2,2.32,3.88,4.17),()=>{
   const x=613,y=424,k=ease(q,2,2.93)
   tip([x,y],[x+396*free*k,y],teal,7)
   tip([x,y+46],[x-396*braking*k,y+46],wine,7)
   txt('1 − (v/v₀)⁴',878,373,28,teal,286)
   txt('(s* / s)² = '+fmt(braking,3),362,536,28,wine,410)
   p.roller(q,3.08,3.99,t=>[x-396*braking*t,y+46],wine)
 })
 fade(ease(q,4.15,4.41),()=>{
   const base=2*ease(q,4.05,4.95),head=24*ease(q,5,5.93),brake=desired-26
   let x=191
   for(const [j,value] of [base,head,brake].entries()){
     const col=[gold,teal,wine][j],b=x+value*21
     if(value>0){
       line([x,415],[b,415],col,13);p.dot([b,415],8,col)
       fade(clamp(value/(j===0?1.2:6)),()=>txt([ '2 m','vT = 24 m','+ '+fmt(brake,1)+' m'][j],j===2?826:j===1?482:201,367,24,col,j===2?252:222))
     }
     x=b
   }
   bracket([191,451],[x,451],quiet,2)
   txt('s* = '+fmt(base+head+brake,2)+' m',517,502,27,wine,447)
   fade(ease(q,6.98,7.31),()=>{
     txt('dv/dt = '+fmt(free-braking,2)+' m/s²',919,508,27,wine,379)
     p.spark([x,415],[f,y],ease(q,7,7.92),wine,7,-74)
   })
 })
}
function seam(p,q){
 const {fade,line,txt,name,glow,arc,bracket}=p
 const t=ease(q,8.08,9.17),turn=ease(q,9.05,9.58)
 const front=1490,d=20-18*ease(q,12,13)
 const end=ring(front),lead=ring(front+d)
 const curve=u=>{
   // Bend a straight strip into a constant-curvature arc, preserving point order.
   const a=max(.000001,PI*t),r=mix(861,tau*R,t)/(2*a)
   const w=(2*u-1)*a
   return [mix(533,313,t)+36*sin(PI*t)-r*sin(w),mix(220,309,t)+r*(cos(w)-(1+cos(a))*.5)]
 }
 p.trace(curve,1,'#E8E0CF',28)
 p.trace(curve,1,quiet,2,[8,8])
 fade(turn,()=>{
   orbit(p,R,2)
   for(let j=1;j<=24;j++){
     const x=(54*j+q*21)%L,r=R+(j%2?15:-15)
     car(p,ring(x,r),angle(x)+PI/2,18,j%2?teal:quiet)
   }
   name('兩條車道','Two lanes',313,253,23,quiet,258)
   txt('L = 1,500 m',313,350,29,ink,273)
 })
 fade(1-ease(q,8.42,9.14),()=>glow(curve(ease(q,7.98,8.99)),gold))
 fade(ease(q,9,9.63),()=>{
   glow(end,gold);glow(lead,teal,5)
   const scale=21.5,offset=754,left=offset-5*scale,right=offset+d*scale
   const Y=271
   for(const [pt,x] of [[end,offset],[lead,right]])p.guide(pt,[x,Y-57])
   line([625,Y],[1195,Y],'#E8E0CF',83)
   line([offset+215,147],[offset+215,346],quiet,2,[5,6])
   txt('0 / 1,500',offset+215,109,22,quiet,158)
   car(p,[offset,Y],0,5*scale,gold)
   fade(.84,()=>car(p,[right,Y],0,5*scale,teal))
   bracket([offset,200],[right,200],gold,3)
   txt(fmt(d,1)+' m',offset+(right-offset)/2,169,22,gold,150)
   const back=right-5*scale
   bracket([offset,346],[back,346],d>=5?teal:wine,3)
   fade(1-ease(q,13.76,14.1),()=>txt('s = '+fmt(d-5,1)+' m',913,398,29,d>=5?teal:wine,348))
   fade(1-ease(q,11.78,12.03),()=>{
     txt('1,490',688,512,23,quiet,127);txt('10',1133,512,23,quiet,108)
     p.roller(q,10,11.64,u=>[710+391*u,508-35*sin(u*PI)],gold)
   })
   fade(ease(q,12.03,12.48),()=>{
     txt('(Δx mod L) − 5  =  '+fmt(d-5,1)+' m',914,477,26,wine,550)
     fade(ease(q,14.04,14.49),()=>txt('(Δx − 5) mod L  =  1,497 m',917,542,25,quiet,551))
   })
   for(let k=0;k<3;k++)p.pulse([min(offset,back),346],ease(q,13+k*.99,13.93+k*.99),wine,7)
   fade(ease(q,14.04,14.72),()=>arc(P,R+37,wine,4,.996*ease(q,14.01,15.86),-PI/2))
 })
}

function change(p,q){
 const {txt,name,fade,bracket,line,tip,pulse}=p
 const x=548,scale=10,y=193,z=313,back=12+6*ease(q,20.23,20.98)
 const next=x-(back+5)*scale,old=x-35*scale
 const score=mobil(back),u=ease(q,23.1,23.91)
 road(p,y,127*q,2,120)
 car(p,[x+270,y],0,50,quiet);car(p,[x+470,z],0,50,quiet)
 car(p,[old,y],0,50,teal)
 car(p,[next,z],0,50,wine,1-ease(q,20.31,20.88))
 fade(1-u,()=>{p.guide([x,y],[x,z]);fade(.24+.21*sin(4*q),()=>car(p,[x,z],0,50,gold))})
 car(p,[x,mix(y,z,u)],0,50,gold)
 for(const [j,pt] of [[0,[x-25,y]],[1,[old-25,y]],[2,[next-25,z]]]){
   pulse(pt,ease(q,16.85+.29*j,17.62+.29*j),[gold,teal,wine][j])
 }
 bracket([x,y-72],[x+220,y-72],quiet)
 txt('22 m',x+110,y-109,21,quiet,120)
 bracket([x,z+73],[x+420,z+73],teal)
 txt('42 m',x+210,z+105,21,teal,119)
 fade(ease(q,16.31,17.03),()=>{
   bracket([next,z+73],[x-50,z+73],wine)
   txt(fmt(back,1)+' m',(next+x-50)/2,z+105,23,wine,156)
 })
 fade(span(q,18.02,18.44,20.81,21.17),()=>{
   const X=a=>192+(a+8)*102
   line([X(-8),515],[X(1),515],grid,3)
   line([X(-4),482],[X(-4),552],wine,3)
   txt('−4',X(-4),576,23,wine,106)
   const start=X(0),end=X(score.after*ease(q,18.17,19.53))
   tip([start,515],[end,515],score.after< -4?wine:teal,5,13)
   p.glow([end,515],score.after< -4?wine:teal,6)
   txt('a = '+fmt(score.after)+' m/s²',954,576,24,wine,349)
 })
 fade(ease(q,21.19,21.51),()=>{
   const sum=score.mine+.2*(score.old+score.other)
   const terms=[[score.mine,gold],[score.old*.2,teal],[score.other*.2,wine]]
   let m=223
   for(const [j,[a,c]] of terms.entries()){
     const b=m+179*a*ease(q,21+.31*j,21.51+.31*j)
     const h=482+21*j
     tip([m,h],[b,h],c,5.4,10);m=b
   }
   txt('Δa + 0.2 (Δa₁ + Δa₂)',414,571,28,ink,606)
   fade(ease(q,22,22.49),()=>{
     txt(fmt(sum)+' > 0.20',933,516,32,teal,366)
     p.spark([m,524],[825,522],ease(q,22,22.9))
   })
 })
}
function audit(p,q){
 const {fade,txt,name,line,arc,glow,bracket,dot}=p
 const close=ease(q,26.08,26.91)
 fade(1-close,()=>{
   const move=ease(q,25.1,25.82),f=ease(q,24.22,24.86)
   name('原程式新試跑・種子 57','New source check · seed 57',641,71,25,quiet,760)
   road(p,228,0,2,145)
   for(const [id,x0,lane0,x1,lane1] of initialPair){
      const x=611+48*(x1-x0)*move,y=228+145*mix(lane0,lane1,move),col=id===6?gold:teal
      fade((id===7?1-.46*move:1)*f,()=>car(p,[x,y],0,240,col))
      const end=[x,y],label=[881,228+146*lane0]
      p.guide(end,label);txt('#'+id+'   '+fmt(mix(x0,x1,move),3)+' m',1031,label[1],25,col,281)
   }
   // There are just two observations. Between them the lane and fronts are tweened.
   fade(f*(1-ease(q,25.04,25.1)),()=>txt('Δt = 0.00 s',377,536,26,quiet,286))
   fade(span(q,25.1,25.15,25.77,25.82),()=>name('兩幀之間的插值','Interpolated motion',640,525,23,quiet,492))
   fade(ease(q,25.82,25.87)*(1-ease(q,26.07,26.19)),()=>{
     txt('Δt = 0.10 s',377,536,26,quiet,286)
     const s=gap(initialPair[0][3],initialPair[1][3])
     txt('s ≈ '+fmt(s,3)+' m',926,536,29,wine,422)
   })
 })
 fade(close,()=>{
   orbit(p,R,2)
   for(const [k,[lane,i,j,g]] of overlaps.entries()){
     const x=floor(i/2)*L/31
     const b=ring(x,R+15*(lane?1:-1))
     fade(ease(q,26.1+k*.06,26.41+k*.06),()=>{p.cross(b,6,wine);dot(b,3,wine)})
   }
   txt('15',313,279,48,wine,194)
   name('車身重疊','Overlapping pairs',313,358,22,quiet,253)
   fade(1-ease(q,27.72,28.01),()=>{
     txt('Δx ≈ 0.176 m',912,164,31,ink,464)
     const f=ease(q,26.49,27.44)
     const a=755,b=a+270*f,y=319
     line([a,y],[b,y],wine,7)
     bracket([a,354],[b,354],wine)
     txt('5 m',911,407,26,wine,134)
     p.pulse([a,y],ease(q,27,27.85),wine)
     name('舊圖沒有逐車記錄','No raw history with the figures',914,506,22,quiet,585)
   })
   fade(span(q,28,28.21,29.77,30),()=>{
     const f=ease(q,28,29.01)
     txt('P(AV) = 0.20',902,97,31,teal,433)
     for(let i=0;i<60;i++){
       const z=autoIds.includes(i)
       const pt=[654+(i%10)*56,162+floor(i/10)*42]
       fade(ease(f,.013*i,.18+.013*i),()=>car(p,pt,0,28,z?teal:ink,0,z))
     }
     fade(ease(q,28.9,29.52),()=>{
       txt('T       a       b',916,428,24,quiet,420)
       txt('1.6     1.0     1.5',916,478,26,ink,421)
       txt('0.6     2.0     2.0',916,536,26,teal,421)
     })
   })
   fade(ease(q,30,30.25),()=>{
     const m=overrides.length,ids=[39,28,29]
     txt('a = −4 m/s²',902,119,32,wine,415)
     for(let j=0;j<3;j++){
       const y=227+j*89
       txt('#'+ids[j],636,y,25,[gold,wine,teal][j],111)
       line([691,y],[1182,y],grid,2,[4,8])
     }
     for(let i=0;i<m;i++){
       const j=ids.indexOf(overrides[i]),b=[702+24*i,227+j*89]
       fade(ease(q,30.15+.07*i,30.53+.07*i),()=>{dot(b,8,[gold,wine,teal][j]);p.pulse(b,ease(q,30.15+.07*i,30.53+.07*i),gold,4)})
     }
     txt('50 < t < 52 s',908,527,27,quiet,353)
   })
 })
}
const autoIds=[0,9,10,11,14,26,32,37,45,47,55,57]
function onRing(p,r,time,open=1,detail=true){
 const {fade,line,glow,txt,name,arc}=p
 const z=frame(r,time),N=r.n
 orbit(p)
 for(let i=N-1;i>=0;i--){
   const x=z.x[i],v=z.v[i],d=clamp((r.eq-v)/1.3)
   const col=i===0?gold:r.K[i]===auto?teal:quiet
   const at=ring(x)
   if(d>0&&open>0)line(ring(x,R-17),ring(x,R-18-29*d*open),wine,2.2+2*d)
   const size=min(15,700/N)
   car(p,at,angle(x)+PI/2,size,col,d*open,r.K[i]===auto)
   if(r.K[i]===auto)p.dot(ring(x,R+21),3.6,teal)
   if(i===0)glow(at,gold,5)
 }
 if(detail){
   txt(N+' · '+r.share+'% AV',313,227,26,quiet,280)
   txt('vₑ = '+fmt(r.eq)+' m/s',313,299,24,teal,282)
   txt('t = '+fmt(time,1)+' s',313,371,25,ink,273)
 }
 return z
}
const baseline=()=>run({share:0})
function orbits(p,q){
 const {fade,line,txt,name,glow,trace,bracket}=p,r=baseline()
 const t=track(q,[[32,0],[35,0],[36,5.8],[38.7,28.2],[40,33]])
 const z=onRing(p,r,t,q<36?ease(q,34.93,35.07):1)
 fade(1-ease(q,34.78,35.09),()=>{
   name('新實驗・單線環道','New single-lane experiment',914,86,26,teal,574)
   const x=710,y=275
   line([620,y],[1191,y],'#E8E0CF',69)
   const h=ease(q,32.13,32.94)
   fade(h,()=>{
     car(p,[x,y],0,75,gold)
     car(p,[x+375,y],0,75,quiet)
     bracket([x,y-60],[x+375,y-60],ink)
     txt('25 m',889,176,26,ink,254)
     bracket([x,y+62],[x+300,y+62],teal)
     txt('20 m',862,371,26,teal,257)
   })
   fade(ease(q,33,33.4),()=>{
     txt('s = (2 + vT) / √(1 − (v/30)⁴)',909,461,28,ink,570)
     txt('vₑ = 11.13 m/s',913,540,27,teal,416)
     p.spark([855,337],[914,440],ease(q,33.78,34.81),gold)
   })
 })
 fade(ease(q,35.09,35.45),()=>trajectory(p,r,t,q))
}
function trajectory(p,r,time,q,compact=false){
 const {line,txt,name,fade,trace,glow,guide}=p
 const zoom=ease(q,37,37.91)
 const X=t=>666+16.9*t,Y=x=>mix(477-(x-330)*.48,465-(x-632)*2.63,zoom)
 const lower=632,upper=760
 line([666,478],[1194,478],quiet,2)
 line([666,478],[666,117],quiet,2)
 txt('x (m)',653,84,22,quiet,93)
 txt('t (s)',1168,561,22,quiet,107)
 for(let i=0;i<=2;i++){
   const val=roundMix([400,650,900][i],[650,690,730][i],zoom)
   const y=Y(val)
   if(y<=452&&y>=126){txt(val,617,y,21,quiet,72);guide([666,y],[1177,y])}
 }
 function roundMix(a,b,z){
   const slope=.48*(1-z)+2.63*z
   return Math.round((a*.48*(1-z)+b*2.63*z)/slope)
 }
 for(const i of [0,10,20,30])txt(i,X(i),511,21,quiet,50)
 const stop=min(time,30)
 for(let i=0;i<16;i++){
    const c=i===0?gold:teal+'9E'
    const seqPts=[]
    for(let j=0;j<=Math.ceil(stop*2);j++){
      const t=min(j/2,stop),k=floor(t)
      const x=mix(r.rows[k].x[i],r.rows[k+1].x[i],t-k)
      if(Y(x)>118&&Y(x)<477)seqPts.push([X(t),Y(x)])
    }
    p.path(seqPts,c,i===0?4.4:1.7)
    if(seqPts.length)p.dot(seqPts.at(-1),3,c)
 }
 const {slope,intercept}=r.fit
 const events=r.events.filter(v=>v.t<=time)
 for(const e of events)p.dot([X(e.t),Y(e.x)],6,wine)
 if(events.length){
   const at=events.at(-1)
   glow([X(at.t),Y(at.x)],wine,5)
 }
 fade(ease(q,37.67,38.44),()=>{
   const h=min(time,28)*ease(q,37.72,38.83)
   line([X(0),Y(intercept)],[X(h),Y(intercept+slope*h)],wine,3.5,[9,5])
   if(!compact)txt('Δx / Δt ≈ '+fmt(slope)+' m/s',880,561,27,wine,469)
 })
 fade(1-ease(q,36.85,37.23),()=>txt('Δv₀ = −4 m/s',890,565,25,gold,380))
 if(!compact)name('各車最慢點','Speed minima',924,57,22,wine,359)
}

function flows(p,q){
 const {line,name,txt,fade,glow,arc,tip}=p
 const r=baseline(),t=33+(q-40)*9
 const z=onRing(p,r,t,q<36?ease(q,34.93,35.07):1)
 fade(1-ease(q,43.76,44),()=>{
   const speed=3.6*z.v.reduce((s,v)=>s+v,0)/r.n,k=ease(q,41,41.8)
   name('單線示例・瞬時流量','One lane · instantaneous flow',914,77,25,quiet,570)
   txt('Q = ρ v̄',896,193,42,ink,429)
   fade(k,()=>{
     txt('40 × '+fmt(speed)+' ≈ '+fmt(40*speed,0)+' / h',907,296,28,teal,502)
     txt('60 / 1.5 = 40 / km',906,389,26,quiet,446)
   })
   for(let j=0;j<6;j++)p.spark(ring(z.x[j]),[867,169],ease(q,40+.13*j,40.77+.13*j),j===0?gold:teal,4,-36)
   fade(ease(q,41.92,42.14),()=>{
     const step=ease(q,42,42.98)
     for(let i=0;i<60;i++){
       const x=657+(i%30)*17,y=467+step*52*floor(i/30)
       p.dot([x,y],5,i%2?teal:gold)
     }
     name('總數不變','Same total count',909,563,20,quiet,364)
   })
   p.roller(q,43,44,u=>[672+431*u,230-70*sin(u*PI)],wine)
 })
 fade(span(q,44,44.34,47.71,47.97),()=>{
   // Redraw only the approximate top two marks read from the saved figure.
   name('封存圖・最高點約值','Approximate maxima in saved plot',915,72,24,quiet,565)
   const y=v=>468-.034*v
   line([694,468],[1170,468],quiet,2)
   for(let j=0;j<=3;j++){
     const z=y(j*3000);txt(j*3000,642,z,20,quiet,90);p.guide([695,z],[1170,z])
   }
   for(const [i,v,col] of [[0,8500,wine],[1,3200,teal]]){
     const x=815+i*241
     const b=[x,y(v*ease(q,44.48+i*.22,45.57+i*.23))]
     line([x,468],b,col,4.5);glow(b,col,7)
     txt(i?'20% AV':'0% AV',x,512,24,col,200)
     fade(ease(q,45.69,45.97),()=>txt('≈ '+v,b[0],b[1]-36,22,col,158))
   }
   fade(1-ease(q,45,45.26),()=>txt('+23.5% ?',962,211,28,wine,243))
   fade(ease(q,46,46.24),()=>{
     txt('Q   (veh/h)',905,566,23,ink,422)
     const f=ease(q,46,47.18)
     for(let j=0;j<15;j++)p.dot([729+31*j,432],3+2*ease(f,j/19,j/19+.19),gold)
     p.roller(q,46.37,47.78,u=>[729+434*u,432],gold)
   })
 })
}
function rmsPlot(p,r,t,opts={}){
 const {fade,line,txt,name,glow,trace}=p
 const x=t=>666+2.88*t,y=d=>467-401*d
 const pt=(u,R=r)=>[x(u),y(R.rows[u].rms)]
 line([666,467],[1192,467],quiet,2);line([666,467],[666,122],quiet,2)
 for(const v of [0,.4,.8]){
   txt(fmt(v,1),620,y(v),21,quiet,69);p.guide([666,y(v)],[1184,y(v)])
 }
 for(const i of [0,60,120,180])txt(i,x(i),504,21,quiet,64)
 txt('t (s)',1160,552,21,quiet,104)
 const label=opts.label||'D(t)    m/s'
 txt(label,898,75,26,ink,561)
 const shade=opts.shade??1
 for(const [i,a,b] of [[0,0,29],[1,151,180]]){
    const z=i?teal:gold
    const k=r.rows.slice(a,b+1).reduce((s,f)=>s+f.rms,0)/30
    fade(shade,()=>{
       p.path([[x(a),467],[x(a),136],[x(b),136],[x(b),467]],z+'16',0,true)
       line([x(a),y(k)],[x(b),y(k)],z,3.6,[5,5])
    })
 }
 const curve=(R,stop,col,weight,dash=[])=>{
    const arr=R.rows.slice(0,floor(stop)+1).map((_,i)=>pt(i,R))
    const last=frame(R,stop)
    arr.push([x(stop),y(last.rms)])
    p.path(arr,col,weight,false,dash)
    glow(arr.at(-1),col,5.2)
 }
 if(opts.before)curve(opts.before,180,quiet+'8E',2.4,[6,6])
 curve(r,min(180,t),r.share?teal:wine,3.6)
 if(opts.show)txt('R = '+fmt(r.ratio,3),824,557,29,r.ratio>1?wine:teal,313)
}
// Changes of experiment have a clean break. Never rewind an active trajectory.
function resetAround(p,q,cuts,render){
 const d=min(...cuts.map(t=>abs(q-t)))
 if(d>=.18)return render()
 const u=ease(d,.055,.18)
 p.fade(1-u,()=>orbit(p))
 p.fade(1-ease(d,.023,.063),()=>p.name('另一組模擬','New run',313,299,23,quiet,275))
 p.fade(u,render)
}
function checks(p,q){
 const {fade,txt,name,glow,line}=p
 const dense=q>=54.05
 const half=q>=55.29
 const r=run({n:dense?90:60,share:q>=52.04?20:0,dt:half?.05:.1})
 const t=q<52.04?track(q,[[48,3],[49,5],[49.85,180]])
   :q<54.05?track(q,[[52.17,0],[53,14],[53.86,180]])
   :q<55.29?track(q,[[54.17,0],[55,180]])
   :track(q,[[55.39,0],[55.82,180]])
 const z=onRing(p,r,t,q<36?ease(q,34.93,35.07):1)
 fade(1-ease(q,48.83,49.08),()=>{
   const ys=342
   line([646,ys],[1180,ys],quiet,2)
   for(let i=0;i<20;i++){
     const dv=z.v[i]-r.eq,x=657+27*i,v=92*dv*ease(q,48,48.8)
     line([x,ys],[x,ys-v],i?teal:gold,6)
     p.dot([x,ys-v],4,i?teal:gold)
   }
   txt('vᵢ − vₑ',912,211,33,quiet,387)
   txt('D = √(Σ (vᵢ − vₑ)² / N)',907,539,29,ink,558)
 })
 fade(ease(q,49.08,49.29),()=>{
   const R=run({n:r.n,share:r.n===60?0:20})
   rmsPlot(p,r,t,{before:r===R?null:R,shade:ease(q,50,50.67),show:q>=50.87,label:'D(t)   m/s     Δt = '+fmt(r.dt,2)+' s'})
   p.roller(q,50.12,50.93,u=>[713+420*u,229-48*sin(PI*u)],gold)
   p.roller(q,50.96,51.91,u=>[666+2.88*180*u,467-401*frame(r,u*180).rms],wine,5)
 })
}
function limitations(p,q){
 const {fade,line,txt,name,glow}=p
 const which=q<56.6?run({share:40,kick:2}):q<57.43?baseline():run({})
 const t=q<61.87?track(q,[[56,4],[57,10],[58,19],[59,23],[60,26],[61,49],[61.87,53]])
   :track(q,[[62,0],[64,28]])
 const r=q<61.87?which:baseline()
 const z=onRing(p,r,t,q<36?ease(q,34.93,35.07):1)
 fade(1-ease(q,59.79,60.03),()=>{
   name('單線診斷','Single-lane diagnostics',913,76,25,quiet,548)
   // Use one scale for the five-metre vehicles and bumper-to-bumper gap.
   const px=19,len=5*px,start=728,end=start+px*r.minGap
   line([635,243],[1187,243],'#E8E0CF',60)
   car(p,[start,243],0,len,gold)
   car(p,[end+len,243],0,len,teal)
   p.bracket([start,302],[end,302],wine)
   txt('min s = '+fmt(r.minGap)+' m',914,362,27,wine,486)
   fade(ease(q,58,58.38),()=>{
     txt('min a = '+fmt(r.minA)+' m/s²',915,454,25,quiet,475)
     txt('min (s / Δv) = '+fmt(r.minT)+' s     Δv > 0',915,536,25,teal,510)
   })
   p.roller(q,57.92,59.91,u=>pair([start,302],[end,302],u),wine)
 })
 fade(span(q,60.04,60.35,61.77,62),()=>{
   const b=ease(q,60,61)
   const point=t=>[648+t*534,220+228*(1-t)**2]
   p.trace(point,1,'#E8E0CF',47)
   line([646,220],[1188,220],'#E8E0CF',65)
   for(let j=0;j<4;j++)car(p,[726+j*122,220],0,47,teal)
   car(p,point(.15+.59*b),-.65*(1-b),48,gold)
   name('模型以外的匝道','Ramp outside this model',909,91,24,quiet,530)
   fade(ease(q,61,61.28),()=>{
     txt('Stern et al.  (2018)',938,399,28,teal,470)
     name('獨立環道實驗','Separate field experiment',928,510,22,quiet,536)
   })
   p.roller(q,61,61.94,u=>point(u),gold,6)
 })
 fade(ease(q,62,62.22),()=>trajectory(p,r,t,38+2*ease(q,62.04,63.7)))
}
function experiment(p,params){
 const r=run(params),at=params.time,z=onRing(p,r,at)
 rmsPlot(p,r,at,{show:true,label:'D(t)  m/s     Δt = '+fmt(r.dt,2)+' s'})
 p.txt('min s = '+fmt(r.minGap)+' m',310,572,23,wine,457)
 const x=666+2.88*at,y=467-401*z.rms
 p.line([x,y],[x,467],gold,1.5,[6,5])
 p.glow([x,y],gold,6)
}
export const lab={
 chapter:6,
 title:['減速波會留下多少？','How much of the pulse remains?'],
 intro:['新單線實驗。每次改變組合都會重新平衡車速與淨距。比較最後與最初各 30 點的均方根偏差平均值。金色車在起點只減速一次。','New single-lane model. Each mix starts at its own equilibrium. Gold slows once. Compare the last and first 30 samples of root mean square speed deviation.'],
 controls:[
   {key:'n',label:['車輛總數','Cars'],options:[30,60,90].map(n=>[n,''+n,''+n]),value:60},
   {key:'share',label:['自動車比例','Automated share'],options:[0,10,20,40].map(n=>[n,n+'%',n+'%']),value:20},
   {key:'kick',label:['初始減速量（米／秒）','Initial speed cut (m/s)'],options:[[2,'2','2'],[4,'4','4']],value:4},
   {key:'dt',label:['計算步長','Integration step'],options:[[.1,'0.10 s','0.10 s'],[.05,'0.05 s','0.05 s']],value:.1},
   {key:'time',label:['觀察時點（秒）','Observation time (s)'],min:0,max:180,step:1,value:30}
 ],
 readout(params){
   const a={...defaults,...params},r=run(a),x=fmt(r.early,5),y=fmt(r.late,5),z=fmt(r.ratio,3),d=fmt(r.minGap),b=fmt(r.minA),u=fmt(r.minT)
   return [
     '前段 '+x+'，後段 '+y+' 米／秒，比值 '+z+'。全程最小淨距 '+d+' 米，最小加速度 '+b+' 米／秒²，最短等速追近時間 '+u+' 秒。接近 1 時請比較兩種步長。',
     'Early '+x+', late '+y+' m/s. Ratio '+z+'. Minimum gap '+d+' m, minimum acceleration '+b+' m/s² and shortest constant-speed closing time '+u+' s. Near 1, compare both steps.'
   ]
 }
}
const parts=[start,seam,change,audit,orbits,flows,checks,limitations]
function body(p,q){
 if(q>63.95)q=63.95+.05*ease(q,63.95,63.998)
 // Carry the asphalt across each magnification. Text belongs to one coordinate system at a time.
 for(const cut of [8,16,24,32,40,48,56])p.fade(span(q,cut-.28,cut-.045,cut-.045,cut+.145),()=>{
   if(cut>=32)orbit(p)
   else if(cut===8)road(p,mix(183,220,ease(q,7.75,8.1)),q*120)
   else road(p,cut===16?193:228,q*120,2,120)
 })
 for(const [j,fn] of parts.entries()){
   const lo=8*j,hi=lo+8
   const alpha=(j?ease(q,lo-.045,lo+.115):1)*(j===7?1:1-ease(q,hi-.23,hi-.045))
   p.fade(alpha,()=>{
     const render=()=>fn(p,q)
     if(j===6)resetAround(p,q,[52.04,54.05,55.29],render)
     else if(j===7)resetAround(p,q,[56.6,57.43,61.87],render)
     else render()
   })
 }
 // A single tracked bumper crosses the local zoom boundaries between coordinate systems.
 const links=[
   [[309,183],[963,220]],[ring(1490),[548,193]],[[548,313],[611,228]],
   [ring(0),ring(730)],[ring(1042),ring(1096)],[ring(339),ring(760)],[ring(1140),ring(765)]
 ]
 links.forEach(([a,b],j)=>p.roller(q,8*(j+1)-.42,8*(j+1)+.34,u=>plus(pair(a,b,u),0,-33*sin(u*PI)),gold,7))
}
export function draw(g,s){
 const p=tools(g,s.lang)
 if(s.params)return experiment(p,{...defaults,...s.params})
 body(p,8*s.chapter+s.cue+s.u)
}
export function answer(g,lang,r){
 const p=tools(g,lang)
 if(r<=0)return body(p,64)
 const model=r<2.35?baseline():run()
 const time=r<2.35?28+2*ease(r,0,2.25):track(r,[[2.5,0],[3.49,45],[3.9,74]])
 resetAround(p,r,[2.35],()=>onRing(p,model,time))
 p.fade(1-ease(r,1.82,2.05),()=>{
   trajectory(p,baseline(),time,40)
   const f=ease(r,.06,1.63)
   const e=baseline().events[floor(15*f)]
   p.fade(ease(r,0,.06),()=>p.glow([666+16.9*e.t,465-(e.x-632)*2.63],wine))
   p.roller(r,.23,1.45,u=>ring(730-70*u,R+19),wine)
 })
 p.fade(ease(r,2.05,2.29),()=>{
   const {txt,name,line,fade}=p
   name('60 架車・單線','60 cars · one lane',904,73,25,quiet,491)
   for(let j=0;j<2;j++){
     const a=run({share:j*20}),col=j?teal:wine,b=222+j*133
     const t=ease(r,2.04+.44*j,2.5+.44*j)
     line([738,b],[738+378*a.ratio*t,b],col,6)
     p.glow([738+378*a.ratio*t,b],col,6)
     txt(a.share+'% AV',652,b,23,col,132)
     fade(t,()=>txt(fmt(a.ratio,2),1157,b,29,col,130))
   }
   fade(ease(r,3,3.43),()=>{
     txt('90 · 20%     0.999 → 1.024',912,466,27,plum,552)
     txt('Δt    0.10 → 0.05 s',911,537,24,quiet,490)
   })
 })
}
