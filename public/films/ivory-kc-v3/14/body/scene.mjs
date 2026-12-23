/** Dimensionless numerical audit. Archived outcomes and independently reconstructed fixed-step paths. */
import {eps,steps,ref,early,stats,events,reducedEvent,checks} from './data.mjs'
const {min,max,abs,hypot,cos,sin,PI}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const mix=(a,b,u)=>a+(b-a)*u
const seq=n=>Array.from({length:n},(_,i)=>i)
function move(q,a,b){const x=clamp((q-a)/(b-a));return x*x*(3-2*x)}
const f=(n,d=3)=>n.toFixed(d)
const fmt=x=>x===0?'0':abs(x)<.0001?x.toExponential(2):x.toPrecision(4)
const epsLabel=['1','0.3','0.1','0.03','0.01','0.003','1e−3','1e−4','1e−5','1e−6']
const RK=[['可行','Feasible'],['有負值','Negative state'],['失敗','Failed']]
const vname=['s','c','p']
const labels=[['加權誤差','Weighted error'],['原始 c 誤差','Raw c error'],['p 的過線時間','Threshold crossing']]
export const defaults={ei:9,si:3,mode:0,time:100}
export function ap(v,h,e){
  const [s,c,p]=v
  const den=e+h*(s+1+e)+h*h*.6
  const z=(e*c*(1+h)+h*s)/den
  return [s+e*c-(e+h*.6)*z,z,p+h*.6*z]
}
export function be(v,h,e){
  const [s,c,p]=v
  let a=0,b=1
  for(let k=0;k<80;k++){
    const z=(a+b)/2,r=s+e*c-(e+h*.6)*z
    if(e*(z-c)-h*(r-(r+1)*z)<=0)a=z
    else b=z
  }
  const z=(a+b)/2
  return [s+e*c-(e+h*.6)*z,z,p+h*.6*z]
}
const cache=new Map()
export function series(ei,si){
  if(!Number.isInteger(ei)||ei<0||ei>9||!Number.isInteger(si)||si<0||si>3)throw Error('Outside fixed grid')
  const id=4*ei+si
  if(cache.has(id))return cache.get(id)
  const e=eps[ei],h=steps[si],total=Math.round(4/h),data=stats[ei][si]
  const truth=seq(total+1).map(i=>ref[ei][i*160/total])
  const paths=[ap,be].map((update,m)=>{
    const states=[[1,0,0]]
    for(let i=0;i<total;i++)states.push(update(states[i],h,e))
    const diffs=states.map((v,i)=>v.map((r,j)=>abs(r-truth[i][j])))
    const terms=diffs.map(([s,c,p])=>[s,e*c,p])
    const errors=terms.map(x=>max(...x))
    const raw=diffs.map(x=>x[1])
    return {states,diffs,terms,errors,raw,maxError:data[m],event:data[m+2],maxRaw:data[m+5]}
  })
  const value={ei,si,e,h,total,truth,paths,event:events[ei],rk:['PASS','NEGATIVE_STATE','FAILED_NONFINITE'].indexOf(data[4]),ratio:data[0]/data[1]}
  cache.set(id,value)
  return value
}
export function sample(p){
  const s=series(p.ei,p.si),i=Math.round(p.time*s.total/100)
  const values=s.paths.map(t=>[t.errors[i],t.raw[i],t.states[i][2]][p.mode])
  const scores=s.paths.map(t=>[t.maxError,t.maxRaw,t.event][p.mode])
  return {...s,i,values,scores,t:s.h*i}
}
export const lab={
  title:['步長和尺度分開改','Vary step and scale separately'],chapter:3,
  intro:['先固定步長，改變 ε。再固定 ε，將步長減半。切換加權誤差、原始 c 誤差或過線時間。數字來自固定網格，連線只引導視線。',
    'Hold the step fixed and change ε. Then fix ε and halve the step. Compare the weighted error, the raw c error or a crossing time. Lines connect grid samples.'],
  controls:[
    {key:'ei',label:['尺度參數 ε','Scale ε'],options:eps.map((v,i)=>[i,String(v),String(v)])},
    {key:'si',label:['步長 h','Step h'],options:steps.map((v,i)=>[i,String(v),String(v)])},
    {key:'mode',label:['觀察量','View'],options:labels.map((v,i)=>[i,...v])},
    {key:'time',label:['沿時間軸移動','Time cursor'],min:0,max:100,step:5}
  ].map(x=>({...x,value:defaults[x.key]})),
  format(key,n){return key==='time'?'t = '+f(.04*n,1):String(n)},
  readout(p){
    const {scores,values,t,total,rk,event,ratio}=sample(p)
    const nums=v=>'AP '+fmt(v[0])+' · BE '+fmt(v[1])
    const raw=p.mode===1,quotient=f(raw?scores[0]/scores[1]:ratio,4)
    return [total+' 步。t = '+f(t,1)+'，'+nums(values)+'。'+(p.mode===2?'過線時間 '+nums(scores)+'，參考 '+fmt(event):'全程最大值 '+nums(scores))+'。'+(raw?'原始 c':'加權')+'誤差比 AP / BE = '+quotient+'。固定步長 RK4 '+RK[rk][0]+'。',
      total+' steps. At t = '+f(t,1)+', '+nums(values)+'. '+(p.mode===2?'Crossing time '+nums(scores)+', reference '+fmt(event):'Maximum over all samples '+nums(scores))+'. '+(raw?'Raw c':'Weighted')+' error ratio AP / BE = '+quotient+'. Fixed RK4 · '+RK[rk][1]+'.']
  }
}
// Apportion the last displayed units by largest remainder to keep the sum exact.
export function shares(v,places){
  const m=10**places,r=v.map(x=>Math.floor(m*x))
  const order=v.map((x,i)=>[i,x*m-r[i]]).sort((a,b)=>b[1]-a[1])
  const count=m-r.reduce((a,b)=>a+b,0)
  for(let j=0;j<count;j++)r[order[j][0]]++
  return r.map(x=>f(x/m,places))
}

