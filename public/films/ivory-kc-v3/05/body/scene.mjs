import {A,B,N,motion,parts,local,measure,shift,shortest,cellDemo,worst,category,mass} from './dataModel.mjs'
import {cases} from './dataCases.mjs'

export const nativePalette=true
const wine='#7A1E3A',orange='#9B4421',cyan='#086C70',gold='#875607',paper='#FBF6E9',grey='#66585A',ink='#231F23',rule='#D7C8B8'
const pi=Math.PI,clamp=t=>Math.max(0,Math.min(1,t)),lerp=(a,b,t)=>a+(b-a)*t
const ease=t=>clamp(t)**2*(3-2*clamp(t)),arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const fmt=(x,n=3)=>x.toFixed(n)
const best=Math.min(...cases.shares.map(worst))
const rounded=(a,n)=>a>0&&a<.5*10**(-n)?'< '+fmt(10**(-n),n):fmt(a,n)
const costs=c=>c.slice(0,3).map(x=>1000*x)
const maxMap=Math.max(...cases.swapPlan.flat(),...cases.fixedPlan.flat())
const grouped=[A,B].map(values=>arr(32,i=>values.slice(i*8,i*8+8).reduce((a,b)=>a+b)/N))

export const lab={
  title:['多量一次，放在哪裏？','One extra reading'],
  intro:['圖 2 的兩段合成歷史。固定位置，把時間由開頭推到一半，再沿圓環移動探針。哪裏的密度差最大？這是無雜訊的理想點量測。','Use the two synthetic histories in Figure 2. Move time from the start to halfway, then move the probe around the circle. Where is the gap largest? This ideal point reading is noiseless.'],
  chapter:6,
  controls:[
    {key:'time',label:['量度時刻 t','Reading time t'],min:0,max:1,step:.01,value:.5},
    {key:'cell',label:['探針格號 j','Probe cell j'],min:0,max:255,step:1,value:110}
  ],
  format(key,value){return key==='time'?fmt(+value,2):String(value)},
  readout({time,cell}){
    const {moving,stationary,gap}=measure(time,cell)
    const d=gap===0?'0':gap<.0001?'< 0.0001':fmt(gap,4)
    const x=fmt(cell/N,4),m=rounded(moving,4),r=rounded(stationary,4)
    return ['位置 '+x+'。搬移密度 '+m+'，原地增減密度 '+r+'。絕對差 '+d+'。'+(gap===0?'兩個端點都無法分辨。':'讀數按模型即時計算，顯示值已捨入。'),
      'At x = '+x+', density with motion is '+m+' and with local change is '+r+'. Absolute gap '+d+'. '+(gap===0?'Neither endpoint distinguishes the histories.':'Live model values, rounded for display.')]
  }
}


