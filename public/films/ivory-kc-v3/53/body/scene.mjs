// Person 1 is the KC landing. Keep node identity through every coordinate change.
// q is the narration cue coordinate. It is not a time in the causal model.
import {clamp,ids,links,local,baseline,model,inspect,defaults,offsets,A,B,C,own,extra,off,all,ways,whole,total} from './data.mjs'
export const nativePalette=true
const {sin,cos,PI,min,max,abs,floor}=Math
const wine='#7A1E3A',teal='#086C70',gold='#875607',ink='#231F23',quiet='#625055',paper='#FBF6E9',grid='#BBAFA1',plum='#514287'
const mix=(a,b,u)=>a+(b-a)*u, pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const plus=([x,y],dx,dy)=>[x+dx,y+dy]
const ease=(q,a,b)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
const span=(q,a,b,c,d)=>ease(q,a,b)*(1-ease(q,c,d))
const fmt=(x,n=2)=>x.toFixed(n).replace('-','−')
const sign=(x,n=2)=>(x>0?'+':'')+fmt(x,n)
const comma=x=>String(x).replace(/\B(?=(\d{3})+(?!\d))/g,',')
const tau=2*PI
const polar=(p,r,a)=>plus(p,r*cos(a),r*sin(a))
const group=i=>floor(i/6)
const same=(i,j)=>group(i)===group(j)
const polarNet=(k,step,r,y)=>ids.map(i=>polar([k+step*group(i),y],r,PI+i*PI/3))
const map=(a,b,t)=>ids.map(i=>pair(a[i],b[i],t))
const dots=(f)=>ids.map(f)
// Magnify a single neighborhood without changing node indices.
const focal=(j,x,y,r)=>ids.map(i=>{
 if(i===j)return [x,y]
 const k=local[j].indexOf(i)
 if(k<0)return polar([x,y],r*.585,PI*i/9)
 return polar([x,y],r,(j===0?-.75:1)*PI+k*tau/local[j].length)
})
export const landing=[640,291]
const start=focal(0,...landing,244),left=focal(0,329,308,210)
const prior=polarNet(237,403,141,302),bridge=focal(6,335,304,202)
const mini=polarNet(122,166,59,267).map(([x,y],i)=>[x,300+(y-267)*1.54+(group(i)===1?45:-25)])
const ribbon=ids.map(i=>[96+64*i,305])
const localOnly=(j,i)=>i===j||local[j].includes(i)
const part=ids.map(i=>A.groups[A.z[i]].indexOf(i))
const rank=m=>ids.map(i=>m.groups[m.z[i]].indexOf(i))
// One horizontal position per member, vertical position by outcome.
const places=m=>{const k=rank(m);return ids.map(i=>[m.z[i]?167+k[i]*90:790+(k[i]%6)*62,115+(16-m.Y[i])*46])}
const groups=places(A)
// Collapse the right group into six pairs of neighbouring columns, not duplicate x values.
for(let i=0;i<groups.length;i++)if(!A.z[i])groups[i][0]=751+39*part[i]
const column=ids.map(i=>[109+62.2*i,330])
const counting=ids.map(i=>[130+77*(i%6),132+163*group(i)])

