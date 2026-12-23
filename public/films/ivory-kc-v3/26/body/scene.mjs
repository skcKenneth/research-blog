import {study as D} from './data-study.mjs'
import {clamp,mix,step,words,reel,seed,defaults,inspect,simulate,cayley,response} from './data-model.mjs'
export const nativePalette=true
export {defaults}
const bg='#FBF6E9',ink='#231F23',grey='#65595B',red='#7A1E3A',teal='#086C70',gold='#875607',purple='#514287',grid='#CDBEAE'
const group=[null,red,teal,purple,gold],col=[red,teal,purple,grey],pi=Math.PI,tau=2*pi
const labels=[['輪流','Rotation'],['間隔五','Gap five'],['十二格','Twelve slots'],['獨立抽選','Random']]
const loc=(s,z,e)=>s.lang==='zh'?z:s.lang==='en'?e:z+'  '+e
const pct=(v,d=2)=>(v*100).toFixed(d)+'%'
const map=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const move=([x,y],[X,Y],u)=>[mix(x,X,u),mix(y,Y,u)]
const gate=(v,a,b,c,d)=>step(v,a,b)*(1-step(v,c,d))
function keys(v,...p){
 for(let i=2;i<p.length;i+=2)if(v<=p[i])return mix(p[i-1],p[i+1],step(v,p[i-2],p[i]))
 return p.at(-1)
}
function fade(g,a,f){if(a<.001)return;g.save();g.globalAlpha*=clamp(a);f();g.restore()}
function text(g,t,x,y,n=26,c=ink,w=440,align='center'){
 g.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
 g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(String(t),x,y,w)
}
function path(g,pts,c,w=3,dash=[]){
 if(!pts.length)return
 g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash)
 pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.stroke()
 if(dash.length)g.setLineDash([])
}
const line=(g,x,y,u,v,c=grid,w=2,dash=[])=>path(g,[[x,y],[u,v]],c,w,dash)
function dot(g,[x,y],r,c,border=null,w=2){
 if(r<=0)return
 g.beginPath();g.arc(x,y,r,0,tau)
 if(c){g.fillStyle=c;g.fill()}
 if(border){g.lineWidth=w;g.strokeStyle=border;g.stroke()}
}
function point(g,[x,y],i,r=7){
 if(!i)return dot(g,[x,y],r,red,bg,2)
 g.fillStyle=bg;g.fillRect(x-r-2,y-r-2,2*r+4,2*r+4)
 g.fillStyle=col[i];g.fillRect(x-r,y-r,2*r,2*r)
}
function glyph(g,p,id,r=21,lit=false){
 if(lit)fade(g,Number(lit),()=>dot(g,p,r+9,group[id]+'21',group[id]+'70'))
 dot(g,p,r,bg,group[id],2.6)
 if(lit)fade(g,Number(lit),()=>dot(g,p,r,group[id]))
 text(g,id,...p,Math.max(20,r+4),lit>.51?bg:group[id],2*r-2)
}
function arrow(g,a,b,c,w=3){
 const t=Math.atan2(b[1]-a[1],b[0]-a[0])
 path(g,[a,b],c,w)
 if(Math.hypot(a[0]-b[0],a[1]-b[1])>14)
  path(g,[-1,0,1].map(k=>k?[b[0]-10*Math.cos(t+k*.49),b[1]-10*Math.sin(t+k*.49)]:b),c,w)
}
function key(g,s,i,x,y,w=192){
 line(g,x,y,x+42,y,col[i],3,i===0?[6,6]:[])
 point(g,[x+21,y],i,5)
 text(g,loc(s,...labels[i]),x+54,y,22,col[i],w-54,'left')
}
// Constant arc length in the unrolling coordinate. Both ends coincide at a=1.
export function rail({x,y,r,a=1},k,n=8){
 const h=tau*(k/n-.5)
 return a<1e-6?[x+r*h,y]:[x+r*Math.sin(a*h)/a,y+r*(Math.cos(a*h)-.5-.5*Math.cos(pi*a))/a]
}
function camera(q){
 const strip=gate(q,16.9,17.97,25,26)+gate(q,62.72,63.33,63.95,64.65)
 const x=keys(q,0,640,1.66,640,2.95,303,34,303,37,321,41,321,43,303)
 const r=keys(q,0,217,1.7,222,3,196,26,196,30,184,35.9,184,37,48,40.8,48,42.5,184,43,196,70,196)
 return {x:mix(x,640,strip),y:mix(307,314,strip),r:mix(r,154,strip),a:1-strip}
}
function ring(g,c,w,t=-1,target=null,f=0,opacity=1,focus=1){
 const n=w.length,P=k=>rail(c,k,n)
 path(g,map(161,i=>P(n*i/160)),grey,2.2)
 fade(g,opacity,()=>{
  // Beads preserve group and occurrence number during a change of schedule.
  const beads=w.map((id,k)=>{
   const order=w.slice(0,k).filter(j=>j===id).length
   const j=target?target.flatMap((z,h)=>z===id?[h]:[])[order]:k
   const dest=target?j*n/target.length:k,u=mix(k,dest,f)
   const pos=P(u),h=tau*c.a*(u/n-.5)
   const shift=46*Math.sin(pi*f)*Math.sign(dest-k)
   return [pos[0]+shift*Math.sin(h),pos[1]+shift*Math.cos(h)]
  })
  if(f>0&&f<1){
   // Keep numerals legible while two beads trade positions on the rail.
   for(let j=0;j<5;j++)for(let i=1;i<n;i++)for(let k=0;k<i;k++){
    const a=beads[i],b=beads[k],dx=a[0]-b[0],dy=a[1]-b[1],dist=Math.hypot(dx,dy)
    if(dist<49&&dist>.001){const f=(49-dist)/dist*.5;a[0]+=dx*f;b[0]-=dx*f;a[1]+=dy*f;b[1]-=dy*f}
   }
  }
  if(t>=0)fade(g,focus,()=>{
   const a=t%n
   const trail=map(29,j=>P(a-.8+.8*j/28))
   for(let j=1;j<trail.length;j++)path(g,trail.slice(j-1,j+1),gold+'80',j*.28)
   dot(g,P(a),9,gold,bg,2)
  })
  w.forEach((id,k)=>{
   if(id===1)dot(g,beads[k],31,red+'19')
   const r=n>8?18:21
   glyph(g,beads[k],id,r,Math.floor(t)%n===k?focus:0)
  })
  if(c.a<.98)fade(g,step(1-c.a,.52,1),()=>glyph(g,P(n),w[0],21))
 })
}
function shares(g,c,z,emphasis=-1){
 const {x,y}=c,h=124
 const v=z.slice(0,4).reduce((a,b)=>a+b)/4
 for(let i=0;i<4;i++){
  const X=x+(i-1.5)*46,Y=y+h*(.5-z[i])
  g.fillStyle=teal+'30';g.fillRect(X-16,Y,32,y+h/2-Y)
  g.fillStyle=red+'24';g.fillRect(X-16,y-h/2,32,Y-y+h/2)
  line(g,X-16,Y,X+16,Y,teal,4)
  if(i===emphasis){g.strokeStyle=group[i+1];g.lineWidth=2;g.strokeRect(X-18,y-h/2-2,36,h+4)}
  text(g,i+1,X,y+83,22,group[i+1],38)
 }
 line(g,x-98,y+h*(.5-v),x+98,y+h*(.5-v),ink,1.8,[5,6])
 text(g,'B',x-113,y-31,22,red,24)
 text(g,'A',x-113,y+31,22,teal,24)
 text(g,'A  '+pct(v),x,y-101,30,teal,184)
}
function chart(g,s,series,t,end,range,ghost=false){
 const left=674,right=1193,y=308,h=149
 const X=j=>mix(left,right,j/end),Y=v=>y-(v-.5)*h/range
 for(const m of [-1,0,1]){
  line(g,left,y-m*h,right,y-m*h,m?grid:gold,1.8,m?[]:[7,6])
  text(g,pct(.5+m*range,range<.02?1:0),left-10,y-m*h,21,m?grey:gold,91,'right')
 }
 line(g,left,y-h,left,y+h,grey)
 for(const k of [0,end/2,end])text(g,k,X(k),y+h+24,21,grey,70)
 text(g,loc(s,'更新格','Slot')+'  k',932,y+h+57,22,grey,246)
 const stop=Math.min(end,Math.floor(t))
 line(g,X(t),y-h,X(t),y+h,grey+'85',1.8,[4,6])
 for(const [j,{i,x}] of series.entries()){
  key(g,s,i,666+j*261,107,246)
  const P=k=>[X(k),Y(x[k])]
  if(ghost)path(g,map(end+1,P),col[i]+'39',2)
  const pts=map(stop+1,P)
  if(t>stop)pts.push(move(P(stop),P(stop+1),t-stop))
  path(g,pts,col[i],i===0?2.9:3.5,i===0&&end<=200?[8,5]:[])
  point(g,P(stop),i,6)
 }
}
function opening(g,s,q,c){
 const f=gate(q,3,3.94,17.1,18)
 const k=keys(q,0,0,1,1,2.85,8,3.1,8,4.92,15.98,5.5,16,7,32,8,32,12,32,13.15,33,14,33,14.95,34,16,34,16.95,35)
 const t=keys(q,5,0,5.92,220,7.02,400)
 const slot=q<5?0:q<7.8?Math.floor(t):q<8?0:Math.floor(k)-32
 const sim=simulate(1,1,4,q<7.82?0:1),z=sim.z[slot]
 const focus=q>=12&&q<17?[0,1,2][Math.min(2,Math.floor(k)-32)]:-1
 ring(g,c,reel[0],q>=5&&q<8?-1:k,reel[1],f,1,(1-gate(q,4.72,5,8,8.33))*(1-step(q,16.76,17)))
 fade(g,1-step(q,16.7,17),()=>shares(g,c,z,focus))
 if(q<5){
  fade(g,gate(q,2.04,2.94,4.83,5),()=>{
   reel[0].forEach((id,j)=>{
    const p=rail(c,j),b=[707+(id-1)*143,367+Math.floor(j/4)*73]
    const pos=move(p,b,step(q,2.07+.08*j,2.72+.07*j))
    const a=step(q,3.83+j*.07,4.4+j*.07)
    dot(g,pos,11,group[id]+'54',group[id],2)
    dot(g,pos,a*10,group[id])
   })
   for(let i=1;i<=4;i++)glyph(g,[707+(i-1)*143,269],i,26)
   text(g,'2 + 2 + 2 + 2  =  8',922,535,33,ink,440)
   text(g,loc(s,'每組的次數','Turns per group'),922,164,26,grey,480)
  })
 }else if(q<8){
  fade(g,gate(q,5,5.5,7.22,7.95),()=>chart(g,s,[0,1].map(i=>({i,x:simulate(i,1,4,0).x})),t,400,.20))
 }else{
  const zoom=step(q,10.75,12.21),d=mix(.5,.035,zoom)
  const X=v=>914+250*(v-.5)/d,Y=v=>302-158*(v-.5)/d
  const h=keys(q,8,.51,10,.51,10.4,.22,10.96,.74,11.45,.5,11.92,.5,12.37,.51,14.9,.51,15.62,sim.x[1],17,sim.x[1])
  const v=response(h)
  fade(g,gate(q,8,8.6,9.89,10.26),()=>{
   for(let i=0;i<4;i++){
    const a=step(q,8.1+.12*(3-i),8.91+.11*(3-i))
    const p=move([c.x+(i-1.5)*46,c.y],[756+i*116,271],a)
    dot(g,p,6+34*a,group[i+1]+'20',group[i+1])
    fade(g,step(a,.85,.99),()=>text(g,'51%',...p,25,group[i+1],80))
    const b=step(q,9+i*.1,9.5+i*.1)
    line(g,p[0],317,p[0],317+53*b,group[i+1],3)
    dot(g,[mix(p[0],925,b),370],6*b,group[i+1])
   }
   fade(g,step(q,9.3,9.94),()=>text(g,'(4 × 51%) / 4  =  51%',925,441,31,teal,499))
  })
  fade(g,gate(q,10,10.39,16.69,17),()=>{
   line(g,664,144,664,460,grey);line(g,664,460,1164,460,grey)
   line(g,664,302,1164,302,gold,1.6,[5,6]);line(g,914,144,914,460,gold,1.6,[5,6])
   const R=step(q,10,10.85)
   g.save();g.beginPath();g.rect(664,144,500,316);g.clip()
   path(g,map(161,i=>{const a=.5+d*(i*R/80-1);return [X(a),Y(response(a))]}),teal,4.5);g.restore()
   const a=step(q,10.48,10.94)
   fade(g,a,()=>{
    const b=q<12?step(q,10.56,10.88):q<14?step(q,12,12.88):q<15?step(q,14,14.75):step(q,15.5,16.74)
    line(g,X(h),460,X(h),Y(v),gold,2,[6,5]);line(g,X(h),Y(v),664,Y(v),teal,2.5)
    dot(g,[X(h),Y(v)],9,teal,bg,2)
    text(g,pct(v),654,Y(v),24,teal,100,'right')
    text(g,pct(h),X(h),488,23,gold,105)
    if(q>=12&&b<1){
     const i=q<14?0:q<15?1:2
     const p=move([655,Y(v)+24],[c.x+(i-1.5)*46,c.y+124*(.5-v)],b)
     p[1]+=Math.sin(pi*b)*94
     dot(g,p,7,group[i+1],bg)
    }
   })
   text(g,loc(s,'新比例','New share')+'  p(h)',677,88,24,teal,340,'left')
   text(g,'β = 4',1160,88,25,ink,130,'right')
   const meanStep=gate(q,12.84,13.08,13.85,14)
   fade(g,1-gate(q,12.68,12.86,14,14.15),()=>text(g,loc(s,'顯示比例','Displayed share')+'  h',922,550,22,gold,395))
   fade(g,meanStep,()=>{
    const w=step(q,13,13.94)
    text(g,'(48.00% + 3 × 51%) / 4',804,550,24,ink,305)
    arrow(g,[965,550],[965+66*w,550],gold)
    fade(g,w,()=>text(g,pct(sim.x[1]),1112,550,28,teal,141))
   })
  })
 }
 fade(g,gate(q,7.05,7.68,16.55,16.91),()=>{
  text(g,loc(s,'顯示','Display')+'   '+pct(z[4]),c.x,568,24,gold,395)
  const h=step(q,7.05,7.84)
  const ph=map(28,i=>[c.x-125*Math.cos(pi*i*h/27),544-17*Math.sin(pi*i*h/27)])
  path(g,ph,gold,1.9);dot(g,ph.at(-1),5,gold)
 })
}