// Ivory body. One continuous performance coordinate keeps every cue, seek,
// and chapter landing tied to the same geometry. The lab uses the same plot.
export const nativePalette=true
export function filmCase(ei=9,si=3,mode=0,time=100){return {ei,si,mode,time}}
const ink='#231F23',dim='#645659',A='#00647A',mint='#086C56',B='#A12B4B',wine='#7A1E3A',
      gold='#8D5907',paper='#FBF6E9',violet='#514287',light='#D6C8B7'
const vcol=[A,B,mint],names=['s','εc','p'],offset=[0,10,21,32,42,53]
const point=(p,r,h)=>[mix(p[0],r[0],h),mix(p[1],r[1],h)]
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const polar=(p,r,t)=>add(p,r*cos(t),r*sin(t))
const arc=(a,b,h,u)=>add(point(a,b,u),0,-4*h*u*(1-u))
const compact=(n,k=4)=>String(+n.toFixed(k))
const select=(i,t)=>min(i-1,Math.floor(t*i))
const along=(a,v)=>point(a[Math.floor(v)],a[min(a.length-1,1+Math.floor(v))],v%1)
const cell=(i,j)=>[242+104*i,177+91*j]
const rho=i=>series(i,3).ratio
const order=i=>Math.log2(stats[i][2][0]/stats[i][3][0])
const V=[[118,467],[374,85],[630,467]],at=w=>[0,1].map(j=>V.reduce((s,p,i)=>s+p[j]*w[i],0))
const shape=t=>[(1-t)**2,2*t*(1-t),t*t]
const scale=(v,e)=>[v[0],e*v[1],v[2]]
const home=[1,0,0]
const weightedMax=checks.ap_uniform_weighted_error_at_finest_step
const crossingGap=i=>abs(stats[i][2][2]-events[i])

