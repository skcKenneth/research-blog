// EP62. The unit grid, uncertainty disks and slider game are illustrations.
// The synthetic orbital replay starts in chapter five, with original source samples.
import {count,chord,disk,cloud,best,loss,views,zoom,sample} from './data.mjs'
import {paths,fine} from './data-pair.mjs'
export const nativePalette=true,landing=[419,317],offsets=[1,11,24,37,46,57]
const {sin,cos,PI,exp,max,min,abs,round,floor,sqrt,log,atan2,hypot}=Math,turn=2*PI
const wine='#7A1E3A',blue='#00647A',ink='#231F23',grey='#5E5256',rule='#BBAD9F',gold='#875607',leaf='#365E4A',paper='#FBF6E9'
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

const rad=218,step=rad/5,origin=landing
const pass=x=>shift(origin,step*x,-3*step)
function crosses(g,o,r=rad){
 g.dot(o,r,'#B7D4D52B')
 g.seg(shift(o,-r,0),shift(o,r),rule+'B8',1.5,[5,6])
 g.seg(shift(o,0,-r),shift(o,0,r),rule+'B8',1.5,[5,6])
 g.ring(o,r,wine,3.5)
 for(let i=0;i<40;i++)g.seg(polar(o,r-1,i*turn/40),polar(o,r+(i%5?5:11),i*turn/40),wine,1.6)
 g.halo(o,6.5,wine)
}
function measureLine(g,p,v){
 g.seg(p,v,wine,3.5)
 g.halo(v,7,blue)
}
function opening(g,q){
 const {fade,seg,halo,trace,text,words}=g
 crosses(g,origin)
 const u=S(q,1,2.11),r=S(q,2.77,3.78)
 const tail=t=>pass(-4+8*t)
 seg(tail(0),tail(1),rule,1.7,[5,5])
 seg(tail(0),tail(u),blue,4)
 const point=tail(u)
 measureLine(g,origin,point);tick(g,point,q,blue,11)
 fade(S(q,1.64,2.3),()=>{
  const numbers=[1,2,8].map(n=>chord(n).inside)
  for(let i=0;i<3;i++){
   const p=[792+135*i,281],h=S(q,1.91+.29*i,2.31+.29*i)
   fade(h,()=>{text(''+numbers[i],...p,76,[grey,wine,blue][i]);g.ring(p,54+3*sin(q*3+i),[grey,wine,blue][i]+'67',2)})
  }
  fade(r,()=>words('同一條路徑？','Same path?',934,445,ink,32))
 })
 fade(r,()=>{
  const f=t=>pass(M(4,-4,t))
  g.trace(f,r,gold,7)
  g.seg(origin,f(.5*r),gold,2,[5,5])
 })
}
function world(g,o,r,t){
 const {curve,dot,ring}=g
 dot(o,r+12,blue+'0C');dot(o,r+6,sky+'15');dot(o,r,'#CEE1DF')
 for(let i=0;i<10;i++){
  const lam=i*PI/5+t
  if(cos(lam)<0)continue
  curve(u=>{let a=(u-.5)*PI;return shift(o,r*cos(a)*sin(lam),r*sin(a))},blue+'56',1.7,36)
 }
 for(let i=-3;i<=3;i++){
  const a=i*PI/8
  g.seg(shift(o,-r*cos(a),r*sin(a)),shift(o,r*cos(a),r*sin(a)),blue+'56',1.7)
 }
 ring(o,r,blue,2.5)
}
function craft(g,o,col,angle,q,k=1){
 const P=(a,b)=>shift(polar(o,k*a,angle),k*b*sin(angle),k*b*cos(angle))
 const edge=(a,b,u,v,c=ink,w=2)=>g.seg(P(a,b),P(u,v),c,w*k)
 for(const s of [-1,1]){
  edge(8*s,0,21*s,0,ink,3)
  poly(g,[[18*s,-11],[50*s,-11],[50*s,11],[18*s,11]].map(z=>P(...z)),col,ink)
  for(let j=1;j<4;j++)edge((18+8*j)*s,-11,(18+8*j)*s,11,paper+'A9',1.3)
  edge(18*s,0,50*s,0,paper+'C5',1.2)
  edge((31+12*sin(q*4))*s,-10,(31+12*sin(q*4))*s,10,sun,2)
 }
 poly(g,[[-10,-12],[10,-12],[10,12],[-10,12]].map(z=>P(...z)),'#F8E9BF',col,2)
 g.dot(o,k*5,col)
 edge(0,-12,0,-22)
 g.curve(t=>P(9*cos(PI*t),-26+5*sin(PI*t)),gold,2,17)
}
function motion(g,q){
 const {curve,seg,arrow,halo,fade,text,words}=g
 const phase=M(3.13,5.83,S(q,3.86,5.35)),frame=S(q,4.96,5.8),u=S(q,6.87,7.75),roll=S(q,8.74,9.85)
 const o=[552,327]
 const orbit=(j,t)=>shift(o,(328+j*8)*cos(t),194*sin(t)+j*74*cos(t))
 const delta=orbit(0,phase)
 const target=[331+191*u,414-56*u],far=[798+191*u,183-56*u]
 const p=xy(delta,target,frame),v=xy(orbit(1,phase+.31),far,frame)
 const grid=u=>shift(p,155*cos(u),155*sin(u))
 fade(1-frame,()=>{
  for(let j=0;j<2;j++)curve(t=>orbit(j,turn*t),[wine,blue][j]+'88',2.5,154)
  world(g,o,124,phase)
  for(let j=0;j<2;j++){
   const path=t=>orbit(j,t+.31*j)
   curve(path,[wine,blue][j],4,50,phase,phase-1.25)
  }
 })
 fade(frame,()=>{
  const theta=roll*(1.05+.34*rate(q,9.85,10.93))
  for(let j=0;j<2;j++){
   const a=theta+j*PI/2
   arrow(p,polar(p,205*frame,a),grey,2.3)
   for(let k=1;k<5;k++)seg(polar(polar(p,k*40*frame,a),6,a+PI/2),polar(polar(p,k*40*frame,a),6,a-PI/2),rule,1.7)
  }
  arrow(p,v,gold,4.2)
  fade(1-S(q,6.89,7.32),()=>{text('r = r₂ − r₁',935,361,40,wine);words('相對位置','Relative position',939,460,grey,26)})
  fade(S(q,6.75,7.35)*(1-S(q,8.66,9.14)),()=>{
   for(const pt of [p,v]){
    const old=shift(pt,-191*u,56*u)
    g.ring(old,12,grey,2);arrow(old,pt,blue,3)
   }
   seg([331,414],[798,183],rule,2,[5,5]);text('Δv − Δv = 0',889,472,39,blue)
  })
  fade(roll,()=>{
   curve(t=>polar(p,133,theta*t),wine,3)
   words('旋轉參考軸','Rotating axes',911,418,wine,28)
   g.arrow(grid(-theta),grid(-theta-.13),wine,3)
  })
 })
 craft(g,p,wine,.37*roll,q)
 craft(g,v,blue,-.25+.5*roll,q)
 fade(frame,()=>g.halo(xy(p,v,rate(q,5.66,6.94)),5,gold))
}
function geometry(g,q){
 const {curve,seg,halo,fade,text,words,brace}=g
 const show=S(q,10.83,11.77),start=S(q,11.77,12.51)
 for(let i=-5;i<=5;i++){
  const x=i*step
  seg(shift(origin,x,-rad),shift(origin,x,M(-rad,rad,show)),rule+'80',1.4)
  seg(shift(origin,-rad,x),shift(origin,M(-rad,rad,show),x),rule+'80',1.4)
 }
 crosses(g,origin)
 const f=x=>[944+55*x,488-(x*x+9)*14],z=S(q,14.74,15.29)
 const x=M(-4,0,S(q,13.92,14.89))+4*S(q,14.94,15.53)-4*S(q,15.58,16.45)
 const p=pass(x)
 fade(start,()=>{
  seg(pass(-4),pass(4),blue+'90',2.6);seg(pass(-4),p,blue,4.4)
  seg(origin,pass(0),wine,3);seg(pass(0),p,blue,3)
  seg(pass(0),shift(pass(0),11,0),grey,2)
  seg(shift(pass(0),0,11),shift(pass(0),11,11),grey,2);seg(shift(pass(0),11),shift(pass(0),11,11),grey,2)
  measureLine(g,origin,p)
  fade(span(q,11.93,13.36,.26),()=>{
   const corner=shift(origin,-4*step),u=rate(q,12,13.16)
   const path=v=>v<4/7?xy(origin,corner,v*7/4):xy(corner,pass(-4),(7*v-4)/3)
   for(let i=1;i<=7*u;i++)g.dot(path(i/7),4,gold)
   g.curve(path,gold,3,70,u);g.trace(path,u,gold,5)
  })
  text('3',457,253,30,wine)
  fade(1-S(q,13.83,14.26),()=>{
   text('4',331,151,30,blue)
   text('5',293,287,32,gold)
  })
 })
 fade(1-z,()=>{
  words('方格示例','Unit grid',942,178,ink,28)
  const move=S(q,13.68,13.91)
  fade(S(q,12.86,13.52)*(1-move),()=>text('3² + 4² = 5²',942,307,41,wine))
  fade(move,()=>text('3² + x² = d²',942,307,41,wine))
  fade(S(q,13.86,14.41),()=>text('d = '+hypot(x,3).toFixed(2),942,435,37,blue))
 })
 fade(z,()=>{
  seg([714,488],[1176,488],grey)
  seg([944,488],[944,122],rule,1.5,[5,6])
  text('d² = x² + 9',943,71,35,ink)
  curve(t=>f(8*t-4),blue,4,117,S(q,14.76,15.54));seg(f(x),[f(x)[0],488],gold,3)
  halo(f(x),7,gold)
  fade(S(q,15.93,16.44),()=>{text('9',899,377,27,gold);text('d = 3',942,544,37,wine)})
 })
}
function encounter(g,q){
 const {seg,fade,halo,words,curve}=g
 const o=[545,312],k=S(q,16.94,18.23),v=S(q,18.68,19.84)
 const p=(x,y,z=0)=>shift(o,x*(.14+.86*k)+z*(1-k),y+z*.3*(1-k))
 const ellipse=(r,t)=>p(r*cos(t*turn),r*sin(t*turn))
 poly(g,[p(-243,-213),p(243,-213),p(243,213),p(-243,213)],blue+'0C',rule)
 for(let j=-4;j<=4;j++){
  seg(p(-235,46*j),p(235,46*j),rule+'72',1.4)
  seg(p(46*j,-204),p(46*j,204),rule+'72',1.4)
 }
 g.arrow(p(0,0,-364),p(0,0,364),wine,3)
 g.halo(o,6,wine)
 curve(t=>ellipse(80,t),wine,4,72,S(q,17.88,18.84))
 halo(p(157,0,340*(1-2*S(q,16.89,17.92))),8,blue)
 fade(k,()=>words('交會平面','Encounter plane',987,171,blue,26))
 fade(S(q,17.9,18.55),()=>{g.brace(o,p(80,0),wine);g.text('R = r₁ + r₂',989,309,34,wine)})
 for(let [i,[a,b]]of cloud.entries()){
  if(i>=500*v)break
  const u=1-.76*v
  const [x,y]=[157+38*a,38*b]
  g.dot(p(x,y,(i%7-3)*u*78),2.9,hypot(x,y)<80?wine:blue+'93')
 }
 fade(v,()=>words('圓內的概率','Mass inside',983,464,gold,26))
}
function probability(g,q){
 const {curve,halo,dot,seg,fade,text,words}=g
 const sigma=.5+S(q,20.96,21.85)+1.5*S(q,21.96,22.85)
 const o=[337,318],unit=75,p=shift(o,2*unit),f=s=>[785+155*(s-.5),452-3200*disk(s)]
 g.dot(o,unit,wine+'1D');g.ring(o,unit,wine,3)
 for(let j=1;j<=3;j++){
  const r=unit*sigma*j*.5
  fade(1-S(r,196,235),()=>g.ring(p,r,blue+'52',1.4))
 }
 for(let [a,b]of cloud){
  const x=a*sigma*unit,y=b*sigma*unit
  const t=shift(p,x,y)
  if(t[0]<73||t[0]>704||abs(y)>222)continue
  const inside=hypot(x+150,y)<unit
  fade(1-S(max(0,(t[0]-666)/38,(113-t[0])/40,(abs(y)-186)/36)),()=>dot(t,inside?4.5:2.8,inside?wine:blue+'A9'))
 }
 seg(o,p,grey,2,[5,4]);halo(o,4,wine);halo(p,5,blue)
 g.brace([337,569],[487,569],grey,2);text('2',412,545,23,grey)
 words('示例','Example',134,81,wine,24,152)
 text('σ = '+sigma.toFixed(2),526,71,31,blue)
 seg([785,452],[1175,452],grey);seg([785,452],[785,133],grey)
 text('σ',1207,452,24,grey)
 text((100*disk(sigma)).toFixed(2)+'%',980,64,40,wine)
 curve(t=>f(.5+2.5*t),wine,4,94,(sigma-.5)/2.5)
 halo(f(sigma),7,gold);tick(g,f(sigma),q)
 fade(S(q,22.95,23.62),()=>words('固定中心','Fixed center',980,542,grey,25,380))
}

