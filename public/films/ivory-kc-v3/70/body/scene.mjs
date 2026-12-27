// Direct-beam projection, an audited noon ray and two separately labeled energy records.
import {rad,deg,lat,dot,mul,sum,normalized,pitch,fixed,drive,solar,day,article,archive,cap,annual,programs,replace,base,series,bill,npv,delta,cross,fmt,sign,noonStored} from './data.mjs'
export {lab} from './data.mjs'
export const nativePalette=true,landing=[350,94],offsets=[1,11,21,31,41,52,63]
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



function box(g,p,w,h,color,stroke,wid=2){
 const [x,y]=p
 poly(g,[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],color,stroke,wid)
}
function move(p,b,t,f=-85){return shift(xy(p,b,t),0,f*sin(t*PI))}
function band(g,x,y,w,h,col){if(w>0)box(g,[x+w/2,y],w,h,col)}

const rust='#9B4421',deep='#24577F',C=[wine,deep,blue]
const bw=(g,c,y,r=0)=>g.seg([640-r,y],[640+r,y],c,3)
function star(g,p,r,q){
 g.dot(p,r*1.8,sun+'16');g.dot(p,r*1.27,sun+'3A');g.dot(p,r,paper);g.dot(p,r*.88,sun)
 for(let j=0;j<16;j++){
  const a=turn*j/16+q*.37
  g.seg(polar(p,1.23*r,a),polar(p,(j%2?1.5:1.81)*r,a),gold,2.4)
 }
}
function beam(g,a,b,q,j=0,w=2,col=sun){
 g.seg(a,b,col+'66',w)
 const t=(q*.83+j*.217)%1
 if(hypot(b[1]-a[1],b[0]-a[0])>45){
  g.seg(xy(a,b,max(0,t-.076)),xy(a,b,t),col,w+1)
  g.dot(xy(a,b,t),w+1,col)
 }
}
function moduleGrid(g,P,col=deep){
 const quad=(x1,y1,x2,y2)=>[P(x1,y1),P(x2,y1),P(x2,y2),P(x1,y2)]
 poly(g,quad(-1,-1,1,1),paper,col,3)
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
  const x=-1+.25*i,y=-1+.5*j
  poly(g,quad(x+.011,y+.023,x+.239,y+.477),col+((i+j)%2?'DA':'ED'))
  g.seg(P(x+.125,y+.03),P(x+.125,y+.47),paper+'78',.8)
 }
}
function profile(g,o,r,t,col=deep){
 const vertex=i=>polar(o,r*i,-t*rad),A=vertex(-1),B=vertex(1)
 g.seg(A,B,ink,17);g.seg(A,B,col,12)
 for(let j=-3;j<=3;j++)g.seg(polar(vertex(j/4),7,PI/2-t*rad),polar(vertex(j/4),7,-PI/2-t*rad),paper,1.8)
 g.halo(o,6,ink)
 return vertex
}
function outline(g,q){
 const tilt=39*(1-S(q,1,2.45))+89*S(q,2.67,3.79)-52*S(q,3.88,5.01)+23*S(q,5.44,6.92)-60*S(q,7.98,8.91)
 const o=[350,335],r=177,c=cos(tilt*rad),n=t=>polar(o,t,PI/2-tilt*rad)
 const edge=t=>polar(o,t*r,-tilt*rad)
 const open=S(q,1.2,2.65)
 for(let j=-4;j<=4;j++)beam(g,[350+r*c*j/4,135],edge(j/4),q,j+4,2.8)
 star(g,landing,24,q)
 const a=edge(-1),b=edge(1),y=544
 for(const p of [a,b])g.seg(p,[p[0],y],gold+'AA',2,[5,7])
 g.brace([a[0],y],[b[0],y],gold,4)
 g.fade(span(q,5.38,7.95),()=>{
  const p=[b[0],335]
  poly(g,[o,p,b],wine+'13',wine,2)
  g.seg(o,p,wine,4)
  g.text('1',...shift(xy(o,b,.6),22,-21),28,wine)
 })
 profile(g,o,r,tilt)
 const u=S(q,3.76,4.93),v=S(q,4.92,5.83)
 g.fade(u,()=>{
  g.arrow(o,n(159*u),blue,5)
  g.fade(v,()=>{
   g.arrow(o,shift(o,0,-165),gold,4)
   g.curve(t=>polar(o,64,PI/2-tilt*rad*t),wine,3.5,38,v)
  })
 })
 const center=[933,308]
 g.fade(open,()=>{
  g.words('沿光束望向板面','View along the beam',933,85,deep,27,538)
  const len=242*c
  moduleGrid(g,(x,y)=>shift(center,x*len,125*y))
  for(let i=0;i<5;i++){
   const x=M(-1,1,((i+.38*q)%5)/5)
   g.seg(shift(center,len*x,-120),shift(center,len*x,120),sun+'A3',2)
  }
  g.brace([933-len,466],[933+len,466],gold)
  g.fade(1-v,()=>g.text(fmt(100*c,1)+'%',933,540,39,wine))
  g.fade(v,()=>{
   // Keep the beam geometry continuous. Evaluate the teaching example at the printed angle.
   const angle=fmt(tilt,1),value=cos(Number(angle)*rad)
   const relation=angle==='60.0'||angle==='0.0'?'=':'≈'
   g.text('cos '+angle+'°  '+relation+'  '+fmt(value,3),933,540,36,wine,523)
  })
 })
}
function noon(g,q){
 const u=S(q,9,10.62),v=S(q,11.72,12.73),test=S(q,13.8,14.81),w=S(q,16.72,17.65)
 const tilt=v*lat,zen=M(58,lat,u),o=[350,397],sp=polar(o,291,PI/2+zen*rad)
 g.seg([78,468],[622,468],grey,3)
 g.seg(o,[350,468],grey,8)
 g.seg(o,[350,78],rule,2,[5,8])
 g.curve(t=>polar(o,291,PI*t),rule,2,110,.82,.18)
 star(g,sp,21,q)
 const ray=i=>shift(o,128*i*cos(tilt*rad),-128*i*sin(tilt*rad))
 for(let i=-3;i<=3;i++){
  const z=ray(i/3)
  beam(g,polar(z,207,PI/2+zen*rad),z,q,i+3,2)
 }
 const b=PI/2+tilt*rad,a=PI/2+zen*rad
 profile(g,o,132,-tilt,wine)
 g.arrow(o,polar(o,173,b),wine,5)
 g.seg(o,sp,gold,2,[6,4])
 g.curve(t=>polar(o,84,M(b,a,t)),blue,3,28)
 g.fade(test,()=>{
  const wrong=PI/2-tilt*rad
  g.arrow(o,polar(o,175,wrong),rust,4)
  g.curve(t=>polar(o,112,M(b,wrong,t)),rust,4,43,test)
  g.trace(t=>polar(o,112,M(b,wrong,t)),test,rust,5)
 })
 // A vertical section follows the Sun until its azimuth reaches south at noon.
 g.fade(1-S(q,10.48,10.62),()=>g.words('垂直剖面隨太陽轉動','Vertical section follows the Sun',350,526,grey,24,586))
 g.fade(S(q,10.62,10.87),()=>{
  g.words('南','South',124,526,grey,24,145)
  g.words('北','North',560,526,grey,24,145)
 })
 g.fade(1-test,()=>{
  g.words('理想分點日 · 澳門緯度','Ideal equinox · Macau latitude',942,96,ink,26,540)
  g.text('φ = '+fmt(lat,2)+'°',942,202,34,ink)
  g.text('z = '+fmt(zen,2)+'°',942,278,33,gold)
  g.text('β = '+fmt(tilt,2)+'°',942,351,33,wine)
  g.text('θ = '+fmt(abs(zen-tilt),2)+'°',942,469,43,blue)
  g.fade(S(q,12.7,13.69),()=>g.brace([805,511],[M(805,1078,S(q,12.7,13.69)),511],blue))
 })
 g.fade(test,()=>{
  g.words('太陽正午 · 正南 180°','Solar noon · south 180°',943,82,ink,26,508)
  g.words('幾何','Geometry',815,190,blue,23,210)
  g.words('存檔公式','Code formula',1083,190,rust,23,236)
  const t=S(q,14.93,15.76)
  g.fade(t,()=>{
   g.text('z − β',815,280,37,blue)
   g.text('z + β',1083,280,37,rust)
   const w=S(q,15.68,16.76)
   g.seg([1037,317],[M(1037,1129,w),317],rust,3)
   g.halo([M(1037,1129,w),317],5,rust)
  })
  g.text('0°',815,368,39,blue)
  g.text(fmt(noonStored,2)+'°',1083,368,39,rust)
  g.fade(w,()=>{
   for(let j=0;j<=1;j++){
    const x=[815,1083][j],c=[blue,rust][j],v=j?800*cos(noonStored*rad):800
    band(g,x-99,446,v*.2475*w,24,c)
    g.text(fmt(v)+' W/m²',x,512,28,c)
   }
  })
 })
}
function light(g,q){
 const o=[610,345],skyLight=S(q,17.8,18.91)*(1-S(q,19.92,20.82)),ref=S(q,18.78,19.79)*(1-S(q,19.92,20.82))
 const inc=PI*.685
 g.seg([117,509],[1168,509],grey,3)
 for(let i=0;i<18;i++)g.seg([125+55*i,517],[112+55*i,532],rule,2)
 const source=polar(o,325,inc)
 star(g,source,22,q)
 g.seg(o,shift(o,0,164),grey,8)
 for(let i=-2;i<=2;i++){
  const end=polar(o,i*32,inc-PI/2)
  beam(g,polar(end,255,inc),end,q,i+2,2.6)
 }
 g.words('直射','Direct',223,147,gold,26,209)
 g.fade(skyLight,()=>{
  for(let i=0;i<11;i++){
   const a=M(.71,1.37,i/10),p=polar(o,303,a)
   g.dot(p,7,blue+'79')
   beam(g,p,polar(o,101*i/10,inc-PI/2),q,i,2,blue)
  }
  g.words('天空散射','Diffuse sky',1051,95,blue,26,285)
 })
 g.fade(ref,()=>{
  for(let j=0;j<5;j++){
   const end=[190+j*22,509],p=polar(end,208,inc)
   beam(g,p,end,q,j,2,rust)
   beam(g,end,polar(o,-117+9*j,inc-PI/2),q+.5,j,2,rust)
  }
  g.words('地面反射','Ground reflection',313,561,rust,23,372)
 })
 profile(g,o,167,-33.3,wine)
 g.fade(S(q,20.07,20.81),()=>g.words('教學示例 · 只計直射','Example · direct beam only',956,428,ink,26,462))
}

