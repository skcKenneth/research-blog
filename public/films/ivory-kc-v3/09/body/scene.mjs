import {truth,narrow,fit,response,comparison,mse,recover,localBowl,bestAt,extremes,lab} from './data-model.mjs'
export {lab}
export const nativePalette=true
const violet='#514287',ink='#231F23',bg='#FBF6E9',wine='#7A1E3A',rose='#A12B4B',gold='#875607',teal='#086C70',slate='#BDAF9F',muted='#63585B',sea='#B9DCD9'
const tau=2*Math.PI, seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sat=x=>Math.max(0,Math.min(1,x))
const ease=x=>(x=sat(x),x*x*(3-2*x))
const at=(x,a,b)=>ease((x-a)/(b-a))
const mix=(x,y,t)=>x+(y-x)*t
const lerp=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t))
const fmt=x=>String(+x.toFixed(3)).replace('-','−')

const mid=(a,b)=>lerp(a,b,.5)
const add=([x,y],dx,dy)=>[x+dx,y+dy]
function arc(a,b,s,t){return add(lerp(a,b,t),0,-4*s*t*(1-t))}
function label(c,t,x,y,s=26,col=ink,align='center',weight=600,max=1160){
  c.font=weight+' '+s+'px "Microsoft JhengHei","Segoe UI Symbol","Cambria Math",Arial,sans-serif'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(String(t),x,y,max)
}
function math(c,t,x,y,s=35,col=ink,align='center'){
  c.font='400 '+s+'px "Cambria Math","Microsoft JhengHei","Segoe UI Symbol",serif'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(String(t),x,y)
}
function fade(c,a,fn){
  if(a<=.001)return
  c.save();c.globalAlpha*=sat(a);fn();c.restore()
}
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(c,pts,col=ink,width=3,closed=false){
  if(pts.length<2)return
  c.beginPath();c.moveTo(...pts[0])
  for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
  if(closed){c.closePath();c.fillStyle=col;c.fill()}
  else{c.strokeStyle=col;c.lineWidth=width;c.stroke()}
}
function line(c,p,q,color,w=3){path(c,[p,q],color,w)}
function dash(c,p,q,color=slate,w=2){c.setLineDash([7,7]);line(c,p,q,color,w);c.setLineDash([])}
function dot(c,x,y,r,col,w=0,b=r){
  if(r<=0)return
  c.beginPath();c.ellipse(x,y,r,b,0,0,tau)
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function open(c,p,r,col){dot(c,...p,r,bg);dot(c,...p,r,col,3)}
function square(c,p,col=rose,r=9){box(c,p[0]-r,p[1]-r,2*r,2*r,col)}
function arrow(c,p,q,col,w=4){
  const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)
  if(d<.1)return
  const scale=Math.min(.48,15/d),u=scale*dx,v=scale*dy
  line(c,p,add(q,-u*.62,-v*.62),col,w)
  path(c,[q,add(q,-u-.44*v,-v+.44*u),add(q,-u+.44*v,-v-.44*u)],col,0,true)
}
function fly(c,a,b,h,t,col,r=10,sq=false){
  if(t<=0)return
  const p=arc(a,b,h,t)
  for(let j=9;j>0;j--){
    const u=t-.021*j
    if(u<0)continue
    fade(c,(1-j/10)*.55*sat((1-t)*6),()=>dot(c,...arc(a,b,h,u),r*(1-j/13),col))
  }
  if(sq)square(c,p,col,r)
  else dot(c,...p,r,col)
}
const offsets=[0,16,26,37,48,56]
function phase(q){
  const A=(a,b)=>at(q,a,b),E=(a,b,d,e)=>A(a,b)*(1-A(d,e))
  function K(...keys){
    for(let i=2;i<keys.length;i+=2)if(q<=keys[i])return mix(keys[i-1],keys[i+1],A(keys[i-2],keys[i]))
    return keys.at(-1)
  }
  return {q,A,E,K}
}
// The observation space and the parameter plane share a single synthetic
// experiment. The independent fine scan has no upper bound on V.
const first=fit(narrow),bowl=localBowl(first.rows),point=(g,s,d)=>[g.X(s),g.Y(response(s,d))]
const F=(v,n=3)=>v.toFixed(n)
const axisColor='#786C67'

