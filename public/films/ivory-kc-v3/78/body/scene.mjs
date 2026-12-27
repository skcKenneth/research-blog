import {range,fmt,plan,state,sites,groups,radius,cover,records,point,mean,bundles,prices,gini,elasticity,response,gross,annual,archive} from './data.mjs'
export {lab} from './data.mjs'
export const nativePalette=true,offsets=[1,19,30,48,56,64],landing=[110,320]
const {sin,cos,PI,exp,max,min,abs,round,floor,sqrt,log,atan2,hypot}=Math,turn=2*PI
const wine='#7A1E3A',blue='#086C70',ink='#231F23',grey='#5E5256',rule='#BBAD9F',gold='#875607',leaf='#236743',paper='#FBF6E9'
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

function box(g,p,w,h,color,stroke,wid=2){
 const [x,y]=p
 poly(g,[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],color,stroke,wid)
}

function band(g,x,y,w,h,col){if(abs(w)>.001)box(g,[x+w/2,y],abs(w),h,col)}

const rust='#9B4421'
const label=(g,z,e,x,y,col=grey,w=525,r=24)=>g.words(z,e,x,y,col,r,w)
function rect(g,x,y,w,h,c,o=null,d=1){box(g,[x+w/2,y+h/2],w,h,c,o,d)}


