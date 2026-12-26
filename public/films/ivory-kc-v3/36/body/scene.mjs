// All positions belong to a discrete teaching mosaic, measured edge lengths
// or chart coordinates. Site colors and every readout share the same state.
import {side,block,patterns,initial,measure,variants,names,study,state,scores as S,defaults,sweeps,P,clamp} from './data.mjs'
export const nativePalette=true
const ink='#231F23',wine='#7A1E3A',blue='#494A90',gold='#875607',gray='#5E5256',rule='#D7C8B8',paper='#FBF6E9',rose='#A12B4B'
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
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
    c.font=(serif?'italic ':'600 ')+size+'px '+(serif?'Georgia, ':'')+'"Microsoft JhengHei", Arial, sans-serif'
    c.fillText(String(str),x,y,width)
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

const pale=gray,rock='#AB9270',tints=[paper,'#F0BECC','#DCDCF5']
const colors=[ink,wine,blue]
export const landing=[640,248]
const seq=()=>study(0)
const frame=t=>state(seq(),t)
function token(g,p,r,b,opacity=1){
 const c=colors[b]
 g.alpha(opacity,()=>{
   if(b===1){
     g.ring(p,r+2.2,paper)
     g.ring(p,r,c)
     g.ring([p[0]-r*.232,p[1]-r*.25],r*.23,'#F3CAD7')
   }else{
     const shape=v=>[[p[0],p[1]-v],[p[0]+v,p[1]],[p[0],p[1]+v],[p[0]-v,p[1]]]
     g.curve(shape(r*1.18+2.1),paper,0,[],true)
     g.curve(shape(r*1.18),c,0,[],true)
     g.curve(shape(r*.51),paper,0,[],true)
   }
 })
}
function lattice(g,a,center,scale,opt={}){
 const {alpha,segment,curve,ring}=g
 const {focus=[15,15],grid=0,rim=0,sideLength=1,glyph=1,edge=1}=opt
 const pos=(x,y)=>[center[0]+(x-focus[0])*scale,center[1]+(y-focus[1])*scale]
 const span=([x,y,X,Y])=>[pos(x,y),pos(X,Y)]
 const stamps=[]
 for(let j=1;j<=16;j++)stamps.push(pos(...a.mid[j]))
 const borders=a.edges
 const paint=()=>{
   const size=scale+.25
   for(let j=0;j<side;j++){
     for(let i=0;i<side;i++){
       const id=a.map[j*side+i]
       if(!id)continue
       let k=i+1
       if(grid<.01)while(k<side&&a.map[j*side+k]===id)k++
       const [x,y]=pos(i,j)
       if(x<1260&&x+(k-i)*scale>20&&y<620&&y+scale>0){
         rect(g,x,y,scale*(k-i)+.27,size,tints[a.type[id]])
         if(grid>.05)alpha(grid,()=>{
           segment([x,y],[x+size,y],paper,1.54)
           segment([x,y],[x,y+size],paper,1.54)
         })
       }
       i=k-1
     }
   }
   // Trace shared sides first. Then lay down the unlike sides and the rim.
   for(const turn of [0,1,2])for(const b of borders){
     const h=b[4]
     if(min(2,h)!==turn)continue
     const [p,q]=span(b)
     if(p[0]>1240||p[1]>610||q[0]<23||q[1]<10)continue
     const mixed=h===1,exterior=h>=2
     const c=exterior?(rim>.3?colors[h-1]:ink):mixed?gold:'#6C5862'
     const width=exterior?2.3+2.4*rim:mixed?4.5:1.7
     alpha(exterior?1:mixed?edge:sideLength,()=>segment(p,q,c,width))
   }
   stamps.forEach((p,j)=>{
     if(p[0]<35||p[0]>1245||p[1]<26||p[1]>596)return
     token(g,p,min(18,scale*.848),a.type[j+1],glyph)
   })
 }
 clipped(g,...(opt.box||[39,23,1202,576]),paint)
 return {pos,stamps,span}
}
function simple(g,id,pitch,center,opt={}){
 const {alpha,ring,segment,curve}=g
 const pattern=typeof id==='string'?id:patterns[id]
 const pos=(x,y)=>[center[0]+pitch*(x-2),center[1]+pitch*(y-2)]
 const marks=[],edges=[],rim=[]
 for(let j=0;j<16;j++){
   const x=j%4,y=j>>2,h=pattern[j]==='A'?1:2
   const p=pos(x,y),q=pos(x+1,y+1)
   rect(g,p[0],p[1],pitch+.32,pitch+.32,tints[h])
   marks.push([pos(x+.5,y+.5),h])
   if(x<3)edges.push([pos(x+1,y),q,h!==(pattern[j+1]==='A'?1:2)])
   if(y<3)edges.push([pos(x,y+1),q,h!==(pattern[j+4]==='A'?1:2)])
   if(!y)rim.push([p,pos(x+1,y),h])
   if(x===3)rim.push([pos(x+1,y),q,h])
   if(y===3)rim.push([q,pos(x,y+1),h])
   if(!x)rim.push([pos(x,y+1),p,h])
 }
 for(const [p,q,m] of edges)segment(p,q,m?gold:rock,m?4:1.6)
 for(const [p,q,h] of rim)segment(p,q,opt.highlight?colors[h]:ink,opt.highlight?5.5:2)
 for(const [p,h] of marks)token(g,p,.17*pitch,h,opt.glyph??1)
 return {pos,marks,edges,rim}
}
function example(g,t){
 const {alpha,ring,txt,words,halo,curve,segment,brace}=g
 const time=ramp(t,.74,0,2.57,32,3.33,0)
 const a=frame(time)
 const k=ramp(t,0,20,.94,19,2.21,17,2.96,18,3.97,35,5.03,30,5.66,39)
 const fx=ramp(t,2.74,15,3.85,12.5,4.7,14,5.86,15)
 const fy=ramp(t,2.62,15,3.97,13.7,5.75,12)
 const cx=ramp(t,0,640,1.1,640,2.47,579,3.84,617,5,640)
 const {pos,stamps}=lattice(g,a,[cx,308],k,{grid:ramp(t,.2,.26,1,0,2.71,0,3.81,.91),focus:[fx,fy]})
 alpha(win(t,-.5,1.32,.38),()=>{
   const p=pos(15,12)
   const q=pos(15,12+1.5*smooth(t,.15,1.15))
   segment([p[0],pos(15,9)[1]],[p[0],pos(15,15)[1]],gold,6.4)
   halo(q,32,gold);ring(q,8,gold)
   for(const [i,x,col,z,e] of [[5,184,wine,'圓點','Circles'],[6,1096,blue,'菱形','Diamonds']]){
     const p=stamps[i]
     const h=i===5?1:-1
     segment([x+h*96,p[1]], [p[0]-h*27,p[1]],col,2.2,[5,6])
     words(z,e,x,p[1],28,col,211)
   }
 })
 alpha(win(t,1.06,2.93,.34),()=>{
   const x=1011
   words('小型例子','Small example',x,166,27,ink,325)
   alpha(smooth(t,1.32,1.59),()=>txt('4 × 4',x,252,43,blue,241,'center',true))
   const sorted=a.edges.filter(e=>e[4]===1)
   const s=sorted[floor((t*46)%sorted.length)]
   const p=pos((s[0]+s[2])/2,(s[1]+s[3])/2)
   ring(p,12,gold,2.4)
   words('異類共用邊','Mixed sides',x,368,25,gold,304)
   txt(a.mixed,x,444,38,gold)
 })
 alpha(win(t,3.09,4.12,.29),()=>{
   const f=smooth(t,3.21,3.9)
   const left=pos(9,9),end=pos(15,9)
   const p=pair(left,end,f)
   brace([left[0],left[1]-22],[p[0],p[1]-22],wine)
   txt('6',.5*(left[0]+end[0]),left[1]-54,30,wine)
   for(let j=0;j<36*f;j++){
     const [x,y]=pos(9+j%6,9+floor(j/6))
     rect(g,x+3,y+3,k-6,k-6,wine+'36')
   }
   ring(stamps[5],27,wine,3)
 })
 alpha(win(t,3.95,5.28,.28),()=>{
   for(const j of [4,5,6,7]){
     const [x,y]=stamps[j],c=colors[a.type[j+1]]
     const f=smooth(t,4+.12*(j-4),4.33+.12*(j-4))
     ring([x,y],26,c,3)
     alpha(f,()=>txt('#'+(j+1),x,y+56,29,c,114))
   }
 })
 alpha(win(t,5.03,5.99,.29),()=>{
   const v=smooth(t,5.15,5.83)
   const p=pos(14,11),src=pos(15.5,11.5)
   rect(g,p[0]+(1-v)*k,p[1],v*k,k,tints[2])
   const b=pos(15-v,11),B=pos(15-v,12)
   curve([pos(15,11),b,B,pos(15,12)],gold,4)
   const end=pos(15.5-v,11.5)
   halo(end,29,blue);ring(end,6,blue)
 })
}
function contrast(g,t){
 const {alpha,words,ring,txt,halo,segment,brace}=g
 const fold=smooth(t,5.63,6.52),swap=smooth(t,6.86,7.84),subtract=smooth(t,8.02,8.72)
 const out=smooth(t,9.6,10.44)
 const ends=[]
 for(let i=0;i<2;i++){
   const y=i?376:176
   const L=i?12:8
   const r=mix(8.5*L,238,swap)
   const x=mix(i?799:479,640,fold)
   const yy=mix(y,i?415:272,subtract)
   const right=pair([x+r,yy],[923,294],out),left=pair([x-r,yy],[355,294],out)
   const color=swap<.48?colors[i+1]:gold
   segment(left,right,color,5)
   if(i===0){token(g,left,23,1);ends.push(right)}
   else{token(g,right,23,2);ends.push(left)}
   alpha((1-out)*(1-smooth(t,7.8,8.19)),()=>{
     const value=swap<.5?L:28
     alpha(abs(2*swap-1),()=>txt(value,x,y-58,42,color,177))
   })
 }
 const first=pair(ends[0],ends[1],swap),second=pair(ends[1],ends[0],swap)
 first[0]+=96*sin(PI*swap);second[0]-=96*sin(PI*swap)
 alpha(1-out,()=>{token(g,first,23,1);token(g,second,23,2)})
 alpha(win(t,6.23,7.29,.31),()=>words('同類接觸','Matching pairs',640,509,27,ink,385))
 alpha(win(t,7.33,8.23,.34),()=>words('異類接觸','Mixed pairs',640,511,27,gold,370))
 alpha(win(t,8.05,9.93,.34),()=>{
   txt('γ = 28 − (8 + 12) / 2',640,80,45,ink,612,'center',true)
   const p=[402,344],q=[878,344],r=pair(p,q,10/28)
   const hi=pair(q,r,subtract)
   segment(p,hi,blue,9);segment(hi,q,gold,9)
   brace([hi[0],305],[q[0],305],gold)
   alpha(subtract,()=>{
     txt('10',487,379,29,blue)
     txt('18',725,376,32,gold)
     words('異類接觸差額','Excess per mixed contact',640,511,28,gold,641)
   })
 })
}

