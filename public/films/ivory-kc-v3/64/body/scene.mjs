// A single bookkeeping term links the empty counter, withdrawals and the final answer.
// All motion uses model states or the separate labeled teaching cases in data.mjs.
import {population,saved,pairs,article,wells,isolated,rest,share,scores,supply,roots,ranked,policies,signed,sample,gaps,mean} from './data.mjs'
export {lab} from './data.mjs'
export const nativePalette=true,landing=[348,303],offsets=[1,13,25,35,46,57]
const {sin,cos,PI,exp,max,min,abs,round,floor,sqrt,log,atan2,hypot}=Math,turn=2*PI
const wine='#7A1E3A',blue='#086C70',ink='#231F23',grey='#5E5256',rule='#BBAD9F',gold='#875607',leaf='#365E4A',paper='#FBF6E9'
const unit=x=>min(1,max(0,x)),M=(x,y,u)=>x+u*(y-x),S=(v,l=0,r=1)=>{const u=unit((v-l)/(r-l));return u*u*(3-2*u)}
const span=(q,a,b,w=.3)=>S(q,a,a+w)*(1-S(q,b-w,b))
const xy=(a,b,t)=>[M(a[0],b[0],t),M(a[1],b[1],t)],shift=(a,x,y=0)=>[a[0]+x,a[1]+y]
const polar=(p,r,a)=>shift(p,r*cos(a),-r*sin(a))

const rate=(x,l,r)=>unit((x-l)/(r-l))
function brush(c,L){
 c.lineJoin=c.lineCap='round'
 function fade(a,f){
  if(a<.001)return
  const old=c.globalAlpha;c.globalAlpha*=unit(a);f();c.globalAlpha=old
 }
 function curve(fn,col=wine,w=3,n=100,end=1,start=0,dash=[]){
  if(end<=start)return
  c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath()
  for(let k=0;k<=n;k++)c[k?'lineTo':'moveTo'](...fn(M(start,end,k/n)))
  c.stroke();c.setLineDash([])
 }
 function seg(a,b,col=grey,w=2,dash=[]){
  c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath()
  c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([])
 }
 function arrow(a,b,col=ink,w=4){
  const x=b[0]-a[0],y=b[1]-a[1],l=hypot(x,y)
  if(l<1)return
  const angle=atan2(-y,x),r=min(l*.48,w*3.3)
  seg(a,b,col,w)
  for(const s of [-1,1])seg(b,polar(b,r,angle+PI+s*.49),col,w)
 }
 function dot(p,r=6,col=gold){c.fillStyle=col;c.beginPath();c.arc(...p,r,0,turn);c.fill()}
 function halo(p,r=8,col=gold){
  dot(p,2.55*r,col+'13');dot(p,1.7*r,col+'25');dot(p,r+2,paper);dot(p,r,col)
 }
 function ring(p,r,col=rule,w=2){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(...p,r,0,turn);c.stroke()
 }
 function text(str,x,y,r=28,col=ink,m=1020){
  if(c.globalAlpha<=.5)return
  c.font='500 '+r+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
  const alpha=c.globalAlpha;c.globalAlpha*=S(alpha,.5,.8)
  c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y,m);c.globalAlpha=alpha
 }
 function words(z,e,x,y,col=ink,size=25,w=380){
  if(L!=='en')text(z,x,y-(L==='both'?.65*size:0),size,col,w)
  if(L!=='zh')text(e,x,y+(L==='both'?.65*size:0),size,col,w)
 }
 function brace(a,b,col=gold,w=2.5){
  seg(a,b,col,w)
  const x=a[0]===b[0]?8:0,y=x?0:8
  for(const p of [a,b])seg(shift(p,-x,-y),shift(p,x,y),col,w)
 }
 function trace(fn,x,col=gold,r=7){
  for(let i=11;i>0;i--)seg(fn(max(0,x-i*.005)),fn(max(0,x-(i-1)*.005)),col+'93',(13-i)*.55)
  halo(fn(x),r,col)
 }
 return {c,fade,curve,seg,arrow,dot,halo,ring,text,words,brace,trace}
}

const sky='#287E97',sun='#D69722'
const tick=(g,p,q,col=gold,r=8)=>g.ring(p,r*(2+.35*sin(5*q)),col+'93',2)
function poly(g,pts,fill,stroke=undefined,w=1.5){
 const c=g.c;c.fillStyle=fill;c.beginPath()
 pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.closePath();c.fill()
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}


