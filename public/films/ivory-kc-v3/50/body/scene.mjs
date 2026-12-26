// A folded paper changes hands, opens into a probability tree, then becomes
// a point on an effort curve. All cue positions are local narration fractions.
import {clamp,defaults,method,example,inspect,trends,knots,grid,biasEffort,penalties,audits,biases,offsets} from './data.mjs'
export const nativePalette=true
const ink='#231F23',wine='#7A1E3A',blue='#365E4A',gold='#875607',gray='#5E5256',rule='#D7C8B8',paper='#FBF6E9',rose='#A12B4B'
const {floor,ceil,abs,PI,sin,cos,min,max}=Math
const mix=(a,b,p)=>a+(b-a)*p
function smooth(t,a,b){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
function ramp(t,...knots){
 for(let j=2;j<knots.length;j+=2)if(t<knots[j])return mix(knots[j-1],knots[j+1],smooth(t,knots[j-2],knots[j]))
 return knots.at(-1)
}
const range=n=>Array.from({length:n},(_,i)=>i)
const pair=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)]
const circle=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)]
const clipped=(g,x,y,w,h,f)=>{g.c.save();g.c.beginPath();g.c.rect(x,y,w,h);g.c.clip();f();g.c.restore()}
const rect=(g,x,y,w,h,col)=>{g.c.fillStyle=col;g.c.fillRect(x,y,w,h)}
function pen(c,lang){
  function alpha(a,f){
    if(a<.002)return
    const last=c.globalAlpha;c.globalAlpha=last*clamp(a);f();c.globalAlpha=last
  }
  function curve(pts,col=ink,w=2,dash=[],fill=false){
    if(!pts.length)return
    c.beginPath()
    for(const [i,p] of pts.entries())i===0?c.moveTo(...p):c.lineTo(...p)
    if(fill){c.closePath();c.fillStyle=col;c.fill();return}
    c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.stroke();if(dash.length)c.setLineDash([])
  }
  function segment(p,q,col,w,dash){curve([p,q],col,w,dash)}
  function ring(p,r,col,w=0,f=1){
    if(!(r>.02)||f<=0)return
    c.beginPath();if(f>=1)c.arc(...p,r,0,Math.PI*2);else c.arc(...p,r,-Math.PI/2,2*Math.PI*(f-.25))
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    else{c.fillStyle=col;c.fill()}
  }
  function txt(str,x,y,size=26,col=ink,width=540,align='center',serif=false){
    const visibility=c.globalAlpha
    if(visibility<.50)return
    c.globalAlpha=smooth(visibility,.50,.96)
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
    c.font=(serif?'italic ':'600 ')+size+'px '+(serif?'Georgia, ':'')+'"Microsoft JhengHei", Arial, sans-serif'
    c.fillText(String(str),x,y,width);c.globalAlpha=visibility
  }
  function words(z,e,x,y,size=25,col=ink,w=410,align='center'){
    if(lang==='both'){
      txt(z,x,y-size*.67,size,col,w,align)
      txt(e,x,y+size*.62,size,col,w,align)
    }else txt(lang==='zh'?z:e,x,y,size,col,w,align)
  }
  function arrow(p,q,col=ink,w=3,s=10){
    segment(p,q,col,w)
    const a=Math.atan2(q[1]-p[1],q[0]-p[0])
    curve([circle(...q,s,a+2.55),q,circle(...q,s,a-2.55)],col,w)
  }
  function brace(p,q,col=gold,w=3){
    segment(p,q,col,w)
    const a=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2
    for(const v of [p,q])segment(circle(...v,8,a),circle(...v,-8,a),col,w)
  }
  function halo(p,r,col){
    const grad=c.createRadialGradient(...p,1,...p,r)
    grad.addColorStop(0,col+'62');grad.addColorStop(.53,col+'26');grad.addColorStop(1,col+'00')
    ring(p,r,grad)
  }
  function cross(p,r,col){for(const i of [-1,1])segment([p[0]-r,p[1]+r*i],[p[0]+r,p[1]-r*i],col,3)}
  c.lineJoin='round';c.lineCap='round'
  return {c,lang,alpha,curve,segment,ring,txt,words,arrow,brace,halo,cross}
}
function slice(pts,p){
  p=clamp(p,0,pts.length-1)
  const a=pts.slice(0,Math.floor(p)+1)
  if(p%1)a.push(pair(a.at(-1),pts[Math.ceil(p)],p%1))
  return a
}
const win=(t,l,r,w=.38)=>smooth(t,l,l+w)*(1-smooth(t,r-w,r))

const tau=2*PI,pale=gray
const line=(a,b,n,f)=>range(n).map(i=>f(mix(a,b,i/(n-1)),i))
const value=(arr,n)=>{
 const i=floor(n),u=n-i
 return mix(arr[i],arr[min(arr.length-1,i+1)],u)
}

const pin=(g,p,col=wine,r=7)=>{g.halo(p,3.22*r,col);g.ring(p,r+2,paper);g.ring(p,r,col)}


