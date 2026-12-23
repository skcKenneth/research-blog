import {study} from './data-study.mjs'
import {run,request,schedule,levels,triples,proposals,sum,generation,loss,extra} from './data-model.mjs'
export const nativePalette=true
export const offsets=[0,9,19,34,43,53,59,64]
const paper='#FBF6E9',ink='#231F23',muted='#66565A',wine='#7A1E3A',air='#00647A',gold='#875607',violet='#514287',pale='#CCBCAE',teal='#087169'
const room=[wine,air,violet],pol=[violet,gold,air,wine],letters='ABC'
const names=[['固定','Fixed'],['反應式','Reactive'],['時間表預測','Schedule MPC'],['緩衝預測','Buffered MPC']]
const pi=Math.PI,tau=2*pi,{cos,sin}=Math
const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j))
const L=(s,a,b)=>s.lang==='zh'?a:s.lang==='en'?b:a+'   '+b
const clip=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t
const step=(x,a=0,b=1)=>{const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
const span=(x,a,b,c,d)=>step(x,a,b)*(1-step(x,c,d))
function keys(q,...p){
 for(let i=2;i<p.length;i+=2)if(q<=p[i])return mix(p[i-1],p[i+1],step(q,p[i-2],p[i]))
 return p.at(-1)
}
const add=(p,x,y)=>[p[0]+x,p[1]+y],to=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const radial=(p,a,w,h=w)=>add(p,w*cos(a),h*sin(a))
const pct=x=>(100*x).toFixed(1)+'%'
const sim=run(),days=seq(4,i=>run(i))
function fade(g,u,f){if(u<.001)return;g.save();g.globalAlpha*=clip(u);f();g.restore()}
function txt(g,v,x,y,n=24,c=ink,width=530,align='center'){
 g.fillStyle=c;g.textAlign=align;g.textBaseline='middle'
 g.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
 g.fillText(String(v),x,y,width)
}
function path(g,p,c,w=2,dash=[],fill=false){
 if(!p.length)return
 g.beginPath();g.moveTo(...p[0])
 for(let j=1;j<p.length;j++)g.lineTo(...p[j])
 if(fill){g.closePath();g.fillStyle=c;g.fill();return}
 g.lineWidth=w;g.strokeStyle=c;g.setLineDash(dash);g.stroke()
 if(dash.length)g.setLineDash([])
}
const line=(g,a,b,c=pale,w=2,dash=[])=>path(g,[a,b],c,w,dash)
const pen=(g,fn,v,c,w=3,n=90,dash=[])=>path(g,seq(n+1,j=>fn(v*j/n)),c,w,dash)
function dot(g,p,r,c,border=null,w=2){
 if(r<=0)return
 g.beginPath();g.arc(...p,r,0,tau)
 if(c){g.fillStyle=c;g.fill()}
 if(border){g.lineWidth=w;g.strokeStyle=border;g.stroke()}
}
function mark(g,p,i,r=9){
 const c=pol[i]
 if(i===0)return dot(g,p,r,c,paper,2)
 const n=i===2?3:4,h=i===1?pi/4:-pi/2
 const pts=seq(n,j=>radial(p,h+j*tau/n,1.25*r))
 path(g,pts,c,1,[],true);path(g,[...pts,pts[0]],paper,1.6)
}
function arrow(g,a,b,c,w=3){
 const t=Math.atan2(a[1]-b[1],a[0]-b[0])
 line(g,a,b,c,w)
 if(Math.hypot(a[1]-b[1],a[0]-b[0])>13)path(g,[radial(b,t-.45,11),b,radial(b,t+.45,11)],c,w)
}
function pulse(g,p,c,u,r=8){
 if(u>0&&u<1)fade(g,4*u*(1-u),()=>dot(g,p,r+18*u,null,c,2.4))
}
function fan(g,p,r,t,amount){
 const radius=r*(.94+.04*amount)
 dot(g,p,radius+6,paper,air,3)
 dot(g,p,radius-2,null,air+'57',1.8)
 for(let j=0;j<5;j++){
  const a=t+j*tau/5
  const pts=seq(19,k=>radial(p,a+.57*(k/18)**2,radius*(.15+.77*k/18)))
  pts.push(...seq(19,k=>radial(p,a+.58-.09*k/18+.49*sin(pi*k/18),radius*(.92-.77*k/18))))
  path(g,pts,air+'72',1,[],true);path(g,pts,air,1.6)
 }
 dot(g,p,.19*r,paper,air,3);dot(g,p,.07*r,gold)
}
// Stream widths encode command. The threaded strokes indicate direction only.
function duct(g,a,b,u,t,scale=1){
 const P=f=>[mix(a[0],b[0],f),mix(a[1],b[1],step(f))]
 const w=(7+32*u)*scale
 pen(g,P,1,air+'28',w,40)
 for(const side of [-1,1])pen(g,f=>add(P(f),0,w*side/2),1,air+'A1',1.8,40)
 for(let k=0;k<5;k++){
  const x=(k/5+t)%1
  path(g,seq(9,j=>add(P(Math.max(0,x-.074+j*.00925)),0,(k%3-1)*w*.19)),air,2)
 }
}
const rowpt=(p,j,n,scale=1)=>add(p,(j%13-(Math.min(n-13*Math.floor(j/13),13)-1)/2)*21*scale,
 (Math.floor(j/13)-(Math.ceil(n/13)-1)/2)*26*scale)
function shell(g,p,i,z,level=0){
 const w=188*z,h=68*z,P=t=>radial(p,t*tau,w,h)
 const pts=seq(97,k=>P(k/96))
 path(g,pts,room[i]+(level>.5?'12':'0B'),1,[],true)
 path(g,pts,room[i]+'92',2)
 pen(g,t=>add(P(t/2),0,9*z),1,room[i]+'46',2)
 for(const j of [0,.5])line(g,P(j),add(P(j),0,9*z),room[i]+'65',2)
}
export const landing=rowpt([472,303],0,13,1.42)
function hub(g,s,q){
 const expand=step(q,1,2.18),shrink=step(q,7.77,9)
 const p=to(to([472,303],[626,136],expand),[296,245],shrink)
 const z=keys(q,0,1.42,1,1.42,2.18,1,7.77,1,9,1.08)
 const rows=[p,[626,308],[626,480]]
 const k=q<3?48:q<4?Math.round(mix(48,46,step(q,3,4))):q<6.44?46:48
 const visitors=keys(q,0,1,3,1,4,0,5,0,5.93,1)
 const stay=span(q,3.06,3.76,6,6.82)
 const f=step(q,7.18,7.88),visible=expand*(1-shrink)
 const S=sim.N[48],A=sim.N[46]
 const numbers=1-Math.max(span(q,3,3.22,3.86,4),span(q,5,5.14,5.82,6),span(q,6,6.15,6.74,6.87))
 fade(g,visible,()=>{
  const root=[142,312]
  rows.forEach(([x,y],j)=>duct(g,root,[x-193,y],sim.U[k][j],q*.42))
  fan(g,root,69,q*1.69,sum(sim.U[k]))
  for(let j=1;j<3;j++){
   shell(g,rows[j],j,1)
   txt(g,letters[j],626,rows[j][1]-48,25,room[j],43)
  }
  for(let j=0;j<17;j++)dot(g,rowpt(rows[1],j,30),6,air)
  for(let j=0;j<23;j++)dot(g,rowpt(rows[2],j,23),6,violet)
  fade(g,1-step(q,6.9,7.25),()=>{
   txt(g,L(s,'時間表','Plan'),953,49,23,muted,190)
   txt(g,L(s,'在場','Present'),1130,49,23,teal,187)
   for(let j=1;j<3;j++){
    const n=j===1?(visitors<.5?30:17):23
    if(expand<.68)continue
    txt(g,schedule[k][j],953,rows[j][1],38,muted,120)
    fade(g,j===1?numbers:1,()=>txt(g,n,1130,rows[j][1],38,room[j],120))
    line(g,[992,rows[j][1]],[1085,rows[j][1]],pale,1.8,[4,5])
   }
  })
  fade(g,step(q,7.16,7.45),()=>{
   const x=1037,y=525,a=y-200*mix(2.05,1.35,f)
   line(g,[x,y],[x,115],air+'30',48)
   line(g,[x,y],[x,a],air,40)
   line(g,[967,a],[1110,a],gold,4)
   txt(g,'Σ u ≤ '+(f<.5?'2.05':'1.35'),x,a-46,30,gold,325)
   txt(g,L(s,'共用上限','Shared limit'),x,569,23,ink,350)
  })
 })
 shell(g,p,0,z)
 txt(g,'A',p[0],p[1]-48*z,28,wine,51)
 for(let i=0;i<26;i++){
  const u=clip(1.55*stay-.55*i/25),a=rowpt(p,i,39,z)
  fade(g,u,()=>dot(g,add(a,0,-86*(1-u)),6,air))
 }
 for(let j=0;j<13;j++){
  const v=clip(1.35*visitors-.35*j/12)
  const a=rowpt(rows[1],17+j,30),b=add(rowpt(p,j,13,z),0,26*stay)
  const d=add(to(a,b,v),65*sin(pi*v),0)
  dot(g,d,z*6.6,wine,paper,1.3)
  if(q<1)pulse(g,d,gold,step(q,.04+j*.052,.3+j*.052))
  if(v>0&&v<1)line(g,d,add(d,0,16),wine+'72',2.3)
 }
 fade(g,1-step(q,6.9,7.25),()=>{
  const x=mix(928,953,expand),y=p[1]
  fade(g,1-step(expand,0,.65),()=>txt(g,L(s,'時間表','Timetable'),x,y-82,27,muted,368))
  txt(g,schedule[k][0],x,y,mix(92,38,expand),muted,180)
  fade(g,expand,()=>{
   const n=(stay>.5?A[0]-S[0]:0)+(visitors>.5?S[0]:0)
   line(g,[994,y],[1085,y],pale,1.8,[4,5])
   fade(g,numbers,()=>txt(g,n,1130,y,38,wine,122))
  })
 })
 fade(g,step(q,8.14,9),()=>{
  textCount(g,s,296,391)
  const p=[438,245],z=step(q,8.4,9)
  pen(g,f=>to(p,[591,245],f),z,air,2)
 })
}
function textCount(g,s,x,y){
 txt(g,L(s,'時間表','Plan')+'   0',x,y-36,24,muted,344)
 txt(g,L(s,'在場','Present')+'   13',x,y+7,27,wine,396)
}
function thirteen(g,s,q){
 const p=[296,245]
 shell(g,p,0,1.08)
 const lift=span(q,9,10.54,15.4,17.2)
 txt(g,'A',296-180*lift,193.16-53*lift,28,wine,51)
 for(let j=0;j<13;j++){
  const a=rowpt(p,j,13,1.08)
  dot(g,a,7.128,wine,paper,1.3)
  const u=step(q,9+j*.05,9.35+j*.05)
  pulse(g,a,teal,u)
 }
 textCount(g,s,296,391)
}

// A mixed room becomes a one-step balance, then the balance becomes a time series.
function balance(g,s,q){
 const base=sim.C[48][0],plus=generation(13),minus=loss(base,.08)
 const p=[296,245],v=span(q,9,10.54,15.4,17.2)
 const a=step(q,11,12),b=step(q,12,12.92),c=step(q,15,15.96)
 const draw=step(q,12.87,13.9),zoom=span(q,14.6,15.36,16.61,17.37),spread=step(q,16.65,17.55)
 const y=z=>Math.min(553,mix(495-(z-430)*.225,439-(z-base)*2.77,zoom))
 const x=k=>634+(k-42)*39
 const E=sim.C[49][0]
 fade(g,v,()=>{
  const h=v*82
  pen(g,u=>radial(add(p,0,-h),u*tau,203,73),1,air+'77',2.2)
  for(const sign of [-1,1])line(g,add(p,203*sign,0),add(p,203*sign,-h),air+'76',2)
  for(let j=0;j<39;j++){
   const t=q*.96+j*2.4,r=65+(j%4)*32
   pen(g,l=>add(p,r*cos(t+l*.45),-h*.56+34*sin(2*t+l*.9)+j%7*2),1,air+'55',1.7,13)
   dot(g,add(p,r*cos(t+.45),-h*.56+34*sin(2*t+.9)+j%7*2),2.8,air)
  }
  txt(g,'180 m³',296,57,29,air,209)
 })
 thirteen(g,s,q)
 fade(g,1-draw,()=>{
  const m=Math.round(1+12*b)
  for(let j=0;j<13;j++){
   const start=rowpt(p,j,13,1.08),end=[675+j*39,248]
   const t=step(q,j===0?10.7:11.96+j*.043,j===0?11.68:12.43+j*.043)
   const pos=l=>add(to(start,end,l),0,-(58+(j%5)*12)*sin(pi*l))
   if(t===0)continue
   fade(g,1-t,()=>pen(g,pos,t,air+'75',2,40))
   dot(g,pos(t),8,air)
   fade(g,t,()=>line(g,add(end,0,21),add(end,0,64),air,7))
  }
  fade(g,1-step(a,0,.4),()=>{
   const t=step(q,9,10.7)
   pen(g,f=>to([438,245],[678,245],f),.6375+.3625*t,air,2)
   if(t>0)pen(g,j=>[678+492*j,245+55*sin(8*pi*j)*Math.exp(-4*j)],t,wine,3,130)
   fade(g,step(q,9,9.4),()=>txt(g,'CO₂',928,183,33,wine))
   fade(g,step(q,9,9.6),()=>txt(g,L(s,'均勻混合','Perfect mixing'),928,324,25,air,478))
  })
  fade(g,step(a,.43,1),()=>{
   txt(g,m+' × 7.5 ppm',909,106,32,air,459)
   txt(g,'+ '+generation(m).toFixed(1)+' ppm',909,383,39,wine,486)
  })
 })
 fade(g,draw,()=>{
  const head=base+plus
  fade(g,1-step(zoom,0,.09),()=>{
   line(g,[603,y(430)],[1188,y(430)],air,2.2,[8,6])
   txt(g,L(s,'室外','Outside')+'  430 ppm',1158,530,23,air,376,'right')
  })
  fade(g,1-spread,()=>{
   const h=step(q,13,13.85),l=step(q,14,14.89)
   const A=[mix(716,x(48),spread),y(430+(base-430)*h)],B=[879,y(head)],C=[1051,y(E)]
   line(g,[A[0],495],A,wine+'2a',41)
   line(g,[A[0],495],A,wine,3)
   dot(g,A,8,wine)
   txt(g,Math.round(base)+' ppm',A[0],A[1]-39,26,wine,183)
   fade(g,span(q,14,14.38,14.57,14.79),()=>{
    arrow(g,[879,y(430)],[879,y(430+l*(base-430))],air,3)
    txt(g,'C − 430',1010,324,25,air,210)
   })
   fade(g,step(zoom,.61,.96),()=>{
    const z=step(q,14.8,15.37)
    arrow(g,A,to(A,B,z),teal,4)
    txt(g,'+97.5',842,B[1]-43,27,teal,139)
    arrow(g,B,to(B,C,c),air,4)
    txt(g,'−'+minus.toFixed(1),1091,272,27,air,160)
    txt(g,'uₐ = 0.08',1091,215,25,air,239)
    fade(g,c,()=>{
     dot(g,C,9,wine)
     txt(g,Math.round(E)+' ppm',1060,C[1]+47,27,wine,190)
     pen(g,f=>add(to(A,C,f),0,95*sin(pi*f)),step(q,15.86,16.7),wine+'99',2.5,56,[6,4])
     txt(g,'+ '+(E-base).toFixed(1)+' ppm',885,557,31,wine,197)
    })
   })
  })
  fade(g,step(zoom,1,.14)*spread,()=>{
   const stop=keys(q,17.13,48,17.83,53,18.5,56)
   const P=k=>[x(k),y(mix(sim.C[Math.floor(k)][0],sim.C[Math.ceil(k)][0],k%1))]
   line(g,[634,y(430)],[634,89],pale,2)
   for(const d of [42,48,53,56])line(g,[x(d),y(430)],[x(d),y(430)+10],air)
   path(g,[...seq(1+Math.floor(stop)-42,j=>P(42+j)),P(stop)],wine,4)
   dot(g,P(stop),9,wine)
   for(let j=48;j<=52;j++)fade(g,step(stop,j,j+1),()=>line(g,[x(j)+2,459],[x(j+1)-2,459],wine,9))
   fade(g,step(stop,52,53),()=>{
    dot(g,P(53),6,wine);txt(g,Math.round(sim.peak)+' ppm',x(53),72,27,wine,247)
    line(g,P(53),[x(53),459],wine+'75',2,[6,5])
   })
   fade(g,step(q,18,18.8),()=>{
    const t=step(q,18,18.89)
    line(g,[634,y(1000)],[634+546*t,y(1000)],gold,3,[7,7])
    txt(g,'1,000 ppm',806,y(1000)+35,24,gold,236)
   })
  })
 })
 fade(g,step(q,14.5,15.7),()=>{
  const p=[mix(141,155,step(q,18.2,19)),517]
  duct(g,p,[396,517],.08,q*.58)
  fan(g,p,43,q*1.85,1.08);txt(g,'0.08',458,517,26,wine,107)
 })
}
const fixedAndReactive=[0,1].map(j=>({asked:request(j,days[j].C[48],schedule[48]),given:days[j].U[48]}))
function allocation(g,s,q){
 const e=step(q,19,19.89),r=step(q,20.8,21.24),apply=step(q,22,22.88)
 const root=to([155,517],[160,306],e)
 const row=[145,311,477]
 const U=seq(3,i=>mix(fixedAndReactive[0].asked[i],fixedAndReactive[1].asked[i],r))
 const V=seq(3,i=>mix(U[i],fixedAndReactive[1].given[i],apply))
 for(let j=0;j<3;j++){
  const p=to([396,517],[555,row[j]],e)
  const x=643
  fade(g,j?e:1,()=>duct(g,root,p,V[j],q*.68))
  fade(g,e,()=>{
   txt(g,letters[j],603,row[j],29,room[j],64)
   const y=row[j],end=x+V[j]*422
   line(g,[x,y],[x+422,y],pale,2)
   line(g,[x,y],[x+422*U[j],y],room[j]+'34',28)
   line(g,[x,y],[end,y],room[j],11)
   dot(g,[end,y],9,room[j],paper)
   line(g,[x+33.76,y+22],[x+33.76,y-22],gold,2.5)
   txt(g,V[j].toFixed(2),1152,y,30,room[j],128)
   fade(g,1-step(r,0,.42),()=>txt(g,L(s,'時間表','Plan')+'   '+schedule[48][j],825,y-49,23,muted,357))
   fade(g,step(r,.5,1)*(1-apply),()=>txt(g,Math.round(days[1].C[48][j])+' ppm',825,y-49,24,muted,297))
   if(j===0)pulse(g,[end,y],wine,step(q,20,20.96))
  })
 }
 fan(g,root,43+36*e,q*1.85,sum(V))
 fade(g,e,()=>{
  txt(g,'Σ u  ≈  '+sum(V).toFixed(2),188,148,29,air,281)
  txt(g,apply>.95?L(s,'分配','Applied'):L(s,'要求','Requests'),188,193,22,muted,267)
  txt(g,L(s,'上限','Limit')+'   1.35',188,467,25,gold,288)
  txt(g,'u ≥ 0.08',678,557,24,gold,221)
  for(let j=0;j<4;j++){
   const p=[82+53*j,72]
   mark(g,p,j,10)
   pulse(g,p,pol[j],step(q,19+j*.17,19.4+j*.17))
  }
  fade(g,1-step(r,0,.45),()=>txt(g,L(s,...names[0]),551,52,25,violet,413))
  fade(g,step(r,.5,1)*(1-step(q,22.66,22.93)),()=>txt(g,L(s,...names[1]),551,52,25,gold,413))
 })
}

const tests=proposals(3,48)
function lattice(g,s,q){
 // The change of view separates integer slices of the single capacity inequality.
 const tilt=step(q,24,26.48),e=step(q,23.3,24.68),cut=step(q,24.77,25.13),restrict=step(q,25.23,25.6)
 const center=[350,317],cx=t=>t-1.5
 const project=([a,b,c])=>[
  center[0]+cx(a)*(93-23*tilt)-cx(b)*(54+32*tilt),
  center[1]+cx(a)*(24+9*tilt)+cx(b)*(42-12*tilt)-78*cx(c)]
 const lim=restrict>.5?1.35:2.05,forecast=step(q,25.95,26.36),reveal=step(q,29.53,30.69)
 const choice=tests[0].u.map(f=>levels.indexOf(f))
 const per=seq(4,i=>i)
 function locate(a,b,c){return to([648+a*136,150+152*b],project([a,b,c]),e)}
 function iso(n){
  const points=n===6?[[3,3,0],[3,0,3],[0,3,3]]:[[0,0,3],[0,3,0],[3,0,0]]
  const hull=points.map(project)
  path(g,hull,gold+'13',1,[],true)
  path(g,[...hull,hull[0]],gold,2.4,[6,5])
 }
 fade(g,cut*(1-forecast*.81),()=>{fade(g,1-restrict,()=>iso(6));fade(g,restrict,()=>iso(3))})
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++){
  const xyz=[a,b,c],p=locate(a,b,c),u=xyz.map(j=>levels[j]),z=sum(u)
  const keep=z>2.05?1-cut:z>1.35?1-restrict:1
  const best=xyz.every((v,i)=>v===choice[i])
  const grow=step(q,23+a*.119,23.45+a*.119)*(c===0&&b<3?1:e)
  for(let j=0;j<3;j++)if(xyz[j]<3){
   const dest=xyz.slice();dest[j]++
   if(e>0)line(g,p,locate(...dest),room[j]+'35',1.4*e+.14)
  }
  fade(g,grow,()=>{
   dot(g,p,5,paper,pale,1.6)
   const selected=(reveal&&best)?reveal:0
   fade(g,keep*(best?1:1-.71*reveal),()=>{
    dot(g,p,8+selected*5,selected?wine:air,paper,1.5)
    if(best)pulse(g,p,wine,step(q,29.96,30.97),12)
   })
  })
 }
 fade(g,step(e,.65,1),()=>{
  for(let j=0;j<3;j++){
   const x=[0,0,0];x[j]=3.4
   const end=project(x)
   arrow(g,project([0,0,0]),end,room[j],3.3)
   txt(g,letters[j],end[0]+[22,-24,0][j],end[1]+[12,6,-19][j],24,room[j],43)
  }
  fade(g,step(q,25,25.42),()=>{
   txt(g,'Σ u ≤ '+lim.toFixed(2),350,570,28,gold,315)
  })
 })
 fade(g,1-forecast,()=>{
  fade(g,1-e,()=>{
   fan(g,[195,306],65,q,1.35)
   per.slice(0,3).forEach(j=>{
    txt(g,letters[j],567,150+j*152,28,room[j],50)
    duct(g,[267,306],[531,150+j*152],.36,q*.56)
   })
  })
  per.forEach(j=>{
   txt(g,levels[j].toFixed(2),mix(648+136*j,739+134*j,e),mix(70,197,e),28,air,113)
  })
  fade(g,step(e,.82,1),()=>{
   txt(g,'4 × 4 × 4  =  64',939,291,39,ink,445)
   fade(g,cut,()=>{
    const num=triples.filter(u=>sum(u)<=lim).length
    txt(g,num+' / 64',939,406,43,air,323)
    txt(g,L(s,'可行組合','Feasible triples'),939,482,25,muted,452)
   })
  })
 })
 fade(g,forecast,()=>forecastLines(g,s,q))
}
function forecastLines(g,s,q){
 const t=step(q,26,27.84),toCosts=step(q,28.47,29.18),best=tests[0],choose=step(q,29.6,30.66)
 const rows=step(q,30.47,31.19)
 fade(g,1-step(rows,0,.49),()=>{
  const x=k=>722+74*k,y=v=>420-(v-430)*.177
  fade(g,1-step(toCosts,0,.53),()=>{
   line(g,[722,420],[1172,420],pale)
   line(g,[722,420],[722,89],pale)
   for(let k=0;k<=6;k++){
    line(g,[x(k),420],[x(k),427],muted)
    txt(g,'+'+k,x(k),453,21,muted,54)
   }
   txt(g,'A     CO₂ (ppm)',925,54,25,wine,410)
   // Equal room-A commands have exactly the same forecast. Retain one of each.
   const distinct=levels.map(u=>tests.find(v=>v.u[0]===u))
   distinct.forEach((z,j)=>{
    const data=[sim.C[48][0],...z.trace.map(v=>v[0])]
    const k=clip(1.45*t-.14*j)*6,lo=Math.floor(k)
    const end=[x(k),y(mix(data[lo],data[Math.ceil(k)],k-lo))]
    path(g,[...seq(lo+1,i=>[x(i),y(data[i])]),end],room[0],3.2,[[],[8,4],[2,6],[10,4,2,4]][j])
    dot(g,end,6,wine)
    fade(g,step(k,5.2,6),()=>txt(g,levels[j].toFixed(2),1207,end[1]+[0,-5,-3,5][j],21,wine,68))
   })
   fade(g,step(q,27.1,27.64),()=>{
    const w=step(q,27.91,28.68)
    for(let i=0;i<3;i++){
     const n=extra(schedule[48][i],5),value=w>.5?(n||.5):n
     const weight=n||.5
     txt(g,letters[i]+'   '+value,835+i*147,540,24,room[i],141)
     line(g,[784+i*147,578],[784+i*147+weight*2.6*w,578],room[i],6)
     pulse(g,[784+i*147+weight*2.6*w,578],room[i],w,3)
    }
    txt(g,w>.5?L(s,'權重','Weight'):L(s,'預測','Forecast'),671,540,22,muted,181)
   })
  })
  fade(g,step(toCosts,.51,.96),()=>{
   const f=step(q,28.84,29.88)
   for(let i=0;i<tests.length;i++){
    const z=tests[i],p=[742+22*i,370],h=244*z.score/tests.at(-1).score
    const top=add(p,0,-h*clip(2*f-(19-i)/19))
    line(g,p,top,i?air+'5e':wine,11)
    dot(g,top,5,i?air:wine)
   }
   txt(g,L(s,'代價','Cost')+'   × 20',948,58,26,ink,440)
   txt(g,[best.penalty,best.effort,best.switching].map(x=>x.toFixed(2)).join('  +  '),950,445,27,ink,541)
   txt(g,L(s,'超額   風機   變動','Excess   Fan   Change'),950,495,22,muted,547)
   fade(g,choose,()=>{
    const z=projectWinner(q)
    pen(g,u=>add(to([742,308],z,u),0,-111*sin(pi*u)),choose,wine,2.7,58,[5,6])
    txt(g,'min  ≈  '+best.score.toFixed(2),940,556,26,wine,327)
   })
  })
 })
 fade(g,step(rows,.48,.96),()=>{
  const target=step(q,31.12,31.92),buffer=step(q,32,32.9),result=step(q,32.87,33.8)
  txt(g,'870   →   820  ppm',956,78,30,air,507)
  line(g,[814+102*target,110],[871+102*target,110],air,4)
  fade(g,1-step(result,0,.45),()=>{
   txt(g,L(s,'時間表','Plan'),850,161,22,muted,209)
   txt(g,L(s,'預測','Forecast'),1102,161,22,teal,246)
  })
  fade(g,step(result,.48,.96),()=>txt(g,'u',1051,161,25,air,188))
  for(let j=0;j<3;j++){
   const y=241+j*114,n=schedule[48][j],n1=extra(n,5),u=best.u[j]
   txt(g,letters[j],693,y,27,room[j],55)
   const val=buffer>.51?n1:n
   txt(g,result>.5?n1:n,850,y,32,room[j],108)
   fade(g,1-step(result,0,.45),()=>{
    arrow(g,[910,y],[1028,y],room[j],2.5)
    if(n)for(let i=0;i<5;i++){
     const t=clip(1.8*buffer-.2*i)
     dot(g,[917+110*t,y-17-24*sin(pi*t)],4.3,room[j])
    }
    txt(g,val,1105,y,32,room[j],103)
   })
   fade(g,step(result,.48,.96),()=>{
    line(g,[925,y],[925+u*250*result,y],room[j],13)
    txt(g,u.toFixed(2),1167,y,27,room[j],124)
   })
  }
  fade(g,step(q,33,33.78),()=>txt(g,'1.08 + 0.27  =  1.35',953,551,25,gold,464))
 })
}
function projectWinner(q){
 // The winning command in the final, fixed projection.
 return [350-1.5*70-.5*86,317-1.5*33+.5*30+.5*78]
}

