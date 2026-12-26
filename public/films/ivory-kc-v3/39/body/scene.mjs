// Causal teaching signals are synthesized in data.mjs. The aggregate study
// measurements are displayed separately from the small reconstruction lab.
import {experiment,results as R,courses,modes,rates,wanted,defaults,clamp,projection,response,fs,nfft,tau,envelope,gate} from './data.mjs'
export const nativePalette=true
const ink='#231F23',wine='#7A1E3A',blue='#00647A',gold='#875607',gray='#5E5256',rule='#D7C8B8',paper='#FBF6E9',rose='#A12B4B'
const {floor,ceil,abs,PI,sin,cos,min,max}=Math
const mix=(a,b,p)=>a+(b-a)*p
function smooth(t,a,b){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
function ramp(t,...knots){
 for(let j=2;j<knots.length;j+=2)if(t<knots[j])return mix(knots[j-1],knots[j+1],smooth(t,knots[j-2],knots[j]))
 return knots.at(-1)
}
const range=n=>Array.from({length:n},(_,i)=>i)
const pair=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)]
const circle=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)]
const clipped=(g,x,y,w,h,f)=>{g.c.save();g.c.beginPath();g.c.rect(x,y,w,h);g.c.clip();f();g.c.restore()}
const rect=(g,x,y,w,h,col)=>{g.c.fillStyle=col;g.c.fillRect(x,y,w,h)}
function pen(c,lang){
  function alpha(a,f){
    if(a<.002)return
    const last=c.globalAlpha;c.globalAlpha=last*clamp(a);f();c.globalAlpha=last
  }
  function curve(pts,col=ink,w=2,dash=[],fill=false){
    if(!pts.length)return
    c.beginPath()
    for(const [i,p] of pts.entries())i===0?c.moveTo(...p):c.lineTo(...p)
    if(fill){c.closePath();c.fillStyle=col;c.fill();return}
    c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.stroke();if(dash.length)c.setLineDash([])
  }
  function segment(p,q,col,w,dash){curve([p,q],col,w,dash)}
  function ring(p,r,col,w=0,f=1){
    if(!(r>.02)||f<=0)return
    c.beginPath();if(f>=1)c.arc(...p,r,0,Math.PI*2);else c.arc(...p,r,-Math.PI/2,2*Math.PI*(f-.25))
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    else{c.fillStyle=col;c.fill()}
  }
  function txt(str,x,y,size=26,col=ink,width=540,align='center',serif=false){
    const visibility=c.globalAlpha
    if(visibility<.47)return
    c.globalAlpha=smooth(visibility,.47,.96)
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
    c.font=(serif?'italic ':'600 ')+size+'px '+(serif?'Georgia, ':'')+'"Microsoft JhengHei", Arial, sans-serif'
    c.fillText(String(str),x,y,width);c.globalAlpha=visibility
  }
  function words(z,e,x,y,size=25,col=ink,w=410,align='center'){
    if(lang==='both'){
      txt(z,x,y-size*.67,size,col,w,align)
      txt(e,x,y+size*.62,size,col,w,align)
    }else txt(lang==='zh'?z:e,x,y,size,col,w,align)
  }
  function arrow(p,q,col=ink,w=3,s=10){
    segment(p,q,col,w)
    const a=Math.atan2(q[1]-p[1],q[0]-p[0])
    curve([circle(...q,s,a+2.55),q,circle(...q,s,a-2.55)],col,w)
  }
  function brace(p,q,col=gold,w=3){
    segment(p,q,col,w)
    const a=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2
    for(const v of [p,q])segment(circle(...v,8,a),circle(...v,-8,a),col,w)
  }
  function halo(p,r,col){
    const grad=c.createRadialGradient(...p,1,...p,r)
    grad.addColorStop(0,col+'62');grad.addColorStop(.53,col+'26');grad.addColorStop(1,col+'00')
    ring(p,r,grad)
  }
  function cross(p,r,col){for(const i of [-1,1])segment([p[0]-r,p[1]+r*i],[p[0]+r,p[1]-r*i],col,3)}
  c.lineJoin='round';c.lineCap='round'
  return {c,lang,alpha,curve,segment,ring,txt,words,arrow,brace,halo,cross}
}
function slice(pts,p){
  p=clamp(p,0,pts.length-1)
  const a=pts.slice(0,Math.floor(p)+1)
  if(p%1)a.push(pair(a.at(-1),pts[Math.ceil(p)],p%1))
  return a
}
const win=(t,l,r,w=.38)=>smooth(t,l,l+w)*(1-smooth(t,r-w,r))

