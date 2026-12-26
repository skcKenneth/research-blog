import {paths,rows} from './data-study.mjs'
import {rates,dt,decay,variance,varianceZ,rho,impulse,spectrum,defaults,predictions} from './data-model.mjs'
export {defaults}
export const nativePalette=true,offsets=[0,5,14,23,32,41,48,55,63]
const {PI,sin,cos,exp,log10,sqrt,abs}=Math,T=2*PI
const wine='#7A1E3A',sea='#00647A',gold='#875607',pale='#625055',faint='#CCBEAC',ink='#231F23',paper='#FBF6E9',iris='#514287'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),mix=(a,b,f)=>a+(b-a)*f,clip=f=>Math.max(0,Math.min(1,f))
const add=(p,x,y)=>[p[0]+x,p[1]+y],to=(p,q,u)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)]
const step=(t,a,b)=>{const x=clip((t-a)/(b-a));return x*x*(3-2*x)}
const span=(t,a,b,c,d)=>step(t,a,b)*(1-step(t,c,d))
function at(t,...v){
 for(let j=2;j<v.length;j+=2)if(t<v[j])return mix(v[j-1],v[j+1],step(t,v[j-2],v[j]))
 return v.at(-1)
}
const num=(v,d=3)=>v.toFixed(d).replace('-','−')
const L=(s,z,e)=>s.lang==='zh'?z:s.lang==='en'?e:z+'   '+e
const fade=(g,f,fn)=>{if(f<.001)return;g.save();g.globalAlpha*=clip(f);fn();g.restore()}
function text(g,x,y,str,c=ink,n=25,w=480,anchor='center'){
 // Carry the drawing across a join while the old and new labels take turns.
 const a=g.globalAlpha
 if(a<=.5)return
 g.globalAlpha=a*step(a,.5,.91)
 g.fillStyle=c;g.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
 g.textAlign=anchor;g.textBaseline='middle';g.fillText(String(str),x,y,w)
 g.globalAlpha=a
}
function path(g,p,c,w=2,dash=[],fill=false){
 if(p.length<2)return
 g.beginPath();g.moveTo(...p[0])
 for(let j=1;j<p.length;j++)g.lineTo(...p[j])
 if(fill){g.closePath();g.fillStyle=c;g.fill();return}
 g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.stroke()
 if(dash.length)g.setLineDash([])
}
const line=(g,p,q,c=faint,w=2,d=[])=>path(g,[p,q],c,w,d)
const curve=(g,f,u=1,c=wine,w=3,n=144,d=[])=>path(g,seq(n+1,i=>f(u*i/n)),c,w,d)
const fill=(g,p,c)=>path(g,p,c,1,[],true)
function dot(g,p,c=wine,r=7,b=null,w=2){
 if(r<=0)return
 g.beginPath();g.arc(...p,r,0,T)
 if(c){g.fillStyle=c;g.fill()}
 if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}
}
function mark(g,p,i=0,r=7){
 if(i===0)dot(g,p,wine,r,paper,2)
 else {
  const a=r*1.15
  const z=[add(p,0,-a),add(p,a,0),add(p,0,a),add(p,-a,0),add(p,0,-a)]
  fill(g,z,paper);path(g,z,sea,2.7)
 }
}
function halo(g,p,r=7,c=gold){
 dot(g,p,c+'20',r*2.25);dot(g,p,c,r,paper);dot(g,p,paper,r*.34)
}
function ring(g,p,u,c=gold){
 if(u<=0||u>=1)return
 fade(g,4*u*(1-u),()=>dot(g,p,null,8+26*u,c,2))
}
function arrow(g,a,b,c=gold,w=2.7){
 const l=Math.hypot(a[0]-b[0],a[1]-b[1])
 if(l<1)return
 const u=Math.atan2(a[1]-b[1],a[0]-b[0]),v=s=>add(b,Math.min(.61*l,14)*cos(u+s),Math.min(.61*l,14)*sin(u+s))
 line(g,a,b,c,w);path(g,[v(.47),b,v(-.47)],c,w)
}
function tip(g,f,t,c=gold){
 if(t<=0||t>=1)return
 for(let j=9;j>0;j--)dot(g,f(Math.max(0,t-j*.004)),c+'49',6-j*.5)
 halo(g,f(t),6,c)
}
function axis(g,x,y,w,h,name='t'){
 line(g,[x,y-h],[x,y],pale+'af',1.8)
 arrow(g,[x,y],[x+w,y],pale,1.9)
 text(g,x+w+22,y,name,pale,23,51)
}
const val=(v,x)=>{const k=clip(x)*(v.length-1);return mix(v[Math.floor(k)],v[Math.ceil(k)],k%1)}
function brace(g,a,b,y,c,u=1){
 if(u===0)return
 const z=mix(a,b,u)
 line(g,[a,y],[z,y],c,2.8)
 for(const x of [a,z])line(g,[x,y-7],[x,y+7],c,2.6)
}
export const landing=[366,264]
// A water-quality sensor. Ripple rings mark successive observation events,
// not surface height measurements or a physical model of a lake.
export function buoy(g,p,z=1){
 const f=(x,y)=>add(p,x*z,y*z)
 const hull=[f(-32,54),f(-21,36),f(21,36),f(32,54),f(24,65),f(-24,65)]
 fill(g,hull,wine);path(g,[...hull,hull[0]],ink,1.65*z)
 line(g,f(-26,49),f(26,49),paper,6*z)
 line(g,f(0,34),p,ink,4*z)
 for(const i of [-1,1])line(g,f(i*15,36),f(0,18),wine,2*z)
 halo(g,p,9*z)
}
function lake(g,p,z,t){
 const edge=(v,r)=>{const a=T*v,F=1+.087*cos(5*a+.5)+.041*sin(9*a)+.07*sin(3*a)
  return add(p,z*r*276*F*cos(a),z*(57+r*124*(F*sin(a)+.071*cos(a))))}
 for(let i=4;i>=0;i--){
  const h=seq(181,j=>edge(j/180,.984-i*.087))
  fill(g,h,sea+'0D');path(g,h,sea+(i===0?'94':'33'),i===0?2:1.25)
 }
 for(let i=0;i<5;i++){
  const r=(t*2+i/5)%1
  if(r<=0)continue
  fade(g,.89*(1-r)*step(r,0,.13),()=>{
   const f=x=>add(p,190*z*r*cos(T*x),z*(60+62*r*sin(T*x)))
   curve(g,f,1,sea,1.9,90)
  })
 }
 for(let i=0;i<13;i++){
  const u=T*(.54+.39*i/12),x=220*cos(u),y=110*sin(u)-16
  if(abs(x)<50)continue
  const a=add(p,x*z,y*z),b=add(a,(1.2+4*sin(i))*z,-z*(16+13*sin(i*4)**2))
  line(g,a,b,sea,1.8*z)
  line(g,b,add(b,-2*z,-6*z),gold,3.4*z)
 }
 buoy(g,p,z)
}
function opening(g,s,t){
 const r=step(t,1.08,3.64),lift=step(t,3.98,4.97),u=.028+.972*step(t,.28,3.97)
 const p=to(landing,[258,246],r)
 const z=mix(1,.67,r)
 const x=mix(738,510,r),baseline=301,dx=1153-x
 const a=f=>[x+dx*f,baseline-310*val(paths[0],f)]
 fade(g,1-lift,()=>{
  lake(g,p,z,t)
  fade(g,step(t,.64,1.22),()=>text(g,p[0],519,L(s,'假想湖泊','Imaginary lake'),sea,25,433))
  line(g,[x,baseline],[1175,baseline],faint,1.8,[6,5])
  line(g,p,[x-22,p[1]],gold+'80',1.6,[3,7])
  for(let i=0;i<8;i++)dot(g,to(p,[x-22,p[1]],(i/8+t*1.14)%1),gold,3.3)
  curve(g,a,u,wine,2.7,226)
  for(let i=0;i<=u*255;i+=4)dot(g,a(i/255),wine,3.7,paper,1.2)
  const sample=a(u)
  line(g,sample,[sample[0],baseline],gold,2,[3,4]);halo(g,sample)
  text(g,x+12,113,'X',wine,29,86)
  fade(g,step(t,1,1.77),()=>text(g,(x+1153)/2,519,L(s,'模擬讀數','Simulated readings'),wine,25,476))
  fade(g,step(t,2,2.69),()=>{
   for(const i of [68,72,76,80,84,88,92])ring(g,a(i/255),step(t,2.1+(i-68)*.021,2.74+(i-68)*.021),gold)
  })
  fade(g,step(t,3.14,3.83),()=>{
   arrow(g,[p[0]-137,138],[p[0]-64,214],sea)
   arrow(g,[p[0]+134,138],[p[0]+61,214],wine)
   text(g,p[0]-138,95,'Z ?',sea,27,113);text(g,p[0]+134,95,'k ?',wine,27,113)
  })
 })
 const seed=to(p,[147,439],lift)
 ring(g,seed,step(t,4.05,4.89));halo(g,seed,9)
}
function release(g,s,t){
 const lift=step(t,5.08,5.83),k=mix(1,.1,step(t,9,9.93)),u=at(t,5,0,5.9,0,6.96,.17,7.94,.45,8.92,1,10,1)
 const x=v=>147+86*v,Y=v=>439-283*v
 const p=v=>[x(12*v),Y(lift*decay(k,12*v))]
 axis(g,147,439,1040,329)
 text(g,98,122,'X / δ',wine,24,97)
 text(g,104,439,'0',pale,22,53)
 line(g,[147,439],p(0),gold,3.6);halo(g,p(0),9)
 if(lift>.98){
  curve(g,p,u,wine,4)
  tip(g,p,u,wine)
  const v=mix(.025,.162,step(t,6,7)),q=p(v)
  fade(g,span(t,5.99,6.22,6.94,7.23),()=>{
   line(g,add(q,-73,-73*k*283*decay(k,12*v)/86),add(q,73,73*k*283*decay(k,12*v)/86),sea,2.5)
   halo(g,q,6,sea)
  })
 }
 fade(g,step(t,5.99,6.66),()=>{
  text(g,672,87,'dX/dt = −kX',wine,31,365)
  text(g,930,221,'X / δ = exp(−kt)',ink,28,415)
 })
 const y=Y(1/Math.E),pt=[x(1/k),y],draw=step(t,7,7.9)
 fade(g,draw,()=>{
  line(g,[147,y],[x(12*draw),y],sea,2.2,[6,5])
  text(g,94,y,'1/e',sea,25,77)
 })
 fade(g,step(t,8,8.29),()=>{
  const f=step(t,8.05,8.8)
  halo(g,pt);line(g,pt,to(pt,[pt[0],439],f),gold,2,[4,4])
  brace(g,147,pt[0],474,gold,f)
  text(g,pt[0],523,'1/k  =  '+num(1/k,1),gold,28,244)
  text(g,935,155,'k = '+num(k,2),wine,28,242)
 })
 fade(g,step(t,9,9.32),()=>curve(g,v=>[x(12*v),Y(decay(1,12*v))],1,pale+'97',2,148,[6,5]))
}
function white(g,s,t){
 const k=mix(1,.1,step(t,10.91,11.93)),gap=mix(.25,.05,step(t,13.07,13.94))
 const show=step(t,10.07,10.99),v=varianceZ(k),sd=sqrt(v)
 const m=step(t,12.02,12.97),y=425,x=344
 const density=h=>[x+(2*h-1)*236,y-87*exp(-.5*((2*h-1)*1.26/sd)**2)/sd*.455]
 const pts=seq(161,i=>density(i/160))
 line(g,[98,y],[590,y],pale+'9f',2)
 fill(g,[[108,y],...pts,[580,y]],wine+'17');path(g,pts,wine,3.5)
 text(g,x,74,'σ = 0.2      k = '+num(k,2),ink,28)
 for(let i=0;i<17;i++){
  const a=(i/17+t*.65)%1
  const p=[137+(i*79%401),111+90*a]
  fade(g,4*a*(1-a),()=>arrow(g,p,add(p,6*sin(i*67),13+21*cos(42*i)**2),sea,2.1))
 }
 const w=sd/1.26*236
 brace(g,x-w,x+w,450,gold,show)
 fade(g,show,()=>text(g,x,526,'Var X = σ² / (2k) = '+num(v),wine,26,516))
 const X=r=>694+1760*r,Y=c=>440-282*c,j=.26*step(t,10,12)
 const f=z=>[X(z*.26),Y(decay(k,z*.26))]
 axis(g,694,440,487,325,'τ')
 curve(g,f,Math.min(j/.26+.06,1),sea,3.4,140)
 const p=[X(gap),Y(decay(k,gap))]
 fade(g,m,()=>{
  line(g,p,[p[0],440],gold,2.3,[6,5]);halo(g,p)
  line(g,[694,p[1]],p,pale+'8e',1.7,[5,4])
  text(g,930,72,'ρ(Δ) = exp(−kΔ)',sea,27,427)
  text(g,941,527,'Δ = '+num(gap,2)+'      ρ = '+num(decay(k,gap),4),sea,26,504)
 })
 if(m<1)tip(g,f,j/.26,sea)
 for(const h of [0,.25])text(g,X(h),466,num(h,h?2:0),pale,21,88)
}
function cascade(g,s,t){
 const swap=step(t,19.01,19.85),zIn=step(t,14.07,15.91),pass=step(t,16.02,16.95)
 const dx=12
 const ax=[243,776],y=399,S=233
 const grid=(j,h)=>[ax[j]+h*362,y]
 const z=(a,h)=>add(grid(0,h),0,-S*decay(a,h*dx))
 const x=(k,a,h)=>add(grid(1,h),0,-S*impulse(h*dx,k,a))
 const channels=[[.1,1,wine],[1,.1,sea]]
 text(g,423,73,L(s,'環境','Input')+'   Z',sea,27,402)
 fade(g,pass,()=>text(g,952,73,L(s,'湖泊','Lake')+'   X',wine,27,375))
 axis(g,243,399,375,265);fade(g,pass,()=>axis(g,776,399,375,265))
 const origin=[119,283],pt=z(1,0),feed=step(t,14,14.97)
 for(let i=0;i<5;i++){
  const h=(t*.513+i*.2)%1
  const a=add(to(origin,pt,h*feed),0,-27*sin(PI*h))
  fade(g,.7*(1-h),()=>dot(g,a,sea,6))
 }
 halo(g,origin,7);text(g,113,339,'q = 0.2',pale,22,140)
 fade(g,pass,()=>{
  const q=h=>[654+86*h,273-17*sin(T*h)]
  curve(g,q,1,gold,2.1,55);arrow(g,q(.961),q(1),gold)
  for(let i=0;i<4;i++)dot(g,q((i/4+.73*t)%1),gold,4.8,paper,1)
 })
 for(const [i,[k,a,c]] of channels.entries()){
  const draw=i?swap:zIn
  if(!draw)continue
  const p=h=>z(a,h),h=v=>x(k,a,v)
  if(i===0){
   curve(g,p,draw,wine,3.7);tip(g,p,draw)
   curve(g,h,pass,wine,3.7);tip(g,h,pass)
  }else{
   curve(g,p,draw,sea,2.45,125,[7,6]);tip(g,p,draw,sea)
   fade(g,step(t,19.95,20.19),()=>{
    const f=step(t,19.91,20.95)
    for(let j=0;j<=18*f;j++)mark(g,h(j/18),1,6)
    tip(g,h,f,sea)
   })
  }
  fade(g,i?swap:step(t,15,15.69),()=>{
   const yy=462+61*i
   mark(g,[103,yy],i,9);text(g,142,yy,i?'B':'A',c,27,45)
   text(g,410,yy,'a = '+num(a,1)+'     1/a = '+1/a,c,25,411)
   fade(g,pass,()=>text(g,953,yy,'k = '+num(k,1)+'     1/k = '+1/k,c,25,420))
  })
 }
 const h=at(t,17,0,17.85,.24,18.89,1)
 fade(g,span(t,17,17.21,18.84,19.11),()=>{
  for(const p of [z(1,h),x(.1,1,h)]){line(g,p,[p[0],399],gold,2,[5,5]);halo(g,p)}
  text(g,690,565,L(s,'單次擾動','Single kick')+'   ΔZ(0) = 1',gold,24,650)
 })
 fade(g,span(t,21,21.35,21.92,22.15),()=>{
  text(g,665,565,'Var Z  =  q² / (2a)        '+num(varianceZ(1),2)+'  →  '+num(varianceZ(.1),2),iris,26,668)
  for(const [i,v] of [1,.1].entries())ring(g,[410,462+61*i],step(t,21+.32*i,21.66+.32*i),i?sea:wine)
 })
 fade(g,step(t,22.05,22.57),()=>{
  text(g,660,564,'−k < 0       −a < 0',ink,25,440)
  for(const r of [1,.1])halo(g,z(r,step(t,22,23)),5,r===1?wine:sea)
 })
}
function spectra(g,s,t){
 const f=step(t,25.69,26.89),w=at(t,23,.082,23.98,.17,24.91,1.31,26,.37,27,.37,28,4.25)
 const w0=.1
 const h1=1/sqrt(1+w*w),h2=1/sqrt(w0*w0+w*w)
 const pulse=t-23
 const lag1=Math.atan(w),lag2=Math.atan(w/w0)
 const link=step(t,23.05,23.94)
 const y=mix(274,152,f),heights=[.2,.2*h1,.2*h1*h2]
 for(let j=0;j<3;j++){
  const x0=102+j*398
  const H=h=>[x0+282*h,y-heights[j]*mix(91,99,f)*sin((13*h-7*pulse)*w-(j>0?lag1:0)-(j>1?lag2:0))]
  const c=[pale,sea,wine][j]
  line(g,[x0,y],[x0+282,y],pale+'83',1.5,[5,5])
  curve(g,H,j===0?1:step(link,(j-1)*.38,j*.5),c,3)
  const u=(t*.336+j/3)%1
  halo(g,H(u),5,c)
  text(g,x0+141,66,['q = 0.2','a = 1','k = 0.1'][j],c,25,284)
  if(j<2)arrow(g,[x0+310,y],[x0+369,y],gold)
 }
 fade(g,1-step(t,24.95,25.24),()=>text(g,640,515,'ω = '+num(w,2),gold,32,390))
 const y1=mix(457,237,f),swap=step(t,26,26.93)
 fade(g,step(t,25.02,25.38),()=>{
  text(g,278,y1,'Sₓ(ω)  =  q² / [',ink,28,286)
  text(g,1060,y1,']',ink,30,44)
  for(let i=0;i<2;i++){
   const r=i?1-swap:swap
   text(g,533+337*r,y1+(i?-1:1)*52*sin(PI*r),i?'(ω² + k²)':'(ω² + a²)',i?wine:sea,28,295)
  }
  text(g,701,y1,'×',gold,28,44)
 })
 fade(g,step(t,26.85,27.14),()=>{
  const val=r=>10**(-2+3*r),P=r=>[155+995*r,343-30*log10(spectrum(val(r),.1,1))]
  axis(g,155,521,1020,222,'ω')
  const a=step(t,26.79,27.7)
  curve(g,P,a,wine,3.8)
  tip(g,P,a,wine)
  for(let j=0;j<=27*step(t,27.18,27.96);j++)dot(g,P(j/27),paper,5.8,sea,2.6)
  for(let j=0;j<4;j++)text(g,155+995*j/3,553,['0.01','0.1','1','10'][j],pale,22,99)
  for(let j=0;j<4;j++)text(g,98,343+30*j,['1','0.1','0.01','0.001'][j],pale,20,93)
 })
}
// An analytic Gaussian ellipse in units of the stationary standard deviation.
// The two stages give exactly the same contours at every lag.
function cloud(g,p,z,r,t,amount=1){
 const pt=(a,scale)=>add(p,z*scale*cos(a),-z*scale*(r*cos(a)+sqrt(Math.max(0,1-r*r))*sin(a)))
 for(let i=5;i>0;i--){
  const a=seq(101,k=>pt(T*k/100,i*.2))
  fill(g,a,sea+'0A');path(g,a,sea+'67',1.8)
 }
 line(g,add(p,-z-28,0),add(p,z+28,0),pale+'92',1.4)
 line(g,add(p,0,-z-28),add(p,0,z+28),pale+'92',1.4)
 curve(g,a=>pt(T*a,1),amount,wine,2.6,110)
 for(let i=0;i<16*amount;i++)mark(g,pt(i*T/16,1),1,4.6)
 halo(g,pt(t*.861,1),5)
}
function law(g,s,t){
 const lag=at(t,28,.25,29,2.8,29.99,15,30.94,5,32,2)
 const r=rho(lag,.1,1),end=step(t,31,31.98)
 text(g,327,63,'ρₓ(τ) = '+num(r,4),wine,27)
 const a=x=>[133+416*x,436-286*rho(16*x,.1,1)],p=a(lag/16)
 axis(g,133,436,444,325,'τ')
 curve(g,a,1,wine,3.7)
 for(let i=0;i<=18;i++)mark(g,a(i/18),1,5.6)
 line(g,p,[p[0],436],gold,2,[6,6]);halo(g,p)
 text(g,333,484,'τ = '+num(lag,2),gold,25,269)
 fade(g,1-step(end,.07,.35),()=>{
  text(g,922,63,L(s,'聯合分布','Joint distribution'),sea,26,468)
  cloud(g,[919,283],154,r,t)
  text(g,1154,284,'X(t)',ink,22,82);text(g,919,492,'X(t+τ)',ink,23,162)
 })
 fade(g,step(t,30.04,30.48),()=>text(g,640,554,'E[X] = 0         C(τ) = Var(X) · ρₓ(τ)',ink,27,832))
 fade(g,step(end,.24,.47),()=>{
  const size=8
  for(let i=0;i<size;i++)for(let j=0;j<size;j++){
   const col=rho(1.5*abs(i-j),.1,1),u=clip(1.94*end-.94*(i+j)/14)
   const p=[783+j*39,124+i*39]
   dot(g,p,sea+'3f',16*u);dot(g,p,wine,15*col*u)
  }
  text(g,919,483,L(s,'協方差','Covariance')+'    Δ = 1.5',ink,25,494)
 })
}
function drawRecord(g,v,f,x,y,w,h,col=wine){
 const P=u=>[x+w*u,y-h*val(v,u)]
 const n=Math.floor(f*(v.length-1)),pts=seq(1+n,j=>P(j/(v.length-1)))
 path(g,[...pts,P(f)],col,3)
 halo(g,P(f),6,col)
 return P
}
function pairOfPaths(g,s,t){
 const z=step(t,33.85,34.8),window=step(t,33,33.76)
 const width=at(t,32,555,33,990,33.88,990,35,646)
 const p=step(t,32,33)
 for(let i=0;i<2;i++){
  const y=180+i*230,x=144,c=i?sea:wine
  const u=.04+.96*step(t,32+i*.1,33.11+i*.1)
  text(g,88,y,i?'B':'A',c,27,48)
  line(g,[x,y],[x+width,y],faint,1.7,[4,5])
  const P=drawRecord(g,paths[i],u,x,y,width,121,c)
  if(t>33){
   const n=Math.floor(window*208)
   for(let j=0;j<8;j++)dot(g,P((n+j*2)/255),c,4.15,paper,1.3)
  }
 }
 fade(g,1-z,()=>{
  text(g,640,61,L(s,'獨立模擬','Independent draws')+'     X',ink,25,700)
  text(g,640,550,'Δ = 0.25      '+L(s,'首 256 點','First 256 samples'),gold,25,641)
 })
 fade(g,z,()=>{
  text(g,1022,503,L(s,'每組','Per group')+'  × 1,000',ink,23,387)
  text(g,452,541,'N = 2,048      Δ = 0.25',ink,26,554)
 })
}
// This array counts the 1,000 paths in a single group. Gather them at its
// median, then open out the interval of actual per-path estimates.
function gather(g,t){
 if(t<33.97||t>=35.44)return
 const center=[193,448-1130*rows[0][8]]
 const begin=step(t,33.97,34.66)
 fade(g,1-step(t,35.26,35.44),()=>{
  for(let j=0;j<1000*begin;j++){
   const p=[884+7.1*(j%40),130+13*Math.floor(j/40)]
   const u=step(t,34.67+.00028*j,35.07+.00028*j)
   const q=add(to(p,center,u),0,-60*sin(PI*u))
   dot(g,q,gold,2.49-u)
  }
 })
}
function groups(g,s,t){
 const zoom=step(t,36.8,37.7),back=step(t,38.74,39.2)
 const left=mix(218,437,zoom),pitch=mix(214,762,zoom)
 const X=i=>left+pitch*i
 const y=v=>448-1130*v
 const k=step(t,35.92,36.74)
 fade(g,1-step(back,0,.44),()=>{
  text(g,642,56,L(s,'每條紀錄的變異數','Variance per record'),ink,26,795)
  const show=step(t,35,35.92)
  for(let i=0;i<5;i++){
   const x=X(i)
   if(x>1180)continue
   const f=clip(2*show-i/4)*(i?1-step(zoom,0,.38):1)
   fade(g,f,()=>{
    for(const j of [0,1]){
     const row=rows[2*i+j],z=x+(j?1:-1)*mix(25,73,zoom),c=j?sea:wine
     const [lo,m,hi]=row.slice(7),q=[z,y(m)]
     for(const a of [lo,hi]){
      const v=mix(y(m),y(a),f)
      line(g,q,[z,v],c,3);line(g,[z-9,v],[z+9,v],c)
     }
     mark(g,q,j,7.5)
    }
    line(g,[x-15,y(rows[2*i][1])],[x+15,y(rows[2*i][1])],ink,4)
    text(g,x,485,'r = '+num(rates[i],1),ink,23,175)
   })
  }
  line(g,[108,448],[1151,448],pale,1.8)
  for(const n of [.1,.2,.3])text(g,84,y(n),num(n,1),pale,21,61)
  fade(g,1-step(zoom,.1,.45),()=>{
   text(g,646,547,L(s,'中間 95% 軌跡','Central 95% of paths'),pale,23,728)
   fade(g,k,()=>{
    text(g,999,186,'a = k = 1',iris,27,304)
    text(g,976,252,'ρ = (1 + τ) exp(−τ)',iris,23,399)
    ring(g,[1074,436],step(t,36.15,36.98),gold)
   })
  })
  fade(g,step(zoom,.48,1),()=>{
   const v=rows[0][1]
   const z=step(t,37.24,37.91)
   line(g,[left,y(v)],[left+321*z,y(v)],gold,2,[6,5])
   text(g,960,y(v),'Var X = '+num(v,6),gold,26,410)
   fade(g,step(t,38,38.34),()=>{
    text(g,942,349,'ρₓ(0.25) = '+num(rows[0][2],6),wine,27,459)
    brace(g,817,1062,392,sea,step(t,38.21,38.89))
   })
  })
 })
}
function moments(g,s,t){
 const moving=step(t,45.88,46.88),narrow=step(t,40.99,41.29)
 const reveal=step(t,38.94,39.59),left=157,right=1147
 const shift=step(t,46.77,47.85)
 const X=x=>left+(x-.172)*990/.013
 const v=rows[0][1],loss=v-rows[0][5]
 const mid=X(v-moving*loss)
 fade(g,reveal*(1-narrow)+step(t,45.82,46.15),()=>{
  const y=455
  line(g,[left,y],[right,y],pale,2)
  for(let j=0;j<=13;j++){
   const a=.172+j*.001,x=X(a)
   line(g,[x,y-7],[x,y+7],pale,1.5)
   if(j%2===0)text(g,x,y+41,num(a,3),pale,21,93)
  }
  line(g,[X(v),117],[X(v),455],gold+'77',1.8,[5,5])
  line(g,[mid,117],[mid,455],gold,2.55,[6,5])
  halo(g,[mid,455])
  const fadeNumber=x=>1-step(x,.002,.059)+step(x,.92,.999)
  fade(g,fadeNumber(moving),()=>text(g,mid,74,num(moving<.5?v:v-loss,6),gold,28,199))
  const h=step(t,39.11,40.01)
  for(let j=0;j<2;j++){
   const row=rows[j],y=200+138*j,c=j?sea:wine
   const x=X(mix(row[3],row[6],shift)),d=step(t,40.01,40.86)*(1-step(t,45.78,46.01))*row[4]*990/.013
   const xp=mix(X(v),x,h)
   brace(g,xp-d,xp+d,y,c,h)
   mark(g,[xp,y],j,9)
   fade(g,h,()=>{
    fade(g,fadeNumber(shift),()=>text(g,xp,y-39,(j?'B    ':'A    ')+num(shift<.5?row[3]:row[6],6),c,24,307))
    ring(g,[xp,y],step(t,40.33+j*.12,40.88+j*.12),c)
   })
  }
  fade(g,1-step(t,40,40.25),()=>text(g,640,555,'E[X] = 0      m₂ = Σ Xⱼ² / N',ink,27,722))
  fade(g,span(t,40.16,40.37,41,41.4),()=>text(g,640,555,L(s,'平均值 ± 一個標準誤','Mean ± one Monte Carlo standard error'),pale,23,908))
  fade(g,step(t,45.81,46.2),()=>text(g,640,555,'E[ v̂ ] = Var X − Var( X̄ )',ink,27,684))
 })
}
function centre(g,s,t){
 const show=step(t,41.19,41.82),end=step(t,44.34,44.94)
 const n=Math.floor(32+160*step(t,41.98,42.96)),v=paths[0].slice(0,n)
 const mean=v.reduce((a,b)=>a+b,0)/n,sub=step(t,43,43.92)
 const y=307,scale=349
 const P=x=>[136+1010*x,y-scale*(val(v,x)-sub*mean)]
 const m=y-scale*mean*(1-sub)
 fade(g,show*(1-end),()=>{
  line(g,[136,y],[1146,y],pale+'b6',2,[6,6])
  const a=step(t,41,41.95)
  line(g,[136,m],[136+1010*a,m],gold,2.9)
  text(g,83,y,'0',pale,22,64)
  curve(g,x=>add(P(x),0,-scale*mean*sub),1,wine+'61',2.5,200,[5,5])
  curve(g,P,1,wine,3,191)
  for(let i=0;i<n;i+=5){
   const p=P(i/(n-1))
   line(g,[p[0],m],p,wine+'36',1.7)
   dot(g,p,wine,4,paper,1.2)
  }
  text(g,332,69,L(s,'示例片段','Excerpt')+'   N = '+n,pale,24,502)
  text(g,915,69,'X̄ = '+num(mean,4),gold,27,320)
  fade(g,step(t,43.06,43.87),()=>text(g,650,536,'v̂ = Σ (Xⱼ − X̄)² / N',wine,26,643))
 })
 fade(g,step(t,44.34,44.91)*(1-step(t,45.7,46.04)),()=>{
  text(g,642,67,'E[ v̂ ] = Var X − Var( X̄ )',ink,28,716)
  const reach=step(t,44.58,45.95)
  for(let j=0;j<14;j++)for(let k=0;k<14;k++){
   const q=clip(1.7*reach-.7*(j+k)/26)
   if(!q)continue
   const d=abs(j-k),c=rho(d*dt,.1,1)
   const z=clip(1.7*reach-.7*d/13)
   const p=[179+j*26,142+k*26]
   dot(g,p,iris+'29',10*q)
   dot(g,p,j===k?gold:sea,c*8.8*q)
   if(j===k&&z>.6)dot(g,p,paper,2.4)
  }
  const l=step(t,45,45.93)
  const pt=u=>[696+454*u,445-235*rho(42*u,.1,1)]
  line(g,[696,445],[1150,445],pale,2)
  curve(g,pt,l,sea,3.2);tip(g,pt,l)
  text(g,915,150,'C(hΔ) / C(0)',sea,27,418)
  text(g,345,539,'14 × 14',pale,23,199)
  text(g,928,526,L(s,'延遲','Lag')+'   hΔ',pale,24,372)
 })
}
function odds(g,s,t){
 const rise=step(t,48.04,48.9),open=step(t,49.02,49.92),slide=step(t,50.98,51.94)
 const full=step(t,52,53),o=step(t,53.02,53.94)
 const band=step(t,51.9,52.23)
 fade(g,1-band,()=>{
  for(const j of [0,1]){
   const y=176+j*235,c=j?sea:wine
   mark(g,[111,y],j,10);text(g,111,y-47,j?'B':'A',c,25,58)
   const a=f=>[150+465*f,y-91*val(paths[j],f)]
   curve(g,a,rise,c,2.6,254)
   tip(g,a,rise,c)
  const anchor=a(1)
  const r=u=>[anchor[0]+192*u,mix(anchor[1],292,step(u,0,1))]
   curve(g,r,open,c,2.7,81)
  const h=clip((t-49)*.51)
   if(h<open)mark(g,r(h),j,6)
  }
  const p=[981,292],a=step(t,49.15,50.09),r=121
  const arc=j=>q=>add(p,r*cos(PI*(j+q)),r*sin(PI*(j+q)))
  for(const j of [0,1])curve(g,arc(j),a,j?sea:wine,14,82)
  fade(g,step(t,49.82,50.6),()=>{
   text(g,...p,'50%',ink,43,204)
   text(g,984,478,L(s,'等先驗','Equal priors'),ink,24,401)
  })
  fade(g,open,()=>text(g,641,68,'p(x | A) = p(x | B)',ink,29,714))
  fade(g,step(t,50.71,51.23),()=>{
   text(g,568,555,L(s,'理論值，沒有訓練','Model result, no training'),gold,24,853)
   ring(g,arc(0)(slide),slide,wine);ring(g,arc(1)(slide),slide,sea)
  })
 })
 fade(g,band*(1-step(t,54,54.25)),()=>{
  const X=x=>220+x*800,Y=x=>475-x*255
  const p=[X(.1),Y(1)],q=[X(1),Y(.1)]
  const dotAt=(p,f)=>add(p,118*mix(1,.18,full)*cos(f*T),75*mix(1,.18,full)*sin(f*T))
  const pos=(a,b,v)=>add(to(a,b,v),0,-46*sin(v*PI))
  // Two equally supported assignments. Halos are a schematic, not a fit.
  for(const [j,b] of [p,q].entries()){
   const c=j?sea:wine
   fill(g,seq(80,i=>dotAt(b,i/79)),c+'19');curve(g,h=>dotAt(b,h),1,c,2.4,79,[6,5])
   mark(g,b,j,8);text(g,b[0],b[1]-103,j?'B   (1, 0.1)':'A   (0.1, 1)',c,25,287)
  }
  text(g,650,64,L(s,'速率示意','Rates')+'    (k, a)',ink,26,511)
  line(g,p,q,iris+'7d',2,[6,6])
  ring(g,p,step(t,52.22,52.92));ring(g,q,step(t,53.1,53.85))
  if(o>0&&o<1){mark(g,pos(p,q,o),0,8);mark(g,pos(q,p,o),1,8)}
  text(g,625,555,L(s,'兩種分配','Two assignments'),pale,24,723)
 })
 fade(g,step(t,54,54.27),()=>{
  const u=step(t,54,54.94),r=rho(dt,.1,1)
  cloud(g,[341,282],165,r,t)
  const p=[731,302],z=paths[0].slice(0,72)
  const point=h=>add(p,421*h,-336*val(z,h))
  curve(g,point,u,wine,3.2,71);tip(g,point,u)
  line(g,p,add(p,431,0),pale+'83',2,[6,6])
  text(g,334,527,L(s,'相同行為','Same law'),ink,25,475)
  text(g,936,527,L(s,'相同預測分布','Same forecast law'),sea,25,520)
 })
}
function controlled(g,s,t){
 const f=step(t,58.19,59.06),pulse=step(t,59,59.77),diff=step(t,60.03,60.92)
 const baseline=329
 const x=u=>145+980*u
 const z=paths[0].slice(0,53)
 const raw=u=>val(z,u),base=u=>[x(u),mix(baseline-413*raw(u),443,diff)]
 const displaced=u=>add(base(u),0,-mix(41.3,294,diff)*pulse*decay(.1,13*u))
 line(g,[145,443],[1157,443],pale+'94',1.8,[6,6])
 const pts=seq(129,i=>i*f/128)
 fill(g,[...pts.map(base),...pts.slice().reverse().map(displaced)],gold+'18')
 curve(g,base,f,sea,3,128,[8,5]);curve(g,displaced,f,wine,3.5,128)
 if(t<59.06)tip(g,base,f,sea)
 if(t>=59){
  for(let i=0;i<=12;i++){
   const h=i/12
   line(g,base(h),displaced(h),gold+'82',1.8)
  }
  arrow(g,base(0),displaced(0),gold,3.5);fade(g,step(t,59,59.18),()=>halo(g,displaced(0)))
 }
 fade(g,1-step(t,60.76,61.13),()=>{
  text(g,640,71,L(s,'相同驅動','Same forcing')+'   Z',sea,27,713)
  fade(g,pulse,()=>text(g,640,533,'X₂(0) − X₁(0) = δ = 0.1',wine,28,572))
 })
 const u=step(t,61,61.96)
 fade(g,step(t,61.08,61.33),()=>{
  text(g,639,71,'ΔX(t) / δ = exp(−kt)',ink,29,756)
  const point=displaced(u)
  halo(g,point);line(g,point,base(u),gold,2.4,[5,5])
  axis(g,145,443,1008,309)
  line(g,[145,443-294/Math.E],[x(10/13),443-294/Math.E],gold,2,[5,6])
  text(g,89,443-294/Math.E,'1/e',gold,23,75)
  text(g,x(10/13),488,'10',gold,23,71)
  fade(g,step(t,62,62.24),()=>{
   const a=step(t,62,62.96)
   text(g,640,554,L(s,'思想實驗','Thought experiment'),gold,25,751)
   ring(g,displaced(10/13),a,gold)
  })
 })
}