// Construct the empirical indicator at the end of each step, paired with
// the occupants of that step. One column contains A, then B, then C.
const ledger=sim.N.map((row,k)=>{
 const dots=[[],[]]
 let j=0
 row.forEach((n,i)=>{
  for(let l=0;l<n;l++)dots[Number(sim.C[k+1][i]>1000)].push(j++)
 })
 return dots
})
function count(g,s,q){
 const colour=step(q,34.95,35.84),leave=step(q,36,36.69),spread=step(q,36.82,37.62)
 const end=Math.round(62+34*step(q,37.48,38.22))
 const p=to([358,281],[449,404],spread),y0=508
 const r=17-13*spread
 fade(g,1-spread,()=>{
  const x=357
  const k=Math.round(mix(48,53,leave))
  const loc=[966,442],y=v=>442-.199*(v-430)
  line(g,[689,442],[1194,442],pale,2)
  line(g,[689,y(1000)],[1194,y(1000)],gold,2.5,[8,6])
  txt(g,'1,000 ppm',1046,y(1000)+37,25,gold,197)
  const v=sim.C[k+1][0]
  const trace=seq(k-47,j=>[716+76*j,y(sim.C[49+j][0])])
  path(g,trace,wine,3.5)
  const current=trace.at(-1)
  dot(g,current,11,wine)
  pulse(g,current,wine,colour)
  txt(g,Math.round(v)+' ppm',current[0],current[1]-50,30,wine,213)
  pen(g,t=>add(to(current,p,t),0,-57*sin(pi*t)),colour,wine+'60',3,42,[6,7])
  txt(g,'A   ×   '+sim.N[k][0],x,163,34,wine,297)
  txt(g,'1 × 5 min',x,407,29,air,345)
  txt(g,L(s,'人數 × 步數','Person-steps'),x,488,24,muted,444)
  txt(g,'k = '+k,loc[0],489,25,muted,211)
 })
 for(let j=0;j<13;j++){
  const t=step(q,34+j*.042,34.42+j*.042),l=step(q,36.3+j*.013,36.55+j*.013)
  const d=add(p,(j-6)*43,0)
  fade(g,t*(1-l),()=>{
   dot(g,add(d,-21*(1-t),-69*l),r,air)
   dot(g,add(d,-21*(1-t),-69*l),r*clip(1.7*colour-.058*j),wine)
  })
 }
 fade(g,spread,()=>{
  const x=k=>111+k*9.81
  const start=Math.floor(48-42*step(q,36.89,37.57))
  const lit=keys(q,36.89,48,37.32,52,37.89,77,38.3,94,38.79,48)
  for(let k=start;k<end;k++){
   const f=1+.45*Math.exp(-((k-lit)**2)/8)
   for(let j=0;j<2;j++){
    const arr=ledger[k][j]
    if(!arr.length)continue
    g.beginPath()
    for(const v of arr){
     const p=[x(k),y0-4.94*v]
     g.moveTo(p[0]+1.95*f,p[1]);g.arc(...p,1.95*f,0,tau)
    }
    g.fillStyle=j?wine:air+'8c';g.fill()
   }
  }
  line(g,[90,521],[1191,521],pale)
  txt(g,L(s,'模擬步','Step')+'   k',836,559,23,muted,249)
  for(const k of [6,48,96])txt(g,k,x(k),553,22,muted,66)
  const numerator=sim.exposed[end-1]-sim.exposed[start-1],denominator=sim.weight[end-1]-sim.weight[start-1]
  txt(g,numerator.toLocaleString('en-US')+'  /  '+denominator.toLocaleString('en-US'),520,63,31,wine,393)
  fade(g,step(q,38.08,38.69),()=>txt(g,'≈ '+pct(sim.rate),817,63,31,wine,195))
 })
}
const dayPos=j=>[127+31*(j%15),132+45*Math.floor(j/15)]
function match(g,s,q){
 const show=step(q,38.75,39.94),detail=span(q,39.74,40.29,40.72,41.08),bump=step(q,41.93,42.56)
 const aggr=step(q,43,43.81)
 const m=study.mismatch[1]
 for(let j=0;j<120;j++){
  const p=dayPos(j)
  const lift=clip(1.6*show-j/200)
  const t=clip(1.7*aggr-.7*j/119)
  const y=to(add(p,0,80*(1-lift)),[643,302],t)
  if(lift===0)continue
  fade(g,lift,()=>{
   const highlighted=j<Math.round(m*bump)
   dot(g,y,7.3-2*t,highlighted?gold:teal)
   if(highlighted)line(g,add(y,-3,0),add(y,3,0),paper,2.6)
  })
 }
 fade(g,span(q,39.18,39.42,41.68,42.01),()=>txt(g,L(s,'模擬日','Synthetic days')+'   × 120',350,61,27,ink,507))
 fade(g,span(q,42,42.19,42.79,43.01),()=>txt(g,Math.round(m*bump)+' / 120',350,61,27,gold,334))
 fade(g,1-step(q,40.65,41),()=>{
  const items=[['無干擾','Neither'],['調動','Move'],['降額','Lower cap'],['雙重干擾','Both']]
  for(let j=0;j<4;j++){
   const end=[977,129+109*j],p=to([561,313],end,step(q,39+j*.137,39.56+j*.137))
   pen(g,v=>[mix(561,p[0]-26,v),mix(313,p[1],step(v))],1,pol[j]+(detail>.3?'29':'93'),3)
   mark(g,p,j,13)
   fade(g,(1-detail)*step(q,39.6,39.9),()=>txt(g,L(s,...names[j]),p[0]+36,p[1],22,pol[j],217,'left'))
   fade(g,detail,()=>{
    const y=130+109*j
    const hot=step(q,40+.11*j,40.63+.1*j)
    pulse(g,add(p,168,0),wine,hot,10)
    txt(g,L(s,...items[j]),779,y+10,22,ink,279)
    for(let m=1;m<4;m++)mark(g,add(p,56*m,0),m,11)
    mark(g,p,0,11)
   })
  }
 })
 fade(g,span(q,40.8,41.15,42.75,43.18),()=>{
  // Combined stress replicate 37, k=59. B was empty. C stays at 20.
  const p=[788,316],d=[1113,316]
  const travel=step(q,41.09,41.97),gap=step(q,41.55,42)
  shell(g,p,1,.59);shell(g,d,0,.59)
  for(let j=0;j<13;j++){
   const z=clip(1.8*travel-.8*j/12),xy=add(to(add(p,12*(j-6),0),add(d,12*(j-6),0),z),0,-105*sin(pi*z))
   dot(g,xy,4.8,z>.55?gold:null,gold,1.6)
  }
  txt(g,'B',739,190,24,air,72);txt(g,'A',1164,190,24,wine,72)
  txt(g,'k = 59',950,111,24,muted,400)
  txt(g,'0 − 13  →  0',788,416,26,air,240)
  txt(g,'0 + 13  →  13',1113,416,26,wine,240)
  fade(g,gap,()=>txt(g,'Σ N   +13',950,491,31,gold,260))
 })
}
// Measured pairs. Vertical position always denotes the average of daily fractions.
const scatter=(i,q)=>{
 const [v,x]=study.means[i]
 return [mix(376+206*i,245+(x-4)*193,step(q,48,48.94)),478-(v-.36)*887]
}
function means(g,s,q){
 const r=step(q,48,48.94),cube=span(q,48.8,49.32,49.76,50.16),pair=step(q,49.91,50.73)
 const together=step(q,43,43.81)
 fade(g,span(q,43,43.31,43.88,44.27),()=>txt(g,'120 × (1 / 120)',755,63,27,teal,384))
 fade(g,1-step(q,43.62,44.03),()=>{
  for(let n=0;n<120;n++){
   const f=clip(1.7*together-.7*n/119),p=to(dayPos(n),[643,302],f)
   const key=n<study.mismatch[1]&&f<.52
   dot(g,p,7.3-2*f,key?gold:teal)
   if(key)line(g,add(p,-3,0),add(p,3,0),paper,2.6)
  }
 })
 const points=study.means.map((_,i)=>scatter(i,q))
 const x=v=>245+(v-4)*193,y=v=>478-(v-.36)*887
 for(let i=4;i<=8;i++){
  const Y=y(i*.1)
  fade(g,step(q,43.2,43.87),()=>line(g,[191,Y],[1188,Y],pale+'b0',1.6))
  fade(g,span(q,43.33,43.95,50.41,50.56),()=>txt(g,i*10+'%',135,Y,24,muted,126))
  fade(g,r,()=>txt(g,i,x(i),532,21,muted,65))
 }
 fade(g,step(q,43.36,43.89),()=>line(g,[191,y(.8)],[191,505],muted,2))
 fade(g,r,()=>{
  line(g,[191,505],[1188,505],muted,2)
  txt(g,L(s,'風機估算','Fan estimate')+'   (kWh / '+L(s,'日','day')+')',682,578,23,muted,462)
 })
 for(let j=0;j<4;j++){
  const value=study.means[j][0],p=points[j]
  const start=step(q,43.77+j,44.77+j),anchor=to([643,302],p,start)
  fade(g,start*(j<2?1-.9*cube:1)*(1-step(q,50.44,50.69)),()=>{
   const c=pol[j]
   line(g,[anchor[0],495],anchor,c+'88',2,[6,5])
   line(g,[191,anchor[1]],anchor,c+'61',2,[5,8])
   mark(g,anchor,j,13)
   pulse(g,anchor,c,step(q,44.24+j,44.95+j))
   fade(g,step(start,.5,.96),()=>{
    txt(g,pct(value),p[0],p[1]-35,26,c,129)
    const X=mix(p[0],p[0]+(j%2?40:-48),r)
    txt(g,L(s,...names[j]),X,p[1]+33,22,c,193)
    fade(g,step(r,.64,1),()=>txt(g,study.means[j][1].toFixed(2),p[0],490,21,c,97))
   })
  })
 }
 fade(g,cube,()=>{
  const t=step(q,49,49.91)
  function box(p){
   const a=add(p,43,17),b=add(p,-36,17),d=add(p,7,34)
   for(const [f,h,c]of [[a,d,wine+'ad'],[d,b,air+'b9']]){
    const pts=[f,h,add(h,0,48),add(f,0,48),f]
    path(g,pts,c,1,[],true);path(g,pts,paper,2)
   }
   const cap=[p,a,d,b,p]
   path(g,cap,gold+'a0',1,[],true);path(g,cap,paper,2)
  }
  const origin=[470,249]
  for(let j=0;j<8;j++){
   const f=clip(2*t-j/8)
   fade(g,j?f:1,()=>box(add(origin,43*(j%2)-36*((j>>1)%2),17*((j%2)+((j>>1)%2))-48*(j>>2)*f)))
  }
  txt(g,'(2u)³  =  8u³',708,221,30,wine,258)
 })
 fade(g,pair,()=>{
  const [a,b]=points.slice(2)
  arrow(g,add(a,16,1),to(add(a,16,1),add(b,-16,0),pair),wine,3.4)
  const focus=step(q,50.07,50.9)
  for(let j=0;j<2;j++)pulse(g,points[2+j],pol[2+j],focus)
 })
}

