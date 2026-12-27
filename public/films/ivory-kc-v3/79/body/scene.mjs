// The fourth passenger. Persistent FIFO rank connects the pier and the area between steps.
import {visits,probabilities,sample,arrivals,seats,pairs,sum,manifest,trials} from './data.mjs'
export const nativePalette=true,landing=[410,262]
const paper='#FBF6E9',ink='#231F23',pale='#67595A',wine='#7A1E3A',gold='#875607',teal='#086C70',gray='#BBAFA3',blue='#514287'

const {PI,cos,sin,round,abs,max,min}=Math,tau=PI*2

const U=v=>max(0,min(1,v)),M=(a,b,v)=>a+(b-a)*v,P=(a,b,v)=>a.map((x,i)=>M(x,b[i],v))

const S=(t,a,b)=>{const v=U((t-a)/(b-a));return v*v*(3-2*v)},W=(t,a,b,c,d)=>S(t,a,b)*(1-S(t,c,d))

const say=(L,z,e)=>L==='zh'?z:L==='en'?e:z+' · '+e

const fmt=n=>round(n).toLocaleString('en-US')

const rad=([x,y],r,a)=>[x+r*cos(a),y+r*sin(a)]

function layer(g,a,f){if(a<=0)return;g.save();g.globalAlpha*=U(a);f();g.restore()}

function at(g,[x,y],s,f){if(s<=0)return;g.save();g.translate(x,y);g.scale(s,s);f();g.restore()}

function text(g,s,x,y,size=30,c=ink,w=1160){

 g.font='500 '+size+'px "Microsoft JhengHei","Segoe UI Symbol","PingFang TC",Arial,sans-serif'

 g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(String(s),x,y,w)

}

function rect(g,x,y,w,h,c){if(w>0&&h>0){g.fillStyle=c;g.fillRect(x,y,w,h)}}

function stroke(g,c,w,d=[]){g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';g.setLineDash(d);g.stroke();g.setLineDash([])}

function line(g,a,b,c=ink,w=2,d){g.beginPath();g.moveTo(...a);g.lineTo(...b);stroke(g,c,w,d)}

function path(g,v,c=ink,w=2,f=null,d){g.beginPath();v.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));if(f){g.closePath();g.fillStyle=f;g.fill()}stroke(g,c,w,d)}

function trace(g,fn,u,c,w=3,d,n=65){if(u>0)path(g,Array.from({length:n+1},(_,i)=>fn(i*u/n)),c,w,null,d)}

function disc(g,p,r,c){if(r<=0)return;g.beginPath();g.arc(...p,r,0,tau);g.fillStyle=c;g.fill()}

function ring(g,p,r,c,w=2,d){if(r<=0)return;g.beginPath();g.arc(...p,r,0,tau);stroke(g,c,w,d)}

function glow(g,p,r,c){disc(g,p,r*2.1,c+'20');disc(g,p,r+2,paper);disc(g,p,r,c)}


