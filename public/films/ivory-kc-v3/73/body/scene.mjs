// EP73. A wheel becomes a set of requests. Each request needs a bike and a return space.
import {points,totals,morning,fitted,summary} from './data-series.mjs'
import {ids,homes,defaults,distance,catchment,plan,response,score} from './data.mjs'
export const nativePalette=true,landing=[625,338]
const paper='#FBF6E9',ink='#231F23',pale='#67595A',wine='#7A1E3A',gold='#875607',teal='#086C70',gray='#BBAFA3',blue='#514287'
const {PI,cos,sin,round,abs,max,min}=Math,tau=PI*2
const U=v=>max(0,min(1,v)),M=(a,b,v)=>a+(b-a)*v,P=(a,b,v)=>a.map((x,i)=>M(x,b[i],v))
const S=(t,a,b)=>{const v=U((t-a)/(b-a));return v*v*(3-2*v)},W=(t,a,b,c,d)=>S(t,a,b)*(1-S(t,c,d))
const say=(L,z,e)=>L==='zh'?z:L==='en'?e:z+' · '+e
const fmt=n=>n.toLocaleString('en-US')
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
function wheel(g,c,r,t,col=ink,w=2){
 ring(g,c,r,col,w)
 if(r>=12){
  ring(g,c,r*.92,pale,w*.34)
  for(let i=0;i<12;i++)line(g,c,rad(c,r*.90,t+i*tau/12),gray,w*.24)
  disc(g,rad(c,r*.86,t),w*.73,gold)
 }
 disc(g,c,w*.86,col)
}
function bike(g,p,s,t,c=teal,rider=false){
 at(g,p,s,()=>{
  wheel(g,[-50,0],32,t,ink,3.3);wheel(g,[50,0],32,t,ink,3.3)
  path(g,[[-50,0],[-25,-37],[30,-37],[-5,0],[-50,0]],c,5)
  line(g,[-5,0],[-30,-48],c,4.6)
  path(g,[[50,0],[33,-36],[27,-54],[40,-59]],c,4.8)
  line(g,[-42,-49],[-20,-49],ink,6)
  ring(g,[-5,0],9,ink,2);line(g,rad([-5,0],11,t),rad([-5,0],11,t+PI),ink,2)
  if(rider){
   const arm=[-8,-82]
   disc(g,[0,-96],10,wine);line(g,[-29,-53],arm,c,17);line(g,arm,[33,-58],ink,6)
   for(let i=0;i<2;i++){
    const p=rad([-5,0],11,t+PI*i)
    path(g,[[-29,-53],[-1+8*cos(t+PI*i),-34],p],i?ink:wine,7)
   }
  }
 })
}
function scooter(g,[x,y],s,c=wine){
 at(g,[x,y],s,()=>{
  for(const v of [-39,39])wheel(g,[v,0],11,0,ink,5)
  path(g,[[-38,-1],[-26,1],[23,1],[39,-14],[30,-73]],c,7)
  line(g,[16,-73],[45,-73],ink,6)
 })
}
function person(g,[x,y],s,c,a=0){
 at(g,[x,y],s,()=>{
  disc(g,[0,-24],8,c);line(g,[0,-10],[0,6],c,12)
  for(const j of [-1,1]){
   line(g,[0,5],[j*(7+4*sin(a)),22],c,5)
   line(g,[0,-10],[j*(12-4*sin(a)),1],c,4)
  }
 })
}
const top=(g,L,z,e,v=1)=>layer(g,v,()=>text(g,say(L,z,e),640,53,31,wine))
function hook(g,q,L){
 const away=S(q,1.38,2.96),inward=S(q,3,3.96),rewind=S(q,5,6)
 const shrink=S(q,5.55,6.63)
 const x=M(640,246,away),y=M(338,349,away),s=M(3.1,.83,away)
 const v=away-0.8*rewind
 layer(g,1-shrink,()=>{
  const r=M(99,27,away)
  line(g,[95,y+r+5],[1185,y+r+5],gray,4)
  line(g,[94,y+r+16],[1186,y+r+16],gray,2,[18,24])

  layer(g,S(q,1.83,2.92)*(1-rewind),()=>{
   for(let i=0;i<3;i++){
    const a=732+i*168
    path(g,[[a-67,393],[a-67,408],[a+67,408],[a+67,393]],i===0&&inward<1?gold:pale,5)
    if(i)bike(g,[a,349],.82,0,teal)
   }
   const w=1-S(q,2.94,3.97)
   ring(g,[732,349],73+7*cos(4*q),gold,3,[7,9])
   layer(g,U(w*2-1),()=>text(g,say(L,'最後一位','Last dock'),732,468,32,gold))
   layer(g,U(1-2*w),()=>text(g,say(L,'已滿','Full'),732,468,32,wine))
   bike(g,[M(462,732,inward),349-31*sin(PI*inward)],.82,12*inward,wine,true)
   const b=S(q,3.9,4.94)
   trace(g,f=>[246+486*f,240-91*sin(PI*f)],b,wine,3,[10,10])
   glow(g,[246+486*b,240-91*sin(PI*b)],8,wine)
   text(g,'A',246,468,34,teal)
   text(g,'B',992,468,34,teal)
  })
 })
 const seat=P([x,y],[768,121],shrink)
 seat[1]+=67*sin(PI*shrink)
 layer(g,1-S(q,6.42,6.63),()=>bike(g,seat,M(s,.42,shrink),2.8*q+v*14-8*rewind))
 top(g,L,'還有位還車嗎？','Where will you return it?',W(q,1.65,2.51,4.82,5.42))
}
const names=[['早高峰','Morning'],['中午','Midday'],['晚高峰','Evening'],['離峰','Off-peak']]
const cx=i=>258+252*i
const point=i=>[160+20.2*fitted[i],500-20.2*morning[i]]
const real=i=>[150+85*points[i][0],519-85*points[i][1]]
const focus=i=>[640+471*(points[i][0]-points[8][0]),328-471*(points[i][1]-points[8][1])]
function demand(g,q,L){
 const ex=S(q,14.69,15.96)
 layer(g,S(q,5.54,6.58)*(1-S(q,9.97,10.46)),()=>{
  top(g,L,'合成行程','Synthetic trips')
  scooter(g,[488,123],.54);layer(g,S(q,6.42,6.63),()=>bike(g,[768,121],.42,0))
  text(g,say(L,'滑板車','Scooter'),606,110,24,wine,158);text(g,say(L,'單車','Bike'),893,110,24,teal,152)
  line(g,[119,479],[1161,479],gray,3)
  for(let i=0;i<4;i++){
   const x=cx(i)
   text(g,say(L,...names[i]),x,522,27,pale,237)
   for(const j of [0,1]){
    const u=i?S(q,8.87+.33*(i-1)+.14*j,9.56+.40*(i-1)+.13*j):S(q,6.54+.98*j,7.82+.98*j)
    const value=totals[i][j],h=value*.89*u,col=j?teal:wine,xj=x+(2*j-1)*40
    rect(g,xj-32,479-h,64,h,col)
    layer(g,u*2,()=>text(g,round(value*u),xj,454-h,29,col))
   }
  }
  const add=S(q,8.80,8.98)
  layer(g,add,()=>text(g,'286 + 226 = 512',637,570,29,ink))
 })
 const train=S(q,10.24,11.56),gap=S(q,11.97,12.86),h=1-S(q,14.6,15.23)
 layer(g,S(q,10.46,10.94)*h,()=>{
  top(g,L,'合成早高峰','Synthetic morning')
  const a=[160,500],b=[564,96]
  path(g,[[160,96],a,[564,500]],pale,3)
  text(g,say(L,'擬合行程','Fitted trips'),362,552,27,ink)
  text(g,say(L,'紀錄','Log'),96,236,24,ink,100)
  for(const j of [0,10,20]){
   text(g,j,160+j*20.2,521,22,pale)
   text(g,j,131,500-j*20.2,22,pale)
  }
  line(g,a,P(a,b,train),teal,3,[6,8])
  scooter(g,[850,184],1, wine)
  layer(g,W(q,10.28,11.16,11.93,12.14),()=>{
   for(const [i,[z,e]] of [['人口','Residents'],['職位','Jobs'],['遊客流量','Visitors']].entries()){
    const w=S(q,10.35+i*.41,11.12+i*.37)
    line(g,[720,253+80*i],[720+w*280,253+80*i],gray,2)
    layer(g,w,()=>text(g,say(L,z,e),860,282+i*80,32,ink))
   }
  })
  layer(g,W(q,12.15,12.6,12.91,13.23),()=>{
   text(g,say(L,'地點 24','Site 24'),861,280,32,wine)
   text(g,'| 15 − 17.64 | ≈ 2.64',861,355,39,ink)
  })
  layer(g,S(q,13.23,13.76),()=>{
   text(g,say(L,'8 組訓練擬合','8 training fits'),882,275,30,pale)
   text(g,'R²  ≈  '+summary[2],882,350,50,wine)
   const v=S(q,13.8,14.83)
   line(g,[733,436],[M(733,1030,v),436],pale,2,[8,6])
   glow(g,[M(733,1030,v),436],7,gold)
   layer(g,v,()=>text(g,say(L,'往後表現？','Future fit?'),885,486,29,gold))
  })
 })
 for(let i=0;i<30;i++){
  const start=[195+(i%5)*12,239+Math.floor(i/5)*40]
  const v=S(q,10+i*.012,10.78+i*.022)
  const a=point(i),b=[a[0],500-(a[0]-160)]
  const p=P(P(start,a,v),real(i),ex)
  layer(g,v,()=>{
   const pick=i===24,stage=W(q,11.63,12.14,13.06,13.7)
   layer(g,train*h,()=>line(g,a,P(a,b,train),pick?wine:gray,pick?4:1.3))
   disc(g,p,6.6,pick?wine:teal)
   if(pick)layer(g,stage,()=>{ring(g,a,12,wine,2);glow(g,P(a,b,gap),7,gold)})
   const sweep=S(q,13+.012*i,13.4+.018*i)
   layer(g,4*sweep*(1-sweep),()=>ring(g,p,8+7*sin(PI*sweep),teal,2))
  })
 }
}


