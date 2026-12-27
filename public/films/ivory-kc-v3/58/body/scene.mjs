// EP58. A strip is 1 kWh. A quote is in cents per kilowatt-hour.
// Price and energy have distinct marks and travel in opposite directions.
import {efficiency,quote,wants,trade,score,scarcity} from './data.mjs'
import {week,solar,hybridImport} from './data-week.mjs'
export const nativePalette=true,landing=[284,184],offsets=[1,11,20,34,45,54,67]
const {sin,cos,PI,exp,max,min,abs,round,floor,sqrt,log,atan2,hypot}=Math,turn=2*PI
const wine='#7A1E3A',blue='#00647A',ink='#231F23',grey='#5E5256',rule='#BBAD9F',gold='#875607',leaf='#365E4A',paper='#FBF6E9'
const unit=x=>min(1,max(0,x)),M=(x,y,u)=>x+u*(y-x),S=(v,l=0,r=1)=>{const u=unit((v-l)/(r-l));return u*u*(3-2*u)}
const span=(q,a,b,w=.3)=>S(q,a,a+w)*(1-S(q,b-w,b))
const xy=(a,b,t)=>[M(a[0],b[0],t),M(a[1],b[1],t)],shift=(a,x,y=0)=>[a[0]+x,a[1]+y]
const polar=(p,r,a)=>shift(p,r*cos(a),-r*sin(a))

const rate=(x,l,r)=>unit((x-l)/(r-l))
const outGate=x=>1-S(x,.08,.688),inGate=x=>S(x,.312,.92)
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
  if(c.globalAlpha<=.29)return
  c.font='500 '+r+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
  const alpha=c.globalAlpha;c.globalAlpha*=S(alpha,.29,.62)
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