const bip=ids.map(i=>i<6?[145+198*i,160]:[112+96*(i-6),462])
function pen(c,lang){
 c.lineCap='round';c.lineJoin='round'
 function fade(v,f){
   if(v<=.00001)return
   const a=c.globalAlpha;c.globalAlpha*=clamp(v);f();c.globalAlpha=a
 }
 function txt(s,x,y,n=29,col=ink,w=485){
   c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
   c.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
   c.fillText(String(s),x,y,w)
 }
 function name(z,e,x,y,n=26,col=ink,w=360){
   if(lang!=='en')txt(z,x,y-(lang==='both'?.64*n:0),n,col,w)
   if(lang!=='zh')txt(e,x,y+(lang==='both'?.64*n:0),n,col,w)
 }
 function line(a,b,color,width=2,dash=[]){
   c.lineWidth=width;c.strokeStyle=color
   if(dash.length)c.setLineDash(dash)
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
   if(dash.length)c.setLineDash([])
 }
 function arc(p,r,color,width=2,f=1,b=-PI/2){
   if(r<=0||f<=0)return
   c.beginPath()
   if(f>=1)c.arc(...p,r,0,tau)
   else c.arc(...p,r,b,b+tau*f)
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function dot(p,r,color){if(r>0){c.beginPath();c.arc(...p,r,0,tau);c.fillStyle=color;c.fill()}}
 function glow(p,col,r=7){
    dot(p,2.9*r,col+'15');dot(p,1.85*r,col+'2F');dot(p,r+2,paper);dot(p,r,col)
 }
 function tip(a,b,color,w=3,n=11,dash=[]){
   line(a,b,color,w,dash)
   const d=Math.atan2(a[1]-b[1],a[0]-b[0])
   if(Math.hypot(a[1]-b[1],a[0]-b[0])<n)return
   for(const u of [-.56,.56])line(b,polar(b,n,d+u),color,w)
 }
 function bracket(p,q,col,w=2.6,h=9){
   const a=abs(p[0]-q[0])>abs(p[1]-q[1])
   line(p,q,col,w)
   for(const u of [p,q])line(plus(u,a?0:-h,a?-h:0),plus(u,a?0:h,a?h:0),col,w)
 }
 function spark(a,b,u,col=gold,r=6,arch=0){
   if(u<=0||u>=1)return
   const f=t=>plus(pair(a,b,t),0,arch*sin(t*PI))
   fade(min(1,10*u,10*(1-u)),()=>{
     for(let k=8;k>0;k--)line(f(max(0,u-k*.018)),f(max(0,u-(k-1)*.018)),col+'77',r*(1-k/9))
     glow(f(u),col,r)
   })
 }
 function member(p,on,r=16,ex=0,focus=false){
   if(focus)dot(p,r+15,gold+'1D')
   if(ex>0)arc(p,r+9,teal,4,ex)
   dot(p,r+1,paper);arc(p,r,on?wine:teal,3.3)
   if(on)dot(p,r-3.2,wine)
   if(focus)arc(p,r+17,gold,2.4)
 }
 function pulse(p,u,col=gold,r=18){
   if(u>0&&u<1)fade(sin(PI*u),()=>arc(p,r+u*44,col,3.2*(1-u)+1))
 }
 function cross(p,r,col=quiet){for(const h of [1,-1])line(plus(p,-r,h*r),plus(p,r,-r*h),col,3.5)}
 return {fade,txt,name,line,arc,dot,glow,tip,bracket,spark,member,pulse,cross}
}
// Numbered people are glyphs only when a specific identity matters.
function network(g,P,M,opt={}){
 const {fade,line,member,glow,spark,pulse}=g
 const {r=17,sparse=0,focus=-1,edges=1,highlight=-1,wave=0,meter=0,bold=0,alpha=()=>1,
        cut=0,stamp=null,light=0,show=1,ring=0}=opt
 for(const [a,b] of links){
  const near=a===focus||b===focus,f=near?1:1-sparse
  const main=a===2&&b===6
  const actual=near&&M.z[a===focus?b:a]===1
  const accent=actual||(!same(a,b)&&light>0)
  const c=main&&bold?gold:accent?teal:quiet
  const opacity=(near?.55+.38*Number(actual):!same(a,b)?.42+.57*light:.32)*edges*f*min(alpha(a),alpha(b))
  fade(opacity,()=>{
    const w=main?3+bold*6:near?3.7:!same(a,b)?3:2.25
    if(main&&cut>0){
      line(P[a],pair(P[a],P[b],.5-.44*cut),c,w)
      line(P[b],pair(P[b],P[a],.5-.44*cut),c,w)
      line(P[a],P[b],c+'70',2.6,[7,10])
    }else line(P[a],P[b],c,w)
  })
  if(wave>0&&actual){
    const source=focus===a?b:a
    fade(edges*f*alpha(source),()=>spark(P[source],P[focus],wave,gold,7))
  }
 }
 for(const i of ids){
   const selected=i===highlight
   const shade=focus>=0&&!localOnly(focus,i)?1-sparse:1
   fade(shade*alpha(i),()=>{
     const size=typeof r==='number'?r:r(i)
     member(P[i],M.z[i],size,M.E[i]*meter,selected)
     if(stamp&&stamp(i))stamp(i)(P[i])
     if(i===focus&&ring>0)glow(P[i],gold,ring)
   })
 }
}
function pin(g,p,q,m,n=0,active=1){
 const c=m.z[n]?paper:ink
 g.fade(active,()=>g.txt(n+1,...p,n===0?30:25,c,55))
}
function carousel(g,q){
 const {fade,txt,name,line,arc,member,spark,pulse,glow,bracket}=g
 const zoom=ease(q,2.56,3.63),straight=span(q,4.78,5.56,6.88,7.82)
 const select=ease(q,6.87,7.84)
 const P=map(map(map(start,prior,zoom),ribbon,straight),left,select)
 const sparse=1-zoom+select
 const show=i=>i===0?1:localOnly(0,i)?ease(q,.1+.07*i,.45+.088*i):1
 const size=i=>mix(17-2*straight,i===0?44:27,sparse)
 const level=span(q,3.06,3.61,4.16,4.55)
 const custom=q>5.12&&q<6.26
 const trial=t=>ids.map(i=>+(t>>i&1))
 const tick=ease(q,5.22,6.12)
 const m=custom?model(trial(floor(8*tick)*19973)):A
 network(g,P,m,{r:size,sparse,focus:0,highlight:0,edges:1-straight,light:level,
     alpha:show,wave:ease(q,.93,1.87),meter:0})
 fade(1-ease(q,4.76,5.06),()=>pin(g,P[0],q,A,0,ease(q,.08,.49)*(1-ease(q,2.61,3.08))))
 if(q<3){
    for(const j of [1,4])pulse(P[j],ease(q,.62+.074*j,1.63+.07*j),wine,30)
    fade(span(q,1.32,1.65,2.49,2.88),()=>arc(P[0],72,teal,6,.5*ease(q,1.31,2.23)))
    fade(span(q,1.96,2.27,2.51,2.79),()=>txt('?',640,438,58,wine))
 }
 fade(span(q,3.14,3.54,3.91,4.18),()=>{
   for(let j=0;j<3;j++)arc([237+403*j,302],192,teal+'8A',2.6,ease(q,3.16+.1*j,3.77+.05*j))
   txt('3 × 6 = 18',640,62,31,teal)
 })
 fade(span(q,4.12,4.39,4.73,4.97),()=>{
   member([336,76],1);name('已獲工具','Received',460,76,25,wine,187)
   member([754,76],0);name('未獲工具','No tool',879,76,25,teal,175)
 })
 fade(span(q,5.15,5.45,6.8,7.03),()=>{
   const v=ease(q,5.59,5.98)
   for(let i=0;i<18;i++){
     const n=P[i],a=m.z[i]
     line(plus(n,0,-97),plus(n,0,97),grid,1.9)
     member(plus(n,0,a?-97:97),a,11)
   }
   fade(1-ease(q,6.09,6.4),()=>{
    txt('2¹⁸',455,83,43,wine)
    fade(v,()=>txt('= 262,144',677,83,43,ink))
   })
   fade(ease(q,6.39,6.69),()=>name('一次分派','One assignment',640,99,28,wine))
   const u=ease(q,6.23,6.9)
   bracket([83,467],[83+1105*u,467],gold)
   fade(u,()=>txt('Y₁(z₁, … , z₁₈)',640,535,39,ink))
 })
 fade(span(q,7,7.33,7.72,7.99),()=>name('只保留一號與鄰居','Unit 1 and neighbors',919,208,28,teal,418))
}
function wheel(g,M,P,spread,signal=0){
 const h=P[0]
 for(let i=0;i<4;i++){
   const j=local[0][i]
   const base=-PI+i*PI/2
   g.arc(h,77,grid,8,.225*spread,base+.079)
   if(M.z[j]){
      g.arc(h,77,teal,8,.225*spread,base+.079)
      g.spark(P[j],polar(h,77,base+PI/4),signal,teal,6)
   }
 }
}
function stars(g,q,M,P,power=1,drive=0,flash=1){
 const {fade,txt,arc,line,spark,pulse}=g
 network(g,P,M,{sparse:power,focus:0,highlight:0,r:i=>mix(15,i===0?44:27,power)})
 fade(power,()=>{
   pin(g,P[0],q,M)
   wheel(g,M,P,power,drive)
   if(flash<1)pulse(P[0],flash,gold,61)
 })
}
const handoff=q=>span(q,16.38,16.81,17.99,18.61)
function individual(g,q){
 const {fade,txt,name,line,arc,spark,glow,bracket,pulse,tip}=g
 const policy=ease(q,16,16.65)
 const M=q<12.49?A:q<14.18?own:q<14.58?A:q<16.35?extra:off
 const P=map(left,column,policy)
 const drift=q<10?ease(q,7.88,8.68):q<14?ease(q,11.08,11.71):ease(q,14.59,15.13)
 const glowTime=q<14?ease(q,12.45,13.12):ease(q,14.13,14.55)
 if(q<16.65)stars(g,q,M,map(P,dots((i)=>[column[i][0],mix(330,384,handoff(q))-7*(baseline[i]-10)*handoff(q)]),policy),1-policy,drift,glowTime)
 if(q>14.18&&q<15.46)pulse(P[2],ease(q,14.46,15.26),teal,27)
 fade(span(q,7.88,8.24,15.9,16.19),()=>{
   txt('E₁ = '+M.hits[0]+' / 4',332,552,36,teal)
 })
 fade(span(q,8.01,8.39,8.86,9.19),()=>{
   bracket([748,317],[1116,317],quiet,2.6,12)
   const u=ease(q,8.18,8.85)
   for(let i=0;i<4;i++)line([840+92*i,307],[840+92*i,327],quiet,2.2)
   line([748,317],[748+184*u,317],teal,9)
   glow([748+184*u,317],gold,7);txt('2 / 4 = 0.50',932,220,45,teal)
 })
 const X=y=>655+93*(y-10)
 const x0=X(10)
 fade(span(q,9.2,9.53,15.95,16.24),()=>{
   const bar=y=>[X(y),366]
   line(bar(10),bar(15),grid,3)
   for(let i=0;i<=5;i++){
      const x=X(i+10)
      line([x,355],[x,377],quiet,2.3);txt(i+10,x,410,25,quiet,72)
   }
   fade(1-ease(q,9.85,10.22),()=>{
    name('基線','Baseline',902,185,29,quiet)
    for(const [i,b] of baseline.entries()){
     const t=ease(q,9.14+i*.02,9.62+i*.02)
     line([1055,110+9*i],[1055+X(b)-x0,110+9*i],teal,2.3)
     g.dot([1055+mix(x0,X(b),t)-x0,110+9*i],3.8,wine)
    }
   })
   const s=1.5*ease(q,11.04,11.84)+.75*ease(q,14.84,15.61)
   const d=2*span(q,12.49,13.13,14.08,14.48)
   line(bar(10),bar(10+s),teal,9)
   if(d>0)line(bar(10+s),bar(10+s+d),wine,9)
   const b=X(10+s+d)
   glow([b,366],gold,8)
   line([b,313],[b,351],gold,2.5,[5,6])
   // Binary switches jump. Carry the colored lengths across the page but show scores only at a complete assignment.
   const label=1-span(q,10.96,11.04,11.84,11.95)-span(q,12.37,12.49,13.13,13.28)-span(q,13.96,14.07,14.48,14.57)-span(q,14.57,14.66,15.61,15.76)
   fade(label,()=>txt(fmt(q<11.04?baseline[0]:M.Y[0]),b,276,37,ink,155))
   fade(ease(q,10.01,10.33),()=>{
     txt('10',697,106,36,ink)
     fade(ease(q,10.12,10.55),()=>txt('+ 2 × '+M.z[0],836,106,33,wine))
     fade(ease(q,11.02,11.39),()=>txt('+ 3 × '+fmt(M.E[0]),1050,106,33,teal))
   })
   fade(span(q,10.24,10.57,10.81,11.08),()=>name('本人','Own switch',912,521,28,wine))
   fade(span(q,11.28,11.63,12.06,12.32),()=>name('鄰居','Neighbors',912,521,28,teal))
   fade(span(q,12.55,13.1,13.99,14.19),()=>{
     bracket([X(11.5),465],[b,465],wine)
     txt('+2',X(12.5),520,39,wine)
   })
   fade(ease(q,14.7,15.14),()=>{
     bracket([X(11.5),465],[b,465],teal)
     txt('3 × 0.25 = 0.75',916,521,37,teal)
   })
   fade(span(q,10.18,10.35,10.76,11.12),()=>spark([329,251],[835,106],ease(q,10.19,10.95),wine,7,-64))
   fade(span(q,11.05,11.25,11.68,12),()=>spark([400,275],[1005,106],ease(q,11.05,11.84),teal,6,-58))
 })
}
function universal(g,q){
 const {fade,txt,name,line,bracket,pulse,spark,glow,member}=g
 const open=ease(q,18,18.86)
 const a=ease(q,16.97,17.32),b=ease(q,17.28,17.85)
 const z0=384,z1=z0-64*a,z2=z1-96*b
 const h=span(q,16.38,16.81,17.99,18.61)
 const at=i=>[column[i][0],mix(330,z2,h)-7*(baseline[i]-10)*h]
 const P=map(dots(at),groups,open)
 const m=q<16.89?off:q<18.19?all:A
 if(q>=16.65&&open<1)network(g,P,m,{r:mix(15,11,open),edges:1-ease(q,16.65,16.8),highlight:q<16.8?0:-1})
 fade(h,()=>{
   for(const i of ids){
      const x=column[i][0],v=-7*(baseline[i]-10)
      line([x,z0+v],[x,z1+v],wine,5)
      if(b>0)line([x,z1+v],[x,z2+v],teal,5)
      if(q>=16.89)pulse(P[i],ease(q,16.88,17.23),wine,13)
   }
   fade(1-ease(q,16.87,17.18),()=>name('無人獲工具','No recipients',640,189,30,teal))
   fade(ease(q,17,17.31),()=>{
     txt('+2',449,110,40,wine);fade(b,()=>txt('+3',608,110,40,teal))
     fade(ease(q,17.58,17.89),()=>txt('= 5',777,110,40,ink))
     bracket([1210,z0],[1210,z2],gold)
     name('全員相對無人','Everyone versus nobody',640,502,28,ink)
   })
 })
 fade(span(q,18.61,18.83,19.65,19.97),()=>{
   name('獲工具','Recipients',389,86,26,wine,345)
   name('未獲工具','Others',956,86,26,teal,345)
   txt('6',389,172,34,wine);txt('12',956,172,34,teal)
 })
}
// The difference of means is the length moved to the signed summation line.
function measure(g,q){
 const {fade,txt,name,line,bracket,tip,spark,glow,arc}=g
 const focus=ease(q,19.84,20.43),leave=ease(q,23.77,24.42)
 const snap=ease(q,19.02,19.76)
 const av=v=>115+(16-A.fields[v].y)*46
 const switchOver=q>=24.55,m=switchOver?B:A
 const ruler=x=>425+200*x
 const P=dots(i=>{
   const p=groups[i],v=A.z[i]
   const f=pair(p,[p[0],av(v)],snap)
   return pair(pair(f,[ruler(v*A.gap),342],focus),prior[i],leave)
 })
 const o=1-focus+leave
 fade(span(q,18.72,18.97,19.72,19.94),()=>{
   const y=n=>115+(16-n)*46
   line([102,y(15)],[102,y(9)],quiet,2.5)
   txt('Y',102,111,26,quiet)
   for(let n=10;n<=14;n+=2){line([94,y(n)],[112,y(n)],quiet,2.5);txt(n,65,y(n),24,quiet)}
 })
 if(q>=18.86)fade(o,()=>network(g,P,m,{r:11+6*leave,edges:leave,meter:leave,light:.5*leave}))
 fade(span(q,18.95,19.18,19.8,20.31),()=>{
   for(const i of ids)line(groups[i],P[i],(A.z[i]?wine:teal)+'6D',2.7)
   for(const v of [0,1]){
      const x=v?128:718,col=v?wine:teal
      line([x,av(v)],[x+482*snap,av(v)],col,3)
      fade(snap,()=>txt(fmt(A.fields[v].y),x+240,437,34,col))
   }
   bracket([667,av(1)],[667,mix(av(1),av(0),snap)],gold,3.3)
   fade(snap,()=>txt('Δ = '+fmt(A.gap),643,530,38,gold))
 })
 fade(span(q,19.97,20.24,23.72,24.07),()=>{
    const a=ruler(0),b=ruler(2),c=ruler(2+A.gamma*A.delta),d=ruler(A.gap)
    const x=mix(a,b,ease(q,20.04,20.88))
    const y=mix(b,c,ease(q,22.02,22.84))
    const z=mix(c,d,ease(q,23.08,23.67))
    line([a-28,342],[b+28,342],grid,2.4)
    for(const i of [0,1,2]){
      line([ruler(i),332],[ruler(i),353],quiet,2.3)
      txt(i,ruler(i),385,26,quiet)
    }
    tip([a,283],[x,283],wine,6,16)
    glow([x,283],wine,6);txt('+2',625,235,36,wine)
    fade(span(q,20.96,21.33,21.96,22.24),()=>{
     for(const v of [0,1]){
       const x=v?247:1033,col=v?wine:teal
       const r=ease(q,21+.12*(1-v),21.63+.11*(1-v))
       name(v?'獲工具':'未獲工具',v?'Recipients':'Others',x,93,25,col)
       arc([x,276],103,grid,3);arc([x,276],103,col,10,A.fields[v].e*r)
       txt(fmt(A.fields[v].e,3),x,276,35,col)
     }
    })
    fade(ease(q,21.92,22.21),()=>{
      line([b,284],[b,466],grid,2.3,[5,5])
      tip([b,469],[y,469],teal,6,14);glow([y,469],teal,6)
      txt('3 × ΔE ≈ −0.913',700,535,32,teal)
    })
    fade(ease(q,23.04,23.45),()=>{
      line([c,469],[c,342],grid,2.6,[5,5])
      line([c,342],[z,342],gold,8);glow([z,342],gold,6)
      const f=ease(q,23.12,23.53)
      for(const p of [[c,342],[z,342]])line(p,pair(p,[223+(p[0]-c)*21,202],f),gold+'88',1.6,[5,6])
      line([223,202],[223+(z-c)*21,202],gold,4.7)
      txt('+0.032',292,146,28,gold)
      txt('×21',291,249,24,quiet)
      txt('Δ ≈ 1.12',668,104,43,gold)
    })
 })
 if(q>=24.05){
   const before=A.groups[1].filter(i=>!B.z[i]),after=B.groups[1].filter(i=>!A.z[i])
   for(const [j,i] of before.entries()){
     spark(P[i],P[after[j]],ease(q,24.22,24.88),wine,8,-152+19*j)
     if(q>=24.55)g.pulse(P[after[j]],ease(q,24.55,25.07),wine,19)
   }
 }
 fade(span(q,24.17,24.48,25.74,25.98),()=>{
   const x=n=>324+n*134
   const y=529
   const old=span(q,24.03,24.24,25.59,25.88)
   fade(old,()=>line([x(0),y],[x(5),y],grid,2))
   for(const n of [0,2,5]){
     line([x(n),y-11],[x(n),y+11],ink,2.3)
     txt(n,x(n),568,26,quiet)
   }
   const u=ease(q,24.68,25.49)
   const end=x(mix(A.gap,B.gap,u))
   line([x(0),y],[end,y],gold,6)
   glow([end,y],gold,7)
   fade(1-ease(q,24.39,24.62),()=>txt('Δ ≈ 1.12',635,66,37,gold))
   fade(ease(q,24.95,25.41),()=>txt('Δ ≈ 4.73',635,66,37,gold))
 })
}
function gapLink(g,q,P,t=1){
 const {fade,txt,name,line,member,bracket,spark,glow,pulse,arc,tip,cross}=g
 const cut=span(q,28.13,28.85,33.67,34.32)
 const w=span(q,47.56,48.4,51.05,52.89)
 const i=6,focus=P[i],source=P[2]
 const alpha=1-t
 const trace=q<27?ease(q,26.33,26.99):q<29?ease(q,27.57,28.57):
   q<32?ease(q,29.91,30.75):q<46?ease(q,33.29,34.23):ease(q,47.18,47.91)
 network(g,P,B,{r:j=>mix(17,j===6?37:25,t),sparse:t,focus:t?6:-1,light:.5*(1-t),
   highlight:t?6:-1,meter:alpha,cut,wave:trace,bold:w})
 fade(t,()=>{
   txt('7',...focus,31,ink,48);txt('3',...source,26,paper,45)
   const mid=pair(source,focus,.5)
   if(q<46){
    fade(cut,()=>cross(mid,12,wine))
    fade(span(q,27.06,27.38,30.87,31.19),()=>{
      const n=q<28.71?5:4
      const v=n===5
      txt(v?'1 / 5 = 0.20':'0 / 4 = 0',897,177,45,v?teal:wine)
      const s=ease(q,27.12,27.78)
      for(let j=0;j<n;j++){
        const x=897+(j-(n-1)*.5)*70
        const p=[x,268]
        fade(ease(s,j*.13,j*.13+.34),()=>member(p,v&&j===0,17))
        if(v)spark(P[local[6][j]],p,ease(q,27.05+j*.067,27.57+j*.07),j===0?wine:quiet,5,-70)
      }
      fade(ease(q,28.07,28.44),()=>name('紀錄圖','Recorded graph',897,77,26,wine))
      fade(ease(q,29.56,30.11),()=>{
       name('實際互動','Underlying contact',897,379,26,teal)
       txt('3 × 0.20 = 0.60',891,471,36,teal)
       bracket([734,515],[734+314*ease(q,30.04,30.8),515],gold)
      })
    })
    fade(span(q,31.19,31.39,31.88,32.12),()=>{
      const y=331,on=ease(q,31.18,31.75)
      tip([658,y],[1157,y],quiet,2.8)
      line([783,y-26],[783,y+26],wine,4)
      name('介入','Rollout',780,409,26,wine,215)
      const x=853+232*on
      bracket([x,y-75],[x,y+10],teal)
      name('新增連線','New link',x,192,25,teal)
    })
    fade(span(q,32.09,32.37,32.91,33.14),()=>{
      const reveal=ease(q,32.14,32.74)
      for(let j=0;j<3;j++)for(let k=0;k<2;k++){
        const x=756+j*105,y=216+k*107
        line([x-27,y],[x+27,y],grid,6)
        member([x,y],j===0&&k===0,14)
      }
      line([681,405],[1039,405],quiet,2.5)
      line([681,405],[681,139],quiet,2.5)
      line([1039,405],[1039,139],quiet,2.5)
      line([681,139],[1039,139],quiet,2.5)
      const f=[1157,301]
      member(f,0,16)
      spark([754,216],f,reveal,teal,8,-96)
      name('同一大樓','Same building',859,501,27,quiet)
    })
    fade(span(q,33.11,33.36,33.89,34.22),()=>{
      txt('?',902,280,72,wine)
      line([882,349],[882+65*ease(q,33.2,33.87),349],gold,5)
    })
   }else{
    const r=span(q,47.69,48.19,51.74,52.31)
    fade(r,()=>{
     txt('×2',mid[0],mid[1]-58,29,gold,110)
     for(let j=0;j<6;j++){
       const x=724+71*j
       const v=ease(q,47.73+j*.08,48.36+j*.088)
       line([x,155],[x,155-60*v],j<2?wine:teal,23)
       spark(P[local[6][max(j-1,0)]],[x,124],v,j<2?gold:teal,6,-52)
     }
     fade(ease(q,48.3,48.79),()=>txt('2 + 1 + 1 + 1 + 1 = 6',900,224,33,ink))
     fade(ease(q,49.02,49.53),()=>txt('2 / 6 = 1 / 3',900,324,42,teal))
     fade(ease(q,49.84,50.13),()=>{
       const u=ease(q,50.16,50.81),x=691+306*(.6+.4*u)
       line([691,466],[997,466],grid,3)
       line([691,466],[x,466],teal,8)
       line([875,446],[875,485],wine,3)
       glow([x,466],gold,7)
       txt('0.60',875,527,29,wine);fade(u,()=>txt('1.00',998,407,29,teal))
     })
    })
    fade(span(q,51.2,51.55,51.77,52.14),()=>txt('?',227,448,49,gold))
    fade(span(q,52.08,52.39,52.88,53.18),()=>{
      for(let j=0;j<3;j++){
        const y=161+136*j
        line([726,y],[927,y],j===1?wine:teal,2.7+j*2,j===1?[8,9]:[])
        member([726,y],1,15);member([927,y],0,15)
        spark([726,y],[927,y],ease(q,52.08+.08*j,52.59+.11*j),gold,6)
      }
      name('待檢驗','To test',1119,299,25,wine,185)
    })
   }
 })
}
const eligible=ids.filter(i=>!localOnly(0,i))
const ballot=(chosen,n)=>model(ids.map(i=>+(i===0?chosen:eligible.slice(0,n).includes(i))))
const yes=ballot(1,5),no=ballot(0,6)
const cluster=g=>model(ids.map(i=>+(group(i)===g)))
const odd=cluster(1),end=cluster(2)
function design(g,q){
 const {fade,txt,name,line,arc,member,bracket,glow,pulse,cross,spark,tip}=g
 const arrive=ease(q,34.33,35.11),separate=ease(q,44.92,45.72)
 const P=map(map(bridge,counting,arrive),bip,separate)
 const m=q<35.08?B:q<36.54?no:q<37.22?yes:q<37.5?B:q<37.76?A:q<38.02?odd:q<40.14?yes:
   q<41.08?no:q<41.36?odd:q<41.62?end:q<43.95?B:q<44.87?yes:odd
 if(q<35.11)gapLink(g,q,P,1-arrive)
 if(q>=35.11&&q<45.72)fade(1-ease(q,45.11,45.59),()=>network(g,P,m,{r:20-4*separate,edges:.12*(1-separate),focus:0,highlight:0}))
 fade(arrive*(1-separate),()=>{
   fade(span(q,34.99,35.24,44.84,45.32),()=>txt('1',...P[0],24,m.z[0]?paper:ink))
   const exclude=span(q,35.19,35.62,37.03,37.32)+span(q,38.01,38.47,40.96,41.2)
   fade(exclude,()=>{
     for(let i of local[0]){
       cross(P[i],13,wine)
       spark(P[0],P[i],ease(q,35.23,35.79),teal,5,-35)
     }
   })
   for(const j of [0,1,2]){
     const x=76,y=132+163*j
     bracket([x,y-36],[x,y+36],grid)
     const active=m.groups[1].every(i=>group(i)===j)
     if(active)line([x+14,y+49],[558,y+49],gold,3.7)
   }
   fade(span(q,34.71,35.07,37.05,37.34),()=>{
     name('零暴露','Zero exposure',913,101,28,teal)
     txt('E₁ = 0',913,205,40,teal)
     for(let j=0;j<2;j++){
       const a=[768+290*j,368],col=j?wine:teal
       const b=ease(q,35.65+j*.47,36.11+j*.48)
       fade(b,()=>{
        line([913,266],a,grid,2.6,[6,7])
        member(a,j,31,0,m.z[0]===j)
        txt('z₁ = '+j,a[0],482,34,col)
       })
       spark(P[0],a,b,col,6,-82)
     }
   })
   fade(span(q,37.28,37.6,40.88,41.14),()=>{
     const hit=q<40.15,t=hit?1:0
     const numerator=ways[t][0],denom=total
     txt('C(18, 6) = 18,564',920,97,37,ink)
     fade(ease(q,38.05,38.56),()=>{
       txt('C(13, '+(6-t)+') = '+comma(numerator),920,195,34,wine)
       for(let i=0;i<13;i++){
        const x=657+i*43,on=i<6-t
        const a=[x,281],u=ease(q,38.12+i*.019,38.65+i*.019)
        spark(P[eligible[i]],a,u,on?wine:teal,5,-56)
        fade(u,()=>member(a,on,11))
       }
       if(q>=40.15)pulse([872,281],ease(q,40.15,40.73),wine,15)
     })
     fade(ease(q,39.0,39.33),()=>{
       const x=665,y=397,v=516*numerator/denom
       line([x,y],[x+516,y],grid,5)
       const u=hit?ease(q,39.03,39.77):1
       line([x,y],[x+v*u,y],wine,10)
       glow([x+v*u,y],gold,6)
       txt(comma(numerator)+' / 18,564 ≈ '+fmt(100*numerator/denom,1)+'%',916,491,32,wine,560)
     })
   })
   fade(span(q,41.12,41.47,44.78,45.12),()=>{
    const cluster=q<43.95, counts=cluster?whole:ways
    const x=j=>715+106*j
    const rows=[350,207]
    fade(1-ease(q,43.74,43.99),()=>name('整組分派 · 3 種','Whole group · 3 draws',930,64,24,teal))
    fade(ease(q,44.02,44.3),()=>name('任選六人 · 18,564 種','Any six · 18,564 draws',930,64,24,teal))
    for(const i of [0,1]){
      const col=i?wine:teal
      txt('z₁ = '+i,607,rows[i],25,col,90)
      line([667,rows[i]],[1189,rows[i]],grid,1.75,[6,7])
      for(let j=0;j<5;j++){
        const n=counts[i][j],y=rows[i],p=[x(j),y],v=cluster?35:46
        const u=ease(q,41.08+.09*j,41.51+.095*j)
        const size=cluster?v*Math.sqrt(n/2)*u:v*Math.sqrt(n/5148)*ease(q,43.95,44.41)
        if(n===0)cross(p,8,grid)
        else{
          g.dot(p,size,col+'32')
          arc(p,size,col,2.8)
          if(size<6)g.dot(p,2.3,col)
          fade(u,()=>txt(comma(n),x(j),y+65,22,col,86))
        }
        if(!i)txt(j,x(j),492,25,ink)
      }
    }
    name('獲工具的鄰居人數','Treated neighbor count',920,550,24,ink,514)
    const t=span(q,41.84,42.31,43.68,43.95),p=[715,207]
    fade(t,()=>{
      arc(p,33,wine,3.5);cross(p,13,wine)
      const u=ease(q,42.02,42.72)
      spark(P[0],[1139,207],u,wine,6,80)
      bracket([674,207],[674,350],gold)
      fade(ease(q,43.06,43.44),()=>txt('0',715,144,28,wine))
    })
    fade(ease(q,44.23,44.49),()=>{
      arc([1139,207],15+14*ease(q,44.22,44.81),gold,2.9)
      txt('13 / 18,564',1139,132,24,gold,176)
    })
   })
 })
}
const dealers=[[0,1],[1,3],[0,1,2],[3,4],[0,1,2,5],[2,3],[2,3,4],[0,4],[1,5],[2,4,5],[3,4,5],[4,5]]
function market(g,q){
 const {fade,txt,name,line,spark,member,arc,glow}=g
 const enter=ease(q,45.03,45.72),exit=ease(q,46.73,47.39)
 const P=map(map(counting,bip,ease(q,44.92,45.72)),bridge,exit)
 const focus=2
 fade(enter*(1-exit),()=>{
   for(const [k,S] of dealers.entries())for(const i of S){
    const active=k===focus
    line(P[i],P[6+k],active?(i===1?wine:teal):quiet+'4D',active?3.4:1.8)
    if(active)spark(P[i],P[6+k],ease(q,46.02+i*.08,46.62+i*.08),i===1?wine:teal)
   }
   for(const [i,p] of P.entries()){
     if(i<6)member(p,i===1||i===4,20)
     else{
       const scale=18
       const v=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,y])=>plus(p,x*scale,y*scale))
       g.dot(p,23,paper)
       for(let j=0;j<4;j++)line(v[j],v[(j+1)%4],i===focus+6?teal:quiet,2.9)
     }
   }
   name('賣家','Sellers',640,71,26,wine)
   name('買家','Buyers',941,550,26,teal)
   fade(ease(q,46.29,46.61),()=>txt('1 / 3',P[focus+6][0],548,32,teal))
 })
 if(exit>0)fade(exit,()=>gapLink(g,q,P))
}
const signed=x=>780+46*x
function compare(g,p,M,P,progress=1,v=1,trace=0){
 const {fade,line,glow,txt,name,spark,arc,pulse}=g
 fade(v,()=>{
   txt('γ = '+fmt(M.gamma),914,58,30,teal)
   const x=signed(0)
   const rows=[[M.gap,'觀察差距','Observed gap',gold],[M.direct,'直接效應','Direct',wine],[M.policy,'政策效應','Policy',teal]]
   line([x,126],[x,500],grid,2.7,[6,6])
   for(let j=0;j<3;j++){
     const [n,z,e,col]=rows[j],y=175+142*j
     const end=mix(x,signed(n),progress)
     name(z,e,630,y,24,col,143)
     line([x,y],[end,y],col,6,j===1?[10,7]:[])
     glow([end,y],col,7)
     if(j===0)arc([end,y],14,col,2)
     txt(sign(n),end,y-45,29,col,148)
   }
   txt('0',x,539,25,quiet)
   name('分','Points',1016,537,24,quiet)
   txt(p.coverage+'%   →   '+M.groups[1].length+' / 18',308,94,32,ink,460)
   name('圖樣 '+p.seed,'Pattern '+p.seed,321,508,25,wine)
 })
}
function experiment(g,q,params=null){
 const {fade,txt,name,line,member,spark,arc,pulse}=g
 const begin=params?1:ease(q,52.92,53.65),back=params?0:ease(q,58.48,59.32)
 const v=begin*(1-back)
 const P=map(map(bridge,mini,begin),left,back)
 const seed=q<53.64?9:q<54.41?4:q<54.92?9:4
 const coverage=q<56.21?35:40
 const gamma=3*(1-ease(q,55.02,55.78))+6*ease(q,56.24,57.46)
 const p=params||(q>=58.92?defaults:{seed,coverage,spillover:gamma})
 const M=params?inspect(p):q<53.64?B:q<54.41?A:q<54.92?B:q<56.21?model(A.z,gamma):q<58.92?model(C.z,gamma):A
 if(q>=53.65||params)network(g,P,M,{r:i=>mix(14,i===0?44:27,back),sparse:back,focus:back?0:-1,
   highlight:back?0:-1,meter:v,light:v*.64})
 if(!params&&q<53.65)gapLink(g,q,P,1-begin)
 if(!params&&q>=53.65&&q<55.62){
   const r=q<54.41?53.64:q<54.92?54.41:54.92
   for(const i of ids)if(M.z[i]&&A.z[i]!==B.z[i])pulse(P[i],ease(q,r,r+.49),wine,16)
 }
 // Clear the comparison before returning to the opening assignment.
 const show=params?1:ease(v,.23,.91)*(1-ease(q,58.48,58.9))
 fade(show,()=>compare(g,p,M,P,params?1:ease(q,53.09,53.74)))
 if(!params){
    fade(span(q,57.27,57.61,58.04,58.31),()=>{
     const x=signed(M.gap)
     arc([x,175],17+8*ease(q,57.37,57.85),wine,3.4)
    })
    fade(span(q,58.03,58.34,58.54,58.84),()=>name('合成例子','Synthetic',301,182,23,quiet))
    fade(back,()=>{pin(g,P[0],q,M);wheel(g,M,P,back,0)})
 }
}
function ending(g,q){
 const {fade,txt,name,line,tip,arc,pulse,glow,spark,member}=g
 const p=span(q,59.47,59.94,60.07,60.38)
 const M=p>.55?own:A
 stars(g,q,M,left,1,ease(q,60.29,60.94))
 fade(span(q,59.29,59.57,60.67,61.04),()=>{
   txt('z₁ = '+M.z[0],900,180,40,wine)
   txt('E₁ = 2 / 4',900,365,40,teal)
   const a=ease(q,60.08,60.91)
   line([775,432],[775+250*a,432],gold,3.3)
   spark(left[0],[895,180],ease(q,59.44,59.94),wine,7,-93)
 })
 fade(span(q,61.02,61.46,62.62,62.98),()=>{
   const f=ease(q,61.1,61.76)
   for(let j=0;j<2;j++){
     const x=740+j*337
     member([x,287],j,35,.5)
     txt('z₁ = '+j,x,402,28,j?wine:teal)
   }
   const x=808+201*f
   tip([808,287],[x,287],gold,3.6,14)
   fade(ease(q,61.86,62.49),()=>txt('ΔY₁',907,197,40,ink))
 })
 fade(ease(q,62.89,63.39),()=>{
   const x=ease(q,63.05,63.76)
   g.bracket([737,358],[737+342*x,358],gold)
   fade(x,()=>txt('?',908,258,66,wine))
 })
}
export function finalAnswer(c,s){ending(pen(c,s.lang),64)}
// The signature reuses the exact same graph, outcome scale and four neighbor arcs.
// r advances through four recorded closing phrases, with one unit per phrase.
export function answer(c,lang,r){
 if(r<=.00001)return finalAnswer(c,{lang})
 const g=pen(c,lang)
 const {fade,txt,name,line,spark,glow,bracket,pulse,arc}=g
 const zoom=ease(r,1.98,2.35)
 const centers=polarNet(158,213,79,287)
 const P=map(left,centers,zoom)
 const m=r<.31?A:r<1.05?own:r<1.35?A:r<2.08?extra:r<2.5?off:all
 const wave=r<1?0:r<2?ease(r,1.33,1.76):ease(r,2.51,2.91)
 network(g,P,m,{r:i=>mix(i===0?44:27,14,zoom),sparse:1-zoom,focus:0,highlight:0,
  meter:zoom,light:zoom})
 fade(1-zoom,()=>{
  pin(g,P[0],r,m)
  wheel(g,m,P,1,wave)
 })
 if(r>=.31&&r<.83)pulse(P[0],ease(r,.31,.83),wine,45)
 if(r>=1.35&&r<1.85)pulse(P[2],ease(r,1.35,1.85),teal,29)
 if(r>=2.5&&r<3.1)for(const i of ids)pulse(P[i],ease(r,2.5,2.93+.05*group(i)),wine,16)
 fade(1-ease(r,.01,.21),()=>{
   bracket([737,358],[1079,358],gold)
   txt('?',908,258,66,wine)
 })
 const x0=751
 const cases=[
   ['本人獲工具','Direct receipt',own.Y[0]-A.Y[0],wine],
   ['多一位鄰居','One more neighbor',extra.Y[0]-A.Y[0],teal],
   ['全員相對無人','Everyone versus nobody',all.Y[0]-off.Y[0],gold]
 ]
 for(const [j,[z,e,d,col]] of cases.entries()){
   const v=ease(r,j+.2,j+.46),u=ease(r,j+.37,j+.83)
   const y=166+155*j,x=x0+77*d*u
   fade(v,()=>{
    name(z,e,933,y-67,24,col,445)
    line([x0,y-12],[x0,y+12],col,2.6)
    if(j<2)line([x0,y],[x,y],col,8)
    else{
      const p=min(x,x0+2*77)
      line([x0,y],[p,y],wine,8)
      if(x>p)line([p,y],[x,y],teal,8)
    }
    glow([x,y],col,7)
    fade(ease(r,j+.59,j+.83),()=>txt(j===1?'+0.75':'+'+d,x+43+(j===1?18:0),y,33,col,112))
   })
   spark(P[j===1?2:0],[x0,y],ease(r,j+.15,j+.4),col,6,-65)
 }
 fade(zoom,()=>txt('0 / 18   →   18 / 18',358,111,30,ink))
 fade(ease(r,3.04,3.54),()=>{
  name('合成模型','Synthetic model',353,469,26,quiet)
  const u=ease(r,3.18,3.82)
  bracket([751,540],[751+385*u,540],gold)
 })
}
export const lab={
 chapter:5,
 title:['同樣六份，差距一樣嗎？','Same six tools, same gap?'],
 intro:['實心點表示獲工具，青色弧線表示鄰居暴露量。先固定覆蓋率和外溢強度，將圖樣 4 改成 9。哪一種差距改了？','Filled dots receive a tool. Teal arcs show neighbor exposure. Keep coverage and spillover fixed and move from pattern 4 to 9. Which difference changes?'],
 controls:[
   {key:'coverage',label:['覆蓋設定','Coverage setting'],min:15,max:80,step:5,value:defaults.coverage},
   {key:'spillover',label:['外溢強度 γ','Spillover strength γ'],min:0,max:6,step:.25,value:defaults.spillover},
   {key:'seed',label:['分派圖樣','Assignment pattern'],min:1,max:12,step:1,value:defaults.seed}
 ],
 format(key,n){return key==='coverage'?n+'%':key==='spillover'?fmt(n):String(n)},
 readout(p){
   const m=inspect(p),n=m.groups[1].length,[u,t]=m.fields
   return [
    '合成圖樣 '+p.seed+'，'+n+' 人獲工具。兩組平均結果是 '+fmt(t.y,3)+' 和 '+fmt(u.y,3)+'，相差 '+sign(m.gap,3)+' 分。均值與差距分別取三位小數。直接效應 +2，全員相對無人 '+sign(m.policy)+' 分。',
    'Synthetic pattern '+p.seed+' gives '+n+' people a tool. Group means are '+fmt(t.y,3)+' and '+fmt(u.y,3)+'. Their difference is '+sign(m.gap,3)+' points. Means and differences are rounded separately to three decimals. Direct receipt adds 2. Everyone versus nobody gives '+sign(m.policy)+'.'
   ]
 }
}
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params)return experiment(g,54.08,s.params)
 const q=offsets[s.chapter]+s.cue+s.u
 if(q<7.84)carousel(g,q)
 if(q>=7.84&&q<16.65)individual(g,q)
 if(q>=16.33&&q<19.98)universal(g,q)
 if(q>=18.86&&q<26)measure(g,q)
 if(q>=26&&q<34.33){
   const t=ease(q,26.04,26.72)
   gapLink(g,q,map(prior,bridge,t),t)
 }
 if(q>=34.33&&q<45.72)design(g,q)
 if(q>=45.03&&q<47.39)market(g,q)
 if(q>=47.39&&q<52.92)gapLink(g,q,bridge)
 if(q>=52.92&&q<59.32)experiment(g,q)
 if(q>=59.32)ending(g,q)
}