function stencil(g,p,cell,diag=1,copy=0,pick=0){
 const {segment,ring,curve,alpha,halo}=g
 const X=x=>p[0]+x*cell,Y=y=>p[1]+y*cell
 const at=(x,y)=>[X(x),Y(y)]
 const target=at(0,0)
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
   alpha(i&&j?.16+.84*diag:1,()=>rect(g,X(i-.5)+1,Y(j-.5)+1,cell-2,cell-2,tints[i===1?2:1]))
 }
 rect(g,X(.5-copy),Y(-.5),copy*cell,cell,tints[2])
 curve([at(.5,-1.5),at(.5,-.5),at(.5-copy,-.5),at(.5-copy,.5),at(.5,.5),at(.5,1.5)],gold,4.9)
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
   if(!i&&!j)continue
   const edge=at(i,j)
   const d=i&&j
   alpha(d?diag:1,()=>{
     segment(target,edge,pale,2,d?[5,5]:[])
     if(pick===1+(i+1)*3+j+1)halo(edge,27,gold)
     token(g,edge,cell*.12,i===1?2:1)
   })
 }
 ring(target,.12*cell+4,paper)
 ring(target,cell*.115,copy>.55?blue:wine)
}
function proposals(g,t){
 const {alpha,words,txt,halo,segment,curve,brace,ring}=g
 const shift=ramp(t,9.62,620,10.65,366,12.97,317,14.57,358,15.79,636,16.59,640)
 const diag=1-smooth(t,15.89,16.81)
 const k=ramp(t,9.57,84,10.67,117,11.93,123,13.11,117,15.91,139)
 const s=clamp(t-10.04),copy=ramp(t,10.01,0,10.69,1,11.31,0)
 const r=[shift,303]
 stencil(g,r,k,diag,copy,1+floor(((max(0,t-11))*8.81)%9))
 alpha(win(t,10.04,11.10,.29),()=>{
   words('面積','Area',902,130,26,wine,221)
   txt('36 → 35     36 → 37',902,211,32,ink,459)
   words('周長','Perimeter',902,336,26,blue,239)
   txt('24 → 26     24 → 26',902,415,32,ink,497)
   ring([shift+k*(1-copy),303],k*.22,blue,2.7)
 })
 alpha(win(t,11.15,12.19,.29),()=>{
   words('移除後仍然連接？','Connected after removal?',880,139,27,wine,588)
   const path=[[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]].map(([x,y])=>[shift+x*k,303+y*k])
   const q=slice(path,4*smooth(t,11.12,12.02))
   curve(q,wine,5);halo(q.at(-1),25,wine)
   const pts=[[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]].map(([x,y])=>[930+x*104,353+y*104])
   curve(slice(pts,4*smooth(t,11.23,11.98)),wine,4)
   for(let i=0;i<5;i++)token(g,pts[i],13,1)
   ring([930,353],15,gray,2)
 })
 alpha(win(t,12.08,15.28,.39),()=>{
   const T=ramp(t,12.3,8,14,8,14.37,4,14.69,14,15.07,8)
   const x=d=>699+19*d,y=u=>435-211*u
   const d=ramp(t,12.12,-5,12.87,9,13.43,4)
   const p=[x(d),y(P(d,T))]
   const ticks=(T0,color,w)=>{
     const points=range(101).map(j=>[x(j/4-5),y(P(j/4-5,T0))])
     curve(points,color,w)
   }
   alpha(win(t,14,15.12,.27),()=>{ticks(4,pale+'77',1.9);ticks(14,pale+'77',1.9)})
   segment([x(-5),435],[x(21),435],gray,2)
   segment([x(0),435],[x(0),195],gray,2)
   ticks(T,blue,5)
   segment([p[0],435],p,wine,2.8,[5,6])
   halo(p,30,wine);ring(p,7,wine)
   txt('1',x(-6.1),y(1),23,pale,44)
   txt('0',x(0),470,23,pale,52)
   txt('ΔH',x(23.4),435,27,ink,76,'center',true)
   txt('P = min(1, exp(−ΔH / T))',873,87,32,ink,568,'center',true)
   txt('T = '+T.toFixed(1),1011,191,29,blue,225)
   txt('ΔH = '+d.toFixed(1),748,531,28,wine,244)
   txt('P ≈ '+Math.round(100*P(d,T))+'%',1015,531,28,blue,215)
 })
 alpha(win(t,15.09,16.09,.23),()=>{
   words('提議移動','Proposal',217,216,28,wine,282)
   txt('8',234,338,55,wine,119)
   const n=clamp((t-15.12)*1.36)
   const q=range(9).map(j=>circle(shift,303,k*1.33,PI/4*j))
   curve(slice(q,8*n),gold,2.7)
 })
 alpha(win(t,16,17.05,.23),()=>{
   words('量度分選','Measurement',1040,220,28,blue,303)
   txt('4',1050,338,55,blue,127)
 })
}
function unroll(g,t){
 const {alpha,txt,words,segment,curve,ring,brace}=g
 const a=frame(21)
 const shift=smooth(t,16.42,17.19),flatten=smooth(t,17.79,18.91)
 const k=mix(29,16.8,shift),center=[mix(640,365,shift),307]
 const ref=(x,y)=>[center[0]+k*(x-15),center[1]+k*(y-15)]
 const w=1-smooth(t,17.83,18.51)
 alpha(w,()=>lattice(g,a,center,k,{grid:.48,rim:smooth(t,17,17.53)}))
 const bands=[0,0,0,0],lens=[a.same,a.mixed,a.rimA,a.rimB]
 const rim=smooth(t,17,17.82)
 const f=a.fraction
 const x=179,W=922
 for(const [x0,y0,x1,y1,h] of a.edges){
   const outer=h>=2
   const amount=outer?a.rimA+a.rimB:a.mixed+a.same
   const j=(h===0?a.mixed:h===3?a.rimA:0)+bands[h]++
   const p=ref(x0,y0),q=ref(x1,y1)
   const v=outer?rim:flatten
   const motion=smooth(v,j/amount*.29,.7+j/amount*.29)
   const start=outer?[718,319]:[x,281]
   const len=outer?436:W
   const u=pair(p,[start[0]+j*len/amount,start[1]],motion)
   const r=pair(q,[start[0]+(j+1)*len/amount,start[1]],motion)
   const col=outer?colors[h-1]:h?gold:pale
   alpha((outer?rim:flatten)*(outer?1-smooth(t,17.76,18.18):1),()=>segment(u,r,col,mix(3,12,motion)))
 }
 alpha(win(t,17.02,17.94,.18),()=>{
   words('外圍','Rim',941,205,27,ink,284)
   alpha(smooth(t,17.53,17.81),()=>txt(a.rimA+' + '+a.rimB,939,396,35,ink,287))
 })
 alpha(win(t,18.31,19.51,.32),()=>{
   words('小型例子','Small example',640,103,26,ink,446)
   brace([x,237],[x+W*f,237],gold)
   txt(a.mixed,x+W*f/2,196,32,gold)
   brace([x,338],[x+W,338],pale)
   txt(a.mixed+a.same,640,380,30,pale)
   txt(a.mixed+' / '+(a.mixed+a.same)+' = '+f.toFixed(3),640,489,39,ink)
 })
}
const mix0=S.count[0][0]/896,mix1=S.count[1][0]/737
function measured(g,t){
 const {alpha,txt,words,segment,curve,ring,brace,halo}=g
 const k=smooth(t,19.09,20.28)
 const x=179,W=922
 const reveal=smooth(t,19.85,21.74)
 const sorted=smooth(t,21.65,22.54)
 const fade=1-smooth(t,24.68,25.36)
 const times=S.sweeps
 const ratio=mix(mix0,mix1,sorted)
 const Y=y=>455-y*361,X=s=>161+932*s/320
 const j=reveal*(times.length-1)
 const u=floor(j),f=j-u,kk=min(u+1,times.length-1)
 const score=mix(S.sorting[u],S.sorting[kk],f)
 const at=mix(times[u],times[kk],f)
 const split=smooth(t,21.57,22.33)
 const start=frame(21).fraction
 const h=mix(281,160,k)
 const F=mix(start,mix0,k)
 const move=smooth(t,23.77,24.66)
 const bar=(v,y,c)=>{
   const p=[x,y],q=[x+W*v,y],r=[x+W,y]
   segment(p,q,c,12);segment(q,r,gray,12)
   ring(q,8.3,c)
 }
 alpha(fade,()=>bar(F,h,gold))
 alpha(win(t,19.4,20.39,.32),()=>{
   const L=29
   const r=clamp((t-19.39)*1.42)
   for(let k=0;k<64*r;k++){
     const x0=541+k%8*L,y0=249+floor(k/8)*L
     rect(g,x0,y0,L-3,L-3,blue+'30')
   }
   txt('8 × 8',327,366,41,blue,251)
   txt('64',944,366,41,wine,169)
 })
 alpha(win(t,19.83,24.94,.44),()=>words('研究紀錄','Recorded run',626,65,27,ink,451))
 alpha(win(t,20.08,22.18,.38),()=>{
   segment([X(0),Y(0)],[X(320),Y(0)],pale,1.9)
   txt('0',X(0),489,24,pale)
   txt('320',X(320),489,24,pale)
   const points=S.sorting.map((v,i)=>[X(times[i]),Y(v)])
   const path=slice(points,j)
   curve(path,wine,4.3)
   for(const p of path)ring(p,5.5,wine)
   halo(path.at(-1),24,wine)
   txt('S',98,297,31,wine,61,'center',true)
   txt('0.518',x+W*F,202,27,gold,165)
   txt('t = '+Math.round(at),331,298,28,ink,228)
   alpha(win(t,21,22.16,.21),()=>txt('1 × (72 − 2)² = 4,900',617,551,29,blue,484))
 })
 alpha(split*fade,()=>{
   const y=mix(160,320,split)
   bar(ratio,y,wine)
   alpha(smooth(t,22.18,22.42),()=>{
     txt('0',114,h,27,pale,64)
     txt('320',114,y,27,pale,80)
   })
   txt('464 / 896',898,112,28,ink,322)
   alpha(split,()=>txt('190 / 737',906,y-44,28,ink,325))
   alpha(smooth(t,22.26,22.87),()=>{
     const x1=x+W*mix0,x2=x+W*mix1
     brace([x,384],[x2,384],wine)
     brace([x2+12,384],[x1,384],blue)
     segment([x1,171],[x1,381],gold,2.1,[6,6])
     txt('0.518',x1,212,27,gold)
     txt('0.258',x2,268,27,wine)
     const q=smooth(t,22.94,23.64)
     const val=mix1/mix0
     alpha(1-smooth(q,0,.45),()=>txt('f₁ / f₀  ≈  '+val.toFixed(4),644,497,38,wine,623,'center',true))
     alpha(smooth(q,.55,1),()=>txt('S  =  1 − f₁ / f₀  ≈  0.5022',644,499,39,ink,860,'center',true))
     const cur=clamp(t-23.84)
     ring([mix(x2,x1,cur),384],7.7,blue)
   })
 })
}

