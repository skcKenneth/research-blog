/** 17 · Two clocks. Numeric demonstrations and released article summaries only. */
import {budgets,curves} from './data.mjs'
const {min,max,abs,hypot,cos,sin,PI,pow,exp,log10}=Math,T=2*PI
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const mix=(a,b,u)=>a+(b-a)*u
const seq=n=>Array.from({length:n},(_,i)=>i)
function move(q,a,b){const x=clamp((q-a)/(b-a));return x*x*(3-2*x)}
const f=(n,d=3)=>n.toFixed(d)
const labels=[['隨機','Random'],['預訓練','Pretrained']]
export const defaults={budget:8,kind:1,seed:1}
export function sample(p){
  const {budget:i,kind,seed}=p
  if(![i,kind,seed].every(Number.isInteger)||i<0||i>8||kind<0||kind>1||seed<1||seed>3)throw Error('Outside published grid')
  const row=kind*3+seed,ys=curves[row]
  return {i,kind,seed,row,ys,loops:budgets[i],median:ys[i],base:curves[0][i],ratio:ys[i]/curves[0][i],prev:ys[i-1]??null}
}
export const lab={
  title:['多算幾步，會估得更準嗎？','Do extra steps help?'],chapter:4,
  intro:['先把預訓練的更新次數從 8 加到 128，再試第二個隨機起點的 64 和 128。圖 7b 是乾淨的預留參數、128 步預測。各點讀自公開圖表並經約整，最末點用正文數值。連線只引導視線。','Move from 8 to 128 updates, then try 64 and 128 for random start two. Figure 7b shows clean held-out parameters over 128 forecast steps. Points are rounded plot readings, with final values from the text. Lines guide the eye.'],
  controls:[
    {key:'kind',label:['起點','Initialisation'],options:labels.map((v,i)=>[i,...v])},
    {key:'seed',label:['訓練或隨機起點編號','Start number'],options:[1,2,3].map(i=>[i,String(i),String(i)])},
    {key:'budget',label:['更新次數','Updates'],min:0,max:8,step:1}
  ].map(c=>({...c,value:defaults[c.key]})),
  format(key,n){return String(key==='budget'?budgets[n]:n)},
  readout(p){
    const {loops,kind,seed,median,base,prev}=sample(p)
    return [loops+' 次更新。'+labels[kind][0]+' '+seed+' 的相對均方根誤差中位數約 '+median+'，恆等起點約 '+base+'。'+(prev===null?'這是起點。':'上一個預算約 '+prev+'。')+'各有 160 條成功軌跡。',
    loops+' updates. Approximate median nRMSE for '+labels[kind][1].toLowerCase()+' '+seed+' is '+median+', against '+base+' for identity. '+(prev===null?'This is the starting point.':'The preceding budget gave '+prev+'.')+' Each summary covers 160 successful paths.']
  }
}
export function scalar(k){
  const b=12/13+(.94**k)*(1.05-12/13)
  const values=seq(9).map(j=>b**j)
  return {b,values,loss:loss(b),rmse:Math.sqrt(values.reduce((s,v)=>s+(v-1)**2,0)/8)}
}
const loss=b=>((b-1.5)**2+(1.5*b-1)**2)/2
export function forecast(penultimate,last){
  const values=[penultimate,last]
  for(let i=1;i<=8;i++)values.push(2*cos(.74)*values.at(-1)-values.at(-2)+.015)
  return values.slice(1)
}
const tr=a=>a[0].map((_,j)=>a.map(r=>r[j]))
const mul=(a,b)=>a.map(row=>tr(b).map(v=>row.reduce((t,x,i)=>t+x*v[i],0)))
const sub=(a,b,s=1)=>a.map((r,i)=>r.map((x,j)=>x-s*b[i][j]))
export function gradient(){
  const U=seq(9).map(t=>seq(8).map(j=>cos(.7*t+j*.61)*exp(-.048*t)))
  const X=U.slice(0,-1),Y=U.slice(1),B=seq(8).map(i=>seq(8).map(j=>Number(i===j)))
  const eta=1/X.flat().reduce((s,v)=>s+v*v,0),R=sub(mul(X,B),Y)
  const Z=mul(U,B),C=sub(B,mul(tr(X),R),eta)
  return {X,Y,U,B,Z,R,C,end:mul(U,C),other:sub(Z,mul(mul(U,tr(X)),sub(Z.slice(0,-1),Y)),eta)}
}
const matrix=gradient()
const raw=[.0692118,.0636388,.0722670],centered=[.881126,.830133,.876996]
export function mode(k,x,t,c=1,nu=.001){
  return exp(-nu*(T*k)**2*t)*sin(T*k*(x-c*t))
}
const revealBudget=q=>q<5?8*move(q,2,3.97):7+move(q,5.24,5.91)
export function filmState(q){
  const budget=Math.round(revealBudget(q))
  return q<5?{...defaults,budget}:{budget,kind:0,seed:2}
}
// One sine wave, identical initial pattern and diffusivity. Time given in sampling intervals.
export function snapshot(speed,interval){
  const t=interval/64,angle=speed*t*T
  return {t,angle,position:[cos(angle),sin(angle)],amplitude:exp(-.0001*T*T*t),wave:x=>mode(1,x,t,speed,.0001)}
}
export function clockTime(q){
  if(q<3)return move(q,.73,2.83)
  if(q<4)return 1+move(q,3.25,3.8)
  if(q<5)return 2-.5*move(q,4.03,4.61)
  return 1.5+.5*move(q,5.03,5.61)
}

// One cue coordinate drives the model and the geometry, including chapter seeks.
export const nativePalette=true
const ink='#231F23',dim='#645659',A='#086C70',mint='#086C56',B='#A12B4B',wine='#7A1E3A',
      gold='#8D5907',paper='#FBF6E9',violet='#514287',light='#D6C8B7'
const offset=[0,10,21,32,42,54], floor=Math.floor
const point=(p,r,h)=>[mix(p[0],r[0],h),mix(p[1],r[1],h)]
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const polar=(p,r,t)=>add(p,r*cos(t),r*sin(t))
const arc=(a,b,h,u)=>add(point(a,b,u),0,-4*h*u*(1-u))
const along=(a,v)=>point(a[Math.floor(v)],a[min(a.length-1,1+Math.floor(v))],v%1)

const sampleCurve=(fn,n=128)=>seq(n+1).map(j=>fn(j/n))
const unit=j=>-PI/2+j*T
const signal=t=>.77*sin(.72*t+.8)+.12*cos(t*1.21),observed=t=>signal(t)+.065*cos(t*7.3)
const model=forecast(observed(-1),observed(0))
const bowlData=seq(129).map(scalar)
const fieldModes=[1,3,6],amps=[.55,.26,.19],cols=[A,gold,B],starts=[A,violet,mint]