function spacing(g,s,q,c){
 const a=step(q,17,18),b=step(q,19,19.86),d=step(q,21.95,22.69)
 const P=i=>rail(c,i),X=i=>P(i)[0]
 ring(g,c,reel[0],-1,reel[1],1-a+b-d)
 fade(g,gate(q,17.65,18,24.81,25),()=>{
  for(let i=0;i<=8;i++)text(g,i+1,X(i),383,22,grey,44)
  if(q<22)fade(g,1-step(q,21.82,22),()=>{
   const shift=step(q,20.9,21.94)
   const p=4-b,T=[step(q,17.84,18.72),keys(q,18.3,0,18.9,1,19.35,0,19.98,0,20.91,1)]
   fade(g,1-step(q,20.97,21.13),()=>{
    for(const i of [0,1]){
     const l=X(i?p:0),r=X(i?8:p),v=T[i],C=i?red:teal
     const curve=map(51,j=>[mix(l,r,v*j/50),280-114*Math.sin(pi*v*j/50)])
     path(g,curve,C,4);dot(g,curve.at(-1),6,C)
     text(g,v<.985||b>0&&b<1?'?':i?8-p:p,(l+r)/2,120,35,C,85)
    }
   })
   const groupIdx=1+Math.min(3,Math.floor(shift*4))
   fade(g,step(q,21.12,21.28),()=>{
    const [i,j]=reel[1].flatMap((id,k)=>id===groupIdx?[k]:[])
    for(const k of [i,j])dot(g,P(k),36,null,group[groupIdx],3)
    const u=clamp(shift*4-groupIdx+1)
    const arc=map(81,k=>[mix(X(i),X(j),u*k/80),263-91*Math.sin(pi*u*k/80)])
    path(g,arc,group[groupIdx],3);dot(g,arc.at(-1),6,group[groupIdx])
    text(g,(j-i)+' + '+(8-j+i)+' = 8',(X(i)+X(j))/2,126,29,group[groupIdx],245)
   })
   fade(g,step(q,20.45,21.44),()=>text(g,loc(s,'最大間隔','Maximum gap')+'   W = 5',640,502,33,teal,840))
  })
  else fade(g,step(q,22,22.5),()=>{
   const z=step(q,22.8,24.91)*4,j=Math.min(3,Math.floor(z)),u=z-j
   const lo=X(z)-53,hi=X(z+3)+53
   g.fillStyle=gold+'0B';g.fillRect(lo,252,hi-lo,124)
   path(g,[[lo,361],[lo,254],[hi,254],[hi,361]],gold,3.8)
   fade(g,step(q,22.6,22.94),()=>{
    const arc=f=>[X(j+4*f),225-99*Math.sin(f*pi)]
    path(g,map(81,i=>arc(i/80)),group[j+1]+'83',2.5,[5,5])
    glyph(g,arc(u),j+1,19,true)
   })
   text(g,loc(s,'四格內集齊四組','All four in four slots'),640,460,25,gold,710)
   fade(g,step(q,23.41,24.2),()=>text(g,'σ(k + 4) = σ(k)',640,528,39,ink,650))
  })
 })
}
const linearStates=[[.01,.01,.01,.01,.01]]
for(let i=0;i<4;i++){
 const z=linearStates.at(-1),w=z.slice()
 w[i]=-2*z[4];w[4]=z.slice(0,4).reduce((a,b)=>a+b)/4
 linearStates.push(w)
}
function linear(g,s,q,c){
 const pick=step(q,27.8,29.76)*4,j=Math.min(3,Math.floor(pick)),f=pick-j
 const {x,y}=c
 ring(g,c,reel[0],q<27?-1:pick,null,0,1-step(q,29.66,30),step(q,27,27.49))
 fade(g,gate(q,25.33,26,26.82,27.17),()=>{
  const a=step(q,25.54,26.79),r=118,d=mix(.5,.042,a)
  const X=v=>x+118*(v-.5)/d,Y=v=>y-118*(v-.5)/d
  line(g,x-r,y,x+r,y,gold);line(g,x,y-r,x,y+r,gold)
  g.save();g.beginPath();g.rect(x-r,y-r,2*r,2*r);g.clip()
  path(g,map(141,i=>{const h=.5+d*(i/70-1);return [X(h),Y(response(h))]}),teal,4.5);g.restore()
  line(g,x-r/2,y-r,x+r/2,y+r,red,2,[6,6])
  const h=.5+d*.44*Math.cos((q-25.3)*pi)
  path(g,[[X(h),y],[X(h),Y(response(h))],[x,Y(response(h))]],gold,2.4)
  dot(g,[X(h),Y(response(h))],7,red,bg)
  text(g,'p(½) = ½',902,93,40,ink)
  const u=step(q,26,26.93),L=85*u
  line(g,846,334,846+L,334,gold,6)
  line(g,846+L,334,846+L,334-2*L,teal,6)
  text(g,'h',869,367,29,gold,60)
  text(g,'−2h',1011,264,31,teal,103)
  text(g,'p′(½) = −β / 2 = −2',903,473,40,red,530)
 })
 fade(g,gate(q,27.15,27.62,29.66,30),()=>{
  const z=linearStates[Math.floor(pick)]
  for(let i=0;i<5;i++){
   const X=x+47*(i-2),Y=y-z[i]*4200,C=i<4?group[i+1]:gold
   line(g,X,y-93,X,y+93,grid)
   line(g,X,y,X,Y,C,10);dot(g,[X,Y],6,C)
   text(g,i<4?'u'+(i+1):'h',X,y+117,22,C,46)
  }
  line(g,x-119,y,x+119,y,grey,1.5,[4,5])
  if(f>.01){
   const X=x+47*(j-2),w=linearStates[j+1]
   dot(g,move([x+94,y-4200*z[4]],[X,y-4200*w[j]],f),8,group[j+1],bg)
   for(let i=0;i<4;i++)dot(g,move([x+47*(i-2),y-4200*z[i]],[x+94,y-4200*w[4]],f),4,gold)
  }
  text(g,'u'+['₁','₂','₃','₄'][j]+'′ = −2h',903,161,39,group[j+1],515)
  text(g,'h′ = (u₁ + u₂ + u₃ + u₄) / 4',903,248,33,ink,590)
  fade(g,step(q,27.62,28),()=>{
   text(g,'P =',708,384,35,ink,80)
   for(let i=0;i<4;i++)fade(g,.16+.84*clamp(pick-i+.1),()=>text(g,['A₁','A₂','A₃','A₄'][i],1101-i*99,384,40,group[i+1],76))
   arrow(g,[1141,439],[1141-pick*98,439],teal)
   text(g,loc(s,'先行','First'),1104,485,22,teal,190)
  })
 })
}
// The disk image at fraction t has centre -2t/(1-t²) and radius (1+t²)/(1-t²).
// Only the t=1 endpoint supplies the half-plane test. No root at the pole.
function spectrum(g,s,q,c){
 const {x,y}=c,t=gate(q,35.92,36.96,40.9,42.53),r=48+136*(1-t)**1.72
 const locRoot=(z,k=t)=>{const p=cayley(z,k);return p&&[x+r*p[0],y-r*p[1]]}
 const exit=step(q,42.39,43)
 const reveal=step(q,30,30.31)
 if(reveal<1)dot(g,[x,y],r,null,grey,2.2)
 fade(g,(1-exit)*reveal,()=>{
  g.save();g.beginPath();g.rect(45,83,511,446);g.clip()
  if(t>.9995){
   g.fillStyle=teal+'14';g.fillRect(45,83,x-45,446)
   line(g,x,83,x,529,gold,3.5)
  }else{
   const den=1-t*t
   dot(g,[x-r*2*t/den,y],r*(1+t*t)/den,teal+'13',gold,3.1)
  }
  line(g,47,y,555,y,grey+'90',1.6);line(g,x,81,x,530,grey+'90',1.6)
  for(const i of [0,1]){
   for(const [j,z] of D.roots[i].entries()){
    const p=locRoot(z),b=step(q,30+i*.82+j*.109,30.53+i*.82+j*.109)
    if(q<31.95&&b>0&&b<1){
     const pp=move([x,y],p,b)
     line(g,x,y,...pp,col[i]+'4A',2)
     dot(g,pp,5,col[i]);dot(g,p,14*(1-b)+4,null,col[i]+'75',1.8)
    }
    if(j===0||j===1){
     const w=step(q,31.28+i*.64,32.18+i*.64)
     line(g,x,y,...move([x,y],p,w),col[i]+'90',2,i===0?[6,5]:[])
    }
    if(t>0&&t<1)path(g,map(17,k=>locRoot(z,Math.max(0,t-.19+.19*k/16))),col[i]+'68',2)
    fade(g,b,()=>point(g,p,i,7))
   }
  }
  if(t<1&&q>=35.45&&q<37.1)dot(g,locRoot([-1,0]),9,gold,bg)
  g.restore()
  text(g,'β = 4',x,59,23,grey,231)
  text(g,t>.9995?'Re(s) = 0':t>.001?'s = (r − t) / (1 + tr)':'|r| = 1',x,562,26,gold,475)
 })
 fade(g,exit,()=>ring(g,c,reel[1]))
 fade(g,gate(q,30,30.56,33.66,34.08),()=>{
  for(const i of [0,1]){
   const Y=171+150*i
   const a=step(q,32+.41*i,33.39+.41*i)
   const from=D.rates[i]**words[i].length,to=D.rates[i],X=v=>998+(v-1)*1350
   key(g,s,i,659,Y,239)
   line(g,653,Y+51,1191,Y+51,grid,2.6)
   line(g,X(1),Y+34,X(1),Y+68,gold,3)
   fade(g,step(q,30.43+i*.73,30.95+i*.73),()=>{
    text(g,(a<.5?from:to).toFixed(5),1082,Y,37,col[i],221)
    const p=[X(mix(from,to,a)),Y+51]
    point(g,p,i,8)
    if(a>0)line(g,X(from),Y+51,p[0],Y+51,col[i]+'86',3)
   })
  }
  const q1=step(q,31.85,32.43)
  text(g,q1<.5?'ρ = max |r|':'γ = ρ¹⁄ᴸ',923,463,38,ink,451)
  text(g,loc(s,'週期長度','Period')+'   L = 4, 8',923,530,24,grey,449)
 })
 fade(g,gate(q,34,34.5,42.47,43),()=>interval(g,s,q))
}
function interval(g,s,q){
 const X=i=>680+(i-66)*18,Y=v=>223-1425*(v-1)
 const b=step(q,34.82,35.91),t=keys(q,34,66,35,75,36,85,37,80,37.8,75,38.7,85,39,75,39.99,85,40.95,75,41.98,85,42.94,80)
 const l=X(75),r=X(85)
 g.fillStyle=teal+'18';g.fillRect(l,98,(r-l)*b,250)
 for(const i of [0,1]){
  key(g,s,i,681+i*261,55,245)
  const pts=map(29,k=>[X(66+k),Y(D.scan[66+k][i])])
  path(g,pts,col[i]+'7C',2.6)
  for(const [j,p] of pts.entries())point(g,p,i,Math.abs(66+j-t)<.53?7:3.6)
 }
 line(g,671,223,1194,223,gold,2,[5,5])
 text(g,'γ = 1',661,223,22,gold,91,'right')
 line(g,X(t),93,X(t),350,grey,1.8,[4,6])
 for(const i of [75,85]){
  dot(g,[X(i),348],5,teal)
  text(g,(i/20).toFixed(2),X(i),375,22,teal,84)
 }
 text(g,'β',1199,368,25,ink,34)
 line(g,l,348,mix(l,r,b),348,teal,4)
 fade(g,gate(q,35.89,36.32,37.9,38.27),()=>{
  text(g,'s = (r − 1) / (r + 1)',922,458,31,ink,460)
  fade(g,step(q,37,37.78),()=>{
   text(g,'f(−1) ≠ 0',922,536,35,gold,413)
   for(let i=0;i<2;i++){
    const x=mix(l,r,step(q,37.02+i*.14,37.82+i*.14))
    line(g,l,402+14*i,x,402+14*i,col[i],2.5)
    point(g,[x,402+14*i],i,5)
   }
  })
 })
 fade(g,gate(q,38,38.47,40.89,41.22),()=>{
  for(let i=0;i<5;i++){
   const x=703+i*114
   const reveal=step(q,38+i*.12,38.48+i*.12)
   fade(g,reveal,()=>{
    text(g,'Δ'+(i+1),x,448,26,ink,70)
    if(q<39.05){
     const w=(i+1)*10
     for(let j=0;j<=i;j++)for(let k=0;k<=i;k++){
      const idx=2*k-j+1
      dot(g,[x+10*k-w/2+5,512+10*j-w/2+5],3.6*reveal,idx>=0&&idx<=5?teal:grid)
     }
     path(g,[[x-w/2-8,482],[x-w/2-8,545],[x-w/2-8+reveal*(w+16),545]],gold,2.3)
    }
   })
   fade(g,step(q,39.08+i*.13,39.41+i*.13),()=>text(g,'+',x,493,37,teal,70))
   if(i===1)fade(g,step(q,40,40.79),()=>{
    text(g,'−',x,546,36,red,70)
    text(g,'Δ₂(4) = '+String(D.minors[0][1]).replace('-','−'),1048,546,24,red,287)
   })
  }
  point(g,[627,493],1,7)
  fade(g,step(q,40,40.62),()=>point(g,[627,546],0,7))
 })
 fade(g,step(q,41,41.55),()=>{
  text(g,'W = 4    →    γ > 1',922,455,33,red,506)
  text(g,'W = 5    →    ∃ γ < 1',922,526,33,teal,506)
  line(g,773,557,773+298*step(q,41.66,42.85),557,teal,3)
 })
}