const seq=n=>Array.from({length:n},(_,i)=>i),four=seq(4),twelve=seq(12)
const tip=(g,k,L,z,e,y=49,size=30,c=wine)=>layer(g,k,()=>text(g,say(L,z,e),640,y,size,c))
function arc(p,r,t,h=58){const v=P(p,r,t);v[1]-=4*h*t*(1-t);return v}
const spot=(g,p,i,r=13)=>{if(i===3){const z=r/10;ring(g,p,r+5*z,gold,2.8*z);disc(g,p,r,paper);disc(g,p,r-z,gold)}else disc(g,p,r,teal)}
function water(g,t,y,strength=1){
 layer(g,strength,()=>{
  for(let k=0;k<4;k++)trace(g,u=>[72+1136*u,y+10*k+4*sin(54*u+k*.8-4*t)],1,[teal,teal+'70',teal+'40',gray+'80'][k],2.5,[],130)
 })
}
const berth=(x,y,n,j,s=1)=>[x+(j-(n-1)/2)*40*s,y-28*s]
function ferry(g,x,y,n,s=1,c=wine,aboard=[],pulse=0){
 const w=(n-1)*20+37
 at(g,[x,y],s,()=>{
  path(g,[[-w-23,0],[-w+8,27],[w-15,27],[w+18,12],[w+27,-2]],c,2,c)
  line(g,[-w+15,15],[w-8,15],paper,3.1)
  path(g,[[-w,-1],[-w,-51],[-w+10,-61],[w-8,-61],[w+9,-2]],c,3,paper)
  line(g,[-w-4,-61],[w-4,-61],c,6)
  line(g,[-w+18,-62],[-w+18,-82],c,3)
  path(g,[[-w+18,-83],[-w+42,-76],[-w+18,-71]],c,2,c)
  for(let j=0;j<n;j++){
   const p=berth(0,0,n,j)
   ring(g,p,15,c,2.6)
   if(aboard[j]!=null)spot(g,p,aboard[j],10)
   if(pulse)ring(g,p,16+6*pulse,gold+'80',2)
  }
 })
}
function bridge(g,q,k){
 layer(g,k,()=>{
  const y=342
  for(const x of [288,992]){
   for(const j of [-1,1])for(const i of seq(7))line(g,[x,120+11*i],[x+j*(172-i*20),y],gray,1.7)
   path(g,[[x-10,y+55],[x-6,104],[x+6,104],[x+10,y+55]],pale,2,paper)
  }
  line(g,[85,y],[1195,y],pale,8)
  for(let j=0;j<4;j++)line(g,[387+168*j,y],[387+168*j,y+60],pale,6)
  water(g,q,410)
 })
}
const lane=i=>[232+272*i,472]
const start=i=>[158+84*i,262]
const stack=(i,j)=>[lane(i)[0]+(j%3-1)*56,319-55*Math.floor(j/3)]
const seat=(i,j)=>berth(...lane(i),3,j)
const choices=[wine,teal,blue,gold]
function mixBoard(g,L,q,rev=false){
 const f=rev?S(q,59,59.96):S(q,8.47,9.18)
 const k=rev?1-S(q,62.12,62.8):1-S(q,12.33,12.64)
 const y=rev?198:267,x=[131,1133]
 layer(g,k*f,()=>{
  tip(g,S(f,.47,.94),L,'原型抽樣機率','Model sampling probabilities')
  let z=0
  const on=rev?1:S(q,8.83,10.83)
  probabilities.forEach((v,i)=>{
   const x0=M(...x,z),x1=M(...x,z+v),c=choices[i]
   rect(g,x0+2,y-28,max(0,min(x1,M(...x,on))-x0-4),56,c)
   layer(g,S(on,z,z+v),()=>{
    text(g,round(100*v)+'%',(x0+x1)/2,y,30,paper)
    text(g,'ABCD'[i],(x0+x1)/2,y-64,32,c)
   })
   z+=v
  })
  if(rev){
   const split=S(q,60,60.95),r=S(q,61,61.93)
   for(const i of seq(100)){
    const p=P([640,230],[145+(i%20)*34,283+49*Math.floor(i/20)],S(split,0,.53+i*.004))
    if(split>0){disc(g,p,9*S(split,0,.32),pale);layer(g,S(r*100,i,i+1),()=>disc(g,p,9,choices[i<40?0:i<70?1:i<90?2:3]))}
   }
   layer(g,S(split,.4,1),()=>{
    text(g,'100 × 100 = 10,000',985,365,35,wine)
    text(g,say(L,'每點一百名','100 agents per dot'),986,417,23,pale,412)
   })
   tip(g,S(q,60.91,61.38),L,'期望組成','Expected mix',555)
  }else{
   for(const [i,j] of sample.entries()){
    const p=131+1002*(sum(probabilities.slice(0,j))+probabilities[j]/2)
    const a=S(q,10.91+.09*i,11.25+.09*i)
    if(a)disc(g,arc([p,y],[208+96*i,432],a,-32),19*a,choices[j])
   }
   tip(g,S(q,11.76,12.05)*(1-S(q,12.19,12.53)),L,'假設樣本   A = 5 / 10','Example draw   A = 5 / 10',537,30,ink)
  }
 })
}
function demand(g,q,L){
 const f=S(q,3.72,4.48),r=S(q,5.78,6.51),a=S(q,4,4.8),b=S(q,5.05,5.8)
 bridge(g,q,1-r)
 layer(g,1-f,()=>{
  for(const i of four)ferry(g,lane(i)[0],462+4*sin(q*4+i),3,.91,wine,[],W(q,1.88+.16*i,2.1+.16*i,2.24+.16*i,2.43+.16*i))
  for(const i of twelve)if(i!==3)spot(g,[start(i)[0],262-19*W(q,1+i*.044,1.16+i*.044,1.22+i*.044,1.48+i*.044)],i,17)
  tip(g,1-S(q,2.68,2.93),L,'十二位乘客','12 passengers')
  tip(g,S(q,2.95,3.21)*(1-S(q,3.56,3.83)),L,'澳門旅客需求','Visitor demand in Macau')
  tip(g,S(q,2.19,2.92)*(1-S(q,3.69,4.06)),L,'教學示例    4 × 3 = 12','Illustration    4 × 3 = 12',555,33,ink)
 })
 layer(g,1-r,()=>{
  const T=a+b
  const turn=t=>[410+465*sin(PI*t),262-94*sin(tau*t)]
  trace(g,turn,min(T,1),teal,4,[9,8])
  trace(g,t=>turn(1-t),b,wine,4)
  layer(g,f,()=>line(g,[667,130],[667,329],gold,3,[7,7]))
  const tipPt=turn(a>=1?1-b:a)
  spot(g,tipPt,3,18)
  layer(g,1-f,()=>ring(g,tipPt,27+11*sin((q-1)*PI)**2,gold+'70',3))
  tip(g,S(f,.16,1)*(1-S(r,.02,.50)),L,'同一位旅客','One visitor')
  for(let j=0;j<2;j++){
   const hit=S(j?b:a,.20,.32)
   layer(g,hit*(1-S(r,.03,.52)),()=>{disc(g,[596+j*88,489],16,gold);ring(g,[596+j*88,489],26,gold,2)})
  }
  tip(g,S(a,.29,.55)*(1-S(r,0,.51)),L,'入境人次   '+(b>.19?'2':'1'),'Arrivals   '+(b>.19?'2':'1'),563,34,ink)
 })
 const R=S(q,8.03,8.9)
 layer(g,r*(1-R),()=>{
  tip(g,S(r,.59,1)*(1-S(q,8.1,8.45)),L,'澳門 2024 年入境旅客人次','Macau visitor arrivals in 2024')
  const ratio=visits[0]/sum(visits),l=114,x=114+1052*ratio
  const end1=M(l,x,S(q,5.95,6.62)),end2=M(x,1166,S(q,6.62,7.14))
  rect(g,l,251,end1-l,66,teal);rect(g,x,251,end2-x,66,wine)
  for(const i of [0,1]){
   const X=i?(1166+x)/2:(l+x)/2,c=i?wine:teal
   layer(g,S(q,6.46+i*.53,6.75+i*.53),()=>{
    text(g,fmt(visits[i]),X,284,40,paper)
    text(g,say(L,...(i?['過夜','Overnight']:['不過夜','Same-day'])),X,193,30,c)
   })
  }
  for(const j of [l,1166])trace(g,t=>[M(j,640,t),346+69*sin(t*PI*.5)],S(q,7.06,7.82),gold,3)
  layer(g,S(r,.60,1),()=>text(g,fmt(sum(visits)),640,474,57,ink))
  layer(g,S(q,7.85,8.32),()=>{trace(g,t=>[640+255*t,519+29*sin(PI*t)],S(q,7.86,8.55),pale,3,[6,7]);text(g,say(L,'碼頭？','Pier?'),1001,536,32,wine)})
 })
 const v=W(q,7.99,8.47,8.94,9.18)
 layer(g,v,()=>{const s=S(q,8.01,9.16);line(g,[M(114,131,s),M(284,267,s)],[M(1166,1133,s),M(284,267,s)],gray,3)})
 mixBoard(g,L,q)
}