const sq=x=>x*x,pale=gray
const line=(a,b,n,f)=>range(n).map(i=>f(mix(a,b,i/(n-1)),i))
const value=(arr,n)=>{
 const i=floor(n),u=n-i
 return mix(arr[i],arr[min(arr.length-1,i+1)],u)
}
const signed=(v,n=2)=>(v<0?'−':'')+abs(v).toFixed(n)
const base=()=>experiment(defaults)
const tone=(v=0,m=3)=>experiment({...defaults,course:0,tone:v,mode:m})
const pin=(g,p,col=wine,r=7)=>{g.halo(p,3.22*r,col);g.ring(p,r+2.2,paper);g.ring(p,r,col)}
function trace(g,points,col=wine,width=3,fill=0,zero=0,dash=[]){
 if(points.length<2)return
 if(fill)g.alpha(fill,()=>g.curve([[points[0][0],zero],...points,[points.at(-1)[0],zero]],col,1,[],true))
 g.curve(points,col,width,dash)
}
function pointer(g,p,r,a,c=blue,scale=1){
 g.ring(p,r,rule,2.2);g.segment([p[0]-r,p[1]],[p[0]+r,p[1]],rule,1.6)
 g.segment([p[0],p[1]-r],[p[0],p[1]+r],rule,1.6)
 const to=circle(...p,r*scale,-a)
 g.arrow(p,to,c,4,12);g.ring(p,5,c);pin(g,to,c,6)
 return to
}
const X=i=>96+1088*i/160
export const startSample=7000,firstSpan=160
export const firstLine=()=>line(0,160,161,i=>[X(i),302-69*base().input[startSample+i]])
export const landing=firstLine()[0]
function introduction(g,t){
 const {alpha,txt,words,ring,segment,curve,brace}=g
 const a=base()
 const split=win(t,.79,3.49,.82),down=smooth(t,3.89,4.94),roll=smooth(t,4.96,5.88)
 const front=ramp(t,0,0,.87,160,1.62,160)
 const first=startSample+ramp(t,.8,0,1.96,113,2.94,219,4.42,321,5.34,379)
 const main=mix(302,194,down)
 const y0=mix(main,141,split),y1=mix(main,466,split)
 const scale=mix(69,42,down)
 const Q=(f,y,z)=>line(0,160,161,i=>[X(i),y-z*value(f,first+i)])
 const pts=Q(a.input,main,scale)
 const visible=slice(pts,front)
 if(t<.89)alpha(.13,()=>curve(pts,wine,2))
 segment([96,main],[1184,main],rule,2)
 trace(g,visible,wine,4.3,.075,main)
 const j=ramp(t,.8,0,3.46,160,3.49,158,4.97,70,6.89,148)
 const k=clamp(j,0,159.999)
 const mark=p=>pair(p[floor(k)],p[ceil(k)],k-floor(k))
 alpha(split,()=>{
   const clean=Q(a.clean,y0,64),hum=Q(a.hum,y1,48)
   for(const [p,y,c] of [[clean,y0,blue],[hum,y1,gold]]){
     segment([96,y],[1184,y],rule,1.7)
     trace(g,p,c,3.4,.1,y)
     pin(g,mark(p),c,6.6)
   }
   const x=X(k)
   segment([x,y0-36],[x,y1+65],gray,1.8,[6,6])
   const v=value(a.clean,first+k)
   segment([x,main],[x,main-scale*v],blue,5)
   segment([x,main-scale*v],mark(pts),gold,5)
   pin(g,mark(pts),wine,6.7)
   alpha(win(t,1.09,2.28,.29),()=>{
     words('保留','Keep',206,56,24,blue,244)
     words('嗡聲','Hum',1010,570,23,gold,225)
   })
   alpha(win(t,2.08,3.15,.28),()=>words('合成波形','Synthetic waves',640,58,25,ink,387))
 })
 alpha(1-smooth(t,.89,1.21),()=>pin(g,visible.at(-1),gold,8))
 alpha(win(t,2.99,4.11,.28),()=>{
   const v=smooth(t,3.09,3.89)
   for(let i=0;i<161;i+=2)if(i<=160*v){
     const p=pts[i]
     segment([p[0],main],p,blue+'50',1.7);ring(p,3.1,wine)
   }
   txt('2,000 Hz',331,94,35,ink,312)
   txt('Δt = 0.5 ms',898,94,32,blue,356)
   brace([96,529],[mix(96,1184,v),529],gold)
 })
 alpha(win(t,3.89,5.17,.31),()=>{
   const j=clamp(t-4)
   const y=423
   for(let k=0;k<4;k++){
     const x=244+k*143
     ring([x,y],40,blue,3)
     const v=smooth(j,.11*k,.4+.11*k)
     curve(line(-1,1,49,q=>[x+q*29,y-16*sin(q*PI+tau*v)]),blue,3)
     if(k<3)g.arrow([x+46,y],[x+92,y],gray,2.8,9)
   }
   const p=244+815*j
   pin(g,[p,y],gold,7)
   words('四段帶通','Four sections',451,554,22,blue,347)
   const e=943
   curve(line(0,1,141,u=>[e-132+264*u,y-71*sin(u*PI)*sin(12*u*PI)]),wine,2.9)
   curve(line(0,1,141,u=>[e-132+264*u,y-71*sin(u*PI)]),gold,4.3)
   words('消除與包絡','Cancel and smooth',953,554,22,gold,360)
 })
 alpha(win(t,4.96,7.36,.37),()=>{
   const shift=ramp(t,5.83,0,6.31,1,6.57,1,6.9,2)
   const left=126+147*shift,right=left+588
   const path=line(0,3000,1001,i=>[126+i*.294,419-42*value(a.input,4000+i)])
   segment([126,419],[1008,419],rule,1.8)
   trace(g,path,gray+'8C',1.5)
   const edge=mix(left,right,roll)
   rect(g,left,321,edge-left,200,blue+'12')
   clipped(g,left,316,edge-left,210,()=>trace(g,path,blue,1.65))
   for(const x of [edge,left])segment([x,319],[x,524],blue,2.7)
   brace([left,549],[edge,549],blue)
   txt('1 s',(left+edge)*.5,581,24,blue,159)
   g.arrow([edge,289],[edge,310],gold,3,9)
   words('最近一秒','Latest second',630,64,24,ink,361)
   alpha(smooth(t,6,6.43),()=>{
     brace([left-147,293],[left,293],gold)
     txt('0.25 s',left-73,263,23,gold,154)
   })
 })
}
function common(g,t){
 const {alpha,words,segment,curve,txt,brace}=g
 const separate=ramp(t,6.7,0,7.37,1,8.05,1,8.42,0,8.77,.85,10.04,.35,10.84,.04)
 const diff=ramp(t,8.4,0,9.33,.22,9.99,.08,10.78,.18)
 const phi=(t-7)*3.94
 const x=q=>116+1048*q
 const wave=(q,m)=>m*sin(phi+q*6*PI)
 const centers=[293-121*separate,293+121*separate]
 for(let i=0;i<2;i++){
   const c=i?blue:wine
   const p=line(0,1,251,q=>[x(q),centers[i]-75*wave(q,i?1:1+diff)])
   segment([x(0),centers[i]],[x(1),centers[i]],rule,1.7)
   alpha(.13+.87*separate,()=>curve(p,c,3.5))
 }
 alpha(smooth(t,7.7,8.22),()=>{
   const r=line(0,1,251,q=>[x(q),293-75*wave(q,diff)])
   trace(g,r,gold,4.2,.13,293)
   const k=clamp((t-8)/2.32)
   pin(g,r[floor(250*k)],gold)
   alpha(win(t,8.12,10.59,.36),()=>{
     txt('A − B = '+diff.toFixed(2),632,544,33,ink,413,'center',true)
   })
 })
 alpha(win(t,7.1,8.2,.28),()=>words('共用音調','Shared tone',640,57,26,ink,423))
 alpha(win(t,8.22,10.49,.26),()=>{
   txt('A = '+(1+diff).toFixed(2),354,64,30,wine,243)
   txt('B = 1.00',915,64,30,blue,243)
 })
 alpha(win(t,10.42,11.24,.2),()=>{
   brace([x(.31),414],[x(.31+1/3),414],gold)
   txt('20 ms',x(.31+1/6),462,29,gold)
 })
}
function notch(g,t){
 const {alpha,words,txt,ring,curve,segment,brace,halo}=g
 const bend=smooth(t,10.62,11.52),retreat=smooth(t,15.02,15.82)
 const left=mix(43,34,retreat),right=mix(57,110,retreat)
 const X=f=>137+990*(f-left)/(right-left),Y=v=>463-v*302
 const Q=ramp(t,13.94,30,14.63,8,15.57,30)
 const f=ramp(t,12.78,50,13.41,50.88,13.74,50.49,14.27,50.85,15.48,50.52)
 const lob=smooth(t,11.82,12.78)
 const profile=line(left,right,801,k=>[X(k),Y(mix(1,response(k,Q),lob))])
 alpha(bend,()=>{
   segment([137,Y(0)],[1127,Y(0)],gray,2.3)
   for(const d of [0,1])txt(d,97,Y(d),24,gray,54)
   txt('Hz',1187,Y(0),24,ink,92)
   txt('50',X(50),503,26,gray)
   segment([X(50),Y(0)],[X(50),Y(1)],gray,1.6,[5,6])
   alpha(lob,()=>{
     trace(g,profile,blue,3.7,.064,Y(0))
     alpha(win(t,14.03,15.29,.25),()=>curve(line(left,right,401,k=>[X(k),Y(response(k))]),gray,1.9,[5,7]))
   })
   const y=Y(mix(1,response(f,Q),lob))
   segment([X(f),Y(0)],[X(f),Y(1)],wine+'69',9)
   segment([X(f),Y(0)],[X(f),y],wine,8);pin(g,[X(f),y],wine,8)
   alpha(win(t,11.25,13.28,.21),()=>words('固定陷波','Fixed notch',639,72,27,blue,434))
   alpha(win(t,12.97,15.24,.24),()=>{
     txt(f.toFixed(2)+' Hz',324,75,31,wine,293)
     txt('Q = '+Q.toFixed(1),937,76,30,blue,313)
     txt('× '+response(f,Q).toFixed(3),883,381,32,wine,273)
   })
   if(right>=2*f)alpha(smooth(t,15.44,15.88),()=>{
     const x=X(2*f),y=Y(response(2*f,Q))
     segment([x,Y(0)],[x,y],gold,7.3);pin(g,[x,y],gold)
     brace([X(f),550],[x,550],gold)
     txt((2*f).toFixed(2)+' Hz',x,85,29,gold,272)
     txt('2 f',mix(X(f),x,.5),519,25,gold,122,'center',true)
   })
 })
}
function rotations(g,t){
 const {alpha,words,txt,segment,curve,ring,brace}=g
 const a=base(),double=smooth(t,18.78,19.81),bend=smooth(t,15.64,16.54)
 const p=[mix(310,220,double),303],r=mix(161,100,double)
 const k=(t-16)*.875
 const angle=tau*k
 const blend=smooth(t,17.97,18.92)
 const weights=[.6*blend,1-.63*blend,-.29,.58]
 const B=mix(598,649,double)
 const X=v=>mix(B,1160,v)
 const x0=[X(0),303]
 const shadow=(v,i)=>{
   const u=angle-v*3*PI
   return i===0?weights[0]*cos(u)+weights[1]*sin(u):double*(weights[2]*cos(2*u)+weights[3]*sin(2*u))
 }
 const height=114
 const point=(v,i)=>[X(v),303-height*shadow(v,i)]
 const q=pointer(g,p,r,angle,blue)
 alpha(win(t,16.9,18.46,.38),()=>{
   for(const pt of [[q[0],p[1]],[p[0],q[1]]]){
     segment(q,pt,gold,2.3,[4,5]);pin(g,pt,gold,5.6)
   }
   txt('cos φ',p[0],520,29,gold,228,'center',true)
   txt('sin φ',p[0],83,29,blue,232,'center',true)
 })
 segment([B,303],[1160,303],gray,1.9)
 const first=point(0,0)
 segment(q,first,blue,2,[6,6])
 const whole=v=>[X(v),303-height*(shadow(v,0)+shadow(v,1))]
 const profile=line(0,1,221,v=>whole(v))
 trace(g,profile,wine,4,.065,303)
 pin(g,whole(0),wine,7.2)
 alpha(double,()=>{
   const p2=[480,303]
   const a2=pointer(g,p2,r,2*angle,gold)
   txt('φ',p[0],164,31,blue,122,'center',true)
   txt('2φ',p2[0],164,31,gold,122,'center',true)
   segment(a2,point(0,1),gold,2,[5,6])
   for(const i of [0,1])curve(line(0,1,220,v=>point(v,i)),i?gold:blue,2.1,[7,5])
 })
 alpha(win(t,15.89,17.09,.29),()=>txt('f = 50 Hz',p[0],75,31,blue,324))
 alpha(win(t,17.21,19.17,.37),()=>{
   txt(weights[0].toFixed(2)+' cos φ  +  '+weights[1].toFixed(2)+' sin φ',866,97,32,ink,527,'center',true)
 })
 alpha(win(t,19.13,20.26,.29),()=>words('兩個諧波，四個權重','Two harmonics, four weights',754,544,26,ink,617))
}
function learning(g,t){
 const {alpha,words,txt,segment,curve,ring,brace}=g
 const a=base(),time=ramp(t,19.72,4463,21.02,4633,22.11,4754,23.34,4813,24.81,4936,25.6,5168)
 const at=floor(time),u=time-at
 const phase=a.phase[at]+u*tau*a.estimated[at]/fs
 const ref=[cos(phase),sin(phase),cos(phase*2),sin(phase*2)]
 const lift=smooth(t,20.55,21.71)
 const H=mix(107,69,lift),x0=mix(133,557,lift),x1=1165,Y=mix(287,238,lift)
 const X=k=>mix(x0,x1,k/126)
 const x=floor(mix(41,30,lift))
 const curveFor=(src,base=Y,h=H)=>line(0,126,127,j=>[X(j),base-h*value(src,time+j-x)])
 const raw=curveFor(a.filtered),fit=curveFor(a.fit)
 segment([x0,Y],[x1,Y],rule,1.8)
 alpha(1-smooth(t,23.86,24.55),()=>{
   trace(g,raw,blue,2.9);trace(g,fit,gold,2.9,0,Y,[7,5])
   const p=raw[x],q=fit[x]
   segment(p,q,wine,4.3);pin(g,p,blue);pin(g,q,gold)
   const y=Y+173
   const er=curveFor(a.out,y,H)
   segment([x0,y],[x1,y],rule,1.6)
   trace(g,er,wine,3.8,.09,y)
   segment([p[0],y],er[x],wine,3.5)
   pin(g,er[x],wine)
   txt('e = y − î',865,84,34,ink,445,'center',true)
 })
 alpha(win(t,19.84,20.99,.32),()=>{
   txt('y',95,Y,29,blue,60,'center',true)
   txt('e',95,Y+175,29,wine,66,'center',true)
   words('估計嗡聲','Estimated hum',329,79,23,gold,346)
 })
 alpha(lift*(1-smooth(t,24.02,24.51)),()=>{
   const e=value(a.out,time),len=139*e
   for(let i=0;i<2;i++){
     const p=[254,190+240*i],a0=phase*(i+1)
     const q=pointer(g,p,90,a0,i?gold:blue)
     const vertex=[q[0],p[1]]
     alpha(win(t,21.84,23.14,.32),()=>{
       curve([p,vertex,q,p],(i?gold:blue)+'28',1,[],true)
       segment(q,vertex,pale,1.9,[5,5])
       txt('1',412,p[1],30,i?gold:blue,66)
     })
     const aim=circle(...p,len,-a0)
     alpha(1-win(t,21.95,23,.23),()=>g.arrow(p,aim,wine,4,8))
   }
   alpha(win(t,20.99,21.96,.27),()=>txt('e x',253,562,33,wine,178,'center',true))
   alpha(win(t,21.82,23.06,.28),()=>txt('‖x‖² = 1 + 1 = 2',671,551,31,ink,398,'center',true))
   alpha(smooth(t,23,23.46),()=>txt('Δw = (μ / 2) e x',689,548,37,wine,503,'center',true))
 })
 alpha(win(t,23.97,25.16,.34),()=>{
   const reach=smooth(t,23.92,24.91)
   const end=floor(34+966*reach)
   const start=127
   for(let j=0;j<3;j++){
     const sim=experiment({...defaults,rate:j})
     const c=[blue,wine,gold][j],y=163+j*158
     const p=line(0,end,ceil(end/2),k=>[269+876*k/1000,y-54*value(sim.out,k+start)])
     segment([269,y],[1145,y],pale+'75',1.65)
     trace(g,p,c,2.15);pin(g,p.at(-1),c,5.6)
     txt('μ = '+rates[j],143,y,25,c,178)
   }
   words('合成例子','Synthetic example',655,56,22,ink,409)
 })
}
function drift(g,t){
 const {alpha,words,txt,segment,curve,ring,brace}=g
 const sep=smooth(t,24.78,26.23)
 const phase=tau*(t-24.66)*1.08
 const center=[320,289],r=147
 const p=pointer(g,center,r,phase,blue)
 const q=circle(...center,r,-phase-sep*PI*.72)
 g.arrow(center,q,wine,3.7,11);pin(g,q,wine)
 const end=[1103,293],x=u=>601+502*u
 for(const i of [0,1]){
   const y=u=>293-115*sin(phase+sep*PI*.72*i-3.83*PI*u)
   const c=i?wine:blue
   segment(i?q:p,[601,y(0)],c,1.8,[6,6])
   curve(line(0,1,170,u=>[x(u),y(u)]),c,3.5)
 }
 alpha(win(t,24.92,26.29,.34),()=>{
   txt('Δφ = 2π Δf t',704,79,40,ink,485,'center',true)
   curve(line(0,1,32,z=>circle(...center,r+29,-phase-sep*PI*.72*z)),gold,4)
 })
}
function tracker(g,t){
 const {alpha,words,txt,curve,segment,ring,brace}=g
 const a=base()
 const u=a.updates[0],maxPower=u.power[u.j]
 const focus=smooth(t,27.35,28.39)
 const B=k=>640+(k-u.j)*mix(55,185,focus)
 const y=v=>461-302*v/maxPower
 const show=smooth(t,26.02,26.99)
 const oldFade=1-smooth(t,28.86,29.59)
 alpha(oldFade,()=>{
   segment([123,461],[1156,461],pale,2)
   clipped(g,113,94,1054,385,()=>{
     for(let j=0;j<u.power.length;j++){
       const c=j===u.j?wine:blue
       const h=y(u.power[j]*smooth(show,.31*j/17,.68+.31*j/17))
       const x=B(j)
       segment([x,461],[x,h],c,j===u.j?5:2.5)
       ring([x,h],j===u.j?8.3:5.3,c)
     }
     alpha(win(t,27.91,29.04,.31),()=>{
       const L=u.power.slice(u.j-1,u.j+2).map(Math.log)
       const power=v=>Math.exp(L[1]+.5*(L[2]-L[0])*v+.5*(L[2]+L[0]-2*L[1])*v*v)
       const x=smooth(t,28.07,28.64)
       curve(line(-1.25,1.25,121,d=>[B(u.j+d),y(power(d))]),wine,3.2)
       pin(g,[B(u.j+x*u.delta),y(power(x*u.delta))],gold)
     })
     const r=smooth(t,28.36,28.73)
     alpha(r,()=>segment([123,y(u.baseline)],[1156,y(u.baseline)],gold,3.4,[6,5]))
   })
   alpha(win(t,26.12,27.39,.33),()=>{
     txt('8,192',351,75,34,blue)
     txt('48 – 52 Hz',918,75,32,ink)
   })
   alpha(win(t,27,28.19,.27),()=>{
     txt('1 s',265,541,28,ink)
     txt('Δf = 2,000 / 8,192 ≈ 0.244 Hz',781,543,31,blue,639,'center',true)
     brace([B(9),496],[B(10),496],gold)
   })
   alpha(win(t,28.02,29.19,.33),()=>{
     txt('≈ '+u.raw.toFixed(3)+' Hz',654,66,34,wine)
     txt('P / median ≈ '+u.confidence.toFixed(2),716,548,29,gold,494)
   })
 })
 alpha(win(t,28.76,31.2,.42),()=>{
   const c=ramp(t,28.92,1.2,29.46,1.84,29.85,2.5,30.39,3.5)
   const X=c=>193+c*208
   const limit=X(2.5)
   const Y=194
   segment([X(0),Y],[X(4),Y],pale,2.1)
   segment([limit,Y],[X(4),Y],blue,7.2)
   segment([limit,Y-37],[limit,Y+37],gold,3.2)
   pin(g,[X(c),Y],c<2.5?wine:blue,9)
   txt('2.5',limit,263,29,gold)
   txt(c.toFixed(2),X(c),132,29,c<2.5?wine:blue)
   words('門檻示例','Gate example',284,58,22,pale,343)
   const old=50,raw=50+ramp(t,29,.38,30.19,.38,30.88,.95)
   const candidate=(old+raw)/2,updated=gate(old,raw,c)
   const x=f=>210+(f-50)*840
   segment([210,424],[1050,424],gray,2)
   const valueX=x(updated)
   segment([210,424],[valueX,424],blue,5)
   ring([210,424],7,gray)
   ring([x(raw),424],9,gold,3)
   alpha(smooth(t,29.87,30.44),()=>ring([x(candidate),424],15,wine,2.5))
   pin(g,[valueX,424],blue,8)
   txt(raw.toFixed(2)+' Hz',x(raw),376,26,gold,198)
   txt(updated.toFixed(2)+' Hz',valueX,492,30,blue,212)
   const note=c<2.5?['保留','Hold']:candidate-old>.25?['限幅','Capped']:['折半','Halfway']
   words(...note,926,547,24,blue,232)
 })
}
function continuous(g,t){
 const {alpha,txt,segment,curve,words}=g
 const p=[287,306]
 const x=k=>480+k*309
 const arg=q=>PI*(q<1?q*3:3+(q-1)*3.015)
 const v=clamp((t-30.8)/1.4)*2
 const q=pointer(g,p,143,arg(v),blue)
 alpha(1,()=>{
   segment([480,306],[1098,306],rule,2)
   segment([x(1),139],[x(1),468],gold,2.3,[5,6])
   curve(line(0,v,191,k=>[x(k),306-130*sin(arg(k))]),wine,4)
   const pt=[x(v),306-130*sin(arg(v))]
   segment(q,pt,pale,1.7,[6,5]);pin(g,pt,wine)
   words('相位連續','Continuous phase',649,73,27,ink,461)
   txt('φ → φ + 2π f / f',751,545,30,wine,425,'right',true)
   txt('s',751,557,21,wine,42,'left',true)
 })
}