const tint=[wine,blue,leaf]
const hero={rule:1,load:24,solar:12}
const inkMoney='#543870'
const display=x=>x.toFixed(2)
const sign=x=>(x<0?'−':x>0?'+':'')+abs(x).toFixed(2)
function box(g,p,w,h,col=ink,fill=null,t=2.4){
 const {c,seg}=g,[x,y]=p
 if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
 if(!col||!t)return
 const b=[x+w,y],d=[x,y+h],v=[x+w,y+h]
 seg(p,b,col,t);seg(b,v,col,t);seg(v,d,col,t);seg(d,p,col,t)
}
function strip(g,p,w,h=32,col=gold,part=1){
 if(w<=.01)return
 box(g,p,w,h,col+'77',paper,2)
 if(part<=.0001)return
 box(g,p,w*part,h,col,col+'23',2.7)
 const n=Math.max(1,Math.floor(w/11))
 for(let i=0;i<n;i++){
  const k=(i+.24)/n
  if(k>part)break
  g.seg(shift(p,k*w,h*.93),shift(p,min(part,k+.49/n)*w,h*.08),col+'94',1.5)
 }
}
function house(g,P,s=1,c=wine,roof=false,kind=0){
 const {seg,dot,curve}=g
 const p=(x,y)=>shift(P,x*s,y*s)
 const x=kind===2?87:63
 box(g,p(-x,0),x*s*2,72*s,c,paper,2.4*s)
 if(kind===0){
  seg(p(-x-12,6),p(0,-47),c,4*s);seg(p(0,-47),p(x+12,6),c,4*s)
  box(g,p(-19,24),38*s,48*s,c,c+'18')
  if(roof){
   const pv=(i,j)=>p(-65+14*i+9*j,-3-10*i+9*j)
   for(let i=0;i<5;i++)seg(pv(i,0),pv(i,2),blue,2.6*s)
   for(let j=0;j<3;j++)seg(pv(0,j),pv(4,j),blue,2.6*s)
  }
 }else{
  if(kind===2){
   box(g,p(45,-59),24*s,58*s,c,paper)
   for(let j=0;j<3;j++){
    seg(p(-87+j*42,0),p(-45+j*42,-31),c,3*s)
    seg(p(-45+j*42,-31),p(-45+j*42,0),c,2.8*s)
   }
  }else{
   box(g,p(-71,-19),s*142,s*24,c,c+'23')
   for(let j=0;j<7;j++)curve(t=>p(-61+20*j+10*cos(t*PI),5+10*sin(t*PI)),c,2.5*s,15)
  }
  for(let j=-1;j<2;j++)box(g,p(37*j-12,26),s*24,s*26,c,c+'29')
 }
}
function sun(g,P,r,q){
 g.dot(P,r,gold+'22');g.ring(P,r,gold,2.9)
 for(let i=0;i<14;i++){
  const a=i*turn/14+q*.39
  g.seg(polar(P,r+8,a),polar(P,1.53*r+5*sin(q*3+i),a),gold,3)
 }
}
function wire(g,A,B,u,col=blue,size=4,lift=0){
 const f=t=>shift(xy(A,B,t),0,lift*sin(PI*t))
 g.curve(f,col+'8C',size*.56,35)
 for(let i=0;i<5;i++){
  const w=(u+i/5+50)%1
  g.fade(sin(w*PI),()=>g.dot(f(w),size,col))
 }
}
function energy(g,q){
 const {words,fade,curve,halo,dot,seg,text,arrow,trace,brace}=g
 const move=S(q,2.64,3.84),width=M(203,480,move),offer=S(q,1.91,2.75)*(1-move)
 const P=xy([507,282],[401,275],move),step=S(q,1,1.83)
 const area=span(q,3.33,6.13,.68)
 const pack=span(q,5.54,11.08,.47)
 fade(1-S(q,5.56,6.33),()=>{
  house(g,[235,337],1.49,wine,true);sun(g,[147,119],40,q)
  const head=shift(P,0,22)
  wire(g,[254,295],head,q*.61,gold,5,48)
  fade(1-move,()=>{
   wire(g,shift(P,width,22),[917,304],q*.61,gold,4)
   g.ring([1016,304],93,wine,3.6)
   text('14¢',1016,302,55,wine)
   words('每度報價','Quote per kWh',1016,472,wine,26)
   fade(offer,()=>text('?',1016,117,42,ink))
  })
  const F=t=>shift(xy(landing,head,t),0,-68*sin(PI*t))
  fade(1-step,()=>trace(F,step,gold))
  for(const i of [-1,1])fade(offer,()=>strip(g,shift(P,0,i*75*offer),width,44,gold,offer))
  strip(g,P,width,44+128*area,gold,step)
  fade(move,()=>{
   words('五分鐘的一度電','One kWh in five minutes',642,109,wine,28,568)
   fade(area,()=>{
    arrow([401,447],[401,193],ink,2.8)
    arrow([401,447],[982,447],ink,2.8)
    text('12 kW',308,252,31,blue)
    for(let j=0;j<=12;j++)seg([401+40*j,448],[401+40*j,457],blue,1.8)
    brace([401,474],[881,474],blue)
    text('1/12 h',642,511,29,blue)
    const f=S(q,4.62,5.69)
    seg([401+480*f,275],[401+480*f,447],wine,3.5)
    halo([401+480*f,275],7,wine)
    fade(f,()=>text('1 kWh',1065,359,33,gold))
   })
  })
 })
 const bat=shift([641,297],0,0),out=S(q,6.96,7.9),carry=S(q,5.9,6.83)
 fade(pack,()=>{
  const [x,y]=bat
  const scale=S(q,8.53,9.34),res=S(q,9.85,10.61),amount=30-10*res
  fade(outGate(scale),()=>{
   const p=[406,271],w=480
   box(g,shift(p,-16,-28),w+32,117,blue,null,3.7)
   box(g,shift(p,w+17,0),19,59,blue,blue+'36',2.6)
   const level=1-.02*carry-.0196*out
   strip(g,p,w,60,gold,level)
   fade(carry,()=>{
    const loss=shift(p,w*efficiency,0)
    strip(g,shift(loss,0,-122*carry),9.6,60,wine)
    text('−0.02',956,151,28,wine)
   })
   fade(out,()=>{
    strip(g,shift(p,w*.9604,122*out),9.408,60,wine)
    text('−0.0196',959,428,28,wine)
   })
   const u=span(q,6.11,7.22,.25)
   fade(u,()=>text('1 × 0.98 = 0.98 kWh',574,497,35,blue))
   fade(S(q,7.24,8.27),()=>text('0.98 × 0.98 = 0.9604 kWh',622,512,35,wine))
   halo(shift(p,level*w,30),6,gold)
   fade(S(q,7.89,8.46),()=>words('兩次轉換','Two conversions',571,103,wine,26))
  })
  fade(inGate(scale),()=>{
   const A=[290,242],w=703
   box(g,A,w,115,blue,null,3.5);box(g,shift(A,w+1,29),20,58,blue,blue+'30')
   strip(g,shift(A,9,10),w-18,95,blue,amount/100*scale)
   for(let i=0;i<=10;i++)seg(shift(A,9+i*68.5,0),shift(A,9+i*68.5,-14),blue)
   text('100 kWh',953,169,30,blue)
   const x=299+6.85*amount*scale
   halo([x,299],7,gold);text((scale*amount).toFixed(1)+' kWh',x,420,35,gold)
   const u=436
   fade(res,()=>{seg([u,189],[u,380],wine,3.5,[7,6]);words('儲備','Reserve',u,118,wine,23)})
   fade(res,()=>strip(g,xy([582,397],[823,438],res),187,34,gold,res))
  })
 })
}
function local(g,q){
 const {fade,text,words,seg,brace,arrow,halo}=g
 const b=[990,148],c=[990,411],a=[223,265]
 const flash=S(q,11,11.84),cut=S(q,13.63,14.9),fee=S(q,15.55,16.68)
 house(g,a,1.39,wine,true);sun(g,[189,109],36,q)
 for(let j=0;j<2;j++){
  const dest=j?c:b,col=j?blue:wine
  const u=S(q,10.9+j*.4,11.74+j*.4)
  fade(u,()=>{
   house(g,dest,1.12,col,false,j+1)
   wire(g,[325,311],[894,dest[1]+37],q*.49,col,4,j?109:-60)
   const target=j?16:8
   fade(S(q,11.8+j*.24,12.48+j*.24)*(1-fee),()=>text(target+' kW',1157,dest[1]+39,27,col))
  })
 }
 const order=S(q,12.52,13.57)
 fade(outGate(fee),()=>{
  const w=261,m=441
  for(let j=0;j<2;j++){
   const part=(j+1)/3,orderY=151+254*j
   const p=xy([m+(j?87:0),286],[m,orderY],cut)
   fade(order,()=>box(g,[m,orderY],w*2*part*order,37,j?blue:wine,null,2.3))
   strip(g,p,w*part,37,gold,flash)
   halo(shift(p,w*part,18.5),5.8,gold)
  }
  fade(order,()=>text('2 kWh',647,79,31,ink))
  fade(cut,()=>words('按需求比例分','Share in proportion',641,290,blue,26,416))
  fade(span(q,13.64,15.2,.44),()=>{text('1/3',488,104,23,wine);text('2/3',526,375,23,blue)})
 })
 fade(inGate(fee),()=>{
  for(let j=0;j<2;j++)wire(g,[900,j?456:183],[329,325],q*.58,inkMoney,6,j?48:-40)
  const pay=S(q,16.92,17.8),get=S(q,17.94,18.8),d=S(q,18.91,19.83)
  text('15¢ / kWh',624,98,34,inkMoney)
  for(const [j,f,col] of [[0,pay,wine],[1,get,blue]]){
   const x=588+j*62,y=253+(j?1:-1)*68*f
   const p=shift([x,314],0,(j?1:-1)*105*f)
   halo(p,5.8,col);seg(p,[x,314],col,4.5)
   fade(f,()=>text((15+(j?-.3:.3)*f).toFixed(2)+'¢',j?407:490,j?467:133,29,col))
  }
  fade(get,()=>{brace([690,209],[690,419],inkMoney);text('0.60¢',1031,315,32,inkMoney)})
  fade(d,()=>words('兩邊各收費 2%','2% on each side',640,526,inkMoney,25))
 })
}

