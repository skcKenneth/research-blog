/** Synthetic pipe network. Node 0 is the fixed reservoir, map[r-1][j-1] is the response at r to leak j.
 * The planar angle diagram preserves the exact inner product of the two displayed vectors.
 */
import {edges,map,layouts,order,metrics} from './data.mjs'
const {PI,cos,sin,abs,hypot,min,max,sqrt}=Math
const white='#FFF3E7',dim='#C8C0CC',blue='#7FD1EC',rose='#FF88A4',mint='#72DEBB',
      gold='#FFD27A',paper='#392D3B',wine='#7A1E3A',matte='#17141C',line='#655563'
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const mix=(a,b,p)=>a+(b-a)*p
function move(q,a,b){const x=clamp((q-a)/(b-a));return x*x*(3-2*x)}
const f=(n,d=3)=>n.toFixed(d),pct=n=>f(n*100,1)+'%'
const names=[['隨機','Random'],['按度數','Degree'],['完整讀數選址','Nominal'],['考慮缺失選址','Dropout-aware']]
const colors=[dim,blue,rose,mint]
const seq=n=>Array.from({length:n},(_,i)=>i)
export const defaults={method:2,drop:6,a:25,b:30,cut:5}
const cache=new Map()
function unit(v){const L=hypot(...v);return v.map(x=>x/L)}
function distance(a,b){return hypot(...a.map((x,i)=>x-b[i]))}
const signature=(method,zone,drop,fade=1)=>layouts[method].map((n,i)=>map[n-1][zone-1]*(i+1===drop?1-fade:1))
export function profile(method,drop){
  if(!Number.isInteger(method)||method<0||method>3||!Number.isInteger(drop)||drop<0||drop>7)throw Error('Unknown design')
  if(cache.has(method*8+drop))return cache.get(method*8+drop)
  const vectors=seq(35).map(i=>unit(signature(method,i+1,drop)))
  const pairs=[]
  for(let i=0;i<35;i++)for(let j=i+1;j<35;j++)pairs.push({a:i+1,b:j+1,d:distance(vectors[i],vectors[j])})
  pairs.sort((u,v)=>u.d-v.d)
  const index=.05*(pairs.length-1),lo=Math.floor(index)
  const score=mix(pairs[lo].d,pairs[lo+1].d,index-lo)
  const p={method,drop,lost:drop?layouts[method][drop-1]:null,vectors,pairs,score}
  cache.set(method*8+drop,p)
  return p
}
export function subsetScore(method){
  const scores=seq(7).map(i=>profile(method,i+1).score)
  return {scores,score:min(...scores),lost:layouts[method][scores.indexOf(min(...scores))]}
}
export function summary(p){
  const {method,drop,a,b,cut}=p
  if(![a,b].every(i=>Number.isInteger(i)&&i>=1&&i<=35)||a===b||!(cut>=1&&cut<=20))throw Error('Unknown comparison')
  const x=profile(method,drop),gap=y=>distance(y.vectors[a-1],y.vectors[b-1])
  const base=profile(method,0)
  const count=y=>y.pairs.filter(u=>u.d<cut/100).length
  return {d:gap(x),original:gap(base),lost:x.lost,close:count(x),before:count(base),q:x.score,nearest:x.pairs[0]}
}
export function benchmark(method,noise=8,prob=40){
  const row=metrics.find(v=>v[0]===method&&v[1]===noise&&v[2]===prob)
  if(!row)throw Error('Unknown experiment')
  const [,,,top1,l,u,top3,worst]=row
  return {top1,l,u,top3,worst,hits:Math.round(top1*1225),shortlist:Math.round(top3*1225),minimum:Math.round(worst*35)}
}
export function projection(y,h){
  const a=max(0,(y[0]*h[0]+y[1]*h[1])/(h[0]**2+h[1]**2))
  const fit=h.map(v=>a*v)
  return {a,fit,d:distance(fit,y)}
}
export const lab={
  title:['移走一個讀數，哪兩區最接近？','Which zones look alike after one omission?'],
  chapter:0,
  intro:['先切換完整與缺失，再改選址方法。下列位置按感測器編號由小至大排列。距離越小，兩個單位向量越接近。自訂門檻只供探索，不是定位錯誤率。',
    'Toggle a reading, then change the layout. Slots are ordered by sensor ID. Smaller distances mean more similar unit vectors. The adjustable cutoff explores geometry, not error rates.'],
  controls:[
    {key:'method',label:['選址方法','Layout'],options:names.map((n,i)=>[i,...n])},
    {key:'drop',label:['暫停讀數','Omitted reading'],options:[[0,'全部保留','Keep all'],...seq(7).map(i=>[i+1,'第 '+(i+1)+' 個','Slot '+(i+1)])]},
    {key:'a',label:['藍色候選區','Blue zone'],min:1,max:35,step:1},
    {key:'b',label:['金色候選區','Gold zone'],min:1,max:35,step:1},
    {key:'cut',label:['接近門檻','Closeness cutoff'],min:1,max:20,step:1}
  ].map(x=>({...x,value:defaults[x.key]})),
  normalize(p,key){if(p.a===p.b)p[key==='b'?'a':'b']=1+(p.a%35)},
  format(key,val){return key==='cut'?f(val/100,2):String(val)},
  readout(p){
    const r=summary(p),los=r.lost,near=r.nearest
    const diff=f(r.original,4)+' → '+f(r.d,4)
    const counts=r.before+' → '+r.close+' / 595'
    const threshold=f(p.cut/100,2)
    return [(los?'移除感測器 '+los:'全部保留')+'。第 '+p.a+'、'+p.b+' 區的距離 '+diff+'。小於 '+threshold+' 的配對 '+counts+'。最接近為第 '+near.a+'、'+near.b+' 區，距離 '+f(near.d,4)+'。第五百分位 '+f(r.q,4)+'。',
      (los?'Sensor '+los+' omitted':'All sensors active')+'. Zones '+p.a+' and '+p.b+' have distance '+diff+'. Pairs below '+threshold+' change from '+counts+'. Nearest pair '+near.a+' and '+near.b+', distance '+f(near.d,4)+'. Fifth percentile '+f(r.q,4)+'.']
  }
}
function pen(c,lang){
  c.lineJoin='round';c.lineCap='round'
  function txt(t,x,y,size=27,color=white,width=1120,align='center',weight=600){
    t=String(t)
    const font=n=>weight+' '+n+'px "Microsoft JhengHei", Arial, sans-serif'
    c.font=font(size);c.textAlign=align;c.textBaseline='middle';c.fillStyle=color
    if(t.length*size>width){
      const w=c.measureText(t).width
      if(w>width)c.font=font(size*width/w)
    }
    c.fillText(t,x,y)
  }
  function pair(zh,en,x,y,width,col=white,size=27,align='center'){
    if(lang==='both'){
      txt(zh,x,y-15,size,col,width,align)
      txt(en,x,y+16,Math.max(21,size-4),col,width,align,500)
    }else txt(lang==='zh'?zh:en,x,y,size,col,width,align)
  }
  function veil(k,fn){
    if(k<=0)return
    const old=c.globalAlpha;c.globalAlpha*=clamp(k);fn();c.globalAlpha=old
  }
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function poly(pts,col,w=3,dash=false){
    c.beginPath();c.moveTo(...pts[0])
    for(let j=1;j<pts.length;j++)c.lineTo(...pts[j])
    if(w===0){c.fillStyle=col;c.fill();return}
    if(dash)c.setLineDash([10,9])
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
    if(dash)c.setLineDash([])
  }
  const rule=(x,y,u,v,col=line,w=2,dash=false)=>poly([[x,y],[u,v]],col,w,dash)
  function dot(x,y,r,col,stroke=0){
    c.beginPath();c.arc(x,y,r,0,PI*2)
    if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}
    else {c.fillStyle=col;c.fill()}
  }
  function mark(x,y,col=mint,r=8){
    dot(x,y,2.25*r,col+'1E');dot(x,y,r+2,matte)
    poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],col,0)
  }
  function arrow(x,y,u,v,col,w=4){
    const n=hypot(u-x,v-y)
    if(n<1)return
    const s=Math.min(n*.36,14)/n,a=(u-x)*s,b=(v-y)*s
    rule(x,y,u-a*.7,v-b*.7,col,w)
    poly([[u,v],[u-a+b*.48,v-b-a*.48],[u-a-b*.48,v-b+a*.48]],col,0)
  }
  function curve(fn,col,w=4,dash=false,n=144){poly(Array.from({length:n+1},(_,i)=>fn(i/n)),col,w,dash)}
  return {c,txt,pair,veil,box,poly,rule,dot,mark,arrow,curve}
}
function sweep(g,q,at,first,next){
  const p=move(q,at,at+.082)
  if(p===0)return first()
  if(p===1)return next()
  first()
  const {c,box,rule}=g, x=38+p*1204
  c.save();c.beginPath();c.rect(38,88,x-38,512);c.clip();box(38,88,1204,512,matte);next();c.restore()
  rule(x,96,x,586,wine,4)
}



