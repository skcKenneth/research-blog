// One continuous construction. True finite-run quadratures are read from model.
// q is the cue coordinate for the two linked chapters. It is never drawn.
const ink='#FFF3E7',dim='#C8C0CC',iris='#BCACFF',sea='#60DDCA',red='#FF88A4',
      gold='#FFD27A',rail='#514658',paper='#17141C'
const {sin,cos,PI,abs,min,max,round,floor}=Math
const clip=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t
const go=(q,a,b)=>{const t=clip((q-a)/(b-a));return t*t*(3-2*t)}
const span=(q,a,b,d=.31)=>go(q,a,a+d)*(1-go(q,b-d,b))
const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j))
const f=(x,n=6)=>x.toFixed(n).replace('-','−')
const fmt=t=>String(Number(t.toFixed(3)))
const hs=[128,64,32,16],average=101/580,base=5/29
function brace(g,x,z,y,col,w=3){
  g.line(x,y,z,y,col,w)
  for(const a of [x,z])g.line(a,y-9,a,y+9,col,w)
}
function track(a,lo,hi){
  const n=max(1,Math.ceil((hi-lo)/1.4))
  return seq(n+1,j=>a(round(mix(lo,hi,j/n))))
}
// Separate the amount above the mean from the equal deficit below.
// The line is always from the stored antiderivative, not the display polyline.
function balance(g,M,s,q){
  const {math,line,point,path,fade,pair,arrow}=g,lab=!!s.params
  const p=s.params||M.movieWindow(q),{n,d,left:i,right:j}=p
  const {mean,start,end,error}=M.windowStats(p)
  const select=lab?1:go(q,1.54,2.27),rise=lab?0:go(q,6.69,8.21)
  const times=lab?0:go(q,.28,1.34)
  const center=lab?0:go(q,5,6.09),wide=lab?0:go(q,2.69,4.8)
  const X=k=>mix(152+995*k/1000,142+918*k/1000,rise)
  const Y=v=>mix(157+(.2-v)*(9340+800*wide+300*center),163+(.2-v)*9600,rise)
  const A=r=>k=>[X(k),Y(r.a[k])]
  const fine=M.sample(n,d),a=A(fine),x=X(i),z=X(j),m=Y(mean)
  const col=n===128?sea:iris
  const axis=mix(505,485,rise)
  const picked=track(a,i,j)
  const open=lab?1:.16+.84*go(q,-.06,.97)
  fade(1-go(q,6.86,7.48),()=>{
    for(const v of [.2,.19,.18,.17]){
      const y=Y(v)
      line(X(0),y,X(1000),y,v===.2?gold:rail,v===.2?2:1.4,true)
      math(f(v,2),88,y,27,v===.2?gold:dim)
    }
    line(X(0),axis,X(1000),axis,rail,2)
    fade(1-go(q,1.51,1.86),()=>{
      for(const k of [0,250,500,750,1000]){
        math(k/10+'%',X(k),axis+43,29,dim)
        line(X(k),axis-8,X(k),axis+8,dim,2)
      }
    })
  })
  if(!lab)fade(1-select,()=>{
    const coarse=M.sample(128,64)
    const shift=k=>[X(k*mix(.5,1,times)),Y(coarse.a[k])]
    const end=round(1000*open),b=shift(end)
    path(track(shift,0,end),sea,5)
    point(...b,sea,8)
    point(...a(end),iris,8)
    const u=shift(225),v=a(140)
    fade(go(q,.14,.68)*(1-go(q,1.56,1.89)),()=>{
      line(...u,u[0]+89,215,sea,2)
      math('N = 128',u[0]+100,201,32,sea,'left')
      line(...v,v[0]-59,375,iris,2)
      math('N = 256',v[0]-61,406,31,iris)
    })
    fade(go(q,.64,1.15)*(1-go(q,1.51,1.85)),()=>math('t / N',862,89,43))
    const cursor=round(102+152*go(q,.87,1.89))
    fade(span(q,.84,1.93),()=>{
      line(...shift(cursor),...a(cursor),gold,2.8)
      point(...shift(cursor),sea,7)
      point(...a(cursor),iris,7)
    })
  })
  fade((1-.76*select)*(1-go(q,6.85,7.13)),()=>path(track(a,0,round(1000*open)),col,4))
  fade(select*(1-go(q,6.87,7.39)),()=>{
    const upper=picked.map(([x,y])=>[x,min(y,m)])
    const lower=picked.map(([x,y])=>[x,max(y,m)])
    const lev=lab?0:go(q,4.58,4.97)*(1-go(q,5.01,5.39))+go(q,6.02,6.88)
    for(const [pts,tint] of [[upper,sea],[lower,red]]){
      path([[x,m],...pts,[z,m]],tint+'45',1,true)
    }
    path(picked,col,4)
    line(x,m,z,m,ink,3,true)
    const lift=picked.map(([x,y])=>[x,mix(y,m,lev)])
    fade(lev,()=>path(lift,gold,4))
    for(const k of [i,j]){
      line(X(k),Y(.2)-22,X(k),axis,red,2)
      point(...a(k),red,6)
    }
    for(const h of [x,z])g.circle(h,m,6,ink)
    if(!lab)fade(span(q,1.91,3.09,.19),()=>{
      const k=round(100*go(q,1.94,2.96)),P=a(k)
      line(...P,P[0],axis,iris,2,true)
      point(...P,iris,6)
    })
    fade((lab?1:go(q,1.92,2.26))*(1-go(q,6.71,7.05)),()=>{
      const anchor=max(x,min(z,x+.57*(z-x)))
      const noteX=max(493,min(860,anchor+97))
      line(anchor,m,anchor,127,ink,1.8,true)
      line(anchor,127,noteX,102,ink,1.8)
      math('Ā = '+f(mean),noteX,73,43,ink)
      const row=(z+x)*.5
      brace(g,x,z,axis+10,red)
      math('t ∈ ['+fmt(start)+', '+fmt(end)+']',max(279,min(1006,row)),560,31,red)
      if(lab){
        math('N = '+n,171,66,29,col)
        math('s = 1/'+d,171,104,25,col)
        math(error<.005?'< 0.005%':'−'+f(error,2)+'%',1104,72,31,gold)
      }
      if(!lab)fade(span(q,3.4,5.37,.49),()=>{
        const L=go(q,3.35,4.5)
        const b=a(105)
        arrow(b[0]+4,b[1]+8,b[0]+5,m-8,sea,3)
        arrow(X(227)+300*L,Y(fine.a[227])-5,X(227)+300*L,m+6,red,3)
      })
    })
  })
}