function pricing(g,q){
 const {curve,arrow,halo,dot,seg,text,words,brace,trace,fade}=g
 const O=[641,370],X=x=>O[0]-441*x,Y=p=>O[1]-(p-12)*64
 const bowl=x=>[X(x),Y(12+8*x*x)]
 const shown=S(q,20.06,20.86),fold=S(q,24.78,25.92),plot=S(q,26.15,27.21),back=S(q,27.07,27.88)
 seg([130,370],[1154,370],grey,2.3);arrow([641,435],[641,105],grey,2.3)
 fade(shown,()=>{
  fade(1-S(q,21.35,22.25),()=>seg([143,178],[143+989*shown,178],leaf,3.6))
  fade(1-S(q,21.83,22.62),()=>{text('15¢',105,178,32,leaf);words('固定價','Fixed price',927,107,leaf,23)})
 })
 fade(span(q,20.79,22.06,.43),()=>{
  const p=S(q,20.9,21.86)
  const a=[318,326],b=[968,326]
  strip(g,a,282,29,blue,1-p*.5);strip(g,[680,326],290,29,wine,1)
  words('按缺口報價','Imbalance quote',644,505,blue,27)
  halo(shift(a,282*(1-p*.5)),6,blue)
 })
 const transfer=S(q,22.03,23.61),triple=S(q,23.96,24.88)
 for(const [j,col]of [[0,wine],[1,blue]]){
  const v=j?triple:transfer,k=j?-1:1
  const x=.5*v*k*(1-back)
  const end=X(x),p=[end,370]
  fade(v,()=>{
   fade(1-plot,()=>{
    arrow(O,p,col,4.8)
    const side=abs(O[0]-end)*fold
    if(side>0)box(g,[min(end,641),370-side],abs(O[0]-end),side,col,col+'1A')
    fade(fold,()=>text('0.25',j?745:530,255,31,col))
    fade(1-fold,()=>{
     const z=j?949:333
     text('24 − '+(24-48*x/2).toFixed(1),z,228,31,col)
     seg([z-70,252],[z+70,252],col,2.3)
     text('24',z,281,28,col)
    })
   })
   const a=bowl(x)
   fade(plot,()=>{
    seg(p,a,col,2,[5,5]);seg(a,[641,a[1]],col,2,[6,6])
    curve(t=>bowl(k*t*.675),col,3.9,53,plot)
    halo(a,7,col)
   })
   halo(p,6,gold)
   text(sign(x),j?902:375,426,30,col)
  })
 }
 fade(span(q,22.05,25.29,.36),()=>words('相對缺口','Relative gap',643,534,ink,26,503))
 fade(span(q,25.54,27.98,.45),()=>text('12 + 8 × '+(.25*(1-back)**2).toFixed(3)+' ≈ '+(12+2*(1-back)**2).toFixed(2)+'¢',642,539,34,inkMoney))
 fade(plot,()=>text((12+2*(1-back)**2).toFixed(2)+'¢',158,89,31,inkMoney))
}
function hybrid(g,q){
 const {fade,seg,curve,arrow,halo,dot,text,words,trace,brace,ring}=g
 const X=e=>[128+12.5*e,460-17*scarcity(e)]
 const launch=S(q,27.93,28.93),add=S(q,28.86,29.66),deduct=S(q,29.73,30.47)
 const split=S(q,30.75,31.48),jump=S(q,31.15,32.15),smooth=S(q,32.86,33.73)
 arrow([128,460],[674,460],grey);arrow([128,460],[128,96],grey)
 // Distinct branches deliberately separated at 20%. Open dot is the excluded left limit.
 fade(launch,()=>{
  curve(t=>X(t*19.999),blue,3.9,28,launch)
  curve(t=>X(20+20*t),wine,3.9,28,launch)
  dot(X(20),7,wine);dot([378,460],7,paper);ring([378,460],7,blue,2.6)
  text('20',378,509,25,wine);text('40',628,494,26,blue)
  words('電量百分比','State of charge (%)',380,556,ink,23)
  words('儲能附加費（美仙）','Storage term (cents)',398,65,wine,23,409)
  text('10',88,289,24,wine)
  const E=jump>.01?19.9:20,point=X(E)
  seg(point,[point[0],460],wine,1.9,[4,6])
  halo(point,7.3,gold)
  fade(split,()=>{
   const f=S(q,31.1,32.89)
   ring(X(20),14+13*f,wine,2.5)
   ring([378,460],13+13*f,blue,2.5)
  })
 })
 fade(outGate(split),()=>{
  for(let j=0;j<2;j++){
   const x=817+j*246,cut=j?4.5:1.5,shade=j?blue:wine,base=10*launch
   const h=a=>471-15.6*a
   const lvl=base+10*add,d=deduct*cut
   strip(g,[x-46,h(base)],92,base*15.6,leaf,1)
   fade(add,()=>strip(g,[x-46,h(lvl)],92,156*add,wine))
   fade(deduct,()=>box(g,[x-46,h(lvl)],92,d*15.6,blue,paper,2))
   halo([x,h(lvl-d)],6.4,gold)
   fade(S(q,28.62,28.95),()=>text((lvl-d).toFixed(1)+'¢',x,106,34,shade))
   text((j?'36':'12')+' kW',x,531,29,shade)
  }
 })
 fade(inGate(split),()=>{
  const f=jump>.01?19.9:20
  words('單次報價測試','First quote test',936,90,wine,26,442)
  text(f.toFixed(2)+'%',935,188,33,ink)
  const a=quote(0,12,24,f)
  text(a.toFixed(2)+'¢',937,273,46,blue)
  fade(smooth,()=>{
   words('帶入舊價，再升回兩成','Carry over, return to 20%',937,396,ink,22,448)
   const u=S(q,33.11,33.85)
   text('8.60 → 17.51¢',935,488,34,wine)
   seg([812,531],[1063,531],rule,2.5);halo([812+251*u,531],6,wine)
  })
 })
}
function respond(g,q){
 const {fade,seg,arrow,curve,text,words,halo,dot,ring,trace}=g
 const coord=(p,r)=>[156+49*(p-12),473-301*r]
 const reveal=S(q,33.91,35),f=S(q,35.37,36.71),p=15+15*f
 fade(1-S(q,37.65,38.02),()=>{
  arrow([156,473],[1131,473],grey);arrow([156,473],[156,84],grey)
  for(let j=0;j<2;j++){
   const col=j?blue:wine,F=t=>coord(t,(t/15)**-(j?.3:.6)),a=F(p)
   curve(t=>F(12+t*18),col,4,61,reveal)
   seg(a,[a[0],473],col,2,[6,7]);halo(a,7,col)
   const h=S(q,35.37,36.2)
   const tag=j?'C':'B'
   text(tag+'   '+(100*(p/15)**-(j?.3:.6)).toFixed(1)+'%',631+j*322,85,30,col)
   fade(S(q,36.72,37.42),()=>text('ε = '+(j?'0.3':'0.6'),657+j*330,386,28,col))
  }
  text(p.toFixed(1)+'¢',coord(p,0)[0],514,29,gold)
  words('原需求的百分比','Share of initial demand',336,75,ink,22)
  fade(1-S(q,35.65,36.46),()=>text('B = 8 kW     C = 16 kW',650,560,25,ink))
 })
 const h=S(q,37.89,38.5),gain=S(q,38.03,39.79)
 fade(h,()=>{
  const x0=420+282*gain
  for(let i=0;i<7;i++){
   const t=i/6,x=470+146*t,low=428-18*cos(13*t),high=174+34*sin(12*t)
   const col=i===3?gold:(i%2?wine:blue)
   seg([157,low],[x,low],col+'81',2)
   seg([x,low],[x,high],col+'81',1.8,[4,6])
   seg([x,high],[772,high],col+'81',2)
   dot([x0,x0>x?high:low],i===3?7:5,col)
  }
  seg([x0,108],[x0,493],gold,2)
  words('家戶門檻示意','Household thresholds',453,550,ink,24,515)
  words('出售比例','Fraction offered',438,68,wine,25)
  fade(span(q,38.56,40.39,.45),()=>{text('p > p̄ (1 + r)',994,270,32,wine);words('近期平均價','Recent mean price',991,376,blue,24)})
  const ask=S(q,40.18,40.83)
  fade(ask,()=>{
   const z=rate(q,40.3,41.44),F=t=>[837+326*t,385-159*sin(t*2.87)]
   curve(F,blue,3.2,72,z);trace(F,z,gold)
   text('ΔU > 0 ?',993,154,32,wine)
   words('單獨改變決定','Unilateral change',1009,480,blue,23)
  })
 })
}
export const lab={
 title:['相同報價，哪邊還缺電？','Same price, which side needs power?'],
 intro:['選平方規則，固定原需求 24 千瓦，將太陽能由 12 調至 36。比較三個微電網五分鐘內的交易。電池停在 20%，首次報價後按調整需求比例分配。','Try 12 and 36 kW of solar against 24 kW of base demand with the squared rule. Three teaching microgrids share local energy over five minutes. Storage stays at 20%. Buyers respond once to a fresh quote.'],
 chapter:3,
 controls:[
  {key:'rule',label:['定價規則','Pricing rule'],value:1,options:[[1,'平方缺口','Squared gap'],[0,'混合','Hybrid'],[2,'固定','Fixed']]},
  {key:'load',label:['原需求（千瓦）','Base demand (kW)'],value:24,options:[12,24,36].map(n=>[n,''+n,''+n])},
  {key:'solar',label:['太陽能（千瓦）','Solar power (kW)'],value:12,min:0,max:36,step:3}
 ],
 readout(p){
  const {price,sold,got,need,spare,receipt,bill}=trade(p),n=x=>x.toFixed(3)
  return ['報價每度 '+display(price)+' 美仙。A 售 '+n(sold)+' 度，B 買 '+n(got[0])+'，C 買 '+n(got[1])+'。還欠 '+n(need)+' 度，餘下 '+n(spare)+' 度。雙方各計 2% 費用後，賣家收 '+display(receipt)+' 美仙，買家共付 '+display(bill)+' 美仙。各項電量分別四捨五入，買賣總數顯示可差 0.001 度。','Quote '+display(price)+' cents/kWh. A sells '+n(sold)+' kWh. B buys '+n(got[0])+' and C buys '+n(got[1])+'. Gap '+n(need)+' kWh, unused solar '+n(spare)+' kWh. With 2% fees per side the seller receives '+display(receipt)+' cents and buyers pay '+display(bill)+' cents. Separate rounding can make totals differ by 0.001 kWh.']
 }
}
// A new comparison starts at cue 45. Rewind the actual offer before
// rescaling the same allocations as fractions of the two requests.
export const offerAt=q=>12+24*S(q,43.84,44.52)*(1-S(q,45,45.30))
function labView(g,q,p){
 const {words,fade,text,halo,dot,seg,brace}=g
 const supply=offerAt(q)
 const P=p??{...hero,solar:supply},r=trade(P),pulse=p?0:q*.72
 const width=126,bar=(x,y,total,part,col)=>{strip(g,[x,y],width*total,36,col,total?part/total:0)}
 const x=104,y=165
 house(g,[192,225],1.26,wine,true)
 sun(g,[101,113],25,pulse)
 for(let j=0;j<2;j++){
  const col=j?blue:wine,Y=189+254*j
  const target=[697,Y]
  house(g,[612,Y+4],.82,col,false,j+1)
  if(r.sold>0)wire(g,[283,261],[542,Y+24],pulse,col,4.6,j?-48:-31)
  else seg([283,261],[542,Y+24],rule,1.8,[6,6])
  bar(703,Y,r.orders[j],r.got[j],col)
  text(('BC'[j])+' ≈ '+r.got[j].toFixed(3)+' kWh',848,Y-45,30,col)
  halo([703+width*r.got[j],Y+18],5.6,gold)
  text(r.power[j].toFixed(2)+' kW',815,Y+78,24,grey)
 }
 bar(83,402,r.offered,r.sold,gold)
 text('A ≈ '+r.sold.toFixed(3)+' kWh',268,365,30,gold)
 text(display(r.price)+'¢ / kWh',331,75,36,inkMoney)
 text(P.solar.toFixed(1)+' kW',267,473,26,blue)
 const shortage=r.need>.00001
 fade(p?1:1-S(q,44.78,44.94),()=>{
  words(shortage?'尚缺':'餘電',shortage?'Still needed':'Unused solar',639,553,shortage?wine:blue,23,314)
  text((shortage?r.need:r.spare).toFixed(3)+' kWh',954,553,29,shortage?wine:blue)
 })
}

