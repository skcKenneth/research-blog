// EP54 — geometry is a function of cue position. All numerical paths are local reconstructions.
import {boundary,traces,grid,spectra,series,kicks} from './data.mjs'
export const nativePalette=true,landing=[640,302]
export const offsets=[1,9,24,32,38,50,59,69]
const {sin,cos,PI,exp,max,min,abs,round,floor,sqrt,log,atan2,hypot}=Math,turn=2*PI
const wine='#7A1E3A',blue='#00647A',ink='#231F23',grey='#5E5256',rule='#BBAD9F',gold='#875607',leaf='#365E4A',paper='#FBF6E9'
const unit=x=>min(1,max(0,x)),M=(x,y,u)=>x+u*(y-x),S=(v,l=0,r=1)=>{const u=unit((v-l)/(r-l));return u*u*(3-2*u)}
const span=(q,a,b,w=.3)=>S(q,a,a+w)*(1-S(q,b-w,b))
const xy=(a,b,t)=>[M(a[0],b[0],t),M(a[1],b[1],t)],shift=(a,x,y=0)=>[a[0]+x,a[1]+y]
const polar=(p,r,a)=>shift(p,r*cos(a),-r*sin(a))
const sample=(p,x)=>M(p[floor(x)],p[min(p.length-1,1+floor(x))],x%1)
const rate=(x,l,r)=>unit((x-l)/(r-l))
const signed=x=>(x>0?'+':'−')+String(abs(x))
export const feedback=z=>-.3*z+.2*z*z*z
export const spring=z=>-z+.1*z*z*z
const reduced=n=>n<.001?n.toExponential(2).replace(/e-(\d+)/,(_,e)=>' × 10⁻'+[...e].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('')):n.toFixed(4)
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
// A Gaussian waist viewed across the displacement coordinate. Two illustrative
// prehistories h(s) = ±(s/τ)^2 / 4 both arrive with zero velocity.
function beam(g,p,u,v){
 const {curve,dot,seg,fade}=g
 const h=t=>226*(2*t-1)
 for(let k=-8;k<=8;k++){
  const f=t=>shift(p,k*(4+22*(2*t-1)**2),h(t))
  curve(f,blue+(k%4?'45':'89'),k%4?1.6:2.2,52)
  const phase=(u*.33+(k+8)/17)%1
  fade(sin(PI*phase)**2,()=>dot(f(phase),3.3,blue))
 }
 seg(shift(p,-408,0),shift(p,408,0),ink,2.3)
 for(const k of [-1,1])for(let j=1;j<5;j++)seg(shift(p,84*j*k,-6),shift(p,84*j*k,6),grey)
 for(const k of [-1,1]){
  const a=S(v,.02,.5)*(1-S(v,.69,1))
  fade(a,()=>g.arrow(shift(p,250*k),shift(p,k*(247-165*a)),wine,5))
 }
}
function memory(g,u,both,at,tick,grow=0,first=1,second=1,end=0){
 const {curve,fade,seg,text,words,halo,arrow,brace,trace,ring}=g
 const x=M(640,900,u),dx=640*u
 const time=t=>x-dx*(1-t)
 const history=(s,t)=>[time(t),302-s*((155-24*grow)*u*(1-t)**2+104*grow)]
 fade(u,()=>{
  seg([time(0)-56,302],[x+233,302],rule,2,[7,6])
  seg([time(0),87],[time(0),510],grey,1.8,[4,6])
  seg([x,87],[x,510],grey,1.8,[4,6])
  fade(1-S(grow,.03,.42),()=>{text('t − τ',time(0),552,28,gold);text('t',x,552,29)})
  fade(at*(1-S(grow,.12,.53)),()=>{brace([time(0),96],[x,96]);text('τ',x-dx/2,60,35,gold)})
  fade(1-S(grow,.02,.41),()=>text('z = 0     v = 0',1075,259,29,wine,258))
  for(const s of [1,-1]){
   const col=s===1?wine:blue,F=t=>history(s,t),read=s===1?first:second
   const reveal=s===1?u:both
   fade(reveal,()=>{
    curve(F,col,4,80,1,1-reveal,s>0?[]:[11,6])
    const p=F(0),z=F(1),f=feedback(.25*s)
    fade(read,()=>{halo(p,7,col);text(signed(s*.25),155,p[1],30,col,157)})
    // Reading moves backward along a stored curve, independent of a playback clock.
    fade(sin(PI*tick)**2,()=>trace(v=>F(1-v),tick,col))
    fade(grow,()=>{
     seg(shift(z,-28),shift(z,241),grey,2)
     halo(z,9)
     const b=shift(z,-s*175*read,-s*32)
     fade(read*S(grow,.88,1),()=>{
      arrow(shift(z,0,-s*32),b,col,5)
      text('a = '+signed(f),1050,z[1]-s*83,30,col,275)
     })
    })
   })
  }
  fade(end,()=>words('仍須檢驗穩定性與線寬','Check stability and linewidth separately',600,535,ink,23,410))
 })
 fade(1-grow,()=>halo([x,302],10))
}
function source(g,q){
 const {fade,words,text,ring,seg,dot,curve,arrow,halo}=g
 const e=S(q,4.91,5.92),out=S(q,8.73,9.55)
 fade(1-e,()=>{
  beam(g,landing,q,q-3)
  const t=S(q,1.02,1.95)
  ring(landing,17+116*t,blue+'58',2.4)
  fade(span(q,1.05,2.07),()=>text('?',910,228,47,wine))
  fade(span(q,1.97,3.08),()=>{
   const w=S(q,2,2.95)
   curve(t=>[218+376*t,434-34*sin(turn*t)],wine,3,74,w)
   text('R ≪ λ',344,508,36,wine)
  })
  fade(span(q,3.27,4.98),()=>{
   text('−z',301,255,32,wine);text('−0.05 v',985,255,32,blue)
  })
  fade(span(q,4,4.86),()=>{
   const v=S(q,4,4.86)
   arrow([646,302],[646+137*v,302-140*v],gold,2)
   words('回饋','Feedback',897,121,gold)
  })
 })
 fade(1-out,()=>memory(g,e,S(q,5.98,6.94),S(q,7.6,8.35),S(q,6.92,7.94),0,S(q,5.56,5.97),S(q,6.53,6.94)))
 const t=S(q,8.72,9.56)
 halo(xy([640+260*e,302],[640,302],t),10)
}
function forces(g,q){
 const {fade,curve,halo,seg,arrow,words,text,brace}=g,O=[640,302]
 const switcher=S(q,10.83,11.56),toWave=S(q,12.81,13.56)
 const t=S(q,9.55,10.16),bend=S(q,10.09,10.87)
 const curveF=z=>M(-z+.1*z**3*bend,feedback(z),switcher)
 const X=z=>640+338*z,Y=f=>302-183*f
 const z=.25+sin(PI*S(q,9.6,11.45))-.5*S(q,12.21,12.82)
 const mark=[X(z),Y(curveF(z))]
 fade(1-toWave,()=>{
  seg([120,302],[1160,302],grey);seg([640,79],[640,528],grey)
  text('F',599,85);text(switcher<.5?'z':'z(t − τ)',1140,349,29,ink,160)
  fade(1-t,()=>text('z = x / x_c',372,158,35,wine))
  fade(span(q,9,10.04),()=>text('t = ω₀ t*',936,456,32,blue))
  fade(t,()=>{
   curve(t=>[X(t),Y(-t)],rule,2.4,2,1.18,-1.18,[7,6])
   curve(u=>[X(u),Y(curveF(u))],switcher<.5?wine:blue,4,112,1.2,-1.2)
   seg([X(z),302],mark,gold,2.6,[5,4])
   seg([640,mark[1]],mark,gold,2.3,[5,4])
   fade(span(q,9.88,10.99),()=>text('−z + 0.1 z³',868,104,31,wine,297))
   fade(span(q,11.02,12.93),()=>text('−0.3 u + 0.2 u³',892,104,31,blue,331))
   fade(span(q,11.12,12.93),()=>text('u = z(t − τ)',338,509,27,blue))
   fade(span(q,11.65,12.99),()=>{
    const s=curveF(z)
    text('u = '+(z<0?'−':'')+abs(z).toFixed(2),1071,459,28,gold,230)
    arrow([640,148],[640+2540*s,148],blue,6)
   })
  })
 })
 halo(xy(xy(O,mark,t),[640,302],toWave),9)
}
function phaseWave(g,q){
 const {fade,curve,halo,seg,arrow,words,text,trace,brace}=g
 const tiny=S(q,14.85,15.88),unroll=S(q,15.34,16.07),coil=S(q,16.63,17.6)
 const a=(q-13.56)*4.7,phase=M(2.26,1.05,S(q,15.96,16.82))
 const x=sin(a)*.62,v=cos(a),F=feedback(.62*sin(a-phase))
 const axis=[640+340*x*(1-.82*tiny),302]
 fade(1-unroll,()=>{
  seg([167,302],[1113,302],grey)
  text('z',1149,302)
  arrow(shift(axis,0,-44),shift(axis,200*v,-44),wine,5.3)
  arrow(shift(axis,0,44),shift(axis,1090*F,44),blue,5.3)
  text('v',236,258,34,wine);text('F',236,346,34,blue)
  halo(axis,9)
  fade(span(q,13.94,15.17),()=>{
   const energy=v*F
   seg([426,477],[854,477],rule,3)
   seg([640,462],[640,492],ink)
   seg([640,477],[640+1200*energy,477],energy<0?wine:blue,11)
   text('F v',337,477,33)
   text('−',394,477,31,wine);text('+',886,477,31,blue)
  })
  fade(span(q,14.9,15.86),()=>text('⟨F v⟩ = 0.05 ⟨v²⟩ ?',640,118,35,gold))
 })
 fade(unroll,()=>{
  const A=[409,300],U=t=>[145+990*t,302-125*sin(turn*1.5*t)],V=t=>[145+990*t,302-125*sin(turn*1.5*t-phase)]
  const f=t=>xy(V(t),polar(A,187,turn*t),coil)
  fade(1-coil,()=>{
   seg([141,302],[1144,302],grey);text('t',1171,302)
   curve(U,wine,3.6,170)
   const l=.36,r=l+phase/(turn*1.5)
   brace([U(l)[0],116],[V(r)[0],116]);text('ω τ',M(U(l)[0],V(r)[0],.5),76,29,gold)
   text('z(t)',250,511,28,wine);text('z(t − τ)',948,511,28,blue)
  })
  curve(f,blue,3.4,170,1,0,[10,5])
  const z=rate(q,15.46,16.58)
  fade(1-coil,()=>{halo(U(z),7,wine);halo(V(z),7,blue)})
  fade(coil,()=>halo(f(phase/turn),8))
 })
}
function linear(g,q){
 const {fade,curve,halo,ring,seg,arrow,words,text,brace}=g
 const O=[409,300],r=187,k=r/.3
 const t=S(q,17.6,18.98),theta=M(1.05,boundary[0].a,t)
 const proj=w=>shift(O,k*(w*w-1),-k*.05*w)
 const sweep=S(q,19.65,20.99),w=M(.74,1.21,sweep)
 const pick=S(q,20.98,21.94)
 const T=M(theta,boundary[1].a,pick)+turn*S(q,22.31,22.91)
 const p=polar(O,r,T),x=[p[0],O[1]]
 seg([81,300],[727,300],rule);seg([409,65],[409,534],rule)
 ring(O,r,blue,2.7)
 fade(span(q,17,18.17),()=>text('κ = 0.3',947,292,43,wine))
 fade(S(q,18,18.35)*(1-S(q,20.95,21.25)),()=>{
  seg(O,x,wine,5);text('κ cos(ωτ) = ω² − 1',958,159,35,wine,443)
 })
 fade(S(q,19,19.36)*(1-S(q,20.95,21.25)),()=>{
  seg(x,p,blue,5);text('κ sin(ωτ) = 0.05 ω',958,236,35,blue,443)
 })
 fade(S(q,19.72,20.04),()=>{
  curve(t=>proj(M(.74,1.21,t)),wine,3.4,116,sweep)
  fade(1-S(q,20.98,21.29),()=>{
   halo(proj(w),6.5,wine)
   text('ω = '+w.toFixed(3),962,409,32,gold)
  })
 })
 for(const [i,b] of boundary.entries()){
  const P=proj(b.w),col=i?blue:wine
  fade(S(w,b.w-.01,b.w+.009),()=>{ring(P,14,col,2.4);halo(P,6,col)})
  fade(S(q,21.25+.40*i,21.63+.4*i),()=>{
   const y=177+i*191
   text('ω = '+b.w.toFixed(3),870,y,28,col,215)
   text('τ ≈ '+b.tau.toFixed(3),1083,y,29,col,202)
   const k=S(q,22.84+(.17*i),23.85)
   fade(k,()=>{
    const a=[960,y+58]
    seg(shift(a,-139),shift(a,139),rule)
    seg(shift(a,0,-17),shift(a,0,17),ink)
    const s=1-2*i
    arrow(shift(a,-s*105),shift(a,s*M(-104,109,k)),col,4)
    halo(shift(a,s*M(-104,109,k)),6,col)
   })
  })
 }
 fade(span(q,21.71,22.93),()=>text('τ = (θ + 2π n) / ω',979,511,31,gold,432))
 fade(S(q,22.98,23.46),()=>text('Re λ',970,508,27,ink))
 arrow(O,p,gold,4)
 curve(t=>polar(O,62,t),gold,2.3,130,T)
 halo(p,7)
}