const cueTime=[18,20,21.38,22.28],arrivalTime=[16.96,19.2,21.01,22]
function lineUp(g,q,L){
 const p=S(q,12.34,13.06)
 const shift=[S(q,15.06,15.9),S(q,16,16.84)]
 const even=S(q,13.92,14.63)*(1-S(q,14.85,15.36))
 const catchup=S(q,23.42,24)
 const dock=S(q,16.72,17.31)
 const step=cueTime.map((t,i)=>S(q,t,t+(i<2?.82:.62)))
 const arrive=arrivalTime.map((t,i)=>S(q,t,t+(i===1?.65:.36)))
 const front=trials[0].rows
 layer(g,p,()=>{
  water(g,q,501,1-catchup)
  for(const i of four){
   const [x,y]=lane(i)
   const fy=M(y,502,catchup)
   ferry(g,x,fy,3,M(1,.69,catchup),wine,catchup===1?seq(3).map(j=>i*3+j):[],even*.55)
   const n=i===0?3+3*shift[0]:i===1?3+shift[1]:i===2?3-shift[1]:3-3*shift[0]
   const v=i===1||i===2?shift[1]:shift[0]
   layer(g,(1-dock)*(1-4*v*(1-v))**3,()=>text(g,'+'+round(n),x,139,39,teal))
   const r=front[i]
   layer(g,S(step[i],.86,1)*(1-S(catchup,0,.39)),()=>{
    const z=S(q,22.95+.19*i,23.27+.19*i)
    text(g,'Q = '+r.q,x,140,34,r.q===4?wine:ink)
    line(g,[x-47,176],[x-47+94*z,176],r.q===4?wine:gold,4)
   })
  }
  for(let j=0;j<12;j++){
   const d=Math.floor(j/3),idx=j%3,initial=stack(d,idx)
   const t=j<3?0:j<6?shift[0]:shift[1]
   const target=j<6?stack(0,j):j<10?stack(1,j-6):stack(2,j-10)
   // Draw rank order in two rows of three. A new row extends the line.
   let pos=arc(P(initial,seat(d,idx),even),target,t,30)
   if(j>=6){
    const stage1=j<9?initial:stack(3,idx)
    const f1=j<9?stack(1,idx):stack(2,idx)
    pos=arc(P(stage1,seat(d,idx),even),f1,shift[0],28)
    pos=arc(pos,target,shift[1],28)
   }
   if(dock){
    const group=j<6?0:j<10?1:2
    let pp=target
    for(let t=group;t<=d;t++){
     const row=stack(t,j-3*t)
     pp=arc(pp,row,arrive[t],26)
     if(t===d)pp=arc(pp,seat(t,idx),step[t],-18)
     else pp=P(pp,stack(t,j-3*(t+1)),step[t])
    }
    pos=P(pos,pp,dock)
   }
   const dest=berth(lane(d)[0],502,3,idx,.69)
   if(catchup<1)spot(g,P(pos,dest,catchup),j,M(M(15,9,Math.max(even,step[d])),6.9,catchup))
  }
  const tipHere=(a,b,z,e)=>tip(g,W(q,a,a+.29,b-.22,b),L,z,e)
  tipHere(12.69,15,'示例到達人數','Illustrative arrivals')
  tipHere(15,17,'移動到達批次','Shift arrival groups')
  tipHere(17,18.8,'先到先登船','First come, first served')
  tipHere(18.8,20,'等候 3 + 新到 4 = 7','Waiting 3 + new 4 = 7')
  tipHere(20,21,'7 − 3 = 4','7 − 3 = 4 left')
  tipHere(21,22,'4 + 2 − 3 = 3','4 + 2 − 3 = 3 left')
  tipHere(22,22.98,'3 + 0 − 3 = 0','3 + 0 − 3 = 0 left')
  tipHere(22.98,23.93,'開船後等候人數','Waiting after departure')
  tip(g,W(q,14.19,14.66,14.83,15.15),L,'全數登船    Q = 0','All aboard    Q = 0',568,29,teal)
  tip(g,W(q,15.3,15.76,16.8,17.24),L,'總數    12 人    12 座','12 people    12 seats',568,28,ink)
  tip(g,W(q,22.89,23.48,23.69,23.99),L,'座位使用率   12 / 12','Seats used   12 / 12',568,29,wine)
 })
}
// A band lasts one interval. Area is measured in passenger intervals.
// The square inside each layer is a unit counter, not another passenger.
function diagram(g,L,opts){
 const {m,h=0,A=1,B=1,I=1,F=1,H=0,bars=1,move=0,prev=null,showSeats=1,hi=0,edge=1,mark=0,light=-1,queues=0}=opts
 const x0=M(96,106,h),step=M(272,161,h),x=i=>x0+step*i,y=j=>426-j*24
 const last=m.rows[3]
 const blend=(r,i,key)=>prev?M(prev.rows[i][key],r[key],move):r[key]
 const still=prev?(1-4*move*(1-move))**3:1
 const qWidth=step-1
 layer(g,bars,()=>{
  for(let j=0;j<13;j+=3){
   line(g,[x0,y(j)],[x(4),y(j)],gray,1.6,[5,7])
   text(g,j,x0-31,y(j),22,pale)
  }
  for(let i=0;i<5;i++)line(g,[x(i),y(0)],[x(i),y(12)],gray,1.2,[4,7])
 })
 for(let i of four){
  const r=m.rows[i],X=x(i),c=X+step/2,k=blend(r,i,'A'),v=blend(r,i,'B')
  if(i<3){
   rect(g,X+.5,y(k),qWidth*I,(k-v)*24,wine+'22')
   if(prev&&v>prev.rows[i].B)rect(g,X+.5,y(v),qWidth,24*(v-prev.rows[i].B),gold+'32')
   for(let j=0;j<12;j++){
    const a=U(min(k-j,j+1-v))*S(F*16,j+1.12*i,j+1.12*i+1)
    const color=j===3?gold:wine
    layer(g,a,()=>{
     rect(g,c-10,y(j+.5)-10,20,20,color)
     if(j===3)ring(g,[c,y(3.5)],14,gold,2)
     if(light===i)ring(g,[c,y(j+.5)],14,gold,1.8)
    })
   }
  }else if(last.q>0){
   layer(g,I*U((k-v)/last.q),()=>{

    for(let j=0;j<last.q;j++)ring(g,[c,y(v+j+.5)],8,wine,3)
   })
  }
  for(let j of [0,1]){
   const V=j?B:A,value=j?v:k,ck=j?'B':'A',col=j?wine:teal
   const prog=U(V*4-i)
   const prevVal=i>0?blend(m.rows[i-1],i-1,ck):0
   if(prog>0){
    const entry=M(y(prevVal),y(value),S(prog,0,.29))
    line(g,[X+(j?-2:2),y(prevVal)],[X+(j?-2:2),entry],col,3)
    const end=M(X,X+step,S(prog,.27,1))
    const bar=y(value)+(j?3:-3)
    if(prog>.27)line(g,[X,bar],[end,bar],col,5)
    if(prog<1)glow(g,prog<=.27?[X,entry]:[end,bar],7,col)
    layer(g,S(prog,.41,1)*still,()=>text(g,round(value),c,y(value)+(j?23:-23),26,col))
   }
  }
  if(hi>0&&k>v){
   const xx=c+.26*step,e=M(y(k),y(v),hi)
   line(g,[xx,y(k)],[xx,e],gold,3)
   for(const p of [y(k),e])line(g,[xx-7,p],[xx+7,p],gold,3)
  }
  const msize=M(.69,.54,h)
  layer(g,showSeats,()=>{
   for(const [rr,t] of prev?[[prev.rows[i],1-move],[r,move]]:[[r,1]]){
    layer(g,t,()=>{
     const spots=seq(rr.taken).map(j=>rr.B-rr.taken+j)
     ferry(g,c,502,rr.s,msize,wine,spots)
    })
   }
  })
  layer(g,queues*still,()=>text(g,'Q = '+round(k-v),c,539,25,k>v?wine:ink))
 }
 if(mark>0&&mark<1){
  const [i,j]=opts.transfer
  const p=arc([x(i+.5),458],[x(j+.5),458],mark,45)
  glow(g,p,10,gold)
 }
 if(H>0){
  const V=M(640,425,h)
  layer(g,H,()=>{
   text(g,say(L,'累計到達','Arrivals'),V-M(186,159,h),50,27,teal,265)
   text(g,say(L,'累計登船','Boardings'),V+M(186,159,h),50,27,wine,272)
  })
 }
}

