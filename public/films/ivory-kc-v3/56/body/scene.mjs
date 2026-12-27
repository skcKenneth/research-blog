// EP56. The same hundred phase clocks carry the opening, experiment and return.
import {clock,periods,ellipse,selected,interval,miss,magnitude,areaDensity,capArea,capAngle} from './data.mjs'
export const nativePalette=true,landing=[625,305],offsets=[1,10,20,29,39,48,57,66]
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
  c.font='500 '+r+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
  c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y,m)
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

const earth=[403,305],radius=222
const path=(t,O=earth,r=radius)=>polar(O,r,t*turn)
const grid=(i,x=850,y=305,d=36)=>[x+(i%10-4.5)*d,y+(floor(i/10)-4.5)*d]
const hue=i=>i?i<50?wine:blue:gold
// Orthographic miniature with latitude belts and a turning longitude mesh.
function globe(g,O,r,p,s=1){
 const {curve,dot,seg,ring}=g
 const point=(x,y)=>shift(O,r*x,r*y*s)
 for(let i=-16;i<=16;i++){
  const y=i/16,v=sqrt(1-y*y)
  seg(point(-v,y),point(v,y),blue+'0E',r*.06)
  if(i%4===0)seg(point(-v,y),point(v,y),i?blue+'56':blue+'B9',i?1.4:2.6)
 }
 for(let i=0;i<14;i++){
  const t=i/14*turn+p
  curve(z=>point(sin(t)*sin(z*PI),cos(PI*z)),cos(t)>0?blue+'70':blue+'21',1.5,30)
 }
 curve(z=>point(cos(z*turn),sin(z*turn)),blue,2.5,84)
 dot(O,3.5,blue)
}
function orbit(g,q,show=1){
 g.fade(show,()=>{
  globe(g,earth,125,.39*q)
  g.ring(earth,radius,blue+'72',2.4)
  for(let i=0;i<48;i++)g.seg(path(i/48),path(i/48,earth,radius+(i%4?6:12)),blue+'67',2.1)
 })
}
function setDots(g,c,where,diameter=5){
 for(let i=99;i>=0;i--){
  const p=where(c.marks[i])
  if(i===0)g.halo(p,8,gold)
  else g.dot(p,diameter,hue(i))
 }
}
function start(g,q){
 const {fade,words,seg,text,arrow,curve,halo,trace,ring,brace}=g
 const unfold=span(q,1.2,3.76,.87),h=22*S(q,3.5,6.15)
 const cl=clock(h),take=S(q,5.66,6.97),open=span(q,6.21,8.1,.52),angle=.19*max(0,q-8.7)**1.7
 orbit(g,q)
 const anchor=path(angle)
 const pos=m=>xy(path(m.turns),grid(m.i,911),unfold)
 fade(unfold*.51,()=>{for(let i=0;i<10;i++)seg(grid(i*10,911),grid(i*10+9,911),rule,1.7)})
 fade(1-take,()=>setDots(g,cl,pos))
 fade(1-S(q,1.08,1.52),()=>{ring(landing,22+54*S(q,1,1.8),gold,2);text('?',900,304,66,wine)})
 fade(S(unfold,.55,.92),()=>text('10 × 10',915,538,36,wine))
 fade(span(q,3.76,6.36,.41),()=>{
  words('相位時鐘示意','Illustrative phase clocks',925,190,blue,28,460)
  curve(u=>path(2*u-0.5,[926,323],71),rule,1.9,65)
  arrow([926,323],path(cl.marks[0].turns,[926,323],70),wine)
  arrow([926,323],path(cl.marks[99].turns,[926,323],70),blue)
  fade(S(q,4.83,5.38),()=>text('N = ?',926,470,42,wine))
 })
 if(take>0){
  const lead=t=>shift(xy(pos(cl.marks[0]),anchor,t),-34*sin(t*PI),-129*sin(t*PI))
  fade(1-take,()=>curve(lead,gold+'77',2.5,61,take))
  trace(lead,take)
 }
 fade(open,()=>{
  const a=S(q,6.89,7.49),b=S(q,7.24,7.85)
  for(let i=0;i<3;i++){
   const p=[830+130*i,233],r=[p[0],373]
   const f=S(a,i*.19,i*.19+.58),h=S(b,i*.19,i*.19+.58)
   fade(f,()=>{seg(landing,xy(landing,p,f),blue+'59');text('xyz'[i],p[0],190,36,blue);halo(p,5,blue)})
   fade(h,()=>{seg(landing,xy(landing,r,h),wine+'56');text(['v₁','v₂','v₃'][i],r[0],420,34,wine);halo(r,5,wine)})
  }
 })
 fade(S(q,7.78,8.32)*(1-S(q,9.5,10.2)),()=>{
  const len=157*S(q,8,8.96)
  arrow(landing,shift(landing,0,-len),blue,4.5)
  fade(S(q,8.22,8.54),()=>words('切線','Tangent',889,150,blue,27))
  const f=S(q,8.9,9.77)
  arrow(anchor,xy(anchor,earth,f*.61),wine,5)
  fade(f,()=>{words('向心引力','Inward gravity',892,351,wine,27);seg(anchor,[landing[0],anchor[1]],gold,2.7,[5,5])})
 })
}