export function draw(c,s){
 const q=s.params?42:offset[s.chapter]+s.cue+s.u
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
 function axis(x,y,w,h,top,xmax,xt,yt,yd=v=>String(v),xtitle='t'){
   const X=v=>x+w*v/xmax,Y=v=>y-h*v/top
   for(const v of yt){
     if(v)line([x,Y(v)],[x+w,Y(v)],light,1,[4,7])
     text(yd(v),x-18,Y(v),23,dim,'right',105)
   }
   for(const v of xt){
     line([X(v),y],[X(v),y+6],dim,2)
     text(v,X(v),y+27,22,dim)
   }
   path([[x,y-h],[x,y],[x+w,y]],dim,2);text(xtitle,x+w+30,y,27,ink)
   return {X,Y}
 }
 function power(prefix,n,x,y,size,col){
   const base=prefix+' × 10'
   text(base,x-18,y,size,col)
   text('−'+n,x-16+c.measureText(base).width/2,y-size*.37,size*.7,col,'left')
 }
 function strip(w,x,y,width,h,digits,k=1){
   const strings=shares(w,digits)
   let edge=x
   for(const [j,v]of w.entries()){
     box(edge,y,width*v,h,vcol[j])
     if(j>0)line([edge,y],[edge,y+h],paper,1.5)
     edge+=width*v
     show(k,()=>text(strings[j],x+width*(j+.5)/3,y+h+32,26,vcol[j]))
   }
 }
 // An area decomposition of the simplex has exactly the indicated shares.
 function triangle(a,b,second,guides,tail,tint=1){
   const p=at(a),r=at(b)
   for(let i=0;i<3;i++){
     const x=V[(i+1)%3],y=V[(i+2)%3],color=vcol[i]
     path([x,y,p],color+'19',1,[],true)
     for(let k=1;k<5;k++)line(point(x,V[i],k/5),point(y,V[i],k/5),color+'39',1.1)
     line(x,y,color,2.5)
     line(x,p,color+'72',1.6)
     const w=point(x,y,.5)
     show(guides,()=>line(p,point(p,w,guides),color+'91',1.7,[5,7]))
     text(names[i],V[i][0],V[i][1]+(i===1?-36:37),31,color)
   }
   if(tail)path(tail,gold,3)
   show(second,()=>{line(p,r,wine,3,[7,6]);mark(r,A,9)})
   mark(p,gold,10,true)
   show(tint,()=>{
     text('s + εc + p = 1',936,119,42,wine)
     for(const [j,state]of [a,b].entries()){
       const y=211+144*j
       show(j?second:1,()=>{
         strip(state,766,y,394,32,2)
         mark([726,y+16],j?A:gold,9,!j)
         text('1',1191,y+16,25,dim)
         span([766,y-12],[1160,y-12],dim,1.7)
       })
     }
   })
 }
 function opening(){
   const go=S(1.91,3.16),returnHome=S(4.69,5.17)
   const v=(.26+.74*S(-.05,1.51))*(1-S(1.54,1.99))+.85*go
   const a=shape(v*(1-returnHome)),b=shape(.55*go*(1-returnHome))
   const p=at(a),r=at(b),lens=S(3.03,3.98)*(1-returnHome)
   show(1-S(4.94,5.24),()=>{
     triangle(a,b,S(1.96,2.34),1-S(.78,1.54),seq(91).map(i=>at(shape(v*(1-returnHome)*i/90))),1-S(4.68,5.04))
     show(S(1.98,2.21),()=>path(seq(70).map(i=>at(shape(.55*go*(1-returnHome)*i/69))),A,2,[4,6]))
     show(lens,()=>{
       const a=[773,518],b=add(a,hypot(p[0]-r[0],p[1]-r[1]),0)
       span(point(p,a,lens),point(r,b,lens),wine)
       show(S(3.78,4.17),()=>text('Δ ≠ 0',1086,518,33,wine))
     })
     echo(p,S(4,4.61),gold,14);echo(r,S(4.26,4.83),A,14)
   })
   fly(V[0],[135,112],39,S(4.99,5.47),gold)
   const r0=series(2,0),states=r0.paths[0].states
   const t=S(5.27,6.94),step=20*t,collapse=S(6.78,7.47)
   const route=(j,i)=>[135+48*i,487-375*states[i][j]]
   show(S(5.23,5.51)*(1-S(6.9,7.4)),()=>{
     axis(135,487,960,375,1,4,[0,1,2,3,4],[0,.5,1])
     text('AP     ε = 0.1      h = 0.2',620,60,33,ink)
   })
   for(let j=0;j<3;j++){
     const col=vcol[j],points=seq(21).map(i=>point(route(j,i),cell(2,0),collapse))
     show(S(5.17,5.48)*(1-S(7.35,7.57)),()=>{
       const head=trace(points,t,col,3.3)
       for(let k=0;k<=step;k++)dot(points[k],4.3,col)
       mark(head,col,6.8)
       show(S(6.13,6.77)*(1-S(6.8,7.13)),()=>text(vname[j],1156,route(j,20)[1]+[-9,13,0][j],29,col))
       if(step<20&&collapse<.01){
         const k=Math.floor(step)
         line(points[k],points[k+1],col+'80',2,[4,4])
       }
     })
   }
 }
 function preview(){
   const out=S(9.63,10.19)
   show(S(7.18,7.59)*(1-S(9.63,9.96)),()=>{
     text('ε',126,90,32,wine)
     for(const i of seq(10))text(epsLabel[i],cell(i,0)[0],90,23,dim)
     for(const j of seq(4))text('h = '+steps[j],126,cell(0,j)[1],25,ink)
     show(W(7.88,8.22,8.95,9.19),()=>text('s + εc + p = 1',640,553,32,mint))
     show(S(9.06,9.61),()=>text('E(AP) > E(BE)     10 / 10',640,553,32,B))
   })
   for(const i of seq(10))for(const j of seq(4)){
     const arrive=S(7.07+.034*i+.064*j,7.43+.034*i+.064*j)
     const sweep=S(7.95+.064*i,8.29+.064*i)
     const lose=j===3?S(8.91+.078*i,9.19+.078*i):0
     const p=point(point(cell(2,0),cell(i,j),arrive),V[0],out)
     show(arrive*(1-S(10.07,10.23)),()=>{
       const h=18*(1-out)
       if(h>.1)path([add(p,-h,h*.7),add(p,0,-h*.73),add(p,h,h*.7),add(p,-h,h*.7)],light,1.6)
       dot(add(p,0,2),6,mint)
       echo(p,sweep,mint,8)
       show(lose*(1-out),()=>{line(add(p,-16,26),add(p,16,26),B,3);dot(p,23,B,2.2)})
     })
   }
 }
 // The same starting corner is a point in the (s,c) plane. A saved
 // initial segment opens horizontally to display its actual output times.
 function layer(){
   const go=S(11.36,12.32)
   const X=x=>665+458*x,Y=z=>466-650*z
   const base=[X(1),Y(0)],high=[X(1),Y(.5)]
   show(S(9.92,10.39)*(1-move(go,0,.55)),()=>{
     for(let j=0;j<3;j++){
       line(V[j],V[(j+1)%3],vcol[(j+2)%3],2.6)
       text(vname[j],V[j][0],V[j][1]+(j===1?-36:36),29,vcol[j])
     }
     echo(V[0],S(10.96,11.67),gold,15)
     text('(1, 0, 0)',287,417,34,A)
   })
   const baseX=mix(932,311,go)
   show(S(10.01,10.74)*(1-S(16.54,17.16)),()=>{
     for(const [j,equation] of ['s′ = −s + (s + 0.4)c','ε c′ = s − (s + 1)c','p′ = 0.6c'].entries()){
       const y=162+121*j
       show(S(10+.17*j,10.54+.17*j)*(j===1?1:1-.74*S(12,12.93)),()=>{
         text(equation,baseX,y,35,vcol[j])
       })
     }
     const bar=S(12.09,12.64)*(1-S(13.86,14.46))
     show(bar,()=>line([182,307],[182+43*bar,307],gold,3))
     show(W(12.28,12.89,14.27,14.58),()=>{
       const n=min(2,max(0,Math.floor((q-12.86)/.53)))
       text('ε = '+epsLabel[[2,4,7][n]],303,526,31,gold)
     })
     show(S(14.51,14.94),()=>text('s − (s + 1)c = 0',304,496,32,ink))
   })
   const transition=S(16.61,17.48),start=point(V[0],base,go)
   show(S(10.02,10.24)*(1-S(16.8,17.4)),()=>mark(start,gold,9,true))
   show(S(11.99,12.42)*(1-S(16.58,17.15)),()=>{
     axis(665,466,458,365,365/650,1,[0,.5,1],[0,.25,.5],String,'s')
     text('c',666,67,30,B)
     const length=S(12.61,14.97)
     path(seq(121).map(i=>{const z=1-i*length/120;return [X(z),Y(z/(z+1))]}),mint,3.6)
     show(S(14.39,14.94),()=>text('c = s / (s + 1)',924,61,34,mint))
     // Each of the three traversals covers the same 0.1 time window.
     for(const [j,id]of [2,4,7].entries()){
       const series=early[id].map(v=>[X(v[0]),Y(v[1])])
       const a=12.86+j*.53,u=S(a,a+.46)
       show(S(a,a+.058)*(1-S(a+.455,a+.53)),()=>{
         const head=trace(series,u,gold,3.2)
         for(let i=0;i<=20*u;i++)dot(series[i],3,gold)
         mark(head,gold,7,true)
       })
     }
     const close=S(15,15.81)
     show(close,()=>{
       mark(high,mint,8)
       span(add(base,53,0),point(add(base,53,0),add(high,53,0),close),B)
       const i=select(3,S(15.91,16.68))
       text('ε = '+epsLabel[[2,4,7][i]],303,555,26,gold)
     })
   })
   const end=[128,474],endHigh=[128,139]
   const P=point(base,end,transition),Q=point(high,endHigh,transition)
   show(W(15,15.81,17.73,18.03),()=>text('Δc(0) = 0.5',mix(919,305,transition),555,30,B))
   show(S(16.52,16.87)*(1-S(20.54,21.03)),()=>{
     span(P,Q,B);mark(Q,mint,7);mark(P,gold,7,true)
   })
   const open=S(17.18,17.59),transfer=S(20.55,21.19)
   show(open*(1-transfer),()=>{
     axis(128,474,739,368.5,.55,.1,[0,.025,.05,.075,.1],[0,.25,.5])
     text('c',112,64,30,B)
     text('Δt = 0.005',526,64,31,ink)
   })
   for(const [j,id]of [2,4,7].entries()){
     const col=[A,mint,gold][j],u=S(17.24+.099*j,18.18+.088*j),fold=S(20.54+j*.06,21.11+j*.046)
     const points=early[id].map((v,i)=>point([128+739*i/20,474-670*v[1]],[401,138],fold))
     show(S(17.24+.099*j,17.5+.099*j)*(1-S(21.01,21.27)),()=>{
       const head=trace(points,u,col,3,j===2?[6,5]:[])
       for(let i=0;i<=20*u;i++)dot(points[i],3.7,col)
       mark(head,col,6.3,j===2)
       show((1-transfer)*S(17.4,17.96),()=>{
         const y=324-j*91
         line(head,[959,y],col+'95',1.65,[4,6])
         text('ε = '+epsLabel[id],1087,y,28,col)
       })
     })
   }
   const zoom=W(18.09,18.54,18.9,19.25)
   show(zoom,()=>{
     box(128,136,739/20,338,gold+'29')
     span([128,111],[128+739/20,111],gold)
     text('?',147,279,33,gold)
     label(L('兩點之間','Between saved points'),526,558,24,gold)
   })
   const weight=S(19.04,20.86),e=10**(-6*S(19.78,20.71))
   show(weight*(1-S(20.82,21.17)),()=>{
     text('s + εc + p = 1',1068,404,28,wine)
     text('Δc(0) = 0.5',275,557,30,B)
     text('ε × 0.5 = '+fmt(.5*e),879,557,30,A)
     span([931,465],[931+248*e,465],A,4)
     mark([931+248*e,465],gold,5,true)
   })
 }
 // Open the first update as a fraction. The denominator is built out of
 // positive pieces before the numerator is compared on the same scale.
 function update(){
   const h=.2,e=.3,first=ap(home,h,e),D=e+h*(2+e)+.6*h*h,N=h
   const xs=[209,401,593],cy=138,ny=349
   const transfer=S(26.52,27.46)
   show(S(20.94,21.31)*(1-S(26.55,27.18)),()=>{
     text('ε = 0.3      h = 0.2',395,55,31,ink)
     for(const [i,x] of xs.entries()){
       const col=vcol[i],u=S(21.16+.11*i,21.71+.136*i)
       text(vname[i],x,95,25,col)
       text(f(home[i]),x,cy,31,col)
       if(u>0)arrow([x,176],[x,176+132*u],col,3.5)
       show(u,()=>text(f(first[i]),x,ny,31,col))
       echo([x,ny],S(21.54+.105*i,22.07+.115*i),col,27)
     }
     show(W(21.19,21.94,22.83,23.12),()=>{
       const p=point([905,223],[877,223],S(22,22.7)),q=point([1014,223],[1050,223],S(22,22.7))
       text('s',...p,43,A);text('×',956,223,34,ink);text('c',...q,43,B)
       const k=S(22.15,22.94)
       fly([209,167],p,-49,k,A);fly([401,326],q,25,k,B)
       show(k,()=>{label(L('舊','old'),876,280,23,A);label(L('新','new'),1050,280,23,B)})
     })
     const fx=948
     show(S(23,23.48),()=>{
       text('c₁ = N / D',fx,93,38,B)
       text('N = εc(1 + h) + hs',fx,181,31,ink)
       text('D = ε + h(s + 1 + ε) + 0.6h²',fx,269,31,gold)
       fly([fx-27,114],[401,344],54,S(23.19,23.9),B)
     })
     show(W(23.53,23.98,25.63,25.94),()=>{
       const x=216,y=439,k=1022,part=S(24.91,25.82)
       const pieces=[e,h*(2+e),.6*h*h]
       let edge=x
       for(const [j,z]of pieces.entries()){
         const u=S(23.61+.375*j,23.985+.375*j)
         box(edge,y,k*z*u,32,[gold,gold+'A7',gold+'70'][j])
         if(u>0)line([edge,y],[edge,y+32],paper,2)
         edge+=k*z
       }
       text('D',150,y+16,29,gold)
       text('0',x,y+68,23,ink)
       show(S(24.37,24.93),()=>text(f(D)+' > 0',edge,y+68,28,gold))
       show(part,()=>{
         box(x,y,part*N*k,32,B)
         show(move(part,.44,.86),()=>text('N = '+f(N),x+part*N*k,y+68,28,B))
         text('0 ≤ c₁ ≤ 1',1110,454,28,mint)
        text('D − N = ε(1 + h)(1 − c) + h + 0.6h² ≥ 0',638,554,27,ink)
       })
     })
     show(S(25.91,26.18),()=>{
       text('p₁ = p + 0.6h c₁ ≥ 0',314,475,31,mint)
       text('D s₁ = s [ε + h(s + 1)] + εch(s + 0.4) ≥ 0',860,475,29,A)
       fly([950,279],[608,440],46,S(26.07,26.67),gold)
     })
   })
   const x=132,width=1016
   const pos=t=>[x+width*t,137]
   for(let i=0;i<3;i++)fly([xs[i],ny],pos([first[0]/2,first[0]+e*first[1]/2,1-first[2]/2][i]),80,transfer,vcol[i])
   const progress=19*S(27.76,28.98),sampled=series(1,0).paths[0].states
   const tick=Math.floor(progress)+1,z=progress%1
   const sharesNow=sampled[tick].map((v,j)=>mix(v,sampled[min(20,tick+1)][j],z)*(j===1?e:1))
   show(S(26.97,27.35)*(1-S(28.85,29.31)),()=>{
     text('s + εc + p = 1',640,58,37,wine)
     strip(sharesNow,x,118,width,41,4)
     for(const [j,name]of names.entries())text(name,x+width*(j+.5)/3,234,27,vcol[j])
     const u=S(27,27.87)
     for(const [j,word]of ['εΔc','0.6h c₁'].entries()){
       const a=335+j*607,col=vcol[j+1],y=344
       text('− '+word,a-103,y,30,col)
       text('+ '+word,a+103,y,30,col)
       for(const sign of [-1,1]){
         const p=[a+sign*103,y+36],mid=[a,y+36]
         arrow(p,point(p,mid,u),col,3.4)
       }
       echo([a,y+36],move(u,.54,1),col)
     }
     show(S(27.64,28.14),()=>text('Δs + εΔc + Δp = 0',640,441,35,mint))
     show(S(28.16,28.83),()=>power('max |Δ| ≈ 4.22',15,640,544,30,gold))
   })
   for(let j=0;j<2;j++)fly([335+607*j,380],[407,182+121*j],54,S(28.88+.09*j,29.37+.08*j),vcol[j+1])
   const retreat=S(29.87,30.58),vanish=S(31.47,32.21)
   const shrink=S(29.15,30.26),ee=.3*10**(-6*shrink)
   const c1=ap(home,h,ee)[1],star=1/(2+.6*h)
   show(S(29.04,29.38)*(1-vanish),()=>{
     text('h = 0.2',321,72,31,A);text('ε → 0',914,72,34,B)
     text('c₁ =',217,245,38,ink)
     line([333,245],[1043,245],ink,3.8)
     show(1-retreat,()=>{
       text('εc(1 + h)  +',478,186,32,B);text('ε(1 + h)  +',478,304,32,B)
     })
     const xx=mix(821,683,retreat)
     text('hs',xx,186,35,A)
     text('h(s + 1 + 0.6h)',xx,304,33,A)
     const ruler=v=>[160+1790*v,451]
     line(ruler(0),ruler(.5),light,2.6)
     line(ruler(star),ruler(.5),B+'89',10)
     text('0',160,489,24,dim)
     const p=ruler(mix(c1,star,retreat)),t=ruler(.5)
     mark(p,A,8);mark(t,gold,8,true)
     show(1-move(retreat,0,.48),()=>{
       text('ε = '+fmt(ee),321,386,27,B)
       text('c₁ = '+f(c1,6),765,386,29,A)
     })
     show(move(retreat,.52,1),()=>{
       text('c* = s / (s + 1 + 0.6h)',633,383,34,mint)
       text(f(star,6),927,499,27,A);text('0.5',1091,499,27,gold)
       const k=S(31,31.72)
       span(add(p,0,-24),point(add(p,0,-24),add(t,0,-24),k),B,3)
       echo(t,k,gold,10)
       show(S(30.49,30.97),()=>{
         text('s* = s − 0.6h c*',384,554,29,A)
         text('p* = p + 0.6h c*',870,554,29,mint)
       })
     })
   })
   fly([1055,451],[121,469],214,S(31.64,32.37),gold)
 }
 // Actual saved Radau output. The spacing of these points is not a
 // record of the adaptive internal stages.
 function reference(){
   const collapse=S(35.44,36.31),tau=S(32.1,33.91)
   const samples=early[4].map((v,i)=>[121+33*i,469-620*v[1]])
   show(S(32.02,32.45)*(1-S(35.46,35.99)),()=>{
     axis(121,469,660,341,.55,.1,[0,.025,.05,.075,.1],[0,.25,.5])
     text('c',92,97,27,B)
     text('Radau IIA    ·    5',459,63,34,gold)
     text('ε = 0.01      Δt = 0.005',447,556,26,ink)
     const h=S(33.09,33.93)
     if(h>0)span([121,127],[121+33*h,127],gold)
     const focus=S(32.66,33.47)
     show(focus*(1-S(33.65,33.99)),()=>{
       box(121,140,165,329,gold+'18')
       const placed=early[4].slice(0,6).map((v,i)=>point(samples[i],[873+i*61,436-489*v[1]],focus))
       path(placed,gold,3.5)
       for(const p of placed)mark(p,gold,5,true)
       show(S(33.12,33.55),()=>{
         line([873,436],[1178,436],dim,2.5)
         text('0',873,470,23,dim);text('0.025',1178,470,23,dim)
         text('t',1211,436,25,dim)
         span([873,150],[934,150],gold)
       })
     })
     show(S(33.82,34.3),()=>{
       label(L('相對容差','Relative tolerance'),1021,130,25,dim)
       power('2',10,1021,202,31,A)
       const u=S(34.02,34.67)
       arrow([1021,245],[1021,245+95*u],B,3.4)
       show(u,()=>power('2',11,1021,389,31,B))
       show(S(34.53,35.12),()=>power('max |Δ| ≈ 2.59',12,1000,510,27,gold))
     })
   })
   const curve=samples.map(p=>point(p,[313,284],collapse))
   show(S(32,32.28)*(1-S(36.05,36.4)),()=>{
     const head=trace(curve,tau,gold,3.4)
     for(let i=0;i<=20*tau;i++)dot(curve[i],4.2,gold)
     mark(head,gold,8,true)
     if(q>35)trail(t=>along(curve,20*(1-t)),S(35,35.82),gold,6,true)
   })
   const r=series(3,2),row=r.paths[0],m=1+Math.round((r.total-1)*S(37.96,38.52))
   const k=S(37.01,37.88),fold=S(38.5,38.98)
   const magnify=17**k,bound=max(...row.diffs.flat())/magnify,heads=[]
   show(S(35.92,36.39)*(1-S(38.36,38.72)),()=>{
     text('AP      ε = 0.03      h = 0.05',391,70,29,A)
     text('t = '+f(m*r.h,2),1010,70,30,gold)
     show(k,()=>text('× '+magnify.toFixed(1),191,496,24,dim))
   })
   for(let j=0;j<3;j++){
     const y=176+119*j,x=313,v=row.diffs[m][j]*(j===1?r.e**k:1)
     const edge=x+618*v/bound
     heads.push([edge,y])
     show(S(36.05+j*.058,36.43+j*.058)*(1-S(38.49,38.88)),()=>{
       line([x,y],[931,y],light,2)
       const h=S(36.13,36.91)
       box(x,y-12,(edge-x)*h,24,vcol[j])
       text(j===1&&k>0?(k===1?'ε':f(r.e**k,3))+' |Δc|':'|Δ'+vname[j]+'|',174,y,28,vcol[j])
       text(fmt(v),1073,y,29,vcol[j])
       if(j===1)show(k*(1-k)*4,()=>line([edge,y],[931,y],B+'80',3,[4,4]))
     })
     show(S(36.1,36.35)*(1-S(38.92,39.18)),()=>{
       mark(point([313+(edge-313)*S(36.13,36.91),y],[732,220],fold),vcol[j],7)
     })
   }
   const winner=row.terms[m].indexOf(max(...row.terms[m]))
   echo(heads[winner],S(37.89,38.49),wine,12)
   show(W(37.59,38.12,38.75,39.09),()=>text('E = maxᵢ max ( |Δsᵢ|, ε |Δcᵢ|, |Δpᵢ| )',640,544,33,wine))
 }
 // The lab is also the final pose of this comparison. Accept only its
 // real grid states. Projection and running-maximum markers use the same i.
 function metric(p,shown=1,progress=1){
   const r=sample(p),{paths,h,i,values,scores,ei}=r,mode=p.mode
   const event=mode===2,upper=event?1:max(...scores)*1.1
   const {X,Y}=axis(159,466,563,328,upper,4,[0,1,2,3,4],[0,.5*upper,upper],x=>event?f(x,1):x.toPrecision(3))
   text('ε = '+epsLabel[ei]+'      h = '+h,423,64,31,ink)
   label(L(...labels[mode]),987,65,26,ink,446)
   if(event){
     path(r.truth.map((v,j)=>[X(j*h),Y(v[2])]),gold,2.7,[6,6])
     line([X(0),Y(.5)],[X(4),Y(.5)],gold,2.1,[6,6])
     mark([X(r.event),Y(.5)],gold,6,true)
   }
   line([X(r.t),130],[X(r.t),466],dim,2,[5,6])
   const active=min(r.total,Math.round(progress*r.total))
   for(const [j,t]of paths.entries()){
     const col=j?B:A,x=876+228*j
     const data=mode===0?t.errors:mode===1?t.raw:t.states.map(v=>v[2])
     const pts=data.map((v,k)=>[X(h*k),Y(v)])
     show(j?shown:1,()=>{
       if(!j)path([[159,466],...pts.slice(0,active+1),[pts[active][0],466]],col+'10',1,[],true)
       path(pts.slice(0,active+1),col,3.2,j?[7,5]:[])
       if(r.total<=40)for(const a of pts.slice(0,active+1))dot(a,2.55,col)
       if(!event){
         const hi=data.indexOf(max(...data))
         if(hi<=active)dot(pts[hi],12,col,2)
       }else mark([X(scores[j]),Y(.5)],col,5)
       mark(pts[i],col,7,j===0)
       text(j?'BE':'AP',x,169,32,col)
       text(fmt(values[j]),x,239,30,col,'center',205)
       text(fmt(scores[j]),x,413,30,ink,'center',209)
     })
   }
   label(event?L('過線時間','Crossing time'):L('全程最大值','Maximum'),988,331,24,dim,401)
   text('t = '+f(r.t,2),215,556,26,ink)
   show(shown,()=>text(event?'Ref t = '+f(r.event,6):'AP / BE = '+f(scores[0]/scores[1],4),615,556,27,mint))
   label('RK4    '+L(...RK[r.rk]),1031,552,22,r.rk?B:dim,343)
 }
 function comparison(){
   const t=S(39.1,41.71)
   const p=filmCase(9,3,0,5*Math.round(t*20))
   show(S(38.79,39.18)*(1-S(42.01,42.31)),()=>metric(p,S(39.14,39.87),1))
   show(W(39.06,39.26,39.68,39.97),()=>text('F(y₁) = 0',1116,285,23,B))
   echo([876,413],S(41.02,41.59),A,55)
   echo([1104,413],S(41.23,41.9),B,55)
   const leg=S(41.96,42.54)
   fly([876,413],cell(9,3),76,leg,A,7)
 }
 function table(){
   const go=S(42.06,42.63),scan=S(42.21,43.19),across=S(43.08,44.01)
   const bottom=S(44.03,44.84),reduce=S(44.82,45.71)
   const i=select(10,across),j=select(4,scan)
   show(S(42.31,42.63)*(1-S(44.86,45.24)),()=>{
     text('E(AP)',122,82,28,A)
     for(let k=0;k<10;k++)text(epsLabel[k],cell(k,0)[0],89,23,k===i?gold:dim)
     for(let n=0;n<4;n++){
       const y=cell(0,n)[1]
       text('h = '+steps[n],122,y,25,n===j?wine:dim)
       show(n===j?.62:0,()=>line([192,y+32],[1224,y+32],gold+'95',2.4))
     }
     text('ε = '+epsLabel[i]+'      h = '+steps[j],365,555,27,ink)
     text('E = '+f(stats[i][j][0],7),978,555,28,A)
   })
   for(let k=0;k<10;k++)for(let n=0;n<4;n++){
     const p=cell(k,n),v=stats[k][n][0],side=65*Math.sqrt(v/.04)
     const start=point(cell(9,3),p,go)
     const tgt=n===3?[ratioX(k),ratioY(1)]:cell(k,3)
     const pos=point(start,tgt,reduce)
     show(go*(n===3?1-S(45.33,45.73):1-S(44.77,45.38)),()=>{
       const col=A
       dot(pos,side*.5,col+'34')
       dot(pos,3.8,col)
       if(n===3)show(bottom,()=>dot(pos,24,gold,2.2))
     })
   }
   const lead=point([242,177],[242,450],scan)
   show(W(42.34,42.64,44.12,44.59),()=>dot(point(lead,[1178,450],across),34,wine,2.4))
   show(W(42.48,42.74,44.14,44.48),()=>mark(cell(i,j),wine,6))
   for(let k=0;k<10;k++){
     const t=S(44.009+.058*k,44.39+.058*k)
     echo(cell(k,3),t,gold,13)
   }
 }
 const ratioX=i=>175+109*i,ratioY=r=>430-268*(r-1)
 function ratios(){
   const showAll=S(45.17,45.74)
   const leave=S(48.67,49.28)
   const first=3,last=9
   show(showAll*(1-leave),()=>{
     text('h = 0.025',283,55,30,gold)
     text('E(AP) / E(BE)',866,55,35,wine)
     for(const y of [1,1.5,2]){
       line([128,ratioY(y)],[1214,ratioY(y)],y===1?gold:light,y===1?2.5:1.5,[6,5])
       text(f(y,1),83,ratioY(y),24,y===1?gold:dim)
     }
     show(W(45.35,45.78,46.28,46.75),()=>{
       const x=613,y=222,fine=series(9,3)
       text('ε = '+epsLabel[9],369,y,29,dim)
       const r=98*S(45.35,45.92)
       line([x-r,y],[x+r,y],ink,3.7)
       text(f(fine.paths[0].maxError,7),x,y-34,31,A)
       show(S(45.63,46.12),()=>text(f(fine.paths[1].maxError,7),x,y+34,31,B))
       text('?',822,y,40,wine)
     })
     const favours=W(45.92,46.54,47.65,48.23)
     show(favours,()=>{
       box(129,431,1084,44,mint+'19')
       arrow([640,430],[640,430+40*favours],mint,3)
     })
     text('ε',79,503,26,dim)
     for(let i=0;i<10;i++)text(epsLabel[i],ratioX(i),503,23,dim)
     show(W(45.75,46.22,47.72,48.21),()=>label(L('小於 1 才較準','Below 1 favours AP'),640,555,25,mint))
     show(S(48.15,48.81),()=>text('E(AP) > E(BE)       10 / 10',640,555,31,B))
   })
   for(let i=0;i<10;i++){
     const base=[ratioX(i),ratioY(1)],p=[ratioX(i),ratioY(rho(i))]
     const u=S(46.61+i*.095,47.05+i*.095)
     const a=point(base,p,u),dest=[144+3*149,476-350*stats[i][3][0]/.04]
     const col=[first,last].includes(i)?B:A
     show(S(45.28,45.61)*(1-S(49.28,49.55)),()=>{
       line(point(base,a,leave),a,col+'9C',4)
       mark(point(a,dest,leave),col,6.4,true)
       if(i===first||i===last)show(move(u,.88,1)*(1-leave),()=>text(f(rho(i),4),p[0],p[1]-35,26,col))
       echo(a,S(47.98+i*.054,48.36+i*.054),B,7)
     })
   }
 }
 function convergence(){
   const X=j=>144+j*149,Y=v=>476-350*v/.04
   const plot=S(49.26,49.59),pick=S(49.08,50.09),outside=S(52.53,53.22)
   const O=i=>[745+48*i,467-297*order(i)]
   show(plot*(1-outside),()=>{
     for(const y of [0,.01,.02,.03,.04]){
       line([128,Y(y)],[619,Y(y)],light,1.4)
       text(compact(y,2),95,Y(y),22,dim)
     }
     for(let j=0;j<4;j++)text(steps[j],X(j),505,23,dim)
     text('h',640,505,24,dim)
     text('ε = 0.1',330,67,32,gold)
     for(let i=0;i<10;i++){
       const pts=steps.map((h,j)=>[X(j),Y(stats[i][j][0])])
       const col=i===2?gold:A
       show(i===2?1:.18+.24*S(49.69,50.72),()=>{
         const r=trace(pts,pick,col,i===2?4.2:2)
         if(i===2)mark(r,gold,7)
         for(let j=0;j<=3*pick;j++)dot(pts[j],i===2?6.7:4,col)
       })
       const t=S(49.83+.074*i,50.23+.074*i)
       const p=O(i)
       fly(pts[3],p,51,t,col)
       show(t,()=>{
         line([p[0],467],point([p[0],467],p,t),col,4)
         dot(p,6,col)
       })
     }
     show(S(49.66,50.08),()=>{
       text('log₂ [ E(h) / E(h/2) ]',971,68,29,A)
       line([716,467],[1204,467],dim,2)
       line([716,467-297*.55],[1204,467-297*.55],mint,2,[7,5])
       text('0.55',676,467-297*.55,21,mint)
     })
     show(S(50.64,51.13),()=>text('min = '+f(checks.ap_last_pair_order_min,4),956,511,27,gold))
     const high=weightedMax
     const t=S(51.02,51.88)
     show(t,()=>{
       span([X(3),Y(high)],point([X(3),Y(high)],[X(3),Y(.025)],t),B)
       line([X(0),Y(.025)],[X(3),Y(.025)],B,2,[5,7])
       text('max E = '+f(high,7)+' < 0.025',337,557,25,mint)
     })
     // Highlight only the ten tested scales.
     for(let i=0;i<10;i++)echo(O(i),S(52+.073*i,52.33+.073*i),gold,7)
   })
   fly([X(2),Y(stats[0][2][0])],[119,475],123,S(52.58,53.25),mint)
 }
 // Saved endpoints determine the interpolated crossing. Retain that
 // little segment as it opens into the local, explicitly labelled scale.
 function crossing(){
   const r=series(0,2),ap=r.paths[0],idx=ap.states.findIndex(v=>v[2]>=.5)
   const X=t=>119+163*t,Y=p=>475-509*p
   const pointAt=i=>[X(.05*i),Y(ap.states[i][2])]
   const rise=S(52.91,53.39),p=S(53.02,54.09),zoom=S(53.94,54.63)
   const t0=(idx-1)*.05,t1=idx*.05,z0=ap.states[idx-1][2],z1=ap.states[idx][2]
   const fraction=(.5-z0)/(z1-z0),right=[1156,154],left=[878,416],reach=point(left,right,fraction)
   const shrink=S(55.4,55.79)
   show(rise*(1-shrink),()=>{
     axis(119,475,652,356.3,.7,4,[0,1,2,3,4],[0,.25,.5])
     text('p',89,94,28,mint)
     line([119,Y(.5)],[771,Y(.5)],gold,2.3,[6,6])
     text('p = 0.5',403,59,34,gold)
     text('ε = 1      h = 0.05',993,59,29,A)
     for(const [j,values]of [r.truth,ap.states].entries()){
       const pts=values.map((v,i)=>[X(r.h*i),Y(v[2])]),col=j?A:gold
       const head=trace(pts,p,col,3,j?[]:[6,5])
       if(j)for(let i=0;i<=r.total*p;i++)dot(pts[i],2.45,col)
       mark(head,col,6,!j)
     }
     const a=point(pointAt(idx-1),left,zoom),b=point(pointAt(idx),right,zoom)
     for(const [j,s]of [a,b].entries()){
       show(S(53.73,53.98),()=>{line(pointAt(idx-1+j),s,dim+'70',1.6,[4,5]);mark(s,A,7)})
     }
     show(zoom,()=>{
       line([841,reach[1]],[1198,reach[1]],gold,2,[5,6])
       line(left,point(left,right,S(54.39,54.93)),A,4)
       text(f(t0,2),878,460,24,dim);text(f(t1,2),1156,460,24,dim)
       const t=S(54.77,55.32)
       show(t,()=>{
         line(reach,point(reach,[reach[0],435],t),A,2.1,[5,5])
         mark(reach,gold,7,true)
         text('AP   '+f(ap.event,6),1015,550,29,A)
         text('Ref   '+f(r.event,6),394,550,29,gold)
       })
     })
   })
   const y=v=>464-3960*v
   for(let i=0;i<10;i++){
     const d=crossingGap(i),x=169+109*i,dest=[x,y(d)]
     const k=S(55.57+.073*i,56.14+.073*i)
     const end=i===0?point(reach,dest,k):point([x,464],dest,k)
     show(k*(1-S(56.67,57.21)),()=>{
       line([x,464],end,i?A:B,4)
       mark(end,i?A:B,7,true)
       text(epsLabel[i],x,502,22,dim)
     })
   }
   show(W(55.92,56.32,56.86,57.38),()=>{
     text('h = 0.05      | t(AP) − t(Ref) |',639,60,30,ink)
     text('0.08',89,y(.08),26,mint)
     line([133,y(.08)],[1195,y(.08)],mint,2,[6,7])
     text('ε',80,504,25,dim)
     text('max = '+f(checks.ap_headline_event_error_max,7),640,552,28,B)
     const p=[169,y(crossingGap(0))]
     span(p,point(p,[169,y(.08)],S(56.16,56.81)),B,2.5)
   })
   fly([1150,y(crossingGap(9))],[551,313],89,S(56.67,57.42),gold)
 }
 function eventReturn(){
   const reveal=S(57.33,57.64),zoom=S(57.13,57.94),out=S(58.61,59.34)
   const l=557-175*zoom,r=557+175*zoom
   show(reveal*(1-out),()=>{
     text('ε = 1e−6',448,77,34,wine)
     const band=([t,j])=>{
       const x=j?l:r,col=j?mint:gold,y=j?420:180
       line([x,298],[x,y],col,2,[6,6]);mark([x,298],col,9,j===0)
       text(j?'Reduced':'Ref',x,y,28,col)
       text(f(t,8),x,y+38,28,col)
     }
     line([187,298],[835,298],dim,2)
     text('t',858,298,26,dim)
     ;[[events[9],0],[reducedEvent,1]].forEach(band)
     show(zoom,()=>power('|Δt| ≈ '+f(abs(events[9]-reducedEvent)*1e7,2),7,498,546,27,wine))
     const gap=S(58.01,58.73),j=1022
     show(gap,()=>{
       const a=[j,446],b=[j,446-264*gap]
       span(a,b,B);mark(a,A,7);mark(b,gold,8,true)
       text('0',j+45,446,26,A);text('0.5',j+52,b[1],26,gold)
       text('Δc(0) = 0.5',j,536,29,B)
     })
   })
   for(let j=0;j<4;j++)fly([1022,446],[...cell(9,j)],69,S(58.7+j*.058,59.31+j*.058),B)
 }
 function rk(){
   const body=S(59.05,59.54),pack=S(60.58,61.33),returning=S(61.71,62.31)
   const index=[0,0,0],count=[12,2,26],cols=[mint,gold,B],cx=[242,607,968]
   show(body*(1-S(60.63,61.08)),()=>{
     text('RK4',122,97,30,wine)
     for(let i=0;i<10;i++)text(epsLabel[i],cell(i,0)[0],97,22,dim)
     for(let j=0;j<4;j++)text('h = '+steps[j],128,cell(0,j)[1],25,ink)
   })
   for(let j=0;j<4;j++)for(let i=0;i<10;i++){
     const code=series(i,j).rk,col=cols[code],k=index[code]++
     const n=code===1?2:code===0?4:7
     const target=[cx[code]+38*(k%n-(n-1)/2),213+43*Math.floor(k/n)]
     const p=point(point(cell(i,j),target,move(pack,.011*i,.89+.011*i)),V[0],returning)
     const a=S(59.03+.068*i+.113*j,59.38+.068*i+.113*j)
     const turn=S(59.81+.046*i+.08*j,60.19+.046*i+.08*j)
     show(a*(1-returning),()=>{
       dot(p,6,dim+'99')
       show(turn,()=>{
         if(code===0)dot(p,9,col,3)
         else if(code===1)path([add(p,-12,10),add(p,0,-11),add(p,12,10),add(p,-12,10)],col,3.5)
         else for(const sign of [-1,1])line(add(p,-9,-9*sign),add(p,9,9*sign),col,3.5)
       })
     })
   }
   show(S(60.88,61.22)*(1-S(61.66,61.99)),()=>{
     text('RK4     h = 0.2,  0.1,  0.05,  0.025',640,66,30,wine)
     for(let j=0;j<3;j++){
       label(L(...RK[j]),cx[j],144,25,cols[j],322)
       text(count[j],cx[j],421,37,cols[j])
     }
     span([607,459],[mix(607,968,S(61,61.64)),459],B,2.5)
     text('(2 + 26) / 40 = 28 / 40',792,533,32,B)
   })
 }
 function close(){
   const u=S(62.16,62.88),v=.85*u
   show(S(62,62.37),()=>{
     triangle(shape(v),shape(.55*u),u,0,seq(95).map(i=>at(shape(v*i/94))))
     show(S(62.23,62.87),()=>label(L('可行性、極限、誤差','Feasibility, limit, error'),952,534,24,wine,555))
     echo(at(shape(v)),S(62.62,63),gold,13)
   })
 }
 if(s.params)return metric(s.params)
 if(q<7.59)opening()
 if(q>=7&&q<10.24)preview()
 if(q>=9.84&&q<21.28)layer()
 if(q>=20.93&&q<32.38)update()
 if(q>=32&&q<39.19)reference()
 if(q>=38.68&&q<42.55)comparison()
 if(q>=42.06&&q<45.74)table()
 if(q>=45.16&&q<49.56)ratios()
 if(q>=48.95&&q<53.26)convergence()
 if(q>=52.91&&q<57.43)crossing()
 if(q>=57.08&&q<59.5)eventReturn()
 if(q>=59&&q<62.32)rk()
 if(q>=61.93)close()
}
