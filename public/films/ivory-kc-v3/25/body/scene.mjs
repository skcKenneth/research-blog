// Equal traffic mass, one moving front and one fixed detector.
// The time coordinate belongs to the model. No frame depends on prior playback.
import {solve,reference,shock,flow,parcel,sample,probe,contour,track,flux,minmod,names,counts} from './data.mjs'
export const nativePalette=true
const ink='#231F23',rose='#A12B4B',teal='#086C70',gold='#875607',muted='#625055',rule='#CFC4BA',paper='#FBF6E9',wine='#7A1E3A'
const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,v)=>a+(b-a)*v
const step=(a,b,x)=>clamp((x-a)/(b-a))
const smooth=(a,b,x)=>{const v=step(a,b,x);return v*v*(3-2*v)}
function keys(x,...kv){
  for(let i=2;i<kv.length;i+=2)if(x<=kv[i])return mix(kv[i-1],kv[i+1],smooth(kv[i-2],kv[i],x))
  return kv.at(-1)
}
const f=(x,n=2)=>x.toFixed(n).replace('-','−')
const signed=(x,n=3)=>(x>0?'+':'')+f(x,n)
const exp=v=>v.toExponential(2).replace(/e-(\d+)/,(_,s)=>' × 10⁻'+[...s].map(i=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[i]).join(''))
const tr=(s,z,e)=>s.lang==='zh'?z:s.lang==='en'?e:z+'  '+e
const scale=(a,b,l,r)=>v=>mix(l,r,(v-a)/(b-a))
function alpha(g,v,paint){
  if(v<.001)return
  g.save();g.globalAlpha*=clamp(v);paint();g.restore()
}
function line(g,x,y,X,Y,c=rule,w=2,dashes=[]){
  g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dashes)
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();g.setLineDash([])
}
function rect(g,x,y,w,h,c){
  g.fillStyle=c;g.fillRect(x,y,w,h)
}
function dot(g,x,y,r,c,outline=null,w=3){
  g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()
  if(outline){g.lineWidth=w;g.strokeStyle=outline;g.stroke()}
}
function poly(g,pts,c,w=3,dashes=[],fill=false){
  if(!pts.length)return
  g.beginPath();g.moveTo(...pts[0])
  for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
  if(fill){g.closePath();g.fillStyle=c;g.fill()}
  else {g.lineWidth=w;g.strokeStyle=c;g.setLineDash(dashes);g.stroke();g.setLineDash([])}
}
function text(g,x,y,t,c=ink,size=27,align='center',max=600,weight=600){
  const math=/[ρΣΔᵢ×∫ₗ]|^[\d. +−×≈=→<%]+$|^[FxqvLtNs] *=/.test(String(t))&&!/[\u3400-\u9fff]/.test(t)
  g.fillStyle=c;g.font=(math?400:weight)+' '+(size+(math?3:0))+'px '+(math?'"Cambria Math",Georgia,serif':'"Microsoft JhengHei","Segoe UI Symbol","Cambria Math",Arial,sans-serif')
  g.textAlign=align;g.textBaseline='middle';g.fillText(String(t),x,y,max)
}
function arrow(g,x,y,X,Y,c=ink,w=4,r=12){
  const a=Math.atan2(Y-y,X-x),u=r*Math.cos(a),v=r*Math.sin(a)
  line(g,x,y,X-.5*u,Y-.5*v,c,w)
  poly(g,[[X,Y],[X-u-.58*v,Y-v+.58*u],[X-u+.58*v,Y-v-.58*u]],c,w,[],true)
}
function span(g,a,b,y,c=gold,w=3){
  line(g,a,y,b,y,c,w)
  for(const x of [a,b])line(g,x,y-8,x,y+8,c,w)
}
function clip(g,l,t,r,b,paint){
  g.save();g.beginPath();g.rect(l,t,r-l,b-t);g.clip();paint();g.restore()
}
function triangle(g,x,y,lit){
  poly(g,[[x-16,y-23],[x+16,y-23],[x,y]],lit?gold:paper,2,[],true)
  poly(g,[[x-16,y-23],[x+16,y-23],[x,y],[x-16,y-23]],gold,4)
}
function badge(g,x,y,v,c=teal){
  dot(g,x,y,9,paper,c,4);if(v)dot(g,x,y,4,c)
}