function rimAndPhase(g,t){
 const {alpha,segment,ring,curve,txt,words,brace,halo}=g
 const fold=smooth(t,35.53,36.36)
 const roll=smooth(t,24.66,25.56),count=smooth(t,25.44,26.85)
 const dive=smooth(t,27.46,28.71),leave=smooth(t,32.47,33.53)
 const zoom=win(t,29.78,31.08,.57)
 const X=q=>mix(184+(q-.4)*3100,640+(q-.501)*91000,zoom)
 const Y=q=>mix(477-(q-.18)*1330,317-(q-.263)*8330,zoom)
 const at=i=>[X(S.comparison[i][0]),Y(S.comparison[i][1])]
 const center=[mix(490,X(.5022),dive),mix(306,Y(.2552),dive)]
 const angle0=-PI/2,points=160
 const b=S.comparison[0][1]
 const edge=u=>{
   const angle=angle0+u*2*PI
   const q=circle(...center,mix(199,12,dive),angle)
   return pair([179+922*u,320],q,roll)
 }
 alpha((1-smooth(t,28.43,28.83))*roll,()=>{
   for(let j=0;j<points;j++){
     const p=j/points
     const q=edge(p)
     const col=p>count?rule:p<b?wine:blue
     segment(q,edge((j+1)/points),col,12)
     if(j%8===0)ring(q,3,paper)
   }
   const p=edge(b)
   alpha(count*(1-dive),()=>{
     token(g,edge(b*.53),18,1)
     token(g,edge(b+(1-b)*.47),18,2)
     halo(edge(count),25,gold)
     ring(edge(count),7,gold)
   })
 })
 alpha(win(t,25.18,27.92,.36),()=>{
   words('外圍接觸','Rim contacts',490,302,27,ink,313)
   const next=clamp((t-25.46)/1.7)
   words('逐邊計算','Count edges',942,159,27,wine,390)
   const n=83*next
   segment([804,272],[804+3.53*n,272],wine,10)
   for(let j=0;j<=n;j+=4)segment([804+3.53*j,259],[804+3.53*j,285],paper,1.4)
   alpha(1-smooth(t,26.54,26.82),()=>txt('A / (A + B)',944,390,35,ink,354,'center',true))
   alpha(smooth(t,26.89,27.2),()=>txt('25.5%',944,390,46,wine,328))
 })
 const entry=smooth(t,27.56,28.56)
 const bounds=smooth(t,32.57,33.74)
 const graph=entry*(1-leave)
 const captions=[
   ['基準','Baseline'],['無周長懲罰','No perimeter cost'],['持續移動','Persistent motion'],['外圍代價接近','Closer rim costs']
 ]
 alpha(graph,()=>{
   const l=151,r=1135,h=502
   segment([l,99],[l,h],pale,2)
   segment([l,h],[r,h],pale,2)
   words('圓點外圍比例','Circle rim share',253,60,23,wine,377)
   words('分選指數 S','Sorting index S',977,555,24,ink,398)
   for(const [i,x0,y0] of [[0,.50,.25],[1,.6,.4]])alpha(1-smooth(zoom,.012,.32),()=>{
     txt(x0.toFixed(2),184+(x0-.4)*3100,h+33,24,pale)
     txt(y0.toFixed(2),107,477-(y0-.18)*1330,24,pale)
   })
   const selected=[0,2,3]
   for(const j of selected){
     const goal=at(j)
     const show=j===0?stepTime(t,27.91,28.76):j===2?stepTime(t,28.92,29.94):stepTime(t,31,31.87)
     if(!show)continue
     const p=j===0?center:pair(at(0),goal,show)
     const c=j===0?wine:j===2?blue:gold
     const q=stepTime(t,j===2?29.27:j===0?28.25:31.4,j===2?29.89:j===0?28.72:31.89)
     alpha(show,()=>{
       const z=(j===0?1-zoom:1)
       alpha(.66,()=>{
         segment([l,p[1]],p,c,1.9,[6,6])
         segment(p,[p[0],h],c,1.9,[6,6])
       })
       if(j===0)ring(p,10,c)
       if(j===2)token(g,p,12,2)
       if(j===3){ring(p,10,c,3);ring(p,4,c)}
       alpha(q,()=>{
         const xx=j===0?p[0]+157:j===2?p[0]-123:p[0]+20
         const yy=j===0?p[1]+48:j===2?p[1]-70:p[1]+71
         words(...captions[j],xx,yy,23,c,309)
         txt(S.comparison[j][0].toFixed(4)+' , '+S.comparison[j][1].toFixed(4),xx,yy+(j===0?50:49),23,c,262)
       })
     })
   }
   alpha(zoom,()=>{
     const p=at(0),q=at(2)
     brace([q[0]+17,306],[p[0]-17,306],gold)
     txt('ΔS ≈ 0.0032',593,257,28,gold,275)
   })
   alpha(win(t,31.97,32.97,.29),()=>{
     const f=smooth(t,32,32.57)
     for(const j of selected)ring(at(j),18+14*f,colors[j===0?1:2],2)
     words('種子不同','Different seeds',575,62,24,ink,310)
   })
 })
 alpha(bounds*(1-smooth(t,35.55,36.53)),()=>{
   const xx=k=>mix(266+k*181,422+109*k,fold),yy=j=>mix(454-j*83,523-j*109,fold)
   const height=v=>51*v*(1-fold)
   const scan=ramp(t,32.62,0,33.83,0,34.19,1,34.71,3,35.02,4,35.84,0)
   for(let j=0;j<5;j++){
     const pts=[]
     for(let i=0;i<5;i++){
       const v=S.averages[j][i],color=v<0?gold:blue
       const p=pair([504,367],[xx(i),yy(j)],bounds)
       const q=[p[0],p[1]-height(v)*bounds]
       const yFade=1-.64*win(t,33.81,35.69,.39)*(j===4?0:1)
       alpha(yFade,()=>{
         ring(p,5,pale,1.6)
         segment(p,q,color,5)
         ring(q,mix(6+11*abs(v),3.6,fold),color)
         if(v<0)ring(q,3,paper)
         pts.push(q)
         alpha(smooth(bounds,.83,1)*(1-fold),()=>{
           if(j===0)txt(S.activity[i],p[0],512,24,pale)
           if(i===0)txt(S.gammas[j],172,p[1],25,pale)
         })
       })
     }
     if(j===4)alpha(win(t,33.87,35.52,.26),()=>{
       curve(slice(pts,scan),wine,4.3)
       halo(slice(pts,scan).at(-1),26,wine)
       for(let k=0;k<5;k++)txt(S.averages[4][k].toFixed(3),xx(k),54,25,wine,121)
     })
   }
   alpha(smooth(bounds,.74,1)*(1-smooth(fold,.02,.44)),()=>{
     txt('γ',92,281,34,ink,54,'center',true)
     words('活動強度','Motion level',642,569,23,ink,402)
     words('每點兩次','Two runs',1124,223,22,pale,194)
     txt('S',1124,308,32,blue)
     alpha(smooth(t,35,35.71),()=>txt('5 × 5',1124,422,32,ink,170))
   })
 })
}
const stepTime=smooth
function ribbon(g,t){
 const {alpha,txt,segment,ring,curve,words,brace}=g
 const k=smooth(t,35.66,36.62)
 const spread=smooth(t,37.31,38.65),halve=smooth(t,38.92,39.84)
 const turn=smooth(t,39.78,40.17)
 const pitch=mix(109,93,smooth(t,36.47,37.38))
 const origin=[mix(640,428,smooth(t,36.45,37.21)),305]
 const tileSize=42
 const width=24-12*halve,height=16/width
 const left=640-width*tileSize/2,top=324-height*tileSize/2
 alpha(k*(1-turn),()=>{
   // 16 tiles of equal area shear into a ribbon. The target length is
   // 24 unit sides. Halving that length doubles the width.
   const at=(j)=>[origin[0]+(j%4-1.5)*pitch,origin[1]+((j>>2)-1.5)*pitch]
   alpha(1-smooth(spread,.05,.39),()=>{
     const {edges}=simple(g,4,pitch,origin)
     for(const [i,[p,q]] of edges.entries()){
       const v=clamp(24*smooth(t,36.78,37.65)-i)
       if(v)segment(p,pair(p,q,v),gold,5.2)
     }
   })
   const tile=width*tileSize/16
   for(let j=0;j<16;j++){
     const p=pair(at(j),[left+tile*(j+.5),324],spread)
     const w=mix(pitch,tile,spread),h=mix(pitch,height*tileSize,spread)
     const tint=patterns[4][j]==='A'?wine:blue
     alpha(smooth(t,36.19+j*.034,36.49+j*.034),()=>rect(g,p[0]-w/2+.6,p[1]-h/2+.6,w-1.2,h-1.2,tint+(spread>.02?'C5':'45')))
   }
   alpha(win(t,36.75,37.81,.29),()=>{
     words('面積','Area',907,118,26,ink,351)
     txt('4 × 4 = 16',907,194,36,wine,371)
     words('異類邊長','Mixed length',912,420,26,ink,427)
     txt('12 + 12 = 24',912,510,36,gold,381)
   })
   alpha(smooth(spread,.35,.99),()=>{
     brace([left,top-49],[1280-left,top-49],gold)
     txt(width.toFixed(1),640,top-94,34,gold)
     brace([1280-left+27,top],[1280-left+27,648-top],wine)
     alpha(1-smooth(halve,.03,.5),()=>txt('⅔',1198,393,34,wine,79))
     alpha(smooth(halve,.58,.95),()=>txt('4 / 3',1020,326,30,wine))
     txt('L = A / B',640,86,42,ink,412,'center',true)
     txt('16 / '+width.toFixed(1)+'  ≈  '+height.toFixed(3),640,469,34,wine,485)
     alpha(smooth(t,39.22,39.66),()=>txt('× 2',1008,469,32,blue,194))
   })
 })
}
function growth(g,t){
 const {alpha,txt,ring,curve,segment,halo,words,brace}=g
 const join=smooth(t,40.09,40.92)
 const enter=smooth(t,39.89,40.31)
 const log=smooth(t,40.91,41.95)
 const drawFit=smooth(t,41.65,42.97)
 const exit=smooth(t,44.43,45.28)
 const x=t=>mix(201+888*(t-35)/225,201+888*Math.log(t/35)/Math.log(260/35),log)
 const y=L=>mix(467-36*(L-9),467-340*Math.log(L/9)/Math.log(2),log)
 const fit=t=>S.intercept*t**S.exponent
 const a=range(81).map(j=>{const u=35*(260/35)**(j/80);return [x(u),y(fit(u))]})
 const p=S.logTimes.map((u,i)=>[x(u),y(S.meanLength[i])])
 alpha(enter*(1-exit),()=>{
   const initial=mix(468,201,join)
   for(let i=0;i<5;i++){
     const q=pair([initial+i*91*(1-join),y(S.firstLengths[i])],p[0],join)
     alpha(1-smooth(join,.89,1),()=>{ring(q,8,i%2?blue:wine);segment([q[0],486],q,pale,2)})
   }
   alpha(smooth(t,40.14,40.33)*(1-smooth(join,.55,.98)),()=>words('五次取平均','Mean of five runs',640,201,30,blue,422))
   alpha(join,()=>{
     segment([166,101],[166,496],pale,2);segment([166,496],[1148,496],pale,2)
     for(const k of [35,70,140,260])txt(k,x(k),529,24,pale)
     for(const k of [10,14,18])txt(k,122,y(k),24,pale)
     words('輪數','Sweeps',644,574,21,pale,297)
     txt('L',95,280,31,ink,62,'center',true)
     const z=clamp((t-40.53)/.97)
     curve(slice(p,z*(p.length-1)),blue+'75',2)
     for(let i=0;i<p.length&&i<z*p.length;i++)ring(p[i],6.6,blue)
     curve(slice(a,80*drawFit),wine,4)
     halo(slice(a,80*drawFit).at(-1),20,wine)
     alpha(1-smooth(t,43.44,43.81),()=>{
       txt(log<.51?'L ≈ c tᵅ':'log L ≈ log c + α log t',640,66,34,ink,620,'center',true)
     })
     const begin=smooth(t,42.27,43.14)
     const b=70,e=mix(70,140,begin)
     const pt=[x(b),y(fit(b))],q=[x(e),y(fit(e))]
     alpha(begin*(1-exit),()=>{
       const tang=[q[0],pt[1]]
       segment(pt,tang,gold,3)
       segment(tang,q,gold,3)
       ring(pt,7,gold);ring(q,7,gold)
       txt('α ≈ 0.3001',388,170,35,wine,318,'center',true)
       alpha(smooth(t,42.99,43.53),()=>{
         txt('× 2',(pt[0]+q[0])/2,pt[1]+43,30,gold,186)
         txt('× 1.23',q[0]+84,(pt[1]+q[1])/2,29,gold,155)
       })
     })
     alpha(win(t,43.81,45.07,.28),()=>{
       words('只限擬合窗口','Fitting window only',638,69,27,ink,465)
       const pos=x(35+225*clamp(t-44.01))
       segment([pos,130],[pos,488],pale,2,[5,7])
     })
   })
 })
}
function small(g,params,blend=1,showTitle=true){
 const {alpha,ring,segment,curve,txt,halo,words,brace}=g
 const {start,rule,sweep}=params
 const run=study(start,rule),a=state(run,sweep)
 const center=[mix(640,345,blend),306]
 const {pos}=lattice(g,a,center,17.8,{rim:1,grid:.47})
 const x0=668,x1=1155
 const bar=(y,ratio,c,d)=>{
   const k=mix(x0,x1,ratio)
   segment([x0,y],[x1,y],d,11)
   segment([x0,y],[k,y],c,11)
   ring([k,y],9,paper);ring([k,y],7,c)
 }
 alpha(smooth(blend,.51,1),()=>{
   if(showTitle){
     words(...names[start],757,65,25,ink,241)
     words(...variants[rule],1057,65,25,blue,308)
   }
   words('異類接觸','Mixed sides',798,147,24,gold,269)
   txt(a.mixed+' / '+(a.mixed+a.same),1064,154,28,gold,207)
   bar(204,a.fraction,gold,pale+'60')
   words('圓點外圍','Circle rim',798,273,24,wine,264)
   txt(a.rimA+' / '+(a.rimA+a.rimB),1064,281,28,wine,219)
   bar(332,a.outer,wine,blue)
   const inds=run.frames.map((s,j)=>[x0+(x1-x0)*j/sweeps,508-s.index*114])
   const path=slice(inds,sweep)
   path[path.length-1]=[x0+(x1-x0)*sweep/sweeps,508-114*a.index]
   segment([x0,508],[x1,508],pale,1.9)
   curve(path,blue,3.6)
   halo(path.at(-1),18,blue);ring(path.at(-1),6.4,blue)
   txt('S = '+a.index.toFixed(3),822,402,29,blue,258)
   txt('t = '+Math.floor(sweep),1101,558,25,pale,186)
   txt('0',x0,550,23,pale,82)
 })
}
export const lab={
 chapter:4,
 title:['沿邊數出分選','Measure sorting along edges'],
 intro:['這是 16 個區塊的小型數學例子，與原研究的 64 個區塊分開計算。圓點代表 A，菱形代表 B。金色標出異類邊。改變起點、規則或輪數，觀察分選指數與外圍比例。','This 16-patch example is separate from the 64-patch study. Circles mark A, diamonds mark B and gold marks mixed edges. Change the layout, rule or sweep count. Compare sorting with the share of rim edges touching A.'],
 controls:[
   {key:'start',label:['起始圖案','Layout'],value:defaults.start,options:names.map((v,i)=>[i,...v])},
   {key:'rule',label:['規則','Rule'],value:defaults.rule,options:variants.map((v,i)=>[i,...v])},
   {key:'sweep',label:['輪數','Sweeps'],value:defaults.sweep,min:0,max:sweeps,step:1}
 ],
 readout(p){
   const a=study(p.start,p.rule).frames[p.sweep]
   const q=a.index.toFixed(3),r=(100*a.outer).toFixed(1)+'%',f=(100*a.fraction).toFixed(1)+'%'
   return ['第 '+p.sweep+' 輪，異類接觸佔 '+f+'，分選指數為 '+q+'。圓點佔外圍邊的 '+r+'。','At sweep '+p.sweep+' the mixed fraction is '+f+' and the sorting index is '+q+'. Circles account for '+r+' of the rim.']
 }
}
function starts(g,t){
 const {alpha,words,txt,ring,segment,curve,halo}=g
 const fan=smooth(t,44.65,45.52),fold=smooth(t,45.67,46.33)
 const frame0=1-fold
 for(let i=1;i<=3;i++){
   const u=smooth(t,44.67+i*.09,45.39+i*.09)
   const x=640+(i-2)*412*u*frame0
   alpha(u*frame0,()=>{
     simple(g,i,82,[x,285],{highlight:true})
     alpha(fan*smooth(t,45.28,45.48)*smooth(frame0,.66,1),()=>words(...names[i],x,516,26,ink,323))
   })
 }
 const show=smooth(t,45.72,46.49),move=smooth(t,46.28,47.91)
 alpha(show*(1-smooth(t,47.88,48.18)),()=>small(g,{...defaults,sweep:move*80},show))
 const draw=smooth(t,48.1,48.53),peel=smooth(t,48.81,49.87),exit=smooth(t,50.44,50.87)
 const X=q=>303+(q-.05)*1540
 const Y=i=>145+i*114
 const roles=[1,2,0,3]
 // Carry the marks on the mixed bar into a separate comparison of recorded starts.
 const bridge=win(t,47.73,48.63,.29)
 alpha(bridge,()=>{
   const v=smooth(t,47.88,48.51),m=seq().frames[80]
   for(let i=0;i<2;i++){
     const point=pair([668+487*m.fraction,204],[X(S.starts[i+1][0]),Y(i)],v)
     halo(point,27,colors[i+1]);ring(point,7.6,colors[i+1])
   }
 })
 alpha(draw*(1-exit),()=>{
   for(const [row,id] of roles.entries()){
     const y=Y(row),[a,b]=S.starts[id]
     const x=X(a),end=X(mix(a,b,peel))
     const col=id===1?wine:id===2?blue:gray
     const p=pair([989,204],[x,y],draw),q=pair([989,204],[end,y],draw)
     const enter=row<2?draw:smooth(t,49.57,50.36)
     alpha(enter,()=>{
       segment(p,q,col,4)
       ring(p,8.2,col,2.6)
       if(peel>.03)ring(q,8.3,col)
       alpha(draw,()=>{
         words(...names[id],146,y,23,col,208)
         const tail=row<2?x+100:x+70
         txt((a*100).toFixed(1)+'%',tail,y,24,col,132)
         alpha(peel,()=>txt((b*100).toFixed(1)+'%',end,y-43,27,col,153))
       })
     })
   }
   alpha(draw,()=>words('研究中的異類比例','Recorded mixed fraction',650,62,23,ink,453))
   alpha(smooth(t,49.84,50.26),()=>words('四個起點，不同種子','Four layouts, different seeds',643,559,23,pale,613))
 })
}
function energy(g,t){
 const {alpha,txt,segment,ring,words,brace,curve}=g
 const open=smooth(t,50.86,51.4),sum=smooth(t,51.84,52.91),exit=smooth(t,54.46,55.31)
 const rows=[['接觸','Contact'],['面積','Area'],['周長','Perimeter']]
 const origin=610,scale=.416
 const xs=[0,-624,214,511.4]
 const colors=[wine,blue,gold]
 const stencilOn=win(t,52.69,54.95,.47)
 // Reuse the endpoint marks as origins of a signed cost comparison.
 alpha(win(t,50.3,51.41,.32),()=>{
   const move=smooth(t,50.46,51.17)
   for(let i=0;i<3;i++){
     const k=[1,2,0][i]
     const start=[303+1540*(S.starts[k][1]-.05),145+114*i]
     const pt=pair(start,[610,167+125*i],move)
     segment(start,pt,colors[k===0?2:k-1]+'62',2,[4,6])
     g.halo(pt,21,colors[i]);ring(pt,7.9,colors[i])
   }
 })
 alpha(open*(1-exit),()=>{
   const l=mix(610,532,stencilOn)
   segment([l,101],[l,518],pale,2.1,[6,5])
   for(let i=0;i<3;i++){
     const a=mix(0,xs[i],sum),v=S.changes[i]
     const k=scale*mix(1,.75,stencilOn)
     const y=167+125*i
     const x0=l+k*a,x1=l+k*(a+v*smooth(t,50.87+i*.21,51.37+i*.21))
     const c=colors[i]
     words(...rows[i],148,y,24,c,201)
     segment([x0,y],[x1,y],c,7.4);ring([x1,y],7.2,c)
     txt((v>=0?'+':'−')+abs(v),mix(x0,x1,.5),y-37,26,c,178)
     if(i<2)alpha(sum,()=>segment([x1,y+8],[x1,y+116],c,2.2,[5,5]))
   }
   alpha(sum,()=>{
     const X=l+scale*mix(1,.75,stencilOn)*511.4
     brace([l,491],[X,491],ink)
     txt('ΔH = +511.4',(l+X)/2,551,30,ink,365,'center',true)
   })
   words('研究記錄的代價變化','Recorded cost changes',516,57,23,ink,494)
   alpha(stencilOn,()=>{
     const f=1-smooth(t,53.41,54.11)
     stencil(g,[999,302],91,f,smooth(t,54.09,54.82))
     txt(f>.5?'8':'4',1003,90,38,wine,153)
     const q=f>.5?['提議','Proposal']:['接觸總額','Contact total']
     words(...q,998,518,24,blue,344)
   })
 })
}
function scope(g,t){
 const {alpha,curve,segment,ring,txt,words,brace,halo}=g
 const peel=smooth(t,55,55.97)
 const fly=smooth(t,56.74,57.67)
 const leave=smooth(t,58.63,59.96)
 const rise=smooth(t,54.53,55.28)
 const lens=1-smooth(t,58.21,59.16)
 const example=state(study(0,1),ramp(t,54.79,15,55.6,29,56.81,57,57.82,71,58.31,78,59.61,80))
 const x=mix(356,640,leave),y=307
 alpha(rise,()=>lattice(g,example,[x,y+24*(1-leave)],mix(15.5,17.71,leave),{rim:1,grid:.28}))
 alpha(win(t,55.31,59.13,.39),()=>words('小型例子','Small example',356,65,23,ink,356))
 alpha(win(t,57.17,58.68,.32),()=>words('研究紀錄','Recorded scores',884,60,22,ink,320))
 alpha(rise*lens,()=>{
   const parts=[['接觸','Contact'],['面積','Area'],['周長','Perimeter']]
   for(let i=0;i<3;i++){
     const p=[881+255*peel*Number(i===2),148+131*i]
     const q=pair(p,[831,278],.55*fly)
     const c=[wine,blue,gold][i]
     alpha((i===2?1-peel:1)*(1-smooth(fly,.03,.61)),()=>{
       ring([q[0]-123,q[1]],21,c,2.5)
       txt('+',q[0]-123,q[1]-2,32,c,48)
       words(...parts[i],q[0]+32,q[1],25,c,251)
     })
   }
   alpha(win(t,55.83,57.09,.35),()=>{
     const point=[mix(649,1136,smooth(t,56,56.94)),397]
     words('外圍與局部限制','Rim and local constraints',918,425,24,pale,514)
     segment([652,490],[point[0],490],gold,3)
     ring(point.map((v,i)=>i?490:v),6,gold)
   })
   alpha(smooth(fly,.64,1),()=>{
     for(let j=0;j<2;j++){
       const [s,r]=S.comparison[j],v=202+201*j
       const f=smooth(t,56.91+.16*j,57.87+.16*j)
       const c=j?blue:wine
       const L=654+725*s*f
       segment([654,v],[L,v],c,6)
       ring([L,v],8,c)
       words(...variants[j],822,v-68,24,c,379)
       txt(s.toFixed(4),1134,v,31,c,163)
     }
     alpha(win(t,57.52,58.93,.28),()=>words('不同種子','Different seeds',923,521,23,pale,331))
   })
 })
 alpha(win(t,58.76,60.28,.34),()=>{
   words('平面格網','Planar lattice',165,262,25,ink,241)
   txt('2D',167,361,40,blue,135)
   words('小型例子','Small example',1097,316,25,ink,265)
 })
}

