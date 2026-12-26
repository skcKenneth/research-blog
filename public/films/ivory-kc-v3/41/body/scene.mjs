import {rows,levels,dips,horizon,defaults,growth,demand,transition,capacity,run,zero,upper,probe,pairs} from './data-model.mjs'
export {defaults}
export const nativePalette=true,offsets=[0,7,14,23,28,35,40,45,49,54,59]
const {PI,sin,cos,exp,log10,sqrt,abs}=Math,T=2*PI
const wine='#7A1E3A',sea='#365E4A',gold='#875607',pale='#625055',faint='#CCBEAC',ink='#231F23',paper='#FBF6E9',iris='#514287'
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
const tone=[wine,iris,sea]
const names=[['定額','Fixed'],['比例','Share'],['保護線','Refuge']]
const X=p=>465+5.55*p,Y=q=>446-14*q
export const landing=[X(70),Y(8)]
const O=[225,287],polar=(p,r,h)=>add(p,r*sin(h*T),-r*cos(h*T))
const dotPlace=(i,x=97,y=157,dx=31,dy=31)=>[x+i%15*dx,y+Math.floor(i/15)*dy]
const curvePoint=(v,k=100)=>[X(v),Y(growth(v,k))]
const requestPoint=(v,r)=>[X(v),Y(demand(v,r))]
function switchAt(g,t,a,d,from,to){
 const v=step(t,a-d,a+d)
 fade(g,1-v,from);fade(g,v,to)
}
const emit=(g,t,keys,fn)=>fade(g,step(Math.min(...keys.map(k=>abs(t-k))),.005,.08),fn)
function token(g,p,r,c=sea,z=8){
 if(r===0){dot(g,p,c,z,paper,1.9);return}
 if(r===1){
  const b=[add(p,0,-z),add(p,z,z*.86),add(p,-z,z*.86),add(p,0,-z)]
  fill(g,b,paper);path(g,b,c,2.6);return
 }
 const b=[add(p,0,-z*1.1),add(p,z*1.1,0),add(p,0,z*1.1),add(p,-z*1.1,0),add(p,0,-z*1.1)]
 fill(g,b,paper);path(g,b,c,2.6)
}
function trail(g,p,q,u,c){
 if(u<=0||u>=1)return
 fade(g,span(u,0,.11,.89,1),()=>{
  for(let j=6;j>=1;j--)dot(g,to(p,q,clip(u-.026*j)),c+'6d',6-.8*j)
  halo(g,to(p,q,u),5,c)
 })
}
function arc(g,p,r,v,c,w=4,d=[]){
 if(v<=0)return
 curve(g,u=>polar(p,r,u),v,c,w,152,d)
}
// One flowing field, scales fixed to the same population and request axes.
// Spiral placement has no statistical meaning. Area stands for abundance.
export function stock(g,P,H=0,o=O,z=1,accent=gold,rev=1){
 const R=z*14.3*sqrt(P),b=Math.max(0,P-H)
 if(P<=0){dot(g,o,null,10,wine,3);return}
 dot(g,o,sea+'0e',R+8,sea+'7a',1.8)
 const red=Math.min(1,H/P)
 const count=Math.ceil(P)
 for(let j=0;j<count;j++){
  const rad=sqrt(j+.5)*14*z,angle=j*.38196601125
  const p=polar(o,rad,angle),cut=clip(j+1-b)
  const r=6.5*z*sqrt(clip(P-j))
  dot(g,p,sea,r)
  fade(g,cut*rev,()=>dot(g,p,accent,r+1,paper,.85))
 }
 arc(g,o,R+16,red*rev,accent,6)
 if(H>0&&rev>0)dot(g,polar(o,R+16,red*rev),accent,5,paper,1)
}
function axes(g,s,growing=0,capacity=100){
 line(g,[465,114],[465,490],pale+'b0',1.9)
 arrow(g,[465,446],[1172,446],pale,2)
 text(g,1199,446,'P',pale,25)
 text(g,465,69,growing?'G(P)':'H(P)',pale,27,108)
 for(const p of growing?[20,capacity]:[20,60,70,100]){
  const x=X(p)
  line(g,[x,440],[x,453],pale,2)
  text(g,x,480,growing&&p!==20?'K':p,p===20?wine:p===60?sea:pale,22,64)
 }
}
function lines(g,s,r,q=1,opacity=1){
 const end=[120,120,89][r],d=[[],[6,7],[13,6]][r],c=tone[r]
 fade(g,opacity,()=>{
  if(r!==2)curve(g,u=>requestPoint(u*end,r),q,c,4.1,92,d)
  else{
   const L=clip(q*end/60),R=clip((q*end-60)/29)
   line(g,[465,446],[X(60*L),446],sea,5,[12,5])
   line(g,[X(60),446],requestPoint(60+29*R,r),sea,4.7,[12,5])
   if(L===1)dot(g,[X(60),446],sea,7,paper,1.6)
  }
  tip(g,u=>requestPoint(u*end,r),q,c)
 })
}
function process(g,o,t,fn){
 const phi=step(t,.04,.96)
 const p=fn(phi)
 line(g,add(o,0,-7),p,gold,1.8,[5,6])
 halo(g,p,6)
}
function intro(g,s,t){
 const a=step(t,1.89,2.13),b=step(t,6.87,7.08)
 const K=100+25*sin(T*step(t,5.94,7.05))
 const P=at(t,2,70,3,70,3.93,23,4.59,17,4.96,12,5.39,28,5.87,14,6.89,70)
 const f=step(t,.02,.95),h=step(t,.94,1.97)
 axes(g,s,a>.5&&b<.5,K)
 fade(g,1-a,()=>{
  stock(g,70,8,O,1,gold,f)
  const p=landing,u=step(t,1,1.94),v=step(t,.01,.9)
  const lineA=to(p,requestPoint(44,0),u),lineB=to(p,requestPoint(100,0),u)
  line(g,lineA,lineB,wine,4)
  line(g,to(p,requestPoint(60,2),u),to(p,requestPoint(84,2),u),sea,4,[12,5])
  line(g,p,to(p,[X(70),446],v),gold,2,[5,7]);line(g,p,to(p,[465,Y(8)],v),gold,2,[5,7])
  text(g,417,Y(8),'8',gold,27)
  for(const j of [0,2]){
   const q=requestPoint(70+12*h,j)
   token(g,q,j,tone[j],8)
   if(t>1.23)fade(g,step(t,1.22,1.73),()=>text(g,q[0]+45,q[1]-31,'?',tone[j],33))
  }
  halo(g,landing,9);ring(g,landing,t%1)
  text(g,223,73,L(s,'合成族群','Model population'),sea,26,347)
  text(g,223,503,'P = 70      H = 8',gold,28,345)
 })
 fade(g,a*(1-b),()=>{
  const A=v=>curvePoint(v,K),pos=A(P),focus=step(t,3.85,4.43)*(1-step(t,5.63,6))
  const shade=step(t,2.6,3.97)
  fill(g,[[X(20),446],...seq(100,i=>A(20+(K-20)*shade*i/99)),[X(20+(K-20)*shade),446]],sea+'14')
  fill(g,[[X(0),446],...seq(36,i=>A(20*i/35)),[X(20),446]],wine+'29')
  curve(g,j=>A(j*Math.min(126,K+3)),step(t,1.92,2.91),sea,4.6)
  const d=step(t,2,2.85)
  const pin=to(landing,pos,d)
  line(g,[X(P),446],pin,gold,2.3,[6,6]);halo(g,pin,8)
  text(g,837,63,'G = 0.2 P (1 − P / K) (P / 20 − 1)',sea,28,620)
  text(g,815,552,'K = '+num(K,1)+'      G = '+num(growth(P,K),2),gold,27,527)
  const z=step(t,2,2.89)
  fade(g,1-focus,()=>{
   stock(g,P,0)
   text(g,228,70,L(s,'無採收','No removal'),sea,26,344)
   text(g,223,507,'P = '+num(P,1),ink,29)
   const q=add(O,0,9+14.3*sqrt(P))
   if(P===70)arc(g,O,150,z*growth(P,K)/70,gold,5)
  })
  fade(g,focus,()=>{
   // Magnify the small signed increment near the lower root.
   const p=v=>[80+(v-8)*13.1,302-78*growth(v)]
   line(g,[80,302],[399,302],pale,2)
   line(g,[p(20)[0],115],[p(20)[0],410],wine,2,[6,6])
   curve(g,u=>p(8+23*u),1,wine,4.4)
   const q=p(P)
   line(g,[q[0],302],q,gold,3.7);halo(g,q,8)
   for(const [from,to,c]of [[19,10,wine],[21,30,sea]]){
    const A=[p(from)[0],432],B=[p(to)[0],432]
    arrow(g,A,B,c,2.7);trail(g,A,B,t%1,c)
   }
   text(g,234,73,L(s,'放大低位','Low abundance'),wine,24,360)
   text(g,238,478,'20',wine,26)
  })
  halo(g,A(20),6,wine);halo(g,A(K),6,sea)
 })
}
function rules(g,s,t){
 axes(g,s)
 const p=at(t,7,70,8.08,80,8.86,40,9.82,70,10.96,60,11.91,70,12.87,70,13.71,72.5)
 const q=[1,step(t,8.94,9.88),step(t,9.93,11.38)]
 const ref=t<9?0:t<10?1:2
 const H=demand(p,ref),a=transition(70,100,8)
 const v=step(t,11.98,12.85)
 const initial=step(t,6.91,7.87),shrink=step(t,9.96,10.13)
 lines(g,s,0,initial,t<9?1:1-.59*span(t,9,9.27,11.8,12.16))
 if(q[1]>0)lines(g,s,1,q[1],1-.76*shrink)
 if(q[2]>0)lines(g,s,2,q[2])
 const HH=mix(8,mix(.14*p,demand(p,2),step(t,9.92,10.08)),step(t,8.92,9.09))
 stock(g,p,HH,O,1,tone[ref],span(t,8.99,9.11,9.9,10)+1-step(t,8.9,9)+step(t,10,10.1))
 line(g,[X(p),446],[X(p),Y(Math.max(HH,8))],gold,2.4,[5,5])
 if(t<12.6)halo(g,[X(p),Y(HH)],7)
 text(g,221,507,'P = '+num(p,1),ink,26,336)
 emit(g,t,[9,10],()=>{
  text(g,224,72,L(s,...names[ref]),tone[ref],27,357)
  text(g,229,554,'H = '+num(H,2),tone[ref],26,334)
 })
 emit(g,t,[9,10,12,13],()=>{
  const eq=t<9?'H = 8':t<10?'H = 0.14 P':t<12?'H = 0.8 max(P − 60, 0)':t<13?'70 + '+num(a.g,1)+' − 8 = 72.5':'P = 72.5'
  text(g,842,69,eq,tone[ref],30,597)
 })
 fade(g,span(t,7.84,8.13,8.91,9.09),()=>text(g,829,548,'8 / '+num(p,1)+' = '+num(800/p,1)+'%',wine,29,483))
 fade(g,span(t,10,10.24,11.85,12.04),()=>{
  brace(g,X(60),X(Math.max(60,p)),509,sea)
  text(g,836,556,'P − 60 = '+num(p-60,1),sea,25)
 })
 fade(g,step(t,11.91,12.11),()=>{
  const A=landing,B=requestPoint(p,0),C=requestPoint(p,2)
  token(g,B,0,wine,9);token(g,C,2,sea,7)
  halo(g,A,6);ring(g,A,v)
  if(t<13)fade(g,span(t,11.98,12.09,12.83,13),()=>{
   const hold=step(t,12.02,12.43),trim=step(t,12.44,12.83),x=70+10.5*hold-8*trim
   line(g,[X(70),523],[X(70+10.5*hold),523],sea,7)
   line(g,[X(80.5),546],[X(80.5-8*trim),546],wine,7)
   halo(g,[X(x),535],6)
  })
  fade(g,step(t,12.99,13.37),()=>{
   text(g,676,547,'H = 8',wine,27,209)
   text(g,984,547,'H = '+num(demand(p,2),1),sea,27,241)
   ring(g,C,step(t,13.6,14),sea)
  })
 })
}
const Env=(i,j)=>100+25*sin(T*i/12)+(j===-1?0:5.7*sin(i*7.11+j*.53)+3.2*cos(i*16.3+j*8.71))
export function bank(g,count,progress=1,build=1){
 for(let j=0;j<150;j++){
  const p=dotPlace(j)
  const z=clip((151*build-j)/2)
  if(z<=0)continue
  dot(g,p,paper,z*8.65,sea+'c0',1.8)
  const q=clip(progress*count-j)
  if(q)dot(g,p,wine,z*9.1*sqrt(q))
 }
}
function env(g,s,t){
 const f=step(t,14,14.94),jitter=step(t,15.14,15.96),shrink=step(t,15.91,16.91)
 const XX=i=>mix(103,661,shrink)+mix(1050,478,shrink)*i/48
 const YY=k=>301-(k-100)*3.86
 const axisX=XX(0)
 const rows=6
 fade(g,1-step(t,16.9,17.17),()=>{
  text(g,(XX(0)+XX(48))/2,66,L(s,'環境示意','Illustrative environments'),sea,25,506)
  axis(g,axisX,467,XX(48)-axisX+13,346)
  text(g,axisX-25,110,'K',pale,23,43)
  line(g,[XX(0),301],[XX(48),301],pale+'82',1.6,[5,7])
  const b=step(t,14.86,15.34)
  for(let j=-1;j<rows;j++){
   const q=i=>[XX(i),YY(mix(Env(i,-1),Env(i,j),jitter))]
   const n=48*f,pts=seq(1+Math.floor(n),q)
   if(n%1)pts.push(to(pts.at(-1),q(Math.ceil(n)),n%1))
   const c=j===-1?sea:j===0?wine:gold+'5f'
   fade(g,j===-1?1:b,()=>path(g,pts,c,j<1?3.2:1.6,j===-1?[10,5]:[]))
   if(j===-1||j===0)halo(g,pts.at(-1),6,c)
  }
  text(g,(XX(0)+XX(48))/2,554,shrink>.5?'T = 12':'150 × 200',pale,27)
 })
 if(shrink>0)for(let i=0;i<150;i++){
  const o=[XX(0),YY(Env(0,i%6))],p=to(o,dotPlace(i),step(shrink,.52*i/150,.48+.52*i/150))
  dot(g,p,paper,8*shrink,sea+'af',1.7)
 }
 fade(g,step(t,16.3,16.85),()=>{
  text(g,313,76,L(s,'一點一次模擬','One dot per run'),sea,25,477)
  text(g,308,538,'N = 150',pale,28)
 })
 fade(g,step(t,16.85,17.16),()=>{
  const y=v=>449-11*v
  const v=mix(29,.5,step(t,17.04,17.96))
  const Q=[792,y(v)]
  line(g,[792,y(0)],[792,y(32)],pale,3.2)
  for(const [k,c]of [[20,wine],[1,gold]]){
   line(g,[699,y(k)],[1080,y(k)],c,2.8,[6,6])
   text(g,1135,y(k),k,c,26)
  }
  halo(g,Q,8)
  text(g,916,63,'P',ink,29)
  text(g,918,541,L(s,'崩潰','Collapse')+'   P < 1',gold,28,513)
 })
}
const qX=y=>674+438*y/11,qY=c=>452-304*c/150
function point(i){const r=rows[i];return [qX(r[3]),qY(r[2])]}
const amount=i=>rows[i][3].toFixed(i===2||i===4?2:3)
const heading=(s,i)=>L(s,...names[rows[i][0]])+'   '+(i<3?rows[i][1]:Math.round(rows[i][1]*100)+'%')
function cliffs(g,s,t){
 const idx=t<19?0:t<20?1:2,[r,h,n,y]=rows[idx],u=step(t,18+idx,18.61+idx)
 const prev=idx===0?0:rows[idx-1][2]
 const start=idx===0?0:rows[idx-1][3],m=prev+u*(n-prev)
 bank(g,n,m/n)
 emit(g,t,[19,20],()=>text(g,310,69,heading(s,idx),wine,29,482))
 emit(g,t,[19,20],()=>fade(g,step(u,.34,.95),()=>text(g,312,534,n+' / 150',wine,32,390)))
 const shift=step(t,20.88,21.14)
 fade(g,1-shift,()=>{
  text(g,905,67,L(s,'每步平均產量','Mean yield per step'),sea,24,535)
  const x=j=>707+j*186,y=a=>463-a*36
  line(g,[629,463],[1175,463],pale,2)
  for(let j=0;j<=idx;j++){
   const y1=j===idx?mix(0,rows[j][3],u):rows[j][3],b=y(y1)
   if(j===idx&&u<.005)continue
   g.save();g.lineCap='butt';line(g,[x(j),463],[x(j),b],sea+'2c',57);g.restore()
   line(g,[x(j)-35,b],[x(j)+35,b],sea,4)
   dot(g,[x(j),b],sea,6,paper)
   if(j===idx)ring(g,[x(j),b],u)
   fade(g,j===idx?step(u,.53,.98):1,()=>text(g,x(j),b-36,amount(j),sea,25,149))
   text(g,x(j),515,'H = '+(j+7),wine,24,149)
  }
 })
 fade(g,shift,()=>{
  const p=at(t,21,13,21.72,5,22.13,0),a=transition(p,100,9)
  text(g,893,64,L(s,'單步示例','One-step example'),pale,26,478)
  const x=h=>680+35*h,q=step(t,22,22.93)
  line(g,[680,211],[x(9),211],wine,13)
  line(g,[680,309],[x(a.available),309],sea,13)
  line(g,[680,407],[x(a.taken),407],gold,13)
  for(const [xx,z,h,c]of [[9,211,'H',wine],[a.available,309,'P + G',sea],[a.taken,407,'Y',gold]]){
   dot(g,[x(xx),z],c,9,paper)
   text(g,895,z-43,h+' = '+num(xx,2),c,23,329)
  }
  text(g,896,530,'P′ = '+num(a.next,2),wine,29)
  if(q>0)for(let j=0;j<10;j++)dot(g,[690+46*j,457],paper,7*step(q,j*.074,.22+j*.074),gold,1.9)
 })
}
function mapResults(g,s,t){
 const idx=t<23.7?2:t<24.28?0:t<24.72?1:t<25?2:t<25.52?3:t<27?4:5
 const reveal=t<25?3:t<25.52?4:t<27?5:6
 const [r,h,c,y]=rows[idx],target=point(idx)
 const build=step(t,22.86,23.52)
 const survey=step(t,24,24.98),K=step(t,25.14,25.95)
 const u=step(t,26.89,27.74)
 const move=at(t,23,150,23.58,150,23.86,1,24.21,1,24.37,28,24.63,28,24.85,150,24.95,150,25.19,3,25.4,3,25.72,150,26.9,150,27.21,0)
 bank(g,150,move/150)
 emit(g,t,[23.7,24.28,24.72,25,25.52,27],()=>text(g,308,65,heading(s,idx),tone[r],28,488))
 emit(g,t,[23.7,24.28,24.72,25,25.52,27],()=>text(g,305,531,c+' / 150',tone[r],30,369))
 text(g,915,61,L(s,'崩潰頻率','Collapse frequency'),wine,25,492)
 axis(g,674,452,471,340,'Ȳ')
 for(const j of [0,.5,1]){
  line(g,[674,qY(j*150)],[1133,qY(j*150)],pale+'5a',1.6,[5,6])
  text(g,624,qY(j*150),j,wine,23,53)
 }
 for(const j of [0,5,10])text(g,qX(j),485,j,pale,22)
 for(let j=0;j<reveal;j++){
  const row=rows[j],p=point(j),w=j===5?u:build
  const q=p
  const offset=j===2?add(q,10,0):j===4?add(q,-10,0):q
  // Triangle and circle are close in the upper-left corner. A short
  // leader preserves both point coordinates without moving the data.
  const alpha=j<3?build:j===3?step(t,25,25.24):j===4?step(t,25.52,25.93):u
  fade(g,alpha,()=>{
   if(j===idx)emit(g,t,[23.7,24.28,24.72,25,25.52,27],()=>{
    path(g,[[q[0],452],q,[674,q[1]]],gold,2.3,[5,6])
    ring(g,q,(t+.1)%1)
   })
   const c=tone[row[0]]
   if(offset!==q){
    line(g,offset,q,c,1.8);dot(g,q,c,2.8)
   }
   token(g,offset,row[0],c,7.1)
  })
 }
 fade(g,1-step(t,25.8,26.12)+step(t,26.89,27.13),()=>{
  emit(g,t,[23.7,24.28,24.72,25,25.52,27],()=>text(g,891,545,'Ȳ = '+amount(idx),tone[r],28,428))
 })
 if(t<24.99)fade(g,span(t,23.81,24.09,24.72,24.99),()=>{
  const a=point(0),b=point(1),c=point(2),f=survey<.5?to(a,b,survey*2):to(b,c,survey*2-1)
  path(g,[a,b,c],wine+'70',2,[6,6]);halo(g,f)
 })
 if(t<25.97)fade(g,span(t,25,25.19,25.8,25.97),()=>trail(g,point(3),point(4),K,iris))
 fade(g,span(t,25.93,26.11,26.9,27.07),()=>{
  const a=[685,551],b=[1110,551],mid=to(a,b,.5)
  line(g,a,b,iris,2.2,[5,5])
  for(const [p,l] of [[a,'14%'],[b,'16%'],[mid,'15% ?']]){
   dot(g,p,p===mid?paper:iris,6,iris,2)
   text(g,p[0],522,l,p===mid?gold:iris,22,135)
  }
  ring(g,mid,step(t,26,26.9))
 })
 if(idx===5)ring(g,target,step(t,27.55,28.13),sea)
}
function uncertainty(g,s,t){
 bank(g,0)
 const n=t<29.93?150:Math.min(150,Math.floor(at(t,29.93,1,30.23,2,30.51,3,31.15,81,31.82,150)))
 const p=at(t,28,0,29,.01,32,.01,32.98,upper(),33.81,upper(),34.91,.01)
 const prob=zero(p,n),x=p=>682+449*p/.04,y=q=>461-q*329
 const Q=(j,k=n)=>[x(j),y(zero(j,k))]
 const P=Q(p),cut=Q(upper(),150)
 const focus=step(t,28.98,29.86)
 if(t>29&&t<31.97){
  const m=t<29.93?Math.floor(28*focus):n-1
  const j=dotPlace(m)
  halo(g,j,6);ring(g,j,step(t,29,29.86))
  if(t>=29.93)for(let i=0;i<n;i++)dot(g,dotPlace(i),sea+'28',6.6)
 }
 text(g,311,71,L(s,'零次崩潰','Zero collapses'),sea,26,432)
 emit(g,t,[30],()=>text(g,314,536,t<30?'0 / 150':'n = '+n,sea,29,386))
 axis(g,682,461,466,349,'p')
 const H=step(t,27.98,28.92)
 for(const j of [0,1,2,3,4]){
  const a=x(j/100)
  line(g,[a,461],[a,466],pale,2)
  text(g,a,490,j+'%',pale,21,81)
 }
 for(const j of [0,.5,1]){
  line(g,[682,y(j)],[1131,y(j)],pale+'56',1.6,[5,6])
  text(g,639,y(j),j,pale,22,54)
 }
 text(g,891,65,'Pr(X = 0) = (1 − p)ⁿ',sea,28,498)
 curve(g,u=>Q(u*.04),H,sea,4.3)
 tip(g,u=>Q(u*.04),H,sea)
 if(t>=29.9&&t<32)fade(g,span(t,29.9,30.13,31.63,32),()=>{
  const pre=Q(p,n-1)
  line(g,pre,P,wine,3)
 })
 const v=step(t,32,32.86)
 fade(g,v,()=>{
  line(g,[682,y(.05)],cut,wine,2.4,[5,6]);line(g,cut,[cut[0],461],wine,2.3,[4,6])
  text(g,622,y(.05)-18,'5%',wine,22,61)
  ring(g,cut,step(t,33,33.91),wine)
 })
 line(g,[x(p),461],P,gold,2.6,[4,5]);halo(g,P)
 const shown=t>=32.97&&t<34?L(s,'單側上限','95% upper bound')+'  '+num(upper()*100,2)+'%':'p = '+num(p*100,2)+'%     Pr(X = 0) = '+num(prob*100,1)+'%'
 emit(g,t,[32.97,34],()=>text(g,891,551,shown,gold,24,622))
}
function diverge(g,s,t){
 const p=at(t,35,70,36,70,36.97,50,39.89,50,40.93,55)
 const seen=at(t,40,p,40.92,55,41.92,63.25,42.92,63.25,43.26,55,43.96,70,45,70)
 const h=demand(seen,2),a=step(t,39.86,40.15)
 const Q=requestPoint(seen,2),A=[X(p),446],b=step(t,35,35.93)
 axes(g,s);lines(g,s,0,1,1-a);lines(g,s,2)
 line(g,[X(20),446],[X(20),134],wine,1.7,[4,7])
 line(g,[X(60),446],[X(60),134],sea,1.7,[4,7])
 brace(g,X(20),X(60),151,gold,b)
 fade(g,b,()=>text(g,X(40),113,'60 − 20 = 40',gold,23,229))
 const v=step(t,37,37.97),r=step(t,38.09,38.87),u=step(t,39.03,39.92)
 fade(g,1-a,()=>{
  const B=requestPoint(p,0)
  line(g,B,A,wine,2.3,[4,6]);token(g,B,0,wine,8)
  ring(g,B,v,wine);ring(g,A,v,sea)
  const show=step(t,37.94,38.17)
  fade(g,1-show,()=>{
   stock(g,p,8,O,1,wine)
   text(g,225,71,L(s,'當前數量','Abundance'),ink,25,362)
   text(g,225,504,'P = '+num(p,1),wine,27)
   text(g,225,551,L(s,'定額','Fixed')+'   H = 8',wine,25,330)
  })
  fade(g,show,()=>{
   const x=j=>92+(j-48)*26,y=301
   line(g,[92,y],[385,y],pale,2)
   for(const j of [50,55])text(g,x(j),y+38,j,ink,23)
   line(g,[x(50),175],[x(50),393],pale,1.6,[5,5])
   const top=50+7.5*r,bot=top-8*u
   line(g,[x(50),y-48],[x(top),y-48],sea,6)
   line(g,[x(top),y+96],[x(bot),y+96],wine,6)
   line(g,[x(top),y-48],[x(top),y+96],sea,2,[4,6])
   token(g,[x(top),y-48],2,sea,9);token(g,[x(bot),y+96],0,wine,9)
   text(g,225,71,'K = 100',ink,27,354)
   text(g,224,140,'50 + 7.5 = 57.5',sea,26)
   text(g,225,512,'57.5 − 8 = 49.5',wine,25,360)
  })
  text(g,864,544,'H = 8',wine,24,128)
  text(g,1052,544,'H = '+num(h,1),sea,24,166)
 })
 fade(g,a,()=>{
  stock(g,p,0)
  dot(g,O,null,14.3*sqrt(seen)+19,gold,2.6)
  text(g,224,67,L(s,'假設讀數','Example reading'),gold,25,373)
  text(g,227,508,'P = '+num(p,1),ink,25)
  text(g,226,556,'P̂ = '+num(seen,2),gold,26)
  const w=step(t,42,42.96)
  line(g,A,[X(seen),446],gold,4.7)
  line(g,[X(seen),446],Q,gold,3.7,[5,5])
  token(g,A,0,ink,7);halo(g,Q)
  ring(g,Q,w);ring(g,Q,step(t,44,44.92))
  emit(g,t,[41,43],()=>{
   const title=t<41?L(s,'即時讀數','Current reading'):t<43?L(s,'高估','High reading')+'   +15%':L(s,'延遲一步','One step late')
   text(g,944,64,title,gold,25,542)
  })
  text(g,855,552,'0.8 max(P̂ − 60, 0) = '+num(h,2),sea,27,619)
 })
 if(a<.6)token(g,Q,2,sea,9)
 if(t<40)ring(g,Q,t%1)
}
const choose=(arr)=>arr.map((a,j)=>[j,...a])
const dipOptions=[['無低谷','No dip'],['兩步各降 18','18 lower for two steps'],['兩步各降 24','24 lower for two steps']]
const obsOptions=[['即時','Immediate'],['延遲一步','One step late'],['高估 15%','15% high']]
export const lab={
 title:['同一低谷，兩個結局','One dip, two outcomes'],chapter:8,
 intro:['另建的 48 步合成例子。移動探針，對照兩條軌跡和每步平均產量。讀數設定只影響依賴數量的規則。','A separate 48-step illustration. Probe both paths and their mean yields. Readings affect only rules that use abundance.'],
 controls:[
  {key:'probe',label:['第幾步','Step'],min:1,max:48,step:1,value:23},
  {key:'rule',label:['比較規則','Comparison'],value:0,options:choose([['定額 8 與保護線','Quota 8 and refuge'],['比例 14% 與保護線','14% share and refuge'],['定額 8 與比例 14%','Quota 8 and 14% share']])},
  {key:'dip',label:['承載量','Capacity'],value:1,options:choose(dipOptions)},
  {key:'sensor',label:['讀數','Reading'],value:0,options:choose(obsOptions)}
 ],
 readout(p){
  const m={...defaults,...p},{left:a,right:b}=probe(m)
  const label=(j,r,w)=>names[j][w]+'  P = '+num(r.P,2)+'   Ȳ = '+num(r.mean,2)
  return [0,1].map(w=>(w?'Step ':'步數 ')+m.probe+'  ·  '+label(pairs[m.rule][0],a,w)+'  ·  '+label(pairs[m.rule][1],b,w))
 }
}
const AX=t=>111+1040*t/horizon,AY=p=>454-2.72*p
function drawSeries(g,fn,n,c,w,dash=[]){
 const pts=seq(Math.floor(n)+1,fn)
 if(n%1)pts.push(to(pts.at(-1),fn(Math.ceil(n)),n%1))
 path(g,pts,c,w,dash)
 return pts.at(-1)
}
function example(g,s,p,t=0,scope=null){
 const {a,b,left,right}=probe(p),P=p.probe,shown=scope===null?48:scope
 const [A,B]=pairs[p.rule]
 const f=scope===null?1:step(t,46.84,47.4),dip=scope===null?p.dip:step(t,46.14,46.91)
 const blend=n=>mix(capacity(n-1,0),capacity(n-1,scope===null?p.dip:1),scope===null?1:dip)
 const ky=v=>AY(blend(v)),D=AX(9.5),width=AX(11.5)-D
 if(dip>0)fade(g,dip,()=>fill(g,[[D,99],[D+width,99],[D+width,454],[D,454]],gold+'17'))
 line(g,[111,96],[111,454],pale,1.6)
 arrow(g,[111,454],[1176,454],pale,1.9)
 text(g,1203,454,'t',pale,23,52)
 text(g,99,62,'P, K',pale,24,106)
 for(const [v,c]of [[20,wine],[60,sea]]){
  line(g,[111,AY(v)],[1151,AY(v)],c+'9f',1.6,[5,7])
  text(g,72,AY(v),v,c,22,53)
 }
 for(const j of [0,12,24,36,48])text(g,AX(j),485,j,pale,20)
 const vk=Math.max(0,shown-1)
 const K=drawSeries(g,j=>[AX(j+1),ky(j+1)],vk,gold+'9a',2,[5,6])
 if(scope!==null&&t<46.1)halo(g,K)
 if(scope!==null&&t>46&&t<47)fade(g,span(t,46,46.13,46.85,47),()=>{for(const j of [10,11]){
  const p=[AX(j),AY(capacity(j-1,0))],q=[AX(j),ky(j)]
  arrow(g,p,q,gold);dot(g,q,gold,6,paper,1)
 }})
 if(scope!==null)fade(g,1-f,()=>{
  text(g,645,65,L(s,'合成示例','Synthetic example')+'    K',gold,26,644)
  emit(g,t,[46],()=>text(g,629,550,t<46?'N = 48':'ΔK = −18',gold,28))
 })
 fade(g,f,()=>{
  const m=scope===null?48:48*step(t,46.89,47.91)
  const lines=[[a,A],[b,B]]
  for(const [q,i]of lines){
   const fn=j=>[AX(j),AY(q.path[j].P)]
   drawSeries(g,fn,m,tone[i]+'6f',2.3,i?[6,5]:[])
   const v=drawSeries(g,fn,Math.min(P,m),tone[i],3.9,i?[9,4]:[])
   token(g,v,i,tone[i],8)
   if(t>0)ring(g,v,t%1,tone[i])
  }
  const cur=AX(P)
  line(g,[cur,103],[cur,455],gold,1.8,[4,6])
  dot(g,[cur,ky(P)],gold,5,paper,1.5)
  text(g,340,59,L(s,'合成示例','Illustration')+'    t = '+P,pale,24,366)
  text(g,835,59,L(s,...obsOptions[p.sensor]),gold,24,468)
  for(let j=0;j<2;j++){
   const c=j?B:A,col=tone[c],entry=j?right:left,x=325+593*j
   token(g,[x-245,554],c,col,8)
   text(g,x+22,554,L(s,...names[c])+'   P = '+num(entry.P,1)+'    Ȳ = '+num(entry.mean,2),col,24,484)
  }

 })
}
function demo(g,s,t){
 const P=Math.round(at(t,45,1,47,1,47.93,48,48.97,1,49.94,14,50.86,23,51.08,23,51.51,10,51.95,14,52.73,11,53.19,11,53.89,16,54.97,48,56.13,48,56.34,21,56.98,48))
 const p={...defaults,probe:P,dip:t>=56.17?0:1,sensor:t<52?0:t<53?1:t<54?2:0}
 const edge=[52,53,54,56.17].find(k=>Math.abs(k-t)<.12)
 if(edge===undefined)example(g,s,p,t,t<49?48*step(t,45,45.97):null)
 else{
  const params=when=>({...p,dip:when>=56.17?0:1,sensor:when<52?0:when<53?1:when<54?2:0})
  const render=x=>example(g,s,params(x),t)
  switchAt(g,t,edge,.12,()=>render(edge-.2),()=>render(edge+.2))
 }
 if(t>=52&&t<54){
  const r=run({rule:2,dip:1,sensor:p.sensor}).path[P]
  const o=[AX(P),AY(r.P)]
  emit(g,t,[52,53,54],()=>{
   line(g,o,[523,117],gold,1.9)
   dot(g,o,gold,4,paper)
   text(g,606,102,'H = '+num(r.H,2),gold,23,175)
  })
 }
 if(t>=55&&t<56){
  const v=span(t,55,55.14,55.88,56)
  fade(g,v,()=>{
   const x=mix(AX(24),AX(47),step(t,55,56))
   halo(g,[x,454],6,wine)
   text(g,920,419,'H = 8     Y = 0',wine,24,277)
  })
 }
}
function testbank(g,s,t){
 const u=step(t,56.95,57.91),v=step(t,57.93,58.93)
 const x=i=>101+i*32,y=i=>195+11*i
 const h=step(t,58.91,59.91)
 for(let j=0;j<34;j++){
  const op=step(u,j/49,j/49+.28)
  const a=[x(j),160],c=j<13?wine:j<25?iris:sea
  if(op>0)fade(g,op*(1-h),()=>{
   line(g,a,[x(j),191],c+'8f',1.3)
   token(g,a,j<13?0:j<25?1:2,c,6)
   // Six columns of 25 traces per setting. A fresh bank replaces them
   // together in the proposed follow-up. It carries no claimed outcome.
   for(let k=0;k<25;k++){
    const f=v>0?step(v,k/36,k/36+.29):0
    g.beginPath()
    for(let m=0;m<6;m++){
     const xx=x(j)+(m-2.5)*4.1,yy=203+k*10.2+4*mix(sin(k*2.87),cos(k*1.44),f)
     g.moveTo(xx+1.55,yy);g.arc(xx,yy,1.55,0,T)
    }
    g.fillStyle=f>.5?gold:c;g.fill()
   }
  })
 }
 fade(g,1-h,()=>{
  emit(g,t,[58],()=>{
   text(g,642,71,t<58?L(s,'同一批環境','Shared environments'):L(s,'另作檢查','Proposed recheck'),pale,26,719)
   text(g,638,531,t<58?'34 × 150     N = 200':L(s,'固定規則，另取路徑','Fixed rules, new paths'),gold,26,751)
  })
 })
 if(h>0)for(let j=0;j<70;j++){
  const p=to([x(j%34),229+Math.floor(j/34)*90],polar(O,sqrt(j+.5)*14,j*.38196601125),h)
  dot(g,p,sea,6.5)
 }
 fade(g,h,()=>text(g,643,160,L(s,'合成族群','Synthetic population'),sea,26,378))
}
export function closingPlate(g,s,v=0,h=1){
 axes(g,s);lines(g,s,0);lines(g,s,2)
 const p=mix(70,50,v),o=requestPoint(p,0),q=requestPoint(p,2)
 line(g,landing,[landing[0],446],gold,2,[5,5]);halo(g,landing,8)
 line(g,o,q,gold,2.3,[4,6])
 token(g,o,0,wine,9);token(g,q,2,sea,7)
 if(v===0)halo(g,landing,7)
 text(g,829,69,L(s,'合成比較','Synthetic comparison')+'   N = 200',pale,25,538)
 const z=1-h
 fade(g,z,()=>{
  stock(g,70,8)
  text(g,225,551,'P = 70     H = 8',gold,27,336)
 })
 fade(g,h,()=>{
  text(g,222,64,L(s,'崩潰次數','Collapse count'),pale,24,343)
  const p=[75,154],q=[75,352]
  for(const [o,c,r] of [[p,wine,0],[q,sea,2]]){
   token(g,add(o,0,-26),r,c,8)
   text(g,o[0]+105,o[1]-26,L(s,...names[r]),c,22,167)
   for(let j=0;j<150;j++){
    const a=to([221,o[1]+61],dotPlace(j,o[0],o[1],21.4,13.4),h)
    dot(g,a,paper,4.7,c+'b4',1.35)
   }
  }
  text(g,220,546,'? / 150',gold,28)
 })
 text(g,820,549,'H = 8      H = 0.8 max(P − 60, 0)',ink,25,594)
}
function back(g,s,t){
 const b=step(t,59.78,60.17)
 fade(g,1-b,()=>testbank(g,s,t))
 fade(g,b,()=>{
  const v=at(t,61,0,61.89,1,62.14,1,62.96,0),h=step(t,62,62.91)
  closingPlate(g,s,v,h)
  ring(g,landing,t%1)
 })
}
const shots=[intro,rules,env,cliffs,mapResults,uncertainty,diverge,demo,testbank,back]
const times=[0,7,14,18,23,28,35,45,57,59]
export function draw(g,s){
 g.lineJoin='round';g.lineCap='round'
 if(s.params)return example(g,s,{...defaults,...s.params})
 const t=offsets[s.chapter]+s.cue+s.u
 for(let j=0;j<shots.length;j++){
  const a=times[j],b=times[j+1]
  const show=j===9?(t>=59?1:0):j?step(t,a-.092,a+.092):1
  const hide=b===59?(t<59?1:0):b?1-step(t,b-.092,b+.092):1
  fade(g,show*hide,()=>shots[j](g,s,t))
 }
}