const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const D=solve(),G=solve(0,100),R=solve(1,50)
const L=104,U=1184,W=U-L,H=108
const roadX=scale(0,2,L,U)
export const landing=[roadX(.8),276-27]
function aura(g,x,y,c,r=8){
  for(const v of [3.5,2.6,1.85])dot(g,x,y,r*v,c+'16')
  dot(g,x,y,r+2,paper);dot(g,x,y,r,c)
}
function beacon(g,x,y,lit,amp=1){
  if(lit)dot(g,x,y-14,26+9*amp,gold+'17')
  triangle(g,x,y,lit)
  dot(g,x,y-15,lit?4.5:3,lit?paper:gold)
}
// Equal weights. Short upstream wakes are exact earlier positions of each marker.
export function road(g,s,t,{l=L,r=U,y=H,x0=0,x1=2,d=D,theta=.8,flag=1,grid=0,gridAlpha=1,edge=1,ruler=0,move=1}={}){
  const X=scale(x0,x1,l,r),front=X(shock(t)),z=X(.8)
  const event=track(d,theta).arrival,rr=Math.min(11,Math.max(3.6,(r-l)/(x1-x0)*.0095))
  clip(g,l,y-28,r,y+28,()=>{
    rect(g,l,y-23,r-l,46,teal+'0D')
    rect(g,front,y-23,r-front,46,wine+'20')
    if(grid)alpha(g,gridAlpha,()=>{
      for(let j=Math.max(0,Math.floor(grid*x0/2));j<=grid*x1/2;j++)line(g,X(2*j/grid),y-23,X(2*j/grid),y+23,muted+'6A',1.6)
    })
    for(let j=-34;j<=45;j++){
      const tag=(j+.5)*.024,x=X(parcel(tag,t))
      if(x<l-15||x>r+80)continue
      const c=x<front?teal:wine
      if(move>.001&&t>0){
        const back=X(parcel(tag,Math.max(0,t-Math.min(.13,75*(x1-x0)/(r-l)))))
        if(x-back>1){
          alpha(g,move,()=>{
            line(g,back,y,x,y,c+'23',rr*1.45)
            line(g,(x+back)/2,y,x,y,c+'40',rr*.83)
          })
        }
      }
      dot(g,x,y,rr,c)
      if(rr>8)dot(g,x+rr*.27,y-rr*.32,2,paper+'AC')
    }
  })
  for(const dy of [-23,23])line(g,l,y+dy,r,y+dy,muted,1.9)
  if(front>=l&&front<=r)alpha(g,edge,()=>{
    line(g,front,y-30,front,y+31,rose,4.3)
    aura(g,front,y+31,rose,5.8)
  })
  if(z>=l&&z<=r)alpha(g,flag,()=>{
    line(g,z,y-25,z,y+23,gold,2.5,[6,5])
    beacon(g,z,y-27,t>=event,1-smooth(0,.29,t-event))
  })
  alpha(g,ruler,()=>{
    text(g,l,y+54,'0',muted,24);text(g,r,y+54,'2',muted,24)
    text(g,r+29,y+54,'x',ink,25)
    text(g,z,y+54,'0.8',gold,24)
  })
  return {X,z,front}
}
function baseAxes(g,l,r,top,bottom,letter='ρ',along='x'){
  line(g,l,top,l,bottom,muted,2)
  line(g,l,bottom,r,bottom,muted,2)
  text(g,l-20,top-24,letter,ink,25,'right',48)
  text(g,r+22,bottom,along,ink,24)
}
function curve(g,d,vals,t,X,Y,c,w=5){
  const v=[]
  for(let i=0;i<vals.length;i++){
    if(d.times[i]>t){
      const u=step(d.times[i-1],d.times[i],t)
      if(i)v.push([X(t),Y(mix(vals[i-1],vals[i],u))])
      break
    }
    v.push([X(d.times[i]),Y(vals[i])])
  }
  poly(g,v,c,w)
}
// Plot the exact step and the actual stored cell averages. Joined readings
// are used only when inspecting a probe or a contour.
function spatial(g,d,T,{l=104,r=1190,top=206,bottom=505,lo=.6,hi=.8,exact=1,blocks=1,level=null,read=0,grid=1,slopes=0,mean=0,ticks=[],axes=true}={}){
  const X=scale(lo,hi,l,r),Y=scale(0,1,bottom,top)
  const {n,dx}=d,{state}=sample(d,T)
  const h=shock(T),front=X(h)
  const exactMean=i=>reference(i,n,T)
  const i0=Math.max(0,Math.floor(lo/dx)-1),i1=Math.min(n-1,Math.ceil(hi/dx))
  if(axes)baseAxes(g,l,r,top,bottom)
  for(const v of (level===null?[.1,.95]:[])){
    text(g,l-10,Y(v),f(v),muted,22,'right',54)
    line(g,l,Y(v),r,Y(v),rule,1.5,[6,6])
  }
  clip(g,l,top-7,r,bottom+1,()=>{
    for(let i=i0;i<=i1;i++){
      const x=X(i*dx),w=X((i+1)*dx)-x,y=Y(state[i])
      alpha(g,grid,()=>line(g,x,top,x,bottom,rule,1.8))
      alpha(g,blocks,()=>{
        rect(g,x+1,y,w-2,bottom-y,teal+'22')
        line(g,x+1,y,x+w-1,y,teal,4)
      })
      alpha(g,mean,()=>{
        const a=exactMean(i),z=Y(a)
        rect(g,x,z,w,bottom-z,rose+'16')
        line(g,x,z,x+w,z,wine,3,[8,5])
      })
      if(slopes>0&&i>0&&i<n-1)alpha(g,slopes,()=>{
        const m=minmod(state[i]-state[i-1],state[i+1]-state[i])
        line(g,x,Y(state[i]-m*.5*slopes),x+w,Y(state[i]+m*.5*slopes),wine,5)
      })
    }
    alpha(g,exact,()=>poly(g,[[l,Y(.1)],[front,Y(.1)],[front,Y(.95)],[r,Y(.95)]],rose,4,[8,6]))
    alpha(g,read,()=>{
      const pts=[]
      for(let i=i0;i<=i1;i++)pts.push([X((i+.5)*dx),Y(state[i])])
      poly(g,pts,teal,4)
      for(const [x,y] of pts)dot(g,x,y,5.5,teal)
    })
    if(level!==null)line(g,l,Y(level),r,Y(level),gold,3,[9,6])
  })
  for(const x of ticks)if(X(x)>l-4&&X(x)<r+4)text(g,X(x),bottom+25,f(x,2),muted,22)
  return {X,Y,state,h,front}
}