function historyStep(g,q){
 const {seg,text,words,halo,ring,brace,arrow,dot,fade,curve}=g
 const draw=S(q,24.06,24.98),build=S(q,25.74,26.79),zoom=S(q,26.74,27.61)
 const trace=i=>[431+31*i,313-13500*sample(series,i)]
 const left=trace(6),right=trace(7)
 const P=xy(left,[268,341],zoom),Q=xy(right,[961,514],zoom)
 const s=.25*S(q,27.57,28.87)
 const z=xy(P,Q,s)
 fade(1-zoom,()=>{
  seg([108,313],[1164,313],grey)
  seg([431,113],[431,517],rule)
  text('z',98,91);text('t',1180,314)
  seg([431-297*draw,178],[431,178],blue,4)
  fade(span(q,24.75,25.93),()=>{const p=[134+297*S(q,24.79,25.89),178]; halo(p,6,blue);seg(p,[p[0],313],blue,1.8,[5,4])})
  fade(draw,()=>{
   text('0.01',97,178,28,blue)
   text('0',431,555,26)
   fade(span(q,25.82,27.05),()=>words('取樣示意','Sample sketch',286,475,grey,23,314))
   text('v(0) = 0',303,119,29,blue)
  })
  const f=22*build
  curve(t=>trace(t*f),wine,3.5,66)
  for(let i=0;i<=f;i++)dot(trace(i),5,wine)
  halo(trace(f),8)
  const a=S(q,26.18,26.92)
  const r=M(f,6.25,a)
  fade(a,()=>{
   const p=trace(r)
   seg(p,[p[0],109],gold,2,[6,5])
   brace([p[0],109],[trace(f)[0],109])
   text('τ',M(p[0],trace(f)[0],.5),74,32,gold)
   halo(p,7)
  })
 })
 fade(zoom,()=>{
  seg(P,Q,wine,4);halo(P,7,wine);halo(Q,7,wine)
  for(const p of [P,Q,z])seg([p[0],301],p,grey,1.8,[6,5])
  brace([P[0],301],[z[0],301],gold,3);brace([z[0],301],[Q[0],301],blue,3)
  fade(span(q,27.54,28.99),()=>{
   words('插值示意','Interpolation sketch',661,98,grey)
   fade(S(q,28.08,28.43),()=>{
    text('¼',355,266,36,gold);text('¾',704,266,36,blue)
    text('¾ a + ¼ b',649,184,37,wine)
   })
  })
  text('a',218,341,33,wine);text('b',1014,512,33,wine)
  halo(z,7)
  const grow=S(q,28.85,29.78),n=S(q,29.79,30.81)
  const x=k=>299+572*k
  fade(grow,()=>{
   for(const [i,v] of [0,.5,.5,1].entries()){
    const active=S(grow,i*.2,.4+i*.2),p=[x(v),i===2?202:114]
    fade(active,()=>{
     seg(z,p,rule,1.9,[6,5])
     dot(p,7,blue);halo(xy(z,p,active),5,blue)
     text('k'+(i+1),p[0]+44,p[1],28,blue)
    })
   }
   fade(1-n,()=>text('Δt',1072,134,31,blue))
   fade(n,()=>{
    const b=[1064,190],P=shift(b,105*n,-90*n)
    seg([965,190],b,wine,4)
    arrow(b,P,gold,4.8);halo(P)
    text('σ √Δt',1085,246,34,gold)
    fade(S(q,30.88,31.74),()=>{
     const w=S(q,31.01,31.7)
     text('4',180,126,40,wine)
     seg([144,154],[144+72*w,154],wine,3)
     words('四次力計算','Force evaluations',174,222,wine,22,236)
    })
   })
  })
 })
}
// Use full-resolution maxima for the column. The displayed trace is thinned.
const crestIdx=series.flatMap((x,i)=>i>=960&&x>series[i-1]&&x>series[i+1]?[i]:[])
const zoomX=(i,u)=>M(130+1023*i/149,130+1023*i/14,u)
function scan(g,q){
 const {c,fade,seg,curve,arrow,text,words,halo,dot,ring,brace}=g
 const extend=S(q,31.93,32.91),select=S(q,32.72,33.57),fold=S(q,33.75,34.59)
 const range=S(q,34.17,34.92),zoom=S(q,34.98,35.6)*(1-S(q,36.47,36.95))
 const X=i=>zoomX(i,zoom),Y=z=>483-z*295
 const f=i=>[130+1023*i/1599,308-sample(series,i)*239]
 fade(1-fold,()=>{
  seg([130,308],[1153,308],rule)
  seg([130,81],[130,536],rule)
  fade(1-S(fold,0,.25),()=>text('z',88,92,28));text('t',1191,309)
  c.fillStyle='#00647A10';c.fillRect(f(960)[0],82,409*select,454)
  curve(t=>f(t),wine,2.7,max(2,round(1599*extend)),1599*extend)
  halo(f(1599*extend),7)
  fade(select,()=>{
   text('240',f(960)[0],555,24,blue);text('400',1153,555,24,blue)
   brace([f(960)[0],72],[1153,72],blue)
   text('40%',946,43,27,blue)
  })
  text('τ ≈ 0.264',389,94,31,wine)
 })
 for(const [j,k] of crestIdx.entries()){
  const point=xy(f(k),[X(5),Y(grid[5][j]/1000)],fold)
  fade(S(select,.02+.65*j/28,.34+.65*j/28),()=>dot(point,5,gold))
 }
 fade(fold,()=>{
  seg([130,483],[1155,483],grey);seg([130,86],[130,483],grey)
  text('τ',1192,483,31);fade(S(fold,.26,.67),()=>text('z',88,92,28))
  for(const j of [0,.5,1]){text(j,88,Y(j),24,grey);seg([130,Y(j)],[1153,Y(j)],rule,1,[3,7])}
  for(let i=0;i<grid.length;i++){
   const x=X(i)
   if(i===5||x>1154)continue
   const w=S(range,.89*i/149,.89*i/149+.1)
   fade(w,()=>{for(const a of grid[i])dot([x,Y(a/1000)],3.5,blue)})
  }
  const A=t=>X(149*(t-.1)/4.9)
  for(const t of [.1,1,2,3,4,5]){
   const x=A(t)
   if(x<=1154)text(t,x,525,25,grey)
  }
  fade(1-zoom,()=>text('150',373,56,28,blue))
  fade(zoom,()=>{
   const i=A(boundary[0].tau),x=A(.25)
   seg([i,161],[i,483],wine,2.7,[6,5])
   seg([x,161],[x,483],gold,2.7,[6,5])
   text('0.168',279,127,28,wine);text('0.25',466,127,28,gold)
  })
  const a=S(q,35.91,36.49)
  fade(span(q,35.93,36.77,.18),()=>{
   const x=A(.25),b=[x,Y(.810595)]
   arrow([x,Y(.323573)],xy([x,Y(.323573)],b,a),gold,4)
   text('τ = 0.25',719,267,29,gold)
   text('300 → 1200',720,317,27,ink)
  })
  const u=S(q,36.89,37.8),p=[A(3.5),Y(.115569)]
  fade(u,()=>{
   seg([p[0],134],[p[0],483],gold,2.8,[6,5])
   ring(p,47-21*u,gold,3)
   text('τ = 3.5',p[0],94,31,gold)
   text('?',1047,229,54,wine)
  })
 })
}
const cases=[.1,.25,1.5,3.5,4]
export function selected({delay=3.5,end=300}={}){
 return traces.find(r=>r.delay===delay&&r.end===end)||traces[6]
}
export const lab={
 title:['同一段延遲，隔多久再看？','When should we look again?'],
 intro:['先保留延遲 3.5，改看後面的 180 單位。再試延遲 4。同一初始歷史，軌道和功率各自縮放。','Keep delay 3.5 and move the 180-unit window. Then try 4. All runs share one initial history. Each orbit and spectrum has its own scale.'],
 chapter:4,
 controls:[
  {key:'delay',label:['延遲 τ','Delay τ'],value:3.5,options:cases.map(v=>[v,''+v,''+v])},
  {key:'end',label:['模型時間範圍','Model time span'],value:300,options:[[300,'120 至 300','120 to 300'],[1200,'1020 至 1200','1020 to 1200']]},
  {key:'turn',label:['繪出路徑的百分比','Orbit drawn (%)'],value:100,min:5,max:100,step:5}
 ],
 readout(p){
  const r=selected(p),amp=reduced(r.amp),f=(r.bin/180).toFixed(4)
  return ['預先算好的模擬，延遲 '+r.delay+'。全段最大絕對位移 '+amp+'，主峰每單位模型時間 '+f+' 週。繪出 '+p.turn+'% 不會改變統計。','Precomputed model at delay '+r.delay+'. Maximum |z| is '+amp+' and the strongest bin is '+f+' cycles per model unit over the whole window. Revealing '+p.turn+'% leaves both statistics fixed.']
 }
}
const O=[358,291],rad=171
const loc=(p,r=rad)=>shift(O,r*p[0]/10000,-r*p[1]/10000)
const pathAt=(r,p)=>{
 const j=floor(p);return xy(r.path[j],r.path[min(900,j+1)],p-j)
}
function portrait(g,r,part=1,scale=rad,morph=1,opacity=1){
 const {curve,seg,text,halo,fade,dot}=g
 const f=u=>xy([107+1059*u/900,291-174*pathAt(r,u)[0]/10000],loc(pathAt(r,u),scale),morph)
 fade(opacity,()=>{
  const n=part*900
  const c=r.end===300?wine:blue
  curve(f,c+'8D',1.92,max(2,round(n)),n)
  curve(f,c,4,54,n,max(0,n-43))
  dot(f(0),5,grey)
  halo(f(n),8)
 })
}
function axes(g,r){
 const {text,seg}=g
 seg([102,291],[601,291],rule);seg([358,73],[358,509],rule)
 text('z',632,291,30);text('v',324,63,29)
 text('τ = '+r.delay,143,61,29,wine,192)
 text('t ∈ ['+(r.end-180)+', '+r.end+')',352,546,28,ink,510)
}
function power(g,r,u,probe=0){
 const {seg,fade,halo,text,dot,words}=g
 const x=j=>737+10.4*j,Y=p=>449-257*p/10000
 const col=r.end===300?wine:blue
 fade(u,()=>{
  seg([737,449],[1172,449],grey);seg([737,449],[737,176],grey)
  text('1',705,192,25,grey)
  for(const j of [0,18,36])text((j/180).toFixed(1),x(j),481,23,grey)
  words('週數 / 模型時間','Cycles per model unit',959,539,ink,23)
  words('相對功率','Relative power',879,129,ink,23,273)
  r.power.forEach((p,k)=>{
   const v=S(u,.5*k/42,.5+.5*k/42)
   seg([x(k),449],[x(k),Y(p*v)],k===r.bin?gold:col,k===r.bin?5:2.4)
   if(p>100)dot([x(k),Y(p*v)],2.8,col)
  })
  const idx=round(probe*41)
  fade(1-S(u,.85,1),()=>halo([x(idx),Y(r.power[idx])],5,blue))
  fade(S(u,.82,1),()=>{
   halo([x(r.bin),Y(10000)],6)
   text((r.bin/180).toFixed(4),1110,119,26,gold)
  })
 })
}
function orbit(g,q,params){
 const {seg,text,fade,words,halo,brace,ring,curve}=g
 const morph=S(q,37.95,38.9)

 const choice=params?selected(params):q<42.1?traces[6]:q<46.15?traces[7]:q<47.37?traces[8]:q<48.76?traces[4]:q<49.38?traces[6]:traces[7]
 const swap=params?1:[42.1,46.15,47.37,48.76,49.38].reduce((a,t)=>min(a,S(abs(q-t),0,.18)),1)
 const part=params?params.turn/100:q<42.1?.11+.89*rate(q,38.45,41.01):q<46.15?.02+.98*rate(q,42.1,43.61):q<47.37?.02+.98*rate(q,46.15,47.32):q<48.76?.02+.98*rate(q,47.37,48.17):q<49.38?.02+.98*rate(q,48.76,49.28):.02+.98*rate(q,49.38,49.95)
 const spectrum=params?1:S(q,47.96,48.74)
 fade(1-morph,()=>{seg([105,291],[1166,291],rule);text('t',1185,331);text('z',85,100)})
 fade(morph*swap,()=>axes(g,choice))
 const z=loc(pathAt(choice,900*part))
 fade(morph*swap*(1-spectrum),()=>{
  seg(z,[z[0],291],rule,2,[6,6]);seg(z,[358,z[1]],rule,2,[6,6])
 })
 portrait(g,choice,part,rad,morph,swap)
 if(!params){
  fade(span(q,38.95,40.09),()=>{
   const u=S(q,39.04,39.86)
   const js=[]
   for(let j=2;j<410;j++)if(choice.path[j][0]>choice.path[j-1][0]&&choice.path[j][0]>choice.path[j+1][0])js.push(j)
   const sel=js.slice(1,4)
   for(const j of sel){
    const p=loc(choice.path[j]),x=812+2.9*(choice.path[j][0]-choice.path[sel[0]][0])/10
    const b=[x,290]
    seg(p,xy(p,[x,290],u),rule,2,[5,5]);halo(xy(p,b,u),5,blue)
   }
   words('放大相鄰波峰','Successive crests magnified',953,402,ink,25,410)
  })
  fade(span(q,40.04,42.01),()=>{
   const a=S(q,40,40.97)
   words('最大絕對位移','Maximum |z|',920,185,ink,27)
   text('0.11557',920,295,55,wine)
   brace([719,387],[719+371*a,387],wine,4)
   fade(S(q,41,41.82),()=>{text('≈ 0.12',923,477,39,blue);ring([923,477],51+31*S(q,41,41.9),gold,1.8)})
  })
  fade(span(q,42.02,45.94),()=>{
   const v=S(q,42.26,43.69)
   for(const [k,a] of [.115569,.517136].entries()){
    const y=211+139*k,col=k?blue:wine
    seg([782,y],[782+a*620*(k?v:1),y],col,9)
    text(k?'1200':'300',699,y,27,col)
    fade(k?v:1,()=>text(a.toFixed(4),k?1036:889,y-42,30,col))
   }
   words('末段最大絕對位移','Window maximum |z|',919,123,ink,22)
   fade(span(q,43.89,44.93),()=>{
    text('Δt   0.01 → 0.005',943,442,30,gold)
    text('|Δ max| < 0.000014',943,498,28,gold)
   })
   fade(S(q,44.96,45.61),()=>words('其他初始歷史呢？','Other starting histories?',930,476,wine,25))
  })
  fade(span(q,45.94,47.95),()=>{
   const t=S(q,46.03,47.9)
   words('獨立縮放','Scaled separately',905,246,ink,26)
   brace([792,332],[792+283*t,332],gold)
   text('τ = 4  →  1.5',929,402,35,wine)
  })
  fade(1-swap,()=>{ring(O,25+74*(1-swap),gold,2);halo(O,8)})
 }
 fade(morph*swap,()=>{
  fade(params?1:1-span(q,39.97,45.99,.12),()=>text('max |z| = '+reduced(choice.amp),955,56,31,choice.end===300?wine:blue,458))
  power(g,choice,spectrum,rate(q,48,48.76))
 })
}