function traveler(g,p,col=wine,r=19,theta=0){
 const rot=a=>polar(p,r,a+theta)
 g.dot(p,1.15*r,paper)
 poly(g,[rot(0),rot(2.27),polar(p,.33*r,theta+PI),rot(-2.27)],col,col,1.5)
 g.dot(p,.18*r,paper)
}
function well(g,o,n,r=148,q=0,c=1){
 const k=unit(n/5),u=M(.16,.88,sqrt(k))
 g.dot(o,r+13,blue+'0A')
 for(let j=0;j<3;j++)g.ring(o,r+(j-1)*6,blue+(j===1?'BE':'40'),j===1?3:1.5)
 for(let j=0;j<50;j++)g.seg(polar(o,r+7,turn*j/50),polar(o,r+(j%5?11:16),turn*j/50),blue+'91',1.8)
 g.curve(t=>polar(o,r-8,PI/2-turn*t),blue,5,95,c)
 g.dot(o,r*u,blue+'25')
 for(let i=0;i<4;i++){
  const a=turn*i/4+.6*q
  g.curve(t=>polar(o,r*u*(.86+.09*sin(4*t+.7*q)),a+t*1.27),blue+'A1',2.2,32)
  g.dot(polar(o,r*u*(.86+.09*sin(.7*q)),a),4,blue)
 }
 g.dot(o,r*.62,paper)
 g.text('n = '+(n===0||n===5?n:n.toFixed(2)),...o,r*.257,wine)
}
function courier(g,p,b,u,col=gold,dy=-95,r=10){
 const path=t=>shift(xy(p,b,t),0,dy*sin(PI*t))
 g.curve(path,col+'45',2,54,1,0,[6,6])
 g.fade(S(u,0,.07)*(1-S(u,.95,1)),()=>g.trace(path,u,col,r))
}
const tag=(g,z,e,x=930,y=550)=>g.words(z,e,x,y,grey,22,490)
const visitor=[952,303],lip=shift(landing,170)
function opening(g,q){
 const {fade,words,text}=g
 well(g,landing,0,148,q)
 traveler(g,visitor,wine,46,PI)
 g.ring(visitor,73,wine+'34',2)
 g.ring(visitor,76+10*sin(q*4),wine+'49',2)
 const u=S(q,1,1.94)
 g.fade(1-S(q,1.96,2.33),()=>text('?',698,141,46+14*u,gold))
 for(let i=0;i<5;i++)courier(g,lip,[877,303],rate(q,1.82+i*.63,2.61+i*.63),gold,-95,11)
 fade(S(q,2.92,3.44),()=>{
  words('資源節點','Resource node',348,540,blue,28)
  words('代理','Agent',952,441,wine,28)
 })
 fade(S(q,3.91,4.47),()=>words('古典代理模型','Classical agent model',679,83,ink,29))
}
function band(g,x,y,w,h,col){
 if(w<=0||h<=0)return
 poly(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col)
}
function drain(g,q){
 const {seg,fade,words,text,brace}=g
 const f=q<6?0:q<9.94?S(q,8.06,8.8):1+27*rate(q,9.94,10.95)+S(q,11,11.44)+7*rate(q,11.44,12.98)
 const i=floor(f+1e-7),n=q<6?5*S(q,4.84,5.83):isolated[i].n, h=.08*(n+.5)
 const bar=585,base=284,k=103,x=bar+n*k,extra=S(q,6.21,6.87),right=x+extra*.5*k
 well(g,landing,n,148,q)
 fade(S(q,4.9,5.45),()=>tag(g,'單井示例 · 暫停補充','One well · No refills',348))
 const form=S(q,5.87,6.32)
 fade(form,()=>{
  seg([bar,base+17],[bar+5.5*k,base+17],rule,1.8)
  band(g,bar,base-18,x-bar,35,blue)
  for(let j=1;j<n;j++)seg([bar+k*j,base-18],[bar+k*j,base+16],paper,3)
  band(g,x,base-18,right-x,35,sun)
  const t=S(q,7,7.89)
  fade(extra,()=>text('E = '+n.toFixed(2)+' + 0.5',873,148,39,ink))
  fade(t,()=>{
   const w=h*k*t,l=right-w
   band(g,l,base-18,w,35,wine)
   brace([l,base+30],[right,base+30],wine,2.5)
   seg([(l+right)/2,base+30],[881,394],wine+'A4',1.9)
   text('8% × '+(n+.5).toFixed(2)+' = '+h.toFixed(2),874,438,37,wine)
   text('n → '+max(0,n-h).toFixed(2),874,528,32,blue)
  })
  fade(1-t,()=>words('額外半個單位','An extra half',873,438,gold,27))
 })
 const u=q<9?rate(q,7.9,8.94):q<9.94?rate(q,9,9.94):unit((f%1))
 fade(S(q,7.81,8.08),()=>courier(g,shift(landing,0,170),[577,442],u,gold,-67,5+12*h))
 fade(S(q,11.5,12.47),()=>{
  const w=2+7*S(q,11.6,12.38)
  g.ring([x+.25*k,base],45+5*sin(q*5),gold,w)
 })
}
function choice(g,q){
 const {fade,text,seg,brace,halo,words}=g
 const x=540,A=[300,255],B=[1020,255],p=[x,255]
 const e=S(q,12.83,13.75),r=S(q,16.92,17.85),penalty=S(q,18.24,19.42)
 const values=scores(penalty),win=values[1]>values[0]?1:0
 tag(g,'兩口井示例','Two-well example',641,551)
 for(const [i,v] of [A,B].entries()){
  const col=i?blue:wine
  fade(i?e:1,()=>{
   g.dot(v,65,col+'0F');g.ring(v,59,col,3);g.ring(v,64,col+'66',1.7)
   const l=shift(v,0,94),m=shift(p,0,94)
   fade(1-S(q,16.92,17.37),()=>text('2.2',...v,31,col))
   fade(S(q,13.91,14.46)*(1-S(q,14.98,15.59)),()=>{
    brace(m,xy(m,l,S(q,13.92,14.84)),gold)
    text('d = '+(i+1),(v[0]+x)/2,392,31,gold)
   })
   const t=S(q,14.98+i*.46,15.95+i*.46),y=434
   fade(t,()=>{
    const k=values[i]*134*t,u=v[0]-137
    seg([u,y],[u+274,y],rule,1.5)
    seg([u,y],[u+k,y],col,11)
    halo([u+k,y],7,col)
    fade(S(t,.90,1),()=>text(values[i].toFixed(2),v[0],383,36,col))
    if(penalty>0)seg([u+k,y+17],[u+scores(0)[i]*134,y+17],wine+'97',3,[4,5])
   })
  })
 }
 fade(S(q,14.93,15.56)*(1-S(q,17.85,18.28)),()=>text('E / (d + 0.1)',656,96,38,ink))
 fade(S(q,17.85,18.28),()=>text('E C / (d + 0.1)   −   '+penalty.toFixed(2)+' / (d₂ + 0.5)',654,96,35,ink))
 fade(S(q,16,16.62),()=>{
  const b=win?B:A,bend=shift(b,win?-72:72)
  const path=t=>shift(xy(p,bend,t),0,-33*sin(t*PI))
  g.curve(path,win?blue:wine,4,65)
  g.trace(path,(q*.92)%1,gold,6)
  g.ring(b,73+3*sin(4*q),gold,3)
 })
 traveler(g,p,wine,28,win?0:PI)
 fade(r,()=>traveler(g,xy([115,140],A,r),leaf,25))
 fade(S(q,18,18.62),()=>text('C = 1',640,450,29,blue))
}
function footprints(g,q){
 const {fade,seg,words,text}=g,p=[405,303],k=92
 const d=1+2.9*S(q,22.86,23.87)-1.9*S(q,24,24.93)
 const a=share(d),L=shift(p,-k),R=shift(p,k*d)
 for(const [j,v] of [L,R].entries()){
  const col=j?blue:wine
  fade(S(q,21.15,22.15),()=>{
   for(let i=9;i>0;i--)g.dot(v,17*i,col+'09')
   g.ring(v,117+11*sin(q*4),col+'5B',2)
  })
  seg(v,p,col,2.8,[5,4])
  traveler(g,v,col,24,j?PI:0)
 }
 g.dot(p,34,paper);g.ring(p,31,blue,4);g.halo(p,10,gold)
 fade(S(q,21,21.73),()=>words('同一口井','One well',405,97,ink,28))
 fade(S(q,21.84,22.6),()=>text('w = exp(−d² / 4.5)',411,536,31,ink))
 const o=[1018,309],u=S(q,21.95,22.86)
 for(let i=0;i<2;i++){
  const col=i?blue:wine
  g.curve(t=>polar(o,116,PI/2-turn*t),col,25,90,u*(i?1:a),u*(i?a:0))
  fade(u,()=>text(((i?1-a:a)*100).toFixed(1)+'%',1018,282+55*i,36,col))
 }
 fade(u,()=>text('w₁ / (w₁ + w₂)',1018,105,32,wine))
 fade(S(q,23.95,24.41),()=>words('總和固定','Fixed total',1018,530,ink,25))
}
function quality(g,q){
 const {words,text,fade,seg}=g
 const i=round(8*rate(q,25.05,25.58)),j=round(260*rate(q,25.62,26.96))
 const c=j?rest[j]:isolated[i].c
 well(g,landing,isolated[i].n,148,q,c)
 words('品質係數','Quality',348,81,blue,25)
 text('C = '+c.toFixed(3),348,539,35,blue)
 const base=489,x=632,top=124
 for(let i=0;i<50;i++){
  const b=[x+(i%10)*52,top+floor(i/10)*61]
  g.ring(b,12,rule,1.7)
  const h=unit(50*c-i)
  if(h>0)g.dot(b,11*sqrt(h),blue)
 }
 const u=S(q,25.87,26.44)
 if(j)words('暫停提取','Withdrawals paused',870,558,blue,23,510)
 else words('提取次數 '+i+' / 8','Withdrawals '+i+' / 8',870,558,blue,23,510)
 fade(1-u,()=>words('每格佔品質上限的 2%','Each ring holds 2% of full quality',870,base,ink,26,560))
 fade(u,()=>text('P = 0.02 C = '+(2*c).toFixed(2)+'%',870,base,33,gold))
}