function region(g,L,sel,r,v=1,guide=0,scale=1){
 // Projection retains the exact relative distances. The candidate nearest the center is site 8.
 const pos=ids.map(focus)
 const c=pos[sel]
 const reach=catchment(sel,r)
 if(r>0){
  disc(g,c,471*r,teal+'0F')
  ring(g,c,471*r,teal,3)
  const end=rad(c,471*r,-PI*.52+.51*sin(guide))
  line(g,c,end,teal+'70',2);glow(g,end,4.5,gold)
 }
 for(const [i,p] of pos.entries()){
  const col=reach.hit[i]?teal:wine
  if(i!==sel)layer(g,scale*v,()=>line(g,c,p,col,2,[5,7]))
  disc(g,p,Math.sqrt(points[ids[i]][2])*.59,col)
  ring(g,p,Math.sqrt(points[ids[i]][2])*.59+4,col,1.4)
  layer(g,scale,()=>{rect(g,p[0]-49,p[1]+36,98,40,paper);text(g,fmt(points[ids[i]][2]),p[0],p[1]+56,29,col,134)})
  if(i===sel)layer(g,v*scale,()=>{
   path(g,[[p[0]-19,p[1]-52],[p[0],p[1]-34],[p[0]+19,p[1]-52]],wine,5)
  })
 }
}
function siting(g,q,L){
 const map=S(q,15.23,15.87),zoom=S(q,19.98,20.99)
 layer(g,map*(1-zoom),()=>{
  top(g,L,'合成站點','Synthetic sites')
  for(let i=0;i<=5;i++){
   line(g,[150+85*i,94],[150+85*i,519],gray,1)
   line(g,[150,94+85*i],[575,94+85*i],gray,1)
  }
  text(g,'5 km',362,555,28,teal)
  const cost=S(q,16.41,17.68),on=1-S(q,17.98,18.77)+S(q,19,19.76)
  const num=round(on*50)
  layer(g,1-S(q,16.23,16.65),()=>{
   text(g,say(L,'候選站','Candidates'),900,231,32,wine)
   text(g,'30',900,330,86,ink)
  })
  layer(g,cost*1.8,()=>{
   text(g,'x = '+(num===0?0:1)+'     c = '+num,900,149,39,wine)
   for(let i=0;i<50;i++){
    const x=766+i%10*30,y=211+Math.floor(i/10)*30
    path(g,[[x-8,y-8],[x-8,y+8],[x+8,y+8],[x+8,y-8]],i<num?teal:gray,3.7)
    if(i<num)disc(g,[x,y],3.8,teal)
   }
   text(g,'0 ≤ c ≤ 50 x',900,395,34,ink)
   text(g,'$10,000 x + $100 c',900,457,32,ink)
   text(g,'$'+fmt((num?10000:0)+100*num),900,516,37,wine)
   text(g,say(L,'總預算','Budget')+'  $800,000',900,570,25,pale,555)
  })
  const a=real(8),b=S(q,15.87,17.61)
  const end=rad(a,42.5*on,2*PI*b+q*.2)
  ring(g,a,42.5*b*on,teal,2.5)
  layer(g,b*on,()=>line(g,a,end,gold,2))
 })
 if(q>=15.96&&q<21){
  for(let i=0;i<30;i++){
   const keep=ids.includes(i)
   layer(g,keep?1:1-S(q,19.78,20.71),()=>{
    const p=keep?P(real(i),focus(i),zoom):real(i)
    const r=keep?M(6.6,Math.sqrt(points[i][2])*.59,zoom):6.6
    disc(g,p,r,keep&&zoom>.65&&i!==4?wine:i===24?wine:teal)
    if(keep)layer(g,S(q,19.35,20.14),()=>ring(g,p,r+4,zoom>.65&&i!==4?wine:teal,1.4))
   })
  }
 }
 if(q<21)return
 const shift=S(q,25.05,25.68),sel=shift<.5?0:1
 const r=.5*(S(q,21,22.62)-S(q,24.98,25.36)+S(q,25.38,26.3))
 const out=S(q,29.75,30.81),v=S(q,20.99,21.55)
 layer(g,1-out,()=>{
  layer(g,v*(1-S(q,28.74,29.24)),()=>text(g,say(L,'三個地點','Three sites'),1048,75,30,wine,365))
  region(g,L,sel,r,1-4*shift*(1-shift),q*1.26,v*(1-S(q,28.72,29.23)))
  const p=P(focus(4),focus(8),shift)
  layer(g,v,()=>glow(g,p,7,gold))
  layer(g,W(q,21.22,21.8,22.66,23.02),()=>text(g,'r = '+round(r*1000)+' m',1025,142,32,teal))
  layer(g,W(q,22.91,23.39,24.63,24.98),()=>{
   const a=focus(4),b=focus(6),t=S(q,22.75,23.91)
   line(g,[a[0],205],[M(a[0],b[0],t),205],wine,2)
   for(const x of [a[0],M(a[0],b[0],t)])line(g,[x,194],[x,216],wine,3)
   text(g,'593 m',967,203,29,wine)
  })
  layer(g,W(q,23.86,24.36,24.57,25.05),()=>text(g,'1,502 + 240 = 1,742',920,510,32,wine))
  layer(g,1-S(q,28.8,29),()=>{
   for(const i of [0,2]){
    const s=S(q,25.44+i*.23,26.79+i*.23)
    const left=i===0
    layer(g,s,()=>text(g,round(1000*distance(8,ids[i]))+' m',left?323:955,264,29,teal))
    const a=focus(8),b=focus(ids[i])
    layer(g,4*s*(1-s),()=>glow(g,P(a,b,s),7,gold))
   }
   const s=S(q,27,28.2)
   layer(g,s,()=>{text(g,'1,502 + 240 + 1,816',640,449,30,wine);text(g,'= 3,558',640,502,35,wine)})
   for(const [i,id] of ids.entries()){
    const u=S(q,26.83+i*.31,27.8+i*.3),a=focus(id)
    layer(g,4*u*(1-u),()=>glow(g,P([a[0],a[1]+86],[522+118*i,426],u),6,teal))
   }
   layer(g,S(q,28,28.93),()=>text(g,say(L,'有車嗎？','Any bikes?'),1036,426,30,wine,332))
  })
  layer(g,S(q,29,29.4),()=>text(g,'A',640,422,32,wine))
 })
}