function cross(g,x,y,col=rose,w=10){
  g.rule(x-w,y-w,x+w,y+w,col,4);g.rule(x+w,y-w,x-w,y+w,col,4)
}
function net(g,x,y,s,{sensors=[],a=0,b=0,omit=0,sector=0,light=1,connect=1,grow=1,active=1,pulse=0,common=[]}={}){
  const {txt,rule,box,mark,dot,veil}=g
  const at=i=>[x+(i%6)*s,y+Math.floor(i/6)*s],radius=clamp(s*.193,12,16)
  for(const [j,[u,v,w]] of edges.entries()){
    const [ax,ay]=at(u),[bx,by]=at(v)
    const k=clamp(connect*1.55-.55*j/68)
    if(k>0)rule(ax,ay,mix(ax,bx,k),mix(ay,by,k),sector?'#5C6873':'#786677',w*4.6)
  }
  for(let i=0;i<36;i++){
    const [u,v]=at(i)
    const col=i===a?blue:i===b?gold:white
    const rad=radius+((i===a||i===b)?1.2:0)
    if(sector&&i){
      const response=map[i-1][sector-1]
      const z=clamp(light*2.1-1.1*(1-response))
      veil(z*(.28+.72*response),()=>dot(u,v,14+20*response,mint))
    }
    if((i===a||i===b)&&pulse)dot(u,v,rad+4+8*pulse,col+'48')
    const isSensor=sensors.indexOf(i)
    if(isSensor!==-1){
      const k=clamp(grow*7-isSensor)
      veil(k,()=>{
        const on=i===omit?1-active:1
        const r=rad+5.5
        box(u-r,v-r,2*r,2*r,matte)
        veil(on,()=>{box(u-r,v-r,2*r,2*r,common.includes(i)?gold:mint);box(u-r+3,v-r+3,2*r-6,2*r-6,matte)})
        if(i===omit)veil(active,()=>{
          rule(u-r,v+r,u+r,v-r,rose,4)
          dot(u+r,v-r,10,matte)
          cross(g,u+r,v-r,rose,6)
        })
      })
    }
    if(i===0){
      g.poly([[u,v-rad],[u+rad,v],[u,v+rad],[u-rad,v]],white,0);txt('R',u,v,20,matte,30)
    }else{
      dot(u,v,rad,i===a||i===b?col:paper)
      if(i===a||i===b)dot(u,v,rad+3,col,2.2)
      txt(i,u,v,20,i===a||i===b?matte:dim,2*rad)
    }
  }
}
export const filmPair=(robust=false)=>({...defaults,method:robust?3:2})
function comparison(g,p,q=8){
  const {txt,pair,box,rule,dot,mark,veil}=g
  const {a,b,method,drop,cut}=p,layout=layouts[method],r=summary(p)
  const fade=drop?move(q,6.12,7.65):0
  const A=unit(signature(method,a,drop,fade)),B=unit(signature(method,b,drop,fade))
  const gap=distance(A,B)
  const show=move(q,2.3,3.94),showB=move(q,3.98,4.85)
  const pos=j=>659+j*84,Y=v=>454-281*v
  pair(...names[method],292,126,400,white)
  net(g,114,195,68,{a,b,sensors:layout,omit:r.lost,active:fade,grow:move(q,1.81,2.79),pulse:(1-move(q,1.76,2.4))*(.55+.45*sin(q*2*PI))})
  pair('第 '+a+' 區','Zone '+a,748,126,203,blue)
  pair('第 '+b+' 區','Zone '+b,1018,126,203,gold)
  for(const v of [0,.5,1]){
    rule(628,Y(v),1200,Y(v),line,1.5,true)
    txt(f(v,1),586,Y(v),22,dim)
  }
  veil(1-move(q,1.84,2.48),()=>{
    const x=move(q,.12,1.33)
    txt('25',766,248,55,blue)
    txt('30',1056,248,55,gold)
    txt('?',907,248,51,white)
    rule(733,293,733+350*x,293,white,3)
  })
  for(let j=0;j<7;j++){
    const x=pos(j),lost=j+1===drop
    const aa=A[j]*clamp(1.7*show-.7*j/7),bb=B[j]*clamp(1.7*showB-.7*j/7)
    const u=Y(aa),v=Y(bb)
    box(x-25,u,21,Y(0)-u,blue);box(x+4,v,21,Y(0)-v,gold)
    txt(layout[j],x,485,24,lost&&fade>.1?rose:dim)
    if(lost){
      veil(fade,()=>cross(g,x,416,rose,13))
      veil(move(q,4.93,5.65)*(1-move(q,6,6.4)),()=>rule(x+32,u,x+32,v,white,4))
    }
  }
  veil(move(q,4.95,5.54),()=>txt('d = '+f(gap,4),708,556,32,white))
  if(q>7.65||!drop){
    const s=drop?'− '+r.lost:'7 / 7'
    txt(s,505,565,25,drop?rose:mint)
    pair('距離 < '+f(cut/100,2),'Gap < '+f(cut/100,2),941,556,172,dim,23)
    txt(r.close+' / 595',1137,556,24,mint,159)
  }
}
function construction(g,q){
  const {txt,pair,rule,mark,box,dot,veil}=g
  const zone=q<5.75?25:30,layout=layouts[2],on=move(q,6.9,7.8)
  pair('合成水網','Synthetic network',307,126,436,white)
  net(g,109,194,73,{a:q>=3&&zone===25?25:0,b:q>=3&&zone===30?30:0,
    sensors:layout,grow:on,connect:move(q,1.84,2.94),sector:zone,
    light:zone===25?move(q,2.96,5.24):move(q,5.75,6.73)})
  if(q<3){
    txt('36',836,198,75,mint)
    veil(move(q,.84,1.69),()=>{
      txt('1 + 35',843,296,47,white)
      pair('水源與候選區','Reservoir and leak zones',853,372,588,dim)
    })
    veil(move(q,1.92,2.8),()=>pair('68 條加權管道','68 weighted pipes',850,506,588,blue,31))
    return
  }
  pair('靜態反應','Steady response',857,130,610,mint)
  txt('(L + 0.035 I) h = e',849,212,38,white)
  const X=i=>642+83*i,Y=x=>478-198*x
  for(let i=0;i<35;i++){
    const x=590+i*17.6,v=map[i][zone-1]
    const k=zone===25?move(q,3+i*.026,4.6+i*.026):move(q,5.75,6.72)
    const j=layout.indexOf(i+1),z=j<0?0:on
    const b=mix(x,X(j),z),w=9+21*z
    veil(j<0?1-on:1,()=>{box(b-w/2,Y(v*k),w,v*k*198,j<0?line:zone===25?blue:gold)})
    if(j>=0)veil(on,()=>txt(i+1,X(j),506,22,dim))
  }
  rule(572,478,1201,478,dim,2)
  if(q>=7)txt('35 → 7',846,562,27,mint)
  else pair('按最大值歸一','Scaled to the peak',847,552,506,dim,23)
}
function directions(g,q){
  const {txt,pair,rule,arrow,dot,curve,veil}=g
  const p=profile(2,0),dist=distance(p.vectors[24],p.vectors[29])
  const gap=2*Math.asin(dist/2),a=.38,b=a+gap
  const x=145,y=524,r=302
  const at=(t,length=1)=>[x+r*length*cos(t),y-r*length*sin(t)]
  const k=move(q,9.42,10.4)
  const L=mix(.58+.71*move(q,8,8.94),1,k),M=mix(1.38,1,k)
  pair('兩個向量張成的平面','Plane spanned by both vectors',353,129,556,white)
  rule(x,y,627,y,line,2);rule(x,y,x,183,line,2)
  curve(t=>at(t*PI/2),dim,2,true)
  for(const [ang,size,col] of [[a,L,blue],[b,M,gold]]){
    const [u,v]=at(ang,size)
    arrow(x,y,u,v,col,6)
    dot(u,v,7,col)
  }
  veil(k,()=>rule(...at(a),...at(b),white,4))
  pair('第 25 區','Zone 25',838,211,246,blue)
  pair('第 30 區','Zone 30',838,317,246,gold)
  txt(f(L,2),1084,211,36,blue)
  txt(f(M,2),1084,317,36,gold)
  pair('向量長度','Vector lengths',960,129,491,white)
  veil(k,()=>{
    txt('d = '+f(dist,4),951,432,38,mint)
    pair('只比較方向','Compare direction only',944,523,522,dim)
  })
}