function field(g,q){
 const {seg,text,words,fade,arrow,trace,halo}=g
 const X=x=>133+92*x,Y=y=>436-115*y
 const a=S(q,26.84,27.94),b=S(q,27.92,28.91),z=.2*S(q,28.93,29.93)
 const fn=t=>[X(9*t),Y(supply(9*t,z))],H=1.2+.57*S(q,33.87,34.84)-.57*S(q,35,35.87)
 const line=S(q,29.98,30.88),show=S(q,30.85,31.26)
 tag(g,'獨立示例 · 容量 10','Teaching example · Capacity 10',948,59)
 arrow([X(0),Y(0)],[X(10*a)+19,Y(0)],ink,2.6)
 arrow([X(0),531],[X(0),M(418,74,a)],ink,2.6)
 fade(a,()=>{
  text('R',1101,Y(0),32,ink)
  text('0',X(0)-28,Y(0),26,ink)
  text('10',X(10),Y(0)+34,26,ink)
  text('R (1 − R / 10)'+(z>0?' − '+z.toFixed(2)+' R':''),400,60,29,ink)
 })
 if(z>0)g.curve(t=>[X(9*t),Y(supply(9*t,0))],rule,2.3,110,1,0,[6,6])
 g.curve(fn,blue,4.7,112,b);if(b>0)trace(fn,b,blue,6)
 if(z>0)for(let j=2;j<9;j++)g.arrow([X(j),Y(supply(j,0))],[X(j),Y(supply(j,z))],blue+'77',2.6)
 const h=Y(H)
 fade(line,()=>{
  seg([X(0),h],[X(9.5*line),h],wine,3.8)
  text('H = '+H.toFixed(2),1097,h-33,30,wine)
 })
 fade(show,()=>{
  for(const x of roots(H)){
   const project=S(q,30.98,31.79)
   seg([X(x),h],[X(x),M(h,Y(0),project)],gold,2,[6,5])
   if(project<1)halo([X(x),M(h,Y(0),project)],5,gold)
   halo([X(x),h],8,gold)
   if(abs(H-1.2)<1e-8)fade(project,()=>text(''+round(x),X(x),Y(0)+33,26,gold))
  }
 })
 fade(span(q,31.79,33.9),()=>{
  for(const [left,right,delay]of [[2.45,5.73,31.9],[7.8,6.32,32.74],[1.8,.2,33.02]]){
   const f=rate(q,delay,delay+1.08),u=S(f)
   fade(S(f,0,.24),()=>{
    const p=t=>[X(M(left,right,t)),Y(0)]
    arrow(p(0),p(1),blue,3.5)
    halo(p(u),8,wine)
   })
  }
 })
 fade(S(q,33.75,34.15),()=>{
  const p=[X(4),Y(1.6)]
  g.ring(p,22+5*sin(q*5),gold,2.8);halo(p,6,gold)
  text('1.60',p[0],p[1]-49,28,gold)
 })
}
function ledger(g,q){
 const {seg,text,fade,words}=g
 const t=S(q,35.85,36.89),v=S(q,36.95,37.84),cost=S(q,37.9,38.81)
 const p=[315,299]
 well(g,p,2.6,108,q)
 const A=[673,299]
 for(let i=0;i<3;i++){
  const a=(i-1)*1.13,r=149+78*t
  const point=xy(polar(p,r,a),shift(A,0,(i-1)*112),v)
  fade(t,()=>traveler(g,point,i?blue:wine,23,PI))
 }
 fade(1-v,()=>words('幾個代理？','How many agents?',903,282,ink,32))
 fade(v,()=>{
  for(let j=0;j<3;j++){
   const path=h=>[M(702,1029,h),M(299+(j-1)*112,299,h)]
   g.curve(path,blue+'66',2.6,72)
   g.trace(path,rate(q,37.02+j*.19,38.49+j*.19),blue,8)
  }
  g.text('Σ',1105,296,68,wine)
  words('提取入帳','Collection',865,112,blue,27)
  fade(cost,()=>{
   g.arrow([1068,355],[1073,355+121*cost],wine,5)
   words('扣移動或等待成本','Less moving or waiting costs',900,535,wine,26,564)
  })
 })
}
// The vertical scale changes before switching metrics. A point is plotted only
// for an archived row. Between columns each mark moves to its next position.
function sweep(g,q){
 const {fade,seg,words,text,halo,brace}=g
 const mag=S(q,39.85,40.84),relax=S(q,41.85,42.18)
 const rescale=mag*(1-relax),per=S(q,42.2,42.91),fair=S(q,43.89,44.63)
 const x=n=>135+(n-2)*92
 const low=92.5*rescale,high=100-3.5*rescale
 const yTotal=v=>M(474,135,(v-low)/(high-low))
 const y=(r)=>M(M(yTotal(r[1]),474-r[2]*6.78,per),474-r[3]*339,fair)
 const badge=S(q,44.76,45.84)
 const captions=[['總淨收益','Total payoff'],['人均淨收益','Per agent'],['公平分數','Fairness']]
 const ph=[1-per,per*(1-fair),fair],metric=ph.indexOf(max(...ph))+1
 const busy=ph[metric-1]<.9999999
 const winner=ranked(metric),color=[wine,blue,leaf][metric-1]
 const end=rate(q,38.83,39.93)
 tag(g,'保存的人口表','Saved population table',519,62)
 g.arrow([99,474],[940,474],ink,2.7)
 for(const [i,r] of population.entries()){
  const X=x(r[0]),u=S(end,.12*i,.12*i+.25),Y=y(r)
  fade(u,()=>{
   seg([X,473],[X,M(473,Y,u)],color+'55',5)
   halo([X,M(473,Y,u)],7.5,color)
   text(''+r[0],X,510,28,ink)
  })
 }
 text('N',954,503,27,ink)
 fade(1-badge,()=>{
  if(!busy)words(...captions[metric-1],1075,164,color,26,300)
  if(!busy)fade(S(q,39.61,40.44),()=>{
   const point=[x(winner[0]),y(winner)]
   g.ring(point,23+4*sin(q*5),gold,3.4)
   text(winner[metric].toFixed(metric===3?3:2),1075,253,43,color)
   text('N = '+winner[0],1075,326,32,ink)
  })
  fade(span(q,40.9,41.95),()=>{
   const Y=y(population[2])
   brace([380,y(winner)],[380,Y],gold)
   text('0.90',445,(Y+y(winner))/2,28,gold)
  })
  fade(span(q,42.94,43.87),()=>text('9.31',871,354,29,blue))
  fade(S(q,43.94,44.56),()=>text('1 / (1 + CV)',1075,407,28,leaf))
 })
 const scale0=M(M(low,0,per),0,fair),scale1=M(M(high,50,per),1,fair)
 if(!busy)text(scale0.toFixed(rescale>0?1:0),72,474,23,grey)
 if(!busy)text(scale1.toFixed(rescale>0?1:0),72,135,23,grey)
 seg([93,135],[93,474],rule,1.5)
 fade(badge,()=>{
  for(const [i,c]of captions.entries()){
   const r=ranked(i+1),col=[wine,blue,leaf][i],v=S(q,44.76+i*.29,45.18+i*.29)
   const path=t=>xy([x(r[0]),y(r)], [967,133+i*135],t)
   fade(v,()=>{
    g.curve(path,col+'A5',2,58,v);halo(path(v),6,col)
    words(...c,1099,133+i*135,col,22,244)
   })
  }
 })
}
function compare(g,q){
 const {text,words,fade,seg,halo,brace}=g
 const cut=S(q,47.78,48.22),vals=cut<=.5?article:saved
 const lo=cut<=.5?82:359.7,hi=cut<=.5?99:360.3
 const pos=x=>215+(x-lo)*850/(hi-lo),a=pos(vals[0]),b=pos(vals[1])
 const u=1-2*min(cut,1-cut),diff=vals[1]-vals[0]
 const rescale=S(q,47.89,48.01)
 seg([pos(lo),312],[pos(hi),312],rule,2.5)
 fade(rescale,()=>words('刻度已改變','Rescaled',219,467,wine,27,310))
 fade(u,()=>{
  const intervals=cut<=.5?17:12
  for(let i=0;i<=intervals;i++){
   const edge=i===0||i===intervals
   const x=pos(M(lo,hi,i/intervals)),r=edge?15:7
   seg([x,312-r],[x,312+r],edge?ink:grey,edge?3:1.5)
  }
  for(const v of [lo,hi])text(String(v),pos(v),361,31,ink)
  words(...(cut<=.5?['英文文章報告','English article']:['保存的策略表','Saved strategy table']),640,80,grey,27)
  for(const [i,x]of [a,b].entries()){
   const col=i?blue:wine,v=S(q,(cut<=.5?45.89:47.99)+i*.45,(cut<=.5?46.83:48.52)+i*.45)
   const t=x
   fade(v,()=>{
    seg([t,312],[t,312-59*v],col,2.8)
    halo([t,312],9,col)
    text(vals[i].toFixed(2),x,214,40,col)
    words(...policies[i].slice(1),x,146,col,24)
   })
  }
  const start=cut<=.5?47.1:48.97,extend=S(q,start,start+.82)
  fade(extend,()=>{
   brace([a,376],[M(a,b,extend),376],gold,3)
   text('Δ = '+diff.toFixed(2),640,433,36,gold)
   if(cut<=.5)text('+'+(100*diff/vals[0]).toFixed(1)+'%',640,517,39,blue)
   else words('未能配對原實驗','Original run unmatched',640,533,wine,27)
  })
 })
}