function contrast(g,s,i,y,t,extent,centre=737,w=365){
 const sc=i===0?100:1
 const [v,l,h]=study.paired[i].map(x=>x*sc)
 const hlf=(h-l)*.9
 const x=d=>centre+w*(d-(l+h)*.5)/hlf
 const value=d=>(d>0?'+':'−')+Math.abs(d).toFixed(2)
 const units=[L(s,'百分點','percentage points'),L(s,'千瓦時／日','kWh per day'),'ppm'][i]
 const color=[wine,air,gold][i]
 const size=clip(t)
 const head=add([x(v),y],0,-59)
 txt(g,value(v)+'   '+units,head[0],head[1],29,color,583)
 line(g,[centre-w,y],[centre+w,y],pale,1.8)
 const a=to([x(v),y],[x(l),y],extent),b=to([x(v),y],[x(h),y],extent)
 line(g,a,b,color,5)
 for(const p of [a,b])line(g,add(p,0,-14),add(p,0,14),color,3)
 dot(g,[x(v),y],12*size,color,paper,2)
 pulse(g,[x(v),y],color,size)
 fade(g,extent,()=>{
  txt(g,value(l),x(l),y+43,24,color,167)
  txt(g,value(h),x(h),y+43,24,color,167)
 })
}
function paired(g,s,q){
 const split=step(q,50.61,51.81),extent=step(q,52.01,52.71)
 const points=[[240,210],[240,406]]
 for(let j=0;j<2;j++){
  const p=points[j]
  mark(g,p,3-j,15)
  fade(g,step(q,50.69,50.9),()=>txt(g,L(s,...names[3-j]),p[0],p[1]-53,23,pol[3-j],337))
  fade(g,1-step(extent,0,.36),()=>pen(g,v=>add(to(p,[684,188+250*j],v),0,45*sin(pi*v)),split,pol[3-j]+'93',2.7,57,[7,7]))
 }
 txt(g,'−',240,278,35,ink,67)
 for(let j=0;j<2;j++)fade(g,step(q,50.75+j*.26,51.24+j*.26),()=>contrast(g,s,j,188+250*j,clip(1.5*split-.45*j),extent))
 fade(g,extent,()=>{
  txt(g,L(s,'配對重抽','Paired resamples')+'  × 2,000     ·     95%',693,564,25,muted,818)
 })
}
function peak(g,s,q){
 const reveal=step(q,53,53.93),zoom=step(q,54.66,55.47),compare=step(q,55.93,56.77)
 const left=136,stop=keys(q,53,4,53.91,108,54.55,108,55.2,54,55.77,57)
 // Revisit one peak before contrasting the direction of the paired mean.
 const y=v=>mix(466-(v-430)*.202,444-(v-2000)*4.4,zoom)
 const x=k=>mix(left+k*9,216+(k-48)*118,zoom)
 fade(g,1-compare,()=>{
  g.save();g.beginPath();g.rect(116,74,1070,396);g.clip()
  line(g,[116,y(1000)],[1186,y(1000)],gold,2,[7,7])
  for(let i=2;i>=0;i--){
   const k=Math.floor(stop)
   const pts=seq(k+1,j=>[x(j),y(sim.C[j][i])])
   pts.push([x(stop),y(mix(sim.C[k][i],sim.C[Math.ceil(stop)][i],stop-k))])
   path(g,pts,room[i],i===0?4:2.4,i===0?[]:i===1?[9,5]:[4,4])
   dot(g,pts.at(-1),6,room[i])
  }
  fade(g,zoom,()=>{
   const m=days[2]
   path(g,seq(12,j=>[x(j+46),y(m.C[j+46][0])]),air,4,[8,5])
   mark(g,[x(53),y(m.peak)],2,13)
  })
  g.restore()
  line(g,[116,470],[1186,470],pale,2)
  fade(g,reveal,()=>{
   const a=[x(53),y(sim.peak)]
   mark(g,a,3,13)
   pulse(g,a,wine,step(q,53.73,54.52),13)
   line(g,a,[x(53),470],wine+'8c',2,[5,5])
   txt(g,'A   '+Math.round(sim.peak)+' ppm',a[0]+160,a[1]+10,24,wine,241)
   fade(g,1-step(zoom,0,.47),()=>{
    for(let i=0;i<3;i++){
     const y=177+44*i
     txt(g,letters[i],1114,y,23,room[i],69)
     line(g,[1018,y],[1066,y],room[i],3,i===1?[9,5]:i===2?[4,4]:[])
    }
    const k=Math.floor(keys(q,53.9,0,54.94,107))
    const a=[x(k),491]
    line(g,add(a,0,-20),add(a,0,-364),air+'63',2)
    g.save();g.beginPath();g.rect(116,470,1070,41);g.clip()
    for(let j=0;j<108;j++)if(sim.N[j][0]>0)line(g,[x(j),491],[x(j+1),491],wine,9)
    g.restore()
    txt(g,L(s,'A 有人在場','A occupied'),531,550,24,wine,418)
   })
   fade(g,step(zoom,.51,1),()=>{
    const m=days[2]
    txt(g,Math.round(m.peak)+' ppm',x(53)-132,y(m.peak)-30,25,air,194)
    arrow(g,[x(53)+28,y(m.peak)],[x(53)+28,y(sim.peak)],gold,2.4)
    txt(g,L(s,'單日','One day')+'    −'+(m.peak-sim.peak).toFixed(1)+' ppm',658,538,28,wine,576)
   })
  })
 })
 fade(g,compare,()=>{
  const a=step(q,56.21,57.94),b=step(q,57.8,58.89)
  const y=v=>372-7*(v-1831)
  for(let j=0;j<2;j++){
   const z=study.means[2+j][2],x=241+j*236,p=[x,y(z)]
   const c=pol[j+2]
   line(g,[x,401],p,c+'76',6)
   mark(g,p,j+2,15)
   txt(g,z.toFixed(0),x,p[1]-50,29,c,144)
   txt(g,L(s,...names[2+j]),x,447,21,c,219)
  }
  const l=[258,y(study.means[2][2])],r=[459,y(study.means[3][2])]
  arrow(g,l,to(l,r,a),gold,3.2)
  txt(g,L(s,'平均每日峰值','Mean daily peak')+'  (ppm)',339,78,25,muted,519)
  contrast(g,s,2,313,a,a,911,223)
  fade(g,b,()=>{
   const p=[910,491]
   for(let j=0;j<13;j++){
    const t=clip(1.55*b-.55*j/12)
    dot(g,add(rowpt(p,j,13),0,43*(1-t)),6*t,wine)
   }
   txt(g,L(s,'預測','Forecast')+'   0        '+L(s,'在場','Present')+'   13',907,556,23,wine,489)
  })
 })
}
function sweep(g,s,q){
 const build=step(q,59,60.04),show=keys(q,59.84,0,60.75,1,61.87,5)
 const a=step(q,61.86,62.72),b=step(q,62.8,63.73)
 const x=v=>252+65*v,y=rate=>120+9620*(.428-rate),z=fan=>513-126*(fan-7.8)
 const map=[d=>[x(d[0]),y(d[1])],d=>[x(d[0]),z(d[2])]]
 line(g,[196,301],[196+897*build,301],pale,2)
 fade(g,step(q,59,59.39),()=>txt(g,'820 ppm',639,52,28,air,239))
 // Pull five extra forecast places out, while retaining the lower target.
 fade(g,1-step(q,59.82,60.47),()=>{
  const p=[620,226],t=step(q,59.09,59.96)
  for(let j=0;j<39;j++){
   const f=j<34?0:clip(1.5*t-(j-34)*.125)
   const a=rowpt(p,j,39,1.23)
   dot(g,add(a,127*f,74*f),8*(1-f),j<34?air:wine)
  }
  txt(g,'34  +  '+(5-Math.round(5*t)),620,402,29,muted,342)
 })
 for(const [j,fn]of map.entries()){
  const c=j?air:wine
  fade(g,build*(1-step(q,63.67,63.95)),()=>{
   txt(g,j?'kWh / '+L(s,'日','day'):L(s,'超標佔比','Share over target'),180,j?358:55,22,c,253)
   for(let i=0;i<5;i++){
    const f=clip(show-i),d=study.sweep[i],p=fn(d)
    if(i)line(g,fn(study.sweep[i-1]),to(fn(study.sweep[i-1]),p,f),c+'a9',2.8,[7,6])
    if(f<=0)continue
    mark(g,p,j?2:3,10*f)
    pulse(g,p,c,f)
    const label=j?d[2].toFixed(2):pct(d[1])
    fade(g,f,()=>txt(g,label,p[0],p[1]+(j?40:-34),23,c,113))
    if(j===0){
     line(g,[p[0],301],[p[0],p[1]+18],wine+'47',2)
     txt(g,'+'+d[0],p[0],335,24,muted,78)
    }else line(g,[p[0],362],[p[0],p[1]-18],air+'48',2)
   }
   const t=j?b:a
   fade(g,t,()=>{
    const y0=fn(study.sweep[0])[1],y4=fn(study.sweep[4])[1]
    line(g,[1032,y4],[1118,y4],c+'83',2)
    arrow(g,[1118,y0],[1118,mix(y0,y4,t)],c,3)
    txt(g,j?'+0.84':'−1.20',1184,(y0+y4)/2,23,c,106)
    txt(g,j?'kWh':L(s,'百分點','pp'),1184,(y0+y4)/2+30,20,c,114)
   })
  })
 }
}

