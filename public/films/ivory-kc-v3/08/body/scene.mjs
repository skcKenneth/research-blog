import {study} from './dataStudy.mjs'
import {prior,projection,combine,nis,groups,gates,points,sample,scalarGain} from './dataModel.mjs'

import {truth,estimates} from './data-motion.mjs'
export const nativePalette=true
const wine='#7A1E3A',rose='#A12B4B',teal='#086C70',violet='#514287',gold='#875607',paper='#FBF6E9',grey='#66585A',ink='#231F23',rule='#D7C8B8'
const pi=Math.PI,tau=2*pi,clamp=t=>Math.max(0,Math.min(1,t)),lerp=(a,b,t)=>a+(b-a)*t
const ease=t=>clamp(t)**2*(3-2*clamp(t)),arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const fmt=(x,n=2)=>x.toFixed(n)
const point=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]
const polar=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)]
const quad=(a,b,c,u)=>point(point(a,b,u),point(b,c,u),u)
const sum=a=>a.reduce((s,v)=>s+v,0)
const phase=x=>x-Math.floor(x)
const val=(a,i)=>{const n=Math.floor(i);return lerp(a[n],a[n+1]??a[n],i-n)}
const start=[0,8,16,24,32,39,48,55]
const hues=[grey,violet,teal,wine],rain=[teal,violet,gold]
const errorBlocks=estimates.map(arm=>arm.map((day,i)=>day.map((x,j)=>x-truth[i][j])))
const hits=study.hits.map((row,d)=>Array.from(row,(v,i)=>({d,i,yes:v==='1'}))).flat()
const nHit=hits.filter(h=>h.yes).length
const pair=a=>'('+a.join(', ')+')'
const {arms}=study
const controls=[
  {key:'mode',label:['可以量度的量','Observation'],value:0,options:[[0,'兩區合計','Total only'],[1,'只量第一區','First area only'],[2,'兩區分開量','Both separately']]},
  {key:'first',label:['第一區真值','First area truth'],min:0,max:100,step:1,value:40}
]
export const lab={
  chapter:7,title:['總數相同，能分辨嗎？','What does a total hide?'],
  intro:['兩區的模擬真值合計為 100，原估計是 (45, 35)。估計時只用選定的讀數。例如只量第一區時，估計者不知道總數。看看哪個可行點最接近原估計。這是獨立的無雜訊幾何示例。','This noiseless example is separate from the six-area study. The hidden values add to 100. The estimator sees only the selected reading. With the first area alone, it never sees the total. Find the feasible point nearest to (45, 35).'],
  controls,readout({mode,first}){
    const {truth,after,residual}=projection(first,mode)
    const what=mode===0?'100':mode===1?first:pair(truth)
    return ['讀數 '+what+'。真值 '+pair(truth)+'，更新後 '+pair(after)+'。估計減真值為 '+pair(residual)+'。',
      'Reading '+what+'. Truth '+pair(truth)+'. Updated estimate '+pair(after)+'. Estimate minus truth '+pair(residual)+'.']
  }
}
export function draw(g,s){
 const q=s.params?59.9:start[s.chapter]+s.cue+s.u
 const L=(z,e)=>s.lang==='zh'?z:s.lang==='en'?e:z+'  '+e
 const labels=[L('未更新','Open loop'),L('直接','Direct'),L('正確','Correct'),L('錯配','Wrong')]
 const S=(i,j)=>ease((q-i)/(j-i)),win=(i,j,k,l)=>S(i,j)*(1-S(k,l))
 const K=(...points)=>{for(let i=2;i<points.length;i+=2)if(q<=points[i])return lerp(points[i-1],points[i+1],S(points[i-2],points[i]));return points.at(-1)}
 g.lineCap='round';g.lineJoin='round'
 function show(u,paint){
   if(u<.0001)return
   const old=g.globalAlpha;g.globalAlpha=old*clamp(u);paint();g.globalAlpha=old
 }
 function text(t,x,y,size=29,c=ink,align='center',width=1160,weight=500){
   g.font=weight+' '+size+'px "Cambria Math","Microsoft JhengHei","Segoe UI Symbol",Arial,sans-serif'
   g.textAlign=align;g.textBaseline='middle';g.fillStyle=c
   g.fillText(String(t),x,y,width)
 }
 function path(pts,col,w=3,dash=[],fill=false){
   if(pts.length<2)return
   g.beginPath();g.moveTo(...pts[0])
   for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
   if(fill){g.fillStyle=col;g.closePath();g.fill()}
   else {g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])}
 }
 function line(A,B,c=rule,w=2,d=[]){path([A,B],c,w,d)}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function dot(P,r,c,edge=paper,w=1.8){
   if(r<.1)return
   g.beginPath();g.arc(...P,r,0,tau);g.fillStyle=c;g.fill()
   if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
 }
 function arc(P,r,c,start=0,end=tau,w=3){
   if(r<=0)return
   g.beginPath();g.arc(...P,r,start,end);g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function glow(P,r,c,u=1){
   if(r<.2)return
   const gr=g.createRadialGradient(...P,0,...P,r)
   gr.addColorStop(0,c+'5A');gr.addColorStop(.42,c+'30');gr.addColorStop(1,c+'00')
   show(u,()=>rect(P[0]-r,P[1]-r,2*r,2*r,gr))
 }
 function pin(P,c=gold,r=7){glow(P,3.6*r,c);dot(P,r,c,paper,2)}
 function arrow(A,B,c=ink,w=3,k=12){
   const l=Math.hypot(B[0]-A[0],B[1]-A[1]);if(l<1)return
   const u=Math.min(k,l*.65)/l,x=(B[0]-A[0])*u,y=(B[1]-A[1])*u
   line(A,[B[0]-.5*x,B[1]-.5*y],c,w)
   path([B,[B[0]-x-.5*y,B[1]-y+.5*x],[B[0]-x+.5*y,B[1]-y-.5*x]],c,1,[],true)
 }
 function gradient(x,y,X,Y,c,h){const gr=g.createLinearGradient(x,y,X,Y);gr.addColorStop(0,c);gr.addColorStop(1,h);return gr}
 function run(P,v,c,w=4,dash=[],n=90){
   if(v<=0)return
   path(arr(n+1,i=>P(v*i/n)),c,w,dash)
 }
 function span(x,X,y,c=ink,w=3){
   line([x,y],[X,y],c,w);for(const i of [x,X])line([i,y-7],[i,y+7],c,w)
 }
 function vspan(x,y,Y,c=ink,w=3){
   line([x,y],[x,Y],c,w);for(const i of [y,Y])line([x-6,i],[x+6,i],c,w)
 }
 function fraction(x,y,w,top,bot,u,col=ink,size=33){
   const l=w*.5*clamp(u*2)
   if(l>0)line([x-l,y],[x+l,y],col,2.1)
   show(ease(u*1.7),()=>text(top,x,y-32,size,col))
   show(ease(u*2-1),()=>text(bot,x,y+33,size,col))
 }

 function trail(f,u,c,r=7,d=.12,n=21){
   for(let i=1;i<=n;i++){
     const a=clamp(u-d*(n-i+1)/n),b=clamp(u-d*(n-i)/n)
     if(b>a)show(.68*i/n,()=>line(f(a),f(b),c,r*.78*i/n))
   }
   pin(f(u),c,r)
 }
 function link(A,B,c,u,w=2.2,flow=1){
   const route=t=>point([A[0],lerp(A[1],B[1],t)],[B[0],lerp(A[1],B[1],t)],ease(t))
   run(route,u,c+'89',w,[],36)
   const v=phase(q*1.15+A[0]/360)
   if(flow>0&&v<=u)show(flow,()=>trail(route,v,c,5,.14,8))
 }
 function ringLabel(P,t,c,r=21,size=25){
   dot(P,r,paper,c,2.5);text(t,...P,size,c)
 }
 function cross(P,c,r=6,w=2.4){
   for(const a of [1,-1])line([P[0]-r,P[1]-a*r],[P[0]+r,P[1]+a*r],c,w)
 }
 function tick(P,v,w=10,c=grey){line([P[0]-(v?w:0),P[1]-(v?0:w)],[P[0]+(v?w:0),P[1]+(v?0:w)],c,2)}
 function markX(P,t,c=ink,d=29,size=26){tick(P,false,4,c);text(t,P[0],P[1]+d,size,c)}
 const baseX=i=>145+198*i
 const outlet=i=>244+396*i
 // The same hundred counters split twice, then become marks on x+y=100.
 function split(){
   const u=S(.45,1.68),f=K(1.94,40,2.79,55,3.21,40,3.88,55,4.51,28,4.96,66)
   const fold=S(3.81,4.48),x=390,y=534,z=4.55
   const D=a=>[x+z*a,y-(100-a)*z]
   const origin=[x,y]
   const count=Math.round(f)
   show(1-S(3.77,4.04),()=>{
      const l=lerp(486,145,u),r=lerp(794,1135,u)
      span(l,r,133,wine,2)
      text('100',640,84,44,wine)
      show(1-S(.86,1.24),()=>text('?',640,550,41,gold))
      show(S(.81,1.46),()=>{
        text(count,300,540,41,teal);text(100-count,980,540,41,violet)
        text(count+' + '+(100-count)+' = 100',640,539,32,ink)
      })
      show(win(2.07,2.44,2.78,2.92)+win(3.22,3.44,3.74,3.98),()=>{
        arrow([792,300],[490,300],gold,3.5)
        text('+ 15',540,340,31,teal);text('− 15',740,340,31,violet)
      })
   })
   show(fold,()=>{
      path([D(0),origin,D(100)],grey,2)
      run(t=>D(100*t),fold,gold,3)
      for(const j of [0,50,100])markX([x+z*j,y],j)
      text('y',x-33,y-z*100,30)
      text('x',x+z*100+32,y,30)
   })
   for(let i=0;i<100;i++){
     const j=i%10,h=Math.floor(i/10)
     const b=ease(f-i)
     const v=ease(u*1.25-h/36)
     const A=[487+34*j,176+34*h]
     const B=[830+34*j,176+34*h],C=[145+34*j,176+34*h]
     const P=point(A,quad(B,[640+9*j,27+8*h],C,b),v)
     const Q=point(P,D(i+.5),fold)
     const c=i<count?teal:violet
     if(b>0&&b<1&&v===1&&fold<.3){
       run(t=>quad(B,[640+9*j,27+8*h],C,lerp(Math.max(0,b-.19),b,t)),1,gold+'78',2,[],15)
       glow(Q,28,gold)
     }
     dot(Q,lerp(10.7,3.1,fold),v<.18?grey:c,paper,lerp(1.6,.4,fold))
   }
   show(fold,()=>{
     const P=D(f)
     line(P,[P[0],y],teal,2,[5,6]);line(P,[x,P[1]],violet,2,[5,6])
     pin(P,gold,9)
     text('x + y = 100',767,149,35,wine)
     text(pair([count,100-count]),P[0]+26,P[1]-29,29,ink,'left')
     const n=17*S(4.37,4.75)
     arrow(D(f+1),D(f+n),gold,4)
     arrow(D(f-1),D(f-n),gold,4)
   })
 }
 // Six separate latent coordinates. Their stock heights remain fixed as
 // a distinct incoming stream illustrates the daily additions.
 function areas(){
   const gather=S(4.75,5.49),cover=win(6.92,7.8,8.16,8.86),base=457
   const lift=S(8.72,9.82),pairs=S(9.88,10.89),fuse=S(11.02,11.82)
   const r=truth[0],j=5*S(5.92,6.92)
   for(let i=0;i<6;i++){
     const t=(i+.5)/6,top=base-r[i]*13.4
     const P=point([390+455*t,79+455*t],[baseX(i),base],gather)
     const x=P[0],y=P[1]
     const c=i%2?violet:teal,w=68
     const H=lerp(y,top,S(5+i*.09,5.48+i*.09))
     show(1-S(8.82,9.35),()=>{
       const z=lerp(H,y,cover)
       line([x-54,y],[x+54,y],grey,1.8)
       rect(x-w/2,z,w,y-z,gradient(x,z,x,y,c+'8C',c+'24'))
       line([x-w/2,z],[x+w/2,z],c,3)
       show(cover,()=>text('?',x,y-63,45,gold))
       show(gather*S(5.17,5.47)*(1-cover)*(1-S(8.74,8.97)),()=>{
         text(r[i],x,H-34,31,c)
         show(Math.max(0,1-Math.abs(i-j))*win(5.89,6.16,6.94,7.08),()=>{
           pin([x,H],gold,7);line([x,H],[x,y],gold,2,[5,6])
         })
       })
     })
     const Q=point([x,y+50],[x,128],lift)
     const Z=point(Q,[outlet(Math.floor(i/2)),348],fuse)
     show(S(5.09,5.42)*(1-S(11.03,11.48)),()=>ringLabel(Z,i+1,lift>.6?rain[Math.floor(i/2)]:grey,22))
     show(win(9.14,9.48,10,10.45),()=>{
       const A=[x,207],B=[x,427]
       line(A,B,c+'52',2.5)
       for(let m=0;m<3;m++){
          const u=phase(q*.92+m/3+.1*i)
          const pos=v=>[x+Math.sin(2*pi*v)*12,lerp(A[1],B[1],v)]
          trail(pos,u,c,4.5,.12,10)
       }
     })
     show(1-fuse,()=>{
       const k=Math.floor(i/2),v=ease(1.6*pairs-.3*k)
       if(v>0)link(Q,[outlet(k),348],rain[k],v,3.6,v)
     })
   }
   show(win(5.52,5.97,6.95,7.38),()=>text(L('合成真值','Synthetic truth')+'    t = 0',873,123,30,ink))
   show(win(7.2,7.71,8,8.26),()=>{
     for(let i=0;i<3;i++){
       const x=outlet(i)
       for(const k of [2*i,2*i+1])link([x,167],[baseX(k),340],rain[i],S(7.25,7.79),2.7,0)
       ringLabel([x,154],'y'+(i+1),rain[i],27)
     }
   })
   show(win(8,8.42,8.85,9.16),()=>{
     const z=lerp(457,122,S(8.18,8.67))
     vspan(78,457,z,teal,2.5)
     text(L('存量','Stock')+'   I(t)',739,147,36,teal)
   })
   show(win(9,9.33,9.8,10.21),()=>text(L('當日新增','New that day'),643,529,31,ink))
   for(let i=0;i<3;i++){
      const A=[outlet(i),348],B=[outlet(i),148]
      const p=point(A,B,fuse)
      show(S(10.13+i*.13,10.54+i*.13),()=>{
        dot(p,8,rain[i])
        text(groups[0][i].join(' + '),p[0],p[1]+42,30,rain[i])
      })
      show(fuse,()=>{
         for(let j=0;j<3;j++){
           const x=p[0]+(j-1)*94
           link([x,429],[p[0],p[1]+75],rain[i],fuse,2.4)
           text(['t','t−1','t−2'][j],x,470,28,rain[i])
         }
      })
   }
 }
 // Keep the first report in view. Two old values actually move over one
 // day as a new one comes in. No fractional intermediate report is sampled.
 function delay(){
   const open=S(11.69,12.34),scale=6.1,day=S(14.07,14.71)
   const u=S(12.52,13),v=S(13.1,13.53),fold=S(15.07,15.61)
   const terms=[20,40,10],newer=[10,20,40],w=[.15,.35,.5]
   const values=day<.5?terms:newer
   const components=values.map((a,i)=>a*w[i]),total=sum(components),expected=combine(...values)
   const X=i=>183+i*272,base=430
   show((1-fold)*open,()=>{
      text(L('算例','Example'),166,80,24,grey)
      for(let i=0;i<3;i++){
        const x=X(i)
        line([x-74,base],[x+74,base],grey,2)
        text(['t','t−1','t−2'][i],x,base+38,31)
        show(S(12+i*.16,12.39+i*.16),()=>text(fmt(100*w[i],0)+'%',x,base+89,32,rain[i]))
      }
   })
   const gather=1-win(14,14.19,14.57,14.79)
   for(let i=-1;i<=2;i++){
     const value=i<0?10:terms[i]
     const k=clamp(day)
     const j=Math.max(0,Math.min(2,i+(day>=.5?1:0)))
     const alpha=i<0?day:i===2?1-day:1
     const x=lerp(150+94*Math.max(0,i),X(i)+272*k,open)
     const y=lerp(429,base,open),h=value*scale*open
     show(alpha*(1-fold),()=>{
       if(i===-1&&x<88)return
       rect(x-38,y-h,76,h,rain[j]+'16')
       line([x-38,y-h],[x+38,y-h],rain[j],2)
       text(value,x,y-h-34,32,rain[j])
       const height=lerp(h,h*w[j],u*gather)
       rect(x-38,y-height,76,height,rain[j]+'6A')
       line([x-38,y-height],[x+38,y-height],rain[j],3)
     })
   }
   const target=[1039,base],weight=total*scale
   const blend=1-win(14,14.24,14.51,14.77)
   show(blend,()=>{
     let dy=0
     for(let i=0;i<3;i++){
       const m=S(12.59+i*.13,13.16+i*.13),A=[X(i),base-scale*components[i]/2]
       const H=lerp(1,.62,v)*scale*components[i]
       const B=[target[0],base-dy-H/2],P=quad(A,[840,88],B,m)
       show(m*(1-fold),()=>rect(P[0]-38,P[1]-H/2,76,H,rain[i]+'BC'))
       dy+=H
     }
     const tip=[target[0],base-dy]
     show(S(12.98,13.24)*(1-fold),()=>{
       span(950,1128,base,grey,2)
       vspan(1117,base-weight,base,gold)
       text('× 0.62',1143,base-weight/2,26,gold,'left',96)
       text(fmt(lerp(total,expected,v)),target[0],tip[1]-37,37,wine)
       show(win(13.53,13.88,14,14.23),()=>{
          const noise=33*Math.sin((q-13.5)*17)
          line([990,tip[1]+noise],[1086,tip[1]+noise],gold,3,[4,5])
          text('+ ε',1158,tip[1]-37,30,gold)
       })
     })
     show(win(14.64,14.91,15.13,15.51),()=>{
       text('13.64 → 17.67',1037,502,29,wine)
       text('20 → 10',183,139,29,teal)
     })
     const T=point(tip,[818,309],fold)
     show(S(13.2,13.49)*(1-S(15.42,15.88)),()=>pin(T,wine))
     // Carry each weighted contribution to the input of h. Trace the old
     // output back to its new symbol before the ensemble is released.
     show(win(15,15.31,15.64,16),()=>{
       for(let i=0;i<3;i++){
         const route=t=>quad([X(i),base-scale*components[i]],[430+i*57,185],[517,309],t)
         trail(route,ease(fold*1.23-.09*i),rain[i],6,.27,22)
       }
       line([517,309],T,wine+'73',2.4,[4,5])
     })
   })
   show(S(15.29,15.71),()=>{
     const u=S(15.69,16.34),x=lerp(517,274,u),y=lerp(309,260,u),z=lerp(818,1065,u)
     show(1-S(16.06,16.49),()=>text('x',x,y,51,violet))
     arrow([x+34,y],[z-39,y],ink,3)
     text('h(x)',lerp(x,z,.5),y-48,42,wine)
     text('ŷ',z,y,48,teal)
     show(1-u,()=>text('y = h(x) + ε',640,429,36,ink))
   })
 }
 // Joint geometry only. The paper gives the ensemble size, not these
 // scatter coordinates, the ten-unit innovation or the moving noise level.
 const branch=(i,v)=>{
   const y=113+127*i
   return [lerp(210,1028,v),lerp(305,y,ease(clamp(v*1.7)))]
 }
 function cloud(){
   const launch=S(16.1,17.66),map=S(17.85,18.93),axis=S(17.37,18.17)
   const R=K(21.94,2,22.84,52,23.82,2),gain=scalarGain(R)
   const collapse=S(23.62,24.27)
   const X=x=>489+25*(x-50),Y=y=>327-14.6*(y-60)
   const [a,b]=sample
   const T=[X(a),Y(b)],d=10*S(19.05,19.98),shift=gain*d*S(20.05,20.94)
   const target=[X(a+shift),Y(b+d)]
   show(axis*(1-collapse),()=>{
     path([[X(35),Y(76)],[X(35),Y(46)],[X(65),Y(46)]],grey,2)
     for(const i of [40,50,60])markX([X(i),Y(46)],i)
     for(const j of [50,60,70])text(j,X(35)-23,Y(j),24,grey)
     text('x',X(65)+28,Y(46),30,violet)
     text('h(x)',X(35),Y(76)-30,28,wine)
   })
   show((1-collapse)*S(16.8,17.27),()=>{
     text(L('幾何示意','Illustration'),634,81,24,grey)
     show(1-S(18.56,18.93),()=>text('n = 96',1023,308,39,violet))
   })
   const mid=[210,305]
   for(const [i,[x,y]] of points.entries()){
      const u=ease(1.28*launch-i/340),p=ease(1.3*map-i/326)
      const pos=quad([274,260],[384+2*(i%12),104+i*3],[X(x),Y(46)+4*(i%7-3)],u)
      const D=point(pos,[X(x),Y(y)],p)
      show(1-p,()=>line(pos,D,teal+'52',1.4))
      const dest=[mid[0]+(i%12-5.5)*8,mid[1]+(Math.floor(i/12)-3.5)*9]
      const P=point(D,dest,collapse)
      dot(P,lerp(5.7,3.5,collapse),p>.52?teal:violet,paper,.9)
   }
   show(S(18.69,19.23)*(1-collapse),()=>{
      const h=Y(b+d)
      line([X(35),Y(b)],[X(65),Y(b)],grey,2,[6,6])
      line([X(35),h],[X(65),h],wine,3.4)
      const radius=Math.sqrt(R)*14.6
      show(S(21.72,22.16),()=>{
        const shade=gradient(0,h-radius,0,h+radius,wine+'00',wine+'00')
        shade.addColorStop(.5,wine+'29')
        rect(X(35),h-radius,750,2*radius,shade)
        vspan(X(63),h-radius,h+radius,wine,2)
      })
      vspan(884,h,Y(b),wine)
      text('Δy = +'+fmt(d,1),925,(h+Y(b))/2,34,wine,'left',240)
      dot(T,8,ink)
      show(S(20,20.39),()=>{
        const foot=[target[0],Y(b)]
        line(target,foot,violet,2,[4,5]);arrow(T,target,violet,4)
        pin(target,violet)
        span(T[0],foot[0],Y(46)-26,violet)
        text('Δx = +'+fmt(shift),lerp(T[0],foot[0],.5),Y(46)-61,30,violet)
      })
      show(win(20.84,21.18,21.81,22.15),()=>{
        const index=Math.min(4,Math.floor(5*clamp(q-21)))
        const [x,y]=points[[58,88,78,84,54][index]]
        const P=[X(x),Y(y)]
        path([[X(35),P[1]],P,[P[0],Y(46)]],gold,2.4,[6,5]);pin(P,gold,7)
        text('('+fmt(x,1)+', '+fmt(y,1)+')',1048,394,30,gold)
      })
      show(S(21.91,22.25),()=>{
        text('K = '+fmt(gain,3),1058,363,32,violet)
        fraction(1058,454,268,'Cov ( x, ŷ )','Var ( ŷ ) + R',S(22.04,22.46),ink,28)
        text('R = '+fmt(R,1),1058,554,27,wine)
      })
   })
 }
 function armsScene(){
   const u=S(23.95,24.99),tight=S(25.67,26.27),flat=S(30.87,31.29)
   const v=1-S(31.99,32.37),merge=S(31.78,32.25)
   const split=S(23.82,24.75)
   const current=K(24,0,25.79,0,26.39,1,27.54,2,28.97,3,29.83,3)
   for(let j=0;j<4;j++){
     const t=ease(1.4*u-.13*j),c=hues[j]
     const Y=lerp(113+j*127,518,merge)
     const f=h=>point(point(branch(j,h),[120+245*h,lerp(305,Y,ease(1.45*h))],tight),[120+999*h,Y],flat)
     const dim=lerp(1,.8,clamp(Math.abs(current-j)))
     show(v*dim,()=>{
       run(f,t,c,3.1)
       if(t>0&&q<25.6)pin(f(t),c)
       show(t,()=>{
         const P=f(1)
         const anchor=lerp(lerp(1028,369,tight),1127,flat)
         show(win(24.56,24.97,31.7,31.95),()=>text(labels[j],anchor,P[1]-lerp(54,35,S(25.04,25.36)),24,c,'right',190))
       })
     })
     show(split*(1-S(24.85,25.34)),()=>{
       for(let i=0;i<96;i++){
         const [x,y]=f(t)
         dot([x+7*(i%12-5.5),y+7*(Math.floor(i/12)-3.5)],3,c,null)
       }
     })
     show(flat*v,()=>{
       if(!j)return
       const m=22*S(31.03,31.79)
       for(let i=1;i<=m;i++){
          const x=120+999*i/22
          line([x,Y-12],[x,Y+12],c+'75',2);dot([x,Y],6,c)
       }
     })
   }
   show(win(24.15,24.64,25.47,25.91),()=>{
      text('96',210,236,29,violet)
      for(let i=0;i<96;i++)dot([210+(i%12-5.5)*8,305+(Math.floor(i/12)-3.5)*9],3.3,violet,null)
      show(S(25.11,25.49),()=>{
        const t=S(25.04,25.83)
        const x=lerp(448,849,t)
        line([x,49],[x,86],grey,2.5)
        cross([x,96],wine,9)
      })
   })
   // Identical report nodes feed both grouped arms. Their forward maps
   // differ. The connecting cords therefore move, not the observations.
   show(win(26.13,26.45,30.52,30.92),()=>{
      const direct=1-S(26.69,27.17),p=S(26.81,27.63),wrong=S(28.06,28.91)
      const X=i=>477+i*131,M=k=>542+262*k
      for(let i=0;i<6;i++){
         const P=[X(i),123]
         const Q=[X(i),251]
         show(direct,()=>{
           link(P,Q,violet,S(26.1+.055*i,26.64+.048*i),3)
           dot(Q,8,violet)
         })
         for(let h=0;h<2;h++){
           const k=groups[h].findIndex(pair=>pair.includes(i+1))
           const a=h?wrong:(1-.85*wrong)
           show(a*p,()=>link(P,[M(k),336],h?wine:teal,p,3,a>.33?1:0))
         }
         ringLabel(P,i+1,direct>.6?violet:ink)
      }
      show(direct,()=>{
         line([477,251],[1132,251],violet,2)
         arrow([477,251],[367,240],violet,3)
         text('σ = 18',813,404,30,violet)
      })
      show(p,()=>{
         for(let k=0;k<3;k++){
           dot([M(k),336],12,violet)
           line([M(k),336],[M(k),366],violet,2)
           text('y'+(k+1),M(k),395,28,violet)
         }
         line([M(0),366],[M(2),366],violet,2)
         arrow([M(0),366],[367,367],teal,3)
         show(wrong,()=>arrow([M(0),366],[367,494],wine,3))
         text('σ = 9',1130,365,28,violet)
         text('0.62 × (0.15, 0.35, 0.50)',830,468,31,teal)
         show(S(29.06,29.58),()=>{
           text('0.82 × (1, 0, 0)',830,536,31,wine)
           const e=S(29.72,30.35)
           run(t=>quad([1034,468],[1148,506],[1034,536],t),e,gold,2.5)
           show(e,()=>text('× 3',1149,508,32,gold))
         })
      })
   })
   show(win(31.04,31.4,31.74,31.99),()=>{
     const m=22*S(31.03,31.79)
     const x=120+999*m/22
     line([x,196],[x,535],gold,2,[6,6])
     for(const n of [2,22,44])markX([120+999*n/44,545],n,gold)
   })
 }
 // Horizontal position is always the archived day. Fractional positions
 // interpolate a drawing segment only. All tests use the discrete entries.
 function graph(future=false,left=120,width=999,base=518,scale=1){
    const n=future?56:44,k=future?44:0
    const X=i=>left+width*i/n,Y=x=>base-(future?.031:.33)*scale*x
    const at=(row,t)=>[X(t),Y(val(row,t))]
    const strip=(row,t=n)=>{const P=arr(Math.floor(t)+1,i=>[X(i),Y(row[i])]);if(t%1)P.push(at(row,t));return P}
    const curve=(a,c,t=n,d=[],w=3.4)=>path(strip(a,t),c,w,d)
    function band(a,b,c,t=n){
       path(strip(a,t).concat(strip(b,t).reverse()),c,1,[],true)
    }
    const axes=(ticks,levels,opacity=1)=>{
      show(opacity,()=>{
         path([[left,73],[left,base],[left+width,base]],grey,2)
         for(const i of ticks)markX([X(i-k),base],i,grey,25,23)
         for(const v of levels){
            line([left-4,Y(v)],[left+width,Y(v)],grey+'36',1.4,[5,6])
            text(v,left-13,Y(v),23,grey,'right',68)
         }
         text(L('天','Day'),left+width+20,base,24,grey,'left',96)
      })
    }
    return {at,curve,band,X,Y,axes}
 }
 function areaGraph(){
   const H=graph(),{X,Y,curve,axes,band,at}=H
   const open=arms[0].area,correct=arms[2].area
   const t=44*S(32.08,32.96),v=44*S(32.94,33.79)
   axes([0,11,22,33,44],[300,600,900,1200])
   show(1-S(33.9,34.31),()=>{
     text(L('第 1 區','Area 1'),246,70,27,grey)
     for(const [a,c,d] of [[open,grey,t],[correct,teal,v]]){
        if(!d)continue
        band(a,study.truth,c+'23',d);curve(a,c,d,[9,6],3.6);pin(at(a,d),c)
     }
     curve(study.truth,ink,t,[],4)
     pin(at(study.truth,t),ink,8)
     const mark=v||t
     line(at(study.truth,mark),at(v?correct:open,mark),gold,3.7)
     show(S(32.59,32.92),()=>{
       const A=at(study.truth,44),B=at(open,44)
       text(L('真值','Truth'),A[0]-12,A[1]-45,27,ink,'right',201)
       line(B,[B[0]-14,B[1]+37],grey,1.7,[5,6]);text(labels[0],B[0]+44,B[1]+54,25,grey,'right',204)
       show(S(33.4,33.78),()=>{
          const P=at(correct,44)
          line(P,[1153,214],teal,2,[4,5]);text(labels[2],1165,240,25,teal,'center',143)
       })
     })
   })
   // Fold the signed last-day residual into a square, then reveal every
   // day and every area using exactly the same scale on both sides.
   const m=S(33.89,34.25)
   show(m,()=>{
     const top=Y(study.truth[44]),l=X(44),w=Y(open[44])-top
     rect(l-w*m,top,w*m,w,wine+'36')
     path([[l,top],[l-w*m,top],[l-w*m,top+w],[l,top+w],[l,top]],wine,3)
     show(m,()=>text('e²',l-w*.5,top+w*.5,44,wine))
   })
 }
 const blocks=(d,i)=>[129+23*d,152+i*49]
 function squares(){
   const v=S(34.22,34.78),u=S(34.79,35.32)
   const H=graph(),a=H.at(study.truth,44),b=H.at(arms[0].area,44)
   const B=[a[0]-(b[1]-a[1])*.5,(a[1]+b[1])*.5]
   for(let j=0;j<6;j++)for(let i=0;i<45;i++){
     const h=errorBlocks[0][i][j],size=Math.abs(h)*.021
     const alpha=ease(v*1.37-.19*j/5-.18*(44-i)/44)
     const P=point(B,blocks(i,j),alpha)
     const Q=point(P,[328+((45*j+i)/269)*arms[0].error*2.64,142],u)
     const w=j===0&&i===44?lerp(b[1]-a[1],size,alpha):size*alpha
     if(w>0){
       rect(Q[0]-w/2,Q[1]-w/2,w,w,wine+'A9')
       if(alpha>.85)dot(Q,1.5,wine,null)
     }
   }
   show(v*(1-u),()=>{
     for(let i=0;i<6;i++)text(i+1,86,blocks(0,i)[1],25,grey)
     for(const d of [0,11,22,33,44])text(d,blocks(d,0)[0],100,25,grey)
     text('RMSE = √( Σ e² / 270 )',640,524,35,wine)
   })
 }
 function rootMean(){
   const r=S(36.92,37.56),zoom=S(37.59,37.99)
   const times=[35,36.39,35.93,35.4]
   const x=328
   for(const j of [0,3,2,1]){
     const t=S(times[j],times[j]+.45),c=hues[j]
     if(!t)continue
     const y=[142,451,348,245][j]
     const upper=arms[j].spatial
     const W=lerp(arms[j].error*2.64,upper*728,r)
     const P=[x+t*W,y]
     show(t*(1-zoom),()=>{
       line([x,y],P,c,4.8)
       pin(P,c,7.5)
       text(labels[j],x-26,y,26,c,'right',248)
       show(1-win(36.96,37.17,37.29,37.49),()=>{
         text(r>.5?fmt(upper,4):fmt(arms[j].error),P[0]+23,y,32,c,'left',148)
       })
     })
   }
   show(1-zoom,()=>{
      show(1-win(36.91,37.12,37.29,37.57),()=>text(r>.5?'r̄':'RMSE',x,70,31,ink))
      show(r,()=>{
         const p=x+728*arms[3].spatial
         line([p,245],[p,348],gold,2,[6,4])
         show(win(37.32,37.54,37.67,37.87),()=>text('Δr̄ ≈ 0.00027',p-116,296,27,gold))
      })
   })
 }
 function spatial(){
   // The six entries from a single day illustrate levels only. The
   // correlations in the previous frame are means over all 45 days.
   const u=S(37.67,38.24),m=S(38.67,39.26)
   const H=graph()
   for(const j of [3,2]){
     const values=estimates[j][44],c=hues[j]
     const O=[328+728*arms[j].spatial,j===3?245:348]
     const series=values.map((v,i)=>{
       const Z=point(O,[171+i*180,H.Y(v)],u)
       return point(Z,H.at(arms[j].area,44),m)
     })
     show(1-m,()=>{
       path(series,c,2.3,j===3?[8,6]:[])
       for(const P of series)dot(P,8,c)
       show(win(37.93,38.2,38.7,38.99),()=>text(labels[j],723,j===3?445:66,26,c))
     })
     dot(series[0],8,c)
     if(j===2)for(let i=0;i<6;i++){
        const P=series[i],Q=[P[0],H.Y(estimates[3][44][i])]
        const d=ease(6*S(38.03,38.75)-i)
        show(d*(1-m),()=>{
           line(P,point(P,Q,d),gold,2.6,[5,5])
           show(1-S(38.61,38.94),()=>text(i+1,P[0],531,27,grey))
        })
     }
   }
   show(win(37.98,38.21,38.68,39),()=>text(L('第 44 天','Day 44'),295,68,26,grey))
 }
 // A rank example separates the definition of an interval from whether
 // the actual band in the archive includes the simulated truth.
 function envelope(){
   const reveal=S(38.78,39.54),sort=win(39.77,40.34,41.64,42.05)
   const H=graph(),{at,X,Y}=H
   const mid=arms[2].area
   const anchor=at(mid,44)
   const v=S(42.03,42.93)
   const fold=S(42.8,43.5)
   const opacity=(1-.96*sort)*(1-fold)
   show(opacity,()=>{
      H.axes([0,11,22,33,44],[300,600,900,1200],S(38.94,39.18))
      const end=44*(1-reveal)
      for(const [row,c,d,w] of [[study.truth,ink,[],3.2],[mid,teal,[9,6],3.8],[study.lo,teal+'9B',[],1.6],[study.hi,teal+'9B',[],1.6]]){
        path(arr(45-end|0,i=>at(row,44-i)),c,w,d)
      }
      const n=44*S(39.13,39.95)
      H.band(study.lo,study.hi,teal+'55',n)
      show(1-S(41.98,42.49),()=>{
        const Z=at(mid,n)
        vspan(Z[0],Y(val(study.lo,n)),Y(val(study.hi,n)),teal)
        pin(Z,teal)
      })
      show(S(41.96,42.28),()=>{
        const i=Math.round(v*44),yes=study.hits[i][0]==='1',c=yes?teal:rose
        const P=at(study.truth,i)
        vspan(P[0],Y(study.lo[i]),Y(study.hi[i]),teal)
        line(P,[P[0],518],c+'83',2,[4,4]);pin(P,c,7)
        const textX=353
        text(L('第 1 區','Area 1')+'    t = '+i,textX,136,29,grey)
        text(yes?L('命中','Covered'):L('漏失','Miss'),textX,198,34,c)
      })
   })
   show(sort,()=>{
      const rank=S(40,40.85),middle=S(40.97,41.62)
      const A=v=>165+950*v,B=v=>451-242*v
      const series=arr(96,i=>(i+.5)/96)
      for(const [i,r] of series.entries()){
        const t=((i*37)%96+.5)/96
        const P=point(anchor,[A(lerp(t,r,rank)),B(r)],sort)
        const c=middle<.25?violet:r<.05||r>.95?rose:teal
        show(rank,()=>line(P,[P[0],471],c+'42',1.2))
        dot(P,4.8,c,paper,1)
      }
      text(L('排序示意','Rank example'),640,73,25,grey)
      show(middle,()=>{
        for(const p of [.05,.95]){
          line([A(p),142],[A(p),487],gold,2.4,[4,6])
          text(100*p+'%',A(p),522,31,gold)
        }
        const stop=A(.05+middle*.9)
        span(A(.05),stop,167,teal,3.5)
        text('90%',640,127,36,teal)
      })
   })
 }
 function flags(){
   const H=graph(),join=S(42.79,43.46),build=S(43.08,43.99)
   const collapse=S(44.03,44.82)
   const Y=lerp(357,428,S(45.71,46.2))
   const left=144,width=986,X=t=>left+width*t
   const ordered=[...hits.filter(h=>h.yes),...hits.filter(h=>!h.yes)]
   const row=h=>[H.X(h.d),150+h.i*54]
   const a=1-S(47.42,47.8)
   for(const [i,h] of ordered.entries()){
      const z=hitPosition(h)
      const P=point(z,[X((i+.5)/270),Y],ease(collapse*1.23-.23*i/269))
      const c=h.yes?teal:rose
      show((h.i?ease(1.49*build-.45*h.i/5):join)*a,()=>{
         const r=lerp(6.5,1.9,collapse)
         if(h.yes)dot(P,r,c,null)
         else cross(P,c,r*.88,lerp(2.9,1.9,collapse))
      })
   }
   function hitPosition(h){
      const P=row(h)
      return h.i?point(row({i:0,d:h.d}),P,ease(build*1.44-.44*h.i/5)):point(H.at(study.truth,h.d),P,join)
   }
   show(join*(1-collapse),()=>{
      for(let i=0;i<6;i++)text(i+1,80,row({d:0,i})[1],26,grey)
      for(const i of [0,11,22,33,44])text(i+0,H.X(i),482,24,grey)
      text('45 × 6 = 270',640,72,34,ink)
   })
   const f=nHit/270,A=X(f)
   show(S(44.66,44.94)*a,()=>{
     span(left,A,Y-24,teal)
     text('152 / 270',lerp(left,A,.5),Y-62,33,teal)
     text(fmt(100*f,1)+'%',A,Y+49,36,rose)
     show(S(44.92,45.35),()=>{
       const u=S(45.18,45.83)
       rect(X(.7),Y-10,width*.29*u,20,teal+'47')
       for(const v of [.7,.99]){
          tick([X(v),Y],false,15,teal);text(fmt(100*v,0)+'%',X(v),Y+50,28,teal)
       }
       line([A,Y-6],[A,Y+15],rose,3)
       arrow([A+3,Y-30],[lerp(A+3,X(.7),u),Y-30],rose,3)
     })
   })
   // Select only the six day-44 flags. Their locations in the compressed
   // strip follow the same stable ordering as the other 264 cases.
   show(win(47.34,47.65,48.04,48.23),()=>{
      for(const [i,h] of ordered.entries())if(h.d===44){
        const c=h.yes?teal:rose,x=X((i+.5)/270)
        const v=S(47.43+h.i*.021,47.92+h.i*.021)
        const P=[210+172*h.i,518]
        const route=t=>quad([x,Y],[(x+P[0])/2,307],P,t)
        run(route,v,c+'53',1.8,[4,6])
        if(h.yes)pin(route(v),teal,6)
        else cross(route(v),rose,8,3)
      }
   })
   // A *separate* axis for report-space innovations. All 22 archived
   // values are shown before they are drawn to their arithmetic mean.
   const Z=t=>left+t*width/3.4,v=S(46.46,47.25)
   show(S(45.9,46.26)*a,()=>{
     line([Z(0),191],[Z(3.4),191],grey,2)
     rect(Z(.25),177,Z(2.5)-Z(.25),28,teal+'37')
     for(const k of [.25,2.5])markX([Z(k),191],k,teal,48,29)
     for(const [i,k]of study.observed.entries()){
       const P=[Z(lerp(k,nis,v)),191+(i%4-1.5)*20*(1-v)]
       dot(P,6,violet)
     }
     show(v,()=>{
       pin([Z(nis),191],violet,9)
       text('NIS = '+fmt(nis,4),Z(nis),113,33,violet)
     })
   })
   show(win(47.01,47.34,47.62,47.97),()=>{
     const u=S(47.04,47.58)
     for(const [P,c,v] of [[[Z(nis),191],violet,-1],[[A,Y],rose,1]]){
       const Q=point(P,[1026,293+v*44],u)
       line(P,Q,c+'8F',2.4,[5,5]);dot(Q,5,c)
       show(u,()=>{
         if(v>0)cross([1054,337],rose,11,4.5)
         else path([[1044,249],[1053,259],[1070,239]],teal,4.5)
       })
     }
   })
 }
 function total(){
   const enter=S(47.83,48.21),fold=S(48.2,48.8),scan=56*S(48.84,49.98)
   const H=graph(true),{X,Y,at,axes,curve,band}=H
   const p=study.forecast,C=arms[2],O=arms[0],M=arms[3]
   const open=win(49.8,50.35,50.91,51.6),wrong=win(50.92,51.31,51.71,52.16)
   const correct=S(51.37,51.97),late=S(52.79,53.79)
   const top=at(p,18),next=at(C.future,18),shrink=S(53.72,54.46)
   show(enter*(1-S(48.8,49.09)),()=>{
     let z=0
     for(let i=0;i<6;i++){
       const v=truth[44][i],c=i%2?violet:teal,x=lerp(210+172*i,120,fold)
       const y=Y(z*fold),h=.031*v*lerp(4.2,1,fold)*enter
       const w=lerp(34,13,fold)
       rect(x-w,y-h,2*w,h,c+'94')
       line([x-w,y-h],[x+w,y-h],c,2)
       show(1-S(48.21,48.44),()=>text(i+1,x,550,26,grey))
       show(1-S(48.09,48.46),()=>text(fmt(v,1),x,y-h-35,27,c))
       z+=v
     }
     show(1-S(48.22,48.57),()=>text('t = 44',626,154,34,ink))
     show(S(48.7,48.9),()=>text('Σ = '+fmt(z,1),182,Y(z)-23,30,teal,'left'))
   })
   show(enter,()=>{
      show((1-shrink)*S(48.53,48.96),()=>{
        axes([44,55,62,72,83,100],[3000,6000,9000,12000])
        curve(p,ink,scan,[],4)
        const A=at(p,scan)
        pin(A,ink)
        const n=44+Math.round(scan)
        show(1-S(49.74,50.11),()=>{
          line(A,[X(scan),518],gold,1.8,[5,6])
          const x=clamp((A[0]-205)/824)*824+205
          text('t = '+n,x,78,30,gold)
        })
        for(const [arm,c,t,alpha] of [[O,grey,50,open],[M,wine,51,wrong],[C,teal,51.46,correct]]){
          const v=S(t-.16,t+(arm===O?.69:.31)),d=arm.peakDay-44
          const A=at(arm.future,d)
          show(alpha,()=>{
             curve(arm.future,c,56*v,[10,6],4.2)
             if(arm!==C){
                run(z=>point(A,[A[0],518],z),v,c,2,[5,6])
                const y=arm===O?292:288
                const delay=arm===O?S(50.37,50.97):v
                const p=point([top[0],y],[A[0],y],delay)
                line([top[0],y],p,c,2.5);tick(p,false,7,c)
                show(delay,()=>text('+'+(d-18),lerp(top[0],A[0],.5),y-28,31,c))
                text(arm.peakDay,A[0]+(arm===O?-57:38),A[1]-35,31,c)
                text(arm===O?labels[0]:labels[3],arm===O?879:769,arm===O?435:98,27,c)
             }
             pin(A,c)
          })
        }
        show(S(49.95,50.28),()=>{
           line(top,[top[0],518],ink,2,[5,5])
           text('62',top[0]-21,top[1]-34,32,ink)
           dot(top,6,ink)
        })
        show(win(51.9,52.31,52.76,53.07),()=>{
           // Magnify only the signed vertical distance, not the peak height.
           const v=S(52,52.68),scale=lerp(1,43,v)
           const A=point(top,[956,109],v),B=[A[0],A[1]+scale*(next[1]-top[1])]
           for(const [P,Q,c] of [[top,A,ink],[next,B,teal]]){line(P,Q,c+'97',1.7,[5,5]);dot(Q,6,c)}
           vspan(A[0],A[1],B[1],teal,3.5)
           text('× '+fmt(scale,0),A[0]+28,(A[1]+B[1])/2,26,teal,'left')
           show(v,()=>text(fmt(C.peakError*100,3)+'%',940,279,34,teal))
        })
        show(S(52.75,53.22),()=>{
          band(study.futureLo,study.futureHi,teal+'60',56*late)
          for(const a of [study.futureLo,study.futureHi])curve(a,teal,56*late,[],1.6)
          const k=Math.round(56*late)
          vspan(X(k),Y(study.futureHi[k]),Y(study.futureLo[k]),gold,3.4)
          pin(at(p,k),gold)
        })
      })
      // Compare windows on a common calendar. No common denominator
      // exists between the area-day flags and the total-day flags.
      for(let i=0;i<57;i++)show(S(52.88,53.16)*ease(56*late-i+1),()=>{
        const p0=at(p,i),p1=[140+10*(i+44),299]
        dot(point(p0,p1,shrink),lerp(3.1,4.3,shrink),teal,null)
      })
      show(S(54.02,54.49),()=>{
        for(const h of hits){
          const Q=[140+h.d*10,299+19*(h.i-2.5)]
          if(h.yes)dot(Q,3.85,teal,null);else cross(Q,rose,3.4,1.8)
        }
        line([580,202],[580,384],gold,2,[5,4])
        text('44',580,423,27,gold);text('0',140,423,27,grey);text('100',1140,423,27,grey)
        text('152 / 270',331,142,35,rose)
        text('57 / 57',858,142,35,teal)
        text(L('分區','By area'),331,193,25,rose);text(L('合計','Total'),858,193,25,teal)
      })
   })
 }
 // The closing geometry reuses the opening scale, with equal lengths
 // for a unit on either axis. Interactivity changes only the observation.
 function projectionScene(){
   const live=!!s.params
   const rise=live?1:S(54.72,55.91),steps=live?1:S(55.21,56.29)
   const separate=live?+(s.params.mode===2):win(60.83,61.48,62.74,63.39)
   const first=live?s.params.first:Math.round(K(59.95,40,60.46,72,60.93,40,63.05,40,63.41,22,63.74,69,64,40))
   const mode=live?s.params.mode:separate>.99?2:0
   const {truth:T,after,residual}=projection(first,mode)
   const a=4.55,x=390,y=534
   const xy=(u,v)=>[x+a*u,y-a*v],D=u=>xy(u,100-u)
   const P=xy(...prior),Q=xy(...T)
   const A=live?xy(...after):point(xy(55,45),Q,separate)
   const priorVisible=live?1:win(56.84,57.47,61.69,62.32)
   const selected=live?1:win(57.97,58.77,61.69,62.33)
   const gap=live?1:win(58.84,59.4,59.94,60.12)
   const origin=xy(0,0)
   const lineTotal=live?+(mode===0):1-separate
   show(steps,()=>{
      path([D(0),origin,D(100)],grey,2.4)
      for(let i=0;i<=100;i+=20){
        const Z=xy(i,0),H=xy(0,i)
        markX(Z,i,grey,26,23)
        if(i>0)text(i,H[0]-15,H[1],23,grey,'right')
        if(i&&i<100){
          line(Z,xy(i,100),grey+'35',1.4,[4,6]);line(H,xy(100,i),grey+'35',1.4,[4,6])
        }
      }
      text('x',885,y,31);text('y',x-13,40,31)
   })
   show(rise*lineTotal,()=>{
      for(let i=0;i<100;i++){
         const u=(i+.5)/100
         const S=[140+10*i,299]
         const Z=point(S,D(100*u),steps)
         dot(Z,lerp(5,2.6,steps),i<first?teal:violet,null)
      }
      line(point([140,299],D(0),steps),point([1140,299],D(100),steps),gold,2)
      show(steps*(live?1:1-win(60.77,61.05,62.98,63.29)),()=>text('x + y = 100',1010,112,35,gold))
   })
   const vertical=live?+(mode!==0):separate,horizontal=live?+(mode===2):separate
   show(vertical,()=>{
      const X=Q[0],Y=Q[1]
      line([X,y],[X,y-455*vertical],gold,3.8)
      show(live?1:win(61.05,61.4,61.66,61.99),()=>text('x = '+T[0],996,104,30,gold))
      show(horizontal,()=>{
         line([x,Y],[x+455*horizontal,Y],teal,3.6)
         show(live?1:win(61.05,61.4,61.66,61.99),()=>text('y = '+T[1],996,157,30,teal))
      })
   })
   const reveal=live?1:S(56.08,56.61)
   show(reveal,()=>{
      line(Q,xy(first,0),teal+'88',2,[4,5])
      line(Q,xy(0,100-first),teal+'88',2,[4,5])
      line(Q,[304,145],teal+'6D',1.5,[5,6])
      text(L('真值','Truth'),278,117,26,teal,'right',214)
      text(pair(T),278,163,36,teal,'right')
      glow(Q,39,teal)
      dot(Q,14,paper,teal,4)
   })
   show(priorVisible,()=>{
      line(P,[298,446],grey+'8B',2,[5,5])
      dot(P,8,grey)
      text(L('起點','Prior'),278,429,25,grey,'right',213)
      text(pair(prior),278,473,36,grey,'right')
   })
   if(!live)show(win(57.23,57.74,58.16,58.66),()=>{
      const p=S(57.21,57.85)
      line(xy(0,80),xy(80*p,80-80*p),grey,2,[6,6])
      text('45 + 35 = 80',1000,272,32,grey)
      text('100 − 80 = 20',1000,332,30,gold)
   })
   show(selected,()=>{
      const Z=point(P,A,selected)
      arrow(P,Z,violet,4,12)
      line(Z,[881,256],violet+'8D',2,[6,5])
      text(L('更新','Updated'),918,242,26,violet,'left',290)
      text(pair(live?after:[Math.round((Z[0]-x)/a),Math.round((y-Z[1])/a)]),918,283,33,violet,'left')
      if(mode===0)show(lineTotal,()=>{
        // A right angle is the equality condition for the shortest correction.
        const z=11*selected
        path([[Z[0]-z,Z[1]+z],[Z[0],Z[1]+2*z],[Z[0]+z,Z[1]+z]],violet,2.3)
      })
      pin(Z,violet,7)
   })
   if(!live)show(win(58.06,58.56,58.93,59.19),()=>{
      const Z=point(P,A,selected)
      path([P,[Z[0],P[1]],Z],violet,2,[4,4])
      text('+10',P[0]+18,P[1]+36,27,violet)
      text('+10',Z[0]+47,Z[1]+24,27,violet)
   })
   show(gap,()=>{
      const Z=[A[0],Q[1]]
      if(Math.hypot(A[0]-Q[0],A[1]-Q[1])>1){
         path([Q,Z,A],rose,2.5,[5,4])
         arrow(Q,point(Q,A,gap),rose,3.4)
         line(point(Q,A,.5),[884,426],rose+'91',1.8,[4,5])
      }
      text(L('誤差','Error'),919,412,25,rose,'left',296)
      text(pair(residual),919,456,36,rose,'left')
   })
   if(!live){
      show(win(59.88,60.28,60.75,61.12)+S(63.07,63.47),()=>{
        for(const k of [-1,1])arrow(D(first+4*k),D(first+18*k),gold,4)
        text('(+1, −1)',1010,420,34,gold)
      })
      // Five checks enter at stable positions on one arc. G4 carries
      // the coverage failure back into the final question.
      show(win(61.84,62.18,62.88,63.27),()=>{
        const u=S(61.93,62.73)
        for(const [i,ok] of gates.entries()){
          const Z=polar(1018,326,144,-pi*.94+i*pi*.22),c=ok?teal:rose
          const v=ease(6*u-i)
          const W=point(Q,Z,v)
          show(v,()=>{
             if(ok)path([[W[0]-11,W[1]],[W[0]-1,W[1]+10],[W[0]+13,W[1]-11]],c,4.3)
             else cross(W,c,12,4)
             text('G'+(i+2),W[0],W[1]-34,23,c)
          })
        }
        show(S(62.44,62.8),()=>{
           text('4 / 5',1018,357,42,ink)
           text(L('區間覆蓋','Coverage')+'  56.3%',1018,434,26,rose,'center',367)
        })
      })
   }
 }
 if(s.params){projectionScene();return}
 if(q<5.33)show(1-S(4.71,5.33),split)
 if(q>=4.77&&q<12.34)show(S(4.77,5.16)*(1-S(11.6,12.18)),areas)
 if(q>=11.69&&q<17.22)show(S(11.69,12.21)*(1-S(16.36,17.22)),delay)
 if(q>=16.1&&q<24.62)show(S(16.1,16.73)*(1-S(24.19,24.62)),cloud)
 if(q>=23.82&&q<32.34)armsScene()
 if(q>=31.77&&q<34.52)show(S(31.91,32.38)*(1-S(34.16,34.52)),areaGraph)
 if(q>=34.11&&q<35.34)show(S(34.11,34.45)*(1-S(34.93,35.34)),squares)
 if(q>=34.86&&q<38.17)show(S(34.86,35.13),rootMean)
 if(q>=37.67&&q<39.28)show(S(37.67,38.01)*(1-S(38.84,39.28)),spatial)
 if(q>=38.65&&q<43.52)show(S(38.65,39.18),envelope)
 if(q>=42.79&&q<48.19)flags()
 if(q>=47.62&&q<55.62)show(1-S(54.72,55.62),total)
 if(q>=54.72)projectionScene()
}