function fairness(g,q){
 const {fade,text,words,seg,halo,arrow,brace,dot,curve,trace}=g
 const r=trade(hero),equal=span(q,45.9,47.05,.47)
 fade(outGate(S(q,46.65,47.38)),()=>{
  const reach=1
  for(let j=0;j<2;j++){
   const x=169,y=182+j*191,col=j?blue:wine,fill=M(r.got[j],.5,equal)/r.orders[j]*reach
   const w=M(r.orders[j]*497,682,S(q,45.51,45.98))
   strip(g,[x,y],w,61,col,fill);text('BC'[j],94,y+30,34,col)
   text((100*fill).toFixed(1)+'%',1028,y+31,35,col)
   halo([x+w*fill,y+31],6,gold)
  }
  words('滿足了多少需求？','How much of each request?',641,86,ink,26,592)
  fade(equal,()=>words('每邊分 0.5 度','Give each 0.5 kWh',627,528,ink,25))
 })
 const levels=week[0].units
 const show=inGate(S(q,46.65,47.38)),fold=S(q,48.68,49.57),move=S(q,49.82,50.92)
 // First show the archived denominator. Change it only with the next question.
 const showAssumption=S(q,51.05,51.70),adjust=S(q,52.04,52.52)
 fade(show*(1-S(q,52.58,52.84)),()=>{
  const O=580,scale=63
  for(let i=0;i<3;i++){
   const col=[gold,wine,blue][i],y=181+124*i
   const growth=S(q,46.87+i*.51,47.91+i*.51),base=levels[i]/(i?1:1+.25*adjust)
   const delta=(base-10)*growth
   const actual=M(delta,abs(delta),fold),x=O+scale*actual
   seg([O,y],[x,y],col,8);halo([x,y],6,col)
   const names=[['售電','Solar seller'],['商業','Commercial'],['工業','Industrial']][i]
   words(...names,156,y,col,23,206)
   fade(growth,()=>text(fold>.98?(abs(delta)*10).toFixed(1)+'%':base.toFixed(2)+'¢',1010,y,29,col))
  }
  seg([O,117],[O,490],ink,2.4,[6,6]);text('10¢',O,71,33,ink)
  fade(move*outGate(showAssumption),()=>{text('Δ = '+score(levels).toFixed(3),640,541,33,wine);halo([761+121*move,541],6,gold)})
  fade(inGate(showAssumption),()=>{
   const calc=score([levels[0]/(1+.25*adjust),...levels.slice(1)])
   const pct=60+15*adjust
   text(pct.toFixed(1)+'% → '+calc.toFixed(3),719,550,30,inkMoney)
   words('分母假設','Assumed sales share',320,544,grey,22,360)
  })
 })
 const outside=S(q,52.69,53.47)
 fade(outside,()=>{
  const middle=[618,303]
  house(g,middle,1.47,wine,true)
  const t=S(q,52.77,53.92)
  for(const j of [-1,1]){
   const dest=shift(middle,j*370,-52)
   arrow(shift(middle,j*103,20),xy(shift(middle,j*103,20),dest,t),j<0?blue:wine,4.7)
   words(j<0?'參與':'不參與',j<0?'Participate':'Outside option',dest[0],158,j<0?blue:wine,25)
  }
  text('ΔU ≥ 0 ?',625,493,35,gold)
 })
}
function community(g,q){
 const {fade,words,text,dot,seg,curve,ring,halo}=g
 const u=S(q,54.84,55.94)
 const pos=i=>i<50?[133+i%10*54,152+floor(i/10)*66]:i<55?[772+(i-50)*85,193]:[878+(i-55)*165,360]
 for(let i=0;i<57;i++){
  const h=S(q,53.89+i*.013,54.25+i*.013)
  fade(h*(1-u),()=>house(g,pos(i),i<50?.29:i<55?.5:.65,i<50?gold:i<55?wine:blue,i<50,i<50?0:i<55?1:2))
 }
 fade(1-u,()=>{
  words('50 戶','50 homes',378,71,gold,24)
  words('5 商戶','5 businesses',937,75,wine,24)
  words('2 工業用戶','2 industrial users',950,480,blue,24)
  fade(S(q,54.61,54.85),()=>strip(g,[220,505],310,46,blue,.30))
 })
 fade(u,()=>{
  const reach=7*S(q,54.98,55.99)
  for(let i=0;i<2016;i++){
   const j=floor(i/288),k=i%288
   const p=[133+146*j+7*(k%16),120+19*floor(k/16)]
   if(i<reach*288)dot(p,2.57,blue)
  }
  text('7 × 288 = 2016',641,529,33,ink)
 })
}
const ruleNames=[['混合','Hybrid'],['平方','Squared'],['固定','Fixed']]
const xRaw=t=>[138+806*t,0]
function weekView(g,q){
 const {fade,curve,text,words,seg,halo,dot,brace,arrow}=g
 const draw=rate(q,55.85,57.98),measure=S(q,57.79,59)
 const X=t=>138+806*t,Y=p=>497-(p-9)*31
 const daily=S(q,59.59,60.47)
 const vx=(x,p)=>[X(x),Y(p)]
 arrow([138,501],[971,501],grey)
 arrow([138,501],[138,82],grey)
 for(let i=0;i<=7;i++){
  const x=X(i/7)
  seg([x,114],[x,501],rule+'66',1.6,[3,6])
  text(''+i,x,533,23,grey)
 }
 fade(outGate(daily),()=>{
  const gust=S(q,55.84,56.61)*(1-S(q,56.71,57.38))
  fade(gust,()=>{
   const f=t=>[X(t),141-solar[round(t*2015)]*.0095]
   curve(f,gold,2.7,525,gust)
   words('相同太陽能曲線','Solar profile (kW)',458,53,gold,22,444)
  })
  for(let i=0;i<3;i++){
   const col=tint[i],r=week[i],y=130+142*i
   const f=t=>vx(t,r.prices[round(t*2015)]/1000)
   const label=display(r.mean)+'¢'
   curve(f,col,2.7,Math.max(5,Math.ceil(2015*draw)),draw)
   halo(f(draw),5,col)
   fade(S(q,56.31+i*.17,56.97+i*.17),()=>{
    words(...ruleNames[i],1092,y-28,col,22)
    text(label,1093,y+25,29,col)
    fade(measure,()=>text('σ = '+display(r.sd),1093,y+64,22,col))
   })
   fade(measure,()=>{
    const z=Y(r.mean)
    seg([138,z],[X(measure),z],col,1.9,[5,5])
    for(let j=0;j<70;j++){
     const p=f(j/70)
     if(p[0]<=X(measure))seg(p,[p[0],z],col+'89',2)
    }
   })
   const go=S(q,58.97,59.87)
   fade(go,()=>halo(f(go),5.7,col))
  }
  for(const i of [10,15,20])text(i+'¢',87,Y(i),23,ink)
  fade(S(q,57.22,57.58),()=>words('每度報價','Quote per kWh',445,58,ink,23))
 })
 fade(inGate(daily),()=>{
  const time=7*S(q,59.94,61.89)
  for(const [i,r] of week.entries()){
   let sum=0
   const points=[[138,501]]
   for(let day=0;day<7;day++){
    const frac=unit(time-day)
    sum+=frac*r.imports[day]*.001
    if(frac>0)points.push([X((day+frac)/7),501-sum*.014])
   }
   const col=tint[i],y=108+151*i
   for(let j=1;j<points.length;j++){
    seg(points[j-1],points[j],col,3.6)
    dot(points[j],4.1,col)
   }
   halo(points.at(-1),5,col)
   words(...ruleNames[i],1094,y,col,22)
   text((r.imports.slice(0,floor(time)).reduce((a,b)=>a+b,0)/1000).toFixed(1),1094,y+54,27,col)
   fade(S(q,61.71,62.76),()=>{
    const dest=[981,y+54]
    seg(points.at(-1),xy(points.at(-1),dest,S(q,61.79,62.7)),col,1.7,[4,5])
   })
  }
  words('整日累計主網輸入（度）','Completed days (kWh)',553,61,ink,24)
 })
 words('模型日','Model day',1099,549,grey,21,229)
}
function ledger(g,q){
 const {words,seg,text,fade,brace,arrow,halo,dot,curve}=g
 const go=S(q,64.57,65.45),h=S(q,63.21,64.35)
 fade(1-go,()=>{
  sun(g,[164,285],46,q)
  strip(g,[277,265],212,42,gold,S(q,62.98,63.53))
  wire(g,[224,285],[277,285],q*.61,gold,4)
  const A=[489,285]
  wire(g,A,[821,171],q*.68,blue,5,-36)
  box(g,[840,128],240,78,blue,null,3.2);box(g,[1081,145],19,44,blue,blue+'24')
  strip(g,[852,138],211,56,blue,.35+.47*h)
  words('充電','Charging',982,66,blue,23)
  fade(h,()=>{
   wire(g,A,[817,412],q*.68,wine,5,32)
   strip(g,[836,392],212,42,wine,h)
   words('仍算入供應','Still in supply',967,493,wine,24)
   text('?',650,312,48,wine)
   g.ring([650,310],32+14*S(q,63.84,64.65),wine,2.6)
  })
 })
 fade(go,()=>{
  const restore=S(q,65.69,66.74)
  for(let i=0;i<12;i++){
   const x=148+82*i
   fade(i===0?1:1-restore*.88,()=>strip(g,[x,226],66,99,i===0?blue:wine))
  }
  text('12 kW × 15¢ / kWh',640,103,37,inkMoney)
  fade(outGate(restore),()=>words('漏掉時段長度','Missing interval length',641,455,wine,26,593))
  brace([148,353],[1116-902*restore,353],blue,2.5)
  fade(inGate(restore),()=>text('× 1/12 h = 15¢',640,478,38,blue))
  halo([1116-902*restore,353],6,gold)
 })
}
function limit(g,q){
 const {words,text,fade,halo,seg,dot,curve,arrow}=g
 const level=x=>482-x*1.52,n=2016
 const f=i=>[144+963*i/(n-1),level(hybridImport[i]*.01)]
 const head=round((n-1)*S(q,66.86,68.57)),c=week[0].above
 const count=c.filter(i=>i<=head).length
 arrow([144,482],[144,93],grey);arrow([144,482],[1169,482],grey)
 seg([144,level(200)],[1130,level(200)],wine,3,[7,5])
 text('200',86,level(200),26,wine)
 text('kW',92,92,25,blue)
 curve(z=>f(round(z*head)),blue,2.8,max(head,1))
 halo(f(head),6,gold)
 for(const i of c)if(i<=head)dot(f(i),2.7,wine)
 words('混合定價重跑','Hybrid rerun',376,67,blue,23)
 text(count+' / 2016',943,65,32,wine)
 fade(S(q,68.87,69.66),()=>{
  words('超出設定上限的時段','Intervals above the configured cap',628,553,wine,24,693)
 })
}
function ending(g,f,a=0,b=0,d=0,h=0){
 const {text,words,fade,seg,arrow,dot,halo,brace,curve}=g
 const t=S(f),bring=S(a,.04,.92),zip=S(b,.04,.92),fill=S(d,.06,.95),end=S(h,.07,.93)
 for(let j=0;j<2;j++){
  const x=343+593*j,col=j?blue:wine
  const P=[x,155],roof=xy([639,151],P,t)
  house(g,roof,1.07,col,true)
  const l=x-203
  fade(t,()=>{
   for(let i=0;i<3;i++){
    const p=[l+138*i,267]
    if(i<2)box(g,shift(p,-4,-4),134,48,grey,null,1.8)
    if(i<(j?3:1))strip(g,p,126,40,gold,S(t,.11+i*.14,.52+i*.21))
   }
   text((j?'36':'12')+' kW',x,70,29,col)
   const A=[l+138*(j?2:1),329],B=shift(A,126)
   fade(bring,()=>{brace(A,xy(A,B,bring),col,2.7);halo(xy(A,B,bring),5.4,col)})
   fade(zip,()=>{
    const z=j?-1:1
    text(j?'−0.5':'+0.5',x-119,408,31,col)
    const p=[x-23,438],w=67*fill
    seg(p,shift(p,67*zip),col,3)
    fade(fill,()=>{box(g,shift(p,0,-w),67,w,col,col+'34',3.3);text('0.25',x+10,405,21,col);text('14¢',x+138,401,37,gold)})
   })
   fade(end,()=>words(j?'多一度':'欠一度',j?'One kWh extra':'One kWh short',x,527,col,28))
  })
 }
 fade(t*(1-zip),()=>{text('2 kWh',641,286,28,ink);text('14¢  ?',642,415,40,inkMoney)})
}
export function answer(c,L,a,b,d,h){
 ending(brush(c,L),1,a,b,d,h)
}
// Bridge a change of coordinates by extracting a marked point and tracing the
// segment it travels. Both measurements are fixed during the short transfer.
function bridge(g,q,a,b,from,to,oldDraw,newDraw,bend=-74){
 const h=S(q,a,b),p=t=>shift(xy(from,to,t),0,bend*sin(PI*t))
 g.fade(1-S(h,.12,.705),oldDraw)
 g.fade(S(h,.295,.88),newDraw)
 const k=S(h,.01,.29)*(1-S(h,.73,.99))
 g.fade(k,()=>{
  g.curve(p,blue+'6D',2.4,68,h)
  g.trace(p,h,gold,8)
 })
}


const settle=(g,q)=>ending(g,rate(q,69.84,71.91))
const scenes=[energy,local,pricing,hybrid,respond,labView,fairness,community,weekView,ledger,limit,settle]
const joins=[
 [11,[1007,455],[213,253]],[20,[690,419],[143,178]],[28,[641,370],[128,120]],
 [34,[1063,531],[303,172]],[41.65,[1163,340],[302,262]],[45.45,[786,461],[498,404]],
 [54,[625,348],[133,152]],[56,[1136,441],[138,274]],[63,[944,138],[145,264]],
 [67,[214,353],[144,482]],[70,[1107,331],[639,151]]
]
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return labView(g,43,s.params)
 g.fade(span(q,44.91,46,.17),()=>g.words('供應由 3 度回到 1 度','Supply returns from 3 to 1 kWh',M(380,643,S(q,45.39,45.73)),555,gold,26,615))
 for(let j=0;j<joins.length;j++){
  const [n,A,B]=joins[j]
  if(q<n-.26)return scenes[j](g,q)
  if(q<=n+.26)return bridge(g,q,n-.26,n+.26,A,B,()=>scenes[j](g,q),()=>scenes[j+1](g,q),-31)
 }
 settle(g,q)
}