function stamp(g,t,l=L){text(g,l,57,'t = '+f(t),ink,31,'left')}
function formula(g,d,r=U){text(g,r,57,names[d.k]+'   ·   N = '+d.n,teal,27,'right',425)}
function finalProfile(g,s,v=1){
  const {X,Y}=spatial(g,D,6,{hi:mix(2,.85,v),lo:.55*v,l:L,r:U,top:215,bottom:491,mean:1,ticks:v>.88?[.6,.7,.8]:[]})
  const mid=X(.7)
  aura(g,mid,Y(.525),teal)
  alpha(g,smooth(.6,1,v),()=>{
    text(g,mid-41,Y(.525)-24,'0.525',teal,29,'right')
    text(g,mid+108,354,'L¹ ≈ '+exp(D.norm),wine,33,'left')
    text(g,640,564,'4.000   →   '+f(D.base.arrival,3)+'          Δt = '+signed(D.base.delay),gold,33)
  })
}
// A time trace is drawn only as far as the moving sample. The dotted step
// is the exact discontinuity, irrespective of the chosen threshold.
function trace(g,d,t,{l=L,r=U,top=230,bottom=485,a=.8,t0=2.8,t1=5.2,mark=0,exact=1,dots=0,done=false,detail=0,old=null,y0=0,y1=1}={}){
  const X=scale(t0,t1,l,r),Y=scale(y0,y1,bottom,top)
  const {arrival,delay}=track(d,a),u=sample(d,t).reading
  baseAxes(g,l,r,top,bottom,'ρ','t')
  text(g,l-12,Y(a),f(a),gold,23,'right',60)
  line(g,l,Y(a),r,Y(a),gold,2.7,[10,6])
  for(let i=Math.ceil(t0);i<=t1;i++)if(t1-t0<=4||i%2===0)text(g,X(i),bottom+24,''+i,muted,23)
  clip(g,l-10,top-10,r+10,bottom+1,()=>{
    alpha(g,exact,()=>poly(g,[[l,Y(.1)],[X(4),Y(.1)],[X(4),Y(.95)],[r,Y(.95)]],rose,4.5,[10,6]))
    if(old)curve(g,old,old.signal,6,X,Y,muted+'80',3.2)
    if(done)curve(g,d,d.signal,6,X,Y,teal+'60',4)
    curve(g,d,d.signal,t,X,Y,teal,5.5)
    alpha(g,dots,()=>{
      for(let i=0;i<d.times.length;i++)if(d.times[i]>=t0&&d.times[i]<=Math.min(t1,done?6:t))dot(g,X(d.times[i]),Y(d.signal[i]),3.9,teal,paper,1)
    })
    alpha(g,mark,()=>{
      line(g,X(arrival),Y(a),X(arrival),bottom,gold,2.6,[6,5])
      dot(g,X(arrival),Y(a),9,gold,paper,2.4);dot(g,X(4),Y(a),7,rose,paper,2)
    })
    line(g,X(t),Y(u),X(t),bottom,teal+'AA',2,[4,5])
    aura(g,X(t),Y(u),t>=arrival?gold:teal,7.8)
  })
  if(t0<=4&&t1>=arrival)alpha(g,mark,()=>{
    span(g,X(4),X(arrival),bottom+48)
    text(g,(l+r)/2,bottom+79,'Δt = '+signed(delay,4),gold,28)
  })
  return {X,Y}
}
function intro(g,s,q){
  const t=keys(q,0,.75,1,1.7,2.43,4,2.94,4.32,3.26,4.59,4.03,5.08,4.75,6)
  const v=smooth(1.26,2.13,q),sw=smooth(4.05,4.82,q),y=mix(276,H,v)
  const {z,front}=road(g,s,t,{y,ruler:1-smooth(.02,.32,v)})
  alpha(g,1-smooth(.02,.76,v),()=>{
    text(g,z,y-89,tr(s,'感應器','Sensor'),gold,31)
    arrow(g,z-192,y+115,z+6,y+115,teal,5,17)
    arrow(g,front+160,y+115,front,y+115,wine,5,17)
    text(g,z-95,y+161,tr(s,'車流','Flow'),teal,28)
    text(g,front+85,y+161,tr(s,'前緣','Front'),wine,28)
    line(g,front,y+39,front,y+102,wine,2,[5,6])
    text(g,640,549,tr(s,'前緣何時到達？','When will the front arrive?'),ink,35,'center',1020)
  })
  alpha(g,smooth(.47,.88,v),()=>{
    stamp(g,t);formula(g,D)
    alpha(g,1-smooth(.16,.5,sw),()=>{
      const {X,Y}=trace(g,D,t,{top:224,t0:1.6,t1:5.6,mark:smooth(3.19,3.56,q)})
      const xx=X(t),yy=Y(sample(D,t).reading)
      line(g,z,138,xx,yy,teal+'75',2,[5,6])
      const lit=t>=D.base.arrival
      text(g,z+32,50,lit?tr(s,'已觸發','Signal on'):tr(s,'等候','Waiting'),lit?gold:muted,26,'left')
      text(g,L+60,348,'ρ = '+f(sample(D,t).reading,3),teal,32,'left')
      alpha(g,smooth(2.26,2.49,q),()=>text(g,X(4),187,'t* = 4',wine,28))
    })
    alpha(g,smooth(.36,.89,sw),()=>finalProfile(g,s,smooth(4.3,5.28,q)))
  })
  // Project the time sample back to the last spatial slice.
  if(sw>.05&&sw<.88)alpha(g,Math.sin(Math.PI*step(.05,.88,sw)),()=>{
    const a=smooth(.14,.79,sw),x0=scale(1.6,5.6,L,U)(t)
    const end=scale(.55*smooth(4.3,5.28,q),mix(2,.85,smooth(4.3,5.28,q)),L,U)(.7)
    aura(g,mix(x0,end,a),mix(237,346,a)-84*Math.sin(a*Math.PI),gold)
  })
}