const colors=[wine,gold,blue]
const frac=(x,d=2)=>x.toFixed(d)
const pct=(x,d=0)=>(100*x).toFixed(d)+'%'
const tone=(g,t,a,b,f,d=.34)=>g.alpha(win(t,a,b,d),f)
const plus=(g,x,y,col,r=8)=>{g.segment([x-r,y],[x+r,y],col,3);g.segment([x,y-r],[x,y+r],col,3)}
const wave=(p,q,h,u)=>{const z=pair(p,q,u);z[1]+=h*4*u*(1-u);return z}
const spread=(g,p,q,h,col,t,r=5)=>{
 const pt=u=>wave(p,q,h,u)
 g.curve(line(0,t,41,pt),col+'A5',2.2,[7,6])
 if(t>0&&t<1)pin(g,pt(t),col,r)
}
const poly=(g,ps,col)=>g.curve(ps,col,0,[],true)
function page(g,[x,y],s=1,col=wine,k=.6,fill=paper){
 const P=(u,v)=>[x+u*s,y+v*s]
 const pts=[P(-46,-61),P(17,-61),P(46,-32),P(46,61),P(-46,61)]
 poly(g,pts,fill)
 g.curve([...pts,pts[0]],col,2.7*s)
 poly(g,[P(17,-61),P(17,-32),P(46,-32)],col+'30')
 g.curve([P(17,-61),P(17,-32),P(46,-32)],col,2*s)
 for(const [j,w] of [27,49,38].entries())g.segment(P(-30,-39+13*j),P(w-30,-39+13*j),col,(j===0?5:2.3)*s)
 g.segment(P(-30,43),P(31,43),col,1.8*s)
 for(let i=0;i<5;i++)g.segment(P(10*i-23,39),P(10*i-23,35-6*k*(1+i)),col,5*s)
}
export const landing=[368,258]
function passed(g,t){
 const w=smooth(t,2.83,4.08)
 const sources=[landing,[368,460]]
 for(const [j,p] of sources.entries()){
  const open=j===0?1:smooth(t,1.65,2.4)
  const n=1+(j===0?4:2)*smooth(t,1.53,2.66)
  g.alpha(open,()=>{
   for(let i=4;i>=0;i--)g.alpha(clamp(n-i),()=>page(g,[p[0]-i*36,p[1]-i*6],j?1:1.13,j?blue:wine,j?.82:.36))
   tone(g,t,2.37,3.85,()=>g.txt(j===0?'5':'3',p[0]-258,p[1],49,j?blue:wine,60))
   const size=j?2:4
   for(let i=0;i<size;i++){
    const b=[949+174*(i%2),j?455:147+156*floor(i/2)]
    const u=smooth(t,j?2.26+.25*i:.57+.47*i,j?3.03+.39*i:1.84+.63*i)
    if(u<=0)continue
    const pt=[p[0]+65,p[1]]
    const h=j?40:-45-11*i
    const q=wave(pt,b,h,u),c=j?blue:wine
    spread(g,pt,b,h,c,u)
    page(g,q,.83*u,c,j?.82:.36)
   }
  })
 }
 pin(g,landing,gold,8.4)
 tone(g,t,-1,1.78,()=>g.words('一篇論文','One paper',368,110,31,wine,438))
 tone(g,t,.96,3.83,()=>g.words('仿效方法','Copy a method',662,73,27,blue,331))
 if(w>0)g.alpha(w,()=>g.brace([480,548],[1140,548],gold,3))
}
const railX=e=>207+844*e
const effortPoint=(e,y=520)=>[railX(e),y]
function rail(g,e,y=520,show=true){
 g.segment([207,y],[1051,y],ink,2.4)
 for(let i=0;i<=10;i++)g.segment([railX(i/10),y-6],[railX(i/10),y+6],ink,i%5===0?3:1)
 pin(g,effortPoint(e,y),gold,10)
 if(show){
  g.txt('0',175,y,24,gray,50)
  g.txt('1',1082,y,24,gray,50)
  g.txt('e = '+frac(e),railX(e),y+44,31,gold,165)
 }
}
function slopes(g,t){
 const replay=t>=54
 const q=replay?4.35+3.2*clamp(t-55):t
 const e=replay?mix(.1,.9,smooth(t,54.92,55.96)):ramp(t,3.8,.36,4.73,.14,5.92,.86,6.88,.28,7.63,.9,8.27,.6)
 const shift=replay?0:smooth(q,6.85,7.5)
 const Y=v=>476-v*362
 const x=railX(e)
 const parts=[['power','功效','Power',blue],['alpha','假陽性機率','False positive',wine],['studies','預期研究數','Studies per lab',gold]]
 rail(g,e)
 const m=method(e)
 g.segment([x,518],[x,96],gold+'91',2,[5,6])
 for(const [i,[k,z,en,col]] of parts.entries()){
  const reveal=replay?1:smooth(q,[4.76,5.81,6.89][i],[5.27,6.26,7.36][i])
  const a=i===2?shift:1-shift*.82
  const point=p=>[railX(p),Y(method(p)[k]/(i===2?8:1))]
  g.alpha(a*reveal,()=>{
    const pts=line(0,reveal,80,point)
    g.curve(pts,col,4.5)
    g.alpha(.08,()=>poly(g,[...pts,[pts.at(-1)[0],476],[207,476]],col))
    const p=point(e)
    pin(g,p,col)
    const yy=i===0?100:i===1?424:315
    g.words(z,en,1144,yy,21,col,176)
    g.txt(i===2?frac(m.studies):pct(m[k],1),1144,yy+54,29,col,166)
  })
 }
 if(!replay){
   tone(g,q,3.77,4.94,()=>{page(g,[x,270],1.75,wine,e);g.words('方法投入','Effort',x,80,30,gold,310)})
   tone(g,q,4.76,7.16,()=>g.txt('0.20 + 0.75 e',400,110,34,blue,340,'center',true))
   tone(g,q,5.81,7.16,()=>g.txt('0.36 − 0.35 e',400,191,34,wine,340,'center',true))
   tone(g,q,6.91,8.29,()=>g.txt('8 exp(−1.6 e)',738,123,38,gold,389,'center',true))
 }else g.txt('e  ↑',435,98,39,gold,250)
}
// A ribbon's thickness is proportional to the expected count at its two
// endpoints. Guide beads show direction only. Widths renormalize on zoom.
function flow(g,a,b,W,H,col,t,progress=1){
 if(progress<=0)return
 const p=u=>[mix(a[0],b[0],u),mix(a[1],b[1],smooth(u,0,1))]
 const pts=sign=>line(0,progress,44,u=>{let q=p(u);q[1]+=sign*mix(W,H,smooth(u,0,1))/2;return q})
 const top=pts(-1),bot=pts(1)
 poly(g,[...top,...bot.reverse()],col+'3C')
 g.curve(top,col,1.9);g.curve(bot,col,1.9)
 for(let i=0;i<5;i++){
   let z=(i/5+(t+2)*.41)%1
   if(z>0&&z<progress)g.ring(p(z),min(3.6,mix(W,H,z)/3),col)
 }
}
function stream(g,t){
 const open=smooth(t,8,8.89)
 const split=smooth(t,8.69,10.98)
 const zoom=smooth(t,10.99,11.96)
 const print=smooth(t,12.88,13.92)
 const neg=smooth(t,13.96,14.84)
 const good=smooth(t,15.82,16.32)
 const retry=smooth(t,16.95,18.06)
 const sample=smooth(t,18.87,19.94)
 
 const leftX=197,x=640,rx=1055
 const a=162+126*zoom-126*print+125*good
 const h=88+212*zoom-212*print+212*good
 const b=a-h/2+h*.325
 const top=137,bot=376
 const input=clamp(1-2*zoom+print*2-1.9*good)
 g.alpha(input,()=>{
   
   rect(g,leftX-10,top-22,17,44,blue)
   rect(g,leftX-10,bot-198+18,17,396,wine)
   // One small stream crosses the colored branch. Plot it behind the branch.
   flow(g,[leftX,top+14.3],[x,409-168.3],15.4,15.4,gray,t,open)
   flow(g,[leftX,top-7.7],[x,a-.3375*h],28.6,28.6,blue,t,open*smooth(t,8.71,9.93))
   flow(g,[leftX,bot-150.3],[x,a+.1625*h],59.4,59.4,wine,t,smooth(t,9.76,10.85))
   
   flow(g,[leftX,bot+47.7],[x,409+7.7],336.6,336.6,gray,t,open)
   g.words('真假設','True',102,top-27,23,blue,120);g.txt('200',102,top+27,27,blue,127)
   g.words('假假設','False',105,bot,23,wine,129);g.txt('1,800',105,bot+55,26,wine,130)
 })
 tone(g,t,7.82,11.28,()=>g.words('預期值，投入 0.60','Expected at e = 0.60',414,60,24,ink,477))
 tone(g,t,8.02,9.18,()=>g.txt('2,000 × 10%',954,249,41,gold,433))
 if(split>0){
  const u=zoom*(1-print)+good
  const l=mix(x,407,u)
  const w=mix(19,301,u)
  const tp=.325*h,fp=.675*h
  g.alpha(smooth(t,8.81,9.74),()=>rect(g,l,a-h/2,w,tp,blue))
  g.alpha(smooth(t,9.82,10.68),()=>rect(g,l,b,w,fp,wine))
  tone(g,t,8.91,11.26,()=>g.txt('200 × 65% = 130',923,154,35,blue,467))
  tone(g,t,9.91,11.25,()=>g.txt('1,800 × 15% = 270',923,224,35,wine,504))
  tone(g,t,11.34,13.06,()=>{
   g.brace([361,a-h/2],[361,a+h/2],ink)
   g.words('陽性','Positive',233,244,25,ink,214);g.txt('400',233,316,48,ink,191)
   g.txt('130',l+w/2,a-h/2+tp/2,37,paper,180)
   g.txt('270',l+w/2,b+fp/2,43,paper,180)
   g.txt('270 / 400',933,243,47,wine,435)
   g.alpha(smooth(t,11.83,12.48),()=>{g.txt('67.5%',933,340,61,wine,412);g.words('假發現比例','False discovery fraction',933,467,26,wine,503)})
  })
  if(print>0&&good<1)g.alpha(print*(1-good),()=>{
   rect(g,x,233,19,352,gray+'69')
   flow(g,[x+19,162],[rx,162],88,88,ink,t,print)
   flow(g,[x+19,268.2],[rx,257.2],70.4,70.4,gold,t,neg)
   flow(g,[x+19,444.2],[rx,440],281.6,281.6,gray,t,neg)
   g.words('陽性 400','400 positive',1147,162,22,ink,172)
   g.alpha(neg,()=>{
    g.words('陰性 320','320 negative',1147,257,22,gold,172)
    g.txt('1,280',1144,447,27,gray,162)
    g.words('未發表','Unpublished',1144,503,22,gray,184)
    g.words('陰性 1,600','1,600 negatives',475,424,23,ink,295)
   })
   g.alpha(smooth(t,14.94,15.54),()=>{g.brace([682,110],[1055,110],gold);g.words('發表 720 篇','720 published',868,60,27,gold,382)})
  })
  if(good>0)g.alpha(good,()=>{
    g.txt('130',552,184,34,paper,183)
    g.txt('270',552,331,34,paper,183)
    g.words('抽查陽性','Check positives',253,260,26,ink,279)
    g.txt('400',253,329,41,ink,198)
    const f=1-sample
    g.alpha(f,()=>{
      flow(g,[708,178.4375],[rx,206],82.875,82.875,blue,t,retry)
      flow(g,[708,239.5625],[rx,252.5],10.125,10.125,wine,t,retry)
      g.alpha(retry,()=>{g.txt('85%',1147,206,27,blue,133);g.txt('5%',1147,271,27,wine,127)})
      g.alpha(smooth(t,17.84,18.68),()=>{g.txt('130 × 0.85 + 270 × 0.05',955,349,26,ink,452);g.txt('124 / 400 = 31%',955,411,36,gold,496);g.words('預期重現','Expected to repeat',955,490,26,gold,422)})
    })
    g.alpha(sample,()=>{
      const r=.55*smooth(t,18.92,19.9)
      for(const [j,c] of [blue,wine].entries()){
        const y=j===0?137:234.5,h0=j===0?97.5:202.5
        flow(g,[708,y+h0*r/2],[rx,217+(y-137+h0/2)*r],h0*r,h0*r,c,t)
      }
      g.txt(pct(r),1108,151,32,gold,203)
      g.txt('≈ '+Math.round(400*r),1151,301,30,gold,162)
    })
    const lens=[800+Math.sin(t*3.1)*43,233+Math.cos(t*3.1)*64];g.ring(lens,34,gold,2.8);g.segment([lens[0]+24,lens[1]+24],[lens[0]+49,lens[1]+49],gold,5)
  })
 }
}
const scoreX=s=>526+115*s
function race(g,t){
 const P=8*smooth(t,20.8,21.75),r=smooth(t,21.81,22.78)
 const fold=smooth(t,22.92,23.87)
 for(const i of range(9)){
   const x=scoreX(i-3)
   g.segment([x,347],[x,363],i===3?ink:rule,2.7)
   g.alpha(1-fold,()=>g.txt(String(i-3),x,389,22,gray,71))
 }
 g.segment([167,355],[1114,355],ink,2.1)
 for(const [j,n] of [5,3].entries()){
  const a=j?r:1
  const y=j?476:183
  g.alpha(a,()=>{
   const s=j?3:5-P,c=j?blue:wine
   for(let i=1;i<=n;i++)page(g,[scoreX(i),y],.82,c,j?.77:.21)
   const h=j?421:271
   const x=scoreX(s)
   g.segment([scoreX(0),h],[x,h],c,6)
   g.segment([scoreX(0),h],[scoreX(0),355],gold,2)
   g.segment([x,h],[x,355],c,2,[3,6])
   pin(g,[x,h],c,9)
   if(!j){
     g.cross([scoreX(5),y],22,wine)
     if(P>.04)g.arrow([scoreX(5),313],[x,313],wine,2)
     g.words('一次失敗','One failed check',347,112,26,wine,429)
     g.txt('5 − '+frac(P,1)+' = '+frac(5-P,1),347,189,36,wine,437)
     tone(g,t,19.98,20.81,()=>g.txt('P = 0',860,68,25,ink,199))
   }else{
     g.words('沒有失敗','No failed checks',347,475,26,blue,439)
     g.txt('3 − 0 = 3',347,546,32,blue,398)
   }
   g.alpha(fold,()=>{
     for(let i=0;i<(j?6:2);i++){
      const u=smooth(fold,.08*i,.58+.065*i)
      const p=wave([x,h],[535+86*i,312],j?-37:41,u)
      page(g,p,.48*u,c,j?.77:.21)
     }
   })
  })
 }
}
function inherit(g,t){
 const v=smooth(t,23.92,24.86)
 const parent=[221,288]
 page(g,parent,1.46,blue,.77)
 g.words('導師','Mentor',221,116,28,blue,247)
 for(let i=0;i<200;i++){
  const j=i%20,k=floor(i/20)
  const end=[571+32*j,137+34*k]
  const own=(i===85||i===106||i===187||i===161)
  const s=own?smooth(t,23.77+.025*k,24.39+.05*k):smooth(t,23.75,24.26)
  const c=own?blue:gray
  const offset=((13*j+17*k)%35)/35
  if(own)spread(g,parent,end,-69,c,s)
  g.alpha(own?1:.45*s,()=>page(g,own?wave(parent,end,-69,s):end,own?.26:.18,c,own?.77+.09*(offset-.5):offset))
 }
 g.brace([571,490],[1179,490])
 g.words('新一代的 200 所實驗室','200 labs in the next generation',875,542,25,ink,575)
 g.alpha(v,()=>g.txt('e + ε',404,383,41,blue,222,'center',true))
}
const histX=x=>184+x/179*838,histY=e=>489-392*e
const hist=(j,k)=>[histX(knots[k]),histY(trends[j].line[k])]
const stackY=i=>152+i*159
const span=[317,1058]
function history(g,t){
 const blend=smooth(t,30.81,31.86)
 const end=smooth(t,28.93,29.91)
 const limit=1-blend
 const progress=[ramp(t,24.8,0,25.88,2.1,26.92,15.99,27.1,16),ramp(t,24.8,0,25.88,2.1,26.98,3,27.93,16),ramp(t,24.8,0,25.88,2.1,27.89,3.3,28.96,16)]
 g.alpha(win(t,29.82,31.18,.28),()=>{
  const p=[647,histY(.0493)]
  const y=mix(p[1],histY(.8584),smooth(t,29.87,30.82))
  g.brace(p,[647,y],gold)
  pin(g,[647,y],gold)
 })
 g.alpha(limit,()=>{
  g.segment([184,97],[184,495],gray)
  g.segment([184,489],[1024,489],gray)
  for(const e of [0,.5,1]){
    g.txt(String(e),131,histY(e),24,ink,72)
    g.segment([184,histY(e)],[1022,histY(e)],gray+'4D',1.7,[4,7])
  }
  g.words('平均投入','Mean effort',283,62,24,ink,332)
  for(const k of [0,50,100,150,179])g.txt(String(k),histX(k),518,22,gray,83)
  g.words('代數','Generation',613,564,21,gray,330)
  tone(g,t,24.8,29.33,()=>g.words('14 次模擬，取樣連線','14 runs, sampled means',784,63,23,gray,499))
  g.alpha(end,()=>{
    rect(g,histX(162),92,histX(179)-histX(162),397,gold+'26')
    g.brace([histX(162),84],[histX(179),84])
    g.txt('162–179',981,49,25,gold,207)
  })
 })
 for(const [j,q] of trends.entries()){
   const c=colors[j],z=progress[j]
   const pts=knots.map((k,i)=>pair(hist(j,i),[mix(span[0],span[1],k/179),stackY(j)],blend))
   const line1=slice(pts,z)
   const tip=line1.at(-1)
   g.curve(line1,c,4.25,j===1?[8,6]:[])
   for(const [i,p] of line1.entries())if(i%2===0)g.ring(p,3.7,c)
   pin(g,tip,c,7)
   const y=histY(q.e)
   g.alpha(limit*smooth(t,25.94+j,26.79+j),()=>{
      g.txt(q.audit+'%    P='+q.P,1138,y-18,22,c,193)
      g.alpha(end,()=>{
       g.txt('≈ '+frac(q.e,j===1?2:4),1138,y+22,24,c,198)
       g.segment([histX(162),y],[histX(179),y],c,4)
      })
   })
   if(blend>0)g.alpha(blend,()=>bar(g,j,q.fdr,1,0))
 }
}
function bar(g,j,f,open,a=1,repeat=0,shorten=1){
 const z=stackY(j),q=trends[j]
 const [x,end]=span,L=(end-x)*shorten
 const h=56*open,c=colors[j]
 const e=mix(1-f,.85-.8*f,repeat)
 const w=L*e
 const b=repeat>.5?gold:blue
 rect(g,x,z-h/2,w,h,b)
 rect(g,x+w,z-h/2,L-w,h,repeat>.5?rule:wine)
 g.ring([x+w,z],6,paper)
 g.alpha(open,()=>{
  g.txt(q.audit+'%    P='+q.P,172,z,25,c,238)
  g.alpha(a,()=>{
   if(repeat<.5)g.txt(j===1?'≈ 84%':frac(f,4),x+L+92,z,27,wine,155)
   else g.txt('≈ '+pct(e),x+L+92,z,27,gold,149)
  })
 })
}
function bars(g,t){
 const flip=smooth(t,34.86,35.92),back=smooth(t,36.87,37.89)
 const when=1-back
 const reps=smooth(t,35.8,36.72)
 const lens=method(.0493).studies
 for(const [j,q] of trends.entries()){
  const shorten=mix(1,method(q.e).studies/lens,back)
  const show=smooth(t,j===0?31.78:j===1?32.91:33.34,j===0?32.7:j===1?33.51:33.94)
  const y=stackY(j),x=span[0]+(span[1]-span[0])*shorten
  bar(g,j,q.fdr,1,when*(flip>.5?reps:show),flip,shorten)
  g.alpha(back,()=>rect(g,span[0],y-28,(span[1]-span[0])*shorten,56,colors[j]))
  g.alpha(back,()=>g.txt('λ ≈ '+frac(method(q.e).studies,1),x+94,y,26,colors[j],151))
  const into=1-smooth(t,34.7,35.39)
  g.alpha(into,()=>{
   const left=mix(span[1],span[0]+(span[1]-span[0])*(1-q.fdr),show)
   g.brace([left,y+51],[span[1],y+51],wine,2.7)
  })
 }
 tone(g,t,31.32,34.99,()=>g.words('真陽性','True positives',443,62,24,blue,335))
 tone(g,t,31.32,34.99,()=>g.words('假陽性','False positives',931,62,24,wine,340))
 tone(g,t,33.87,35.04,()=>{
   const p=smooth(t,33.92,34.78)
   for(let i=0;i<10;i++)g.alpha(smooth(p,0,.5),()=>page(g,[452+45*i,560],.33,i?wine:blue,i?.2:.76))
 })
 tone(g,t,34.85,37.14,()=>{
   g.words('預期重現','Expected repeat success',605,63,26,gold,652)
   g.txt('0.85 − 0.80 × FDR',622,562,31,gold,579)
 })
 tone(g,t,36.92,38.3,()=>{
   g.words('若一所實驗室採用平均投入','One lab at each mean effort',643,64,25,ink,680)
   g.words('每代預期研究數','Expected studies per generation',655,563,23,gold,561)
 })
}
// Probe a discrete matrix. Circles encode area. No interpolation between
// policy cells is used to assign a new simulated outcome.
const cell=(j,i)=>[218+124*i,463-73*j]
function policy(g,t){
 const s=smooth(t,38.02,39.84)
 const high=smooth(t,44.94,45.77)
 const metric=high>.5?1:0
 const ii=t<41?Math.round(5*smooth(t,39.9,40.9)):t<42?0:t<44?4:5
 const jj=t<41?0:t<42?Math.round(5*smooth(t,41,41.9)):t<42.96?2:t<44?3:t<44.44?4:5
 const c=metric?wine:blue
 const p=cell(jj,ii)
 const a=1-smooth(t,45.75,46.28)
 g.alpha(a,()=>{
  for(let j=0;j<6;j++){
   const y=cell(j,0)[1]
   g.segment([172,y],[888,y],rule,1.3)
   g.txt(String(penalties[j]),124,y,24,ink,92)
  }
  for(let i=0;i<6;i++){
   const x=cell(0,i)[0]
   g.segment([x,59],[x,499],rule,1.3)
   g.txt(audits[i]+'%',x,522,22,ink,115)
  }
  g.words('扣分','Penalty',109,59,20,ink,130)
  g.words('抽查率','Audit rate',532,566,21,ink,383)
  g.segment([172,p[1]],p,gold,2.5)
  g.segment([p[0],499],p,gold,2.5)
 })
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  const u=smooth(s,.073*(i+j),.265+.073*(i+j))
  const value=mix(grid[0][j][i],grid[1][j][i],high)
  const q=cell(j,i)
  const src=[span[0]+104*i,stackY(2-floor(j/2))]
  const r=30*Math.sqrt(value)
  const pos=pair(src,q,u)
  const focus=j===jj&&i===ii
  const tint=focus?c:c+'A0'
  g.ring(pos,r,tint)
  if(focus){
   g.ring(pos,34,gold,3.7)
   g.ring(pos,39,gold+'70',2,sin(PI*t)**2)
   g.ring(pos,3,paper)
  }
 }
 const z=grid[metric][jj][ii]
 g.alpha(a,()=>{
  g.txt('a = '+audits[ii]+'%',1065,120,30,ink,290)
  g.txt('P = '+penalties[jj],1065,169,30,ink,290)
  g.words(...(metric?['假發現比例','False discovery']:['平均投入','Mean effort']),1065,254,26,c,308)
  g.ring([1065,378],82,rule,5)
  g.ring([1065,378],82,c,7,z)
  const best=ii===5&&jj===5

  g.txt(best?(metric?'0.374':'0.891'):frac(z),1065,378,38,c,193)
  g.words('每點五次','5 runs per dot',1065,523,24,gray,322)
 })
 if(t>41.9&&t<44)g.alpha(win(t,41.9,44,.28),()=>{
  const q=cell(2,4),b=cell(3,4)
  g.ring(q,34,gold,2)
  g.arrow([q[0]+45,q[1]],[b[0]+45,mix(q[1],b[1],smooth(t,42.14,43.41))],gold,2.7,10)
 })
}