const cross3=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
function dome(g,o,r,s,n,q,col,axle=0,proj=0,track=true){
 const a=.19,t=.54
 const project=([e,n,u])=>shift(o,r*(cos(a)*e+sin(a)*n),r*(sin(t)*sin(a)*e-sin(t)*cos(a)*n-cos(t)*u))
 const circ=x=>project([cos(turn*x),sin(turn*x),0])
 for(let j=1;j<=3;j++){
  g.curve(x=>xy(o,circ(x),j/3),rule+(j===3?'BA':'68'),1.65,90)
  g.curve(x=>project([cos(x*PI)*cos(j*PI/3),cos(x*PI)*sin(j*PI/3),sin(PI*x)]),rule+'66',1.4,64)
 }
 g.seg(circ(.5),circ(0),grey+'7F',2,[5,6])
 g.seg(circ(.75),circ(.25),grey+'7F',2,[5,6])
 if(track){
  const f=x=>project(solar(x*180-90).s)
  g.curve(f,gold+'69',2.6,88)
  g.curve(f,sun,4,88,(s.H+90)/180)
 }
 g.fade(axle,()=>{
  g.seg(project([0,-1.05,0]),project([0,1.05,0]),wine,5)
  for(const j of [-1,1])g.halo(project([0,1.05*j,0]),6,wine)
  const arc=x=>project([sin(x*PI),0,cos(x*PI)])
  g.curve(arc,deep+'9E',2.7,61,.5,-.5,[6,6])
  for(const j of [-1,1])g.dot(arc(j/3),6,deep)
 })
 const e=normalized(cross3([0,1,0],n)),b=cross3(n,e)
 const P=(u,v)=>project(sum(mul(e,u*.448),b,v*.232))
 const light=project(s.s)
 for(let j=-2;j<=2;j++){
  const p=P(j*.47,0)
  beam(g,shift(p,(light[0]-o[0])*.75,(light[1]-o[1])*.75),p,q,j+2,1.9)
 }
 moduleGrid(g,P,col)
 g.seg(o,light,gold,2.7,[6,5])
 g.fade(proj,()=>{
  const z=project([s.s[0],0,s.s[2]])
  g.seg(light,z,rust,2.6,[4,4]);g.seg(o,z,blue+'AD',3)
  g.halo(z,6,blue)
 })
 g.arrow(o,project(mul(n,.68)),col,4.7);g.halo(o,5,gold)
 star(g,light,r*.067,q)
}
function follow(g,q){
 const H=-90+30*S(q,20.89,22.18)+94*S(q,22.62,24.64)-80*S(q,24.64,25.84)-37*S(q,25.87,26.87)+60*S(q,26.86,27.71)+111*S(q,27.71,28.89)
 const s=solar(H),i=q<23.08?0:q<27.07?1:2,move1=S(q,22.62,23.48),move2=S(q,26.61,27.44)
 const n=normalized(xyz(xyz(s.n[0],s.n[1],move1),s.n[2],move2)),cosine=max(0,dot(n,s.s))
 const trans=span(q,22.62,23.48,.27)+span(q,26.61,27.44,.27)
 dome(g,[378,399],274,s,n,q,C[i],move1*(1-move2),span(q,24.59,26.18))
 g.words('分點日示例','Equinox example',364,67,grey,24,434)
 g.text('E',691,507,26,grey);g.text('W',77,309,26,grey)
 g.fade(1-trans,()=>g.words(...programs[i],978,92,C[i],30,378))
 g.text('H = '+sign(H,1)+'°',978,191,34,gold)
 g.fade(1-trans,()=>g.text('θ = '+fmt(Math.acos(min(1,cosine))*deg,1)+'°',978,284,34,C[i]))
 band(g,788,365,385,25,rule+'57')
 band(g,788,365,385*cosine,25,C[i])
 g.halo([788+385*cosine,365],6,sun)
 g.text(fmt(100*cosine,1)+'%',978,426,32,C[i])
 g.fade(S(q,25.72,26.32),()=>g.words('傾角上限 60°','Tilt limit 60°',978,535,grey,24,417))
}
const xyz=(a,b,t)=>sum(mul(a,1-t),b,t)
function rows(g,q){
 // Exact two-row shadow test. Parallel rays project the center spacing onto
 // the beam's cross section. Shorten the projected width until just clear.
 const altitude=15*rad,l=246,D=491,tilt=60,run=S(q,29.08,29.84),fade=S(q,29.94,30.73)
 const final=Math.asin(D*sin(altitude)/l)*deg-15,th=M(tilt,final,run)
 const a=[378,323],b=shift(a,D),to=[cos(altitude),sin(altitude)]
 // The light travels right and down. Positive-facing normal points up-left.
 const panelAngle=-th
 const top=polar(a,l/2,th*rad),low=polar(a,-l/2,th*rad)
 const project=x=>{const length=min((1171-x[0])/to[0],(491-x[1])/to[1]);return shift(x,length*to[0],length*to[1])}
 const front=xy(a,low,1),edge=project(top)
 g.fade(1-fade,()=>{
  poly(g,[front,top,edge,[edge[0],491],project(low)],wine+'13')
  for(const v of [top,low])g.seg(v,project(v),wine+'76',2,[6,5])
  g.seg(b,shift(b,0,171),grey,7)
  profile(g,b,l/2,panelAngle,blue)
  const overlap=max(0,1-D*sin(altitude)/(l*sin(altitude+th*rad)))
  const A=polar(b,-l/2,th*rad),B=polar(b,l*(overlap-.5),th*rad)
  if(overlap)g.seg(A,B,wine,14)
  g.words('後排被遮比例','Rear row shaded',893,96,ink,24,435)
  g.text(fmt(100*overlap,1)+'%',893,173,35,wine)
 })
 for(let j=0;j<=5;j++){
  const x=xy(top,low,j/5)
  beam(g,shift(x,-205*to[0],-205*to[1]),x,q,j,2.6)
 }
 g.seg(a,shift(a,0,171),grey,7);g.seg([110,494],[1171,494],rule,3)
 profile(g,a,l/2,panelAngle,deep)
 g.words('行距示意','Row geometry example',345,92,ink,25,532)
 g.fade(fade,()=>g.words('獨立板面 · 不計停機','Isolated panel · no outages',902,322,grey,26,530))
}
function spectrum(g,q){
 const u=S(q,30.86,31.92),v=S(q,32.72,33.68),H=-90+90*u
 const s=solar(H)
 dome(g,[349,395],253,s,s.n[0],q,wine)
 g.words('教學示例 · 10 kW','Teaching example · 10 kW',356,66,grey,24,539)
 g.text('DNI = '+fmt(s.dni)+' W/m²',943,67,31,gold)
 for(let i=0;i<3;i++){
  const y=190+133*i,col=C[i],power=s.power[i]/(1-drive[i])*(1-drive[i]*v)
  g.words(...programs[i],736,y,col,23,181)
  band(g,844,y,311,24,rule+'54');band(g,844,y,power*38.875,24,col)
  g.halo([844+power*38.875,y],6,col)
  g.text(fmt(power,2)+' kW',989,y-38,27,col)
  if(i)g.fade(v,()=>g.text('−'+fmt(100*drive[i]*v,1)+'%',989,y+41,24,grey))
 }
 g.fade(S(q,33.87,34.68),()=>g.text('8.00 > 7.60',360,552,34,ink))
}
const curvePoint=(j,i)=>[132+j*5.24,502-day[j].power[i]*45]
function path(g,pts,col,w=3){
 for(let k=1;k<pts.length;k++)g.seg(pts[k-1],pts[k],col,w)
}
function scan(g,q){
 const j=floor(70*S(q,34.87,35.97)+3*S(q,36.08,36.86)+71*S(q,36.86,37.65))
 const v=span(q,35.83,36.96,.21)
 g.words('直射示例 · 每 5 分鐘','Direct beam · 5 min steps',507,63,ink,24,650)
 g.arrow([132,502],[918,502],grey,3);g.arrow([132,502],[132,96],grey,3)
 g.text('kW',80,78,23,grey,72)
 for(const h of [0,4,8])g.text(String(h),81,502-h*45,24,grey)
 for(const h of [-90,0,90])g.text(sign(h)+'°',132+(90+h)*4.192,553,25,grey)
 for(const i of [2,1,0]){
  const data=day.map((s,k)=>curvePoint(k,i)),pts=data.slice(0,j+1),p=pts[j],color=C[i]
  if(j)poly(g,[...pts,[p[0],502]],color+'16')
  path(g,data,color+'49',2);path(g,pts,color,3.3)
  g.halo(p,5,color)
  const y=132+158*i
  g.words(...programs[i],1083,y,color,24,263)
  g.text(fmt(day[j].energy[i],2)+' kWh',1083,y+67,28,color,287)
 }
 const p=curvePoint(j,0)
 g.seg([p[0],106],[p[0],502],gold,2,[6,6])
 g.fade(v,()=>{
  const a=curvePoint(j-1,0)
  poly(g,[a,p,[p[0],502],[a[0],502]],sun+'82',gold,2)
  const x=p[0]+59
  g.seg(p,[x,207],gold,2)
  const h=day[j-1].power[0],v=day[j].power[0]
  poly(g,[[x,434],[x,434-h*25],[x+213,434-v*25],[x+213,434]],paper,gold,3)
  g.text('Δt = 5 min',x+107,331,28,gold)
  g.text(fmt((h+v)/24,3)+' kWh',x+107,385,25,wine)
 })
 g.fade(S(q,37.84,38.87),()=>{const f=S(q,37.84,38.87);g.brace([963,547],[M(963,1201,f),547],blue)})
}