function fluxStory(g,s,q){
  const t=keys(q,0,6,1.08,0,1.95,.09,3.3,.42,6,.77,7.52,1.15,8.5,4,9,6)
  const cast=smooth(2.72,3.63,q),turn=smooth(7.45,8.16,q)
  const {front}=road(g,s,t,{move:1-smooth(8.75,9,q),ruler:smooth(.23,.87,q)*(1-smooth(1.62,2.1,q))})
  stamp(g,t)
  alpha(g,1-smooth(0,.44,q),()=>{formula(g,D);finalProfile(g,s,1-smooth(0,.43,q))})
  alpha(g,smooth(.4,1,q),()=>text(g,U,57,'x = '+f(shock(t),3),rose,30,'right'))
  const X=scale(0,1,167,1113),Y=scale(0,.25,491,232)
  const sweep=smooth(2.97,4.09,q)
  const A=[X(.1),Y(.09)],B=[X(.95),Y(.0475)]
  const unfold=smooth(.81,1.84,q),contract=smooth(1.94,2.85,q)
  for(const [j,rho] of [.1,.95].entries()){
    const a=j?front:L,b=j?U:front,c=j?wine:teal
    const v=1-rho,center=(a+b)/2,grow=(b-a)*.84
    const [x,y]=j?B:A
    const cx=mix(center,x,cast),width=mix(mix(grow,450*v,contract),15,cast),height=mix(262*unfold*rho,15,cast)
    const low=mix(487,y+7.5,cast),left=cx-width/2,high=low-height
    alpha(g,unfold*(1-smooth(.83,1,cast)),()=>{
      rect(g,left,high,width,height,c+'2D')
      line(g,left,high,left+width,high,c,4)
      line(g,left,high,left,low,c,2.5)
      line(g,left+width,high,left+width,low,c,2.5)
      line(g,left,low,left+width,low,c,2.5)
      alpha(g,1-smooth(.01,.52,cast),()=>{
        text(g,cx,high-33,'ρ = '+f(rho),c,29)
        alpha(g,contract,()=>{
          span(g,left,left+width,510,c,3)
          text(g,cx,551,'v = 1 − ρ = '+f(v),c,27)
        })
      })
    })
    if(cast>.5)alpha(g,smooth(.55,.96,cast)*(1-turn),()=>{
      line(g,cx,low,center,136,c+'66',2,[6,7])
      dot(g,x,y,8,c,paper,2)
    })
  }
  alpha(g,unfold*(1-smooth(1.72,2.05,q)),()=>text(g,640,555,'ρₜ + ∂q / ∂x = 0',ink,32))
  alpha(g,smooth(.45,1,cast)*(1-smooth(.03,.66,turn)),()=>{
    baseAxes(g,167,1113,232,491,'q','ρ')
    const pts=seq(121,i=>{const r=sweep*i/120;return [X(r),Y(flow(r))]})
    poly(g,pts,teal,5.5);aura(g,...pts.at(-1),teal,6)
    for(const v of [0,.5,1])text(g,X(v),520,v,muted,24)
    text(g,640,185,'q(ρ) = ρ (1 − ρ)',ink,33)
    for(const [j,[x,y]] of [A,B].entries()){
      const c=j?wine:teal
      dot(g,x,y,9,c,paper,2)
      text(g,x+(j?83:-47),y-52,j?'0.0475':'0.09',c,29)
      line(g,x,y+9,x,491,c,2,[4,5])
    }
    const net=smooth(4.78,5.54,q)
    alpha(g,net,()=>{
      line(g,...A,B[0],A[1],muted,2.4,[6,6])
      line(g,B[0],A[1],B[0],B[1],gold,5)
      text(g,646,A[1]-36,'Δq = −0.0425',gold,29)
      span(g,A[0],B[0],458,muted,2.8)
      text(g,430,434,'Δρ = 0.85',muted,24)
    })
    if(q<5.75)text(g,640,561,'0.09  >  0.0475',wine,31)
    else text(g,640,561,'s = Δq / Δρ = −0.0425 / 0.85 = −0.05',wine,31)
    alpha(g,smooth(6.46,7.31,q),()=>arrow(g,front+125,66,front,66,wine,5,15))
  })
  // The chord becomes the shock trajectory. The two scales change together.
  const TX=scale(0,6,167,1113),TY=scale(.65,1,491,212)
  const sec=smooth(5.29,6.41,q)
  if(sec>0&&turn<1){
    const x0=mix(A[0],TX(0),turn),y0=mix(A[1],TY(1),turn)
    const xe=mix(mix(A[0],B[0],sec),TX(t),turn),ye=mix(mix(A[1],B[1],sec),TY(shock(t)),turn)
    line(g,x0,y0,xe,ye,wine,5)
    aura(g,xe,ye,wine)
  }
  alpha(g,smooth(.46,1,turn),()=>trajectory(g,s,t,front,turn>=1))
}
function trajectory(g,s,t,front,drawLine=false){
  const X=scale(0,6,167,1113),Y=scale(.65,1,491,212)
  baseAxes(g,167,1113,212,491,'x','t')
  line(g,X(0),Y(.8),X(6),Y(.8),gold,3,[7,6])
  if(drawLine)line(g,X(0),Y(1),X(t),Y(shock(t)),wine,5)
  for(const j of [0,4,6]){
    text(g,X(j),523,j,muted,26)
    if(t>=j)dot(g,X(j),Y(shock(j)),6,j===4?gold:rose)
  }
  text(g,148,Y(.8),'0.8',gold,25,'right')
  text(g,148,Y(.7),'0.7',muted,25,'right')
  line(g,front,139,X(t),Y(shock(t)),rose+'80',2.2,[6,6])
  text(g,1088,237,'x = 1 − 0.05 t',wine,34,'right')
  if(drawLine)aura(g,X(t),Y(shock(t)),wine)
}
function cells(g,s,q){
  const zoom=smooth(1.56,3.91,q),fine=smooth(9.21,9.94,q)
  const count=smooth(.19,1.13,q),focus=smooth(2.3,3.43,q)
  const lo=.6*zoom,hi=mix(2,.8,zoom),X=scale(lo,hi,L,U),Y=scale(0,1,484,212)
  const left=X(.68),right=X(.72),mid=X(.7)
  const {front}=road(g,s,6,{x0:lo,x1:hi,flag:1-smooth(0,.39,q),move:fine})
  stamp(g,6)
  alpha(g,1-smooth(0,.45,q),()=>{text(g,U,57,'x = 0.700',rose,30,'right');trajectory(g,s,6,front,true)})
  alpha(g,smooth(.44,.9,q),()=>{
    text(g,U,57,'N = '+(fine<.5?'50':'100'),teal,31,'right')
    text(g,640,57,q<8?'Δx = 2 / 50 = 0.04':'L¹ ≈ '+exp(fine<.5?D.norm:G.norm),wine,32)
  })
  const flatten=smooth(5.7,6.73,q),compare=smooth(6.9,7.74,q)
  alpha(g,smooth(.18,.64,q),()=>{
    const k=step(.72,1.65,q)
    for(let i=0;i<=50;i++){
      const x=X(i*.04)
      if(x<L||x>U||i>50*count)continue
      line(g,x,85,x,131,muted+'75',1.65)
      if(i<50&&fine>0)alpha(g,fine,()=>line(g,X(i*.04+.02),85,X(i*.04+.02),131,gold+'88',1.6))
    }
    baseAxes(g,L,U,212,484)
    alpha(g,1-fine,()=>{
      clip(g,L,208,U,485,()=>{
        for(let i=0;i<50;i++){
          const x=X(i*.04),w=X((i+1)*.04)-x
          if(x>U||x+w<L||i>=count*50)continue
          const c=i<17?teal:wine
          const lv=mix(.10,.525,flatten),rv=mix(.95,.525,flatten)
          const block=(x,w,v,c)=>{
            rect(g,x,Y(v),w,484-Y(v),c+'30')
            line(g,x,Y(v),x+w,Y(v),c,4.2)
          }
          if(i===17){block(x,w/2,lv,teal);block(mid,w/2,rv,wine)}
          else block(x,w,i<17?.1:.95,c)
          line(g,x,208,x,484,muted+'72',1.6)
        }
        line(g,mid,212,mid,484,rose,2.5,[6,6])
      })
      alpha(g,k*(1-focus),()=>{
        const j=Math.floor(17.5*step(.72,2.52,q)),at=X(j*.04)
        if(j<=16&&at>=L&&at<U){
          line(g,at,146,at,484,teal,3)
          dot(g,at,453,7,teal)
        }
        if(q<2.3)text(g,640,550,tr(s,'每格一個平均值','One mean per cell'),ink,31)
      })
      alpha(g,smooth(2.1,3.8,q),()=>{
        text(g,227,346,'0.10',teal,30)
        text(g,1060,346,'0.95',wine,30)
      })
      const count17=smooth(2.29,3.34,q)
      alpha(g,count17,()=>{
        span(g,left,right,175,gold)
        for(const [x,t] of [[left,'0.68'],[mid,'0.70'],[right,'0.72']]){
          const c=x===mid?rose:gold
          line(g,x,136,x,488,c,2.7,[5,6])
          if(right-left>141&&fine<.5)text(g,x,509,t,c,24)
        }
      })
      if(q>3.6&&q<6.41)alpha(g,smooth(3.6,4,q)*(1-smooth(5.73,6.41,q)),()=>{
        const v=smooth(4.4,5.45,q)
        for(const [a,b,c,u] of [[left,mid,teal,smooth(3.71,4.58,q)],[mid,right,wine,v]]){
          span(g,a,mix(a,b,u),320,c,4)
          aura(g,mix(a,b,u),320,c,5.5)
          alpha(g,smooth(.46,.9,u),()=>text(g,(a+b)/2,359,'0.02',c,23))
        }
      })
      if(q>=2.3&&q<5.45)text(g,640,566,'0.70 / 0.04 = 17.5',ink,34)
      if(q>=5.45&&q<7.86)text(g,640,566,'(0.10 + 0.95) / 2 = 0.525',ink,32)
      if(q>=7.86)text(g,640,566,'L¹ = Σ  Δx | ρᵢ − ρᵢ* |',wine,32)
      alpha(g,compare,()=>{
        const u=D.history.at(-1),scan=step(6.94,8.99,q)
        for(let i=15;i<=19;i++)if(scan>=Math.abs(17-i)*.14)aura(g,X((i+.5)*.04),Y(u[i]),teal,7)
        text(g,mid-19,Y(.525)-33,'0.525',teal,29,'right')
        const x=L+scan*W
        line(g,x,212,x,484,teal+'85',3)
        const i=Math.min(19,15+Math.floor(5*scan))
        dot(g,x,Y(u[i]),5,teal)
      })
    })
    alpha(g,fine,()=>spatial(g,G,6,{l:L,r:U,lo:.6,hi:.8,top:212,bottom:484,ticks:fine>=.5?[.64,.68,.7,.72,.76]:[],mean:1,axes:false}))
  })
}