// Re-use the moving interval as a one e-fold step on the log-amplitude line.
// Four units of growth lift the next mode by exactly the missing height in
// the early-growth approximation. Rescale that displacement into 1 of 16 bins.
function waitAndLevel(g,q,M){
  const {line,math,pair,fade,path,point,arrow,rect}=g
  const bend=go(q,6.85,7.96),lift=go(q,8.22,8.98)
  const ratio=go(q,9.03,9.83)
  
  const x0=151,L=1008,w=L/16,bottom=474
  const X=k=>mix(x0+3.74*k,x0+L*k/64,ratio)
  const Y=k=>mix(105+1.39*k,371+(k-k0)*1.52,ratio)
  const lineEnd=mix(256*3.74,L,ratio)/mix(3.74,L/64,ratio),k0=(lineEnd-64)/3
  const sample=M.sample(256,64).a
  const warp=t=>{
    const k=t*lineEnd
    return [mix(152+995*t,X(k),bend),mix(157+10440*(.2-sample[round(1000*t)]),Y(k),bend)]
  }
  fade(1-go(q,9.64,10.09),()=>{
    path(seq(241,i=>warp(i/240)),iris,4.5)
    fade(go(q,7.28,7.74),()=>{
      line(x0,486,X(lineEnd),486,rail,2)
      line(x0,486,x0,83,rail,2)
      const a=Y(k0),b=Y(k0+64),u=X(k0),v=X(k0+64)
      const r=go(q,7.36,8.25),z=mix(u,v,r)
      line(u,a,v,a,sea,2,true)
      point(u,a,sea,8)
      line(z,a,z,mix(a,b,r),red,3)
      point(z,mix(a,b,r),red,7)
      const h=mix(b,a,lift)
      fade(lift,()=>{
        arrow(v+17,b,v+17,h,gold,4)
        point(v,h,gold,7)
      })
      brace(g,u,z,505,ink)
      fade(1-go(q,9.34,9.72),()=>math('Δk = '+f(64*r,0),(u+z)/2,552,32))
      fade(1-go(q,8.96,9.17),()=>{
        math('log [ aₖ(0) / 0.001 ] = − k / 64',673,86,40,iris)
        fade(go(q,8,8.49),()=>{
          math('−1 + Δt / 4',878,203,41,red)
          fade(go(q,8.64,8.91),()=>math('Δt ≈ 4',878,274,34,gold))
        })
      })
    })
  })
  fade(go(q,9.22,9.45)*(1-go(q,10.46,11.04)),()=>{
    math('4 / 64   =   1 / 16',640,83,43,ink)
    const v=go(q,9.39,9.94)
    brace(g,x0,x0+L*(1-15*v/16),125,red)
  })
  if(q<9.53)return
  const fold=go(q,9.53,10.54),distribute=go(q,10.87,11.82)
  const restore=go(q,12.17,12.56),select=go(q,12.33,12.96)
  // The top of each column is its value. The visible baseline is 0.164.
  const yy=v=>bottom-(v-.164)*8480
  const ref=yy(.2),floorY=yy(base),A=yy(average)
  fade(fold*(1-go(q,12.98,13.42)),()=>{
    line(x0,ref,x0+L,ref,gold,2,true)
    math('1/5',86,ref,30,gold)
    math('5/29',86,floorY,28,iris)
    line(x0,bottom,x0+L,bottom,rail,2)
    const height=(floorY-ref)/16
    for(let i=0;i<16;i++){
      const x=x0+i*w
      fade(i<8?1-.94*select:1,()=>{
        const y=mix(bottom,floorY,fold)
        rect(x+2,y,w-4,bottom-y,iris+'30')
        line(x+2,y,x+w-2,y,iris,3)
      })
    }
    for(let k=0;k<16;k++){
      const a=clip((distribute-.025*k)/.625)*(1-restore)
      const col=15-k,x=x0+col*w*a
      const y=mix(floorY-(16-k)*height,floorY-height,a)-97*sin(PI*a)
      fade(x<x0+L/2?1-.94*select:1,()=>{
        rect(x+2,y,w-4,height-.4,sea+'bb')
        line(x+2,y,x+w-2,y,sea,1.5)
      })
    }
    const mid=go(q,11.51,11.88)*(1-go(q,11.96,12.36))
    fade(mid,()=>line(x0,A,x0+L,A,ink,3,true))
    fade(span(q,10.33,11.02,.27),()=>math('(1 × 1/5 + 15 × 5/29) / 16',648,541,34))
    fade(go(q,11.27,11.79)*(1-go(q,11.89,12.11)),()=>{
      math('Ā → 101 / 580',648,80,43)
      math('−12.93%',650,541,35,red)
    })
    fade(go(q,12.42,12.88)*(1-go(q,12.95,13.11)),()=>{
      brace(g,x0+L/2,x0+L,bottom+32,iris)
      math('Ā → 5 / 29',x0+L*.75,240,45,iris)
      math('−13.79%',x0+L*.75,552,34,red)
    })
  })
}