function records(g,q){
 const hide=span(q,42.88,44.86,.26)
 const annualView=S(q,40.28,40.74),dual=S(q,45.09,46.28)
 g.fade(1-hide,()=>{
  g.fade(1-annualView,()=>g.words('教學示例 · kWh','Example · kWh',641,63,ink,26,570))
  g.fade(annualView*(1-dual),()=>g.words('每年發電量','Annual energy',641,63,ink,26,570))
  g.fade(1-S(q,40.12,40.54),()=>g.words('示例日 × 365 ?','Example day × 365 ?',640,190,grey,29,730))
  g.fade(span(q,38.95,40.69),()=>{
   const n=S(q,39.1,40.39)
   for(let i=0;i<3;i++){
    const x=405+i*232,z=day.at(-1).energy[i]
    g.seg([x,445],[x,445-z*2.4],C[i],33)
    const y=445-z*2.4
    g.text(fmt(z,2),x,257,25,C[i]);g.halo([x,M(445,y,n)],5,gold)
   }
   const t=S(q,39.58,40.23)
   g.seg([427,165],[M(427,853,t),M(165,218,t)],wine,4)
   g.words('示例日 ≠ 全年','Example day ≠ annual input',640,538,grey,26,780)
  })
  const ys=[222,367],v=S(q,45.11,45.91)
  for(const i of [0,1]){
   const x=M(i?935:350,640,v)
   g.fade(annualView*(i?1:1-S(q,44.31,44.99)),()=>{
    g.words(...(i?['存檔報告','Archived report']:['英文文章','English article']),x,143,grey,24,452)
    const jmax=dual>.5?2:1
    for(const j of [0,jmax]){
     const y=ys[j?1:0],e=(i?archive:article)[j],col=C[j]
     const w=e*.088
     const f=i?S(q,40.43,41.77):S(q,40.33,41.47)
     g.fade(j?abs(2*dual-1):1,()=>{
      const length=w*f
      band(g,x-231,y,length,31,col);g.halo([x-231+length,y],5,gold)
      g.words(...programs[j],x-151,y+55,col,22,168)
      g.fade(+(f===1),()=>g.text(e+' kWh',x+92,y+55,29,col,242))
     })
    }
   })
  }
  g.fade(span(q,41.81,42.98),()=>{
   const w=S(q,41.98,42.81)
   g.brace([454,483],[M(454,812,w),483],gold)
   g.text('3847 ≠ 2499',636,544,36,wine)
  })
  g.fade(span(q,44.07,45.41),()=>g.words('缺少逐時輸入','Missing hourly inputs',640,524,rust,26,625))
  g.fade(dual,()=>g.text('6872 − 3081 = 3791 kWh',640,535,33,gold))
 })
 g.fade(hide,()=>{
  const H=M(-68,64,S(q,42.89,44.75)),s=solar(H)
  for(let j=0;j<2;j++){
   const x=j?931:346,n=j?s.n[1]:pitch(min(60,90-s.zen),180)
   dome(g,[x,386],223,s,n,q,j?deep:rust,j)
   g.words(...(j?['示例 · 南北軸','Demo · north–south axle']:['原程式 · 朝南','Code · faces south']),x,65,j?deep:rust,24,478)
   g.text((j?'ρ = '+sign(s.rotation,1):'β = '+fmt(min(60,90-s.zen),1))+'°',x,538,32,j?deep:rust)
  }
 })
}
function ledger(g,q){
 const upkeep=S(q,47.85,48.82)
 g.words('報告假設 · CNY','Report assumptions · CNY',640,70,ink,26,660)
 for(const i of [0,2]){
  const y=188+i*84,v=S(q,46.92+i*.19,47.56+i*.2),capw=cap[i]*.0134,omw=annual[i]*.45
  g.words(...programs[i],168,y,C[i],25,233)
  const w=M(capw,omw,upkeep)*v
  band(g,319,y,w,51,C[i]);g.halo([319+w,y],7,sun)
  g.fade(+(v===1)*(1-upkeep),()=>g.text(String(cap[i]),1059,y,36,C[i]))
  g.fade(upkeep,()=>g.text((i?'3%':'0.8%')+' × '+cap[i]+' = '+fmt(annual[i],2),798,y+64,30,C[i],749))
 }
 g.fade(span(q,47.86,48.39,.16),()=>g.text('46020 − 22420 = 23600',640,520,36,ink))
 g.fade(upkeep,()=>g.words('每年維護費','Yearly upkeep',640,531,grey,25,438))
}
function years(g,q){
 const drop=S(q,48.89,49.89),d=S(q,49.95,50.92),v=S(q,50.98,51.82)
 g.words('雙軸 · 重算示意','Dual-axis · repricing',640,69,blue,26,645)
 const rows=series[2].rows,Y=x=>491-x*.0415
 for(let j=1;j<=25;j++){
  const x=90+44*j,z=rows[j],f=M(1,z.factor,d),energy=M(archive[2],z.yearEnergy,drop)
  const ht=energy*f*.0415
  box(g,[x,491-ht/2],25,ht,blue+'B9')
  if(j===20||j===1||j===25)g.text(String(j),x,528,24,grey)
  if(j===20){
   const p=[x,491-ht]
   g.fade(v,()=>{
    g.seg(p,[x,M(p[1],215,v)],gold,3,[7,5])
    g.halo([x,M(p[1],215,v)],6,gold)
    g.words('更換費 960 元','CNY 960 replacement',x,161,rust,23,457)
   })
  }
 }
 g.fade(1-d,()=>g.text('6872 × 0.995ʸ⁻¹ kWh',640,137,32,ink))
 g.fade(d,()=>g.text('kWh / 1.05ʸ',351,139,33,ink))
 g.words('年','Year',640,558,grey,22,220)
}
const X=p=>129+(p-.4)*1115,NY=x=>311-x*.006,DY=x=>293-x*.0082
function axis(g,diff=0,zoom=false){
 const y=M(NY(0),DY(0),diff)
 g.arrow([125,y],[955,y],grey,2.5)
 g.arrow([129,549],[129,78],grey,2.6)
 g.text('0',83,y,25,grey)
 g.text('CNY',84,54,23,grey,88)
 for(const t of [.4,.6,.8,1,1.1]){
  g.seg([X(t),y-7],[X(t),y+7],grey,1.8);g.text(fmt(t,1),X(t),565,22,grey)
 }
 g.text('CNY / kWh',1091,559,24,grey,276)
}
function prices(g,q){
 const d=S(q,57.79,58.89),p=round(40+20*S(q,52.37,54.27)+12*S(q,54.96,55.8)+13*S(q,59.88,61.47))/100
 const b=series[2],y=(r,t)=>M(NY(npv(r,t)),DY(npv(r,t)-npv(base,t)),d)
 const pos=(r,t)=>[X(t),y(r,t)]
 axis(g,d)
 g.fade(1-d,()=>g.text('NPV',500,60,36,ink))
 g.fade(d,()=>g.text('ΔNPV',492,57,36,ink))
 const run=.4+.7*S(q,51.83,53.68)
 for(const j of [0,2]){
  const row=series[j]
  g.fade(j?1:1-d,()=>{
   g.seg(pos(row,.4),pos(row,run),C[j],4.2)
   g.halo(pos(row,p),6,C[j])
  })
 }
 const a=pos(base,p),z=pos(b,p)
 g.seg(a,z,gold,3,[5,5]);g.seg(z,[X(p),537],rule,1.6,[4,7])
 g.halo(z,6,blue);tick(g,z,q,gold,8);g.text(fmt(p,2),1081,81,39,gold)
 g.fade(1-d,()=>{
  for(const j of [0,2]){
   g.words(...programs[j],1081,176+56*j,C[j],23,273)
   g.text(sign(npv(series[j],p),2),1081,233+56*j,28,C[j],267)
  }
 })
 g.fade(span(q,51.86,53.94),()=>g.text('p E − C',1081,461,31,ink))
 g.fade(span(q,53.87,55.78),()=>g.text('Δ  '+sign(delta(b,p)),1081,456,29,ink))
 const mark=span(q,55.7,57.94)
 g.fade(mark,()=>{
  const f=S(q,55.78,56.85)
  const ref=pos(b,b.lcoe)
  g.ring(ref,16+6*sin(5*q),gold,2.6)
  g.seg(ref,xy(ref,[771,377],f),gold,2)
  g.text('0.713',814,368,31,gold)
  g.fade(S(q,56.76,57.55),()=>{g.ring(pos(base,base.lcoe),15,wine,3);g.text('Δ  '+sign(delta(b,p)),1081,456,29,wine)})
 })
 g.fade(d,()=>{
  g.words('雙軸減固定','Dual minus fixed',1081,212,ink,24,279)
  g.text(sign(delta(b,p)),1081,304,35,delta(b,p)>0?blue:wine)
  const f=S(q,58.85,60.67),point=pos(b,cross(b))
  g.halo(point,7,gold);tick(g,point,q,gold)
  g.seg(point,xy(point,[817,406],f),gold,2)
  g.fade(f,()=>{g.text('0.802',849,438,31,gold);g.text('ΔC / ΔE',1081,431,29,ink)})
  g.fade(1-S(q,60.69,61.28),()=>{
   const r=S(q,59.22,60.47)
   g.fade(r,()=>g.brace([233,120],[M(233,519,r),120],grey))
   g.fade(r,()=>g.text(fmt(b.amount-base.amount)+' / '+fmt(b.energy-base.energy),379,165,27,grey))
  })
  g.fade(S(q,61.65,62.79),()=>g.words('第 20 年？','Year 20?',353,140,rust,26,336))
 })
}