const plan=[0,31.08,34.02,38.04,40.24,42.13]
const point=(cx,cy)=>[829+141*(cx-3),456-cy*29]
function pareto(g,L,q,h){
 const fade=W(q,35.85,36.12,41.58,41.86)
 layer(g,fade,()=>{
  const cap=S(q,39.85,40.73)
  const X=point(3+2*(1-cap)+1*cap,0)[0]
  rect(g,X+2,127,1129-X,331,wine+'10')
  layer(g,cap,()=>{
   line(g,[X,130],[X,454],wine,3,[5,8])
   text(g,'≤ 4',X+54,160,26,wine)
  })
  const maxU=S(q,35.64,36.29)
  line(g,[801,456],[801,M(456,141,maxU)],ink,2.4)
  line(g,[801,456],[M(801,1157,maxU),456],ink,2.4)
  text(g,say(L,'等候格數','Waiting squares'),972,90,25,wine,414)
  text(g,say(L,'最大船座位數','Largest boat'),971,548,25,teal,403)
  for(let i=3;i<=5;i++)text(g,i,point(i,0)[0],490,25,ink)
  const du=S(q,36.97,37.76)
  const drop=S(q,38.1,38.92)
  const up=S(q,40.87,41.74)
  for(const [i,r] of trials.entries()){
   const p=point(r.largest,r.total)
   const u=S(q,...[[36.06,36.46],[36.38,36.72],[36.68,36.99],[38.23,39.01]][i])
   const pr=arc(i===3?point(4,5):[667,305],p,u,22)
   if(i===3&&u>0)line(g,point(4,5),pr,gold,3,[5,7])
   if(i===2&&du>0)line(g,point(4,7),P(point(4,7),p,du),wine,3)
   if(i===2&&up>0)line(g,point(3,10),P(point(3,10),p,up),teal,3)
   layer(g,u,()=>{
    const c=i===1&&du>.6||i===3&&cap>.6?pale:i===0?teal:wine
    glow(g,pr,9,c)
    if(i===1||i===3){
     const s=i===1?du:cap
     for(let j of [-1,1])line(g,[p[0]-15*s,p[1]+15*s*j],[p[0]+15*s,p[1]-15*s*j],ink,3.1)
    }else ring(g,p,18+up*5,gold,2+up*2)
    layer(g,S(u,.69,1),()=>text(g,r.total,p[0]+39,p[1]-1,28,c))
   })
  }
  if(drop>0&&drop<1)ring(g,point(4,5),18+18*drop,gold,3)
 })
}
function plot(g,q,L){
 const h=S(q,35.25,36.13)*(1-S(q,41.93,42.56))
 const A=S(q,24.05,25.9),B=S(q,25.98,26.98),I=S(q,26.96,27.78),F=S(q,27.98,28.93)
 let idx=0
 for(let i=1;i<plan.length;i++)if(q>=plan[i])idx=i
 const move=idx?S(q,plan[idx],plan[idx]+.86):1
 const schedules=[...trials,trials[2],manifest(1,2)]
 const prev=idx?schedules[idx-1]:null
 const m=schedules[idx]
 const show=q<24.37?S(q,24.03,24.37):1
 const t=W(q,26.97,27.84,28.97,29.36)
 const active=q>29.02&&q<29.92?Math.floor((q-29)*3):-1
 diagram(g,L,{m,h,A,B,I,F,hi:t,H:show,bars:show,move,prev,mark:idx>0&&idx<5?move:0,transfer:[null,[3,0],[3,1],[2,0],[0,2]][idx],light:active,queues:S(q,42.95,43.63)})
 pareto(g,L,q,h)
 const cap=(k,label,en=label,c=ink)=>layer(g,k,()=>text(g,label===en?label:say(L,label,en),M(640,428,h),565,31,c,M(1120,646,h)))
 cap(W(q,24.42,25.05,25.7,25.97),'6 → 10 → 12 → 12')
 cap(W(q,26.36,26.91,27.07,27.35),'3 → 6 → 9 → 12')
 cap(W(q,27.35,27.79,28.59,28.96),'Q = A − B')
 cap(W(q,29,29.68,29.88,30.1),'3 + 4 + 3 = 10')
 cap(W(q,30.1,30.64,30.85,31.07),'10 × 10 = 100 人分鐘','10 × 10 = 100 person-min')
 const status=W(q,31.96,32.26,33.88,34)+W(q,34.89,35.16,37.85,38)+W(q,38.92,39.29,39.85,40.14)+W(q,41.1,41.32,41.71,41.99)
 const ready=idx&&move===1?m:idx?prev:m
 cap(status*(idx&&move!==1?0:1),'最大 '+ready.largest+' 座    等候 '+ready.total+' 格','Peak '+ready.largest+' seats    Wait '+ready.total,wine)
 for(const [j,x] of [[1,31],[2,34],[3,38]]){
  const a=trials[j-1],b=trials[j]
  for(let i of four){
   const r=a.rows[i],l=b.rows[i]
   if(r.B===l.B)continue
   const T=S(q,x+.25,x+1.14)
   layer(g,4*T*(1-T),()=>{
    const base=M(96,106,h)+M(272,161,h)*(i+.5)
    const point=[base+25*sin(PI*T),426-(r.B+.5+T)*24]
    ring(g,point,11+6*T,gold,3)
   })
  }
 }
 for(let j of four)if(q>=32&&q<34){
  const p=[232+272*j,462],f=W(q,32+j*.2,32.14+j*.2,32.36+j*.2,32.56+j*.2)+W(q,33.01,33.57,33.62,33.96)*(j===0)
  layer(g,f,()=>ring(g,p,55,gold,3))
 }
 const s=S(q,42.98,43.87)
 if(s)for(let i of [0,1]){
  const p=berth(lane(i)[0],502,4,3,.69)
  ring(g,p,12+9*s,gold,1+2*s)
 }
 const edge=S(q,43.9,44.76)
 if(edge){
  trace(g,t=>[1050+109*t,160-14*t],edge,wine,3,[5,7])
  layer(g,edge,()=>text(g,'?',1162,148,33,wine))
 }
}

