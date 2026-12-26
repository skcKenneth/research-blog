// Coordinates in the movie always denote either the study's line x or
// its simulation time t. The player supplies its own clock and captions.
import {length,sensor,site,monitor,level,finish,trial,frame,clamp,labels,kinds,defaults,held,training} from './data.mjs'
export const nativePalette=true
const ink='#231F23',wine='#7A1E3A',blue='#00647A',gold='#875607',gray='#5E5256',rule='#D7C8B8',paper='#FBF6E9',rose='#A12B4B'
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

export const landing=[112+1056*7/26,166]
const standard=()=>trial(0,1)
const continued=()=>trial(0,1,1,100)
const tip=(u,dx)=>{
 for(let i=u.length-1;i>=1;i--)if(u[i-1]>=level&&u[i]<level)return dx*(i-1+(u[i-1]-level)/(u[i-1]-u[i]))
 return null
}
function wave(g,a,time,opt={}){
 const {alpha,words,txt,ring,halo,curve,brace,segment,arrow}=g
 const {left=112,right=1168,base=402,height=236,limit=80,recovery=1,sites=1,showGate=1,marks=1,axis=1,trigger=1,watch=1,tags=0,tipOn=0,particles=1}=opt
 const X=x=>left+(right-left)*x/limit,Y=u=>base-u*height
 const now=frame(a,time)
 const q=Array.from(now.u,(u,j)=>[X(a.x[j]),Y(u)])
 const r=Array.from(now.v,(v,j)=>[X(a.x[j]),Y(4*v)])
 const source=tip(now.u,a.dx)
 const S=X(sensor),T=X(site),M=X(monitor),G=Y(level)
 clipped(g,left-3,Y(1.27),right-left+6,height*1.79,()=>{
   alpha(sites*trigger,()=>segment([S,Y(1.12)],[S,Y(-.47)],blue,2.1,[7,6]))
   alpha(sites*watch,()=>segment([M,Y(1.12)],[M,Y(-.47)],gold,2.4,[7,6]))
   alpha(showGate,()=>{
     segment([left,G],[right,G],gold,2,[8,7])
     if(source!==null){
       const p=[X(source),G]
       halo(p,31,wine);ring(p,8,paper);ring(p,6.1,wine)
     }
   })
   if(a.policy===2&&now.active){
     rect(g,left,Y(1.1),right-left,height*1.55,rose+'19')
     for(let i=0;i<12;i++){
       const x0=left+(right-left)*(i+.5)/12
       arrow([x0,Y(.66)],[x0,Y(.35)],wine,2.8,8)
     }
   }
   alpha(sites*marks,()=>{
     const x=X(31.5),w=X(36.5)-x
     rect(g,x,Y(1.1),w,height*1.55,now.active?rose+'24':gold+'12')
     for(const j of [x,x+w])segment([j,Y(1.1)],[j,Y(-.46)],wine,1.7,[6,6])
     if(now.active)for(let i=0;i<4;i++){
       const x0=x+w*(i+.5)/4
       const p=.68+.13*cos(time*4.2)
       arrow([x0,Y(p)],[x0,Y(p-.29)],wine,2.9,8)
     }
   })
   curve([[left,base],...q,[q.at(-1)[0],base]],wine+'14',1,[],true)
   alpha(particles,()=>{
     for(let j=0;j<q.length;j++){
       const [x,y]=q[j]
       if(x>right+4)break
       if(abs(y-base)>1)segment([x,base],[x,y],wine+'2F',1.6)
       if(j%2===0)ring([x,base],2.55,gray+'72')
     }
   })
   segment([left,base],[right,base],gray,1.7)
   alpha(recovery,()=>{
     curve([[left,base],...r,[r.at(-1)[0],base]],blue+'14',1,[],true)
     curve(r,blue,3.8,[11,6])
   })
   curve(q,wine,5.6)
   alpha(tipOn,()=>{halo(q[14],30,wine);ring(q[14],8,wine)})
   for(const [x0,u,col,en] of [[S,now.u[a.seen],blue,trigger],[M,now.m,gold,watch]]){
     alpha(sites*en,()=>{
       halo([x0,Y(u)],27,col)
       ring([x0,Y(u)],10,paper)
       ring([x0,Y(u)],7.4,col)
     })
   }
 })
 alpha(axis,()=>{
   txt('0',left-22,base+37,24,gray)
   txt(Math.round(limit),right+24,base+37,24,gray)
   txt('x',right+37,base,24,gray,48,'center',true)
 })
 alpha(showGate,()=>txt('0.45',left-11,G,23,gold,60,'right'))
 alpha(tags,()=>{
   txt('u',left+54,base-height-27,34,wine,50,'center',true)
   txt('4v',left+52,base-4*height*now.v[0]+33,28,blue,74,'center',true)
 })
 const y=base+height*.48+30
 alpha(sites,()=>{
   alpha(trigger,()=>txt('S  24',S,y,25,blue,115))
   alpha(marks,()=>txt('I  34',T,y,25,wine,115))
   alpha(watch,()=>txt('M  48',M,y,25,gold,115))
 })
 return {X,Y,now,q,S,T,M,G,source}
}
function beginning(g,t){
 const {alpha,words,txt,ring,halo,brace,segment,arrow}=g
 const a=t>=6.5&&t<10.67?standard():trial(0,0)
 const time=ramp(t,0,0,1.12,11,2.65,21,3.92,29.3,4.54,52.4,5.02,65,6.05,28.4,6.92,32.96,7.92,45.56,8.94,52.76,9.89,85,10.67,31,11.19,61,11.93,67,12.74,79.4,13.19,85,14,65,15,84.6,16.5,85)
 const sites=smooth(t,5.66,6.19)
 const limit=ramp(t,0,26,2,39,4.78,63,5.81,58,9.87,60,14.05,59,16.49,80)
 const act=win(t,7.11,10.68,.31)
 const watch=smooth(t,8.54,9.28)
 const {X,Y,now,q,S,T,M,G,source}=wave(g,a,time,{limit,sites,showGate:smooth(t,5.87,6.48),recovery:smooth(t,1.87,2.59),tags:win(t,2,3.62),trigger:1-smooth(t,12.95,13.69),marks:act,watch,tipOn:1-smooth(t,0,.57)})
 alpha(win(t,-.52,2.16,.38),()=>{
   if(source===null)return
   const x=X(source)
   const q=x+175
   arrow([x+20,136],[q,136],wine,3.6,12)
   words('波前','Front',q,81,24,wine,216)
   segment([x,150],[x,G],wine,1.8,[6,6]);ring([x,G],6.5,wine)
 })
 alpha(win(t,1.98,3.11,.27),()=>{
   const i=22,k=X(a.x[i])
   segment([k,150],[k,402],gray,1.6,[5,5])
   for(const [v,col] of [[now.u[i],wine],[4*now.v[i],blue]]){
     ring([k,Y(v)],8,col)
     arrow([k+18,Y(v)],[k+66,Y(v)],col,2.7,9)
   }
   txt('( u, v )',k,98,37,ink,268,'center',true)
 })
 alpha(win(t,3.02,3.99,.24),()=>{
   txt('Δu / Δt',767,69,29,ink,220,'center',true)
   txt('D ∂²u / ∂x²   +   u (u − a) (1 − u)',809,122,32,wine,610,'center',true)
   const i=Math.floor((source||0)*2)
   for(let k=-1;k<=1;k++){
     const p=q[i+k]
     ring(p,7,paper);ring(p,5,wine)
   }
   const left=q[i-1],right=q[i+1]
   arrow([left[0]-67,left[1]],[left[0]-15,left[1]],wine,2.8,11)
   arrow([right[0]+67,right[1]],[right[0]+15,right[1]],wine,2.8,11)
 })
 alpha(win(t,3.95,5.02,.23),()=>{
   alpha(1-smooth(t,4.75,4.93),()=>{
     words('慢恢復','Recovery',303,78,24,blue,297)
     txt('Δv / Δt = ε (u − γv)',794,81,33,blue,436,'center',true)
   })
   for(let j=0;j<=10;j++){
     const k=3*j+1,xx=X(a.x[k]),p=Y(now.u[k])
     arrow([xx,p-6-heightOf(now.v[k])],[xx,p-5],blue,2.5,8)
   }
 })
 alpha(win(t,4.94,5.98,.21),()=>{
   txt('∂u / ∂t = D ∂²u / ∂x² + u (u − a) (1 − u) − v + I',640,90,33,ink,1084,'center',true)
   txt('4v',X(2),Y(4*now.v[4])-35,28,blue,89,'center',true)
 })
 alpha(win(t,5.98,7.18,.28),()=>{
   words('感測點','Sensor',S,82,26,blue,273)
   txt('u(24) > 0.45',S+317,81,31,blue,298,'center',true)
   ring([S,G],19,blue,2.8)
 })
 alpha(win(t,7.09,8.31,.26),()=>{
   const k=smooth(t,7.08,7.97)
   brace([S,139],[T,139],blue,3)
   ring([mix(S,T,k),139],7,gold)
   txt('Δt = 12 + 0.6',(S+T)/2,82,31,blue,327,'center',true)
 })
 alpha(win(t,8.13,9.06,.22),()=>{
   alpha(smooth(t,8.32,8.51),()=>words('局部脈衝','Local pulse',T,78,27,wine,326))
   brace([X(31.5),131],[X(36.5),131],wine)
 })
 alpha(win(t,8.99,10.51,.32),()=>{
   words('監測點','Monitor',M,75,26,gold,239)
   txt('u(48) = '+now.m.toFixed(3),M,139,26,ink,258)
 })
 alpha(win(t,10.66,13.17,.26),()=>{
   words('無作用','No forcing',X(29),77,26,blue,339)
   txt('u(48) = '+now.m.toFixed(3),M,80,27,gold,300)
   const u=clamp((time-28)/57)
   brace([X(8),565],[X(8)+812*u,565],gold)
   txt('t = '+time.toFixed(1),X(8)+882,566,24,gold,125)
 })
 alpha(win(t,13.26,15.41,.42),()=>{
   const u=smooth(t,13.13,14.71)
   const x=X(source||35),gap=M-x
   const lo=Math.min(M,x),hi=Math.max(M,x)
   segment([x,136],[x,G],wine,1.8,[5,4])
   brace([lo,134],[hi,134],wine)
   words('觀察窗口','Observation window',650,76,25,ink,386)
   if(gap>5)ring([mix(lo,hi,u),134],7,wine)
 })
 alpha(win(t,15.22,17.08,.39),()=>{
   alpha(win(t,15.42,16.68,.22),()=>words('固定終點','Fixed endpoint',613,68,26,ink,364))
   txt('t = '+time.toFixed(1),M,132,31,gold,172)
   ring([M,Y(now.m)],13+10*smooth(t,15.12,16.54),gold,2.6)
 })
}
const heightOf=v=>min(58,6+v*300)