function game(g,q){
 const {curve,seg,text,words,fade,halo}=g
 const slide=S(q,24.74,25.42),b=S(q,28.93,29.81),a=2.77*S(q,26.75,27.84)-1.27*S(q,27.86,28.77)-b/2
 const scale=94,gap=3-a-b
 const point=(x,y)=>[112+x*125,y]
 for(let j=0;j<2;j++){
  const y=131+341*j,colour=j?blue:wine,end=point(j?b:a,y)
  fade(slide,()=>{
   seg(point(0,y),point(3,y),rule,5)
   for(let k=0;k<=3;k++){seg(point(k,y-10),point(k,y+10),grey,2);text(k+'',point(k,y)[0],y+39,23,grey)}
   seg(point(0,y),end,colour,7)
   halo(end,9,colour)
  })
  const o=xy([430+j*420,293],end,slide)
  fade(1-slide,()=>craft(g,o,colour,.15*sin(3*q+j),q,1.46))
  fade(slide,()=>text(j?'b':'a',71,y,33,colour))
 }
 fade(1-slide,()=>{
  seg([536,293],[742,293],gold,2.6,[7,8]);g.trace(t=>[536+206*t,293],S(q,23.86,24.85),gold,7)
  words('誰來負擔？','Who pays?',636,471,wine,29)
 })
 fade(slide,()=>{
  words('貢獻遊戲','Contribution game',303,266,ink,26,387)
  text('a + b = '+(a+b).toFixed(2),303,348,35,ink)
  text('3',797,77,35,gold)
  const X=v=>603+v*131
  seg([603,113],[996,113],gold,9)
  seg([603,113],[X(a),113],wine,10);seg([X(a),113],[X(a+b),113],blue,10)
  for(let i=0;i<=3;i++)g.dot([X(i),113],5,ink)
 })
 fade(S(q,25.79,26.56),()=>{
  for(let j=0;j<=1;j++){
   const v=abs(j?a:gap),col=j?wine:gold,x=j?1034:711,size=scale*v
   const P=[x-size/2,458-size],Q=[x+size/2,458-size]
   poly(g,[P,Q,[Q[0],458],[P[0],458]],col+'32',col,3)
   for(let k=1;k<v;k++){
    seg(shift(P,k*scale),[P[0]+k*scale,458],col+'72',1.4)
    seg(shift(P,0,k*scale),shift(Q,0,k*scale),col+'72',1.4)
   }
   text(j?'a²':'(3 − a − b)²',x,507,29,col)
  }
  text('J₁ = '+loss(a,b).toFixed(2),862,570,32,ink)
 })
}
function replies(g,q){
 const {text,seg,halo,fade,words,curve}=g
 const origin=[174,505],pt=(a,b)=>shift(origin,146*a,-146*b)
 const h=S(q,29.86,30.49),k=S(q,30.37,30.96),show=S(q,30.97,31.61)
 g.arrow(pt(0,0),pt(3.05,0),grey,2)
 g.arrow(pt(0,0),pt(0,3.05),grey,2)
 text('a',658,505,30,wine);text('b',68,102,30,blue)
 for(let i=1;i<=3;i++){
  seg(pt(0,i),pt(3,i),rule+'80',1.6)
  seg(pt(i,0),pt(i,3),rule+'80',1.6)
  text(''+i,134,pt(0,i)[1],24,grey)
  text(''+i,pt(i,0)[0],546,24,grey)
 }
 const one=t=>pt(best(t*3),t*3),two=t=>pt(t*3,best(t*3))
 curve(one,wine,5,58,h);halo(one(h),6,wine)
 curve(two,blue,5,58,k);fade(k,()=>halo(two(k),6,blue))
 text('a = (3 − b) / 2',930,142,36,wine)
 fade(k,()=>text('b = (3 − a) / 2',930,231,36,blue))
 fade(show,()=>{
  const other=M(.91,0,S(q,31.38,32.31))
  const x=1+other*sin(6*q)
  seg(pt(0,1),pt(x,1),gold,2,[5,6]);seg(pt(1,0),pt(1,1),gold,2,[5,6])
  g.halo(pt(1,1),8,gold);g.ring(pt(x,1),12,wine,3)
  text('J₁ = '+loss(x,1).toFixed(2),931,350,34,ink)
  fade(S(q,31.99,32.5),()=>{text('1 + 1 < 3',931,445,37,gold);words('小遊戲的均衡','Game equilibrium',932,539,wine,23)})
 })
}
function updates(g,q){
 const {curve,seg,text,words,halo,fade}=g
 const cut=S(q,33.89,34.6)
 for(let j=0;j<2;j++){
  const o=[332+j*616,305],col=j?blue:wine
  for(let x=0;x<6;x++)for(let y=0;y<6;y++){
   const p=shift(o,33*x-82.5,33*y-82.5)
   const r=3+6*(.5+.5*cos(1.7*x+2*y-4*q+j))
   g.dot(p,r,col+'CC')
  }
  text(j?'P₂':'P₁',o[0],134,39,col)
  const loop=t=>polar(o,143,t*turn)
  curve(loop,col,2,96);g.trace(loop,(q*.49+.24*j)%1,col,6)
  fade(1-cut,()=>{
   const f=t=>shift(xy([498,266],[782,266],j?1-t:t),0,(j?1:-1)*82*sin(PI*t)+78*j)
   curve(f,col,3.6,91)
   g.trace(f,(q*.78)%1,gold,7)
  })
 }
 fade(cut,()=>{
  for(let s of [-1,1])seg([611,305+32*s],[669,305-32*s],wine,6)
  words('缺少交叉項','Cross terms absent',640,530,wine,27,486)
 })
 fade(1-cut,()=>words('彼此的回應','Linked responses',640,530,blue,27))
}
function penalty(g,q){
 const {curve,seg,words,text,halo,fade}=g
 const x=3-3*S(q,34.91,35.91)+1.12*S(q,36.48,36.93),o=[344,332]
 const f=x=>[739+x*135,486-36*x*x]
 seg([739,486],[1180,486],grey,2.5);seg([739,486],[739,121],grey,2.5)
 curve(t=>f(3*t),wine,4)
 text('d²',687,124,32,wine);text('d',1215,486,30,grey)
 seg(f(x),[739+x*135,486],gold,3)
 halo(f(x),7,gold)
 const v=shift(o,72*x)
 g.ring(o,x*72+1,blue+'79',2)
 g.halo(o,8,wine);g.halo(v,6,blue);g.seg(o,v,grey,2)
 text('d = '+x.toFixed(2),346,74,31,blue)
 text('d² = '+(x*x).toFixed(2),951,78,34,wine)
 fade(S(q,35.87,36.3),()=>words('平方項在零點最小','Minimum at zero',645,542,wine,25))
}
function network(g,q){
 const {curve,seg,text,words,halo,fade}=g
 const growth=S(q,39.93,40.84),n=10+round(growth*40)
 const o=[357,320],R=215,spin=.115*q
 const p=j=>polar(o,R,turn*j/n+spin)
 const upto=1+floor(8*S(q,39,39.93))
 const partial=span(q,38.95,39.96,.14),open=S(q,37.72,38.77)
 let k=0
 for(let i=0;i<n;i++){
  for(let j=i+1;j<n;j++){
   if(k++>=count(n)*open)continue
   seg(p(i),p(j),i<upto&&partial>.1?wine+'9C':growth>.13?sky+'20':blue+'6F',growth>.13?1.2:2)
  }
 }
 for(let j=0;j<n;j++){
  g.dot(p(j),7,paper);g.dot(p(j),5.5,j?blue:wine)
 }
 const here=round((n-1)*S(q,37,37.94))
 halo(p(here),7,wine)
 text('N = '+n,906,130,34,ink)
 fade(open,()=>{
  text('N (N − 1) / 2',906,259,35,blue)
  text(''+count(n),906,367,48,wine)
  fade(partial,()=>text('9 + 8 + … + 1',906,492,31,gold))
  fade(growth,()=>words('可配對數','Possible pairs',906,508,grey,26))
 })
}
function logCircle(g,q){
 const {seg,fade,words,text,halo}=g
 const magnify=span(q,42.78,45.19,.57),o=[361,321]
 const r=211
 const f=t=>shift(o,-285+570*t,-148)
 const u=S(q,40.83,42.81)
 fade(1-magnify,()=>{
  crosses(g,o,r)
  seg(f(0),f(1),blue,2)
  halo(f(u),7,blue)
  const thin=S(q,44.86,45.45)
  for(let k=0;k<13;k++){
   const p=f(k/12),inside=hypot(p[0]-o[0],p[1]-o[1])<r
   fade(k===0||k===12?1:1-thin,()=>{
    if(k/12<=u)g.dot(p,6,inside?wine:blue)
    if(inside&&k/12<=u)fade(1-S(q,42.52,42.95),()=>g.ring([818+(k-3)*46,403],12,wine,4))
   })
  }
  text('5 km',924,174,36,wine)
  fade(S(q,41.74,42.39)*(1-thin),()=>words('逐點記錄','Sample records',926,299,ink,25))
  fade(thin,()=>words('取樣之間','Between samples',926,379,ink,25))
 })
 fade(magnify,()=>{
  const h=S(q,42.81,44.56)
  const scale=.17*1250**(1-(1-h)**2)
  g.ring(o,scale,blue,3)
  seg(o,shift(o,scale),blue,3)
  g.halo(o,6,wine);halo(shift(o,scale),6,blue)
  g.brace([o[0],568],[o[0]+scale,568],blue)
  text('4 m',926,157,38,blue)
  fade(S(q,43.96,44.54),()=>{text('5000 / 4 = 1250',923,299,38,wine);words('半徑比','Radius ratio',926,432,grey,27)})
 })
}