function sign(g,p,s){
 at(g,p,s,()=>{
  line(g,[0,0],[0,-102],pale,7)
  rect(g,-67,-99,134,71,teal)
  for(let i of four){
   disc(g,[-46+30*i,-70],5.5,paper)
   line(g,[-53+30*i,-50],[-38+30*i,-50],paper,4)
  }
 })
}
function trial(g,L,q){
 const raise=S(q,44.52,45.66)
 const fork=S(q,46.88,47.86)
 const table=S(q,48.79,49.73)
 const delta=S(q,50.96,51.86)
 const carry=S(q,52.88,53.84)
 const jetty=P([232,490],[269,312],raise)
 const signpos=P([1048,292],[585,jetty[1]-5],raise)
 const F=P(signpos,[530,176],fork)
 layer(g,1-table,()=>{
  ferry(g,...jetty,M(4,4,raise),.69+.41*raise,wine,[0,1,2])
  const t=W(q,45.91,46.38,46.76,47.32)
  tip(g,W(q,45.23,45.59,46.71,46.89),L,'告示令乘客早到？','Does the sign bring earlier arrivals?')
  water(g,q,jetty[1]+57,raise*(1-fork))
  for(const i of [1,-1]){
   const v=u=>[446+580*u,jetty[1]-42+fork*i*124*S(u,.02,.77)]
   trace(g,v,raise,i<0?teal:gray,3.7,i<0?[]:[8,6])
   for(let j of seq(6)){
    const a=S(q,45.14+j*.105,46.1+j*.105)
    const spot=P(v(1),v(.48+j*.082),a)
    layer(g,a*(i<0?1:0),()=>disc(g,spot,10,i===1?pale:teal))
   }
  }
  layer(g,t,()=>{
   for(let j=0;j<6;j++){
    const x=573+j*91,y=127+16*sin(j+q*3)
    line(g,[x,89],[x,y],gold,2)
    disc(g,[x,y],19,wine)
    line(g,[x,y+19],[x,y+37],gold,3)
   }
   text(g,say(L,'節慶','Festival'),390,148,32,gold)
  })
  layer(g,fork*(1-S(table,0,.4)),()=>{
   text(g,say(L,'首班前到達人數','Arrivals by departure'),640,47,30,wine)
   text(g,say(L,'原狀','Usual'),830,461,28,pale)
   text(g,'?',1102,393,48,wine)
   text(g,'6',1102,151,48,teal)
  })
  layer(g,W(q,47.91,48.47,48.99,49.52),()=>{
   line(g,[1102,189],[1102,M(189,354,S(q,48,48.64))],gold,3,[8,9])
   text(g,'6 − ? = ?',640,553,35,wine)
  })
 })
 sign(g,P(F,[339,159],table),raise*M(.82,.59,table))
 const make=S(q,49.82,50.78)
 layer(g,S(table,.44,1),()=>{
  tip(g,1,L,'假設的四對日子','Four invented pairs of days',47,27,wine)
  text(g,say(L,'原狀','Usual'),844,129,27,pale)
  for(const [i,[r,s]] of pairs.entries()){
   const u=S(table,.07*i,.65+.1*i)
   const y=207+i*84
   const t=S(make,0,.49+.16*i)
   const shift=S(delta,0,.46+.18*i)
   const z=M(213,541,shift)
   line(g,[158,y],[158+858*u,y],gray,1.3,[4,7])
   const flip=i===1||i===2
   const c=flip?teal:wine
   const pos=[130+27*sin(PI*u),y-45*sin(PI*u)]
   if(u)disc(g,pos,18*u,c)
   layer(g,u,()=>text(g,'ABCD'[i],...pos,23,paper))
   for(const j of seq(max(r,s))){
    const e=j<min(r,s),color=e?gray:j<r?teal:wine
    if(j<r)layer(g,t,()=>disc(g,[z+j*47,y-9*shift],13,e?teal:color))
    if(j<s)layer(g,t,()=>ring(g,[M(716,z,shift)+j*47,y+9*shift],14,e?pale:color,3))
   }
   layer(g,t*(1-shift),()=>{text(g,r,517,y,30,teal);text(g,s,959,y,30,pale)})
   layer(g,shift,()=>text(g,(r>s?'+':'')+(r-s),1047,y,32,r>s?teal:wine))
  }
  layer(g,S(q,51.92,52.55),()=>{
   text(g,'(2 + 1 − 1 + 2) / 4 = +1',640,554,34,wine)
   const pulse=S(q,52.2,52.94)
   trace(g,t=>[1095+63*sin(PI*t),207+254*t],pulse,gold,3)
  })
  layer(g,carry,()=>{
   for(let j=0;j<3;j++){
    const a=t=>[288+58*sin(t*PI),207+84*(j+t)]
    trace(g,a,carry,wine,3,[6,5])
    glow(g,a(carry),6,wine)
   }
  })
 })
}
function records(g,L,q){
 const arr=S(q,53.54,54.48),pivot=S(q,55,55.94),test=S(q,55.9,56.55)
 const dates=S(q,56.92,57.93),side=S(q,57.92,58.54),end=S(q,58.91,59.76)
 const p=P([339,159],[138,376],arr)
 sign(g,p,.59*(1-test)*(1-side))
 layer(g,S(arr,.49,1)*(1-S(test,0,.46)),()=>{
  tip(g,1,L,'第二班','Second sailing')
  const x=M(898,1003,pivot)
  ferry(g,x,369,3,1.5)
  for(const j of seq(7)){
   let u=[272+j%4*105,296+103*Math.floor(j/4)]
   if(j<3)u=arc(u,berth(x,369,3,j,1.5),pivot,100)
   else u=P(u,[270+(j-3)*116,317],pivot)
   spot(g,u,j+3,18-4*(j<3?pivot:0))
  }
  layer(g,arr*(1-S(pivot,0,.45)),()=>text(g,say(L,'登船前','Before')+'    7',418,191,35,ink))
  layer(g,S(pivot,.9,1),()=>text(g,say(L,'開船後','After')+'    4',434,191,35,wine))
  line(g,[93,449],[1190,449],teal,4)
  layer(g,W(q,54.31,54.87,54.95,55.21),()=>text(g,'3 + 4 = 7',640,553,36,teal))
  layer(g,S(q,55.72,55.95),()=>text(g,'7 − 3 = 4',640,553,36,wine))
 })
 layer(g,(1-S(end,0,.51))*S(test,.53,1),()=>{
  const actual=[3,4,5,4,4,6,5,3]
  const ex=i=>138+142*i,ey=a=>444-a*45
  const model=[5,5,4]
  tip(g,1-S(side,0,.43),L,'假設的每日首班到達人數','Example first-boat arrivals by day')
  tip(g,S(side,.5,1),L,'影子模擬','Shadow schedule')
  const h=4+dates*3
  line(g,[93,444],[1175,444],pale,2)
  for(const j of [0,3,6])text(g,j,64,ey(j),23,pale)
  line(g,[ex(4.5),117],[ex(4.5),440],gold,3,[6,6])
  for(let i of seq(8)){
   const f=i<5?S(test,.03*i,.57+.09*i):S(h,i-.89,i-.08)
   const y=ey(actual[i])
   rect(g,ex(i)-28,444-(444-y)*f,56,(444-y)*f,teal+'45')
   layer(g,f,()=>disc(g,[ex(i),y],9,teal))
   if(i>=5){
    layer(g,S(q,56.43,56.9),()=>{
     const z=ey(model[i-5])
     ring(g,[ex(i),z],14,wine,3.5)
     line(g,[ex(i)-29,ey(4)],[ex(i)+29,ey(4)],gold,4,[7,6])
     layer(g,side,()=>{
      ferry(g,ex(i),492,4,.49,wine,seq(min(4,actual[i])))
      for(let j=0;j<actual[i]-4;j++)disc(g,[ex(i)+32*j-15,407],8,wine)
     })
    })
   }
  }
  for(const [i,z,e,c] of [[0,'到達','Actual',teal],[1,'預測','Forecast',wine],[2,'基準','Baseline',gold]]){
   const x=274+i*350
   layer(g,i===0?1:S(q,56.41,56.78),()=>{
    text(g,say(L,z,e),x,555,27,c,275)
    if(!i)disc(g,[x-133,555],10,c)
    if(i===1)ring(g,[x-137,555],12,c,3)
    if(i===2)line(g,[x-151,555],[x-114,555],gold,4,[7,6])
   })
  }
 })
}