const biasPoint=(j,i)=>[201+823*biases[i]/95,histY(biasEffort[j][i])]
function drawer(g,t){
 const open=smooth(t,45.9,46.76)
 const rho=.95*smooth(t,46.62,47.96)
 const close=smooth(t,47.68,48.65)
 const margin=1-close
 g.alpha(open,()=>{
  g.alpha(close,()=>{g.segment([201,101],[201,489],gray,2)
  g.segment([201,489],[1024,489],gray,2)})
  for(let i=0;i<6;i++){
   const x=biasPoint(0,i)[0]
   g.segment([x,495],[x,121],rule,1.7,[3,7])
   g.txt(biases[i]+'%',x,515,22,gray,107)
  }
  g.alpha(close,()=>{for(const e of [0,.5,1])g.txt(String(e),155,histY(e),22,gray,64)
  g.words('平均投入','Mean effort',288,61,22,ink,308)})
  g.words('陰性未發表的機率','Chance a negative stays hidden',621,564,21,gray,603)
 })
 g.alpha(margin,()=>{
  const v=smooth(t,45.9,46.69)
  const q=201+823*rho/.95
  g.segment([q,490],[q,229],gold,2.5,[6,3])
  g.txt('ρ = '+pct(rho),q,177,28,gold,214)
  for(let i=0;i<20;i++){
    const drop=clamp(20*rho-i)
    const pt=pair(cell(5-floor(i/6),i%6),[227+40*i,277+110*drop],v)
    page(g,pt,.36,i<Math.round(20*rho)?gray:gold,.5)
    if(i<Math.round(20*rho))g.segment([pt[0]-12,pt[1]],[pt[0]+12,pt[1]],gray,3)
  }
  g.segment([201,338],[1024,338],gray,2)
 })
 for(let j=0;j<2;j++){
  const c=j?blue:wine
  const u=j?ramp(t,48.9,0,49.8,.87,50.82,5):5*smooth(t,47.87,48.96)
  const nodes=biases.map((b,i)=>biasPoint(j,i))
  g.alpha(smooth(t,j?48.85:47.9,j?49.15:48.28),()=>{
   g.curve(slice(nodes,u),c,4.4,j?[]:[7,6])
   for(let i=0;i<=u;i++)pin(g,nodes[i],c,7.3)
   const y=nodes[5][1]
   g.txt(j?'50%    P=12':'0%    P=0',1135,y,24,c,197)
   g.alpha(smooth(t,j?50.1:48.41,j?50.88:48.97),()=>{
    g.txt(j?'≈ 0.58':'≈ 0.05',260,nodes[0][1]-54,25,c,190)
    g.txt(j?'≈ 0.88':'≈ 0.05',981,nodes[5][1]-54,25,c,190)
   })
   if(!j)g.alpha(smooth(t,50.94,51.5),()=>{
     g.brace([201,435],[201+823*smooth(t,51,51.94),435],gold,2.2)
   })
  })
 }
}
function compass(g,t){
 const corners=[[324,441],[636,129],[957,441]]
 const lock=smooth(t,52.91,53.82),v=smooth(t,51.79,52.89)
 const l=smooth(t,53.75,54.82),y=mix(391,520,l)
 const styles=[['創新','Novelty'],['嚴謹','Rigor'],['重複驗證','Replication']]
 const f=corners.map((p,j)=>pair(pair(biasPoint(j%2,[1,3,4][j]),p,v),[railX([0,.6,1][j]),y],lock))
 const a=.26+.16*cos((t-51.9)*3.4)
 const b=.24+.12*sin((t-51.9)*4)
 const p=pair(f[2],pair(f[0],f[1],a/(a+b)),a+b)
 g.alpha(1-lock,()=>{
   poly(g,f,gold+'17');g.curve([...f,f[0]],gold,3.5)
   f.forEach((q,i)=>{
     g.segment(p,q,colors[i],2.5,[7,4])
     g.words(...styles[i],q[0],q[1]+(i===1?-63:66),25,colors[i],243)
   })
 })
 f.forEach((q,i)=>pin(g,q,colors[i],8.7))
 const focus=pair(p,[railX(.6),y],lock)
 pin(g,focus,gold,10.5)
 g.alpha(lock,()=>{
  rail(g,.6,y)
  page(g,[railX(.6),y-129],1.21,blue,.6)
  g.words('承襲投入','Inherit effort',railX(.6),y-252,25,blue,351)
  g.alpha(l,()=>{
    g.words('抽查率','Audit rate',282,117,26,wine,312)
    g.words('扣分','Penalty',990,117,26,wine,314)
    g.txt('a',282,199,38,wine,120,'center',true)
    g.txt('P',990,199,38,wine,148,'center',true)
    for(const x of [282,990])spread(g,[x,230],[railX(.6),y-129],-29,wine,l)
  })
 })
}
function replay(g,t){
 const compare=smooth(t,56.78,57.42)
 const seal=smooth(t,57.82,58.72)
 const u=smooth(t,55.93,56.86)
 const x=i=>272+i*33
 tone(g,t,55.77,57.14,()=>{
   g.words('同一種子','Same seed',188,302,24,gold,245)
   for(const [j,c] of [blue,wine].entries()){
    const y=202+202*j
    const n=Math.floor(15*u)
    const pts=range(n+1).map(i=>[373+i*51,y-38*sin(i*1.96)-16*cos(i*2.35)])
    g.curve(pts,c,3,[7,4])
    for(const [i,p] of pts.entries()){
      g.ring(p,6,c)
      if(j===1)g.segment(p,[p[0],p[1]-202],gold+'86',1.4,[3,7])
    }
   }
   g.words('重播示意，25 代測試','Replay sketch for the 25-generation test',654,544,25,gray,854)
 })
 tone(g,t,56.84,58.16,()=>{
  const y=310
  const xx=650+280*compare
  g.words('另一次測試，90 代','Separate test over 90 generations',632,109,27,gray,816)
  g.words('較高投入','Higher effort',1027,207,24,blue,342)
  g.words('較低投入','Lower effort',1027,425,24,wine,340)
  g.txt('60%    P=12',303,207,29,blue,317);g.txt('0%    P=0',303,425,29,wine,317)
  g.arrow([527,y],[xx,y-96*compare],blue,5.4,15);g.arrow([527,y],[xx,y+96*compare],wine,5.4,15)
  page(g,[449,310],1.2,gold)
  g.txt('e (60%)  >  e (0%)',632,527,34,ink,483)
 })
 if(seal>0)g.alpha(smooth(t,57.86,58.19),()=>{
  for(let i=0;i<23;i++){
   const z=clamp(23*seal-i),h=sin(PI*(i/22))
   const p=[x(i),294+55*h]
   page(g,p,.621,z===1?blue:gray,h)
   g.alpha(z,()=>g.curve([[x(i)-11,p[1]+68],[x(i)-2,p[1]+77],[x(i)+14,p[1]+56]],blue,3.2))
  }
  g.words('校驗相符','Matching checksums',645,123,28,ink,538)
  g.txt(floor(seal*23)+' / 23',645,512,43,blue,422)
 })
}
function costs(g,t){
 const nodes=[[361,189],[917,189],[645,485]]
 const names=[['量度品質','Measurement'],['樣本數','Sample size'],['穩健性','Robustness']]
 const v=smooth(t,58.79,59.94),u=smooth(t,59.98,60.94)
 const c=[639,283]
 const fractions=[.333+.35*u,.333-.22*u,.334-.13*u]
 let origin=-PI*.5
 g.alpha(1-smooth(t,60.78,61.26),()=>{
  for(const [i,q] of nodes.entries()){
   const p=pair(c,q,v),col=colors[i]
   g.segment(c,p,col,3)
   const angle=fractions[i]*2*PI
   g.curve(line(origin,origin+angle-.04,45,a=>circle(...c,82,a)),col,29)
   origin+=angle
   g.ring(p,46*Math.sqrt(fractions[i]),col)
   g.alpha(v,()=>g.words(...names[i],p[0],p[1]+(i===2?73:-90),24,col,349))
  }
  page(g,c,.86,gold,.6)
 })
 const failed=smooth(t,61.03,61.88),loss=smooth(t,61.88,62.91)
 g.alpha(smooth(t,60.82,61.22),()=>{
   page(g,[268,252],1.34,blue,.77)
   g.words('真結論','True claim',268,100,28,blue,271)
   flow(g,[333,237],[828,182],170,170,blue,t,failed)
   flow(g,[333,337],[828,371],30,30,wine,t,failed)
   g.alpha(failed,()=>{
     g.words('重現 85%','Repeats 85%',1011,179,26,blue,317)
     g.words('失敗 15%','Fails 15%',1011,367,26,wine,319)
     g.cross([786,371],14,wine)
   })
   g.alpha(loss,()=>{
    g.arrow([785,411],[785,457+68*loss],wine,3.8)
    g.txt('− P',862,484,36,wine,126)
    g.words('抽查和申訴成本？','Cost of audits and appeals?',414,508,25,gray,576)
   })
 })
}
// The experiment is a homogeneous one-lab expectation at a specified e.
// The evolving simulation instead samples finite study counts and parents.
const options=(A,unit='')=>A.map(n=>[n,n+unit,n+unit])
export const lab={
 chapter:9,title:['換個制度，投入還值得嗎？','When does effort pay?'],
 intro:['這是一所實驗室一代的期望值，真假設佔 10%。固定投入，改變抽查率或扣分，看分數和假發現比例。曲線表示每個投入的預期分數，虛線為零。重設後試把扣分改為零。','One lab, one generation, 10% true hypotheses. Change audits or penalties at fixed effort and compare the score with the false discovery fraction. The curve gives expected scores across effort levels. The dashed line marks zero. Reset and try a penalty of zero.'],
 controls:[
  {key:'effort',label:['投入 e × 100','Effort e × 100'],min:10,max:90,step:10,value:60},
  {key:'audit',label:['陽性抽查率','Audit probability'],value:55,options:options(audits,'%')},
  {key:'penalty',label:['失敗扣分 P','Penalty per failure'],value:12,options:options(penalties)},
  {key:'bias',label:['陰性不發表率','Negatives withheld'],value:80,options:options(biases,'%')}
 ],
 readout(p){
   const m=inspect(p),S=frac(m.studies),p1=frac(m.papers),a=frac(m.failures,3),s=frac(m.score),f=pct(m.fdr,1)
   return ['預期研究 '+S+' 項，發表 '+p1+' 篇，抽查失敗 '+a+' 次。預期分數 '+s+'。陽性之中 '+f+' 為假。','Expected studies '+S+', papers '+p1+' and failed checks '+a+'. Expected score '+s+'. False positives make up '+f+' of positives.']
 }
}
function graph(g,m,fixed=false){
 const {e,a,P,rho,score,loss,papers,fdr}=m
 const count=method(0,a,P,rho)
 const lo=fixed?-15:min(-.3,Math.floor(count.score),...range(11).map(i=>floor(method(i/10,a,P,rho).score)))
 const hi=fixed?4:ceil(count.papers)
 const X=e=>143+653*e,Y=s=>471-341*(s-lo)/(hi-lo)
 const point=(e)=>[X(e),Y(method(e,a,P,rho).score)]
 const pts=line(0,1,101,point)
 const x=X(e),p=point(e)
 const col=score<0?wine:blue
 g.words('預期分數','Expected score',299,72,26,ink,461)
 g.txt('a = '+pct(a)+'      P = '+P,666,79,23,gray,341)
 g.segment([143,128],[143,471],gray,2)
 g.segment([143,471],[796,471],gray,2)
 g.segment([143,Y(0)],[796,Y(0)],gray,1.8,[6,7])
 for(const y of [hi,0,lo])if(y!==lo||Y(lo)-Y(0)>27)g.txt(String(y),89,Y(y),22,gray,92)
 g.curve(pts,ink,4.1)
 g.alpha(.11,()=>poly(g,[[143,Y(0)],...pts,[796,Y(0)]],blue))
 g.segment([x,471],[x,p[1]],gold,2.3,[6,4])
 pin(g,p,col,8.4)
 g.txt('0',143,499,22,gray,70)
 g.txt('1',796,499,22,gray,71)
 g.txt('e = '+frac(e),x,546,32,gold,194)
 g.words('預期發表數減扣分','Papers minus points lost',1033,91,22,gray,361)
 g.txt(frac(papers)+' − '+frac(loss),1033,166,36,ink,391)
 g.words('扣分後','After penalty',1033,240,22,col,354)
 g.txt('≈ '+frac(score),1033,311,42,col,378)
 const b=882,w=302,h=42,y=475
 g.words('陽性中的假發現','False share of positives',1033,403,23,wine,386)
 rect(g,b,y,w*(1-fdr),h,blue)
 rect(g,b+w*(1-fdr),y,w*fdr,h,wine)
 g.txt(pct(fdr,1),1033,558,33,wine,378)
}
function lesson(g,t){
 const a=.55*smooth(t,62.89,64.78)
 const e=ramp(t,62.77,.6,64.87,.6,65.34,.1,65.91,.9,66.32,.60)
 const end=smooth(t,65.93,66.83)
 g.alpha(1-end,()=>graph(g,{e,a,P:12,rho:.8,...method(e,a,12,.8)},true))
 if(end>0){
  const p=pair([143+653*e,326],landing,end)
  g.alpha(end,()=>{
   page(g,p,mix(.64,1.62,end),wine,.36)
   pin(g,p,gold,8.4)
   const u=smooth(t,66.13,66.94)
   for(let i=0;i<3;i++){
     const q=[913,122+i*169]
     spread(g,[p[0]+84,p[1]],q,i===0?-49:i===1?0:52,blue,u)
     page(g,wave([p[0]+84,p[1]],q,i===0?-49:i===1?0:52,u),.85*u,wine,.36)
   }
  })
 }
}
export const finalAnswer=(c,s)=>lesson(pen(c,s.lang),67)
export const originalPage=(c,lang,p,s,col,k)=>page(pen(c,lang),p,s,col,k)