// The markers compare normalized curves at exactly the same physical lag.
// A defaults to a slow response. B defaults to a slow input.
const labels=[['水質的自相關','Lake correlation'],['輸入的自相關','Input correlation'],['只抬高 X','Displace X alone']]
export const lab={
 chapter:8,title:['哪裏保留記憶？','Where does memory sit?'],
 intro:['交換恢復率 k 與環境速率 a。先看水質，再改量輸入，或只把 X 抬高。兩個副本的環境輸入相同。','Swap recovery k and input decay a. Observe X, measure Z or displace X alone under matched forcing.'],
 controls:[
 {key:'rate',value:0,label:['較小速率 r','Smaller rate r'],options:rates.map((r,i)=>[i,num(r,1),num(r,1)])},
 {key:'sense',value:0,label:['量度方式','Measurement'],options:labels.map((a,i)=>[i,...a])},
 {key:'lag',value:4,label:['延遲或經過時間','Lag or elapsed time'],min:0,max:48,step:1}],
 format(k,v){return k==='lag'?num(v*dt,2):String(v)},
 readout(p){
  const v=predictions(p),u='A = '+num(v.a,5)+'      B = '+num(v.b,5)+'      |A − B| = '+num(abs(v.a-v.b),5)
  const j=v.r===1?0:v.t===0?1:p.sense===0?2:p.sense===1?3:4
  const z=['兩種設定的速率完全一樣。','延遲為零，兩條曲線都由 1 起步。','只量 X，兩者的平穩分布相同。','Z 的自相關反映環境速率 a。','共同輸入相消，位移比值只取決於恢復率 k。']
  const e=['The two parameter assignments coincide.','Both curves start at 1 at zero lag.','Both give the same stationary law for X alone.','The correlation of Z reveals the input rate a.','Common forcing cancels. The displacement ratio isolates recovery k.']
  return [u+'。'+z[j],u+'. '+e[j]]
 }
}
const key=['ρₓ(τ)','ρZ(τ)','ΔX(t) / δ']
export function compare(g,s,p,u=1,beacon=0){
 const v=predictions(p),x=h=>166+931*h/12,Y=a=>459-292*a
 const y0=459
 axis(g,166,y0,975,308,p.sense===2?'t':'τ')
 for(let j=0;j<=12;j+=3){
  line(g,[x(j),y0],[x(j),y0+6],pale,2)
  text(g,x(j),y0+26,j,pale,21,60)
 }
 for(const j of [0,.5,1]){
  text(g,120,Y(j),j,pale,21,61)
  if(j)line(g,[166,Y(j)],[1102,Y(j)],pale+'53',1.4,[5,6])
 }
 text(g,641,61,L(s,...labels[p.sense]),ink,25,510)
 text(g,640,119,key[p.sense],gold,24,245)
 const fns=[v.A,v.B],c=[wine,sea]
 const points=fns.map(f=>h=>[x(12*h),Y(f(12*h))])
 const pts=seq(161,j=>j*u/160)
 fill(g,[...pts.map(points[0]),...pts.slice().reverse().map(points[1])],sea+'11')
 for(let i=0;i<2;i++){
  const f=points[i],z=i?1:v.r,a=i?v.r:1,xx=i?1059:224
  text(g,xx,61,(i?'B':'A')+'   k = '+num(z,1)+'   a = '+num(a,1),c[i],23,344)
  curve(g,f,u,c[i],i?2.3:3.8,190,i?[7,7]:[])
  if(i)for(let j=0;j<=22*u;j++)mark(g,f(j/22),1,5.7)
  text(g,xx,547,(i?'B  ':'A  ')+num(i?v.b:v.a,5),c[i],28,336)
 }
 const P=[x(v.t),Y(v.a)],Q=[x(v.t),Y(v.b)]
 line(g,[x(v.t),154],[x(v.t),y0],gold,2,[6,6])
 line(g,P,Q,gold,3.3)
 mark(g,P,0,10);mark(g,Q,1,6)
 ring(g,P,beacon,wine);ring(g,Q,beacon,sea)
 text(g,640,548,(p.sense===2?'t':'τ')+' = '+num(v.t,2)+'      |A − B| = '+num(abs(v.a-v.b),5),gold,25,594)
}
function observe(g,s,t){
 const v=step(t,55.15,56.13),lag=at(t,55,0,56,2,57,19,58,24)
 compare(g,s,{rate:0,sense:1,lag},v,step(t,57,57.92))
}
function experiment(g,s,t){
 const lag=at(t,63,4,64,12,65.89,12,66.91,20,67.91,27,68.94,4)
 const rate=t<66.14?0:t<66.47?1:t<66.8?2:t<67.12?3:t<68.31?4:0
 const sense=t<64.33?0:t<65.18?1:t<68.31?2:0
 const p={lag,rate,sense}
 compare(g,s,p,1,t%1)
 if(t>=68.31){
  const v=predictions(p),p0=[166+931*v.t/12,459-292*v.a],a=add(p0,0,-55)
  fade(g,step(t,68.34,68.95),()=>buoy(g,a,.73))
 }
}
const scenes=[opening,(g,s,t)=>{
 fade(g,1-step(t,9.92,10.09),()=>release(g,s,t))
 fade(g,step(t,9.92,10.09),()=>white(g,s,t))
},cascade,(g,s,t)=>{
 fade(g,1-step(t,27.91,28.08),()=>spectra(g,s,t))
 fade(g,step(t,27.91,28.08),()=>law(g,s,t))
},(g,s,t)=>{
 fade(g,1-step(t,34.9,35.08),()=>pairOfPaths(g,s,t))
 fade(g,step(t,34.92,35.12),()=>groups(g,s,t))
 gather(g,t)
 if(t>=38.91)moments(g,s,t)
},(g,s,t)=>{
 if(t<=41.5||t>=45.81)moments(g,s,t)
 if(t<=46.12)centre(g,s,t)
},odds,(g,s,t)=>{
 fade(g,1-step(t,57.89,58.11),()=>observe(g,s,t))
 fade(g,step(t,57.89,58.11),()=>controlled(g,s,t))
},experiment]
export function draw(g,s){
 g.lineCap='round';g.lineJoin='round'
 if(s.params)return compare(g,s,{...defaults,...s.params})
 const t=offsets[s.chapter]+s.cue+s.u
 for(let j=0;j<scenes.length;j++){
  const a=offsets[j],b=offsets[j+1]
  const show=j&&j!==5?step(t,a-.097,a+.097):j===5?(t>=41?1:0):1
  const hide=b&&b!==41?1-step(t,b-.097,b+.097):b===41?(t<41?1:0):1
  fade(g,show*hide,()=>scenes[j](g,s,t))
 }
}