function physics(g,q){
 const {fade,curve,arrow,seg,halo,text,words,brace,dot,ring,trace}=g
 const tilt=S(q,10,10.83),bulge=span(q,10.78,12.22,.46),top=S(q,11.56,12.31),fan=S(q,12.85,13.94)
 const nodes=.1+S(q,11.78,14.4)*.19,near=S(q,13.57,14.63)
 const O=xy(earth,[325,356],near),r=M(125,112,near)
 globe(g,O,r,.41*q,1-.18*bulge)
 fade(1-near,()=>{
  const ellipse=(p,t)=>[O[0]+radius*(cos(p)*cos(t)-sin(p)*sin(t)*(1-.31*tilt)),O[1]-radius*(sin(p)*cos(t)+cos(p)*sin(t)*(1-.31*tilt))]
  for(let j=0;j<=6;j++)fade(j===0?1:fan,()=>{
   const phase=nodes+.086*j*fan
   const col=j===0?wine:j===6?blue:blue+'40'
   curve(x=>ellipse(phase,x*turn),col,j===0||j===6?3.3:1.5,106)
   fade(top,()=>{
    seg(polar(O,258,phase),polar(O,-258,phase),col,j===0||j===6?2.6:1.2,[7,5])
    dot(polar(O,radius,phase),5,col)
   })
   if(j===0||j===6)halo(ellipse(phase,turn*(.27*q-.65)),7,j===0?gold:blue)
  })
  fade(bulge,()=>{arrow(shift(O,198),shift(O,128),gold);arrow(shift(O,-198),shift(O,-128),gold)})
 })
 fade(span(q,9.99,11.82,.35),()=>{
  words('固定的軌道面','One fixed plane',939,176,wine,29,471)
  fade(bulge,()=>{text('J₂',939,315,54,blue);words('赤道隆起放大','Bulge exaggerated',939,418,blue,25)})
 })
 fade(span(q,11.85,13.97,.49),()=>{
  const f=S(q,11.8,14.1)
  for(let j=0;j<=6;j++){
   const ang=nodes+.086*j*fan
   const col=j===0?wine:j===6?blue:blue+'44'
   fade(j===0?1:fan,()=>arrow([847,351],polar([847,351],213,ang),col,j%6?1.7:3.8))
  }
  curve(t=>polar([847,351],130,t),gold,3,44,nodes+.516*fan,.1)
  words('交線進動加快','Faster view of precession',948,454,grey,24,493)
 })
 const rise=span(q,13.8,17.59,.65),mark=shift(O,0,-172)
 fade(rise,()=>{
  for(let j=1;j<9;j++){
   const d=132+9*j
   fade(exp(-j/5),()=>{
    curve(t=>polar(O,d,PI*t),blue+'66',2)
    for(let k=0;k<8;k++){
     const f=(k/8-q*.13+10)%1
     fade(sin(PI*f),()=>dot(polar(O,d,PI*f),2.8,blue))
    }
   })
  }
  halo(mark,7,gold)
  const P=[772,256],v=shift(P,295,-95),wind=shift(P,100),u=S(q,14.87,15.52)
  arrow(P,xy(P,v,S(q,14,14.66)),wine,4.2)
  arrow(P,xy(P,wind,S(q,14.45,15.01)),blue,4.2)
  arrow(wind,xy(wind,v,u),gold,4.5)
  fade(span(q,14.11,16.32,.34),()=>{
   text('v',921,169,34,wine);text('vₐ',822,300,33,blue)
   fade(u,()=>text('v − vₐ',1115,263,30,gold))
  })
  const m=1+S(q,15.85,16.81)
  arrow(mark,shift(mark,-70*u*m,34.1*u*m),wine,5.3)
  fade(span(q,15.28,16.96,.34),()=>{
   words('阻力加速度','Drag acceleration',944,388,wine,27)
   text((m.toFixed(2))+' × A/m',945,489,34,wine)
   seg([766,531],[1122,531],rule,2.5)
   arrow([766,531],[766+166*m,531],wine,5.8)
  })
 })
 const push=S(q,16.96,17.84),sum=S(q,18.62,19.48)
 const sun=[91,356],P=polar(O,178,PI*.5*(1-S(q,17.33,18.65)))
 fade(push,()=>{
  const a=atan2(sun[1]-P[1],P[0]-sun[0])
  fade(1-sum,()=>{
   halo(sun,13,gold)
   for(let i=0;i<12;i++)seg(path(i/12+q*.04,sun,25),path(i/12+q*.04,sun,34),gold,2.3)
   for(let k=-2;k<=2;k++){
    const b=shift(sun,35,k*13),d=shift(P,3,k*13)
    seg(b,d,gold+'4C',2,[4,6])
    fade(.84,()=>dot(xy(b,d,(q*1.7+6+k*.2)%1),3.3,gold))
   }
  })
  arrow(P,polar(P,110,a),gold,4.4)
  halo(P,8,gold)
  fade(span(q,17.02,18.1,.25),()=>{
   const f=x=>[739+412*x,393-237*exp(-4*x)]
   seg([739,125],[739,393],ink);seg([739,393],[1171,393],ink)
   curve(f,blue,4,76,push);trace(f,push,blue)
   words('密度隨高度下降','Density falls with height',946,487,blue,26,484)
  })
  fade(span(q,18.11,18.99,.27),()=>words('程式沒有地影','No eclipse switch',954,280,gold,28))
  fade(S(q,18.87,19.18),()=>{
   const A=[1047,361],B=shift(A,-227),C=shift(B,-51),D=shift(C,0,-108),E=shift(D,110)
   const steps=[A,B,C,D,E]
   for(let i=0;i<4;i++){
    const h=S(q,18.82+i*.137,19.05+i*.137)
    arrow(steps[i],xy(steps[i],steps[i+1],h),[wine,blue,leaf,gold][i],5)
   }
   arrow(A,xy(A,E,S(q,19.48,19.99)),ink,4.7)
   text('a = g + a₂ + aᴅ + aₛ',927,124,33,ink)
   words('箭頭示意，比例放大','Arrows exaggerated',926,494,grey,25)
   halo(A,6,gold)
  })
 })
}
function steps(g,q){
 const {fade,curve,arrow,seg,text,words,halo,dot,ring,trace,brace}=g
 const spread=S(q,20.5,21.64),pull=S(q,23.25,24.1)
 const lane=(j,t)=>[126+1005*t,301+69*sin(t*turn)*(.78+.22*cos(j))+(j-49.5)*2.72*spread*sin(t*2.29)]
 fade(1-pull,()=>{
  for(let i=99;i>=0;i--){
   const a=i===0?1:spread,f=(.58*q+i*.009+.1)%1
   fade(a,()=>{
    curve(u=>lane(i,u),i?hue(i)+'33':gold,i?1.4:3,54,S(q,19.84,20.9))
    fade(sin(f*PI)**.5,()=>dot(lane(i,f),i?3.3:6,hue(i)))
   })
  }
  fade(span(q,20.04,21.21,.28),()=>{
   text('dr / dt = v',372,117,37,wine);text('dv / dt = a',927,117,37,blue)
   const u=rate(q,19.85,21.1),P=lane(0,u)
   arrow(P,shift(P,87,87*.52*cos(turn*u)),wine,4)
   halo(P,9,gold)
  })
  fade(span(q,21.15,22.06,.34),()=>words('一百條獨立路徑','100 independent paths',634,69,wine,27))
  fade(S(q,21.92,22.34),()=>{
   const u=S(q,21.98,22.53)
   const f=t=>[123+1006*t,76+17*sin(6*t)]
   curve(f,ink,3,56,u);trace(f,u,blue,6)
  })
  fade(S(q,22.4,22.94),()=>{
   for(let i=0;i<4;i++){
    const x=187+i*238
    for(let j=0;j<25;j++){
     const a=S(q,22.45+j*.038,22.67+j*.038)
     dot(xy(lane(25*i+j,.64),[x+j*7,538],a),3.1,hue(25*i+j))
    }
    brace([x,557],[x+24*7,557],grey,1.8)
   }
   text('× 4',1124,548,30,wine)
  })
 })
 const line=t=>[116+1045*t,303-119*sin(t*turn*1.17)+40*sin(8*PI*t)]
 const comb=S(q,24.85,25.92),n=12
 fade(pull,()=>{
  curve(line,blue,3.9,127,pull)
  const internal=[0,.067,.14,.179,.23,.331,.44,.487,.519,.568,.634,.7,.742,.79,.84,.935,1]
  for(const t of internal)fade(S(q,23.88+t,24.07+t),()=>ring(line(t),6.8,blue,2.4))
  const v=rate(q,23.78,24.98)
  fade(span(q,23.88,25.2,.33),()=>{trace(line,v);words('內部步點示意','Illustrative solver steps',619,73,blue,25)})
  for(let j=0;j<=n;j++){
   const t=j/n,p=line(t),r=S(comb,t*.78,t*.78+.22)
   fade(r,()=>{seg(p,[p[0],M(p[1],492,r)],wine+'94',2.5);dot(p,5,wine)})
  }
  fade(comb,()=>{
   seg([116,492],[1161,492],wine,2.6)
   fade(span(q,25,26.13,.31),()=>words('等距輸出時刻，局部示意','A sample of the output grid',635,555,wine,25,572))
   fade(S(q,26.13,26.59),()=>{
    for(let j=0;j<600;j+=1){const x=116+1045*j/599;seg([x,532],[x,532+(j%50?13:30)],wine,.94)}
    const stop=116+1045*S(q,26.29,28.12)
    arrow([116,514],[stop,514],gold,3.4)
    text('600 − 1 = 599',381,72,32,wine)
    fade(S(q,26.9,27.45),()=>text('86 400 s / 599 ≈ '+interval.toFixed(2)+' s',894,72,30,blue))
   })
   fade(S(q,27.79,28.33),()=>{
    const u=M(.519,.634,S(q,27.83,28.93))
    trace(line,u)
    ring(line(.568),21,gold,2.4)
   })
  })
 })
}

