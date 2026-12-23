import {study} from './dataStudy.mjs'
import {ign,ext,da,standard,cross,equilibrium,bracket,branch,basis,reference,globalY,splitY,inspect} from './dataModel.mjs'
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const clamp=a=>Math.min(1,Math.max(0,a)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>clamp(t)**2*(3-2*clamp(t))
const fixed=(a,n=2)=>(Math.abs(a)<.5*10**-n?0:a).toFixed(n).replace('-','−')
const absErr=a=>a>0&&a<5e-8?a.toExponential(2).replace('e-','E−'):fixed(a,7)
const points=(a,b,n,f)=>arr(n+1,i=>f(mix(a,b,i/n),i/n))
const fold=ign.damkohler,off=ext.damkohler
const cold=ign.temperature/8,hot=reference(0),[G,S]=study.metrics
const T=study.protocol.hot_conversion_threshold
const ticks=f=>f.node_inputs.map((d,i)=>[standard(d),f.node_outputs[i]])
const gNodes=ticks(study.global),sNodes=[...ticks(study.left),...ticks(study.right)]
const digits=['全域','對準折疊點分段'],methods=['Global','Fold-aligned']
export const lab={
 chapter:5,title:['懸崖邊，哪一筆偏得最遠？','Trace the cliff edge'],
 intro:['拖動標準化輸入 ξ，或用方向鍵逐格移動。比較參考分支與全域或分段近似。試試 ξ = −0.001、0、0.001，注意參考在零點跳向哪邊。放大時只改變顯示範圍。','Drag the standardized input ξ or use the arrow keys. Compare the branch solution with either fit. Try ξ = −0.001, 0 and 0.001. Which branch counts at zero? Zoom changes only the displayed range.'],
 controls:[{key:'x',label:['輸入 ξ','Input ξ'],min:-1000,max:1000,step:1,value:0},
 {key:'mode',label:['擬合方式','Fit'],value:0,options:[[0,'全域 15 次','Global degree 15'],[1,'對準折疊點 7 + 7 次','Fold-aligned 7 + 7']]},
 {key:'zoom',label:['橫軸範圍','Horizontal scale'],value:1,options:[[1,'全區間','Entire interval'],[10,'放大 10 倍','Zoom 10×'],[100,'放大 100 倍','Zoom 100×']]}],
 format(key,v){return key==='x'?fixed(v/1000,3):String(v)},
 readout({x,mode}){
  const p=inspect(x/1000,mode),r=fixed(p.base,6),f=fixed(p.value,6),a=absErr(p.error),d=fixed(p.d,8)
  return ['Da = '+d+'。參考'+(x<0?'低溫':'高溫')+'分支 '+r+'，'+digits[mode]+'近似 '+f+'，絕對誤差 '+a+'。'+(p.miss?'門檻判斷相反。':'門檻判斷一致。')+(p.invalid?'預測超出 [0, 1]。':''),
          'Da = '+d+'. '+(x<0?'Cold':'Hot')+' reference '+r+'. '+methods[mode]+' fit '+f+'. Absolute error '+a+'. '+(p.miss?'Threshold disagreement.':'Threshold agreement.')+(p.invalid?' Outside [0, 1].':'')]
 }
}
export const nativePalette=true
const {min,max,sin,cos,PI,abs,hypot,floor}=Math
const ink='#231F23',rose='#A12B4B',wine='#7A1E3A',teal='#086C70',gold='#875607',blue='#155C8A',
      purple='#514287',rail='#AB9B8C',dim='#5E5256',paper='#FBF6E9'
const TAU=PI*2,f=fixed,smooth=(q,a,b)=>ease((q-a)/(b-a))
const xy=(p,r,t)=>[mix(p[0],r[0],t),mix(p[1],r[1],t)],add=([x,y],a,b)=>[x+a,y+b]
const X=x=>640+500*x,Y=y=>470-350*y,pt=(x,y)=>[X(x),Y(y)]
const xn=gNodes[8][0],foldXs=[ign.temperature,ext.temperature],end=branch(.073,'hot')
const cliff=[0,1].map(j=>arr(405,i=>{
  // A square-root coordinate near the lower turning point keeps the cusp resolved.
  const u=i/404,x=j?u:-((1-u)**2)
  return [x,reference(x,!j),globalY(x),splitY(x,!j)]
}))
const sample=arr(32,i=>{
  const x=(2*i+1)/32-1
  return {x,r:reference(x),g:globalY(x)}
})
const sorted=[...sample].sort((a,b)=>a.g-b.g)
const globalSamples=points(-1,1,576,x=>[x,globalY(x)])
const superscript=n=>String(n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('')
const sub=n=>String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[+d]).join('')
function brush(g,lang,q){
 g.lineCap='round';g.lineJoin='round'
 const go=(a,b)=>smooth(q,a,b),on=(a,b,c,d)=>go(a,b)*(1-go(c,d))
 function fade(k,fn){
   if(k<.0001)return
   const a=g.globalAlpha
   g.globalAlpha=a*clamp(k);fn();g.globalAlpha=a
 }
 function txt(v,x,y,size=30,c=ink,w=1120,align='center',math=true){
   const h=g.globalAlpha
   if(h<.31)return
   g.globalAlpha*=smooth(h,.31,.78)
   g.font=math?'400 '+size+'px "Cambria Math",Georgia,"Microsoft JhengHei",serif':'600 '+size+'px "Microsoft JhengHei","Segoe UI",sans-serif'
   g.textAlign=align;g.textBaseline='middle';g.fillStyle=c
   g.fillText(String(v),x,y,w)
   g.globalAlpha=h
 }
 const pair=(zh,en,x,y,w,c=dim,size=26)=>{
   if(lang!=='en')txt(zh,x,y-(lang==='both'?16:0),size,c,w,'center',false)
   if(lang!=='zh')txt(en,x,y+(lang==='both'?16:0),max(22,size-2),c,w,'center',false)
 }
 function path(a,c=rail,w=2,d=false){
   if(a.length<2)return
   g.beginPath();g.moveTo(...a[0])
   for(let j=1;j<a.length;j++)g.lineTo(...a[j])
   if(!w){g.closePath();g.fillStyle=c;g.fill();return}
   if(d)g.setLineDash(d===true?[7,8]:d)
   g.lineWidth=w;g.strokeStyle=c;g.stroke()
   if(d)g.setLineDash([])
 }
 const line=(p,r,c,w,d)=>path([p,r],c,w,d)
 const curve=(a,b,fn,c,w=4,d=false,n=160)=>path(points(a,b,n,fn),c,w,d)
 function dot(p,c=gold,r=7,edge=paper,w=2){
   g.beginPath();g.arc(...p,r,0,TAU);g.fillStyle=c;g.fill()
   if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
 }
 const halo=(p,c,r=8)=>{
   dot(p,c+'11',r+13,null);dot(p,c+'28',r+6,null);dot(p,c,r)
 }
 function tail(fn,t,c,r=8,len=.12){
   for(let i=9;i>0;i--)if(t>=i*len/9)fade((10-i)/11,()=>dot(fn(t-i*len/9),c,r*(10-i)/10,null))
   halo(fn(t),c,r)
 }
 function arrow(p,r,c=ink,w=3){
   const dx=r[0]-p[0],dy=r[1]-p[1],l=hypot(dx,dy)
   if(l<.4)return
   const k=min(.46,(8+w)/l),x=k*dx,y=k*dy
   line(p,add(r,-x*.78,-y*.78),c,w)
   path([r,add(r,-x+.46*y,-y-.46*x),add(r,-x-.46*y,-y+.46*x)],c,0)
 }
 const brace=(x,z,y,c=ink,w=2.6)=>{
   line([x,y],[z,y],c,w)
   for(const a of [x,z])line([a,y-8],[a,y+8],c,w)
 }
 const tick=(x,y,c=dim,h=8)=>line([x,y-h],[x,y+h],c,2)
 function post(p,r,c=gold,u=1){
   line(p,xy(p,r,u),c,2,true)
   dot(xy(p,r,u),c,5)
 }
 return {txt,pair,go,on,q,fade,path,line,curve,dot,halo,tail,arrow,brace,tick,post}
}
function axis(P,a=-1,b=1,n=0){
 const {line,tick,txt}=P
 line([140,470],[1140,470],rail,2)
 for(let j=0;j<=2;j++){
   tick(140+500*j,470)
   txt(f(mix(a,b,j/2),n),140+500*j,503,27,dim)
 }
 txt('ξ',1182,470,32,dim)
}
function model(P,k=1,color=ink,w=4,markers=true){
 const {path,dot}=P
 for(const [j,A] of cliff.entries()){
   path(A.map(p=>pt(p[0],p[k])),color,w)
   if(markers)dot(pt(0,j?A[0][k]:A.at(-1)[k]),j?color:paper,8,j?paper:color,2.8)
 }
}
function ramp(P,k=1,opacity=1){
 if(k<=0)return
 P.fade(opacity,()=>{
   const n=clamp(k)*576,p=pt(2*k-1,globalY(2*k-1))
   P.path([...globalSamples.slice(0,1+floor(n)).map(([x,y])=>pt(x,y)),p],rose,5.75)
   if(k>0&&k<1)P.halo(p,rose,8)
 })
}
function nodes(P,b=0,r=7.8,progress=1,opacity=1){
 const {fade,dot,line}=P
 fade(opacity,()=>gNodes.forEach(([x,y],i)=>{
   const [z,w]=sNodes[i],u=mix(x,z,b),point=pt(u,b===0?y:b===1?w:reference(u))
   const t=smooth(progress*18,i,i+3)
   if(t===0)return
   if(t<1)line([X(u),470],point,gold+'50',2,true)
   dot(xy([X(u),470],point,t),gold,r, paper,2)
 }))
}
function threshold(P,t=1){
 const {line,dot,txt}=P
 line(pt(-1,T),pt(2*t-1,T),gold,2.8,[10,8])
 if(t<1)dot(pt(2*t-1,T),gold)
 txt('0.8',94,Y(T),28,gold)
}
function cliffEnds(P){
 P.dot(pt(0,cold),paper,9,ink,3)
 P.dot(pt(0,hot),ink,9,paper)
}
function residual(P,start=-1,stop=1,k=1){
 for(const A of cliff){
   const run=A.filter(p=>p[0]>=start&&p[0]<=stop)
   if(!run.length)continue
   const fill=run.map(([x,r])=>pt(x,r)).concat([...run].reverse().map(([x,r,y])=>pt(x,mix(r,y,k))))
   P.path(fill,rose+'25',0)
   for(let i=0;i<run.length;i+=5){
     const [x,r,y]=run[i]
     P.line(pt(x,r),pt(x,mix(r,y,k)),(r>y?purple:rose)+'85',1.5)
   }
 }
}
function first(P){
 const {q,fade,go,on,line,path,halo,txt,pair,dot,brace,arrow}=P
 // Two groups of eight fixed samples. Each group projects onto its own axis.
 const lift=go(0,.94),join=go(1,1.94),reveal=go(1.94,2.58)
 const contract=go(6.03,6.78)
 const a=1-contract
 fade(a,()=>{
   for(const [j,A] of cliff.entries()){
     const k=go(1.98+j*.21,2.56+j*.34)
     if(!k)continue
     const R=A.filter(([x])=>abs(x)<=k).map(([x,y])=>pt(x,y))
     const h=j?k:-k
     R[j?'push':'unshift'](pt(h,reference(h,!j)))
     path([[R[0][0],470],...R,[R.at(-1)[0],470]],teal+'13',0)
     path(R,ink,4)
   }
   fade(go(2.39,2.62),()=>cliffEnds(P))
   fade(go(1.77,1.99)*(1-go(3.17,3.87)),()=>{
     for(const x of [-xn,xn])line(pt(x,0),pt(x,1),gold,2,true)
     brace(X(-xn),X(xn),83,gold)
     txt('?',640,51,37,gold)
   })
   fade(on(2.06,2.39,5.4,6.04),()=>{
     const u=go(2.16,4.29)
     residual(P,-u,u)
   })
   ramp(P,join,1-go(6,6.38))
   fade(1-go(1.14,1.82),()=>{
     for(let i=0;i<16;i++){
       const [x,y]=gNodes[i],h=smooth(lift*19,i,i+4)
       line(pt(x,y),pt(x,y*(1-h)),gold+'65',2,true)
       dot(pt(x,y*(1-h)),gold,3.9)
       if(h>0&&h<1)halo(pt(x,y),gold,8)
     }
     for(const j of [0,1])fade(go(.09+.38*j,.38+.38*j),()=>{
       const x=390+500*j,y=j?85:389
       brace(x-193,x+193,y,gold)
       txt('8',x,y-37,36,gold)
     })
   })
   nodes(P,0,8.5,1,1-go(5.94,6.34))
   fade(go(2.08,2.32),()=>{
     const u=go(2.03,2.91)
     const x=mix(-xn,xn,u)
     if(q<3)fade(1-go(2.83,3),()=>{
       line(pt(x,globalY(x)),pt(x,reference(x)),gold,3,true)
       halo(pt(x,reference(x)),ink)
       dot(pt(x,globalY(x)),rose)
     })
     const s=go(2.91,3.98)
     fade(on(2.86,3.04,3.86,4.12),()=>{for(const x of [-s,s]){
       const y=globalY(x),r=reference(x)
       arrow(pt(x,r),pt(x,y),x<0?purple:wine)
       halo(pt(x,y),rose)
     }})
   })
   fade(on(3.13,3.54,4.9,5.2),()=>pair('全域 15 次','Degree 15',323,250,290,wine))
   fade(on(3.95,4.23,4.88,5.18),()=>{
     threshold(P,go(4,4.53))
     const x=cross*go(4.47,4.94)
     halo(pt(x,globalY(x)),rose)
     line(pt(0,T),pt(x,T),gold,8)
   })
   fade(on(5,5.21,5.79,6.12),()=>{
     txt('8 + 8 = 16',326,244,44,gold)
     pair('分界已知？','Known boundary?',893,318,415,teal,30)
     for(const j of [0,1]){
       const t=go(5.06,5.91),x=(j?1:-1)*(1-t)
       const tip=pt(x,reference(x,!j))
       halo(tip,j?teal:blue,7)
       if(j)line(tip,[tip[0],245],gold+'AA',2,true)
       line([tip[0],j?390:tip[1]],[tip[0],470],gold+'AA',2,true)
     }
   })
 })
 fade(reveal,()=>{
   const t=go(2.29,2.72)
   const from=xy(pt(0,cold),[640,353],contract)
   const to=xy(pt(0,hot),[640,89],contract)
   fade((1-go(3,3.37))+go(5,5.6),()=>{
     line(from,xy(from,to,t),gold,2.8,true)
     dot(from,paper,8,ink,3);dot(to,ink,8)
   })
 })
}


function tank(P){
 const {q,on,go,fade,txt,line,dot,curve,path,arrow}=P
 // The line which marked the jump becomes the shaft of the stirrer.
 const arrive=go(6.54,7.1),aside=go(7.08,7.85),pour=go(9.33,10.3)
 const x=640-299*aside,t=q-6.6
 const wall=(y,r=1)=>u=>[x+162*cos(u*TAU),y+26*r*sin(u*TAU)]
 fade(arrive*(1-pour),()=>{
   for(const d of [-1,1]){
     const xx=x+162*d
     line([xx,148],[xx,mix(148,438,arrive)],dim,3)
     const h=d<0?225:379
     line([xx,h],[xx+d*64,h],teal,5)
     const u=clamp((q-7)*.91)%1
     arrow([xx-23+d*31,h],[xx+27+d*31,h],teal,3.3)
     dot([xx+d*31-24+48*u,h],teal,5)
   }
   curve(0,1,wall(148),dim,2.5)
   const height=mix(438,228,arrive)
   const fluid=[...points(0,.5,50,wall(438)),...points(.5,1,50,wall(height))]
   path(fluid,teal+'1C',0)
   curve(0,1,wall(438),dim,2.6);curve(0,1,wall(height),teal,2.6)
   for(let k=0;k<5;k++){
     const v=276+32*k,r=120-9*abs(k-2)
     const ring=u=>[x+r*cos(TAU*u),v+13*sin(TAU*u)+6*sin(TAU*u+1.4*t)]
     const h=t*(.61+.09*k)+k*.37
     for(const s of [h,h+.5]){
       curve(s-.27,s,ring,k%2?gold+'6F':teal+'64',2.5,false,26)
       dot(ring(s),k%2?gold:teal,4,null)
     }
   }
   line([x,89],[x,353],ink,4)
   line([x-26,86],[x+26,86],wine,11)
   const a=TAU*t*.83
   for(const s of [1,-1]){
     const u=88*s*cos(a),v=17*s*sin(a)
     path([[x,349],[x+u,341+v],[x+u,360+v],[x,355]],wine+'CD',0)
   }
   dot([x,353],gold,7)
 })
 const cancel=go(8.44,8.98),group=go(9.09,9.53)
 fade(on(7.10,7.47,7.9,8.18),()=>{
   txt('c',935,218,54,blue);P.pair('濃度','Concentration',935,285,320,blue)
   txt('θ',935,368,54,rose);P.pair('溫升','Temperature rise',935,436,320,rose)
 })
 fade(on(7.94,8.18,9.09,9.39),()=>{
   const times=go(8.06,8.49),h=218+71*cancel
   const c=times<.42?'1 − c':'8(1 − c)'
   txt(c,751,h,42,blue)
   txt('− θ',mix(751,899,cancel),360-71*cancel,42,rose)
   fade(1-go(8.56,8.89),()=>{
     txt(times<.42?'− R':'− 8R',962,218,41,wine)
     txt('+ 8R',962,360,41,wine)
     txt('= 0',1115,218,41,ink)
     txt('= 0',1115,360,41,ink)
     const r=go(8.44,8.79)
     for(const y of [218,360])line([912,y],[912+100*r,y],gold,3.6)
   })
   fade(go(8.76,8.99),()=>txt('= 0',1024,289,42,ink))
   const a=go(8.12,8.42)*(1-go(8.47,8.81))
   fade(a,()=>{dot([594,218],gold,28,null);txt('×8',594,218,27,paper)})
   fade(1-group,()=>txt('R = Da c exp(20θ / (20 + θ))',884,475,32,dim))
 })
 const phi=go(9.38,10.04),shrink=go(10.26,10.96)
 const xx=mix(654,140,pour),w=mix(431,1000,pour),y=440+30*pour
 const theta=1.3+4.5*phi-5.8*shrink,z=xx+w*(1-theta/8)
 fade(on(9.27,9.6,10.28,10.62),()=>{
   const p=mix(873,640,pour),v=289-113*pour
   txt('c + θ / 8 = 1',p,v,52,ink)
 })
 fade(on(9.34,9.75,10.74,11),()=>{
   line([xx,y],[z,y],blue,11);line([z,y],[xx+w,y],rose,11)
   dot([z,y],ink,9)
   fade(1-go(10.52,10.86),()=>{
     txt('c',mix(xx,z,.5),y-41,34,blue)
     txt('θ / 8',mix(z,xx+w,.5),y-41,34,rose)
     P.brace(xx,xx+w,y+35,dim);txt('1',xx+w/2,y+72,32,dim)
   })
 })
 fade(go(10.12,10.54),()=>{
   const z=go(10.49,11)
   txt('Da(θ) = θ / (8 − θ) × exp(−20θ / (20 + θ))',640,mix(276,57,z),mix(43,34,z),ink)
   const tip=[140+1000*equilibrium(theta)/.073,470-350*theta/8]
   line([140,tip[1]],tip,teal,2.4,true)
   line(tip,[tip[0],470],gold,2.4,true)
   P.halo(tip,teal)
 })
}
// The same equilibrium curve is used in both directions of the zoom.
// Coordinates are physical Da and dimensionless temperature throughout.
const eqRanges=[[0,ign.temperature],[ign.temperature,ext.temperature],[ext.temperature,end]]
const eqColors=[blue,purple,teal]
const eqPoint=(d,t)=>[140+1000*d/.073,Y(t/8)]
const along=t=>eqPoint(equilibrium(t),t)
function chart(P,extent=end,prime=false){
 const {go,fade,curve,line,txt,tick}=P
 line([140,470],[1140,470],rail,2);line([140,470],[140,120],rail,2)
 for(const d of [0,.02,.04,.06]){
   const x=eqPoint(d,0)[0]
   tick(x,470)
   txt(f(d),x,501,27,dim)
 }
 for(const t of [2,4,6,8]){
   const y=Y(t/8)
   line([131,y],[149,y],dim,2)
   txt(String(t),106,y,26,dim)
 }
 txt('Da',1182,470,30,ink);txt('θ',140,81,35,ink)
 for(const [j,[a,b]] of eqRanges.entries()){
   if(extent<a)continue
   const k=prime&&j!==0?1-.69*P.on(42,42.31,43.78,44):1
   const lost=j===1?go(15.36,16.17):0
   fade(k*(1-.57*lost),()=>curve(a,min(b,extent),along,eqColors[j],5.2,j===1,150))
 }
}
function turning(P){
 const {q,fade,on,go,txt,pair,line,dot,halo,curve,arrow,tail}=P
 const t=end*go(11.01,11.971)
 fade(go(10.47,11.0),()=>chart(P,t))
 fade(1-go(11.8,12.21),()=>{
   if(q<11)return
   txt('Da(θ) = θ / (8 − θ) × exp(−20θ / (20 + θ))',640,57,34,ink)
 })
 fade(on(11,11.03,11.96,12.2),()=>{
   const p=along(t)
   line([140,p[1]],p,teal,2.3,true)
   line(p,[p[0],470],gold,2.3,true)
   tail(s=>along(end*s),t/end,gold,8,.071)
   txt('θ = '+f(t,3)+'      Da ≈ '+f(equilibrium(t),5),640,563,35,ink)
 })
 for(const [j,v] of foldXs.entries()){
   const x=along(v),h=go(12.0+j*.23,12.57+j*.23)
   fade(on(11.96+j*.23,12.18+j*.23,13.0,13.41),()=>{
     const spread=mix(.77,.011,h),a=along(v-spread),b=along(v+spread)
     const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
     const u=65*cos(angle),w=65*sin(angle)
     line(add(x,-u,-w),add(x,u,w),gold,2.9,true)
     dot(a,gold,5);dot(b,gold,5);halo(x,gold,7)
     const z=j?-121:116
     txt(f(equilibrium(v),5),x[0]+z,x[1],28,gold)
   })
 }
 fade(on(12.23,12.68,12.97,13.35),()=>txt('dDa / dθ = 0',640,56,40,gold))
 if(q<13)return
 const d=.041+.005*go(13,14)-.005*go(14,15)-.021*go(15,15.95)+.023*go(16.04,16.98)+(fold-.043)*go(17.01,17.955)+(.068-fold)*go(19.02,19.91)
 const a=eqPoint(d,0),b=eqPoint(d,8),fraction=go(13,13.71)
 fade(1-go(19.06,19.89),()=>{
   line(a,xy(a,b,fraction),gold,2.6)
   fade(go(13.13,13.42),()=>txt('Da = '+f(d,6),640,56,34,gold))
 })
 const roots=['cold','mid','hot'].map((b,j)=>j<2&&d>fold+1e-11||j>0&&d<off?null:branch(d,b))
 const chosen=q>=18?2:0
 for(const [j,t] of roots.entries()){
   if(t===null||fraction<t/8)continue
   const p=eqPoint(d,t),col=eqColors[j],sign=j===1?-1:1
   const extend=go(14+.13*j,14.59+.132*j)
   fade(1-go(15,15.37),()=>{
     const u=1-go(13.71,14.10)
     halo(p,col,8)
     fade(u,()=>txt(j+1,p[0]+35,p[1]-19,32,col))
     fade(go(13.95,14.25),()=>{
       // A schematic pair of perturbation arrows, not a phase trajectory.
       const z=66+17*(1-extend)
       for(const v of [-1,1]){
         const x=v*z,y=v*19
         const edge=add(p,x,y),near=add(p,x*.24,y*.24)
         if(sign===1)arrow(edge,near,col,3.5)
         else arrow(near,edge,col,3.5)
       }
       const x=j===0?1055:j===1?973:391
       pair(j===1?'鞍點':'穩定',j===1?'Saddle':'Stable',x,j===2?125:j===1?302:410,164,col,25)
     })
   })
   if(q>=15){
     fade(go(14.99,15.32)*(j===chosen?1:1-go(15.22,15.91)),()=>halo(p,col,j===chosen?10:6))
   }
 }
 fade(on(15.0,15.33,15.7,16.04),()=>txt('?',933,267,60,dim))
 const arrived=q>=18
 fade(go(15.88,16.2),()=>{
   const start=branch(.02,'cold'),finish=branch(min(fold,d),'cold')
   const a=eqPoint(.02,start)
   curve(start,finish,along,blue,7)
   dot(a,blue,8)
   if(!arrived&&d<fold)halo(eqPoint(d,finish),blue,10)
   fade(1-go(17.31,17.78),()=>txt('Da₀ = 0.020',a[0],548,32,blue))
   const h=go(17.18,17.97),c=along(ign.temperature),r=eqPoint(fold,8*hot)
   fade(h,()=>{
     line(c,add(c,0,-80*h),gold,3,true)
     dot(c,paper,9,blue,3)
     if(!arrived)fade(1-go(17.74,18),()=>txt('Da* ≈ '+f(fold,5),870,562,30,wine))
   })
   if(arrived){
     line(c,r,gold,2.6,true)
     dot(c,paper,9,blue,3);dot(r,teal,9)
     const target=eqPoint(d,branch(d,'hot'))
     curve(8*hot,branch(d,'hot'),along,teal,6)
     halo(target,teal,10)
     fade(on(18,18.31,19.65,20),()=>{
       txt('Da < Da*',678,393,29,blue)
       txt('Da ≥ Da*',1026,194,30,teal)
     })
     const u=go(18.01,18.78)
     fade(on(18,18.06,18.68,19),()=>dot(r,teal+'12',13+34*u,teal,2))
     fade(on(19,19.28,19.66,20),()=>pair('選取規則','Branch choice',414,291,321,ink,26))
   }
 })
}


// A camera window always uses a linear horizontal scale. Restrict the two
// retained branches to that window before projecting, even during a zoom.
function focus(P,t){
 const {fade,curve,line,dot}=P
 const k=smooth(t,0,.26),u=smooth(t,.23,.96)
 const a=mix(0,da(-1),u),b=mix(.073,da(1),u),xx=d=>140+1000*(d-a)/(b-a)
 const A=[xx(fold),Y(cold)],B=[xx(fold),Y(hot)]
 fade(1-k,()=>chart(P))
 for(const [j,[l,r]] of [[branch(a,'cold'),ign.temperature],[8*hot,branch(b,'hot')]].entries()){
   const fn=v=>[xx(equilibrium(v)),Y(v/8)]
   fade((1-u)*k,()=>curve(l,r,fn,[blue,teal][j],5.2))
   fade(u,()=>curve(l,r,fn,ink,4))
 }
 fade(k,()=>{
   line(A,B,gold,2.6,true)
   dot(A,paper,9,ink,3);dot(B,ink,9)
   line([140,470],[1140,470],rail,2)
   for(const d of [a,fold,b]){
     const x=xx(d)
     P.tick(x,470)
     P.txt(f(d,5),x,505,27,d===fold?wine:dim)
   }
   P.txt('Da',1187,470,29,dim)
 })
}
function event(P){
 const {q,fade,on,go,txt,halo,line,post,brace,dot}=P
 if(q<21){
   fade(1-go(20,20.17),()=>turning(P))
   fade(go(20,20.17),()=>focus(P,q-20))
 }
 else{
   model(P)
   fade(1-go(23,23.63),()=>line(pt(0,cold),pt(0,hot),gold,2.6,true))
   fade(1-go(23.06,23.45),()=>{
     line(pt(-1,0),pt(1,0),rail,2)
     for(const x of [-1,0,1]){
       P.tick(X(x),470);txt(f(da(x),5),X(x),505,27,x?dim:wine)
     }
     txt('Da',1187,470,29,dim)
   })
 }
 fade(on(20.12,20.57,21,21.34),()=>txt('y = θ / 8',397,297,44,teal))
 fade(on(21,21.14,22.0,22.39),()=>{
   const x=-.67*(1-go(21,21.54))**2
   const p=pt(x,reference(x))
   halo(p,ink,9)
   if(x===0)cliffEnds(P)
   fade(go(21.21,21.46),()=>txt('0.1727',516,354,33,blue))
   fade(go(21.53,21.83),()=>txt('0.9279',753,207,33,teal))
 })
 fade(on(22,22.14,23.18,23.54),()=>{
   const h=go(22,22.91)
   for(const j of [-1,1]){
     const z=X(h*j)
     brace(640,z,302,gold)
     line([z,302],[z,470],gold,1.6,true)
     fade(go(22.24,22.69),()=>txt('0.008',640+j*250,264,32,gold))
   }
 })
 fade(go(23.34,23.8),()=>axis(P))
 fade(on(23,23.34,24.0,24.45),()=>{
   txt('Da = Da* + 0.008 ξ',640,562,36,ink)
   const s=go(23.35,23.98)
   line([640,433],[640,358-162*s],wine,2.7,true)
 })
 fade(go(23.94,24.36),()=>{
   const h=go(24.08,24.96)
   for(let i=0;i<16;i++){
     const t=smooth(h*18,i,i+3)
     if(t===0)continue
     const x=X(-1+i/8),z=x+62.5*t
     line([x+6,548],[max(x+6,z-6),548],i>=8?teal:blue,8)
     if(i>=8)fade(go(25.87+i*.008,26.69),()=>{
       const y=Y(reference(-1+(i+.5)/8))
       const clear=i>=10&&i<=13?go(26.21,26.66):0
       line([x+31,y],[x+31,277],teal+'64',1.8,true)
       fade(1-clear,()=>line([x+31,277],[x+31,357],teal+'64',1.8,true))
       line([x+31,357],[x+31,548],teal+'64',1.8,true)
       dot([x+31,mix(y,548,go(26+(i-8)*.036,26.53+(i-8)*.036))],teal,5.4)
     })
   }
   fade(on(24.15,24.44,24.96,25.36),()=>txt('ΔP = Δξ / 2',640,282,40,ink))
 })
 fade(go(25.01,25.26),()=>{
   const k=go(25,25.76)
   threshold(P,k)
   fade(go(25.36,25.78),()=>txt('y ≥ 0.8',382,214,33,gold))
   fade(go(25.98,26.93),()=>{
     P.path([pt(0,T),pt(1,T),pt(1,0),pt(0,0)],teal+'0B',0)
     line(pt(0,T),pt(0,0),gold,2,true)
     fade(go(26.21,26.66),()=>{
       txt('½ = 50%',894,323,47,teal)
     })
   })
 })
}
// At the chapter boundary the first samples replace equal length markers.
// Start them from their actual positions, without treating Gauss nodes as uniform.
function building(P){
 const {q,fade,on,go,txt,pair,line,path,halo,curve,post,dot,brace,arrow}=P
 fade(1-go(27.04,27.51),()=>event(P))
 fade(go(27.04,27.51),()=>{
   fade(1-go(28,28.61)+go(29.85,30.34),()=>axis(P))
   fade(1-go(27.69,28.46)+go(29.91,30.49)*(1-go(30.62,31.23))+.48*go(32.01,32.55),()=>model(P))
 })
 nodes(P,0,7.7,go(27,27.89),1-.65*on(28,28.39,29.8,30.18))
 const coeff=study.global.coefficients
 fade(on(27.64,28.18,29.95,30.33),()=>{
   // Each Legendre shape has its own signed ordinate. Weighted shapes
   // shrink onto the same zero line as the component enters the sum.
   const h=go(28.08,28.92),u=go(29.01,29.92)
   const base=301,A=150
   line([140,base],[1140,base],rail,2)
   for(const j of [0,1,3]){
     const color=[blue,teal,ink,gold][j]
     fade(1-go(29,29.32),()=>{
       const p=x=>[X(x),base-A*basis(x,j)*mix(1,coeff[j],h)]
       const fn=v=>p(v*2-1)
       const z=go(27.9+j*.06,28.57+j*.076)
       curve(0,z,fn,color,3.5)
       if(z<1)halo(fn(z),color,6.5)
       fade(h,()=>txt(f(coeff[j],3)+' P'+sub(j),335+163*j,64,33,color))
     })
   }
   if(q>=29){
     const at=u*15,k=min(14,floor(at)),z=ease(at-k)
     const y=x=>base-A*mix(basis(x,k),basis(x,k+1),z)
     fade(go(29.14,29.4),()=>{
       for(let j=0;j<k;j+=3)curve(-1,1,x=>[X(x),base-A*basis(x,j)],gold+'2D',1.8)
       curve(-1,1,x=>[X(x),y(x)],wine,4,false,320)
       for(let j=0;j<=15;j++){
         const x=189+60*j
         line([x,514],[x,514-67*coeff[j]],j<=at?rose:rail,7.8)
         txt(j,x,548,24,j<=at?ink:rail)
       }
       txt('P₀, P₁, … , P₁₅',640,62,36,ink)
     })
   }
 })
 fade(on(29.98,30.24,30.81,31.04),()=>{
   const h=go(30,30.73),sum=go(30.49,31.02)
   for(const [i,[x,y]] of gNodes.entries()){
     const y0=Y(y),z=mix(470,y0,smooth(h*20,i,i+5))
     line([X(x),470],[X(x),z],gold+'9C',2)
     dot([X(x),z],gold,6)
     // For k=0 the terms are positive: w_i y_i / 2.
     const w=2*(1-x*x)/(16*basis(x,15))**2
     const from=[X(x),y0],to=[X(x),470-1450*w*y/2]
     line([X(x),470],to,rose,6)
     dot(xy(from,to,sum),rose,5)
   }
   txt('c₀ = ½ Σ wᵢ yᵢ ≈ '+f(coeff[0],4),640,57,35,wine)
 })
 if(q>=30.85&&q<32.09){
   const v=go(31,31.81)*15,j=min(floor(v),14),h=ease(v-j)
   const calc=x=>mix(globalY(x,j),globalY(x,j+1),h)
   fade(on(30.85,31.09,31.86,32.08),()=>{
     curve(-1,1,x=>pt(x,globalY(x,j)),gold+'77',2.6,true,320)
     for(let k=0;k<=100;k++){
       const x=-1+k/50
       line(pt(x,globalY(x,j)),pt(x,calc(x)),rose+'69',2)
     }
     curve(-1,1,x=>pt(x,calc(x)),rose,5.45,false,520)
     fade(on(30.96,31.17,31.51,31.81),()=>txt('Σ cₖ Pₖ(ξ)',640,57,35,wine))
   })
 }
 fade(on(31.61,31.92,32.21,32.56),()=>txt('max |eᵢ| ≈ 6 × 10⁻¹⁵',640,57,35,ink))
 fade(go(31.76,32.01),()=>ramp(P))
 if(q>=31.5)nodes(P,0,7.7,1,go(31.5,31.82))
 if(q>=32){
   const t=go(32,32.94),x=mix(-xn,xn,t)
   fade(on(32,32.16,32.95,33.19),()=>{
     for(const v of [-xn,xn])line(pt(v,0),pt(v,1),gold,2,true)
     const fn=s=>{const z=mix(-xn,xn,s);return pt(z,globalY(z))}
     curve(-xn,x,v=>pt(v,globalY(v)),wine,7)
     P.tail(fn,t,wine,8,.1)
   })
   const r=mix(xn,1,go(32.93,33.96))
   fade(go(32.67,33.13),()=>{
     residual(P,-r,r)
     for(const x of [-r,r]){
       const y=globalY(x)
       arrow(pt(x,reference(x)),pt(x,y),gold,2.6)
       halo(pt(x,y),wine)
     }
   })
 }
}


// Maintain the cold endpoint during the close-up. The camera is linear in
// both axes, with handoff marks when the hot branch leaves its viewport.
function coldLens(P){
 const {q,fade,go,on,txt,line,dot,curve,arrow,halo}=P
 const t=on(37.95,38.52,38.97,39.5)
 const a=-(.05**t),b=.021**t
 const span=.029**t,lo=cold-span*mix(cold,(cold-.145)/.029,t),hi=lo+span
 const x=v=>140+(v-a)*1000/(b-a),y=h=>470-(h-lo)*350/(hi-lo)
 const map=(v,h)=>[x(v),y(h)]
 const j=x(0)
 line([140,470],[1140,470],rail,2)
 for(const v of [a,0,b]){
   P.tick(x(v),470);txt(f(v,t>.075?3:0),x(v),503,26,dim)
 }
 txt('ξ',1182,470,32,dim)
 for(const fn of [reference,splitY]){
   const col=fn===reference?ink:teal,w=fn===reference?8:4.5
   const at=z=>map(z,fn(z,true))
   curve(0,1,v=>at(a*(1-v)**2),col,w,false,168)
   dot(at(0),paper,fn===reference?9:6,col,2.7)
   if(hi>.905)fade(smooth(hi,.905,.99),()=>{
     curve(0,b,v=>map(v,fn(v)),col,w)
     dot(map(0,fn(0)),col,fn===reference?9:6)
   })
 }
 for(const [v,h] of sNodes)if(v>a&&v<b&&h<hi+.056*(hi-lo)&&h>lo)dot(map(v,h),gold,7.2)
 const approach=go(38.31,38.93)
 const xx=mix(max(a,-.027),0,approach)
 fade(on(38.3,38.54,38.99,39.15),()=>{
   const m=map(xx,reference(xx,true)),n=map(xx,splitY(xx,true))
   line(m,n,gold,4);halo(m,ink,7.5);halo(n,teal,7.5)
   fade(go(38.53,38.83),()=>{
     const r=y(cold),s=y(splitY(0,true))
     for(const [z,v,c] of [[r,cold,ink],[s,splitY(0,true),teal]]){
       line([j+13,z],[j+101,z],c,2,true)
       txt(f(v,5),j+176,z,33,c)
     }
     arrow([j+43,r],[j+43,s],gold,3.5)
     txt('|e(0⁻)| ≈ '+f(S.one_sided_fold_maximum_absolute_error,6),640,562,37,wine)
   })
 })
}
function split(P){
 const {q,go,on,fade,txt,pair,arrow,halo,dot,line,curve,brace}=P
 if(q>=37.95&&q<39.5){coldLens(P);return}
 const cut=go(34.02,34.89)
 const slide=go(34.95,35.89)
 fade(1-go(35.92,36.26)+go(36.86,37.24),()=>axis(P))
 fade(.48+.52*cut,()=>model(P,1,ink,4+4*go(36.8,37.8)))
 if(q<35.46){
   ramp(P,1,1-go(34.7,35.39))
   fade(1-go(34.25,34.84),()=>residual(P))
   fade(1-go(34,34.15),()=>{for(const t of [-1,1])halo(pt(t,globalY(t)),wine)})
 }
 fade(on(34,34.19,37.36,37.95),()=>{
   const p=[640,mix(76,470,cut)]
   line([640,76],p,gold,2.6,true)
   if(cut<1)halo(p,gold,7)
   else dot(pt(0,0),gold,7)
   fade(1-go(35.54,35.93),()=>txt('ξ = 0',713,296,32,gold))
 })
 if(q<37.96){
   for(let i=0;i<16;i++){
     const [x,y]=gNodes[i],[z,h]=sNodes[i]
     const u=smooth(slide*1.3,.04*(i%8),1+.04*(i%8))
     const xx=mix(x,z,u),r=u===0?y:u===1?h:reference(xx)
     fade(on(35.0,35.27,35.72,35.97),()=>{
       line(pt(x,y),pt(xx,r),gold,2.8,true)
       dot(pt(x,y),paper,6,gold)
     })
     dot(pt(xx,r),gold,7.8)
   }
 }
 fade(on(35.04,35.36,35.8,36.19),()=>{
   for(const j of [-1,1]){
     const x=640+j*250
     brace(x-222,x+222,267,gold)
     txt('8',x,306,37,gold)
   }
 })
 fade(on(35.92,36.22,36.86,37.18),()=>{
   const t=go(36.11,36.86)
   for(const j of [-1,1]){
     const cx=640+j*250
     const z=v=>cx+v*(250-30*t)
     line([z(-1),481],[z(1),481],teal,3)
     for(const l of [-1,1]){
       P.tick(z(l),481,teal)
       fade(t,()=>txt(l<0?'−1':'1',z(l),516,28,teal))
     }
     txt(j<0?'u = 2ξ + 1':'u = 2ξ − 1',cx,65,35,ink)
     fade(t,()=>txt('Σ₀⁷ cₖ Pₖ(u)',cx,561,32,teal))
   }
   for(const [v,r] of sNodes){
     const z=v<0?390:890,x=z+(X(v)-z)*(1-.12*t)
     const y=mix(Y(r),481,t)
     line(pt(v,r),[x,y],gold+'8C',1.8,true)
     dot([x,y],gold,6.7)
   }
 })
 if(q>=36.91){
   const u=go(36.91,37.83)
   for(const j of [-1,1]){
     const fn=t=>{const v=j*(1-t);return pt(v,splitY(v,j<0))}
     curve(0,u,fn,teal,4.3,false,200)
     fade(1-go(37.76,37.96),()=>P.tail(fn,u,teal,8))
     if(u===1)dot(fn(1),j<0?paper:teal,6,teal,2.5)
   }
   if(q>=39.5){
     const v=-.41*(1-go(39.5,39.94))**2
     const r=v===0?hot:reference(v)
     nodes(P,1)
     line(pt(v,0),pt(v,1),gold,2.6,true)
     fade(1-go(39.98,40.2),()=>halo(pt(v,r),gold,7.5))
     cliffEnds(P)
     fade(go(39.87,40.27),()=>{
       const h=go(40.16,40.89)
       arrow([740,212],[660,157],teal,3.2)
       txt('y(0) ≈ '+f(hot,4),904,229,34,teal)
       fade(h,()=>{
         arrow([534,353],[618,402],dim,2.6)
         txt('y(0⁻) ≈ '+f(cold,4),371,337,32,dim)
       })
       dot(pt(0,hot),teal+'0D',15+19*h,teal,2.3)
     })
   }
 }
}
function referenceCheck(P){
 const {q,fade,go,on,txt,pair,curve,path,line,dot,halo,brace,arrow}=P
 if(q<42){
   fade(1-go(41,41.49),()=>split(P))
   fade(go(41,41.49),()=>focus(P,1-go(41.24,41.996)))
 }
 const d=.054,v=standard(d)
 if(q>=42&&q<44.61){
   const p=eqPoint(d,branch(d,'cold')),x=p[0],z=go(44,44.59)
   if(q<44)chart(P,end,true)
   else{
     const land=go(44.48,44.61)
     fade(1-land,()=>focus(P,z))
     fade(land,()=>model(P))
   }
   const frac=go(42.03,42.44),start=go(42.42,43.93)*9
   fade((1-go(43.84,44.18))*frac,()=>{
     line([x,470],[x,120],gold,3.5)
     txt('Da = 0.054',x,64,34,gold)
     const j=floor(start),[lo,hi]=bracket(d,'cold',j)
     const mid=(lo+hi)/2,left=equilibrium(mid)<d
     // Retained interval keeps its true height. A second segment maps
     // the entire cold bracket onto [0,1] in the adjacent clear space.
     const h=start-j,a=smooth(h,.28,.93),lost=left?lo:hi
     const lower=left?mix(lo,mid,a):lo,upper=left?hi:mix(hi,mid,a)
     const axis=t=>[1051,Y(t/8)]
     for(const y of [lower,upper]){
       line(along(y),axis(y),dim+'9C',1.8,true)
       line(add(axis(y),-9,0),add(axis(y),9,0),dim,2)
       dot(along(y),teal,6)
     }
     const full=t=>[1115,345-210*t/ign.temperature]
     for(const y of [0,ign.temperature])line(axis(y),full(y),dim+'88',1.7,true)
     line(full(0),full(ign.temperature),rail,2.6)
     line(full(lower),full(upper),teal,7)
     line(full(lost),full(mid),rose+'70',3.4,true)
     for(const y of [0,ign.temperature])line(add(full(y),-9,0),add(full(y),9,0),rail,2.4)
     dot(full(mid),gold,6.4)
     line(axis(lower),axis(upper),teal,7)
     const m=along(mid)
     halo(m,blue,7)
     arrow(m,[x,m[1]],gold)
     txt('θ',1115,96,33,teal)
     txt('Δθ = θ* / 2'+superscript(j),433,564,33,teal)
     txt('Da(θₘ) '+(left?'<':'>')+' 0.054',877,564,32,wine)
   })
   fade(frac*(1-go(44.49,44.6)),()=>{
     const xp=140+1000*(d-mix(0,da(-1),smooth(z,.09,.93)))/(mix(.073,da(1),smooth(z,.09,.93))-mix(0,da(-1),smooth(z,.09,.93)))
     halo([xp,p[1]],blue,8)
   })
 }
 if(q<44.56)return
 fade(go(44.56,44.72),()=>{
   if(q>=44.61)model(P)
   axis(P)
   const lift=go(44.54,45.04),coarse=go(45.19,45.84)
   fade(1-go(46.11,46.62),()=>{
     for(let i=0;i<48;i++){
       const x=-1+(2*i+1)/48,h=smooth(lift*1.61,.59*i/47,1+.59*i/47)
       const b=x+(i%2?-1:1)*coarse/48
       const point=pt(b,reference(b))
       const low=[X(b),470]
       line(low,xy(low,point,h),gold+'6A',1.9)
       dot(xy(low,point,h),gold,5.4)
     }
     fade(1-go(45.61,45.91),()=>txt('N = 32,768',397,59,34,ink))
     fade(go(45.21,45.62),()=>txt('N = 16,384',845,59,34,ink))
     fade(go(45.45,45.87),()=>{
       txt('|Δ RMSE| < 10⁻⁶',410,562,34,teal)
       txt('|Δ W₁| < 10⁻⁶',866,562,34,teal)
     })
   })
   const k=go(46.03,46.65)
   fade(k,()=>{
     // Magnify the two closest midpoint cells in coordinate space.
     const u=211*k,x=640
     line([x-2*u,301],[x+2*u,301],dim,2)
     for(const j of [-1,1]){
       const t=pt(j/32768,reference(j/32768))
       const end=[x+j*u,301]
       line(t,end,gold,2,true)
       dot(t,gold,7);dot(end,gold,8)
       P.tick(x+2*j*u,301)
       txt((j<0?'−':'+')+'1 / N',x+j*u,j>0?351:250,33,gold)
     }
     P.tick(640,301,wine,13)
     txt('0',640,350,30,wine)
     fade(go(46.52,46.87),()=>{
       txt('N = 32,768',640,563,30,ink)
       cliffEnds(P)
     })
   })
 })
}


// Signed area is computed with the same cell midpoints as the benchmark.
// Delay the reduction until the error sequence is first requested.
let reduction
function reduce(){
 if(reduction)return reduction
 const n=study.reference.fine_midpoints
 let pos=0,neg=0
 for(let i=0;i<n;i++){
   const x=-1+(2*i+1)/n,e=globalY(x)-reference(x)
   if(e<0)neg-=e/n
   else pos+=e/n
 }
 return reduction=[pos,neg]
}
function metrics(P){
 const {q,fade,go,on,txt,pair,path,curve,line,dot,halo,brace,arrow}=P
 if(q<47.47)fade(1-go(47,47.47),()=>referenceCheck(P))
 // Subtract the moving ordinate of the reference branch at every x.
 if(q<51.46){
   const sub=go(47.08,47.92),sq=go(49.08,49.74),squash=go(49.73,50.32)
   const y0=mix(296,409,sq),ampl=452-235*squash
   const difference=(r,e)=>mix(Y(r),y0-mix(e*ampl,e*e*1730,sq)*(1-.63*squash),sub)
   const zero=r=>mix(Y(r),y0,sub)
   fade(go(47,47.43)*(1-go(50.98,51.51)),()=>{
     for(const A of cliff){
       const base=([x,r])=>[X(x),zero(r)]
       const to=([x,r,v])=>[X(x),difference(v,v-r)]
       for(let i=1;i<A.length;i+=5){
         const p=A[i-1],b=A[min(A.length-1,i+4)]
         const color=p[2]>p[1]||sq>=.5?rose:purple
         path([base(p),to(p),to(b),base(b)],color+'2E',0)
         line(base(p),to(p),color+'64',1.2)
       }
       path(A.map(base),ink,2.7)
       path(A.map(to),rose,4.7)
       dot(to(A[0][0]===0?A[0]:A.at(-1)),A[0][0]===0?rose:paper,7,rose)
     }
     fade(sub,()=>txt('0',101,y0,29,ink))
     fade(on(47.17,47.47,48.01,48.32),()=>txt('e = p₁₅(ξ) − y(ξ)',640,57,37,ink))
     fade(on(47.42,47.72,48.51,48.86),()=>{
       const r=go(47.36,48.27)
       for(const j of [0,1]){
         const x=j?1-r:-1+r,y=reference(x,!j),v=globalY(x)
         const p=[X(x),difference(v,v-y)]
         arrow([X(x),zero(y)],p,gold,3.2);halo(p,v<y?purple:rose)
       }
     })
     if(q>=48)fade(on(48,48.28,48.91,49.19),()=>{
       const [p,n]=reduce(),t=go(48.16,48.85)
       const z=466,x=z+365,y=x-365*n/p,h=544
       arrow([z,h],[x,h],rose,6)
       arrow([x,h-17],[mix(x,y,t),h-17],purple,5)
       txt('+'+f(p,5),z-117,h,32,rose)
       txt('−'+f(n,5),x+122,h-17,32,purple)
       fade(go(48.43,48.84),()=>txt('|E[p₁₅] − E[y]| ≈ '+f(G.mean_absolute_error,5),640,56,36,ink))
     })
     fade(on(49,49.21,49.84,50.13),()=>{
       txt('e²',551,62,46,wine)
       fade(sq,()=>txt('→  √E[e²]',718,63,39,ink))
       const u=go(49.07,49.65)
       const x=mix(-.46,-.003,u),r=reference(x),v=globalY(x)
       const z=difference(v,v-r)
       line([X(x),zero(r)],[X(x),z],gold,4)
       halo([X(x),z],gold)
       fade(go(49.63,49.86),()=>{
         const y=y0-G.rmse**2*1730*(1-.63*squash)
         line([140,y],[1140,y],teal,2.5,true)
       })
     })
   })
 }
 if(q>=49.91&&q<51.61){
   const u=go(50.03,50.93)
   fade(on(49.91,50.25,51.04,51.5),()=>{
     // Both bars have the same linear scale. The small bar has a cap.
     const l=299,a=823*G.rmse/.08,b=a*S.rmse/G.rmse
     for(const [j,w] of [a,b].entries()){
       const y=165+j*97,c=j?teal:rose
       const h=go(50+j*.19,50.53+j*.18)
       txt(j?'p₇₊₇':'p₁₅',195,y,34,c)
       line([l,y],[l+w*h,y],c,8)
       P.tick(l+w*h,y,c,11)
       txt(f(j?S.rmse:G.rmse,6),j?461:984,y-38,32,c)
     }
     txt('RMSE',190,68,38,ink)
     fade(u,()=>txt('≈ '+Math.round(G.rmse/S.rmse)+' ×',725,266,44,wine))
   })
 }
 if(q>=51){
   const fly=go(51,51.91),sort=on(52,52.61,54.03,54.51)
   const xs=sample.map(({x})=>X(x)),yp=sample.map(({r})=>Y(r))
   fade(fly,()=>{
     line(pt(-1,0),pt(1,0),rail,2)
     for(const [i,m] of sample.entries()){
       const k=sorted.indexOf(m),x=xs[k]
       const u=mix(xs[i],x,sort),startY=409-1730*.37*(m.g-m.r)**2
       const y=mix(startY,Y(m.g),fly)
       if(sort>0&&sort<1)line([xs[i],y],[u,y],rose+'80',1.8,true)
       const referencePoint=[xs[i],mix(409,yp[i],fly)]
       dot(referencePoint,paper,7.3,ink,2.3)
       dot([u,y],rose,5.6,paper,1)
       const h=smooth(go(52.38,52.98)*40,i,i+9)
       if(h>0)fade(1-go(54.03,54.33),()=>{
         line(referencePoint,xy(referencePoint,[xs[i],Y(sorted[i].g)],h),gold,3.7)
       })
     }
     fade(on(51.43,51.79,52.49,52.81),()=>pair('32 個示意中點','32 illustrative midpoints',374,258,408,dim,27))
     fade(on(52.45,52.72,54.02,54.48),()=>{
       const u=go(52.53,53.9)
       txt('W₁ = Σ |p₍ᵢ₎ − y₍ᵢ₎| / N',640,65,35,ink)
       for(const [j,k] of [G,S].entries()){
         const col=j?teal:rose
         fade(go(52.71+j*.23,53.1+j*.23),()=>{
           const x=j?896:375
           txt(j?'p₇₊₇':'p₁₅',x,251,30,col)
           txt(f(k.wasserstein_1,7),x,305,37,col)
         })
       }
       fade(u,()=>txt('≈ '+Math.round(G.wasserstein_1/S.wasserstein_1)+' ×',640,305,42,ink))
       txt('N = 32,768',640,562,31,ink)
       const j=floor(31*u)
       const t=yp[j],b=Y(sorted[j].g)
       P.tick(xs[j],470,gold)
       line([xs[j],t],[xs[j],b],gold,5)
       dot([xs[j],t],ink,7);halo([xs[j],b],gold,6)
     })
   })
 }
}
function late(P){
 const {q,fade,go,on,txt,pair,dot,halo,brace,line,path,arrow,curve}=P
 if(q<54.61)fade(1-go(54.09,54.6),()=>metrics(P))
 fade(go(54.03,54.59),()=>{
   axis(P)
   fade(1-go(59.21,59.85)+go(60.83,61.26),()=>model(P,1,ink,4.3))
   ramp(P,1,1-go(60.46,61.13)*.48)
   fade(on(54.03,54.31,59.01,59.46),()=>threshold(P,go(54,54.87)))
 })
 const c=X(cross)
 fade(on(54.47,54.89,58.89,59.43),()=>{
   const x=cross*go(56.0,56.55),a=pt(x,globalY(x)),b=pt(x,reference(x))
   const t=go(55.0,55.53)
   line(pt(0,hot),xy(pt(0,hot),pt(0,0),t),ink,2,true)
   fade(go(54.93,55.14),()=>{
     line(a,b,gold,2.7,true)
     halo(a,rose)
     dot(b,ink,8)
     if(q<56.2)fade(1-go(55.85,56.23),()=>{
       txt(f(globalY(0),3),755,Y(globalY(0)),32,rose)
       txt(f(hot,3),545,Y(hot),32,teal)
       fade(go(55.14,55.76),()=>arrow([628,224],[628,Y(globalY(0))-8],wine,3))
     })
   })
   const drop=go(56.52,56.98)
   if(drop>0)line([c,Y(T)],[c,mix(Y(T),470,drop)],wine,3,true)
   fade(drop,()=>{
     path([[640,Y(T)],[c,Y(T)],[c,470],[640,470]],rose+'32',0)
     for(let y=204;y<470;y+=15)line([640,y],[c,y-15],wine+'65',1.9)
     dot([c,Y(T)],wine,8)
     brace(640,c,467,wine)
   })
   fade(on(56.67,56.94,57.74,58.14),()=>{
     const h=go(57.0,57.52)
     const l=640-287*h,r=c+258*h
     line([640,474],[l,538],wine,2,true);line([c,474],[r,538],wine,2,true)
     brace(l,r,539,wine)
     fade(h,()=>txt('ΔDa ≈ 0.000463',640,576,30,wine))
     fade(h,()=>{
       txt('0.000463',355,234,33,rose)
       line([245,261],[465,261],dim,2.5)
       txt('0.016',355,294,33,ink)
       txt('≈ 2.89%',901,257,45,wine)
     })
   })
   fade(on(58.0,58.36,58.86,59.15),()=>{
     const t=go(58.33,58.91)
     line([c,536],[1140,536],rose,6)
     line([640,575],[640+500*t,575],teal,6)
     txt('P₁₅ ≈ 47.11%',466,536,31,rose)
     fade(t,()=>txt('P₇₊₇ = 50%',466,575,31,teal))
     fade(t,()=>model(P,3,teal,3.8))
   })
 })
 fade(go(59.02,59.22),()=>{
   const k=go(59.04,59.78),u=go(59.54,60.36)
   line(pt(-1,1),pt(2*k-1,1),gold,2.5,true)
   txt('1',104,Y(1),31,gold)
   const out=globalSamples.filter(([x,v])=>(v>1||v<0)&&x<=2*k-1)
   for(const [j,[x,v]] of out.entries()){
     line(pt(x,clamp(v)),pt(x,v),wine,3)
     const detail=smooth(u*1.58,.46*j/out.length,1+.46*j/out.length)
     if(detail>0)line(pt(x,1),pt(x,1-detail),rose+'42',2)
   }
   if(out.length>0){
     const x=out[floor((out.length-1)*u)][0]
     const m=pt(x,globalY(x))
     halo(m,rose,6.5)
   }
   // Magnify the overshoot sevenfold. Both axes scale by exactly seven.
   const lens=on(59.45,59.86,60.03,60.46)
   fade(lens,()=>{
     const project=(x,y)=>xy(pt(x,y),[354+3500*(x-.175),273-2450*(y-1)],lens)
     const v=x=>project(x,globalY(x))
     for(const x of [.11,.24])line(pt(x,1),project(x,1),gold+'80',1.5,true)
     line(project(.11,1),project(.24,1),gold,2.1,true)
     for(let i=0;i<=90;i++){
       const x=mix(.11,.24,i/90)
       if(globalY(x)>1)line(project(x,1),v(x),rose+'51',2.8)
     }
     curve(.11,.24,v,rose,4.5)
     fade(smooth(lens,.8,1),()=>txt('y > 1     × 7',358,341,35,wine))
   })
   fade(go(60.21,60.54),()=>{
     txt('y ∉ [0, 1]',392,220,36,ink)
     txt('N = 32,768',392,286,29,dim)
     txt('p₁₅     '+f(100*G.invalid_support_mass,2)+'%',950,289,39,rose)
   })
   fade(go(60.34,60.92),()=>{
     model(P,3,teal,4)
     txt('p₇₊₇     0%',950,358,37,teal)
   })
 })
}


function finale(P){
 const {q,fade,go,on,txt,pair,line,path,halo,dot,brace,arrow}=P
 if(q<61.48)fade(1-go(61,61.47),()=>late(P))
 const sweep=go(61.07,61.83)
 fade(go(61,61.47),()=>{
   axis(P)
   const hide=on(62.78,63.29,64.55,65.16)
   fade(1-hide,()=>{
     model(P)
     ramp(P,1,.52*(1-go(61.44,62.34))+go(65.53,66.14))
     fade(1-go(62.53,62.94),()=>model(P,3,teal,4))
     nodes(P,sweep*(1-go(65.05,65.87)))
   })
   fade(1-go(61.83,62.28),()=>{
     txt('p₁₅',311,250,39,rose)
     txt('N = 16',311,305,43,gold)
     txt('p₇₊₇',896,250,39,teal)
     txt('N = 8 + 8',896,305,43,gold)
     for(const [x,y] of gNodes)dot(pt(x,y),paper,5.5,rose,2)
   })
   fade(on(61.63,62.07,64.47,65.07),()=>{
     const t=go(61.71,62.56)
     line([640,86],[640,mix(86,470,t)],gold,3.1,true)
     fade(on(61.92,62.19,62.91,63.18),()=>{
       txt('dDa / dθ = 0',378,247,35,gold)
       txt('Da* ≈ '+f(fold,6),378,304,34,wine)
       arrow([536,312],pt(-.034,cold+.025),gold)
       pair('定位成本未計','Search cost excluded',900,307,414,dim,26)
     })
   })
   if(q>=62.85)fade(on(62.85,63.19,64.73,65.16),()=>{
     const t=.14*go(63,63.45)+.14*go(63.47,63.97)-.28*go(64.24,64.96)
     const h=X(max(0,t)),l=320
     line([140,l],[1140,l],rail,14)
     line([640,l],[1140,l],teal,14)
     line([640,l],[h,l],rose,14)
     brace(640,h,l-37,wine)
     line([h,l-91],[h,470],wine,2.5,true)
     halo([h,l],rose,8.5)
     txt('ΔDa',h,l-119,37,wine)
     txt('ΔDa / 0.016 = '+f(50*t,2)+'%',371,231,34,wine)
     fade(on(63.49,63.7,64.07,64.42),()=>P.tick(X(.14),320,wine,26))
     fade(1-go(64,64.29),()=>pair('只移動事件分界','Event boundary only',903,106,472,dim,26))
     fade(go(64.06,64.32),()=>pair('移界後重新擬合？尚未測試','Refit after shifting? Untested',640,559,776,ink))
   })
   fade(on(65,65.25,65.99,66.32),()=>{
     threshold(P,go(65,65.64))
     pair('單一合成案例','One synthetic case',363,291,405,dim)
     txt('P(y ≥ 0.8) = ½',893,300,34,teal)
   })
   fade(go(65.91,66.24),()=>{
     const v=go(66.12,66.91)
     const x=-xn*(1-v)
     for(const j of [0,1]){
       const a=j?-x:x,r=reference(a,!j)
       line(pt(a,r),pt(a,globalY(a)),gold,3,true)
       dot(pt(a,r),ink,8)
       halo(pt(a,globalY(a)),rose,7)
     }
     residual(P,-xn*v,xn*v)
     for(const s of [-xn,xn])line(pt(s,0),pt(s,1),gold,2,true)
     fade(go(66.27,66.82),()=>{
       cliffEnds(P)
       txt('y(0) ≈ '+f(hot,3),403,149,37,ink)
       txt('p₁₅(0) ≈ '+f(globalY(0),3),897,Y(globalY(0)),36,wine)
       line([512,149],[625,149],ink,2,true)
       line([655,Y(globalY(0))],[765,Y(globalY(0))],wine,2,true)
       line(pt(0,hot-.036),pt(0,globalY(0)+.03),gold,4)
     })
   })
 })
}
// The lab keeps the same abscissa, fold convention and fitted ordinates.
// The two marks use distinct outlines even when the curves almost coincide.
function experiment(P,{x,mode,zoom}){
 const {txt,pair,line,path,curve,dot,halo}=P
 const v=x/1000,p=inspect(v,mode),col=mode?teal:rose
 const w=1/zoom,h=min(1-w,max(-1+w,v)),l=h-w,r=h+w
 const xx=u=>640+500*(u-h)/w,at=(u,y)=>[xx(u),Y(y)]
 const xx0=xx(v),limit=p.invalid||p.miss
 axis(P,l,r,3)
 threshold(P)
 line(pt(-1,1),pt(1,1),rail,2,true)
 txt('1',94,Y(1),27,dim)
 for(const j of [0,1]){
   const a=j?max(0,l):l,b=j?r:min(0,r)
   if(a>b)continue
   const R=[],F=[]
   for(let i=0;i<=240;i++){
     const u=i/240,z=mix(a,b,j?u:1-(1-u)**2)
     R.push(at(z,reference(z,!j)));F.push(at(z,mode?splitY(z,!j):globalY(z)))
   }
   path(R,ink,8.5);path(F,col,4.5)
 }
 if(l<=0&&r>=0){
   line(at(0,cold),at(0,hot),rail,2.6,true)
   dot(at(0,cold),paper,8,ink,2.9);dot(at(0,hot),ink,8)
 }
 for(const [u,y] of (mode?sNodes:gNodes))if(u>=l&&u<=r)dot(at(u,y),gold,6.8)
 const ref=at(v,p.base),fit=at(v,p.value)
 line([xx0,94],[xx0,469],gold,2.2,true)
 line(ref,fit,gold,6)
 dot(ref,paper,13,ink,3.7);dot(ref,ink,5.1,null);dot(fit,col,7.6)
 txt('ξ = '+f(v,3),271,58,37,ink)
 txt('×'+zoom,1062,58,32,dim)
 txt('|e| = '+absErr(p.error),640,58,33,limit?wine:dim)
 // Place the joint readout in the margin below the graph. The body and
 // lab use identical colours and hollow/solid markers.
 dot([135,560],paper,11,ink,3);dot([135,560],ink,4.5,null)
 txt('y = '+f(p.base,5),275,562,38,ink)
 dot([505,560],col,9)
 txt((mode?'p₇₊₇':'p₁₅')+' = '+f(p.value,5),649,562,37,col)
 if(p.invalid)pair('越界','Outside [0, 1]',1026,560,325,wine)
 else if(p.miss)pair('門檻判斷相反','Event mismatch',1026,560,325,wine)
 else pair('門檻判斷一致','Event agrees',1026,560,325,teal)
}
const firstCue=[0,6,13,20,27,34,41,47,54,61]
export function draw(g,s){
 const q=firstCue[s.chapter]+s.cue+s.u,P=brush(g,s.lang,q)
 if(s.params)return experiment(P,s.params)
 if(q<6.96)first(P)
 if(q>=6.54&&q<11)tank(P)
 if(q>=10.47&&q<20)turning(P)
 if(q>=20&&q<27)event(P)
 if(q>=27&&q<34)building(P)
 if(q>=34&&q<41)split(P)
 if(q>=41&&q<47)referenceCheck(P)
 if(q>=47&&q<54)metrics(P)
 if(q>=54&&q<61)late(P)
 if(q>=61)finale(P)
}