function map(g,t){
 const {alpha,ring,txt,words,segment,curve,brace,halo}=g
 const a=standard(),turn=smooth(t,16.58,17.73),stretch=smooth(t,18.22,19.54)
 const X=x=>112+x*13.2,Y=u=>104+4.98*u
 const x=X(31.5),w=X(36.5)-x,y=Y(a.start),h=Y(7.2)-Y(0)
 const reveal=ramp(t,16.53,85,17.22,41,17.94,85,18.75,85)
 const field=1-smooth(t,18.33,19.24)
 const source=trial(0,0)
 // Transform one spatial curve into a stack of time slices. Left/right
 // coordinate is still x. The crest marker tracks the level set u=.45.
 alpha(field,()=>{
   const track=[]
   for(let j=0;j<=42;j++){
     const time=j*2
     if(time>reveal)break
     const u=a.frames[j*5].u
     const pt=tip(u,.5)
     if(pt!==null)track.push([X(pt),Y(time)])
     const yy=Y(time)
     const points=Array.from(u,(v,i)=>[X(i*.5),yy-16*v])
     alpha(turn,()=>{
       curve([...points,[X(80),yy],[X(0),yy]],wine+'1B',1,[],true)
       curve(points,wine,1.2)
     })
   }
   const v=frame(reveal<45.56||t<17.22?source:a,reveal)
   const points=Array.from(v.u,(value,j)=>[X(.5*j),mix(402-236*value,Y(reveal)-16*value,turn)])
   curve(points,wine,5-2.7*turn)
   alpha(turn,()=>{
     for(const [p,col] of [[sensor,blue],[site,wine],[monitor,gold]]){
       segment([X(p),100],[X(p),545],col,2.25,[6,6]);txt(p,X(p),63,24,col)
     }
     segment([112,83],[1177,83],gray,1.65)
     g.arrow([91,94],[91,537],gray,2.3)
     txt('t',59,143,27,gray,39,'center',true)
     txt('x',1196,82,27,gray,39,'center',true)
     curve(track,blue,3.5)
     if(track.length)halo(track.at(-1),16,blue)
     txt('0',62,102,20,gray);txt('85',62,530,23,gray)
     ring([X(sensor),Y(a.trigger)],7,blue)
     curve([[X(sensor),Y(a.trigger)],[X(sensor),y],[x,y]],gold,2.6)
   })
 })
 const x0=mix(x,250,stretch),y0=mix(y,178,stretch)
 const W=mix(w,336,stretch),H=mix(h,254,stretch)
 alpha(smooth(t,17.51,18.16)*(1-smooth(t,19.97,20.65)),()=>{
   rect(g,x0,y0,W,H,blue+'25')
   for(let j=0;j<12;j++)for(let i=0;i<10;i++){
     const u=clamp(1.6*smooth(t,18.34,19.88)-.5*(i/10+j/12))
     if(u>0)rect(g,x0+W*i/10,y0+H*j/12,W/10-1,H/12-1,wine+'67')
   }
   curve([[x0,y0],[x0+W,y0],[x0+W,y0+H],[x0,y0+H],[x0,y0]],wine,3.7)
   alpha(win(t,17.91,19.99,.26),()=>{
     brace([x0,y0-29],[x0+W,y0-29],wine)
     txt('5',x0+W/2,y0-60,29,wine,93)
     brace([x0+W+26,y0],[x0+W+26,y0+H],wine)
     txt('7.2',x0+W+78,y0+H/2,27,wine,87)
   })
   alpha(win(t,18.93,20.18,.24),()=>{
     words('平方積分','Squared input',923,189,27,wine,355)
     txt('E = ∫∫ I² dx dt',923,305,43,ink,461,'center',true)
     txt('Σ I² Δx Δt',923,394,33,blue,338,'center',true)
   })
 })
}
export const eligible=(i,j)=>j===8?i>=1:j===7&&i>=2
const gridPoint=(i,j)=>[186+61*i,515-50*j]
function choices(g,t){
 const {alpha,ring,txt,words,segment,curve,brace,halo}=g
 const spread=smooth(t,19.87,20.83)
 const leave=smooth(t,23.59,24.65)
 const chosen=smooth(t,22.3,23.16)
 const origin=[418,305],focus=gridPoint(1,8)
 const screen=1-smooth(t,24.16,24.72)
 alpha(screen,()=>{
   for(let j=0;j<9;j++)for(let i=0;i<9;i++){
     const peak=eligible(i,j),active=i===1&&j===8
     const p=pair(pair(origin,gridPoint(i,j),spread),focus,leave)
     const q=smooth(t,20.93+i*.079,21.43+i*.079)
     alpha(spread*(active?1:1-leave),()=>{
       const w=11+1.8*i,h=8+2.63*j
       rect(g,p[0]-w*.5,p[1]-h*.5,w,h,peak&&q>.5?blue:gray+'4D')
       if(peak){
         alpha(q,()=>ring(p,20,blue,2.1))
         const cost=(.2+i*.125)**2*(j+1)*.8*5.5
         alpha(win(t,21.96,23.32,.29),()=>{
           const v=clamp((t-21.88)*1.34)
           const y=488-342*cost/57.024
           const x=794+48*(i-1)+18*(8-j)
           const pt=pair(p,[x,y],v)
           if(v>.8)segment([x,492],pt,blue+'7E',2.3)
           ring(pt,active?9:5,active?gold:blue)
         })
       }
       if(active)alpha(chosen,()=>{ring(p,24,gold,3.4);halo(p,27,gold)})
     })
   }
   alpha(spread*(1-leave),()=>{
     words('強度','Magnitude',426,66,23,gray,310)
     txt('0.2',186,561,23,gray);txt('1.2',674,561,23,gray)
     txt('0.8',117,515,23,gray);txt('7.2',117,115,23,gray)
     words('時長','Duration',102,317,21,gray,116)
   })
 })
 alpha(win(t,20.3,21.03,.2),()=>{
   txt('9 × 9',949,236,51,wine)
   words('每種 42 次','42 trials each',949,359,27,ink,384)
 })
 alpha(win(t,21.04,22.27,.24),()=>{
   txt('≥ 90%',949,221,42,blue)
   txt('15 / 81',949,329,54,ink)
   words('合資格','Eligible',949,426,25,blue,407)
 })
 alpha(win(t,22.17,23.29,.21),()=>{
   txt('E',783,97,36,ink,110,'center',true)
   alpha(smooth(t,22.55,23),()=>txt('4.183',798,550,27,gold,146))
 })
 alpha(win(t,23.24,24.06,.22),()=>{
   const f=smooth(t,23.27,23.83)
   const w=166,h=232*f
   rect(g,889,364-h,w,h,wine+'42')
   curve([[889,364-h],[1055,364-h],[1055,364],[889,364],[889,364-h]],wine,3.1)
   brace([1081,364-h],[1081,364],gold)
   txt('7.2',1140,244,28,gold)
   txt('I = −0.325',978,428,32,wine,302,'center',true)
 })
}
function cluster(g,t){
 const {alpha,ring,txt,words,segment,curve,brace}=g
 const begin=smooth(t,23.84,24.61)
 const test=smooth(t,24.89,25.39)
 const fix=smooth(t,25.33,26.36)
 const rotate=smooth(t,26.53,27.95)
 const point=(j,k)=>[640+53*((j%k)-(k-1)/2),296+(floor(j/k)-(k===7?2.5:4))*47]
 const heldRow=(j)=>orbit(j)
 for(let j=0;j<90;j++){
   const p=pair(gridPoint(1,8),point(j%42,7),begin)
   const entered=stepIn(fix,j)
   const h=pair(pair(p,point(j,10),test),heldRow(j),rotate)
   const training=j<42?(1-test):0
   alpha(begin*training,()=>ring(h,10,j<40?blue:gold,j<40?0:2.6))
   const shown=j<36?1:entered
   const appear=test*shown
   if(appear>0)alpha(appear,()=>{
     const pt=pair([979,102],h,shown)
     ring(pt,mix(10,7.65,rotate),j<36&&fix<1?wine:blue,2.1)
   })
 }
 alpha(win(t,24.22,25.02,.23),()=>{
   words('訓練','Training',640,94,28,blue,369)
   txt('40 / 42',640,523,42,ink)
 })
 alpha(win(t,25.02,26.42,.3),()=>{
   words('文章','Article',205,209,25,gray,198)
   txt('36',205,297,47,wine,173)
   words('執行紀錄','Recorded run',1075,209,24,blue,260)
   txt('90',1075,297,47,blue,182)
   alpha(smooth(t,25.26,25.83),()=>segment([164,308],[246,283],wine,3.5))
   txt('n = 90',640,554,32,blue,261,'center',true)
 })
 alpha(win(t,26.33,27.85,.31),()=>{
   const d=clamp(t-26.51)
   words('同一組留出案例','Same held-out tests',640,556,26,ink,477)
   if(rotate<.88)brace([303,95+365*d],[971,95+365*d],gold)
 })
}
const stepIn=(u,j)=>smooth(u,.67*clamp((j-36)/53),.67*clamp((j-36)/53)+.32)
const orbit=j=>{
 const a=PI*mix(-.82,.82,(j>>1)/44),r=j%2?212:190
 return [640+1.32*r*sin(a),274-r*cos(a)]
}