export function draw(c,s){
 const q=s.params?45.99:offset[s.chapter]+s.cue+s.u
 const L=(zh,en)=>s.lang==='zh'?zh:s.lang==='en'?en:zh+'   '+en
 const S=(a,b)=>move(q,a,b),W=(a,b,d,e)=>S(a,b)*(1-S(d,e))
 c.lineCap='round';c.lineJoin='round'
 function show(t,fn){if(t<=.00001)return;const a=c.globalAlpha;c.globalAlpha*=clamp(t);fn();c.globalAlpha=a}
 function text(str,x,y,size=29,col=ink,align='center',width=1160,font='math'){
   c.font='500 '+size+'px '+(font==='math'?'"Cambria Math","Microsoft JhengHei","Segoe UI Symbol",serif':'"Microsoft JhengHei","Segoe UI",Arial,sans-serif')
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(String(str),x,y,width)
 }
 const label=(t,x,y,size=25,col=dim,width=1160)=>text(t,x,y,size,col,'center',width,'sans')
 function path(pts,col=ink,width=3,dash=[],fill=false){
   if(pts.length<2)return
   c.beginPath();c.moveTo(...pts[0])
   for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
   if(fill){c.closePath?.();c.fillStyle=col;c.fill();return}
   c.lineWidth=width;c.strokeStyle=col;c.setLineDash(dash);c.stroke();c.setLineDash([])
 }
 const line=(a,b,col=light,w=2,d=[])=>path([a,b],col,w,d)
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function dot([x,y],r,col,w=0){
   if(r<.01)return
   c.beginPath();c.arc(x,y,r,0,2*PI)
   if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function mark(p,col=gold,r=8,diamond=false){
   dot(p,2.1*r,col+'24');dot(p,r+2,paper)
   if(diamond)path(seq(4).map(i=>polar(p,r+1,i*PI/2)),col,1,[],true)
   else dot(p,r,col)
 }
 function echo(p,h,col=gold,r=9){
   if(h>0&&h<1)show(4*h*(1-h),()=>dot(p,r+20*h,col,2.4))
 }
 function arrow(p,r,col,w=3){
   const x=r[0]-p[0],y=r[1]-p[1],d=hypot(x,y)
   if(d<1)return
   const k=min(.48,13/d),a=k*x,b=k*y
   line(p,add(r,-a*.65,-b*.65),col,w)
   path([r,add(r,-a+b*.43,-b-a*.43),add(r,-a-b*.43,-b+a*.43)],col,1,[],true)
 }
 function span(a,b,col=ink,w=3){
   line(a,b,col,w)
   const vertical=abs(a[0]-b[0])<abs(a[1]-b[1]),u=vertical?7:0,v=vertical?0:7
   for(const p of [a,b])line(add(p,-u,-v),add(p,u,v),col,2)
 }
 function trail(fn,t,col=gold,r=6,diamond=false){
   for(let i=18;i>0;i--){
     const a=clamp(t-.006*i),b=clamp(t-.006*(i-1))
     if(b>a)line(fn(a),fn(b),col+'85',r*(1-i/20))
   }
   mark(fn(t),col,r,diamond)
 }
 function fly(p,r,h,t,col=gold,sz=6){
   if(t>0&&t<1)show(move(t,0,.11)*(1-move(t,.89,1)),()=>trail(u=>arc(p,r,h,u),t,col,sz))
 }
 function trace(points,t,col,w=3,dash=[]){
   const v=clamp(t)*(points.length-1),stop=along(points,v)
   path([...points.slice(0,Math.floor(v)+1),stop],col,w,dash)
   return stop
 }
 function ring(p,r,col,w=2,t=1,start=0){
   if(t>0)path(sampleCurve(u=>polar(p,r,unit(start+t*u)),Math.ceil(112*t)),col,w)
 }
 function dial(p,r,n,col,tag,a=1){
   const theta=unit(n/8),tip=polar(p,r-16,theta)
   ring(p,r,light);ring(p,r,col,5,min(n,8)/8)
   for(let i=0;i<8;i++)line(polar(p,r-7,unit(i/8)),polar(p,r+6,unit(i/8)),dim,2.5)
   arrow(p,tip,col,4);dot(p,5,col);mark(polar(p,r,theta),col,6)
   show(a,()=>text(tag+' = '+floor(n+.0001),p[0]+r+24,p[1],34,col,'left',126))
 }
 const obs=t=>[568+40*t,306-145*observed(t)],future=i=>[568+40*i,306-145*model[i]]
 const readings=[1,1.5,1],samplePos=i=>[320+i*320,358-(readings[i]-1)*307]
 function wave(){
   const end=S(9.04,9.94),revisit=8*S(2.04,4.42)
   const step=S(5.25,6.05)+7*S(6.12,7.96),h=floor(step+.0001)
   const w=S(2.02,3.04),side=S(1,1.94)*(1-S(5,5.92))
   const route=seq(13).map(i=>obs(i-12)),pred=seq(9).map(future)
   const clean=seq(9).map(i=>[568+40*i,306-145*signal(i)])
   show(1-S(9.01,9.66),()=>{
     const r=S(.03,.83)
     line([88,306],[888,306],light)
     line([568,131],[568,481],dim,1.8,[5,7])
     const front=trace(route,.37+.63*r,A,4.3)
     for(let j=0;j<=12*(.37+.63*r);j++)dot(route[j],5,A)
     mark(front,A,9)
     show(W(.41,.69,1.02,1.49),()=>{
       const z=S(.46,1.2)
       for(let j=-2;j<=2;j++){
         const p=[608,205+j*29]
         line(obs(0),point(obs(0),p,z),gold+'75',2,[4,6]);dot(point(obs(0),p,z),5,gold)
       }
       text('?',673,205,61,gold)
     })
     show(S(.94,1.6),()=>{
       label(L('已觀測','Observed'),310,90,28,A)
       label(q<8?L('未來','Future'):L('評分','Scoring'),736,90,28,q<8?B:gold)
     })
     if(side>0){
       const left=888-319*side
       box(left,137,888-left,335,wine+'0E')
       for(let j=0;j<16;j++){
         const x=888-j*21
         if(x>left)line([x,138],[max(left,x-130),138+333*min(1,(x-left)/130)],wine+'29',2)
       }
       line([left,137],[left,472],wine+'92',2)
       show(side,()=>text('?',730,301,58,wine))
     }
     show(w,()=>{
       const pace=revisit%1,tg=along(route,pace*12)
       show(1-S(4.41,4.96),()=>{
         span([88,487],[568,487],A)
         const tail=along(route,max(0,pace-.16)*12)
         line([tail[0],487],[tg[0],487],gold,6)
         line([tg[0],487],tg,gold,1.8,[3,5]);mark(tg,gold,8)
         echo(obs(0),S(4.42,5),A,17)
       })
       show(W(2.1,2.68,4.55,4.95),()=>label(L('同一組讀數','Same readings'),330,534,25,A))
       show(S(4.87,5.27),()=>{
         const u=step>7?7:step,x=528+u*40
         span([x,485],[x+40,485],B)
         for(let j=-1;j<=0;j++){
           const k=min(7,h)+j,p=k<0?obs(-1):pred[k]
           line(p,[p[0],472],B+'7A',1.8,[3,5]);dot(p,13,B,2.4)
         }
         label(L('兩個輸入','Two inputs'),x+20,537,25,B)
       })
       const grow=S(2.14,3.01)
       for(let j=0;j<2;j++){
         const p=[1031,189+244*j],col=j?B:A
         fly(obs(0),p,j?-35:67,grow,col,8)
         show(grow,()=>{
           dial(p,76,j?step:revisit,col,j?'h':'k')
           label(j?L('預測','Forecast'):L('更新','Updates'),1080,p[1]-114,26,col,300)
           echo(polar(p,76,-PI/2),j?S(4.45,5.13):S(4.29,4.95),col)
         })
       }
     })
     if(step>0){
       const p=trace(pred,step/8,B,4)
       for(let j=1;j<=h;j++)dot(pred[j],5,B)
       mark(p,B,8)
       show(W(5.1,5.65,7.7,8.05),()=>{
         span(clean[0],obs(0),gold,2)
         echo(obs(0),S(5.05,5.85),gold)
         for(let j=1;j<=h&&j<8;j++)fly(pred[j-1],pred[j+1],58,S(5.9+j*.24,6.25+j*.24),B,5)
       })
     }
     show(S(7.97,8.19),()=>{
       const v=S(8,8.94),p=trace(clean,v,gold,3.6,[7,5])
       for(let i=1;i<=8*v;i++){
         line(clean[i],pred[i],gold,3)
         dot(clean[i],5,gold)
       }
       mark(p,gold,7)
       show(S(8.33,8.85),()=>label(L('驗證選步數','Validation selects k'),294,532,25,violet))
     })
   })
   for(let i=0;i<3;i++){
     const a=obs(i-2)
     show(S(9,9.2)*(1-S(9.84,10.01)),()=>trail(t=>arc(a,samplePos(i),60+35*i,t),end,A,8))
   }
 }
 // Duplicate a reading into both of its roles. The measured gap is the
 // side of a square, and its area contributes to the objective on the right.
 const Xpair=v=>238+160*v,pr=i=>[132,205+177*i],target=i=>[Xpair(readings[i+1]),pr(i)[1]]
 const optimum=12/13
 function pairs(){
   const split=S(10.98,11.88),fit=S(11.86,12.53),expand=S(13.94,14.86)
   const b=mix(1,1.5,S(12.1,13.08))-(1.5-2/3)*S(13.08,13.94)+(1.05-2/3)*S(13.94,14.96)
   const role=[[[0,0]],[[0,1],[1,0]],[[1,1]]]
   show(1-S(10.95,11.48),()=>{
     line([120,358],[1160,358],gold,3,[10,7])
     span([640,204],[640,358],gold,2)
     label(L('真值','Truth')+' = 1',1010,418,26,gold)
     path(seq(3).map(samplePos),A+'62',2.5)
     const sweep=S(10,10.97)*2
     mark(along(seq(3).map(samplePos),sweep),A,10)
     for(let i=0;i<3;i++)echo(samplePos(i),S(10+i*.31,10.43+i*.31),gold,14)
   })
   for(let j=0;j<3;j++)for(const [i,end]of role[j]){
     const p=arc(samplePos(j),end?target(i):pr(i),end?53:-53,split)
     const col=j===1?gold:A
     mark(p,col,10)
     if(j!==1||!end||split>.45)show(j===1&&end?move(split,.45,.68):1,()=>{
       text(readings[j],p[0],p[1]-42,35,col)
     })
   }
   for(let i=0;i<2;i++){
     const a=pr(i),t=target(i),pred=[Xpair(b*readings[i]),a[1]],x=pred[0],y=a[1],gap=abs(t[0]-x)
     show(S(11.76,12.07),()=>{
       line([238,y],[616,y],light)
       arrow(add(a,19,0),add(t,-16,0),dim,2.2)
       text('× b',208,y-29,27,wine)
     })
     show(S(12.35+i*.15,12.75+i*.15),()=>{
       show(expand,()=>{box(min(t[0],x),y,gap,gap,B+'22');path([t,[t[0],y+gap],[x,y+gap],pred],B,2)})
       line(t,point(a,pred,fit),B,5)
       mark(point(a,pred,fit),B,8,true)
       echo(t,i?S(13.8,14.24):S(12.95,13.42),gold)
     })
   }
   show(W(12,12.24,13.7,14.12),()=>{
     text('b = '+f(b),886,292,50,wine)
     show(S(12.98,13.4),()=>text('1.5   ≠   2/3',886,376,38,dim))
   })
   show(S(13.81,14.2),()=>{
     for(let i=0;i<2;i++){
       const t=target(i),x=Xpair(b*readings[i]),d=abs(t[0]-x)
       fly([(x+t[0])/2,t[1]+d/2],bowlPoint(b),i?41:-37,S(14.08+i*.21,14.73+i*.21),B)
     }
     text('L(b) = [(b − 1.5)² + (1.5b − 1)²] / 2',349,539,29,wine,'center',594)
   })
 }

 const zoom=S(14.76,16.04),shift=S(15.09,16.19),minB=mix(.51,.79,zoom),maxB=mix(1.55,1.066,zoom)
 const bx=v=>mix(702,109,shift)+mix(445,421,shift)*(v-minB)/(maxB-minB)
 const by=v=>419-272*(v-loss(optimum))/(loss(maxB)-loss(optimum))
 const bowlPoint=v=>[bx(v),by(loss(v))]
 const fp=(i,v)=>[731+i*54,176+522*(1-v)]
 const cell=(m,i,j)=>[130+408*m+29*j,201+29*i]
 function bowl(){
   const u=S(13.84,14.9),fade=S(20.02,20.38),slow=8*S(15.34,16.83)+120*(1-(1-S(17.98,18.88))**.56)
   const k=Math.round(slow),current=bowlData[k],b=u<1?2/3+(1.05-2/3)*S(13.94,14.96):current.b
   const p=bowlPoint(b),fit=bowlData[8]
   show((1-fade)*S(13.92,14.18),()=>{
     path([[bx(minB),111],[bx(minB),451],[bx(maxB),451]],dim,2)
     text('L',bx(minB),79,32,wine);text('b',bx(maxB)+34,451,32,ink)
     const pts=sampleCurve(t=>bowlPoint(mix(minB,maxB,t)))
     const part=.18+u*.82
     const head=trace(pts,part,wine,4);show(1-u,()=>mark(head,wine))
     line(bowlPoint(optimum),[bx(optimum),465],dim,2,[4,5])
     text('12/13',bx(optimum),489,24,dim)
     show(S(14.53,14.93),()=>{
       span([bx(optimum),123],[p[0],123],A,2.2)
       line(p,[p[0],123],A,1.5,[3,4])
       line(p,[bx(minB),p[1]],B,2,[3,5])
       show(W(14.78,15.13,15.66,15.99),()=>label(L('每次縮短 6%','6% closer per step'),(bx(maxB)+bx(minB))/2,550,25,A,437))
     })
     for(let j=0;j<min(k,40);j++){
       if(j!==8)dot(bowlPoint(bowlData[j].b),j<9?4:2.5,A+'98')
     }
     if(k>8){
       const p8=bowlPoint(fit.b)
       dot(p8,8,A,2.6);line(p8,[p8[0],451],A,2,[4,5])
       text('k = 8',p8[0],488,24,A)
     }
     mark(p,A,9)
     show(S(15.84,16.32),()=>{
       text('k = '+k,320,68,34,A)
       text('b ≈ '+f(b,5)+'     L ≈ '+f(current.loss,5),326,550,29,wine)
       if(k<8)echo(p,slow%1,A)
     })
   })
   const pred=S(16.79,17.68),sink=S(18.86,19.62),old=fit.values.map((v,i)=>fp(i,v))
   show((1-fade)*S(16.24,16.86),()=>{
     line([697,176],[1196,176],gold,2,[7,5])
     text('1',672,176,26,gold)
     line([697,437],[1196,437],light,1.6,[5,6]);text('0.5',663,437,25,dim)
     for(let j=0;j<9;j++){
       line(fp(j,.45),fp(j,.435),dim);text(j,fp(j,1)[0],497,24,dim)
     }
     text('h',1198,491,29,B)
     label(L('八步預測','Eight-step forecast'),948,75,27,B)
     const pts=current.values.map((v,i)=>fp(i,v))
     if(k>8){
       path(old,A+'91',2.6,[5,4])
       for(const a of old)dot(a,4,A)
       show(S(18.14,18.58),()=>text('k = 8',1135,137,24,A))
     }
     if(k>8&&sink===0){
       const h=S(18,18.88)
       const tip=pts[8]
       line(old[8],tip,B+'76',2,[4,5]);mark(tip,B,8);echo(tip,h,B)
       text('h = 8     ≈ '+f(current.values[8],5),937,549,29,B)
     }
     if(k===8||sink>0||k<8){
       const fraction=k>8?sink:pred
       const head=trace(pts,fraction,B,4)
       for(let j=0;j<=8*fraction;j++){
         dot(pts[j],6,B)
         if(k>8)line(fp(j,1),pts[j],B+'61',2.4)
       }
       mark(head,B,8)
       if(k>8&&sink===1)span(fp(8,1),pts[8],gold,2.3)
       text('h = '+floor(8*fraction)+'     ≈ '+f(current.values[floor(8*fraction)],5),937,549,29,B)
     }else mark(pts[0],B)
     fly(p,pts[0],81,S(16.31,17.01),A)
   })
   show(W(20.29,20.53,20.81,21.12),()=>{
     for(let i=0;i<2;i++){
       const a=[423,209+182*i],b=[851,a[1]]
       const pos=i?[a,b]:[b,a]
       text('1.5',...pos[0],50,gold);text('1',...pos[1],50,A)
       arrow(add(a,62,0),add(b,-62,0),wine)
       text(i?'b = 2/3':'b = 1.5',637,a[1]-43,30,wine)
     }
     line([810,245],[465,355],gold,2.4,[6,7])
     fly([810,245],[465,355],0,S(20.28,20.89),gold,9)
   })
   if(q>19.9){
     fly(p,[423,209],63,S(19.97,20.48),A,9)
     fly(fp(8,current.values[8]),[851,391],47,S(20.08,20.57),B,9)
     fly([637,209],cell(1,0,0),63,S(20.69,21.12),A,8)
   }
 }
 // The entry colours use signed values. The moving dot product reads an
 // actual column of X and a column of R, then transfers the result into B.
 const count=[81,80,405,54],colors=[A,B,gold,violet]
 const param=(m,j)=>[132+16*([0,11,21,64][m]+j%Math.ceil(count[m]/10)),209+16*floor(j/Math.ceil(count[m]/10))]
 const G=mul(tr(matrix.X),matrix.R)
 function algebra(){
   const grow=S(20.95,21.65),step=S(21.92,22.81),turn=S(22.83,23.17),forward=S(23.08,23.89)
   const phase=8*S(21,23.87),idx=min(7,floor(phase)),toNet=S(23.77,24.4)
   const {X,Y,B:W0,R,C,U,Z,end}=matrix
   const row=idx,channel=min(7,floor(8*(phase%1)))
   show(grow*(1-toNet),()=>{
     for(let m=0;m<3;m++){
       const [a,b,t]=m===0?[X,U,turn]:m===1?[W0,C,step]:q<23?[Y,R,S(21.76,22.18)]:[Z,end,forward]
       for(let i=0;i<(m===1?8:9);i++)for(let j=0;j<8;j++){
         const p=cell(m,i,j),v=mix(a[i]?.[j]??0,b[i]?.[j]??0,t)
         const h=S(20.86+.066*i+.028*m,21.3+.066*i+.028*m)
         const focus=m===0?j===row:m===1?i===row&&j===channel:j===channel
         const size=11.5*h
         if(i===8&&!turn)continue
         show(i===8?turn:1,()=>{
           box(p[0]-size,p[1]-size,2*size,2*size,light+'57')
           show(abs(v),()=>box(p[0]-size,p[1]-size,2*size,2*size,v>0?A:B))
           if(focus)dot(p,14,gold,2.2)
         })
       }
       const name=m===0?(turn>.5?'U':'X'):m===1?(step>.9?'B′':'B'):turn>.5?(forward>.93?'Z′':'Z'):step>.04?'XB − Y':'Y'
       text(name,cell(m,0,3.5)[0],503,32,ink)
     }
     text('×',437,302,44,dim)
     if(q<21.93)text('≈',845,302,42,dim)
     else if(q<23){
       arrow([909,302],[781,302],wine)
       text(f(G[row][channel],2),844,259,24,wine)
       const t=phase%1
       fly(cell(0,channel,row),cell(1,row,channel),92,t,gold)
       fly(cell(2,channel,channel),cell(1,row,channel),92,t,gold)
     }else arrow([781,302],[909,302],A)
     show(1-S(21.71,21.89),()=>label(L('八個分量','Eight channels'),637,92,30,A))
     show(W(21.82,22.13,22.8,23.06),()=>text('B′ = B − η Xᵀ (XB − Y)',636,91,39,wine))
     show(S(22.91,23.27),()=>{
       text('Z′ = Z − η U Xᵀ (S₋ Z − Y)',640,78,37,wine)
       text('Z = UB       X = S₋ U',640,137,27,A)
       fly(cell(1,row,channel),cell(2,row,channel),67,phase%1,A)
     })
   })
   for(let j=0;j<8;j++)fly([637,210],cell(1,j,j),47,S(20.85+j*.046,21.3+j*.05),A,6)
   if(q>=23.64){
     const shrink=S(24.92,25.44)
     for(let i=0;i<4;i++){
       const n=count[i],col=colors[i]
       for(let j=0;j<n;j++){
         const pos=param(i,j),u=S(23.63+i*.14+.39*j/n,24.09+i*.14+.39*j/n)
         if(!u||shrink===1)continue
         const loc=arc(cell(i%3,floor(j/8)%8,j%8),pos,60,u)
         dot(point(loc,[640,311],shrink),5.2*u*(1-shrink),col)
       }
       show(S(24+i*.16,24.4+i*.16)*(1-S(24.99,25.28)),()=>{
         text(n,(param(i,0)[0]+param(i,Math.ceil(n/10)-1)[0])/2,161,31,col)
       })
     }
     show(W(24.27,24.79,24.95,25.19),()=>label(L('循環模型','Recurrent model')+'     81 + 80 + 405 + 54 = 620',641,464,32,wine))
   }
 }

 // Marks represent counts. There is no invented ordering of individual records.
 const orbit=(i,j,r=111)=>polar([233+407*i,305],r,unit(j/128))
 const rowPos=(i,j)=>[168+8*(j%32),166+129*i+11*floor(j/32)]
 const dmd=(j,r=175)=>polar([364,307],r,unit(j/128))
 function outcomes(){
   show(W(25.25,25.47,25.93,26.24),()=>{
     const h=S(25.18,25.85),y=305-134*S(25.59,26.1)
     for(let i=0;i<2;i++){
       const x=640+(i?1:-1)*(103+218*h),col=i?A:B
       text('‖X‖',x,y,47,col)
       show(h,()=>label(i?L('平方','Squared'):L('原分母','Source denominator'),x,y+72,27,col,380))
       if(i)show(h,()=>text('2',x+46,y-24,28,A))
     }
     fly([640,312],[640+103+218*h+46,y-24],58,h,A)
   })
   const start=S(26.1,26.45),tile=S(27.73,28.08),scale=S(28.95,29.79)
   show(start*(1-S(29.7,30.03)),()=>{
     for(let i=0;i<3;i++){
       const center=[233+407*i,305]
       show(1-tile,()=>{
         const turn=S(25.86+i*.18,26.71+i*.18)
         ring(center,111,light)
         label(L('訓練完成','Trained')+'  '+(i+1),center[0],136,25,ink,326)
         show(turn,()=>{
           text('0 / 128',...center,38,B)
           label(L('通過','Passed'),center[0],354,24,B)
         })
         const v=128*S(26.94,27.85)
         if(v<128&&v>0)mark(orbit(i,v,129),gold,6)
       })
       for(let j=0;j<128;j++){
         const t=S(25.77+i*.18+.78*j/128,25.99+i*.18+.78*j/128)
         const u=S(27.83+.32*j/128,28.24+.32*j/128)
         const p=point(orbit(i,j),rowPos(i,j),u)
         dot(arc([640,415],p,33,t),2.45*t,u>.5?A:B)
       }
     }
     show(W(26.79,27.36,27.83,28.23),()=>text('k = 128      h = 128',639,505,35,wine))
     show(S(28.12,28.55),()=>{
       const anchor=v=>503+508*v/mix(.1,1,scale)
       const pers=anchor(.0855933)
       label(L('通過','Passed'),289,88,25,A)
       show(1-S(28.83,29.16),()=>{
         label(L('重複末值','Repeat last')+'   0.0855933',933,89,25,gold)
         line([pers,118],[pers,475],gold,2,[6,4])
       })
       show(S(29.17,29.52),()=>label(L('相對平衡點附近的波動','Relative to fluctuations'),831,89,26,wine))
       for(let i=0;i<3;i++){
         const y=183+i*129,u=S(28.2+i*.09,28.81+i*.09)
         const x=mix(503,mix(anchor(raw[i]),anchor(centered[i]),scale),u)
         text(i+1,99,y,29,dim)
         text('128 / 128',294,y+52,23,A)
         line([503,y],[1011,y],light)
         line([503,y],[x,y],starts[i],4);mark([x,y],starts[i])
         if(scale>0)dot([anchor(raw[i]),y],6,dim,1.8)
         show(u*abs(scale*2-1),()=>text(scale<.5?f(raw[i],7):f(centered[i],6),1123,y,30,starts[i]))
       }
       label(L('每次訓練的中位數','Median per run'),783,535,26,ink)
     })
   })
   if(q<29.64)return
   const ridge=S(30.95,31.78),wrap=S(31.69,32.39)
   for(let j=0;j<128;j++){
     const h=S(29.65+.39*j/128,30.12+.36*j/128)
     const passed=j<70,u=passed?0:S(30.88+.55*(j-70)/58,31.17+.55*(j-70)/58)
     const p=dmd(j,175+(passed?0:34)*(1-u))
     const a=arc(rowPos(j%3,j),p,37,h)
     const s=point(a,waveRing(-j/128),wrap)
     show(h*(1-S(32.03,32.35)),()=>dot(s,3.35,passed||u>.5?A:B))
   }
   show(W(30.07,30.36,31.76,32.14),()=>{
     const c=[364,307],r=175
     ring(c,r,light,1.4);ring(c,r,A,3.4,70/128)
     ring(c,r+34,B,3.4,(1-ridge)*58/128,(70+ridge*58)/128)
     ring(c,r,A,3.4,ridge*58/128,70/128)
     show(abs(1-2*ridge),()=>text(ridge>.5?'128 / 128':'70 / 128',...c,40,A))
     show(1-S(30.92,31.25),()=>label(L('失敗','Failed')+'   58',364,366,27,B))
     show(S(31.28,31.6),()=>label(L('通過','Passed'),364,366,25,A))
     text('DMD',849,153,38,wine)
     text('0.0000033437',850,221,38,ink)
     text('70 / 128',1099,221,26,B)
     show(S(30.88,31.42),()=>{
       arrow([849,270],[849,336],gold,3)
       text('Ridge-DMD',849,388,37,wine)
       text('0.000016307',850,454,38,ink)
       text('128 / 128',1099,454,26,A)
     })
   })
 }
 const waveRing=x=>polar([445,303],169,unit(-x))
 const fourier=(i,x,t)=>amps[i]*mode(fieldModes[i],x,t)
 const sumWave=(x,t)=>amps.reduce((sum,v,i)=>sum+fourier(i,x,t),0)
 const frameDot=i=>[124+i*6.5,367]
 function field(){
   const roll=S(32.09,32.99),separate=S(32.9,33.94),release=S(36.46,37.27)
   const t=.1*(q-31.9)+.79*S(34.81,36.32)
   const x0=118,x1=928,X=x=>x0+(x1-x0)*x
   const centre=i=>mix(303,144+158*i,separate),origin=i=>[1085,centre(i)]
   // Open the seam by reducing curvature. The wave and its reference line
   // share the moving normal, so the seam never crosses itself.
   const unfold=(i,x,z)=>{
     if(roll>=1)return [X(x),centre(i)-z]
     const a=T*(1-roll),theta=(x-.5)*a,r=mix(169*T,x1-x0,roll)/a
     return [mix(445,(x0+x1)/2,roll)+(r-z)*sin(theta),
       centre(i)+r*(cos(theta)-.5*(1+cos(a/2)))-z*cos(theta)]
   }
   const base=(i,x)=>unfold(i,x,0)
   const shape=(i,x)=>unfold(i,x,mix(54,mix(167,103,separate),roll)*mix(sumWave(x,t),fourier(i,x,t),separate))
   show(S(31.9,32.38)*(1-release),()=>{
     for(let i=2;i>=0;i--)show(i?separate:1,()=>{
       const k=fieldModes[i],col=cols[i],p=origin(i),a=centre(i)
       path(sampleCurve(x=>base(i,x),176),light,1.7)
       path(sampleCurve(x=>shape(i,x),208),col,3.6)
       for(let j=0;j<k;j++){
         const x=((t+(j+.25)/k)+1)%1
         line(base(i,x),shape(i,x),col+'88',1.9,[3,5])
         dot(shape(i,x),5.7,col)
       }
       show(S(33.4,33.89),()=>text('k = '+k,69,a,23,col))
       if(i===0){
         for(let j=0;j<2;j++)mark(shape(i,j),gold,7)
         show(1-separate,()=>{
           const pos=shape(i,(t+.85)%1)
           echo(pos,S(32,32.94),gold)
           show(move(roll,.76,1),()=>{
             text('0',X(0),509,25,dim);text('1',X(1),509,25,dim)
             arrow([X(1),490],[X(0),490],gold,2.4)
           })
           label(L('首尾相接','Periodic'),1054,90,24,gold,330)
         })
       }
       const arms=S(33.82+.16*i,34.38+.16*i)
       show(arms,()=>{
         // At x=1 the sine ordinate is the negative screen ordinate of this phasor.
         const a0=T*k*t,amp=103*amps[i],r=amp*exp(-.001*(T*k)**2*t)
         const tip=polar(p,r,a0)
         ring(p,amp,light)
         line(add(p,-61,0),add(p,61,0),light,1.3);line(add(p,0,-60),add(p,0,60),light,1.3)
         path(sampleCurve(v=>polar(p,r,a0-(1-v)*1.3)),col+'87',3)
         line([x1,a+r*sin(a0)],tip,col+'A0',2,[4,5])
         arrow(p,point(p,tip,arms),col,3.8)
         mark(tip,col,5)
         text('×'+f(r/amp,2),1187,a,23,col)
       })
     })
     show(W(32.5,33.15,35.69,36.03),()=>text('c = 1      ν = 0.001',522,546,28,ink))
     show(W(34.7,35.18,36.4,36.9),()=>text('exp[−ν (2πk)² t]',526,62,28,wine))
     show(W(35.83,36.24,36.66,37.16),()=>{
       text('k',211,550,30,ink)
       for(let j=0;j<7;j++){
         const h=S(35.7+j*.088,36.12+j*.088)
         show(h,()=>{
           const k=fieldModes.indexOf(j)
           text(j,309+j*100,550,30,k<0?dim:cols[k])
           if(k>=0)fly(origin(k),[309+j*100,520],12,h,cols[k])
         })
       }
     })
   })
   if(q<36.44)return
   const train=S(36.81,37.56),exit=S(37.74,38.15)
   show(1-exit,()=>{
     for(let j=0;j<160;j++){
       const v=S(36.47+.5*j/160,36.9+.5*j/160)
       const p=point(shape(j%3,j/160),frameDot(j),v)
       show(v,()=>line(add(p,0,-20*v),add(p,0,20*v),j<32?A:B,3.3))
     }
     show(train,()=>{
       label(L('觀測','Observed')+'  32',223,432,25,A)
       label(L('預測','Forecast')+'  128',749,432,25,B)
       text('Δt = 1 / 2048',638,528,29,ink)
       for(let i=0;i<20;i++){
         const p=[151+51*i,206],v=S(36.72+i*.039,37.02+i*.039)
         mark(arc([639,232],p,28,v),i<10?A:B,8)
       }
       label(L('訓練','Training')+'  10',364,139,28,A)
       label(L('預留','Held out')+'  10',889,139,28,B)
       text('(c, ν)',639,273,33,ink)
     })
   })
 }

 const circles=[[342,294],[932,294]]
 const tick=j=>[146+j*82,461]
 function reversal(){
   const open=S(38.02,38.4),start=S(38.09,38.71),morph=S(38.81,39.14)
   const k=Math.round(8+120*start**2),item=bowlData[k]
   for(let i=0;i<3;i++)fly(frameDot(i*60+18),[500+i*140,99],69,S(37.67+i*.08,38.13+i*.08),i===1?gold:A)
   show(open*(1-morph),()=>{
     for(let i=0;i<3;i++){
       const a=[500+i*140,99]
       text(readings[i],...a,41,i===1?gold:A)
     }
     text('k = '+k,640,274,39,wine)
     const y=v=>360-300*(v-.24)/.011,z=v=>381-226*v
     const a=y(item.loss),e=z(item.rmse)
     for(const [i,end]of [a,e].entries()){
       const x=circles[i][0],col=i?B:A,old=i?z(bowlData[8].rmse):y(bowlData[8].loss)
       // Lower loss travels down. Future error travels up.
       const from=i?old:old+91,to=i?end:end+91
       arrow([x,from],[x,to],col,4)
       dot([x,from],7,col,2);mark([x,to],col,9)
       text(f(i?item.rmse:item.loss,5),x+119,to,29,col)
       label(i?L('未來誤差','Future RMSE'):L('觀測損失','Fit loss'),x,519,27,col)
     }
   })
   const reset=S(41.7,42.08)
   for(let i=0;i<2;i++){
     const p=circles[i],a=i?bowlData[128].rmse:bowlData[128].loss
     fly([p[0],i?381-226*a:451-300*(a-.24)/.011],polar(p,144,unit(0)),62,S(38.76+i*.1,39.25+i*.18),i?B:A)
   }
   for(let i=0;i<2;i++){
     const p=circles[i],t=S(39.04+i,39.44+i),a=S(39+i,39.89+i)
     const v=i?2084/6720:92/4608,col=i?B:A
     show(t*(1-reset),()=>{
       ring(p,144,light,8,t)
       ring(p,144,col,13,v*a)
       mark(polar(p,144,unit(v*a)),col,7)
       text(i?'2,084':'92',p[0],p[1]-29,49,col)
       line(add(p,-77,7),add(p,77,7),dim,2)
       text(i?'6,720':'4,608',p[0],p[1]+48,38,ink)
       label(i?L('週期波','Periodic wave'):L('線性系統','Linear system'),p[0],80,27,col)
       if(i)show(a,()=>label(L('全部隨機起點','All random starts'),p[0],497,25,B))
       else label(L('可比較配對','Comparable pairs'),p[0],497,25,A)
       show(S(40.86,41.32),()=>echo(polar(p,144,unit(v*a)),S(40.91+.3*i,41.64+.3*i),col,15))
     })
   }
   show(W(39.08,39.47,41.82,42.19),()=>{
     const d=S(39.13,39.89),up=S(39.98,40.87)
     arrow([562,243],[562,245+85*d],A,4)
     text('L',562,206,32,A)
     arrow([699,330],[699,328-85*up],B,4)
     text('E',699,206,32,B)
     text('8 → 128',633,404,27,ink)
     show(S(40.83,41.66),()=>label(L('包括無噪聲個案','Includes clean observations'),641,556,24,wine))
   })
 }
 function initial(){
   const grow=S(41.98,42.5),load=S(42.9,43.77),collapse=S(43.44,43.89)
   for(let j=0;j<2;j++){
     const col=j?A:gold
     const x=271+612*j
     const curve=v=>[x+261*v,273-72*sin(T*v+1)*(.76+.16*cos(2*T*v))]
     const h=S(41.76+j*.09,42.57+j*.13)
     fly(polar(circles[j],144,unit(j?2084/6720:92/4608)),curve(0),47,h,col,7)
     show(grow*(1-collapse),()=>{
       for(let i=0;i<9;i++){
         const a=curve(i/8)
         const to=[a[0],420]
         show(S(42.14+.08*i,42.49+.08*i),()=>{
           line(a,to,col+'63',1.9,[3,6]);dot(a,5,col)
         })
         const v=clamp(2*load-i*.105)
         if(v>0)mark(point(a,to,v),col,6)
       }
       const moving=trace(sampleCurve(curve),S(42.12+j*.14,42.81+j*.13),col,3.5)
       mark(moving,col,6)
       label(j?L('預訓練起點','Pretrained start'):L('恆等起點','Identity start'),x+130,129,26,col)
       text(j?'θ₀':'I',x-68,270,42,col)
       arrow([x-45,270],[x-6,270],col)
     })
     if(j===0)show(grow*(1-collapse),()=>{
       label(L('一條測試軌跡','One test path'),628,67,26,dim)
       const u=S(42.89,43.59),v=[638,306]
       ring(v,42,light);ring(v,42,violet,4,1-u)
       show(u,()=>text('0',...v,31,violet))
       label(L('記憶歸零','Reset memory'),638,512,25,violet)
     })
     for(let i=0;i<9;i++)fly([x+261*i/8,420],tick(i),35,S(43.51+i*.03,44.07+i*.03),col)
   }
 }
 // Figure 7b. A moving pen follows the guides. Readouts always use an
 // actual discrete budget. The exact same function paints the lab.
 function chart(p){
   const {i,kind,seed,ys,median,base,loops}=sample(p)
   const labMode=!!s.params,col=kind?starts[seed-1]:B
   const grow=labMode?1:S(43.82,44.39),extras=labMode?0:W(46.15,46.53,46.79,47)
   const fade=labMode?0:S(48.73,49.07)
   const range=labMode?(kind?3:5):3+2*S(46.67,47.08)
   const Y=v=>461-(log10(v)+2)*344/range,X=j=>tick(j)[0]
   const arr=v=>v.map((a,j)=>[X(j),Y(a)])
   const cursor=labMode?i:revealBudget(q-42)
   const lead=labMode?8:cursor
   show(1-fade,()=>{
     show(grow,()=>{
       for(let r=0;r<=floor(range);r++){
         const y=Y(10**(r-2))
         line([X(0),y],[X(8),y],light,1.7,[5,6])
         text(String(10**(r-2)),121,y,25,dim,'right',78)
       }
       path([[X(0),108],tick(0),tick(8)],dim,2)
       label(L('中位數','Median')+'   nRMSE',304,65,28,ink)
       label(L('更新次數','Updates')+'   k',454,552,26,ink)
       for(let j=0;j<9;j++)show(labMode?1:S(43.5+j*.089,43.87+j*.089),()=>{
         line(tick(j),add(tick(j),0,8),dim,1.5)
         text(budgets[j],X(j),496,j===i?29:25,j===i?wine:dim)
       })
       const k=labMode?1:S(44.15,44.75)*(1-W(46.84,47,47,47.22))
       show(k,()=>{
         line([X(i),106],tick(i),wine+'80',2,[6,7])
         for(const [a,cc,dash]of [[curves[0],gold,[9,6]],[ys,col,[]]]){
           const pts=arr(a)
           if(lead<8)show(.20,()=>path(pts,cc,3.2,dash))
           const tip=trace(pts,lead/8,cc,4,dash)
           for(let j=0;j<=8;j++)dot(pts[j],4.7,j<=lead?cc:cc+'7F')
           if(lead<8)echo(tip,lead%1,cc)
         }
         dot([X(i),Y(base)],13,gold,3.5)
         mark([X(i),Y(median)],col,8,true)
         if(abs(Y(median)-Y(base))>26)span([X(i),Y(median)],[X(i),Y(base)],violet,1.5)
         if(extras)for(let j=1;j<3;j++)show(extras,()=>{
           const a=arr(curves[j+4]),v=S(45.93+j*.12,46.48+j*.13)
           const tip=trace(a,v,starts[j],2.8)
           mark(tip,starts[j],6)
         })
       })
       show(1-k,()=>{
         const v=S(44.1,44.78)
         arrow([765,459],[765,mix(459,Y(.1),v)],wine)
         text('×10',692,402,28,wine)
       })
       const x=1031
       label(L(...labels[kind])+'   '+seed,x,116,28,col,379)
       text('≈ '+String(median),x,173,39,col)
       line([x-126,208],[x+126,208],col,3.2)
       label(L('恆等起點','Identity'),x,267,27,gold)
       text('≈ '+String(base),x,323,37,gold)
       line([x-126,361],[x+126,361],gold,2.6,[10,6])
       show(1-move(extras,.03,.47),()=>{
         text('k = '+loops,x,407,30,wine)
         label(L('通過','Passed')+'   160 / 160',x,466,25,ink,380)
         label(L('圖 7b','Fig. 7b')+'    h = 128',x,545,24,dim,357)
       })
       show(move(extras,.51,1),()=>{
         for(let j=1;j<3;j++)text((j+1)+'     '+curves[j+4][8],x,382+55*j,29,starts[j])
       })
       if(!labMode){
         const u=S(47.99,48.85)
         for(let j=0;j<160*u;j++)dot([86+4.25*(j%40),539+8*floor(j/40)],2.35,col)
         show(W(47.15,47.45,47.77,48),()=>text('0.98897',656,247,25,B))
         echo([X(8),Y(median)],S(47.91,48.68),B)
       }
     })
   })
 }

 const quant=[.527004,.491229,.482726],qX=v=>206+903*v/.55
 const directX=k=>135+(k+15)*67,cleanLS=1.0954e-14,noisyLS=.0183728
 function quantiles(){
   const u=S(48.99,49.29),exit=S(49.8,50.17)
   for(let j=0;j<3;j++){
     const median=curves[4+j][8]
     show(W(48.54,48.8,48.89,49.1),()=>dot([802,461-(log10(median)+2)*344/5],4,starts[j]))
     fly([802,461-(log10(median)+2)*344/5],[qX(median),177+j*133],75,S(48.78+.04*j,49.24+.04*j),starts[j],6)
   }
   show(u*(1-exit),()=>{
     label(L('預訓練中位數','Pretrained median'),298,86,26,A)
     label(L('第 75 百分位','75th percentile'),960,86,26,gold)
     for(let j=0;j<3;j++){
       const v=curves[j+4][8],y=177+133*j,t=S(48.94+.12*j,49.69+.12*j)
       const p=[qX(v),y],r=[qX(quant[j]),y]
       const head=point(p,r,t)
       line([qX(0),y],[qX(.55),y],light)
       text(j+1,98,y,31,dim)
       line(p,head,starts[j],4);mark(p,starts[j],8);mark(head,gold,9)
       text(v,261,y+42,27,starts[j])
       show(t,()=>text(quant[j],1020,y+42,27,gold))
       fly(head,[directX(log10(cleanLS)),312],65,exit,gold,5)
     }
     text('k = 128      h = 128',639,545,27,dim)
   })
 }
 const validationX=i=>577+252*i
 const valRows=[['恆等','Identity',128,gold],['預訓練 1–3','Pretrained 1–3',128,A],['隨機 1、3','Random 1, 3',32,B],['隨機 2','Random 2',64,B]]
 const photo=[303,303]
 function direct(){
   const x=directX(log10(cleanLS)),end=directX(log10(noisyLS))
   const y=323,fall=S(49.91,50.9),sweep=S(51.04,51.94),fade=S(52.26,52.6)
   show(S(50.08,50.42)*(1-fade),()=>{
     const p=[x,y],r=[end,y]
     line([directX(-15),y],[directX(0),y],dim)
     for(let k=-15;k<=0;k+=3){
       const a=directX(k)
       line([a,y-12],[a,y+12],dim)
       text(k?'10^'+k:1,a,379,24,dim)
     }
     label(L('傅立葉最小平方','Fourier least squares'),638,92,30,wine)
     label(L('預留資料中位數','Held-out median'),636,146,25,dim)
     show(1-sweep,()=>{
       const t=point([directX(0),y],p,fall)
       line(t,[directX(0),y],A+'63',4)
       mark(t,A,9)
     })
     show(S(50.69,50.95),()=>{
       mark(p,A,9)
       text('1.0954 × 10⁻¹⁴',235,239,34,A)
       text('0%',x,458,32,A)
       show(sweep,()=>{
         text(noisyLS,1017,239,34,B)
         text('5%',end,458,32,B)
         label(L('相對訓練波動 RMS 的噪聲','Noise relative to training fluctuation RMS'),639,544,24,dim)
       })
     })
     if(sweep>0){
       const head=point(p,r,sweep)
       line(p,head,B,4);dot(head,10,B)
       trail(h=>point(p,r,h),sweep,B,7)
     }
     const test=S(51.95,52.5)
     show(test,()=>{
       const at=point(r,p,test)
       line(add(at,0,-65),add(at,0,-19),wine,3);arrow(add(at,0,-41),add(at,0,-12),wine)
       line(add(p,-19,-19),add(p,19,19),B,4);line(add(p,19,-19),add(p,-19,19),B,4)
     })
   })
   const exit=S(53.77,54.14)
   show(S(52.54,52.87)*(1-exit),()=>{
     label(L('驗證選 k','Validation selects k'),275,91,28,wine)
     for(let j=0;j<3;j++)text(['0%','1%','5%'][j],validationX(j),91,28,dim)
     for(let i=0;i<4;i++){
       const [zh,en,num,col]=valRows[i],y=188+i*101,t=S(52.53+.21*i,53.31+.21*i)
       label(L(zh,en),264,y,26,col,417)
       const p=[validationX(0),y],r=[validationX(2),y]
       line(p,r,light,2,[3,5]);line(p,point(p,r,t),col,2.5)
       for(let j=0;j<3;j++){
         const pos=[validationX(j),y]
         show(move(t,.38*j,.21+.38*j),()=>{
           dot(pos,36,paper);ring(pos,35,col,2.3);text(num,...pos,26,col)
         })
       }
       if(t<1&&t>0)mark(point(p,r,t),col,6)
       if(exit)fly(p,photo,43,exit,col)
     }
   })
 }
 const aliasPt=(v,r=153)=>polar(photo,r,-PI/2-v.angle)
 function aliases(){
   const interval=clockTime(q-54),grow=S(54.04,54.57),exit=S(60.71,61.12)
   const state=[snapshot(20,interval),snapshot(84,interval)],both=abs(interval-Math.round(interval))<1e-7
   const mid=abs(interval-1.5)<1e-8,X=x=>571+x*626,Y=v=>314-v*119
   const pieces=state.map(v=>sampleCurve(x=>[X(x),Y(v.wave(x))],160))
   show(grow*(1-exit),()=>{
     ring(photo,153,light,3)
     for(let j=0;j<16;j++)line(polar(photo,146,unit(j/16)),polar(photo,160,unit(j/16)),dim)
     line([X(0),Y(0)],[X(1),Y(0)],dim,1.6)
     const separation=S(57.98,58.75)*(1-S(59,59.67))
     show(separation,()=>path([...pieces[0],...[...pieces[1]].reverse()],wine+'1D',1,[],true))
     for(let i=1;i>=0;i--){
       const v=state[i],col=i?gold:A,p=aliasPt(v)
       const sweep=v.angle/T,r=153+(i?18:-18)
       path(sampleCurve(t=>polar(photo,r,-PI/2-t*v.angle),174),col,3)
       const tail=min(.16,sweep)
       for(let j=0;j<12;j++)dot(polar(photo,153,-PI/2-v.angle+T*tail*j/12),6-j*.43,col+'67')
       line(photo,p,col,2.7,i?[5,5]:[])
       dot(p,i?15:8,col)
       const tip=trace(pieces[i],grow,col,i?6.3:3.3,i?[]:[10,5])
       if(grow<1)mark(tip,col,6)
       show(S(54.68+i*.32,55.27+i*.38),()=>text('c = '+(i?84:20),733+i*298,495,32,col))
       // Project the phase onto a sine zero at x = c t (mod 1).
       const x=(v.angle/T)%1
       dot([X(x),Y(0)],i?9:5,col)
       if(q<57&&q>=54.9)line(p,[X(x),Y(0)],col+'67',1.5,[5,7])
     }
     show(1-S(59.87,60.16),()=>{
       label(L('獨立取樣對照','Separate sampling check'),306,72,25,ink,500)
       text('Δt = 1 / 64',889,81,32,wine)
       if(q>55.7)text('(84 − 20) / 64 = 1',299,528,32,gold)
       if(q>=56.61)label(both?L('重合','Coincident'):mid?L('相差半圈','Half a lap apart'):L('兩幀之間','Between samples'),888,550,26,mid?B:A)
     })
     if(q>=56.64&&q<60.1){
       const h=q<58?S(56.8,57.84):q<59?S(58.11,58.96):S(59.16,59.94)
       const a=[X(h),Y(state[0].wave(h))],b=[X(h),Y(state[1].wave(h))]
       line([X(h),159],[X(h),450],wine+'7D',1.9,[4,5])
       line(a,b,wine,3.1);dot(b,10,gold);dot(a,6,A)
       if(both)echo(aliasPt(state[0]),h,A,15)
     }
     const zoom=S(60.09,60.86)
     show(zoom,()=>{
       label(L('主實驗','Main study')+'   Δt = 1 / 2048',321,83,25,A)
       span([X(0),86],[X(1),86],gold)
       text('1 / 64',887,51,26,gold)
       for(let j=0;j<=32*zoom;j++){
         const x=X(j/32)
         line([x,103],[x,133],A,2.3)
       }
       text('32 × (1 / 2048)',888,546,28,A)
     })
   })
 }
 function records(){
   const fade=S(62.52,62.93),repeat=S(61.87,62.68)
   const data=[['LDS',28761/77184,'28,761 / 77,184'],['AD',2558/62400,'2,558 / 62,400']]
   for(let i=0;i<2;i++){
     const [tag,share,legend]=data[i],u=S(60.79+.17*i,61.28+.14*i)
     const a=S(61.02+i*.17,61.71+.17*i),p=[314+i*650,272]
     show(u*(1-fade),()=>{
       const center=point(photo,p,u)
       ring(center,144,light,10);ring(center,144,B,13,share*a)
       mark(polar(center,144,unit(share*a)),B,7)
       show(move(u,.67,.96),()=>{
         text(tag,center[0],center[1]-28,38,ink)
         text(legend,center[0],center[1]+31,28,B)
         show(1-repeat,()=>label(L('失敗紀錄','Failures'),p[0],471,25,B))
       })
     })
   }
   show(W(61.12,61.59,61.99,62.42),()=>label(L('兩個案例採用不同失敗準則','Different failure criteria'),640,543,26,dim))
   show(repeat*(1-fade),()=>{
     const curve=sampleCurve(t=>[295+290*t,500-32*sin(t*2.7*PI)])
     path(curve,A,3.5)
     const tip=curve.at(-1)
     for(let j=0;j<6;j++){
       const p=[716+j*49,484+42*(j%2)]
       const v=S(61.96+j*.095,62.37+j*.095)
       line(tip,point(tip,p,v),dim,1.7)
       dot(point(tip,p,v),7,wine)
     }
     label(L('一條軌跡','One path'),180,506,24,A,225)
     label(L('相關評分','Linked scores'),1101,504,24,wine,269)
   })
   for(let i=0;i<2;i++)fly([314+i*650,128],[1012,189+236*i],46,S(62.62+.12*i,63.18+.12*i),i?B:A)
   const end=S(62.83,63.32)
   show(end,()=>{
     const h=S(63.24,63.94),k=S(62.86,63.66)
     const a=[1012,189],b=[1012,425]
     for(const [i,p]of [a,b].entries())dial(p,71,8*(i?h:k),i?B:A,i?'h':'k')
     const curve=seq(13).map(j=>obs(j-12)),pred=seq(9).map(future)
     line([88,306],[888,306],light);line([568,136],[568,471],dim,1.7,[5,5])
     path(curve,A,4);for(const p of curve)dot(p,5.5,A)
     mark(along(curve,k*12),A)
     const tip=trace(pred,h,B,4);mark(tip,B)
     const clean=seq(9).map(j=>[568+40*j,306-145*signal(j)])
     trace(clean,h,gold,3,[5,5])
     for(let j=1;j<=8*h;j++)line(pred[j],clean[j],gold,2)
     label(L('擬合','Fit')+' ?',302,93,28,A)
     label(L('預測','Forecast')+' ?',722,93,28,B)
     show(S(63.41,63.89),()=>label(L('辨識規律','Identify the law')+' ?',495,529,29,wine))
   })
 }
 if(s.params)return chart(s.params)
 if(q<10.01)wave()
 if(q>=9.83&&q<15.53)show(W(9.82,10.02,14.83,15.53),pairs)
 if(q>=13.84&&q<21.2)bowl()
 if(q>=20.77&&q<26.25)algebra()
 if(q>=24.89&&q<32.43)outcomes()
 if(q>=31.82&&q<38.5)field()
 if(q>=37.67&&q<42.6)reversal()
 if(q>=41.62&&q<44.2)initial()
 if(q>=43.44&&q<49.36)chart(filmState(q-42))
 if(q>=48.54&&q<50.37)quantiles()
 if(q>=49.9&&q<54.37)direct()
 if(q>=53.74&&q<61.37)aliases()
 if(q>=60.69)records()
}