function search(g,s,q,c){
 const change=step(q,47,47.95)
 const drop=step(q,50.4,51)
 // Align the two occurrences in each group with the first two occurrences in the new word.
 if(q<47.95)ring(g,c,reel[1],-1,reel[2],change)
 else if(q<50.3)ring(g,c,reel[2])
 else ring(g,c,reel[0],-1,reel[2],1-step(q,50.3,50.99))
 fade(g,gate(q,47.11,47.88,47.94,47.95)+gate(q,50.299,50.30,50.301,50.93),()=>{
  reel[2].forEach((id,k)=>{
   if(reel[2].slice(0,k).filter(v=>v===id).length===2){
    const u=q<50?step(q,47.6,47.94):1-step(q,50.3,50.65)
    glyph(g,rail({...c,r:c.r+(1-u)*58},k,12),id,18)
   }
  })
 })
 fade(g,gate(q,43,43.49,50.57,51),()=>{
  text(g,'W = 5',c.x,c.y-51,31,ink,237)
  text(g,'L = '+(change<.5?8:12),c.x,c.y,26,grey,236)
  text(g,'γ = '+D.rates[change<.7?1:2].toFixed(5),c.x,c.y+55,30,change<.7?teal:purple,246)
 })
 const X=k=>726+(k-4)*140,Y=v=>219-(v-1)*2140
 const enter=step(q,43,43.95),sort=step(q,44.76,45.86)
 fade(g,enter*(1-drop),()=>{
  fade(g,1-step(q,44.38,44.96),()=>{
   text(g,'8! / (2!)⁴ = 2,520',931,115,35,ink,480)
   text(g,'β = 4',930,508,28,gold,170)
  })
  fade(g,sort,()=>{
   line(g,656,Y(1),1209,Y(1),gold,2.2,[6,5])
   for(const v of [.90,.95,1,1.04]){
    text(g,v.toFixed(2),640,Y(v),21,v===1?gold:grey,75,'right')
    if(v!==1)line(g,656,Y(v),1209,Y(v),grid,1.4)
   }
   text(g,'γ',628,83,28,grey,44)
   for(const k of [4,5,6,7])fade(g,k>=6?1-change:1,()=>{
    text(g,'W = '+k,X(k),472,22,grey,126)
   })
  })
  let n=0
  const max=step(q,43.3,44.7)*105
  for(const [gap,v,count] of D.search[0]){
   const boundary=v===1
   for(let i=0;i<count/24;i++,n++){
    const m=clamp(max-n),a=clamp(sort*1.35-(n%7)*.05)
    const z=move([729+(n%15)*29,191+35*Math.floor(n/15)],[X(gap)+(i-(count/24-1)/2)*5.3,Y(v)],a)
    const highlight=step(q,46.03,46.75)
    const alpha=(boundary?1:1-highlight*.68)*(1-change)
    fade(g,alpha,()=>dot(g,z,m*mix(6,2.37,a),boundary?gold:v>1?red:teal))
   }
  }
  fade(g,gate(q,43.7,44.5,45.72,46.02),()=>{
   dot(g,[843,553],6,teal)
   text(g,loc(s,'代表 24 種排法','24 schedules'),866,553,22,grey,326,'left')
  })
  fade(g,gate(q,46.03,46.27,46.84,47.3),()=>{
   text(g,loc(s,'待定','Unresolved')+'   192 + 576 = 768',932,542,28,gold,538)
   for(const [gap,count] of [[6,192],[7,576]]){
    const r=10+count/24*2.7*step(q,46.16,46.86)
    line(g,X(gap)-r,Y(1)+10,X(gap)+r,Y(1)+10,gold,3)
   }
  })
  fade(g,change,()=>{
   let index=0
   for(const [gap,v,count] of D.search[1]){
    for(let i=0;i<count/24;i++,index++){
     const p=move([X(gap),Y(1)],[X(gap)+(i-(count/24-1)/2)*5.3,Y(v)],step(q,47.49+index*.011,48.17+index*.011))
     dot(g,p,2.4,v>1?red:purple)
    }
   }
   text(g,'1,488 / 369,600',933,539,28,purple,492)
   fade(g,step(q,48.77,49.2),()=>{
    const p=step(q,49,50.67)
    const y=Y(D.rates[1]),u=Y(D.rates[2])
    line(g,866,y,962,y,teal,2,[4,5])
    dot(g,[867,y],5,teal)
    arrow(g,[958,y],[958,mix(y,u,p)],purple)
    text(g,D.rates[1].toFixed(5),1052,y,26,teal,175)
    fade(g,p,()=>text(g,D.rates[2].toFixed(5),1052,u,26,purple,176))
   })
  })
 })
}
function swings(g,s,q,c){
 const u=step(q,51,52.17),sq=step(q,52,52.88),start=step(q,53.17,53.9)
 const series=simulate(0,1,4,1,6000).x
 const x0=647,dx=23,Y=v=>299-805*(v-.5)
 const t=keys(q,51,0,52.17,24,53,24,54.65,35.9,55,36,56,52)
 ring(g,c,reel[0],q>=56?-1:t,reel[1],step(q,56.02,56.99),1,gate(q,51,51.21,55.79,56))
 fade(g,gate(q,51,51.29,52.82,53.19),()=>shares(g,c,simulate(0,1,4,1,6000).z[4104+Math.floor(t)]))
 fade(g,gate(q,51,51.29,52.82,53.19),()=>{
  const pts=map(25,i=>[x0+i*dx,Y(series[4104+i])])
  line(g,x0,299,1199,299,gold,2,[6,5])
  text(g,'50%',627,299,23,gold,80,'right')
  for(const [i,p]of pts.entries()){
   const a=clamp(u*25-i)
   if(!a)break
   const c=p[1]<299?teal:red
   const e=mix(p[1],299-Math.abs(p[1]-299)**2/160,sq)
   line(g,p[0],299,p[0],e,c+'48',mix(7,16,sq))
   dot(g,[p[0],e],4,c)
  }
  path(g,pts.slice(0,Math.floor(u*24)+1),red,2.6)
  fade(g,step(q,51.68,52.17),()=>text(g,'RMS = √ mean [(x − ½)²]',930,523,33,red,539))
 })
 fade(g,start*(1-step(q,56.63,56.96)),()=>{
  const t=step(q,53,54.92),b=step(q,54.4,55.8)
  for(const i of [0,1]){
   const x=i?846:627,n=i?8:4,C=col[i]
   key(g,s,i,x-12,87,n===4?193:320)
   D.tails[i].forEach((v,j)=>{
    const f=clamp(t*124-j-i*40)
    const p=[x+(j%n)*44,140+Math.floor(j/n)*37]
    dot(g,p,9*f,bg,C,1.8)
    if(!f)return
    if(v>0)dot(g,p,f*8*v/.127*step(q,54.63+j*.013,55.27+j*.013),C)
    else dot(g,p,f*2*step(q,55.8+j*.009,56.27+j*.009),teal)
   })
   text(g,'10 × '+n+' = '+(n*10),x+(n-1)*22,527,25,C,193)
  }
  text(g,'6,000',c.x,c.y-79,36,ink,250)
  const lo=c.x-117
  line(g,lo,c.y-32,lo+234,c.y-32,grey,2)
  line(g,lo+156,c.y-32,lo+156+78*b,c.y-32,gold,9)
  text(g,loc(s,'最後','Last')+'  2,000',c.x,c.y+4,22,gold,245)
  fade(g,step(q,54.86,55.19),()=>text(g,'RMS ≈ 0.126',c.x,c.y+74,29,red,235))
  fade(g,step(q,55.99,56.86),()=>text(g,'RMS = 0  × 80',1004,578,24,teal,245))
 })
}
// Reuse 120 open places as a counting device, clearing results before assigning people.
function rearrange(g,q){
 const a=step(q,56.72,57.39)
 fade(g,gate(q,56.63,56.96,57.16,57.48),()=>{
  for(let i=0;i<120;i++){
   const left=i<40,j=left?i:i-40,n=left?4:8
   const k=i%30
   const p=move([(left?627:846)+(j%n)*44,140+Math.floor(j/n)*37],
    [686+(k%10)*52,74+121*Math.floor(i/30)+28*Math.floor(k/10)],a)
   dot(g,p,9-a,null,grey+'88')
  }
 })
}
function agents(g,s,q,c){
 const stepN=step(q,57.47,58.87)*8,k=Math.floor(stepN)
 const swap=step(q,60.55,61.28)
 const p=(i,j)=>[686+(j%10)*52,74+121*i+28*Math.floor(j/10)]
 if(q<63){
  const spin=step(q,62.2,63)
  ring(g,c,reel[1],q<59?stepN:-1,[1,2,3,4,2,4,3,1],spin,1-gate(q,59.97,60.61,62.59,62.98),gate(q,57,57.24,58.83,59))
  fade(g,gate(q,60.55,61.18,62.52,62.89),()=>{
   for(let i=0;i<4;i++){
    const p=rail(c,i+.5,4),v=rail(c,i,4)
    line(g,c.x,c.y,...v,group[i+1]+'80',2)
    glyph(g,move([c.x,c.y],p,.57),i+1,24)
   }
   dot(g,[c.x,c.y],36,bg,gold)
   text(g,'¼',c.x,c.y,36,gold,55)
  })
 }
 fade(g,gate(q,57,57.29,58.73,59.02),()=>{
  const people=D.people[k]
  const a=people.flat().reduce((a,v)=>a+v,0)
  text(g,'N = 120',c.x,c.y-64,31,ink,235)
  text(g,'A  '+a,c.x,c.y-3,30,teal,210)
  text(g,'B  '+(120-a),c.x,c.y+56,30,red,210)
  people.forEach((row,i)=>{
   glyph(g,[615,102+i*121],i+1,18,i===reel[1][k%8]-1)
   for(let j=0;j<30;j++){
    const v=row[j],h=step(q,57.08+i*.05+j*.003,57.28+i*.05+j*.003)
    const r=8+4*(k>0&&v!==D.people[k-1][i][j]?1-step(stepN-k):0)
    dot(g,p(i,j),h*r,v?teal:red)
   }
  })
 })
 const m=step(q,59.03,59.87)
 fade(g,gate(q,59.01,59.31,61.58,62.02),()=>{
  const X=v=>683+v*3370
  for(const i of [0,1,2]){
   const a=i===2?step(q,59.99,60.68):step(q,58.95+i*.16,59.42+i*.23)
   const y=166+i*143,C=col[i]
   fade(g,a*(i<2?1-swap:1),()=>{
    text(g,loc(s,...labels[i===2?3:i]),i===2?640+177*swap:640,y-57,24,C,310,'left')
    line(g,X(0),y,X(.15),y,grid,2.5)
    const {rms,mean,observed}=D.agents[i]
    rms.forEach((v,j)=>{
     const x=i===2?mix(X(v),690+(observed[j]-20)*21,swap):X(v)
     dot(g,[x,y+(j%5-2)*11],4.8*a,C+'A8')
    })
    const mx=X(mean)
    fade(g,i===2?1-swap:1,()=>{
     text(g,mean.toFixed(5),1118,y-59,26,C,185)
     line(g,mx,y-33,mx,y-33+66*m,C,3);point(g,[mx,y],i,6)
    })
   })
  }
  fade(g,1-step(q,60.31,60.6),()=>{
   text(g,'RMS',c.x,c.y-41,31,grey,217)
   text(g,loc(s,'每組排程','Per policy')+'  × 20',c.x,c.y+23,22,ink,246)
  })
  fade(g,swap,()=>{
   line(g,732,346,732+420*step(q,60.84,61.56),346,purple,4)
   for(const [x,z] of [[732,22],[1152,42]]){
    line(g,x,346,x,415,purple,2,[4,6]);text(g,z,x,304,29,purple,74)
   }
   text(g,loc(s,'最長完整間隔','Longest completed gap'),935,189,26,purple,549)
  })
 })
 fade(g,gate(q,61.78,62.12,62.73,63.03),()=>{
  const n=step(q,61.82,62.92)*16
  for(let k=0;k<16;k++){
   const x=654+k*35,y=455-315*.75**(k+1)
   const a=clamp(n-k)
   line(g,x,455,x,mix(455,y,a),purple+'77',14)
   dot(g,[x,y],4*a,purple)
  }
  text(g,'P = (3 / 4)ⁿ > 0',944,117,32,purple,520)
  text(g,loc(s,'連續落選','Missed draws')+'   n',929,518,24,ink,448)
 })
 if(q>=63){
  const w=[1,2,3,4,2,4,3,1],t=step(q,63.24,63.95)
  ring(g,c,w,-1,reel[1],step(q,64,64.66))
  fade(g,gate(q,63.18,63.39,63.97,64.28),()=>{
   const u=rail(c,0)[0],v=rail(c,7)[0]
   line(g,rail(c,3.5)[0],223,rail(c,3.5)[0],419,grey,2,[6,6])
   path(g,[[u,271],[u,186],[mix(u,v,t),186]],red,4)
   dot(g,[mix(u,v,t),186],7,red)
   if(t===1)line(g,v,186,v,269,red,3)
   text(g,'W = 7',(u+v)/2,119,34,red,167)
  })
 }
}