function replacement(g,q){
 const n=round(1+9*S(q,64.86,65.62)),v=S(q,65.68,66.59),f=S(q,66.69,67.73)
 g.fade(1-f,()=>{
  g.words('10 kW · 雙軸支架','10 kW · dual-axis mount',624,67,ink,25,640)
  for(let j=0;j<10;j++){
   const x=126+j*114,sel=j<n
   const rise=sel?23*S(q,62.88+j*.075,63.54+j*.12):0
   const p=[x,224-rise],rad=(j<n?blue:grey)
   g.seg(p,[x,280],rad,6);g.seg([x-31,280],[x+31,280],rad,5)
   moduleGrid(g,(u,w)=>shift(p,44*u,28*w-14*u),sel?blue:rule)
   if(sel)g.dot(shift(p,0,58),5,gold)
  }
  const z=S(q,63.69,64.52)
  g.words(n===1?'程式基準':'假設基準',n===1?'Code basis':'Scenario basis',332,366,grey,24,431)
  g.text(n+' kW',948,367,36,gold)
  g.fade(z*(1-v),()=>g.text('40% × '+(n*2400)+' = '+(n*960)+' CNY',640,481,37,ink))
  g.fade(v,()=>g.text('8640 / 1.05²⁰ ≈ 3256 CNY',640,481,36,rust))
  const begin=95+114*(n-1)
  g.halo([begin+31,280],7+sin(4*q),gold)
 })
 g.fade(f,()=>{
  const b=series[2],t=bill(2,10)
  const y=p=>[165+(p-.74)*4700,325]
  g.arrow(y(.727),y(.929),ink,3)
  for(const p of [.74,.78,.82,.86,.9]){
   g.seg(shift(y(p),0,-9),shift(y(p),0,9),grey,2)
   g.text(fmt(p,2),...shift(y(p),0,49),24,grey)
  }
  const a=y(cross(b)),end=y(cross(t)),p=xy(a,end,f)
  g.halo(a,8,wine);g.halo(p,9,blue)
  for(const [z,r,c] of [[a,b,wine],[end,t,blue]]){
   const pin=r===t?p:z
   g.seg(pin,shift(pin,0,-92),c,3)
   g.fade(r===t?+(f===1):1,()=>g.text(fmt(cross(r),3),...shift(pin,0,-134),37,c))
  }
  g.words('重算交點 · CNY/kWh','Repriced crossings · CNY/kWh',640,76,ink,26,794)
  const u=S(q,67.73,68.8)
  g.fade(u,()=>g.brace(shift(a,0,103),shift(xy(a,end,u),0,103),gold))
  g.fade(u,()=>g.words('仍缺本地天氣與報價','Local weather and quotes missing',640,526,grey,24,763))
 })
}
function costLab(g,p){
 const j=+p.tracker,s=day[p.index],price=p.price/100,rep=+p.scale,r=bill(j,rep)
 const actual=delta(r,price)
 g.words('示例日 · 只計直射','Example day · direct only',332,65,ink,24,518)
 dome(g,[327,308],180,s,s.n[j],0,C[j])
 const points=i=>day.map((d,k)=>[84+3.41*k,552-d.energy[i]*1.69])
 for(const i of [0,j]){
  const a=points(i)
  path(g,a,C[i]+'5C',2.5);path(g,a.slice(0,p.index+1),C[i],3.6)
  g.halo(a[p.index],5,C[i])
  const x=i?469:172
  g.text((i?'T':'F')+'   '+fmt(s.angles[i],1)+'°',x,429,24,C[i],224)
  g.text(fmt(s.energy[i],2)+' kWh',x,578,23,C[i],242)
 }
 g.seg([620,67],[620,555],rule,2)
 g.words('全年報告重算 · 淨現值差','Annual repricing · NPV gap',925,65,ink,24,525)
 g.text('CNY  '+sign(actual),925,159,35,actual>0?blue:wine)
 const point=t=>[710+(t-.4)*652,304-delta(r,t)*.0063]
 g.arrow([678,304],[1192,304],grey,2.4)
 g.text('0',659,305,21,grey)
 g.seg(point(.4),point(1.1),C[j],4)
 const a=point(price)
 g.seg(a,[a[0],501],gold,2,[4,5]);g.halo(a,7,gold)
 if(j===2)g.ring(point(cross(r)),12,grey,2)
 g.text(fmt(price,2)+' CNY/kWh',928,532,25,gold)
 g.text(fmt(replace[j]*rep)+' CNY  ·  '+rep+' kW',928,577,23,grey)
}
function account(g,q,visible,a=0,b=0,d=0,h=0){
 const units=1+round(9*S(d,.14,.8)),t=(units-1)/9,orig=series[2],alt=bill(2,10)
 const price=.85,initial=delta(orig,price),change=delta(alt,price)-initial
 const y=delta=>331-.057*delta
 g.fade(visible,()=>{
  const o=[303,328],angle=31
  const z=PI/2+angle*rad,light=polar(o,244,z)
  star(g,light,24,q)
  const n=S(a),r=157
  for(let j=-3;j<=3;j++){
   const v=polar(o,r*j/3,angle*rad)
   beam(g,polar(v,189,z),v,q,j+3,2.5)
  }
  g.seg(o,[303,468],grey,7);g.seg([92,468],[514,468],rule,3)
  profile(g,o,r,-angle,blue)
  g.arrow(o,polar(o,144,z),blue,5)
  g.text('0.85 CNY/kWh',307,548,29,gold)
  g.fade(n,()=>g.text('3081  /  6872 kWh',423,74,24,ink,340))
  g.words('淨現值差 · 人民幣','NPV gap · CNY',906,73,ink,26,561)
  g.seg([644,y(0)],[1188,y(0)],grey,2.5)
  g.text('0',614,y(0),25,grey)
  g.fade(1-S(b,0,.6),()=>g.text('?',902,239,56,gold))
  const val=initial+change*t,top=y(val)
  g.fade(S(b,0,.58),()=>{
   box(g,[764,(top+331)/2],85,max(.01,abs(top-331)),val>0?blue+'D7':wine+'D7')
   g.halo([764,top],6,gold)
   g.text(sign(val),982,top+(abs(val)<370?(val>=0?-38:38):0),40,val>0?blue:wine,265)
   g.text('40% × '+fmt(2400*units)+' = '+fmt(960*units),914,461,31,ink,544)
  })
  g.fade(S(b,0,.58)*(1-S(h)),()=>g.words(t>0?'更換費情境測試':'程式更換費',t>0?'Replacement scenario':'Code replacement',913,546,rust,24,515))
  g.fade(S(h),()=>g.words('假設算例','Illustrative assumptions',913,546,grey,24,485))
 })
}
export function answer(c,L,a,b,d,h){account(brush(c,L),70+a+b+d+h,1,a,b,d,h)}
function settle(g,q){const v=S(q,68.78,69.88);account(g,M(q,70,v),v)}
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




const scenes=[outline,noon,light,follow,rows,spectrum,scan,records,ledger,years,prices,replacement,settle]
const joins=[
 [9,[350,94],[103,243]],[18,[1083,512],[432,74]],[21,[610,345],[619,373]],[29,[155,395],[378,323]],
 [31,[378,323],[577,375]],[35,[943,192],[132,502]],[39,[886,502],[640,320]],
 [47,[640,527],[319,188]],[49,[815,355],[133,205]],[52,[970,216],[129,482]],[63,[640,286],[126,225]],[69,[772,325],[303,328]]
]
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return costLab(g,s.params)
 for(let j=0;j<joins.length;j++){
  const [n,A,B]=joins[j]
  if(q<n-.26)return scenes[j](g,q)
  if(q<=n+.26)return bridge(g,q,n-.26,n+.26,A,B,()=>scenes[j](g,q),()=>scenes[j+1](g,q))
 }
 settle(g,q)
}
