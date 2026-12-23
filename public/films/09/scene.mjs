import {truth,defaults,narrow,fit,response,comparison,mse,recover,localBowl,bestAt,extremes,lab} from './data-model.mjs'
export {lab}
const lavender='#BCA4FF'
const bg='#17141C',ink='#FFF3E7',muted='#C8C0CC',wine='#7A1E3A',rose='#FF88A4',
      gold='#FFD27A',teal='#60DDCA',slate='#655969',fog='#332B38'
const tau=2*Math.PI
const sat=x=>Math.max(0,Math.min(1,x))
const ease=x=>(x=sat(x),x*x*(3-2*x))
const at=(x,a,b)=>ease((x-a)/(b-a))
const mix=(x,y,t)=>x+(y-x)*t

const fmt=x=>String(+x.toFixed(3))
const frac=x=>x-Math.floor(x)
const pulse=v=>.5-.5*Math.cos(v*tau)
function label(c,t,x,y,s=26,col=ink,align='center',weight=600){
  const math=/[≤≥−∝εχλΔΣ≈↦²³×½≪∞→]/u.test(t)
  c.font=(math?400:weight)+' '+s+(math?'px "Cambria Math","STIX Two Math","Microsoft JhengHei",serif':'px "Microsoft JhengHei", Arial, sans-serif')
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(String(t),x,y)
}
function pair(c,zh,en,x,y,col=ink,s=26){
  label(c,zh,x,y-.51*s,s,col)
  label(c,en,x,y+.62*s,Math.max(20,s-5),col===ink?muted:col,'center',500)
}
function fade(c,a,fn){
  if(a<=0)return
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
function dot(c,x,y,r,col,w=0,b=r){
  if(r<=0)return
  c.beginPath();c.ellipse(x,y,r,b,0,0,tau)
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
const first=fit(narrow),bowl=localBowl(first.rows)
const ticks=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
const fmt2=n=>n.toFixed(2),fmt3=n=>n.toFixed(3)
const sweep=(t,x,y,a,b)=>mix(x,y,at(t,a,b))
function dash(c,fn,length=10){c.save();c.setLineDash([length,6]);fn();c.restore()}
function clip(c,x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function cross(c,x,y,r=11){
  for(const [col,w] of [[bg,8],[gold,4]])for(const sign of [-1,1])line(c,[x-r,y-sign*r],[x+r,y+sign*r],col,w)
}
function ring(c,x,y,r=11){
  dot(c,x,y,r,bg,8);dot(c,x,y,r,teal,4)
}
function beacon(c,x,y,r,col,phi){
  fade(c,1-frac(phi),()=>dot(c,x,y,r+16*frac(phi),col,3))
  dot(c,x,y,r+2,bg);dot(c,x,y,r,col)
}
function descriptor(c,s,z,e,x,y,col=ink,size=26){
  if(s.lang==='en'||s.lang==='zh')label(c,s.lang==='en'?e:z,x,y,size+2,col)
  else pair(c,z,e,x,y,col,size)
}
function axes(c,L,T,W,H,x0,x1,y0,y1,xs,ys,xLabel='S',yLabel='y',xf=fmt,yf=fmt){
  const B=T+H,R=L+W,X=s=>L+W*(s-x0)/(x1-x0),Y=y=>B-H*(y-y0)/(y1-y0)
  for(const y of ys){
    line(c,[L,Y(y)],[R,Y(y)],fog,2)
    label(c,yf(y),L-13,Y(y),22,muted,'right')
  }
  for(const x of xs){
    line(c,[X(x),T],[X(x),B],fog,2)
    label(c,xf(x),X(x),B+24,22,muted)
  }
  path(c,[[L,T],[L,B],[R,B]],muted,2)
  if(xLabel)label(c,xLabel,R+24,B+1,28,ink)
  if(yLabel)label(c,yLabel,L,T-28,27,ink)
  const inside=fn=>clip(c,L,T,W,H,fn)
  return {X,Y,B,L,T,W,H,R,x0,x1,y0,y1,inside}
}
function plane(c,max=2,top=1.6,w=640,x=113,y=188,h=314){
  const stopX=max<=.2?max:max*.5
  const xs=max===2?[0,.5,1,1.5,2]:max===.14?[0,.04,.08,.12]:[0,.5*stopX,stopX,...(max!==stopX?[max]:[])]
  return axes(c,x,y,w,h,0,max,0,top,xs,[top*.25,top*.5,top*.75,top],'S','y',v=>String(+v.toFixed(3)),v=>String(+v.toFixed(3)))
}
function observed(c,g,range){
  const x=g.X(.02),w=g.X(Math.min(g.x1,range))-x
  fade(c,.47,()=>box(c,x,g.T,w,g.H,wine))
  line(c,[x+w,g.T],[x+w,g.B],rose,2)
}
function dots(c,g,rows,progress=1,last=false){
  rows.forEach(([x,y],i)=>{
    const r=at(progress*rows.length,i,i+1)*(last&&i===rows.length-1?8:5.1)
    if(r>0){dot(c,g.X(x),g.Y(y),r+1.8,bg);dot(c,g.X(x),g.Y(y),r,last&&i===rows.length-1?gold:ink)}
  })
}
function trace(c,g,f,col,w=4,progress=1,dashed=false){
  const p=ticks(112,u=>{const x=mix(g.x0,g.x1,progress*u);return[g.X(x),g.Y(f(x))]})
  g.inside(()=>dashed?dash(c,()=>path(c,p,col,w),13):path(c,p,col,w))
  return p.at(-1)
}
function curves(c,g,a,b,r=1,h=1){
  const p=trace(c,g,x=>response(x,a),lavender,5,r)
  const q=trace(c,g,x=>response(x,b),rose,5,h,true)
  if(r>0&&r<1)dot(c,...p,7,lavender)
  if(h<1&&h>0)dot(c,...q,7,rose)
}
function ruler(c,g,x,a,b,t,write=true){
  const X=g.X(x),A=g.Y(response(x,a)),B=g.Y(response(x,b))
  dash(c,()=>line(c,[X,g.T],[X,g.B],gold,2))
  line(c,[X,A],[X,B],gold,5)
  beacon(c,X,A,6,lavender,t);beacon(c,X,B,6,rose,t+.5)
  if(write){
    const v=x/g.x1>.6?-1:1,anchor=v===1?'left':'right'
    label(c,fmt3(response(x,a)),X+v*15,A+24,28,lavender,anchor)
    label(c,fmt3(response(x,b)),X+v*15,B-26,28,rose,anchor)
  }
}
function legend(c,d,name,x,y,col,width=25){
  const f=()=>line(c,[x,y],[x+48,y],col,4)
  if(name==='B')dash(c,f,12);else f()
  label(c,name+'  ('+fmt3(d.v)+', '+fmt3(d.k)+')',x+58,y,width,col,'left')
}
function residuals(c,g,d,rows,t=1){
  rows.forEach(([s,y],i)=>{
    const x=g.X(s),a=g.Y(y),b=g.Y(response(s,d)),m=at(t*rows.length,i,i+1)
    if(m>0)line(c,[x,a],[x,mix(a,b,m)],gold,4)
  })
}
const heatColors=ticks(40,t=>'rgb('+[mix(245,29,t),mix(189,15,t),mix(209,47,t)].map(Math.round).join(',')+')')
const MX=853,MY=171,H=333

function map(c,d,{focus,outline=0,markers=0,build=1,mask=false,selection=0}={}){
  const z=H/30,X=v=>MX+z*(.5+(v-.55)*29/1.25),Y=k=>MY+z*(.5+(1-k)*29/.95)
  const cx=col=>MX+col*z,cy=r=>MY+r*z
  box(c,MX,MY,H,H,fog)
  for(const a of d.cells){
    const r=sat(build*50-(a.c+29-a.r)*.8)
    if(!r)continue
    const i=Math.round(40*Math.exp(-4*a.loss/Math.max(d.scale,.00001)))
    box(c,cx(a.c),cy(a.r),r*z+.5,r*z+.5,heatColors[i])
  }
  if(outline>0){
    c.beginPath()
    const ok=(r,col)=>r>=0&&r<30&&col>=0&&col<30&&d.cells[r*30+col].loss<=d.limit
    for(const {r,c:col} of d.near){
      const x=cx(col),y=cy(r)
      for(const [dr,dc] of [[-1,0],[1,0],[0,1],[0,-1]]){
        if(!ok(r+dr,col+dc)){
          c.moveTo(x+(dc===1?z:0),y+(dr===1?z:0))
          c.lineTo(x+(dc===-1?0:z),y+(dr===-1?0:z))
        }
      }
    }
    fade(c,outline,()=>{c.strokeStyle=gold;c.lineWidth=3;c.stroke()})
  }
  label(c,'V',MX+H+24,MY+H,27)
  label(c,'K',MX,MY-26,27)
  for(const v of [.55,1.2,1.8])label(c,fmt(v),X(v),MY+H+24,22,muted)
  for(const k of [.05,.5,1])label(c,fmt(k),MX-12,Y(k),22,muted,'right')
  if(selection){
    const y=Y(selection)
    line(c,[MX,y],[MX+H,y],teal,2)
    fade(c,.38,()=>box(c,MX,y-z/2,H,z,teal))
  }
  if(mask){
    const h=Y(mask)-MY-z*.5
    fade(c,.91,()=>box(c,MX,MY,H,h,bg))
    dash(c,()=>line(c,[MX,MY+h],[MX+H,MY+h],gold,3))
  }
  if(markers)fade(c,markers,()=>{
    ring(c,X(truth.v),Y(truth.k),15)
    cross(c,X(d.best.v),Y(d.best.k),8)
  })
  if(focus){
    const x=X(focus.v),y=Y(focus.k)
    dot(c,x,y,10,bg);dot(c,x,y,7,gold)
  }
  return {X,Y,z}
}


function fitView(c,s,t,p,show){
  const {initial,state,a,b,s:x,ya,yb}=comparison(p)
  // Keep the observations legible while the cursor moves from interpolation
  // to extrapolation. Extend the lower axis for signed synthetic errors.
  const right=Math.min(2,Math.max(.24,1.12*state.range,1.16*x,1.06*state.extra))
  const floor=state.rows.some(([,v])=>v<0)?-.12:0
  const top=Math.max(.55,1.11*response(right,a),1.11*response(right,b),...state.rows.map(([,v])=>1.16*v))
  const g=axes(c,115,188,622,314,0,right,floor,top,[0,right/2,right],[0,top/2,top],'S','y',fmt2,fmt2)
  observed(c,g,state.range)
  curves(c,g,a,b)
  dots(c,g,state.rows,1,!!state.extra)
  if(state.extra){
    const [x1,y1]=state.rows.at(-1)
    beacon(c,g.X(x1),g.Y(y1),9,gold,t)
  }
  ruler(c,g,x,a,b,t,false)
  label(c,'S = '+fmt2(x),203,121,29,gold)
  label(c,'A   '+fmt3(ya),423,121,32,lavender)
  label(c,'B   '+fmt3(yb),641,121,32,rose)
  line(c,[299,122],[338,122],lavender,5)
  dash(c,()=>line(c,[518,122],[557,122],rose,5))
  const marker=s.params||s.chapter===5?1:at(t,.7,1.1)
  const contour=s.params||s.chapter===5?1:at(t,1.78,2.22)
  const {X,Y}=map(c,state,{markers:marker,outline:contour})
  if(!s.params&&t>=1&&t<2){
    const point=t<1.5?truth:state.best
    fade(c,1-frac(t*2),()=>dot(c,X(point.v),Y(point.k),20+frac(t*2)*42,t<1.5?teal:gold,4))
  }
  if(marker&&t<2&&!s.params&&s.chapter===3){
    ring(c,893,120,12);cross(c,1061,120,9)
    descriptor(c,s,'真值','Truth',957,119,teal,24)
    descriptor(c,s,'最優','Grid fit',1131,119,gold,24)
  }else{
    descriptor(c,s,'近似最優','Near fits',924,121,gold,24)
    if(contour)label(c,(state.extra?initial.near.length+' → ':'')+state.near.length+' / 900',1114,120,state.extra?26:32,gold)
    else label(c,'? / 900',1114,120,32,gold)
  }
  label(c,'N = '+state.samples+(state.extra?' + 1':''),175,573,27)
  label(c,'S ≤ '+fmt2(state.range),375,573,29,rose)
  label(c,s.chapter===5&&!s.params?(s.lang==='zh'?'雜訊 ':'Noise ')+fmt3(state.noise):state.extra?'+ 1  @  '+fmt2(state.extra):'Δy = '+fmt3(Math.abs(ya-yb)),615,573,29,gold)
  if(show)descriptor(c,s,show[0],show[1],1008,568,muted,23)
  else label(c,'MSE ≤ '+state.limit.toFixed(5),1018,571,28)
}
function focusFit(c,s,t,d,build,progress,markers){
  const g=plane(c,.14,.4,625)
  observed(c,g,narrow.range)
  trace(c,g,x=>response(x,d),lavender,5)
  residuals(c,g,d,first.rows,progress)
  dots(c,g,first.rows)
  map(c,first,{focus:markers>.9?null:d,build,markers})
  label(c,'(V, K)  =  ('+fmt3(d.v)+', '+fmt3(d.k)+')',420,125,30,lavender)
  if(progress===0)descriptor(c,s,'合成觀測','Synthetic data',438,568,muted,24)
  else{
    const sides=first.rows.map(([x,y])=>Math.abs(y-response(x,d)))
    const scale=24/Math.max(...sides,.05)
    label(c,'MSE = Σ (',205,568,25,ink)
    sides.forEach((v,i)=>{
      const w=scale*v*at(progress*12,i,i+1)
      box(c,278+29*i-w/2,568-w/2,w,w,gold)
    })
    label(c,') / 12',672,568,25,ink)
  }
  label(c,'MSE = '+mse(d,first.rows).toFixed(5),1030,120,29,gold)
  const x=898
  for(let i=0;i<41;i++)box(c,x+i*5,561,5.5,14,heatColors[40-i])
  label(c,'0',x-22,568,21)
  label(c,'MSE',x+248,568,22)
}
function opener(c,s,t){
  const {a,b,rows,best}=first
  if(t<5.95){
    const r=at(t,3.17,4.25),x=sweep(t,.1,2,3.18,4.38)
    const g=plane(c,mix(.14,2,r),mix(.4,1.6,r),800,118)
    observed(c,g,narrow.range)
    curves(c,g,a,b,at(t,.76,1.54),at(t,1.3,2.04))
    if(t<.9)fade(c,.38,()=>dots(c,g,rows))
    dots(c,g,rows,.1+.9*at(t,0,.87))
    descriptor(c,s,'合成觀測','Synthetic data',247,122,ink,25)
    label(c,t<5?'0.02 ≤ S ≤ 0.12':'y = VS / (K + S)',620,122,36,ink)
    if(t>=1)fade(c,at(t,1,1.4),()=>legend(c,a,'A',130,570,lavender))
    if(t>=1.4)fade(c,at(t,1.4,1.9),()=>legend(c,b,'B',556,570,rose))
    if(t<2){
      label(c,'N = 12',1091,254,38)
      label(c,'?',1091,379,88,gold)
    }else{
      if(x<=g.x1)ruler(c,g,x,a,b,t,false)
      else dash(c,()=>line(c,[g.R,g.B-120],[g.R+29,g.B-120],gold,4))
      label(c,'S = '+fmt2(x),1090,210,33,gold)
      label(c,'A   '+fmt3(response(x,a)),1090,302,32,lavender)
      label(c,'B   '+fmt3(response(x,b)),1090,379,32,rose)
      fade(c,at(t,4,4.45),()=>label(c,'× '+fmt2(response(x,b)/response(x,a)),1090,474,40,gold))
    }
    return
  }
  if(t<12){
    const r=at(t,8,8.92),z=at(t,9,10.25)
    const p={v:.8,k:.25},q={v:.8*(1+r),k:.25*(1+r)}
    const g=plane(c,mix(3,.030,z),mix(2,.1,z),774,138)
    const draw=d=>trace(c,g,x=>response(x,d),lavender,5,at(t,5.95,6.55))
    draw(p)
    if(r)trace(c,g,x=>response(x,q),rose,5,1,true)
    label(c,'y = VS / (K + S)',520,119,37)
    const X=g.X(q.k),Y=g.Y(q.v/2),V=g.Y(q.v)
    if(z<.18)fade(c,1-at(z,0,.18),()=>{
      dash(c,()=>line(c,[g.L,V],[g.X(g.x1*at(t,6.18,6.84)),V],gold,3))
      label(c,'V',g.R-20,V-25,26,gold)
      if(t>7){
        line(c,[g.L,Y],[mix(g.L,X,at(t,7,7.45)),Y],gold,3)
        line(c,[X,Y],[X,mix(Y,g.B,at(t,7.45,7.95))],gold,3)
        if(t>=7.45)beacon(c,X,Y,7,gold,t)
        label(c,'K',X,g.B-22,25,gold)
      }
    })
    if(z>0){
      trace(c,g,x=>x*p.v/p.k,gold,3,at(t,9.35,10.41),true)
      const x=.007+.018*pulse((t-10)*.5)
      if(t>10)beacon(c,g.X(x),g.Y(x*p.v/p.k),6,gold,t)
    }
    const qcol=t<8?lavender:rose
    label(c,'V = '+fmt2(q.v),1083,214,32,qcol)
    if(t>=7)label(c,'K = '+fmt3(q.k),1083,292,32,qcol)
    if(t<9){
      descriptor(c,s,t<7?'平台高度':'半高位置',t<7?'Plateau':'Half-height input',1082,413,gold)
      label(c,t<7?'S → ∞':'y(K) = V / 2',519,573,32,gold)
    }else{
      label(c,'V / K = 3.2',1083,396,33,gold)
      label(c,'0.8 / 0.25 = 1.6 / 0.5',522,573,32,gold)
      descriptor(c,s,'初始斜率','Initial slope',1083,477,gold)
    }
    return
  }
  const r=at(t,13.95,14.53),w=pulse(at(t,14.53,15.03))
  const d={v:mix(a.v,b.v,r),k:mix(a.k,b.k,r)+.36*w}
  const m=at(t,15.03,15.52)
  d.v=mix(d.v,best.v,m);d.k=mix(d.k,best.k,m)
  focusFit(c,s,t,d,at(t,11.9,12.95),at(t,13,13.9),at(t,15,15.14))
}
function ideal(c,s,t){
  const s1=.06,s2=.12,y1=response(s1)
  const dy=t>=7&&t<9?.009*Math.sin((t-7)*tau):0
  const y2=response(s2)+dy,sol=recover(s1,y1,s2,y2)
  const f=at(t,2,2.89)*(1-at(t,9,9.68))
  const g=axes(c,115,194,680,307,0,.19,0,.56,[0,.06,.12,.18],[.1,.2,.3,.4,.5],'S',f===1?'S / y':'y')
  label(c,t<2?'V > 0       K > 0':t<3?'y   →   S / y':t<4?'S / y = S(K + S) / (VS)':t<9?'S / y = (1 / V) S + K / V':'y = VS / (K + S)',430,121,34)
  const Y=(x,y)=>g.Y(mix(y,x/y,f))
  if(f<1){
    fade(c,1-f,()=>{
      if(t<1){
        curves(c,g,first.a,first.b)
        dots(c,g,first.rows)
      }else trace(c,g,x=>response(x),lavender,5,at(t,1,1.75))
    })
  }
  if(f>0)fade(c,f,()=>{
    const r=at(t,3.61,4.78)
    if(t>=7)trace(c,g,x=>(x+truth.k)/truth.v,muted,2,1,true)
    const a=g.X(mix(s1,0,r)),b=g.X(mix(s1,g.x1,r))
    line(c,[a,g.Y(sol.b+mix(s1,0,r)*sol.m)],[b,g.Y(sol.b+mix(s1,g.x1,r)*sol.m)],lavender,5)
    if(t>=4){
      const x=g.X(s2),y=g.Y(sol.b+s1*sol.m)
      path(c,[[g.X(s1),y],[x,y],[x,Y(s2,y2)]],gold,3)
      if(t>4.5)beacon(c,g.L,g.Y(sol.b),6,gold,t)
    }
  })
  if(t>=1){
    for(const [x,y,col] of [[s1,y1,teal],[s2,y2,rose]]){
      const X=g.X(x),v=Y(x,y)
      dash(c,()=>line(c,[X,g.B],[X,v],col,2))
      beacon(c,X,v,8,col,t+x)
    }
  }
  if(t<4){
    const intro=[['兩組參數','Two candidates'],['精確觀測','Perfect data'],['改變座標','New coordinates'],['約去共同因子','Cancel the factor']]
    descriptor(c,s,...intro[Math.floor(t)],1032,204,gold,27)
    label(c,t<2?'y = VS / (K + S)':'S / y',1032,310,33)
    label(c,t<1?'?':t<2?'0.06    0.12':t<3?'0.342   0.392':'= (K + S) / V',1032,409,35,lavender)
  }else{
    label(c,'m = '+fmt3(sol.m),1031,175,33,lavender)
    label(c,'b = '+fmt3(sol.b),1031,249,33,gold)
    if(t>=5){
      label(c,'V = 1 / m = '+fmt3(sol.v),1031,365,31,ink)
      label(c,'K = b / m = '+fmt3(sol.k),1031,446,31,ink)
    }
  }
  if(t>=7&&t<9)label(c,'Δy = '+(dy>=0?'+':'')+fmt3(dy),1031,565,29,rose)
  if(t>=4)label(c,t<9?'S / y = m S + b':'MSE  =  mean (y − ŷ)²',452,570,31)
  else if(t>1)label(c,'(V, K) = (1.2, 0.35)',454,573,29,muted)
}


function profile(c,s,t){
  if(t<2){
    const {best,a,b}=first
    const v=mix(best.v,a.v,at(t,.92,1.5)),k=mix(best.k,a.k,at(t,.92,1.5))+.215*pulse(at(t,0,.93))
    const d={v:mix(v,b.v,at(t,1.5,2)),k:mix(k,b.k,at(t,1.5,2))}
    focusFit(c,s,t,d,1,1,0)
    return
  }
  if(t<4.97){
    const g=axes(c,142,183,738,328,.1,1,.2,.65,[.1,.4,.7,1],[.2,.3,.4,.5,.6],'K','')
    const r=at(t,2,3.83),low=mix(bowl.p.k,.1,r),high=mix(bowl.p.k,1,r)
    const k=mix(high,low,at(t,3.8,4.94))
    const d=bestAt(k,first.rows),q=bowl.predict(k)
    for(const [fn,col,broken] of [[k=>bestAt(k,first.rows).loss,lavender,false],[bowl.predict,gold,true]]){
      const points=ticks(170,u=>{const x=mix(low,high,u);return[g.X(x),g.Y(fn(x)*1000)]})
      if(broken)dash(c,()=>path(c,points,col,4))
      else path(c,points,col,5)
      beacon(c,g.X(k),g.Y(1000*fn(k)),6,col,t)
    }
    line(c,[g.X(k),g.Y(d.loss*1000)],[g.X(k),g.Y(q*1000)],rose,3)
    label(c,'1000 × MSE',176,122,28)
    descriptor(c,s,'連續重擬合','Continuous refit',547,121,lavender,25)
    descriptor(c,s,'局部二次近似','Local quadratic',1075,121,gold,24)
    label(c,'K = '+fmt3(k),1075,219,30)
    label(c,fmt3(d.loss*1000),1075,310,38,lavender)
    label(c,fmt3(q*1000),1075,395,38,gold)
    dash(c,()=>line(c,[1044,433],[1106,433],gold,4))
    label(c,'V = '+fmt3(d.v),1075,494,28)
    descriptor(c,s,'V 沒有網格上限','V can exceed the grid limit',517,570,muted,23)
    return
  }
  const {profiles,limit}=first
  const stop=12,cut=profiles[stop].min.k
  const g=t<6?axes(c,119,186,598,318,.55,1.8,0,18,[.55,.8,1.2,1.6,1.8],[4,8,12,16],'V',''):
    axes(c,119,186,598,318,.05,1,0,2.5,[.05,.25,.5,.75,1],[.5,1,1.5,2],'K','')
  const scan=t<6?11:Math.floor(29*at(t,6,6.98))
  const idx=t<7?scan:t<10?Math.round(mix(29,0,at(t,7,8.06))+29*at(t,8.06,9)):Math.round(mix(0,stop,at(t,10,10.95)))
  const row=profiles[idx]
  const selected=t<5.8?first.cells[row.min.r*30+Math.round(29*at(t,5,5.8))]:row.min
  const {X,Y}=map(c,first,{focus:selected,selection:selected.k,mask:t>=10?cut:null})
  if(t<6){
    const rowValues=first.cells.slice(row.min.r*30,row.min.r*30+30)
    const points=rowValues.map(p=>[g.X(p.v),g.Y(p.loss*1000)])
    const [x,y]=points[selected.c]
    g.inside(()=>{
      path(c,points,slate,3)
      path(c,points.slice(0,selected.c+1),lavender,5)
      for(const [xx,yy] of points)dot(c,xx,yy,4,xx<=x?lavender:muted)
      line(c,[x,g.B],[x,y],gold,2)
    })
    beacon(c,x,y,7,gold,t)
    if(t>5.8)beacon(c,...points[row.min.c],8,lavender,t)
    label(c,'V = '+fmt3(selected.v),401,568,28)
  }else{
    const end=t<7?idx:t>=10?stop:29
    g.inside(()=>{
      for(const [type,col] of [['fixed',rose],['min',lavender]]){
        if(type==='fixed'&&t<7)continue
        const n=type==='fixed'&&t<8?Math.floor(29*at(t,7,7.9)):end
        const pts=profiles.slice(0,n+1).map(({[type]:p})=>[g.X(p.k),g.Y(1000*p.loss)])
        if(type==='fixed')dash(c,()=>path(c,pts,col,4))
        else path(c,pts,col,4)
        for(const [x,y] of pts)dot(c,x,y,3.5,col)
      }
      if(t>=9)dash(c,()=>line(c,[g.L,g.Y(1000*limit)],[g.R,g.Y(1000*limit)],gold,3))
    })
    const x=g.X(row.min.k),y=g.Y(row.min.loss*1000)
    if(t>=7){
      const p=row.fixed
      dash(c,()=>line(c,[X(p.v),t>=10?Y(cut)-H/60:MY],[X(p.v),MY+H],rose,4))
      if(p.loss*1000<g.y1)dot(c,x,g.Y(1000*p.loss),6,rose)
    }
    if(y>=g.T){line(c,[x,g.B],[x,y],teal,2);beacon(c,x,y,7,lavender,t)}
    else{line(c,[x,g.B],[x,g.T+26],teal,2);label(c,'↑',x,g.T+15,25,lavender)}
    if(t>=10){
      fade(c,.92,()=>box(c,g.X(cut),g.T,g.R-g.X(cut),g.H,bg))
      descriptor(c,s,'未檢查','Untested',1020,259,muted,24)
      descriptor(c,s,'未檢查','Untested',565,335,muted,24)
    }
    if(t<9)descriptor(c,s,'逐行重擬合','Refit each row',404,569,lavender,23)
    else descriptor(c,s,'示例界線','Demo cutoff',404,569,gold,24)
  }
  label(c,'1000 × MSE',181,123,27)
  descriptor(c,s,'重選 V','Refit V',433,123,lavender,23)
  if(t>=7)descriptor(c,s,'鎖定 V','Hold V',661,123,rose,23)
  label(c,'K = '+fmt3(selected.k),1046,120,29,teal)
  label(c,'1000 × MSE = '+(selected.loss*1000).toFixed(3),1001,570,24,gold)
}
function design(c,s,t){
  // The first three controls match the companion studio. The new point
  // changes neither the original responses nor the chosen A and B.
  const range=sweep(t,.45,.12,3.08,3.93)
  const samples=t<6?Math.round(12+18*at(t,5,5.56)):12
  const extra=t<6.74?0:sweep(t,.1,2,8.05,8.95)
  const probe=t<3?.10+1.9*pulse(t/3):t<6.5?.10:extra||.1
  const note=t<3?['原始設定','Original setup']:t<6.5?['合成觀測','Synthetic data']:t<7?['固定原有 12 點','Keep the first 12']:t<10?['第 13 點','Point 13']:['同一公式','Same formula']
  fitView(c,s,t,{range,samples,probe,extra},note)
}


const candidates=[first.a,first.b,...first.near.filter(d=>d!==first.a&&d!==first.b)]
const fan=candidates.map(d=>ticks(72,u=>response(2*u,d)))
const envelope=ticks(72,u=>{
  const x=2*u,[a,b]=extremes(first.near,x)
  return [x,response(x,a),response(x,b)]
})
function predictions(c,s,t){
  const g=plane(c,2,1.6,782,116)
  const x=t<1?sweep(t,2,.1,0,1):t<3?.1+1.9*pulse(at(t,1.98,3.1)):t<5?sweep(t,.1,2,4.04,4.92):t<6?sweep(t,2,1.28,5,5.85):sweep(t,1.28,1.76,6,6.85)
  const n=2+Math.floor(at(t,1,1.87)*(fan.length-2))
  const [a,b]=extremes(candidates.slice(0,n),x)
  observed(c,g,first.range)
  if(t<1.6)fade(c,1-at(t,1,1.6),()=>curves(c,g,first.a,first.b))
  const edge=i=>envelope.map(row=>[g.X(row[0]),g.Y(row[i])])
  fade(c,.26*at(t,1.87,2.1),()=>path(c,[...edge(1),...edge(2).reverse()],wine,1,true))
  fade(c,.24,()=>{
    for(let i=0;i<n;i++)path(c,fan[i].map((v,j)=>[g.X(j/36),g.Y(v)]),lavender,1.45)
  })
  if(t>=1.87){
    path(c,edge(1),lavender,4);dash(c,()=>path(c,edge(2),rose,4))
  }
  dots(c,g,first.rows)
  ruler(c,g,x,a,b,t,false)
  label(c,'S = '+fmt2(x),284,120,32,gold)
  if(t>=1)label(c,'N = '+n,1069,125,33)
  label(c,'max   '+fmt3(response(x,b)),1076,244,30,rose)
  label(c,'min   '+fmt3(response(x,a)),1076,334,30,lavender)
  label(c,'Δy   '+fmt3(response(x,b)-response(x,a)),1076,423,30,gold)
  if(t<5){
    descriptor(c,s,'預測範圍','Prediction range',685,117,ink,25)
    descriptor(c,s,'合成觀測','Synthetic data',513,569,muted,23)
  }else if(t<6){
    descriptor(c,s,'相同預算？','Equal budget?',685,117,ink,25)
    for(let i=0;i<8;i++){
      const X=g.X((i+.5)/4)
      for(let j=0;j<=i;j++)box(c,X-15,g.B-5-j*9,30,5,i<4?muted:gold)
    }
    descriptor(c,s,'成本示意','Illustrative costs',513,569,gold,23)
  }else{
    const Y=g.Y(1.54)
    descriptor(c,s,'假設例子','Hypothetical',686,116,teal,25)
    const u=at(t,6.43,7.21)
    if(u>0){
      const L=g.X(x)
      fade(c,u,()=>{
        dash(c,()=>line(c,[L,g.Y(response(x,b))],[L,Y],teal,3))
        beacon(c,L,Y,9,teal,t)
      })
    }
    descriptor(c,s,'留起一點檢查預測','Check a held-out point',514,570,teal,23)
  }
}
function ending(c,s,t){
  if(t<.95){
    fitView(c,s,t,{noise:.03*(1-at(t,0,.88))},['關掉雜訊','Noise off'])
    return
  }
  if(t>=4){
    const g=plane(c,2,1.6,814,112)
    observed(c,g,first.range)
    const r=at(t,4.03,5.34)
    const d={v:mix(first.a.v,first.b.v,r),k:mix(first.a.k,first.b.k,r)}
    if(t<5.4)trace(c,g,x=>response(x,d),teal,4)
    curves(c,g,first.a,first.b,at(t,4.63,5.45),at(t,5.1,5.83))
    dots(c,g,first.rows)
    label(c,'0.02 ≤ S ≤ 0.12',285,119,32)
    label(c,'y = VS / (K + S)',705,119,33)
    if(t<5.72){
      label(c,'S ≪ K',1095,232,34,gold)
      label(c,'y ≈ (V / K) S',1094,343,32,gold)
      descriptor(c,s,'低輸入近似','Low-input limit',1095,455,muted,23)
    }else{
      const x=sweep(t,.1,2,5.76,6.92)
      ruler(c,g,x,first.a,first.b,t,false)
      label(c,'S = '+fmt2(x),1090,157,32,gold)
      label(c,fmt3(response(x,first.b)),1090,251,39,rose)
      label(c,fmt3(response(x,first.a)),1090,373,39,lavender)
      label(c,'?',1090,478,52,gold)
    }
    legend(c,first.a,'A',139,568,lavender)
    legend(c,first.b,'B',552,568,rose)
    return
  }
  const d=fit({noise:0})
  const {X,Y}=map(c,d,{markers:1,outline:at(t,1.9,2.6)})
  const left=254,top=196,z=148,V=d.best.v,K=d.best.k
  const tx=left+z*(.5+(truth.v-V)*29/1.25),ty=top+z*(1.5-(truth.k-K)*29/.95)
  const x=X(V)-H/60,y=Y(K)-H/20
  for(const k of [0,1])line(c,[left+z*2,top+z*2*k],[x,y+H/15*k],slate,2)
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const item=d.cells[(d.best.r+j-1)*30+d.best.c+i]
    const x=left+z*(i+.5),y=top+z*(j+.5)
    const pass=item.loss<=d.limit
    box(c,x-z*.5+1,y-z*.5+1,z-2,z-2,pass?'#46213A':slate)
    if(t>2&&pass)fade(c,at(t,2,2.7),()=>{c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(x-z*.5+2,y-z*.5+2,z-4,z-4)})
    dot(c,x,y,5,lavender)
    if(!i)label(c,fmt3(item.k),left-26,y,26,muted,'right')
    if(!j)label(c,fmt3(item.v),x,top-23,26,ink)
  }
  fade(c,.6,()=>{c.strokeStyle=teal;c.lineWidth=3;c.strokeRect(x,y,H/15,H/15)})
  ring(c,tx,ty,13+3*pulse(t))
  cross(c,left+z*.5,top+z*1.5,10)
  label(c,'V',left+z*2+24,top-23,27);label(c,'K',117,top+z,27)
  label(c,'(V, K) = (1.2, 0.35)',407,115,31,teal)
  label(c,d.near.length+' / 900',1039,118,33,gold)
  if(t<2){
    label(c,'MSE = '+d.best.loss.toFixed(7),410,566,29,gold)
  }else{
    label(c,'MSE ≤ min + 0.0008',410,566,31,gold)
  }
  descriptor(c,s,t<3?'雜訊為零':'只供比較',t<3?'Zero noise':'For comparison',1017,571,muted,23)
}
const chapters=[opener,ideal,profile,design,predictions,ending]
export function draw(c,s){
  c.lineJoin='round';c.lineCap='round'
  if(s.params)fitView(c,s,0,s.params,null)
  else chapters[s.chapter](c,s,s.cue+s.u)
}
