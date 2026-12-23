import {lab,graphs,budgets,summary,det,trace,growth,evolve,inBand,certify,triangle,energy,profile,
        inspect,verdict,outcome,group,baseCases} from './data-model.mjs'
export {lab}
const bg='#17141C',ink='#FFF3E7',muted='#C8C0CC',wine='#7A1E3A',rose='#FF88A4',
      gold='#FFD27A',teal='#60DDCA',slate='#655969',fog='#332B38',sea='#184E50',blue='#9DBDFF'
const tau=2*Math.PI
const sat=x=>Math.max(0,Math.min(1,x))
const ease=x=>(x=sat(x),x*x*(3-2*x))
const at=(x,a,b)=>ease((x-a)/(b-a))
const mix=(x,y,t)=>x+(y-x)*t
const lerp=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t))
const fmt=x=>String(+x.toFixed(3))
const frac=x=>x-Math.floor(x)
const pulse=v=>.5-.5*Math.cos(v*tau)
function label(c,t,x,y,s=26,col=ink,align='center',weight=600){
  const math=/[≤≥−∝εχλΔΣ≈↦²³×½]/u.test(t)
  c.font=(math?400:weight)+' '+s+(math?'px "Cambria Math","STIX Two Math","Microsoft JhengHei",serif':'px "Microsoft JhengHei", Arial, sans-serif')
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(String(t),x,y)
}
function pair(c,zh,en,x,y,col=ink,s=26){
  label(c,zh,x,y-.51*s,s,col)
  label(c,en,x,y+.62*s,Math.max(20,s-5),col===ink?muted:col,'center',500)
}
function fade(c,a,fn){
  if(a<=0)return
  c.save();c.globalAlpha*=sat(a);fn();c.restore()
}
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(c,pts,col=ink,width=3,closed=false){
  if(!pts.length)return
  c.beginPath();c.moveTo(...pts[0])
  for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
  if(closed){c.closePath();c.fillStyle=col;c.fill()}
  else{c.strokeStyle=col;c.lineWidth=width;c.stroke()}
}
function line(c,p,q,color,w=3){path(c,[p,q],color,w)}
function dot(c,x,y,r,col,w=0,b=r){
  if(r<=0)return
  c.beginPath();c.ellipse(x,y,r,b,0,0,tau)
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function drawTrace(c,points,t,col,w=4){
  if(t<=0)return
  const d=(points.length-1)*sat(t),i=Math.floor(d)
  const end=lerp(points[i],points[i+1]??points[i],d-i)
  path(c,[...points.slice(0,i+1),end],col,w)
  dot(c,...end,6,col)
}
function num(c,x,y,v,col=ink){
  label(c,fmt(v),x,y,29,col)
}
function stop(c,x,y,col,r=8){dot(c,x,y,r,bg);dot(c,x,y,r,col,3)}
function axis(c,x0,x1,y,top=6,step=1){
  const x=v=>x0+(x1-x0)*v/top
  line(c,[x0,y],[x1,y],muted,2)
  for(let n=0;n<=top;n+=step){
    line(c,[x(n),y-5],[x(n),y+6],muted,2);label(c,n,x(n),y+27,21,muted)
  }
}
function band(c,x0,x1,y0,y1,top=6){
  const x=v=>x0+(x1-x0)*v/top
  box(c,x(2),y0,x(5)-x(2),y1-y0,'#481D32')
  c.save();c.setLineDash([7,6])
  for(const a of [2,5])line(c,[x(a),y0],[x(a),y1],gold,2)
  c.restore()
  return x
}
const signCol=z=>z>0?rose:teal
function alarm(c,x,y,active,u,size=1){
  const q=active?rose:teal
  const poly=[[0,-23],[24,18],[-24,18],[0,-23]].map(([a,b])=>[x+a*size,y+b*size])
  if(active){
    fade(c,1-u,()=>dot(c,x,y,(30+19*u)*size,q,2))
    path(c,poly,q,3);line(c,[x,y-8],[x,y+4],q,4);dot(c,x,y+11,2.7,q)
  }else{
    dot(c,x,y,20*size,q,3);line(c,[x-9,y],[x+9,y],q,4)
  }
}
function pipe(c,p,q,w,t,show=true){
  const color=show?teal:slate
  if(w<=.00001)return
  const d=9+w*11
  line(c,p,q,color,d)
  line(c,p,q,sea,d-4)
  if(show)for(let i=0;i<4;i++){
    const z=frac(t*.42+i*.25)
    dot(c,...lerp(p,q,z),2.5,teal)
  }
}
function tank(c,x,y,r,level,t,accent=teal){
  const h=r*.94,lip=.31*r
  const paint=c.createLinearGradient(x-r,0,x+r,0)
  paint.addColorStop(0,'#183135');paint.addColorStop(.33,'#1D4647');paint.addColorStop(1,'#1D2931')
  dot(c,x,y+h,r,sea,0,lip)
  box(c,x-r,y-h,2*r,2*h,paint)
  const surface=y-h*(sat(level)*2-1)
  box(c,x-r,surface,2*r,y+h-surface,sea)
  dot(c,x,surface,r,accent,0,lip)
  const u=frac(t*.56)
  fade(c,1-u,()=>dot(c,x,surface,r*u,ink,1.8,lip*u))
  dot(c,x,y-h,r,ink,2,lip)
  for(const side of [-1,1])line(c,[x+r*side,y-h],[x+r*side,y+h],ink,2)
  for(let i=0;i<5;i++)line(c,[x+r*.64,y+h*(.6-i*.3)],[x+r*.86,y+h*(.6-i*.3)],ink,1.2)
  c.beginPath();c.ellipse(x,y+h,r,lip,0,0,Math.PI);c.strokeStyle=ink;c.lineWidth=2;c.stroke()
}
function arrangement(c,x,y,k,weights,t,tanks=false,levels=[.48,.53,.48]){
  const pts=[[x-k,y+k*.61],[x,y-k*.64],[x+k,y+k*.61]]
  for(const [i,p] of pts.entries())pipe(c,p,pts[(i+1)%3],weights[i],t)
  for(const [i,p] of pts.entries()){
    if(tanks)tank(c,...p,k*.31,levels[i],t+i*.4)
    else{
      dot(c,...p,28,bg)
      dot(c,...p,26,teal,3)
      label(c,'ABC'[i],...p,26,ink)
    }
  }
  for(const [i,val] of weights.entries()){
    const [u,b]=lerp(pts[i],pts[(i+1)%3],.5)
    const tx=u+(i===2?0:i===0?-56:56),ty=b+(i===2?42:-26)
    label(c,val>0?fmt(val):'–',tx,ty,24,i===2?gold:ink)
  }
}
function hook(c,v){
  const t=at(v,.88,1.87)*(1-at(v,3,3.47)),z=at(v,1.99,2.94),time=z*25
  const q=1.8+.9*t
  const k=202
  const amp=.078*Math.exp(growth(q)*time)
  arrangement(c,341,326,k,[.6+.3*t,.6+.3*t,.6*(1-t)],v,true,[.5-amp/2,.5+amp,.5-amp/2])
  label(c,'權重總和  ·  Total weight   1.8',341,576,27)
  pair(c,'三槽示例','Three-tank model',913,140,ink,30)
  for(const [i,val] of [1.8,2.7].entries()){
    const y=423,x=684
    const pts=Array.from({length:90},(_,j)=>[x+5*j,y-51*Math.exp(growth(val)*25*j/89)])
    if(!i){
      path(c,[[x,203],[x,y],[1150,y]],slate,2)
      label(c,'t',1170,y,23,muted)
      label(c,'|Δu|',x,183,22,muted)
    }
    drawTrace(c,pts,i?z:at(v,.02,1.15),i?rose:teal,4)
    fade(c,i?z:at(v,.18,.91),()=>label(c,i?'兩條  Two':'三條  Three',1076,pts.at(-1)[1]+(i?-23:55),22,i?rose:teal))
  }
  alarm(c,750,519,inBand(q),pulse(v))
  pair(c,inBand(q)?'微擾增長':'微擾衰減',inBand(q)?'Growth':'Decay',941,518,inBand(q)?rose:teal,30)
}
function reactor(c,v){
  const t=20*at(v,6,6.98)
  const start=1-at(v,4.35,5.48)
  const [r,s]=evolve(0,t)
  const u=1-.19*start+(v>=6?r:0),b=.9+.21*start+(v>=6?s:0)
  if(v<6){
    for(const [i,n] of [u,b].entries()){
      const x=226+i*223,col=i?blue:teal
      tank(c,x,330,88,(n-.7)/.52,v,col)
      label(c,i?'v':'u',x,160,36,col)
      label(c,n.toFixed(2),x,500,36,col)
    }
    pair(c,'反應平衡','Reaction balance',889,166)
    label(c,'f = 0.1 − u + u²v',880,271,38)
    label(c,'g = 0.9 − u²v',880,344,38)
    const progress=at(v,4,5.4)
    fade(c,progress,()=>{
      line(c,[681,397],[1077,397],slate,2)
      label(c,'f = '+(.1-u+u*u*b).toFixed(2)+'     g = '+(.9-u*u*b).toFixed(2),880,461,30,gold)
      if(start===0)label(c,'(u, v) = (1, 0.9)',880,538,29,teal)
    })
  }else if(v<7){
    for(let j=0;j<3;j++)tank(c,152+j*179,327,59,.5+3.6*r,v,teal)
    label(c,'u = '+u.toFixed(3)+'    v = '+b.toFixed(3),329,497,29)
    pair(c,'均勻偏差','Uniform perturbation',329,159)
    pair(c,'回到平衡','Return to equilibrium',925,124)
    const x=909,y=360
    line(c,[671,y],[1162,y],slate,2)
    line(c,[x,173],[x,558],slate,2)
    label(c,'Δv',x+34,186,24,blue);label(c,'Δu',1184,y,24,teal)
    stop(c,x,y,gold,5)
    const pts=Array.from({length:451},(_,i)=>{
      const [p,q]=evolve(0,i/450*20)
      return [x+p*1570,y-q*1500]
    })
    drawTrace(c,pts,t/20,teal)
  }else{
    const q=1.8
    const z=at(v,7,7.85)
    arrangement(c,344,321,184,[.6,.6,.6],v,true,[.48-.14*z,.48+.28*z,.48-.14*z])
    pair(c,'空間模態','Spatial mode',901,128)
    const x=903,y=353
    line(c,[689,y],[1117,y],slate,2)
    for(const [i,n] of [-1,2,-1].entries()){
      const u=x+(i-1)*155
      line(c,[u,y],[u,y-65*z*n],teal,14)
      dot(c,u,y-65*z*n,11,teal)
      label(c,'ABC'[i],u,484,24)
      label(c,n,u,y-65*z*n-27*Math.sign(n),23,gold)
    }
    if(v<8)label(c,'D = diag(0.1, 1)',x,549,32,blue)
    else label(c,'Lx = qx      q = '+fmt(q),x,549,32,teal)
  }
}
function reaction(c,v){
  if(v<3.61)return hook(c,v)
  if(v<9)return reactor(c,v)
  const d=v<10?1.8*at(v,9,9.8):v<11?1.8+1.7*at(v,10,10.87):v<12?3.5-1.5*at(v,11.35,12):2+3*at(v,12.32,12.7)
  const q=v>=12&&v<12.25?2:Math.round(d*100)/100
  pair(c,'線性模態','Linear mode',300,145)
  label(c,'J − q D',295,219,35,teal)
  path(c,[[121,254],[106,254],[106,380],[121,380]],muted,3)
  path(c,[[469,254],[485,254],[485,380],[469,380]],muted,3)
  for(const [i,row] of [['0.8 − 0.1q','1'],['−1.8','−1 − q']].entries())
    row.forEach((t,j)=>label(c,t,210+j*172,287+i*63,31,i===j?gold:ink))
  label(c,'q = '+q.toFixed(2),293,439,32,teal)
  fade(c,at(v,9.82,10.28),()=>{
    label(c,'tr = −0.2 − 1.1q < 0',293,502,30)
    label(c,'det = 0.1(q − 2)(q − 5)',293,561,29,rose)
  })
  const y=394
  const x=band(c,612,1173,163,474)
  line(c,[612,146],[612,475],slate,2)
  axis(c,612,1173,478)
  line(c,[612,y],[1173,y],slate,1.5)
  label(c,'q',1199,478,24)
  label(c,'det',612,117,24)
  const pts=Array.from({length:151},(_,j)=>[x(j/25),y-197*det(j/25)])
  drawTrace(c,pts,at(v,9,10.5),teal)
  for(const end of [2,5])stop(c,x(end),y,gold)
  line(c,[x(q),y],[x(q),y-197*det(q)],gold,3)
  if(Math.abs(det(q))<1e-8)stop(c,x(q),y,gold,12+2*pulse(v))
  else dot(c,x(q),y-197*det(q),9,det(q)<0?rose:gold)
  label(c,'2 < q < 5',x(3.5),206,32,ink)
  const near=Math.abs(det(q))<1e-8
  pair(c,near?'端點 · 中性':inBand(q)?'一個正增長率':'衰減',near?'Neutral endpoint':inBand(q)?'One positive rate':'Decay',899,560,near?gold:inBand(q)?rose:teal,26)
}


function distribution(c,weights,v){
  const xs=[703,904,1105],head=['AB','BC','CA']
  for(let i=0;i<3;i++){
    const x=xs[i],h=131*weights[i]
    box(c,x-47,460-h,94,h,i===2?gold:teal)
    label(c,head[i],x,489,25)
    num(c,x,428-h,weights[i])
  }
  line(c,[630,461],[1174,461],muted,2)
  label(c,'Σ w = '+fmt(weights.reduce((a,b)=>a+b)),904,553,30,ink)
}
function marks(c,x,z,y,col,b=1){
  for(let i=0;i<z.length;i++){
    const a=x(z[i])
    if(b===1)dot(c,a,y,11,col)
    else box(c,a-9,y-9,18,18,col)
  }
}
function triangleChart(c,res,t=1){
  const {q,s}=res,lo=609,hi=1153
  const x=band(c,lo,hi,161,485)
  label(c,'2 < q < 5',x(3.5),124,27,gold)
  axis(c,lo,hi,485)
  label(c,'q',1183,485,24)
  label(c,'原圖  ·  Original',lo,195,22,muted,'left')
  label(c,'抽樣  ·  Sampled',lo,345,22,muted,'left')
  for(const [i,y] of [253,402].entries()){
    line(c,[lo,y],[hi,y],slate,2)
    stop(c,lo,y,muted,6)
  }
  for(let j=0;j<2;j++){
    const val=mix(q[j],s[j],t)
    line(c,[x(q[j]),253],[x(val),402],slate,2)
    if(t>0)box(c,x(val)-8,394,16,16,rose)
    if(t===1&&Math.abs(s[0]-s[1])>.1)label(c,fmt(val),x(val),443,23,rose)
  }
  dot(c,x(q[0]),253,14,teal,3)
  dot(c,x(q[0]),253,8,teal)
  label(c,fmt(q[0])+' × 2',x(q[0]),294,24,teal)
  if(t>0){
    const active=s.some((x,j)=>inBand(mix(q[j],x,t)))
    alarm(c,747,559,active,frac(t))
    label(c,active?'有失穩  ·  Growth':'無嚴格失穩  ·  No growth',940,559,25,active?rose:teal)
  }
}
function sampling(c,v){
  const tri=triangle(),same=triangle(.6,[2,0,0])
  if(v<8){
    const u=at(v,5,5.92),a=at(v,7,7.45)
    const w=tri.weights.map((weight,j)=>mix(mix(.6,weight,u),same.weights[j],a))
    arrangement(c,304,326,185,w,v)
    label(c,'三角形示例  ·  Triangle',304,122,26)
    label(c,'Σ w = 1.8',305,558,30,gold)
    if(v<1||v>=7){
      pair(c,v<1?'邊的權重':'兩次抽中同一條邊',v<1?'Edge weights':'The same edge twice',899,124)
      distribution(c,w,v)
    }else if(v<2||v>=5){
      triangleChart(c,tri,v<2?0:at(v,5,5.92))
    }else{
      pair(c,'有放回抽樣','Sampling with replacement',904,140)
      const u=at(v,2.1,2.36)
      for(let i=0;i<3;i++){
        const x=724+180*i
        const selected=i===0?u:i===1?at(v,2.58,2.91):0
        dot(c,x,263,43,fog)
        dot(c,x,263,43,i===2?gold:teal,2)
        label(c,['AB','BC','CA'][i],x,263,24)
        label(c,'1 / 3',x,329,22,muted)
        if(selected>0){
          const p=lerp([x,263],[795+218*i,399],selected)
          dot(c,...p,33,teal)
          label(c,['AB','BC'][i],...p,23,bg)
        }
      }
      fade(c,at(v,2.94,3.61),()=>{
        label(c,'w / (k p) = 0.6 / (2 × 1/3)',903,490,32,ink)
        label(c,'= 0.9',903,551,36,teal)
      })
    }
  }else{
    // Two unit-weight triangles joined by one bridge. Leverage scores
    // are 2/3 on a triangle edge and 1 on the bridge, totaling five.
    const a=[[121,247],[121,449],[316,348]],b=[[772,247],[772,449],[577,348]]
    for(const pts of [a,b]){
      for(let j=0;j<3;j++)pipe(c,pts[j],pts[(j+1)%3],.46,v)
    }
    pipe(c,a[2],b[2],1.5,v)
    for(const [i,p] of [...a,...b].entries()){
      dot(c,...p,22,sea);dot(c,...p,21,ink,2)
      label(c,'ABCDEF'[i],...p,23,ink)
    }
    label(c,'等權示例  ·  Unit weights',438,128,26)
    label(c,'R = 1',446,295,29,gold)
    label(c,'R = 2/3',225,506,25,teal)
    const t=frac(v*1.17)
    for(const pts of [[a[0],a[1]],[a[0],a[2],a[1]],[a[2],b[2]]]){
      drawTrace(c,pts,t,pts[0]===a[2]?gold:teal,4)
    }
    if(v<10){
      pair(c,'有效電阻','Effective resistance',1011,187)
      label(c,'p = w R / (n − 1)',1009,286,28)
      fade(c,at(v,8.92,9.37),()=>{
        label(c,'CF    1 / 5',1009,380,31,gold)
        label(c,'AB    2 / 15',1009,452,31,teal)
      })
    }else{
      pair(c,'多次抽樣的期望','Expected Laplacian',1010,203)
      label(c,'E[Ls] = L',1010,326,35,teal)
      fade(c,at(v,10.25,10.97),()=>pair(c,'單次仍可能誤報','A draw can still err',1010,461,rose,24))
    }
  }
}
function energyView(c,v){
  const angle=v<3?.25+v*.87:Math.PI/2*(v-3)
  const a=profile(angle),e=energy(a,[.6,.6,.6]),s=energy(a,[.9,.9,0])
  const points=[[104,361],[320,361],[536,361]]
  label(c,'空間分佈  ·  Profile',320,138,28)
  line(c,[62,361],[579,361],slate,2)
  const tops=points.map(([x,y],i)=>[x,y-a[i]*184])
  for(const [i,p] of points.entries()){
    line(c,p,tops[i],teal,15)
    dot(c,...tops[i],10,ink)
    label(c,'ABC'[i],p[0],557,25)
  }
  for(let j=0;j<2;j++)line(c,tops[j],tops[j+1],rose,4)
  c.save();c.setLineDash([7,8]);line(c,tops[0],tops[2],gold,2);c.restore()
  pair(c,'圖能量','Graph energy',904,154)
  label(c,'Σ w (x − y)²',904,236,36)
  for(const [i,value] of [e,s].entries()){
    const yy=310+68*i
    label(c,i?'Es':'E',698,yy,26,i?rose:teal)
    box(c,745,yy-9,value*119,18,i?rose:teal)
    label(c,value.toFixed(2),1141,yy,23)
  }
  label(c,'Es / E',707,482,23,muted)
  line(c,[793,482],[1128,482],slate,3)
  for(const [i,n] of [.5,1,1.5].entries())label(c,n,793+i*167.5,521,23,muted)
  const x=793+(s/e-.5)*335
  dot(c,x,482,11,gold)
  label(c,(s/e).toFixed(2),x,446,25,gold)
  fade(c,at(v,3.15,3.88),()=>label(c,'ε = 0.5',915,569,29,gold))
}
function certView(c,v){
  let res=triangle(),title=['兩次，兩條邊','Two distinct hits']
  if(v>=8&&v<9)res=triangle(.6-.4*at(v,8,8.64))
  if(v>=9&&v<10){res=triangle(1,[2,2,1]);title=['五次，三條邊','Five hits, three edges']}
  if(v>=10){res=triangle(.6,[2,0,0]);title=['兩次，同一條邊','Two hits, one edge']}
  const {e,bins,cert,q,s}=res
  const x=band(c,113,829,180,485)
  label(c,'2 < q < 5',x(3.5),131,27,gold)
  axis(c,113,829,485)
  label(c,'q',854,485,25)
  const gates=[at(v,6.86,7.35),at(v,5.17,6.29)]
  for(let i=0;i<2;i++){
    const y=269+129*i
    label(c,i+1,74,y,25,muted)
    line(c,[113,y],[829,y],slate,2)
    const z=v<4?0:v<5?at(v,4,4.8):1
    const u=mix(q[i],s[i],z)
    if(v>=4)stop(c,x(q[i]),y-25,teal)
    const p=v<4?s[i]:u
    box(c,x(p)-8,y-8,16,16,rose)
    label(c,fmt(p),x(p),y+36,22,rose)
    if(v<4||!bins[i])continue
    const g=gates[i],a=mix(p,bins[i][0],g),b=mix(p,bins[i][1],g)
    const color=cert==='yes'&&i===1?gold:ink
    fade(c,g,()=>{
      line(c,[x(a),y],[x(b),y],color,5)
      for(const bound of [a,b])line(c,[x(bound),y-10],[x(bound),y+10],color,4)
      box(c,x(p)-8,y-8,16,16,rose)
      if(b-a>1.3){
        if(g===1){
          label(c,fmt(a),x(a)-11,y-54,22,color,'right')
          label(c,fmt(b),x(b)+10,y-54,22,color,'left')
        }
      }
    })
  }
  dot(c,189,564,8,teal);label(c,'原圖  Original',293,564,23)
  box(c,471,556,16,16,rose);label(c,'抽樣  Sampled',592,564,23)
  pair(c,...title,1043,141,ink,25)
  label(c,'ε = '+fmt(e),1043,224,33,gold)
  if(e<1){
    label(c,'s / (1 + ε)',1043,302,29)
    label(c,'≤  q  ≤',1043,343,31,teal)
    label(c,'s / (1 − ε)',1043,385,29)
  }else{
    label(c,'1 − ε = 0',1043,340,32,rose)
  }
  if(v<4||v>=7.4){
    const col=cert==='?'?gold:cert==='yes'?rose:teal
    box(c,872,462,345,95,wine)
    pair(c,v<4?'原圖能判定嗎？':outcome(cert,0),v<4?'What was true before?':outcome(cert,1),1044,506,col,25)
  }
}
function certificate(c,v){
  if(v>=1&&v<4)return energyView(c,v)
  certView(c,v)
}


function network(c,edges,cx,cy,r,fraction=1,angle=0){
  const xy=Array.from({length:24},(_,i)=>{
    const a=tau*i/24-Math.PI/2+angle
    return [cx+r*Math.cos(a),cy+r*Math.sin(a)]
  })
  const maxWeight=Math.max(...edges.map(e=>e[2]))
  const order=edges.filter(e=>e[2]>0).sort((a,b)=>short(a)-short(b))
  function short([i,j]){return Math.min(j-i,i+24-j)}
  for(const [k,[i,j,w]] of order.entries()){
    const u=sat(1+fraction*order.length-k)
    if(u<=0)break
    const col=short([i,j])<=2?teal:'#4D8E91'
    line(c,xy[i],lerp(xy[i],xy[j],u),col,1+w/maxWeight*2)
  }
  for(const p of xy){dot(c,...p,7,bg);dot(c,...p,5.4,ink)}
}
function caseChart(c,params,v=null,lang='both'){
  const local=lang==='en'||lang==='zh',en=lang==='en'
  const d=inspect(params),{graph:g,edges,v:o,s,q,bins,rank:r,e,cert,hit,alarm:a,kept}=d
  const col=cert==='?'?gold:cert==='no'?teal:rose
  const top=Math.max(6,Math.ceil(Math.max(...q,...s)*1.02))
  const left=579,right=1176
  const x=band(c,left,right,178,403,top)
  const tick=top<=8?1:top<=18?2:top<=33?5:10
  axis(c,left,right,403,top,tick)
  label(c,'q',1206,403,23)
  const caption=o.view?'單例 · 抽樣圖  /  Sampled':'單例 · 原圖  /  Original'
  label(c,local?(en?(o.view?'Sampled':'Original'):(o.view?'抽樣圖':'原圖')):caption,250,123,local?38:29,o.view?rose:teal)
  network(c,edges,249,325,148,1,v==null?0:.1*Math.sin(v))
  label(c,(o.view?kept:g.edges.length)+' / '+g.edges.length+(local?(en?' edges':' 條邊'):'   邊 · edges'),250,521,local?33:26)
  label(c,'#'+g.seed+'  ·  '+o.instance%6+'     × '+o.scale.toFixed(2),251,565,local?30:22,muted)
  label(c,(local?(en?(o.method?'Uniform':'ER'):(o.method?'均勻':'有效電阻')):(o.method?'均勻  Uniform':'有效電阻  ER'))+'   ·   k = '+o.draws,866,116,local?36:29)
  for(const [i,data] of [q,s].entries()){
    const y=i?278:205,co=i?rose:teal
    label(c,local?(i?(en?'Sample s':'抽樣 s'):(en?'Source q':'原圖 q')):i?'抽樣 s':'原圖 q',558,y,local?28:22,co,'right')
    line(c,[left,y],[right,y],slate,2)
    for(const z of data){
      if(i)box(c,x(z)-3,y-9,6,18,co)
      else dot(c,x(z),y,5.6,co)
    }
    const px=x(data[r])
    dot(c,px,y,15,bg)
    if(i)box(c,px-9,y-9,18,18,co)
    else dot(c,px,y,10,co)
    dot(c,px,y,15,gold,2)
  }
  const bin=bins[r]
  line(c,[x(q[r]),223],[x(s[r]),260],gold,2)
  label(c,'I '+(r+1),558,350,local?30:24,muted,'right')
  if(bin){
    const l=x(bin[0]),b=Math.min(right,x(bin[1]))
    line(c,[l,350],[b,350],ink,5)
    line(c,[l,340],[l,360],ink,4)
    if(bin[1]>top)path(c,[[b-14,341],[b,350],[b-14,359]],ink,4)
    else line(c,[b,340],[b,360],ink,4)
    dot(c,x(q[r]),350,8,teal)
  }else label(c,'ε ≥ 1',870,350,26,gold)
  label(c,'q = '+q[r].toFixed(3)+'      s = '+s[r].toFixed(3)+'      ε = '+e.toFixed(3),842,477,local?34:27)
  for(const [j,str] of [[0,verdict(hit,0)],[1,verdict(a,0)],[2,outcome(cert,0)]]){
    const x0=589+237*j
    const color=[teal,rose,col][j]
    if(j===2)box(c,x0-121,514,242,75,wine)
    if(local){
      const state=j===2?cert:(j?a:hit)?'yes':'no'
      const short=en?{yes:'Growth',no:'No growth','?':'Undecided'}:{yes:'有失穩',no:'無嚴格失穩','?':'未能判定'}
      label(c,short[state],x0,551,34,color)
    }else pair(c,str,[verdict(hit,1),verdict(a,1),outcome(cert,1)][j],x0,548,color,22)
  }
}
function records(c,v){
  if(v<2){
    for(const [i,g] of graphs.entries()){
      const x=235+i*405
      const z=at(v,i*.16,.53+i*.16),y=at(v,1,1.87)
      network(c,g.edges,x,325,142,(48*z+(g.edges.length-48)*y)/g.edges.length,v*.085)
      label(c,'# '+g.seed,x,125,27,teal)
      label(c,'n = 24',x,514,25)
      fade(c,y,()=>label(c,'m = '+g.edges.length,x,560,23,muted))
    }
  }else if(v<4){
    const by=baseCases(0,110)
    label(c,'3 × 6 × 10 = 180',797,147,36)
    const n=at(v,2.71,3.71),picked=Math.min(17,Math.floor(at(v,2.04,3.9)*18))
    const g=inspect({instance:picked})
    network(c,g.edges,260,315,162,1,v*.1)
    label(c,'#'+g.graph.seed+'  ·  '+picked%6,260,524,27)
    label(c,'ER   ·   k = 110',260,574,23,muted)
    for(let row=0;row<18;row++){
      const y=198+row*20
      if(row%6===2)label(c,'#'+graphs[Math.floor(row/6)].seed,554,y+10,23,muted)
      for(let j=0;j<10;j++){
        const u=j?sat(10*n-j+1):at(v,2+row*.025,2.4+row*.023)
        dot(c,649+j*49,y,6*u,row===picked?gold:[teal,blue,ink][Math.floor(row/6)])
      }
    }
    label(c,'尺度  ·  Scales',865,577,22,muted)
  }else if(v<5){
    caseChart(c,{view:v<4.24?0:1},v)
  }else{
    const k=v<7.2?110:350,showUniform=at(v,5.93,6.4)
    const arr=[group(0,k),group(1,k)]
    label(c,'抽樣次數  ·  Draws    '+k,640,124,32,gold)
    const columns=[['平均保留邊比例','Edges retained'],['判斷不一致','Disagree'],['證書有結論','Conclusive']]
    for(const [j,t] of columns.entries())pair(c,...t,451+j*299,217,ink,25)
    for(const [i,row] of arr.entries())fade(c,i?showUniform:1,()=>{
      const y=323+117*i,col=i?blue:teal
      pair(c,i?'均勻':'有效電阻',i?'Uniform':'ER',173,y-5,col,28)
      for(const [j,z] of [row[2],row[4]/180,row[5]/180].entries()){
        const x=451+j*299
        box(c,x-111,y+30,222,14,slate)
        const a=i?showUniform:at(v,5+j*.14,5.45+j*.17)
        box(c,x-111,y+30,222*z*a,14,col)
        label(c,j?row[j+3]+' / 180':(z*100).toFixed(1)+'%',x,y-10,35,col)
      }
    })
    if(v>=7.2)label(c,'ER  '+arr[0][4]+'  <  '+arr[1][4]+'  Uniform',711,553,27,gold)
    else label(c,'18 × 10',713,553,25,muted)
  }
}
function direction(c,v){
  if(v>=6){
    const a=triangle(1.25)
    arrangement(c,310,325,186,a.weights.map(w=>mix(1.25,w,at(v,6.02,6.96))),v)
    label(c,'三角形示例  ·  Triangle',310,123,26)
    label(c,'原邊權重  ·  w = 1.25',310,560,26,teal)
    triangleChart(c,a,at(v,6.02,6.96))
    return
  }
  const k=v>=5.25?20:110
  const row=group(0,k),events=baseCases(0,k).flatMap(b=>Array.from(b[7]))
  const split=at(v,1.03,1.87),fc=row[6],mc=row[7]
  label(c,'ER   ·   k = '+k,331,122,30)
  let lo=0,hi=0
  for(const [i,z] of events.entries()){
    const x=107+i%18*27,y=209+Math.floor(i/18)*32
    const positive=z==='U'||z==='M',j=positive?hi++:lo++
    const a=90+j%12*42,b=(positive?395:168)+Math.floor(j/12)*23
    const p=lerp([x,y],[a,b],split)
    if(z==='M')box(c,p[0]-9,p[1]-9,18,18,gold)
    else dot(c,...p,z==='F'?8:6.5,z==='F'?rose:positive?blue:slate)
  }
  if(v<1.82){
    pair(c,'全部評估','All evaluations',906,209)
    label(c,'63 / 180',906,316,50,rose)
    label(c,'35%',906,418,53,gold)
  }else{
    pair(c,'原圖無嚴格失穩','Original · no growth',780,204)
    pair(c,'原圖有失穩','Original · growth',780,431)
    label(c,fc+' / 96',1060,229,37,rose)
    label(c,mc+' / 84',1060,451,37,gold)
    label(c,'誤報  ·  False alarm',821,296,24,rose)
    label(c,'漏報  ·  Miss',821,516,24,gold)
    fade(c,at(v,2.87,3.71),()=>label(c,(100*fc/96).toFixed(1)+'%',1060,296,29,rose))
  }
  label(c,'固定紀錄  ·  Recorded cases',340,574,22,muted)
}
function closing(c,v){
  if(v<4){
    const x=i=>160+i*151,y=n=>495-74*n
    const med=[]
    line(c,[105,166],[105,495],slate,2)
    label(c,'ε',108,122,28)
    for(const tick of [0,1,2,3,4]){
      label(c,tick,73,y(tick),22,muted)
      c.save();c.setLineDash([6,9]);line(c,[105,y(tick)],[1156,y(tick)],tick===1?gold:slate,1.5);c.restore()
    }
    for(const [i,k] of budgets.entries()){
      const zs=baseCases(0,k).map(s=>s[4])
      const m=group(0,k)[3]
      med.push([x(i),y(m)])
      label(c,k,x(i),531,24)
      for(const [j,z] of zs.entries()){
        const u=at(v,.077*i+.018*j,.077*i+.018*j+.34)
        dot(c,x(i)+(j%6-2.5)*12,y(z),5*u,teal)
      }
    }
    drawTrace(c,med,at(v,1.23,2.84),rose,4)
    label(c,'ER  ·  每組 18 個樣本  /  18 samples',524,126,24)
    fade(c,at(v,1.2,1.68),()=>label(c,'中位數  ·  Median',1049,127,24,rose))
    label(c,'抽樣次數  ·  Draws',622,574,23,muted)
    if(v>=2){
      for(const j of [3,6]){
        label(c,group(0,budgets[j])[3].toFixed(3),x(j),y(group(0,budgets[j])[3])-69,23,rose)
      }
    }
    if(v>=3){
      box(c,678,176,506,109,wine)
      pair(c,'700 次 · 94 / 180 未能判定','99.94% kept · 94 inconclusive',931,226,ink,26)
    }
  }else if(v<6){
    const n=summary.reduce((total,row)=>total+row[5],0)
    const k=at(v,4,4.95)
    const total=summary.length*180
    const x=330,y=345,r=162
    dot(c,x,y,r,slate,37)
    c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+tau*n/total*k);c.lineWidth=37;c.lineCap='butt';c.strokeStyle=teal;c.stroke()
    label(c,'193',x,y-23,56,teal)
    label(c,'/ 2,520',x,y+37,33)
    pair(c,'證書有結論','Conclusive',856,189)
    label(c,'193 / 193',1124,189,30,teal)
    fade(c,at(v,4.85,5.37),()=>{
      label(c,'符合原圖   ·   Agree with original',955,261,23,teal)
      pair(c,'未能判定','Inconclusive',856,393)
      label(c,'2,327',1122,395,37,gold)
      rectNote(c,905,509,'只限這批評估','This fixed audit only')
    })
  }else{
    const g=inspect({draws:700,scale:.2,view:0})
    network(c,g.edges,300,332,179,1,v*.088)
    if(v<8){
      label(c,'原圖  ·  Original',300,121,27,teal)
      for(const [i,z] of g.q.entries()){
        const y=476-83*z,x=633+i*23
        const t=at(v,6+i*.028,6.37+i*.028)
        line(c,[x,476],[x,mix(476,y,t)],teal,5)
        dot(c,x,mix(476,y,t),5,ink)
      }
      pair(c,'完整特徵分解','Full eigendecomposition',878,142,ink,27)
      label(c,'沒有計時優勢證據  ·  No speedup shown',869,551,23,gold)
    }else if(v<9){
      pair(c,'線性增長','Linear growth',883,195,teal,30)
      drawTrace(c,Array.from({length:90},(_,j)=>[665+j*5,430-24*Math.exp(.022*j)]),at(v,8,8.88),rose,4)
      label(c,'最終圖樣？  ·  Final pattern?',877,517,28,gold)
    }else{
      const list=[['保留多少邊？','Edges kept?'],['改變多少判斷？','Verdicts changed?'],['多少結論有保證？','Conclusive certificates?']]
      list.forEach(([zh,en],i)=>fade(c,at(v,9+.24*i,9.3+.24*i),()=>{
        dot(c,676,195+143*i,23,wine)
        label(c,i+1,676,195+143*i,24)
        pair(c,zh,en,935,195+143*i,[teal,rose,gold][i],30)
      }))
    }
  }
}
function rectNote(c,x,y,a,b){box(c,x-227,y-41,454,82,wine);pair(c,a,b,x,y)}
const chapters=[reaction,sampling,certificate,records,direction,closing]
export function draw(c,s){
  c.save();c.lineCap='round';c.lineJoin='round'
  if(s.params)caseChart(c,s.params,null,s.lang)
  else chapters[s.chapter](c,s.cue+s.u)
  c.restore()
}
