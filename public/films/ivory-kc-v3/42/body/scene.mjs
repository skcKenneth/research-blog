import {lengths,names,tallies,total,corner,bootstrap,prefixSigns,read,defaults,pairs,tips,nodes,measures,bridge,sum} from './data-model.mjs'
export {defaults}
export const nativePalette=true,offsets=[0,7,16,24,30,35,41,45,50,54,57,61]
export const landing=[640,316]
const {PI,sin,cos,sqrt,max,min,abs,floor}=Math,T=2*PI
const sea='#086C70',wine='#7A1E3A',gold='#875607',ink='#231F23',gray='#625055',pale='#D1C3B0',paper='#FBF6E9',blue='#3C578A',rose='#A12B4B'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const clip=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u,step=(x,a=0,b=1)=>{let v=clip((x-a)/(b-a));return v*v*(3-2*v)}
const span=(x,a,b,c,d)=>step(x,a,b)*(1-step(x,c,d))
const at=([x,y],u,v)=>[x+u,y+v],to=(p,q,u)=>p.map((n,i)=>mix(n,q[i],u))
const polar=(p,r,f)=>at(p,r*sin(T*f),-r*cos(T*f))
const loc=(lang,a,b)=>lang==='zh'?a:lang==='en'?b:a+'   '+b
const whole=(x,n)=>min(n-1,floor(clip(x)*n))
const fade=(g,a,f)=>{if(a<=.001)return;g.save();g.globalAlpha*=clip(a);f();g.restore()}
function line(g,p,q,c=ink,w=2,dash=[]){
 g.save();g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.setLineDash(dash)
 g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();g.restore()
}
function dot(g,p,r,c,outline=0){
 if(r<.01)return
 g.beginPath();g.arc(...p,r,0,T)
 if(outline){g.lineWidth=outline;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function path(g,a,c,w=2,fill=false){
 if(!a.length)return
 g.beginPath();g.moveTo(...a[0]);for(const p of a.slice(1))g.lineTo(...p)
 if(fill){g.closePath();g.fillStyle=c;g.fill()}else{g.lineJoin='round';g.lineWidth=w;g.strokeStyle=c;g.stroke()}
}
function text(g,s,x,y,c=ink,n=25,m=440,math=false){
 if(g.globalAlpha<.055)return
 g.save();g.font=(math?'italic ':'600 ')+n+'px '+(math?'"Cambria Math",Georgia,serif':'"Microsoft JhengHei","Segoe UI Symbol",Arial,sans-serif')
 g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(String(s),x,y,m);g.restore()
}
function mark(g,p,c=gold,r=7){
 dot(g,p,2*r,c+'22');dot(g,p,r+2,paper);dot(g,p,r,c);dot(g,p,r*.28,paper)
}
function ripple(g,p,a,col=gold,r=35){
 if(a<=0||a>=1)return
 fade(g,sin(PI*a),()=>dot(g,p,8+r*a,col,2.3))
}
function bracket(g,a,b,c,h=8){
 line(g,a,b,c,2);for(const p of [a,b])line(g,at(p,0,-h),at(p,0,h),c,2)
}
function travel(g,p,q,a,c=gold,r=7){
 if(a<=0)return
 const b=to(p,q,clip(a))
 line(g,p,b,c,3.5)
 if(a<1){line(g,to(p,q,clip(a-.13)),b,c,6);mark(g,b,c,r)}
}
function project(g,a,b,u,c){
 const p=to(a,b,u)
 line(g,a,p,c+'6d',1.7,[4,6])
 mark(g,p,c,5)
}
// A single topological hinge. The side nodes meet before a different
// pairing opens. The four endpoints keep their names and relative positions.
export function geometry(x,y,k,cut=0,flip=0){
 const center=[x,y],h=clip(1-2*flip),v=clip(2*flip-1)
 const end=tips.map(([dx,dy],i)=>at(center,k*(dx+(i<2?-1:1)*cut*56),k*dy))
 const base=tips.map((_,i)=>at(center,k*(i<2?-1:1)*(90*h+cut*56),k*(i%2?1:-1)*90*v))
 return {center,end,base,k,h,v,cut,flip}
}
const colors=[sea,blue,'#635085','#536338']
export function tree(g,t,options={}){
 const {center,end,base,k,cut,flip}=t
 const {edge=1,converge=0,pulse=0,rod=1,shown=1,halo=0,tipLabels=true}=options
 const a=base[0],b=flip>.5?base[1]:base[2],c=flip>.5?wine:gold
 fade(g,edge,()=>{
  for(let i=0;i<4;i++){
   const p=base[i],q=end[i],co=options.muted?gray:colors[i]
   line(g,p,q,co+'19',max(9,k*17));line(g,p,q,co,max(3.4,k*6.5))
   if(pulse>0&&pulse<1)for(let j=0;j<7;j++){
    const d=1.26*pulse-j*.036
    if(d>0&&d<1)dot(g,to(p,q,d),(1-j*.111)*(4+k),j?co:paper)
   }
  }
  fade(g,rod,()=>{
   const gap=cut*.24
   for(const [p,q] of [[a,b],[b,a]]){
    const z=to(p,q,.5-gap)
    line(g,p,z,c+'23',21*k);line(g,p,z,c,max(5,8*k))
    if(cut>.01)line(g,at(z,0,-10*k),at(z,0,10*k),wine,4)
   }
   for(const p of [a,b]){dot(g,p,8*k+2,paper);dot(g,p,6*k+1,c)}
   if(cut<.98)fade(g,1-cut,()=>mark(g,center,c,5+3*k))
  })
 })
 for(const [j,p]of end.entries()){
  const q=j%2,co=colors[j],r=10+9*k
  if(halo>0){
   fade(g,halo,()=>dot(g,p,r+6+5*converge,gray+'5a',1.8))
   for(let i=0;i<16;i++){
    const z=(i%4)*.25+.125
    const f=(i>>2)/4+.25*z
    const m=polar(p,r+6+5*converge,f)
    const shift=q===0?converge:0
    dot(g,m,2.9+1.6*k,paper)
    fade(g,halo,()=>{
     dot(g,m,2.4+1.1*k,[sea,blue,gold,rose][(i+j)%4])
     if(!q)fade(g,shift,()=>dot(g,m,2.7+1.1*k,i%4===0?blue:wine))
    })
   }
  }
  fade(g,shown,()=>{
   dot(g,p,r+1,co);dot(g,p,r-2,paper);dot(g,p,r*.54,converge>.55&&!q?wine:co)
   if(tipLabels)text(g,'ABCD'[j],p[0]+(j<2?-1:1)*(r+22+10*halo),p[1],ink,23+9*k,43,true)
  })
 }
}
function linkTops(g,t,a,level=58){
 if(a<=0)return
 const [p,,q]=t.end,mid=to(p,q,.5)
 const pos=u=>at(to(p,q,u),0,-level*4*u*(1-u))
 const m=seq(66,j=>pos(j*a/65))
 path(g,m,wine+'9a',3);if(a<1)mark(g,m.at(-1),wine,6)
 else dot(g,at(mid,0,-level),5.5,wine)
}
function traceRoute(g,t,ids,u,c){
 const chain=[t.end[ids[0]],t.base[ids[0]]]
 if((ids[0]>>1)!==(ids[1]>>1))chain.push(t.base[ids[1]])
 chain.push(t.end[ids[1]])
 for(let i=0;i<chain.length-1;i++)travel(g,chain[i],chain[i+1],clip(u*(chain.length-1)-i),c,7)
}
const splitNames=['AB | CD','AC | BD','AD | BC']
export function split(g,x,y,which,level=1,n=31,w=290){
 const c=which===0?sea:wine
 fade(g,level,()=>text(g,splitNames[which],x,y,c,n,w))
}
function opening(g,t,x,L){
 const cut=span(x,.05,.91,2.11,2.93)
 const conv=span(x,3.04,3.97,4,4.76)+step(x,5.06,5.91)
 const halo=span(x,2.93,3.44,6.18,6.98)
 const pulse=x>=3?step(x%1,.02,.95):0
 tree(g,t,{converge:conv,pulse,halo})
 for(let j=0;j<2;j++){
  const u=step(x,1+j*.4,1.47+j*.45)
  fade(g,span(x,1,1.1,2.19,2.64),()=>traceRoute(g,t,[2*j,2*j+1],u,j?blue:sea))
 }
 fade(g,cut,()=>{
  const p=at(t.center,0,-68*(1-cut))
  line(g,at(p,-14,21),at(p,14,-21),wine,3.3)
  ripple(g,t.center,step(x,.17,.97))
 })
 if(x>2)ripple(g,t.center,step(x,2.35,3.17),gold,57)
 const a=span(x,1.52,2.08,6.01,6.34)
 split(g,t.center[0],534,0,a,36)
 fade(g,span(x,4,4.31,4.8,5.09),()=>text(g,L('同一規則','Shared rule'),t.center[0],67,gray,25))
 fade(g,span(x,5,5.18,6.55,6.99),()=>linkTops(g,t,step(x,5.2,6.25),72))
 fade(g,span(x,6.34,6.56,6.8,7.15),()=>text(g,'AC | BD  ?',t.center[0],534,wine,34))
}
const small=[281,304,.592]
const pairLabel=['AB + CD','AC + BD','AD + BC']
function unfold(g,t,x){
 const X=620,z=.473
 const twin=step(x,10,10.84)
 const rows=[8,9,11]
 const ends=sum.map(v=>X+z*v)
 for(const [r,ids]of pairs.entries()){
  const start=rows[r],y=143+r*145
  if(x<start-.1)continue
  const u=step(x,start,start+.92)
  const place=ids.map((i,j)=>({i,p:t.end[i],q:t.base[i],w:measures[i]}))
  if(r>0)for(let j=0;j<2;j++)place.push({i:4,p:t.base[j*2],q:t.base[2-j*2],w:bridge})
  let left=X
  for(const [j,{p,q,w,i}]of place.entries()){
   const c=i===4?gold:colors[i]
   const v=i===4&&r===1?twin:step(u,.03*j,.81+.034*j)
   const b=left+z*w
   if(v>0){
    const P=to(p,[left,y],v),Q=to(q,[b,y],v)
    const h=sin(PI*v)*(j%2?16:-27)
    line(g,at(P,0,h),at(Q,0,h),c+'26',17);line(g,at(P,0,h),at(Q,0,h),c,6)
    dot(g,at(P,0,h),4.6,paper);dot(g,at(Q,0,h),4.6,paper)
    if(v<1)mark(g,at(Q,0,h),c,4.6)
   }
   left=b
  }
  fade(g,step(u,.38,.88),()=>text(g,pairLabel[r],695,y-47,gray,26,203,true))
  if(r>0)fade(g,r===1?twin:step(u,.55,1),()=>{
   bracket(g,[ends[0],y+32],[ends[r],y+32],gold,6)
   text(g,'2b',(ends[0]+ends[r])/2,y+62,gold,24,125,true)
  })
 }
 fade(g,span(x,7,7.11,8.02,8.5),()=>{
  traceRoute(g,t,[0,1],step(x,7,7.48),gold);traceRoute(g,t,[2,3],step(x,7.45,7.97),gold)
 })
 fade(g,span(x,8.94,9.12,10.56,10.95),()=>{
  traceRoute(g,t,[0,2],step(x,9,9.83),wine);traceRoute(g,t,[1,3],step(x,9.54,10.5),wine)
 })
 fade(g,span(x,9.94,10.4,12.72,13.35),()=>text(g,'b',t.center[0],t.center[1]-30,gold,28,65,true))
 const k=step(x,11.67,12.82)
 line(g,[ends[0],447],[ends[0],447-320*k],sea+'a5',2,[5,6])
 if(k>0&&k<1)mark(g,[ends[0],447-320*k],sea,5)
 fade(g,step(x,12.22,12.72),()=>{mark(g,[ends[0],143],sea);text(g,'min',ends[0]+57,143,sea,26,95,true)})
}
function table(g,center,u,size=47){
 const [x,y]=center
 for(const h of [-1,1]){
  const z=x+h*(2*size+10)
  path(g,[[z-11*h,y-2*size],[z,y-2*size],[z,y+2*size],[z-11*h,y+2*size]],ink,2.6)
 }
 for(let j=0;j<16;j++){
  const a=step(u,j*.036,j*.036+.425)
  const q=at(center,(j%4-1.5)*size,(floor(j/4)-1.5)*size)
  const p=to(center,q,a),c=j%5===0?gold:sea
  fade(g,a,()=>{dot(g,p,12,c+'1d');dot(g,p,7,c,2)})
 }
}
function methods(g,t,x){
 const co=[ink,wine,blue,sea],C=[987,286]
 let lines=0
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
  const u=step(x,13+lines*.115,13.34+lines*.115)
  const p=t.end[i],q=t.end[j]
  if(u>0){
   const r=to(p,q,u)
   line(g,p,r,ink+'82',2,[6,7])
   if(u<1)mark(g,r,wine,5)
  }
  lines++
 }
 for(const [j,name]of names.entries()){
  const a=[13.03,14,14.41,15][j],p=[623,119+j*111],q=[766,p[1]],c=co[j]
  const u=step(x,a,a+.56)
  fade(g,u,()=>{
   line(g,[511,284],to([511,284],p,u),c+'72',2.2)
   dot(g,p,6,c);text(g,name,701,p[1],c,27,135)
   if(j===0)text(g,'p = m / L',978,119,ink,30,276,true)
   if(j===1||j===2)fade(g,1-step(x,15.03,15.27),()=>{
    for(let r=0;r<8;r++){
     const b=to(q,[860+r*38,p[1]+(j===1?0:r%2?16:-16)],u)
     dot(g,b,7.5,j===1||r%2?c:gold)
    }
   })
  })
 }
 fade(g,step(x,15.05,15.48),()=>{
  table(g,at(C,13,44),step(x,15.13,15.98))
  text(g,'F',844,330,sea,34,52,true)
  text(g,'4 × 4',1000,477,sea,25)
 })
}
const rowColors=[ink,wine,blue,sea]
const gridP=(j,n)=>[654+11.75*(n%40),169+j*94+13*floor(n/40)]
const axis=i=>686+i*94
function tallyPlot(g,L,sc,k,opts={}){
 // During entry, dots are tally slots. Only print the measured count once all slots land.
 const {grow=1,show=[1,1,1,1],hot=-1,bold=-1,focus=1,motion=0,compare=false}=opts
 const x=882
 text(g,sc?L('組成趨同','Convergence'):L('同質對照','Control'),x,58,sc?wine:sea,26,603)
 for(const [i,n]of lengths.entries()){
  const p=[axis(i),112]
  if(i===k){line(g,at(p,-31,22),at(p,31,22),gold,3);dot(g,at(p,0,22),4,gold)}
  text(g,n,...p,i===k?gold:gray,i===k?27:22,90)
 }
 text(g,'L',584,112,ink,28,50,true)
 for(const [j,name]of names.entries()){
  const good=tallies[sc][j][k],q=gridP(j,0),col=rowColors[j]
  const a=show[j],visible=hot<0||hot===j?1:1-.53*focus
  fade(g,visible,()=>{
   text(g,name,582,q[1]+13,col,25,113)
   const markIndex=floor(clip(motion)*119)
   for(let n=0;n<total;n++){
    const p=gridP(j,n),v=step(grow,.35*n/120+.051*j,.48+.35*n/120+.051*j)
    const pos=v<.999?to([519,285],p,v):p
    if(v<.01)continue
    const r=v*4.32
    dot(g,pos,r,gray+'55',1.35)
    if(n<good)dot(g,pos,r*clip(a*120-n),col)
    if(n===markIndex&&j===bold&&motion>0&&motion<1)mark(g,p,gold,4)
   }
   if(j===hot)fade(g,focus,()=>bracket(g,[646,q[1]+41],[1120,q[1]+41],gold,4))
   fade(g,step(a,.91,1),()=>text(g,good,1171,q[1]+13,col,30,90))
  })
 }
 text(g,compare?L('正確次數，共 120 次','Correct out of 120'):L('找回 AB | CD，共 120 次','AB | CD recovered out of 120'),885,540,gray,23,684)
 if(bold>=0&&motion>0&&motion<1){
  const a=gridP(bold,floor(clip(motion)*119))
  fade(g,sin(PI*motion),()=>line(g,[axis(k),134],a,gold+'84',1.6,[4,5]))
 }
}
function trials(g,x,L){
 const control=x<19.28,sc=control?0:1
 const scan=control?clip(x-18):clip(x-21)
 const k=whole(scan,6),within=scan*6%1
 const open=step(x,16,16.98),fill=step(x,17.04,17.91),v=step(x,19.33,19.99)
 const show=control?[fill,fill,fill,fill]:[v,step(x,20,20.47),step(x,20.18,20.62),step(x,20.44,20.98)]
 const hot=x>=22&&x<23?min(2,floor(3*(x-22))):x>=23?3:x>=19.3&&x<20?0:-1
 const bold=hot>=0?hot:scan>0&&scan<1?1:-1
 const motion=x>=23?step(x,23.03,23.91):x>=22?step((x-22)*3%1):x>=19&&x<20?v:within
 const focus=hot===-1?0:hot===3?step(x,23,23.12):x>=22?span((x-22)*3%1,0,.16,.84,1):span(x,19.3,19.47,19.86,20)
 tallyPlot(g,L,sc,k,{grow:open,show,hot,bold,motion,focus})
 if(x>21.95){
  const n=x<23?min(2,floor(3*clip(x-22))):3
  const u=x<23?(x-22)*3%1:clip(x-23)
  fade(g,sin(PI*clip(u))*.9,()=>project(g,[545,182+94*n],[340,304],step(u),n===3?sea:wine))
 }
}
export const tallyPoint=(cx,cy,i,r=121)=>polar([cx,cy],r+11*floor(i/50),(i%50)/50)
export function wreath(g,cx,cy,n,f,col,r=121){
 for(let i=0;i<n;i++){
  const p=tallyPoint(cx,cy,i,r)
  dot(g,p,4,gray+'47',1.1)
  dot(g,p,4.2*clip(f*n-i),col)
 }
 if(f>0&&f<1)mark(g,tallyPoint(cx,cy,whole(f,n),r),gold,4.5)
}
function tickets(g,x,L){
 const v=step(x,24,24.96)
 const first=span(x,24.42,24.97,27.24,27.83)
 const slot=(j,b)=>[611+j*52,b?370:201]
 fade(g,1-step(x,27.15,27.91),()=>{
  for(let i=0;i<12;i++){
   const p=to([880,285],slot(i,0),v)
   line(g,at(p,-14,0),at(p,14,0),i===3?gold:sea,5)
   line(g,at(p,-17,-24),at(p,-17,24),i===3?gold:sea,3)
   line(g,at(p,17,-24),at(p,17,24),i===3?gold:sea,3)
   dot(g,p,8,i===3?gold:sea)
  }
  fade(g,first,()=>{
   text(g,L('一份示例','One example')+'    L = 5,000',895,103,ink,26,622)
   text(g,L('示意','Sketch'),896,488,gray,22,343)
  })
  const seqIndex=[3,9,3,6,1,0,2,8,9,7,4,6]
  for(let j=0;j<12;j++){
   const a=seqIndex[j],p=slot(a,0),q=slot(j,1)
   const start=[25,25.56,26][j]??26.34+(j-3)*.09
   const u=step(x,start,start+(j<=2?.51:.36))
   if(!u)continue
   const dest=to(p,q,u),c=a===3?gold:sea
   line(g,p,dest,c+'7b',1.7,[4,6])
   dot(g,dest,10,paper);dot(g,dest,8,c)
   ripple(g,p,step(x,start+.25,start+.61),c,20)
  }
  fade(g,span(x,26.66,26.97,27.32,27.74),()=>bracket(g,at(slot(0,1),0,32),at(slot(11,1),0,32),gold))
 })
}
function resample(g,x,L){
 const left=step(x,28.02,28.93),right=step(x,29.02,29.92)
 for(const [i,u]of [left,right].entries()){
  const p=684+364*i,c=i===0?wine:sea
  fade(g,i?step(x,29,29.31):step(x,27.5,28),()=>{
   wreath(g,p,297,250,u,c,102)
   text(g,i?'log-det':'JC69, K80',p,250,c,25,206)
   fade(g,step(u,.81,1),()=>{
    split(g,p,299,1-i,1,26,183)
    text(g,'250 / 250',p,343,ink,23,188)
   })
  })
 }
 fade(g,step(x,27.41,27.99),()=>text(g,L('同一份示例','One example')+'    L = 5,000',875,79,gray,26,642))
 fade(g,step(x,28.61,29.01),()=>text(g,L('每種方法各自重抽','Resamples per method'),872,522,gray,23,625))
}
function cloud(g,x,L){
 const a=step(x,30.02,30.92),b=step(x,31.08,31.98),v=step(x,32.06,32.94),shrink=step(x,33,34.3)
 const base=[881,389],shift=-99
 const f=step(x,34,34.84)
 line(g,at(base,-325*a,0),at(base,325*a,0),gray,2.7)
 line(g,at(base,0,-244*a),at(base,0,31*a),gold,2,[5,6])
 text(g,'0',881,446,gray,25,40)
 fade(g,a,()=>{
  split(g,686,445,1,1,25,206);split(g,1082,445,0,1,25,206)
 })
 fade(g,b,()=>text(g,'Δ = min(AC + BD, AD + BC) − (AB + CD)',877,80,ink,28,706,true))
 if(b>0&&b<1)travel(g,base,at(base,264,0),b,sea)
 if(v===0)return
 const mid=at(base,shift,0),sigma=mix(84,29,shrink)
 const pos=z=>at(mid,z*sigma,-mix(76,224,shrink)*Math.exp(-z*z/2))
 const top=seq(101,j=>pos(-2.5+5*j/100))
 fade(g,v,()=>{
  const arr=[at(mid,-2.5*sigma,0),...top,at(mid,2.5*sigma,0)]
  path(g,arr,wine+'15',1,true)
  const tail=top.filter(p=>p[0]>base[0])
  if(tail.length)path(g,[base,[base[0],tail[0][1]],...tail,[tail.at(-1)[0],389]],sea+'2d',1,true)
  path(g,top,wine,2.6)
  line(g,at(mid,0,8),top[50],wine,2,[4,5])
  for(let i=0;i<155;i++){
   const theta=i*2.39996323,r=sqrt((i+.5)/155),z=2.41*r*cos(theta)
   const h=pos(z),p=to(h,at(mid,z*sigma,-7),.05+.91*(.5+r*sin(theta)*.5))
   dot(g,to(mid,p,v),3.6,p[0]>881?sea:wine)
  }
  text(g,L('示意，無刻度','Schematic, no scale'),880,541,gray,23,591)
 })
 if(shrink>0&&shrink<1)for(const dir of [-1,1])mark(g,pos(dir*1.9),gold,5)
 if(f>0){
  bracket(g,at(mid,0,20),at(base,0,20),gold,5)
  ripple(g,mid,f,wine,27)
 }
}
function severity(g,x,L){
 const q=step(x,38,38.91),h=step(x,39,39.95),v=step(x,40,40.89)
 fade(g,1-step(x,38.93,39.47),()=>{
  table(g,[880,290],q,73)
  fade(g,q,()=>text(g,'det F',877,505,sea,37,308,true))
 })
 if(h>0){
  const P=(a,b)=>[612+73*a,437-70*b],p=P(4,4)
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   const a=to([880,286],P(i,j),h)
   if(i<4)line(g,a,to([880,286],P(i+1,j),h),pale,1.4)
   if(j<4)line(g,a,to([880,286],P(i,j+1),h),pale,1.4)
   dot(g,a,8,paper);dot(g,a,6,i===4&&j===4?gold:sea,2)
  }
  fade(g,step(h,.31,.69),()=>{
   const k=step(h,.35,.97)
   travel(g,P(0,0),p,k,gold,7)
   mark(g,k===1?p:to(P(0,0),p,k),gold,7)
   text(g,'0.45',904,476,gold,24,87);text(g,'0.6',557,157,gold,24,70)
   text(g,L('組成參數','Composition'),744,523,gray,21,347)
   text(g,L('長枝長度','Branch length'),733,83,gray,21,347)
   line(g,p,P(0,4),gold,1.7,[5,6]);line(g,p,P(4,0),gold,1.7,[5,6])
  })
  if(v>0){
   const [hits,n]=corner
   for(let i=0;i<n;i++){
    const f=step(v,.41*i/n,.56+.41*i/n)
    const dest=[1000+i%8*26,232+floor(i/8)*29]
    const a=to(p,dest,f)
    if(i<hits)dot(g,a,8*f,sea)
    else dot(g,a,8*f,pale,2)
   }
   fade(g,step(v,.55,.99),()=>{
    text(g,'log-det',1092,163,sea,26,190);text(g,'14 / 40',1092,401,sea,32,208)
    text(g,'35%',1092,464,gold,33,208)
   })
  }
 }
}
function conditioned(g,x,L){
 const f=step(x,41.03,42.26),k=step(x,42.02,43.32)
 const p=[707,282],q=[1055,282]
 const a=step(x,43.01,43.87)
 for(let i=0;i<40;i++){
  const orig=[1000+i%8*26,232+floor(i/8)*29],d=to(orig,polar(p,121,i/40),f)
  dot(g,d,8,i<14?sea:pale,i<14?0:2)
 }
 fade(g,step(f,.62,1),()=>{
  text(g,'14 / 40',...p,sea,32,193);text(g,'35%',707,345,sea,26,126)
  text(g,L('獨立樣本','Fresh samples'),p[0],483,gray,23,331)
 })
 fade(g,step(f,.65,1),()=>{
  wreath(g,...q,250,k,wine,86)
  fade(g,step(k,.8,.99),()=>{
   text(g,'250 / 250',...q,wine,27,159);text(g,'100%',1055,329,wine,26,115)
   text(g,L('同一份樣本','One sample'),q[0],483,gray,23,323)
  })
  text(g,'JC69',1055,225,wine,23,118)
  text(g,'log-det',707,217,sea,25,143)
 })
 if(a>0&&a<1)for(let i=0;i<7;i++){
  const v=step(a,i*.048,.68+i*.048)
  fade(g,sin(PI*v),()=>project(g,q,tallyPoint(...q,50*i%250+i*8,86),v,wine))
 }
 const b=step(x,44,44.89)
 fade(g,b,()=>{
  text(g,L('重現率','Repeatability')+'    250 / 250',878,73,ink,31,557)
  bracket(g,[870-168*b,102],[870+168*b,102],gold)
 })
}
function prefix(g,x,L){
 const a=step(x,45,45.93),u=step(x,46,46.95),v=step(x,47,47.91)
 const N=floor(u*20+v*25)
 const X=i=>610+i*13,Y=s=>363-86*s
 const q=step(x,48,48.9)
 const b=step(x,49,49.87)
 const end=X(44),start=X(0)
 fade(g,a,()=>{
  text(g,L('前綴檢查順序','Prefix check order'),885,537,gray,23,592)
  text(g,'JC69',902,68,wine,26,143)
  for(let j=0;j<3;j++){
   const y=118+j*27,k=clip(.37+j*.25+.08*q)
   const m=mix(start,end,k)
   line(g,[start,y],[end,y],pale,2,[4,6])
   line(g,[start,y],[m,y],sea,5)
   dot(g,[m,y],5,sea)
  }
  line(g,[start-12,363],[end+15,363],gray,2.2)
  text(g,'+',553,277,sea,32,45);text(g,'−',553,449,wine,32,45)
  text(g,'Δ',553,363,ink,28,48,true)
 })
 if(a>0&&a<1)mark(g,[start+572*a,363],gold,5.5)
 for(let j=0;j<N;j++){
  const s=prefixSigns[j],p=[X(j),Y(s)],c=s===1?sea:wine
  line(g,[X(j),363],p,c+'78',2)
  dot(g,p,5,c)
  if(j===N-1&&N<45)mark(g,p,gold,6)
 }
 if(q>0){
  const m=(X(19)+X(20))/2
  line(g,[m,254],[m,mix(254,472,q)],gold,2.8,[4,5])
  for(let i=0;i<3;i++)line(g,[start,118+27*i],[start+209*q,118+27*i],gold,5)
  fade(g,q,()=>text(g,'?',m,220,gold,29,56))
 }
 if(b>0)fade(g,4*b*(1-b),()=>project(g,[X(20),449],[364,204],b,wine))
}
function scale(g,x,L){
 const v=step(x,50.03,50.95),w=step(x,51.06,51.97),k=step(x,52.02,52.89),z=step(x,53.02,53.91)
 for(let row=0;row<2;row++)for(let c=0;c<6;c++){
  const p=[584+c*110,159+145*row],alpha=step(v,.56*(row+c)/6,.39+.56*(row+c)/6)
  const col=row?wine:sea
  for(let j=0;j<120;j++){
   const a=at(p,j%12*6.65,floor(j/12)*7)
   dot(g,to(p,a,alpha),2.43*alpha,col)
  }
  if(alpha>0)fade(g,alpha,()=>{
   if(row===0)text(g,lengths[c],p[0]+36,117,ink,21,99)
   if(c===0)text(g,row?'II':'I',535,p[1]+30,col,27,56,true)
  })
  if(w>0&&w<1)ripple(g,at(p,36,31),step(w,.51*(row*6+c)/12,.46+.51*(row*6+c)/12),col,46)
 }
 fade(g,1-step(z,0,.35),()=>{
  text(g,'2 × 6 × 120',765,449,ink,29,224)
  fade(g,step(w,0,.4),()=>text(g,'= 1,440',955,449,ink,30,172))
  for(let j=0;j<4;j++){
   const p=[1023,449],q=[1134,397+32*j],a=step(w,.3+.09*j,.68+.09*j)
   if(a>0){line(g,p,to(p,q,a),rowColors[j],2)
    fade(g,a,()=>text(g,names[j],1185,q[1],rowColors[j],21,99))}
  }
  fade(g,k,()=>{
   text(g,'1,440 × 4 = 5,760',833,531,wine,30,394)
   bracket(g,[833-132*k,562],[833+132*k,562],gold,3)
  })
 })
 fade(g,step(z,.23,.74),()=>{
  for(let j=0;j<2;j++){
   const h=step(z,.21+j*.11,.97),m=j?1047:716,col=j?wine:sea
   bracket(g,[m-111*h,401],[m+111*h,401],col,4)
   if(h<1)mark(g,[m+111*h,401],col,4)
  }
  text(g,L('網格','Grid'),716,434,sea,24,231)
  text(g,L('重抽','Redraws'),1047,434,wine,24,252)
  text(g,'25 × 40 × 2',716,489,ink,27,283)
  text(g,'250 × 3',1047,489,ink,27,272)
  fade(g,step(z,.6,1),()=>{
   text(g,'2,000',716,545,sea,30);text(g,'750',1047,545,wine,30)
  })
 })
}
function cover(g,x,L){
 const open=step(x,54,54.95),hide=span(x,55,55.6,57,57.77)
 const p=[704,297],q=[1051,297]
 for(const [j,a]of [p,q].entries()){
  const c=j?sea:wine
  const b=to([281,304],a,open)
  fade(g,open,()=>{
   const s=geometry(...b,.397,0,j===0?step(x,54.36,55.52):0)
   tree(g,s,{tipLabels:false})
   split(g,b[0],b[1]+106,1-j,step(open,.65,.95),26)
   fade(g,step(x,55.08,55.89),()=>text(g,j?'log-det':'JC69',b[0],b[1]-129,c,25,207))
   const k=step(x,55.11,55.95)
   for(let i=0;i<50*k;i++)dot(g,polar(b,155,i/50),3,c)
  })
 }
 if(hide>0){
  fade(g,hide,()=>{
   dot(g,[281,304],83,paper);dot(g,[281,304],83,gold,2.8)
   text(g,'?',281,304,gold,43,86)
  })
  for(let i=0;i<4;i++){
   const a=step(x,56+i*.18,56.38+i*.18)
   ripple(g,at([281,304],tips[i][0]*small[2],tips[i][1]*small[2]),a,i%2?blue:sea,24)
  }
 }
 const k=step(x,57.13,57.96)
 if(k>0&&k<1)for(const point of [p,q])project(g,[281,304],point,k,k<.75?gold:sea)
 fade(g,k,()=>{
  text(g,L('錯誤次數','Misses')+'   120 / 120',711,518,wine,22,313)
  text(g,L('錯誤次數','Misses')+'   0 / 120',1057,518,sea,22,315)
  text(g,'L = 5,000',877,74,ink,25,260)
 })
}
function limit(g,x,L){
 const v=step(x,58,58.92),q=step(x,59.02,59.91),a=step(x,60.01,60.93)
 for(let i=0;i<120;i++){
  const p=[578+i%20*15,148+floor(i/20)*19]
  dot(g,p,4.7,wine)
  if(i===whole(v,120)&&v<1)mark(g,p,gold,6)
 }
 line(g,[889,194],[889+235*v,194],gold,2,[5,6])
 fade(g,step(v,.63,1),()=>{text(g,'∞',1151,194,gold,44,89);text(g,'?',1151,130,wine,35,74)})
 text(g,'L = 5,000',724,84,ink,26,230)
 for(const [j,id]of pairLabel.entries()){
  const u=step(q,j*.16,.67+j*.16),y=350+79*j
  fade(g,u,()=>{
   text(g,id,690,y,gray,26,197,true)
   const end=to([818,y],[1071,y],u)
   line(g,[818,y],end,j===0?sea:wine,3,[4,7])
   if(u<.998)mark(g,end,gold,6)
   else text(g,'?',1111,y,gold,29,59)
  })
 }
 if(a>0&&a<1)project(g,[1151,194],[1111,508],a,gold)
}
export const answerCenters=[[705,292],[1063,292]]
export function closingPlate(g,lang,v=1,flip=0,overlay=1){
 const t=geometry(...small,0,flip)
 tree(g,t,{halo:v,converge:v})
 linkTops(g,t,v,62)
 split(g,281,497,0,1,30)
 fade(g,overlay,()=>{
 text(g,loc(lang,'已知分割','Known split'),281,96,gray,24,410)
 text(g,'L = 5,000',883,70,ink,26,268)
 for(let j=0;j<2;j++){
  const p=answerCenters[j],col=j?sea:wine
  text(g,j?'log-det':(v<.41?'p, JC69, K80':'JC69, K80'),p[0],119,col,27,235)
  const a=step(v,0,.92)
  if(a<1){
   const count=120
   for(let k=0;k<count;k++){
    const u=clip(1-a*count/(count-k))
    if(u>0)dot(g,at(p,(k%12-5.5)*17,(floor(k/12)-4.5)*17),5.9*u,sea)
   }
   fade(g,1-a,()=>text(g,'120 / 120',p[0],463,sea,29,253))
  }
 }
 })
}
function lastQuestion(g,x,L,lang){
 const v=step(x,62,62.97)
 closingPlate(g,lang,v,0,step(x,61,61.27))
 if(x<62){
  const u=step(x,61,61.97)
  for(const j of [0,1]){
   const p=answerCenters[j]
   if(u>0&&u<1)ripple(g,at(p,0,0),u,sea,121)
  }
  fade(g,step(x,61,61.27),()=>text(g,L('同質對照','Control'),873,536,gray,25,547))
  return
 }
 fade(g,1-step(x,62,62.3),()=>text(g,L('同質對照','Control'),873,536,gray,25,547))
 const h=step(x,63,63.87)
 for(let i=0;i<2;i++){
  const p=answerCenters[i]
  fade(g,step(v,.65,.98),()=>{
   for(let j=0;j<250;j++){
    const a=step(h,j/360,.302+j/360)
    const pos=tallyPoint(...p,j,97)
    if(a>0)dot(g,pos,3.8*a,gray+'6d',1.1)
   }
   text(g,'?',...p,gold,41,110)
   fade(g,h,()=>text(g,'? / 250',p[0],481,gray,27,205))
  })
 }
}
// Controls address recorded cells only. Show the selected row alongside its matched comparison.
export const lab={
 title:['改一次假設，分割還一樣嗎？','Will the split survive a change of assumptions?'],
 intro:['每行 120 次獨立試驗。實點表示找回 AB | CD。切換原文的六個長度，對照另一情境。','Each row counts 120 trials. Solid dots mean AB | CD returned. Compare both scenarios at each recorded length.'],
 chapter:2,
 controls:[
  {key:'scenario',value:1,label:['情境','Scenario'],options:[[0,'同質對照','Control'],[1,'組成趨同','Convergence']]},
  {key:'size',value:5,label:['位點數','Sites'],options:lengths.map((n,i)=>[i,String(n),String(n)])},
  {key:'method',value:1,label:['距離','Distance'],options:names.map((n,i)=>[i,i===3?'正則化 log-det':i?n:'p 距離',i===3?'Regularized log-det':i?n:'p-distance'])}
 ],
 readout(p){
  const a=read(p),m=names[a.method],f=(100*a.hits/120).toFixed(1)
  return [m+' 找回真正分割 '+a.hits+'/120（'+f+'%）。另一情境為 '+a.matched+'/120。'+(a.wrong?'本格全部選了 AC | BD。':'這是恢復次數。'),
   m+' recovered AB | CD in '+a.hits+'/120 trials ('+f+'%). The other scenario gave '+a.matched+'/120.'+(a.wrong?' All trials here selected AC | BD.':'')]
 }
}
function labDraw(g,s,L){
 const a=read(s.params)
 tallyPlot(g,L,a.scenario,a.size,{hot:a.method,compare:true})
 const t=geometry(274,260,.577,0,a.wrong?1:0)
 tree(g,t,{halo:a.scenario,converge:a.scenario})
 text(g,a.wrong?L('全部選錯','All chose the rival'):L('已知分割','Known split'),274,74,a.wrong?wine:sea,24)
 split(g,274,394,a.wrong?1:0,1,27)
 const row=a.series,c=rowColors[a.method]
 const P=(i,n)=>[84+76*i,542-.72*n]
 line(g,[84,542],[464,542],pale)
 line(g,[84,455.6],[464,455.6],pale,1.6,[4,4])
 for(let i=0;i<6;i++){
  const q=P(i,row[i])
  if(i>0)line(g,P(i-1,row[i-1]),q,c+'70',2,[5,5])
  dot(g,q,5,c)
  if(i===a.size){mark(g,q,gold,7);dot(g,q,13,gold,2)}
  text(g,lengths[i],q[0],569,gray,20,70)
 }
}
export function draw(g,s){
 const L=(a,b)=>loc(s.lang,a,b)
 if(s.params)return labDraw(g,s,L)
 const x=offsets[s.chapter]+s.cue+s.u
 if(x>=61)return lastQuestion(g,x,L,s.lang)
 const k=step(x,6.22,7.09),enlarge=span(x,34.69,35.88,37.18,38.15)
 const center=to(to([...landing,1],small,k),[640,315,.99],enlarge)
 const cut=span(x,.05,.91,2.11,2.93)
 const flip=span(x,21.79,22.56,22.99,23.75)+span(x,27.66,28.51,29.08,29.82)+span(x,36.58,37.59,38.04,38.67)+span(x,43.04,43.94,44.07,44.95)+span(x,47.04,47.86,49.21,49.88)
 const t=geometry(...center,cut,flip)
 const layer=(a,b,fn,spanIn=.32,spanOut=.21)=>fade(g,span(x,a,a+spanIn,b,b+spanOut),()=>fn(g,x,L))
 if(x<7.16)opening(g,t,x,L)
 else {
  const halo=span(x,19.02,19.84,24.06,24.71)+span(x,35.07,35.88,38.21,38.88)+span(x,42.93,43.84,44.62,45.1)+span(x,48.92,49.51,50,50.67)
  const pulse=x>=35&&x<37?step(x%1,.02,.97):x>=49&&x<50?step(x-49):0
  tree(g,t,{halo,converge:halo,pulse})
  fade(g,span(x,35.71,36.28,37.65,38.13),()=>linkTops(g,t,step(x,35.98,36.82),77))
  fade(g,span(x,48.97,49.23,49.82,50.36),()=>linkTops(g,t,step(x,49,49.66),65))
  if(x>=37&&x<38.11)fade(g,span(x,37,37.43,37.8,38.11),()=>line(g,at(t.center,-90*t.k,0),at(t.center,90*t.k,0),gold,3.4,[6,7]))
  const name=span(x,7.2,7.8,13,13.33)+span(x,16,16.34,34.91,35.31)+span(x,37.48,38.15,54,54.46)+step(x,57.1,57.7)
  split(g,t.center[0],497,flip>.5?1:0,name*abs(2*flip-1),30)
  fade(g,span(x,19.09,19.86,23.77,24.15),()=>linkTops(g,t,step(x,19.11,19.91),61))
 }
 if(x<7.16&&x>=6.98)fade(g,step(x,6.98,7.16),()=>traceRoute(g,t,[0,1],step(x,7,7.48),gold))
 if(x>=7.16&&x<13.31)fade(g,1-step(x,12.9,13.28),()=>unfold(g,t,x))
 if(x>13&&x<16.19)fade(g,span(x,13,13.08,15.94,16.07),()=>methods(g,t,x))
 layer(16.06,23.83,trials,.18,.38)
 layer(24,27.89,tickets,.36)
 layer(27.47,29.88,resample,.37,.31)
 layer(30.01,34.74,cloud,.23,.33)
 layer(38.04,40.98,severity,.35,.07)
 layer(40.99,44.78,conditioned,.07,.4)
 layer(45.01,49.82,prefix,.21,.28)
 layer(50,53.79,scale,.29,.34)
 layer(54,57.79,cover,.14,.35)
 layer(58,60.69,limit,.29,.31)

}