function draws(g,q){
 const {words,text,curve,seg,dot,halo,arrow,trace,fade,brace,ring}=g
 const origin=[260,342],sweep=S(q,28.88,29.94),change=S(q,29.69,30.52)
 fade(1-change,()=>{
  for(let i=0;i<31;i++){
   const a=i*2.4,l=(88+78*(1+cos(i*3.763))*.5)*sweep
   arrow(origin,polar(origin,l,a),i%2?wine:blue,2.6)
  }
  halo(origin,9,gold);words('同一起點','One starting point',865,243,ink,32);text('v + Δv',865,367,38,wine)
 })
 const area=S(q,31.82,32.39),leave=S(q,32.44,33.2)
 fade(change*(1-S(leave,.05,.56)),()=>{
  const graph=(x,y)=>[144+964*x,482-304*y]
  seg(graph(0,0),graph(1.04,0),ink);seg(graph(0,0),graph(0,1.14),ink)
  const u=S(q,29.81,30.84),v=S(q,30.78,31.97)
  const bell=x=>graph(x,exp(-41*(x-.42)**2))
  const tail=x=>graph(x,magnitude(x*3)/2)
  const ratio=x=>graph(x,areaDensity(x*4))
  fade((1-.73*v)*(1-area),()=>{
   curve(bell,blue,3.5,108,u);trace(bell,u,blue,7)
   words('文中正態示意','Gaussian sketch in article',840,100,blue,25,536)
  })
  fade(v*(1-S(area,0,.47)),()=>{
   curve(t=>tail(t),wine,4.2,103,v);trace(tail,v,wine,7)
   text('f(x) = 2 / (1 + x)³',817,309,32,wine)
   words('程式中的帕累托型變量','Pareto-type variable in code',661,554,wine,24,612)
  })
  fade(S(area,.48,1),()=>{
   curve(ratio,blue,4,120,area);trace(ratio,area,blue,7)
   words('面積質量比的對數正態分布','Lognormal area per mass',786,206,blue,27,553)
   text('A/m',646,552,30,blue)
  })
 })
 const O=[378,311],r=211
 const tip=(theta,a,k=1)=>shift(O,k*r*sin(theta)*cos(a),-k*r*cos(theta))
 const cap=PI/6,top=tip(cap,0)[1],p=S(q,33.88,34.98),peel=span(q,34.95,37.5,.67)
 fade(S(leave,.52,.93),()=>{
  const phi=2.5*(q-33)
  globe(g,O,r,phi)
  for(let i=0;i<6;i++){
   const theta=(i+.5)*PI/6
   for(let j=0;j<17;j++){
    const a=turn*(j+i/6)/17+phi
    fade(.53+.45*sin(a),()=>dot(tip(theta,a),3.9,i?blue:wine))
   }
  }
  const theta=M(PI*(.51+.38*sin(q*2.5)),PI/6,p)
  const P=tip(theta,phi)
  arrow(O,P,gold,4.1);halo(P,7,gold)
  fade(1-p,()=>{words('均勻抽取兩個角度','Two uniform angles',909,216,wine,27);text('φ ∈ [0, 2π)',912,325,31,blue);text('θ ∈ [0, π]',908,397,31,blue)})
  fade(p,()=>{
   curve(t=>tip(t,0,1.13),wine,4,46,cap*p)
   seg(O,tip(0,0),wine,1.9,[5,5]);seg(O,tip(cap,0),wine,1.9,[5,5])
   for(let j=0;j<=12;j++){
    const a=cap*j/12
    seg(tip(a,PI),tip(a,0),wine+'4D',2.7)
   }
   seg(tip(cap,PI),tip(cap,0),wine,3.1)
   const W=666+209*peel
   fade(peel*(1-S(q,36.43,36.95)),()=>{
    const circ=(x,y,a,b)=>t=>[x+a*cos(t*turn),y+b*sin(t*turn)]
    curve(circ(W,top+77,105.5,29),wine,3.6,64)
    curve(circ(W,top+183,211,58),blue,3.6,64)
    for(const [idx,[l,w]]of [[105.5,29],[211,58]].entries()){
     const F=circ(W,top+77+106*idx,l,w)
     halo(F(q*.45),5.2,idx?blue:wine)
    }
   })
   fade(1-S(q,36.34,36.82),()=>text('30° / 180° = 1/6',907,94,32,wine))
   fade(span(q,35.74,36.91,.27),()=>words('同角寬，不同周長','Equal angles, unequal rings',922,475,ink,23))
   const A=S(q,36.81,37.52)
   fade(A,()=>{
    const strip=(y,z,col)=>{
     seg([745,y],[1144,y],rule+'CC',9)
     seg([745,y],[745+399*z*A,y],col,10.5)
    }
    const f=S(q,37.15,38.62)
    words('角度機率','Angle share',946,106,wine,23)
    text((100*capAngle(cap)).toFixed(1)+'%',945,172,30,wine)
    strip(212,capAngle(cap),wine)
    words('球面面積','Surface share',946,316,blue,23)
    text('(1 − cos 30°) / 2 ≈ '+(100*capArea(cap)).toFixed(1)+'%',947,388,28,blue)
    strip(433,capArea(cap),blue)
    halo([745+399*capArea(cap)*A,433],4.4+3.2*f,blue)
   })
  })
 })
}
export const lab={
 title:['同一百點，可以佔滿一圈嗎？','Can 100 dots fill a ring?'],
 intro:['這是時鐘示意。比較相同週期和等距分布的週期。把讀數由第 0 步移到第 599 步，再在同一步切換週期。原程式只有一個合成情境。','Compare equal periods with a spread of periods. Drag from 0 to 599, then switch periods at the same sample. These clocks illustrate phase spread. The archive has one synthetic scenario.'],
 chapter:4,
 controls:[
  {key:'spread',label:['教學週期','Model periods'],value:1,options:[[1,'96 至 104 分鐘','96 to 104 min'],[0,'全部 100 分鐘','All 100 min']]},
  {key:'frame',label:['輸出步號','Sample index'],value:150,min:0,max:599,step:1}
 ],
 readout(p){
  const {h,busy,marks}=selected(p)
  const t=h.toFixed(2),d=marks[0].turns.toFixed(3)
  return ['模型經過 '+t+' 小時。100 點佔了 24 格中的 '+busy+' 格。金點領先參考指針 '+d+' 圈。','After '+t+' model hours, 100 dots occupy '+busy+' of 24 sectors. Gold leads the reference hand by '+d+' turns.']
 }
}
function sectors(g,cl,O=earth,R=radius,lit=1){
 const {fade,curve,seg}=g
 fade(lit,()=>{
  cl.bins.forEach((count,i)=>{
   const colour=count?wine:rule+'5C'
   curve(x=>path((i+x)/24,O,R+19),colour,count?8:3.9,8,.42,-.42)
   seg(path((i+.5)/24,O,R+10),path((i+.5)/24,O,R+25),grey+'AB',1.7)
  })
 })
}
const timeAt=q=>6*S(q,42.6,44.34)+18*S(q,44.65,46.46)
function dials(g,q,params=null){
 const {curve,seg,arrow,dot,halo,fade,text,words,ring,brace}=g
 const spin=1.6*S(q,39.22,40.79),v=span(q,39.91,41.85,.52)
 const h=params?params.frame/599*24:timeAt(q),w=params?params.spread:S(q,41.96,42.74)*(1-S(q,46.99,47.72))
 const c=clock(h,w),show=params?1:S(q,44.68,45.65)
 const O=earth
 orbit(g,params?39+h:q);sectors(g,c,O,radius,show)
 const stop=spin*(1-S(q,39.56,40.9))
 const hand=(m,r=radius)=>path(m.turns+stop,O,r)
 fade(1-show*.54,()=>{
  for(const i of [99,0]){
   arrow(O,hand(c.marks[i],215),hue(i),3)
   if(h>0)curve(t=>path(t*c.marks[i].turns,O,i?191:164),hue(i),2.6,55)
  }
  seg(O,hand({turns:0}),ink,2.3,[7,7])
 })
 setDots(g,c,m=>hand(m),5)
 if(!params){
  fade(span(q,38.96,42.89,.36),()=>{
   const x=918,y=330
   ring([x,y],134,blue+'67')
   for(let j=0;j<24;j++)seg(path(j/24,[x,y],128),path(j/24,[x,y],j%6?118:107),blue,2.4)
   for(let j=0;j<100;j+=4){
    const m=c.marks[j]
    seg([x,y],path((q-39)*.72*100/m.T,[x,y],115),hue(j)+'74',2)
   }
   const angle=(q-39)*.72
   arrow([x,y],path(angle,[x,y],116),gold,4.3);halo([x,y],6,gold)
   text(w>.02?(100-4*w).toFixed(1)+'–'+(100+4*w).toFixed(1)+' min':'100 min',x,104,36,blue)
   fade(v,()=>words('跟參考指針轉動','Ride with the reference',x,528,wine,25,455))
  })
  fade(span(q,42.9,45.02,.31),()=>{
   words('相對圈數','Relative turns',930,104,ink,26)
   text('Δn = t (1/T − 1/100)',925,197,32,blue)
   text(h===6?'t = 6 h = 360 min':'t = '+(60*h).toFixed(1)+' min',930,252,25,grey)
   for(const [i,k]of [[0,0],[99,1]]){
    const y=322+131*k,m=c.marks[i]
    text(m.T.toFixed(0)+' min     '+(i===0?'+':'−')+abs(m.turns).toFixed(3),930,y,31,hue(i))
    seg([745,y+38],[1115,y+38],rule,2.5);arrow([930,y+38],[930+895*m.turns,y+38],hue(i))
   }
  })
 }
 fade(params?1:S(q,45.03,45.52),()=>{
  words('相位時鐘示意','Illustrative phase clocks',930,91,blue,27,510)
  text(w>.01?(100-4*w).toFixed(1)+'–'+(100+4*w).toFixed(1)+' min':'100 min',930,179,32,ink)
  for(let i=0;i<24;i++){
   const x=751+i%8*51,y=265+floor(i/8)*49
   ring([x,y],18,rule,1.5)
   if(c.bins[i])dot([x,y],14,wine)
   if(c.marks[0].j===i)halo([x,y],5.5,gold)
  }
  text(c.busy+' / 24',929,446,42,wine)
  text('N = 100',931,532,33,blue)
 })
}