function close(g,s,q,c){
 const d=q<65.51?0:q<66?1:q<67.97?2:1
 const t=keys(q,64.7,0,65.46,160,65.51,0,65.96,160,66,0,67.79,160,67.97,0,69.99,160)
 const i=Math.min(160,Math.floor(t))
 const compare=[0,1].map(i=>({i,x:simulate(i,d,4,1).x}))
 const a=step(q,64.56,64.97)
 fade(g,a,()=>{
  shares(g,c,simulate(1,d,4,1).z[i])
  text(g,loc(s,'延遲','Delay')+'   d = '+d,c.x,565,25,gold,390)
 })
 fade(g,a,()=>{
  chart(g,s,compare,t,160,d===0?.02:d===2?.40:.20)
  const rms=[0,1].map(i=>D.delays.find(([lag,id])=>lag===d&&id===i)[2])
  fade(g,gate(q,66.68,67.15,67.8,67.96),()=>{
   text(g,'RMS',670,564,23,ink,85)
   for(let j=0;j<2;j++)text(g,rms[j].toFixed(5),839+213*j,564,27,col[j],185)
  })
  fade(g,step(q,68.05,68.77),()=>text(g,loc(s,'局部','Local')+'   β = 4    ·    W = 4, 5',920,562,24,ink,533))
 })
}
export const lab={
 chapter:8,
 title:['哪一組會看到舊數字？','Who sees a stale reading?'],
 intro:['先用相同起點比較輪流與間隔五，再把顯示延遲改為兩格。逐格移動，查看更新前後的平均比例。','Compare rotation and gap five from the same start. Then change the delay to two slots. Move one slot at a time to see the mean before and after each update.'],
 controls:[
  {key:'policy',label:['排程','Schedule'],value:defaults.policy,options:labels.slice(0,3).map(([z,e],i)=>[i,z,e])},
  {key:'slot',label:['已更新格數','Completed updates'],value:defaults.slot,min:0,max:400,step:1},
  {key:'delay',label:['顯示延遲（格）','Display delay (slots)'],value:defaults.delay,min:0,max:2,step:1},
  {key:'beta',label:['反應強度 β','Sensitivity β'],value:defaults.beta,min:0,max:8,step:.05},
  {key:'start',label:['各組起始比例','Initial share in every group'],value:defaults.start,options:seed.map((v,i)=>[i,pct(v),pct(v)])}
 ],
 readout(p){
  const {group,mean,seen,after,gap}=inspect(p)
  return ['最長間隔 '+gap+' 格。第 '+group+' 組看到 '+pct(seen)+'，更新後 A 的平均比例由 '+pct(mean)+' 變成 '+pct(after)+'。',
   'Maximum gap '+gap+' slots. Group '+group+' sees '+pct(seen)+'. Its update moves the mean share on A from '+pct(mean)+' to '+pct(after)+'.']
 }
}
function experiment(g,s,p){
 const c=camera(69),o=inspect(p)
 ring(g,c,words[p.policy],p.slot)
 shares(g,c,o.z,o.group-1)
 text(g,loc(s,'顯示','Display')+'   '+pct(o.seen),c.x,558,26,gold,410)
 const peak=Math.max(...o.x.slice(0,401).map(v=>Math.abs(v-.5)))
 chart(g,s,[{i:p.policy,x:o.x}],p.slot,400,peak<.02?.02:peak<.2?.2:.5,true)
 text(g,'β = '+p.beta+'     d = '+p.delay,1110,106,24,ink,250)
 text(g,loc(s,'下一格','Next')+'   '+pct(o.mean)+'  →  '+pct(o.after),923,565,25,col[p.policy],558)
}
export const offsets=[0,8,17,25,34,43,51,57,64]
export function draw(g,s){
 g.lineCap='round';g.lineJoin='round'
 if(s.params)return experiment(g,s,s.params)
 const q=offsets[s.chapter]+s.cue+s.u,c=camera(q)
 if(q>56.63&&q<57.48)rearrange(g,q)
 if(q<17)opening(g,s,q,c)
 else if(q<25)spacing(g,s,q,c)
 else if(q<30)linear(g,s,q,c)
 else if(q<43)spectrum(g,s,q,c)
 else if(q<51)search(g,s,q,c)
 else if(q<57)swings(g,s,q,c)
 else if(q<64)agents(g,s,q,c)
 else{
  if(q<64.66)agents(g,s,q,c)
  else ring(g,c,reel[1])
  close(g,s,q,c)
 }
}