// The puzzle uses congruent tiles. This rearrangement is an exact static
// comparison with the checkerboard, separate from stochastic trajectories.
export const puzzleStrings=[patterns[4],patterns[1],patterns[2]]
export const puzzleCenters=[333,947]
export const puzzlePitch=90
const posFor=(id,j,pitch,cx,cy)=>[cx+pitch*(j%4-1.5),cy+pitch*((j>>2)-1.5)]
const trade=(a,b)=>{
 const same=[],other=[]
 for(let i=0;i<16;i++)if(a[i]!==b[i])(a[i]==='A'?same:other).push(i)
 const result=range(16)
 for(const i of same){
   const d=j=>abs(i%4-j%4)+abs((i>>2)-(j>>2))
   other.sort((j,k)=>d(j)-d(k))
   const j=other.shift()
   result[i]=j;result[j]=i
 }
 return result
}
const changes=[trade(patterns[4],patterns[1]),trade(patterns[1],patterns[2])]
function puzzle(g,t){
 const {alpha,segment,ring,txt,words,halo,curve,brace}=g
 const enter=smooth(t,59.58,60.34),shift=smooth(t,62,62.86)
 const split=smooth(t,62.86,63.43)
 const reverse=smooth(t,63.34,63.96)
 const pitch=mix(105,puzzlePitch,split),cy=304
 const centers=puzzleCenters.map(x=>mix(640,x,split))
 const render=(k,a,b,swap,change)=>{
   const id=swap<.5?a:b
   const cx=centers[k]
   let q
   if(swap<1)q=simple(g,a,pitch,[cx,cy],{glyph:0})
   alpha(smooth(swap,.22,.78),()=>{q=simple(g,b,pitch,[cx,cy],{glyph:0})})
   for(let i=0;i<16;i++){
     const j=change[i],p=q.marks[i][0],target=q.marks[j][0]
     const v=pair(p,target,swap)
     const off=(i===j?0:1)*sin(PI*swap)*.29
     v[1]+=(target[0]-p[0])*off;v[0]-=(target[1]-p[1])*off
     token(g,v,.172*pitch,patterns[a][i]==='A'?1:2)
   }
   const h=smooth(t,65,65.87)
   alpha(h,()=>{
     for(const [i,[p,r,id]] of q.rim.entries()){
       const u=clamp((t-65)*1.3*17-i)
       if(u)segment(p,pair(p,r,u),colors[id],6.6)
     }
     for(const m of q.rim.filter(q=>q[2]===1)){
       const [p,r]=m,s=pair(p,r,.5)
       ring(s,5.8,wine)
     }
   })
   return q
 }
 alpha(enter,()=>{
   const q=render(0,4,1,shift,changes[0])
   if(split>.001)alpha(split,()=>render(1,1,2,reverse,changes[1]))
   alpha(win(t,60.11,60.92,.28),()=>{
     txt('4 × 4',235,250,43,ink,242,'center',true)
     words('等大方塊','Equal tiles',231,354,25,wine,304)
   })
   alpha(win(t,60.99,62.21,.34),()=>{
     const u=24*smooth(t,60.96,61.91)
     const chain=q.edges.slice().sort(([p,P],[r,R])=>Number(p[0]===P[0])-Number(r[0]===R[0]))
     for(const [i,[p,r]] of chain.entries())if(i<u){
       const v=pair(p,r,clamp(u-i))
       segment(p,v,wine,6.7)
       if(u-i<1)halo(v,23,wine)
     }
     const n=min(24,Math.floor(u))
     txt(min(n,12)+' + '+max(n-12,0),218,241,36,ink,252)
     txt('= '+n,210,340,46,wine,212)
   })
   alpha(win(t,62.43,63.02,.17),()=>{
     txt('12 / 24',220,301,41,gold,263)
   })
   alpha(smooth(t,63.81,64.37),()=>{
     for(const x of centers)txt('12 / 24',x,70,31,gold)
     const h=smooth(t,64,64.79)
     for(const [p,r,m] of q.edges)if(m){
       const x=pair(p,r,h)
       if(h<.995){ring(x,5.2,wine);ring([x[0]+centers[1]-centers[0],x[1]],5.2,wine)}
     }
     segment([544,304],[736,304],gray,1.8,[5,7])
     txt('S = 0.5',640,242,39,ink,209,'center',true)
     alpha(smooth(t,64.76,65.62),()=>{
       txt('?',640,380,56,gold)
       for(const x of centers)words('圓點外圍比例','Circle rim share',x,552,24,wine,333)
     })
   })
 })
}
export function finalAnswer(c,s){puzzle(pen(c,s.lang),66)}
const offsets=[0,15,25,36,45,55,60]
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params){small(g,{...defaults,...s.params});return}
 const t=offsets[s.chapter]+s.cue+s.u
 const scene=(lo,hi,w,fun)=>{if(t>lo&&t<hi)g.alpha(win(t,lo,hi,w),()=>fun(g,t))}
 scene(-1,6.22,.54,example)
 scene(5.58,10.47,.57,contrast)
 scene(9.68,17.04,.65,proposals)
 scene(16.43,19.75,.59,unroll)
 scene(18.86,25.4,.66,measured)
 if(t>=24.66&&t<36.54)rimAndPhase(g,t)
 if(t>=35.66&&t<40.45)ribbon(g,t)
 if(t>=39.74&&t<45.28)growth(g,t)
 if(t>=44.62&&t<51.23)starts(g,t)
 if(t>=50.53&&t<55.32)energy(g,t)
 scene(54.47,60.34,.74,scope)
 if(t>=59.58)puzzle(g,t)
}