export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params)return graph(g,inspect(s.params))
 const t=offsets[s.chapter]+s.cue+s.u
 const layer=(f,a,b,d=.44)=>{if(t>=a&&t<=b)g.alpha(win(t,a,b,d),()=>f(g,t))}
 layer(passed,-1,4.21)
 layer(slopes,3.79,8.21)
 layer(stream,7.79,20.21)
 layer(race,19.79,24.21)
 layer(inherit,23.79,25.21)
 layer(history,24.79,32.06,.44)
 layer(bars,31.64,38.21,.44)
 layer(policy,37.79,46.21)
 layer(drawer,45.79,52.21)
 layer(compass,51.79,55.21)
 layer(slopes,54.79,56.21)
 layer(replay,55.79,59.21)
 layer(costs,58.79,63.21)
 layer(lesson,62.79,68)
 const carry=(a,b,p,q,h,col=gold)=>{
   const r=smooth(t,a,b)
   if(!r||r>=1)return
   g.alpha(win(r,0,1,.15),()=>spread(g,p,q,h,col,r,8.4))
 }
 carry(3.52,4.38,landing,[railX(.23),270],-73)
 carry(7.67,8.43,[railX(.87),520],[202,157],-152)
 carry(19.54,20.39,[1055,251],[scoreX(5),183],-37)
 carry(23.58,24.41,[scoreX(3),421],[221,288],-144,blue)
 carry(24.57,25.46,[571,285],hist(0,0),-55,blue)
 carry(37.56,38.58,[1058,152],cell(0,0),78)
 carry(45.54,46.58,cell(5,5),[201,177],-63)
 carry(51.52,52.61,biasPoint(1,3),[636,129],-41)
 carry(54.59,55.43,[railX(.6),520],[railX(.41),520],-51)
 carry(55.57,56.42,[railX(.82),171],[373,186],47)
 carry(56.71,57.42,[1138,199],[449,310],-88)
 carry(57.71,58.39,[449,310],[272,294],-44)
 carry(58.59,59.41,[635,349],[639,283],-38)
 carry(60.47,61.46,[639,283],[268,252],-76)
 carry(62.57,63.48,[785,482],[535,354],-81)
}
