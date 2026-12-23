// Cue positions are local to the performance. All trajectories are functions
// of that phase, so a chapter jump reconstructs the same geometric state.
import {lab,graphs,scales,budgets,summary,det,growth,evolve,inBand,triangle,energy,profile,
        inspect,certify,verdict,outcome,group,baseCases} from './data-model.mjs'
export {lab}
export const nativePalette=true
const bg='#FBF6E9',ink='#231F23',muted='#655A58',wine='#7A1E3A',rose='#A12B4B',
      gold='#875607',teal='#086C70',slate='#BBADA1',pale='#F5DCDD',sea='#AFD9D1',blue='#285792',
      ice='#BED8E9',sun='#FFD278'
const tau=2*Math.PI, seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sat=x=>Math.max(0,Math.min(1,x))
const ease=x=>(x=sat(x),x*x*(3-2*x))
const at=(x,a,b)=>ease((x-a)/(b-a))
const mix=(x,y,t)=>x+(y-x)*t
const lerp=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t))
const fmt=x=>String(+x.toFixed(3)).replace('-','−')
const frac=x=>x-Math.floor(x)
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
function pair(c,zh,en,x,y,col=ink,s=26){
  label(c,zh,x,y-.51*s,s,col)
  label(c,en,x,y+.62*s,Math.max(20,s-5),col===ink?muted:col,'center',500)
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
function pulse(c,p,t,col=rose,r=35){
  fade(c,1-t,()=>dot(c,...p,10+r*t,col,3))
}
function arrow(c,p,q,col,w=4){
  const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)
  if(d<.1)return
  const scale=Math.min(.48,15/d),u=scale*dx,v=scale*dy
  line(c,p,add(q,-u*.62,-v*.62),col,w)
  path(c,[q,add(q,-u-.44*v,-v+.44*u),add(q,-u+.44*v,-v-.44*u)],col,0,true)
}
function reveal(c,fn,t,col=teal,w=4,n=100){
  const p=seq(n+1,i=>fn(t*i/n))
  path(c,p,col,w)
  dot(c,...p.at(-1),8,col)
  return p.at(-1)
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
function axis(c,x0,x1,y,top=6,step=1){
  const x=v=>x0+(x1-x0)*v/top
  line(c,[x0,y],[x1,y],muted,2)
  for(let n=0;n<=top;n+=step){
    line(c,[x(n),y-5],[x(n),y+6],muted,2);label(c,n,x(n),y+27,21,muted)
  }
}
function band(c,x0,x1,y0,y1,top=6){
  const x=v=>x0+(x1-x0)*v/top
  box(c,x(2),y0,x(5)-x(2),y1-y0,pale)
  for(const a of [2,5])dash(c,[x(a),y0],[x(a),y1],gold,2)
  return x
}
function span(c,a,b,col=ink,w=4){
  line(c,a,b,col,w)
  for(const p of [a,b])line(c,add(p,0,-11),add(p,0,11),col,w)
}
function pipe(c,p,q,w,t,col=teal){
  if(w<.001)return
  const width=25*w
  line(c,p,q,col,width+2)
  line(c,p,q,bg,width*.77)
  line(c,p,q,col+'4D',width*.55)
  if(width>6)for(let i=0;i<4;i++){
    const z=frac(t*.67+i*.25)
    line(c,lerp(p,q,z),lerp(p,q,Math.min(1,z+.055)),col,width*.25)
  }
}
function tank(c,p,r,level,col=teal,water=sea){
  const [x,y]=p,h=r*.98,lip=.26*r,top=y-h,bot=y+h
  const paint=c.createLinearGradient(x-r,0,x+r,0)
  paint.addColorStop(0,'#E2D8C8');paint.addColorStop(.32,'#FFFDF7');paint.addColorStop(1,'#EDE3D2')
  const surface=y-h*(sat(level)*2-1)
  dot(c,x,bot,r,water,0,lip)
  box(c,x-r,top,2*r,2*h,paint)
  box(c,x-r,surface,2*r,bot-surface,water)
  dot(c,x,surface,r,col,0,lip)
  dot(c,x,surface,r*.88,water,1.4,lip*.75)
  box(c,x-r*.75,top+.28*r,r*.12,1.6*r,'#FFFFFF78')
  dot(c,x,top,r,ink,2,lip)
  for(const side of [-1,1])line(c,[x+r*side,top],[x+r*side,bot],ink,2)
  for(let i=0;i<5;i++)line(c,[x+r*.64,y+h*(.6-i*.3)],[x+r*.86,y+h*(.6-i*.3)],ink,1.6)
  c.beginPath();c.ellipse(x,bot,r,lip,0,0,Math.PI);c.strokeStyle=ink;c.lineWidth=2;c.stroke()
  return [x,surface]
}
const offsets=[0,13,24,35,44,52],tri=[[128,412],[318,151],[508,412]]
function phase(q){
  const A=(a,b)=>at(q,a,b),E=(a,b,d,e)=>A(a,b)*(1-A(d,e))
  function K(...keys){
    for(let i=2;i<keys.length;i+=2)if(q<=keys[i])return mix(keys[i-1],keys[i+1],A(keys[i-2],keys[i]))
    return keys.at(-1)
  }
  return {q,A,E,K}
}
function triangleGraph(c,pts,w,q,m=1){
  pts.forEach((p,i)=>pipe(c,p,pts[(i+1)%3],w[i],q,i===2?gold:teal))
  pts.forEach((p,i)=>{
    dot(c,...p,28,bg);dot(c,...p,26,teal,3)
    label(c,'ABC'[i],...p,26,ink)
  })
  fade(c,m,()=>w.forEach((v,i)=>{
    if(v>.0001)math(c,fmt(v),...add(mid(pts[i],pts[(i+1)%3]),i===2?0:i===0?-62:62,i===2?45:-22),29,i===2?gold:teal)
  }))
}

// A measured perturbation on the three tanks becomes a spatial eigenvector.
// The phase portrait solves the linearised block with the same model as the lab.
const dx=x=>620+93*x,zero=359
function reaction(c,{q,A,E,K}){
  const zoom=K(3.34,0,4,1,5.65,1,5.99,0),side=K(1.55,0,2.13,1),rack=A(5.6,6)
  const separate=K(4,0,4.72,1,5.6,1,5.87,0)
  const shift=K(.78,0,1.85,1,3.03,1,3.3,0)
  const w=[.6+.3*shift,.6+.3*shift,.6*(1-shift)]
  const p=tri.map((z,i)=>lerp(lerp(lerp([[335,430],[640,170],[945,430]][i],z,side),
    [i===1?320:320+(i-1)*110,310],zoom),[130+190*i,317],rack))
  const r=K(0,82,1.56,82,2.13,64,3.34,64,4,144,4.72,89,5.66,89,6,60)
  const uniform=A(6.08,6.88),mode=A(7,7.65),unfold=A(7.91,8.48)
  const [du,dv]=evolve(0,uniform*20)
  const amp=.084*Math.exp(growth(2.7)*25*A(2.06,2.91))*(1-A(3.1,3.54))
  const signal=K(5.6,0,6,1,6.89,1,7,0)
  const a=[-1,2,-1]
  const pts=p.map((pt,i)=>add(pt,0,-mode*unfold*75*a[i]))
  if(q<8.99){
    fade(c,(1-A(3.34,3.72)+E(6.9,7.22,7.72,8.18)),()=>{
      p.forEach((s,i)=>{
        const t=A(.08+.15*i,.36+.15*i)
        if((t>0&&q<6)||(i<2&&q>=6))pipe(c,s,lerp(s,p[(i+1)%3],t),w[i],q,i===2?gold:teal)
      })
    })
    fade(c,E(.41,.88,3.28,3.55),()=>{
      w.forEach((n,i)=>{
        if(n<.001)return
        const pos=add(mid(p[i],p[(i+1)%3]),i===2?0:i===0?-65:65,i===2?46:-36)
        math(c,+n.toFixed(2),...pos,31,i===2?gold:teal)
      })
      math(c,'Σ w = 1.8',mix(640,320,side),556,37,wine)
    })
    fade(c,1-unfold,()=>{
      for(const i of [0,2])fade(c,1-zoom,()=>tank(c,p[i],r,.5-amp/2+du*signal*3.4-.13*mode))
      const balanced=1-A(4.77,5.47),u=1-.19*balanced,v=.9+.21*balanced
      const level=.5+amp+du*signal*3.4+.26*mode
      if(separate>0)tank(c,add(p[1],120*separate,0),r,mix(level,(v-.7)/.52,separate),blue,ice)
      tank(c,add(p[1],-120*separate,0),r,mix(level,(u-.7)/.52,separate))
      fade(c,E(4.57,4.95,5.55,5.8),()=>{
        for(const [i,vv] of [u,v].entries()){
          const x=320+(i?120:-120)*separate
          math(c,i?'v':'u',x,126,43,i?blue:teal)
          math(c,vv.toFixed(2),x,484,38,i?blue:teal)
        }
      })
      fade(c,E(4.35,4.93,5.56,5.81),()=>{
        const end=K(4.35,563,4.93,711)
        dash(c,[525,310],[end,310])
        math(c,'f = 0.1 − u + u²v',947,205,42,teal)
        math(c,'g = 0.9 − u²v',947,286,42,blue)
        fade(c,A(5,5.31),()=>{
          math(c,'f = '+(.1-u+u*u*v).toFixed(2)+'       g = '+(.9-u*u*v).toFixed(2),947,390,36)
          fade(c,A(5.32,5.48),()=>math(c,'(u, v) = (1, 0.9)',947,482,40,wine))
        })
      })
    })
    fade(c,E(1.78,2.1,3.24,3.5),()=>{
      const X=t=>659+492*t,Y=(e,t)=>442-76*Math.exp(growth(e)*25*t)
      line(c,[659,101],[659,442],slate,2);arrow(c,[659,442],[1187,442],slate,2)
      math(c,'|Δu|',659,71,29);math(c,'t',1207,442,29)
      const t=A(2.06,2.91)
      path(c,[...seq(61,j=>[X(t*j/60),Y(2.7,t*j/60)]),...seq(61,j=>[X(t-t*j/60),Y(1.8,t-t*j/60)])],pale,0,true)
      dash(c,[X(t),Y(2.7,t)],[X(t),Y(1.8,t)],gold)
      for(const [i,e] of [1.8,2.7].entries()){
        const col=i?rose:teal
        reveal(c,z=>[X(z),Y(e,z)],t,col,5)
        fade(c,A(2.35,2.65),()=>label(c,i?'2 條   Two pipes':'3 條   Three pipes',1042,Y(e,.89)+(i?-72:77),24,col))
      }
      pulse(c,[X(t),Y(2.7,t)],A(2.9,3.39),rose,49)
    })
    fade(c,E(5.84,6.08,6.79,7.03),()=>{
      const X=a=>885+a*2130,Y=a=>283-a*2240
      line(c,[646,283],[1159,283],slate,2);line(c,[885,80],[885,552],slate,2)
      math(c,'Δv',885,55,28,blue);math(c,'Δu',1191,283,28,teal)
      dash(c,[X(du),283],[X(du),Y(dv)],teal);dash(c,[885,Y(dv)],[X(du),Y(dv)],blue)
      open(c,[885,283],6,gold)
      reveal(c,z=>{const [x,y]=evolve(0,z*20);return [X(x),Y(y)]},uniform,wine,3,260)
      math(c,'u = '+(1+du).toFixed(3)+'     v = '+(.9+dv).toFixed(3),322,479,33)
    })
    fade(c,E(7.04,7.46,7.89,8.27),()=>{
      for(const [i,d] of [.1,1].entries()){
        const col=i?blue:teal,y=230+143*i
        math(c,i?'Dᵥ = 1':'Dᵤ = 0.1',768,y,35,col)
        const x=891+283*d*mode
        arrow(c,[891,y],[x,y],col,6)
        for(let j=0;j<6;j++)dot(c,891+(x-891)*j/6,y,3,bg)
      }
      math(c,'Dᵥ / Dᵤ = 10',946,494,34,wine)
    })
    fade(c,unfold*(1-A(8.53,8.81)),()=>{
      line(c,[70,317],[570,317],slate,2)
      for(const [i,pt] of pts.entries()){
        const col=i===1?rose:teal
        arrow(c,p[i],pt,col,8);dot(c,...pt,8,col)
        math(c,a[i]>0?'+2':'−1',...add(pt,0,i===1?-38:36),34,col)
        math(c,'ABC'[i],p[i][0],519,30)
      }
      })
    fade(c,E(8.05,8.49,8.68,8.95),()=>{
        math(c,'L x = q x',905,235,54,ink)

    })
  }
}
// Turn the q of the tracked mode into the horizontal coordinate itself.
// The same numerical value drives the determinant, dot and sign test.
function roots(c,{q,A,E,K}){
  const val=Math.round(K(8.6,1.8,9.53,1.8,9.95,0,10.98,6,11.41,3.5,11.64,3.5,12.04,2,12.33,2,12.62,5,12.82,5)*100)/100
  const fold=A(12.86,13.57),focus=E(8.73,9.12,12.86,13.22)
  const y=464
  const m=A(8.6,9.27)
  fade(c,E(8.27,8.57,9.23,9.36),()=>math(c,'q = 1.80',...arc([905,344],[313,391],-71,m),41,teal))
  fade(c,A(8.76,9.36),()=>{
    const b=A(10.53,11.24)
    fade(c,b,()=>{
      const top=mix(184,129,fold),bottom=mix(446,464,fold)
      band(c,620,1178,top,bottom)
      math(c,'2 < q < 5',dx(3.5),mix(135,82,fold),38,wine)
    })
    axis(c,620,1178,y)
    math(c,'q',1208,y,32)
    fade(c,1-fold,()=>{
      line(c,[620,72],[620,464],slate,2);line(c,[620,zero],[1178,zero],muted,1.7)
      math(c,'det',620,49,29);math(c,'0',598,zero,23,muted)
      const Y=z=>zero-234*det(z)*(1-fold)
      const from=q<9.95?val:0,to=q<9.95?1.8:Math.max(1.8,K(9.95,0,10.98,6))
      const fn=t=>[dx(mix(from,to,t)),Y(mix(from,to,t))]
      const end=Math.min(5,to);if(end>2)path(c,[[dx(2),zero],...seq(81,k=>[dx(mix(2,end,k/80)),Y(mix(2,end,k/80))]),[dx(end),zero]],'#A12B4B39',0,true)
      path(c,seq(121,j=>fn(j/120)),teal,5)
      for(const z of [2,5])if(to>=z)open(c,[dx(z),zero],9,gold)
      const neutral=val===2||val===5,col=inBand(val)?rose:neutral?gold:teal
      line(c,[dx(val),zero],[dx(val),Y(val)],col,4)
      if(neutral)open(c,[dx(val),zero],14,gold)
      else dot(c,dx(val),Y(val),10,col)
      if(q>=11){
        const word=neutral?'中性   Neutral':inBand(val)?'正增長率   Positive rate':'衰減   Decay'
        label(c,word,901,529,28,col)
      }
    })
  })
  fade(c,focus,()=>{
    math(c,'J − q D',313,108,45,ink)
    const h=A(8.92,9.33)
    for(const i of [-1,1]){
      const x=313+i*216
      path(c,[[x-16*i,248-80*h],[x,248-80*h],[x,248+80*h],[x-16*i,248+80*h]],muted,3)
    }
    fade(c,h,()=>{
      for(const [j,row] of [['0.8 − 0.1q','1'],['−1.8','−1 − q']].entries())
        row.forEach((t,i)=>math(c,t,222+194*i,213+72*j,34,i===j?gold:ink))
      fade(c,A(9.35,9.45),()=>math(c,'q = '+val.toFixed(2),313,391,38,teal))
      fade(c,A(9.98,10.37),()=>math(c,'tr = −0.2 − 1.1q < 0',313,466,33,gold))
      fade(c,A(10.37,10.77),()=>math(c,'det = 0.1 (q − 2) (q − 5)',313,537,34,wine))
    })
  })
}

// One geometry serves the false alarm, the unresolved source and the miss.
// The tie at the original eigenvalue is represented by a double circle.
// The trajectories between the two sampled endpoints explain the split,
// they are not extra data rows.
function spectrum(c,{q,A,E,K}){
  const back=q>22&&q<30,miss=q>40,source=miss?1.25:.6
  const r=triangle(source),alt=triangle(.6,[2,0,0])
  const split=back?1:miss?A(50.19,50.89):A(18.09,18.89),redundant=miss||back?0:A(20.16,20.74)
  const rep=q>20&&q<21.55
  const phaseOut=E(20.73,21.42,23.28,24),clear=back?A(24.64,25.19):0
  const weights=r.weights.map((w,i)=>mix(mix(source,w,split),alt.weights[i],redundant))
  if(!back){
    const pts=tri.map((p,i)=>lerp(p,bridge[i],phaseOut))
    const h=miss?A(49.85,50.17):A(13.1,13.68)
    const drawn=pts.map(p=>lerp([318,311],p,h))
    fade(c,h,()=>{
      triangleGraph(c,drawn,weights.map(v=>mix(v,1,phaseOut)),q,at(h,.74,.98)*(miss?1:1-A(20.67,20.89)))
      fade(c,(miss?A(50.08,50.18):1)*(1-phaseOut)*(1-E(15.21,15.46,18,18.3)),()=>{
        math(c,'Σ w = '+fmt(3*source),318,551,35,wine)
      })
    })
  }
  fade(c,(1-phaseOut)*(1-clear),()=>{
    if(q>=13.57){
      const x=band(c,620,1178,129,464)
      math(c,'2 < q < 5',x(3.5),82,38,wine)
      axis(c,620,1178,464);math(c,'q',1208,464,32)
    }
    const zero=miss||back?1:A(14,14.42),tie=miss||back?1:A(14.43,14.98)
    const upper=mix(326,224,split),lower=386,q0=r.q[0]
    if(!back){
      fade(c,zero,()=>{
        line(c,[620,upper],[1178,upper],slate,2)
        dot(c,620,upper,8,teal)
        math(c,'0',620,upper-34,27,teal)
      })
      fade(c,tie,()=>{
        const pos=[dx(q0),upper]
        open(c,pos,15,teal);dot(c,...pos,8,teal)
        math(c,fmt(q0)+' × 2',pos[0],pos[1]-44,33,teal)
        if(q<15.23)for(const [i,p] of tri.entries()){
          const t=A(14.4+i*.09,14.92+i*.09)
          if(t>0&&t<1)fly(c,p,pos,58,t,teal,6)
        }
      })
    }
    if(split>0){
      line(c,[620,lower],[1178,lower],slate,2)
      for(let i=0;i<2;i++){
        const gap=Math.hypot(weights[0]-weights[1],weights[1]-weights[2],weights[2]-weights[0])/Math.SQRT2
        const val=redundant?Math.max(0,q0+(i?1:-1)*gap):r.s[i]
        const src=[dx(q0),upper],end=[dx(val),lower],tip=lerp(src,end,split)
        if(!back)dash(c,src,tip,i?wine:teal,2)
        fly(c,src,end,0,split,rose,10,true)
        fade(c,at(split,.74,1),()=>{
          math(c,fmt(val),end[0],end[1]+40,31,rose)
          if(i&&q>=19&&q<20)pulse(c,end,A(19.06,19.77),rose,53)
          if(miss&&q>51)pulse(c,end,A(51.05+i*.23,51.71+i*.22),gold,37)
        })
      }
      if(!back){
        const color=miss?gold:wine,t=miss?A(51,51.53):E(18.89,19.46,19.8,20.08)
        fade(c,t,()=>label(c,miss?'漏報    Miss':'誤報    False alarm',902,554,32,color))
        fade(c,rep?A(20.32,20.81):0,()=>math(c,'AB + AB',902,554,34,wine))
      }else{
        for(const [i,v] of r.s.entries()){
          const t=A(23.98+i*.22,24.55+i*.27)
          dash(c,[dx(v),lower-15],[dx(v),lower-130*t-15],gold)
          fade(c,t,()=>math(c,'?',dx(v),lower-130*t-46,45,gold))
        }
      }
    }
  })
  fade(c,E(15.24,15.59,17.65,18.08),()=>{
    for(let i=0;i<3;i++){
      const p=mid(tri[i],tri[(i+1)%3]),u=add(p,i===2?0:i===0?-52:52,i===2?-43:-87)
      fade(c,A(15.96+i*.15,16.32+i*.15),()=>math(c,'⅓',...u,28,gold))
      if(i===2)continue
      const hit=A(15.36+.41*i,15.75+.41*i),end=[177+i*282,546]
      fly(c,p,end,34,hit,teal,28)
      fade(c,hit,()=>label(c,i?'BC':'AB',...arc(p,end,34,hit),21,bg))
      fade(c,A(16.89+i*.16,17.29+i*.14),()=>math(c,'0.9',end[0]+65,546,34,teal))
    }
    fade(c,A(16.24,16.7),()=>math(c,'w / (k p)',893,394,30))
    fade(c,A(16.68,17.06),()=>math(c,'0.6 / (2 × ⅓) = 0.9',901,553,34,teal))
  })
}
const bridge=[[102,157],[102,422],[322,296],[748,157],[748,422],[528,296]]
function routes(c,{q,A,E}){
  const start=A(20.73,21.42),end=A(23.28,24)
  const left=tri.map((p,i)=>lerp(bridge[i],p,end))
  const extra=A(21,21.5)*(1-A(23.29,23.58))
  const pts=[...left,...bridge.slice(3).map(p=>lerp(q<21.42?lerp(tri[2],bridge[2],start):left[2],p,extra))]
  if(q>=21.42){
    const w=[1,1,1].map((v,i)=>mix(v,[.9,.9,0][i],end))
    triangleGraph(c,left,w,q,A(23.83,24))
  }
  fade(c,extra,()=>{
    for(const [a,b] of [[2,5],[3,4],[4,5],[5,3]])pipe(c,a===2?lerp(pts[a],pts[b],Math.min(.8,27/Math.max(1,206*extra))):pts[a],pts[b],1,q,a===2?gold:teal)
    for(let i=3;i<6;i++){
      open(c,pts[i],26*extra,teal);fade(c,at(extra,.75,1),()=>label(c,'ABCDEF'[i],...pts[i],26))
    }

    const w=A(21.42,21.97)*(1-A(23.11,23.31))
    for(const [a,b,u,col] of [[0,1,w,teal],[0,2,2*w,teal],[2,1,2*w-1,teal],[2,5,w,gold]]){
      if(u<=0)continue
      const p=lerp(pts[a],pts[b],.12),s=lerp(pts[a],pts[b],.88)
      line(c,p,lerp(p,s,sat(u)),col,a===0&&b===1?8:4)
      dot(c,...lerp(p,s,sat(u)),8,col)
    }
    fade(c,E(21.45,21.93,23,23.38),()=>{
      math(c,'R = 1',425,233,35,gold)
      math(c,'R = 2/3',188,486,33,teal)
      math(c,'w = 1',430,90,30,muted)
    })
    fade(c,E(21.9,22.5,22.89,23.04),()=>{
      math(c,'p = w R / (n − 1)',1023,188,36)
      for(const [i,p] of [[0,[425,296]],[1,[102,289]]]){
        const t=A(22.35+i*.18,22.77+i*.19)
        if(t<1)fly(c,p,[887,298+i*98],108,t,i?teal:gold)
        fade(c,t,()=>math(c,i?'AB     2/15':'CF     1/5',1023,298+i*98,37,i?teal:gold))
      }
    })
    fade(c,E(23.03,23.14,23.37,23.59),()=>math(c,'E[Lₛ] = L',1016,318,49,teal))
  })
}


// Unfold the triangle into the three heights of a unit, mean-zero profile.
// The same differences determine the square areas and the segment lengths.
function energies(c,{q,A,E,K}){
  const f=A(24.67,25.31)
  const angle=K(24,0,25.09,0,25.94,1.03,26.65,1.03,27.23,0,27.87,Math.PI/2)
  const z=profile(angle),e=energy(z,[.6,.6,.6]),s=energy(z,[.9,.9,0])
  const x=i=>118+202*i,origin=i=>[x(i),307]
  const p=tri.map((t,i)=>lerp(t,[x(i),307-z[i]*215],f))
  const transfer=A(27.71,28.42)
  const shrink=1-at(f,.07,.72)
  fade(c,shrink,()=>triangleGraph(c,p,[.9,.9,0],q,shrink))
  fade(c,1-shrink,()=>{
    line(c,[58,307],[576,307],slate,2)
    for(let i=0;i<3;i++){
      const v=p[i]
      line(c,origin(i),v,teal,10)
      dot(c,...v,12,teal)
      label(c,'ABC'[i],x(i),535,29)
      if(i<2)line(c,v,p[i+1],rose,4)
      else dash(c,v,p[0],gold)
    }
    // A right-angle projection converts a height difference into the side
    // of a square. Its two neighbours multiply and accumulate in the sum.
    fade(c,E(25.53,25.93,26.7,27.16),()=>{
      const idx=Math.min(2,Math.max(0,Math.floor((q-25.86)/.34)))
      const a=p[idx],b=p[(idx+1)%3],col=idx===2?gold:rose
      dash(c,a,[b[0],a[1]],col,2)
      line(c,[b[0],a[1]],b,col,6)
      for(let i=0;i<3;i++){
        const x=716+i*193,y=292,S=Math.abs(z[i]-z[(i+1)%3])*94
        const t=A(25.81+.32*i,26.23+.32*i),col=i===2?gold:rose
        const b=lerp(mid(p[i],p[(i+1)%3]),[x,y],t)
        box(c,b[0]-S*t/2,b[1]-S*t,S*t,S*t,col+'52')
        line(c,add(b,-S*t/2,0),add(b,S*t/2,0),col,4)
        fade(c,t,()=>math(c,['AB','BC','CA'][i],x,329,27,col))
      }
    })
    fade(c,E(25.2,25.78,27.49,27.87),()=>{
      math(c,'E = Σ wᵢⱼ (xᵢ − xⱼ)²',911,88,39)
    })
    const k=E(26.68,27.23,27.66,28.18)
    fade(c,k,()=>{
      const x=r=>704+(r-.5)*390
      line(c,[704,218],[1094,218],slate,3)
      for(const r of [.5,1,1.5]){
        line(c,[x(r),209],[x(r),227],ink,2)
        math(c,fmt(r),x(r),257,27)
      }
      line(c,[x(1),218],[x(s/e),218],gold,8)
      dot(c,x(s/e),218,11,gold)
      math(c,'Eₛ / E = '+(s/e).toFixed(2),x(s/e),165,31,gold)
    })
    for(const [i,val] of [e,s].entries()){
      const col=i?rose:teal,y=415+i*89,t=A(26.38+i*.18,26.98+i*.18)
      const old=[724+val*140,y],tip=lerp(old,i?[dx(2.7),379]:[dx(1.8),332],transfer)
      fade(c,t*(1-transfer),()=>{
        math(c,i?'Eₛ':'E',655,y,32,col)
        let x=724
        for(const j of [0,1,2]){
          const z2=(z[j]-z[(j+1)%3])**2,w=i?(j===2?0:.9):.6
          const h=t*140*z2*w
          if(h>0)box(c,x,y-8,h,16,col+['FF','AD','73'][j])
          x+=h
        }
        math(c,val.toFixed(2),old[0]+62,y,29,col)
      })
      if(!t)continue
      if(i)square(c,tip,col,10)
      else dot(c,...tip,10,col)
    }
  })
}
// Rank by rank a sample can only localise the source to an interval.
// Separate samples are discrete. Only a common weight scale is continuous.
function bounds(c,{q,A,E,K}){
  const down=A(32.05,32.78),strong=q>=33,singular=q>=34
  const res=singular?triangle(.6,[2,0,0]):strong?triangle(1,[2,2,1]):triangle(mix(.6,.2,down))
  const {e,s,bins,cert}=res
  const t=K(27.9,0,28.58,1,32.72,1,33,0,33.33,1,33.75,1,34,0,34.41,1)
  const place=A(28,28.48),spread=A(28.22,28.81),wide=A(28.68,29.16)
  const left=mix(620,485,wide),right=1178,x=v=>mix(left,right,v/6)
  const good=strong?A(33.24,33.72):A(31.06,31.69)
  const high=singular?0:strong?good:A(29.11,30.21)
  fade(c,place,()=>{
    band(c,left,right,115,481)
    math(c,'2 < q < 5',x(3.5),70,35,wine)
    axis(c,left,right,481);math(c,'q',1211,481,31)
    for(const i of [0,1]){
      const y=i?369:207
      line(c,[left,y],[right,y],slate,2)
      math(c,i?'2':'1',left-33,y,28,muted)
      if(!t)continue
      const bi=bins[i],end=[x(s[i]),y],mode=i?high:good
      if(bi&&mode>0){
        const a=i&&!strong?A(29.1,29.59):mode,b=i&&!strong?A(29.55,30.11):mode
        const lo=lerp(end,[x(bi[0]),y],t*a),hi=lerp(end,[x(bi[1]),y],t*b)
        const col=cert==='yes'&&i===1?wine:ink
        fade(c,mode*t,()=>{
          span(c,lo,hi,col,5)
          if(i){
            fade(c,a,()=>math(c,fmt(bi[0]),lo[0]-5,y-42,27,col,'right'))
            fade(c,b,()=>math(c,fmt(bi[1]),hi[0]+5,y-42,27,col,'left'))
            if(!strong){
              for(const [j,z] of [2,5].entries()){
                const a=E(30.08+j*.3,30.3+j*.3,30.51+j*.3,30.72+j*.3)
                fade(c,a,()=>open(c,[x(z),y],14,gold))
              }
            }
          }
        })
      }
      const h=lerp([dx(2.7),379],end,spread),orig=lerp([dx(1.8),332],[x(res.q[i]),y-32],spread)
      fade(c,t,()=>{
        square(c,h)
        fade(c,spread,()=>{
          math(c,fmt(s[i]),h[0],y+43,29,rose)
          fade(c,1-A(28.75,29.23),()=>dot(c,...orig,10,teal))
        })
      })
    }
  })
  fade(c,E(28.46,28.87,31.88,32.1),()=>{
    math(c,'ε = 0.5',227,103,38,gold)
    fade(c,A(28.92,29.4),()=>{
      math(c,'s / (1 + ε)',227,193,33)
      math(c,'2.7 / 1.5 = 1.8',227,244,31,teal)
    })
    fade(c,A(29.31,29.85),()=>{
      math(c,'s / (1 − ε)',227,329,33)
      math(c,'2.7 / 0.5 = 5.4',227,381,31,teal)
    })
    fade(c,1-A(31.86,32.05),()=>{
      fade(c,A(30.16,30.86),()=>math(c,'1.8 ≤ q ≤ 5.4',227,488,37,wine))
    })
  })
  if(q>=32){
    const pts=tri.map(([x,y])=>[234+.66*(x-318),292+.68*(y-250)])
    fade(c,A(32.1,32.33)*t,()=>{
      triangleGraph(c,pts,res.weights,q,1)
      math(c,'ε = '+fmt(e),234,99,38,gold)
      math(c,singular?'1 − ε = 0':strong?'k = 5':'w = '+fmt(.6-.4*down),234,504,33)
    })
  }
  const answer=q<32?A(31.39,31.78):q<33?A(32.69,32.91):q<34?A(33.4,33.84):A(34.34,34.88)
  fade(c,t*answer,()=>{
    const col=cert==='yes'?wine:cert==='no'?teal:gold
    label(c,outcome(cert,0)+'    '+outcome(cert,1),816,563,28,col)
  })
}

// One tray of actual fixed-seed evaluations. Row order is preserved when
// the marks move to their two denominators. Each method has its own rows.
function events(method,k){
  const n=[0,0]
  return baseCases(method,k).flatMap(row=>Array.from(row[7],(code,j)=>{
    const pos=code==='M'||code==='U',a=n[Number(pos)]++
    const cert=certify(row[6].map(z=>z*scales[j]),row[4])
    return {code,pos,a,cert}
  }))
}
const records=seq(2,m=>budgets.map(k=>events(m,k)))
const cases=(method,k)=>records[method][budgets.indexOf(k)]
function dotCode(c,p,code,t=1){
  if(t<=0)return
  if(code==='M')square(c,p,gold,8*t)
  else dot(c,...p,(code==='F'?8:6.5)*t,code==='F'?rose:code==='U'?blue:'#A29B90')
}
function ring(cx,cy,r,j){
  const u=tau*j/24-Math.PI/2
  return [cx+r*Math.cos(u),cy+r*Math.sin(u)]
}
// Ring edge count changes only on completion of each drawn edge.
// The faint long diagonals are the actual long links in the same seed.
function buildRing(c,g,cx,cy,r,basic,extra,scale=1){
  const p=seq(24,i=>ring(cx,cy,r,i))
  const groups=[[],[],[]]
  for(const a of g.edges)groups[Math.min(a[1]-a[0],24-a[1]+a[0],3)-1].push(a)
  const marks=[sat(basic*1.66),sat((basic-.6)/.4),extra]
  for(let i=2;i>=0;i--){
    const list=groups[i]
    for(const [k,[a,b,w]] of list.entries()){
      const t=sat(marks[i]*list.length-k)
      if(!t)break
      line(c,p[a],lerp(p[a],p[b],t),i===2?'#A12B4BA8':teal,scale*(1+w*1.05))
      if(t<1)dot(c,...lerp(p[a],p[b],t),5,gold)
    }
  }
  for(const pt of p){dot(c,...pt,7*scale,bg);dot(c,...pt,5.4*scale,ink)}
}
function tallyPosition(i,side,f){
  const row=Math.floor(i/10),j=i%10
  return lerp([624+j*58,97+row*24],[114+side*685+j*40,142+row*19],f)
}
function survey(c,{q,A,E,K}){
  const strip=A(36.85,37.59),collect=A(38.9,39.72)
  // From the three seeds to six replicates each, then ten weight scales.
  for(const [i,g] of graphs.entries()){
    const u=i?A(35.18+i*.1,35.64+i*.12):A(35.14,35.55)
    const cx=mix(235+i*405,198,strip),cy=mix(302,162+i*145,strip),r=K(36.8,153,37.2,54,37.59,61)
    const long=A(36.11+i*.09,36.59+i*.1)
    if(!i&&q<35.5){
      const t=A(34.94,35.49)
      fade(c,E(34.92,35.09,35.34,35.51),()=>tri.forEach(([x,y],k)=>{
        const a=[234+.66*(x-318),292+.68*(y-250)]
        fly(c,a,ring(cx,cy,r,[15,0,9][k]),43,t,teal,9)
      }))
    }
    fade(c,u*(1-A(38.87,39.16)),()=>{
      buildRing(c,g,cx,cy,r,A(35.48+i*.1,36.31+i*.07),long,mix(1,.51,strip))
      fade(c,E(35.41,35.9,36.81,37.22),()=>{
        math(c,'n = 24',cx,78,33,teal)
        math(c,'#'+g.seed,cx,520,28,ink)
        fade(c,long,()=>math(c,'m = '+g.edges.length,cx,566,27,wine))
      })
      fade(c,strip,()=>{
        label(c,'#'+g.seed,81,cy,23,teal)
        for(let j=0;j<6;j++){
          const t=A(37.16+i*.09+j*.035,37.59+i*.08+j*.043),p=[480,97+(6*i+j)*24]
          if(t>0)line(c,[cx+r,cy],lerp([cx+r,cy],p,t),slate,2)
          dot(c,...lerp([cx+r,cy],p,t),6,teal)
        }
      })
    })
  }
  fade(c,E(37.72,38.05,38.97,39.24),()=>{
    for(const [j,v] of scales.entries()){
      const t=A(37.82+.08*j,38.2+.08*j)
      fade(c,t,()=>math(c,fmt(v),624+j*58,58,22,muted))
    }
    math(c,q<38.52?'3 × 6 = 18':'3 × 6 × 10 = 180',865,571,34,wine)
  })
  const k=q<42.23?110:350,compare=A(40.96,41.68),focus=A(40,40.68)
  // The data are discrete. Switch the draw count only under the graphite
  // outlines, then let the recorded disagreements reappear in place.
  const inked=K(41.95,1,42.23,0,42.82,1,43.67,1,44,0)
  for(const method of [0,1]){
    if(method===1&&!compare)continue
    const arr=cases(method,k),row=group(method,k),col=method?blue:teal
    const center=294+685*method
    for(const [i,v] of arr.entries()){
      const j=i%10,h=Math.floor(i/10),dst=tallyPosition(i,method,collect)
      const f=method?A(40.93+.014*h,41.37+.018*h):A(37.78+.079*j+.008*h,38.06+.081*j+.009*h)
      if(!f)continue
      const p=lerp(method?tallyPosition(i,0,1):[480,97+24*h],dst,f)
      const bright=focus*inked*at(f,.1,1)
      fade(c,method?1-A(43.4,43.97):1,()=>{
        dot(c,...p,6,col+'66')
        fade(c,bright,()=>dotCode(c,p,v.code))
      })
    }
    const channel=method?compare*(1-A(43.4,43.97)):collect
    fade(c,channel,()=>{
      const name=method?'均勻   Uniform':'有效電阻   ER'
      label(c,name,center,61,28,col)
      fade(c,inked,()=>{
        // Arc length is the mean fraction of distinct edges retained.
        const fraction=row[2],t=method?compare:A(39.45,39.99)
        const a=[center-155,551],radius=30
        dot(c,...a,radius,slate,6)
        c.beginPath();c.arc(...a,radius,-tau/4,tau*(t*fraction-.25));c.lineWidth=7;c.strokeStyle=col;c.stroke()
        label(c,(fraction*100).toFixed(1)+'%',center-54,551,27,col)
        fade(c,focus,()=>math(c,row[4]+' / 180',center+119,552,30,rose))
      })
    })
  }
  fade(c,E(39.38,39.9,43.6,43.98),()=>{
    fade(c,inked,()=>math(c,'k = '+k,636,119,37,ink))
    fade(c,E(39.56,39.95,40,40.16),()=>pair(c,'保留的邊','Edges retained',899,312,teal,30))
    fade(c,E(40.07,40.47,40.84,41.22),()=>{
      math(c,'63 / 180',883,211,49,wine)
      pair(c,'不一致','Disagree',881,281,wine)
      math(c,'0 / 180',881,392,45,teal)
      pair(c,'有結論','Conclusive',881,459,teal)
    })
    fade(c,E(41.55,41.92,42.83,43.02)*inked,()=>{
      math(c,rowText(k),636,319,37,wine)
      pair(c,'不一致','Disagree',636,387,rose,24)
    })
    fade(c,E(43.04,43.35,43.59,43.98),()=>{
      pair(c,'保留的邊','Edges kept',636,305,teal,25)
      math(c,'≠',636,381,51,gold)
      for(const j of [0,1]){
        const p=[636,441]
        arrow(c,p,lerp(p,[294+j*685-54,522],A(43.19,43.69)),gold,3)
      }
    })
  })
}
function rowText(k){
  const x=group(0,k)[4],y=group(1,k)[4]
  return x+(x<y?' < ':' > ')+y
}
function denominators(c,{q,A,E,K}){
  const k=q<49.26?110:20,arr=cases(0,k),counts=group(0,k)
  const onset=A(43.95,44.31),all=A(44.19,44.91),casesIn=K(48.92,1,49.26,0,49.64,1)
  const focus=A(46,46.6),other=A(47.91,48.55),zoom=A(49.78,50.12)
  const pos=v=>[103+v.a%12*42,(v.pos?351:118)+Math.floor(v.a/12)*26]
  const bad=arr.findIndex(v=>v.code==='M')
  fade(c,1-zoom,()=>{
    for(const [i,v] of arr.entries()){
      const dest=pos(v),h=Math.floor(i/10),t=A(45+.015*h,45.63+.016*h)
      const start=arc(tallyPosition(i,0,1),dest,41,t)
      const p=lerp(start,[start[0],v.pos?576:39],zoom)
      const mask=v.pos?1-.68*focus*(1-other):1-.68*other
      fade(c,mask,()=>{
        dot(c,...p,6,v.pos?'#CCD3D9':'#D8CFC1')
        fade(c,onset*casesIn,()=>dotCode(c,p,v.code))
      })
    }
    fade(c,1-A(49.64,49.83),()=>label(c,'有效電阻   ER',293,61,28,teal))
    fade(c,casesIn*(1-A(49.64,49.83)),()=>math(c,'k = '+k,522,61,30))
    fade(c,1-A(44,44.29),()=>dot(c,139,551,30,slate,6))
    fade(c,onset*(1-A(45.57,45.97)),()=>{
      math(c,'63',804,220,64,rose)
      line(c,[736,269],[736+136*all,269],ink,4)
      fade(c,all,()=>{
        math(c,'180',804,326,56)
        math(c,'= 35%',1024,269,55,wine)
      })
    })
    fade(c,A(45.68,46.03)*(1-A(49.63,49.89)),()=>{
      for(const i of [0,1]){
        const y=197+i*225,col=i?gold:rose,den=i?84:96,j=i?counts[7]:counts[6]
        const t=i?other:1-.5*other
        fade(c,.36+.64*t,()=>{
          pair(c,i?'原圖有失穩':'原圖無嚴格失穩',i?'Original growth':'No original growth',797,y-49,i?blue:teal,26)
          fade(c,casesIn,()=>{
            math(c,j+' / '+den,799,y+48,46,col)
            if(i===0)fade(c,E(47,47.59,48.66,49),()=>math(c,'≈ '+(100*j/den).toFixed(1)+'%',1055,y+48,43,rose))
            else fade(c,other,()=>pair(c,'漏報','Miss',1044,y+39,gold,27))
          })
        })
      }
    })
  })
  if(bad>=0){
    const p=pos(arr[bad])
    const u=A(49.72,50.15)
    if(u>0&&u<1)fade(c,1-u,()=>fly(c,p,[318,312],136,u,gold,10,true))
    fade(c,casesIn*(1-zoom),()=>{
      dot(c,...p,16,bg);square(c,p,gold,10);pulse(c,p,A(49.51,49.99),gold,41)
    })
  }
}

function network(c,edges,cx,cy,r,fraction=1,angle=0){
  const xy=Array.from({length:24},(_,i)=>{
    const a=tau*i/24-Math.PI/2+angle
    return [cx+r*Math.cos(a),cy+r*Math.sin(a)]
  })
  const maxWeight=Math.max(...edges.map(e=>e[2]))
  const order=edges.filter(e=>e[2]>0).sort((a,b)=>short(a)-short(b))
  function short([i,j]){return Math.min(j-i,i+24-j)}
  for(const [k,[i,j,w]] of order.entries()){
    const u=sat(1+fraction*order.length-k)
    if(u<=0)break
    const col=short([i,j])<=2?teal:'#54858A'
    line(c,xy[i],lerp(xy[i],xy[j],u),col,1+w/maxWeight*2)
  }
  for(const p of xy){dot(c,...p,7,bg);dot(c,...p,5.4,ink)}
}
function caseChart(c,params,v=null,lang='both'){
  const local=lang==='en'||lang==='zh',en=lang==='en'
  const d=inspect(params),{graph:g,edges,v:o,s,q,bins,rank:r,e,cert,hit,alarm:a,kept}=d
  const col=cert==='?'?gold:cert==='no'?teal:rose
  const top=Math.max(6,Math.ceil(Math.max(...q,...s)*1.02))
  const left=579,right=1176
  const x=band(c,left,right,178,403,top)
  const tick=top<=8?1:top<=18?2:top<=33?5:10
  axis(c,left,right,403,top,tick)
  label(c,'q',1206,403,23)
  const caption=o.view?'單例 · 抽樣圖  /  Sampled':'單例 · 原圖  /  Original'
  label(c,local?(en?(o.view?'Sampled':'Original'):(o.view?'抽樣圖':'原圖')):caption,250,123,local?38:29,o.view?rose:teal)
  network(c,edges,249,325,148,1,v==null?0:.1*Math.sin(v))
  label(c,(o.view?kept:g.edges.length)+' / '+g.edges.length+(local?(en?' edges':' 條邊'):'   邊 · edges'),250,521,local?33:26)
  label(c,'#'+g.seed+'  ·  '+o.instance%6+'     × '+o.scale.toFixed(2),251,565,local?30:22,muted)
  label(c,(local?(en?(o.method?'Uniform':'ER'):(o.method?'均勻':'有效電阻')):(o.method?'均勻  Uniform':'有效電阻  ER'))+'   ·   k = '+o.draws,866,116,local?36:29)
  for(const [i,data] of [q,s].entries()){
    const y=i?278:205,co=i?rose:teal
    label(c,local?(i?(en?'Sample s':'抽樣 s'):(en?'Source q':'原圖 q')):i?'抽樣 s':'原圖 q',558,y,local?28:22,co,'right')
    line(c,[left,y],[right,y],slate,2)
    for(const z of data){
      if(i)box(c,x(z)-3,y-9,6,18,co)
      else dot(c,x(z),y,5.6,co)
    }
    const px=x(data[r])
    dot(c,px,y,15,bg)
    if(i)box(c,px-9,y-9,18,18,co)
    else dot(c,px,y,10,co)
    dot(c,px,y,15,gold,2)
  }
  const bin=bins[r]
  line(c,[x(q[r]),223],[x(s[r]),260],gold,2)
  label(c,'I '+(r+1),558,350,local?30:24,muted,'right')
  if(bin){
    const l=x(bin[0]),b=Math.min(right,x(bin[1]))
    line(c,[l,350],[b,350],ink,5)
    line(c,[l,340],[l,360],ink,4)
    if(bin[1]>top)path(c,[[b-14,341],[b,350],[b-14,359]],ink,4)
    else line(c,[b,340],[b,360],ink,4)
    dot(c,x(q[r]),350,8,teal)
  }else label(c,'ε ≥ 1',870,350,26,gold)
  label(c,'q = '+q[r].toFixed(3)+'      s = '+s[r].toFixed(3)+'      ε = '+e.toFixed(3),842,477,local?34:27)
  for(const [j,str] of [[0,verdict(hit,0)],[1,verdict(a,0)],[2,outcome(cert,0)]]){
    const x0=589+237*j
    const color=[teal,rose,col][j]
    if(j===2)box(c,x0-121,514,242,75,pale)
    if(local){
      const state=j===2?cert:(j?a:hit)?'yes':'no'
      const short=en?{yes:'Growth',no:'No growth','?':'Undecided'}:{yes:'有失穩',no:'無嚴格失穩','?':'未能判定'}
      label(c,short[state],x0,551,34,color)
    }else pair(c,str,[verdict(hit,1),verdict(a,1),outcome(cert,1)][j],x0,548,color,22)
  }
}
const values=budgets.map(k=>baseCases(0,k).map(z=>z[4]))
function audit(c,{q,A,E,K}){
  const x=i=>167+i*147,y=u=>503-91*u
  const med=budgets.map((k,j)=>[x(j),y(group(0,k)[3])])
  const sample=k=>values[k].map((v,j)=>[x(k)+(j%6-2.5)*14,y(v)])
  const open=A(54.92,55.72),fan=A(55.87,56.61),resolve=A(56.08,56.94)
  fade(c,A(52.28,52.51)*(1-open),()=>{
    for(const tick of [0,1,2,3,4]){
      const pt=[86,y(tick)]
      if(tick===0)line(c,pt,[1191,y(tick)],slate,2)
      else dash(c,pt,[1191,y(tick)],tick===1?gold:slate,1.6)
      math(c,tick,60,y(tick),24,muted)
    }
    math(c,'ε',88,63,33)
    budgets.forEach((k,i)=>math(c,k,x(i),542,26))
    math(c,'k',1196,542,29)
  })
  for(let i=0;i<7;i++){
    const z=sample(i)
    z.forEach((p,j)=>{
      const t=A(52+i*.07+j*.012,52.41+i*.065+j*.012)
      const origin=[dx(j%2?1.875:5.625),386]
      const pt=arc(origin,p,47,t)
      if(i===6&&open>0)return
      fade(c,t*(1-open),()=>dot(c,...pt,5.8,teal))
    })
  }
  fade(c,E(52.76,53.12,53.79,53.98),()=>{
    const a=sample(2)[7],tip=[750,245]
    const scale=.08+2.92*A(53.04,53.86)
    dot(c,...a,12,wine,3);dash(c,add(a,14,-9),tip,wine)
    math(c,'Eₛ / E = (α Eₛ) / (α E)',946,243,35,ink)
    math(c,'α = '+scale.toFixed(2),946,310,32,teal)
    label(c,'18 個樣本    18 samples',934,73,26,teal)
  })
  fade(c,E(53.94,54.21,54.96,55.43),()=>{
    const z=K(53.98,0,54.34,3,54.96,6),n=Math.min(5,Math.floor(z))
    const tip=lerp(med[n],med[n+1],z-n)
    path(c,[...med.slice(0,n+1),tip],wine,5)
    dot(c,...tip,9,wine)
    for(const j of [3,6]){
      if(z<j)continue
      line(c,med[j],add(med[j],0,-75),wine,2)
      math(c,group(0,budgets[j])[3].toFixed(3),...add(med[j],0,-99),30,wine)
    }
    label(c,'中位數    Median',927,88,26,wine)
  })
  // Every recorded evaluation is a separate point. Unsettled cases stay
  // on screen when the two methods and the other budgets are unfolded.
  if(q<54.9)return
  const detailed=(j,l)=>[129+44*l,78+27*j]
  const global=(m,k,j,l)=>[314+128*k+10*l,92+186*m+8*j]
  const origin=sample(6)
  const retract=A(57.71,58.41)
  for(const m of [0,1])for(let k=0;k<7;k++){
    const original=m===0&&k===6
    if(!original&&fan<=0)continue
    const data=cases(m,budgets[k])
    fade(c,original?1:fan,()=>{
      data.forEach(({cert},i)=>{
        const j=Math.floor(i/10),l=i%10
        const p=global(m,k,j,l)
        const a=original?lerp(origin[j],detailed(j,l),open):global(0,6,j,l)
        const z=lerp(a,p,fan)
        const col=cert==='?'?'#C3B4A4':cert==='yes'?wine:teal
        const u=sat(7*resolve-(6-k)-m*.44)
        const size=mix(mix(5.8,8,open),3.25,fan)
        const dest=ring(304,311,177,i%24)
        const t=at(retract-.15*(i%10)/10,0,.84)
        if(t===1)return
        const pt=lerp(z,dest,t)
        dot(c,...pt,size*(1-t),original||u>.5?col:slate)
        if(cert!=='?'&&u>0&&u<1)dot(c,...pt,size+1.4,ink,1.2)
      })
    })
  }
  fade(c,E(55.39,55.76,55.92,56.32),()=>{
    math(c,'ER      k = 700',895,144,35)
    math(c,'99.94%',895,243,53,teal)
    label(c,'保留的邊    Edges kept',895,294,25,teal)
    fade(c,A(55.57,55.92),()=>{
      math(c,'94 / 180',895,403,53,wine)
      label(c,'未能判定    Inconclusive',895,461,25,wine)
    })
  })
  fade(c,E(56.28,56.71,57.68,58.08),()=>{
    budgets.forEach((k,i)=>math(c,k,359+i*128,56,25))
    label(c,'有效電阻   ER',173,161,26,teal)
    label(c,'均勻   Uniform',173,348,25,blue)
    const total=summary.length*180,n=summary.reduce((s,r)=>s+r[5],0)
    fade(c,A(56.65,56.93),()=>{
      math(c,n+' / '+total.toLocaleString('en-US'),398,509,42,wine)
      label(c,'有結論    Conclusive',398,564,24,wine)
    })
    fade(c,A(57,57.31),()=>{
      math(c,n+' / '+n,714,509,42,teal)
      label(c,'吻合    Agree',714,564,24,teal)
    })
    fade(c,A(57.24,57.67),()=>{
      math(c,(total-n).toLocaleString('en-US'),1015,509,42,muted)
      label(c,'未能判定    Inconclusive',1015,564,23,muted)
    })
  })
}
function coda(c,{q,A,E,K}){
  const r=inspect({draws:700,scale:.2,view:0})
  const t=A(58.3,58.96),zoom=A(59.88,60.38)
  fade(c,A(57.95,58.48),()=>{
    const last=A(60.9,61.34),trial=inspect()
    // The final question returns to lab preset #11, a separate fixed case.
    // Keep the positions of all 24 nodes while removing unretained edges.
    if(!last)network(c,r.edges,304,311,177)
    else{
      const pts=seq(24,i=>ring(304,311,177,i))
      for(const [j,[a,b,w]] of trial.edges.entries()){
        const col=w?teal:rose
        fade(c,w?1:1-last,()=>line(c,pts[a],pts[b],col,w?1+7*w:3))
      }
      for(const p of pts){dot(c,...p,7,bg);dot(c,...p,5.4,ink)}
    }
    fade(c,1-A(60.71,61),()=>label(c,'原圖   #11    × 0.20',304,79,27,teal))
    fade(c,last,()=>{
      math(c,'#11    × 0.12      k = 110',304,79,31,wine)
      label(c,'67 / 99   邊   edges',304,554,30,teal)
    })
  })
  const h=r.q[r.rank],X=i=>596+i*25,Y=v=>504-v*120
  fade(c,E(58.12,58.49,59.89,60.16),()=>{
    line(c,[571,504],[1174,504],slate,2)
    for(const [i,v] of r.q.entries()){
      const u=sat(t*24-i)
      if(!u)continue
      const p=[X(i),mix(504,Y(v),u)],col=i===r.rank?wine:teal
      line(c,[X(i),504],p,col,4)
      dot(c,...p,i===r.rank?8:6,col)
    }
    fade(c,A(58.6,59.08),()=>{
      math(c,'q₁, … , q₂₃',871,81,34)
      label(c,'未證實加速    No speedup shown',863,562,25,gold)
    })
    fade(c,A(59.13,59.87),()=>{
      const p=[X(r.rank),Y(h)]
      line(c,p,[977,169],wine,2)
      math(c,'q ≈ '+h.toFixed(6),850,169,31,wine)
    })
  })
  fade(c,E(60.13,60.39,60.77,61.12),()=>{
    const v=A(60.09,60.86),start=lerp([X(r.rank),Y(h)],[659,437],zoom)
    const p=reveal(c,a=>[start[0]+432*a,start[1]-49*(Math.exp(growth(h)*25*a)-1)],v,rose,5)
    math(c,'|Δu|',642,103,30,teal)
    arrow(c,[640,491],[1158,491],slate,2)
    math(c,'t',1182,491,29)
    if(v>.8)math(c,'?',p[0]+51,p[1]-16,55,gold)
    label(c,'最終圖樣？   Final pattern?',877,555,26,gold)
  })
  const labCase=inspect(),a=labCase.q[labCase.rank],b=labCase.s[labCase.rank]
  fade(c,A(60.97,61.27),()=>{
    const x=band(c,594,1176,124,472)
    axis(c,594,1176,472)
    math(c,'2 < q < 5',x(3.5),82,34,wine)
    const p=[x(a),202],d=[x(b),324]
    dot(c,...p,10,teal)
    math(c,a.toFixed(3),p[0]-28,p[1],31,teal,'right')
    const f=A(61.23,61.65)
    dash(c,p,lerp(p,d,f),gold)
    fly(c,p,d,0,f,rose,10,true)
    fade(c,f,()=>math(c,b.toFixed(3),d[0]+31,d[1],31,rose,'left'))
    fade(c,A(61.55,61.92),()=>{
      const box=labCase.bins[labCase.rank]
      arrow(c,[x(box[0]),408],[1176,408],ink,4)
      line(c,[x(box[0]),398],[x(box[0]),418],ink,4)
      label(c,'未能判定    Inconclusive',890,559,26,gold)
    })
  })
}
export function draw(c,s){
  c.save();c.lineCap='round';c.lineJoin='round'
  if(s.params)caseChart(c,s.params,null,s.lang)
  else{
    const v=phase(offsets[s.chapter]+s.cue+s.u),{q,A,E}=v
    if(q<9)fade(c,1-A(8.89,9),()=>reaction(c,v))
    if(q>=8.54&&q<13.57)roots(c,v)
    if(q>=13.1&&q<21.42||q>23.28&&q<25.19)spectrum(c,v)
    if(q>=20.73&&q<24)routes(c,v)
    if(q>=24&&q<28.72)fade(c,1-A(28.1,28.72),()=>energies(c,v))
    if(q>=28&&q<35.41)fade(c,1-A(34.84,35.41),()=>bounds(c,v))
    if(q>=34.88&&q<44)survey(c,v)
    if(q>=44&&q<50.31)denominators(c,v)
    if(q>=49.75&&q<52.29)fade(c,E(49.75,49.99,52.04,52.28),()=>spectrum(c,v))
    if(q>=52&&q<58.42)audit(c,v)
    if(q>=57.95)coda(c,v)
  }
  c.restore()
}