export const defaults={k:48,room:0,policy:3,move:1,reduced:1,buffer:5}
export const lab={
 chapter:7,title:['時間表寫零，誰還留在課室？','Who stayed after the class left?'],
 intro:['重播同一個模擬日。先關掉調動，再改動風機上限。換緩衝人數會選用 820 ppm 規則。數值只供研究示範。','Replay one synthetic day. Switch the move off, then change the fan limit. Choosing an allowance selects the 820 ppm rule. For illustration only.'],
 controls:[
  {key:'k',value:48,label:['模擬步 k（每步 5 分鐘）','Step k (5 minutes each)'],min:0,max:107,step:1},
  {key:'room',value:0,label:['課室','Room'],options:seq(3,j=>[j,letters[j],letters[j]])},
  {key:'policy',value:3,label:['控制方式','Rule'],options:seq(4,i=>[i,...names[i]])},
  {key:'move',value:1,label:['B → A 調動','B → A transfer'],options:[[1,'13 人','13 people'],[0,'關閉','Off']]},
  {key:'reduced',value:1,label:['風機上限','Fan limit'],options:[[1,'中段降至 1.35','1.35 mid-day'],[0,'全日 2.05','2.05 all day']]},
  {key:'buffer',value:5,label:['正預測額外人數','Add to positive forecasts'],options:study.sweep.map(([n])=>[n,'+'+n,'+'+n])}
 ],
 normalize(p,key){if(key==='buffer')p.policy=3},
 readout({k,room:i,policy:p,move:m,reduced:r,buffer:b}){
  const d=run(p,m,r,b),count=schedule[k][i]+' → '+d.N[k][i],u=d.U[k][i].toFixed(3)
  const c=Math.round(d.C[k][i])+' → '+Math.round(d.C[k+1][i])+' ppm'
  const t=p<2?'':p===2?' (870 ppm)':' (820 ppm, +'+b+')'
  const e=d.energy.toFixed(2)+' kWh',pk=letters[d.room]+' '+Math.round(d.peak)+' ppm'
  return [
   names[p][0]+t+'。'+letters[i]+' 室時間表與在場人數 '+count+'。指令 '+u+'，濃度 '+c+'。全日三室超過 1,000 ppm 的人時佔 '+pct(d.rate)+'，峰值 '+pk+'，風機估算 '+e+'。',
   names[p][1]+t+'. '+letters[i]+' planned → present '+count+'. Command '+u+', CO₂ '+c+'. All rooms, full day. '+pct(d.rate)+' of person-time above 1,000 ppm. Peak in '+pk+'. Modelled fan energy '+e+'.'
  ]
 }
}
function inspect(g,s,q,{k,room:i,policy:p,move:m,reduced:r,buffer:b}){
 const d=run(p,m,r,b),n=d.N[k][i],c=room[i],active=d.C[k+1][i]>1000
 const x=j=>660+j*5,y=v=>465-(v-430)*.157,h=v=>213-v*3.08
 const countPoint=(j,plan)=>[x(j),h(plan?schedule[Math.min(107,j)][i]:d.N[Math.min(107,j)][i])]
 const plotCount=plan=>Array.from({length:108},(_,j)=>{
  const u=countPoint(j,plan);return [u,add(u,5,0)]
 }).flat()
 const z=s.params?0:span(q,67,67.94,68,68.94)
 const left=[369,252]
 shell(g,left,i,1.04)
 duct(g,[108,251],[183,251],d.U[k][i],q*.52,.8)
 fan(g,[108,251],44,q*2,sum(d.U[k]))
 txt(g,letters[i],left[0],195,26,c,53)
 for(let j=0;j<n;j++){
  const point=rowpt(left,j,n,1.04)
  dot(g,point,6.8,c,paper,1.2)
  if(z>0)pulse(g,point,air,clip(1.6*z-j/Math.max(n,1)*.6),5)
 }
 txt(g,L(s,...names[p])+(p===3?'   +'+b:''),303,59,29,pol[p],491)
 txt(g,'u = '+d.U[k][i].toFixed(3),332,130,24,air,261)
 txt(g,L(s,'時間表','Plan')+'   '+schedule[k][i],174,377,23,muted,264)
 txt(g,L(s,'在場','Present')+'   '+n,441,377,24,c,230)
 txt(g,'Σ u  ≈  '+sum(d.U[k]).toFixed(2)+'   /   '+d.cap[k].toFixed(2),320,457,26,gold,440)
 txt(g,pct(d.rate)+'     ·     '+d.energy.toFixed(2)+' kWh',319,548,28,ink,494)
 txt(g,L(s,'全日','Full day'),713,548,21,muted,170)
 line(g,[660,213],[1200,213],pale,1.8)
 path(g,plotCount(false),c,3.4)
 path(g,plotCount(true),muted,2.5,[7,5])
 line(g,[655,61],[710,61],muted,2.5,[7,5])
 txt(g,L(s,'時間表','Plan'),790,61,21,muted,148)
 line(g,[928,61],[978,61],c,3)
 txt(g,L(s,'在場','Present'),1075,61,21,c,184)
 line(g,[660,465],[1200,465],pale,1.8)
 line(g,[660,y(1000)],[1200,y(1000)],gold,2.2,[7,5])
 txt(g,'1,000',608,y(1000),21,gold,83)
 path(g,d.C.map((row,j)=>[x(j),y(row[i])]),c,3.4)
 const focus=x(k+1)
 line(g,[x(k),90],[x(k),213],teal,2.5)
 line(g,[x(k),213],[focus,465],teal+'98',2.5,[5,5])
 dot(g,countPoint(k,true),7.2,paper,muted,2)
 dot(g,countPoint(k,false),5.5,c)
 dot(g,[focus,y(d.C[k+1][i])],9,active?wine:teal,paper)
 txt(g,Math.round(d.C[k+1][i])+' ppm',1094,254,25,c,231)
 txt(g,'k = '+k,891,548,24,muted,171)
 txt(g,Math.round(d.peak)+' ppm',1112,548,25,gold,202)
 txt(g,L(s,'峰值','Peak'),1112,507,21,muted,174)
}
function illustration(g,s,q){
 const tau=step(q,64,64.86)
 const k=Math.round(keys(q,64,48,64.9,48,65.44,47,65.91,53,66.89,88,67.45,47,68.04,48))
 const m=tau>.45&&q<64.86?0:1
 const reduced=q>=65.14&&q<65.79?0:1
 const policy=q<65.08||q>=66?3:Math.min(3,Math.floor((q-65.08)*4.4))
 fade(g,step(q,63.95,64.2),()=>inspect(g,s,q,{...defaults,move:m,reduced,k,policy}))
}
const branches=[hub,balance,allocation,lattice,count,match,means,paired,peak,sweep,illustration]
const edge=[0,9,19,23,34,39,43,50.68,53,59,64]
export function draw(g,s){
 g.lineCap='round';g.lineJoin='round'
 if(s.params)return inspect(g,s,0,{...defaults,...s.params})
 const q=offsets[s.chapter]+s.cue+s.u
 // The same model drives both sides of a handoff. Keep labels distinct as ink transfers.
 for(let j=0;j<branches.length;j++){
  const start=edge[j],end=edge[j+1],width=[0,0,.17,.17,.16,.18,.18,.16,.18,.22,.2]
  const enter=j===1?Number(q>=start):j?step(q,start-width[j],start+width[j]):1
  const leave=j===0?Number(q<end):end?1-step(q,end-width[j+1],end+width[j+1]):1
  if(enter*leave<.001)continue
  // At crowded handoffs remove labels before putting down the new ones.
  const alpha=Math.min(enter,leave)
  fade(g,alpha,()=>branches[j](g,s,q))
 }
}