const policyName=[['無作用','No forcing'],['局部脈衝','Local pulse'],['全域周期作用','Periodic global']]
function compare(g,t){
 const {alpha,words,ring,curve,segment,brace,txt,halo}=g
 const time=t<29?0:t<31?2:1
 const progress=t<29?smooth(t,27.88,28.84):t<31?smooth(t,29.01,29.84):smooth(t,31,31.74)
 const cohort=held[time]
 const count=t<29?21*progress:t<31?21+69*progress:90-5*progress
 const settle=smooth(t,34.02,35.12)
 const reveal=smooth(t,27.68,27.96)
 const x=116,y=482,len=1048/held[2].cost
 const cost=held[1].cost*len
 const fill=smooth(t,29.82,30.94)
 for(let j=0;j<90;j++){
   const pt=orbit(j)
   const fired=j<count
   const col=fired?blue:gold
   const aim=[130+1010*j/89,463]
   const p=pair(pt,aim,settle)
   const emph=fired?1-.82*settle:1
   alpha(reveal*(1-settle*.88),()=>{
     ring(p,7.65,blue,2.1)
     if(t>28)ring(p,emph*(fired?6.4:8.5),col)
     if(progress>.04&&progress<.986&&abs(j-count)<1)halo(p,19,gold)
     if(!fired&&time===1)ring(p,11.4,gold,2.1)
   })
 }
 alpha(reveal*(1-smooth(t,33.82,34.45)),()=>{
   const k=progress<.47&&t>29?(t<31?0:2):time
   const color=k===1?wine:blue
   words(...policyName[k],640,198,27,color,350)
   const f=t<29?smooth(t,27.89,28.67):abs(2*progress-1)
   alpha(f,()=>txt(held[k].quiet+' / 90',640,287,48,ink,344))
   alpha(f,()=>words('保持在門檻下','Below cutoff',640,365,23,gray,330))
 })
 alpha(win(t,28.06,29.14,.19),()=>{
   txt('69 / 90',1066,235,39,gold,264)
   words('觸線或越線','Reached cutoff',1066,311,24,gold,267)
 })
 alpha(win(t,30.92,34.14,.24),()=>{
   const p=orbit(85)
   segment([p[0]+17,p[1]],[954,p[1]],gold,1.9,[6,5])
   txt('5 / 90',1090,327,36,gold,195)
   words('達門檻','At or above',1090,386,24,gold,261)
 })
 alpha(win(t,29.76,34.81,.37),()=>{
   const lift=smooth(t,31.32,32.05)
   const L=x+1048*fill
   const h=y-7
   txt('E',74,h,28,ink,74,'center',true)
   segment([x,h],[L,h],blue,8)
   ring([L,h],8,blue)
   alpha(smooth(t,30.19,30.78),()=>txt('29.428',1071,h-36,28,blue,215))
   const w=cost*lift
   alpha(lift,()=>{
     segment([x,y+47],[x+w,y+47],wine,8)
     ring([x+w,y+47],8,wine)
     txt('4.183',x+cost/2,y+90,26,wine,214)
   })
   const f=smooth(t,32.42,33.86)
   for(let j=1;j<7;j++){
     const q=stepIn(f,36+9*(j-1))
     if(q===0)continue
     const left=x+j*cost
     segment([left+6,y+47],[left+mix(6,cost-5,q),y+47],wine,7.2)
     ring([left,y+47],3.6,paper)
   }
   alpha(smooth(t,33.04,33.69),()=>{
     brace([x+cost*6,y+84],[x+cost*7,y+84],wine)
     txt('× 7',667,565,30,wine)
   })
 })
}
function readPeak(g,a,opt){
 const {alpha,ring,txt,segment,curve,halo}=g
 const {l=130,r=1140,base=463,amp=330,lo=0,hi=100,until=85,marks=1,boundary=1,gate=level,label=1,band=1}=opt
 const X=k=>l+(r-l)*(k-lo)/(hi-lo),Y=u=>base-amp*u
 const cut=X(85)
 const end=min(until,hi)
 const ref=X(end)
 const n=Math.min(a.line.length-1,Math.floor(end/a.dt+1e-8))
 const sy=Y(a.line[n])
 if(band)alpha(band,()=>rect(g,l,Y(gate),Math.max(0,Math.min(cut,r)-l),base-Y(gate),blue+'0C'))
 segment([l,base],[r,base],gray,1.9)
 if(cut<=r+2)alpha(boundary,()=>{
   segment([cut,Y(1.1)],[cut,base+14],gray,2.2,[7,6])
   txt('85',cut,base+36,25,gray,75)
 })
 alpha(marks,()=>{
   segment([l,Y(gate)],[r,Y(gate)],gold,2.6,[9,7])
   txt(gate.toFixed(2),l-16,Y(gate),24,gold,73,'right')
   txt('t',r+35,base,27,ink,54,'center',true)
 })
 alpha(label,()=>txt('u(48,t)',l-6,Y(1.1)-16,28,ink,234,'left',true))
 const make=(i,j,col)=>{
   if(i>=j)return
   const line=[]
   for(let k=i;k<=j;k+=2)line.push([X(a.dt*k),Y(a.line[k])])
   line.push([X(a.dt*j),Y(a.line[j])])
   curve(line,col,5)
 }
 const i0=Math.max(0,Math.ceil(lo/a.dt)),i1=Math.round(85/a.dt)
 make(i0,min(n,i1),wine)
 if(n>i1)make(max(i0,i1),n,blue)
 halo([ref,sy],22,n>i1?blue:wine);ring([ref,sy],7.6,n>i1?blue:wine)
 return {X,Y,cut,ref,sy,index:n}
}
function windowTest(g,t){
 const {alpha,txt,words,curve,ring,segment,brace}=g
 const a=continued()
 const lo=ramp(t,35.06,0,36.17,47,37.83,62,39.93,66,42,66,42.97,0)
 const hi=ramp(t,38.74,85,39.83,100)
 const until=ramp(t,34.58,41,35.91,85,36.99,85,37.23,78,38.69,85,39.77,89.45,40.68,90.52,42.22,100)
 const {X,Y,cut,ref,sy,index}=readPeak(g,a,{lo,hi,until,boundary:1-smooth(t,42.4,43.05)})
 const peak=a.maximum[index]
 alpha(win(t,34.78,35.99,.32),()=>{
   txt('M = max u(48,t)',661,79,34,wine,470,'center',true)
   words('整個窗口','Full window',592,198,24,gray,271)
   brace([130,556],[ref,556],gold)
 })
 alpha(win(t,35.89,37.15,.28),()=>{
   const v=ramp(t,35.91,.195,36.39,.45,36.63,.45,36.76,.413,36.97,.28)
   const y=Y(v)
   // A comparison glyph with its own x position, not a measured sample.
   const x=395
   const rule=v>=level?gold:blue
   segment([x,Y(0)],[x,y],rule,3.3);ring([x,y],8,rule)
   words('判定示意','Rule only',x,151,24,gray,260)
   txt('M < 0.45',746,367,36,blue,347,'center',true)
   txt('M ≥ 0.45',746,257,36,gold,347,'center',true)
   brace([x+36,y],[x+36,Y(level)],gold)
 })
 alpha(win(t,37,38.93,.21),()=>{
   txt('M = '+peak.toFixed(3),804,213,34,wine,300)
   words('原來的窗口','Original window',684,77,26,ink,389)
   alpha(smooth(t,37.85,38.6),()=>{
     const x=X(84),y=Y(a.line[2100])
     g.arrow([x,y],[X(85),Y(a.line[2125])],blue,4,9)
     ring([x,y],6,blue)
   })
 })
 alpha(win(t,38.88,42.24,.3),()=>{
   alpha(1-smooth(t,41.76,42.03),()=>words('另一項檢查，單一例子','Separate check · one example',641,65,25,blue,543))
   const mark=X(90)
   if(hi>92){
     segment([mark,Y(0)],[mark,Y(level)],blue,2,[5,4])
     ring([mark,Y(a.line[2250])],14,blue,2.4)
     txt('90',mark,502,24,blue,72)
     brace([cut,542],[mark,542],blue)
     txt('+ 5',mix(cut,mark,.5),578,26,blue,94)
   }
   if(hi>99)txt('100',X(100),503,24,blue)
   alpha(1-smooth(t,41.76,42.03),()=>txt('u = '+a.line[index].toFixed(3),516,205,34,index>=2250?blue:wine,309))
 })
 alpha(win(t,42.04,43.23,.33),()=>{
   txt('85 / 90',459,202,45,wine,327)
   words('原評分，終點為 85','Original test ends at 85',447,83,25,ink,448)
   segment([cut,166],[cut,Y(a.line[2125])],wine,3)
   ring([cut,Y(a.line[2125])],9,wine)
 })
}