function ellipses(g,q){
 const {fade,words,text,curve,seg,dot,ring,arrow,halo,brace}=g
 const O=[315,303],R=202
 const release=S(q,47.95,48.96),start=S(q,49.06,50.79)
 const time=224*S(q,49.22,51.17)+107*S(q,52.9,54.1)+151*S(q,54.24,56.94)
 const split=S(q,54.7,55.86),lift=S(q,50.14,51.07)
 const map=(i,r)=>[711+i*4.75,305-3420*(r-1)]
 const pathAt=(i,t)=>{const a=ellipse(periods[i],t);return shift(O,a.x*R,-a.y*R)}
 fade(release,()=>{
  globe(g,O,112,.42*q);ring(O,R,blue+'61',1.8)
  for(const i of [99,75,51,26,0]){
   const f=t=>pathAt(i,periods[i]*t)
   curve(f,i?hue(i)+'99':gold,i?1.9:3.2,100,release)
   const P=pathAt(i,time)
   if(i)dot(P,5.5,hue(i))
   else{seg(O,P,gold,2.6);halo(P,8,gold)}
  }
  fade(1-S(lift,0,.48),()=>{
   halo(pathAt(0,0),6,wine)
   const movement=sin(PI*S(q,48.95,50.7))
   ring(pathAt(0,0),17+movement*18,wine,2)
   words('共同轉折點','Shared turning point',300,64,wine,24,418)
   fade(start,()=>text('T² ∝ a³',310,554,32,blue))
  })
  fade(S(lift,.49,.99),()=>{
   const x=pathAt(0,time),y=map(0,ellipse(periods[0],time).r)
   seg(x,y,gold+'90',2.2,[6,7])
   words('教學橢圓','Illustrative ellipses',305,63,blue,23)
   fade(span(q,51.21,54.04,.34),()=>words('一個瞬時高度','One snapshot height',307,553,gold,24,487))
   fade(S(q,54.09,54.67),()=>words('最高點與最低點','Highest and lowest points',305,551,wine,24,492))
  })
 })
 fade(release,()=>{
  arrow([668,506],[668,101],ink,2.5);arrow([668,506],[1219,506],ink,2.5)
  words('相對起點的高度','Height from starting level',935,63,blue,24,504)
  text('96',711,550,23,ink);text('104',1181,550,23,ink)
  words('週期（分）','Period (min)',949,551,ink,22,254)
  seg([668,305],[1200,305],blue+'8F',2,[6,7])
 })
 for(let i=99;i>=0;i--){
  const {lo,r,hi}=ellipse(periods[i],time)
  const p=xy(landing,map(i,1+(r-1)*lift),S(q,48.03+i*.002,48.91+i*.002))
  if(i%8===0)fade(split*.52,()=>seg(map(i,lo),map(i,hi),grey+'84',1.5))
  fade(1-split,()=>i?dot(p,4.3,hue(i)):halo(p,7,gold))
  fade(split,()=>{
   for(const [a,col]of [[hi,blue],[lo,wine]]){
    const A=xy(p,map(i,a),split)
    dot(A,4.8,col)
    if(!i)ring(A,12,col,2.6)
   }
  })
  if(i===0){
   fade(split,()=>halo(p,5.8,gold))
   fade(span(q,50.82,53.72,.39),()=>ring(p,18+10*sin(PI*(q-51))**2,gold,2.4))
   fade(span(q,51.9,53.09,.37),()=>{seg(p,[p[0],506],gold,2.2,[6,6]);seg(p,[668,p[1]],gold,2.2)})
  }
 }
}
function gaps(g,q){
 const {fade,curve,arrow,dot,halo,text,seg,words,brace,ring,trace}=g
 const isolate=S(q,58.41,59.24)
 const f=t=>[133+1006*t,212-67*sin(t*5.1)]
 const h=t=>[133+1006*t,364+86*cos(t*6.7+.4)]
 fade(1-S(isolate,.02,.58),()=>{
  curve(f,blue,3.5);curve(h,wine,3.5)
  const wait=rate(q,56.87,58.22),p=wait
  const j=round(12*p),k=Array.from({length:j+1},(_,i)=>i).sort((a,b)=>h(a/12)[1]-f(a/12)[1]-h(b/12)[1]+f(b/12)[1])[0]/12
  for(let i=0;i<=12;i++){
   const t=i/12,A=f(t),B=h(t)
   seg([A[0],494],A,rule+'77',1.5)
   for(const [P,col]of [[A,blue],[B,wine]])dot(P,5,col)
   if(i<=j)seg(A,B,gold+'89',2.8)
  }
  trace(f,p,blue);trace(h,p,wine)
  fade(S(q,57.36,58.4),()=>brace(f(k),h(k),gold,5))
  seg([133,494],[1139,494],grey)
  fade(S(q,57.04,57.26),()=>words('同一刻的距離示意','Distance at a common instant',630,65,ink,25,555))
  fade(S(q,57.91,58.57),()=>text('min dᵢ',643,558,31,gold))
 })
 const O=[329,347],R=177
 const X=t=>shift(O,(2*t-1)*R,-.6*R)
 const Y=t=>[704+475*t,520-303*miss(t)]
 const inside=S(q,60.78,61.74),move=S(q,61.8,62.59)
 const run=.5*move+.5*S(q,62.86,63.9)
 const dist=miss(run),guide=S(q,63.67,64.5)
 fade(S(isolate,.45,.89)*(1-S(guide,.03,.53)),()=>{
  seg(X(0),X(S(q,58.8,59.82)),blue,3.4)
  for(const i of [0,1]){
   seg(X(i),shift(X(i),0,R*.6),rule,2.7,[6,6])
   seg(X(i),O,wine+'A1',2.5);dot(X(i),7,wine)
   dot(Y(i),7.5,wine)
   seg(Y(i),[Y(i)[0],520],rule,2,[4,6])
  }
  const m=X(run)
  seg(O,xy(O,[m[0],O[1]],S(q,59.76,60.32)),blue,2.6)
  seg(m,xy(m,[m[0],O[1]],S(q,60.21,60.79)),blue,2.6)
  seg(O,m,gold,4.6)
  dot(O,7.2,blue);halo(m,7.7,gold)
  fade(span(q,59.71,61.53,.35),()=>{
   text('0.6',107,293,25,blue);text('1',238,391,29,blue)
   text('√(1² + 0.6²) ≈ 1.17',319,76,30,wine)
  })
  fade(inside,()=>{
   curve(t=>path(t,O,R),wine,3,101,inside)
   seg([700,217],[1183,217],wine,2.3,[6,6])
   text('1',662,217,26,wine)
  })
  words('無單位示意','Unitless example',932,74,blue,24,483)
  seg([701,520],[1185,520],grey);seg([701,520],[701,126],grey)
  curve(Y,gold,3.6,73,run)
  const y=Y(run)
  seg(m,y,gold+'83',1.9,[6,7]);halo(y,7,gold)
  text('d = '+dist.toFixed(2),332,563,32,gold)
  fade(move,()=>{text('0.6',659,338,25,blue);seg([701,338],Y(.5),blue,2.2,[5,5])})
  fade(1-move,()=>text('?',934,377,43,gold))
 })
 fade(S(guide,.48,.95),()=>{
  const x=357,scale=31
  const edge=116+1000*guide
  seg([116,463],[edge,463],grey,2.5)
  seg([x,160],[x,463],wine,3,[7,7])
  text('50 km',x,100,34,wine)
  words('原圖的參考線','Dashboard guide',x,539,ink,25,427)
  fade(S(q,64.35,64.93),()=>{
   for(let j=0;j<20;j++){
    const a=[526+j*scale,457],b=shift(a,scale-5)
    seg(a,b,blue,3);seg(a,shift(a,0,-16),blue,2)
   }
   words('20 個分組，未畫頻數','20 bins, counts omitted',842,540,blue,24,513)
   const u=S(q,64.54,65.76)
   for(const i of [0,1]){
    const P=[672+337*i,251]
    ring(P,19,wine,2)
    text('?',...P,29,ink)
    for(let j=1;j<=3;j++)curve(t=>shift(P,(33+57*u*j*.56)*cos(t*turn),(.66+u*.07)*(33+43*u*j*.48)*sin(t*turn)),i?wine+'8E':blue+'8E',2,61,1,0,[7,6])
   }
   words('尺寸與誤差未知','Size and uncertainty unknown',842,104,blue,25,494)
  })
 })
}
function last(g,q){
 const {curve,fade,seg,arrow,words,text,dot,halo,brace,trace,ring}=g
 const drop=S(q,67.85,68.88),early=S(q,65.93,68.06),more=S(q,68.81,69.85)
 const level=t=>258+155*drop*t
 const wave=(t,j=0)=>[134+1012*t,level(t)-(96-j*6)*cos(turn*t*4+j*.52)]
 fade(1-S(q,69.61,70.01),()=>{
  arrow([118,546],[118,119],ink,2.6)
  arrow([118,546],[1191,546],ink,2.6)
  for(let i=9;i>0;i--)fade(more,()=>curve(t=>wave(t,i),hue(i*10)+'82',2.4,126,more))
  curve(wave,wine,4,180,early)
  const view=S(q,66.94,67.68)
  fade(view,()=>{
   for(const s of [-1,1])curve(t=>[134+1012*t,level(t)+s*96],blue,2.7,12,view,0,[7,5])
   for(let i=0;i<5;i++)fade(S(view,i*.17,i*.17+.3),()=>ring(wave(i*.25),11,blue,2.6))
  })
  trace(wave,early,gold,8)
  fade(S(q,66.04,66.27)*(1-S(more,0,.48)),()=>words('高度變化示意','Illustrative height',343,67,blue,26,465))
  fade(drop*(1-S(more,0,.48)),()=>words('下降幅度已放大','Drift exaggerated',914,67,wine,26,456))
  fade(S(more,.49,1),()=>words('十條示意曲線，一天','Ten illustrative traces, one day',638,68,blue,26,650))
 })
 const next=S(q,69.6,70.32),branch=span(q,70.05,71.79,.65),returning=S(q,71.37,72.88)
 const c=clock(24)
 fade(next,()=>{
  orbit(g,73,returning)
  sectors(g,c,earth,radius,returning)
  const F=(i,t)=>[134+964*t,305+sin(t*2.69)*(i-49.5)*3.92]
  fade(1-returning,()=>{
   for(let i=0;i<100;i++)curve(t=>F(i,t),i?hue(i)+'4D':gold,i?1.4:3.2,38)
   const first=F(48,.42),second=F(48,.64)
   fade(branch,()=>{
    for(let j=-3;j<=3;j++){
     const tgt=shift(second,0,j*48)
     arrow(first,xy(first,tgt,branch),wine,3.7)
     if(j===0)for(let k=-3;k<=3;k++)arrow(tgt,xy(tgt,shift(tgt,206,k*41),S(q,70.28,70.98)),gold,3)
    }
    halo(first,9,gold);halo(second,9,wine)
    words('級聯的假設分叉','Hypothetical cascade',629,61,wine,26,615)
   })
  })
  const step=S(q,70.79,72.03)
  setDots(g,c,m=>xy(F(m.i,step),path(m.turns),returning),3.9+1.1*returning)
  fade(span(q,71.36,72.63,.47),()=>words('程式只追蹤一代','Code tracks one generation',628,563,blue,26,520))
 })
}
export function answer(c,L,a,b,d,h){
 const g=brush(c,L),C=clock(24),{fade,text,words,halo,curve,seg}=g
 const focus=S(a,.08,.99),pop=S(b,0,1),rewind=S(d,.03,.95),hold=S(h,.04,.93)
 orbit(g,73)
 // Retire the first tally as its dots leave the orbit for the counting grid.
 sectors(g,C,earth,radius,1-S(pop,0,.45))
 const i0=path(C.marks[0].turns)
 const attach=(i,u)=>shift(xy(path(C.marks[i].turns),grid(i,947,309,33),u),0,-59*sin(PI*u))
 fade(focus,()=>{
  fade(1-pop,()=>curve(t=>attach(0,t),gold+'BD',2.9,60,focus))
  for(let i=0;i<100;i++)if(i%10===0)seg(grid(i,947,309,33),grid(i+9,947,309,33),rule+'65',1.9)
 })
 fade(1-rewind,()=>setDots(g,C,m=>attach(m.i,m.i===0?focus:S(pop,m.i*.006,m.i*.006+.39))))
 fade(rewind,()=>{
  const C2=clock(24*rewind)
  sectors(g,C2)
  setDots(g,C2,m=>path(m.turns))
  setDots(g,C,m=>grid(m.i,947,309,33))
 })
 fade(S(pop,.41,.97),()=>text('10 × 10 = 100',946,90,34,wine))
 fade(hold,()=>{words('一代碎片','One generation',946,538,blue,26);text('24 / 24',402,569,34,ink)})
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

const joins=[
 [10,[485,98],[593,242],start,physics],
 [20,[878,253],[130,302],physics,steps],
 [29,[116,303],[260,342],steps,draws],
 [39,[485,129],landing,draws,dials],
 [48,landing,landing,dials,ellipses],
 [57,[711,480],[133,212],ellipses,gaps],
 [66,[357,463],[134,162],gaps,last]
]
export function draw(c,s){
 const g=brush(c,s.lang)
 if(s.params)return dials(g,46,s.params)
 const q=offsets[s.chapter]+s.cue+s.u
 for(const [i,a,b,old,next]of joins){
  if(q<i-.27)return old(g,q)
  if(q<=i+.27)return bridge(g,q,i-.27,i+.27,a,b,()=>old(g,q),()=>next(g,q),i===48?0:-38)
 }
 last(g,q)
}