const accent='#155C8A',moss='#236743',light='#D7EBE6'
function bike(g,p,col,k=1,spin=0,face=1){
 const at=(x,y)=>shift(p,x*face*k,y*k)
 for(const side of [-1,1]){
  const o=at(16*side,0)
  g.dot(o,10*k,paper)
  for(let j=0;j<6;j++)g.seg(o,polar(o,10*k,j*PI/3+spin),rule,1.2*k)
  g.ring(o,10.2*k,ink,2.1*k)
 }
 for(const [a,b] of [[[-16,0],[-7,-16]],[[-7,-16],[0,0]],[[0,0],[-16,0]],[[0,0],[10,-15]],[[10,-15],[-7,-16]],[[16,0],[9,-20]],[[9,-20],[13,-21]],[[9,-20],[6,-23]],[[-7,-16],[-9,-21]]])g.seg(at(...a),at(...b),col,2.6*k)
 g.seg(at(-13,-21),at(-6,-21),ink,3*k);g.dot(at(0,0),2.8*k,col)
}
function truck(g,p,dir){
 const [x,y]=p
 rect(g,x-36,y+10,72,19,accent)
 rect(g,x+(dir===1?34:-53),y-3,19,31,blue)
 rect(g,x+(dir===1?36:-50),y,14,10,paper)
 for(const dx of [-24,26]){g.dot([x+dx,y+30],8,ink);g.dot([x+dx,y+30],4,rule)}
 bike(g,p,wine,1,0,dir)
}
const slot=(i,j)=>[(i?753:110)+61*j,320]
const middle=i=>i?916:264
function racks(g,r,q=0,focus=false){
 const {cap,stock,road,from,to,truck:inTruck,u}=r
 for(const i of [0,1]){
  const color=i?blue:wine
  const start=slot(i,0),len=61*(cap[i]-1)
  g.seg(shift(start,-29,24),shift(start,len+29,24),rule,7)
  for(let j=0;j<cap[i];j++){
   const p=slot(i,j),parked=j<stock[i],reserved=road&&i===to&&j===stock[i]
   const col=j>=6?gold:color
   g.seg(shift(p,-18,17),shift(p,18,17),parked?col:col+'A6',3)
   if(!parked){
    g.ring(p,9,col,2.5)
    if(reserved||j===6&&focus){g.ring(p,20+2*sin(q*5),gold,3);g.dot(p,4,gold)}
   }else bike(g,p,i===0&&j===0?gold:col,.97)
  }
  const pos=middle(i)+(!i?0:(cap[i]-6)*30.5)
  g.text((i?'B   ':'A   ')+stock[i]+' / '+cap[i],pos,385,34,color)
 }
 if(road){
  const start=slot(from,stock[from]),dest=slot(to,stock[to]),dir=to?1:-1
  const path=t=>shift(xy(start,dest,S(t)),0,-159*sin(PI*t))
  g.curve(path,rule+'98',2.5,76,1,0,[6,6])
  g.curve(path,gold,4,60,u,max(0,u-.145))
  const p=path(u)
  g.dot(p,38,sun+'18')
  if(inTruck)truck(g,p,dir)
  else bike(g,p,gold,1+.37*sin(PI*u),-18*dir*u,dir)
 }
}
function token(g,x,y,filled,c,r=10){
 g.ring([x,y],r,c,2.5)
 if(filled)g.dot([x,y],r-3,c)
}
function lineOf(g,n,y,x=640,step=52,filled=0,col=blue,current=false){
 for(let i=0;i<n;i++){
  const xx=x+(i-(n-1)/2)*step
  token(g,xx,y,i<filled,i<filled?col:grey,11)
  if(current&&i===filled)g.ring([xx,y],18,gold,3)
 }
}
function heading(g,peak,move,extra){
 label(g,'雙站算例 · 已泊 / 總樁','Two stations · parked / docks',318,63,grey,556,23)
 label(g,...(peak?['傍晚  B → A','Evening  B → A']:['早上  A → B','Morning  A → B']),879,62,peak?blue:wine,447,26)
 if(extra)g.text('+'+extra,1166,62,30,gold)
}
function queue(g,r,q,done=false){
 const v=r.trip,u=r.road&&!r.truck
 lineOf(g,r.requests,504,593,46,v,blue,u)
 label(g,'完成行程','Trips complete',212,504,ink,253)
 g.text(v+' / '+r.requests,942,504,40,v===r.requests?blue:wine)
 if(done)g.ring([593+((r.requests-1)/2)*46,504],21+sin(q*4)*3,blue,3)
}
function inventory(g,r,yy=222){
 g.text(r.stock[0]+' + '+r.stock[1]+' + '+r.road+' = 7',634,yy,33,gold)
}
export function transport(q){
 if(q<6)return state(0,0,S(q,3.86,4.91))
 if(q<42){
  const m=S(q,30.86,31.85)+S(q,36.91,37.21)+S(q,37.44,37.74)+S(q,38.01,38.42)
  return state(0,m,5*rate(q,39.09,40.91))
 }
 if(q<45)return state(1,4*rate(q,43.08,43.91))
 const add=+(q>=64.91)
 return state(0,4*rate(q,65.08,65.91),5*rate(q,66.49,67.48),add)
}
function openingScene(g,q){
 const r=transport(q)
 heading(g,0)
 racks(g,r,q)
 queue(g,r,q)
 const a=S(q,1.9,2.7)
 // Follow the mark from the KC landing through each parked bike.
 if(q<2.16)for(let j=0;j<7;j++){
  const z=S(q,1+j*.132,1.4+j*.119)
  if(z>0&&z<1)g.fade(sin(PI*z),()=>g.ring(slot(j>1?1:0,j>1?j-2:j),29+11*z,gold,3))
 }
 g.fade(1-a,()=>label(g,'7 輛車 · 6 程？','7 bikes · 6 rides?',640,182,ink,510,36))
 g.fade(a*(1-S(q,3.46,3.86)),()=>{
  const t=S(q,2.19,3.37)
  g.arrow([289,210],[M(289,955,t),210],gold,5)
 })
 g.fade(S(q,4.94,5.42),()=>{
  label(g,'可用單車','Bikes left',265,161,wine,319)
  g.text('1',265,234,44,wine)
  label(g,'可還車位','Free return docks',913,161,blue,411)
  g.text('0',913,234,44,wine)
  g.ring(slot(0,0),36+sin(6*q)*2,gold,3)
 })
}
function limits(g,r,q,compare=false){
 const A=r.peak?blue:wine,B=r.peak?wine:blue
 const labels=[['要求','Requests'],['可用單車','Bikes'],['還車位','Return spaces']]
 const values=[r.requests,r.available,r.space],c=[ink,A,B]
 const x=346,d=41
 for(let i=0;i<3;i++){
  const y=445+56*i
  label(g,...labels[i],182,y,c[i],268,21)
  for(let j=0;j<values[i];j++)token(g,x+j*d,y,j<r.served,c[i],10)
  g.text(String(values[i]),744,y,28,c[i])
 }
 const edge=x+(r.served-.5)*d
 g.seg([edge,423],[edge,580],gold,3,[6,5])
 for(const start of [29.92,35.9,43.86,63.93]){
  const t=S(q,start,start+1.1)
  if(t>0&&t<1)g.fade(sin(PI*t),()=>{
   const v=t*2,y=445+56*v
   g.halo([edge,y],6,gold)
   if(r.served>0)g.seg([x-13,y+17],[edge-7,y+17],gold+'98',2)
  })
 }
 if(compare){
  const ref=plan({...r,move:0})
  label(g,'完成量 · 原來 → 調度後','Served · before → after',989,453,grey,450,23)
  g.text(ref.served+'  →  '+r.served,995,535,42,r.served>=ref.served?leaf:wine)
 }else{
  g.text('min('+values.join(', ')+')',979,456,32,ink)
  g.text('= '+r.served,980,532,45,gold)
 }
}
function transfer(g,q){
 const r=transport(q)
 heading(g,r.peak,r.move)
 racks(g,r,q)
 // Trace the reset of the two original inventories before moving the truck.
 if(q<30.86)for(let i of [0,1]){
  const k=S(q,29.96+i*.38,30.48+i*.38)
  if(k>0&&k<1)g.fade(sin(PI*k),()=>{
   const end=xy(slot(i,0),slot(i,r.stock[i]-1),k)
   g.seg(shift(slot(i,0),0,-59),shift(end,0,-59),gold,3)
   g.halo(shift(end,0,-59),6,gold)
  })
 }
 if(q<39)g.fade(1-S(q,38.83,39),()=>g.text('m = '+r.move,637,343,29,ink))
 const a=S(q,35.1,35.95),b=S(q,38.89,39.07)
 g.fade((1-a)*(1-r.road),()=>{
  const u=S(q,32.53,33.2),v=S(q,33.77,34.66)
  label(g,'起點單車','Origin bikes',332,466,wine,460)
  label(g,'終點空樁','Destination spaces',933,466,blue,440)
  g.text((u>.5?'2 + m = ':'')+r.available,332,546,36,wine)
  g.text((v>.5?'6 − (5 − m) = ':'')+r.space,933,546,36,blue)
 })
 g.fade(a*(1-S(b,.05,.5))*(1-r.road),()=>limits(g,r,q))
 g.fade(S(b,.51,1),()=>{
  queue(g,r,q)
  inventory(g,r,103)
 })
 if(q>40.95){g.ring(slot(0,0),33+sin(q*5)*4,gold,3)}
 if(q>31.85&&q<35.6){
  const v=span(q,31.85,35.6,.4)
  g.fade(v,()=>{
   for(const [i,j] of [[0,2],[1,4]]){
    g.ring(slot(i,j),34+sin(q*6)*3,gold,3)
    const p=shift(slot(i,j),0,-42)
    g.arrow(shift(p,0,-79),p,gold,3.5)
   }
  })
 }
}
function reverse(g,q){
 const r=transport(q)
 heading(g,1)
 racks(g,r,q)
 g.fade(1-r.road,()=>limits(g,r,q,true))
 if(!r.road)g.arrow([904,220],[M(904,297,S(q,41.88,42.87)),220],blue,5)
 else inventory(g,r,103)
}
function experiment(g,p){
 const r=state(p.peak,p.move,0,p.extra,p.requests)
 heading(g,r.peak,r.move,r.extra)
 racks(g,r)
 limits(g,r,0,true)
 const dir=r.move>=0
 if(r.move)g.arrow([dir?904:301,209],[dir?301:904,209],gold,4)
 label(g,'調動 '+abs(r.move)+' 輛','Transfer '+abs(r.move),637,147,gold,376)
 g.text('A',257,215,34,wine);g.text('B',951,215,34,blue)
}
function clock(g,q){
 const t=S(q,7.86,8.95),v=S(q,9.63,10.33),O=[399,309],R=196
 const flat=i=>[125+44.5*i,320]
 const end=i=>polar(O,R,i*PI/12)
 const mark=i=>xy(flat(i),end(i),t)
 const rise=S(q,5.95,7.25)
 label(g,'模擬資料 · 20 站 × 75 天','Synthetic · 20 stations × 75 days',634,59,grey,728)
 g.fade(1-S(q,6.93,7.53),()=>{
  for(let k=0;k<20;k++){
   const y=164+k*15
   g.fade(unit(rise*20-k+1),()=>g.seg([122,y],[1151,y],rule+'47',2.5,[6,8]))
  }
 })
 g.curve(x=>mark(x*23),rule,4,175,rise)
 g.fade(t,()=>g.curve(x=>end(23+x),rule,4,26,t))
 for(const i of range(24)){
  if(i>23*rise)break
  g.fade(t,()=>g.seg(O,mark(i),rule+'56',2))
  g.dot(mark(i),i===1||i===23?7:4,i===1?wine:i===23?blue:grey)
 }
 const a=S(q,7.33,7.97)
 g.fade(a*(1-v),()=>{
  const lo=mark(1),hi=mark(23)
  g.text('1',lo[0]+28*t,lo[1]-42+25*t,29,wine)
  g.text('23',hi[0]+32*t,hi[1]+44-24*t,29,blue)
  if(t===0){g.brace([lo[0],201],[hi[0],201],gold);g.text('23 − 1 = 22',648,150,32,gold)}
 })
 const bend=S(q,8.79,9.68)
 g.fade(t*(1-v),()=>{
  g.curve(x=>end(23+2*x),gold,5,46,bend)
  g.trace(x=>end(23+2*x),bend,gold)
  g.text('23 → 0 → 1',938,228,36,ink)
  g.fade(bend,()=>g.text('2 h',937,356,51,gold))
 })
 g.fade(v,()=>{
  const h=1+6*rate(q,9.85,10.78)+9*rate(q,10.78,12.25),p=end(h),hourText=fmt(h,1)
  // Keep the projections moving continuously. Evaluate printed values at the printed input.
  const actual=point(h),display=point(Number(hourText))
  g.seg([196,309],[607,309],grey)
  g.seg([399,107],[399,514],grey)
  g.seg(O,p,gold,5)
  g.seg(p,[p[0],O[1]],blue,2.5,[5,4]);g.seg(p,[O[0],p[1]],wine,2.5,[5,4])
  g.seg(O,[p[0],O[1]],wine,5);g.seg(O,[O[0],p[1]],blue,5)
  g.halo(p,7,gold)
  g.text('h = '+hourText,389,550,28,ink)
  g.text('θ = 2π h / 24',939,152,37,ink)
  for(const [i,z] of actual.entries()){
   const Y=278+i*147,c=i?blue:wine
   g.text((i?'sin θ = ':'cos θ = ')+fmt(display[i]),931,Y,33,c)
   g.seg([749,Y+54],[1113,Y+54],rule)
   g.seg([931,Y+39],[931,Y+69],grey)
   g.seg([931,Y+54],[931+182*z,Y+54],c,11)
  }
 })
}
export function windowAt(q){
 const last=2+floor(12*S(q,13.99,14.81)+1e-8)
 const slide=S(q,14.96,15.88)
 return {last,slide,value:mean(last,slide===1)}
}
function windowScene(g,q){
 const {last,slide,value}=windowAt(q),x=j=>111+j*30,y=v=>433-19*v
 const show=S(q,12.87,13.67),smooth=S(q,16.78,17.46)
 label(g,'單站算例 · 每小時行程數','Example · trips per hour at one station',496,69,grey,817)
 const l=x(1-slide)-14
 g.fade(show,()=>rect(g,l,122,720,331,light+'80',blue,2.4))
 for(let i=0;i<=24;i++){
  const v=i===24?last:2
  const a=i===0?slide:i===24?show:S(q,11.82+i*.032,12.16+i*.032)
  const col=i===24?wine:i?blue:gold
  g.fade(a,()=>rect(g,x(i)-10,y(v),20,19*v,col))
 }
 g.seg([77,433],[850,433],grey)
 g.fade(1-show,()=>g.text('?',x(24),333,40,wine))
 g.fade(show,()=>{
  g.text(String(last),x(24),y(last)-30,26,wine)
  if((slide===0||slide===1)&&smooth<.49){
   g.seg([l,y(value)],[l+720,y(value)],gold,4,[8,5])
   g.text(fmt(value),1023,266,48,gold)
  }
 })
 g.text('−24',x(0),488,24,grey);g.text('−1',x(23)-11,488,24,grey);g.text('0',x(24)+12,488,24,wine)
 const check=S(q,15.84,16.93)
 if(check>0&&check<1)g.fade(span(q,15.83,16.98,.18),()=>{
  g.seg([l,324],[l+720*check,324],blue,3)
  g.halo([l+720*check,324],6,blue)
 })
 g.fade(1-smooth,()=>{
  label(g,'24 小時平均','24-hour mean',1032,156,ink,319)
  if(slide===0)g.fade(show,()=>g.text('(46 + '+last+') / 24',1032,368,29,ink))
  if(slide===1)g.text('48 / 24',1032,368,29,ink)
  if(slide>0&&slide<1)g.arrow([1145,259],[923,259],gold,4)
  g.fade(slide,()=>label(g,'僅用過去資料','Past only',1036,491,blue,353))
 })
 g.fade(smooth,()=>{
  label(g,'存檔 · 訓練分數','Archive · training fit',1041,157,grey,351)
  g.text('R² = '+fmt(archive.r2,3),1045,365,34,wine)
  const a=S(q,17.59,18.63)
  g.fade(a,()=>label(g,'留後測試？','Future test?',1041,494,ink,314))
  const p=166+560*a
  g.seg([p,164],[p,400],wine,3,[7,7])
  g.arrow([p,208],[p+81,208],wine,4)
 })
}
const sitePos=(x,y)=>[385+x*20800,357-y*20800]
function map(g,q){
 const a=S(q,19.17,21.9),b=S(q,21.82,22.85),c=S(q,22.94,23.72)
 const r=[a*radius,b*radius],now=cover(...r)
 label(g,'假設地圖 · 經緯度座標','Toy map · angular coordinates',428,62,grey,707)
 for(let i=0;i<10;i++){
  const x=137+i*64
  g.seg([x,119],[x,538],rule+'46',1.5)
  if(i<7)g.seg([109,127+i*64],[769,127+i*64],rule+'46',1.5)
 }
 for(let i of [0,1]){
  const p=sitePos(...sites[i]),col=i?blue:wine
  if(r[i]>0){g.dot(p,r[i]*20800,col+'14');g.ring(p,r[i]*20800,col,3)}
  g.dot(p,11,col);g.text(i?'R':'L',p[0],p[1]+52,25,col)
  const theta=1.33*q+i*PI
  if(r[i]>0){
   const end=polar(p,r[i]*20800,theta)
   g.seg(p,end,col+'80',2.6);g.dot(end,5,col)
  }
 }
 for(const [j,[x,y,n]] of groups.entries()){
  const p=sitePos(x,y),v=now.captured[j],col=v?gold:grey
  g.dot(p,11,paper);g.ring(p,10,col,3)
  if(v)g.dot(p,6,col)
  rect(g,p[0]-18,p[1]-48,36,27,paper);g.text(String(n),p[0],p[1]-35,25,col)
  if(j===1&&b===1)g.ring(p,19+sin(6*q)*2,gold,3)
 }
 label(g,'門檻 · 程式規則','Code threshold',998,114,ink,400)
 g.text('0.0075°',999,198,39,ink)
 label(g,'覆蓋人數','People reached',999,316,blue,398)
 g.text(String(now.total),998,408,48,gold)
 g.fade(c,()=>g.text('30 + 20 + 40',997,512,32,gold))
}
export function selectionAt(q){
 const t=S(q,26.88,27.76),order=t===1?[3,2,0]:[0,2,3]
 return {t,order,chosen:3,output:t>0&&t<1?null:records[order[0]].coverage}
}
function rows(g,q){
 const {t,order,output}=selectionAt(q)
 const picked=S(q,24.94,25.8),report=S(q,25.85,26.66),archiveOn=S(q,27.86,28.61)
 label(g,'重播示例 · 三個可行方案','Test replay · three feasible plans',445,61,grey,804)
 for(let [i,h] of [['站點','Sites'],['千美元','USD 1000s'],['人數','People']].entries())label(g,...h,[253,497,700][i],160,grey,191,22)
 for(const [n,k] of [0,2,3].entries()){
  const Y=252+115*M(n,2-n,t),X=sin(PI*t)*(n-1)*63,row=records[k]
  const a=S(q,23.72+n*.21,24.34+n*.21)*(k===2?1-span(t,.19,.81,.14):1)
  g.fade(a,()=>{
   if(k===3)g.fade(picked*(1-span(t,.18,.82,.12)),()=>g.seg([153+X,Y+39],[752+X,Y+39],blue,4))
   for(let i=0;i<2;i++)token(g,225+X+55*i,Y,i?row.b:row.a,i?blue:wine,12)
   g.text(String(row.cost/1000),497+X,Y,30,ink)
   g.text(String(row.coverage),700+X,Y,32,k===3?blue:ink)
  })
 }
 g.fade(1-archiveOn,()=>{
  g.fade(picked,()=>{
   label(g,'獲選 · 兩站','Selected · both',1012,134,blue,368)
   g.text('90',1012,224,46,blue)
  })
  g.fade(report,()=>{
   label(g,'輸出 · 首列','Output · first row',1012,358,wine,419)
   if(output!==null){
    g.ring([700,252],35+2*sin(q*4),wine,2.5)
    g.arrow([752,254],[906,426],wine,3)
    g.text(String(output),1012,453,44,wine)
   }
  })
 })
 g.fade(archiveOn,()=>{
  label(g,'存檔摘要','Saved summary',1024,124,grey,372)
  lineOf(g,5,222,1024,46,5,blue)
  g.text('5  →  0',1023,309,47,wine)
  const a=S(q,28.84,29.65)
  g.fade(a,()=>label(g,'五站覆蓋未明','Coverage unknown',1017,454,ink,406))
  g.seg([910,385],[910+a*230,385],gold,3)
 })
}
function archivedTrucks(g,q){
 label(g,'存檔程式 · 輸入','Notebook inputs',318,91,grey,480)
 const a=S(q,44.79,45.72),b=S(q,45.86,46.73),t=S(q,46.71,47.51)
 g.fade(1-t,()=>{
  label(g,'預測行程量','Predicted trips',261,231,wine,360)
  label(g,'車樁總數','Dock capacity',261,392,blue,372)
  for(let i=0;i<2;i++)g.arrow([442,231+161*i],xy([442,231+161*i],[606,311],a),i?blue:wine,3.5)
  label(g,'起始庫存？','Initial inventory?',273,533,grey,410)
  g.fade(a,()=>{
   label(g,'調度估算','Transfer estimate',904,123,ink,465)
   truck(g,[903,234],1)
   g.fade(b,()=>{
    label(g,'可加入隨機測試值','Possible random adjustment',903,344,wine,528)
    g.text('km = 20 + 5 × n',901,432,33,ink)
    label(g,'有取有送 · n 為站次','Pickup and delivery · n stops',903,529,grey,534,22)
   })
  })
 })
 g.fade(t,()=>{
  for(let j=0;j<4;j++){
   const p=[172+j*109,299]
   g.fade(j===3?.17:1,()=>bike(g,p,blue,1.64))
   band(g,p[0]-41,378,j===3?8.2:82,10,blue)
  }
  label(g,'存檔調動量','Saved transfers',908,143,grey,447)
  g.text('3.1',903,262,64,wine)
  g.text('0.031 bikes/km',902,406,34,ink)
  g.seg([151,472],[151+378*S(q,47.26,47.92),472],gold,3)
 })
}
function demand(g,q){
 const e=S(q,47.93,49.21),ratio=1.45-.73*S(q,49.33,50.68)
 const ratioText=fmt(ratio),displayRatio=Number(ratioText)
 const X=v=>151+696*(v-.7),Y=d=>469-(d-.75)*688
 label(g,'程式算例 · 單程票價比','Model example · single fare ratio',489,68,grey,697)
 g.seg([151,490],[715,490],grey);g.seg([151,490],[151,111],grey)
 for(const x of [.7,1,1.5])g.text(fmt(x,1),X(x),530,23,grey)
 for(const y of [.8,1,1.2])g.text(fmt(y,1),99,Y(y),23,grey)
 for(const [j,k] of elasticity.entries()){
  const col=[wine,blue,accent][j],p=x=>[X(x),Y(response(x,k))]
  g.curve(z=>p(.7+.8*z),col,3.6,74,e)
  g.fade(e,()=>{
   if(e===1)g.halo(p(ratio),6,col)
   g.text('ε = '+fmt(k)+'     '+fmt(response(displayRatio,k),3),992,291+83*j,29,col)
  })
 }
 g.seg([X(ratio),133],[X(ratio),488],gold,2.5,[5,6])
 g.text('p / p₀ = '+ratioText,979,117,34,gold)
 g.text('ln(D / D₀) = ε ln(p / p₀)',974,204,29,ink,515)
 g.fade(S(q,49.86,50.66),()=>label(g,'方向仍未知','Direction unknown',972,543,grey,413))
}
function costs(g,q){
 const a=S(q,50.82,51.89),b=S(q,52.58,53.7),c=S(q,53.72,54.71),d=S(q,54.8,55.59)
 label(g,'存檔票價組合 · 美元','Saved fare bundles · USD',388,63,grey,671)
 for(let i=0;i<3;i++){
  const x=192+i*199,y=440-1.4*bundles[i]*a,col=[wine,blue,accent][i]
  rect(g,x-32,y,64,440-y,col+'CA')
  const f=[['單程 × 30','30 singles'],['日票 × 1','Day pass'],['年票 × 1','Annual pass']][i]
  label(g,...f,x,517,col,195,22)
  if(a===1)g.text(fmt(bundles[i]),x,y-43,28,col)
 }
 g.seg([98,442],[701,442],rule,2)
 const trace=S(q,51.97,52.91)
 if(trace>0&&trace<1)g.fade(span(q,51.97,52.91,.16),()=>{
  const y=440-1.4*bundles[0]
  g.seg([192,y],[192+398*trace,y],gold,3,[5,6])
  g.halo([192+398*trace,y],6,gold)
 })
 g.fade(1-d,()=>{
  label(g,'堅尼系數 · 三個金額','Gini · three amounts',965,100,ink,455)
  const x=807,y=455,w=292,sorted=bundles.slice().sort((a,b)=>a-b),v=sorted.reduce((t,n)=>t+n)
  const pts=range(4).map(i=>[x+i*w/3,y-w*M(i/3,sorted.slice(0,i).reduce((t,n)=>t+n,0)/v,b)])
  g.seg([x,y],[x+w,y],grey);g.seg([x,y],[x,y-w],grey)
  poly(g,pts,sun+'45')
  g.seg(pts[0],pts[3],gold,2,[4,5])
  for(let j=0;j<3;j++){g.seg(pts[j],pts[j+1],wine,4);g.dot(pts[j+1],5,wine)}
  g.fade(c,()=>g.text('G = '+fmt(gini(bundles),3),950,529,40,wine))
 })
 g.fade(d,()=>{
  lineOf(g,6,208,957,52,5,blue,true)
  label(g,'誰未能借車？','Who missed a ride?',956,350,wine,498,28)
  g.ring([1087,208],25+sin(q*4)*3,gold,3)
 })
}
function car(g,p,col){
 const at=(x,y)=>shift(p,x,y)
 poly(g,[[-29,6],[-26,-5],[-14,-7],[-7,-18],[12,-18],[20,-7],[29,-4],[29,6]].map(v=>at(...v)),col)
 for(const s of [-1,1]){g.dot(at(16*s,6),7,ink);g.dot(at(16*s,6),3,paper)}
}
export const substitution=q=>floor(6*S(q,56.82,57.79)+1e-8)-floor(3*S(q,59.38,59.93)+1e-8)
function replacement(g,q){
 const k=substitution(q),u=S(q,57.71,58.69)
 label(g,'假設十程單車','Ten hypothetical rides',348,92,grey,553)
 for(let j=0;j<10;j++){
  const p=[137+j%5*109,226+floor(j/5)*162],c=j<k?wine:grey
  bike(g,p,j<k?blue:grey,1.19)
  for(const start of [55.87,58.95]){
   const u=S(q,start+j*.068,start+j*.068+.43)
   if(u>0&&u<1)g.fade(sin(PI*u),()=>g.ring(p,35+u*5,gold,3))
  }
  if(j<k){g.arrow(shift(p,0,32),shift(p,0,58),c,2);car(g,shift(p,0,91),wine)}
  else g.ring(shift(p,0,91),9,rule,2)
 }
 label(g,'假設取代汽車','Assumed car substitution',946,105,wine,530)
 g.text(k+' / 10',955,208,50,wine)
 g.fade(u,()=>{
  g.text(k+' × 2.3 km',955,301,31,ink)
  g.text('× 0.255 kg/km',953,382,31,ink)
  g.text('≈ '+fmt(gross(k,1))+' kg CO₂',954,487,37,blue)
 })
}
export const annualDays=q=>90-floor(15*S(q,61.98,62.79)+1e-8)
function calendar(g,q){
 const n=annualDays(q),a=S(q,60.69,61.65),b=S(q,62.77,63.66)
 label(g,...(n===90?['存檔 · 年行程量','Saved annual trips']:['年行程量試算','Rescaled annual trips']),356,70,grey,536)
 g.text(String(round(archive.trips*90/n)).replace(/\B(?=(\d{3})+(?!\d))/g,' '),355,163,49,ink)
 g.text('60%  ×  2.3 km  ×  0.255 kg/km',356,247,29,wine,580)
 for(let j=0;j<90;j++){
  const x=143+j%15*29,y=321+floor(j/15)*31
  const v=S(q,60.06+j*.008,60.28+j*.008)
  g.fade(v,()=>rect(g,x,y,21,22,j<75?blue:j<n?rust:paper,rule,1.5))
 }
 label(g,'模擬 75 天','75 days simulated',350,552,blue,546)
 g.fade(1-b,()=>{
  label(g,'毛減排估算 · 公噸/年','Gross CO₂ · tonnes/year',938,91,grey,510)
  g.text(fmt(annual(n),1),946,194,52,wine)
  band(g,730,273,annual(n)*1.16,23,wine)
  g.fade(a,()=>{
   g.text('365 / '+n,937,379,37,ink)
   if(n===75)g.text('× 1.20',936,485,38,gold)
  })
 })
 g.fade(b,()=>{
  label(g,'淨減排仍未知','Net savings unknown',939,143,wine,514,27)
  truck(g,[941,249],1)
  label(g,'扣除調度及生命週期排放','Subtract operations and life cycle',943,389,grey,572,24)
  g.seg([764,464],[764+366*b,464],gold,3)
 })
}
function finale(g,q){
 const r=transport(q)
 heading(g,0,r.move,r.extra)
 racks(g,r,q,q>=64.91)
 const a=S(q,66.3,66.49)
 g.fade((1-S(a,.01,.49))*(1-r.road),()=>limits(g,r,q))
 g.fade(S(a,.5,1),()=>queue(g,r,q))
 if(q>=67.48){
  const u=S(q,67.48,68.38)
  const p=t=>shift(xy([133,255],[1119,255],t),0,-100*sin(PI*t))
  g.curve(p,gold,3,92,u)
  g.trace(p,u,gold,7)
 }
}
export function answer(c,L,a,b,d,h){
 const g=brush(c,L),r=state(0,4,5+S(b),1)
 heading(g,0,4,1)
 racks(g,r,69+a+b+d+h,true)
 g.fade(1-S(d,.05,.62),()=>queue(g,r,69+b,b===1))
 if(!b){
  const p=t=>shift(xy([133,255],[1119,255],t),0,-100*sin(PI*t))
  g.curve(p,gold,3,92,1,S(a))
  g.fade(1-S(a,.79,1),()=>g.trace(p,1,gold,7))
 }
 g.fade(S(d,.38,.96),()=>{
  g.text('5 / 6  →  6 / 6',640,440,43,leaf)
  g.fade(S(h),()=>label(g,'雙站算例 · 先留還車位 · 沒有其他來車','Two stations · reserved docks · no other arrivals',644,540,grey,953,25))
 })
}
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
const scenes=[openingScene,clock,windowScene,map,rows,transfer,reverse,archivedTrucks,demand,costs,replacement,calendar,finale]
const joins=[
 [6,landing,[125,320]],[12,[335,432],[831,421]],[19,[837,265],[385,357]],[24,[490,295],[700,482]],
 [30,[1019,312],landing],[42,slot(0,0),slot(1,4)],[45,slot(0,5),[878,228]],[48,[438,313],[358,318]],
 [51,[524,223],[192,357]],[56,[1087,208],[137,226]],[60,[953,471],[356,161]],[64,[937,249],landing]
]
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return experiment(g,s.params)
 for(let j=0;j<joins.length;j++){
  const [n,A,B]=joins[j]
  if(q<n-.24)return scenes[j](g,q)
  if(q<=n+.24)return bridge(g,q,n-.24,n+.24,A,B,()=>scenes[j](g,min(q,n-1e-7)),()=>scenes[j+1](g,max(q,n)))
 }
 finale(g,q)
}