function startPair(g,q){
 const {seg,arrow,text,words,fade,halo}=g
 const a=[269,444]
 const dx=238,dy=83,dz=183
 const v=[a,shift(a,dx),shift(a,dx+60,-dy),shift(a,dx+60,-dy-dz)]
 const up=S(q,46.81,47.76)
 const C=v[3]
 craft(g,shift(a,-50,57),wine,.27,q)
 craft(g,shift(C,24,-61),blue,-.23,q)
 for(let k=0;k<3;k++){
  const p=xy(v[k],v[k+1],S(q,46.63+k*.39,47.02+k*.39))
  seg(v[k],p,[wine,blue,gold][k],4);g.dot(p,4,grey)
 }
 const s=S(q,47.93,48.65)
 seg(a,xy(a,C,s),wine,4);halo(a,7,wine);halo(C,7,blue)
 fade(up,()=>{text('0.5 km',925,162,34,gold);words('輸入參數','Input parameter',925,243,gold,24)})
 fade(s,()=>{text('1.173 km',925,379,37,wine);words('初始距離','Initial separation',925,460,wine,24)})
}
export const lab={
 title:['改變前後，最近距離有多近？','How close is the closest sample?'],
 intro:['切換原始路徑和原型輸出，逐步重播合成雙衛星例子。比較左圖平面投影與右圖三維距離。放大開首十一點檢查最低讀數。','Switch between the unchanged pair and prototype output. Compare the two-axis projection to three-dimensional range. Zoom to the first eleven samples to inspect the minimum. All inputs are synthetic.'],
 chapter:4,
 controls:[
  {key:'run',label:['合成重播','Synthetic replay'],value:0,options:views},
  {key:'detail',label:['查看範圍','View'],value:0,options:zoom},
  {key:'progress',label:['重播百分比','Replay percentage'],value:100,min:0,max:100,step:2}
 ],
 readout(p){
  const {index,d,min,at}=sample(p)
  return ['第 '+(index+1)+' 點相距 '+d.toFixed(4)+' 公里，至今最低 '+min.toFixed(4)+' 公里（第 '+(at+1)+' 點）。左圖只顯示兩軸投影。','Sample '+(index+1)+' has range '+d.toFixed(4)+' km. Minimum so far '+min.toFixed(4)+' km at sample '+(at+1)+'. The map shows only two axes.']
 }
}
function pair(g,q,params=null){
 const {curve,seg,words,text,fade,halo}=g
 const lens=params?+params.detail:S(q,51.82,52.26),demo=!params
 const show=params?+params.run:S(q,50.94,51.39)
 const progress=params?+params.progress:(q<51?100*S(q,48.86,50.79):100)
 const o=[M(316,217,lens),318],scale=M(.87,244,lens)
 const axes=[M(244,200,lens),220]
 seg(shift(o,-min(axes[0],o[0]-59)),shift(o,axes[0]),rule)
 seg(shift(o,0,-213),shift(o,0,214),rule)
 for(let i=1;i<=4;i++)g.ring(o,i*M(48,32,lens),blue+'31',1.5)
 halo(o,5,wine)
 for(let j=0;j<=4;j++)seg([675,469-j*78],[1178,469-j*78],rule+'86',1.5)
 const X=k=>675+503*k,Y=d=>M(469-1.16*d,469-511*(d-1.08),lens)
 const build=(run,detail,value,emphasis=1)=>{
  const data=paths[run],colour=run?wine:blue
  const {index:n,at,min:low,last}=sample({run,detail,progress:value})
  const E=k=>shift(o,data.x[k]*scale/1e6,-data.y[k]*scale/1e6)
  const H=k=>[X(detail?M(k/720,k/10,lens):k/last),Y(data.range[k]/1e6)]
  const draw=h=>{if(n)curve(t=>h(round(t*n)),colour,3,n)}
  draw(E);draw(H)
  if(detail)for(let i=0;i<=n;i++){
   g.dot(E(i),4,colour);g.dot(H(i),4,colour)
  }
  fade(emphasis,()=>{
   seg(o,E(n),colour,2.4);tick(g,H(n),q,colour)
   halo(E(n),6,colour);halo(H(n),7,colour)
   g.ring(E(at),12,gold,3);g.ring(H(at),12,gold,3)
   seg([H(at)[0],469],H(at),gold,2,[4,5])
   const [,z,e]=views[run]
   words(z,e,286,56,colour,25)
   words('取樣最小值','Sample minimum',763,544,gold,22)
   text(low.toFixed(4)+' km',1054,545,33,colour)
  })
 }
 // Detail and full views have different domains. Interpolate drawing scales
 // of the first 11 samples only. Pull all later samples back before zooming in.
 const detail=params?+params.detail:(q>=51.82?1:0)
 if(params)build(+params.run,detail,progress)
 else {
  const tail=1-S(q,51.58,51.82)
  const total=detail?100:min(progress,100*(10+710*tail)/720)
  build(0,detail,total,1-show)
  fade(show,()=>build(1,detail,detail?100:min(100*S(q,50.86,51.54),total),1))
 }
 text('x, y',281,565,27,grey)
 words('三維距離','3D distance',924,59,blue,24)
 if(demo)fade(span(q,49.87,50.99,.22),()=>text('721',609,112,27,grey))
}
function shared(g,q){
 const {seg,arrow,text,fade,words,curve,halo}=g
 const together=S(q,53.92,54.67)
 for(let i=0;i<2;i++){
  const h=S(q,52.9+i*.26,53.46+i*.26)
  const p=xy([235,203+216*i],[352,334],together)
  const a=shift(p,h*245,-72*h),col=i?blue:wine
  arrow(p,a,col,6)
  halo(p,6,col)
  fade(1-together,()=>craft(g,shift(p,-93),col,.12,q))
 }
 text('Δv₁ = Δv₂',923,181,38,wine)
 fade(together,()=>text('Δv₂ − Δv₁ = 0',923,287,39,blue))
 const split=S(q,54.85,56.54)
 fade(split,()=>{
  for(let j=0;j<2;j++){
   const p=i=>[111+470*i,525-(paths[j].range[round(720*i)]/1e6)*.46]
   curve(p,j?wine:blue,3,720,split)
   halo(p(split),5,j?wine:blue)
  }
  words('稍後的距離','Later separation',340,578,grey,19)
 })
 fade(S(q,55.87,56.53),()=>words('燃料比較？','Fuel comparison?',920,455,gold,26))
}
function density(g,q){
 const {seg,curve,halo,words,text,fade}=g
 const pt=i=>[116+(i-20)*67,484-(fine[i]/1000-1084)*41]
 for(let i=0;i<=4;i++)seg([116,484-82*i],[786,484-82*i],rule+'9A',1.6)
 const t=S(q,56.94,57.88),h=S(q,57.87,58.73)
 seg(pt(20),xy(pt(20),pt(30),t),wine,2,[5,5])
 halo(pt(20),7,wine);halo(pt(30),7,wine)
 for(let i=21;i<30;i++){
  const u=S(q,57.82+.07*(i-20),58.11+.07*(i-20))
  if(!u)continue
  const p=xy(xy(pt(20),pt(30),(i-20)/10),pt(i),u)
  g.dot(p,5,blue)
 }
 fade(h,()=>{curve(t=>pt(20+round(t*10)),blue,3.3,10,h);halo(pt(26),6,gold);tick(g,pt(26),q)})
 words('輸出間隔','Output spacing',1003,109,grey,25)
 text('10 s',1004,205,28,wine)
 text('1086.1 m',1004,272,36,wine)
 fade(h,()=>{text('1 s',1004,370,28,blue);text('1084.2 m',1004,439,36,blue)})
 fade(S(q,58.91,59.4),()=>{g.brace([116,527],[786,527],gold,3);text('10 s',450,568,25,gold)})
}
function counts(g,q){
 const {text,seg,halo,words,fade,dot,curve}=g
 const rise=S(q,59.86,60.87),end=S(q,60.86,61.85)
 const p=i=>[116+2.2*i,501-74*(fine[i]/1e6)]
 seg([116,131],[842,131],wine,2.8,[5,5]);text('5 km',135,86,27,wine)
 curve(t=>p(round(t*330)),grey,2,330,rise)
 let coarseCount=0
 for(let i=0;i<=330*rise;i+=10){
  const inside=fine[i]<5e6
  if(inside)coarseCount++
  g.ring(p(i),5,inside?wine:grey,2.3)
 }
 fade(rise,()=>{text('10 s',1037,158,26,wine);text(String(coarseCount),1037,241,53,wine)})
 fade(end,()=>{
  let fineCount=0
  for(let i=0;i<=330*end;i++){
   const inside=fine[i]<5e6
   if(inside)fineCount++
   dot(p(i),2.5,inside?blue:grey)
  }
  text('1 s',1037,339,26,blue)
  text(String(fineCount),1037,419,53,blue)
 })
 const h=span(q,61.78,63.29,.4)
 fade(h,()=>{
  const x=round(318*S(q,61.77,62.83))
  halo(p(x),6,gold)
  words('同一次經過','One pass',463,554,ink,24)
 })
}
function check(g,q){
 const {fade,curve,seg,text,words}=g
 const u=S(q,62.9,64.51),o=[440,305]
 for(let j=0;j<3;j++){
  const path=t=>shift(o,324*cos(t*turn),134*sin(t*turn)+95*cos(t*turn)*(-1+j))
  const col=[wine,blue,gold][j]
  curve(path,col+'76',2.3)
  const t=.11+j*.238+u*.27
  const p=path(t)
  g.ring(p,22+9*sin(q+j),col+'9e',2)
  craft(g,p,col,0,q,.6)
 }
 fade(S(q,63.04,63.51),()=>words('合成模型','Synthetic model',985,208,blue,27))
 fade(S(q,63.85,64.48),()=>words('仍需驗證','Validation needed',985,366,wine,27))
}
function answerView(g,t,a=0,b=0,c=0,h=0){
 const {seg,halo,words,text,fade,dot}=g
 crosses(g,origin)
 seg(pass(-4),pass(4),blue,3)
 const pt=pass(M(-4,0,t))
 fade(1-S(a),()=>measureLine(g,origin,pt))
 const point=(x,alpha)=>fade(alpha,()=>{
  const p=pass(x),col=abs(x)===4?grey:blue
  g.dot(p,10,paper);g.ring(p,9,col,3)
  if(abs(x)<4)dot(p,6,col)
 })
 point(-4,S(a));point(4,S(a))
 point(0,S(b))
 for(const x of [-3,-2,-1,1,2,3])point(x,S(c,abs(x)*.11,.54+abs(x)*.13))
 const counts=[1,2,8].map(n=>chord(n).inside)
 const fades=[1-S(a),S(a)*(1-S(b)),S(b)*(1-S(c)),S(c)]
 for(let [i,n] of ['?',...counts].entries())fade(t*fades[i],()=>text(''+n,933,299,89,wine))
 fade(t,()=>words('圓內的取樣點','Samples inside',936,145,ink,30))
 fade(S(h),()=>{
  seg(origin,pass(0),gold,4);halo(pass(0),6,gold)
  text('3',464,254,31,gold)
  words('只經過一次','One pass',932,445,blue,29)
  g.trace(t=>pass(8*t-4),h,gold,6)
 })
}
export function answer(c,L,a,b,d,h){answerView(brush(c,L),1,a,b,d,h)}
function settle(g,q){answerView(g,S(q,64.8,65.92))}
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

const scenes=[opening,motion,geometry,encounter,probability,game,replies,updates,penalty,network,logCircle,startPair,pair,shared,density,counts,check,settle]
const joins=[
 [4,[419,186],[224,327]],[11,[522,358],[419,317]],[17,[419,186],[545,312]],
 [20,[702,312],[487,318]],[24,[487,318],[430,293]],[30,[237,131],[320,359]],
 [33,[320,359],[332,305]],[35,[640,305],[344,332]],[37,[424,332],[357,320]],
 [41,[572,320],[361,321]],[46,[646,173],[269,444]],[49,[567,178],[316,318]],
 [53,[400,246],[235,203]],[57,[581,406],[786,397]],[60,[518,476],[116,419]],
 [63,[816,132],[440,305]],[65,[440,305],[419,317]]
]
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return pair(g,50,s.params)
 for(let j=0;j<joins.length;j++){
  const [n,A,B]=joins[j]
  if(q<n-.26)return scenes[j](g,q)
  if(q<=n+.26)return bridge(g,q,n-.26,n+.26,A,B,()=>scenes[j](g,q),()=>scenes[j+1](g,q))
 }
 settle(g,q)
}
