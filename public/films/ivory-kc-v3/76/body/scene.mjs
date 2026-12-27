// The teal car leaves a charge at the plug. Area follows that charge through every schedule.
import {fleet,ev,rows,power} from './data-archive.mjs'
import {model,balance,names,fractions,kept,time} from './data.mjs'
export const nativePalette=true,landing=[505,295]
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
const top=(g,L,z,e,v=1)=>layer(g,v,()=>text(g,say(L,z,e),640,51,31,wine))
function bolt(g,p,s,col){
 at(g,p,s,()=>path(g,[[0,-23],[-10,2],[-1,2],[-6,22],[14,-4],[4,-4],[11,-23]],col,1.5,col))
}
function car(g,p,s,a,c=teal,plug=true){
 at(g,p,s,()=>{
  path(g,[[-84,21],[-84,5],[-71,-13],[-54,-17],[-33,-45],[20,-45],[53,-14],[78,-10],[88,5],[88,21]],c,3,c)
  path(g,[[-47,-15],[-29,-39],[-7,-39],[-7,-15]],paper,1,paper)
  path(g,[[0,-15],[0,-39],[17,-39],[43,-15]],paper,1,paper)
  for(const j of [-1,1]){
   const o=[54*j,22]
   disc(g,o,20,paper);disc(g,o,17,ink);disc(g,o,10,gray)
   for(let k=0;k<4;k++)line(g,o,rad(o,9,a+k*PI/2),ink,2.7)
  }
  if(plug)bolt(g,[0,3],.55,paper)
  line(g,[73,-2],[83,-2],paper,4)
 })
}
function station(g,x,y,s,u){
 at(g,[x,y],s,()=>{
  path(g,[[-47,6],[-47,-177],[-36,-190],[34,-190],[47,-177],[47,6]],ink,4,paper)
  rect(g,-35,-174,70,67,teal);bolt(g,[0,-140],1,paper)
  line(g,[-59,6],[59,6],ink,8)
  for(let i=0;i<4;i++)rect(g,-35+i*18,-75,14,35,i<4*u?gold:gray)
 })
}
function dawn(g,q,L){
 const move=S(q,1.04,2.66),x=M(505,694,move),y=M(290,346,move),size=M(1.68,1,move)
 const fade=1-S(q,3.26,4.56)
 layer(g,fade,()=>{
  const ground=y+43*size
  line(g,[88,ground],[1184,ground],ink,4)
  const split=396*move
  for(let i=0;i<9;i++){const a=104+(i*126+504-split)%1080;line(g,[a,ground+25],[a+39,ground+25],gray,6)}
  layer(g,S(q,1.42,2.42),()=>{station(g,963,ground-5,1.05,S(q,2.66,3.85));car(g,[x-255,ground-39],.91,q*6,wine,false)})
  car(g,[x,y],size,14*move)
  const reach=S(q,2.46,3.16)
  const cable=t=>[M(917,x+74,t),M(282,y+4,t)+64*sin(PI*t)]
  trace(g,cable,reach,ink,6)
  layer(g,reach,()=>glow(g,cable(reach),6,gold))
  for(let i=0;i<4;i++){
   const f=S(q,2.98+.15*i,3.77+.12*i)
   layer(g,4*f*(1-f),()=>glow(g,cable(f),5,teal))
  }
  top(g,L,'分散充電，少買電？','Spread charging, buy less?',S(q,2.71,3.5))
 })
}
const colors=[teal,blue,wine,gold],kind=[['電動車','Electric'],['混能車','Hybrid'],['燃油車','Conventional'],['巴士','Bus']]
const count=fleet.reduce((a,b)=>a+b,0)
const wheel=[349,304],radius=186
function arc(g,p,r,x,y,c,w=28){
 if(y<=x)return
 g.beginPath();g.arc(...p,r,tau*x-PI/2,tau*y-PI/2)
 g.lineCap='butt';g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function population(g,q,L){
 const show=S(q,3.38,4.86),finish=1-S(q,10.84,11.89)
 const spot=P([768,350],rad(wheel,radius,-PI/2),show)
 layer(g,1-S(q,4.51,4.86),()=>glow(g,spot,8,teal))

 layer(g,finish,()=>{
  top(g,L,'合成車隊','Synthetic fleet',S(q,4.56,5.08))
  const span=S(q,4.08,5.94)
  layer(g,1-S(q,7.43,7.96),()=>{
   let z=0
   for(let i=0;i<4;i++){
    const n=fleet[i]/count
    arc(g,wheel,radius,z,min(z+n,span),colors[i])
    const pulse=S(q,4.3+i*.32,5.24+i*.33)
    layer(g,pulse*(1-S(q,6.72,7)),()=>{
     const y=156+i*92
     disc(g,[665,y],11,colors[i])
     text(g,say(L,...kind[i]),824,y,29,colors[i],261)
     text(g,fmt(fleet[i]),1090,y,35,ink)
    })
    z+=n
   }
   layer(g,Math.min(1,span*40,(1-span)*40),()=>glow(g,rad(wheel,radius,tau*span-PI/2),7,ink))
   layer(g,W(q,5.77,6.67,7.36,7.91),()=>{
    text(g,'30,000',349,238,36,teal)
    line(g,[240,270],[458,270],pale,2)
    text(g,'280,000',349,307,36,ink)
    text(g,'10.7%',349,380,43,teal)
   })
   const t=S(q,6.11,6.96)
   layer(g,4*t*(1-t),()=>trace(g,u=>rad(wheel,215,-PI/2+u*tau*fleet[0]/count),t,teal,5))
  })
  layer(g,W(q,7,7.28,7.92,8.25),()=>{
   for(let i=0;i<2;i++){
    const t=S(q,7+.13*i,7.77+.19*i),p=i?[480,385]:[1100,201],b=i?[1040,385]:[530,201]
    line(g,p,b,gray,2,[7,7]);car(g,P(p,b,t),.47,t*8,i?wine:teal)
   }
   text(g,say(L,'新增','Entries')+'  +',837,137,27,teal)
   text(g,say(L,'退役','Retirements')+'  −',837,466,27,wine)
  })
  for(let i=0;i<2;i++){
   const t=S(q,7.93+i,8.89+i),center=i?[911,304]:wheel,c=i?blue:teal
   layer(g,t*3,()=>{
    ring(g,center,radius,gray,26)
    arc(g,center,radius,0,t*ev[i]/100,c,27)
    layer(g,S(t,.95,1),()=>{
     text(g,i?say(L,'進取','Aggressive'):say(L,'基準','Baseline'),center[0],251,28,pale,298)
     text(g,ev[i].toFixed(1)+'%',center[0],333,53,c)
    })
    layer(g,4*t*(1-t),()=>glow(g,rad(center,radius,t*ev[i]/100*tau-PI/2),7,gold))
   })
  }
  layer(g,W(q,8.14,8.78,9.72,9.98),()=>text(g,say(L,'第 25 年・電動車佔比','Year 25 · Electric share'),640,558,29,teal))
  const span2=S(q,9.96,10.91)
  layer(g,W(q,9.98,10.28,11.35,11.83),()=>{
   for(const [x,c] of [[349,teal],[911,blue]]){
    line(g,[x-133,401],[x-133+266*span2,401],c,3)
    text(g,'N ?',x,439,28,c)
   }
   text(g,say(L,'車隊總數可變','Fleet totals can differ'),640,556,30,wine)
  })
 })
 // The two circles unwind into one lane. Only the new illustration has a road count.
 const t=S(q,11,12.52)
 if(q>=11&&q<12.52)for(let i=0;i<10;i++){
  const p=rad(i<5?wheel:[911,304],radius,(i%5)*tau/5-PI/2)
  const end=[170+i*100,218]
  layer(g,Math.min(1,t*6),()=>car(g,P(p,end,t),t*.40,t*8,wine,false))
 }
}
function highway(g,q,L){
 const enter=S(q,11.89,12.71),exit=S(q,19.86,20.54)
 const v=round(500*S(q,13.55,14.94)+500*S(q,16.97,17.97))
 const r=v/1000,minutes=time(v)
 const transform=S(q,17.98,18.93)
 const on=round(5*transform)
 const traffic=Array.from({length:10},(_,i)=>[170+i*100,218])
 layer(g,enter*(1-exit),()=>{
  top(g,L,'示例・一段路','Example · One road')
  line(g,[95,244],[1190,244],pale,4)
  line(g,[95,258],[1190,258],gray,3,[22,24])
  const slide=S(q,12.52,13.74)
  const p=[M(170,1070,slide),139]
  line(g,[170,139],[1070,139],gray,2);line(g,[170,139],p,teal,5)
  glow(g,p,8,teal)
  text(g,say(L,'暢通','Free flow')+'  20 min',640,107,27,teal)
  const curve=t=>[166+422*t,511-175*t**4]
  const a=S(q,13.19,14.7)
  layer(g,a,()=>{
   path(g,[[166,316],[166,511],[607,511]],pale,2.6)
   trace(g,curve,a,teal,4)
   text(g,'20',128,511,23,pale);text(g,'23',128,336,23,pale)
   text(g,'min',129,287,22,pale)
   for(const i of [0,.5,1])text(g,i,166+422*i,538,23,pale)
   text(g,'v / C',377,577,26,ink)
   const p=curve(r)
   line(g,p,[p[0],511],wine,2,[5,6]);glow(g,p,8,wine)
  })
  const box=890
  text(g,'C = 1,000 '+say(L,'架／小時','cars/h'),box,306,28,pale,560)
  layer(g,S(q,13.42,13.58),()=>text(g,'v = '+fmt(v)+'   ·   v / C = '+r.toFixed(3),box,359,30,wine))
  const b=W(q,14.85,15.28,16.08,16.26)
  layer(g,b,()=>{
   const u=S(q,14.96,15.65)
   const left=685
   for(let i=0;i<16;i++)rect(g,left+26*i,425,21,29,i<round(16*2**(-4*u))?teal:gray)
   layer(g,S(q,15.75,15.92),()=>text(g,'0.5⁴ = 1 / 16',box,506,32,teal))
  })
  layer(g,S(q,16.24,16.66),()=>{
   text(g,'20 ( 1 + 0.15 ( v / C )⁴ )',box,431,33,ink)
   text(g,minutes.toFixed(1)+' min',box,502,44,teal)
   const pulse=S(q,18.97,19.85)
   layer(g,4*pulse*(1-pulse),()=>line(g,[790,544],[790+200*pulse,544],teal,3))
  })
 })
 if(q>=12.52)for(const [i,p] of traffic.entries()){
  const electric=i%2===0&&i/2<on
  const j=Math.floor(i/2)
  const u=S(q,19.86+j*.087,20.86+j*.08)
  const park=[252+j*194,204]
  const s=S(q,18+j*.16,18.31+j*.16)
  const visible=1-S(q,12.54,13.42)*(1-U(v/100-i))*.88
  layer(g,visible*(electric?1-S(q,21.93,22.62):1-exit),()=>car(g,P(p,park,u),.40+.15*u+.12*sin(PI*s),7*u+4*s,electric?teal:wine,electric))
 }
}


const originX=151,slot=151,base=499,scale=.175
const centre=i=>originX+(i+.5)*slot
function unitAxes(g,L,a=1){
 layer(g,a,()=>{
  text(g,'kW',105,102,26,pale)
  for(let i=0;i<=4;i++){
   const y=base-i*500*scale
   text(g,fmt(i*500),93,y,22,pale,88)
   line(g,[originX,y],[originX+4*slot,y],gray,1,[5,6])
  }
  path(g,[[originX,118],[originX,base],[originX+4*slot,base]],ink,2)
  for(let i=0;i<4;i++)text(g,(i+1),centre(i),528,25,pale)
  text(g,say(L,'每格一小時','One hour each'),452,573,27,ink)
 })
}
function splitWidth(g,L,q){
 const open=S(q,21.89,22.96),w=1+S(q,24.94,25.91)-S(q,28.63,29.75)
 const fade=1-S(q,26.07,26.78)+S(q,29.02,29.67)
 unitAxes(g,L,S(q,22.53,23.44)*fade)
 const h=2000*scale/w
 for(let i=0;i<20;i++){
  const group=i%5,k=Math.floor(i/5),x=252+group*194
  const start=[x-57+k*29,309]
  const land=[originX+(k%2)*slot*w/2,base-(group*2+Math.floor(k/2)+1)*h/10]
  const t=S(q,21.9+group*.08+k*.035,22.58+group*.07+k*.026)
  const a=S(q,20.88+group*.1+k*.075,21.44+group*.12+k*.069)
  const p=P(start,land,t)
  layer(g,a*fade,()=>{
   rect(g,p[0],p[1],M(24,slot*w/2,t),M(39,h/10,t),teal)
   if(t<1)bolt(g,[p[0]+12,p[1]+19],.35,paper)
  })
 }
 const side=M(151,151*w,open)
 layer(g,W(q,22.84,23.47,25.96,26.42),()=>{
  line(g,[151,base-h],[151+side,base-h],teal,4)
  line(g,[151,base-h-23],[151+side,base-h-23],gold,3)
  glow(g,[151+side,base-h-23],7,gold)
  const x=922
  text(g,(w===1||w===2?'':'≈ ')+fmt(2000/Number(w.toFixed(2)))+' kW',x,208,47,teal)
  text(g,'×   '+w.toFixed(2)+' h',x,280,37,gold)
  line(g,[739,337],[1105,337],pale,2)
  text(g,'2,000 kWh',x,395,46,ink)
  const move=S(q,23.43,24.97)
  const traceArea=t=>{const a=4*t,b=151+side;return a<1?[151,base-a*h]:a<2?[151+side*(a-1),base-h]:a<3?[b,base-h+(a-2)*h]:[b-side*(a-3),base]}
  layer(g,4*move*(1-move),()=>{trace(g,traceArea,move,gold,3);glow(g,traceArea(move),8,gold)})
 })
}
function packet(g,q,L){
 top(g,L,'示例・停車場','Example · Parking lot',W(q,20.54,21,25.94,26.28))
 layer(g,W(q,20.54,21.08,21.9,22.55),()=>{
  text(g,say(L,'每架','Each')+'  4 kWh',640,413,34,teal)
  for(let j=0;j<5;j++){
   const x=252+j*194
   text(g,'× 100',x,260,25,pale)
   const t=S(q,20.84+j*.11,21.47+j*.11)
   layer(g,t,()=>line(g,[x,276],[x,276+29*t],gold,3))
  }
 })
 layer(g,W(q,21.54,22.15,22.78,23.35),()=>text(g,'500 × 4 = 2,000 kWh',860,452,39,teal))
 splitWidth(g,L,q)
 const bridge=S(q,26.09,26.93)
 layer(g,4*bridge*(1-bridge),()=>glow(g,P([453,301],[202,227],bridge),11,gold))
 const home=S(q,28.22,29.31)
 layer(g,4*home*(1-home),()=>glow(g,P([202,227],[453,301],home),11,gold))
 layer(g,W(q,26.42,27.11,28.35,29.02),()=>{
  const x=419,y=388,k=S(q,26.02,27.91)
  const center=[x,240]
  line(g,[x,y+51],center,pale,12)
  for(let j=0;j<3;j++){
   const a=2*PI*j/3+q*1.48
   path(g,[center,rad(center,52,a+.34),rad(center,139,a),rad(center,40,a-.03)],teal,3,teal)
  }
  disc(g,center,14,gold)
  for(let j=0;j<3;j++){
   const x0=122+j*99
   path(g,[[x0,y],[x0+83,y],[x0+61,y+48],[x0-22,y+48]],blue,3,paper)
   line(g,[x0+40,y],[x0+18,y+48],blue,2)
   line(g,[x0-11,y+24],[x0+72,y+24],blue,2)
  }
  const o=[202,227]
  disc(g,o,31,gold)
  for(let j=0;j<12;j++){
   const a=tau*j/12+k
   line(g,rad(o,42,a),rad(o,51+9*sin(q*5),a),gold,4)
  }
  text(g,say(L,'原型裝機容量','Installed in model'),875,156,29,pale,600)
  text(g,power.toFixed(1)+' MW',875,230,51,teal)
  layer(g,S(q,27,27.87),()=>{
   text(g,say(L,'全年供能下限','Annual energy floor'),875,345,29,pale,620)
   text(g,'0.8 × 400 = 320 GWh',875,423,36,wine,580)
  })
  const sun=S(q,27.89,28.92)
  layer(g,sun,()=>{
   line(g,[162,524],[M(162,1118,sun),524],gold,3,[8,7])
   glow(g,[M(162,1118,sun),524],8,gold)
   text(g,say(L,'到達時呢？','On arrival?'),640,563,29,wine)
  })
 })
}
function solarFrames(g,solar,x,w,y,k,a=1){
 for(let i=0;i<4;i++)if(solar[i]>0){
  const left=x+i*w,h=solar[i]*k
  layer(g,a,()=>{
   path(g,[[left+2,y],[left+2,y-h],[left+w-2,y-h],[left+w-2,y]],gold,3,null,[8,5])
  })
 }
}
function band(g,x,y,w,k,power,solar,solid=false){
 const used=min(solar,power),grid=power-used
 rect(g,x,y-power*k,w,used*k,'#D39F3C')
 rect(g,x,y-grid*k,w,grid*k,solid?teal:wine)
 if(power>0){
  line(g,[x,y-power*k],[x+w,y-power*k],teal,3)
  line(g,[x,y],[x,y-power*k],paper,1.6)
 }
}
function splitBars(g,b,x,w,y,k,solid=false){
 b.load.forEach((load,i)=>band(g,x+i*w,y,w,k,load,b.solar[i],solid))
 for(let i=0;i<4;i++)if(b.solar[i]>b.load[i]){
  const l=x+i*w,low=y-b.load[i]*k,high=y-b.solar[i]*k
  path(g,[[l+2,low],[l+2,high],[l+w-2,high],[l+w-2,low]],gold,3,null,[8,5])
 }
}
export function state(q){
 const from=S(q,35.84,36.92),spread=.6*S(q,39.91,40.39)+.4*S(q,40.76,41.05)
 const v=2*S(q,33.91,34.95),solar=[0,400,800,0]
 const rates=fractions[1].map((val,i)=>M(M(val,fractions[2][i],from),fractions[3][i],spread)*2000)
 if(q<34.95){
  // Intersect a sliding one-hour rectangle with each hourly solar interval.
  const segments=solar.map((s,i)=>{
   const x=max(v,i),w=max(0,min(v+1,i+1)-x)
   return {x,w,s}
  }).filter(t=>t.w>0)
  const buy=segments.reduce((n,t)=>n+t.w*(2000-t.s),0)
  return {segments,solar,peak:max(...segments.map(t=>2000-t.s)),buy,energy:2000,capture:2000-buy}
 }
 return balance(rates,solar)
}
function timeline(g,q,L){
 const z=state(q),ready=S(q,31.94,32.85),show=S(q,29.75,30.09)
 const visibility=1-S(q,44.83,45.38)
 layer(g,visibility,()=>{
  top(g,L,'示例・充電負荷','Example · Charging load',show)
  unitAxes(g,L,1)
  if(z.segments){
   for(const t of z.segments){
    band(g,originX+slot*t.x,base,slot*t.w,scale,2000,t.s*ready,true)
    layer(g,ready,()=>band(g,originX+slot*t.x,base,slot*t.w,scale,2000,t.s))
   }
   layer(g,1-S(q,33.41,33.91),()=>solarFrames(g,z.solar.map((v,j)=>v*S(q,30.37+j*.34,31.13+j*.3)),originX,slot,base,scale))
   if(q>33.91){
    for(const i of [1,2]){
     const left=originX+i*slot,gap=base-z.solar[i]*scale
     const seg=z.segments.find(t=>t.x>=i&&t.x<i+1)
     const a=seg&&seg.x===i?seg.w:0,b=seg&&seg.x>i?seg.x-i:1
     if(b-a>.045)path(g,[[left+slot*a+2,base],[left+slot*a+2,gap],[left+slot*b-2,gap],[left+slot*b-2,base]],gold,3,null,[8,5])
    }
   }
  }else splitBars(g,z,originX,slot,base,scale)
  layer(g,W(q,29.73,30.15,31.76,32.04),()=>{
   for(let i=0;i<4;i++){
    const u=S(q,29.96+i*.2,30.71+i*.25)
    layer(g,u,()=>text(g,fmt(z.solar[i]),centre(i),86,26,gold))
   }
   text(g,say(L,'可用太陽能','Solar available'),981,240,28,gold,420)
   text(g,'kW',981,296,38,gold)
  })
  layer(g,W(q,32.03,32.56,38.5,38.91),()=>{
   const x=984
   text(g,(q<35.85?say(L,'購電尖峰','Grid peak'):say(L,'每段購電','Hourly grid'))+'   kW',x,133,28,wine,409)
   const list=q<35.85?[z.peak]:[z.grid[1],z.grid[2]]
   text(g,list.map(fmt).join('   |   '),x,196,42,wine,423)
   text(g,say(L,'用到的太陽能','Solar used'),x,285,26,gold,460)
   text(g,fmt(z.capture)+' kWh',x,341,34,gold)
   text(g,say(L,'購電量','Grid energy'),x,423,26,wine,417)
   text(g,fmt(z.buy)+' kWh',x,483,42,wine)
  })
  const probe=W(q,32.66,33.66,33.67,34.01)
  layer(g,probe,()=>{const h=S(q,32.76,33.88)
   line(g,[originX-12,base],[originX-12,base-h*350],wine,4)
   glow(g,[originX-12,base-h*350],6,wine)})
  const sunTrace=S(q,34.97,35.86)
  layer(g,4*sunTrace*(1-sunTrace),()=>{
   const x=centre(2),v=base-1200*scale
   line(g,[x,v],[x,M(v,base,sunTrace)],paper,3)
   glow(g,[x,M(v,base,sunTrace)],6,gold)
  })
  const x=985
  layer(g,W(q,40.39,40.49,40.66,40.76),()=>{
   text(g,say(L,'混合','Blend'),x,480,27,gold)
  })
  const peak=S(q,38.86,39.92)
  layer(g,peak,()=>{
   text(g,say(L,'購電尖峰','Grid peak'),x,147,28,wine,411)
   text(g,fmt(z.peak)+' kW',x,208,44,wine)
   text(g,say(L,'購電量','Grid energy'),x,324,28,wine,421)
   text(g,fmt(z.buy)+' kWh',x,388,44,wine)
  })
  if(q>=35.86){
   for(let i=0;i<4;i++){
    const h=z.grid[i],v=i===1?S(q,36.85,37.69):i===2?S(q,37.91,38.66):S(q,40.01+i*.01,40.34+i*.01)
    const y=base-max(z.load[i],z.solar[i])*scale
    layer(g,v,()=>text(g,fmt(h),centre(i),y-31,26,wine))
   }
   const lift=S(q,38.78,39.54)
   const tilt=S(q,38.83,39.8)
   layer(g,lift,()=>{
    line(g,[151,base-z.peak*scale],[151+604*tilt,base-z.peak*scale],ink,3,[7,6])
    glow(g,[151+604*tilt,base-z.peak*scale],6,ink)
   })
   const unused=W(q,41.76,42.35,43.21,43.58)
   layer(g,unused,()=>{
    const u=S(q,41.81,42.92)
    const x=centre(2),y=base-500*scale
    rect(g,x-slot/2+5,y-300*scale*u,slot-10,300*scale*u,'#D39F3C44')
    text(g,'300 kW',x,274,28,gold)
   })
   const sum=S(q,42.9,44.77)
   layer(g,sum,()=>{
    text(g,'500 + 100 + 0 + 500',x,492,26,ink,411)
    const point=[M(837,1135,sum),523]
    line(g,[837,523],point,wine,3);glow(g,point,5,wine)
   })
  }
 })
}


const pair=model().scenarios.map(v=>[v.peak,v.buy])
const location=([p,e])=>[190+p*.325,526-.2*e]
const tags=['I','II','III','IV'],inks=[pale,blue,wine,teal]
function skyline(g,q,L){
 const recede=S(q,47.91,48.99)
 const appear=S(q,45.38,45.96)
 layer(g,appear*(1-S(q,47.8,48.42)),()=>{
  top(g,L,'示例・充電安排','Example · Charging schedules')
  path(g,[[190,100],[190,526],[897,526]],ink,3)
  text(g,'kWh',109,83,25,pale)
  text(g,'kW',931,526,26,pale)
  for(const n of [0,500,1000,1500,2000]){
   text(g,fmt(n),190+n*.325,554,23,pale)
   text(g,fmt(n),134,526-.20*n,23,pale)
  }
  for(const i of [0,1,2,3]){
   const t=S(q,44.95+.12*i,45.72+.08*i)
   layer(g,t,()=>{
    const x=1032,y=172+79*i
    text(g,tags[i]+'    '+say(L,...names[i]),x,y,26,inks[i],356)
   })
  }
  const s=S(q,45.93,46.86),p=location(pair[2])
  rect(g,p[0],104,(860-p[0])*s,(p[1]-104),wine+'0D')
  line(g,p,[M(p[0],860,s),p[1]],wine,2,[7,7])
  line(g,p,[p[0],M(p[1],104,s)],wine,2,[7,7])
  const z=S(q,46.84,47.13)
  const h=location(pair[3])
  layer(g,z,()=>{
   path(g,[p,[h[0],p[1]],h],gold,3,null,[6,4])
   glow(g,P(h,p,z),6,gold)
  })
  const blend=S(q,47.03,47.52),spot=location(pair[4])
  layer(g,blend,()=>{
   const pos=P(h,spot,blend)
   path(g,[rad(pos,14,0),rad(pos,14,PI/2),rad(pos,14,PI),rad(pos,14,1.5*PI)],gold,2,gold)
   line(g,pos,[283,277],gold,2)
   layer(g,S(q,47.52,47.65),()=>{
    text(g,say(L,'混合','Blend'),288,196,25,gold,185)
    text(g,'300 kW',288,231,24,gold)
    text(g,'900 kWh',288,263,24,gold)
   })
  })
 })
 for(let i=0;i<4;i++){
  const f=S(q,44.83+i*.11,45.48+i*.12)
  const p=P(P([centre(i),400],location(pair[i]),f),node(i),recede)
  const fade=i<2?1-.65*S(q,46.09,46.83)*(1-recede):1
  layer(g,f*fade*(1-S(q,48.69,49)),()=>{glow(g,p,9,inks[i]);layer(g,W(q,45.38,45.81,47.75,48.2),()=>text(g,tags[i],p[0]+24,p[1]-20,23,inks[i]))})
 }
}
const node=i=>[164+i*136,160]
const fallbackName=[['成本','Cost'],['排放','Emissions'],['時間','Time'],['不均','Inequality']]
function archive(g,q,L){
 const leave=S(q,57.42,58.57)
 top(g,L,'原型・後備範例','Archive · Fallback examples',W(q,49.91,50.55,57.71,58.23))
 top(g,L,'文章・8 個方案','Article · Eight choices',W(q,48.42,48.91,49.47,49.88))
 const drop=S(q,55.81,56.89)
 for(let i=0;i<8;i++){

  const enter=i<4?S(q,48.69,49):S(q,48.03+.127*(i-4),48.81+.15*(i-4))
  const base=node(i),lost=!kept.includes(i)
  const t=lost?S(q,55.84+i*.059,56.48+i*.053):0
  const pos=[base[0],base[1]-28*drop+66*t]
  const hue=i===0?teal:i===1?wine:i<4?inks[i]:pale
  layer(g,enter*(1-leave),()=>{
   const c=lost?hue:drop>.5?teal:hue
   disc(g,pos,10,c)
   ring(g,pos,15+8*S(q,49.03+i*.067,49.59+i*.067),c,2)
   layer(g,S(q,49,49.28),()=>text(g,i+1,pos[0],pos[1]-43,23,c))
   layer(g,t,()=>{
    for(const v of [-1,1])line(g,[pos[0]-18,pos[1]-18*v],[pos[0]+18,pos[1]+18*v],ink,4)
   })
  })
 }
 const marker=W(q,48.78,49.61,50.92,51.35)
 layer(g,marker,()=>{
  const travel=S(q,48.85,50.63),center=[M(164,1116,travel),238]
  line(g,[164,238],center,gray,3);glow(g,center,9,gold)
  text(g,'NSGA-II',640,331,44,ink)
  layer(g,S(q,49.86,50.53),()=>{
   text(g,say(L,'結果無效','Invalid result'),640,406,33,wine)
   text(g,say(L,'後備範例','Fallback examples')+'  × 8',640,495,38,teal)
  })
 })
 const show=W(q,51.35,51.93,55.91,56.21)
 layer(g,show,()=>{
  const t=S(q,52.77,53.89)
  for(let j=0;j<4;j++){
   const x=235+j*270
   const v=rows[1][j],w=rows[0][j]
   const move=S(q,52.87+j*.14,53.6+j*.12)
   text(g,say(L,...fallbackName[j]),x,251,26,pale,245)
   const h=S(q,51.29+j*.22,52.44+j*.14)
   rect(g,x-64,479-149*h,48,149*h,wine)
   const ht=149*w/v
   rect(g,x+16,479-ht*move,48,ht*move,teal)
   line(g,[x-99,479],[x+99,479],gray,2)
   layer(g,S(h,.90,1),()=>text(g,v,x-40,300,30,wine,77))
   layer(g,S(move,.90,1),()=>text(g,w,x+40,449-ht,30,teal,75))
   const pulse=S(q,53.88+j*.23,54.68+j*.24)
   layer(g,4*pulse*(1-pulse),()=>line(g,[x-62,490],[x+62*pulse,490],gold,4))
  }
  layer(g,W(q,51.51,52.24,54.62,54.99),()=>{
   text(g,say(L,'範例 2','Example 2'),317,546,28,wine,332)
   layer(g,t,()=>{
    text(g,'× 0.8     × 0.8     × 0.8     × 1',640,546,22,pale,327)
    text(g,say(L,'範例 1','Example 1'),959,546,28,teal,332)
   })
  })
  layer(g,S(q,55,55.52),()=>text(g,say(L,'三項改善，一項相同','Three lower, one tied'),640,548,32,ink))
 })
 layer(g,W(q,56.61,57.19,57.84,58.13),()=>{
  const cut=S(q,56.84,57.78)
  text(g,say(L,'未被支配','Nondominated'),640,494,29,teal)
  for(const [j,i] of kept.entries()){
   line(g,[node(i)[0],161],P([node(i)[0],161],[460+j*180,375],cut),teal+'55',2)
   text(g,i+1,460+j*180,423,46,teal)
  }
  layer(g,cut,()=>text(g,say(L,'可行性？','Feasible?'),640,557,31,wine))
 })
}
function sideView(g,L,p,x,y,width,k,degree=1,reveal=1){
 const w=width/4
 layer(g,reveal,()=>{
  for(const i of [0,1,2,3]){
   const px=x+w*i,power=p.load[i],red=p.grid[i],sun=p.used[i]
   rect(g,px,y-k*red,w,k*red,wine)
   rect(g,px,y-k*power,w,k*sun,'#D39F3C')
   if(power>0)line(g,[px,y-k*power],[px+w,y-k*power],teal,3)
   line(g,[px,y-power*k],[px,y],paper,2)
   if(p.solar[i]>power)path(g,[[px+3,y-k*power],[px+3,y-k*p.solar[i]],[px+w-3,y-k*p.solar[i]],[px+w-3,y-k*power]],gold,2,null,[6,4])
  }
  line(g,[x,y],[x+width,y],pale,2)
  const py=y-p.peak*k
  line(g,[x,py],[x+width*degree,py],ink,2.2,[7,7])
  glow(g,[x+width*degree,py],5,ink)
 })
}
function dual(g,L,sun,options={}){
 const {show=1,progress=1,strip=1,peak=1,buy=1,bars=[1,1]}=options
 const a=model({sun}),b=model({sun,mode:3})
 layer(g,show,()=>{
  for(const [i,p] of [a,b].entries()){
   const x=156+548*i
   layer(g,bars[i],()=>{
    text(g,say(L,...names[2+i]),x+210,123,28,teal,456)
    sideView(g,L,p,x,377,420,.192,progress)
    layer(g,peak,()=>text(g,fmt(p.peak)+' kW',x+210,431,39,wine))
    layer(g,buy,()=>text(g,fmt(p.buy)+' kWh',x+210,494,39,wine))
   })
  }
  layer(g,strip,()=>{
   text(g,say(L,'示例・太陽能','Example · Solar')+'   '+fmt(sun)+'%',640,51,29,gold)
   text(g,say(L,'尖峰','Peak'),640,431,23,pale,145)
   text(g,say(L,'購電量','Grid'),640,494,23,pale,145)
  })
 })
}
function revisit(g,q,L){
 const light=100-50*S(q,58.94,59.95)+50*S(q,63.91,64.96)
 const mark=round(light)
 const progress=S(q,58.06,59.77)
 dual(g,L,mark,{show:S(q,58.13,58.85),progress,strip:S(q,58.39,58.97)})
 const sweep=S(q,59.94,60.83)
 layer(g,W(q,59.91,60.17,61.78,62.04),()=>{
  const p=M(365,914,sweep)
  line(g,[365,528],[p,528],gold,3);glow(g,[p,528],6,gold)
  const r=S(q,60.86,61.83)
  layer(g,r,()=>line(g,[804,404],[804+196*r,404],teal,4))
  text(g,say(L,'購電量相同','Same grid energy'),640,569,27,teal)
 })
 layer(g,W(q,61.89,62.28,63.76,64.06),()=>{
  const t=S(q,61.92,63.68),v=M(226,1051,t)
  for(let j=0;j<=14;j++){
   const x=226+j*59
   if(x<=v)line(g,[x,566],[x,548-8*cos(j)],teal,3)
  }
  line(g,[226,566],[v,566],teal,2)
  car(g,[v,549],.26,12*t,teal)
  text(g,say(L,'實測','Measure'),138,550,23,pale,148)
 })
}
export function answer(g,L,a,b,c,d){
 const u=S(a,0,.87),move=S(b,0,.95),limit=S(d,.09,.82)
 dual(g,L,100)
 const h=377-.192*600
 layer(g,4*u*(1-u),()=>{
  const v=M(264,474,u)
  line(g,[v,h],[v,377],gold,4);glow(g,[v,h],7,gold)
 })
 const wave=4*move*(1-move)
 layer(g,wave,()=>{
  line(g,[576,h],P([576,h],[704,377-500*.192],move),wine,4)
  glow(g,P([576,h],[704,377-500*.192],move),7,wine)
 })
 const lift=S(c,0,.8)
 layer(g,lift*(1-limit),()=>{
  rect(g,918,377-.192*(500+300*lift),97,300*.192*lift,'#D39F3C42')
  text(g,say(L,'少用太陽能','Unused solar')+'   300 kWh',640,564,29,gold)
 })
 layer(g,S(d,.82,.99),()=>text(g,say(L,'只計充電','Charging only'),640,561,28,ink))
}


export const lab={
 title:['同一段路，怎樣安排充電？','One road, five charging schedules'],
 intro:['示例取一小時車流，每架電動車需 4 千瓦時，全部可停留四小時。各格一小時。金色表示用到的太陽能，酒紅色表示購電。只計充電負荷，忽略儲能和損耗。混合安排依次分配 15%、35%、35%、15%。','Follow one hour of traffic. Each electric car needs 4 kWh and can stay for four hours. Each column is one hour. Gold is solar energy used. Burgundy is grid energy. Compare charging alone, with no storage or losses. Blend allocates 15%, 35%, 35% and 15%.'],
 chapter:2,
 controls:[
  {key:'flow',label:['車流（架／小時）','Flow (cars/h)'],min:500,max:1500,step:250,value:1000},
  {key:'share',label:['電動車比例 (%)','Electric trips (%)'],min:0,max:100,step:10,value:50},
  {key:'sun',label:['太陽能比例 (%)','Solar profile (%)'],min:0,max:100,step:50,value:100},
  {key:'mode',label:['充電安排','Schedule'],value:2,options:names.map(([z,e],i)=>[i,z,e])}],
 readout(input){
  const p=model(input)
  return ['示例車程 '+p.minutes.toFixed(1)+' 分鐘，'+fmt(p.electric)+' 架電動車共需 '+fmt(p.energy)+' 千瓦時。太陽能供應 '+fmt(p.capture)+' 千瓦時。電網供應 '+fmt(p.buy)+' 千瓦時，尖峰 '+fmt(p.peak)+' 千瓦。',
  'Model travel time '+p.minutes.toFixed(1)+' min. '+fmt(p.electric)+' electric cars need '+fmt(p.energy)+' kWh. Solar supplies '+fmt(p.capture)+' kWh. The grid supplies '+fmt(p.buy)+' kWh with a '+fmt(p.peak)+' kW peak.']
 }
}
function experiment(g,L,input){
 const p=model(input)
 const angle=p.flow/1000
 top(g,L,'示例・一小時車流','Example · One hour of traffic')
 const curve=t=>[134+316*t,349-194*t**4]
 path(g,[[134,136],[134,349],[456,349]],ink,2)
 trace(g,curve,1,teal,4)
 text(g,'min',110,114,23,pale)
 text(g,'20',97,349,22,pale);text(g,'35.2',97,155,22,pale)
 text(g,'0',134,376,21,pale);text(g,'1.5',450,376,21,pale)
 text(g,'v / C',297,379,26,ink)
 const point=curve(angle/1.5)
 line(g,point,[point[0],349],pale,2,[4,5]);glow(g,point,9,wine)
 text(g,p.minutes.toFixed(1)+' min',288,432,37,wine)
 for(let i=0;i<10;i++)car(g,[119+(i%5)*83,498+58*Math.floor(i/5)],.38,0,i*10<p.share?teal:pale,i*10<p.share)
 const ceiling=max(1000,p.energy),k=197/ceiling
 text(g,say(L,...names[p.mode]),861,106,29,teal)
 line(g,[575,161],[1129,161],gray,1.5,[5,5]);text(g,fmt(ceiling),512,161,22,pale,96)
 sideView(g,L,p,583,358,546,k)
 for(let j=0;j<4;j++)text(g,fmt(p.grid[j]),651+136.5*j,393,27,wine,123)
 text(g,say(L,'每段購電功率','Hourly grid draw')+'   kW',858,436,25,wine)
 text(g,fmt(p.electric)+' × 4 = '+fmt(p.energy)+' kWh',858,492,33,teal)
 text(g,say(L,'尖峰','Peak')+'  '+fmt(p.peak)+' kW    '+say(L,'購電','Grid')+'  '+fmt(p.buy)+' kWh',858,552,28,wine,663)
}
export function draw(g,{chapter,cue,u,lang:L,params}){
 if(params)return experiment(g,L,params)
 const q=[1,13,29,48,59][chapter]+cue+u
 if(q<4.56)dawn(g,q,L)
 if(q>=3.38&&q<12.52)population(g,q,L)
 if(q>=11.72&&q<22.62)highway(g,q,L)
 if(q>20.35&&q<29.75)packet(g,q,L)
 if(q>=29.75&&q<45.85)timeline(g,q,L)
 if(q>44.73&&q<49)skyline(g,q,L)
 if(q>=48&&q<58.57)archive(g,q,L)
 if(q>57.96)revisit(g,q,L)
}