function refine(g,t){
 const {alpha,words,txt,ring,curve,segment,brace,halo}=g
 const layers=[trial(0,1,0),standard(),trial(0,1,2)]
 const start=smooth(t,42.64,43.92)
 const open=smooth(t,43.72,44.94)
 const focus=win(t,44.84,47.65,.68)
 const cost=smooth(t,47.64,48.28)
 const delta=smooth(t,48.89,49.77)
 const origin=mix(640,465,cost)
 const H=mix(121,74,cost)
 const X=x=>origin+(x-34)*H
 const edgeAt=mix(1,2.5,start)
 const x0=X(34-edgeAt),x1=X(34+edgeAt)
 const yHigh=131,yLow=509
 const B=mix(302,yHigh,open),L=mix(325,yLow,open)
 rect(g,x0,mix(B,130,start),x1-x0,mix(L-B,378,start),wine+'0F')
 for(const x of [x0,x1])segment([x,118],[x,530],wine,2.7,[7,5])
 brace([x0,110],[x1,110],wine)
 alpha(start,()=>txt('5',origin,75,31,wine))
 const points=[]
 for(let i=0;i<3;i++){
   const a=layers[i],Y=mix(320,171+i*152,open),p=[X(34),Y]
   const active=a.x.filter(z=>abs(z-34)<=2.5)
   const visible=i===1?1:open*(1-.75*focus)
   const measure=i===1?win(t,45.31,47.71,.54):0
   const color=i===1?blue:gray
   alpha(visible,()=>{
     const count=clamp((t-44.95)*.99,0,1)
     segment([X(30.5),Y],[X(37.5),Y],gray,1.7)
     for(let j=0;j<a.n;j++){
       const x=X(a.x[j])
       if(a.x[j]<30.5||a.x[j]>37.5)continue
       const inside=abs(a.x[j]-34)<=2.5
       const ordinal=active.indexOf(a.x[j])
       const shine=i===1&&measure&&inside&&ordinal<active.length*count
       const r=inside?6.7:5
       if(inside){
         const dx=a.dx*H
         const k=ramp(t,44.77,0,45.86,1,47.96,1,48.31,.4)
         const q=clamp(k*1.4-.4*ordinal/active.length)
         const depth=22*q*(i===1?1:.83)
         rect(g,x-.5*dx,Y-depth,dx,depth*2,(shine?blue:gray)+'20')
         if(depth>1)segment([x-dx*.5,Y-depth],[x-dx*.5,Y+depth],color,1.3)
       }
       ring([x,Y],r,inside?color:'#BAAD9D',inside?0:1.8)
       if(shine&&ordinal===floor(active.length*count))halo([x,Y],22,blue)
     }
     alpha(smooth(open,.43,.74),()=>{
       txt('N = '+a.n,X(30.5)-22,Y-11,24,color,148,'right')
       txt('Δt '+a.dt,X(30.5)-22,Y+22,21,gray,133,'right')
     })
     const xLeft=X(active[0]-.5*a.dx),xRight=X(active.at(-1)+.5*a.dx)
     alpha(measure,()=>{
       brace([xLeft,Y+52],[xRight,Y+52],blue)
       txt('11 × 0.5 = 5.5',origin,Y+90,31,blue,316)
       for(const x of [x0,x1])ring([x,Y],15,wine,3)
     })
     alpha(win(t,46.91,48.03,.37),()=>{
       txt(a.width.toFixed(1),X(37.5)+84,Y,31,color,132)
     })
     const length=mix(a.energy*67,abs(a.peak-layers[2].peak)*6800,delta)
     const right=855+length
     points.push([right,Y])
     alpha(cost,()=>{
       segment([855,Y],[right,Y],color,3.8)
       ring([right,Y],7.6,color)
       const number=delta<.46?a.energy.toFixed(3):abs(a.peak-layers[2].peak).toFixed(4)
       txt(number,mix(855,right,.5),Y-37,26,color,141)
     })
   })
 }
 alpha(win(t,43.02,44.34,.31),()=>{
   words('取樣點','Sample points',638,544,26,blue,384)
 })
 alpha(cost,()=>{
   curve(slice(points,2*clamp((t-48.24)/.67)),gold,2.4,[6,7])
   const name=delta<.46?['代價','Cost']:['峰值差','Peak gap']
   words(...name,972,67,25,ink,336)
 })
 alpha(win(t,49.74,51.13,.42),()=>{
   txt('0.095   ·   0.119   ·   0.133   <   0.45',679,568,30,wine,807)
   const k=smooth(t,49.89,50.85)
   ring(points[min(2,floor(k*3))],17,gold,2.9)
 })
}
function sideBySide(g,a,time,expand=1,params=false){
 const {alpha,words,txt,ring,curve,brace,segment}=g
 const {now,M,Y}=wave(g,a,time,{left:100,right:mix(1170,729,expand),base:394,height:213,limit:mix(80,60,expand),recovery:1,sites:1,marks:a.policy===1||a.policy===3?1:0,trigger:a.policy===2?0:1,watch:1,showGate:1})
 const l=818,r=1160
 alpha(smooth(expand,.92,1),()=>{
   const {ref,sy,cut}=readPeak(g,a,{l,r,base:394,amp:209,lo:0,hi:85,until:time,label:0})
   const t=max(0,time)
   const color=now.max>=level?wine:blue
   txt('u(48,t)',986,149,28,ink,244,'center',true)
   txt('0',l-12,439,24,gray)
   const top=Y(now.m)
   curve([[M,top],[M+33,top],[l-36,sy],[ref,sy]],gold+'95',1.9,[5,6])
   ring([ref,sy],7.4,color)
   txt('M = '+now.max.toFixed(3),973,489,31,color,310)
   if(t>=finish){
     const note=now.max>=level?['達門檻','Reached cutoff']:['低於門檻','Below cutoff']
     words(...note,974,553,27,color,354)
   }else txt('t = '+t.toFixed(1),970,553,26,ink,315)
 })
 alpha(expand,()=>{
   words(...labels[a.scenario],266,72,31,ink,355)
   words(...kinds[a.policy],604,72,31,wine,278)
   txt('E = '+now.energy.toFixed(3),981,73,28,blue,317)
   segment([176,568],[215,568],wine,4)
   txt('u',240,568,28,wine,54,'center',true)
   segment([342,568],[382,568],blue,3.4,[7,5])
   txt('4v',417,568,27,blue,75,'center',true)
 })
}
export const lab={
 chapter:6,
 title:['在同一位置比較波前','Compare the wave at one monitor'],
 intro:['切換三個數學例子，拖動模擬時間，觀察波前和位置 48 的讀數。M 是截至該刻的峰值。終點為 85，低於 0.45 才算阻擋。這些例子不加入留出統計。','Switch examples and move through simulation time. M is the running peak at position 48. A peak below 0.45 through time 85 counts as blocked. These examples are separate from the held-out tests.'],
 controls:[
   {key:'case',label:['例子','Example'],value:defaults.case,options:labels.map((v,i)=>[i,...v])},
   {key:'policy',label:['作用方式','Forcing'],value:defaults.policy,options:kinds.map((v,i)=>[i,...v])},
   {key:'time',label:['模擬時間','Simulation time'],value:finish,min:0,max:finish,step:1}
 ],
 readout(p){
   const a=trial(p.case,p.policy),f=frame(a,p.time)
   const z=f.max>=level?'已達門檻':p.time<85?'暫時低於門檻':'整個窗口都低於門檻'
   const e=f.max>=level?'The monitor reached the cutoff.':p.time<85?'The reading is below the cutoff so far.':'The peak stayed below the cutoff through time 85.'
   const peak=f.max.toFixed(4),cost=f.energy.toFixed(3)
   return [labels[p.case][0]+'，'+kinds[p.policy][0]+'。截至時間 '+p.time+'，峰值 '+peak+'，代價 '+cost+'。'+z+'。',labels[p.case][1]+' · '+kinds[p.policy][1]+'. By time '+p.time+' the peak is '+peak+' and the cost is '+cost+'. '+e]
 }
}
function mechanism(g,t){
 const {words,alpha,txt,brace,ring,segment}=g
 const mode=t<53.26?[0,1]:t<54.96?[0,3]:t<56.24?[2,1]:t<57.38?[1,0]:[0,1]
 const time=ramp(t,50.45,29,51.34,45.56,51.94,50.81,52.83,64,53.26,45.56,53.87,62,54.39,85,54.72,85,54.96,0,55.51,85,55.98,85,56.24,0,56.75,85,57.16,85,57.38,0,57.97,85)
 const a=trial(...mode)
 const expand=ramp(t,50.85,0,52.13,0,53.17,1,57.7,1,58.41,0)
 sideBySide(g,a,time,expand)
 alpha(win(t,50.76,52.12,.29),()=>{
   words('局部凹陷','Local dip',565,76,27,wine,324)
   txt('u',205,122,29,wine,83,'center',true)
   txt('4v',103,222,25,blue,88,'center',true)
 })
}
function finalScene(g,t,lang){
 const {alpha,ring,txt,words,curve,segment,brace,halo}=g
 const a=continued()
 const time=ramp(t,58.41,85,59.29,51,60.22,78,61.4,85,62,85)
 const wide=smooth(t,59.73,61.28)
 const s=wave(g,a,time,{left:100,right:1170,base:394,height:213,showGate:1,sites:1,trigger:1-wide,marks:1-wide})
 const xf=s.X
 alpha(win(t,58.31,59.92,.35),()=>{
   words('單一監測點','One monitor',s.M,72,26,gold,358)
   ring([s.M,s.Y(s.now.m)],14+7*sin(PI*clamp(t-58.7)),gold,2.7)
   const i=floor(time/2)
   for(let j=max(0,i-6);j<=i;j++){
     const p=a.frames[j*5]
     alpha(.12+.03*(j-i+6),()=>curve(Array.from(p.u,(v,k)=>[xf(k*.5),s.Y(v)]),wine,1.4))
   }
 })
 alpha(smooth(t,60.02,60.47),()=>{
   words('一維模擬','One-dimensional model',339,78,25,blue,467)
   txt('x = 48',s.M,79,29,gold,198,'center',true)
   txt('t = '+time.toFixed(1),1044,78,29,ink,218,'center',true)
   const u=smooth(t,60.79,61.8)
   const stop=xf(48)+u*(xf(80)-xf(48))
   segment([s.M,s.Y(s.now.m)],[stop,s.Y(s.now.m)],gold,1.65,[5,6])
   alpha(u,()=>{
     txt('0.119',1011,327,30,wine)
     txt('?',1148,509,54,gold)
   })
 })
}
export function finalAnswer(c,s){finalScene(pen(c,s.lang),62,s.lang)}
const offsets=[0,10,17,25,35,43,51,58]
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params){const p={...defaults,...s.params};sideBySide(g,trial(p.case,p.policy),p.time,1,true);return}
 const t=offsets[s.chapter]+s.cue+s.u
 if(t<17.19)g.alpha(1-smooth(t,16.51,17.19),()=>beginning(g,t))
 if(t>16.53&&t<20.68)g.alpha(smooth(t,16.53,17.13),()=>map(g,t))
 if(t>19.87&&t<24.72)choices(g,t)
 if(t>23.84&&t<27.99)g.alpha(1-smooth(t,27.75,27.99),()=>cluster(g,t))
 if(t>27.68&&t<35.15)compare(g,t)
 if(t>34.58&&t<43.49)g.alpha(win(t,34.58,43.49,.56),()=>windowTest(g,t))
 if(t>42.64&&t<51.35)g.alpha(win(t,42.64,51.35,.6),()=>refine(g,t))
 if(t>50.45&&t<=58.41)g.alpha(smooth(t,50.45,51.25),()=>mechanism(g,t))
 if(t>58.41)finalScene(g,t,s.lang)
}