function truck(g,[x,y],s,n,theta){
 at(g,[x,y],s,()=>{
  rect(g,-68,-44,166,47,'#EFE3CD')
  path(g,[[-74,2],[-74,-42],[98,-42],[98,2],[-74,2],[-128,2],[-128,-20],[-112,-37],[-74,-37]],gold,4)
  path(g,[[-118,-19],[-109,-31],[-86,-31],[-86,-19]],gold,2,teal)
  for(const i of [-98,-47,75])wheel(g,[i,7],12,theta,ink,5)
  for(let i=0;i<n;i++)bike(g,[-54+i*33,-14],.173,0,wine)
 })
}
const dock=(j,i,bays=8)=>[(j?944:336)+53*(i-((j?bays:8)-1)/2),273]
const rowX=(n)=>497+n*66,rowY=i=>395+i*67
const queue=i=>[490+60*i,78]
function stack(g,L,n,i,u,highlight=0){
 const y=rowY(i),color=[gold,teal,wine][i]
 layer(g,u,()=>{
  text(g,say(L,...[['可到站','Within reach'],['起點車數','Bikes at A'],['終點空位','Space at B']][i]),292,y,28,color,323)
  for(let j=0;j<n;j++){
   const t=U(u*(n+1)-j),x=rowX(j)
   if(i===0)person(g,[x,y+4],.73*t,color)
   if(i===1)bike(g,[x,y+7],.32*t,0,color)
   if(i===2)path(g,[[x-20*t,y-15*t],[x-20*t,y+15*t],[x+20*t,y+15*t],[x+20*t,y-15*t]],color,5)
  }
  text(g,n,996,y,34,color)
  layer(g,highlight,()=>ring(g,[996,y],24,gold,3))
 })
}
function chart(g,L,p,parts,limit,hi,fade=1){
 layer(g,fade,()=>{
  const n=[p.reachable,p.a,p.spaces]
  const t=min(...n)
  for(let i=0;i<3;i++)stack(g,L,n[i],i,parts[i],n[i]===t?hi:0)
  layer(g,limit,()=>{
   const x=rowX(t-.5)
   line(g,[x,368],[x,368+193*limit],gold,4)
   glow(g,[x,368+193*limit],5,gold)
   text(g,say(L,'成行','Rides'),1118,425,26,wine,198)
   text(g,t+' / 6',1118,491,42,wine)
  })
 })
}
// u=0..1 covers the loaded truck leg, v=0..1 covers booked riders.
// A moving bicycle is absent from both racks until it arrives.
function street(g,L,p,u,v,options={}){
 const {label=1,queues=1,move=1,scene=1}=options
 const m=p.move,b=p.bays,roll=S(u,.24,.76)
 const roadY=273
 layer(g,scene,()=>{
  line(g,[72,roadY+34],[1208,roadY+34],gray,4)
  line(g,[72,roadY+22],[1208,roadY+22],gray,1.7,[18,16])
  for(let j=0;j<2;j++)for(let i=0;i<(j?b:8);i++){
   const [x,y]=dock(j,i,b)
   path(g,[[x-22,y+5],[x-22,y+16],[x+22,y+16],[x+22,y+5]],j?wine:teal,3.2)
  }
  for(let i=0;i<7-m;i++)bike(g,dock(1,i,b),.276,0,wine)
  let actualA=2,actualB=7-m
  const van=[M(939,357,roll),193-19*sin(roll*PI)]
  const lifted=[],road=[]
  const riders=p.riders.flatMap((r,i)=>r?[i]:[])
  const initial = k=>k<2?dock(0,k,b):dock(1,7-(k-1),b)
  for(let i=0;i<m;i++){
   const load=S(u,.05+i*.022,.14+i*.022),send=S(u,.76+i*.022,.88+i*.022)
   if(load===0)actualB++
   if(send===1)actualA++
   const pos=P(P(initial(i+2),[van[0]-54+i*33,van[1]-14],load),dock(0,i+2,b),send)
   if(send<1&&!(load===1&&send===0))road.push([pos,M(.276,.173,load-send)])
   if(send===0&&load===1)lifted.push(i)
  }
  if(m>0){
   const show=S(u,0,.05)*(1-S(u,.968,1))
   layer(g,show,()=>{
    line(g,[919,203],[365,203],gold,2,[7,8])
    truck(g,van,1,0,-20*roll)
    for(const i of lifted)bike(g,[van[0]-54+i*33,van[1]-14],.173,0,wine)
   })
   for(const [pos,size] of road)bike(g,pos,size,0,wine)
  }
  for(let k=0;k<2+m;k++){
   if(k>=2&&u<.88+(k-2)*.022){
    if(k<p.rides)layer(g,queues,()=>person(g,queue(riders[k]),.81,gold))
    continue
   }
   if(k>=p.rides)bike(g,dock(0,k,b),.276,0,teal)
   else{
    const z=S(v,92*k/1000,(540+92*k)/1000)
    const from=dock(0,k,b),to=dock(1,7-m+k,b),path=progress=>[M(from[0],to[0],progress),273-114*sin(PI*progress)]
    const pt=path(z)
    if(z>0)actualA--
    if(z===1)actualB++
    if(z>0&&z<1)trace(g,path,z,teal+'77',1.6,[6,7],35)
    const cargo=sin(PI*z)
    bike(g,pt,.276+.19*cargo,z*18,z===1?wine:teal,z>.04&&z<.96)
    const origin=queue(riders[k])
    layer(g,queues*(1-S(z,0,.055)),()=>person(g,P(origin,[pt[0],pt[1]-19],S(z,0,.055)),.81,gold))
   }
  }
  layer(g,queues,()=>{
   for(let i=0;i<6;i++)if(!p.riders[i])person(g,queue(i),.81,p.requests[i]?gold:gray)
  })
  layer(g,label,()=>{
   text(g,'A   '+actualA+' / 8',336,338,29,teal)
   text(g,'B   '+actualB+' / '+b,944,338,29,wine)
   text(g,say(L,'示例','Example'),170,71,25,pale,245)
   if(m>0)layer(g,move,()=>text(g,'B  →  A     '+m,1089,71,29,gold))
  })
 })
}
function replay(q){
 const back=S(q,36,36.96),second=S(q,42.75,43.06)
 const p=plan({move:q<36.99?0:q<43.4?3:5})
 const u=p.move===0?0:p.move===3?.24*S(q,37,37.96)+.52*S(q,38,38.99)+.24*S(q,39,39.43)-S(q,43.07,43.39):S(q,43.43,44.24)
 const v=p.move===0?S(q,34.78,35.91)*(1-back):p.move===3?S(q,40.88,41.9)*(1-second):S(q,44.36,44.97)
 return {p,u,v}
}
function route(g,q,L){
 const {p,u,v}=replay(q)
 if(q<31.58){
  for(const [i,h] of homes.entries()){
   const [x,y]=focus(ids[h]),start=[x+([-.5,.5,0,-1,0,1][i])*37,y-85]
   const a=S(q,29+i*.08,29.39+i*.08),b=S(q,29.83+i*.032,30.56+i*.038),c=S(q,30.54+i*.03,30.86+i*.027)
   const pos=P(P(start,[640+(i-2.5)*34,354],b),queue(i),c)
   layer(g,a*(1-S(q,31.21,31.56)),()=>person(g,pos,.81,gold,8*PI*b))
  }
 }
 const visibility=S(q,30.45,31.56)
 const times=[S(q,32,33.12),S(q,32.38,33.51),S(q,32.88,33.91)]
 const first=W(q,31.79,32.36,35.7,36.58),second=W(q,39.26,39.94,42.86,43.39),third=S(q,44.14,44.48)
 const reveal=first+second+third
 const limit=W(q,33.73,34.62,35.85,36.53)+W(q,39.98,40.86,42.89,43.38)+S(q,44.26,44.74)
 const fade=1-S(q,44.99,45.72)
 layer(g,fade,()=>{
  street(g,L,p,u,v,{queues:S(q,31.21,31.56),scene:visibility,label:S(q,30.93,31.87),move:S(q,37,37.9)*(1-W(q,42.9,43.37,43.48,44))})
  chart(g,L,p,times,limit,limit,reveal)
  const scans=[
   [31.01,31.99,k=>P(dock(0,0),dock(1,7),k)],
   [32.01,33.06,k=>P(queue(0),queue(5),k)],
   [33,34.11,k=>P(dock(0,0),dock(1,7),k)],
   [36.04,36.97,k=>P(dock(1,7),dock(1,4),k)],
   [39.39,40.07,k=>P(dock(0,4),dock(1,4),k)],
   [42,42.97,k=>P(dock(0,4),queue(4),k)]
  ]
  for(const [a,b,fn] of scans){
   const h=S(q,a,b)
   layer(g,Math.min(1,6*h*(1-h)),()=>ring(g,fn(h),28+4*sin(h*PI),gold,3))
  }
  layer(g,W(q,36.37,36.96,39.13,39.6),()=>{
   const z=S(q,36.52,38.93)
   for(let i=0;i<9;i++)bike(g,[336+i*76,474-24*sin(z*PI+i*.18)],.37,z*5,i<2?teal:wine)
   text(g,say(L,'車隊','Fleet')+'  =  9',640,552,33,ink)
  })
 })
}