function ranking(g,q){
  const {txt,pair,rule,dot,box,mark,veil}=g
  const positions=seq(35).map(i=>[345+230*cos(i*2*PI/35),338+204*sin(i*2*PI/35)])
  const n=q<5?1:1+Math.floor(6*move(q,5,5.94))
  const {pairs,score}=profile(2,n)
  const show=move(q,.77,1.88),zoom=move(q,3.16,4.22)
  const last=594-535*zoom,height=1.15-.81*zoom
  const X=i=>137+513*i/last,Y=d=>472-276*clamp(d/height)
  if(show<1){
    const k=clamp(q*1.4)
    veil(1-show,()=>{
      for(let i=0;i<pairs.length*k;i++){
        const {a,b}=pairs[i]
        rule(...positions[a-1],...positions[b-1],blue+'1C',1)
      }
      for(const pt of positions)dot(...pt,6,mint)
    })
  }
  veil(show,()=>{
    pair('由近至遠','Smallest distances first',332,125,524,white)
    for(const d of (zoom<.77?[0,.2,.4,.6,.8,1]:[0,.1,.2,.3])){
      if(d>height)continue
      rule(X(0),Y(d),X(last),Y(d),line,1);txt(f(d,1),91,Y(d),21,dim)
    }
    const fill=move(q,.94,2.79)
    for(let i=0;i<=last;i++){
      const pair=pairs[i],w=clamp(fill*1.9-.9*i/594)
      const j=(i*359+31)%593
      const px=137+513*j/594,py=Y(pair.d)
      dot(mix(px,X(i),w),py,1.8+1.7*zoom,i<=30?gold:blue)
    }
    txt('1',X(0),502,20,dim);txt(Math.floor(last+1),X(last),502,20,dim)
    veil(move(q,3.88,4.83),()=>{
      rule(X(29.7),185,X(29.7),476,gold,2,true)
      mark(X(29.7),Y(score),gold,9)
      txt('P5 = '+f(score,4),390,556,32,gold)
    })
  })
  if(q<1){
    txt('35 × 34 ÷ 2',936,250,47,white)
    txt('= '+Math.floor(595*move(q,-.14,.89)),937,371,65,gold)
    return
  }
  const {scores,score:worst,lost}=subsetScore(2)
  pair('逐一移除','Omit one at a time',962,126,486,mint)
  for(let j=0;j<7;j++){
    const y=194+46*j,s=scores[j],node=layouts[2][j],selected=q>=6?node===lost:n===j+1
    const col=selected?gold:mint
    txt('− '+node,777,y,23,col,74)
    rule(832,y,1060,y,line,1)
    if(n>j){
      box(832,y-8,s*1660,16,col+'BA')
      txt(f(s,4),1148,y,23,col)
    }
  }
  veil(move(q,6,6.73),()=>txt('min = '+f(worst,4),966,555,30,gold))
}
function greedy(g,q){
  const {txt,pair,veil}=g
  const common=layouts[2].filter(v=>layouts[3].includes(v))
  const step=2*move(q,7,7.98)+5*move(q,8,9.73)
  for(const m of [2,3]){
    const left=124+618*(m-2)
    pair(...names[m],left+174,126,535,colors[m],27)
    net(g,left,193,66,{sensors:order[m],grow:step/7,common:q>=9.76?common:[]})
    if(q<9.74)txt(order[m].slice(0,Math.floor(step)).join('  →  '),left+172,565,23,mint,489)
    else txt('P5 min = '+f(subsetScore(m).score,4),left+172,564,26,colors[m])
  }
  if(q>=9.74)pair('共同位置','Shared',625,279,164,gold,24)
  txt(q>=9.74?'4 / 7':Math.floor(step)+' / 7',625,346,31,gold,163)
}
function fitting(g,q){
  const {txt,pair,rule,arrow,mark,veil,poly}=g
  const y=[.96,.87],ang=.25+.69*move(q,3.99,4.72)
  const h=[cos(ang),sin(ang)],r=projection(y,h),size=1.34*move(q,1.84,2.74)+.32
  const blend=move(q,2.74,3.64),alpha=mix(size,r.a,blend)
  const xy=([a,b])=>[149+285*a,536-285*b]
  const position=xy(h.map(v=>alpha*v)),end=xy(y)
  pair('二維示例','Two-axis example',334,124,493,white)
  rule(149,536,721,536,line,3);rule(149,536,149,167,line,3)
  txt('x',745,541,24,dim);txt('y',118,183,24,dim)
  veil(move(q,.8,1.62),()=>{
    arrow(149,536,...xy(h.map(v=>min(1.93,365/(285*h[1]))*v)),blue,4)
    mark(...position,blue,9)
    rule(...position,...end,gold,3,true)
  })
  mark(...end,rose,12)
  if(q>=3.7){
    const [a,b]=position,v=ang<Math.atan2(y[1],y[0])?1:-1
    const z=min(15,r.d*144),u=cos(ang)*z,w=sin(ang)*z
    poly([[a-u,b+w],[a-u-v*w,b+w-v*u],[a-v*w,b-v*u]],dim,2)
  }
  pair('觀測','Observation',964,138,440,rose)
  pair('擬合幅度','Fitted magnitude',967,227,433,blue)
  txt('α = '+f(alpha,2),972,296,32,blue)
  pair('殘差長度','Residual norm',967,392,447,gold)
  txt(f(hypot(...position.map((v,i)=>v-end[i]))/285,3),965,455,32,gold)
  veil(move(q,2.93,3.87),()=>txt('α* = max(0, y·h / h·h)',964,550,29,white,468))
}
function scenarios(g,q){
  const {txt,pair,rule,dot,box,mark,veil}=g
  if(q<6){
    const z=profile(2,6),y=z.vectors[24],scores=z.vectors.map((h,i)=>{
      const a=max(0,y.reduce((s,v,k)=>s+v*h[k],0))
      return {i:i+1,d:distance(y,h.map(v=>v*a))}
    }).sort((u,v)=>u.d-v.d)
    pair('無雜訊示例','Noise-free example',292,124,445,white)
    pair('最小殘差','Lowest residual',1007,124,434,mint)
    for(let i=0;i<35;i++){
      const {d,i:id}=scores[i],x=mix(100+(id-1)*29,100+i*29,move(q,5.19,5.8))
      const h=d*403
      box(x,474-h,17,h,i?blue:gold)
      dot(x+8.5,474-h,4,i?blue:gold)
    }
    rule(88,481,1148,481,line,2)
    veil(move(q,5.75,5.94),()=>txt('#25    ·    #'+scores[1].i+'    ·    #'+scores[2].i,603,546,30,gold))
    return
  }
  pair('相對雜訊','Relative noise',344,125,526,white)
  pair('缺一項的機率','One missing reading',964,125,467,white)
  for(let j=0;j<5;j++){
    const col=j===2?gold:blue
    const x=128+j*109
    txt([2,5,8,12,16][j]+'%',x,215,25,col)
    for(let k=0;k<3;k++){
      const y=293+k*81
      const selected=k===2&&j===2
      const v=move(q,6+.09*j+.14*k,6.45+.09*j+.14*k)
      dot(x,y,19*v,selected?gold:blue+'6D')
      if(selected)dot(x,y,26,mint,3)
      if(j===4)txt(k*20+'%',663,y,24,dim)
    }
  }
  const frac=.4*move(q,7.36,8.27)
  if(q<9){
    const x=781,w=404
    box(x,258,w,48,mint+'9C')
    box(x,258,w*frac,48,wine)
    txt(pct(frac),862,214,27,rose)
    txt(pct(1-frac),1080,214,27,mint)
    for(let i=0;i<7;i++)for(let j=0;j<2;j++){
      const u=x+i*47,y=372+76*j
      if(i===3&&!j)cross(g,u,y,rose)
      else dot(u,y,10,j?mint:rose)
      if(i===6)txt(j?'7 / 7':'6 / 7',1167,y,23,j?mint:rose)
    }
    txt('0.65 ≤ α ≤ 1.35',383,549,28,white)
  }else{
    for(let i=0;i<1225;i++){
      const u=i%35,v=Math.floor(i/35)
      veil(clamp(35*move(q,9,9.9)-v),()=>dot(836+u*8.5,190+v*8.5,2.5,mint))
    }
    txt('35 × 35 = 1,225',980,550,29,mint)
    pair('四套配置共用抽樣安排','Matched draws across layouts',361,551,563,gold,24)
  }
}
function stress(g,q){
  const {txt,pair,rule,dot,box,mark,veil}=g
  const top3=move(q,7.93,8.83)
  const X=v=>385+783*(v-.5)*2
  pair('雜訊 8% · 缺失 40%','Noise 8% · Omission 40%',213,129,334,gold,25)
  pair(...(q<8?['首選命中','First choice']:['前三名入圍','Top three']),841,126,638,white)
  for(let k=0;k<6;k++){
    const x=X(.5+.1*k)
    rule(x,209,x,507,line,1,true)
    txt((50+k*10)+'%',x,186,22,dim)
  }
  for(const [j,m] of [1,0,2,3].entries()){
    const r=benchmark(m),y=245+75*j,col=colors[m]
    const k=move(q,[.78,1.84,2.96,3.15][j],[1.68,2.72,3.76,3.95][j])
    const value=mix(r.top1,r.top3,top3)
    const x=X(mix(.5,value,k))
    const on=m<2||q<4?1:.85
    veil(on,()=>pair(...names[m],190,y,251,col,25))
    rule(385,y,x,y,col+'65',5)
    veil(k,()=>{
      if(m===3)mark(x,y,col,9)
      else dot(x,y,8,col)
    })
    veil(move(k,.95,1),()=>{
      const right=x>1050
      if(top3===0||top3===1)txt(pct(value),x+(right?-79:80),y-18,26,col,138)
      if(m>=2&&q>=4&&q<6)txt(r.hits+' / 1,225',551,y-18,23,white)
    })
    const ci=move(q,6,6.85)*(1-move(q,7.83,7.98))
    if(m>=2)veil(ci,()=>{
      const left=X(mix(r.top1,r.l,ci)),right=X(mix(r.top1,r.u,ci))
      rule(left,y,right,y,white,3);for(const x of [left,right])rule(x,y-10,x,y+10,white,3)
      txt(pct(r.l)+' – '+pct(r.u),571,y-18,22,white)
    })
  }
  if(q<5)txt('n = 1,225',628,559,28,dim)
  else if(q<6){
    const k=move(q,5,5.68),a=X(benchmark(2).top1),b=X(benchmark(3).top1)
    rule(a,433,mix(a,b,k),433,gold,4)
    veil(k,()=>txt('+36    ·    +2.9 pp',626,555,31,mint))
  }
  else if(q<8)pair('各自的比例區間','Wilson 95% intervals for individual proportions',636,556,1039,gold,25)
  else veil(top3,()=>txt('1,088 → 1,204    /    1,225',636,553,30,mint))
}
function worst(g,q){
  const {txt,pair,rule,dot,box,mark,veil}=g
  pair('每套配置的最低命中數','Fewest hits in a single zone',631,128,953,white)
  for(const m of [2,3]){
    const x=133+(m-2)*608,r=benchmark(m),color=colors[m]
    pair(...names[m],x+188,211,499,color)
    for(let i=0;i<35;i++){
      const u=x+52*(i%7),v=284+43*Math.floor(i/7),p=move(q,.66+(m-2)*.4+i*.018,1.03+(m-2)*.4+i*.018)
      dot(u,v,10,line,2);veil(p,()=>dot(u,v,11,i<r.minimum?color:line))
    }
    veil(move(q,1+(m-2)*.43,1.55+(m-2)*.43),()=>txt(r.minimum+' / 35   ·   '+pct(r.worst),x+170,520,30,color))
  }
  if(q>=1.88)txt('8%   ×   40%',637,565,25,dim)
}
function curves(g,q){
  const {txt,pair,rule,dot,poly,mark,veil}=g
  const ns=[2,5,8,12,16]
  const X=n=>140+(n-2)*47,Y=r=>485-(r-.5)*559
  pair('首選準確率','First-choice accuracy',314,128,426,white)
  pair('缺一項 40%','40% omission',625,129,208,gold,23)
  for(const p of [.5,.6,.7,.8,.9,1]){
    rule(X(2),Y(p),X(16),Y(p),line,1)
    txt(Math.round(100*p)+'%',85,Y(p),20,dim)
  }
  for(const n of ns)txt(n+'%',X(n),518,22,dim)
  pair('相對雜訊','Relative noise',457,567,430,dim,22)
  const u=2*move(q,3,3.92)+move(q,4,4.8)+move(q,5,5.69)
  const at=q>=5?16:q>=4?12:ns[Math.round(u)]
  for(const m of [2,3]){
    const color=colors[m],k=Math.min(Math.floor(u),3),p=u-k
    const pts=ns.map(n=>[X(n),Y(benchmark(m,n).top1)])
    const end=pts[k].map((x,i)=>mix(x,pts[k+1][i],p))
    poly([...pts.slice(0,k+1),end],color,3.6,m===2)
    for(let j=0;j<=u;j++)m===2?dot(...pts[j],6.5,color):mark(...pts[j],color,6.8)
    dot(...end,12,color,2.5)
    const x=1014,y=207+(m-2)*211,r=benchmark(m,at)
    pair(...names[m],x,y,386,color)
    txt(pct(r.top1),x,y+59,34,color)
    if(q>=5.39)pair('最差區  '+pct(r.worst),'Worst zone  '+pct(r.worst),x,y+112,362,dim,22)
  }
  txt(at+'%',1013,125,30,gold)
}
function closing(g,q){
  const {txt,pair,box,mark,rule,dot,veil}=g
  pair('第 25、30 區的方向距離','Directional gap, zones 25 and 30',318,134,514,white)
  pair('移除感測器 30','Sensor 30 omitted',965,134,444,rose)
  const X=k=>334+718*k/.33
  for(const [j,m] of [2,3].entries()){
    const {original,d}=summary(filmPair(m===3)),y=264+134*j
    const col=colors[m],k=move(q,8.05+j*.18,9+j*.17)
    pair(...names[m],171,y,250,col,24)
    rule(X(0),y,X(.33),y,line,2)
    dot(X(original),y,10,col,3)
    const curr=X(mix(original,d,k))
    rule(X(original),y,curr,y,col,4)
    mark(curr,y,col,9)
    txt(f(original,4),X(original),y-48,24,col)
    veil(k,()=>txt(f(d,4),X(d),y-48,25,white))
  }
  veil(move(q,9,9.62),()=>pair('移除一項後，哪兩區最難分？','Which pair is hardest to separate now?',637,534,1008,gold,29))
}
export function draw(c,s){
  const g=pen(c,s.lang),q=s.cue+s.u
  if(s.params)return comparison(g,s.params)
  switch(s.chapter){
    case 0:return comparison(g,filmPair(),q)
    case 1:return sweep(g,q,7.94,()=>construction(g,q),()=>directions(g,q))
    case 2:return sweep(g,q,6.93,()=>ranking(g,q),()=>greedy(g,q))
    case 3:return sweep(g,q,4.96,()=>fitting(g,q),()=>scenarios(g,q))
    case 4:return stress(g,q)
    case 5:if(q<5.8)return sweep(g,q,2.93,()=>worst(g,q),()=>curves(g,q))
      if(q<7.94)return sweep(g,q,5.93,()=>curves(g,q),()=>comparison(g,filmPair(true),6+1.28*(q-6)))
      return sweep(g,q,7.94,()=>comparison(g,filmPair(true)),()=>closing(g,q))
  }
}
