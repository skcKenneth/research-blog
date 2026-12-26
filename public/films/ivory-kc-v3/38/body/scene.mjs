// Follow one crossing through three distinct geometries: the smooth
// phase plane, an event rule and a plotted ratio sampled on a time axis.
import {seq,unit as clamp,mix,bound,trials,sizes,means,hits,missing,total,complete,only,
 paths,tiles,fixed,drift,saddle,hi,lo,stable,rest,ratio,side,published,traces,guide,sampleAt,
 read,sketch,pass,arrival} from './data-model.mjs'
export const nativePalette=true,offsets=[0,12,24,43,51,58,64]
const {sin,cos,PI,min,max,abs,sqrt,hypot,round,floor,ceil}=Math,tau=PI*2
const green='#365E4A'
const paper='#FBF6E9',ink='#231F23',wine='#7A1E3A',gold='#875607',purple='#494A90',teal='#086C70',blue='#135E82',lineGrey='#A99D8D',ash='#64565C',pale='#DBCEBB'
const S=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const range=(q,a,b,c,d)=>S(q,a,b)*(1-S(q,c,d))
const slide=(q,...args)=>{
 for(let i=2;i<args.length;i+=2)if(q<args[i])return mix(args[i-1],args[i+1],S(q,args[i-2],args[i]))
 return args.at(-1)
}
const fmt=(n,k=3)=>n.toFixed(k).replace('-','−')
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const blend=(p,z,t)=>p.map((v,j)=>mix(v,z[j],t))
const number=(v,d=2)=>String(Number(v.toFixed(d))).replace('-','−')
const last=trials-missing
const when=(size,level)=>guide(size,level)[0]
const prec=n=>number(n,3)
export const lab={
  chapter:6,
  title:['圖上哪一點先到？','Which vertex reaches the guide first?'],
  intro:['沿公開折線移動金點。綠圈標出第一個不高於導線的折點。試把導線調至 −0.5，然後換一條線。這把尺不會讀出事件時間。','Slide the gold point along a published trace. The green ring marks the first vertex at or below the guide. Try −0.5 and switch traces. This ruler reads the drawing, not the event times.'],
  controls:[
    {key:'size',label:['示例尺度','Example scale'],value:3,options:published.map(n=>[n,'Ω = '+n,'Ω = '+n])},
    {key:'sample',label:['圖上的時間','Time on the trace'],min:0,max:220,step:.25,value:4},
    {key:'level',label:['導線高度','Guide level'],min:-.75,max:0,step:.25,value:0}
  ],
  format:(key,n)=>number(n),
  readout(params){
    const {size,sample,level}=params,{first,m}=read(params)
    const a='Ω = '+size+', t = '+number(sample)+', m ≈ '+prec(m)+'. '
    return [a+'第一個 m ≤ '+number(level)+' 的折點在 '+number(first[0])+'。折線讀數不等於模型的首次切換時間。',a+'First vertex at m ≤ '+number(level)+' is at '+number(first[0])+'. This reads the plotted line, not the model’s first switch.']
  }
}
function pen(c,lang){
 c.lineCap='round';c.lineJoin='round'
 const fade=(a,f)=>{if(a<.002)return;const p=c.globalAlpha;c.globalAlpha=p*clamp(a);f();c.globalAlpha=p}
 const txt=(s,x,y,n=29,col=ink,w=1010)=>{
  c.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
  c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(String(s),x,y,w)
 }
 const pair=(zh,en,x,y,col=ink,n=28,w=800)=>{
  if(lang!=='en')txt(zh,x,y-(lang==='both'?16:0),n,col,w)
  if(lang!=='zh')txt(en,x,y+(lang==='both'?16:0),lang==='both'?n-2:n,col,w)
 }
 const path=(v,col,w=3,dash=[])=>{
  if(v.length<2)return
  c.beginPath();c.moveTo(...v[0])
  for(let i=1;i<v.length;i++)c.lineTo(...v[i])
  if(!w){c.closePath();c.fillStyle=col;c.fill();return}
  c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.setLineDash([])
 }
 const curve=(f,col,w=3,k=1,d=[],n=150)=>{if(k>.001)path(seq(n+1,i=>f(k*i/n)),col,w,d)}
 const line=(p,z,col=lineGrey,w=2,d=[])=>path([p,z],col,w,d)
 const dot=(p,col,r=7)=>{c.beginPath();c.arc(...p,r,0,tau);c.fillStyle=col;c.fill()}
 const ring=(p,r,col=gold,w=2.6)=>{c.beginPath();c.arc(...p,r,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 const pin=(p,col=gold,r=8,k=0)=>{
  if(k>0)fade(k*.14,()=>dot(p,col,r*2.8))
  dot(p,paper,r+2.2);dot(p,col,r)
  if(k>0)fade(k,()=>ring(p,r+7,col,2.7))
 }
 const arrow=(p,z,col=ink,w=3)=>{
  const r=hypot(z[0]-p[0],z[1]-p[1]);if(r<.001)return
  const x=(p[0]-z[0])*min(.42,14/r),y=(p[1]-z[1])*min(.42,14/r)
  line(p,add(z,.7*x,.7*y),col,w)
  path([z,add(z,x+.45*y,y-.45*x),add(z,x-.45*y,y+.45*x)],col,0)
 }
 const bracket=(x,y,h,col=gold,w=9)=>{
  line([x,y],[x,h],col,3)
  for(const u of [y,h])line([x-w,u],[x+w,u],col,3)
 }
 return {txt,pair,fade,path,curve,line,dot,ring,pin,arrow,bracket}
}

const edge=(g,a,b,c,w=2,d=[])=>{
 const v=[[a[0],a[1]],[b[0],a[1]],b,[a[0],b[1]],a]
 g.path(v,c,w,d)
}
const ray=(g,p,r,t,c,w=3,bow=0)=>{
 const f=k=>add(blend(p,r,k),0,-bow*sin(PI*k))
 g.curve(f,c,w,t,[],46);g.pin(f(t),c,6)
}
const cap=(g,p,r,c,w=3)=>{
 g.line(p,r,c,w)
 for(const z of [p,r])g.line(add(z,0,-9),add(z,0,9),c,2.7)
}
const graph=(t,m,end=10)=>[143+1000*t/end,303-175*m]
export const landing=graph(0,sampleAt(3,0))
const tie=graph(4,0)
const rose='#9C304A'
const move=(g,p,r,t,c=gold,h=-55)=>g.pin(add(blend(p,r,t),0,h*sin(PI*t)),c,7.4,1)
const trace=(size,t)=>traces[size].filter(([x,m])=>x<t).concat([[t,sampleAt(size,t)]])
function chart(g,size,t,end,mode){
  const {txt,pair,line,fade,path,pin,dot,ring}=g
  const f=([x,y])=>graph(x,y,end)
  const point=graph(t,sampleAt(size,t),end)
  const tick=end<=12?2:end<=26?5:end<=70?10:end<=120?20:50
  for(const m of [-1,0,1]){
    const p=graph(0,m,end)
    line(p,graph(end,m,end),m===0?ash:pale,m===0?2.6:1.9,m?[4,8]:[])
    txt(number(m),95,p[1],25,ash)
  }
  line([143,114],[143,493],ash,2.3)
  txt('m',93,71,31,wine)
  for(let x=0;x<=end;x+=tick){
    const p=graph(x,0,end)
    line(add(p,0,-6),add(p,0,7),ash,2)
    txt(x,p[0],mode?512:524,24,ash)
  }
  txt('t',1197,521,31,ash)
  const whole=trace(size,end)
  if(mode)fade(.57,()=>path(whole.map(f),ash,2.6))
  path(trace(size,t).map(f),wine,4)
  if(end<=16){
   for(const [x,y]of whole)if(x<=t+.0001)dot(graph(x,y,end),wine,4.6)
  }
  pin(point,gold,8.6,1)
  txt('Ω = '+size,245,61,31,green)
}
function ruler(g,params){
 const {fade,txt,pair,line,dot,ring,pin}=g
 const {size,sample,level}=params
 const {first,end,m}=read(params)
 chart(g,size,sample,end,true)
 const a=graph(first[0],first[1],end),p=graph(sample,m,end)
 const y=graph(0,level,end)[1]
 line([143,y],[1143,y],green,3,[8,6])
 line(a,[a[0],498],green,2,[4,5])
 line(p,[p[0],103],gold,2,[4,5])
 pin(p,gold,8.8,1);ring(a,21,green,3.1);dot(a,green,4.6)
 txt('m ≤ '+number(level),533,61,30,green)
 txt('t = '+number(sample)+'    m ≈ '+prec(m),938,61,29,gold,420)
 const x=min(1011,max(263,a[0]))
 pair('首個折點  '+number(first[0]),'First vertex  '+number(first[0]),x,567,green,25,424)
}
// All phase-plane poses use the same isotropic scale.
const phase=(x0=210,scale=142)=>p=>[x0+p[0]*scale,529-p[1]*scale]
const pos=phase()
const uHigh=pos(stable[0]),vHigh=pos(stable[1])
function grid(g,f,span=3.4,step=1){
 const {line,txt}=g
 const a=f([0,0]),u=f([span,0]),v=f([0,span])
 for(let k=1;k<=span;k+=step){
   const p=f([k,0]),r=f([0,k])
   line(p,f([k,span]),pale,1.6);line(r,f([span,k]),pale,1.6)
   txt(k,p[0],a[1]+35,24,ash);txt(k,a[0]-33,r[1],24,ash)
 }
 line(a,u,ash,2.3);line(a,v,ash,2.3)
 txt('u',u[0]+34,a[1],32,wine);txt('v',a[0]-36,v[1],31,teal)
}
const rpoint=(g,r,i=0,f=pos)=>{
 if(i===1){g.dot(f(r),paper,10);g.ring(f(r),9,gold,3.3)}
 else{const c=i===0?wine:teal;g.dot(f(r),paper,12);g.dot(f(r),c,8.9)}
}
const pathsOn=(g,which,w,f=pos)=>{
 for(const i of which){
   const a=paths[i],u=(a.length-1)*w,k=min(a.length-2,floor(u))
   const p=blend(a[k],a[k+1],u-k)
   g.path(a.slice(0,k+1).concat([p]).map(f),ash,2.9)
   g.pin(f(p),gold,6.3)
 }
}
const nc=(g,f,col,j,v=1,turn=1)=>{
 const a=t=>{
   const r=t*3.4,x=[fixed(r),r]
   return f(j?blend(x,x.slice().reverse(),turn):x)
 }
 g.curve(a,col,3.8,v)
 if(v<1||turn<1)g.pin(a(v),col,7.5,1)
}
const diag=(g,f,n=3.4)=>g.line(f([0,0]),f([n,n]),green,2.4,[7,6])
const ticks=(g,q)=>{
 const k=slide(q,6.03,0,6.36,1,6.68,2,6.96,3)
 for(const [i,r]of rest.entries()){
   const v=clamp(k-i)
   g.fade(v,()=>{rpoint(g,r,i);g.fade(1-v,()=>g.ring(pos(r),27-13*v,gold,3.4))})
 }
}
function field(g,q){
 const {fade,txt,line,ring,arrow,path,pair,pin,dot}=g
 const unfold=S(q,2.04,3.19),p0=graph(5,.25)
 if(q<3.19){
   const t=slide(q,0,0,.89,4,1.22,4,1.52,4.5,1.93,5)
   fade(1-S(q,2.1,2.88),()=>{
     chart(g,3,t,10,false)
     fade(S(q,.73,1.12),()=>{
       ring(tie,19,green,3.2)
       line(tie,[tie[0],465],green,2.1,[6,5])
       txt('t = 4',tie[0],563,29,green)
     })
   })
   if(unfold>0){
     line(blend(graph(0,0),pos([0,0]),unfold),blend(graph(10,0),pos([3.4,3.4]),unfold),green,3.1)
     move(g,p0,pos([1.7,1.7]),unfold)
   }
 }
 if(q<2.04)return
 fade(S(q,2.45,3.2),()=>{
   grid(g,pos);diag(g,pos)
   fade(range(q,2.75,3.23,3.96,4.35),()=>{
     const k=slide(q,2.91,1.7,3.51,2.7,4.2,1.21)
     const p=pos([k,k])
     line(pos([k,0]),p,wine,2.6,[5,6]);line(pos([0,k]),p,teal,2.6,[5,6])
     pin(p,gold,8,1);txt('u = v',965,273,45,green)
     fade(1-S(q,3.91,4.09),()=>{
       txt('u > v',541,432,28,wine);txt('v > u',325,170,28,teal)
     })
   })
   const prog=slide(q,4,0,4.83,1),refl=S(q,5,5.92)
   if(prog>0)nc(g,pos,wine,0,prog)
   if(refl>0)nc(g,pos,teal,1,1,refl)
   fade(range(q,4.35,4.62,6.66,6.89),()=>{
     txt('u = 3 / (1 + v²)',965,198,36,wine)
     txt('du/dt = 0',965,250,28,wine)
     fade(S(q,5.05,5.5),()=>{
       txt('v = 3 / (1 + u²)',965,353,36,teal)
       txt('dv/dt = 0',965,405,28,teal)
     })
   })
   fade(range(q,4.19,4.48,4.74,4.99),()=>{
     const z=fixed(.44)
     for(const sign of [-1,1])arrow(pos([z+.64*sign,.44]),pos([z+.1*sign,.44]),wine,2.7)
   })
   fade(range(q,5.66,5.9,6.05,6.4),()=>{
     const z=fixed(.44)
     for(const sign of [-1,1])arrow(pos([.44,z+.64*sign]),pos([.44,z+.1*sign]),teal,2.7)
   })
   const middle=pos([saddle,saddle])
   if(q>=6)ticks(g,q)
   fade(range(q,6.89,7.31,9.66,9.94),()=>{
     const x=mix(1,saddle,S(q,7.88,9.12)),z=pos([x,x])
     const speed=fixed(x)-x
     const aim=blend(z,add(z,142*speed,-142*speed),S(q,7.03,7.75))
     arrow(z,aim,gold,3.8)
     pin(z,gold,7.3,1)
     fade(1-S(q,7.77,7.98),()=>{
       txt('(1, 1)',977,142,35,ash)
       txt('3 / (1 + 1²) − 1',977,233,31,wine)
       fade(S(q,7.34,7.79),()=>txt('= +0.5',977,299,38,wine))
     })
     fade(S(q,7.98,8.27),()=>{
       txt('x³ + x = 3',982,163,42,green)
       const f=t=>[835+296*(t-1)/.25,388-(t**3+t-2)*93]
       line([835,295],[1131,295],green,2.2,[5,5])
       txt('3',1164,295,26,green)
       g.curve(t=>f(1+.25*t),wine,3.8)
       pin(f(x),gold,7,1)
       txt('x ≈ '+fmt(x),976,454,32,ink)
     })
   })
   fade(range(q,9.15,9.56,11.48,11.95),()=>{
     ring(middle,18+9*sin(PI*S(q,9.24,9.99)),gold,2.5)
     fade(S(q,9.86,10.15),()=>{
       pair('鞍點','Saddle',967,154,gold,33)
       for(const sign of [-1,1]){
         const a=S(q,9.84,10.52),b=S(q,10.32,10.99)
         const p=add(middle,108*sign,-108*sign)
         arrow(p,blend(p,add(middle,22*sign,-22*sign),a),green,3.3)
         const r=add(middle,19*sign,19*sign)
         arrow(r,add(r,62*sign*b,62*sign*b),gold,3.8)
       }
       fade(S(q,10.17,10.74),()=>{
         txt('λ ≈ −2.191',965,275,31,green)
         txt('λ ≈ +0.191',965,339,31,gold)
       })
     })
   })
   fade(range(q,10.84,11.18,12.07,12.61),()=>{
     pathsOn(g,[1,2,3,4],S(q,10.94,11.94))
     for(const p of [uHigh,vHigh])ring(p,19+8*(1-S(q,11.17,11.85)),green,2.6)
     pair('兩個吸引點','Two attractors',963,454,green,30)
   })
 })
}

function rails(g,t=1){
 const a=pos([0,0]),b=pos([3.4,3.4]),s=.5*t
 const ends=[[pos([0,s]),pos([3.4-s,3.4])],[pos([s,0]),pos([3.4,3.4-s])]]
 g.fade(.084*t,()=>g.path([a,...ends[0],b,...ends[1].slice().reverse()],green,0))
 for(const [i,[p,r]]of ends.entries())g.line(p,r,i?wine:teal,3.4)
}
function lattice(g,m,n=3){
 for(let j=0;j<=10*n;j++){
   const a=floor(j/n),z=j/(n*3)
   if(z>3.4)break
   const col=j%n?lineGrey:ash
   const f=j%n?1:1.7
   g.fade(j%n?.53*m:.55,()=>{
     g.line(pos([z,0]),pos([z,10/3]),col,f)
     g.line(pos([0,z]),pos([10/3,z]),col,f)
   })
 }
}
const scaled=p=>pos(p.map(v=>v/3))
function pathAt(g,a,k,alpha=1){
 const i=min(a.length-2,floor(k))
 const p=blend(scaled(a[i]),scaled(a[i+1]),S(k-i,.66,1))
 const r=a.slice(0,i+1).map(scaled)
 g.fade(alpha,()=>{
   g.path(r.concat([p]),gold,3.6)
   for(const t of r)g.dot(t,gold,4.9)
   g.pin(p,gold,8.2,1)
 })
 return p
}
const dist=n=>[1003,304-186*n]
function jumps(g,q){
 const {line,path,fade,pin,dot,ring,arrow,txt,pair}=g
 const lift=S(q,11.78,12.58),newGrid=S(q,15.96,16.87)
 if(lift<1)fade(1-lift,()=>field(g,min(q,12.17)))
 const t=slide(q,12.24,0,12.91,1,13.46,4,14.18,6,14.88,9)
 fade(lift,()=>{
   fade(S(lift,.71,.93),()=>grid(g,pos))
   fade(range(q,11.84,12.47,18,18.66),()=>lattice(g,newGrid,2))
   fade(.79*(1-S(q,17.81,18.49)),()=>{nc(g,pos,wine,0);nc(g,pos,teal,1)})
   diag(g,pos)
   for(const [i,r]of rest.entries())rpoint(g,r,i)
   const v=S(q,14.84,15.37)
   const u=pathAt(g,sketch,t,1-v)
   fade(range(q,12.42,12.81,14.87,15.14),()=>{
     pair('示意路徑','Illustrative path',961,136,gold)
     const time=[0,.113,.256,.29,.42,.485,.66,.78,.809,.982]
     line([805,333],[1136,333],ash,2.6)
     for(const [j,w]of time.entries())if(j<=t){
       const p=[805+331*w,333]
       line(add(p,0,-23),add(p,0,23),gold,3.1)
     }
     const i=min(time.length-2,floor(t))
     pin([805+331*mix(time[i],time[i+1],t-i),333],gold,6.7,1)
     txt('t',1169,334,27,ash)
     fade(S(q,13.73,14.22),()=>txt('Gillespie',967,459,32,green))
   })
   fade(range(q,14.93,15.32,17.68,18.14),()=>{
     const f=1-newGrid/2
     const a=pos([7/3,1/3]),b=add(a,142*f/3,0)
     cap(g,a,b,gold,5.4);pin(b,gold,7,1)
     const y=303
     const len=292*f*S(q,14.97,15.82)
     cap(g,[822,y],[822+len,y],green,6)
     pin([822+len,y],gold,7,1)
     const style=newGrid<=.005?'3':newGrid>=.995?'6':'3 → 6'
     fade(range(q,15.14,15.39,17.65,17.89),()=>txt('Ω = '+style,977,152,36,wine))
     txt('Δ = 1 / Ω',976,221,32,green)
     fade(S(q,16.8,17.16),()=>{
       fade(1-S(q,17.65,17.89),()=>txt('∝ 1 / √Ω',1034,487,33,teal))
       const k=S(q,16.85,17.86)
       const j=t=>[809+339*t,399-71/sqrt(1+9*t)]
       g.curve(j,teal,3.3,k);pin(j(k),teal,6.6,1)
     })
   })
   const r=slide(q,17.86,1,18.23,1,18.96,-1,19.42,.9,19.92,-.9)
   const value=[1.47+r,1.47-r]
   const at=pos(value)
   fade(range(q,17.89,18.31,19.89,20.33),()=>{
     const p=dist(ratio(value))
     line(dist(-1),dist(1),ash,2.2)
     for(const k of [-1,0,1]){
       const z=dist(k)
       line(add(z,-10,0),add(z,10,0),ash,2)
       txt(number(k),z[0]+42,z[1],26,ash)
     }
     txt('m = (u − v) / (u + v)',981,57,30,ink,470)
     line(at,p,gold,2.4,[4,6]);pin(at,gold,7.5,1);pin(p,gold,7.3,1)
     fade(1-S(q,19.86,20.08),()=>{
       txt('u > v',902,160,28,wine);txt('v > u',902,457,28,teal)
     })
   })
   const h=S(q,19.86,20.63)
   if(h>0)rails(g,h)
   fade(range(q,20.08,20.59,22.88,23.27),()=>{
     txt('u − v > 0.5',985,378,32,wine)
     txt('v − u > 0.5',985,447,32,teal)
     const f=slide(q,20,0,20.81,1)
     const p=pos([1.72-f*1.06,.66+1.06*f])
     fade(1-S(q,20.76,21.13),()=>{
       pin(p,gold,8,1)
       const a=pos([1.72,.66])
       line(a,p,gold,3.5)
       g.dot(a,wine,5.8)
     })
     const a=pos([2/3,1/3]),b=pos([4/3,2/3])
     fade(S(q,20.91,21.34),()=>{
       const t=S(q,21,21.69)
       line(pos([0,0]),pos([2.98*t,1.49*t]),purple,3.3)
       for(const p of [a,b])dot(p,purple,7.6)
       txt('m = 1 / 3',983,118,35,purple)
       const walk=slide(q,21.01,0,21.77,1,22.29,0,22.78,1)
       const v=blend(a,b,walk)
       const end=add(v,0,-142*(1+walk)/3)
       line(v,end,gold,3.5)
       pin(v,gold,7.8,1);ring(end,6,green,2.6)
       const delta=(1+walk)/3
       const sign=abs(delta-.5)<.0005?'≈':delta<.5?'<':'>'
       const str=walk<.001?'1/3':walk>.999?'2/3':prec(delta)
       txt('Δ = '+str+' '+sign+' 0.5',983,232,31,delta<=.5?green:wine)
     })
   })
 })
 if(lift<1)move(g,uHigh,scaled(sketch[0]),lift)
}
function passage(g,q){
 const {fade,line,pin,dot,ring,txt,pair,path}=g
 const pick=S(q,22.89,23.35),drop=S(q,23.66,24.2)
 if(pick<1)fade(1-S(q,22.89,23.12),()=>jumps(g,min(q,23.11)))
 fade(S(q,23.05,23.31)*(1-S(q,23.66,23.96)),()=>{
   chart(g,3,5,10,true)
   ring(tie,21,green,3.5)
   line(tie,[tie[0],501],green,2.2,[4,6]);txt('m = 0',944,64,32,green)
 })
 if(pick<1){
   // Collapsing the neutral strip onto m = 0 explains why the
   // one-dimensional trace lost the magnitude of the difference.
   fade(range(pick,0,.28,.77,1),()=>{
     for(const k of [0,-1,1]){
       const z=k*.5,a=pos([max(0,z),max(0,-z)]),b=pos([3.4+min(0,z),3.4+min(0,-z)])
       line(blend(a,graph(0,0),pick),blend(b,graph(10,0),pick),k===0?green:k<0?teal:wine,k===0?3.7:2.1)
     }
   })
   move(g,pos([4/3,2/3]),tie,pick)
 }
 const k=slide(q,24.16,0,24.94,5,25.88,arrival,26.07,arrival,26.9,pass.length-1)
 const fold=S(q,26.74,27.53)
 if(drop>0&&fold<1)fade(S(q,23.87,24.18)*(1-S(q,26.74,27.11)),()=>{
   grid(g,pos);diag(g,pos);rails(g)
   for(const [i,r]of rest.entries())rpoint(g,r,i)
   pathAt(g,pass,k)
   const p=scaled(pass[arrival])
   const posi=n=>[807+23*n,352]
   line(posi(0),posi(pass.length-1),lineGrey,2.5)
   pair('跳動示意','Illustrative jumps',979,109,ash)
   txt('v − u > 0.5',985,230,32,teal)
   let c=1
   for(let i=0;i<=k;i++){
     c=side(pass[i].map(x=>x/3),c)
     dot(posi(i),c===1?wine:teal,6.7)
   }
   pin(posi(k),gold,6,1)
   fade(S(q,25.78,25.98),()=>{
      ring(p,21,teal,3.2)
      ring(posi(arrival),15,teal,2.6)
      line(posi(arrival),add(posi(arrival),0,63),teal,2.3,[5,4])
      pair('首次到達','First arrival',1032,461,teal,27)
   })
 })
 if(drop>0&&drop<1){
   line(blend(graph(0,0),pos([0,0]),drop),blend(graph(10,0),pos([3.4,3.4]),drop),green,2.5,[5,6])
   move(g,tie,scaled(pass[0]),drop)
 }
 if(fold>0&&fold<1){
   const p=blend([807,352],[167,326],fold),r=blend([1152,352],[1103,326],fold)
   fade(range(fold,0,.23,.87,1),()=>{
     line(p,r,ash,2.6)
     for(let j=0;j<pass.length;j++)dot(blend(p,r,j/(pass.length-1)),lineGrey,4.2)
   })
   move(g,scaled(pass[arrival]),[167,326],fold)
 }
 const d=S(q,27.06,27.94)
 fade(S(q,27.03,27.51),()=>{
   const a=[167,326],b=[1103,326]
   cap(g,a,blend(a,b,d),ash,3.2)
   for(let i=0;i<=4*d;i++){
     const p=blend(a,b,i/4)
     line(add(p,0,-12),add(p,0,12),ash,2.5)
     txt(i*60,p[0],376,27,ash)
   }
   pin(blend(a,b,d),gold,7.4,1)
   txt('t',1168,325,32,ash)
   fade(S(q,27.39,27.79),()=>txt('T ≤ 240 ?',647,201,39,green))
 })
}
// These are counts only. No x position of a trial mark encodes
// an unpublished individual wait or the relative order of two arrivals.
const marks=(i,j)=>[207+17.4*j,131+85*i]
const average=(i,t=1)=>[632+4.2*means[i]*t,131+85*i]
const row=j=>[152+51.5*j,127]
const trial=(g,p,yes,r=5.4)=>{
 if(yes)g.dot(p,teal,r)
 else{g.dot(p,paper,r);g.ring(p,r,wine,2.7)}
}
function averages(g,q,returning=false){
 const {fade,pin,dot,txt,line,ring,pair}=g
 const up=S(q,27.78,28.72)
 if(!returning&&up<1)fade(1-S(q,27.78,28.19),()=>passage(g,min(q,27.98)))
 const reveal=returning?5:slide(q,28.9,0,29.84,1,30.32,2,30.81,3,31.77,4,32.81,5)
 const pinch=returning?0:S(q,33.68,34.52)
 const alpha=returning?S(q,42.09,42.56):1-S(q,33.68,34.12)
 const alphaWork=returning?1:S(q,27.9,28.58)
 fade(alphaWork*alpha,()=>{
   txt('Ω',117,58,34,ash)
   pair('窗內到達','Within 240',384,54,teal,26)
   pair('截頂平均','Capped mean',847,54,wine,27)
   for(let j=0;j<=4;j++){
     const p=[632+j*105,102]
     line(p,[p[0],511],pale,1.9)
     txt(25*j,p[0],551,26,ash)
   }
   line([632,101],[632,511],ash,2.4)
   for(let i=0;i<5;i++){
     const y=average(i)[1]
     txt(sizes[i],117,y,31,ink)
     const t=clamp(reveal-i),p=average(i,t)
     if(t>0){
        fade(.56,()=>line(marks(i,19),average(i,0),teal,2,[4,5]))
        line(average(i,0),p,wine,5.7);pin(p,wine,7.1,1)
        fade(S(t,.7,.98),()=>txt(fmt(means[i],2),p[0]+86,y,29,wine))
     }
   }
 })
 for(let i=0;i<5;i++){
   const w=clamp(reveal-i)
   for(let j=0;j<trials;j++){
     const s=returning?S(q,41.82,42.58):S(q,27.78+.019*j,28.46+.02*j)
     const from=returning?row(j):[167+j*936/19,326]
     const p=blend(blend(from,marks(i,j),s),row(j),i===4?pinch:0)
     const k=clamp(w*trials-j)
     fade(i===4?1:alpha*alphaWork,()=>{
       if(k<1)dot(p,lineGrey,3.3)
       if(k>0)trial(g,p,j<hits[i],(5.65+4.2*pinch)*k)
     })
   }
 }
 if(!returning){
   fade(range(q,32.39,32.89,33.77,34.07),()=>{
     const j=slide(q,32.86,17,33.34,18,33.87,19)
     const p=marks(4,j)
     ring(p,14.5,gold,3.1)
     txt('17 / 20',379,535,35,green)
   })
   fade(S(q,34.11,34.64),()=>{
     txt('Ω = 18',205,59,31,ash);txt('17 / 20',1019,59,33,teal)
     const p=blend(average(4),[640,301],pinch)
     txt('99.64 ?',p[0],p[1],44,wine)
     ring([p[0],p[1]],134-18*S(q,34.29,34.91),gold,2.8)
   })
 }
}
function capped(g,q){
 const {fade,line,path,pin,ring,txt,pair,arrow,dot}=g
 const turn=S(q,34.84,35.42)
 if(turn<1){
   fade(1-S(q,34.84,35.16),()=>averages(g,min(q,34.96)))
   move(g,[640,301],[928,358],turn)
 }
 const fold=S(q,36.78,37.63),spread=S(q,41.68,42.67)
 const left=157,L=963
 const x=v=>left+L*v/total
 const stop=x(complete)
 const cut=left+771
 const flip=S(q,35.96,36.88)
 const tip=add([cut,358],205*cos(flip*PI),-163*sin(flip*PI))
 const remove=S(q,38.83,39.89),restore=S(q,40.89,41.73)
 const lost=remove*(1-restore)
 const divide=S(q,39.93,40.86)
 fade(S(q,35.08,35.39)*(1-S(q,41.69,42.08)),()=>{
   const size=9.85
   for(let j=0;j<trials;j++){
     const carry=S(q,35.12+.12*(j-last),35.71+.13*(j-last))
     const u=[.32,.63,.96][j-last]
     const p=j<last?row(j):blend(row(j),blend(blend([cut,358],tip,u*(1-S(q,36.51+.08*(j-last),36.81+.08*(j-last)))),row(j),fold),carry)
     trial(g,p,j<last,size)
   }
   txt('Ω = 18',205,59,31,ash);txt('17 / 20',1019,59,33,teal)
   fade(1-S(q,36.86,37.22),()=>{
     const y=358
     line([left,y],[cut,y],ash,3.3)
     txt('0',left,y+46,26,ash)
     txt('240',cut,y+46,30,wine)
     txt('t',1178,y+46,29,ash)
     line([cut,296],[cut,382],wine,3.5)
     
     line([cut,y],tip,gold,3.2,[6,5])
     
     fade(S(q,35.49,35.94),()=>txt('min(T, 240)',518,232,36,green))
     fade(S(q,36.19,36.84),()=>txt('T > 240',632,488,34,wine))
   })
   if(fold>0&&fold<1){
     line([left,358-60*fold],[mix(cut,x(total),fold),358-60*fold],wine,3+15*fold)
   }
   fade(S(q,37.15,37.6),()=>{
     const thick=26,y=298
     line([left,y],[stop,y],teal,thick)
     const x0=x(total)
     const s=1-S(q,39.12,39.83)
     const b=add([stop,y],0,94*lost),r=add([x0,y],0,94*lost)
     fade(1-S(q,39.85,40.11)+restore,()=>{
       line(b,r,wine,thick)
       for(let j=0;j<=missing;j++){
         const p=blend(b,r,j/missing)
         line(add(p,0,-thick*.5),add(p,0,thick*.5),paper,3)
       }
       fade(S(q,38.65,39.14),()=>txt('3 × 240 = 720',(b[0]+r[0])/2,b[1]+112,29,wine))
     })
     fade(S(q,37.06,37.72)*(1-S(q,37.97,38.21)),()=>{
       pair('截頂平均','Capped mean',634,216,green,26)
       txt('≈ 99.64',639,438,43,wine)
       const u=S(q,37.25,37.97)
       for(let j=0;j<=20*u;j++){
         const x=left+L*j/20
         line([x,258],[x,273],gold,2.4)
       }
       pin([left+L*u,265],gold,6,1)
     })
     fade(range(q,38.14,38.55,38.88,39.34),()=>{
       fade(1-S(q,38.85,39.12),()=>txt('20 × 99.64 ≈ 1,992.8',646,217,36,ink))
       cap(g,[left,381],[left+L*S(q,38.03,38.95),381],gold,3)
     })
     fade(range(q,39,39.56,40.81,41.29),()=>{
       fade(S(q,39.12,39.38),()=>txt('≈ 1,272.8',477,216,36,teal))
       cap(g,[left,352],[stop,352],teal,3)
       for(let j=0;j<=last*divide;j++){
         const p=[mix(left,stop,j/last),352]
         line(add(p,0,-11),add(p,0,11),teal,2.4)
       }
       pin([mix(left,stop,divide),352],gold,6.8,1)
       fade(range(q,40.16,40.64,40.8,41),()=>txt('1,272.8 / 17 ≈ 74.87',639,482,38,green))
     })
     fade(S(q,41,41.48),()=>{
       pair('已到達','Arrivals',346,382,teal,26)
       txt('≈ 74.87',341,462,34,teal)
       pair('全部截頂','All capped',643,382,ink,26)
       txt('≈ 99.64',641,462,34,wine)
       for(let j=last;j<trials;j++)ring(row(j),17+3*sin(PI*restore),wine,2.3)
     })
   })
 })
 if(spread>0)averages(g,q,true)
}

const binLoc=phase(236,97)
const loc=(i,j)=>binLoc([(i+.5)*4.75/55,(j+.5)*4.875/55])
const color=t=>t<.22?'#D4A5A7':t<.5?'#BE7181':t<.78?'#9D3A5A':'#681932'
// Only occupied display cells from the public density map are replotted.
// Color indicates relative shade, not a new estimate of probability.
function density(g,q){
 const {fade,path,pair,pin,line,dot,ring,txt}=g
 const rise=S(q,42.8,43.72)
 if(rise<1){
   fade(1-S(q,42.8,43.17),()=>capped(g,min(42.9,q)))
   for(const [i,x]of stable.entries())move(g,average(i*4),binLoc(x),rise,i?teal:wine,-68)
 }
 fade(S(q,43.07,43.64),()=>{
   grid(g,binLoc,4.875)
   fade(.6*(1-S(q,46.16,46.98)),()=>diag(g,binLoc,4.75))
   const pen=slide(q,43.63,0,45.05,.6,45.92,1)
   const walk=t=>{
     const a=slide(t,.17,0,.33,1,.46,1,.63,0,.78,0,.97,1)
     return add(binLoc(blend(stable[0],stable[1],a)),23*sin(t*45)+11*cos(139*t),19*cos(53*t)+12*sin(117*t))
   }
   fade(range(q,43.62,44.15,45.77,46.46),()=>{
     const skip=S(q,44.96,45.44)
     const sp=S(q,45.36,45.98)
     const stamps=seq(96,j=>walk(j/95))
     fade(.43,()=>g.curve(walk,ash,2.3,pen,[],124))
     for(let j=0;j<96*pen;j++){
       const alpha=(j<24?1-skip:1)*(j%4?1-sp:1)
       fade(alpha,()=>dot(stamps[j],j<24?lineGrey:green,4.5))
     }
     pin(walk(pen),gold,7.6,1)
     pair('示意','Sketch',948,178,ash,27)
     fade(S(q,44.86,45.27),()=>{
       for(let i=0;i<12;i++){
         const p=[823+25*i,286]
         dot(p,i<12*skip?teal:lineGrey,6)
       }
       pair('12 條路徑','12 paths',961,365,teal,30)
     })
   })
   const fill=S(q,45.84,47.04)
   const lift=S(q,47.04,47.86)
   const fadeAway=S(q,50.49,51.34)
   fade(1-fadeAway,()=>{
     for(const [i,j,t]of tiles){
       const alpha=S(55*fill,j,j+1)
       if(!alpha)continue
       const p=loc(i,j)
       const radius=2.18+2.09*sqrt(t/100)
       fade(alpha,()=>dot(p,color(sqrt(t/100)),radius))
     }
     if(fill>0&&fill<1){
       const z=binLoc([0,4.875*fill])
       line(z,add(z,461,0),gold,2.1)
       pin(add(z,461,0),gold,5.8)
     }
     fade(S(q,46.46,46.78),()=>{
       txt('Ω = 8',952,119,39,green)
       txt('55 × 55',952,177,30,ash)
     })
     fade(range(q,46.89,47.33,48.59,49.03),()=>{
       for(let j=0;j<=16*lift;j++){
         dot([826+16*j,332],color(j/16),5+3*j/16)
       }
       pair('較密集','Denser',1043,407,wine,26)
       const z=slide(q,47,0,47.7,1)
       for(const [j,p]of stable.entries()){
         const u=clamp(2*z-j)
         if(u>0)ring(binLoc(p),12+49*u,green,2.5)
       }
     })
     fade(range(q,48.03,48.51,49.08,49.54),()=>{
       const pivot=binLoc([saddle,saddle])
       const p=add(pivot,105,-115)
       const t=S(q,48.07,48.84)
       line(pivot,blend(pivot,p,t),gold,2.2,[4,6])
       ring(pivot,15+t*24,gold)
       fade(t,()=>pair('鞍點','Saddle',p[0]+20,p[1]-39,gold,26))
     })
     fade(range(q,48.94,49.33,50.58,51.01),()=>{
       pair('示意點','Moving markers',970,315,green,27)
       const r=S(q,48.82,50.93)
       for(let j=0;j<6;j++){
         const a=2*PI*(r+j/6)
         const z=add(binLoc(stable[j%2]),38*cos(a),24*sin(a*2))
         pin(z,teal,5.2)
       }
       fade(S(q,50.04,50.6),()=>txt('T  ?',962,447,41,gold))
     })
   })
   for(const [i,p]of rest.entries())rpoint(g,p,i,binLoc)
   if(q>50.42)for(const p of stable)ring(binLoc(p),17+20*S(q,50.42,51.19),green,2.8)
 })
}
function verify(g,q){
 const {fade,pin,line,txt,pair,path,ring}=g
 const to=S(q,50.84,51.64)
 if(to<1)fade(1-S(q,50.84,51.16),()=>density(g,min(q,51.03)))
 if(to<1)for(const p of stable)move(g,binLoc(p),pos(p),to,green,-37)
 fade(S(q,51.08,51.58),()=>{
   grid(g,pos);diag(g,pos)
   const build=S(q,51,51.88)
   if(build>0)for(let j=0;j<2;j++)nc(g,pos,j?teal:wine,j,build)
   const proof=S(q,53.13,53.89)
   for(const j of [0,1]){
     const y=169+j*97
     fade(range(q,51.64,52.42,53.42,53.94),()=>{
       const c=j?teal:wine,p=stable[j]
       const start=pos(p),f=S(q,51.86+.31*j,52.51+.31*j)
       const end=[809,y]
       if(f>0&&f<1)move(g,start,end,f,c,-65)
       fade(f,()=>txt(j?'v (1 + u²) = 3':'u (1 + v²) = 3',981,y,34,c))
     })
   }
   const go=slide(q,52.99,0,53.54,1,54.48,1,55,2)
   fade(range(q,53,53.53,54.94,55.39),()=>{
     txt('(u − v)(1 − uv) = 0',985,411,33,ink)
     line([849,444],[849+94*min(1,go),444],wine,3.7)
     if(go>1)line([964,444],[964+108*(go-1),444],teal,3.7)
     fade(S(q,53.78,54.24),()=>txt('u ≠ v',974,182,36,wine))
   })
   const prod=S(q,54.14,54.97),plus=S(q,55.07,55.83)
   if(prod>0){
     const point=u=>{const x=mix(1/3.3,3.3,u);return pos([x,1/x])}
     g.curve(point,purple,3.6,prod)
     pin(point(prod),purple,5.8)
     fade(prod,()=>txt('uv = 1',974,290-111*plus,35,purple))
   }
   if(plus>0){
     const a=pos([0,3]),b=pos([3,0]),r=blend(a,b,plus)
     line(a,r,green,3.6);pin(r,green,6.1)
     fade(S(plus,.57,.97),()=>txt('u + v = 3',974,263,36,green))
   }
   const show=S(q,55.86,56.72)
   fade(show,()=>{
     txt('(2.618, 0.382)',974,374,33,wine)
     txt('(0.382, 2.618)',974,433,33,teal)
   })
   for(const [i,p]of rest.entries())rpoint(g,p,i)
   for(const [j,r]of stable.entries())fade(S(q,51.12,51.66),()=>{
     const v=slide(q,55.81,0,56.25,1,56.78,2,57,2,57.53,3)
     const z=pos(r),col=j?teal:wine
     ring(z,14+9*sin(PI*clamp(v-j)),col,2.6)
     if(v>0)fade(clamp(v-j)*(1-S(q,57.27,57.74)),()=>{
       line(pos([r[0],0]),z,col,2.4,[4,5])
       line(pos([0,r[1]]),z,col,2.4,[4,5])
     })
   })
   fade(S(q,57,57.63),()=>{txt('T  ?',975,526,35,gold)
     line([900,565],[900+154*S(q,57,57.88),565],gold,3)
   })
 })
}
function slots(g,q){
 const {fade,line,txt,dot,pin,pair,path,ring}=g
 const h=S(q,57.73,58.47)
 if(h<1)fade(1-S(q,57.73,58.13),()=>verify(g,min(q,57.84)))
 if(h<1){
  const a=blend(pos([0,0]),graph(0,0),h),b=blend(pos([3.4,3.4]),graph(10,0),h)
  line(a,b,green,2.5,[5,6]);move(g,uHigh,tie,h)
 }
 const close=range(q,58.34,59.39,62.01,63.22)
 const p=([t,m])=>blend(graph(t,m),[641+312*(t-4.25),283-344*m],close)
 const d=slide(q,58,2.5,58.82,4,59.71,5,61.66,5,62.42,3.25,63.69,8.5)
 const exam=range(q,59.71,60.27,61.96,62.47)
 const fadeIn=1-S(q,63.69,64.46)
 fade(S(q,58.04,58.43)*fadeIn*(1-S(exam,.04,.89)),()=>{
   const t=max(2.75,min(5.75,d))
   const z=p([t,sampleAt(3,t)])
   if(close<1)fade(1-S(close,.05,.75),()=>chart(g,3,d,10,true))
   fade(S(close,.1,.79),()=>{
     const point=([t,m])=>p([t,m])
     const pts=traces[3].filter(([t])=>t>=3.25&&t<=5.5)
     line(point([2.81,0]),point([5.72,0]),green,2.6,[6,6])
     for(const [x,y]of pts){
       const location=point([x,y])
       line(location,point([x,0]),pale,2.4)
       dot(location,wine,7.4)
     }
     path(pts.map(point),wine,4)
     line(point([4,0]),point([4,-.49]),green,2.1,[5,6])
     txt('4',point([4,0])[0],489,27,green)
     txt('4.5',point([4.5,0])[0],489,27,wine)
     txt('5',point([5,0])[0],489,27,wine)
     fade(1-exam,()=>{
       pin(z,gold,8.4,1)
       pair('圖上折點','Plot vertices',978,121,ash,28)
     })
   })
 })
 if(exam>0&&exam<1){
   const a=p([4.5,sampleAt(3,4.5)]),b=p([5,sampleAt(3,5)])
   line(blend(a,[175,350],exam),blend(b,[852,218],exam),wine,3.4)
   move(g,b,[852,218],exam,gold,-45)
 }
 if(exam>0)fade(S(exam,.33,1),()=>{
   const f=S(q,60.13,60.92),a=581,b=852
   const time=slide(q,59.81,381,60.53,b,60.75,b,61.62,a,62,b)
   
   const low=350,high=218
   for(let j=0;j<=5;j++){
     const x=261+160*j
     line([x,155],[x,401],pale,2.4)
     dot([x,401],ash,5)
   }
   line([175,401],[1147,401],ash,2.2)
   txt('t',1181,403,29,ash)
   path([[175,low],[b,low],[b,high],[1145,high]],wine,4.5)
   line([b,high],[b,401],wine,2.2,[5,6])
   pin([b,high],wine,7.4,1)
   const mark=mix(b,a,f)
   line([mark,high],[b,high],teal,3.6,[5,6])
   for(const x of [a,a+160])if(x>=mark)ring([x,high],11,teal,3.3)
   line([time,178],[time,402],gold,2.4,[6,7])
   pin([time,high],gold,7,1)
   fade(S(exam,.89,1),()=>{
     pair('示意','Sketch',227,123,ash,25)
     pair('事件','Event',923,121,wine,26)
     pair('已越過的格點','Crossed grid slots',546,482,teal,28)
   })
 })
}

export const closingPoints=j=>[168+49.6*j,528]
export const finalPose=graph(4,0)
function finish(g,q){
 const {fade,pin,dot,txt,line,pair,ring}=g
 const f=S(q,63.69,64.46)
 if(f<1)slots(g,q)
 const sw=range(q,64.09,64.41,64.69,65.02)
 const level=-.5*range(q,65.91,66.69,67.05,67.79)
 const t=slide(q,63.79,8.5,64.4,18,65,0,65.81,4,66.87,8.5,67.86,4,68.35,4,69.13,5,69.88,4)
 const roll=S(q,67.92,68.65)
 const size=3
 fade(S(q,64.27,64.56)*(1-S(q,67.92,68.29)),()=>ruler(g,{size,sample:t,level}))
 if(sw>0){
   const end=read({size,sample:t,level}).end
   fade(.55*sw,()=>published.slice(1).forEach((n,j)=>{
     const c=[purple,teal,ash][j]
     g.path(trace(n,end).map(([x,y])=>graph(x,y,end)),c,2.4)
     pin(graph(t,sampleAt(n,t),end),c,5.3)
   }))
 }
 if(f<1)move(g,graph(8.5,sampleAt(3,8.5)),graph(t,sampleAt(size,t),read({size,sample:t,level}).end),f,gold,-81)
 if(roll>0){
   fade(S(q,68.18,68.65),()=>{
     const X=t=>graph(t,sampleAt(3,t))
     const p=traces[3].filter(([x])=>x<=10).map(([x,y])=>graph(x,y))
     line(graph(0,0),graph(10,0),ash,2.4)
     pathLine(g,p)
     txt('Ω = 3',278,61,31,wine)
     txt('m',90,71,29,wine);txt('t',1181,303,30,ash)
     pin(X(t),gold,8.6,1)
     const v=S(q,68.42,69.38)
     for(let j=0;j<trials;j++){
       const a=S(v,j*.028,.45+j*.028)
       const z=blend(X(4),closingPoints(j),a)
       fade(a,()=>trial(g,z,j<last,8.3))
     }
     fade(S(q,68.79,69.35),()=>{
       txt('Ω = 18',277,579,28,ash)
       const p=closingPoints(18)
       txt('T  ?',926,577,32,wine)
       ring(closingPoints(17+2*S(q,69.07,69.86)),16,gold,2.7)
     })
   })
 }
}
const pathLine=(g,p)=>g.path(p,wine,3.7)
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params)return ruler(g,s.params)
 const q=offsets[s.chapter]+s.cue+s.u
 if(q<11.78)return field(g,q)
 if(q<22.89)return jumps(g,q)
 if(q<27.78)return passage(g,q)
 if(q<34.84)return averages(g,q)
 if(q<42.8)return capped(g,q)
 if(q<50.84)return density(g,q)
 if(q<57.73)return verify(g,q)
 if(q<63.69)return slots(g,q)
 return finish(g,q)
}