const compareNames=[['只有陷波','Notch only'],['固定諧波','Fixed'],['追蹤諧波','Tracked']]
function score(g,t){
 const {alpha,words,txt,curve,segment,brace,ring}=g
 const a=base(),start=6320+180*clamp((t-31.92)/2.77)
 const center=289
 const x=j=>113+1054*j/160
 const clean=line(0,160,161,j=>[x(j),center-138*value(a.clean,start+j)])
 const out=line(0,160,161,j=>[x(j),center-138*value(a.out,start+j)])
 const k=smooth(t,32.14,32.97)
 alpha(1-smooth(t,33.81,34.63),()=>{
   segment([113,center],[1167,center],rule,2)
   trace(g,clean,blue,3.7,.12,center)
   alpha(k,()=>curve(out,wine,3.3,[8,6]))
   const mark=smooth(t,32.88,33.84)
   for(let j=0;j<161*mark;j+=2)segment(clean[j],out[j],gold,2)
   const i=min(160,floor(160*mark));pin(g,out[i],gold,7.2)
   words('乾淨參考','Clean reference',303,82,25,blue,346)
   alpha(k,()=>words('重建訊號','Reconstruction',949,82,25,wine,354))
   alpha(win(t,32.79,33.97,.32),()=>txt('SNR = 10 log₁₀ ( Σ s² / Σ (s − ŝ)² )',638,513,34,ink,938,'center',true))
 })
 alpha(win(t,33.8,35.26,.36),()=>{
   const x0=201,X=j=>x0+900*j/121
   const path=line(0,121,122,j=>[X(j),306-79*value(a.filtered,start+j)])
   trace(g,path,blue,3.7)
   const v=smooth(t,33.84,34.85)
   pin(g,path[floor(121*v)],wine)
   words('固定陷波仍然啟用','Fixed notch stays on',647,107,28,blue,615)
   words('關掉自適應更新','Adaptation off',649,504,26,gray,454)
 })
}
function medians(g,t){
 const {alpha,words,txt,curve,segment,brace,ring,halo}=g
 const move=smooth(t,35.35,36.23)
 const left=147,right=1127,h=306
 const single=smooth(t,37.55,38.01)
 const x=k=>left+980*k/6
 const y=d=>438-12.4*(d+12)
 alpha(1-move,()=>{
   for(let j=0;j<12;j++){
     const p=clamp((t-34.72)*1.73-j*.04)
     const Y=131+j*32
     segment([x(0),Y],[x(6*p),Y],rule,6.2)
     if(p>1/3)segment([x(2),Y],[x(6*p),Y],blue,5)
     if(p>0)ring([x(6*p),Y],5.6,blue)
   }
   alpha(smooth(t,35,35.31),()=>{
     for(const k of [0,2,6])txt(k+' s',x(k),543,26,ink,124)
     words('12 條合成通道','12 synthetic channels',647,65,26,blue,553)
   })
 })
 alpha(move*(1-single),()=>{
   segment([159,y(0)],[1120,y(0)],gold,2.2,[7,5])
   txt('0 dB',94,y(0),24,gold,115)
   for(let j=0;j<3;j++){
     const x0=282+j*324,v=R.median[j]
     const color=[pale,blue,wine][j]
     const k=smooth(t,[35.45,36.16,36.89][j],[36.42,36.94,37.43][j])
     const top=y(v*k)
     segment([x0,y(0)],[x0,top],color,7)
     ring([x0,y(0)],5,color)
     if(k>0)pin(g,[x0,top],color,9)
     alpha(k,()=>txt(signed(v),x0+(j===2?83:0),top+(v<0?44:-41),30,color,173))
     words(...compareNames[j],x0,551,24,color,296)
   }
   words('通道中位數','Channel median',322,76,23,ink,358)
   alpha(win(t,37.27,38.09,.27),()=>{
     const a=R.median[1],b=R.median[2]
     brace([792,y(a)],[792,y(b)],gold)
     txt('+ 2.68 dB',818,327,29,gold,255)
   })
 })
}
function driftScores(g,t){
 const {alpha,words,txt,segment,curve,brace,ring,halo}=g
 const start=smooth(t,37.85,38.29)
 const switchTo=smooth(t,38.46,39.02)
 const full=smooth(t,39.93,40.89)
 const rest=smooth(t,40.83,41.65)
 const X=k=>147+99*k
 const f=s=>50+.28*sin(tau*s/7.5)+.025*s
 const Y=u=>425-399*(u-49.82)
 const a=[2,2.8,5,5.9,7.7,8.6]
 const top=mix(192,129,switchTo)
 alpha(start*(1-switchTo),()=>{
   const extent=10*smooth(t,37.63,38.79)
   curve(line(0,extent,202,v=>[X(v),Y(f(v))]),wine,4.2)
   for(let i=0;i<37;i++){
     const time=1999/fs+i*.25
     if(time>extent)continue
     segment([X(time),Y(f(time))],[X(time),468],blue+'47',1.9)
     ring([X(time),468],4.5,blue)
   }
   txt('49.859 – 50.516 Hz',359,89,28,wine,404)
   txt('RMSE ≈ 0.118 Hz',868,89,28,blue,385)
   words('37 次獲接受的更新','37 accepted updates',660,554,25,blue,525)
 })
 const mark=smooth(t,38.72,39.32)
 alpha(mark,()=>{
   const y=127
   segment([X(0),y],[X(10),y],rule,10)
   const winCol=full>.55&&rest<.44?blue:gray
   segment([X(1.2),y],[X(10),y],winCol,9)
   for(let j=0;j<6;j+=2){
     const delta=rest>.5?.03*Math.atanh(.9):0
     g.c.save();g.c.lineCap='butt'
     segment([X(a[j]-delta),y],[X(a[j+1]+delta),y],rest>.5?rule:wine,15)
     g.c.restore()
   }
   for(const v of [1.2,10])txt(v+' s',X(v),164,22,pale,122)
   const title=rest>.5?['休息時的包絡中位數','Median rest envelope']:full>.54?['所有評分時段','All scored intervals']:['活動時段','Active intervals']
   words(...title,655,59,24,ink,596)
   const x=score=>mix(845+27*score,438+1.16*score,rest)
   const origin=x(0)
   segment([origin,201],[origin,530],pale,1.9,[6,5])
   for(let j=0;j<3;j++){
     const y=246+109*j
     const v=mix(R.active[j],R.all[j],full)
     const dx=mix(27*v,1.16*R.rest[j],rest)*mark
     const end=origin+dx
     const col=[pale,blue,wine][j]
     words(...compareNames[j],186,y,24,col,247)
     segment([origin,y],[end,y],col,7)
     pin(g,[end,y],col,8.7)
     const str=rest>.51?signed(R.rest[j],1)+' μV':signed(full>.5?R.all[j]:R.active[j])+' dB'
     const vis=(1-sin(PI*rest))*(1-sin(PI*full))
     alpha(vis,()=>txt(str,rest>.51?end+101:1045,y,27,col,189))
   }
   alpha(1-rest,()=>txt('0 dB',origin,557,25,pale,145))
 })
}
function amplitude(g,t){
 const {alpha,ring,segment,txt,words,curve,brace}=g
 const first=113,span=1052,k=smooth(t,41.74,43.03)
 const a=base(),shift=ramp(t,41.82,421,43.86,789)
 const height=207,zero=mix(311,461,k)
 const Y=q=>zero-q*height
 const transform=1-smooth(t,43.66,44.49)
 const X=q=>first+span*q/240
 alpha(transform,()=>{
   const source=line(0,240,241,j=>{
     const q=value(a.out,shift+j)
     return [X(j),Y(mix(q,q*q,k))]
   })
   segment([first,zero],[1165,zero],gray,2)
   for(const [j,p] of source.entries())if(!(j%2))segment([p[0],zero],p,wine+'60',2)
   trace(g,source,wine,2.7)
   const r=smooth(t,42.9,43.89)
   const mean=line(0,240*r,180,j=>[X(j),Y(sq(value(a.rmsEnvelope,shift+j)))])
   const rms=line(0,240*r,180,j=>[X(j),Y(value(a.rmsEnvelope,shift+j))])
   curve(mean,gold,3.4);curve(rms,blue,4);pin(g,rms.at(-1),blue)
   txt('e → e²',337,73,33,wine,294,'center',true)
   alpha(k,()=>txt('q ← (1 − α) q + α e²',867,73,32,ink,538,'center',true))
   alpha(r,()=>txt('RMS = √q',637,537,33,blue,360,'center',true))
 })
 const weight=smooth(t,43.69,44.36)*(1-smooth(t,46.92,47.52))
 alpha(weight,()=>{
   const u=smooth(t,43.89,45.03),begin=smooth(t,45.74,46.56)
   const n=180*u
   const X=k=>179+4.88*k,Y=v=>453-306*v
   const decay=Math.exp(-.02),alpha0=1-decay
   const path=line(0,n,ceil(n)+1,v=>[X(v),Y(decay**v)])
   for(let i=0;i<=n;i+=3)segment([X(i),453],[X(i),Y(decay**i)],blue+'64',3)
   segment([179,453],[1112,453],pale,1.8)
   trace(g,path,blue,4)
   const rectWidth=100*4.88
   alpha(win(t,44.85,46.05,.27),()=>{
     rect(g,179,300,rectWidth,153,wine+'1C')
     curve([[179,453],[179,300],[179+rectWidth,300],[179+rectWidth,453]],wine,3)
     txt('(2 − α) / α ≈ 100',891,180,31,wine,399,'center',true)
   })
   alpha(win(t,44.12,45.64,.3),()=>{
     brace([179,497],[X(50),497],gold)
     segment([X(50),Y(1/Math.E)],[X(50),453],gold,2.5,[6,5])
     pin(g,[X(50),Y(1/Math.E)],gold)
     txt('50',X(25),550,28,gold)
     txt('1 / e',X(50),Y(1/Math.E)-42,27,gold)
   })
   alpha(1-begin,()=>txt('τ = 25 ms',597,70,34,ink))
   alpha(begin,()=>{
     const index=floor(8*clamp(t-46))
     txt('1 − (1 − α)',732,70,36,ink,340,'right',true)
     txt('n + 1',737,51,23,ink,120,'left',true)
     txt('n = '+index,734,205,30,wine)
     txt('Σ w ≈ '+(1-decay**(index+1)).toFixed(3),867,264,29,wine,374)
     for(let i=0;i<=index;i++)segment([X(i),453],[X(i),Y(decay**i)],wine,3)
   })
   words('樣本距離','Samples ago',893,547,22,pale,333)
 })
}
function aligned(g,t){
 const {alpha,words,txt,curve,segment,brace,ring}=g
 const first=smooth(t,46.94,47.5)
 const k=smooth(t,47.78,48.77)
 const X=i=>141+2.23*i
 const Y=q=>446-272*q
 const alphaE=1-Math.exp(-.02)
 const expRMS=j=>Math.sqrt(max(0,1-Math.pow(1-alphaE,j)))
 const recRMS=j=>Math.sqrt(clamp(j/200))
 alpha(first,()=>{
   const until=410*smooth(t,46.91,47.91)
   for(const [v,c] of [[0,blue],[1,wine]]){
     const q=line(0,until,212,j=>[X(j),Y(v?recRMS(max(0,j-104+48*k)):expRMS(max(0,j-104)))])
     curve(q,c,3.8,v?[7,5]:[])
     pin(g,q.at(-1),c)
   }
   txt('25 ms',303,113,26,blue,209)
   txt('200',902,113,26,wine,208)
   words('階躍示例','Step example',640,64,25,ink,438)
   segment([X(104),161],[X(104),465],pale,1.5,[5,5])
   brace([X(104-48*k),492],[X(104),492],gold)
   alpha(k,()=>{
     txt('48',X(80),546,26,gold)
     words('研究中對齊後','Aligned in study',802,350,23,ink,390)
     txt('r ≈ 0.9943',810,422,33,blue,285)
   })
 })
}
function timing(g,t){
 const {alpha,words,txt,segment,curve,ring,brace}=g
 const entry=smooth(t,48.71,49.55)
 const shrink=smooth(t,51.38,52.24)
 const X=u=>209+874*u/mix(32,406,shrink),zero=209
 alpha(entry,()=>{
   alpha(win(t,48.79,50.42,.31),()=>{
     const v=smooth(t,48.89,49.87)
     for(let j=0;j<60*v;j++){
       const x=156+16.4*j,h=j<3?25:78
       segment([x,329],[x,329-h],j<3?rule:blue,5)
       ring([x,329-h],4,blue)
       for(let i=0;i<6;i++)segment([x,406+8*i],[x+9,406+8*i],pale,2)
     }
     txt('60 × 500 = 30,000',646,139,39,ink,616)
     words('每組 500 個樣本','500 samples per group',621,541,24,pale,468)
   })
   alpha(smooth(t,49.95,50.52),()=>{
     for(let i=0;i<2;i++){
       const h=170+153*i,col=i?wine:blue
       const q=i?R.total:R.fast
       const d=smooth(t,i?50.82:49.96,i?51.51:50.77)
       alpha(d,()=>{
         const x=X(q[0]*d)
         segment([zero,h],[x,h],col,8)
         segment([x,h],[X(q[1]*d),h],col,2.1,[5,6])
         pin(g,[x,h],col,8.2)
         ring([X(q[1]*d),h],8.8,col,2.6)
         alpha(1-shrink,()=>{
           txt(q[0].toFixed(2)+' μs',x,h-44,27,col,184)
           txt(q[1].toFixed(2)+' μs',X(q[1]*d),h+48,25,col,176)
         })
         words(...(i?['整次呼叫','Total call']:['快速路徑','Fast path']),135,h-17,22,col,183)
       })
     }
     alpha(1-shrink,()=>{
       words('實心為中位數，空心為第 99 百分位','Solid median, open 99th percentile',656,64,23,ink,667)
       alpha(smooth(t,50.83,51.22),()=>txt('57 / 30,000',637,500,34,gold))
     })
     alpha(shrink,()=>{
       const r=smooth(t,51.73,52.79),peak=X(R.updates[1]*r),x=X(R.updates[0]*r)
       segment([zero,438],[x,438],gold,7.4)
       pin(g,[x,438],gold,8)
       segment([x,438],[peak,438],gold,2,[6,6])
       ring([peak,438],8.2,gold,3)
       words('57 次獲接受的更新','57 accepted updates',741,141,25,ink,528)
       alpha(smooth(t,52.08,52.56),()=>{
         words('中位數','Median',556,299,23,gold,224)
         txt('161.15 μs',556,369,28,gold,264)
         words('觀察最大值','Observed maximum',1003,299,23,gold,315)
         txt('375.45 μs',1003,369,28,gold,273)
       })
       alpha(win(t,52.86,54.12,.35),()=>{
         words('單一主機紀錄','One host run',632,546,25,pale,371)
         const v=smooth(t,53.03,53.92)
         brace([peak,484],[peak+113*v,484],pale)
         txt('?',peak+65,539,34,ink)
       })
     })
   })
 })
}
const simpleWave=(src,x0,x1,y,h,entry,offset)=>line(0,160*entry,241,j=>[mix(x0,x1,j/160),y-h*value(src,offset+j)])
function provenance(g,t){
 const {alpha,txt,words,segment,curve,ring,brace}=g
 const a=base(),offset=6140+225*clamp((t-53.82)/2.92)
 const blend=smooth(t,53.59,54.52),hide=smooth(t,55.48,56.65)
 alpha(blend,()=>{
   const p= simpleWave(a.input,151,1133,401,61,blend,offset)
   trace(g,p,wine,3.4,.065,401)
   const q=simpleWave(a.clean,151,1133,179,66,blend,offset)
   alpha(1-hide,()=>trace(g,q,blue,3.4,.08,179))
   const pick=clamp((t-54.02)/2.47)
   const j=floor(240*pick)
   segment(q[j],p[j],gold,1.8,[5,7]);pin(g,p[j],wine)
   alpha(1-hide,()=>pin(g,q[j],blue))
   alpha(hide,()=>{
     segment([151,179],[1133,179],gray,2,[5,6])
     const lo=clamp((t-55.59)/1.32)
     for(let i=0;i<5;i++){
       const path=line(0,1,161,z=>[151+982*z,179+38*sin(tau*(z*4+i/5+lo))*sin(PI*z)])
       curve(path,blue+'36',1.75)
     }
     txt('?',646,178,48,ink,83)
   })
   alpha(win(t,54.03,55.31,.25),()=>words('已知乾淨參考','Known clean reference',632,61,24,blue,450))
   alpha(win(t,55.12,56.17,.27),()=>words('合成替代訊號','Synthetic substitute',632,61,24,gold,461))
   alpha(win(t,56.11,57,.3),()=>words('未知原訊號','Unknown original',632,61,24,ink,461))
 })
}
function tests(g,t){
 const {alpha,txt,words,curve,ring,segment,brace}=g
 const a=tone(1)
 const first=smooth(t,56.82,57.85)
 const reveal=smooth(t,57.78,58.42)
 const merge=smooth(t,58.84,59.75)
 const Y1=mix(193,301,first),Y2=mix(435,301,first)
 const off=6000+124*clamp((t-56.69)/1.41)
 alpha(1-reveal,()=>{
   const top=simpleWave(a.out,141,1139,Y1,137,1,off),bottom=simpleWave(a.out,141,1139,Y2,137,first,off)
   trace(g,top,blue,4)
   trace(g,bottom,wine,3.1,0,0,[7,5])
   pin(g,bottom.at(-1),wine)
   words('重設後重合','Same after reset',640,82,27,ink,416)
   for(let j=0;j<10*first;j++)ring([424+48*j,533],7.6,blue)
 })
 alpha(reveal,()=>{
   const v=clamp((t-57.83)/1.1)
   const Y=f=>375-(f-50)*318
   const points=[[157,Y(50)],[340,Y(50)],[340,Y(50.25)],[525,Y(50.25)],[705,Y(50.25)],[905,Y(50.25)],[1117,Y(50.25)]]
   alpha(1-merge,()=>{
     const q=slice(points,6*v)
     curve(q,blue,4);pin(g,q.at(-1),blue)
     for(let j=0;j<3;j++){
       const x=525+180*j
       const y=Y([50.56,50.82,50.49][j])
       alpha(smooth(v,.12+j*.16,.34+j*.16),()=>{
         g.cross([x,y],9,wine);segment([x,y+9],[x,Y(50.25)],gray,1.4,[5,7])
       })
     }
     words('信心不足，維持頻率','Low confidence holds the frequency',640,65,25,ink,677)
     txt('50.25 Hz',901,377,29,blue,246)
   })
   alpha(merge,()=>{
     const angle=(t-59)*tau
     const path=line(0,1,221,z=>[134+1012*z,317-105*sin(7*PI*z+angle)])
     trace(g,path,wine,4,.08,317)
     txt('100 Hz',650,96,34,wine)
     txt('?',649,517,46,gold)
   })
 })
}
function experimentPlot(g,a,t=1,slip=0,noText=false){
 const {alpha,segment,ring,brace,curve}=g
 const txt=noText?()=>{}:g.txt,words=noText?()=>{}:g.words
 const h=60+(a.mode===0?-22:0),x0=114,x1=1166
 const offset=6250+slip
 const X=f=>x0+(f-40)*(x1-x0)/100
 const peak=Math.max(.68,...a.spectrum.map(q=>q[2]))
 const Y=v=>499-v*(152/peak)
 const y=201
 segment([x0,y],[x1,y],rule,1.9)
 const path=(src)=>simpleWave(src,x0,x1,y,h,1,offset)
 trace(g,path(a.clean),blue,3,0,y,[7,6]);trace(g,path(a.out),wine,3.55,.08,y)
 const j=floor(240*clamp(t))
 const mark=path(a.out)[j]
 pin(g,mark,wine)
 segment([mark[0],mark[1]],[mark[0],272],gold,1.7,[4,5])
 const two=modes[a.mode]
 words(...two,303,64,26,wine,467)
 words('乾淨目標','Clean target',928,64,25,blue,424)
 segment([x0,499],[x1,499],gray,2)
 for(const [freq,raw,out,clean] of a.spectrum){
   const x=X(freq)
   if(clean>.004)segment([x-3.2,499],[x-3.2,Y(clean)],blue,4.1)
   if(out>.004)segment([x+3.2,499],[x+3.2,Y(out)],wine,4.1)
 }
 const x=X(a.toneHz),q=Y(a.amps[2])
 ring([x-3.2,Y(.32)],7.2,blue,2.7);pin(g,[x+3.2,q],wine,7.1)
 for(const f of [50,73,100,128])txt(f,X(f),531,25,f===a.toneHz?gold:pale,114)
 txt('Hz',1184,530,23,pale,68)
 const score=signed(a.snr)+' dB'
 txt(score,264,316,28,ink,253)
 txt(a.toneHz+' Hz      '+a.amps[0].toFixed(3)+'  →  '+(a.amps[2]<.0005?'< 0.001':a.amps[2].toFixed(3)),863,314,28,ink,532,'center',true)
 alpha(1,()=>{
   const note=(a.mode>=2?'μ = '+rates[a.rate]+'     ':'')+(a.course?(g.lang==='zh'?'漂移':'f(t)'):'50 Hz')
   txt(note,598,581,24,pale,480)
 })
}
export const lab={
 chapter:10,
 title:['保留哪一個音調？','Which tone survives?'],
 intro:['獨立合成例子，從帶通後的訊號開始。藍色虛線是目標，酒紅實線是所選輸出。下方頻譜與訊噪比取自最後一秒。步幅只影響兩種自適應方法。','This separate synthetic example starts after band-pass filtering. Compare the dashed blue target with the solid wine output. The spectrum and score use the last second. Step size affects only the two adaptive modes.'],
 controls:[
   {key:'course',label:['嗡聲','Hum'],value:defaults.course,options:courses.map((v,i)=>[i,...v])},
   {key:'mode',label:['方法','Method'],value:defaults.mode,options:modes.map((v,i)=>[i,...v])},
   {key:'tone',label:['保留音調','Wanted tone'],value:defaults.tone,options:wanted.map((v,i)=>[i,v+' 赫茲',v+' Hz'])},
   {key:'rate',label:['步幅','Step size'],value:defaults.rate,options:rates.map((v,i)=>[i,v+'',v+''])}
 ],
 readout(p){
   const a=experiment(p),k=a.toneHz,f=a.amps[2].toFixed(4),s=signed(a.snr)
   return ['目標振幅為 0.3200。輸出在 '+k+' 赫茲的振幅為 '+f+'。重建訊噪比為 '+s+' 分貝。','Target amplitude 0.3200. Output amplitude at '+k+' Hz is '+f+'. Reconstruction SNR is '+s+' dB.']
 }
}
function experimentFilm(g,t){
 const x=clamp((t-60)/4.86)
 const p=t<61?base():t<63?tone():tone(1)
 // Sweep between two measurements. Never report a score for a blended signal.
 const target=t<62?61:63,step=smooth(t,target-.29,target+.31)
 if(step<=0||step>=1)experimentPlot(g,p,x,174*x)
 else{
   const l=target===61?base():tone(),r=target===61?tone():tone(1)
   const bound=59+1152*step
   clipped(g,37,23,bound-37,579,()=>experimentPlot(g,r,x,x*174,true))
   clipped(g,bound,23,1243-bound,579,()=>experimentPlot(g,l,x,x*174,true))
   const noop=()=>{}
   // Label the full plot outside the scanline clips, keeping changing values hidden.
   const labels={...g,segment:noop,curve:noop,halo:noop,ring:noop,
     txt:(str,X,Y,...rest)=>g.alpha(Y===531?1:1-sin(PI*step),()=>g.txt(str,X,Y,...rest))}
   experimentPlot(labels,step<.5?l:r,x,x*174)
   g.alpha(sin(PI*step),()=>{
     g.segment([bound,104],[bound,505],gold,2.3,[4,6])
     pin(g,[bound,499],gold,6)
   })
 }
 const pulse=win(t,62.68,63.7,.45)
 g.alpha(pulse,()=>{
   const k=smooth(t,62.72,63.27)
   const x=114+10.52*mix(128-40,100-40,k)
   g.ring([x,421],23,blue,2.8)
   g.ring([x,421],33+18*sin(PI*k),blue+'67',2.1)
 })
}
export function finalAnswer(c,s){experimentFilm(pen(c,s.lang),65)}
const offsets=[0,7,11,16,25,32,42,49,54,57,60]
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params){experimentPlot(g,experiment(s.params));return}
 const t=offsets[s.chapter]+s.cue+s.u
 const scene=(lo,hi,w,fn)=>{if(t>lo&&t<hi)g.alpha(win(t,lo,hi,w),()=>fn(g,t))}
 scene(-1,7.28,.58,introduction)
 scene(6.72,11.32,.59,common)
 scene(10.62,16.41,.68,notch)
 scene(15.59,20.37,.68,rotations)
 scene(19.67,25.32,.58,learning)
 scene(24.71,26.39,.58,drift)
 scene(25.68,31.26,.58,tracker)
 scene(30.72,32.42,.57,continuous)
 scene(31.69,35.3,.66,score)
 scene(34.65,38.51,.48,medians)
 scene(37.57,42.37,.63,driftScores)
 scene(41.6,47.58,.66,amplitude)
 scene(46.89,49.37,.56,aligned)
 scene(48.66,54.4,.61,timing)
 scene(53.63,57.28,.54,provenance)
 scene(56.78,60.29,.54,tests)
 scene(59.62,66,.64,experimentFilm)
}
