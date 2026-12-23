/** Solar forecasts. State and display are fully determined by the selected cues or lab controls.
 * Dataset order fixed in extract.py. Published estimates and arithmetic examples stay separate.
 */
import {cells,stations,thresholds,capacities} from './data.mjs'
const {PI,sin,cos,abs,hypot}=Math
const white='#FFF3E7',dim='#C8C0CC',A='#7FD1EC',B='#FF88A4',probe='#72DEBB',
      gold='#FFD27A',paper='#392D3B',wine='#7A1E3A',matte='#17141C',line='#655563'
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const mix=(a,b,p)=>a+(b-a)*p
function move(q,a,b){const x=clamp((q-a)/(b-a));return x*x*(3-2*x)}
const f=(n,d=1)=>n.toFixed(d),pct=(v,d=1)=>f(v*100,d)+'%'
const conds=[['完整輸入','Full input'],['移除輻照','No irradiance'],['移除天氣','No weather'],['移除近期功率','No recent power'],['合併移除','Combined outage']]
const methods=['Condition','Descriptor']
const horizon=h=>h===15?0:1
const mean=arr=>arr.reduce((a,v)=>a+v,0)/arr.length
export const defaults={site:2,quarter:1,minutes:15,condition:2,event:1,level:1}
export function summary({site,quarter,minutes,condition,event,level}){
  const si=stations.indexOf(site),hi=horizon(minutes)
  if(si<0||![1,2,3,4].includes(quarter)||![15,60].includes(minutes)
    ||!conds[condition]||![0,1].includes(event)||![0,1,2].includes(level))throw new Error('Unknown group')
  const k=((((si*4+quarter-1)*2+hi)*5+condition)*2+event)*3+level
  const row=cells[k],a=row[0],i=row[1]
  return {site,quarter,minutes,condition,event,level,threshold:thresholds[hi][level],capacity:capacities[si],
    a,i,eligible:i>=80,methods:methods.map((method,j)=>({
      method,k:row[j+2],coverage:row[j+2]/i,service:row[j+2]/a,width:row[j+4],score:row[j+6]
    }))}
}
export function shortfalls(minutes,level=1){
  const sites=stations.map(site=>{
    const valid=[]
    for(let quarter=1;quarter<=4;quarter++)for(let condition=0;condition<5;condition++)for(let event=0;event<2;event++){
      const r=summary({site,quarter,minutes,condition,event,level})
      if(r.eligible)valid.push(r)
    }
    const worst=methods.map((_,j)=>Math.max(0,...valid.map(v=>.9-v.methods[j].coverage)))
    return {site,worst,ramps:valid.filter(v=>v.event).length,improvement:worst[0]-worst[1],
      width:mean(valid.map(v=>v.methods[1].width-v.methods[0].width)),
      score:mean(valid.map(v=>v.methods[1].score-v.methods[0].score))}
  })
  return {sites,ramps:sites.reduce((a,v)=>a+v.ramps,0),improvement:mean(sites.map(v=>v.improvement)),
    width:mean(sites.map(v=>v.width)),score:mean(sites.map(v=>v.score))}
}
export function score(l,u,y){return u-l+20*Math.max(l-y,y-u,0)}
export function isRamp(before,after,capacity,minutes){
  return abs(after-before)+4*Number.EPSILON*capacity>=capacity*thresholds[horizon(minutes)][1]
}
export function expand(l,u,correction,C=1){
  return [Math.max(0,l-Math.max(0,correction)), Math.min(C,u+Math.max(0,correction))]
}
export const lab={
  title:['漏掉了哪幾組？','Which groups fall short?'],
  chapter:4,
  intro:['用研究的預存群組比較兩種方法。先切換急變與非急變，再試較高門檻。寬度除以容量，已發出少於 80 個區間的群組不參加排名。',
         'Compare saved groups from the study. Switch between ramp and non-ramp, then raise the threshold. Width is relative to capacity. Groups with fewer than 80 issued intervals are excluded from rankings.'],
  controls:[
    {key:'site',label:['確認站點','Site'],options:stations.map(i=>[i,'CSGS'+i,'CSGS'+i])},
    {key:'quarter',label:['測試季度','Test quarter'],options:[1,2,3,4].map(i=>[i,'2020 Q'+i,'2020 Q'+i])},
    {key:'minutes',label:['時距','Horizon'],options:[[15,'15 分鐘','15 min'],[60,'60 分鐘','60 min']]},
    {key:'condition',label:['感測條件','Sensor inputs'],options:conds.map((v,i)=>[i,...v])},
    {key:'event',label:['事後事件','Realised event'],options:[[1,'急變','Ramp'],[0,'非急變','Non-ramp']]},
    {key:'level',label:['急變門檻（15／60 分鐘）','Threshold (15 / 60 min)'],
      options:[[0,'7.5% / 15%','7.5% / 15%'],[1,'10% / 20%','10% / 20%'],[2,'15% / 25%','15% / 25%']]}
  ].map(c=>({...c,value:defaults[c.key]})),
  readout(p){
    const r=summary(p)
    const stats=lang=>r.methods.map(m=>m.method+' '+m.k+'/'+r.i+' = '+pct(m.coverage)+
      (lang?' · width ':'，相對寬度 ')+pct(m.width)+(lang?' · score ':'，相對評分 ')+f(m.score,3)).join(lang?'. ':'。')
    const t=pct(r.threshold,r.threshold===.075?1:0),k='A = '+r.a+' · I = '+r.i
    const status=r.eligible?['符合樣本量要求','Eligible for comparison']:['少於 80 個，資料不足，排除於排名外','Fewer than 80, excluded from ranking']
    return ['急變門檻 '+t+'。'+k+'。'+status[0]+'。'+stats(0)+'。已發出及服務覆蓋率相同。區間評分越低越好。',
      'Ramp cutoff '+t+'. '+k+'. '+status[1]+'. '+stats(1)+'. Issued and service coverage coincide. Width and score use capacity units. Lower scores are better.']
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
  function mark(x,y,col=probe,r=8){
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


const examples=(g,zh='算術示例',en='Illustration')=>g.pair(zh,en,1042,130,346,dim,23)
const trajectory=[.14,.23,.32,.35,.39,.50,.58,.64,.63,.62,.66,.26,.30,.49,.43,.38]
function trace(g,q){
  const {txt,pair,rule,dot,mark,curve,poly,veil}=g
  const X=i=>145+i*65,Y=v=>501-385*v
  const val=i=>{const j=Math.min(14,Math.floor(i));return mix(trajectory[j],trajectory[j+1],i-j)}
  const T=4+3*move(q,-.1,.95)+3*move(q,2,2.85)+3*move(q,3,3.93)+2*move(q,4,4.75)
  const pred=i=>.52+.097*cos((i-9)*.51)
  const high=i=>pred(i)+.105,low=i=>pred(i)-.103
  pair('功率佔容量比例','Power as a share of capacity',339,130,540,white)
  examples(g,'示意軌跡','Illustrative trace')
  for(const v of [0,.2,.4,.6,.8]){
    rule(145,Y(v),1120,Y(v),line,1)
    txt(pct(v,0),92,Y(v),22,dim)
  }
  for(let j=0;j<=15;j+=3)txt(j,X(j),537,22,dim)
  const last=7+8*move(q,.92,1.89),fn=k=>mix(7,last,k)
  if(last>7){
    const pts=[]
    for(let k=0;k<=64;k++)pts.push([X(fn(k/64)),Y(high(fn(k/64)))])
    for(let k=64;k>=0;k--)pts.push([X(fn(k/64)),Y(low(fn(k/64)))])
    poly(pts,A+'35',0)
    for(const h of [high,low])curve(k=>[X(fn(k)),Y(h(fn(k)))],A,3)
  }
  const pts=[]
  for(let j=0;j<T;j++)pts.push([X(j),Y(val(j))])
  pts.push([X(T),Y(val(T))]);poly(pts,gold,5)
  for(let j=0;j<T;j++)dot(X(j),Y(val(j)),5,gold)
  rule(X(T),181,X(T),501,white+'66',2,true)
  mark(X(T),Y(val(T)),gold,10)
  if(T>7&&val(T)<low(T)){
    rule(X(T),Y(low(T)),X(T),Y(val(T)),B,5)
    dot(X(T),Y(low(T)),7,B);mark(X(T),Y(val(T)),B,10)
  }
  txt('t',1170,537,27,dim)
  veil(move(q,3.92,4.38),()=>txt('90% ?',641,127,39,gold))
}
function pooled(g,q){
  const {pair,txt,dot,box,rule,mark,veil}=g
  const split=move(q,5.28,6.32)*(1-move(q,7.96,8.71)),ready=move(q,5,5.91)
  const ordinary=180*move(q,5.96,6.8),hard=20*move(q,6.99,7.71)
  pair('二百次預測','Two hundred forecasts',284,128,411)
  examples(g)
  for(let j=0;j<200;j++){
    const a=j<180,r=j%20,i=Math.floor(j/20)
    const x=102+r*34,y=198+i*33+(a?0:split*43)
    const ord=a?(j*73)%180:(j*7)%20
    const hit=ord<(a?171:9),revealed=ord<(a?ordinary:hard)
    veil(clamp(ready*205-j),()=>{
      if(!revealed)dot(x,y,8,line)
      else if(hit)dot(x,y,8,A)
      else mark(x,y,B,9)
    })
  }
  veil(move(q,5.58,6.58),()=>{
    pair('普通組','Ordinary',1010,208,364,A)
    txt('171 / 180 = 95%',1010,266,32,A)
  })
  veil(move(q,7.03,7.69),()=>{
    pair('困難組','Difficult',1010,350,364,B)
    txt('9 / 20 = 45%',1010,409,32,B)
  })
  veil(move(q,7.97,8.64),()=>{
    rule(815,466,1206,466,wine,4);txt('180 / 200 = 90%',1010,523,35,gold)
  })
}
function trays(g,q){
  const {pair,txt,dot,rule,box,veil,mark}=g
  const real=move(q,5.86,6.64),tray=move(q,-.21,.98),issue=move(q,.98,1.88),cover=move(q,2,2.95)
  const slots=[310,690,1071]
  const labels=[['嘗試','Attempts'],['發出','Issued'],['覆蓋','Covered']]
  for(const [j,x] of slots.entries()){
    const col=[white,A,probe][j]
    pair(...labels[j],x,134,295,col)
    rule(x-143,318,x+143,318,col,4);rule(x-143,291,x-143,318,col,3);rule(x+143,291,x+143,318,col,3)
    const s=['A','I','K'][j],n=[tray*10,issue*8,cover*7][j]
    txt(s+(real>.01?'':' = '+Math.floor(n)),x,369,31,col)
  }
  const beads=(x,y,n,k,col)=>{
    for(let i=0;i<n;i++){
      const p=move(k,(i/n)*.63,.37+(i/n)*.63)
      const u=x+(i%5-2)*43,v=y+48*Math.floor(i/5)
      if(p)dot(mix(x-123,u,p),mix(v-24,v,p),11,col)
    }
  }
  veil(1-clamp(real*2),()=>{
    beads(310,219,10,tray,white);beads(690,219,8,issue,A);beads(1071,219,7,cover,probe)
    for(let i=0;i<2;i++)veil(issue,()=>mark(310+(i+1)*43,267,B,10))
    veil(cover,()=>mark(690,267,B,10))
    const first=move(q,3.58,4.26),second=move(q,4.24,4.87)
    veil(first,()=>txt('K / I = 7 / 8 = 87.5%',362,464,32,A))
    veil(second,()=>txt('K / A = 7 / 10 = 70%',903,464,32,gold))
    veil(move(q,4.92,5.69),()=>rule(784,493,1022,493,B,4))
    pair('算術示例','Worked example',640,554,481,dim,22)
  })
  veil(clamp(real*2-1),()=>{
    txt('A = I',313,235,42,gold)
    txt('I = A',690,235,42,gold)
    txt('K ≤ I',1071,235,41,probe)
    txt('K / I = K / A',678,462,39,white)
    pair('四種主要方法，研究記錄','Four main methods in the study',668,553,714,dim)
  })
  for(const j of [0,1]){
    const u=slots[j]+166,v=slots[j+1]-166
    rule(u,246,v,246,line,3)
    mark(mix(u,v,j?cover:issue),246,j?probe:A,7)
  }
}
function eligibility(g,q){
  const {pair,txt,rule,mark,box,dot,veil}=g
  const shift=move(q,8.74,9.41),X=i=>173+i*386
  const labels=[['當前功率','Current power'],['未來目標','Future target'],['納入評估','Evaluated']]
  for(let i=0;i<3;i++){
    pair(...labels[i],X(i)+75,167,344,i===2?gold:white)
    for(let k=0;k<3;k++){
      const x=X(i)+75,y=265+96*k,ok=k===0||i===0&&k===1||i===1&&k===2
      const t=7+.39*i+.4*k
      veil(move(q,t,t+.34),()=>{
        if(i<2)rule(x+60,y,x+326,y,k?line:probe,2,true)
        box(x-54,y-24,108,48,ok?probe+'26':wine+'5c')
        if(ok)dot(x,y,10,probe)
        else{rule(x-10,y-10,x+10,y+10,B,4);rule(x+10,y-10,x-10,y+10,B,4)}
      })
    }
  }
  veil(shift,()=>pair('沒有當前功率，未進入分母','Missing current power is outside the denominator',640,552,918,B))
}

function geography(g,q){
  const {txt,pair,box,rule,mark,veil}=g
  pair('五個確認站點','Five confirmation sites',336,131,520,white)
  pair('同一變化的比例','Same change, different shares',939,131,529,gold)
  const p=move(q,.71,1.89),delta=13*p
  for(let i=0;i<5;i++){
    const y=225+i*65,m=move(q,-.14+i*.12,.38+i*.12),w=4.93*capacities[i]
    txt('CSGS'+stations[i],134,y,25,white)
    box(227,y-14,w*m,28,A+'72')
    box(227,y-14,4.93*delta,28,gold)
    txt(capacities[i]+' MW',953,y,24,A)
    veil(p,()=>txt(pct(delta/capacities[i]),1128,y,25,gold))
  }
  veil(p,()=>txt('ΔP = '+f(delta,1)+' MW',640,559,28,gold))
}
function calendar(g,q){
  const {txt,pair,box,rule,mark,arrow,veil}=g
  const X=i=>82+i*139
  const k=move(q,2,4.79)*4
  for(let i=0;i<8;i++){
    txt((i<4?'2019':'2020')+' Q'+(i%4+1),X(i)+67,132,22,dim,130)
    rule(X(i),167,X(i),449,line,1)
  }
  for(let i=0;i<4;i++){
    const y=188+i*67
    veil(.29+.71*clamp(k-i+.4),()=>{
      box(X(0),y,139*(3+i)-4,37,A+'85')
      box(X(3+i),y,135,37,gold+'bc')
      box(X(4+i),y,135,37,B+'bc')
      const position=X(4+i)+135*clamp(k-i)
      if(k>=i&&k<=i+1)mark(position,y+19,white,8)
    })
  }
  if(q<4){
    const l=[['訓練','Training'],['校準','Calibration'],['測試','Test']]
    for(let i=0;i<3;i++)pair(...l[i],238+i*388,536,335,[A,gold,B][i])
    veil(move(q,2.95,3.44),()=>{
      const x=X(4),y=178
      arrow(x-38,y,x+42,y,B,3)
      rule(x-8,y-14,x+8,y+15,white,3);rule(x-8,y+15,x+8,y-14,white,3)
    })
  }else{
    txt('15 min    ·    60 min',293,535,29,A)
    veil(move(q,5,5.47),()=>txt('5 × 4 × 2 = 40',897,535,37,gold))
  }
}
function ramp(g,q){
  const {txt,pair,rule,box,mark,poly,veil,dot}=g
  const minutes=q<8?15:60,tau=minutes===15?.1:.2
  const start=.50,change=.10*move(q,6,6.83)-.21*move(q,7,7.85)+.33*move(q,8,8.84)
  const after=start+change,arc=move(q,9,9.44)*(1-move(q,9.65,10.45))
  const X=i=>137+117*i,Y=y=>501-403*y
  examples(g,'門檻示例','Cutoff example')
  txt(minutes+' min',187,130,30,white)
  txt('|ΔP| / C ≥ '+pct(tau,0),624,130,30,gold)
  for(let j=0;j<=4;j++)txt(pct(j/4,0),83,Y(j/4),21,dim)
  for(const v of [start-tau,start+tau]){
    rule(137,Y(v),1122,Y(v),gold,2,true)
    txt(pct(v,0),1178,Y(v),22,gold)
  }
  box(137,Y(start+tau),985,806*tau,A+'15')
  poly([.48,.51,.45,.49,.5].map((v,i)=>[X(i),Y(v)]),A,4)
  dot(X(4),Y(start),8,white);rule(X(4),182,X(4),510,dim,2,true)
  txt('t',X(4),538,27,dim);txt('t + h',X(8),538,25,dim)
  veil(1-arc,()=>{
    rule(X(4),Y(start),X(8),Y(after),white,3,true)
    const event=isRamp(start,after,1,minutes)
    mark(X(8),Y(after),event?B:A,11)
    txt(pct(abs(change)),831,545,36,event?B:A)
  })
  veil(arc,()=>txt('?',X(8),Y(after),48,white))
  if(q>=9)pair('事後才知道','Known afterwards',287,550,306,B,24)
  else pair('按容量計算','Share of capacity',287,550,306,dim,24)
}
function calibration(g,q){
  const {txt,pair,rule,box,mark,dot,veil}=g
  const X=u=>104+1072*u
  const lower=.31,upper=.55
  const p=move(q,.28,1.42),a=move(q,1.08,1.76)
  const y=.44-.24*move(q,2.76,3.41)+.49*move(q,3.42,4)
  const change=.16*move(q,4,4.8)
  const [l,u]=expand(lower,upper,change)
  pair('初始區間','Initial interval',279,131,405,A)
  examples(g,'校準示例','Calibration example')
  for(let i=0;i<=20;i++){
    const v=i===0?.25:i===20?.61:.31+.24*(i-1)/18
    const j=(13*i)%21,startx=X(.24+.012*j),starty=220+29*(i%3)
    dot(mix(startx,X(v),p),mix(starty,245,p),5.5,A)
  }
  for(let i=0;i<6;i++){
    rule(X(i*.2),347,X(i*.2),369,line)
    txt(pct(i*.2,0),X(i*.2),398,22,dim)
  }
  rule(X(0),358,X(1),358,dim,3)
  veil(a,()=>{
    box(X(l),288,X(u)-X(l),68,A+'36')
    for(const v of [l,u])rule(X(v),281,X(v),361,A,5)
    for(const v of [lower,upper])rule(X(v),229,X(v),361,A,2,true)
  })
  veil(move(q,1.95,2.51),()=>{
    const m=clamp(y,lower,upper)
    rule(X(m),321,X(y),321,B,6)
    mark(X(y),321,white,9)
    pair('越界距離','Distance outside',276,515,351,B)
    txt('a = '+f(abs(y-m),2),547,515,31,B)
    txt('q = '+f(change,2),960,515,31,A)
  })
}
function scoreModel(g,q){
  const {txt,pair,rule,box,mark,dot,veil}=g
  const cols=[A,probe,gold,B,dim]
  if(q<6.93){
    pair('已知的感測條件','Known sensor condition',334,131,474,white)
    txt('Condition CQR',937,131,30,A)
    for(let i=0;i<5;i++){
      const y=213+78*i,alpha=q<6?move(q,4.86+i*.13,5.37+i*.13):clamp(1.15-abs(2+move(q,6.18,6.74)-i),.52,1)
      veil(alpha,()=>{
        pair(...conds[i],260,y,377,cols[i],24)
        rule(468,y,1067,y,line,2)
        const x=489+539*move(q,5+i*.06,5.7+i*.06)
        mark(x,y,cols[i],9)
        txt('q'+(i+1),1147,y,25,cols[i])
      })
    }
  }else{
    txt('Descriptor CQR',287,130,31,A)
    pair('先擬合，再校正','Fit first, then correct',959,130,506,white)
    for(let i=0;i<15;i++){
      const k=move(q,6.96+.049*i,7.21+.049*i)
      const x=141+(i%5)*72,y=232+73*Math.floor(i/5)
      veil(k,()=>{dot(x,y,20,paper);txt(i+1,x,y,21,A);rule(x+22,y,571,302,A+'28',1.6)})
    }
    mark(578,302,probe,10)
    box(669,255,315,94,A+'88');box(984,255,210,94,gold+'83')
    const at=669+315*move(q,7.98,8.98)+210*move(q,9,9.92)
    rule(669,354,at,354,white,4);mark(at,354,white,8)
    txt('60%',823,300,31,white);txt('40%',1090,300,31,white)
    pair('擬合分數','Fit scores',821,408,257,A,24)
    pair('修正殘差','Residual correction',1092,408,250,gold,23)
    veil(move(q,9,9.79),()=>txt('q = max(0, q(fit) + κ)',642,542,34,white))
  }
}
function counts(g,p,plot=1,prior=null,q=-1){
  const {txt,pair,box,rule,mark,veil,dot}=g
  const r=summary(p), threshold=pct(r.threshold,r.threshold===.075?1:0)
  txt('CSGS'+r.site+'  ·  Q'+r.quarter+'  ·  '+r.minutes+' min',291,125,29,white,464)
  pair(...conds[r.condition],684,129,299,dim,24)
  pair(...(r.event?['急變','Ramp']:['非急變','Non-ramp']),945,129,184,gold,24)
  txt((r.event?'≥ ':'< ')+threshold,1136,129,27,gold)
  const X=v=>314+492*v
  pair('覆蓋率','Coverage',504,218,304,white,25)
  pair('相對寬度','Width / C',930,218,180,white,24)
  pair('相對評分','Score / C',1121,218,180,white,24)
  for(let j=0;j<2;j++){
    const v=r.methods[j],y=319+116*j,col=j?A:B,k=clamp(plot*1.4-j*.4)
    txt(v.method,178,y,27,col,232)
    const val=mix(prior?prior.methods[j].coverage:0,v.coverage,k)
    rule(X(0),y,X(1),y,line,3)
    box(X(0),y-12,X(val)-X(0),24,col+'88')
    if(j)mark(X(val),y,col,9)
    else dot(X(val),y,8,col)
    veil(move(k,.97,1),()=>{
      txt(v.k+' / '+r.i+' = '+pct(v.coverage),529,y+42,25,white,391)
      txt(pct(v.width),930,y,26,white);txt(f(v.score,3),1121,y,26,white)
    })
  }
  for(const v of [.8,.9]){
    rule(X(v),281,X(v),454,v===.9?gold:dim,2,true)
    txt(pct(v,0),X(v),261,20,v===.9?gold:dim)
  }
  txt('A = '+r.a+'    I = '+r.i,283,553,26,dim,419)
  if(q>=4&&q<4.98){
    const step=move(q,4,4.8)
    rule(X(r.methods[0].coverage),414,X(mix(r.methods[0].coverage,r.methods[1].coverage,step)),414,gold,4)
    veil(step,()=>txt('+16     ·     47.0% < 50%',847,553,30,gold))
  }else if(q>=6){
    const step=move(q,6,6.74)
    rule(317,580,317+135*step,580,gold,3)
    veil(step,()=>txt('I = '+r.i+' ≥ 80',847,553,30,gold))
  }else pair(...(r.eligible?['符合樣本量要求','Enough intervals']:['資料不足，排除於比較外','Too few intervals to compare']),827,552,672,r.eligible?probe:B,24)
}
function pairs(g,q){
  const {txt,pair,rule,mark,dot,veil}=g
  const h=q>=9?60:15,v=shortfalls(h),x=z=>331+1170*z
  pair('每站最大欠覆蓋','Worst shortfall per site',297,130,454,white)
  txt(h+' min',627,130,29,gold)
  txt('Condition',871,130,25,B);txt('Descriptor',1095,130,25,A)
  for(const r of [.1,.2,.3,.4,.5,.6,.7]){
    rule(x(r),194,x(r),482,r===.1?gold:line,r===.1?2.8:1.3,true)
    txt(f(r*100,0)+' pp',x(r),177,20,r===.1?gold:dim)
  }
  for(let i=0;i<5;i++){
    const r=v.sites[i],y=223+i*61,z=move(q,h===15?7.1+i*.14:9+i*.056,h===15?7.86+i*.14:9.55+i*.056)
    txt('CSGS'+r.site,166,y,25,white)
    const [u,w]=r.worst
    rule(x(u),y,x(mix(u,w,z)),y,white,3)
    dot(x(u),y,8,B);mark(x(mix(u,w,z)),y,A,9)
  }
  if(q<10){
    pair('五站平均改善','Mean gain across five sites',418,552,507,dim,24)
    veil(move(q,h===15?8.18:9.33,h===15?8.64:9.85),()=>txt(f(v.improvement*100)+' pp',931,551,35,A))
  }else{
    pair('兩個時距都未通過','Neither horizon passes',419,552,525,B)
    txt('0 / 5     ·     0 / 5',944,552,31,white)
  }
}

function widthCost(g,q){
  const {txt,pair,rule,box,mark,dot,veil}=g
  const x=v=>147+978*v,p=move(q,.47,1.47),widen=move(q,4,4.87)
  const l=.4*p,u=1-.4*p+.05*widen,v=.65,k=score(l,u,v)
  pair('以容量為單位','Relative to capacity',290,131,465,white)
  examples(g)
  for(let i=0;i<6;i++){
    const X=x(i/5)
    rule(X,223,X,411,line,1,true)
    txt(f(i/5),X,193,23,dim)
  }
  function row(y,actual,show){
    veil(show,()=>{
      rule(x(0),y,x(1),y,line)
      box(x(l),y-28,x(u)-x(l),56,A+'4e')
      rule(x(l),y-29,x(l),y+29,A,4);rule(x(u),y-29,x(u),y+29,A,4)
      rule(x(u),y,x(Math.max(u,actual)),y,B,6)
      mark(x(actual),y,gold,11)
      txt(f(actual,2),x(actual),y-49,23,gold)
    })
  }
  row(283,v,1)
  row(405,.48,move(q,4.66,5.35))
  if(q<5){
    txt('W = '+f(u-l,2),266,504,29,A)
    veil(move(q,1.76,2.45),()=>txt('d = '+f(Math.max(0,v-u),2),624,504,29,B))
    veil(move(q,2.75,3.55),()=>txt('S = W + 20d = '+f(k,2),976,504,31,gold,463))
  }else{
    txt('1.20 → 0.25',357,503,31,probe);txt('0.20 → 0.25',917,503,31,B)
    pair('漏失變成命中','Miss becomes hit',357,562,391,dim,22)
    pair('本來已命中','Already covered',917,562,391,dim,22)
  }
}
function tradeoff(g,q){
  const {txt,pair,rule,arrow,dot,mark,veil}=g
  pair('平均寬度變化','Change in mean width',375,130,561,A)
  pair('平均評分變化','Change in mean score',933,130,526,probe)
  for(const [i,h] of [15,60].entries()){
    const r=shortfalls(h),y=260+i*151,k=move(q,6+i*.27,6.48+i*.34)
    txt(h+' min',138,y,24,white)
    const bases=[259,1080],vals=[r.width,r.score]
    for(let j=0;j<2;j++){
      const x=bases[j],z=vals[j],v=x+z*(j?5200:8600)*k,col=j?probe:A
      rule(x,y-34,x,y+34,dim,2);arrow(x,y,v,y,col,5)
      mark(v,y,col,9)
      veil(k,()=>txt((z>0?'+':'')+f(z,3),x+(j?-128:128),y+51,27,col))
    }
  }
  txt('Descriptor − Condition',641,555,29,white)
}
function sensitivity(g,q){
  const {txt,pair,box,rule,dot,veil,mark}=g
  const k=move(q,7.44,8.16)
  const sets=[shortfalls(15,1),shortfalls(15,2)]
  const excluded=summary({...defaults,site:8,level:2})
  pair('合資格急變組','Eligible ramp groups',291,126,459,white)
  txt('15 min',674,126,31,dim)
  txt('10%  →  15%',1042,126,31,gold)
  for(let j=0;j<5;j++){
    const y=217+j*61
    txt('CSGS'+stations[j],144,y,24,white)
    for(let i=0;i<20;i++){
      const x=271+i*30
      const valid=sets[1].sites[j].ramps>i
      if(!valid)dot(x,y,8,line,2)
      veil(valid?1:1-clamp(k*1.5-.5*i/20),()=>dot(x,y,8,A))
    }
    if(q>8.02){
      const n=sets[1].sites[j].ramps
      if(n>0)txt(n+' / 20',989,y,24,A)
      else pair('資料不足','Too few intervals',1026,y,313,B,22)
    }
  }
  if(q<9){
    txt('100 → 70',640,552,33,gold)
  }else if(q<10){
    txt('CSGS8  ·  Q1',244,553,26,white)
    pair('移除天氣','No weather',561,553,283,dim,22)
    txt('I = '+excluded.i+' < 80',931,553,31,B)
    rule(256,484,256+593*move(q,9,9.75),484,B,3)
  }else{
    txt('90% ?',203,551,34,gold)
    veil(move(q,10,10.5),()=>pair('哪組漏得最多？','Which group misses most?',555,553,394,white,24))
    veil(move(q,10.35,10.9),()=>pair('哪組未計？','Who is missing?',989,553,336,B,24))
  }
}
export function movieCell(q){
  if(q>=4.98)return {...defaults,site:8,minutes:60}
  return {...defaults,event:q<2?0:1}
}
export function draw(c,s){
  const g=pen(c,s.lang),q=s.cue+s.u
  if(s.params){counts(g,s.params);return}
  switch(s.chapter){
    case 0:sweep(g,q,5,()=>trace(g,q),()=>pooled(g,q));break
    case 1:sweep(g,q,7,()=>trays(g,q),()=>eligibility(g,q));break
    case 2:if(q<4)sweep(g,q,2,()=>geography(g,q),()=>calendar(g,q))
      else sweep(g,q,6,()=>calendar(g,q),()=>ramp(g,q));break
    case 3:sweep(g,q,5,()=>calibration(g,q),()=>scoreModel(g,q));break
    case 4:sweep(g,q,7,()=>{
      const start=q>=4.98?4.98:q>=2?2:0
      counts(g,movieCell(q),move(q,start,start+.80),start>0?summary(movieCell(start-.01)):null,q)
    },()=>pairs(g,q));break
    case 5:if(q<6.7)sweep(g,q,5.91,()=>widthCost(g,q),()=>tradeoff(g,q))
      else sweep(g,q,7,()=>tradeoff(g,q),()=>sensitivity(g,q));break
  }
}