function spectrumScene(g,q){
 const {c,seg,curve,halo,fade,brace,words,text,dot,arrow}=g
 const taper=S(q,50.89,51.8),fold=S(q,51.61,52.33)
 const X=t=>121+1030*t,Y=z=>309-340*z
 const pass=rate(q,50,51.35)
 const p=i=>[X(i/599),Y(kicks[i])]
 fade(1-fold,()=>{
  fade(1-S(q,51.35,51.61),()=>{text('z',85,130,32);text('t',1168,357,29)})
  seg([105,309],[1166,309],rule)
  const active=round(599*pass)
  curve(u=>[X(u),Y(sample(kicks,599*u))],wine,2.8,599)
  halo(p(active),8)
  for(let j=0;j<3;j++){
   fade(S(taper,j*.16,.65+j*.16),()=>{
    const l=.02+j*.24,r=l+.48,col=j===1?gold:blue
    const hann=u=>sin(PI*u)**2
    curve(t=>[X(M(l,r,t)),497-368*hann(t)],col,2.3,98,1,0,[7,5])
    seg([X(l),497],[X(r),497],col,1.6)
   })
  }
  fade(taper*(1-S(q,51.35,51.61)),()=>words('重疊分段示意','Overlapping windows · sketch',606,70,ink,24))
 })
 const id=q<54.38?0:1,alpha=S(abs(q-54.38),0,.24)
 const bins=spectra[id],highest=bins.indexOf(max(...bins))
 const dx=100/65536,lo=.106,hi=.188
 const fx=f=>133+1000*(f-lo)/(hi-lo),fy=P=>435-72*(log(P/Math.max(...bins))/Math.LN10+4)
 const axis=P=>max(147,min(434,fy(P)))
 const col=id?wine:blue,peak=[fx(highest*dx),axis(bins[highest])]
 const cut=fx(.15),mask=S(q,55.37,56.4)
 fade(fold,()=>{
  seg([133,437],[1133,437],grey);seg([133,145],[133,437],grey)
  for(let i=0;i<=4;i++){
   const y=147+72*i
   seg([133,y],[1133,y],rule,1.2,[4,7])
   text(['1','0.1','0.01','10⁻³','10⁻⁴'][i],82,y,22,grey,78)
  }
  for(const t of [.11,.12,.13,.14,.15,.16,.17,.18]){
   const x=fx(t)
   seg([x,437],[x,445],grey)
   text(t.toFixed(2),x,469,24,t===.15?gold:grey)
  }
  words('相對功率','Relative power',205,72,ink,23,278)
  fade(span(q,51.91,53.13),()=>text('ω = 2π f',943,78,38,blue))
  fade(1-S(q,55.65,55.98),()=>words('每單位模型時間的週數','f · cycles per model unit',703,543,ink,23,417))
  fade(alpha,()=>{
   text('σ = '+(id?'0.08':'0.05'),465,74,28,col)
   const top=S(q,51.78,52.97)
   for(let j=70;j<=123;j++){
    const x=fx(j*dx),y=M(435,axis(bins[j]),top)
    if(j>70)seg([fx((j-1)*dx),M(435,axis(bins[j-1]),top)],[x,y],col,2.8)
    dot([x,y],3,col)
   }
   const n=round(M(70,highest,S(q,52.07,53.6)))
   halo([fx(n*dx),M(435,axis(bins[n]),top)],7)
   fade(S(q,53.07,53.66)*(1-S(q,57.78,58.09)),()=>{
    text('f ≈ '+(highest*dx).toFixed(3),687,74,30,col)
    seg(peak,[peak[0],437],gold,2.5,[6,5])
   })
  })
  fade(1-alpha,()=>{arrow([488,97],[675,97],gold,3);halo([fx(.136),146],7)})
  fade(mask,()=>{
   c.fillStyle='#8756071A';c.fillRect(cut,142,(1133-cut)*mask,295)
   seg([cut,142],[cut,437],gold,3)
   text('0.15 < f < 0.45',984,81,29,gold)
   brace([peak[0],119],[cut,119],gold)
  })
  fade(span(q,55.76,57.89),()=>{
   const x=fx(.147),d=S(q,55.85,56.92)
   seg([x,434],[x,434-195*d],grey,2.4,[6,4])
   dot([x,434-195*d],6,grey)
   words('原文 0.147','Reported 0.147',454,544,grey,23,315)
   fade(S(q,56.98,57.67),()=>words('原文擬合值 0.0078','Reported fit 0.0078',907,544,wine,23,362))
  })
  fade(S(q,57.91,58.49),()=>{
   const y=542
   text('R² > 0.99',400,y,34,wine)
   seg([312,y+29],[312+183*S(q,58.26,58.94),y+29],gold,3.4)
   words('標示為預期值，沒有計算','Expected value only',781,y,ink,25,440)
  })
 })
}
// Independent Gaussian increments for a small teaching ensemble. The expectation
// in the plot is analytic. The individual phasors never stand in for observations.
function cloud(){
 let s=540931
 const uniform=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)+.5)/4294967296
 return Array.from({length:60},()=>{
  const a=[0]
  for(let i=1;i<=180;i++)a.push(a[i-1]+sqrt(-4*.01*log(uniform()))*cos(turn*uniform()))
  return a
 })
}
const phases=cloud()
export const shape=(x,n=1)=>1/(1+(x/(n*n))**2)
function diffusion(g,q){
 const {seg,curve,halo,fade,brace,words,text,dot,arrow,ring}=g
 const spin=(q-59)*1.47,R=164
 const kick=S(q,59.93,60.21)*(1-S(q,60.21,60.93))
 const tangent=S(q,60.94,61.57),fan=S(q,61.81,62.5),toSpec=S(q,64.67,65.58)
 const phi=spin*(1-S(q,61.52,62.28))+.61*tangent
 const z=polar(O,R*(1+.25*kick),phi)
 fade(1-toSpec,()=>{
  const open=S(q,58.9,59.9)
  curve(t=>polar(O,R,turn*t),wine,3.5,164,open)
  fade(1-S(fan,.19,.5),()=>{
   const b=polar(O,R,spin)
   seg(O,b,rule,2,[5,4]);ring(b,11,grey,2.3)
   curve(t=>polar(O,R,spin+.61*t),blue,5,61,tangent)
   fade(kick,()=>arrow(b,z,wine,5))
   fade(tangent,()=>arrow(b,polar(b,96,spin+PI/2),blue,4))
   halo(z,8)
   words('假設穩定週期軌道','Assume a stable orbit',915,111,ink,25,420)
   const k=S(q,59.84,60.78),d=S(q,60.94,61.85)
   fade(k,()=>{
    seg([684,268],[1120,268],rule)
    curve(t=>[684+436*t,268-91*exp(-5*t)],wine,4,81,k)
    words('徑向擾動','Radius error',895,311,wine,23)
   })
   fade(d,()=>{
    seg([684,487],[1120,487],rule)
    seg([684,414],[684+436*d,414],blue,3.8)
    words('相位差','Phase offset',895,531,blue,23)
   })
  })
  fade(S(fan,.5,.87),()=>{
   const k=180*rate(q,61.94,64.84)
   const ph=phases.map(path=>sample(path,k)),u=k*.01
   const angle=.61
   let x=0,y=0
   for(const a of ph){
    const p=polar(O,R,angle+a)
    seg(O,p,blue+'36',1.4);dot(p,4,blue)
    x+=cos(angle+a);y+=sin(angle+a)
   }
   const F=shift(O,R*x/ph.length,-R*y/ph.length)
   const v=S(q,63.71,64.48)
   arrow(O,xy(O,F,v),gold,6);halo(xy(O,F,v),6)
   words('相位示意','Phase sample',358,533,ink,24)
   const X=t=>694+240*t,Y=a=>449-275*a
   seg([694,449],[1126,449],grey);seg([694,449],[694,143],grey)
   text('Dφ t',1148,482,27)
   fade(1-S(v,.12,.48),()=>{
    text('Var(Δφ) = 2 Dφ t',918,90,33,wine)
    text('3.6',656,174,24,wine)
    curve(t=>[X(t),Y(t/1.8)],wine,4,2,u)
    halo([X(u),Y(u/1.8)])
   })
   fade(S(v,.5,.88),()=>{
    text('exp(−Dφ t)',921,90,37,gold)
    text('1',661,174,24,gold)
    curve(t=>[X(t),Y(exp(-t))],gold,4,92,u)
    halo([X(u),Y(exp(-u))])
   })
   words('理論值','Expectation',876,524,ink,22)
  })
 })
 fade(toSpec,()=>{
  const half=S(q,65.28,66.01),third=S(q,66.67,67.55)
  const X=x=>640+35*x,Y=y=>473-324*y
  const axis=(n,col)=>{
   const fn=t=>[X(t),Y(shape(t,n))]
   curve(fn,col,3.8,363,15,-15)
   dot(fn(0),5,col)
   for(const s of [-1,1]){
    const p=fn(s*n*n)
    fade(half,()=>{seg(p,[p[0],473],col,2,[6,5]);halo(p,6,col)})
   }
  }
  seg([115,473],[1165,473],grey);seg([640,124],[640,473],rule,2,[5,5])
  text('1',76,149,25);text('½',76,311,27)
  fade(half,()=>seg([115,311],[1165,311],rule,2,[5,6]))
  axis(1,wine)
  fade(third,()=>axis(3,blue))
  const width=S(q,65.91,66.78)
  fade(width,()=>{
   brace([605,255],[605+70*width,255],wine,3)
   text('2 Dφ',350,193,30,wine)
  })
  fade(third,()=>{
   brace([325,365],[325+630*third,365],blue,3)
   text('18 Dφ',812,405,30,blue)
  })
  text('ω − n ωLC',1118,509,26)
  fade(1-S(q,67.84,68.19),()=>{
   text('n = 1',240,86,32,wine)
   fade(third,()=>text('n = 3',1039,86,32,blue))
   words('理想相位擴散','Ideal phase diffusion',638,537,grey,24,465)
  })
  const u=S(q,68.18,68.98)
  fade(u,()=>{
   words('仍待量度','To be measured',616,69,wine)
   for(const s of [-1,1])ring([640+s*315,311],17+41*u,gold,2)
   text('Δω₃ / Δω₁ = 9 ?',640,537,35,ink)
  })
 })
}
function back(g,q){
 const {fade,seg,arrow,curve,halo,ring,text,words}=g
 const u=S(q,69.47,70.8),p=landing
 fade(1-u,()=>{
  beam(g,p,q,0)
  for(const [i,a] of [0,PI/2,3.9].entries()){
   const target=polar(p,197,a)
   arrow(p,target,wine,3.7)
   text(['x','y','z'][i],...polar(p,228,a),29,wine)
  }
  curve(t=>[842+301*t,378+31*sin(12*t+q*3)+11*cos(24*t+q*1.6)],blue,2.8,93)
  text('τ + δτ',978,496,31,blue)
 })
 memory(g,u,u,u,S(q,69.47,70.83))
 fade(span(q,70.84,71.99,.34),()=>{
  const a=S(q,71.03,71.92)
  text('?',1110,377,53,wine);ring([1110,377],34+22*a,gold,2)
 })
}
// The answer starts on precisely the two prehistories at the last body pose.
export function answer(c,L,a,b,d,h){
 const g=brush(c,L)
 const u=S(a,.06,.92),first=S(b,.03,.91),second=S(d,.03,.91)
 memory(g,1,1,1,0,u,1-u+first,1-u+second,S(h,.02,.91))
 g.fade(S(u,.54,.96),()=>g.text('z = v = 0     σ = 0',640,58,32,ink))
 g.fade(first,()=>{const p=[260+640*first,198-131*(1-first)**2];g.fade(1-first,()=>g.halo(p,6,wine))})
 g.fade(second,()=>{const p=[260+640*second,406+131*(1-second)**2];g.fade(1-second,()=>g.halo(p,6,blue))})
}
// Bridge a change of coordinates by extracting a marked point and tracing the
// segment it travels. Both measurements are fixed during the short transfer.
function bridge(g,q,a,b,from,to,oldDraw,newDraw,bend=-74){
 const h=S(q,a,b),p=t=>shift(xy(from,to,t),0,bend*sin(PI*t))
 g.fade(1-S(h,.08,.51),oldDraw)
 g.fade(S(h,.5,.92),newDraw)
 const k=S(h,.01,.29)*(1-S(h,.73,.99))
 g.fade(k,()=>{
  g.curve(p,blue+'6D',2.4,68,h)
  g.trace(p,h,gold,8)
 })
}
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return orbit(g,49,s.params)
 if(q<=8.78)return source(g,q)
 if(q<9.55){
  source(g,q)
  g.fade(S(q,8.98,9.52),()=>forces(g,q));return
 }
 if(q<=12.82)return forces(g,q)
 if(q<13.56){
  forces(g,q)
  g.fade(S(q,13.22,13.56),()=>phaseWave(g,q));return
 }
 if(q<=17.04)return phaseWave(g,q)
 if(q<17.6){
  phaseWave(g,q)
  g.fade(S(q,17.09,17.59),()=>linear(g,q));return
 }
 if(q<=23.79)return linear(g,q)
 if(q<24.24)return bridge(g,q,23.79,24.24,polar([409,300],187,boundary[1].a),[431,178],()=>linear(g,q),()=>historyStep(g,q))
 if(q<=31.75)return historyStep(g,q)
 if(q<32.29)return bridge(g,q,31.75,32.29,[1169,100],[130,306],()=>historyStep(g,q),()=>scan(g,q),32)
 if(q<=37.78)return scan(g,q)
 if(q<38.23)return bridge(g,q,37.78,38.23,[840,449],[220,306],()=>scan(g,q),()=>orbit(g,q),-93)
 if(q<=49.78)return orbit(g,q)
 if(q<50.25)return bridge(g,q,49.78,50.25,[987,178],[121,309-kicks[0]*340],()=>orbit(g,q),()=>spectrumScene(g,q))
 if(q<=58.78)return spectrumScene(g,q)
 if(q<59.33)return bridge(g,q,58.78,59.33,[515,147],shift(O,164),()=>spectrumScene(g,q),()=>diffusion(g,q),65)
 if(q<=68.77)return diffusion(g,q)
 if(q<69.31)return bridge(g,q,68.77,69.31,[640,149],landing,()=>diffusion(g,q),()=>back(g,q),0)
 back(g,q)
}