const tau=2*pi
const one=sample=>arr(N+1,j=>sample(j/N))
const cumulative=[A,B].map(row=>row.reduce((list,v)=>[...list,list.at(-1)+v/N],[0]))
const swapCost=cases.swap,stillCost=cases.fixed
const signMass=mass(A.map((v,i)=>Math.max(0,v-B[i])))
const D=shortest(.28,.58)
const maxrho=Math.max(...A,...B)
const delta=26/N
const chapterStart=[0,8,17,26,36,44,52]
const point=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]
const polar=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)]
const quad=(a,b,c,u)=>point(point(a,b,u),point(b,c,u),u)
const planAB=arr(32,i=>arr(32,j=>grouped[0][i]*grouped[1][j]))
const share=c=>c[0]/(c[0]+c[1])
const extend=row=>row.concat(row[0])
const a=extend(A),b=extend(B)
export function draw(g,s){
 const q=s.params?55.5:chapterStart[s.chapter]+s.cue+s.u
 const L=(z,e)=>s.lang==='zh'?z:s.lang==='en'?e:z+'  '+e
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
 // The ring and the unrolled curve have precisely the same base arclength.
 function field({cx=640,width=1060,base=494,scale=56,wrap=0}={}){
   const at=(x,h=0)=>{
     const u=tau*(x-.5)*wrap
     if(wrap<1e-7)return [cx+(x-.5)*width,base-scale*h]
     const R=width/(tau*wrap),r=R+scale*h
     return [cx+r*Math.sin(u),base+R-r*Math.cos(u)]
   }
   const points=(row,end=1)=>arr(Math.min(N+1,1+Math.round(N*end)),i=>at(i/N,row?row[i]:0))
   function baseLine(ticks=[0,.25,.5,.75,1],vis=1){
     path(points(null),grey,1.8)
     show(vis,()=>{
       for(const x of ticks){
         const [l,t]=at(x)
         line([l,t-4],[l,t+6],grey,2)
         text(x,l,t+29,23,grey)
       }
       text('x',at(1)[0]+28,at(1)[1],24,ink)
     })
   }
   function curve(row,c,{fill=0,end=1,dash=[],w=4}={}){
     const pts=points(row,end)
     if(fill>0)show(fill,()=>path(pts.concat(points(null,end).reverse()),gradient(0,base-304,0,base,c+'8B',c+'18'),1,[],true))
     path(pts,c,w,dash)
   }
   function band(A,B,c,end=1,opacity=1){
     show(opacity,()=>path(points(A,end).concat(points(B,end).reverse()),c,1,[],true))
   }
   return {at,points,baseLine,curve,band,width,base,scale}
 }
 function traceF(F,row,j,c=gold){
   const U=F.at(j/N),V=F.at(j/N,row[j])
   line(U,V,c,3);dot(U,4,ink);pin(V,c)
 }
 // Two distinguishable bumps are stacked point by point. The same 256
 // samples are reused when displaying the alternative local history.
 function crossings(){
   const t=K(25.84,0,27.06,.447,27.5,.5,28.74,.5,29.96,1,30.88,0,31.52,.5,32.07,.5,32.95,1)
   const reset=S(30.63,31.04),merge=S(32.91,33.88)
   const scan=S(27.13,27.92),cross=win(27.05,27.24,28.79,29.25)
   const scale=K(25.85,56,26.8,47.5,28.87,47.5,29.93,56,30.49,47.5,30.99,56)
   const F=field({scale}),{at,curve}=F
   const m=one(x=>motion(x,t)),d=one(x=>local(x,t))
   const r=one(x=>parts(x,t)[0]),l=one(x=>parts(x,t)[1])
   F.baseLine()
   show(1-reset,()=>{
     const xl=.28+.3*t,xr=.58-.3*t
     const color=gradient(0,80,0,494,cyan+'6F',cyan+'12')
     F.band(r,m,color)
     curve(r,wine,{fill:.76,w:3.3})
     curve(m,ink,{w:3.6})
     show(win(25.98,26.4,26.99,27.4)+win(29.1,29.68,30.02,30.41),()=>{
       for(const [j,x,c]of [[0,xl,wine],[1,xr,cyan]]){
         const P=at(x,motion(x,t))
         const prior=arr(32,i=>{
           const z=clamp(t-.185*(31-i)/31),pos=j?.58-.3*z:.28+.3*z
           return at(pos,motion(pos,z))
         })
         for(let i=1;i<prior.length;i++)show(i/32*.57,()=>line(prior[i-1],prior[i],c,3))
         line(at(x),P,c+'95',2,[5,6]);pin(P,c,8)
         text(j?'B':'A',P[0]+(x<.43?-27:27),P[1]-26,32,c)
         const toward=j?-1:1
         if(t<.4)arrow([P[0]+toward*11,P[1]-7],[P[0]+toward*61,P[1]-7],c,3)
       }
     })
     show(cross,()=>{
       const x=lerp(.285,.43,scan)
       const [a1,b1]=parts(x,t)
       const p0=at(x),p1=at(x,a1),p2=at(x,a1+b1)
       line(p0,p1,wine,5);line(p1,p2,cyan,5);pin(p1,wine);pin(p2,cyan)
       for(const [P,val,c] of [[p1,a1,wine],[p2,b1,cyan]]){
         line(P,[735,P[1]],c+'70',2,[5,6])
         show(ease((Math.min(a1,b1)-.55)/.38),()=>text(fmt(val,2),760,P[1],29,c,'left',100))
       }
       show(win(27.65,27.98,28.06,28.35),()=>{
         text('+',843,184,31,ink)
         text('= '+fmt(a1+b1,2),929,183,38,ink,'left')
       })
       show(S(28.02,28.39),()=>{
         const v=.3*(a1-b1)/(a1+b1),u=S(28.08,28.79)
         const x=829,h=302
         const first=[x,h],right=[x+181,h],back=[x+181*(1-b1/a1),h]
         arrow(first,right,wine,4)
         arrow([right[0],h+26],[lerp(right[0],back[0],u),h+26],cyan,4)
         show(S(28.34,28.68),()=>{
           text('v =',784,424,32,ink)
           fraction(945,424,221,'0.3 A − 0.3 B','A + B',1)
           text('≈ '+fmt(v,3),1134,424,27,gold)
         })
       })
     })
     show(win(29.19,29.73,30,30.5),()=>{
       text('R = 0',966,136,31,cyan)
       fraction(975,252,163,'K','K + 0',1,wine)
       text('= 1',1110,252,40,wine)
     })
   })
   show(reset,()=>{
     const steep=win(30.84,31.15,32.02,32.37)
     show(1-S(32.74,33.33),()=>{
     curve(a,grey+'90',{dash:[6,5],w:2.4})
     curve(b,orange+'98',{dash:[3,6],w:2.5})
     const delta=d.map((v,i)=>Math.max(v,a[i]))
     F.band(a,delta,orange+'50');F.band(d,delta,wine+'38')
     for(let i=32;i<193;i+=5){
       const src=at(i/N,a[i]),dst=at(i/N,d[i])
       if(Math.abs(src[1]-dst[1])>5)arrow(src,dst,i/N<.43?wine:orange,1.7,7)
     }
     })
     curve(d,orange,{fill:.38})
     show(steep,()=>{
       const x=72/N,p0=at(x,a[72]),p1=at(x,d[72])
       line(at(x),p1,gold,3);dot(p0,6,wine);pin(p1,gold)
       const alpha=a[72],beta=b[72],radius=(alpha+beta)*16
       const ox=1013,oy=313,H=ox+(alpha-beta)*16
       const apex=[H,oy-32*Math.sqrt(alpha*beta)]
       const u=S(31.18,31.57),z=point(p1,apex,u)
       line(p1,z,gold+'73',2,[5,7])
       arc([ox,oy],radius,grey,pi,pi*(1+u),2)
       line([ox-radius,oy],[H,oy],wine,5)
       line([H,oy],[ox+radius,oy],orange,5)
       line([H,oy],z,gold,3)
       if(u>.98)path([[ox-radius,oy],apex,[ox+radius,oy]],grey,2)
       text('a',ox-radius+alpha*16,oy+29,29,wine)
       text('b',ox+radius-beta*16,oy+29,29,orange)
       pin(z,gold)
       show(S(31.45,31.87),()=>text('√(ab) = '+fmt(Math.sqrt(alpha*beta),3),1013,118,31,gold))
     })
     show(win(32.24,32.72,33.03,33.47),()=>{
       text('K = 0',981,157,30,wine)
       fraction(995,263,170,'0','0 + λ² R',1,orange)
       text('= 0',1120,263,40,orange)
     })
     show(merge,()=>curve(b,wine,{w:3.3,dash:[12,8]}))
     show(win(32.98,33.17,33.83,34),()=>traceF(F,b,Math.round(256*S(33.01,33.94)),gold))
   })
 }

 // The two snapshots are separate traces, never an inferred trajectory.
 function snapshots(){
   const split=win(.29,1.08,1.47,2.1),ring=win(1.67,2.56,3.18,3.99)
   const sag=ring>1e-5?1060*(1-Math.cos(pi*ring))/(tau*ring):0
   const base=Math.min(lerp(494-260*split,168,ring),550-sag)
   const scale=Math.min(lerp(56-26*split,23,ring),(base-54)/maxrho)
   const F=field({base,scale,wrap:ring}),xA=72/N,xB=148/N
   F.baseLine([0,.25,.5,.75,1],ease(1-10*ring)*ease(1-5*split))
   F.curve(a,wine,{fill:1-.69*S(3.47,4.13)})
   show(split,()=>{
     const rev=S(.32,.9)
     const H=field({base:530,scale:31})
     H.curve(b,cyan,{end:rev,fill:.85});H.baseLine([],0)
     if(rev<.999)traceF(H,b,Math.round(rev*N),cyan)
     text('t = 0',995,base-74,30,wine)
     text('t = 1',995,446,30,cyan)
     show(win(1.01,1.25,1.42,1.75),()=>{
       const c=S(1,1.47),x=F.at(.43)[0]
       const start=F.at(.28),end=[F.at(.58)[0],302]
       run(u=>quad(start,[x-45,305],end,u),c,gold,2.4,[5,6])
       text('?',x,336,43,gold)
     })
   })
   show(1-S(1.36,1.87),()=>{
     const p=F.at(xA,a[72]);line(p,F.at(xA),wine+'90',2,[5,6]);pin(p,wine)
     text(fmt(a[72],2),p[0],p[1]-34,29,wine)
   })
   show(win(.86,1.09,1.43,1.8),()=>{
     const p=field({base:530,scale:31}).at(xB,b[148])
     pin(p,cyan);text(fmt(b[148],2),p[0],p[1]-34,29,cyan)
   })
   show(win(1.89,2.3,3.75,4.08),()=>{
     const j=S(2.16,3.09),x=F.at(j)
     run(v=>F.at(v),j,cyan,4.8,[],165)
     const k=Math.round(N*j)
     traceF(F,a,k)
     show(win(2.25,2.61,3.18,3.42),()=>text('0 ≡ 1',640,392,30,ink))
     pin(x,cyan,6)
   })
   show(win(2.96,3.43,4.66,5.11),()=>{
      const len=Math.floor(N*S(2.82,3.77))
      for(let i=0;i<len;i++){
        const d=F.at(i/N),U=F.at(i/N,a[i])
        line(d,U,wine+'38',1.2)
        if(i%8===0)line(F.at(i/N,-.16),F.at(i/N,.12),grey,1.3)
      }
      show(1-S(3.52,3.82),()=>text('N = 256',640,base+101,30,ink))
   })
   show(win(3.85,4.14,4.96,5.34),()=>{
     const i=Math.round(N*S(3.95,4.86))
     F.curve(a,wine,{fill:.83,end:i/N})
     traceF(F,a,i,cyan)
     text('Δx = 1 / 256',956,128,27,grey)
     text('Σ ρⱼ Δx = '+fmt(cumulative[0][i]),956,187,30,wine)
   })
   const over=S(4.87,5.86)
   if(over>0){
     F.curve(b,cyan,{end:over,w:4.2,dash:[10,6]})
     const high=b.map((v,i)=>Math.max(a[i],v))
     F.band(b,high,wine+'72',over)
     F.band(a,high,cyan+'75',over)
     if(over<1){
       const j=Math.round(N*over)
       line(F.at(j/N,a[j]),F.at(j/N,b[j]),gold,3.6)
       pin(F.at(j/N,b[j]),gold)
     }
   }
   show(win(5.45,5.91,6.97,7.5),()=>{
     const r=S(5.5,6.53),y=lerp(120,96,r)
     for(const [j,v,c] of [[0,.28,wine],[1,.58,cyan]]){
       const center=F.at(v)[0],x=lerp(center,640,r),dir=2*j-1
       const h=lerp(y,77+44*j,r)
       const p=F.at(v,Math.max(a[Math.round(v*N)],b[Math.round(v*N)]))
       line(p,[x,h+16],c+'5B',2,[4,5])
       arrow([x,h],[x+dir*signMass*855,h],c,5,14)
       text((j?'+':'−')+fmt(signMass),x+dir*240,h,28,c)
     }
     show(S(6.36,6.97),()=>text('ΔM = 0',1010,208,41,ink))
   })
   if(q>=6.88){
     const v=S(6.88,7.8),j=148
     const P=F.at(j/N,b[j])
     const Q=F.at((j+1)/N)
     line(P,[P[0],Q[1]],gold,4)
     pin(P,gold)
     const u=S(7.16,7.77)
     const l=lerp(P[0],411,u),r=lerp(Q[0],869,u),top=lerp(P[1],154,u),bot=lerp(Q[1],490,u)
     show(v,()=>{
       line(P,[l,top],gold+'80',2,[5,4]);line(Q,[r,bot],gold+'80',2,[5,4])
       rect(l,top,r-l,bot-top,paper)
       rect(l,lerp(bot,top,.4),r-l,.4*(bot-top),cyan+'48')
       path([[l,top],[l,bot],[r,bot],[r,top]],gold,3.5)
     })
   }
 }
 function atom(){
   const q0=S(7.71,7.99)
   const x=640,y=322
   const left=411,right=869,bottom=490,top=154
   const example=q<9.04?0:1,f=K(8,0,8.72,1,8.89,1,9.04,0,9.79,1)
   const values=cellDemo(example,f)
   const col=example?orange:cyan
   const fillAt=bottom-67.2*values.total
   show(q0*(1-S(10.42,11.3)),()=>{
     rect(left,fillAt,right-left,bottom-fillAt,gradient(0,fillAt,0,bottom,col+'88',col+'22'))
     path([[left,top],[left,bottom],[right,bottom],[right,top]],gold,3.5)
     for(const i of [1,2,3,4])line([left-7,bottom-i*67.2],[left+11,bottom-i*67.2],gold,2.4)
     text('m = '+fmt(values.total,2),x,bottom-57,35,ink)
     text(L('示意','Example'),x,99,24,grey)
     show(1-S(8.8,8.99),()=>{
       for(const [x,X,n]of [[153,left,3],[right,1108,1]]){
         const u=S(7.98,8.73)
         arrow([x,325],[X,325],cyan,n*2,11+3*n)
         for(let k=0;k<n;k++){
           const v=clamp(u*n-k)
           if(v>0&&v<1)pin([lerp(x,X,v),325],cyan,9)
         }
         text(n,(x+X)/2,287,36,cyan)
       }
     })
     show(win(9,9.26,9.97,10.4),()=>{
       for(const Lx of [left,right]){
         for(let i=0;i<5;i++)line([Lx-13,213+i*44],[Lx+13,197+i*44],grey,3)
       }
       for(let j=0;j<2;j++){
         const h=67.2*f
         arrow([547+186*j,355],[547+186*j,355-h],orange,4)
       }
     })
     show((1-S(8.78,8.93))+win(9.12,9.39,9.88,10.09),()=>text(example?'0 + 2 = +2':'3 − 1 = +2',640,559,36,col))
     show(S(9.94,10.34),()=>{
       text('Δm =',379,559,34)
       text(L('淨流入','Net inflow'),568,559,27,cyan)
       text('+',734,559,30)
       text(L('局部增減','Local change'),891,559,27,orange)
     })
   })
   if(q<10.35)return
   const r=181
   const pos=(i,u=0)=>polar(x,y,r+u,-pi/2+tau*i/8)
   // One magnified cell becomes a sector. Its right edge is literally
   // the left edge of each new neighbour as the remainder is drawn in.
   const blend=S(10.41,11.05),all=1+7*S(10.92,11.65)
   for(let i=0;i<Math.ceil(all);i++){
     const end=clamp(all-i)
     const drawAt=(v,z=0)=>point([left+v*458,322-z*5.25],pos(i+v,z),i?1:blend)
     const top=arr(18,k=>drawAt(end*k/17,32))
     const bottom=arr(18,k=>drawAt(end*k/17,-32))
     path(top.concat(bottom.slice().reverse()),i===0?cyan+'1D':cyan+'0C',1,[],true)
     path(top,cyan+'B8',2);path(bottom,cyan+'B8',2)
     for(const t of [0,end])line(drawAt(t,-32),drawAt(t,32),grey,2)
     show(S(10.81,11.34),()=>{
       run(t=>drawAt(t),end,cyan,2,[],16)
       if(end>.88)arrow(drawAt(.79),drawAt(.79+2.1*(end-.88)),cyan,3,10)
       for(const z of [-15,0,15]){
         const u=linPhase((q-11)*(z===0?1.72:1.22)+z*.018)
         if(u>end)continue
         run(t=>drawAt(u-.14*(1-t),z),1,cyan+'86',1.8,[],7)
         dot(drawAt(u,z),z===0?5:3,cyan,null)
       }
     })
   }
   show(win(11.06,11.42,12.21,12.55),()=>{
     const v=S(11.29,12.32)
     const y0=302,xx=lerp(557,630,v)
     const x0=xx-21,x1=1280-xx+21
     for(const [anchor,X,c] of [[.72,x0,wine],[1.26,x1,cyan]]){
       const P=pos(anchor,-32),Q=[X,y0-29]
       line(P,Q,c+'80',1.7,[5,6]);dot(P,5,c)
     }
     text('−F',x0,y0,34,wine);text('+F',x1,y0,34,cyan)
     arrow([640,351],[588,351],wine,3);arrow([588,366],[640,366],cyan,3)
   })
   show(win(12.29,12.55,12.9,13.31),()=>{
      for(let i=0;i<8;i++){
        const sign=i%2?-1:1
        arrow(pos(i+.5),pos(i+.5,sign*60),sign===1?orange:wine,4.2)
      }
      text('Σ s = 0',640,337,33,orange)
   })
 }
 function linPhase(v){return v-Math.floor(v)}

 function action(){
   const dist=S(12.85,13.46)
   const theta=-pi/2+tau*S(12.85,13.65)
   const center=[640,322],p=polar(...center,181,theta)
   const P=point(p,[294,403],S(13.57,14.22))
   show(dist,()=>{
     const v=K(13.12,0,13.73,1,16,1,16.71,2)
     const w=113*v,h=Math.min(143,Math.max(45,P[1]-60),569-P[1])
     const growth=S(14.86,15.47),split=S(13.73,14.55)
     const angle=lerp(theta+pi*.5,tau,S(13.58,14.08))
     const B=polar(...P,w,angle)
     const R=point(P,[860,403],split),G=polar(...R,h,angle-pi/2)
     show(1-S(13.64,14.04),()=>{
       for(let i=0;i<24;i++){
         const z=i/24,A=polar(...center,181,theta-z*.95)
         dot(A,3.8*(1-z),gold,null)
       }
     })
     arrow(P,B,cyan,5)
     show(win(13.23,13.62,13.96,14.18),()=>text('v',B[0]+18,B[1]+15,30,cyan))
     pin(P,gold)
     show(1-.65*win(14.22,14.51,14.81,15.05),()=>{
       arrow(R,G,orange,5)
       text('α',G[0]-25,G[1]+3,31,orange)
       pin(R,orange)
     })
     if(q<13.81)return
     // A weighted stack of infinitesimal samples. In the example only
     // the speed changes, so both sides of its square double together.
     function layers(x,y,w,h,rho,c){
       for(let k=5;k>=0;k--){
         const n=clamp(6*rho-k)
         if(n<=0)continue
         const dx=k*12,dy=-k*10
         const A=[x+dx,y+dy],B=[x+w+dx,y+dy]
         const C=[B[0],B[1]-h*n],D=[A[0],A[1]-h*n]
         path([A,B,C,D],gradient(...A,...C,c+(k?'13':'23'),c+(k?'36':'61')),1,[],true)
         path([A,B,C,D,A],c+(k?'75':'BB'),k?1.6:2.7)
       }
     }
     const u=S(13.98,14.48),x=P[0],y=P[1],height=w*u
     const layer=S(14.36,14.93)
     show(S(13.81,14.13),()=>{
       layers(x,y,w,height,(1+5*layer)/6,cyan)
       show(S(16.24,16.77),()=>{
         for(const i of [0,1]){
           line([x+113,y-i*height],[x+113,y-height/2],cyan,2,[4,4])
           line([x+i*w,y-113],[x+w/2,y-113],cyan,2,[4,4])
         }
       })
       text(q<16?'v':'v × '+fmt(v,1),x+w/2,y+35,30,cyan)
       show(win(14.17,14.48,15.96,16.22),()=>text('v²',x+w/2,y-height/2,32,cyan))
       show(S(16,16.32),()=>text(fmt(v*v,2)+' × v²',x+w/2,y-height-93,32,cyan))
       show(layer,()=>{
         text('ρ',x-30,y-height+6,31,cyan)
         text('K = ∫∫ ρ v² dx dt',x+w/2,506,31,cyan)
       })
     })
     show(growth,()=>{
       const z=860
       layers(z,403,h*growth,h,(1+5*S(15.15,15.61))/6,orange)
       text('α²',z+h*growth/2,332,31,orange)
       show(S(15.24,15.56),()=>text('R = ∫∫ ρ α² dx dt',z+h/2,506,30,orange))
       const count=S(15.47,15.91)
       fraction(670,118,209,'K','K + λ² R',count,ink,32)
       show(count,()=>{
          line([x+w+64,y-height-63],[548,112],cyan+'89',1.8,[6,6])
          line([z+55,403-h-54],[782,134],orange+'92',1.8,[6,6])
       })
     })
   })
 }
 // As the history is hidden, peel back its time slices, revealing only
 // the two boundary profiles. No transport paths are assigned to the pairs.
 function boundaryProfiles(){
   const u=S(16.73,17.45),end=S(17.52,18.12)
   const F=field({width:1015,base:211,scale:27})
   const H=field({width:1015,base:397,scale:-27})
   for(let j=0;j<=1;j++){
      const row=j?b:a,curve=j?H:F,c=j?orange:cyan
      const start=x=>[j?860+143*x:294+226*x,j?260:177]
      const track=i=>point(start(i/N),curve.at(i/N,row[i]),u)
      const roof=row.map((_,i)=>track(i))
      const floor=row.map((_,i)=>point(start(i/N),curve.at(i/N),u))
      show((1-end)*S(16.73,16.89),()=>{
         path(roof.concat(floor.slice().reverse()),c+'19',1,[],true)
         path(roof,c,3.5)
         path(floor,c+'83',1.8)
         for(let i=0;i<=N;i+=8)line(roof[i],floor[i],c+'78',1.4)
      })
   }
 }
 const colX=(i,cx=640,width=1015)=>cx+(i/32-.5)*width
 function diagram({A0=grouped[0],A1=grouped[1],M=planAB,showLinks=1,map=0,self=false,wave=1,bins=1}={}){
   const y0=211,y1=397
   const cx=lerp(640,353,map),width=lerp(1015,428,map)
   const xx=i=>colX(i+.5,cx,width)
   const Mx=j=>139+(j+.5)*428/32
   const My=i=>99+(i+.5)*428/32
   for(const [side,v,col,y] of [[0,A0,cyan,y0],[1,A1,orange,y1]]){
     const sg=side?1:-1
     for(let i=0;i<32;i++){
       const x=xx(i),w=width/32,base=[x,y],bar=[x,y+sg*920*v[i]]
       const rail=side?[Mx(i),95]:[135,My(i)]
       const Q=point(base,rail,map)
       const end=side?[rail[0],rail[1]-340*v[i]]:[rail[0]-375*v[i],rail[1]]
       const R=point(bar,end,map)
       g.lineCap='butt';line(Q,R,col+'93',Math.max(2,w*.73));g.lineCap='round'
       if(map<1&&bins>0){
         const value=side?M.reduce((t,row)=>t+row[i],0):M[i].reduce((x,y)=>x+y,0)
         const Z=point([x,y+sg*920*value],end,map)
         show(bins*(1-map),()=>line(Q,Z,ink,3.4))
       }
     }
   }
   const cmax=Math.sqrt(maxMap)
   for(let i=0;i<32;i++)for(let j=0;j<32;j++){
     const v=M[i][j]
     if(v<1e-7||showLinks<=0)continue
     const amount=Math.sqrt(v)/cmax
     const p=[xx(i),y0],r=[xx(j),y1],P=[Mx(j),My(i)]
     const h=point(p,P,map),k=point(r,P,map)
     if(map<.99){
       const s=clamp(2*showLinks-(i+j)/64)
       show(s*(1-map)*Math.min(1,amount*2.65),()=>{
         const v=point(h,k,s)
         path([h,[h[0],lerp(h[1],k[1],.19)],[v[0],lerp(h[1],v[1],.82)],v],i===j?cyan:wine,Math.max(.5,6.7*amount))
       })
     }
     if(map>0)show(ease(map)*Math.min(1,amount*2.6),()=>{
       const z=Math.max(1,12.5*Math.pow(amount,.29)),middle=point(h,k,.5)
       rect(middle[0]-z*.5,middle[1]-z*.5,z,z,i===j?cyan:wine)
     })
   }
   show(1-map,()=>{
     for(const [y,t,c]of [[y0,'a',cyan],[y1,'b',orange]])text(t,cx-width/2-38,y,32,c)
     if(!self&&showLinks>=.99){
       const i=Math.floor(32*wave)%32
       const x=xx(i)
       const mass=M[i].reduce((x,y)=>x+y,0)
       line([x,y0],[x,y0-920*mass],ink,3)
       dot([x,y0-920*mass],4,gold)
     }
   })
   show(map,()=>{
     text('i',cx-width/2-54,313,28,ink)
     text('j',cx,56,28,ink)
   })
 }
 function shortArc(u,roll){
   // Expand one illustrative endpoint pair onto the periodic channel. The
   // two ink strokes start together, travelling in opposite directions.
   const x=640,y=303,r=191,start=-pi/2
   const p=.28,z=.58
   const H=polar(x,y,r,start),J=polar(x,y,r,start+tau*D)
   const P=point([colX(32*p),211],H,roll),Q=point([colX(32*z),397],J,roll)
   const bend=(d,t)=>point(point(P,Q,t),polar(x,y,r,start+tau*d*t),roll)
   for(const d of [D,D-1])run(t=>bend(d,t),1,rule,3)
   for(const [d,c] of [[D-1,grey],[D,cyan]]){
     run(t=>bend(d,t),u,c,d<0?3.4:6.2)
     pin(bend(d,u),c,6)
   }
   dot(P,9,cyan);dot(Q,9,orange)
   show(roll,()=>{
     text(fmt(p,2),P[0],P[1]-32,26,cyan)
     text(fmt(z,2),Q[0]+36,Q[1]+22,26,orange)
   })
   show(u*roll,()=>{
     text('0.70',379,317,30,grey)
     text('d = 0.30',657,270,29,cyan)
     const a=922,w=162,b=362
     const f=S(19.34,19.86)
     line(Q,[a,b],gold+'82',2,[5,5])
     rect(a,b-w*f,w,w*f,gradient(a,b-w,a+w,b,cyan+'44',cyan+'12'))
     path([[a,b-w*f],[a,b],[a+w,b],[a+w,b-w*f],[a,b-w*f]],cyan,3)
     text('d² = 0.09',a+w/2,426,30,cyan)
   })
 }
 function objective(self=false){
   const data=self?stillCost:swapCost, [T,G,E]=costs(data)
   const v=self?S(47.77,48.63):S(22.8,23.73)
   const move=self?S(48.03,48.93):S(23.72,24.6)
   const base=lerp(154,225,move),scale=self?250:54,left=679
   const w=[T,G,E],col=[wine,orange,grey]
   const terms=[0,1,2]
   for(const j of terms){
     if(self&&j===2)continue
     const x=left+(j===1?T*move*scale:0)
     const y=lerp(143+j*94,j===2?533:base,move)
     const amount=clamp(3*v-j)
     if(amount<=0)continue
     const W=scale*w[j]*amount
     show(j===2?1-.41*move:1,()=>{
       line([x,y],[x+W,y],col[j],16)
       const labelX=j===1?1194:679
       const labelY=j===1?lerp(y-40,base-40,ease(move*4)):y-40
       if(j===1)line([x+W,y-9],[Math.max(1006,x+W),labelY+16],col[j]+'83',1.7)
       text(['T','G','E'][j]+' = '+fmt(w[j],4)+' × 10⁻³',labelX,labelY,26,col[j],j===1?'right':'left',251)
     })
   }
   show(v*ease(1-2*move),()=>text('min  ( T + G + E )',924,446,35,ink))
   show(move,()=>{
     const W=scale*(T+G)
     span(left,left+W,base+34,gold)
     fraction(794,370,196,'T','T + G',move,wine)
     text('≈ '+fmt(100*share(data),2)+'%',1038,370,41,wine)
     if(self)text('T + G = '+fmt(T+G,5)+' × 10⁻³',931,498,27,ink)
   })
 }
 function matches(){
   const opening=S(17.34,18.03),ring=win(18.77,19.2,19.78,20.22)
   const M=K(21,.0,21.89,1)
   const toMatrix=S(21.86,22.96)
   const fold=1-S(25.29,25.72)
   const plan=arr(32,i=>arr(32,j=>lerp(planAB[i][j],cases.swapPlan[i][j],M)))
   show(opening,()=>{
     show((1-ring)*fold,()=>{
       diagram({M:plan,map:toMatrix,showLinks:S(17.79,18.69),bins:S(18.04,18.64),wave:S(20.11,21.78)})
       show(win(19.93,20.28,20.87,21.09),()=>{
         text('Σ a = 1 = Σ b',951,524,33,ink)
       })
       show(win(20.97,21.31,21.84,22.16),()=>{
         text('Σ π = '+fmt(lerp(1,.9481717682,M),4),951,524,31,ink)
       })
       if(toMatrix>0){
         const x=765,y=301
         show(win(22.17,22.62,22.81,23.22),()=>{
           const col=colX(9,lerp(640,353,toMatrix),lerp(1015,428,toMatrix))
           const pos=point([col,304],[353+13.375*(-6.5),313+13.375*(-7.5)],toMatrix)
           line(pos,[x-50,y],gold,2,[4,5]);pin(pos,gold)
           text(L('鄰近配對','Nearby matches'),959,y,32,wine)
         })
         objective()
       }
     })
     show(win(18.49,18.78,20.2,20.47),()=>shortArc(S(19.02,19.56),ring))
   })
 }

 // Reopen the left marginal of the match matrix. Every strip is one
 // merged group (eight measured cells), split back into its own samples.
 function reopen(){
   const u=S(25.28,25.94),v=S(25.74,26.07)
   const F=field()
   for(let k=0;k<32;k++){
     const h=grouped[0][k],y=99+(k+.5)*13.375
     const alpha=ease(1.28*u-.28*k/31)
     for(let m=0;m<8;m++){
       const i=k*8+m,H=lerp(32*h,a[i],v)
       const src=[135,y+(m-3.5)*1.33],top=[135-375*h,src[1]]
       const P=point(src,F.at(i/N),alpha),Q=point(top,F.at(i/N,H),alpha)
       line(P,Q,cyan+'8D',lerp(1.18,3.25,alpha))
       if(h>1e-5)dot(Q,lerp(.6,1.8,alpha),wine,null)
     }
   }
 }
 // Both traced final curves coincide. Collapse each of them toward
 // its own action share, preserving its true endpoint in the estimate space.
 function alternatives(){
   const H=field(),u=S(33.68,34.22)
   const C=H.at(.58,b[148])
   for(const [col,x] of [[orange,110],[wine,1170]]){
     const Q=point(C,[x,494],u)
     const curve=b.map((v,i)=>point(Q,point(H.at(i/N,v),[x,494],u),1-u))
     path(curve,col,3.4,col===wine?[10,6]:[])
     pin(Q,col,7)
   }
 }
 function ambiguity(){
   // Shrink each endpoint to a mark on the same axis, then lift the larger
   // of the two distances to build a V in (f, worst discrepancy) coordinates.
   const f=K(34,swapCost[3],34.95,swapCost[3],35.29,.705,35.74,.27,36.06,.5,36.92,.5,37.82,swapCost[3])
   const X=z=>110+1060*z
   const height=S(35.83,36.63),base=494
   const Y=z=>base-374*z*height
   const lower=S(37.48,38.09)
   const rise=S(33.68,34.22)
   const distanceAlpha=win(34.06,34.56,35.91,36.33)
   line([110,base],[1170,base],grey,2)
   for(const [x,z,c] of [[110,'0',orange],[1170,'1',wine]]){
     const P=[lerp(110+1060*.58,x,rise),lerp(494-56*b[148],base,rise)]
     pin(P,c,9)
     show(S(33.86,34.09),()=>text(z,P[0],P[1]+33,30,c))
   }
   show(distanceAlpha,()=>{
     const x=X(f),y=lerp(376,286,S(34.07,34.96))
     const r=Math.max(.05,S(34.36,35.2))
     path([[110,base],[110,y],[x,y],[x,base]],orange+'80',2,[5,5])
     path([[1170,base],[1170,y],[x,y]],wine+'80',2,[5,5])
     arrow([x,y],[lerp(x,110,r),y],orange,5)
     arrow([x,y],[lerp(x,1170,r),y],wine,5)
     text(fmt(f),lerp(110,x,.5),y-32,33,orange)
     text(fmt(1-f),lerp(x,1170,.5),y-32,33,wine)
     show(S(35.06,35.66),()=>text('max( f, 1 − f ) ≥ ½',640,122,39,ink))
   })
   show(rise,()=>{
     dot([X(f),base],8,ink)
     text('f',X(f),base+37,27,ink)
   })
   show(height*(1-lower),()=>{
     const x0=X(.5)
     line([110,base],[110,Y(1)],grey,2)
     text('1',77,Y(1),26,grey);text('½',77,Y(.5),26,gold)
     line([110,Y(.5)],[1170,Y(.5)],gold,2,[7,6])
     const n=405*S(35.91,36.8)
     for(let j=0;j<Math.min(n,360);j++){
       const v=cases.shares[j],x=X(v),r=ease((n-j)/45)
       const y=lerp(base,Y(worst(v)),r)
       line([x,base],[x,y],wine+'15',1.2);dot([x,y],3.8,v>.5?orange:wine,null)
     }
     path([[X(0),Y(1)],[x0,Y(.5)],[X(1),Y(1)]],ink+'82',2)
     const v=S(36.78,37.48),candidate=cases.shares.reduce((z,p)=>worst(p)<worst(z)?p:z,cases.shares[0])
     const h=v<.5?candidate:swapCost[3]
     pin([X(h),Y(worst(h))],gold,8)
     text((v<.5?'min = ':'f = ')+fmt(v<.5?best:swapCost[3],6),640,125,33,ink)
     text(v<.5?'n = 360':'T / (T + G)',640,191,26,grey)
   })
 }
 function shiftTest(){
    const zoom=S(37.49,38.15),newShift=S(38.05,38.92)
    const x=u=>110+1060*u
    const reveal=S(38.84,39.46),gather=S(42.77,43.51)
    const d=field({base:lerp(494,273,zoom),scale:34*zoom})
    show(1-.83*gather,()=>{
      d.baseLine([],0)
      d.curve(a,cyan,{fill:.56})
    })
    show(1-gather,()=>{
      const end=one(u=>shift(u,delta*newShift))
      d.curve(end,orange,{fill:.42,dash:[9,5]})
      for(const i of [72,148]){
        const P=d.at(i/N,a[i]),Q=d.at((i+26*newShift)/N,a[i])
        pin(Q,orange)
        arrow(P,Q,ink,2.5,10)
      }
      show(zoom,()=>{
        const L=142+1060*delta*newShift
        line([142,62],[L,62],gold,3)
        text('Δx = '+fmt(delta*newShift,4),L+16,62,25,gold,'left',230)
      })
      const u=clamp((q-39.93)/1.05),index=Math.min(7,Math.floor(8*u))
      const test=cases.change[index],price=cases.prices[index]
      const L=x(test[3])
      const c=[orange,gold,wine][category(test[3])]
      const a1=S(40.95,41.7),a2=S(41.91,42.62)
      show(reveal,()=>{
        text('λ = '+fmt(price,2),178,359,29,ink,'left')
        text('ε = 0.005',178,319,23,grey,'left')
        const f=share(test),y=463
        line([110,y],[1170,y],grey,2)
        for(const v of [0,1])text(v,x(v),y+32,23,grey)
        // A common unit line represents the partition of the two
        // retained costs. Its endpoint is exactly the recorded ratio.
        const build=S(39.14,39.91)
        show(1-S(40.59,40.96),()=>{
           line([110,y],[x(build*f),y],wine,7.5)
           line([1170,y],[x(1-build*(1-f)),y],orange,7.5)
        })
        show(win(39.28,39.62,40.51,40.99),()=>{
          text('T',x(f*.5),y+37,27,wine)
          text('G',x((1+f)/2),y+37,27,orange)
        })
        for(let j=0;j<=index;j++){
          const X=x(cases.change[j][3]),top=y-(j+1)*14
          line([X,y],[X,top],orange+'9C',2)
          dot([X,top],4,orange)
          if(j){
            const last=x(cases.change[j-1][3])
            line([last,top+14],[X,top],orange+'9C',2,[6,5])
          }
        }
        pin([L,y-(index+1)*14],c)
        text('f = '+fmt(f,4),Math.min(L,1066),y-(index+1)*14-35,29,c)
        for(const [v,h,dir,j,col,label] of [[.25,a1,-1,0,orange,Ltext(0)],[.75,a2,1,1,wine,Ltext(2)]]){
          show(h,()=>{
            const X=x(v)
            line([X,y-42],[X,y+19],col,2)
            line([X,y],[x(v+h*dir*.25),y],col,7)
            text(fmt(v,2),X,y+36,23,col)
            text(label,x(v+dir*.125),558,24,col,'center',317)
          })
        }
        show(a2,()=>text(Ltext(1),640,558,27,gold))
      })
    })
    function Ltext(i){return [L('反應','Reaction'),L('混合','Mixed'),L('搬移','Motion')][i]}
    show(zoom*(1-reveal),()=>line([110,lerp(494,463,zoom)],[1170,lerp(494,463,zoom)],grey,2))
    if(q>=42.77&&q<44.57){
      const u=S(42.77,43.56),p=S(43.06,43.87)
      const x0=110,y=463
      for(let j=0;j<522;j++){
        const i=j%58,k=Math.floor(j/58),v=j/522
        const goal=[183+i*16,228+k*19]
        const P=quad([x0+1060*v,y],[640+540*(v-.5),110],goal,u)
        const changed=j<Math.round(364*p)
        dot(P,lerp(1.6,5.2,u),changed?wine:rule,null)
      }
      show(p,()=>{
        text(Math.round(364*p)+'  /  522',640,125,42,wine)
        text(L('標籤改變','Label switches'),640,468,30,ink)
      })
    }
 }
 function stationary(){
   const lift=S(43.82,44.71),pair=S(45.46,46.46)
   const spread=S(46.96,47.77),shrink=S(49.58,50.24)
   const d=field({width:lerp(1060,1015,lift),base:lerp(273,211,lift),scale:lerp(34,27,lift)})
   show(1-S(45.36,46),()=>{
      d.curve(a,cyan,{fill:.7});d.baseLine([],0)
      const p=field({width:lerp(1060,1015,lift),base:lerp(273,397,lift),scale:lerp(34,-27,lift)})
      p.curve(a,orange,{fill:.75});p.baseLine([],0)
      if(q>44.63){
        const j=Math.round(256*S(44.64,45.77))
        const P=d.at(j/N,a[j]),Q=p.at(j/N,a[j])
        line(P,Q,gold,2.5,[6,5]);pin(P,cyan);pin(Q,orange)
      }
      show(win(44.78,45.13,45.37,45.69),()=>{
        text('K = R = 0',962,238,29,ink)
        fraction(964,324,92,'0','0',S(44.87,45.46),wine)
        text('?',1065,324,43,wine)
      })
   })
   if(q<45.42)return
   const M=arr(32,i=>arr(32,j=>lerp(i===j?grouped[0][i]:0,cases.fixedPlan[i][j],spread)))
   show(S(45.42,45.91)*(1-shrink),()=>{
     diagram({M,map:pair,A1:grouped[0],showLinks:1,self:true})
     const v=S(46.18,46.92)
     const pos=[139+428*v,99+428*v]
     show(win(46.18,46.49,46.99,47.56),()=>{
       line([139,99],pos,cyan,2.5)
       pin(pos,cyan)
       line(pos,[720,301],cyan+'99',2,[5,6])
       text('i = j',898,268,35,ink)
       text('d² = 0',898,336,34,cyan)
     })
     show(win(47.07,47.46,47.89,48.2),()=>{
       const V=[139+428*80.5/N,99+428*79.5/N]
       pin(V,wine)
       line(V,[838,240],wine+'A7',2,[6,7])
       const x=922,y=240,r=116*S(47.12,47.75)
       dot([x,y],r,paper,gold,2)
       show(ease((r-24)/68),()=>{
         const w=r*.5
         line([x-w,y],[x+w,y],gold,2)
         dot([x-w,y],9,cyan);dot([x+w,y],9,wine)
         text('1 / 256',x,y-31,28,gold)
         if(r>86){text('79',x-w,y+31,24,cyan);text('80',x+w,y+31,24,wine)}
       })
       text('d² > 0',x,412,32,wine)
     })
     if(q>47.78)objective(true)
     show(win(48.91,49.45,49.78,50.11),()=>{
       const x=679+250*1000*stillCost[0]
       line([x,225],[1088,283],gold,2,[4,5])
       pin([x,225],gold)
       text('G ≈ 0.000013',1057,292,23,orange)
     })
   })
 }
 function convergence(){
   // One dot per fit. The few failed balanced solves remain visible.
   const spread=S(49.7,50.52),split=S(50.19,50.94),close=S(51.34,52.08)
   const F=field({cx:535,width:867,base:489,scale:44})
   for(let i=0;i<4860;i++){
     const row=Math.floor(i/108),col=i%108
     const active=i<4320,failed=i>=4846
     const base=[127+col*9.15,90+row*8.4+(active?0:73)]
     const u=ease(clamp(spread*1.28-i/19000))
     const start=[139+13.375*(i%32)+6,99+13.375*Math.floor(i%1024/32)+6]
     const v=i%256
     const end=F.at(v/N,a[v]*(row/45))
     const P=point(point(start,base,u),end,close)
     const color=failed?wine:active?cyan:grey
     if(active||i<4846||split>.29)dot(P,(failed?4.5:2.35)*Math.max(.1,u),color,null)
   }
   show(spread*(1-S(51.13,51.53)),()=>{
     text('4,320 / 4,320',614,50,28,cyan)
     text('526 / 540',530,470,27,grey)
     show(split,()=>{
       text('14',1153,551,30,wine)
       arrow([1126,551],[1107,534],wine,2.5)
     })
   })
 }

 function probeScene(){
   const live=!!s.params
   const t=s.params?.time??K(52.89,0,53.64,.045,54.74,.5,55.97,.5,56.79,1,57.35,.5,59.91,.5,60.49,.85,60.98,.5)
   const j=s.params?.cell??Math.round(K(52,25,53.03,110,57.34,110,57.95,161,58.94,110,59.4,110,59.93,110,60.96,110))
   const x=j/N
   const {moving,stationary,gap}=measure(t,j)
   const F=field({cx:535,width:867,base:489,scale:44})
   const m=one(u=>motion(u,t)),r=one(u=>local(u,t))
   const hi=m.map((v,i)=>Math.max(v,r[i]))
   const {at}=F
   const J=at(x),P=at(x,moving),Q=at(x,stationary)
   const reveal=live?1:S(51.71,52.18)
   const z=live?1:S(52.13,53.01)
   show(reveal,()=>{
     F.baseLine([0,.25,.5,.75,1])
     F.band(m,hi,orange+'50');F.band(r,hi,wine+'42')
     F.curve(r,orange,{fill:.24,dash:[8,6],w:4})
     F.curve(m,wine,{w:4.3})
     const spread=live?0:win(57.99,58.41,58.73,59.05)
     if(spread>0){
       const w=158*spread
       const shade=gradient(J[0]-w,0,J[0]+w,0,gold+'00',gold+'00')
       shade.addColorStop(.5,gold+'53')
       rect(J[0]-w,75,2*w,415,shade)
       span(J[0]-w,J[0]+w,78,gold,3.1)
     }
     if(!live){
        // Observe the motion/local discrepancy without altering either
        // history. At the end repeat the comparison on the same probe.
        const level=win(54.96,55.28,55.92,56.17)+win(59.04,59.36,59.82,60.07)
        const u=q<58?S(55.09,55.87):S(59.08,59.93)
        show(level,()=>{
           const X=P[0]-55
           const y=lerp(P[1],Q[1],u)
           line(P,[X,P[1]],gold,2,[4,5]);line(Q,[X,Q[1]],gold,2,[4,5])
           vspan(X,P[1],y,gold)
           dot([X,y],5.6,gold)
           if(u>.19){
             const lx=X-16,ly=(y+P[1])/2
             text('|Δ|',lx,ly,30,gold,'right')
           }
        })
     }
     const start=[J[0],69]
     line(start,J,gold,2.6,[5,5])
     line(P,Q,gold,5)
     path([[start[0]-11,49],[start[0]+11,49],start],gold,1,[],true)
     pin(P,wine,8)
     dot(Q,7,paper,orange,3)
     dot(J,4,ink)
     const x1=1067
     show(z,()=>{
       const per=live?1:S(54.91,55.65)
       const a=[x1-50,202],b=[x1-50,359]
       path([P,[970,P[1]],a],wine+'86',2,[5,6])
       line([a[0]-7,a[1]],[a[0]+39,a[1]],wine,4)
       text(L('移動','Motion'),1076,155,27,wine,'left',155)
       text(rounded(moving,4),1076,202,34,wine,'left',158)
       show(per,()=>{
         path([Q,[978,Q[1]],b],orange+'8D',2,[5,6])
         line([b[0]-7,b[1]],[b[0]+39,b[1]],orange,4,[8,5])
         text(L('原地','Local'),1076,312,27,orange,'left',155)
         text(rounded(stationary,4),1076,359,34,orange,'left',158)
         text(gap>0&&gap<.0001?'|Δ| < 0.0001':'|Δ| = '+fmt(gap,4),1121,488,30,gold,'center',224)
       })
       text('x = '+fmt(x,4),348,570,31,ink)
       text('t = '+fmt(t,2),682,570,31,ink)
     })
   })
 }
 if(s.params){probeScene();return}
 if(q<8.03)show(1-S(7.53,8.03),snapshots)
 if(q>=7.54&&q<14.01)show(1-S(13.53,14.01),atom)
 if(q>=12.85&&q<17.52)show(1-S(16.72,17.52),action)
 if(q>=16.73&&q<18.12)boundaryProfiles()
 if(q>=16.66&&q<26.07)matches()
 if(q>=25.28&&q<26.07)show(win(25.28,25.49,25.81,26.07),reopen)
 if(q>=25.75&&q<34.11)show(S(25.75,26.07)*(1-S(33.53,33.96)),crossings)
 if(q>=33.56&&q<34.22)show(win(33.56,33.83,34,34.22),alternatives)
 if(q>=33.68&&q<38.14)show(S(33.68,34.11)*(1-S(37.55,38.14)),ambiguity)
 if(q>=37.49&&q<44.55)show(S(37.49,38.14)*(1-S(43.79,44.55)),shiftTest)
 if(q>=43.79&&q<50.24)show(S(43.79,44.55),stationary)
 if(q>=49.7&&q<52.18)show(S(49.7,50.43)*(1-S(51.82,52.18)),convergence)
 if(q>=51.71)probeScene()
}
