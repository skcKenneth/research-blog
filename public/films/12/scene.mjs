import {data,names,order,sup,sample,choice,inspect,bisected,kinematics,tol,cutoff,lab} from './data-model.mjs'
export {lab}
const lavender='#BCA4FF'
const bg='#17141C',ink='#FFF3E7',muted='#C8C0CC',wine='#7A1E3A',rose='#FF88A4',
      gold='#FFD27A',teal='#60DDCA',slate='#655969',fog='#332B38'
const tau=2*Math.PI
const sat=x=>Math.max(0,Math.min(1,x))
const ease=x=>(x=sat(x),x*x*(3-2*x))
const at=(x,a,b)=>ease((x-a)/(b-a))
const mix=(x,y,t)=>x+(y-x)*t

const fmt=x=>String(+x.toFixed(3))
const frac=x=>x-Math.floor(x)
const pulse=v=>.5-.5*Math.cos(v*tau)
function label(c,t,x,y,s=26,col=ink,align='center',weight=600){
  const math=/[≤≥−∝εξλυπΔδΣ≈↦²³×½≪∞→]/u.test(t)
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
  if(pts.length<2)return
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

const ticks=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
const fmt2=n=>n.toFixed(2),fmt3=n=>n.toFixed(3)
const sweep=(t,x,y,a,b)=>mix(x,y,at(t,a,b))
function dash(c,fn,length=10){c.save();c.setLineDash([length,6]);fn();c.restore()}
function clip(c,x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function cross(c,x,y,r=11){
  for(const [col,w] of [[bg,8],[gold,4]])for(const sign of [-1,1])line(c,[x-r,y-sign*r],[x+r,y+sign*r],col,w)
}
function ring(c,x,y,r=11){
  dot(c,x,y,r,bg,8);dot(c,x,y,r,teal,4)
}
function beacon(c,x,y,r,col,phi){
  fade(c,1-frac(phi),()=>dot(c,x,y,r+16*frac(phi),col,3))
  dot(c,x,y,r+2,bg);dot(c,x,y,r,col)
}
function descriptor(c,s,z,e,x,y,col=ink,size=26){
  if(s.lang==='en'||s.lang==='zh')label(c,s.lang==='en'?e:z,x,y,size+2,col)
  else pair(c,z,e,x,y,col,size)
}
function axes(c,L,T,W,H,x0,x1,y0,y1,xs,ys,xLabel='S',yLabel='y',xf=fmt,yf=fmt){
  const B=T+H,R=L+W,X=s=>L+W*(s-x0)/(x1-x0),Y=y=>B-H*(y-y0)/(y1-y0)
  for(const y of ys){
    line(c,[L,Y(y)],[R,Y(y)],fog,2)
    label(c,yf(y),L-13,Y(y),22,muted,'right')
  }
  for(const x of xs){
    line(c,[X(x),T],[X(x),B],fog,2)
    label(c,xf(x),X(x),B+24,22,muted)
  }
  path(c,[[L,T],[L,B],[R,B]],muted,2)
  if(xLabel)label(c,xLabel,R+24,B+1,28,ink)
  if(yLabel)label(c,yLabel,L,T-28,27,ink)
  const inside=fn=>clip(c,L,T,W,H,fn)
  return {X,Y,B,L,T,W,H,R,x0,x1,y0,y1,inside}
}

const C={ref:gold,pilot:'#C2B8CA',uniform:teal,residual:rose,dwr:lavender}
const {ref,pilot}=data
const TEX=ref.event
const a6='a₆',a7='a₇'
const axisLabel=(c,t,x,y,s=30,color=ink)=>{c.font=s+'px "Cambria Math","STIX Two Math","Microsoft JhengHei",serif';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)}
function style(c,key,fn){
  c.save()
  if(key==='residual')c.setLineDash([13,7])
  if(key==='pilot')c.setLineDash([5,6])
  if(key==='dwr')c.setLineDash([20,6,4,6])
  fn()
  c.restore()
}
function mark(c,key,x,y,r){
  const col=C[key]
  if(key==='uniform')box(c,x-r,y-r,2*r,2*r,col)
  else if(key==='dwr')path(c,[[x,y-r*1.3],[x+r*1.25,y],[x,y+r*1.3],[x-r*1.25,y]],col,0,true)
  else if(key==='residual')path(c,[[x,y-r*1.25],[x+r*1.25,y+r],[x-r*1.25,y+r]],col,0,true)
  else dot(c,x,y,r,col)
}
function name(c,s,k,x,y,big=24){
  descriptor(c,s,...names[k],x,y,C[k],big)
}
const bounds=(L,T,W,H)=>({L,T,W,H,X:x=>L+x*W,Y:y=>T+H-H*y/2.5,B:T+H,R:L+W})
function mesh(c,key,y,L=100,W=1080,z=1){
  line(c,[L,y],[L+W,y],slate,2)
  const pts=data[key].mesh
  for(let i=0;i<pts.length;i++){
    const x=L+W*pts[i]
    const h=z*(i===0||i===pts.length-1?17:12)
    line(c,[x,y-h],[x,y+h],C[key],3)
  }
}
function series(c,g,key,f,weight=4,dots=false,field='u'){
  const p=f.mesh.map((x,i)=>[g.X(x),g.Y(f[field][i])])
  style(c,key,()=>path(c,p,C[key],weight))
  if(dots)for(const [x,y] of p)mark(c,key,x,y,3.8)
}
function strip(c,g,f){
  const y=g.B+16
  for(let i=0;i<f.mesh.length-1;i++){
    const z=(f.u[i]+f.u[i+1])/5
    const x=g.X(f.mesh[i]),w=g.X(f.mesh[i+1])-x
    box(c,x,y,w+.5,20,'rgb('+Math.round(mix(56,255,z))+','+Math.round(mix(18,185,z))+','+Math.round(mix(46,220,z))+')')
  }
}
function wave(c,X,Y,f,col,progress=1,width=4,broken=false){
  const pts=ticks(180,u=>[X(u*progress),Y(f(u*progress))])
  if(broken)dash(c,()=>path(c,pts,col,width))
  else path(c,pts,col,width)
  return pts.at(-1)
}
function graph(c,g,k,end=60,weight=4){
  const rows=data[k].rows
  const a=rows.filter(r=>r[0]>=g.x0&&r[0]<=end&&r[0]<=g.x1).map(r=>[g.X(r[0]),g.Y(r[3])])
  if(end<g.x1&&end>g.x0)a.push([g.X(end),g.Y(sample(k,end).g)])
  g.inside(()=>style(c,k,()=>path(c,a,C[k],weight)))
}
function eventAxes(c,L,T,W,H,lo=42,hi=54){
  const g=axes(c,L,T,W,H,lo,hi,-.68,.2,ticks(4,u=>lo+(hi-lo)*u),[-.6,-.3,0,.15],'t','G')
  fade(c,.41,()=>box(c,g.X(TEX-tol),T,g.X(cutoff)-g.X(TEX-tol),H,wine))
  line(c,[g.L,g.Y(0)],[g.R,g.Y(0)],ink,2)
  dash(c,()=>line(c,[g.X(TEX),g.T],[g.X(TEX),g.B],gold,2))
  return g
}
function modalBars(c,f,x,y,w,max=.86){
  for(const [i,v] of [[0,f.a6],[1,f.a7]]){
    const col=i===0?lavender:rose,b=y+i*78
    axisLabel(c,i===0?a6+'²':a7+'²',x-53,b,34,col)
    box(c,x,b-12,w,24,fog)
    box(c,x,b-12,w*v*v/max,24,col)
    label(c,fmt3(v*v),x+w+68,b,28,col)
  }
}
function splitScene(c,s,key,t,y=Ledge){
  const L=113,W=1050
  const scores=pilot[key],top=Math.max(...scores)
  const picked=bisected(key)
  mesh(c,'pilot',y,L,W)
  for(let i=0;i<24;i++){
    const x=L+(i+.5)*W/24,h=151*scores[i]/top
    const draw=at(t,0,.44),selected=picked.includes(i)
    const show=at(t,.35,.63)
    box(c,x-W/55,y-22-h*draw,W/27,h*draw,selected&&show>.4?C[key]:slate)
    if(selected&&show>0)fade(c,show,()=>{
      const yp=y-28-h+(h+28)*at(t,.60,1)
      line(c,[x,yp-14],[x,yp+14],gold,4)
      mark(c,key,x,yp,6)
    })
  }
}
const Ledge=451
function intro(c,s,t){
  const ts=sweep(t,42,54,0,4.87)
  const g=bounds(102,170,1076,192)
  const f=sample('pilot',ts)
  const X=g.X,Y=g.Y
  const show=at(t,4,4.45)
  if(t<4.45)fade(c,1-show,()=>{
    name(c,s,'pilot',236,120)
    label(c,'t = '+fmt2(ts),621,119,34)
    label(c,'24 + 12 = 36',1001,119,33,gold)
    series(c,g,'pilot',f,3,true)
    strip(c,g,f)
    mesh(c,'pilot',425,g.L,g.W)
    if(t<2){
      const b=t<1?frac(t):.25+.65*at(t,1,2)
      for(let i=0;i<24;i++){
        const x=X((i+.5)/24)
        const z=Math.abs((i+.5)/24-b)
        const h=at(t,0,.9)
        if(i%2===0&&t<1)fade(c,h,()=>line(c,[x,407],[x,445],gold,3))
        if(z<.06)fade(c,1-z/.06,()=>box(c,x-18,174,36,249,wine))
      }
      const i=Math.min(23,Math.max(1,Math.round(b*24)))
      const x=X(i/24),y=Y(f.u[i])
      beacon(c,x,y,8,gold,t)
      path(c,[[X((i-1)/24),Y(f.u[i-1])],[x,y],[X((i+1)/24),Y(f.u[i+1])]],gold,4)
      descriptor(c,s,t<1?'你會切哪裏？':'斜率的跳變',t<1?'Where would you cut?':'Slope jumps',635,533,gold,31)
    }else if(t<3){
      modalBars(c,f,384,476,531)
    }else{
      for(const [i,k] of ['residual','dwr'].entries()){
        const y=490+i*70
        for(const cell of bisected(k)){
          const x=X((cell+.5)/24)
          fade(c,at(t,3+i*.21,3.56+i*.21),()=>{line(c,[x,y-12],[x,y+12],C[k],3);mark(c,k,x,y,5)})
        }
        label(c,k==='dwr'?'DWR':'R',63,y,22,C[k])
      }
    }
  })
  if(t>=4)fade(c,show,()=>{
    descriptor(c,s,'每張網格都用 36 格','36 elements each',640,129,gold,30)
    for(const [i,k] of sup.entries()){
      const y=231+i*103
      name(c,s,k,153,y,25)
      mesh(c,k,y,279,875)
      const x=279+875*at(t,4.04,5.9)
      beacon(c,x,y,6,C[k],t)
    }
    if(t<5)descriptor(c,s,'哪個最接近？','Closest to the switch?',631,553,ink,27)
    else axisLabel(c,'|Δt| ≤ 1.5',640,542,50,gold)
  })
}


const mode=(k,x)=>Math.cos(k*Math.PI*x)
function modal(c,s,t){
  if(t<2){
    const g=bounds(104,197,1060,285),Y=v=>g.B-v*239
    const bump=at(t,1,1.83)
    const fn=x=>.54-.27*Math.cos(6*Math.PI*x)+bump*.15*Math.exp(-(((x-.66667)/.021)**2))
    descriptor(c,s,'峰數示意','Peak-count example',360,125,ink,27)
    const points=ticks(420,u=>[g.X(u),Y(fn(u))])
    const peaks=points.filter((p,i)=>i&&i<points.length-1&&p[1]<points[i-1][1]&&p[1]<points[i+1][1])
    const p=at(t,0,1)
    line(c,[g.L,g.B],[g.R,g.B],slate,2)
    path(c,points,lavender,5)
    for(const [x,y] of peaks)if(x<=g.X(p))beacon(c,x,y,6,gold,t)
    line(c,[g.X(p),g.T],[g.X(p),g.B],teal,2)
    label(c,'N = '+peaks.filter(([x])=>x<=g.X(p)).length,940,127,43,gold)
    label(c,'0',g.L,511,25);label(c,'1',g.R,511,25)
    axisLabel(c,'ξ',639,535,35)
    return
  }
  if(t<7){
    const f=sample('ref',45)
    const L=127,W=1023,X=x=>L+x*W,Y=y=>205-45*y
    const flip=t>=6?Math.cos(Math.PI*at(t,6,6.72)):1
    const mean=f.u.reduce((a,b,i)=>a+(i===0||i===96?.5:1)*b,0)/96
    const y=x=>{
      const v=x*96,i=Math.min(95,Math.floor(v))
      return (mix(f.u[i],f.u[i+1],v-i)-mean)*flip
    }
    label(c,'t = 45',1015,119,28,gold)
    axisLabel(c,flip<0?'−(u − mean(u))':'u − mean(u)',285,112,30)
    line(c,[L,205],[L+W,205],slate,2)
    wave(c,X,Y,y,ink,1,4)
    if(t<4){
      for(let i=0;i<2;i++){
        const k=i+6,b=350+151*i,z=i?rose:lavender
        const p=at(t,2+i*.51,2.9+i*.7)
        for(let j=0;j<k;j++){
          const x=L+j*W/k
          if(p>j/k)fade(c,.3,()=>box(c,x,b-52,W/k,104,j%2?wine:fog))
        }
        line(c,[L,b],[L+W,b],slate,2)
        const q=wave(c,X,u=>b-47*u,x=>mode(k,x),z,p,4,!!i)
        beacon(c,...q,6,z,t)
        label(c,k,79,b,31,z)
        if(t>=3)for(let j=0;j<k;j++)if((j+.5)/k<p){
          const x=X((j+.5)/k)
          dot(c,x,b,18,bg);label(c,j+1,x,b,24,z)
        }
      }
      axisLabel(c,'cos(kπξ)',619,115,30,lavender)
      return
    }
    const stream=x=>y(x)*mode(6,x)
    const r=at(t,4,5.93)
    const Y1=v=>330-43*v,Y2=v=>484-38*v
    for(const b of [330,484])line(c,[L,b],[L+W,b],slate,2)
    wave(c,X,Y1,x=>mode(6,x),lavender,1,3)
    for(let i=0;i<180*r;i++){
      const v=stream((i+.5)/180)
      box(c,X(i/180),484,W/180+.4,-38*v,v>0?teal:rose)
    }
    line(c,[X(r),143],[X(r),541],gold,2)
    for(const b of [Y(y(r)),Y1(mode(6,r)),Y2(stream(r))])dot(c,X(r),b,6,gold)
    axisLabel(c,'×',75,276,32,lavender)
    axisLabel(c,'=',75,412,30)
    const a=flip*f.a6
    axisLabel(c,a6+' = '+fmt3(a),593,115,32,lavender)
    axisLabel(c,a6+'² = '+fmt3(a*a),836,115,30,gold)
    if(t<6)axisLabel(c,a6+' = 2 ∫ (u − mean(u)) cos(6πξ) dξ',631,568,30)
    else axisLabel(c,'(−a)² = a²',631,567,34)
    return
  }
  const time=sweep(t,42,51,7,9.67),f=sample('ref',time)
  const g=axes(c,123,189,663,315,42,54,-.36,.19,[42,45,48,51,54],[-.3,-.15,0,.15],'t','G')
  line(c,[g.L,g.Y(0)],[g.R,g.Y(0)],ink,2)
  graph(c,g,'ref',time,5)
  dash(c,()=>line(c,[g.X(TEX),g.T],[g.X(TEX),g.B],gold,2))
  beacon(c,g.X(time),g.Y(f.g),7,gold,t)
  axisLabel(c,'G = '+a7+'² − '+a6+'²',452,120,40)
  label(c,'t = '+fmt2(time),1026,125,35,gold)
  modalBars(c,f,932,234,172,.62)
  label(c,'G = '+fmt3(f.g),1039,404,33)
  descriptor(c,s,f.g<0?'模式六領先':'模式七領先',f.g<0?'Mode 6 leads':'Mode 7 leads',1037,494,f.g<0?lavender:rose)
  axisLabel(c,'t ≥ 10       G = 0       dG/dt > 0',462,572,30)
}
function growing(c,s,t){
  if(t<5){
    const time=sweep(t,11,60,0,4.94)
    const {L,scale,relative}=kinematics(time),p=at(t,3,3.92)
    const f=sample('ref',time)
    const g=bounds(101,175,mix(L*415,1075,p),223)
    label(c,'t = '+fmt2(time),174,119,30)
    label(c,'L(t) = '+fmt3(L),635,120,32,gold)
    label(c,'u',988,120,29,lavender);label(c,'v',1118,120,29,teal)
    line(c,[934,120],[958,120],lavender,4)
    dash(c,()=>line(c,[1057,120],[1090,120],teal,4))
    path(c,f.u.map((y,i)=>[g.X(i/96),g.Y(y)]),lavender,4)
    dash(c,()=>path(c,f.v.map((y,i)=>[g.X(i/96),g.Y(y)]),teal,3))
    line(c,[g.L,g.B],[g.R,g.B],muted,2)
    for(let i=0;i<=10;i++){
      const x=g.X(i/10)
      line(c,[x,g.B-9],[x,g.B+8],i===4?gold:muted,3)
    }
    for(const x of [g.L,g.R]){
      line(c,[x,g.T],[x,g.B],muted,3)
      if(t>=1&&t<2)for(let i=0;i<5;i++)dot(c,x+(x===g.L?1:-1)*pulse(t+i*.2)*18,199+i*40,4,teal)
    }
    strip(c,g,f)
    const x=g.X(.4)
    if(t>1.7){
      line(c,[x,g.T],[x,g.B+40],gold,2);beacon(c,x,g.B,7,gold,t)
      axisLabel(c,'ξ = 0.4',x,470,29,gold)
    }
    if(t<2)descriptor(c,s,t<1?'合成模型':'兩端零通量',t<1?'Synthetic model':'No flux at either end',626,534,ink,27)
    else if(t<3)axisLabel(c,'x = L(t) ξ = '+fmt3(.4*L),648,551,36,gold)
    else{
      axisLabel(c,'1 / L² = '+fmt3(scale),349,551,34,lavender)
      axisLabel(c,'L′ / L = '+relative.toFixed(4),863,551,34,teal)
      if(t>=4)axisLabel(c,'L → 2L      D / L² → D / (4L²)',941,471,27)
    }
    return
  }
  if(t<7){
    const time=sweep(t,40,51,5,7),f=sample('ref',time)
    const g=bounds(110,191,641,292)
    name(c,s,'ref',278,120,26)
    label(c,'t = '+fmt2(time),625,120,31,gold)
    series(c,g,'ref',f,4)
    strip(c,g,f)
    line(c,[g.X(.4),g.T],[g.X(.4),g.B],slate,2)
    modalBars(c,f,908,245,193)
    if(t<6){
      const z=kinematics(time)
      axisLabel(c,'L = '+fmt3(z.L),1016,428,34)
      axisLabel(c,'L′ / L = '+z.relative.toFixed(4),1016,504,30)
    }else{
      for(let i=0;i<2;i++){
        const y=418+99*i
        wave(c,x=>834+x*337,v=>y-29*v,x=>mode(6+i,x),i===0?lavender:rose,1,3)
      }
    }
    descriptor(c,s,t<6?'額外增長':'餘弦譜方法',t<6?'Growth pulse':'Cosine spectral method',425,567,ink,23)
    return
  }
  const z=at(t,7.68,8.73),span=mix(.13,.001,z),mid=(TEX+ref.fine)*.5
  const g=axes(c,109,186,731,311,-span,span,-.085*span,.085*span,[],[],'t','G')
  line(c,[g.L,g.Y(0)],[g.R,g.Y(0)],muted,2)
  for(const [j,x] of [TEX,ref.fine].entries()){
    const col=j?teal:gold
    const m=j?ref.fineSlope:ref.slope
    const pts=[-span,span].map(u=>[g.X(u),g.Y(m*(u+mid-x))])
    const fn=()=>path(c,pts,col,4)
    if(j)dash(c,fn);else fn()
    dot(c,g.X(x-mid),g.Y(0),6,col)
    const yy=218+142*j
    label(c,j?'1024  ·  0.00125':'512  ·  0.0025',1058,yy-35,26,col)
    label(c,x.toFixed(7),1058,yy+19,34,col)
  }
  descriptor(c,s,'局部直線近似','Local linearization',366,120,ink,25)
  descriptor(c,s,'格數與步長','Cells and time step',1057,119,muted,22)
  label(c,(mid-span).toFixed(4),g.L+22,525,22,muted)
  label(c,(mid+span).toFixed(4),g.R-22,525,22,muted)
  const posL=g.X(ref.fine-mid),posR=g.X(TEX-mid)
  for(const x of [posL,posR])line(c,[x,g.Y(0)+12],[x,434],rose,2)
  line(c,[posL,432],[posR,432],rose,4)
  axisLabel(c,'|Δt| = 0.000641',470,571,32,rose)
  if(t>=9){
    axisLabel(c,'dG/dt = 0.0584',1058,468,29,gold)
    axisLabel(c,'> 0.002',1058,534,30,gold)
  }
}


function meshes(c,s,t){
  if(t<5){
    const k=t<3?'uniform':'pilot',v=sweep(t,40,53,0,4.97)
    const f=sample(k,v)
    const g=bounds(112,180,1060,233)
    const pts=f.mesh.map((x,i)=>[g.X(x),g.Y(f.u[i])])
    mesh(c,k,460,g.L,g.W)
    for(const [x,y] of pts)line(c,[x,453],[x,y],fog,2)
    for(const [x,y] of pts)dot(c,x,y,4,C[k])
    path(c,pts.slice(0,1+Math.floor((pts.length-1)*at(t,0,.82))),C[k],4)
    const n=Math.min(pts.length-2,Math.max(1,Math.floor(pts.length*pulse(t*.23))))
    path(c,[pts[n-1],pts[n],pts[n+1]],gold,5)
    beacon(c,...pts[n],7,gold,t)
    name(c,s,k,183,119,25)
    label(c,(f.u.length-1)+'    →    '+f.u.length,636,119,34)
    label(c,'t = '+fmt2(v),1037,120,31)
    if(t<1)descriptor(c,s,'分段直線','Piecewise linear',638,553,ink,26)
    else if(t<3){
      const steps=Math.floor(3000*at(t,1,1.92))
      axisLabel(c,'37 × 2 × '+steps+' = '+(74*steps).toLocaleString('en-US'),414,550,36,gold)
      if(t>=2)descriptor(c,s,'只計正式求解','Production only',936,551,muted,24)
    }else if(t<4)descriptor(c,s,'先用 24 格試算','Start with 24 elements',632,550,ink,26)
    else{
      const h=1/24,du=(f.u[n+1]-2*f.u[n]+f.u[n-1])/h
      descriptor(c,s,'斜率跳變','Slope jump',348,551,gold)
      axisLabel(c,'|Δu′| = '+fmt2(Math.abs(du)),832,551,33,gold)
    }
    return
  }
  if(t>=8){
    descriptor(c,s,'一次選定新節點','One round of cuts',638,118,gold)
    for(const [i,k] of ['pilot','residual','dwr'].entries()){
      const y=217+i*124
      name(c,s,k,153,y)
      mesh(c,k,y,271,909)
      if(i>0){
        const q=bisected(k)
        for(const cell of q){
          const x=271+(cell+.5)*909/24
          const y1=mix(217,y,at(t,8,8.7))
          mark(c,k,x,y1,7)
        }
      }
    }
    const shared=bisected('residual').filter(i=>bisected('dwr').includes(i)).length
    descriptor(c,s,'重疊 '+shared+' 處','Shared cuts · '+shared,622,558,muted,26)
    return
  }
  if(t>=6&&t<7.51){
    const p=at(t,6,6.85),q=at(t,6.83,7.5)
    const b=data.pilot.event
    const pos=mix(mix(42,b,p),0,q)
    const g=axes(c,108,186,715,320,40,55,-.7,.1,[40,45,50,55],[-.6,-.4,-.2,0],'t','G')
    line(c,[g.L,g.Y(0)],[g.R,g.Y(0)],muted,2)
    graph(c,g,'pilot',b,4)
    const display=Math.max(pos,40)
    const x=g.X(display)
    if(pos>=40)beacon(c,x,g.Y(sample('pilot',display).g),7,gold,t)
    if(t>=6.7)fade(c,at(t,6.7,7),()=>{
      const X=g.X(b)
      path(c,[[X,g.Y(0)],[X,292],[x,292]],lavender,4)
      path(c,[[x,292],[x+15,284],[x+15,300]],lavender,0,true)
      beacon(c,X,g.Y(0),6,gold,t)
      descriptor(c,s,'倒推方向示意','Backward direction',478,569,lavender,24)
    })
    name(c,s,'pilot',467,119,25)
    label(c,'t* = '+b.toFixed(4),1032,213,32,gold)
    descriptor(c,s,t<7?'終端敏感度':'伴隨權重',t<7?'Terminal sensitivity':'Adjoint weights',1034,340,lavender)
    axisLabel(c,t<7?'−Gᵤ / G′':'t* → 0',1037,440,38,lavender)
    return
  }
  const k=t<6?'residual':'dwr',q=t<6?t-5:2*(t-7.5)
  name(c,s,k,259,123,26)
  descriptor(c,s,'每格指標，按最大值縮放','Scores scaled to their maximum',771,123,ink,25)
  splitScene(c,s,k,q)
  axisLabel(c,'24 + 12 = 36',637,544,35,gold)
}
function experiment(c,s,params){
  const r=choice(params)
  const {key,t,x,ref:f,trial:j,pilot:q,event,gap}=r
  const g=axes(c,108,190,540,265,0,1,0,2.5,[0,.5,1],[0,1,2],'ξ','u')
  const h=eventAxes(c,782,190,389,265)
  series(c,g,'ref',f.frame,4)
  if(params.coarse)series(c,g,'pilot',q.frame,2.8)
  series(c,g,key,j.frame,3.4,true)
  const xa=j.frame.mesh[j.i],xb=j.frame.mesh[j.i+1]
  fade(c,.34,()=>box(c,g.X(xa),g.T,g.X(xb)-g.X(xa),g.H,wine))
  line(c,[g.X(x),g.T],[g.X(x),g.B],ink,2)
  for(const [k,v] of [['ref',f],[key,j]])mark(c,k,g.X(x),g.Y(v.value),7)
  mesh(c,key,520,g.L,g.W,.76)
  if(params.coarse){
    mesh(c,'pilot',554,g.L,g.W,.67)
    label(c,'24',65,552,22,C.pilot)
  }
  label(c,'36',65,518,22,C[key])
  for(const k of params.coarse?['pilot','ref',key]:['ref',key]){
    graph(c,h,k,60,3.5)
    mark(c,k,h.X(data[k].event),h.Y(0),6)
  }
  line(c,[h.X(t),h.T],[h.X(t),h.B],ink,2)
  for(const [k,v] of [['ref',f],[key,j]])mark(c,k,h.X(t),h.Y(v.frame.g),7)
  if(params.coarse)mark(c,'pilot',h.X(t),h.Y(q.frame.g),6)
  name(c,s,'ref',205,118)
  name(c,s,key,412,118)
  if(params.coarse)name(c,s,'pilot',580,118)
  label(c,'t = '+fmt2(t),952,119,35,gold)
  axisLabel(c,'t* = '+event.toFixed(4),884,538,29,C[key])
  axisLabel(c,'Δt = +'+gap.toFixed(3),1111,538,28,rose)
}
function ranking(c,s,t){
  const mixRank=at(t,7.25,7.96)
  const scores=order.map(k=>({key:k,err:data[k].event-TEX,field:data[k].field}))
  descriptor(c,s,'事件時間誤差','Time error',382,120,gold,26)
  descriptor(c,s,'終態相對誤差','Final-field error',960,120,ink,25)
  const lengths=[362,332],left=[228,817]
  const x=left[0]+tol/5*lengths[0]
  box(c,left[0],183,x-left[0],319,'#35202E')
  dash(c,()=>line(c,[x,180],[x,518],gold,3))
  label(c,'1.5',x,554,27,gold)
  for(const [i,{key:k,err,field}] of scores.entries()){
    const b=231+111*i,q=231+111*sup.indexOf(k),r=mix(b,q,mixRank)
    const p=at(t,6,6.65),z=at(t,7,7.64)
    name(c,s,k,127,b,23)
    const x1=left[0]+err/5*lengths[0]*p,x2=left[1]+field/.18*lengths[1]*z
    line(c,[left[0],b],[x1,b],C[k],8)
    mark(c,k,x1,b,8)
    label(c,err.toFixed(4),x1+69,b,25,C[k])
    fade(c,z,()=>{
      path(c,[[688,b],[798,r]],C[k],3)
      mark(c,k,798,r,7)
      line(c,[left[1],r],[x2,r],C[k],8)
      fade(c,i===0?1:at(mixRank,.65,.99),()=>label(c,field.toFixed(4),x2+64,r,25,C[k]))
    })
  }
  if(t<7)descriptor(c,s,'全部超出上限','All exceed 1.5',956,331,rose,28)
  else label(c,'t = 60',951,553,29,muted)
}
function race(c,s,t){
  if(t<.88){experiment(c,s,{scheme:0,mark:sweep(t,.14,.4,0,.88),time:sweep(t,42,TEX,0,.88),coarse:1});return}
  if(t>=6){ranking(c,s,t);return}
  const seq=[42,TEX,TEX,cutoff,data.uniform.event,data.dwr.event,data.residual.event]
  const i=Math.floor(t)
  const time=sweep(t,seq[i],seq[i+1],i+.02,i+.73)
  const g=eventAxes(c,128,186,693,328)
  const X=g.X(time)
  for(const [j,k] of ['ref',...order].entries()){
    const y=200+106*j,d=data[k],when=d.event
    const f=sample(k,time),on=time>=when-1e-8
    fade(c,.24,()=>graph(c,g,k,60,3))
    graph(c,g,k,time,4)
    mark(c,k,X,g.Y(f.g),7)
    if(on)mark(c,k,g.X(when),g.Y(0),8)
    name(c,s,k,933,y,23)
    const number=on?when.toFixed(4):'…'
    label(c,number,1114,y-12,27,on?C[k]:muted)
    label(c,on?(j?'+'+(when-TEX).toFixed(4):'0.0000'):'G < 0',1114,y+22,23,j&&on?rose:muted)
  }
  line(c,[X,g.T],[X,g.B],ink,2)
  if(t>1.9)dash(c,()=>line(c,[g.X(cutoff),g.T],[g.X(cutoff),g.B],rose,3))
  if(t>1&&t<2)beacon(c,g.X(TEX),g.Y(0),7,gold,t)
  if(t>2)beacon(c,g.X(cutoff),g.Y(0),5,rose,t)
  label(c,'t = '+time.toFixed(4),335,120,33,gold)
  axisLabel(c,'|Δt| ≤ 1.5',691,119,32,rose)
  axisLabel(c,'t*       Δt',1112,113,28)
  axisLabel(c,'G = '+a7+'² − '+a6+'²',468,575,28)
}


function adjoint(c,s,t){
  if(t<4){
    const g=axes(c,157,196,649,306,-.15,.15,-.012,.012,[-.15,0,.15],[-.01,0,.01],'','')
    const m=mix(ref.slope,.024,at(t,3.03,3.92))
    const delta=.0026*at(t,1,2.11),dt=-delta/m
    const P=x=>[g.X(x),g.Y(m*x)],Q=x=>[g.X(x),g.Y(m*x+delta)]
    line(c,[g.L,g.Y(0)],[g.R,g.Y(0)],muted,2)
    line(c,P(-.15),P(.15),gold,4)
    if(t<1){
      const a=sweep(t,-.14,.14,0,1)
      beacon(c,...P(a),7,gold,t)
    }else{
      dash(c,()=>line(c,Q(-.15),Q(.15),rose,4))
      path(c,[Q(0),P(0),Q(dt)],teal,4)
      beacon(c,...Q(dt),7,rose,t)
      dot(c,...P(0),6,gold)
    }
    axisLabel(c,'G',117,184,28)
    axisLabel(c,'t − t*',484,570,30)
    descriptor(c,s,'局部直線示意','Local linear example',465,117,ink,25)
    axisLabel(c,'δt ≈ −δG / G′',1029,186,38,ink)
    axisLabel(c,'δG = +'+delta.toFixed(4),1029,283,31,teal)
    axisLabel(c,'G′ = '+m.toFixed(4),1029,364,31,gold)
    axisLabel(c,'δt ≈ '+dt.toFixed(4),1029,466,36,rose)
    return
  }
  if(t<6){
    // The axis magnifies the difference between reported derivatives.
    const z=data.sensitivity,delta=z.finite_difference_derivative-z.analytic_derivative
    const X=v=>154+(v-2.77896592)/.00000006*942
    const x1=X(z.analytic_derivative),x2=X(z.finite_difference_derivative)
    axisLabel(c,'(δa₆, δa₇) = ε (0.37, −0.23)',620,129,35)
    const y=344
    line(c,[126,y],[1143,y],slate,4)
    for(let i=0;i<7;i++){
      const x=154+157*i
      line(c,[x,y-11],[x,y+11],muted,2)
    }
    descriptor(c,s,'解析導數','Derivative',x1,220,gold)
    label(c,z.analytic_derivative.toFixed(8),x1,281,34,gold)
    beacon(c,x1,y,8,gold,t)
    const p=at(t,4.27,5.12)
    fade(c,p,()=>{
      descriptor(c,s,'中央差分','Centred difference',x2,472,teal)
      label(c,z.finite_difference_derivative.toFixed(8),x2,407,34,teal)
      beacon(c,x2,y,8,teal,t+.5)
    })
    const q=at(t,5,5.7)
    line(c,[x1,y],[mix(x1,x2,q),y],rose,4)
    if(t>=5)axisLabel(c,'|Δ| ≈ '+(1e8*delta).toFixed(2)+' × 10⁻⁸',431,532,32,rose)
    else axisLabel(c,'ε = ±0.00001',418,528,30,muted)
    return
  }
  const compare=at(t,6.9,7.65)
  const L=277,W=666,bar=compare*3.5+(1-compare)*10
  descriptor(c,s,'誤差估計','Estimated',332,120,lavender)
  descriptor(c,s,'實際誤差','Actual',647,120,teal)
  if(t>=7)axisLabel(c,'|η / Δt|',1002,119,32,gold)
  const p=at(t,6,6.7)
  for(const [i,k] of order.entries()){
    const d=data[k],y=232+i*119
    const u=mix(d.event-TEX,1,compare),v=mix(Math.abs(d.estimate),d.effectivity,compare)
    name(c,s,k,146,y+9,24)
    line(c,[L,y],[L+W*v/bar*p,y],lavender,12)
    line(c,[L,y+28],[L+W*u/bar*p,y+28],teal,12)
    if(t>=7)label(c,d.effectivity.toFixed(3),1095,y+12,31,gold)
    else label(c,fmt2(Math.abs(d.estimate))+' / '+fmt2(d.event-TEX),1092,y+12,26)
  }
  if(compare>.5){
    const x=L+W/bar
    dash(c,()=>line(c,[x,171],[x,513],gold,3))
    label(c,'1',x,555,28,gold)
  }
}
function verdict(c,s,t){
  if(t<2){
    const time=sweep(t,43,pilot.event,0,1.72)
    const g=eventAxes(c,119,181,672,326,42,54)
    for(const k of ['ref','pilot']){
      graph(c,g,k)
      const v=sample(k,time)
      beacon(c,g.X(time),g.Y(v.g),7,C[k],t)
      dash(c,()=>line(c,[g.X(data[k].event),g.T],[g.X(data[k].event),g.B],C[k],2))
    }
    mesh(c,'pilot',567,g.L,g.W,.84)
    name(c,s,'pilot',1008,176)
    label(c,fmt3(pilot.event),1008,241,36)
    name(c,s,'ref',1008,339)
    label(c,fmt3(TEX),1008,405,36,gold)
    label(c,'t = '+fmt2(time),421,119,31)
    axisLabel(c,'Δt = +'+fmt3(pilot.event-TEX),1009,513,33,rose)
    return
  }
  if(t<4){
    const X=x=>117+(x+30)/90*1044
    const pos=pilot.event+pilot.estimate*at(t,2,2.92)
    descriptor(c,s,'試算的一階修正','First-order correction to the pilot',521,123,ink,27)
    axisLabel(c,'η = '+(pos-pilot.event).toFixed(3),991,124,35,rose)
    const B=345
    box(c,X(0),B-44,X(60)-X(0),88,'#35202E')
    line(c,[X(-30),B],[X(60),B],muted,2)
    for(let k=-30;k<=60;k+=15){
      line(c,[X(k),B-9],[X(k),B+9],muted,2)
      label(c,k,X(k),B+72,24,muted)
    }
    label(c,'t',1200,B,29)
    line(c,[X(pilot.event),207],[X(pilot.event),B],muted,3)
    line(c,[X(TEX),B],[X(TEX),469],gold,3)
    mark(c,'pilot',X(pilot.event),B,8)
    mark(c,'ref',X(TEX),B,8)
    label(c,fmt3(pilot.event),X(pilot.event),179,27)
    label(c,fmt3(TEX),X(TEX),494,28,gold)
    line(c,[X(pilot.event),249],[X(pos),249],rose,5)
    path(c,[[X(pos)-10,249],[X(pos)+10,237],[X(pos)+10,261]],rose,1,true)
    label(c,fmt3(pos),X(pos),296,27,rose)
    if(t>=3)descriptor(c,s,'修正後超出模擬範圍','Correction outside the run',536,534,rose,27)
    return
  }
  if(t<6){
    descriptor(c,s,'下一步建議','Proposed checks',642,124,gold,26)
    const r=at(t,4,4.92),w=at(t,5,5.87)
    const X=x=>267+x*815
    for(let i=0;i<=8;i++){
      const y=222+34*i
      line(c,[X(0),y],[X(1),y],slate,2)
      if(i<8)fade(c,w,()=>line(c,[X(0),y+17],[X(1),y+17],rose,2))
    }
    for(let i=0;i<=8;i++){
      const x=X(i/8)
      line(c,[x,222],[x,494],muted,2)
      if(i<8)fade(c,r,()=>line(c,[X((i+.5)/8),222],[X((i+.5)/8),494],lavender,3))
    }
    if(t<5){
      const x=X(r)
      line(c,[x,222],[x,494],lavender,4)
      beacon(c,x,358,7,gold,t)
    }else{
      const y=494-272*w
      line(c,[267,y],[1082,y],rose,4)
      beacon(c,X(.5),y,7,gold,t)
    }
    descriptor(c,s,'時間','Time',148,353,rose)
    descriptor(c,s,'空間','Space',683,555,lavender)
    return
  }
  const p=at(t,6.02,7.91),d=TEX+5*p
  const g=eventAxes(c,129,201,718,306)
  for(const k of ['ref',...order]){
    graph(c,g,k,60,3)
    const x=g.X(data[k].event)
    mark(c,k,x,g.Y(0),8)
    if(d>=data[k].event){
      mark(c,k,g.X(d),g.Y(sample(k,d).g),7)
    }
  }
  line(c,[g.X(d),g.T],[g.X(d),g.B],ink,2)
  label(c,'REFRAME',494,119,37,rose)
  for(const [i,k] of order.entries()){
    const y=205+i*111
    name(c,s,k,968,y,24)
    label(c,'+'+fmt2(data[k].event-TEX),1129,y,30,C[k])
  }
  axisLabel(c,'|Δt| ≤ 1.5',1047,538,33,gold)
  descriptor(c,s,'通過數目','Passed',311,569,muted,23)
  label(c,'0 / 3',523,566,34,rose)
}
const chapters=[intro,modal,growing,meshes,race,adjoint,verdict]
export function draw(c,s){
  c.lineJoin='round';c.lineCap='round'
  if(s.params)experiment(c,s,s.params)
  else chapters[s.chapter](c,s,s.cue+s.u)
}