// Let the late plateau split into four true finite-grid profiles. The camera
// follows both first crossings, then translates every trace by its own first
// crossing. Translation preserves the elapsed time between the two events.
function crossings(g,M,q){
  const {fade,line,math,point,path,diamond,pair}=g
  const separate=go(q,13.11,14.81),close=go(q,14.16,15.55)
  const center=go(q,17.77,18.93)
  const restore=go(q,18.94,19.52)
  const spread=separate*(1-go(q,20.82,21.71))
  const left=round(500*go(q,19.75,20.36))
  const tMax=256-166*close
  const hits=go(q,14.76,15.85),bias=go(q,15.82,16.84)
  const defaultX=v=>151+1008*v/256
  const same=go(q,12.96,13.57)
  for(const [i,d] of hs.entries()){
    const r=M.row(256,d)
    const D=M.sample(256,d)
    const P=M.windowStats({...M.defaults,d,left})
    const {mean}=P
    const col=[iris,sea,red,ink][i]
    const X=t=>{
      const abs=196+946*t/tMax
      const rel=503+32*(t-r.high)
      return mix(mix(defaultX(t),mix(abs,rel,center),close),158+820*t/256,restore)
    }
    const top=mix(169,86+120*i,spread)
    const amp=mix(8480,2140,spread)
    const Y=v=>top+amp*(.2-v)
    const unit=(X(256)-X(0))/1000
    const lo=min(999,max(0,Math.ceil((142-X(0))/unit)))
    const hi=min(1000,Math.floor((1146-X(0))/unit))
    const ix=k=>[X(256*k/1000),mix(402,Y(D.a[k]),same)]
    const pts=track(ix,lo,hi)
    const loss=go(q,19.94,21.44)
    const emphasis=i===1?go(q,12.82,13.1):go(q,13.23+i*.12,13.97+i*.12)
    fade(emphasis,()=>{
      fade((1-.60*loss)*(1-go(q,21.41,21.95)),()=>path(pts,col,3.9))
      fade(go(separate,.28,.65)*(1-go(q,20.94,21.24)),()=>{
        math('1/'+d,96,Y(.187),29,col)
      })
      const E=[X(r.high),Y(D.a[round(r.high*1000/256)])]
      const B=[X(r.bias),Y(D.a[round(r.bias*1000/256)])]
      const v=go(q,14.71+.11*i,15.55+.11*i)
      const endpoint=mix(lo,1000*r.high/256,v)
      const dot=ix(round(endpoint))
      const event=go(q,15.73+.075*i,16.54+.075*i)
      fade((1-go(q,18.97,19.18))*hits,()=>{
        point(...dot,gold,8)
        const k=round(1000*mix(r.high,r.bias,event)/256)
        const p=ix(k)
        fade(event,()=>{
          line(...E,...p,ink,2)
          diamond(...p,11,red)
        })
        fade((1-go(q,17.49,17.74))*go(v,.74,1),()=>{
          math(f(r.high,2),E[0]-52,E[1]-28,23,gold)
          fade(go(event,.81,1),()=>math(f(r.bias,2),B[0]+38,B[1]-27,23,red))
        })
        fade(go(q,18.02,18.37)*(1-go(q,18.91,19.04)),()=>{
          brace(g,E[0],B[0],E[1]+43,red,2)
          math(f(r.bias-r.high,3),(E[0]+B[0])/2,E[1]+69,28,red)
        })
      })
      // The shaded area is the same area used by the exact moving quadrature.
      fade(go(restore,.98,1)*(1-go(q,21.63,22.18)),()=>{
        const z=ix(1000)[0],a=ix(left)[0],y=Y(mean)
        if(restore>.999){
          const pts=track(ix,max(left,lo),hi)
          path([[a,y],...pts,[z,y]],col+'25',1,true)
          path(pts,col,3)
          line(a,Y(.2)-7,a,Y(.169)+4,red,2)
        }
        line(max(136,a),y,min(990,z),y,col,2,true)
        point(min(z,990),y,col,6)
        fade(go(q,19.48,19.67)*(1-go(q,20.79,21.16)),()=>math(f(mean),1105,y,29,col))
      })
    })
  }
  fade(span(q,13.73,15.11,.41),()=>{
    math('s',96,52,25)
    math('N = 256',838,69,36)
  })
  fade(span(q,14.95,15.97,.32),()=>{
    point(650,552,gold,8)
    math('a₂₅₆ ≥ 0.01',688,552,33,gold,'left')
  })
  fade(span(q,16.03,16.97,.32),()=>{
    diamond(650,552,12,red)
    math('| A − 0.2 | ≥ 0.002',689,552,31,red,'left')
  })
  fade(span(q,17.01,17.89,.28),()=>{
    const X=t=>196+946*t/90,R=M.row(256,128),S=M.row(256,16)
    const t=go(q,16.89,17.53)
    for(const [y,v,col] of [[529,'high',gold],[564,'bias',red]]){
      brace(g,X(R[v]),X(mix(R[v],S[v],t)),y,col)
      fade(go(t,.86,1),()=>math('+'+f(S[v]-R[v],2),1120,y,29,col))
    }
  })
  fade(span(q,19.34,21.84,.28),()=>{
    const x=158+820*left/1000
    brace(g,x,978,550,red)
    math('t = '+fmt(256*left/1000),x,580,25,red)
    math('256',978,580,25,red)
  })
  fade(go(q,21.25,21.59)*(1-go(q,21.74,22.02)),()=>{
    const y=400
    math('0.172527',1100,y,34,ink)
    g.arrow(999,y,973,y,ink,3)
  })
}