const mixParam=(a,b,t)=>({v:mix(a.v,b.v,t),k:mix(a.k,b.k,t)})
function clip(c,x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function ring(c,p,r=12){dot(c,...p,r,bg,7);dot(c,...p,r,teal,4)}
function cross(c,p,r=9){
  for(const [col,w] of [[bg,8],[gold,4]])for(const s of [-1,1])line(c,add(p,-r,-r*s),add(p,r,r*s),col,w)
}
function tip(c,p,col,r=7){
  dot(c,...p,r*2.45,col+'24');dot(c,...p,r+2,bg);dot(c,...p,r,col)
}
function rib(c,points,col,w=4,broken=false){
  if(broken)c.setLineDash([12,8])
  path(c,points,col,w)
  if(broken)c.setLineDash([])
}
function trajectory(c,fn,t,col=violet,w=5,broken=false,n=115){
  if(t<=0)return
  const a=seq(n+1,i=>fn(t*i/n))
  rib(c,a,col,w,broken)
  if(t<1)tip(c,a.at(-1),col,7)
  return a.at(-1)
}
function tint(c,f,h,t,col,n=92){
  const a=seq(n+1,i=>f(t*i/n)),b=seq(n+1,i=>h(t*(1-i/n)))
  path(c,[...a,...b],col,0,true)
}
function trace(c,g,d,t=1,col=violet,broken=false,w=5){
  g.clip(()=>trajectory(c,z=>point(g,g.max*z,d),t,col,w,broken))
}
function plane(c,{left=113,right=750,top=99,base=505,max=.14,high=.42,floor=0,xname='S',yname='y',compact=false}={}){
  const X=s=>mix(left,right,s/max),Y=y=>mix(base,top,(y-floor)/(high-floor))
  const bound=fn=>clip(c,left-1,top,right-left+2,base-top+1,fn)
  const side=yname==='S / y'?16:0
  path(c,[[left,top-7],[left,base],[right+6,base]],axisColor,2.3)
  math(c,xname,right+30,base,30)
  math(c,yname,left+side,top-34,30)
  for(const j of [0,.5,1]){
    const x=X(max*j),y=Y(mix(floor,high,j))
    line(c,[x,base],[x,base+6],axisColor,2)
    math(c,fmt(max*j),x,base+26,23,muted)
    if(!j&&floor===0)continue
    line(c,[left-6,y],[left,y],axisColor,2)
    math(c,fmt(mix(floor,high,j)),left-12,y,compact?21:23,muted,'right')
  }
  return {left,right,top,base,max,high,floor,X,Y,clip:bound}
}
function windowBand(c,g,d,t=1){
  fade(c,t,()=>{
    const a=g.X(.02),b=g.X(Math.min(d.range,g.max))
    box(c,a,g.top,b-a,g.base-g.top,'#A12B4B12')
    for(const x of [a,b])dash(c,[x,g.top],[x,g.base],'#7A1E3A70',1.5)
  })
}
function dots(c,g,d,t=1){
  for(const [j,[x,y]] of d.rows.entries()){
    if(x>g.max||y>g.high||y<g.floor)continue
    const u=at(t*d.rows.length,j,j+1),r=(j===d.samples?9:6.9)*u
    if(!r)continue
    dot(c,g.X(x),g.Y(y),r+1.8,bg)
    dot(c,g.X(x),g.Y(y),r,j===d.samples?gold:ink)
  }
}
function ruler(c,g,x,a,b,alpha=1,text=true){
  const A=point(g,x,a),B=point(g,x,b),X=A[0]
  fade(c,alpha,()=>{
    dash(c,[X,g.top],[X,g.base],gold)
    line(c,A,B,gold,6)
    tip(c,A,violet);tip(c,B,rose)
    if(text){
      const dir=x/g.max>.55?-1:1,align=dir<0?'right':'left'
      math(c,F(response(x,a)),X+dir*26,Math.min(A[1]+41,g.base-20),31,violet,align)
      math(c,F(response(x,b)),X+dir*26,Math.max(B[1]-40,g.top+8),31,rose,align)
    }
  })
}
function residual(c,g,d,t=1,fold=0){
  for(const [i,[s,y]] of first.rows.entries()){
    const p=[g.X(s),g.Y(y)],end=point(g,s,d),u=at(t*12,i,i+1)
    const r=Math.abs(end[1]-p[1])
    if(!u)continue
    line(c,p,lerp(p,end,u),gold,4)
    const side=r*u*mix(1,.23,fold),z=arc(mid(p,end),[213+37*i,576],-42,fold)
    if(fold>=0)box(c,z[0]-side/2,z[1]-side/2,side,side,'#BA810AA6')
  }
}
// The grey-to-burgundy scale adapts to each grid. The gold contour is
// evaluated on the actual unsmoothed threshold, independent of the tone.
const heat=seq(121,i=>{
  const t=i/120
  return '#'+[mix(244,107,t),mix(231,21,t),mix(214,53,t)].map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')
})
function shadeCell(a,d){return heat[Math.round(120*Math.exp(-4*a.loss/Math.max(.00001,d.scale)))]}
function coords(left=798,top=107,w=396){
  const z=w/30,X=v=>left+z*(.5+29*(v-.55)/1.25),Y=k=>top+z*(.5+29*(1-k)/.95)
  return {X,Y,P:d=>[X(d.v),Y(d.k)],z,w,left,top,base:top+w,right:left+w}
}
function map(c,d,{m=coords(),build=1,truthMark=0,fitMark=0,contour=0,focus,selection=null,mask=0,visible=1,labels=1}={}){
  const {X,Y,P,left,top,w,right,base,z}=m
  fade(c,visible,()=>{
    for(const a of d.cells){
      const t=at(56*build-(a.c+29-a.r)*.88,0,4)
      if(t<=0)continue
      const x=left+a.c*z,y=top+a.r*z
      const b=.5*z*(1-t)
      box(c,x+b,y+b,t*z+.37,t*z+.37,shadeCell(a,d))
    }
    fade(c,labels,()=>{
      math(c,'V',right+26,base,28)
    math(c,'K',left,top-33,29)
    for(const v of [.55,1.2,1.8])math(c,fmt(v),X(v),base+27,23,muted)
    for(const k of [.05,.5,1])math(c,fmt(k),left-12,Y(k),23,muted,'right')
    })
    if(contour>0){
      const ok=(r,j)=>r>=0&&r<30&&j>=0&&j<30&&d.cells[r*30+j].loss<=d.limit
      fade(c,contour,()=>{
        c.beginPath()
        for(const {r,c:j} of d.near){
          const x=left+j*z,y=top+r*z
          for(const [u,v] of [[-1,0],[1,0],[0,1],[0,-1]])if(!ok(r+u,j+v)){
            c.moveTo(x+(v===1?z:0),y+(u===1?z:0))
            c.lineTo(x+(v===-1?0:z),y+(u===-1?0:z))
          }
        }
        c.strokeStyle=bg;c.lineWidth=5;c.stroke()
        c.strokeStyle=gold;c.lineWidth=2.7;c.stroke()
      })
    }
    if(selection!==null){
      const y=Y(selection)
      box(c,left,y-z/2,w,z,'#74DBCC74')
      line(c,[left,y],[right,y],teal,2)
    }
    if(mask){
      const y=top+mask*z
      box(c,left,top,w,y-top,bg+'EE')
      dash(c,[left,y],[right,y],gold,3)
    }
    fade(c,truthMark,()=>ring(c,P(truth),16))
    fade(c,fitMark,()=>cross(c,P(d.best),9))
    if(focus)tip(c,P(focus),gold,7)
  })
  return m
}

// Follow the same two near fits through a continuous change of scale.
// The width and the ruler position have independent meanings.
const half={v:.8,k:.25},twice={v:1.6,k:.5}
function opener(c,{q,A,E,K}){
  const {rows,a,b,best}=first
  const z=A(3.25,4.34),shift=A(5.71,6.18),double=A(8,8.88),magnify=A(8.95,9.95)

  const xmax=K(0,.14,3.25,.14,4.34,2.1,5.71,2.1,6.18,3,8.95,3,9.95,.03,11.31,.03,12.42,.14)
  const ymax=q<4.34?.42+1.2*(1-(1-z)**3):q>8.95&&q<9.95?Math.max(1.1*response(xmax,twice),mix(1.95,.1,magnify)):K(5.71,1.62,6.18,1.95,8.95,1.95,9.95,.1,11.31,.1,12.42,.42)
  const right=K(0,1152,4.48,1152,5.53,748,11.4,748,12.4,664)
  const g=plane(c,{right,max:xmax,high:ymax})
  if(q<6.2){
    const x=K(1.8,.075,2.65,.1,3.25,.1,4.34,2)
    const pre=mixParam(a,half,shift),post=mixParam(b,half,shift)
    windowBand(c,g,first,A(.25,.94)*(1-shift))
    const fill=E(2.03,2.55,5.4,5.93)
    fade(c,fill,()=>tint(c,u=>point(g,x*u,pre),u=>point(g,x*u,post),1,'#AD274330'))
    trace(c,g,pre,A(.82,1.48))
    fade(c,1-shift,()=>{
      trace(c,g,post,A(1.29,1.98),rose,true)
      dots(c,g,first,.1+.9*A(0,.84))
    })
    fade(c,E(.4,.78,1.58,2.13),()=>{
      const p=[g.X(.131),g.Y(.36)]
      open(c,p,16,gold);math(c,'?',...add(p,0,-45),44,gold)
    })
    ruler(c,g,x,a,b,E(1.98,2.46,4.81,5.02))
    fade(c,E(2.16,2.48,4.82,5.11),()=>math(c,'S = '+F(x,2),630,572,33,gold))
    fade(c,E(2.77,3.05,3.17,3.34),()=>{
      const start=[1034,96]
      arrow(c,start,add(start,142*A(2.86,3.22),0),wine,4)
    })
    fade(c,E(4.2,4.51,4.8,5.13),()=>{
      const y=(g.Y(response(2,a))+g.Y(response(2,b)))/2
      math(c,'× '+F(response(2,b)/response(2,a),2),g.X(2)-89,y,41,wine)
    })
    for(const [i,d] of [a,b].entries()){
      const col=i?rose:violet,t=A(4.86+i*.13,5.43+i*.14)
      const dest=[967,342-i*119]
      const from=point(g,2,d)
      if(t>0&&t<1)fly(c,from,dest,55,t,col)
      fade(c,t*(1-A(5.65,6.01)),()=>math(c,'( '+F(d.v)+' , '+F(d.k)+' )',1025,dest[1],33,col))
    }
  }
  fade(c,E(5.04,5.38,9.61,9.96),()=>{
    math(c,'y =',892,115,42,ink)
    math(c,'V S',1020,82,38,violet)
    line(c,[945,115],[1095,115],ink,3)
    math(c,'K + S',1020,152,38,rose)
  })
  if(q<5.87)return
  const scale=K(10.64,1,11.14,.57,11.43,.8)
  const d={v:.8*(1+double)*scale,k:.25*(1+double)*scale}
  if(q>=6.18)fade(c,1-A(11.44,12.12),()=>trace(c,g,half))
  fade(c,A(7.94,8.24)*(1-A(11.43,11.89)),()=>trace(c,g,d,1,rose,true))
  fade(c,E(6.03,6.42,8.84,9.04),()=>{
    const V=g.Y(d.v),Y=g.Y(d.v/2),X=g.X(d.k),p=[X,Y]
    const end=mix(g.left,g.right,A(6,6.77))
    dash(c,[g.left,V],[end,V],gold,3)
    fade(c,A(6.38,6.86),()=>math(c,'V = '+F(d.v,2),1000,271,38,rose))
    if(q>6.72){
      const a=[g.left,V],b=[g.left,Y],k=A(6.86,7.24),h=A(7.24,7.56),j=A(7.55,7.91)
      line(c,a,lerp(a,b,k),gold,6)
      line(c,b,lerp(b,p,h),gold,5)
      line(c,p,lerp(p,[X,g.base],j),gold,5)
      if(k<1)tip(c,lerp(a,b,k),gold)
      else if(h<1)tip(c,lerp(b,p,h),gold)
      else tip(c,p,gold)
      fade(c,h,()=>math(c,'y(K) = V / 2',1000,366,36,gold))
      fade(c,j,()=>math(c,'K = '+F(d.k,3),1000,462,38,violet))
      fade(c,double,()=>{
        const v=g.Y(.8),k=g.X(.25)
        dash(c,[k,g.base],[k,g.Y(.4)],violet)
        dash(c,[g.left,v],[g.right,v],violet)
        open(c,[k,g.Y(.4)],7,violet)
      })
    }
  })
  fade(c,E(8.96,9.58,11.45,11.7),()=>{
    const x=Math.min(.03,g.max),y=3.2*x
    g.clip(()=>trajectory(c,t=>[g.X(x*t),g.Y(y*t)],A(9.08,9.85),gold,3,true))
    const u=K(9,.004,9.93,.025,10.72,.003,11.42,.02)
    const p=[g.X(u),g.Y(3.2*u)]
    dash(c,[p[0],g.base],p,gold)
    tip(c,p,gold)
    for(const m of [half,d]){
      const v=point(g,u,m)
      line(c,p,v,gold,3)
      dot(c,...v,5,m===half?violet:rose)
    }
    fade(c,1-A(9.86,10.18),()=>math(c,'0.8 / 0.25 = 1.6 / 0.5',987,314,32,gold))
    fade(c,A(9.99,10.31),()=>{
      const L=862,base=192,W=522
      line(c,[L,base],[L+d.k*W,base],violet,11)
      line(c,[L+d.k*W,base],[L+(d.k+u)*W,base],rose,11)
      math(c,'K',L+d.k*W/2,base-43,30,violet)
      math(c,'S',L+(d.k+u)*W+16,base-43,30,rose)
      math(c,'S ≪ K',994,274,35)
      math(c,'y ≈ (V / K) S',994,349,37,gold)
    })
    fade(c,A(10.39,10.95),()=>math(c,F(d.v,3)+' / '+F(d.k,3)+' = 3.2',988,460,32,teal))
  })
  if(q<11.45)return
  const q0=mixParam(a,b,A(13.91,14.54))
  q0.k+=.328*Math.sin(Math.PI*A(14.52,15.04))
  const e=mixParam(q0,best,A(15,15.59))
  const m=coords()
  fade(c,A(11.5,12.06),()=>{
    const build=A(12.02,12.97),squares=A(13.35,13.93)
    windowBand(c,g,first)
    trace(c,g,e)
    residual(c,g,e,A(12.95,13.52),squares)
    dots(c,g,first)
    map(c,first,{build,fitMark:A(15.29,15.72),focus:q<15.5?e:null,visible:A(11.85,12.14)})
    fade(c,A(12.8,13.14),()=>{
      math(c,'MSE = '+F(mse(e,rows),5),998,56,32,gold)
      fade(c,squares,()=>{
        math(c,'MSE = Σ',129,576,27)
        math(c,'/ 12',694,576,28)
      })
    })
    fade(c,E(11.72,12.08,15.41,15.98),()=>{
      math(c,'(V, K) = ('+F(e.v)+', '+F(e.k)+')',418,57,30,violet)
    })
    fade(c,E(11.85,12.1,12.75,13.08),()=>{
      const p=m.P(e),x=mix(m.left,p[0],A(12,12.4)),y=mix(m.base,p[1],A(12.38,12.83))
      arrow(c,[m.left,m.base],[x,m.base],ink,3)
      arrow(c,[x,m.base],[x,y],wine,3)
    })
    const moving=A(13.94,14.47)
    fade(c,E(13.96,14.2,15.57,15.94),()=>{
      const p=m.P(a),r=m.P(b)
      line(c,p,lerp(p,r,moving),bg,3)
      if(q>=14.52)line(c,r,m.P(e),gold,4)
    })
  })
}

// In perfect observations the two dots move vertically along S=.06 and
// S=.12. S/y is constructed on screen, then both points generate the line.
const s1=.06,s2=.12,y1=response(s1),ideal2=response(s2)
function identity(c,{q,A,E,K}){
  const pull=E(16.34,17.36,25.05,25.91)
  const g=plane(c,{right:664+52*pull,max:mix(.14,.19,pull),high:mix(.42,.56,pull),yname:q<18.15||q>25.85?'y':q<18.86||q>24.96?'':'S / y'})
  const restore=A(24.95,25.85)
  const change=A(18.15,18.86)*(1-restore),exact=q<23||q>25
  const err=exact?0:.009*Math.sin((q-23)*tau)
  const y2=ideal2+err,{m,b,v,k}=recover(s1,y1,s2,y2)
  // The vertical axis represents y before transformation and S/y after.
  const ordinates=[[s1,y1],[s2,y2]].map(([x,y])=>[g.X(x),g.Y(mix(y,x/y,change))])
  const [P,Q]=ordinates
  const enter=1-A(16.12,16.97),back=A(25.21,25.97)
  const surf=enter+back
  if(surf>0)fade(c,surf,()=>{
    windowBand(c,g,first)
    dots(c,g,first)
    map(c,first,{fitMark:1})
    trace(c,g,first.best)
    residual(c,g,first.best,1,enter>0?1:-1)
    fade(c,1-A(16.02,16.34),()=>{
      math(c,'MSE = '+F(first.best.loss,5),998,56,32,gold)
      math(c,'MSE = Σ',129,576,27)
      math(c,'/ 12',694,576,28)
    })
    fade(c,E(16.07,16.5,16.65,16.93),()=>math(c,'?',1005,285,67,bg))
  })
  fade(c,E(16.48,16.98,25.01,25.71),()=>{
    fade(c,1-change,()=>trace(c,g,truth,A(16.62,17.61),teal))
    for(const [j,p] of ordinates.entries()){
      const s=j?s2:s1,color=j?rose:teal
      const t=A(17.49+j*.23,17.78+j*.21)
      if(t>0){
        dash(c,[p[0],g.base],lerp([p[0],g.base],p,t),color)
        tip(c,lerp([p[0],g.base],p,t),color,9)
        math(c,fmt(s),p[0],g.base+26,23,color)
      }
      if(change>0&&change<1)line(c,[p[0],g.Y(response(s))],p,color,4)
    }
    fade(c,E(16.88,17.31,18.1,18.28),()=>{
      math(c,'V > 0       K > 0',986,167,37)
      math(c,'y = V S / (K + S)',986,271,39,wine)
      math(c,'(V, K) = (1.2, 0.35)',986,404,34,teal)
    })
    fade(c,E(18.29,18.69,19.88,20.23),()=>{
      math(c,'S / y',843,269,37)
      const t=A(18.93,19.39),cancel=A(19.4,19.76)
      fade(c,t,()=>{
        math(c,'=',908,269,39)
        math(c,'S',983,221,38,wine)
        math(c,'(K + S)',1075,221,38)
        line(c,[945,269],[1160,269],ink,3)
        math(c,'V',1027,320,38)
        math(c,'S',1074,320,38,wine)
        for(const p of [[983,221],[1074,320]])line(c,add(p,-15,19),add(p,-15+cancel*30,19-cancel*38),gold,4)
      })
      fade(c,cancel,()=>math(c,'= (K + S) / V',1021,427,38,teal))
    })
    fade(c,A(18.83,19.11),()=>{
      const openT=A(19.86,20.59)*(1-A(24.82,25.1))
      if(!exact)g.clip(()=>trajectory(c,h=>[g.X(h*g.max),g.Y((h*g.max+truth.k)/truth.v)],1,slate,3,true))
      const x0=mix(s1,0,openT),x1=mix(s2,g.max,openT)
      const p=[g.X(x0),g.Y(x0*m+b)],r=[g.X(x1),g.Y(x1*m+b)]
      if(q>=19.85)g.clip(()=>line(c,p,r,violet,5))
      fade(c,openT,()=>{
        const ortho=[Q[0],P[1]]
        line(c,P,ortho,gold,4);line(c,ortho,Q,gold,4)
        math(c,'ΔS',mid(P,Q)[0],P[1]+38,28,gold)
        tip(c,[g.left,g.Y(b)],gold)
        math(c,'b',g.left+26,g.Y(b)+32,34,gold)
      })
      tip(c,P,teal,9);tip(c,Q,rose,9)
      fade(c,E(20.23,20.81,24.89,25.15),()=>{
        math(c,'S / y = m S + b',994,115,38)
        math(c,'m = '+F(m),991,199,34,violet)
        math(c,'b = '+F(b),991,265,34,gold)
        const inverse=A(20.97,21.45),second=A(21.36,21.87)
        fade(c,inverse,()=>math(c,'V = 1 / m = '+F(v),991,364,34,teal))
        fade(c,second,()=>math(c,'K = b / m = '+F(k),991,437,34,rose))
        const u=A(21.9,22.8)
        fade(c,E(21.81,22.21,22.79,23),()=>{
          line(c,[817,484],[817+351*u,484],wine,3)
          math(c,'(1.2, 0.35)',995,533,36,wine)
        })
        if(!exact){
          const y=g.Y(s2/ideal2)
          line(c,[Q[0],y],Q,rose,6)
          open(c,[Q[0],y],5,rose)
          math(c,'Δy = '+(err>=0?'+':'')+F(err,4),991,539,32,rose)
          const gap=s2/y2-s2/ideal2
          fade(c,A(23.93,24.38),()=>{
            const origin=[g.X(s2),425]
            dash(c,[Q[0],Q[1]+13],origin,rose)
            line(c,add(origin,-126,0),add(origin,126,0),slate,2)
            arrow(c,origin,add(origin,gap*9400,0),rose,6)
            math(c,'Δ(S/y) = '+F(gap,4),377,572,29,rose)
          })
        }
      })
    })
  })
}
// Move uphill across a row and then along the observed low-error valley.
// Both the residual squares and the map tracer use exactly the same pair.
function ground(c,{q,A,E,K}){
  const {best,a,b}=first,p=bowl.p
  const along=K(26,0,26.37,0,26.87,.25,27.18,0)
  const d=mixParam(mixParam(best,a,A(27.12,27.49)),b,A(27.49,27.92))
  const e=mixParam({v:d.v,k:d.k+along},p,A(27.89,28.27))
  const m=coords(),turn=A(27.76,28.05)
  fade(c,1-turn,()=>{
    const g=plane(c,{right:664})
    windowBand(c,g,first)
    trace(c,g,e)
    g.clip(()=>residual(c,g,e,1,-1))
    dots(c,g,first)
    math(c,'MSE = '+F(mse(e,first.rows),5),398,57,32,wine)
  })
  fade(c,1-A(28.01,28.44),()=>{
    map(c,first,{fitMark:1,focus:e})
    const p=m.P(best),t=m.P(e)
    dash(c,p,t,bg,3);tip(c,t,gold)
    fade(c,E(26,26.64,26.8,27.17),()=>line(c,p,t,gold,4))
    if(q>27.24)line(c,m.P(a),t,bg,3)
  })
}

// Complete the square in the true local Hessian. For dK along the valley
// and u transverse to it, ΔMSE ≈ curvature*dK² + alpha*u².
// Display its vertical section alongside the exact continuous refit.
const alpha=first.rows.reduce((v,[s])=>v+(s/(s+bowl.p.k))**2,0)/first.rows.length

function curvature(c,{q,A,E,K}){
  const radius=K(27.78,.01,28.43,.16,28.97,.24,29.83,1)
  const low=mix(bowl.p.k,.1,radius),high=mix(bowl.p.k,1,radius)
  const k=K(27.9,bowl.p.k,28.23,bowl.p.k,28.9,.52,29.87,1)
  const contact=Math.min(k,high)
  const X=k=>134+533*(k-.1)/.9,Y=y=>489-385*(1000*y-.2)/.44
  const B=k=>[X(k),Y(bowl.predict(k))],P=k=>[X(k),Y(bestAt(k,first.rows).loss)]
  const p=bowl.p
  const emerge=A(27.94,28.41)
  if(emerge>0&&emerge<1)fly(c,H.P(p),P(p.k),119,emerge,gold,9)
  fade(c,E(28.06,28.47,30.01,30.29),()=>{
    path(c,[[134,94],[134,489],[679,489]],axisColor,2)
    for(const a of [.1,.4,.7,1])math(c,fmt(a),X(a),518,22,muted)
    for(const a of [.2,.4,.6])math(c,fmt(a),118,Y(a/1000),22,muted,'right')
    math(c,'10³ MSE',157,57,31)
    math(c,'K',702,489,29)
    const points=seq(131,j=>mix(low,high,j/130))
    tint(c,t=>P(mix(low,high,t)),t=>B(mix(low,high,t)),1,'#A12B4B42',97)
    rib(c,points.map(B),gold,4,true)
    rib(c,points.map(P),violet,5)
    line(c,B(contact),P(contact),wine,5)
    tip(c,P(contact),violet);tip(c,B(contact),gold,5)
    const d=bestAt(contact,first.rows)
    math(c,'V = '+F(d.v),486,75,31,violet)
    math(c,'K = '+F(contact),486,126,31,teal)
    label(c,'連續重擬合    Continuous refit',380,574,24,violet)
  })
  const show=E(28.38,28.76,29.8,30.04)
  fade(c,show,()=>{
    // Rotate the local coordinate system so the coloured section is
    // the profile quadratic. The wireframe has exact quadratic heights.
    const t=A(28.09,28.95)
    const to=(h,u)=>[979+645*h+1790*u,422-332*h+1210*u-2390000*(bowl.curvature*h*h+alpha*u*u)]
    function slice(r,v){
      const h=.3*r*Math.cos(tau*v),u=.3*r*Math.sqrt(bowl.curvature/alpha)*Math.sin(tau*v)
      return to(h,u)
    }
    for(let i=1;i<=10;i++){
      const ring=seq(71,j=>slice(i*.1*t,j/70))
      path(c,ring,'#D697AA17',0,true);path(c,ring,'#A12B4B85',1.4)
    }
    for(let i=0;i<20;i++){
      const line=seq(33,j=>slice(t*j/32,i/20))
      path(c,line,'#7A1E3A91',1.6)
    }
    path(c,seq(65,j=>to(.3*t*(j/32-1),0)),gold,4)
    if(contact-p.k<=.3*t)tip(c,to(contact-p.k,0),gold)
    fade(c,A(28.6,29.05),()=>{
      label(c,'局部二次近似    Local quadratic',978,83,24,gold)
      math(c,'K = '+F(p.k)+' + ΔK',986,537,29)
    })
  })
}
const gridLoss=first.profiles
const H=coords(),GX=v=>137+515*(v-.55)/1.25,GY=e=>505-381*e/18
function rowSearch(c,{q,A,E,K}){
  const row=gridLoss[11],sel=K(30,11,31.99,11,32.09,0,32.95,29,33.95,0,34.97,29,36.02,29,36.91,12)
  const i=Math.round(sel),value=gridLoss[i],scan=A(30.86,31.74)
  const moving=first.cells[row.min.r*30+Math.round(29*scan)],current=q<30.95||q>=31.8?value.min:moving
  const short=K(36,29,36.91,12),stop=short<29
  const shift=A(31.96,32.29),fixed=E(33,33.9,34.76,35.17)
  const cutoff=A(34.97,35.65)
  const shown=q<32?0:q<33?i:Math.floor(short)
  const m=map(c,first,{focus:current,selection:current.k,mask:29-short})
  const y=H.Y(current.k)
  const link=A(29.91,30.51)
  if(link>0&&link<1)fly(c,[H.left+H.w/2,408],m.P(current),79,link,gold,10)
  fade(c,A(30.1,30.41),()=>{
    math(c,'K = '+F(current.k),1003,56,31,teal)
    math(c,'10³ MSE = '+F(1000*current.loss),1004,573,28,wine)
  })
  fade(c,E(30.26,30.72,31.7,31.97),()=>{
    path(c,[[137,105],[137,505],[663,505]],axisColor,2)
    math(c,'10³ MSE',160,59,30)
    math(c,'V',686,505,29)
    for(const t of [.55,.8,1.2,1.6,1.8])math(c,fmt(t),GX(t),534,22,muted)
    for(const t of [0,4,8,12,16])math(c,t,117,GY(t),22,muted,'right')
    const pts=seq(30,j=>first.cells[row.min.r*30+j])
    const W=d=>[GX(d.v),GY(d.loss*1000)]
    dash(c,m.P(current),W(current),teal,1.6)
    clip(c,136,99,518,407,()=>{
      path(c,pts.map(W),slate,2)
      path(c,pts.slice(0,1+Math.floor(29*scan)).map(W),violet,5)
      for(const d of pts)dot(c,...W(d),4.5,d.c<=29*scan?violet:muted)
      const u=W(current)
      line(c,u,[u[0],505],gold,3);tip(c,u,gold)
    })
    math(c,'V = '+F(current.v),393,576,32,violet)
  })
  const L=135,R=658,x=d=>L+(R-L)*Math.min(1,d.loss*1000/2.65),P=d=>[x(d),H.Y(d.k)]
  const gather=A(31.76,32.21)
  if(gather>0&&gather<1)fly(c,[GX(row.min.v),GY(row.min.loss*1000)],P(row.min),147,gather,violet,9)
  fade(c,shift,()=>{
    path(c,[[L,H.top],[L,H.base],[R,H.base]],axisColor,2)
    math(c,'K',L,66,30)
    math(c,'10³ MSE',568,575,29)
    for(const k of [.05,.5,1])math(c,fmt(k),L-16,H.Y(k),22,muted,'right')
    for(const t of [0,.5,1,1.5,2,2.5])math(c,fmt(t),x({loss:t*.001}),H.base+27,22,muted)
    function section(type,col,n){
      const samples=gridLoss.slice(0,n+1).map(r=>r[type])
      const coords=samples.map(d=>[L+(R-L)*d.loss*1000/2.65,H.Y(d.k)])
      clip(c,L-6,H.top,R-L+9,H.w,()=>{
        rib(c,coords,col,4,type==='fixed')
        for(const p of coords)dot(c,...p,4.1,col)
      })
      const d=samples.at(-1)
      if(x(d)>=R)arrow(c,[R-24,H.Y(d.k)],[R,H.Y(d.k)],col,4)
    }
    section('min',violet,shown)
    if(fixed>0){
      fade(c,fixed,()=>{
        section('fixed',rose,Math.floor(29*A(33,33.86)))
        dash(c,[m.X(first.best.v),m.top],[m.X(first.best.v),m.base],rose,4)
        const other=P(value.fixed)
        line(c,P(current),other,rose,4)
        tip(c,other,rose)
        cross(c,m.P(value.fixed))
      })
    }
    dash(c,P(current),[716,y],teal)
    tip(c,P(current),violet)
    fade(c,1-A(34.81,35.17),()=>{
      label(c,'重選 V   Refit V',296,61,24,violet)
      fade(c,fixed,()=>label(c,'鎖定 V   Hold V',560,61,24,rose))
    })
    fade(c,cutoff,()=>{
      const px=x({loss:first.limit})
      dash(c,[px,m.base],[px,m.base-m.w*cutoff],gold,3)
      label(c,'示例界線   Demo cutoff',px,60,24,gold)
      if(stop){
        const t=(29-short)*m.z
        box(c,L,H.top,R-L,t,bg+'DD')
        dash(c,[L,H.top+t],[R,H.top+t],gold,3)
        fade(c,A(36.24,36.74),()=>{
          label(c,'未檢查   Untested',421,187,27,muted)
          label(c,'未檢查   Untested',1005,187,27,muted)
          arrow(c,P(current),add(P(current),0,-72*A(36.53,36.94)),violet,4)
        })
      }
    })
  })
}

// Moving the thirteenth observation reuses its residual; A and B stay
// fixed at the pair selected before adding it. The lab shares these functions.
function fitGraph(c,p,opts={}){
  const {markers=1,contour=1,count=1,rulerOpacity=1,zoom=0,more=0,showMap=1,
    signal=0,hidePlot=0,timing=null,noiseLabel=0}=opts
  const {initial,state,a,b,s,ya,yb}=comparison(p)
  const wide=Math.max(.24,state.range*1.12,s*1.12,state.extra*1.05)
  const max=Math.min(2.1,wide),low=state.rows.some(([,v])=>v<0)?-.12:0
  const top=Math.max(.47,response(max,a)*1.12,response(max,b)*1.12,...state.rows.map(([,v])=>1.14*v))
  const m=coords()
  fade(c,showMap,()=>{
    map(c,state,{truthMark:markers,fitMark:markers,contour})
    fade(c,count,()=>{
      const txt=state.extra?initial.near.length+' → '+state.near.length+' / 900':state.near.length+' / 900'
      math(c,txt,1011,58,34,gold)
      math(c,'MSE ≤ '+F(state.limit,5),983,575,30)
    })
    if(timing){
      const {q,A,E}=timing
      fade(c,E(37.84,38.18,38.74,39.08),()=>{
        ring(c,[875,58],13);label(c,'真值  Truth',960,58,23,teal)
        cross(c,[1054,58],8);label(c,'最優  Fit',1125,58,23,gold)
        for(const [i,d] of [truth,state.best].entries()){
          const u=A(38.07+.33*i,38.52+.33*i)
          fade(c,u*(1-u)*3.8,()=>dot(c,...m.P(d),16+u*34,i?gold:teal,4))
        }
      })
    }
  })
  fade(c,1-hidePlot,()=>{
    const g=plane(c,{right:mix(665,1125,zoom),max:mix(max,2.1,zoom),high:mix(top,1.65,zoom),floor:low,compact:true})
    windowBand(c,g,state)
    fade(c,.75,()=>tint(c,u=>point(g,s*u,a),u=>point(g,s*u,b),1,'#A12B4B20'))
    trace(c,g,a)
    trace(c,g,b,1,rose,true)
    dots(c,g,state.extra>0?initial:state)
    ruler(c,g,s,a,b,rulerOpacity,false)
    if(state.extra>0){
      const [x,y]=state.rows.at(-1)
      const pos=[g.X(x),g.Y(y)]
      fade(c,1-at(zoom,.45,.97),()=>{ring(c,pos,18);tip(c,pos,gold,8)})
      if(more)dot(c,...pos,20+56*(1-more),gold,3)
    }
    fade(c,1-zoom,()=>{

      fade(c,rulerOpacity*(timing?1-timing.E(46.78,46.93,48.1,48.26):1),()=>{
        math(c,'S = '+F(s,2),232,55,29,gold)
        line(c,[344,55],[383,55],violet,5)
        math(c,F(ya),449,55,31,violet)
        dash(c,[521,55],[566,55],rose,5)
        math(c,F(yb),625,55,31,rose)
      })
      fade(c,signal,()=>{
        trace(c,g,truth,signal,teal,false,3)
        math(c,'y = 1.2 S / (0.35 + S)',418,56,33,teal)
      })
      const n=state.samples+(state.extra>0?' + 1':'')
      math(c,'N = '+n,173,574,28,ink)
      math(c,'S ≤ '+F(state.range,2),365,574,29,rose)
      if(noiseLabel)math(c,'η = '+F(state.noise),575,574,30,teal)
      else if(state.extra>0)math(c,'S'+String(state.samples+1).replace(/[0-9]/g,d=>'₀₁₂₃₄₅₆₇₈₉'[+d])+' = '+F(state.extra,2),582,574,30,gold)
      else math(c,'Δy = '+F(Math.abs(ya-yb)),584,574,29,gold)
    })
  })
}
function design(c,v){
  const {q,A,E,K}=v
  const range=K(39.98,.45,40.94,.12)
  const samples=q<43?12+Math.round(18*A(42.01,42.69)):12
  const extra=q<43.64?0:K(44.96,.1,45.93,2)
  const probe=extra||K(37,.1,37.93,.45,38.89,.1,39.75,.34,40.9,.1,41.7,.1,42,.11,43.34,.1)
  const zoom=A(48.06,48.97)
  fitGraph(c,{range,samples,extra,probe},{
    markers:A(37.79,38.28),contour:A(38.89,39.65),count:A(39.3,39.91),zoom,showMap:1-A(47.84,48.15),
    rulerOpacity:1-E(38.18,38.75,38.95,39.6),signal:E(46.91,47.42,47.66,48.16),
    more:E(43.64,43.85,43.91,44.26),timing:v
  })
  if(q>=43.98&&q<45.42){
    // Which cells actually cross the threshold after the thirteenth point?
    const m=coords(),d=fit({...narrow,extra}),t=E(43.98,44.36,44.85,45.35)
    fade(c,t,()=>{
      for(const a of d.cells){
        const was=first.cells[a.r*30+a.c].loss<=first.limit,now=a.loss<=d.limit
        if(was===now)continue
        const p=m.P(a)
        if(now)dot(c,...p,4.7,sea)
        else line(c,add(p,-4,0),add(p,4,0),wine,3)
      }
    })
  }
  if(q>=41&&q<42){
    // Sweep exactly the cells counted by the rectangular-grid rule.
    const m=coords(),t=A(41,41.94)
    for(const d of first.near){
      const h=sat(1-Math.abs((1-d.r/29)-t)*6)
      fade(c,h,()=>dot(c,...m.P(d),4,bg))
    }
  }
  if(q>=46&&q<47){
    const m=coords(),t=A(46,46.95)
    const final=fit({...narrow,extra:2})
    for(const d of first.near){
      const end=final.cells[d.r*30+d.c]
      if(end.loss<=final.limit)continue
      fade(c,.74*(1-t),()=>dot(c,...m.P(d),4.6,wine))
    }
  }
}
// The envelope is recomputed across the entire candidate set at each input.
// At the left edge its extrema can differ from the two opening curves.
const fan=[first.a,first.b,...first.near.filter(d=>d!==first.a&&d!==first.b)]
const responseField=fan.map(d=>seq(101,j=>response(2.1*j/100,d)))
const ribbons=seq(101,j=>{
  const x=2.1*j/100,[a,b]=extremes(fan,x)
  return [x,response(x,a),response(x,b)]
})
function predictions(c,{q,A,E,K}){
  const x=K(48.98,2,49.89,.1,50.95,1.98,51.4,.1,51.75,.1,52.87,2,53.92,1.38,54.6,1.76)
  const n=2+Math.floor(A(49,49.84)*105)
  const g=plane(c,{right:1125,max:2.1,high:1.65})
  windowBand(c,g,first)
  fade(c,1-A(49.47,49.94),()=>{trace(c,g,first.a);trace(c,g,first.b,1,rose,true)})
  const hedge=j=>ribbons.map(r=>[g.X(r[0]),g.Y(r[j])])
  const low=hedge(1),high=hedge(2)
  fade(c,A(49.12,49.68),()=>{
    path(c,[...low,...high.slice().reverse()],'#A12B4B13',0,true)
    for(let i=0;i<n;i++){
      const col=i===n-1&&n!==107?wine:violet+'3A'
      path(c,responseField[i].map((y,j)=>[g.X(2.1*j/100),g.Y(y)]),col,1.45)
    }
    fade(c,A(49.64,49.93),()=>{
      path(c,low,violet,4);rib(c,high,rose,4,true)
    })
  })
  dots(c,g,first)
  const [a,b]=extremes(fan.slice(0,n),x),lo=response(x,a),hi=response(x,b)
  fade(c,E(49,49.44,52.83,53),()=>math(c,'N = '+n,294,59,34,wine))
  ruler(c,g,x,a,b,1-A(53.75,54.3),false)
  fade(c,E(49.81,50.22,52.91,53.34),()=>{
    math(c,'S = '+F(x,2),552,59,32,gold)
    math(c,'min '+F(lo),813,59,31,violet)
    math(c,'max '+F(hi),1066,59,31,rose)
    const X=g.X(x),Y=g.Y((lo+hi)/2)
    if(x>.62){
      box(c,X-210,Y-22,186,44,bg+'DD');label(c,'Δy = '+F(hi-lo),X-31,Y,28,ink,'right')
    }else{
      const end=[X+153,Y-105]
      line(c,[X,Y],end,gold,2)
      box(c,end[0],end[1]-21,173,42,bg+'DD');label(c,'Δy = '+F(hi-lo),end[0]+9,end[1],27,ink,'left')
    }
  })
  fade(c,E(53.05,53.32,53.78,54.16),()=>{
    label(c,'成本示意    Illustrative costs',493,61,26,gold)
    for(let i=0;i<8;i++){
      const t=A(53+i*.05,53.37+i*.06),X=g.X((i+.5)/4)
      for(let j=0;j<=i;j++){
        if(t<=0)continue
        const y=g.base-8-j*12*t
        box(c,X-22,y,44,7,i>3?gold:muted)
      }
    }
  })
  // An explicitly hypothetical, held-out point lies beyond the upper edge.
  fade(c,A(54,54.44),()=>{
    const p=[g.X(1.76),g.Y(1.54)],Q=point(g,1.76,extremes(fan,1.76)[1])
    label(c,'假設例子   Hypothetical',555,61,27,teal)
    const t=A(54.35,54.91),away=E(55.03,55.41,55.57,55.97)
    const mark=arc(lerp(Q,p,t),[1151,90],27,away)
    dash(c,Q,mark,teal,3);ring(c,mark,14)
    fade(c,away,()=>label(c,'留起檢查   Held out',891,56,24,teal))
  })
}


// Pull a literal two-by-two neighbourhood out of the noiseless grid.
// Circle and cross use the same affine map at every magnification.
function zoomGrid(c,{q,A,E,K}){
  const noise=.03*(1-A(56.36,56.92)),empty=fit({noise:0})
  const pull=A(56.63,57.48)
  const y=K(56.36,.1,56.7,.34,57,.12)
  fitGraph(c,{noise,probe:y},{contour:1-E(56.68,57.28,58.02,58.84),hidePlot:1-E(56.24,56.48,56.68,56.96),noiseLabel:1})
  const m=coords(),z=m.z
  const small=[m.X(empty.best.v)-z/2,m.Y(empty.best.k)-1.5*z]
  const [left,top]=lerp(small,[202,161],pull),side=mix(z,156,pull)
  const center=(i,j)=>[left+side*(i+.5),top+side*(j+.5)]
  const truthXY=add(center(0,1),(truth.v-empty.best.v)*29/1.25*side,-(truth.k-empty.best.k)*29/.95*side)
  fade(c,A(56.62,56.93),()=>{
    if(pull>.05)for(const s of [0,2])line(c,[left+side*2,top+s*side],add(small,0,z*s),slate,2)
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      const a=empty.cells[(empty.best.r+j-1)*30+empty.best.c+i]
      const p=center(i,j)
      box(c,p[0]-side/2+1,p[1]-side/2+1,side-2,side-2,shadeCell(a,empty))
      if(a.loss<=empty.limit){
        fade(c,A(58.06,58.77),()=>{
          c.strokeStyle='#E7BA5E';c.lineWidth=3;c.strokeRect(p[0]-side/2+5,p[1]-side/2+5,side-10,side-10)
        })
      }
      dot(c,...p,5,bg)
      fade(c,A(57.29,57.66),()=>{
        if(!i)math(c,F(a.k),left-17,p[1],26,muted,'right')
        if(!j)math(c,F(a.v),p[0],top-29,26,ink)
      })
    }
    fade(c,pull,()=>{
      c.strokeStyle=teal;c.lineWidth=3;c.strokeRect(...small,2*z,2*z)
      cross(c,center(0,1),10)
      ring(c,truthXY,13)
    })
    fade(c,A(57.23,57.63),()=>{
      math(c,'(V, K) = (1.2, 0.35)',364,59,35,teal)
      math(c,'K',91,314,32)
      math(c,'V',552,131,31)
      fade(c,1-A(57.93,58.16),()=>math(c,'MSE = '+F(empty.best.loss,7),360,553,30,gold))
      fade(c,E(58.15,58.44,58.91,59.2),()=>math(c,'MSE ≤ min + 0.0008',360,553,30,gold))
      fade(c,A(59.12,59.45),()=>label(c,'只供比較    For comparison',360,551,27,wine))
    })
    fade(c,E(59.01,59.23,59.61,59.94),()=>{
      // Outline the original noisy set on the same scale to compare counts.
      const noisy=fit()
      for(const cell of noisy.near){
        if(empty.cells[cell.r*30+cell.c].loss<=empty.limit)continue
        const t=A(59.11,59.72)
        dot(c,...m.P(cell),3+t*2,teal)
      }
    })
  })
}
function finale(c,{q,A,E,K}){
  const zoom=A(61.77,62.83)
  const g=plane(c,{right:1125,max:mix(.14,2.1,zoom),high:mix(.42,1.65,zoom)})
  windowBand(c,g,first)
  fade(c,A(60.16,60.27),()=>dots(c,g,first))
  const d=mixParam(first.a,first.b,A(60.26,61.04))
  fade(c,1-A(61.01,61.53),()=>{
    trace(c,g,d,1,teal)
    const s=.019,t=A(60,60.52)
    const end=[g.X(s),g.Y(s*d.v/d.k)]
    line(c,[g.left,g.base],lerp([g.left,g.base],end,t),gold,5)
    fade(c,t,()=>{
      math(c,'S ≪ K',563,61,33,gold)
      math(c,'y ≈ (V / K) S',914,61,34,teal)
    })
  })
  fade(c,E(60,60.29,61.64,62),()=>math(c,'0.02 ≤ S ≤ 0.12',615,573,32,wine))
  trace(c,g,first.a,A(60.94,61.44))
  trace(c,g,first.b,A(61.33,61.86),rose,true)
  const s=K(61.77,.1,62.83,2)
  fade(c,A(61.86,62.17),()=>{
    tint(c,u=>point(g,s*u,first.a),u=>point(g,s*u,first.b),1,'#A12B4B24')
    ruler(c,g,s,first.a,first.b)
    math(c,'S = '+F(s,2),650,573,33,gold)
    const p=[g.X(s),g.Y((response(s,first.a)+response(s,first.b))/2)]
    fade(c,A(62.39,62.84),()=>math(c,'?',p[0]+57,p[1],62,wine))
  })
}
// Retain visual correspondences at chapter joins. The grid itself
// stays put as the short scan reopens, real rows return to the demo
// window and the two near-fit parameters travel back into curve space.
function link(c,{q,A,E}){
  if(q>36.89&&q<37.66){
    const t=A(36.91,37.6),u=E(36.89,37.24,37.4,37.66)
    const d=fit({...narrow,range:mix(.12,.45,t)})
    fade(c,u,()=>map(c,d,{mask:17*(1-t),focus:d.best,labels:E(37.16,37.24,37.49,37.54)}))
  }
  if(q>55.6&&q<56.49){
    const t=A(55.85,56.26),u=E(55.78,55.99,56.26,56.46)
    const d=fit({range:mix(.12,.45,t)})
    const right=mix(1125,665,t),max=mix(2.1,.504,t),high=mix(1.65,.864,t)
    const g={X:x=>mix(113,right,x/max),Y:y=>505-406*y/high,max,high,floor:0,top:99,base:505}
    fade(c,u,()=>{
      path(c,[[113,99],[113,505],[right,505]],axisColor,2)
      windowBand(c,g,d)
      dots(c,g,d)
      trajectory(c,s=>point(g,s*max,d.a),1,violet,4)
      trajectory(c,s=>point(g,s*max,d.b),1,rose,4,true)
    })
  }
  if(q>59.56&&q<60.29){
    const t=A(59.56,60.18),u=E(59.56,59.88,60.14,60.29)
    const g={X:x=>mix(113,1125,x/.14),Y:y=>505-406*y/.42}
    fade(c,u,()=>{
      for(const [i,p] of first.rows.entries()){
        const a=[H.X(first.a.v),H.Y(first.a.k)],b=[g.X(p[0]),g.Y(p[1])]
        fly(c,a,b,126+5*i,t,ink,7)
      }
      trajectory(c,z=>point(g,.14*z,first.a),A(59.9,60.19),teal,4)
    })
  }
}
export function draw(c,s){
  c.save();c.lineJoin='round';c.lineCap='round'
  if(s.params)fitGraph(c,s.params)
  else{
    const v=phase(offsets[s.chapter]+s.cue+s.u),{q,A,E}=v
    if(q<16)opener(c,v)
    if(q>=16&&q<26)identity(c,v)
    if(q>=26&&q<28.86)ground(c,v)
    if(q>=27.87&&q<30.51)curvature(c,v)
    if(q>=29.96&&q<37.6)fade(c,E(30,30.22,36.86,37.18),()=>rowSearch(c,v))
    if(q>=37&&q<49)fade(c,A(37.49,37.74),()=>design(c,v))
    if(q>=49&&q<56.34)fade(c,1-A(55.8,56.12),()=>predictions(c,v))
    if(q>=55.99&&q<60.09)fade(c,E(56.12,56.42,59.61,59.96),()=>zoomGrid(c,v))
    if(q>=59.95)fade(c,A(59.95,60.19),()=>finale(c,v))
    link(c,v)
  }
  c.restore()
}
