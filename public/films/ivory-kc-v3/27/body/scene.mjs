// The same point travels through (x,T), heat balance and (Tc,T).
import {base,coolant,material,release,left,right,fold,roots,rates,signs,inspect,ramp,change,coldSamples,recovery,starts,rk} from './data-model.mjs'
import {passes,selected,tracks} from './data-traces.mjs'
export const nativePalette=true
const {sin,cos,PI,exp,abs,min,max,hypot,floor,round}=Math,tau=2*PI
const paper='#FBF6E9',ink='#231F23',red='#7A1E3A',hot='#9B4421',cold='#135E82',gold='#875607',
      jade='#086C70',ash='#625659',muted='#AC9E8B',faint='#DBCFB9'
const sat=t=>max(0,min(1,t)),mix=(a,b,t)=>a+(b-a)*t
const pt=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]
const add=([x,y],a,b)=>[x+a,y+b]
const polar=(p,r,a)=>add(p,r*sin(a),-r*cos(a))
const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j))
const S=(t,a,b)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u)}
const win=(q,a,b,c,d)=>S(q,a,b)*(1-S(q,c,d))
const slide=(q,...k)=>{
 for(let j=2;j<k.length;j+=2)if(q<k[j])return mix(k[j-1],k[j+1],S(q,k[j-2],k[j]))
 return k.at(-1)
}
const fmt=(v,n=3)=>(abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('-','−')
const status=T=>abs(abs(T)-fold)<1e-10?['折點','Fold']:T< -fold?['低溫穩定','Cold stable']:T>fold?['高溫穩定','Hot stable']:['鞍點','Saddle']
const heat=T=>T< -fold?cold:T>fold?hot:red
export const lab={
 chapter:1,title:['沿曲線轉動旋鈕','Trace the folds'],
 intro:['拖動槽溫 T。由左至右慢慢移動，留意旋鈕兩次轉向。同一個冷卻設定還有哪些平衡？金圈標出選定的一點。切換到熱平衡圖，核對每個交點。','Drag tank temperature T from left to right. Where does the dial reverse? The gold ring marks your choice. Compare every candidate at the same coolant setting, then check the heat intersections.'],
 controls:[{key:'T',label:['槽溫 T','Tank temperature T'],min:-2.8,max:2.8,step:.01,value:0},
 {key:'view',label:['圖形','View'],value:0,options:[[0,'平衡分支','Equilibrium branch'],[1,'熱平衡','Heat balance']]}],
 format(k,v){return k==='T'?fmt(v,2):String(v)},
 readout(p){
   const {T,d,x,list,rate}=inspect(p)
   return [0,1].map(i=>{
    const core='T = '+fmt(T,2)+'  ·  x = '+fmt(x)+'  ·  Tc = '+fmt(d,5)+'  ·  '+status(T)[i]
    return core+(i?'. Leading real part ': '。最大實部 ')+fmt(rate,5)+(i?'. Temperatures at this setting are ':'。同一設定的平衡溫度為 ')+list.map(v=>fmt(v)).join(i?', ':'、')+(i?'.':'。')
   })
 }
}
function pen(g,lang){
 g.lineCap='round';g.lineJoin='round'
 const fade=(a,fn)=>{if(a<.002)return;const prev=g.globalAlpha;g.globalAlpha=prev*sat(a);fn();g.globalAlpha=prev}
 const txt=(word,x,y,n=30,c=ink,m=850)=>{
   g.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
   g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(String(word),x,y,m)
 }
 const pair=(z,e,x,y,c=ink,n=28,m=420)=>{
  if(lang!=='en')txt(z,x,y-(lang==='both'?16:0),n,c,m)
  if(lang!=='zh')txt(e,x,y+(lang==='both'?16:0),lang==='both'?n-2:n,c,m)
 }
 const path=(points,c,w=3,dash=[])=>{
  if(points.length<2)return
  g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i])
  if(w===0){g.closePath();g.fillStyle=c;g.fill();return}
  g.setLineDash(dash);g.lineWidth=w;g.strokeStyle=c;g.stroke();g.setLineDash([])
 }
 const line=(a,b,c=muted,w=2,dash=[])=>path([a,b],c,w,dash)
 const curve=(f,c,w=3,u=1,d=[],n=112)=>{if(u>.001)path(seq(n+1,j=>f(j/n*u)),c,w,d)}
 const ring=(p,r,c,w=2)=>{
   g.beginPath();g.arc(...p,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 const dot=(p,c,r=7)=>{
   g.beginPath();g.arc(...p,r,0,tau);g.fillStyle=c;g.fill()
 }
 const sel=(p,c,r=9,k=0)=>{
   if(k)fade(.13*k,()=>dot(p,c,2.5*r))
   dot(p,paper,r+2);dot(p,c,r)
   if(k)fade(k,()=>ring(p,r+7,gold,2.3))
 }
 const arrow=(a,b,c,w=3)=>{
   const d=hypot(a[0]-b[0],a[1]-b[1]);if(d<.8)return
   const v=min(12,d*.48),x=(a[0]-b[0])/d*v,y=(a[1]-b[1])/d*v
   line(a,add(b,x*.7,y*.7),c,w)
   path([b,add(b,x+y*.49,y-x*.49),add(b,x-y*.49,y+x*.49)],c,0)
 }
 return {fade,txt,pair,path,line,curve,ring,dot,sel,arrow}
}
export const center=[242,235],dialTip=d=>polar(center,111,(d+4)*.375*PI)
function dial(g,d,highlight=0){
 const {txt,curve,line,dot,arrow,sel,fade}=g
 const P=(a,r)=>polar(center,r,(a+4)*.375*PI)
 curve(t=>P(t*4-6,135),faint,12)
 fade(highlight,()=>{
   curve(t=>P(mix(left,right,t),135),gold,8)
   for(const v of [left,right])dot(P(v,135),gold,6)
 })
 for(let i=0;i<=40;i++){
   const v=i/10-6
   line(P(v,i%10?128:120),P(v,142),i%10?muted:ink,i%10?1.8:3.4)
   if(i%10===0)txt(fmt(v,0),...P(v,168),25,ash)
 }
 curve(t=>P(mix(-4,d,t),102),red,4)
 arrow(center,dialTip(d),red,6)
 sel(center,red,11);dot(center,paper,3)
 dot(dialTip(d),gold,5.2)
 txt('Tc = '+fmt(d,abs(d+4)<1e-10?0:3),242,308,32,red,218)
}
const Y=T=>307-75*T,X=d=>829+175*(d+4)
export const coordinate=(T,d=coolant(T))=>[X(d),Y(T)]
const K=x=>546+560*x,Q=q=>829+51*(q-4)
const chart=(T,f=1)=>[mix(Q(release(T)),X(coolant(T)),f),Y(T)]
const vertical=(g,lo=-3,hi=3,scale=Y)=>{
 const {arrow,txt,line}=g
 arrow([465,scale(lo)+6],[465,scale(hi)-5],ash,2.1)
 txt('T',465,48,30)
 for(let i=Math.ceil(lo);i<=hi;i++){
   const y=scale(i)
   line([457,y],[471,y],ash,2)
   txt(fmt(i,0),428,y,23,ash)
 }
}
function mark(g,p,T,k=0,r=8.8){
 if(signs(T)<=0)g.sel(p,abs(abs(T)-fold)<1e-9?gold:heat(T),r,k)
 else{
   if(k)g.fade(k,()=>g.ring(p,r+9,gold,2.6))
   g.dot(p,paper,r+3)
   for(const j of [-1,1])g.line(add(p,-r,-j*r),add(p,r,j*r),red,4.1)
 }
}
function axis(g,f=1){
 const {fade,txt,line}=g
 line([490,546],[1189,546],ash,2)
 fade(S(f,.52,.96),()=>{
   for(const d of [-5.5,-5,-4.5,-4,-3.5,-3,-2.5]){
     const x=X(d)
     line([x,540],[x,553],ash,2)
     if(d%1===0)txt(fmt(d,0),x,578,26,ash)
   }
   txt('Tc',1185,575,29,red)
 })
 fade(1-S(f,.03,.47),()=>{
  for(let v=0;v<=8;v+=2){line([Q(v),540],[Q(v),552],ash,2);txt(v,Q(v),576,25,ash)}
  txt('Q',1145,574,29,red)
 })
}
const segs=[[-2.9,-fold,cold,[]],[-fold,fold,red,[10,7]],[fold,2.9,hot,[]]]
function branch(g,f=1,u=1,show=1){
 const {curve,fade,dot}=g
 for(const [a,b,c,d] of segs){
   const h=sat((mix(-2.9,2.9,u)-a)/(b-a))
   curve(v=>chart(mix(a,b,v),f),f<.15?red:c,4.6,h,show>.44?d:[])
 }
 fade(show,()=>{for(const t of [-fold,fold])dot(chart(t,f),gold,6)})
}
function crossline(g,d,f=1,pick=null,labels=0){
 const {line,fade,txt,curve}=g
 const h=mix(min(2.9,((1180-829)/51+4+d)/2),3,f)
 const low=mix(max(-2.9,((491-829)/51+4+d)/2),-3,f)
 const p=t=>[mix(Q(2*t-d),X(d),f),Y(t)]
 curve(u=>p(mix(low,h,u)),gold,2.9,1,f>.9?[7,6]:[])
 const list=roots(d)
 if(pick!==null)list.sort((a,b)=>abs(b-pick)-abs(a-pick))
 for(const t of list){
   const z=p(t)
   mark(g,z,t,pick===null?0:+(abs(t-pick)<1e-7))
   fade(labels,()=>{
     // Keep near-coincident roots legible with separate leader lines.
     const side=t<=-fold?1:t>=fold?-1:(d>=-4?1:-1)*(f>.5?1:-1)
     const gap=t<=-fold?1:t>=fold?-1:(d>=-4?-1:1)
     const lift=gap*min(27,z[1]-103,521-z[1])
     line(add(z,side*17,lift*.46),add(z,side*53,lift),heat(t),2)
     txt(fmt(t),z[0]+side*121,z[1]+lift,28,heat(t),122)
   })
 }
}
function pathSample(row,u){
 const i=min(row.length-2,floor(sat(u)*(row.length-1)))
 return pt(row[i],row[i+1],sat(u)*(row.length-1)-i)
}
function begin(g,q){
 const {fade,txt,pair,path,curve,line,ring,dot,sel,arrow}=g
 const expand=S(q,2.9,3.87),rew=S(q,2.09,3.1)
 const progress=S(q,.64,1.96)*(1-rew)
 fade(1-S(q,5.06,5.66),()=>{
  for(let j=0;j<2;j++){
   const m=tracks[j],c=j?hot:cold
   const at=([x,T])=>[mix(826+(j?1:-1)*59,K(x),expand),Y(T)]
   const run=sat(progress**1.47)
   const p=at(pathSample(m,run))
   line(at([j,-2.5]),at([j,2.5]),faint,2,[6,8])
   curve(t=>at(pathSample(m,t)),c,4,run)
   sel(p,c,11,1)
   fade(win(q,0,.15,.38,.8),()=>ring(p,17+23*S(q,.02,.72),c,2))
   fade(win(q,1.33,1.8,2.13,2.55),()=>txt('T ≈ '+fmt(m.at(-1)[1]),p[0]+(j?119:-119),p[1],30,c))
   fade(win(q,3.14,3.77,5.46,6.02),()=>txt('x = '+j,p[0],p[1]-57,30,c))
  }
  fade(win(q,2.12,2.56,3,3.55),()=>txt('x  ?',826,208,40,red))
  fade(S(q,4,4.55),()=>{
    const z=[K(.5),Y(0)]
    line([K(0)+34,Y(0)],[K(1)-34,Y(0)],muted,2,[6,7])
    mark(g,z,0,1)
    fade(1-S(q,5,5.23),()=>txt('(0.5, 0)',z[0],z[1]+60,32,red))
    const l=S(q,4,4.95)
    for(const i of [-1,1])arrow(add(z,i*(211-125*l),0),add(z,i*(158-125*l),0),gold,3)
  })
 })
 fade(win(q,4.72,5.35,6.09,6.75),()=>pair('無因次合成模型','Dimensionless model',245,466,red))
 fade(win(q,9.82,10.25,11.34,12.1),()=>{
   line([K(0),546],[K(1),546],ash,2)
   for(let j=0;j<=4;j++){
    const x=K(j/4)
    line([x,540],[x,550],ash)
    if(!(j%2))txt(j/4,x,575,25,ash)
   }
   txt('x',1163,575,32,cold)
 })
}
// A stirrer gradually exchanges the material dot for its rate and
// then for the equilibrium heat projection. Rotation is illustrative.
function balances(g,q){
 const {fade,txt,line,dot,sel,pair,curve,path,arrow}=g
 const t=slide(q,6.85,0,7.93,1.15,9.08,0,9.92,-2.7,11.53,2.76,12.18,-2.7,13.46,2.77)
 const k=exp(2*t),x=material(t)
 fade(win(q,5.02,5.85,6.71,7.47),()=>{
   const open=S(q,5.01,6.11)
   for(let j=1;j<=26;j++){
    const z=(j*.618)%1,a=(q-5)*5*(.6+z*.6)+j*2.4
    const size=101*open
    const p=[K(.5)+size*cos(a)*(.53+.47*z),Y(0)+(j%13-6)*14*open+11*sin(a)]
    dot(p,j%4===0?red:cold,4.6)
   }
   path([[685,182],[685,435],[967,435],[967,182]],ink,4)
   path([[664,189],[664,455],[988,455],[988,189]],red,5)
   arrow([549,152],[743,152],cold,4);arrow([743,152],[743,216],cold,4)
   arrow([966,328],[1130,328],hot,4)
   line([826,119],[826,376],ash,4)
   const w=cos((q-5)*8)*83
   line([826-w,376],[826+w,376],ink,7)
   fade(S(q,6,6.41),()=>{
    txt('x',610,112,32,cold);txt('T',1100,280,32,hot)
    curve(v=>[mix(334,663,v),mix(279,408,v)+57*sin(v*PI)],red,3,1,[7,6])
   })
 })
 fade(win(q,6.95,7.45,9.56,9.94),()=>{
   const Xv=val=>558+45*val,F=u=>[Xv(exp(2*u)),Y(u)]
   const u=t
   curve(z=>F(mix(-2.55,1.28,z)),red,4)
   const v=F(t)
   line([465,v[1]],v,gold,2.4,[5,5]);sel(v,red,9,1)
   txt('k = exp(2T)',889,101,36,red)
   line([558,546],[1130,546],ash,2)
   for(const m of [0,4,8,12]){
     line([Xv(m),540],[Xv(m),553],ash,2)
     txt(m,Xv(m),576,25,ash)
   }
   txt('k',1177,575,29,red)
   txt('k ≈ '+fmt(k,2),241,426,32,red)
   fade(S(q,7.92,8.45),()=>{
     const x0=mix(.35,x,S(q,8.43,9.23))
     const z=[Xv(x0*k),Y(t)]
     line([558,z[1]],z,jade,7)
     sel(z,jade,6)
     txt('r = k x',242,497,34,jade)
     txt('r ≈ '+fmt(x0*k,2),242,551,29,jade)
   })
   fade(S(q,8.91,9.38),()=>{
     txt('dx / dt = 1 − x − r',951,386,33,ink,476)
     txt('1 − x = r',951,455,35,jade)
   })
 })
 fade(win(q,9.43,9.75,10.14,10.38),()=>{
   const h=S(q,9.59,10.16)
   const p=[mix(558+45*k,K(x),h),Y(t)]
   line([465,p[1]],p,gold,2.2,[5,6]);sel(p,cold,8,1)
   fade(S(q,9.75,10.04),()=>txt('k → 1 / (1 + k)',839,390,31,cold))
 })
 const f=S(q,11.19,12.56),u=S(q,9.87,11.52)
 const pos=T=>[mix(K(material(T)),Q(release(T)),f),Y(T)]
 fade(win(q,9.88,10.27,13.87,14.36),()=>{
   curve(v=>pos(mix(-2.9,2.9,v)),f>.63?red:cold,4.6,max(u,.008))
   for(let i=0;i<=22*u;i++){
     const T=mix(-2.9,2.9,i/22)
     const z=pos(T)
     line([mix(K(0),Q(0),f),z[1]],z,faint,1.5)
     dot(z,heat(T),4.1)
   }
   fade(1-S(q,12.84,13.24),()=>{
     const z=pos(t)
     line([465,Y(t)],z,gold,2,[6,6]);line(z,[z[0],542],gold,2,[6,6])
     sel(z,heat(t),8,1)
     fade(1-S(q,11.16,11.57),()=>{
       txt('x = 1 / (1 + k)',242,439,36,cold)
       txt('x ≈ '+fmt(x),242,518,32,cold)
     })
     fade(S(q,11.37,11.88),()=>{
       txt('Q = 8 k x',242,439,33,red)
       txt('= 8 (1 − x)',242,505,33,red)
     })
   })
 })
 fade(S(q,12.06,12.61),()=>axis(g,S(q,15.45,16.78)))
 const morph=S(q,15.45,16.78)
 fade(win(q,13.02,13.75,14.89,15.45),()=>{
   txt('dT / dt',242,418,31,red)
   txt('= 0.1 (Q − 2T + Tc)',242,471,32,ink,380)
   txt('Q = 2T − Tc',242,543,31,gold)
 })
 fade(win(q,13.04,13.46,13.89,14.33),()=>{
   const h=S(q,13.06,14.05)
   const f=u=>[Q(2*u+4),Y(u)]
   curve(v=>f(mix(-2.91,2.91,v)),gold,3,h)
   sel(f(mix(-2.91,2.91,h)),gold,6)
 })
 fade(S(q,13.87,14.32),()=>{
   branch(g,morph,1,morph)
   crossline(g,-4,morph,null,win(q,14.12,14.71,15.21,15.6))
   for(const [i,T] of [base[0],base[2],0].entries()){
     const u=S(q,14+i*.205,14.52+i*.205)
     fade(4*u*(1-u),()=>g.ring(chart(T,morph),15+13*u,heat(T),2.5))
   }
 })
 fade(S(q,15.35,15.66),()=>{
   txt('Tc = 2T − Q',242,458,36,red)
   const t=slide(q,15,-1.915,15.74,-2.7,16.98,2.89)
   const z=chart(t,morph)
   fade(1-S(q,16.86,17),()=>{
     line([465,Y(t)],z,ash,1.8,[7,6]);line(z,[z[0],546],red,2,[4,4])
     sel(z,red,8,1)
     txt('T = '+fmt(t,2),242,523,31)
   })
 })
}

// Each local cross uses the two eigenmodes as its coordinates. In this
// basis the response of the jth mode is proportional to exp(lambda_j*t).
function modes(g,T,phase,k){
 const {fade,txt,dot,line,arrow,sel}=g
 const p=coordinate(T)
 const speeds=rates(T)
 
 fade(k,()=>{
   for(let i=0;i<2;i++){
     const rate=speeds[i],c=rate>0?red:i?jade:cold
     const reach=rate>0?27:66
     const loc=(u,r=0)=>i?add(p,r,u):add(p,u,r)
     line(loc(-75),loc(75),c,2,[4,5])
     for(const side of [-1,1]){
       const x=side*reach
       if(abs(rate)>.000001)arrow(loc(rate>0?24*side:65*side),loc(rate>0?65*side:26*side),c,2.5)
       for(let l=0;l<4;l++){
          const a=phase-l*.045
          if(a<0)break
          const f=exp(rate*3.6*a)
          fade((l?.16:.91)*(1-S(phase,.91,1)),()=>dot(loc(x*f),c,l?4.3:6.4))
       }
     }
   }
   mark(g,p,T,1,9)
   for(let i=0;i<2;i++){
     const v=speeds[i]
     txt('Re λ'+(i?'₂':'₁')+' = '+fmt(v,3),241,475+57*i,32,v>0?red:i?jade:cold)
   }
   txt('T = '+fmt(T),241,408,29,heat(T))
 })
}
function stability(g,q){
 const {fade,txt,pair,line,sel,arrow,dot,ring}=g
 const from=base[0],to=base[2]
 const T=mix(from,-fold,S(q,26.01,26.88))
 const d=slide(q,17.93,-4,18.92,right,19.15,right,19.8,-2.49,20.91,-4,26,-4) 
 const v=q>26?coolant(T):d
 dial(g,v,1);vertical(g);axis(g);branch(g);crossline(g,v,1,null,win(q,16.9,17.35,17.96,18.32))
 const read=S(q,16.99,17.91)
 fade(4*read*(1-read),()=>{
   const p=[X(-4),Y(mix(-2.95,2.89,read))]
   line(p,[465,p[1]],muted,1.7,[6,6])
   sel(p,gold,7,1)
 })
 fade(1-S(q,17.14,17.55),()=>txt('Tc = 2T − Q',242,458,36,red))
 fade(win(q,17.56,17.92,20.7,21.04),()=>{
   pair('平衡點','Equilibria',242,431,ink,26)
   txt(String(roots(v).length),242,514,55,red)
 })
 for(const t of [-fold,fold]){
   fade(win(q,17.83,18.43,20.1,20.77),()=>{
     const z=coordinate(t)
     line(z,[z[0],541],muted,2,[5,7])
     const a=t<0?1:-1
     line(add(z,8*a,0),add(z,a*28,0),gold,2.4)
     txt(fmt(coolant(t)),z[0]+a*93,z[1],28,gold)
     ring(z,14+4*sin(7*q),gold,2)
   })
 }
 const m=win(q,20.84,21.31,21.91,22.06)
 fade(m,()=>{
   const z=coordinate(from)
   const a=[-84*S(q,20.89,21.69),-57*S(q,21.16,21.76)]
   const end=add(z,...a)
   line(z,add(z,a[0],0),cold,3,[4,4])
   line(add(z,a[0],0),end,hot,3,[4,4])
   arrow(z,end,ink,4)
   txt('δx',242,423,32,cold);txt('δT',242,504,32,hot)
   sel(end,ink,6,1)
 })
 const n=(q+.01)%1
 modes(g,from,((q-21.87)*1.45)%1,win(q,22.08,22.38,23.27,23.42))
 modes(g,to,(q-23.35)*1.45,win(q,23.44,23.58,23.91,24))
 modes(g,0,n,win(q,24.01,24.19,25.84,26))
 modes(g,T,n,S(q,26,26.17))
 fade(win(q,24.13,24.61,25.68,26),()=>{
   pair('鞍點','Saddle',1090,306,red,28)
   line([930,306],[1007,306],red,2,[4,5])
 })
}
// Keep the sweep discrete. Each ring is one end-of-dwell reading.
// The long dashed span joins two samples without inventing a transit time.
const sample=(i,j)=>coordinate(passes[j][i],change(i,j))
function sweeps(g,q){
 const {fade,txt,pair,curve,arrow,line,sel,dot,ring,path}=g
 const first=round(slide(q,27.51,0,28.06,29,29,65,29.86,83,30.21,84,30.91,99))
 const back=round(slide(q,31.1,0,31.92,50,32.55,83,32.83,84,33.14,99))
 const j=q>=31?1:0,i=j?back:first,d=change(i,j)
 const D=q<27.52?mix(right,-5.6,S(q,27.01,27.51)):q>33.14?slide(q,33.14,-5.6,33.98,-4,34.39,-4,35,-5.6):d
 dial(g,D,1);vertical(g);axis(g)
 fade(1-.6*win(q,27.3,27.56,34.45,35),()=>branch(g))
 fade(1-S(q,27,27.44),()=>crossline(g,D))
 fade(1-S(q,27,27.17),()=>modes(g,-fold,0,1))
 fade(win(q,27.33,27.57,34.59,35),()=>{
   const markAt=(index,k)=>sample(index,k)
   for(let k=0;k<=j;k++){
     const e=k?back:first,c=k?red:jade
     const marked=Array.from({length:e+1},(_,a)=>markAt(a,k))
     for(let a=0;a<marked.length;a++)dot(marked[a],c,3.9)
     for(const [a,b] of [[18,26],[54,62],[90,97]])if(e>=b){
       const p=marked[a],r=marked[b]
       const w=k?-20:20
       arrow(add(p,0,w),add(r,0,w),c,3)
     }
     if(e>=84)line(marked[83],marked[84],c,2,[5,8])
   }
   const focus=sample(i,j),c=j?red:jade
   fade(1-S(q,33.21,33.92),()=>{
     line([focus[0],546],focus,gold,2,[6,6])
     sel(focus,c,8,1)
     if(i===83||i===84)ring(focus,19+5*sin(q*11),c,2.2)
   })
 })
 fade(win(q,27.32,27.73,28.71,29.13),()=>{
   pair('每次等待 55','Each wait = 55',242,427,jade,27)
   txt((first+1)+' / 100',242,510,36,jade)
 })
 for(const k of [0,1]){
   const a=win(q,28.95+2.6*k,29.37+2.6*k,30.75+2.39*k,30.99+2.42*k)
   const t=k?fold:-fold,p=coordinate(t),c=k?red:jade
   fade(a,()=>{
     ring(p,15,gold,3)
     line(add(p,k?-9:9,k?-16:16),add(p,k?-63:63,k?-46:46),gold,2.1)
     txt(fmt(coolant(t)),p[0]+(k?-80:80),p[1]+(k?-68:68),29,gold)
     pair(k?'降溫':'升溫',k?'Cooling':'Warming',242,415,c,28)
     txt('T = '+fmt(passes[k][i]),242,491,32,c)
     txt((i+1)+' / 100',242,550,27,ash)
   })
 }
 fade(win(q,33.47,33.94,34.57,34.99),()=>{
   const z=roots(D)
   line([X(D),81],[X(D),542],gold,2.8,[6,7])
   for(const t of z)if(signs(t)<0)mark(g,coordinate(t),t,1)
   pair('遲滯','Hysteresis',242,468,red,32)
 })
}

// Interpolate only the decimated continuous-ramp solution. The peak and
// the turnaround are retained vertices, with their true grid indices.
function rampPoint(index){
 let a=0,b=selected.length-1
 while(b-a>1){
   const mid=(a+b)>>1
   if(selected[mid][0]<index)a=mid;else b=mid
 }
 const [i,x]=selected[a],[j,y]=selected[b]
 const d=ramp(index*420/1800),T=mix(x,y,sat((index-i)/(j-i)))
 return {d,T,z:coordinate(T,d)}
}
function xaxis(g,a=0){
 const {txt,line}=g
 line([K(0),546],[K(1+.2*a),546],ash,2)
 for(let j=0;j<=4;j++){
   const x=K(j/4);line([x,540],[x,551],ash)
   if(j%2===0)txt(j/4,x,575,25,ash)
 }
 txt('x',1163+42*a,575,32,cold)
}
function transport(g,q,rev=false){
 const {fade,curve,line}=g
 const a=rev?1-S(q,56.07,56.93):S(q,42.38,43.16)
 fade(1-S(a,.05,.48),()=>axis(g));fade(S(a,.52,.99),()=>xaxis(g))
 const P=t=>[mix(X(coolant(t)),K(material(t)),a),Y(t)]
 for(const [lo,hi,c,dashes] of segs){
   fade(1-a,()=>curve(u=>P(mix(lo,hi,u)),c,4.6,1,dashes))
 }
 fade(1-S(a,0,.19),()=>line([X(-4),82],[X(-4),532],gold,2.9,[7,6]))
 fade(rev?S(q,56.1,56.32):1-S(q,43.02,43.16),()=>{for(const T of base)mark(g,P(T),T)})
}
function dynamic(g,q){
 const {fade,txt,pair,curve,line,sel,arrow,dot,path,ring}=g
 const i=slide(q,35.43,0,36.94,735,37.84,816,38.99,900,39.95,963,40.72,983,40.86,983,41.84,1800)
 const z=rampPoint(i),turn=rampPoint(900),peak=rampPoint(983)
 const d=mix(z.d,-4,S(q,41.99,42.35))
 dial(g,d,1);vertical(g)
 if(q<42.38){
   axis(g)
   fade(1-.71*win(q,35.14,35.44,41.83,42.38),()=>branch(g))
 }else transport(g,q)
 fade(win(q,35,35.37,42.03,42.39),()=>{
   const p=v=>[88+v*310/1800,540-(ramp(v*420/1800)+5.6)*38]
   const R=v=>rampPoint(v).z
   line([88,540],[401,540],ash,2)
   txt('0',89,574,23,ash);txt('420',383,574,23,ash)
   txt('t',232,574,27,ash)
   path([p(0),p(900),p(1800)],muted,2.5)
   for(const [start,end,c] of [[0,900,jade],[900,1800,red]]){
     if(i<start)continue
     const u=min(i,end)
     line(p(start),p(u),c,4.4)
     const pts=selected.filter(([v])=>v>=start&&v<u).map(([v])=>R(v))
     path(pts.concat([R(u)]),c,4.8)
   }
   const c=i>900?red:jade
   line([p(i)[0],540],p(i),gold,2,[5,6]);sel(p(i),c,7,1)
   line([z.z[0],545],z.z,gold,2,[6,6]);sel(z.z,c,9,1)
   txt('T = '+fmt(z.T),840,48,30,c)
   fade(win(q,36.56,36.99,38.77,39.06),()=>{
     const p=coordinate(-fold);ring(p,17,gold,3)
     line(p,[p[0],543],gold,2,[6,7])
     txt(fmt(right),p[0]+87,p[1]+69,27,gold)
   })
   fade(win(q,38.85,39.12,41,41.46),()=>{
      ring(turn.z,12,jade,3)
      line(add(turn.z,-18,0),add(turn.z,-94,0),jade,2)
      txt('t = 210',turn.z[0]-160,turn.z[1],28,jade)
      fade(S(q,40.42,40.8),()=>{
        ring(peak.z,15,red,3)
        line(add(peak.z,-19,0),add(peak.z,-139,0),red,2)
        txt('t ≈ 229.37',peak.z[0]-222,peak.z[1],27,red)
      })
   })
   fade(S(q,41.82,41.97),()=>{
     const a=R(0),b=R(1800)
     sel(a,jade,7)
     line(add(a,28,0),add(b,28,0),gold,3)
     for(const pos of [a,b])line(add(pos,16,0),add(pos,39,0),gold,3)
     txt('ΔT ≈ 1.247',711,b[1]-14,30,gold)
   })
 })
 if(q<42.38)fade(S(q,42.03,42.34),()=>crossline(g,d))
}

// Only the seven starts verified independently. The two top corners
// have no connecting integration paths in this view. The arrows at
// t = .04 compare one fixed RK step with a second solver's displacement.
export const firstRK=rk(starts[6],.04,-4,-4,-4,true)
export const firstAdaptive=[.00051580781,3.78444575464]
export const cornerEnd=[[.97875493,-1.91506665],[.02124725,1.91502557]]
function basin(g,q){
 const {fade,txt,pair,curve,sel,line,arrow,dot,ring,path}=g
 const a=win(q,51.22,51.72,53.06,53.44)
 const V=t=>mix(Y(t),82+45*(4-t),a)
 const P=([x,t])=>[K(x),V(t)]
 const d=-4
 dial(g,d,1)
 vertical(g,-3-3*a,3+a,V)
 if(q<43.16||q>=56.07)transport(g,q,q>56)
 else xaxis(g,a)
 const u=win(q,42.93,43.24,47.69,48.13)
 fade(u,()=>{
   for(let j=0;j<4;j++){
     const v=j<2?S(q,44.49,45.94):S(q,46.15,46.97)
     const m=tracks[j],c=j%2?hot:cold
     const r=v**1.5,z=P(starts[j])
     const draw=j<2?1:S(q,45.94,46.31)
     fade(draw,()=>{
       const p=P(pathSample(m,r))
       const away=j%2?-1:1
       ring(z,11,c,2.7)
       if(j<2){
         const b=S(q,43.46+j*.37,44.12+j*.37)
         fade(4*b*(1-b),()=>ring(z,16+20*b,c,2))
       }
       curve(x=>P(pathSample(m,x)),c,4.5,r,[],214)
       sel(p,c,9,1)
       if(j<2)fade(1-S(q,44.54,44.96),()=>txt('x = '+j,z[0],z[1]-51,30,c))
       else fade(1-S(q,46.58,46.97),()=>txt('T = '+(j===2?'−2':'2'),z[0]+115*away,z[1]+away*45,28,c))
     })
   }
 })
 fade(win(q,43.21,43.65,44.4,44.88),()=>{
   pair('起點','Starting points',242,417,ink,27)
   txt('T = 0',242,501,33)
 })
 fade(win(q,44.82,45.46,45.91,46.08),()=>{
   txt('T ≈ '+fmt(base[2]),242,424,31,hot)
   txt('T ≈ '+fmt(base[0]),242,494,31,cold)
 })
 fade(win(q,46,46.31,46.92,47.22),()=>txt('x = 0.5',242,474,32,red))
 fade(win(q,46.87,47.43,47.66,47.97),()=>{
   // A bare grid denotes sampled coordinates, never a colored basin.
   fade(.44,()=>{for(let j=0;j<55;j++){
     const a=K(j/54),b=V(j/9-3)
     line([a,V(-3)],[a,V(3)],muted,1);line([K(0),b],[K(1),b],muted,1)
   }})
   for(let i=0;i<7;i++)fade(S(q,47.08+i*.065,47.32+i*.065),()=>sel(P(starts[i]),gold,7,1))
   pair('逐點覆核','Starts rechecked',242,422,gold,27)
   txt('7 / 3025',242,512,37,gold)
 })
 fade(win(q,47.95,48.26,49.6,50.18),()=>{
   const p=P(starts[4])
   const v=S(q,48.71,49.44)
   const h=S(q,48.04,48.79)
   fade(4*h*(1-h),()=>ring(p,55-36*h,red,2.6))
   fade(v,()=>{
    line([K(0),V(.8)],[K(v),V(.8)],red,3,[8,7])
    txt('T > 0.8',808,V(.8)-54,31,red)
    pair('高溫','Hot',1038,V(.8)-54,hot,25)
   })
   mark(g,p,0,1)
   txt('(0.5, 0)',p[0],p[1]+55,29,red)
   pair('鞍點','Saddle',242,423,red,27)
   pair('檔案標為低溫','File label “cold”',242,527,cold,26)
 })
 const corners=win(q,49.85,50.33,55.76,56.27)
 fade(corners,()=>{
   // One clipped endpoint for each start, both corners coincident
   // to display precision. At t=.04 only x=1 is compared.
   for(const j of [5,6]){
     const z=P(starts[j])
     const h=S(q,50.02+(j-5)*.41,50.65+(j-5)*.41)
     fade(4*h*(1-h),()=>ring(z,38-23*h,cold,2))
     fade(j===5?1-win(q,51.12,51.54,53.14,53.52):1,()=>{
      sel(z,ink,7,1)
      txt('('+starts[j][0]+', 3)',z[0]+(j===6?-81:81),z[1]+39*a,26,ink)
     })
   }
   fade(1-S(q,51.2,51.64),()=>{
     pair('檔案均標為低溫','Both filed as cold',242,415,cold,26)
     fade(S(q,50.79,51.12),()=>txt('h = 0.04',242,506,32,cold))
   })
   fade(S(a,.97,.995),()=>{
     const A=P(starts[6]),B=P(firstRK),C=P(firstAdaptive)
     const z=win(q,51.69,52.21,52.87,53.07),v=win(q,52.14,52.76,52.88,53.06)
     const shift=(p,r)=>pt(p,r,1-15/hypot(r[0]-p[0],r[1]-p[1]))
     fade(z,()=>line([K(0),V(-6)],[K(1.2),V(-6)],cold,2,[7,6]))
     fade(z,()=>{
       arrow(shift(B,A),shift(A,B),cold,3)
       sel(B,cold,8,1);ring(B,16+8*S(q,52,52.95),cold,2);txt('h = 0.04',242,495,32,cold)
       txt('T = −6',1050,V(-6)-37,30,cold)
     })
     fade(z,()=>txt('t = 0.04',242,415,31,ink))
     fade(v,()=>{
       arrow(shift(C,A),shift(A,C),hot,3)
       sel(C,hot,8,1)
       txt('Radau / BDF',719,V(3)-4,26,hot)
       txt('T ≈ 3.784',719,V(3)+44,29,hot)
     })
   })
   fade(S(q,53.04,53.49),()=>{
      txt('t = 65',242,412,35,ink)
      for(let i=0;i<2;i++){
        const p=P(cornerEnd[i]),c=i?hot:cold,k=i?1:-1
        const a=i?S(q,53.24,53.82):1
        fade(a,()=>{
          line(add(p,k*18,0),add(p,k*63,0),c,3)
          const u=S(q,i?54:54.86,i?54.8:55.72)
          fade(1-u,()=>ring(p,14+62*u,c,2))
          sel(p,c,9,1)
          txt('T ≈ '+fmt(cornerEnd[i][1]),p[0]+k*189,p[1],30,c)
          txt('h = '+(i?'0.002':'0.04'),p[0]+k*189,p[1]+47,27,c)
          if(i)fade(S(q,54.03,54.64),()=>txt('Radau / BDF',p[0]+k*189,p[1]+88,26,c))
        })
      }
      fade(S(q,55.03,55.83),()=>{
        pair('覆核的起點','Starts rechecked',242,486,gold,25)
        txt('7 / 3025',242,551,32,gold)
      })
   })
 })
}

// Decay in local modal coordinates. 1/e and each marked time are
// calculated from the linearization, not measurements of transients.
function slowing(g,q){
 const {fade,txt,pair,curve,sel,line,arrow,dot,ring,path}=g
 const [lo,hi]=coldSamples
 const T=slide(q,57,base[0],57.81,lo,60.64,lo,62.31,hi,64.08,hi,65.62,base[0])
 const d=coolant(T),z=coordinate(T,d),e=recovery(T),slow=rates(T)[1]
 dial(g,d,1);vertical(g);axis(g);branch(g)
 fade(1-S(q,57,57.66),()=>{for(const t of base)mark(g,coordinate(t),t)})
 fade(S(q,57,57.27),()=>crossline(g,d,1,T))
 const decay=win(q,57,57.62,65.29,65.76)
 fade(decay,()=>{
   const p=(t,v)=>[85+300*t/27,537-126*v],u=slide(q,57.52,0,58.78,recovery(lo),59.23,recovery(lo),60.85,26.6,61.58,0,64.31,26.8)
   const at=t=>p(t,exp(-t/e))
   arrow(p(0,0),p(28.5,0),ash,2.2)
   line(p(0,0),p(0,1.02),ash,2)
   txt('t',389,572,23,ash);txt('0',86,570,23,ash)
   line(p(0,exp(-1)),p(27,exp(-1)),muted,2,[5,6])
   const tag=win(q,58.07,58.39,59.45,60.27)
   fade(tag,()=>txt('1/e',354,458,27,gold))
   const P=t=>p(t,exp(-t/recovery(lo)))
   fade(S(q,60.72,61.34),()=>curve(v=>P(v*27),muted,2.7,1,[5,6]))
   curve(t=>at(t*27),cold,4.7)
   const point=at(u)
   line([point[0],537],point,gold,2.8,[5,5])
   sel(point,cold,6,1)
   txt('δ(t) = exp(λ t)',810,46,32,cold)
   const h=exp(-u/e)
   line(z,add(z,-52*h,-37*h),cold,3)
   dot(add(z,-52*h,-37*h),cold,6)
   fade(S(q,58.85,59.47),()=>{
     txt('λ ≈ '+fmt(slow,5),622,307,27,red)
     txt('τ = −1 / λ',622,365,31,ink)
     txt('τ ≈ '+fmt(e,2),622,417,30,cold)
   })
   fade(win(q,61.01,61.92,64.13,64.64),()=>{
     const b=coordinate(-fold)
     line(add(b,19,0),add(b,62,0),gold,2)
     txt('λ = 0',b[0]+112,b[1],26,gold)
   })
 })
 fade(S(q,65.74,65.96),()=>pair('合成模型','Synthetic model',242,470,red,28))
}
function explore(g,p,q=null){
 const {fade,txt,pair,line,sel,ring}=g
 const {T,d,x,list}=inspect(p),f=1-p.view
 dial(g,d,1);vertical(g);axis(g,f);branch(g,f,1,f)
 const labMode=q===null
 crossline(g,d,f,T,labMode?1:S(q,70.48,70.92))
 if(!labMode){
   fade(1-S(q,66,66.14),()=>pair('合成模型','Synthetic model',242,470,red,28))
   fade(win(q,66.05,66.54,66.87,67.24),()=>{
     txt('dx / dt = 0',242,421,30,cold)
     txt('dT / dt = 0',242,492,30,hot)
     for(const t of [-fold,fold])ring(coordinate(t),16+5*sin(q*6),gold,2.4)
   })
   fade(win(q,67.02,67.42,67.74,68.11),()=>{
     pair('檔案核對','Files matched',242,412,red,27)
     txt('23 / 23',242,502,35,red)
   })
   fade(win(q,67.92,68.31,68.68,69.09),()=>pair('合成模型','Synthetic model',242,470,red,28))
 }
 fade(labMode?1:S(q,68.92,69.25),()=>{
   const c=heat(T)
   txt('T = '+fmt(T,2),242,399,33,c)
   txt('x = '+fmt(x),242,456,31,ink)
   const [z,e]=status(T)
   pair(z,e,242,537,c,28)
   const p=chart(T,f)
   line([475,p[1]],add(p,-24,0),muted,2,[5,8])
   pair('平衡點 × '+list.length,'Equilibria × '+list.length,830,55,ink,24)
 })
}
export const offsets=[0,17,27,35,43,57,66]
export function draw(ctx,s){
 const g=pen(ctx,s.lang)
 if(s.params)return explore(g,s.params)
 const q=offsets[s.chapter]+s.cue+s.u
 if(q<17){
   dial(g,-4,S(q,15.55,16.8));vertical(g)
   if(q<7)begin(g,q)
   if(q>5)balances(g,q)
 }else if(q<27)stability(g,q)
 else if(q<35)sweeps(g,q)
 else if(q<43)dynamic(g,q)
 else if(q<57)basin(g,q)
 else if(q<66)slowing(g,q)
 else explore(g,{T:slide(q,66,base[0],66.79,base[2],67.77,base[0],68.1,base[0],68.86,-2.68,70.03,2.68,70.76,0),view:0},q)
}