const xx=v=>153+576*(v-.8)/1.2,yy=y=>508-90*(y-2.7)
const colors=[teal,wine,blue]
function price(g,q,L){
 const show=S(q,45.78,46.67),finish=S(q,53.08,54.67)
 const radius=1+.2*S(q,46.76,47.95)-.2*S(q,49.54,50.42)+S(q,50.72,52.10)-.8*S(q,52.53,54.58)
 const reveal=S(q,46.05,47.82),fade=1-finish
 const shown=Number(radius.toFixed(2)),values=response(shown)
 const limit=W(q,45.68,46.15,54.62,55.56)
 layer(g,limit,()=>text(g,say(L,'還車位','Return docks')+'   4',1005,521,28,wine,390))
 layer(g,W(q,45.08,45.53,54.62,55.56),()=>{
  for(let i=0;i<4;i++){
   const t=S(q,45.1+i*.05,45.9+i*.08),a=dock(1,4+i)
   const x=M(a[0],894+i*74,t)
   const y=M(a[1]+13,448,t)+9*sin(PI*S(q,52.7+i*.2,53.67+i*.2))
   path(g,[[x-23,y-12],[x-23,y+18],[x+23,y+18],[x+23,y-12]],wine,5)
  }
 })
 layer(g,show*fade,()=>{
  top(g,L,'示例・預期要求次數','Example · Expected requests')
  path(g,[[153,121],[153,508],[729,508]],gray,3)
  for(let j=3;j<=6;j++){
   text(g,j,118,yy(j),25,pale)
   line(g,[153,yy(j)],[729,yy(j)],gray,1,[5,9])
  }
  for(const i of [.8,1,1.2,1.6,2]){
   text(g,i.toFixed(1),xx(i),535,24,pale)
   line(g,[xx(i),504],[xx(i),513],pale,2)
  }
  text(g,say(L,'車費倍數','Fare ratio')+'    p',440,572,27,ink)
  for(let i=0;i<3;i++){
   const f=i===0?reveal:S(q,48.55+(i-1)*.43,49.6+.32*(i-1))
   const y=147+i*95,c=colors[i],name=[['原型','Prototype'],['英','EN'],['中','ZH']][i]
   const at=p=>[xx(p),yy(response(p)[i])]
   layer(g,i?f:1,()=>{
    trace(g,t=>at(.8+1.2*t),f,c,3.5,i===1?[12,5]:i===2?[3,6]:[])
    text(g,say(L,...name)+'    '+values[i].toFixed(2),999,y,29,c,421)
    text(g,['6 ( 1 − 0.5 ( p − 1 ) )','6 / √p','6 exp( −0.5 ( p − 1 ) )'][i],999,y+36,25,pale,422)
    if(f>.98)glow(g,at(radius),6.5,c)
   })
  }
  const tangent=W(q,49.85,50.29,50.75,51.23)
  layer(g,tangent,()=>{
   const t=S(q,49.85,50.9)
   const v=[xx(1),yy(6)]
   ring(g,v,23+55*t,gold,3,[8,8])
  })
  line(g,[xx(radius),yy(response(radius)[0])],[xx(radius),508],gold,2,[5,8])
  text(g,'p = '+shown.toFixed(2),535,129,28,gold)
  const d=S(q,47.91,48.95)
  layer(g,4*d*(1-d),()=>{
   const y=yy(5.4)
   line(g,[xx(1.2),y],[M(xx(1.2),153,d),y],teal,3)
   glow(g,[M(xx(1.2),153,d),y],5,teal)
  })
  const f=W(q,51.77,52.11,52.54,53.05)
  layer(g,f,()=>{
   const a=response(radius)
   line(g,[xx(radius)+11,yy(a[0])],[xx(radius)+11,yy(a[1])],gold,3.5)
  })
 })

 for(let i=0;i<6;i++){
  const r=S(q,45.44+i*.083,46.05+i*.09)
  layer(g,r*(1-S(q,46.27,47.1)),()=>{
   person(g,P([532+47*i,77],[xx(1)-76+30*i,117],r),.62,gold,PI*r)
  })
  const t=S(q,53.77+i*.082,54.55+i*.08)
  if(q<55)layer(g,t,()=>person(g,P([337+100*i,328],riderPos(i),t),1.58,gold,5*PI*(1-t)))
 }
}
const riderPos=i=>[285+i*142,288]
const grain=i=>[154+(i%50)*13.2,147+Math.floor(i/50)*14.5]
function evaluation(g,q,L){
 const change=S(q,56.94,57.94),gone=S(q,59.69,60.63),actual=S(q,60.07,60.85)
 const scope=S(q,60.85,61.75),back=S(q,62.74,63.79)
 const shrink=S(q,64.27,64.97)
 layer(g,1-gone,()=>{
  top(g,L,'示例・成行率','Example · Requests served',S(q,55.02,55.88)*(1-S(q,59.64,60.06)))
  for(let i=0;i<6;i++){
   const move=S(q,55.1+i*.10,55.97+i*.10)
   const p=P([riderPos(i)[0],288-(i<4?54:-44)*move],grain(i<4?i+2:i-4),change)
   const c=i<4?teal:wine
   layer(g,1-change,()=>person(g,p,1.58*(1-.74*change),move===0?gold:c,5*move))
   if(i<4)layer(g,move*(1-change),()=>bike(g,[p[0],p[1]+60],.59,5*move,c))
   else layer(g,move*(1-change),()=>ring(g,p,53+11*S(q,56.14,56.95),wine,3,[7,9]))
  }
  layer(g,W(q,55.88,56.27,57,57.38),()=>text(g,'4 / 6  =  1 − 2 / 6  ≈  66.7%',640,496,43,ink))
  layer(g,S(q,57.56,57.92),()=>{
   const num=round(M(6,1000,S(q,57.57,58.08)))
   for(let j=0;j<num;j++)disc(g,grain(j),j<2?5.6:4.4,j<2?wine:gray)
   text(g,say(L,'假定分母','Assumed total'),1006,204,29,pale,384)
   text(g,fmt(num),1006,281,56,ink)
   text(g,'1 − 2 / '+fmt(num),1006,356,31,ink)
   text(g,(100*score(2,num)).toFixed(1)+'%',1006,433,49,wine)
   const t=S(q,58,59.35)
   ring(g,[160,147],22+15*t,wine,3)
   const p=P([196,157],[845,349],S(q,58.34,59.8))
   line(g,[196,157],p,gold,2,[8,9]);glow(g,p,6,gold)
   layer(g,S(q,58.89,59.65),()=>text(g,say(L,'固定分母測試','Fixed denominator test'),640,533,28,wine))
  })
 })
 layer(g,S(q,59.7,60.46)*(1-S(q,60.64,60.95)),()=>{
  const t=S(q,59.75,60.63)
  for(let i=0;i<50;i++)disc(g,P(grain(50+i),rad([640,259],148,tau*i/50-PI/2),t),4.4,teal)
 })
 layer(g,actual*(1-back),()=>{
  top(g,L,'合成原型・服務率','Synthetic model · Service score',1-S(q,62.69,63.28))
  const a=S(q,60,60.89)
  text(g,summary[1],M(640,327,scope),M(259,242,scope),M(73,59,scope),wine)
  trace(g,t=>rad([M(640,327,scope),M(259,242,scope)],M(148,128,scope),tau*t-PI/2),a,teal,6)
  layer(g,S(q,61.35,61.94),()=>{
   const keep=S(q,61.98,62.98)
   for(let i=0;i<4;i++){
    const y=152+100*i
    const v=S(q,60.89+i*.15,61.42+i*.15)
    layer(g,v,()=>{
     text(g,say(L,...names[i]),739,y,24,pale,213)
     for(let j=0;j<5;j++){
      const x=898+j*60
      path(g,[[x-21,y+5],[x-21,y+17],[x+21,y+17],[x+21,y+5]],teal,3)
      const h=i&&j>=5-i?S(q,61.95+i*.09,62.5+i*.09):0
      layer(g,1-h,()=>bike(g,[x,y-4-18*h],.28,0,wine))
     }
    })
   }
   text(g,keep>.5?say(L,'示意・庫存延續','Illustration · Carryover'):say(L,'示意・每段由滿站開始','Illustration · Start full'),885,539,27,wine,601)
   layer(g,keep,()=>{line(g,[590,152],[590,152+300*keep],gold,3);glow(g,[590,152+300*keep],7,gold)})
  })
  layer(g,1-S(q,60.84,61.33),()=>text(g,say(L,'報表數值','Reported result'),640,483,30,pale))
 })
 layer(g,S(q,63.28,63.81)*(1-S(q,63.97,64.26)),()=>{
  top(g,L,'合成原型・按距離覆蓋','Synthetic model · Distance coverage')

  text(g,summary[3]+'  '+say(L,'個站','stations'),903,187,33,ink)
  text(g,summary[0],903,311,64,wine)
  text(g,'r = 500 m',903,419,34,pale)
  line(g,[150,545],[575,545],gray,2)
  text(g,'5 km',362,573,23,pale)
 })
 layer(g,back*(1-shrink),()=>{
  const u=S(q,63.94,64.89)
  for(let i=0;i<30;i++)disc(g,P(P(rad([327,242],128,tau*i/30-PI/2),real(i),back),dock(i%2,Math.floor(i/2)%8),u),6,teal)
 })
 layer(g,shrink,()=>street(g,L,plan({move:0}),0,0))
}