function epilogue(g,q,L){
 const k=S(q,62.1,62.92)
 layer(g,k,()=>{
  const x=S(q,63.53,64.7)
  water(g,min(q,64.97),501)
  const focus=W(q,62.74,63.33,63.56,64.13)
  for(const i of [0,1])layer(g,focus,()=>{const X=318+i*596;const p=[X-85+170*S(q,62.83,63.7),239];ring(g,p,24,gold,3);line(g,[p[0],p[1]+25],[X,330],gold,2,[3,6])})
  const pair=[0,1]
  for(const i of pair){
   const X=M(318+i*596,lane(i)[0],x)
   ferry(g,X,M(386,472,x),3,M(1.42,1,x))
   for(let j of seq(3)){
    spot(g,arc([X+(j-1)*85,239],stack(0,i*3+j),x,18),i*3+j,15)
   }
  }
  for(let i of [2,3])layer(g,x,()=>ferry(g,...lane(i),3))
  for(let j=6;j<12;j++)layer(g,x,()=>spot(g,stack(j<10?1:2,j<10?j-6:j-10),j,15))
  tip(g,S(k,.9,1)*(1-S(x,0,.41)),L,'當地客流與容量','Local arrivals and capacity')
  tip(g,S(x,.5,1),L,'第 4 位乘客','The fourth passenger')
  const r=S(q,64.16,64.96)
  layer(g,r,()=>ring(g,stack(0,3),27+11*(1-r),gold,3))
 })
}
export function answer(g,L,a,b,c,d){
 const front=S(a,0,.87),next=S(b,0,.67),chart=S(b,.68,1)
 const swap=S(c,.03,.89)
 layer(g,1-chart,()=>{
  water(g,64.97+front+next,501)
  for(let i of four)ferry(g,...lane(i),3)
  for(let j of twelve){
   const i=j<6?0:j<10?1:2
   const initial=stack(i,j<6?j:j<10?j-6:j-10)
   const dest=j<3?seat(0,j):j<6?seat(1,j-3):stack(i,(j<10?j-6:j-10)+3*(j<10?1:0))
   let r=j<3?front:next
   let mid=j>=3&&j<6?P(initial,stack(0,j-3),front):initial
   spot(g,arc(mid,dest,r,25),j,j<6?M(15,9,r):15)
  }
  tip(g,1-S(chart,0,.43),L,'第 4 位乘客','The fourth passenger')
  layer(g,1-front,()=>ring(g,stack(0,3),27,gold,3))
  tip(g,S(front,.81,1)*(1-next),L,'還有 3 人','3 waiting',565)
 })
 layer(g,chart,()=>{
  diagram(g,L,{m:trials[1],prev:trials[0],move:swap,transfer:[3,0],mark:swap,H:S(chart,.52,1),hi:d})
  tip(g,S(chart,.62,1)*(1-S(c,.04,.16)),L,'金點等一格','Gold waits 1 interval',563)
  layer(g,S(c,.88,1)*(1-S(d,.06,.4)),()=>text(g,'10 − 3 = 7',640,561,36,wine))
  tip(g,S(d,.42,.95),L,'示例    等候 10 → 7 格','Example    Wait 10 → 7 squares',565,30,ink)
 })
}
const options=(zh,en,a)=>a.map((v,i)=>[i,zh[i]+'   '+v.join(' / '),en[i]+'   '+v.join(' / ')])
const squares=n=>n+(n===1?' square':' squares')
export const lab={
 title:['十二位乘客和十二個座位','Twelve passengers and twelve seats'],
 intro:['假設每班開出時有一批乘客抵達，先到先登船。改變各班人數和座位。每一格代表一個人等一個班距。末班後空心圓代表仍在等候的人，餘下等候時間未知。','At each departure new passengers join the back of the line. Change arrivals and seats. Each square is one passenger waiting one interval. Open circles after the last departure mark unfinished waits.'],
 chapter:2,
 controls:[{key:'pattern',label:['各班新到人數','New arrivals by sailing'],value:0,options:options(['早段','平均','後段','兩峰'],['Early','Steady','Late','Two peaks'],arrivals)},
 {key:'mode',label:['各班座位','Seats by sailing'],value:0,options:options(['平均','前移一座','前移兩座','首班五座','後段'],['Equal','Move one','Move two','Five first','Late'],seats)}],
 readout({pattern,mode}){
  const m=manifest(pattern,mode)
  const {peak,boarded,missed,left,largest}=m
  return ['最大一班 '+largest+' 座。已登船 '+boarded+' 人，開船後最多 '+peak+' 人等候。'+(left?'末班後尚有 '+left+' 人。前三個班距累積 '+missed+' 格，完整總等候未知。':'全數登船，合共等候 '+missed+' 格。'),
   'Largest boat '+largest+' seats. '+boarded+' boarded. Peak queue after departure '+peak+'. '+(left?left+' left at the end. '+squares(missed)+' observed across three intervals. Total wait unknown.':'Everyone boarded. Total wait '+squares(missed)+'.')]
 }
}
export function draw(g,{chapter,cue,u,lang:L,params}){
 if(params){
  const m=manifest(params.pattern,params.mode)
  diagram(g,L,{m,H:1,queues:1})
  tip(g,1,L,'已觀察 '+m.missed+' 格    末班後 '+m.left+' 人','Observed '+squares(m.missed)+'    Left '+m.left,579,25)
  return
 }
 const q=[1,13,31,45,53,59][chapter]+cue+u
 if(q<12.87)demand(g,q,L)
 if(q>12.34&&q<24)lineUp(g,q,L)
 if(q>=24&&q<45.21)layer(g,1-S(q,44.48,45.21),()=>plot(g,q,L))
 if(q>=44.52&&q<54.03)layer(g,1-S(q,53.4,54.03),()=>trial(g,L,q))
 if(q>=53.45&&q<59.76)records(g,L,q)
 if(q>=59&&q<62.8)mixBoard(g,L,q,true)
 if(q>=62.1)epilogue(g,q,L)
}
