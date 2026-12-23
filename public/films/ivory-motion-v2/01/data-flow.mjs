// A material coordinate f follows the pipe out to a graph and back.
const ink='#FFF3E7', muted='#C8C0CC', plum='#BCACFF', teal='#60DDCA', rose='#FF88A4',
  gold='#FFD27A', rule='#514658', wine='#7A1E3A', paper='#17141C'
const {sin,cos,PI,abs,sqrt,exp}=Math, tau=PI*2
const sat=t=>Math.min(1,Math.max(0,t)), lerp=(a,b,r)=>a+(b-a)*r
const E=(x,a,b)=>{let r=sat((x-a)/(b-a));return r*r*r*(10+r*(-15+6*r))}
const blend=(p,q,a)=>[lerp(p[0],q[0],a),lerp(p[1],q[1],a)]
const pt=(cx,cy,r,a)=>[cx+r*cos(a),cy+r*sin(a)]
const dot=(g,p,c,r=6)=>{g.circle(...p,r+2,paper);g.circle(...p,r,c)}
function tail(g,fn,t,col,n=20){
  for(let i=n;i>0;i--){
    const a=fn(Math.max(0,t-i*.0036)),b=fn(Math.max(0,t-(i-1)*.0036))
    g.fade((1-i/(n+1))*.85,()=>g.line(...a,...b,col,1.5+6*(1-i/n)))
  }
}
function bracket(g,a,b,y,c){
  g.line(a,y,b,y,c,2)
  for(const x of [a,b])g.line(x,y-8,x,y+8,c,2)
}
// Constant curvature along the material axis. A single similarity transform
// fits the arc and all sampled temperatures in the same camera.
export function pipe(open,shift=0){
  const k=1-open,angle=-k*PI/2,c=cos(angle),s=sin(angle)
  const local=(f,h=0)=>{
    const a=(f-.5)*tau*k
    if(k<1e-7)return [(f-.5)*tau*170,-h]
    const x=(170/k+h)*sin(a),y=170/k*(2*sin(a/2)**2-sin(k*PI/2)**2)-h*cos(a)
    return [c*x-s*y,s*x+c*y]
  }
  let lo=Infinity,hi=-Infinity,left=Infinity,right=-Infinity
  for(let i=0;i<=120;i++){
    const [x,y]=local(i/120)
    lo=Math.min(y,lo);hi=Math.max(y,hi);left=Math.min(x,left);right=Math.max(x,right)
  }
  const scale=Math.min(1.08,357/Math.max(1,hi-lo),(1000-380*k*(1-k))/(right-left)),cx=640-302*shift
  return (f,h=0)=>{
    const [x,y]=local(f,h)
    return [cx+scale*(x-(left+right)/2),309+scale*(y-(lo+hi)/2)]
  }
}
export function signal(q){
  const open=E(q,.10,.94)-E(q,3.30,4.18),shift=E(q,3.82,4.53)
  const add=E(q,2.02,2.35)*(1-E(q,3.85,4.4)),mode=E(q,6.04,6.75)
  const scale=lerp(40,126,open**4),axis=pipe(open,shift)
  const value=f=>lerp(cos(tau*f),cos(2*tau*f),mode)
  const r=f=>.30*add*cos(8*tau*f)
  const tip=f=>axis(f,scale*(value(f)+r(f)))
  return {open,shift,scale,add,mode,axis,value,r,tip}
}
function band(g,axis,tone,amp,count=160){
  for(let j=0;j<count;j++){
    const f=j/count, f2=(j+1)/count
    const h=tone(f),h2=tone(f2),c=h>=0?rose:plum
    g.fade(.1+.45*abs(h),()=>g.path([axis(f),axis(f2),axis(f2,h2*amp),axis(f,h*amp)],c,0,true))
  }
}
function wave(g,q){
  const {line,math,fade,curve}=g
  const {axis,scale,value,add,mode,tip,open,shift}=signal(q)
  const a=E(q,.83,1.18)*(1-E(q,3.05,3.49)),b=E(q,2.02,2.43)
  const scan=E(q,1.98,2.97),part=f=>axis(f,value(f)*scale),step=E(q,.65,1.95)
  const thread=f=>{
    const p=part(f)
    line(...axis(f),...p,teal,4);dot(g,axis(f),ink,4)
    if(add>.001){line(...p,...tip(f),rose,5);dot(g,p,teal,4)}
    dot(g,tip(f),gold,7)
  }
  curve(f=>axis(f),rule,2.5,220)
  fade(1-E(q,1.3,2.08),()=>band(g,axis,value,scale))
  fade(a,()=>{
    for(let i=0;i<=4;i++){
      const [x,y]=axis(i/4)
      line(x,y-6,x,y+6,muted,1.6)
      math(['0','π/2','π','3π/2','2π'][i],x+(i===1?-39:i===3?39:0),y+31,24,muted)
    }
    const x=640-132*b
    math('cos θ',x,69,41,teal)
    fade(b,()=>math('+   0.3 cos(8θ)',x+217,69,39,rose))
  })
  fade(.65*open,()=>{
    for(let i=0;i<=64;i++){
      const f=i/64
      if(f<=step)line(...axis(f),...part(f),teal+'50',1.5)
    }
  })
  curve(part,teal,4.5,270)
  fade(1-E(q,1.88,2.02),()=>{tail(g,part,step,gold);thread(step)})
  if(add>.00001){
    for(let i=0;i<=128;i++){
      const f=i/128
      if(f<=scan)line(...part(f),...tip(f),rose+'77',1.6)
    }
    curve(x=>tip(x*scan),rose,4.6,390)
    fade(1-E(q,3.00,3.48),()=>thread(scan))
    fade(E(q,2.91,3.19)*(1-E(q,3.33,3.62)),()=>math('A  =  ?',640,551,42,gold))
  }
  if(q<.8)for(const f of [0,1])fade(1-E(q,.32,.73),()=>{line(...axis(f,-15),...axis(f,56),gold,3);dot(g,axis(f),gold,6)})
  if(q<3.8)return
  const cx=640-302*shift
  fade(E(q,4.02,4.79),()=>{
    line(cx-221,309,cx+221,309,muted,1.7);line(cx,103,cx,514,muted,1.5)
    math('−1',cx-184,346,23,muted);math('1',cx+184,346,23,muted)
  })
  for(let j=0;j<8;j++){
    const f=j/8,p=axis(f),t=tip(f),u=value(f)
    fade(E(q,4.01+j*.055,4.23+j*.055),()=>{
      line(...p,...t,muted,2)
      fade(E(q,4.33+j*.05,4.85+j*.05)*(j===0||j===4?.88:.30),()=>line(cx,p[1],p[0],p[1],plum,3))
      dot(g,p,plum,5)
      dot(g,t,abs(u)<.002?muted:u>0?rose:plum,8)
    })
  }
  fade(E(q,4.51,4.84)*(1-E(q,5.38,5.68)),()=>{
    const f=.5*E(q,4.61,5.46),p=axis(f)
    line(cx,p[1],...p,gold,3.4);line(...p,p[0],309,gold,1.8,true)
    dot(g,p,gold,6)
  })
  fade(E(q,4.34,4.93),()=>{
    math('cos θ',cx,558,32,plum)
    const x=935,y=308,mult=E(q,5.08,5.82),combine=E(q,7,7.79),frac=E(q,8,8.67)
    const r=165*(1-.22*frac)
    const sumReveal=E(q,5.39,5.99)*(1-E(q,7.46,7.99))
    fade(sumReveal,()=>{
      const X=i=>680+48*i
      const drawY=536, amount=E(q,5.39,5.99)
      line(654,drawY,1040,drawY,rule,1.8)
      for(let i=0;i<8;i++){
        const v=value(i/8)*cos(tau*i/8)
        const p=blend(tip(i/8),[X(i),drawY-47*v],amount)
        line(...blend(tip(i/8),[X(i),drawY],amount),...p,v>=0?rose:plum,4)
        dot(g,p,abs(v)<.002?muted:v>0?rose:plum,abs(v)<.002?3:5)
      }
      fade(E(q,5.76,5.99),()=>math('Σ = '+(4*(1-mode)).toFixed(2),1137,drawY,28,ink))
    })
    // The two nonzero products of the second mode meet head to tail.
    for(let j=0;j<2;j++){
      const sign=j?-1:1,t=lerp(sign,1,mode),val=sign*lerp(1,t,mult),col=j?plum:rose
      const a=axis(j*.5),to=[x+(j?combine*r:0),y+(j?1:-1)*(92-81*combine)-67*frac]
      const moveOut=E(q,4.34+.16*j,4.86+.13*j)
      const start=blend([cx,309],to,moveOut),end=blend(a,[to[0]+r*val,to[1]],moveOut)
      fade((1-E(q,7.94,8.21))*.98,()=>{
        g.arrow(...start,...end,col,6);dot(g,start,col,4)
        fade(moveOut*(1-E(q,7.01,7.37)),()=>{
          const factor=lerp(1,t,mult)
          const label=mult<.02?(j?'−1':'+1'):(factor>.999?'(+1)':factor<-.999?'(−1)':'('+factor.toFixed(2)+')')+' × '+(j?'(−1)':'(+1)')
          math(label,x,to[1]-55,28,col)
        })
      })
    }
    fade(E(q,5.08,5.83)*(1-combine),()=>{
      math('u · cos θ',935,65,36,ink)

    })
    fade(combine,()=>{
      const Y=lerp(410,262,frac)
      math('Σ uᵢ cos θᵢ',872,Y,36,ink)
      math('=',1030,lerp(Y,301,frac),36,ink);math('0',1092,Y,36,rose)
      fade(E(q,8.46,8.78),()=>{
        line(770,301,967,301,ink,2);line(1072,301,1111,301,ink,2)
        math('Σ cos² θᵢ',872,341,36,plum);math('4',1092,341,36,plum)
        math('A',706,302,44,ink);math('=',745,302,32,ink)
      })
    })
  })
}
function opening(g,q,row){
  const {math,line,fade}=g
  const reveal=E(q,4.12,4.91),intoPipe=E(q,6.25,7.18),choose=E(q,1.12,2.01)
  const data=[256,512,1024].map(n=>row(n,64))
  const xMean=v=>164+961*(v-.172)/.028
  const X=(i,k)=>lerp(412+521*k,xMean(k?data[i].late:data[i].full),reveal)
  const Y=(i,k)=>162+148*i+(k-.5)*reveal*48
  const axis=pipe(0),focus=E(q,2.87,3.65)*(1-E(q,4,4.35))
  fade(1-E(q,6.04,6.58),()=>{
    fade(choose*(1-E(q,3.88,4.12)),()=>{
      math('[ 0, T ]',412,60,33,teal);math('[ T/2, T ]',933,60,33,rose)
      fade(E(q,2,2.54)*(1-focus),()=>math('?',669,68,48,gold))
    })
    fade(E(q,4.46,4.92),()=>{
      line(156,85,1152,85,rule,2)
      for(let i=1;i<4;i++){
        const v=.17+.01*i,x=xMean(v)
        line(x,78,x,92,muted,2);math(v.toFixed(2),x,51,i===3?37:26,i===3?gold:muted)
      }
      line(1125,94,1125,508,gold,3,true)
      fade(E(q,5,5.68),()=>{
        const a=xMean(data[2].late)
        line(a,494,a,541,rose,1.8);bracket(g,a,1125,541,rose)
        math('−13.78%',641,570,31,rose)
      })
    })
    for(const [i,d] of data.entries()){
      const seen=E(q,-.28+i*.30,.34+i*.30),w=210*2**i
      fade(seen,()=>{
        math('T = '+d.n,lerp(124,56,reveal),Y(i,0)-25+25*reveal,lerp(25,21,reveal),muted,'left')
        fade(1-choose,()=>{
          const a=293,y=Y(i,0),b=a+seen*w
          line(a,y,b,y,teal,5)
          const r=8*2**i
          for(let j=0;j<=r*seen;j++){const x=a+w*j/r;line(x,y-8,x,y+8,teal,1.8)}
          dot(g,[b,y],teal,8);fade(E(q,.32+i*.3,.48+i*.3),()=>line(a+w*.5,y-16,a+w*.5,y+16,rose,4))
        })
      })
    }
    for(let j=0;j<2;j++){
      const t=E(q,1.87+.23*j,2.53+.27*j),x=412+521*j
      fade(E(q,1.87+.23*j,2.18+.23*j)*(1-E(q,2.76,3.08)),()=>{
        const y=162+t*296
        line(x-125,162,x-125,y,j?rose:teal,2)
        dot(g,[x-125,y],j?rose:teal,7)
      })
    }
    fade(focus,()=>{
      line(1051,310,1072,310,rose,2);line(1072,310,1072,458,rose,2);line(1072,458,1051,458,rose,2)
      math('Δ = 0.000027',941,551,33,rose)
    })
    fade(E(q,5.99,6.35),()=>math('Wang & Xu',760,273,34,ink))
  })
  for(const [i,d] of data.entries())for(let k=0;k<2;k++){
    const u=E(q,.92+.08*i+.30*k,1.48+.08*i+.30*k),col=k?rose:teal
    if(u<=0)continue
    const x=X(i,k),y=Y(i,k),w=210*2**i
    const s=blend([293+w*(k?.75:.5),162+148*i],[x,y],u)
    const a=blend(s,axis((i+k*3)/6),intoPipe)
    fade(u*(1-E(q,6.87,7.17)),()=>{
      fade((1-u)*2,()=>line(a[0]-w*(k?.25:.5)*(1-u),a[1],a[0]+w*(k?.25:.5)*(1-u),a[1],col,6))
      fade(E(u,.45,.99)*(1-E(q,6.08,6.48))*(1-E(q,4.05,4.27)+E(q,4.80,4.99)),()=>{
        const v=k?d.late:d.full
        const nx=lerp(x,x+119,reveal)
        math(v.toFixed(6),nx,y-30+30*reveal,lerp(43,30,reveal),col)
        fade(1-reveal,()=>line(x-92,y+3,x+92,y+3,col+'88',2))
      })
      dot(g,a,col,6+3*focus*k*Math.min(i,1))
    })
  }
}
function pipeIntro(g,q){
  const {curve,line,fade,math}=g
  const show=E(q,6.38,7.14),aside=E(q,7.66,8.4)*(1-E(q,12.31,12.98))
  const axis=pipe(0,aside),fine=E(q,7.27,7.99)*(1-E(q,12.29,12.89))
  const field=f=>cos(tau*f)+fine*.30*cos(8*tau*f),f0=(q-7)*.46
  fade(show,()=>{
    curve(f=>axis(f*show),rule,3,160)
    band(g,axis,field,40)
    curve(f=>axis(f,field(f)*40),teal,4,256)
    fade(1-E(q,12.49,12.99),()=>{
      for(let i=0;i<48;i++){
        const level=i%4===0?1:i%2===0?E(q,7.15,7.65):E(q,7.54,8)
        const f=i/48
        fade(level,()=>{
          const a=axis(f),b=axis(f,40*field(f))
          line(...a,...b,ink+'61',1.5);dot(g,a,ink,3.4)
        })
      }
      const locus=f=>axis(f,field(f)*40)
      tail(g,locus,f0,gold);dot(g,locus(f0),gold,7)
    })
    fade(E(aside,.65,1),()=>{
      const k=E(q,8.11,8.91),double=E(q,11,11.95),refine=E(q,10,10.94)
      const w=115*2**(-4/3*(refine+double)),x0=689
      const n=Math.floor(472/w)
      line(x0,208,x0+475,208,rule,2)
      for(let j=0;j<=n;j++){
        const x=x0+j*w
        fade(k,()=>line(x,195,x,221,j<2?plum:muted,2))
      }
      dot(g,[x0,208],plum);dot(g,[x0+w*k,208],plum)
      line(x0,208,x0+w*k,208,plum,5)
      bracket(g,x0,x0+w*k,166,plum)
      math('τ',x0+w*k/2,135,32,plum)
      fade(k,()=>{math('τ = 4 / N',906,273,34,plum);math('4/3',989,257,21,plum)})
      fade(E(q,8.95,9.47),()=>{
        const d=E(q,9.02,9.88),x=x0+229*d
        line(x0,417,x,417,teal,5)
        line(x,417,x+229*double,417,rose,5)
        for(const j of [x0,x,x+229*double])line(j,405,j,429,muted,2)
        math('0',x0,463,25,muted)
        fade(d,()=>math('256',x,462,27,teal))
        fade(double,()=>math('512',x+229,462,27,rose))
        dot(g,[x+229*double,417],double>0?rose:teal)
        fade(1-double,()=>math('T = 256',819,375,32,teal))
        fade(double,()=>math('T = N',1043,375,32,rose))
        fade(E(q,11.91,12.34),()=>math('?',1041,503,42,rose))
      })
    })
  })
}
function vectors(g,q){
  const {fade,curve,line,arrow,math,circle}=g,cx=338,cy=309,r=178.5
  const release=E(q,9.01,9.64),spin=E(q,9.05,10.94)
  const theta=Math.atan(.5)+tau*spin, px=cx+r*cos(theta),py=cy-r*sin(theta)
  const x=sqrt(.05)*cos(theta),z=sqrt(.05)*sin(theta)
  fade(1-E(q,9,9.33),()=>wave(g,9))
  fade(release,()=>{
    circle(cx,cy,r,rule,2)
    line(cx-225,cy,cx+247,cy,muted,1.5);line(cx,93,cx,515,muted,1.5)
    const locus=t=>pt(cx,cy,r,-Math.atan(.5)-t*tau)
    tail(g,locus,spin,teal,26)
    arrow(cx,cy,px,py,teal,6)
    dot(g,[px,py],teal,7)
    const project=E(q,10,10.4)
    fade(project,()=>{
      line(px,py,px,lerp(py,cy,project),gold,2.3,true)
      line(cx,cy,lerp(cx,px,project),cy,gold,6)
      dot(g,[px,cy],gold,5)
      math('A = '+x.toFixed(3),cx,559,34,gold)
    })
    const balance=E(q,10.88,11.36)
    const w=E(q,9.34,9.99),S=f=>[659+517*f,318-608*sqrt(2)*(x*cos(f*tau)-z*sin(f*tau))]
    fade(1-balance,()=>{
      line(657,318,1187,318,rule,2)
      curve(f=>S(f*w),teal,4,168)
      dot(g,S(w),teal,6)
      fade(project,()=>{
        curve(f=>[659+517*f,318-608*sqrt(2)*x*cos(f*tau)],gold,2.8,140)
        line(px,cy,659,318,rule,1.5,true)
        line(659,318,...S(0),gold,4)
        dot(g,S(0),gold,6)
      })
      fade(w,()=>math('√2 (x cos θ − z sin θ)',908,78,36,ink))
    })
  })
  const a=E(q,11.01,11.34),b=E(q,11.34,11.63),d=E(q,11.63,12)
  const O=[1118,311],U=[1022,119],V=[638,311]
  for(const [from,to,t,col] of [[O,U,a,plum],[U,V,b,teal],[V,O,d,rose]]){
    if(t===0)continue
    const end=blend(from,to,t)
    arrow(...from,...end,col,5);dot(g,end,col,6)
  }
  fade(a,()=>math('½ (−z, x)',1140,157,28,plum))
  fade(b,()=>math('−(x, z)',752,158,29,teal))
  fade(d,()=>{
    math('1/4',879,353,31,rose)
    math('x + z/2 = 1/4       z = x/2',885,438,32,ink)
    fade(E(q,12,12.65),()=>math('A = 1/5',888,533,47,gold))
  })
}
// Track an alternating stencil through the odd periodic grid.
function samples(g,q){
  const {fade,line,math,curve,arrow}=g
  const fold=E(q,4.07,5.12),extra=E(q,3.54,4.42),shrink=E(q,3.31,4.23)
  const axis=pipe(1-fold,E(q,4.81,5.46))
  const count=8+9*shrink,mask=E(q,.95,1.44)*(1-E(q,3.01,3.48))
  const k=E(q,4.32,5.22),stride=E(q,2.18,2.93)
  const point=(i,amp=0)=>axis(i/count,amp)
  const dev=i=>-cos(PI*i*(1-k/17))
  const power=E(q,6.24,7.78),attenuation=exp(-.25*power)
  const dots=i=>point(i,dev(i)*lerp(89,41,shrink)*attenuation)
  const m=E(q,5.26,5.84)*4
  const close=E(q,8.04,8.92)
  const n=8+8*extra+k
  fade(1-close,()=>{
    curve(f=>point(f*n),rule,2,184)
    curve(f=>dots(f*n),plum,3.6,300)
    for(let i=0;i<=16;i++){
      const active=E(q,-.27+i*.086,.21+i*.086)
      fade(i<9?active:E(extra,(i-9)/8,(i-8)/8),()=>{
        const a=point(i),b=dots(i),col=dev(i)>0?rose:teal
        const cover=mask*Math.max(0,1-abs(i-3-stride)*1.3)
        line(...a,...b,col+'77',2.3)
        dot(g,b,col,lerp(8,5,shrink))
        fade((1-shrink)*(1-cover),()=>math(i%2?'21':'19',b[0],b[1]+(i%2?-49:49),33,col))
      })
    }
    fade(mask,()=>{
      const p=point(3+stride)
      g.rect(p[0]-31,p[1]-111,62,222,paper);g.circle(...p,39,paper);g.circle(...p,39,gold,2.6)
      math('?',...p,44,gold)
      for(let i=0;i<2;i++){
        fade(i?stride:1-stride,()=>{
          const a=dots(i+2),b=dots(i+4)
          arrow(a[0]+12,a[1],b[0]-12,b[1],gold,4)
          dot(g,a,gold,8);dot(g,b,gold,8)
          fade(i?E(stride,.5,1):1-E(stride,0,.5),()=>math(i?'21 − 21 = 0':'19 − 19 = 0',640,528,39,gold))
        })
      }
    })
    fade(E(q,3,3.32)*(1-shrink),()=>{
      const [x,y]=dots(4),[u,v]=dots(5)
      line(x,y,u,y,muted,2,true);arrow(u,y,u,v+14,gold,4)
      math('|21 − 19| = 2',640,536,38,gold)
    })
    fade(E(q,4.93,5.35)*(1-E(q,5.85,6.3)),()=>{
      const f=u=>[674+493*u,309+129*cos(tau*8*(m+2*u)/17)]
      curve(f,plum,4,100)
      line(674,309,1167,309,rule,2)
      for(let j=0;j<=2;j++){
        const a=dots(m+j),b=f(j/2)
        line(b[0],309,...b,muted,2,true)
        dot(g,a,j===1?plum:gold,7)
        dot(g,b,j===1?plum:gold,8)
      }
      bracket(g,674,1167,492,gold)
      math('16/17 × 2π',920,546,34,gold)
      math('k = 8',338,63,35,plum)
    })
    fade(E(q,6.09,6.34),()=>{
      const X=t=>698+401*t,Y=p=>486-324*p
      line(X(0),113,X(0),508,muted,2)
      line(X(0),486,X(1)+46,486,muted,2)
      math('1',668,Y(1),24,muted);math('1',X(1),518,24,muted);math('t',1170,486,32,muted)
      for(const [rate,col] of [[1,teal],[4,plum],[9,muted],[.25,rose]]){
        const P=t=>[X(t),Y(exp(-rate*t))]
        curve(f=>P(power*f),col,rate<1?5:2.4,92)
        dot(g,P(power),col,rate<1?7:4)
        fade(power,()=>math(rate===.25?'0.779':rate===1?'k = 1':rate===4?'2':'3',rate>=4?X(rate===4?.54:.23):1167,rate>=4?Y(exp(-rate*(rate===4?.54:.23)))-22:Y(exp(-rate)),26,col))
      }
      math('k = N',338,64,34,rose);math('exp(−t / 4)',894,110,34,rose)
    })
  })
  // Keep the same centre and radius when shifting from the grid to a phase plane.
  fade(close,()=>g.circle(338,309,178.5,rule,2))
  fade(close,()=>orbit(g,q))
}
function orbit(g,q){
  const {math,arrow,line,curve,fade}=g
  const h=1.05+.29*E(q,11.03,11.93),a=h*E(q,9,9.92)
  const half=E(q,10,10.38),step=E(q,10.38,10.99),rise=E(q,12,12.96)
  const x=338,y=309,r=178.5
  const origin=[x,y],start=[x+r,y],tip=pt(x,y,r,-a)
  const pred=[x+r,y-r*h*half/2],end=[x+r*(1-step*h*h/2),y-r*h*step]
  line(98,y,603,y,rule,1.6);line(x,69,x,534,rule,1.6)
  curve(u=>pt(x,y,r,-a*u),teal,5,100)
  arrow(...origin,...tip,teal,4)
  dot(g,tip,teal,6);dot(g,start,ink)
  fade(half,()=>{
    line(...origin,...pred,gold,2,true)
    arrow(...start,...pred,gold,4);dot(g,pred,gold)
    const v=[pred[0]-h*h*r*.23*step,pred[1]-r*h*.46*step]
    arrow(...pred,...v,gold,3.5)
  })
  fade(step,()=>{
    line(...origin,...end,rose,2,true)
    arrow(...start,...end,rose,5);dot(g,end,rose,7)
    const len=Math.hypot(end[0]-x,end[1]-y)
    if(len>r)line(...blend(origin,end,r/len),...end,rose,5)
  })
  const graph=E(q,11.83,12.15)
  fade(1-graph,()=>{
    math('r = 1',913,173,42,teal)
    fade(half,()=>math('(1, h/2)',913,254,33,gold))
    fade(step,()=>{
      math('(1 − h²/2, h)',913,340,37,rose)
      math('r² = 1 + h⁴/4',913,433,42,rose)
      math('h = '+h.toFixed(2)+'     r = '+sqrt(1+h**4/4).toFixed(3),913,512,28,muted)
    })
  })
  fade(graph,()=>{
    const point=t=>[670+481*t,489-47*exp(2*t)]
    line(670,489,1182,489,muted,2)
    for(let i=0;i<=2;i++){
      const p=point(i/2)
      line(...p,p[0],489,rule,1.8,true);math(String(i*4),p[0],526,25,muted)
      if(i)fade(E(rise,i/2-.39,i/2),()=>math('× e',p[0]-56,p[1]-32,29,rose))
    }
    math('t',1206,489,32,muted)
    curve(v=>point(v*rise),rose,4.6,140)
    dot(g,point(rise),rose,7)
    math('∝ exp(t/4)',853,171,35,rose)
  })
}