export function answer(g,L,a,b,c,d){
 const before=plan({move:0}),after=plan({move:3})
 street(g,L,b>0?after:before,b,S(c,0,.77),{move:S(b,0,.19)})
 // The booking estimate vanishes before the first pickup. The last delivery finishes at b = .924.
 const p=b<=.05?before:after
 const u=S(a,.02,.7)*(1-S(b,0,.05))+S(b,.925,1)
 layer(g,u,()=>{
  text(g,'min( '+p.reachable+', '+p.a+', '+p.spaces+' ) = '+p.rides,640,419,43,wine)
  layer(g,1-S(d,0,.37),()=>{
   text(g,say(L,'成行','Ride')+'  '+p.rides,447,512,33,teal)
   text(g,say(L,'落空','Miss')+'  '+p.miss,839,512,33,wine)
  })
  layer(g,S(d,.39,.93),()=>text(g,say(L,'示例・須記錄實際要求','Illustration · Count real requests'),640,512,33,pale))
 })
}
export const lab={
 title:['六位乘客，幾位能成行？','How many of six riders can travel?'],
 intro:['三點位置及人口來自合成資料。6 人中西側 2 人、中間 1 人、東側 3 人。選 A 站，從 B 搬車到 A，再同時預約。每人須在 A 的 500 米內、有車可借並且 B 有位可還。','The three sites and populations are synthetic. Imagine two riders west, one in the middle and three east. Pick A, move bikes from B to A, then book all at once. Each rider needs A within 500 m, a bike at A and a free dock at B.'],
 chapter:2,
 controls:[
  {key:'site',label:['A 站位置','Site for A'],value:defaults.site,options:[[0,'西側 4','West 4'],[1,'中間 8','Middle 8'],[2,'東側 6','East 6']]},
  {key:'move',label:['由 B 搬到 A','Bikes from B to A'],min:0,max:5,step:1,value:defaults.move},
  {key:'bays',label:['B 站總車位','Total docks at B'],min:7,max:10,step:1,value:defaults.bays}],
 readout(input){
  const p=plan(input)
  return ['三點覆蓋 '+fmt(p.people)+' / 3,558 人。可到站 '+p.reachable+' 人，A 有 '+p.a+' 架車，B 有 '+p.spaces+' 個空位。成行 '+p.rides+' 人，落空 '+p.miss+' 人。抵達後 A 有 '+p.endA+' 架，B 有 '+p.endB+' 架。',
   'Local coverage '+fmt(p.people)+' of 3,558. '+p.reachable+' riders within reach, '+p.a+' bikes at A, '+p.spaces+' free docks at B. '+p.rides+' served, '+p.miss+' missed. Final inventory at A and B is '+p.endA+' and '+p.endB+'.']
 }
}
function experiment(g,L,params){
 const p=plan(params)
 const site=ids.map(id=>[357+360*(points[id][0]-points[8][0]),260-360*(points[id][1]-points[8][1])])
 const center=site[p.site]
 disc(g,center,180,teal+'10');ring(g,center,180,teal,3)
 for(let i=0;i<3;i++){
  const [x,y]=site[i],col=p.hit[i]?teal:wine
  disc(g,[x,y],12,col)
  if(p.site===i)ring(g,[x,y],21,gold,4)
  text(g,ids[i],x,y-37,25,col)
  rect(g,x-40,y+24,80,36,paper);text(g,fmt(points[ids[i]][2]),x,y+42,25,col,79)
 }
 for(const [i,k] of homes.entries()){
  const [x,y]=site[k]
  person(g,[x+[-14,14,0,-22,0,22][i],k===1?y-78:y+81],.54,p.requests[i]?gold:gray)
 }
 text(g,'A  ·  500 m',280,461,31,teal)
 text(g,fmt(p.people)+' / 3,558',280,525,33,ink)
 for(const j of [0,1]){
  const y=109+j*122,count=j?p.bays:8,n=j?p.b:p.a
  text(g,(j?'B':'A')+'   '+n+' / '+count,897,y-57,31,j?wine:teal)
  for(let i=0;i<count;i++){
   const x=897+(i-(count-1)/2)*58
   path(g,[[x-24,y+6],[x-24,y+18],[x+24,y+18],[x+24,y+6]],j?wine:teal,4)
   if(i<n)bike(g,[x,y],.31,0,j?wine:teal)
  }
 }
 text(g,'min( '+p.reachable+',  '+p.a+',  '+p.spaces+' ) = '+p.rides,895,333,42,ink)
 for(let i=0;i<6;i++){
  const x=687+83*i
  person(g,[x,427],.94,p.riders[i]?teal:p.requests[i]?wine:gray)
  if(p.riders[i])bike(g,[x,476],.39,0,teal)
 }
 text(g,say(L,'成行','Rides')+'  '+p.rides+' / 6',895,552,32,wine,478)
}
export function draw(g,{chapter,cue,u,lang:L,params}){
 if(params)return experiment(g,L,params)
 const q=[1,15,29,45,55][chapter]+cue+u
 if(q<6.63)hook(g,q,L)
 if(q>5.54&&q<15.96)demand(g,q,L)
 if(q>14.95&&q<30.81)siting(g,q,L)
 if(q>=29&&q<45.83)route(g,q,L)
 if(q>45&&q<55.56)price(g,q,L)
 if(q>=55)evaluation(g,q,L)
}
