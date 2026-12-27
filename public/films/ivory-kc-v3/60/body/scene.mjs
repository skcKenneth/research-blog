// EP60. One archived plan and six synthetic model replays. See work/60/replay.py.
import {days,summaries,fitness} from './data-day.mjs'
import {measure,radius,power,mixAngle,heightEnergy,irradiance,swarm} from './data.mjs'
export const nativePalette=true,landing=[514,231],offsets=[1,10,21,30,41,50,61]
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
const d=days[0],base=summaries[0]
const tick=(g,p,q,col=gold,r=8)=>g.ring(p,r*(2+.35*sin(5*q)),col+'93',2)
function poly(g,pts,fill,stroke=undefined,w=1.5){
 const c=g.c;c.fillStyle=fill;c.beginPath()
 pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.closePath();c.fill()
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
// Wing plane in oblique projection. Bank tilts the span while fore-aft
// direction is foreshortened independently. The cell grid glints in sequence.
function glider(g,p,k,t,bank=0,flat=false){
 const T=(x,y,z=0)=>shift(p,k*(x-y*.49),k*(x*bank+y*.61-z))
 const draw=(pts,col,b)=>poly(g,pts.map(v=>T(...v)),flat?grey:col,flat?null:b,k*1.5)
 const hull=(a,b,col,w)=>g.seg(T(...a),T(...b),flat?grey:col,w*k)
 draw([[-47,86],[47,86],[61,106],[-61,106]],blue,ink)
 draw([[-5,-50],[5,-50],[3,106],[-3,106]],paper,ink)
 for(const s of [-1,1]){
  const U=(x,y)=>[s*x,.16*x+y,0]
  draw([U(0,-26),U(221,-23),U(234,-11),U(234,16),U(0,25)],flat?grey:'#F3E6C9',ink)
  for(let i=0;i<11&&!flat;i++){
   const x=9+20*i,v=exp(-.65*(i-5-5*sin(2.6*t+.2*s))**2)
   for(let j=0;j<2;j++){
    const y=-19+j*17
    draw([U(x,y),U(x+18,y),U(x+18,y+15),U(x,y+15)],(j+1)%2?blue:sky)
    g.fade(v*.88,()=>draw([U(x,y),U(x+18,y),U(x+18,y+15),U(x,y+15)],'#F3CB67'))
   }
  }
  hull(U(105,-30),U(105,13),ink,7)
  const prop=T(...U(105,-32))
  if(!flat)g.seg(shift(prop,-22*k*cos(t*11),-9*k*sin(t*11)),shift(prop,22*k*cos(t*11),9*k*sin(t*11)),wine,k*3.7)
 }
 draw([[-9,-43],[-4,-63],[4,-63],[10,-40],[7,35],[0,69],[-7,35]],wine,ink)
 draw([[0,95],[0,106],[0,105,25],[0,96,25],[0,76]],wine,ink)
 if(!flat){hull([-3,-52],[-3,19],paper,2.5);g.dot(T(0,-62),3*k,gold)}
}
function sunlight(g,p,r,t){
 for(let i=5;i>=1;i--)g.dot(p,r*(1+i*.22),sun+'0C')
 for(let i=0;i<18;i++)g.seg(polar(p,r*1.16,turn*i/18+t*.11),polar(p,r*(1.34+.17*cos(3*t+i)),turn*i/18+t*.11),sun+'A5',2)
 g.dot(p,r,sun);g.dot(shift(p,-.11*r,-.09*r),.84*r,'#F6C964')
}
function vessel(g,x,y,w,h,f,t,top=false){
 const {seg,fade,halo}=g
 const edge=x+w/2,l=x-w/2,now=y-h*unit(f)
 poly(g,[[l,y],[edge,y],[edge,y-h],[l,y-h]],blue+'08',rule,2.6)
 const head=u=>[l+w*u,now+min(2,4*(1-f))*sin(turn*u+t*6)]
 poly(g,[[l,y],[edge,y],...Array.from({length:41},(_,i)=>head(1-i/40))],sky+'39')
 g.curve(head,blue,3)
 for(let i=1;i<10;i++)seg([l,y-h*i/10],[l+(i===5?20:11),y-h*i/10],blue,2)
 for(let j=0;j<8;j++){
  let u=(.23*t+.147*j)%1
  g.dot([x+.39*w*sin(j*7+2*u),y-1.5-u*h*f],2.8,blue+'55')
 }
 if(top){seg([l-10,y-h],[edge+10,y-h],wine,5);halo([edge,y-h],6,wine)}
}
function launch(g,q){
 const {words,seg,dot,ring,fade,halo,text,curve}=g
 const glide=S(q,3.76,5.58),loc=[514+32*sin(q-1)-135*glide,231+14*sin(2*(q-1))-95*glide]
 const shadow=xy([522,477],[422,402],glide)
 const r=212+52*glide
 fade(.22+.67*glide,()=>{
  for(let j=1;j<5;j++)curve(t=>shift(shadow,1.34*r*j/4*cos(turn*t),.51*r*j/4*sin(turn*t)),rule,1.6)
  for(let i=0;i<16;i++)seg(shadow,shift(shadow,1.34*r*cos(turn*i/16),.51*r*sin(turn*i/16)),rule,1)
 })
 fade(.14+.24*glide,()=>glider(g,shadow,.69-.4*glide,q,.05,true))
 fade(glide,()=>{
  const u=S(q,4.89,5.7)
  seg(loc,shadow,grey,2,[5,7]);halo(shadow,7,wine)
  const orbit=t=>shift(shadow,r*1.34*cos(turn*t),-.51*r*sin(turn*t))
  curve(orbit,wine,3.4,150,u);g.trace(orbit,u,wine)
  fade(S(q,5.14,5.56),()=>{g.arrow(shadow,orbit(1),wine,3);text('50 km',675,354,33,wine)})
  words('地面投影','Ground projection',1004,408,grey,27,385)
 })
 const a=[158,138-61*glide]
 sunlight(g,a,41-18*glide,q)
 for(let i=0;i<7;i++){
  const z=shift(loc,(i-3)*58,abs(i-3)*4+(i-3)*9)
  const path=t=>xy(a,z,t)
  fade(1-glide,()=>{seg(path(.21),z,sun+'4C',1.6);dot(path(.23+.77*((q*.61+i*.16)%1)),4,sun)})
 }
 glider(g,loc,1.13-.4*glide,q,.19+.09*sin(q-1))
 fade(1-S(q,3.76,4.2),()=>{
  let t=S(q,1.08,1.82),w=S(q,2,2.74)
  vessel(g,1007,460,134,274,.5+.3944*S(q,1.18,3.42),q,true)
  text('50 kWh',1007,134,30,ink)
  fade(t,()=>{text('+84 kWh',803,76,34,gold);g.arrow([814,111],[921,224],gold,4)})
  fade(w,()=>{text('−26 kWh',1114,542,32,wine);g.arrow([1090,422],[1144,494],wine,4)})
  fade(S(q,2.93,3.46),()=>text('< 90% ?',1007,346,30,wine,127))
 })
}
function sheet(g,q){
 const {seg,arrow,fade,halo,words,text}=g
 const slide=S(q,6.89,7.9),turnIn=S(q,7.83,8.78)
 const p=[694,377],a=shift(p,-311,-156*(1-turnIn)-13),b=shift(a,303*slide)
 for(let i=0;i<13;i++){
  const x=123+(i*78+slide*303+(q-6)*20)%1014
  fade(.55*sin(PI*(x-123)/1014),()=>seg([x-53,169],[x+66,495],rule,1.6))
 }
 for(let i=0;i<8;i++)seg([104+16*i,169+46*i],[1080+16*i,169+46*i],blue+'38',1.6)
 const tip=xy(p,a,S(q,6,6.73))
 arrow(p,tip,blue,6);halo(p,7,wine)
 glider(g,shift(tip,4,-53),.32,q,-.15)
 words('相對空氣','Through the air',299,91,blue,26)
 fade(slide,()=>{
  arrow(a,b,gold,6);halo(b,6,gold)
  words('風','Wind',657,91,gold,26)
  arrow(p,b,wine,5);tick(g,b,q,wine,12)
  words('地面所見','Over ground',979,91,wine,26)
  text('v = u + w',651,550,36,ink)
 })
}
function drag(g,q){
 const {curve,text,brace,fade,words,halo,seg}=g
 const x=v=>105+(v-15)*33,y=p=>501-.226*p
 const a=S(q,10.9,11.48),b=S(q,11.92,12.56),c=S(q,12.87,13.58),h=S(q,13.87,14.32),vz=h*(1-2.16*S(q,14.33,14.89))
 const v=M(15,30,S(q,10,11.87))-11*S(q,12,13.53),z=power(v,vz)
 for(let i=0;i<4;i++){
  const p=y(i*500)
  seg([105,p],[765,p],i?rule+'66':grey,i?1.5:2)
 }
 for(let i=0;i<=4;i++)text(String(15+5*i),x(15+5*i),540,24,grey)
 text('m/s',858,540,25,grey)
 const first=v=>power(v).parasitic,second=v=>power(v).induced
 const line=(v,k)=>[x(v),y(k(v))]
 const change=v=>first(v)*M(30/v,1,a)
 const f=t=>line(15+20*t,change)
 // First term initially normalized at 30 m/s while units remain hidden.
 curve(f,wine,4,100,S(q,9.82,10.78));halo(line(v,change),7,wine)
 seg([x(v),y(0)],line(v,change),wine,4)
 fade(1-b,()=>{fade(1-a,()=>text('D ∝ v²',988,283,48,wine));fade(a,()=>{text('P ∝ v³',988,235,48,wine);text('2³ = 8',988,331,39,blue)})})
 fade(b,()=>{
  curve(t=>line(15+20*t,k=>second(k)+c*first(k)),blue,4)
  seg(line(v,first),line(v,k=>first(k)+b*second(k)),blue,5);halo(line(v,k=>second(k)+c*first(k)),6,blue)
  fade(1-c,()=>{text('P ∝ 1/v',988,256,46,blue);words('誘導阻力','Induced drag',988,353,grey)})
 })
 fade(c,()=>{
  curve(t=>line(15+20*t,k=>power(k).total),gold,5)
  const m=line(v,k=>power(k).total)
  seg(line(v,k=>first(k)+second(k)),m,gold,5);halo(m,7,gold)
  text('P = '+round(z.total)+' W',991,169,33,ink,350)
  fade(1-h,()=>{text('η = 0.85',985,288,34,gold);text('+ 150 W',985,365,31,grey)})
  fade(h,()=>{
   text('m g Δh',986,425,40,wine)
   glider(g,[984,305-45*vz],.44,q,vz*.17)
   halo([x(v),y(z.total)],8,wine);g.arrow(m,[x(v),y(z.total)],wine,4)
  })
 })
}
// The sampled input and draw apply during [m,m+1). The stored charge in
// the same replay row is the state at the end of that one-minute interval.
export function solarSlice(q){
 const m=round(550+86*S(q,17,19.02)+193*S(q,19.14,20.85))
 return {m,v:d.input[m],draw:d.output[m],fraction:d.soc[m]/1e5}
}
function sunPower(g,q){
 const {text,words,seg,curve,fade,halo}=g
 const x=m=>98+.668*m,y=w=>502-.031*w
 const at=t=>[x(1440*t),y(irradiance(1440*t))],a=M(.25,.75,S(q,14.87,16.5)),s=S(q,16.85,17.69)
 for(let m=360;m<=1080;m+=6)if(m<1440*a)seg([x(m),502],[x(m),y(irradiance(m))],sun+'47',3.7)
 seg([x(0),502],[x(1440),502],grey);curve(at,sun,5,202,a,.25)
 sunlight(g,shift(at(a),0,-48),19,q)
 fade(S(q,15.6,16.32)*(1-s),()=>text('11.016 kW',579,63,33,gold))
 for(let m of [360,1080])seg([x(m),479],[x(m),521],wine,2)
 const {m,v,draw:watts,fraction}=solarSlice(q)
 fade(s,()=>{
  seg([x(m),y(v)],[x(m),502],gold,10)
  halo([x(m),y(v)],6,gold)
  fade(1-S(q,18.8,19.23),()=>{
   g.brace([157,176],[157,429],blue);text('P',109,303,32,blue)
   g.brace([198,446],[285,446],gold);text('Δt',243,474,25,gold)
   poly(g,[[198,176],[285,176],[285,429],[198,429]],sun+'60',gold)
   fade(S(q,17.78,18.32),()=>text('1 kW × 1 min = 1/60 kWh',624,74,35,ink))
  })
 })
 const draw=S(q,18.85,19.46)
 fade(draw,()=>{
  const o=t=>[x(t*1440),y(d.output[min(1439,floor(t*1440))])]
  curve(o,wine,3,1440)
  text('ΔE = (Pᵢₙ − Pₒᵤₜ) Δt',594,75,37,ink)
  halo([x(m),y(watts)],5,wine)
  vessel(g,1116,433,120,265,fraction,q,true)
  let t=(q*1.55+.23)%1;const path=t=>xy([x(m),y(v)],[1046,180],t)
  fade(span(t,0,1,.13),()=>g.trace(path,t,gold,6))
  fade(S(q,19.86,20.46),()=>text('?',1116,303,48,wine))
 })
 words('一天','One day',586,555,grey,23)
}
function wind(g,q){
 const {text,words,seg,fade,arrow}=g
 const u=S(q,21.65,22.85),z=396-206*u
 for(let j=0;j<=5;j++){
  let v=1+(5-j)*.22+.25*sin((q-21)*PI)
  const y=173+56*j
  for(let i=0;i<5;i++){
   const x=97+((q-20)*130*(1+(5-j)*.22)+i*176-10*cos((q-21)*PI))%880
   arrow([x,y],[x+v*59,y],blue+'85',2.6)
  }
 }
 glider(g,[539,z],.61,q,.07)
 words('合成風場','Synthetic wind',640,85,blue,28)
 g.brace([1132,173],[1132,453],wine)
 g.halo([1132,z],7,wine)
 fade(u,()=>{text('h',1183,314,34,wine);text('w = w(t, h)',642,540,37,ink)})
}

const winds=[[0,'原風場','Original wind'],[1,'無風','Calm'],[2,'背景風速增加','Stronger wind']]
export const lab={
 title:['無風是否更接近中心？','Closer to the center without wind?'],
 intro:['固定原方案和回饋，比較三種模擬風場。拖動滑桿查看累計平均與最大偏離。位置取整至米。到達全日峰值後，最大偏離採用原精度。全日平均也採用原精度。','Compare three simulated winds with the same plan and feedback. Drag to see the mean and maximum distances so far. Positions are rounded to meters. The daily peak uses full precision once reached, as does the final mean.'],
 chapter:2,
 controls:[
  {key:'wind',label:['風場','Wind field'],value:0,options:winds},
  {key:'minutes',label:['模擬分鐘','Simulated minutes'],value:1440,min:0,max:1440,step:30}
 ],
 readout({wind,minutes}){
  const {mean,max,peak,soc}=measure(+wind,+minutes)
  if(!+minutes)return ['起點在中心，電量 50%。首步後才有距離樣本。','Start at the center with 50% charge. No distance samples yet.']
  return ['平均偏離 '+mean.toFixed(2)+' 公里，最大偏離 '+max.toFixed(2)+' 公里（第 '+peak+' 步）。電量 '+soc.toFixed(2)+'%。','Mean distance '+mean.toFixed(2)+' km. Maximum '+max.toFixed(2)+' km at step '+peak+'. Charge '+soc.toFixed(2)+'%.']
 }
}
function dial(g,p,r){
 for(let i=1;i<=5;i++)g.ring(p,r*i/5,i===5?wine:rule+'8A',i===5?3:1.2)
 for(let j=0;j<24;j++){
  const s=turn*j/24
  if(j%3===0)g.seg(p,polar(p,r,s),rule+'60',1.4)
  g.seg(polar(p,r-7,s),polar(p,r+4,s),wine,1.5)
 }
 g.dot(p,6,wine)
}
function route(g,w,n,p,r,colour,q,ghost=false,plot=true){
 const {curve,seg,halo}=g,t=days[w]
 const f=k=>k?shift(p,t.x[k-1]*r/50000,-t.y[k-1]*r/50000):p
 const h=k=>[628+k*.385,424-5.4*radius(t,k)]
 const {mean,max:far,peak}=measure(w,n)
 const draw=l=>curve(t=>l(round(t*n)),colour,ghost?1.8:2.5,n)
 if(n){
  draw(f)
  if(plot)draw(h)
  if(!ghost){
   seg(p,f(n),wine,3)
   g.ring(f(peak),9,gold,3)
   if(plot){
    seg([628,424-5.4*mean],[628+n*.385,424-5.4*mean],blue,2.6,[5,6])
    g.ring(h(peak),9,gold,3)
    halo(h(n),5,wine)
    seg(h(n),[628+n*.385,424],wine+'7A',2)
   }
   halo(f(n),5,wine);tick(g,f(n),q,wine,9)
  }
 }
 return {mean,far}
}
function map(g,q,p=null){
 const {text,words,fade,seg}=g,O=[329,321]
 dial(g,O,211)
 for(let v=0;v<=50;v+=10)seg([628,424-5.4*v],[1182,424-5.4*v],v===50?wine:rule+'8e',v===50?2.6:1.6)
 text('50 km',585,132,23,wine,78);text('0',598,424,24,grey)
 const layer=(w,n)=>{
  const [,z,e]=winds[w]
  words(z,e,329,60,blue,25)
  const {mean,far}=route(g,w,n,O,211,blue,q)
  const left=[641,447],right=[954,447]
  for(const [v,[x,y],col,item] of [[mean,left,blue,['平均','Mean']],[far,right,gold,['最大','Peak']]]){
   words(...item,x+90,y+37,col,23)
   text(n?v.toFixed(2)+' km':'—',x+90,y+98,34,col)
  }
 }
 words('偏離中心的距離','Distance from center',907,62,wine,25)
 if(p)return layer(+p.wind,+p.minutes)
 for(let w=0;w<3;w++){
  const [a,b,s,t]=[[21,26.26,23,24.95],[25.74,29.16,26,27.22],[28.64,32,28.94,29.79]][w]
  const n=round(1440*rate(q,s,t))
  if(q>a&&q<b)fade(span(q,a,b,.52),()=>layer(w,n))
 }
}
function choices(g,q){
 const {seg,halo,words,fade,text}=g
 const z=S(q,31.85,32.64),o=[636+99*sin((q-32)*3),302+62*cos((q-32)*4)]
 const labels=[['空速','Speed'],['航向','Heading'],['俯仰','Pitch']]
 const rows=[blue,wine,gold],head=S(q,29.91,30.79)
 const f=(i,j)=>[278+i*78,191+j*120]
 fade(1-z,()=>{
  g.brace([259,101],[1145,101])
  text('12',700,63,30,grey)
  for(let i=0;i<12*head;i++){
   const x=f(i,0)[0]
   seg([x,139],[x,480],rule,1.7)
  }
 })
 for(let j=0;j<3;j++){
  const h=S(q,30.77+j*.205,31.26+j*.205)
  fade(h,()=>{
   fade(1-z,()=>words(...labels[j],146,f(0,j)[1],rows[j],24,201))
   for(let i=0;i<12;i++){
    const a=xy(f(i,j),o,z)
    g.ring(a,12-5*z,rows[j],2);g.dot(a,6,rows[j])
   }
  })
 }
 fade(S(q,31.31,31.83),()=>text('12 × 3 = 36',643,546,35,ink))
 fade(z,()=>{
  halo(o,11,wine)
  g.curve(t=>[636+99*sin(t*3),302+62*cos(t*4)],blue,3,60,q-32)
  words('一顆粒子','One particle',637,96,wine,27)
 })
}
function search(g,q){
 const {curve,text,fade,seg,halo,arrow,words}=g,O=[501,307],f=p=>shift(O,495*p[0],-395*p[1])
 const t=2*S(q,32.89,34.45)+15*rate(q,35.94,36.96)
 const i=floor(t),one=swarm[i],two=swarm[i+1],z=S(t-i)
 for(let j=1;j<=6;j++){
  const d=.137*j
  curve(u=>f([d*cos(turn*u),d*sin(turn*u)/sqrt(1.6)]),j===1?gold:rule+'AF',1.7,96,S(q,32.68+j*.052,33.49+j*.07))
 }
 g.dot(O,4,gold)
 for(let k=0;k<30;k++){
  const a=f(one.state[k].p),b=f(two.state[k].p)
  const p=xy(a,b,z)
  const s=k===7
  seg(a,p,s?wine:sky+'5A',s?3:1.7)
  g.dot(p,s?6:4.8,s?wine:blue)
 }
 fade(S(q,34,34.53),()=>{
  const a=xy(f(one.state[7].p),f(two.state[7].p),z),b=f(one.state[7].b)
  g.ring(b,11,blue,3);seg(a,b,blue+'75',2,[5,6])
  halo(f(one.best),7,gold)
  let cur=a
  for(let j=0;j<3;j++){
   const v=one.arrows[7][j]
   const next=shift(cur,495*v[0],-395*v[1])
   const start=34.96+j*.306
   if(i===2)fade(1-S(q,35.94,36.01),()=>arrow(cur,xy(cur,next,S(q,start,start+.33)),[wine,blue,gold][j],4.2))
   cur=next
  }
 })
 words('二維示例','2D example',1079,119,ink,25,260)
 text('x² + 1.6y²',1079,201,28,grey,260)
 for(let [j,a,b,c]of [[0,'慣性','Momentum',wine],[1,'個人記憶','Personal best',blue],[2,'群體記憶','Swarm best',gold]]){
  fade(S(q,j?33.99+.25*(j-1):34.8,j?34.42+.25*(j-1):35.19),()=>words(a,b,1079,302+95*j,c,24,252))
 }
}
function scoring(g,q){
 const {curve,text,seg,halo,words,fade}=g
 const O=[321,314]
 dial(g,O,205)
 const n=round(M(30,1440,rate(q,36.87,38.88)))
 const {mean,far}=route(g,0,n,O,205,blue,q,false,false)
 g.ring(O,205*mean/50,blue,3)
 fade(S(q,37.92,38.52),()=>g.ring(O,205*far/50,gold,3))
 words('平均距離','Mean distance',852,98,blue,28)
 text(round(mean*1000)+' m',852,203,40,blue)
 words('加上違規罰分','Plus any penalties',852,299,ink,26)
 fade(S(q,37.94,38.45),()=>{words('最大偏離','Maximum distance',852,426,gold,25);text(far.toFixed(2)+' km',852,517,34,gold)})
}
function best(g,q){
 const {seg,curve,halo,fade,text,words}=g
 const pt=i=>[115+22*i,486-(fitness[i]-14000)*.038]
 const t=47*rate(q,38.81,40.78)
 for(let i=0;i<47&&i<t;i++){
  const a=pt(i),b=pt(i+1),k=unit(t-i)
  seg(a,xy(a,b,k),i>=37?gold:wine,4)
  g.dot(a,4,i>=37?gold:wine)
 }
 halo(xy(pt(floor(t)),pt(min(47,floor(t)+1)),t-floor(t)),7,gold)
 words('原檔最佳分數','Saved best score',335,66,wine,26)
 text('22,814.68',159,103,25,ink)
 text('1',115,550,26,grey);text('48',1149,550,26,grey)
 const u=S(q,39.91,40.52)
 fade(u,()=>{
  g.brace([929,422],[1149,422],gold)
  text('× 11',1039,384,30,gold)
  text('14,229.14',1039,311,31,wine)
 })
 words('迭代次數','Iteration',630,549,grey,22)
}
function bearing(g,q){
 const {seg,arrow,halo,text,fade,words,curve}=g
 const O=[362,319],r=210,lock=S(q,42.93,43.74),k=PI/180
 const h=S(q,46.92,47.62)
 const a=-M(50,1,lock)*k-.71*h,b=M(31,1,lock)*k+.47*h
 const A=polar(O,r,a),B=polar(O,r,b),w=.5+.43*h
 dial(g,O,r)
 arrow(O,A,blue,5)
 fade(S(q,41.78,42.47),()=>arrow(O,B,wine,4))
 fade(1-S(q,42.88,43.23),()=>{
  glider(g,[854,142],.57,q,.18)
  words('計劃航向','Planned heading',877,311,blue,28)
  fade(S(q,41.9,42.4),()=>words('朝向中心','Toward center',877,461,wine,28))
 })
 fade(lock*(1-h),()=>{
  text('359°',631,372,30,blue);text('1°',631,258,30,wine)
  const y=S(q,43.92,44.72),z=S(q,44.84,45.36)
  fade(1-z,()=>{
   text('(359° + 1°) / 2',928,229,39,ink)
   fade(y,()=>{text('180°',928,364,57,wine);arrow(O,polar(O,r*y,PI),wine,5)})
  })
  fade(z,()=>{
   // Magnify only the short chord. Its midpoint projects onto the positive horizontal axis.
   seg(A,[924,426],blue+'7A',1.6,[5,5]);seg(B,[924,212],wine+'7A',1.6,[5,5])
   g.ring([924,319],142,rule)
   const m=S(q,45.3,46.16)
   seg([924,426],[924,212],grey,2.6)
   halo([924,426-107*m],7,blue);halo([924,212+107*m],7,wine)
   halo([924,319],5,gold)
   fade(m,()=>{text('0°',924,107,42,gold);text('(u + v) / 2',924,520,33,gold)})
  })
 })
 fade(S(q,45.91,46.44),()=>{
  const p=xy(A,B,w)
  seg(A,B,grey,2)
  arrow(O,p,gold,4.5);halo(p,6,gold)
  tick(g,p,q)
 })
 fade(h,()=>{
  words('權重改變','Weights shift',928,177,wine,26)
  text('θ = '+round(mixAngle(a,b,w)/k)+'°',928,306,40,gold)
  words('高度影響俯仰','Height affects pitch',928,449,blue,24)
 })
}
function feedback(g,q){
 const {text,words,seg,dot,fade}=g
 const off=rate(q,47.93,48.85),on=rate(q,48.9,49.78)
 for(let i=0;i<2;i++){
  const x=125+568*i,u=i?on:off
  fade(S(u,0,.15),()=>{
   const ect=i?0:1395
   words(i?'有回饋':'沒有回饋',i?'With feedback':'Without feedback',x+220,87,i?blue:wine,25)
   const n=round(1440*u)
   for(let j=0;j<n;j++)dot([x+(j%48)*9.3,163+floor(j/48)*10.1],3.3,j<ect?wine:blue)
   text(min(n,ect)+' / 1440',x+220,512,38,i?blue:wine)
  })
 }
 words('圓外樣本數','Samples outside 50 km',646,564,grey,21,336)
}

function storage(g,q){
 const {seg,curve,halo,words,text,fade,trace}=g
 const x=t=>98+.569*t,y=v=>519-v*3.2
 const t=M(0,360,rate(q,50.78,52.16))+M(0,33,rate(q,52.18,54.16))+311*rate(q,54.94,55.88)+358*rate(q,55.96,57.47)+378*rate(q,57.47,57.96)
 const n=round(t),charge=i=>i?d.soc[i-1]/1e3:50
 const pt=i=>[x(i),y(charge(i))]
 const k=S(q,52.11,52.84)*(1-S(q,54.62,55.15))
 const fill=charge(n),sat=S(q,55.65,56.26)
 for(let j=0;j<5;j++)seg([98,y(j*25)],[x(1440),y(j*25)],j===4?wine:rule+'8e',j===4?3:1.5)
 const dawn=x(360)
 seg([dawn,178],[dawn,530],gold,2,[5,6])
 sunlight(g,[dawn,144],15,q)
 const curvePt=u=>pt(round(n*u))
 fade(1-k,()=>{
  if(n)curve(curvePt,blue,4,n)
  halo(pt(n),7,blue);tick(g,pt(n),q,blue)
  text('0%',98,550,23,grey)
  text('100%',103,162,25,wine)
  fade(1-sat,()=>words('電池儲量','Stored energy',592,98,blue,26))
  fade(sat,()=>{
   g.brace([x(704),113],[x(max(704,min(1062,n))),113],gold,3)
   for(let i=704;i<n&&i<=1062;i+=9)seg([x(i),197],[x(i),197-(d.input[i-1]-d.output[i-1])*.007],sun+'87',4)
   text(min(359,max(0,n-703))+' / 1440',600,70,33,gold)
  })
  vessel(g,1082,487,140,280,fill/100,q,true)
  text('50 kWh',1082,149,26,ink)
  text(fill.toFixed(2)+'%',1082,545,30,wine)
 })
 fade(k,()=>{
  // Time at left edge of each power slice. Storage is at its right edge.
  const v=i=>[425+(i-360)*12,451-.098*d.input[i]],w=i=>[425+(i-360)*12,451-.098*d.output[i]]
  poly(g,[[331,159],[1191,159],[1191,514],[331,514]],paper)
  curve(u=>v(360+floor(u*59)),gold,3.5,59)
  curve(u=>w(360+floor(u*59)),wine,3.5,59)
  const a=max(360,min(392,n-1))
  for(let i=360;i<a;i++)seg(v(i),w(i),wine+'33',10)
  halo(v(a),6,gold);halo(w(a),5,wine)
  text('kW',367,201,23,grey)
  words('輸入','Input',1074,87,gold,23)
  words('耗電','Draw',1075,376,wine,23)
  const u=S(q,53.68,54.42)
  fade(u,()=>{text('38.59%',580,99,37,blue);g.brace([425,489],[821,489]);text('+33 min',623,548,31,gold)})
 })
}
function altitude(g,q){
 const {seg,text,fade,words,curve,halo}=g
 const a=S(q,57.87,58.84),b=S(q,59.75,60.34)
 const base=[159,509],f=z=>509-.091*(z-18000)
 for(let i=0;i<5;i++){
  let y=f(18000+1000*i)
  seg([157,y],[752,y],i===0||i===4?wine:rule+'98',2)
  text((18+i)+' km',96,y,23,grey,102)
 }
 const t=rate(q,59.85,60.84),p=i=>[158+i*.412,f(i?d.height[i-1]:20000)]
 const h=xy([201+450*a,f(18000+a*4000)],p(round(t*1440)),b)
 seg([204,509],[204,f(18000+a*4000)],gold,3)
 fade(1-b,()=>{
  glider(g,h,.5,q,.17)
  text('m g Δh',985,158,39,ink)
  text('75 kg × 9.81 m/s²',985,262,28,grey)
  text('× '+round(a*4000)+' m',985,321,32,grey)
  fade(S(q,58.89,59.6),()=>text(heightEnergy(4000).toFixed(4)+' kWh',985,440,39,wine,368))
 })
 fade(b,()=>{
  curve(u=>p(round(t*1440*u)),blue,4,1440)
  halo(h,8,blue)
  words('重播高度','Replay altitude',991,169,blue,25)
  text('19.568–20.385 km',991,270,31,blue,386)
  words('功率下限','Draw floor',991,389,wine,23)
  text('0 W',991,479,35,wine)
 })
}
function extra(g,q){
 const {words,text,seg,fade,halo}=g
 const cut=S(q,63.96,64.62)
 const grow=S(q,60.84,61.78),extra=S(q,61.84,62.65)*(1-cut)
 const end=round(1440*grow)
 const pt=i=>[113+(i%72)*13.8,165+floor(i/72)*12.35]
 for(let i=0;i<end;i++)g.dot(pt(i),4.25,blue+'BB')
 if(end>0)halo(pt(end-1),6,gold)
 const m=xy(pt(1439),[1170,399],extra)
 fade(extra,()=>{g.seg(pt(1439),m,wine,3);halo(m,8,wine);tick(g,m,q,wine)})
 text((end+(extra>.65?1:0))+' × 1 min',639,90,40,ink)
 fade(S(q,61.94,62.48)*(1-S(q,62.94,63.25)),()=>{text('23.99999999999992 < 24',635,517,41,wine)})
 fade(S(q,62.96,63.35),()=>{
  words('平均距離','Mean distance',292,510,grey,23)
  fade(1-cut,()=>text((1000*base.rawMean).toFixed(3)+' m',649,511,38,wine))
  fade(cut,()=>text((1000*base.mean).toFixed(3)+' m',649,511,38,blue))
  fade(S(q,64.37,64.82),()=>text('+1.239 m',992,511,34,blue))
 })
}
function timeStep(g,q){
 const {words,seg,halo,fade,text,curve}=g
 const rows=[summaries[4],base,summaries[3]]
 const o=[327,317],r=215
 dial(g,o,r)
 const t=rate(q,64.9,68.86)
 rows.forEach(({dt,maximum},i)=>{
  const u=S(q,[65.81,64.92,66.25][i],[66.33,65.71,66.81][i])
  const col=[wine,gold,blue][i]
  if(!u)return
  const y=203+i*126,k=maximum*r/50
  const end=polar(o,k,turn*t+.39*i)
  curve(f=>polar(o,k,f*turn),col,3,112,u)
  halo(end,5,col)
  fade(u,()=>{
   text(dt+' s',694,y,30,col)
   seg([786,y],[786+maximum*7*u,y],col,6)
   halo([786+maximum*7*u,y],6,col)
   text(maximum.toFixed(2)+' km',1122,y,29,col)
  })
 })
 words('步長','Step size',685,84,grey,23)
 words('最大偏離','Peak distance',1028,84,grey,23)
 fade(S(q,67.94,68.5),()=>words('合成風場下的取樣點','Samples in synthetic wind',896,548,grey,24,512))
}
function closing(g,t,a=0,b=0,c=0,h=0){
 const {seg,fade,halo,text,words}=g
 const sunDrop=S(h),phase=t+2*a+b*2+c+h
 sunlight(g,[131,126+307*sunDrop],32,phase)
 glider(g,[344,208-73*t+31*sunDrop],.65,phase,.19-.32*sunDrop)
 for(let i=0;i<5;i++){
  const p=xy([142,133+307*sunDrop],[287,152],(i*.2+phase)%1)
  fade(1-sunDrop,()=>g.dot(p,4,gold))
 }
 const k=S(a),cut=S(b),join=S(c),finish=S(h)
 fade(t*(1-k),()=>{text('84 − 26 ≈ 58 kWh',397,356,36,ink);text('< 90% ?',398,464,42,wine)})
 fade(t,()=>{
  const w=157,x=1023,y=506
  vessel(g,x,y,w,339,.5+.3944*join,phase,true)
  text('50 kWh',x,110,32,ink)
  text((25+19.72*join).toFixed(2)+' kWh',x,559,32,blue)
  seg([x-w/2,y-169.5],[x+w/2,y-169.5],blue,2,[5,6])
 })
 fade(k,()=>{
  text('84.16 − 25.74',465,264,34,grey)
  text('= 58.42 kWh',465,327,41,gold)
  const start=248,end=757,cap=start+(end-start)*19.72/58.42
  seg([start,395],[M(start,end,k),395],sun,18)
  fade(cut,()=>{
   seg([cap,395],[end,395],wine,18)
   g.brace([cap,424],[end,424],wine,2)
   text('−38.70',588,466,33,wine)
   text('+19.72',333,466,33,blue)
   const path=t=>[M(cap,934,t),M(395,234,S(t,.35,1))-20*sin(t*PI)]
   seg([start,395],[cap,395],blue,18)
   if(join>0&&join<1)g.trace(path,join,blue,8)
  })
  fade(finish,()=>{text('89.44%',1023,374,34,blue);text('25 + 19.72 = 44.72 kWh',478,550,32,ink)})
 })
}
export function answer(c,L,a,b,d,h){closing(brush(c,L),1,a,b,d,h)}
function settle(g,q){closing(g,S(q,68.9,69.97))}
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
const scenes=[launch,sheet,drag,sunPower,wind,map,choices,search,scoring,best,bearing,feedback,storage,altitude,extra,timeStep,settle]
const joins=[
 [6,[422,402],[694,377]],[10,[686,364],[105,467]],[15,[237,499],[338,502]],
 [21,[1186,168],[124,176]],[23,[539,190],[329,321]],[30,[1182,252],[278,191]],
 [33,[643,303],[501,307]],[37,[501,307],[321,314]],[39,[321,314],[115,151]],
 [41,[1149,477],[362,319]],[48,[501,224],[125,163]],[50,[1128,455],[98,359]],
 [58,[917,233],[201,509]],[61,[750,346],[113,165]],[65,[1093,400],[327,317]],[69,[443,317],[344,208]]
]
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return map(g,24,s.params)
 for(let j=0;j<joins.length;j++){
  const [n,A,B]=joins[j]
  if(q<n-.26)return scenes[j](g,q)
  if(q<=n+.26)return bridge(g,q,n-.26,n+.26,A,B,()=>scenes[j](g,q),()=>scenes[j+1](g,q))
 }
 settle(g,q)
}