// A moving radius becomes a side. Unit tiles expose the nine new units
// before the two squares contract under one and the same scale factor.
function squares(g,q,energyAt){
  const {math,curve,arrow,line,fade,path,rect}=g
  const {a,b,k}=energyAt(q),show=E(q,.62,1.83),grid=E(q,1.57,2.94)
  const A=a*a+b*b,ret=E(q,4,4.7),focus=E(q,5.82,6.64)
  const switchPlane=E(q,7.18,8.1),y=lerp(458,309,E(q,7.52,7.95))
  for(const [i,v,col,r] of [[0,a,teal,3],[1,b,rose,5]]){
    const x=lerp(i?758:274,i?906:338,switchPlane)
    const side=v*60,h=side*show
    const angle=(1-E(q,0,1.14))*(i?-1.91:-.49)+(i?-1:1)*switchPlane*.55
    const s=60*v*(1-.58*switchPlane)
    const p=[x+s*cos(angle),y+s*sin(angle)]
    fade(1-E(q,.58,1.14),()=>{
      const R=60*v
      curve(t=>pt(x,y,R,PI+t*PI),rule,2,112)
      const sign=i?-1:1
      const wave=u=>[x-190+380*u,126-45*cos(tau*u*(i?8:1)-angle)]
      curve(wave,col,3.3,250);dot(g,wave(.5),col,6)
      line(x,183,x,213,rule,2,true)
    })
    fade(show*(1-E(q,7.18,7.52)),()=>{
      rect(x,y-h,side,h,col+'25')
      const n=i?5:3
      for(let j=0;j<n;j++)for(let l=0;l<n;l++){
        const w=60*k,dx=Math.min(w,side-w*j),dy=Math.min(w,side-w*l)
        if(dx<=0||dy<=0)continue
        const fresh=i&&(j===4||l===4),rate=E(grid,(j*n+l)/27,(j*n+l)/27+.12)
        fade(rate,()=>rect(x+w*j+1.4,y-(w*l+dy)*show+1.4,Math.max(0,dx-2.8),Math.max(0,dy*show-2.8),fresh?gold+'85':col+'42'))
      }
      if(i)fade(E(q,3,3.9)*(1-ret),()=>{
        bracket(g,x+240,x+side,133,gold);math('+'+(v*v-16).toFixed(v===5?0:1),x+270,94,33,gold)
      })
      path([[x,y],[x,y-h],[x+side,y-h],[x+side,y]],col,3.4)
      fade(ret,()=>{
        const w=60*r
        for(const [m,n,u,v] of [[0,0,0,-w],[0,-w,w,-w],[w,-w,w,0]])line(x+m,y+n,x+u,y+v,muted,1.8,true)
      })
      fade(E(q,2,2.54),()=>{
        const val=v*v
        math(val.toFixed(abs(val-Math.round(val))<.001?0:2),x+side/2,y-h/2,37,ink)
      })
      fade(grid,()=>math(v.toFixed(abs(v-Math.round(v))<.001?0:2),x+side/2,y+48,34,col))
      if(!i)fade(focus,()=>{
        bracket(g,x+side,x+180,y+14,gold)
        math('3',x+201,y+45,26,muted)
      })
    })
    fade(1-E(q,7.68,8.04),()=>{arrow(x,y,...p,col,6);dot(g,[x,y],ink,5);dot(g,p,col,6)})
  }
  fade((1-E(q,7.18,7.52))*E(q,1.6,2.02),()=>{
    math('+',599,344,47,ink)
    fade(E(q,2.14,2.98)*(1-E(q,3.83,4.37)),()=>{
      math(A.toFixed(abs(A-Math.round(A))<.001?0:2),604,92,46,ink)
      line(364,266,555,117,teal,2);line(646,117,824,448-60*b,rose,2)
    })
    fade(ret,()=>{
      math('× √(25/34)',604,74,40,ink)
      for(let j=0;j<2;j++){
        const start=[j?709:499,79],p=blend(start,[j?880:357,j?125:239],ret)
        arrow(...start,...p,j?rose:teal,3)
      }
      math('=  '+A.toFixed(2),612,563,34,ink)
    })
  })
  fade(E(q,7.78,8.09),()=>coupled(g,q))
}
function coupled(g,q){
  const {math,curve,line,arrow,circle,fade}=g
  const shift=E(q,7.97,8.85),grow=E(q,8.96,10.96),omega=1+.25*grow
  const x=omega/(4*(omega**2+.25)),z=x/(2*omega)
  const cx=338,cy=309,L=1045,R=lerp(109,184,grow)
  const th=(q-8)*3.23
  const tip=pt(906,cy,R,-th)
  const scale=lerp(75,Math.hypot(x,z)*L,shift)
  const theta=lerp(.55,-Math.atan2(z,x),shift)
  const end=pt(cx,cy,scale,theta)
  circle(906,cy,R,rule,2);tail(g,f=>pt(906,cy,R,-tau*f),(th+tau)/tau,rose,29)
  arrow(906,cy,...tip,rose,5);dot(g,tip,rose,7)
  line(101,cy,589,cy,muted,2);line(cx,79,cx,342,muted,2)
  arrow(cx,cy,...end,teal,6);dot(g,end,teal,7)
  fade(shift,()=>{
    line(...end,end[0],cy,gold,2,true);line(cx,cy,end[0],cy,gold,5)
    dot(g,[end[0],cy],gold,6)
    fade(grow,()=>{
      arrow(cx,cy,cx+.2*L,cy-.1*L,teal+'55',3)
      line(cx+.2*L,cy-.1*L,cx+.2*L,cy+33,muted,2,true)
    })
    math('A = '+(q>11.46?'5/29':x.toFixed(5)),cx,404,37,gold)
    math('λ = '+(grow===1?'5/4':omega.toFixed(3)),cx,482,31,teal)
    fade(E(q,10,10.74),()=>math('λx + z/2 = 1/4        λz = x/2',666,568,31,ink))
  })
}
export function dynamics(g,s,energyAt){
  const q=s.cue+s.u
  if(s.chapter===2)samples(g,q)
  else squares(g,q,energyAt)
}

export function flow(g,s,row){
  const q=s.cue+s.u
  if(!s.chapter){if(q<7.18)opening(g,q,row);if(q>=6.38)pipeIntro(g,q)}else if(q>=9)vectors(g,q);else wave(g,q)
}