function methods(g,s,q){
  const back=smooth(0,1.16,q),out=smooth(7.2,8,q),details=smooth(.35,1.01,q)*(1-smooth(7,7.48,q))
  const lo=mix(mix(.6,.644,back),.64,out),hi=mix(mix(.8,.796,back),.96,out)
  const t=keys(q,0,6,1.01,4.84,3,5.35,5,5.7,6,5.86,7.22,6,8,2.94)
  const k=q<5?0:q<6?1:2
  const d=out>.5?D:solve(k,100),m=out>.5?50:100
  road(g,s,t,{x0:lo,x1:hi,d,grid:m,flag:out})
  stamp(g,t)
  alpha(g,1-smooth(0,.4,q),()=>{
    text(g,U,57,'N = 100',teal,31,'right')
    text(g,640,57,'L¹ ≈ '+exp(G.norm),wine,32)
  })
  alpha(g,smooth(.4,.89,q),()=>formula(g,d))
  const top=mix(mix(212,231,back),220,out)
  const ticks=out>.5?[.72,.8,.88]:q<.55?[.64,.68,.70,.72,.76]:[.66,.70,.72,.74,.78]
  const {X,Y,state:u}=spatial(g,d,t,{l:L,r:U,lo,hi,top,bottom:484,ticks,blocks:1,mean:1-back,slopes:smooth(6,6.65,q)*(1-smooth(7,7.54,q))})
  const v=36,x=X(.72),x0=X(.70),x1=X(.74)
  const a=u[v-1],b=u[v],G0=flux(a,b,k)
  alpha(g,details,()=>{
    rect(g,x0,Y(a),x-x0,484-Y(a),gold+'32')
    rect(g,x,Y(b),x1-x,484-Y(b),teal+'24')
    line(g,x,137,x,484,gold,3.5,[7,5])
    arrow(g,x0,174,x1,174,teal,4,14)
    for(let j=0;j<3;j++){
      const u=(q*.81+j/3)%1
      dot(g,mix(x0,x1,u),174,8,teal,paper,2.4)
    }
    text(g,x0-30,174,'−F',wine,30,'right')
    text(g,x1+30,174,'+F',teal,30,'left')
    if(q>1.7&&q<3.96)alpha(g,smooth(1.7,2.25,q)*(1-smooth(3.42,3.96,q)),()=>{
      arrow(g,x0-62,422,x0+62,422,teal,5,14)
      arrow(g,x-62,422,x+62,422,wine,5,14)
    })
  })
  alpha(g,back*(1-smooth(7.37,7.72,q)),()=>{
    const msg=q<1.85?'x = 0.72     ·     F = '+f(G0,4)
      :q<4?'Δρ = ( Fᵢₙ − Fₒᵤₜ ) Δt / Δx'
      :q<5?'F = min( '+f(a<=.5?flow(a):.25,4)+',  '+f(b>=.5?flow(b):.25,4)+' ) = '+f(G0,4)
      :q<6?'F = ½ (qₗ + qᵣ) − ½ α (ρᵣ − ρₗ)'
      :q<7?tr(s,'限制斜率','Limited slope')+'   ·   minmod(Δ₋, Δ₊)'
      :'N = 50, 100, 200, 400     ·     CFL = 0.8'
    text(g,640,564,msg,q<2?teal:ink,30,'center',1120)
  })
  alpha(g,out,()=>{
    line(g,X(.8),135,X(.8),484,gold,2.5,[7,5])
    text(g,X(.8)+30,175,'x = 0.80',gold,27,'left')
  })
}
// The probe and the growing trace share their ordinate until the temporal
// microscope opens. The second independent reading is never fabricated.
export function linked(g,s,d,t,a,opts={}){
  const {read=1,level=1,amount=1,mark=1,dots=0,done=false,lab=false,zoom=0,old=null,transfer=1,probeOnly=false}=opts
  const {state,reading}=sample(d,t),{arrival}=track(d,a)
  const r=mix(U,579,amount),radius=lab?Math.max(.15,Math.abs(shock(t)-.8)+.08):mix(.16,.105,amount)
  const lo=.8-radius,hi=.8+radius
  if(!probeOnly){
    road(g,s,t,{x0:lo,x1:hi,l:L,r,grid:d.n,theta:a,d})
    stamp(g,t);formula(g,d)
  }
  const ticks=lab?[.7,.8,.9]:[.72,.80,.88]
  const {X,Y}=spatial(g,d,t,{l:L,r,top:220,bottom:484,lo,hi,read,blocks:1-.7*read,grid:d.n>100?.55:1,level:level>.015?a:null,ticks})
  const z=X(.8),lit=t>=arrival
  line(g,z,135,z,484,gold,2.6,[7,5])
  alpha(g,level,()=>text(g,L-12,Y(a),f(a),gold,23,'right',59))
  text(g,z+30,175,'x = 0.80',gold,27,'left')
  alpha(g,read,()=>{
    badge(g,z,Y(reading),lit)
    if(!lab&&d.n===50){
      for(const j of [19,20])dot(g,X((j+.5)*.04),Y(state[j]),7,teal,paper,2.25)
    }
    aura(g,z,Y(reading),lit?gold:teal,7)
    text(g,z,561,'ρ(0.8, t) = '+f(reading,3),teal,30)
  })
  if(probeOnly)return
  alpha(g,smooth(.82,1,amount),()=>{
    const j=d.base.index
    const p0=d.times[j-1],p1=d.times[j]
    const t0=lab?0:mix(2.8,p0-.041,zoom),t1=lab?6:mix(5.2,p1+.041,zoom)
    const right=trace(g,d,t,{l:725,r:U,top:220,bottom:484,a,mark,dots,t0,t1,done,old,y0:.766*zoom,y1:mix(1,.85,zoom)})
    const x=right.X(t),y=Y(reading)
    if(x>=725&&x<=U)alpha(g,read*(1-smooth(0,.05,zoom)),()=>{
      line(g,z+11,y,630,y,teal+'7F',2.3,[5,6]);if(x>745)line(g,730,y,x-10,y,teal+'7F',2.3,[5,6])
      if(!lab&&transfer>0&&transfer<1)aura(g,mix(z,x,transfer),y,teal,6)
    })
    alpha(g,1-smooth(.11,.58,zoom),()=>{
      text(g,725,119,tr(s,'精確','Exact')+'   t* = 4',rose,26,'left',423)
      if(mark>.05||done)text(g,725,171,tr(s,'訊號','Signal')+'   '+f(arrival,4),gold,27,'left',445)
    })
    alpha(g,smooth(.93,1,zoom),()=>{
      for(const [i,dx] of [[j-1,-22],[j,22]]){
        const x=right.X(d.times[i]),y=right.Y(d.signal[i])
        aura(g,x,y,teal,6.4)
        text(g,x+dx,y+(i===j?-62:62),f(d.signal[i],4),teal,23,i===j?'left':'right')
        text(g,x,522,f(d.times[i],4),teal,22)
      }
      text(g,955,153,'ρ = 0.80',gold,32)
      if(mark>.06)text(g,955,566,'t = '+f(arrival,6),gold,29)
    })
    if(lab)text(g,390,49,'L = '+f(2-contour(state,a),3),ink,23,'left',181)
  })
}
function sensorStory(g,s,q){
  const j=D.base.index
  const t=keys(q,0,2.94,1.35,3.08,3.15,3.25,4,3.54,5.4,3.92,6.55,4,7.42,D.times[j-1],7.93,D.times[j],8.55,D.base.arrival,9.86,4.92)
  const zoom=smooth(6.91,7.47,q)*(1-smooth(8.43,9.24,q))
  linked(g,s,D,t,.8,{read:smooth(2.73,3.65,q),level:smooth(1.66,2.32,q),amount:smooth(3.37,4.25,q),mark:smooth(7.88,8.36,q),dots:smooth(4,4.66,q),zoom,done:zoom>.81,transfer:smooth(3.92,4.72,q)})
}