const map=(x,y)=>[95+47*x,548-47*y]
function replay(g,q,p=null){
 const {text,words,seg,fade,halo}=g
 const seed=p?+p.seed:q<54?0:q<56?1:2
 const idx=p?+p.step:round(200*(seed===0?rate(q,51.15,53.32):seed===1?rate(q,54.19,55.53):rate(q,56.08,56.48)))
 const policy=p?+p.policy:0
 const {G,C,diff,index,n,c}=sample({seed,policy,step:idx})
 const open=p?1:S(q,49.83,50.85)
 const strength=p?1:(1-span(q,53.78,54.22,.22))*(1-span(q,55.78,56.22,.22))
 const policyCol=[wine,blue]
 const trajectories=p?[policy]:[0,1]
 const val=k=>[G,C][k]
 const x=j=>704+486*j/200,y=t=>386-t*2.38
 const path=(row,i)=>map(row[1+2*i]/1000,row[2+2*i]/1000)
 words(...(p?policies[policy].slice(1):['新模擬 · 配對','New paired runs']),316,61,ink,23,450)
 fade(strength,()=>{
  for(let i=0;i<8;i++){
   const pos=map(...wells[i]),r=p?10+sqrt(n[i])*5:18
   const appear=p?1:S(q,49.84+.062*i,50.22+.062*i)
   fade(appear,()=>{
    g.dot(pos,r,blue+'1F')
    g.ring(pos,r,blue+'8B',2)
    if(p)g.curve(t=>polar(pos,r+4,PI/2-turn*t),blue,3,36,c[i])
    else g.dot(pos,4,blue+'92')
   })
  }
  for(const k of trajectories){
   const trace=pairs[seed][k],col=policyCol[k]
   for(let i=0;i<3;i++){
    const start=path(trace[0],i),end=path(trace[index],i)
    fade(open,()=>{
     g.ring(start,8.5,col,2.5)
     for(let j=0;j<idx;j++){
      const a=path(trace[j],i),b=path(trace[j+1],i)
      if(!p&&k&&j%6<2)continue
      seg(a,b,col+(j<idx-18?'85':'EE'),p?3.5:2.7)
     }
     const prev=path(trace[max(0,idx-5)],i)
     const theta=atan2(prev[1]-end[1],end[0]-prev[0])
     if(p||!k)traveler(g,end,col,15,theta)
     else g.ring(end,13,col,3.4)
    })
   }
  }
  fade(open,()=>{
   words('種子 '+seed+'  ·  第 '+idx+' 步','Seed '+seed+'  ·  Step '+idx,324,558,ink,23,480)
   g.arrow([704,386],[1196,386],rule,2.2);g.seg([704,386],[704,130],rule,2)
   for(let i=0;i<2;i++){
    const col=policyCol[i],v=val(i),X=812+261*i
    const trace=pairs[seed][i]
    words(...policies[i].slice(1),X,74,col,23)
    text(v.toFixed(2),X,127,32,col)
    for(let j=0;j<index;j++){
     if(i&&j%7<=2)continue
     seg([x(j),y(trace[j][0])],[x(j+1),y(trace[j+1][0])],col,3.5)
    }
    if(i)g.ring([x(index),y(v)],9,col,3.2)
    else g.dot([x(index),y(v)],5.5,col)
   }
   text('0',677,386,21,grey)
   text('100',661,y(100),21,grey)
   text('200',1188,413,21,grey)
   text('0',703,413,21,grey)
   words('淨收益 · 步數','Net payoff by step',940,421,grey,21,348)
   words('合作 − 貪心 · 先相減，再四捨五入','Cooperative − Greedy · Subtract before rounding',947,494,ink,22,570)
   text(signed(diff),947,555,40,abs(diff)<.005?grey:diff>0?blue:wine)
   if(!p&&idx===200)g.ring([x(index),y(max(C,G))],17+10*sin(4*q),gold,2.2)
  })
 })
}
function differences(g,q){
 const {text,words,fade,seg,halo}=g
 const x=k=>249+77*k
 const y=i=>249+89*i
 const points=gaps.map((v,i)=>[x(v),y(i)]),m=S(q,57.97,58.85)
 g.arrow([91,479],[1174,479],ink,2.3)
 words('合作 − 貪心','Cooperative − Greedy',640,84,ink,28)
 text('0',249,515,29,ink)
 seg([249,168],[249,479],ink,2,[5,5])
 for(let i=0;i<3;i++){
  const p=points[i],col=gaps[i]>0?blue:wine
  const v=S(q,56.8+i*.275,57.34+i*.275),u=xy([249,p[1]],p,v)
  fade(v,()=>{
   words('種子 '+i,'Seed '+i,107,p[1],grey,21,127)
   seg([249,p[1]],u,col,6);halo(u,8,col)
   text(signed(gaps[i]),p[0]+104,p[1]-33,30,col)
   fade(m,()=>{
    const to=[x(mean),p[1]]
    seg(p,xy(p,to,m),gold+'73',2,[4,5])
    halo(xy(p,to,m),6,gold)
   })
  })
 }
 fade(m,()=>{
  seg([x(mean),162],[x(mean),479],gold,3)
  text('Δ̄ = '+signed(mean),x(mean)+126,165,31,gold)
 })
 const u=S(q,58.91,59.91)
 fade(u,()=>{
  const v=S(q,59.89,60.82)
  text('3',818,227,54,wine)
  if(v>0)for(let j=0;j<8;j++){
   const p=[892+35*j,228]
   fade(S(v,j/10,j/10+.28),()=>{
    g.ring(p,9,rule,2.5)
    if(j===7)text('?',p[0]+49,p[1],31,grey)
   })
  }
  words('只有三組配對','Only three pairs',847,544,grey,24,450)
 })
}
function boundary(g,q){
 const {fade,text,words}=g
 const t=S(q,60.86,61.92),w=S(q,61.93,62.95),f=S(q,62.84,63.86)
 const p=xy([696,304],landing,t)
 for(let j=0;j<3;j++){
  const r=83+23*j+sin(q*3+j)*6+18*t
  g.ring(p,r,blue+'56',2.3)
 }
 g.halo(p,18+5*t,gold)
 const b=[920,309],points=[[-157,-83],[-97,83],[112,115],[151,-53],[8,-134]].map(([x,y])=>shift(b,x,y))
 fade(t,()=>{
  for(const [i,a]of points.entries()){
   const to=points[(i+1)%5]
   g.seg(a,xy(a,to,w),blue+'9A',3)
   g.ring(a,14+4*w,blue,2.8)
  }
  g.seg([519,303],[729,303],gold,3,[5,8])
  g.text('?',627,244,54,gold)
  words('程式單位','Model unit',348,532,wine,27)
  words('實際量度','Measurement',920,532,blue,27)
  fade(f,()=>words('仍未驗證','Unvalidated',644,77,wine,29))
 })
}
function answerView(g,t,a=0,b=0,c=0,h=0){
 const {words,text,fade}=g
 well(g,landing,0,148,1.52*t+.52*(a+b+c+h))
 fade(t,()=>{
  traveler(g,visitor,wine,46,PI)
  g.ring(visitor,73,wine+'34',2)
  g.seg(lip,[877,303],rule,2,[4,7])
  fade(1-S(a),()=>text('?',693,214,54,gold))
 })
 fade(S(a),()=>text('n = 0',348,83,38,wine))
 fade(S(b),()=>{
  text('E = 0 + 0.5',921,95,41,blue)
  band(g,772,153,297*S(b),16,sun)
 })
 fade(S(c),()=>{
  band(g,772,153,297*.08*S(c),16,wine)
  text('8% × 0.5 = 0.04',927,472,37,wine)
 })
 fade(S(c,0,.3),()=>{
  courier(g,lip,[877,303],c,gold,-95,11)
  courier(g,lip,[877,303],S(h,0,.89),gold,-95,11)
 })
 fade(S(h,.33,.89),()=>words('記帳規則','Bookkeeping rule',348,540,gold,27))
}
export function answer(c,L,a,b,d,h){answerView(brush(c,L),1,a,b,d,h)}
function settle(g,q){answerView(g,S(q,63.79,64.91))}
// The same mark bridges a local change of scale or coordinates.
function bridge(g,q,a,b,from,to,oldDraw,newDraw,bend=-31){
 const h=S(q,a,b),p=t=>shift(xy(from,to,t),0,bend*sin(PI*t))
 g.fade(1-S(h,.12,.705),oldDraw)
 g.fade(S(h,.295,.88),newDraw)
 g.fade(S(h,.01,.29)*(1-S(h,.73,.99)),()=>{
  g.curve(p,blue+'6D',2.4,68,h)
  g.trace(p,h,gold,8)
 })
}


const scenes=[opening,drain,choice,footprints,quality,field,ledger,sweep,compare,replay,differences,boundary,settle]
const joins=[
 [5,lip,[482,290]],[13,[610,285],[300,255]],[21,[949,255],[405,303]],[25,[405,303],[472,289]],
 [27,[211,307],[133,436]],[36,[501,252],[315,299]],[39,[1105,296],[135,474]],
 [46,[319,173],[215,312]],[50,[814,312],[330,313]],[57,[947,516],[249,249]],
 [61,[498,250],[696,304]],[64,[459,258],[491,303]]
]
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return replay(g,50,s.params)
 for(let j=0;j<joins.length;j++){
  const [n,A,B]=joins[j]
  if(q<n-.26)return scenes[j](g,q)
  if(q<=n+.26)return bridge(g,q,n-.26,n+.26,A,B,()=>scenes[j](g,q),()=>scenes[j+1](g,q))
 }
 settle(g,q)
}
