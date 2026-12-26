import {bands,worst,avg,volume,ranked,risk,turnover,means,saved,errors,targets,follow,losses,weights,impulses,call} from './data.mjs'
export const nativePalette=true
const ink='#231F23',paper='#FBF6E9',wine='#7A1E3A',gold='#875607',leaf='#365E4A',pale='#625055',grid='#CBBFB2',amber='#D79B35'
const {sin,cos,PI,exp,log,sqrt,abs,max,min,round,floor}=Math,TAU=2*PI
const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u
const at=(t,a,b=a+1)=>clamp((t-a)/(b-a))
function S(t,a,b=a+1){const u=at(t,a,b);return u*u*(3-2*u)}
const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const poly=(k,fn)=>Array.from({length:k+1},(_,i)=>fn(i/k,i))
const pc=(x,d=2)=>(100*x).toFixed(d)+'%'
function fade(g,a,fn){if(a<.001)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function trail(g,P,c,w=2,d=[]){
 if(P.length<2)return
 g.beginPath();g.moveTo(...P[0])
 for(let i=1;i<P.length;i++)g.lineTo(...P[i])
 g.setLineDash(d);g.lineWidth=w;g.strokeStyle=c;g.stroke();if(d.length)g.setLineDash([])
}
const line=(g,a,b,...args)=>trail(g,[a,b],...args)
function dot(g,[x,y],r,c,outline=0){
 if(r<=.05)return
 g.beginPath();g.arc(x,y,r,0,TAU)
 if(outline){g.strokeStyle=c;g.lineWidth=outline;g.stroke()}
 else {g.fillStyle=c;g.fill()}
}
function diamond(g,[x,y],r,c=gold){
 g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.fillStyle=c;g.fill()
}
function bead(g,p,c=wine,r=12){
 for(const k of [2.7,1.8])dot(g,p,r*k,c+'14')
 dot(g,p,r+1.8,paper);dot(g,p,r,c);dot(g,[p[0]-.24*r,p[1]-.29*r],.23*r,paper+'CC')
}
function txt(g,v,x,y,r=27,c=ink,w=1120){
 g.textAlign='center';g.textBaseline='middle'
 g.font='600 '+r+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
 g.fillStyle=c;g.fillText(String(v),x,y,w)
}
function say(g,L,zh,en,x,y,c=ink,r=25,w=520){
 if(L!=='en')txt(g,zh,x,y-(L==='both'?.66*r:0),r,c,w)
 if(L!=='zh')txt(g,en,x,y+(L==='both'?.66*r:0),r,c,w)
}
function span(g,a,b,y,c,r=5){
 line(g,[a,y],[b,y],c,r)
 for(const x of [a,b])line(g,[x,y-12],[x,y+12],c,3)
}

const fmt=v=>(v/100).toFixed(2)
const pad=n=>Number(n).toFixed(3)
const P=(i,v)=>[159+i*79.7,329-(v-50)*5.32]
export const landing=P(0,50)
export const lab={
 title:['哪一次越過邊界？','Which move crosses the band?'],
 intro:['固定股價為 100，按手繪的 13 個目標逐步檢查。金點只在嚴格越界時移到目標。總換手包括初始持倉。這個例子不計算尾損。','Follow 13 invented targets at a fixed price of 100. Gold moves only after a strict crossing. Turnover includes the initial holding. This example does not estimate tail loss.'],
 chapter:3,
 controls:[{key:'width',label:['帶的半寬','Half-width'],value:12,options:bands.map(b=>[b,fmt(b),fmt(b)])},{key:'index',label:['觀察點','Observation'],min:1,max:13,step:1,value:4}],
 readout({width,index}){
  const r=follow(width)[index-1]
  const z=index===1?'建立持倉':r.trade?'越界，調到目標':'未越界，持倉不變'
  const e=index===1?'Initial holding':r.trade?'Crossed, moved to target':'Inside or on edge, no adjustment'
  return [z+'。目標 '+fmt(r.target)+'，持倉 '+fmt(r.position)+'，累計換手 '+r.amount+'。',e+'. Target '+fmt(r.target)+', holding '+fmt(r.position)+', turnover '+r.amount+'.']
 }
}
const entry=[228,493],curvePoint=(s,t)=>[152+(s-60)*12.1,508-9.4*call(s,t).v]
function track(g,L,width,step,bandAmount=1,info=1,highlight=0,from=width,blend=1){
 const seen=follow(width),i=floor(step),k=min(i+1,12),u=step-i
 // During a change of policy, morph the old staircase into the new one.
 // Hide the changing readouts until each discrete computation has settled.
 const displayWidth=blend<.5?from:width
 let numbers=1
 if(from!==width&&blend<1){
  const before=follow(from)
  for(const [j,r] of seen.entries()){
   const a=before[j]
   r.position=mix(a.position,r.position,blend)
   r.previous=mix(a.previous,r.previous,blend)
   r.mark=mix(Number(a.trade),Number(r.trade),blend)
   if(blend<.5)r.amount=a.amount
  }
  width=mix(from,width,blend)
  numbers=S(abs(blend-.5),.46,.5)
 }
 const r=seen[i],s=seen[k],idx=i+S(u,0,.72),move=S(u,.73,.995)
 const t=mix(r.target,s.target,S(u,0,.72)),v=mix(r.position,s.position,move)
 const T=P(idx,t),V=P(idx,v),x=V[0],last=move>=1?s:r
 // A trade is a discrete observation. Only the bead travels between holdings.
 const settled=r.position===s.position || move===0 || move===1
 const right=P(12,50)[0]
 // A horizontal axis of observations, with the active band redrawn after each crossing.
 for(const j of [20,40,60,80]){
   const y=P(0,j)[1]
   line(g,[139,y],[1149,y],grid+'99',1.5,[5,6])
   txt(g,fmt(j),93,y,21,pale)
 }
 for(let j=0;j<=12;j++){
  const p=P(j,50)
  line(g,[p[0],490],[p[0],497],pale,1.8)
 }
 line(g,[145,490],[1147,490],grid,1.6)
 fade(g,bandAmount,()=>{
  for(let j=0;j<=i;j++){
   const a=seen[j],xx=P(j,a.position)[0],to=P(j<i?j+1:idx,a.position)[0]
   const top=P(j,a.position+width),bottom=P(j,a.position-width)
   if(width>0){
    line(g,[xx,top[1]],[to,top[1]],leaf+'90',1.8,[5,4])
    line(g,[xx,bottom[1]],[to,bottom[1]],leaf+'90',1.8,[5,4])
   }
   if(width>0&&to>xx){g.fillStyle=leaf+'1D';g.fillRect(xx,top[1],to-xx,bottom[1]-top[1])}
  }
  const left=max(146,x-60),end=right+18
  for(const sign of [-1,1]){
   const y=V[1]+sign*5.32*width
   line(g,[left,y],[end,y],leaf,3,[8,6])
   if(width>0)line(g,[end-16,y],[end-16,V[1]],leaf+'85',2)
  }
  line(g,[x,V[1]],[end,V[1]],gold+'80',1.8,[4,4])
  fade(g,numbers,()=>txt(g,'b = '+fmt(displayWidth),640,61,30,leaf))
 })
 const trace=[],held=[]
 for(let j=0;j<=i;j++){
  const a=seen[j],p=P(j,a.position)
  trace.push(P(j,a.target))
  if(j>0)held.push(P(j,a.previous))
  held.push(p)
  fade(g,a.mark??Number(a.trade),()=>diamond(g,p,9))
 }
 held.push([x,P(i,r.position)[1]],V)
 trail(g,held,gold,5.8)
 trail(g,trace.concat([T]),wine,3.6)
 for(const p of trace)dot(g,p,4.3,wine)
 if(abs(v-t)>.0001)line(g,T,V,wine+'77',2,[4,6])
 if(highlight>0)dot(g,T,15+17*highlight,leaf+'A8',3)
 if(abs(V[1]-T[1])<10)dot(g,V,17,wine,3)
 else bead(g,T,wine,10)
 bead(g,V,gold,11)
 fade(g,info*numbers,()=>{
  say(g,L,'目標  '+fmt(t),'Target  '+fmt(t),272,67,wine,23,346)
  say(g,L,'示意序列','Illustrative path',272,550,pale,23,380)
  if(settled){
   say(g,L,'持倉  '+fmt(last.position),'Holding  '+fmt(last.position),1005,67,gold,23,350)
   txt(g,'|Δ − h| = '+fmt(abs(t-last.position)),640,550,27,wine)
   say(g,L,'換手  '+last.amount,'Turnover  '+last.amount,1015,550,ink,23,386)
  }
 })
 return V
}
function intro(g,L,q){
 const idx=S(q,1,2.02)+2*S(q,4.66,5.46)+S(q,5.84,6.75)+2*S(q,6.92,7.92)+6*S(q,7.92,8.77)
 const band=S(q,8.24,8.65),out=S(q,8.65,9.31)
 let here
 const v=idx>=12?12:idx
 fade(g,1-out,()=>{
  here=track(g,L,5,v,S(q,2.7,3.73),S(q,1.66,2.56),sin(PI*S(q,4.06,5.76)),12,band)
  fade(g,1-S(q,1.46,2.4),()=>txt(g,'?',664,209,52,ink))
 })
 if(out>0)bead(g,between(here||P(12,61),entry,out),gold,11)
}
function option(g,L,q){
 const up=S(q,9.31,10.04),across=S(q,9.64,10.99),time=S(q,10.88,11.76),move=S(q,11.3,12.16),show=S(q,11.61,12.32)
 const s=mix(134,100*exp(-.02),move),p=curvePoint(s,time),d=call(s,time).delta
 const moveOut=S(q,13.82,14.89),stop=[187,353]
 const reach=60+74*across
 const point=between(entry,curvePoint(reach,time),up)
 fade(g,up*(1-moveOut),()=>{
  line(g,[152,508],[1144,508],ink,2);line(g,[152,508],[152,80],ink,2)
  for(let stock=60;stock<=140;stock+=20){
   const x=curvePoint(stock,0)[0]
   txt(g,stock,x,552,25,pale);line(g,[x,501],[x,515],pale,2)
  }
  for(let h=10;h<=40;h+=10){
   const y=508-9.4*h
   txt(g,h,105,y,23,pale);line(g,[152,y],[1140,y],grid+'75',1.3)
  }
  txt(g,'S',1191,509,26,ink)
  fade(g,1-S(q,10.68,11.4),()=>txt(g,'max(S − 100, 0)',438,139,34,ink))
  trail(g,poly(120,a=>curvePoint(mix(60,reach,a),0)),ink,3,[5,5])
  trail(g,poly(120,a=>curvePoint(mix(60,reach,a),time)),wine,5)
  if(across>.55)dot(g,curvePoint(100,0),8,ink)
  fade(g,show,()=>{
   const tangent=k=>[p[0]+12.1*k,p[1]-9.4*k*d]
   line(g,tangent(-14),tangent(14),leaf,4)
   const bump=10*S(q,11.91,12.84)
   const m=tangent(bump)
   trail(g,[p,[m[0],p[1]],m],gold,3,[6,5])
   bead(g,m,leaf,7)
   txt(g,'Δ ≈ '+d.toFixed(2),395,112,38,leaf)
   fade(g,S(q,12.74,13.43),()=>{
    const v=S(q,12.93,13.81),base=[421,273]
    for(const k of [-1,1]){
     const col=k>0?gold:wine
     line(g,base,[base[0]+k*141*v,base[1]],col,8)
     dot(g,[base[0]+k*141*v,base[1]],8,col)
     txt(g,k>0?'+0.5':'−0.5',base[0]+k*141,212,28,col)
    }
   })
  })
 })
 bead(g,between(q<11?point:p,stop,moveOut),gold)
}
function kernel(g,L,q){
 const grow=S(q,14.89,15.91),power=mix(.24,.06,S(q,15.19,16.04)),n=q<17.2?10:min(12,10+floor(3*S(q,17.56,19.55)))
 const w=weights(n,power),X=j=>187+74*j,base=353,take=S(q,15.96,16.96),close=S(q,19.49,20.61)
 const a=mix(0,n-1,grow)
 const f=weights(n,power).map((v,j)=>[X(j),base-327*v])
 fade(g,(1-close)*S(q,14.89,15.38),()=>{
  line(g,[139,base],[1151,base],ink,2.6)
  for(let j=0;j<n;j++){
   const h=S(a,j-.92,j+.01),x=X(j),v=impulses[j],p=[x,base-v*63]
   const end=between(p,[x,base-v*122*w[j]],take)
   fade(g,h,()=>{
    line(g,[x,base],end,v>0?wine:leaf,9)
    dot(g,end,7,v>0?wine:leaf)
    line(g,[x,base],f[j],gold+'55',2,[3,5])
   })
  }
  const k=floor(a)
  trail(g,f.slice(0,k+1).concat([between(f[k],f[min(k+1,n-1)],a-k)]),gold,4.5)
  txt(g,'H = '+power.toFixed(2),292,87,30,gold)
  fade(g,1-S(q,16.56,16.91),()=>txt(g,'w ∝ lag^(H − ½)',830,87,28,ink))
  fade(g,take,()=>{
   const sum=w.reduce((s,x,j)=>s+x*impulses[j],0)
   txt(g,'Σ wᵢ zᵢ ≈ '+sum.toFixed(2),650,550,30,ink)
  })
  fade(g,S(q,16.92,17.38),()=>{
   const x=X(n)-37
   line(g,[x,155],[x,477],wine,3.5,[8,7])
   txt(g,'?',x+46,308,49,wine)
   say(g,L,'只用較早衝擊','Earlier shocks only',818,87,leaf,25)
   fade(g,S(q,17.92,18.74),()=>txt(g,'ρ = −0.70',358,457,28,pale))
  })
 })
 bead(g,between(between([187,base],f[kernelTip(a)],grow),landing,close),gold,11)
}
const kernelTip=a=>min(11,floor(a))

const pile=[165,483]
function amount(g,L,q){
 const rise=S(q,20.61,21.91),i=12*rise,blend=S(q,21.92,22.46)
 const transition=S(q,22.47,23.38),incl=S(q,23.74,24.54),finish=S(q,24.72,25.94)
 const seen=follow(12),positions=seen.map((r,j)=>[P(j,50)[0],490-2.03*r.amount])
 const u=12*S(q,22.91,24.01),k=floor(u)
 let p
 fade(g,1-transition,()=>{p=track(g,L,12,i,1,S(q,20.61,21.13)*(1-S(transition,0,.48)),sin(PI*S(q,21.8,22.54)),0,blend)})
 const pos=between(positions[k],positions[min(12,k+1)],u-k)
 fade(g,transition*(1-S(finish,0,.48)),()=>{
  line(g,[156,490],[1141,490],ink,2)
  const pts=[]
  for(let j=0;j<=k;j++){
   const r=seen[j],a=positions[j],b=[a[0],j?positions[j-1][1]:490]
   pts.push(b,a)
   if(r.trade||j===0){line(g,b,a,wine,8);dot(g,a,7,wine)}
   if(j===0)fade(g,incl,()=>{span(g,115,200,b[1],gold,4);txt(g,'50',100,435,27,gold)})
  }
  trail(g,pts.concat([[pos[0],positions[k][1]]]),wine,3.5)
  fade(g,S(transition,.5,1),()=>{
   txt(g,'Σ Sᵢ |hᵢ − hᵢ₋₁|',413,91,33,ink)
   txt(g,seen[k].amount,994,92,35,wine)
  })
  fade(g,incl,()=>say(g,L,'含初始持倉','Including the initial holding',537,554,gold,23))
 })
 const p0=between(p||P(12,72),pos,transition)
 fade(g,S(finish,.52,1)*(1-S(q,25.65,26)),()=>{
  txt(g,'L = max(S − 100, 0) − C − h S',640,231,43,wine)
  say(g,L,'到期損失','Loss at expiry',640,334,ink,25)
  span(g,349,931,165,gold,4)
 })
 bead(g,between(p0,pile,finish),gold,10)
}
const lossXY=i=>[165+24*i,483-30*losses[i]]
const bx=i=>205+174*i,by=x=>511-64*(x-3.3)
const goal=[bx(4),by(worst[4])]
function tail(g,L,q){
 const grow=S(q,26,26.88),order=S(q,26.17,27.03),mark=S(q,26.97,27.72),avg2=S(q,27.92,28.87),ties=S(q,28.91,29.81)
 const spread=S(q,29.72,30.63),out=S(q,30.61,31.32)
 const cutoff=losses[37]+.05*(losses[38]-losses[37]),threshold=483-30*cutoff
 fade(g,(1-spread)*S(q,26,26.31),()=>{
  line(g,[165,483],[1131,483],ink,2.7)
  for(let j=0;j<40;j++){
   const [end,y]=lossXY(j),x=mix(165+24*((j*13)%40),end,order),v=mix(483,y,grow)
   const col=j>=38&&mark>.25?wine:leaf
   line(g,[x,483],[x,v],col+'6A',8)
   dot(g,[x,v],6,col)
  }
  fade(g,mark,()=>{
   line(g,[162,threshold],[1091,threshold],gold,3,[7,5])
   txt(g,'95%',100,threshold,23,gold)
  })
  fade(g,avg2,()=>{
   for(const j of [38,39]){
    const p=lossXY(j),a=between(p,[755,183],avg2)
    line(g,p,a,wine+'88',2.6);bead(g,a,wine,8)
    txt(g,Math.round(losses[j]),p[0]+(j===38?82:50),p[1],24,wine)
   }
   txt(g,'(8 + 12) / 2 = 10',483,136,36,wine)
  })
  fade(g,ties,()=>txt(g,'L ≥ Q₀.₉₅',399,309,31,gold))
  fade(g,1-S(spread,0,.48),()=>say(g,L,'40 個示意損失','40 illustrative losses',640,553,pale,24))
 })
 fade(g,spread*(1-out),()=>{
  const a=S(q,29.79,30.58)
  for(let j=0;j<22;j++){
   const k=min(100,max(0,round(2200*a)-j*100))
   if(k>0)line(g,[187,127+j*15.2],[187+9.1*(k-1),127+j*15.2],leaf+'96',5.4,[.1,9])
  }
  txt(g,'2,200',640,65,36,ink)
  fade(g,S(spread,.5,1),()=>{for(let i=0;i<6;i++)txt(g,fmt(bands[i]),bx(i),542,24,leaf)})
 })
 const p=between(pile,lossXY(0),grow)
 bead(g,between(between(p,[755,183],avg2),goal,spread),gold,10)
}
function training(g,L,q){
 const expand=S(q,31.32,32.02),peak=S(q,32,32.96),ruler=S(q,33.03,33.96),grow=S(q,33.82,34.78)
 const next=S(q,34.9,35.87),lock=S(q,35.82,36.63),out=S(q,36.61,37.3)
 fade(g,expand*(1-out),()=>{
  for(let i=0;i<6;i++){
   const x=bx(i),z=by(worst[i])
   txt(g,fmt(bands[i]),x,544,27,i===4?gold:pale)
   for(let j=0;j<17;j++){
    const u=S(q,31.25+j*.02,31.85+j*.02),y=by(ranked[i][j]/10)
    const p=[x+(j%3-1)*13,mix(508,y,u)]
    fade(g,(1-peak)*u,()=>dot(g,p,5.6,leaf))
   }
   const y=mix(508,z,S(q,31.32,32.16))
   line(g,[x,505],[x,y],leaf+'42',2.4)
   dot(g,[x,y],8.5,i===4?gold:wine)
   fade(g,peak,()=>txt(g,pad(worst[i]),x,mix(y-37,83,S(q,32.73,32.97)*(1-S(q,33.79,34.17))),25,i===4?gold:wine))
  }
  line(g,[131,508],[1145,508],grid,2)
  const y=mix(by(9.55),by(worst[4]),ruler)
  fade(g,(1-lock)*S(q,32.91,33.24),()=>line(g,[148,y],[1136,y],gold,3.4,[7,5]))
  fade(g,1-S(peak,0,.49),()=>txt(g,'3 × 2 × 3 = 18',640,70,31,ink))
  fade(g,S(peak,.51,1),()=>txt(g,'max  CVaR₉₅',640,48,27,ink))
  fade(g,grow*(1-S(lock,0,.48)),()=>{
   txt(g,'b = 0.12',439,338,34,gold)
   txt(g,'8.738',439,402,36,gold)
   fade(g,next,()=>{
    txt(g,'b = 0.18',845,338,34,wine)
    txt(g,'9.256',845,402,36,wine)
   })
  })
  fade(g,lock,()=>{
   const a=[bx(4),by(worst[4])]
   line(g,a,[a[0],505],gold,4)
   dot(g,a,22+22*(1-lock),gold,3)
   fade(g,S(lock,.51,1),()=>say(g,L,'固定半寬 0.12','Freeze b = 0.12',590,352,gold,25,390))
  })
 })
 const center=between(goal,[bx(5),by(worst[5])],next*(1-lock))
 bead(g,between(center,pairPoint(0,0,0),out),gold,10)
}
const xpair=i=>215+209*i
const YY=(v,amount)=>amount?503-(v-140)*1.53:503-(v-5)*42
const pairPoint=(i,j,amount)=>[xpair(i)+(j?37:-37),YY((amount?turnover:risk)[i][j],amount)]
function paired(g,L,q){
 const reveal=S(q,37.3,37.96),cross=S(q,45.87,46.93),meanLoss=S(q,42.71,44.68)*(1-S(q,45.42,45.91)),meanFlow=S(q,47.89,48.8)
 const saving=S(q,48.8,49.75),out=S(q,49.71,50.54),meansShow=max(meanLoss,meanFlow)
 const P=(i,j)=>between(pairPoint(i,j,0),pairPoint(i,j,1),cross)
 const j=min(4,max(0,floor(q)-38))
 const hold=S(q,37.89,38.71)*(1-S(q,41.75,42.88))
 fade(g,reveal*(1-out),()=>{
  line(g,[136,503],[1148,503],ink,2)
  dot(g,[216,140],8,ink);txt(g,'0',244,140,22,ink);diamond(g,[304,140],10,leaf);txt(g,'0.12',363,140,22,leaf)
  const title=(z,e)=>say(g,L,z,e,286,77,pale,24,415)
  fade(g,1-S(cross,0,.46),()=>title('留出尾損','Test CVaR'))
  fade(g,S(cross,.52,1),()=>title('留出換手','Test turnover'))
  const labels=amount=>{
   const y=amount?[150,200,250,300,350]:[6,8,10,12]
   for(const v of y){const h=YY(v,amount);txt(g,v,87,h,22,pale);line(g,[135,h],[1147,h],grid+'8A',1.7)}
  }
  fade(g,1-S(cross,0,.48),()=>labels(0));fade(g,S(cross,.51,1),()=>labels(1))
  for(let i=0;i<5;i++){
   const a=P(i,0),b=P(i,1)
   const worse=b[1]<a[1]
   line(g,a,b,worse?wine:leaf,4.5)
   dot(g,a,9,ink);diamond(g,b,13,worse?wine:leaf)
   txt(g,i+1,xpair(i),548,24,pale)
   if(i===j)fade(g,hold*sin(PI*at(q,floor(q))),()=>{
    const v=at(q,floor(q)),p=between(a,b,v)
    dot(g,p,19+8*sin(PI*v),gold,2.7)
   })
  }
  fade(g,1-S(q,42.31,42.81),()=>{
   const a=risk[j]
   fade(g,sin(PI*at(q,floor(q))),()=>txt(g,pad(a[0])+'  →  '+pad(a[1]),820,73,34,a[1]>a[0]?wine:leaf))
  })
  fade(g,meansShow,()=>{
   const h=cross>.5?1:0
   for(let i=0;i<2;i++){
    const a=means[h][i],y=YY(a,h),c=i?leaf:ink
    line(g,[138,y],[138+994*meansShow,y],c,3.4,i?[5,5]:[13,7])
   }
   fade(g,1-S(saving,0,.47),()=>txt(g,means[h].map(x=>x.toFixed(h?2:3)).join('   →   '),834,74,32,leaf))
   fade(g,S(saving,.49,1),()=>txt(g,'−'+saved+'%',834,74,40,leaf))
  })
  if(q>44&&q<46){
   const u=S(q,44.63,45.76)
   for(let i=0;i<5;i++)dot(g,[xpair(i),574],7*u*(1-S(q,45.76,46)),leaf)
  }
  if(q>=46.85){
   const u=S(q,46.85,47.93)
   for(let i=0;i<5;i++)fade(g,S(u,.16*i,.16*i+.33),()=>dot(g,P(i,1),18,leaf,2.8))
  }
 })
 const start=pairPoint(0,0,0)
 fade(g,1-reveal,()=>bead(g,start,gold,10))
 fade(g,out,()=>bead(g,between(pairPoint(4,1,1),P2(12),out),gold,11))
}
const P2=i=>P(i,follow(12)[i].position)

function play(g,L,q){
 const sweep=[12,0,2,5,8,12,18],progress=6*at(q,51,53),idx=min(5,floor(progress))
 const step=12-S(q,53,53.78),out=S(q,53.77,54.46),start=S(q,50.54,50.89)
 let p
 fade(g,start*(1-out),()=>{p=track(g,L,sweep[idx+1],step,1,1,sin(PI*at(q,50.55,51.21))+sin(PI*S(q,52.02,52.95)),sweep[idx],S(progress-idx,.1,.7))})
 fade(g,1-start,()=>bead(g,P2(12),gold,11))
 if(out>0)bead(g,between(p||P(11,72),[187,301],out),gold,10)
}
function sanity(g,L,q){
 const build=S(q,54.46,55.68),r=S(q,55.5,56.29),out=S(q,56.5,57.36)
 const xy=i=>[206+207*i,301-228*errors[i]]
 fade(g,S(q,54.46,54.85)*(1-out),()=>{
  line(g,[144,301],[1146,301],ink,2)
  for(const e of [-.75,-.5,-.25,0,.25,.5,.75]){
   const y=301-228*e
   line(g,[145,y],[1146,y],grid,1,[5,6])
   txt(g,e+'%',89,y,21,pale)
  }
  txt(g,'100 × (mean(Sₜ) / S₀ − 1)',640,61,30,ink)
  for(let i=0;i<5;i++){
   const p=xy(i),a=[p[0],301]
   const t=S(build,.15*i,.15*i+.35),b=between(a,p,t)
   line(g,a,b,errors[i]>0?leaf:wine,7)
   diamond(g,b,10,errors[i]>0?leaf:wine)
   txt(g,i+1,p[0],540,26,pale)
  }
  fade(g,r,()=>{
   const p=xy(3);dot(g,p,18+20*(1-r),gold,3.6)
   txt(g,'−0.735%',1004,460,27,wine)
  })
 })
 const p=[xy(3)[0],mix(301,xy(3)[1],S(build,.45,.8))]
 bead(g,between(between([187,301],p,build),goal,out),gold,10)
}
const mapPt=i=>[153+(volume[i]-140)*5.0,496-377*(avg[i]-6.38)]
function objective(g,L,q){
 const lower=S(q,57.39,58.86),map=S(q,58.87,59.88),traverse=S(q,59.91,60.9)
 const back=S(q,61.91,62.83),close=S(q,63.06,64.12)
 const factor=lower*(1-back),toMap=map*(1-back)
 const points=avg.map((v,i)=>between([bx(i),by(mix(worst[i],v,factor))],mapPt(i),toMap))
 fade(g,S(q,57.36,57.67)*(1-close),()=>{
  line(g,[126,507],[1154,507],ink,2)
  fade(g,1-S(toMap,0,.47),()=>{
   for(let i=0;i<6;i++){
    txt(g,fmt(bands[i]),bx(i),551,25,pale)
    line(g,[bx(i),by(worst[i])],points[i],grid,2.2,[4,5])
   }
   fade(g,1-S(factor,.12,.47),()=>txt(g,'max  CVaR₉₅',640,64,31,wine))
   fade(g,S(factor,.51,.91),()=>txt(g,'mean  CVaR₉₅',640,64,31,leaf))
  })
  fade(g,S(toMap,.9,.998),()=>{
   txt(g,'CVaR₉₅',138,64,27,leaf)
   say(g,L,'訓練平均換手','Mean training turnover',639,557,pale,23,485)
   for(const [i,p] of points.entries()){
    line(g,p,[p[0],504],grid,2,[5,6])
    txt(g,fmt(bands[i]),p[0]+(i===0?24:i===1?-22:0),p[1]-(i===1?48:29),24,i===4?gold:ink)
   }
  })
  trail(g,points,leaf,4.5)
  points.forEach((p,i)=>{i===4?diamond(g,p,12,gold):dot(g,p,8.5,leaf)})
  fade(g,1-S(toMap,0,.43),()=>{
   const winner=lower>.5&&back<.5?3:4
   const n=winner===3?avg[3]:worst[4]
   fade(g,Math.abs(factor-.5)*2,()=>txt(g,'b = '+fmt(bands[winner])+'    '+pad(n),640,439,32,gold))
  })
  fade(g,S(q,60.61,61.26)*(1-S(q,61.88,62.64)),()=>{
   txt(g,'0.08',754,124,30,leaf)
   txt(g,'0.12',941,124,30,gold)
   span(g,754,mix(754,941,S(q,60.76,61.85)),174,gold,3.8)
  })
 })
 const p=between(points[4],points[3],factor)
 const test=traverse<.5?between(points[3],points[4],2*traverse):between(points[4],points[5],2*traverse-1)
 const actual=between(p,test,toMap)
 const active=between(actual,landing,close)
 bead(g,active,gold)
}
function finish(g,L,q){
 const show=S(q,64.12,64.71),idx=12*S(q,64.12,68.87)
 const width=12
 fade(g,show,()=>track(g,L,width,idx,1,1,sin(PI*S(q,67.92,68.97))))
 fade(g,1-show,()=>bead(g,landing,gold,11))
}
const starts=[1,21,37,46,57,64]
export function draw(g,s){
 g.lineCap=g.lineJoin='round'
 if(s.params)return track(g,s.lang,s.params.width,s.params.index-1)
 const q=starts[s.chapter]+s.cue+s.u,L=s.lang
 if(q<9.31)intro(g,L,q)
 else if(q<14.89)option(g,L,q)
 else if(q<20.61)kernel(g,L,q)
 else if(q<26)amount(g,L,q)
 else if(q<31.32)tail(g,L,q)
 else if(q<37.3)training(g,L,q)
 else if(q<50.54)paired(g,L,q)
 else if(q<54.46)play(g,L,q)
 else if(q<57.36)sanity(g,L,q)
 else if(q<64.12)objective(g,L,q)
 else finish(g,L,q)
}