function queue(g,s,q){
  const spread=smooth(0,.68,q),split=smooth(2.78,3.7,q),back=smooth(4.71,5.31,q)
  const t=keys(q,0,4.92,.7,4.92,2.3,6,4.85,6,5.53,0,7.48,6)
  if(q<.68)return linked(g,s,D,t,.8,{amount:1-spread,dots:1})
  if(q>=5.31)return area(g,s,t,q)
  const enter=smooth(.68,1.37,q),coarse=q>4.15&&q<4.91
  const d=coarse?R:D,{state}=sample(d,t),left=contour(state,.8),length=2-left
  const lo=mix(mix(.64,.54,enter),.61,split),hi=mix(.96,.79,split)
  const X=scale(lo,hi,L,U),a=roadX(left)
  road(g,s,t,{x0:mix(lo,0,enter),x1:mix(hi,2,enter),d,flag:1-enter,grid:50,gridAlpha:1-enter})
  stamp(g,t);formula(g,d)
  const u=1-smooth(.12,.65,back)
  alpha(g,u,()=>{
    const {Y}=spatial(g,d,t,{l:L,r:U,top:220,bottom:484,lo,hi,ticks:enter<.5?[.72,.8,.88]:[.65,.7,.75,.8],level:.8,read:1,blocks:.3})
    alpha(g,1-smooth(.01,.51,enter),()=>{
      const read=probe(state),z=X(.8)
      line(g,z,135,z,484,gold,2.6,[7,5])
      text(g,z+30,175,'x = 0.80',gold,27,'left')
      aura(g,z,Y(read),gold,7)
      text(g,z,561,'ρ(0.8, t) = '+f(read,3),teal,30)
    })
    text(g,L-12,Y(.8),'0.80',gold,23,'right')
    alpha(g,enter,()=>{
      text(g,640,56,'L = 2 − '+f(left,4)+' = '+f(length,4),wine,28,'center',440)
      line(g,a,181,X(left),Y(.8),gold,2.7,[6,5])
      aura(g,X(left),Y(.8),gold,7.4)
      text(g,U,194,'2',muted,25)
      alpha(g,1-smooth(.1,.54,split),()=>text(g,640,563,tr(s,'精確隊長','Exact length')+' = '+f(2-shock(t),3)+'       ΔL = '+signed(shock(t)-left,4),rose,30,'center',978))
    })
    alpha(g,smooth(.24,.86,split),()=>{
      const x1=X(contour(state,.2)),x2=X(contour(state,.85))
      for(const [x,v] of [[x1,.2],[x2,.85]]){
        line(g,x,Y(v),x,534,wine,2.7,[5,6])
        aura(g,x,Y(v),wine,6.8)
        text(g,x+(v===.2?-19:20),Y(v)-(v===.85?-62:19),f(v),wine,24,v===.2?'right':'left')
      }
      span(g,x1,mix(x1,x2,split),534,wine)
      text(g,640,572,tr(s,'過渡帶','Width')+' = '+f(d.width,5)+'    ·    Δt = '+signed(d.base.delay),ink,28,'center',990)
    })
  })
  alpha(g,enter,()=>{
    rect(g,a,86,U-a,44,gold+'25')
    span(g,a,mix(a,U,smooth(.78,1.69,q)),173,gold,4)
    line(g,a,86,a,166,gold,3)
  })
  if(back>0)alpha(g,smooth(.54,1,back),()=>area(g,s,t,q,true))
}
function area(g,s,t,q,skip=false,light=1){
  const d=D,m=d.base
  const X=scale(0,6,L,U),Y=scale(0,1.4,486,206)
  const {j,u,state}=sample(d,t)
  const len=mix(m.length[j],m.length[j+1],u)
  const total=m.area[j]+(len+m.length[j])*(t-d.times[j])/2
  const a=roadX(contour(state,.8))
  if(!skip){
    road(g,s,t,{flag:0})
    span(g,a,U,173,gold,4)
    line(g,a,86,a,166,gold,3)
    rect(g,a,86,U-a,44,gold+'25')
    stamp(g,t);formula(g,d)
  }
  text(g,640,57,'L ≈ '+f(len,4),teal,30)
  baseAxes(g,L,U,206,486,'L','t')
  for(const v of [0,1,1.3]){text(g,L-16,Y(v),v,muted,23,'right');line(g,L,Y(v),U,Y(v),rule)}
  for(const v of [0,2,4,6])text(g,X(v),518,v,muted,23)
  const cutoff=smooth(6.82,7.87,q)
  const zone=[[X(0),Y(1)],[X(t),Y(1+.05*t)],[X(t),Y(len)]]
  for(let i=j;i>=0;i--)zone.push([X(d.times[i]),Y(m.length[i])])
  poly(g,zone,rose+'98',2,[],true)
  for(let i=1;i<=j+1;i++){
    const end=i>j?t:d.times[i],vl=i>j?len:m.length[i]
    const x1=X(d.times[i-1]),x2=X(end)
    poly(g,[[x1,486],[x1,Y(m.length[i-1])],[x2,Y(vl)],[x2,486]],i%2?teal+'1D':teal+'32',1,[],true)
  }
  line(g,L,Y(1),X(t),Y(1+.05*t),rose,4,[7,6])
  curve(g,d,m.length,t,X,Y,teal,4)
  line(g,a,181,X(t),Y(len),gold,2,[6,6])
  alpha(g,light,()=>aura(g,X(t),Y(len),teal))
  text(g,163,562,'∫ L dt ≈ '+f(total,4),teal,30,'left')
  text(g,1109,562,tr(s,'精確','Exact')+' = '+f(t+.025*t*t,4),rose,30,'right')
  alpha(g,cutoff,()=>{
    text(g,652,406,'ΔA = '+signed(total-t-.025*t*t,4),wine,37)
    const i=Math.floor(20+cutoff*110)
    arrow(g,X(d.times[i]),365,X(d.times[i]),Y(m.length[i])+13,wine,3,11)
  })
}
function point(g,k,x,y,r=7){
  if(k===0)dot(g,x,y,r,teal)
  else if(k===1)poly(g,[[x,y-r-1],[x+r+1,y],[x,y+r+1],[x-r-1,y]],wine,1,[],true)
  else dot(g,x,y,r+5,paper+'00',gold,3)
}