// A folded delay ruler unfolds into all 24 signed differences. Angles serve
// only to separate cases. Radial length is the measured positive lead time.
function burst(g,M,q){
  const {runs}=M,{line,path,math,fade,point,diamond,pair}=g
  const gaps=runs.map(r=>r.bias-r.high)
  const split=go(q,21.51,22.57),flat=go(q,23.61,24.26)
  const o=[mix(719,611,split),mix(350,300,split)]
  for(const [j,r] of runs.entries()){
    const a=2*PI*j/24-PI/2+.54*go(q,22.23,23.82)
    const h=clip(1.46*split-.44*((j*7)%24)/23)
    const u=i=>{
      const d=71+20*i*gaps[j]
      const x=mix(158+820*(r.high+i*gaps[j])/r.n,o[0]+d*cos(a),split)
      const y=mix(376+j%4*7,o[1]+d*sin(a),split)
      return [mix(x,155+i*589,flat),mix(y,105+(j%2)*224,flat)]
    }
    const c=u(0),z=u(h)
    fade(go(q,21.62,22.03)*(1-go(q,24.1,24.39)),()=>{
      line(...c,...z,dim,2.4)
      point(...c,gold,4.8)
      diamond(...z,7,red)
    })
  }
  fade(go(q,22.11,22.38)*(1-go(q,23.57,23.94)),()=>{
    fade(span(q,22.46,23.65,.12),()=>math('24/24',o[0],o[1],33))
    math('Δt > 0',1016,196,39,red)
    math(f(min(...gaps),2)+' – '+f(max(...gaps),2),1016,261,31,ink)
    fade(go(q,22.79,23.44),()=>pair('誤鳴率仍未知','False alarm rate unknown',1014,381,361,dim,27))
  })
}
// Two curves now share physical time. The same moving endpoint changes
// the cumulative integral, mean, and finally the distance to the true line.
function compare(g,M,q){
  const {line,path,point,math,fade,arrow,pair}=g
  const stretch=go(q,25.41,26.17),length=go(q,24.04,24.54)
  const project=go(q,26.42,27.5),truth=go(q,27.86,28.98)
  const ruler=go(q,27.39,27.69)
  const endX=t=>155+(4.6-1.83*go(q,24.67,26.35))*t
  const meanTips=[]
  for(const [j,n] of [128,256].entries()){
    const col=j?iris:sea
    const k=j?round(500+500*stretch):1000
    const p={...M.defaults,n,right:k},a=M.sample(n,64).a
    const {mean,end,error}=M.windowStats(p)
    const top=105+j*224
    const Y=v=>top+(.2-v)*4350
    const A=i=>[endX(n*i/1000),Y(a[i])]
    const b=endX(end),y=Y(mean),pts=track(A,0,k)
    const f0=length*(1-go(q,26.44,27.31))
    fade(f0,()=>{
      path([[155,y],...pts,[b,y]],col+'24',1,true)
      path(pts,col,4)
      line(155,y,b,y,ink,2.5,true)
      line(b,top-14,b,top+136,red,2)
      point(...A(k),col)
      fade(1-go(q,26.31,26.52),()=>{
        math('N = '+n,155,top-43,31,col,'left')
        math('t = '+fmt(end),b,top+158,26,red)
      })
    })
    const X=V=>161+940*(V-.17)/.03
    const anchor=[mix(b,X(mean),project),mix(y,j?369:239,project)]
    const label=[mix(1051,X(mean),project),mix(y,j?438:172,project)]
    meanTips.push(anchor)
    fade(length,()=>{
      line(...anchor,...label,col,2)
      point(...anchor,col,8)
      g.rect(label[0]-103,label[1]-21,206,42,paper)
      math(f(mean),...label,36,col)
      fade(go(q,27.07,27.39),()=>math('N = '+n,label[0],label[1]+(j?48:-49),28,col))
    })
    fade(ruler,()=>{
      const z=mix(anchor[0],X(.2),truth)
      line(...anchor,z,anchor[1],col,4)
      fade(go(q,28.41,28.69),()=>{
        math('−'+f(error,2)+'%',(anchor[0]+z)/2,anchor[1]+(j?39:-39),34,col)
      })
    })
  }
  fade(span(q,24.72,25.42,.26),()=>{
    math('0 ≤ t ≤ 128',610,539,33,ink)
  })
  fade(ruler,()=>{
    const x0=meanTips[0][0],x1=meanTips[1][0]
    meanTips.forEach(([x,y])=>line(x,y,x,303,dim,2,true))
    brace(g,x0,x1,303,ink,2)
    fade(1-go(q,27.72,27.99),()=>{
      math('t ∈ [0,128]',852,239,37,sea)
      math('t ∈ [0,256]',852,369,37,iris)
    })
    fade(truth,()=>{
      line(1101,152,1101,455,gold,3,true)
      math('1/5',1101,102,45,gold)
      for(const y of [239,369])point(1101,y,gold)
    })
  })
}
export function windows(g,s,model){
  const q=s.chapter===4?s.cue+s.u:13+s.cue+s.u
  if(s.params)return balance(g,model,s,4.5)
  if(q<7.49)balance(g,model,s,q)
  if(q>=6.85&&q<13.43)waitAndLevel(g,q,model)
  if(q>=12.82&&q<22.19)crossings(g,model,q)
  if(q>=21.62&&q<24.4)burst(g,model,q)
  if(q>=24)compare(g,model,q)
}