const cases=seq(3,k=>counts.map(n=>solve(k,n)))
const delayX=j=>mix(744,1168,j/3),delayY=scale(0,.75,471,135)
function refinement(g,s,q,exit=0){
  const start=smooth(0,.79,q)
  if(start<1)alpha(g,1-smooth(.15,.66,start),()=>area(g,s,6,8,false,1-start))
  // Lift the last mean-error and arrival-error measurements into two scales.
  const col=[teal,wine,gold],L0=[149,744],R0=[572,1168],Y=[scale(-12,-1,471,135),delayY]
  if(start<1&&start>0){
    for(const side of [0,1]){
      const x=mix(U,L0[side],start)
      alpha(g,smooth(0,.27,start)*(1-smooth(.78,1,start)),()=>aura(g,x,mix(486-200*D.base.length.at(-1),471,start)-127*Math.sin(Math.PI*start),teal))
    }
  }
  const reveal=keys(q,.51,0,1.05,3)
  const upto=[keys(q,1.85,-.05,2.35,0,3.79,1,4.52,2,4.96,3),keys(q,5,-.1,5.25,0,5.6,1,6.47,3),keys(q,6.55,-.1,7.6,3)]
  const y=(side,k,j)=>Y[side](side?cases[k][j].base.delay:Math.log10(cases[k][j].norm))
  alpha(g,smooth(.42,1,start)*(1-exit),()=>{
    for(let side=0;side<=1;side++){
      const l=L0[side],r=R0[side],X=scale(0,3,l,r),H=Y[side]
      text(g,l,51,side?tr(s,'到達延誤','Arrival delay  Δt'):tr(s,'終值誤差','Final error  L¹'),side?teal:wine,28,'left',465)
      line(g,l,126,l,471,muted);line(g,l,471,r,471,muted)
      const axis=side?[[0,'0'],[.2,'0.2'],[.4,'0.4'],[.6,'0.6']]:[[-12,'10⁻¹²'],[-10,'10⁻¹⁰'],[-8,'10⁻⁸'],[-6,'10⁻⁶'],[-4,'10⁻⁴'],[-2,'10⁻²']]
      for(const [v,t] of axis){
        text(g,l-15,H(v),t,muted,23,'right')
        line(g,l,H(v),r,H(v),rule,1.5,[6,5])
      }
      for(let j=0;j<4;j++)alpha(g,clamp(1+reveal-j),()=>{
        text(g,X(j),502,counts[j],ink,24);line(g,X(j),135,X(j),471,rule,1.5,[4,6])
      })
      text(g,r+50,502,'N',ink,22)
      if(q>=.88&&q<2.27&&!side)alpha(g,1-smooth(1.73,2.27,q),()=>{
        const v=smooth(.88,1.95,q)
        line(g,l,H(-2),X(3*v),H(-2-8*v),muted,3,[9,7])
        text(g,(l+r)/2,96,tr(s,'要求','Target')+'   ↘   ↘   ↘',muted,25)
      })
      for(let k=0;k<(side?3:2);k++){
        const u=upto[k]
        if(u<0)continue
        for(let j=1;j<=3;j++)if(u>j-1){
          const v=clamp(u-j+1),x=X(j-1+v),h=mix(y(side,k,j-1),y(side,k,j),v)
          if(k!==2)line(g,X(j-1),y(side,k,j-1),x,h,col[k],4.6,k===1?[10,5]:[])
          if(v<1&&k!==2)aura(g,x,h,col[k],7)
        }
        for(let j=0;j<=3;j++)alpha(g,k===2?smooth(j-.24,j,u):u>=j?1:0,()=>{
          point(g,k,X(j),y(side,k,j))
          if(k===2)dot(g,X(j),y(side,k,j),13+18*(1-smooth(j,j+.51,u)),gold+'18')
        })
      }
      if(q>=2.3){
        const k=q<5.15?0:1,j=Math.max(0,Math.min(3,Math.round(upto[k])))
        const d=cases[k][j]
        text(g,(l+r)/2,96,'N = '+d.n+'    '+(side?f(d.base.delay,6):exp(d.norm)),col[k],25)
      }
      if(q>5.5&&!side){
        const v=smooth(5.55,6.2,q)
        line(g,X(0),y(0,1,0)+22,X(v),mix(y(0,1,0),y(0,1,1),v)+22,gold,4)
      }
    }
    if(q<7.97){
      for(const [k,x] of [[0,133],[1,452],[2,794]])alpha(g,smooth(k===0?0:k===1?4.73:6.39,k===0?.8:k===1?5.16:6.94,q),()=>{
        point(g,k,x,565,8)
        const ratio=k===2&&q>7?' × 2':''
        text(g,x+24,565,names[k]+ratio,col[k],27,'left',399)
      })
    }else {
      const u=step(8,8.85,q)
      for(let i=0;i<12;i++){
        const k=Math.floor(i/4),j=i%4,v=smooth(i/13,(i+2)/13,u)
        point(g,k,mix(delayX(j),105+32*i,v),mix(y(1,k,j),565,v),7)
      }
      text(g,535,565,tr(s,'界限與質量','Bounds and mass')+'   '+Math.min(12,Math.ceil(12*u))+' / 12',teal,26,'left',451)
      text(g,1204,565,'L¹   ✗',wine,29,'right')
    }
  })
}
function prediction(g,s,q){
  const start=smooth(0,.72,q)
  if(start<1)refinement(g,s,9,smooth(0,.52,start))
  const a=keys(q,0,.8,1.9,.8,2.85,.2,3.83,.2,4.36,.8)
  const change=smooth(4.32,4.78,q),d=change>.5?G:D
  const t=q>=1.9&&q<=4.36?track(D,a).arrival:keys(q,0,4.8,1.90,D.base.arrival,4.36,D.base.arrival,4.85,G.base.arrival,5.03,4.3,5.67,3.04,6.48,4,7,4.51)
  alpha(g,smooth(.42,1,start),()=>linked(g,s,d,t,a,{done:true,old:change>.5&&q<5.5?D:null}))
  if(start>0&&start<1){
    const x=mix(delayX(0),scale(2.8,5.2,725,U)(D.base.arrival),start)
    const y=mix(delayY(D.base.delay),484-264*.8,start)-115*Math.sin(Math.PI*start)
    alpha(g,smooth(0,.14,start)*(1-smooth(.88,1,start)),()=>aura(g,x,y,gold,8.5))
  }
}
export const lab={
  chapter:7,title:['車流不變，訊號就準時嗎？','When will the detector signal?'],
  intro:['重算 12 個無量綱案例。拖動時間看感應器和隊長。原研究門檻為 0.80，其他值屬額外示範。','Replay the 12 dimensionless cases. Scrub time to inspect density and length. The study used 0.80. Other thresholds are teaching examples.'],
  controls:[
    {key:'k',label:['數值方法','Method'],value:0,options:names.map((v,i)=>[i,v,v])},
    {key:'n',label:['格數','Cells'],value:50,options:counts.map(n=>[n,String(n),String(n)])},
    {key:'t',label:['時間','Time'],min:0,max:6,step:.05,value:4},
    {key:'theta',label:['密度門檻','Density threshold'],min:.2,max:.85,step:.05,value:.8}
  ],
  format:(key,v)=>key==='theta'||key==='t'?f(v):String(v),
  readout({k,n,t,theta}){
    const d=solve(k,n),{arrival,delay}=track(d,theta)
    const {reading,state}=sample(d,t),length=2-contour(state,theta)
    const now=t>=arrival,benchmark=Math.abs(theta-.8)<1e-7
    return [
      (benchmark?'原研究門檻':'額外示範')+'。感應器讀數 '+f(reading,3)+'，'+(now?'已觸發':'未觸發')+'。全段首次上穿 '+f(arrival,4)+'，比精確時間 4 '+(delay>0?'晚':'早')+f(Math.abs(delay),4)+'。目前隊長 '+f(length,4)+'，精確值 '+f(2-shock(t),4)+'。',
      (benchmark?'Study threshold':'Teaching example')+'. Reading '+f(reading,3)+', '+(now?'on':'off')+'. First crossing at '+f(arrival,4)+', '+f(Math.abs(delay),4)+(delay>0?' late':' early')+' relative to t = 4. Current length '+f(length,4)+', exact '+f(2-shock(t),4)+'.'
    ]
  }
}
const chapters=[intro,fluxStory,cells,methods,sensorStory,queue,refinement,prediction]
export function draw(g,s){
  g.lineCap='round';g.lineJoin='round'
  if(s.params){
    const {k,n,t,theta}=s.params
    linked(g,s,solve(k,n),t,theta,{done:true,t0:0,t1:6,lab:true})
  }else chapters[s.chapter](g,s,s.cue+s.u)
}
