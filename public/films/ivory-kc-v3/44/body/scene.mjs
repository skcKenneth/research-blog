// A single first-passage question in three coordinates. The trajectory is
// schematic. All empirical curves come from the event-time study.
import {inspect,record,defaults,clamp,ticks,size,rates,drifts,delays,deadlines,mean,chance,restartCount,optimum,survival,restricted,percentile} from './data.mjs'
export const nativePalette=true
const ink='#231F23',wine='#7A1E3A',blue='#365E4A',gold='#875607',gray='#5E5256',rule='#D7C8B8',paper='#FBF6E9',rose='#A12B4B'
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
    const visibility=c.globalAlpha
    if(visibility<.47)return
    c.globalAlpha=smooth(visibility,.47,.96)
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
    c.font=(serif?'italic ':'600 ')+size+'px '+(serif?'Georgia, ':'')+'"Microsoft JhengHei", Arial, sans-serif'
    c.fillText(String(str),x,y,width);c.globalAlpha=visibility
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

const tau=2*PI,pale=gray
const line=(a,b,n,f)=>range(n).map(i=>f(mix(a,b,i/(n-1)),i))
const value=(arr,n)=>{
 const i=floor(n),u=n-i
 return mix(arr[i],arr[min(arr.length-1,i+1)],u)
}

const pin=(g,p,col=wine,r=7)=>{g.halo(p,3.22*r,col);g.ring(p,r+2,paper);g.ring(p,r,col)}

const {exp,sqrt,log10}=Math
const comma=n=>n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,',')
const num=(n,d=3)=>Number.isFinite(n)?n.toFixed(d):'∞'
const fill=(g,pts,col,y,a=.1)=>{if(pts.length>1)g.alpha(a,()=>g.curve([[pts[0][0],y],...pts,[pts.at(-1)[0],y]],col,0,[],true))}
const joins=(g,a,b,col=gray)=>g.segment(a,b,col,1.7,[6,5])
const highlight=(g,p,col=gold)=>{pin(g,p,col,8.4);g.ring(p,14,col,1.8)}
const colored=(g,pts,c=wine,width=3.8)=>{if(pts.length<1)return;g.curve(pts,c,width);pin(g,pts.at(-1),c)}
const card=(g,z,e,x,y,c=ink,r=408,h=24)=>g.words(z,e,x,y,h,c,r)
const label=(g,text,x,y,c=ink,w=349,h=31)=>g.txt(text,x,y,h,c,w,'center',true)
const pathVal=(times,x)=>{
 for(let k=1;k<times.length;k++){
   const [b,q]=times[k],[a,p]=times[k-1]
   if(x<=b){const u=clamp((x-a)/(b-a));return mix(p,q,u)}
 }
 return times.at(-1)[1]
}
// Hand-drawn displacements between endpoints. Endpoints, resets and all time
// marks share one coordinate map. No sample time is inferred from the sketch.
const trips=[[[0,1],[.09,1.28],[.17,1.15],[.26,1.65],[.39,2.5],[.55,2.15],[.76,2.94],[.82,2.71],[1,3.76]],
 [[0,1],[.1,1.36],[.24,1.21],[.39,.63],[.53,.91],[.74,.29],[.8,.43],[1,.12]],
 [[0,1],[.09,1.35],[.18,1.12],[.32,1.86],[.46,1.48],[.53,1.56],[.63,.91],[.74,1.13],[.83,.41],[.94,.66],[1,0]]]
export function sketch(j,u){
 const a=pathVal(trips[j],u)
 const rough=(.093*sin(54*u+j)+.063*sin(135*u)+.048*cos(243*u+j)+.036*sin(522*u+j))
 return a+rough*min(1,5*a)*min(1,12*u,12*(1-u))
}
export const targetX=118,unitPixels=252,landing=[targetX+unitPixels,307]
function waypoint(g,xx,y,c=wine){
 g.ring([xx,y],23,c,2.5);g.ring([xx,y],12,c,2.4);g.ring([xx,y],4.1,c)
 for(const k of [-1,1])g.segment([xx,y+16*k],[xx,y+32*k],c,2.4)
}
function walk(g,t){
 const {alpha,curve,segment,brace,ring,txt,words}=g
 const point=x=>targetX+unitPixels*x
 const unfold=smooth(t,4.63,5.76),depth=318*unfold
 const Y=f=>307+depth*(f-.5)
 const start=point(1),front=ramp(t,0,0,.93,.37,1.98,1,2.21,1)
 const rewind=smooth(t,1.98,2.59),second=ramp(t,2.54,0,3.54,1)
 const undo=smooth(t,3.51,3.99)
 const trace=smooth(t,4.82,6.84)
 const show=1-smooth(t,3.64,4.2)
 const mirror=(p,v)=>[mix(p[0],start,v),p[1]-117*sin(v*PI)]
 const X=(j,u)=>point(sketch(j,u))
 segment([targetX,307],[1184,307],rule,2.2)
 alpha(.73,()=>g.arrow([1100,307],[1188,307],pale,2.2,11))
 alpha(unfold,()=>{
   segment([targetX,106],[targetX,494],wine,4)
   joins(g,[start,126],[start,476])
   g.arrow([1125,160],[1125,441],blue,2.8,12)
   card(g,'時間','Time',1125,511,blue,166)
 })
 waypoint(g,targetX,Y(1))
 ring([start,Y(0)],16,gold,2.5)
 card(g,'目標','Target',119,Y(1)+72,wine,154)
 card(g,'起點','Start',start,Y(0)-72,gold,231)
 const mover=(j,z,reset,y)=>{
   const track=line(0,z,191,u=>[X(j,u),y-37*sin(PI*u)*sin(35*u+j)])
   const end=track.at(-1)
   const pt=mirror(end,reset)
   curve(track,blue+'67',2.1)
   segment([start,y],[end[0],y],j?blue:wine,5.4)
   if(reset>0)curve(line(0,reset,77,v=>mirror(end,v)),gold,3.1,[6,5])
   pin(g,pt,gold,8.4)
   return pt
 }
 alpha(show,()=>{
   alpha(1-smooth(t,2.33,2.93),()=>mover(0,front,rewind,307))
   alpha(smooth(t,2.34,2.57),()=>mover(1,second,undo,307))
   alpha(win(t,.52,2,.3),()=>{
     const x=X(0,front)
     g.brace([start,415],[x,415],wine)
     txt('x > 1',(start+x)/2,475,30,wine,255)
   })
   alpha(win(t,1.95,3.99,.28),()=>{
     const j=t<2.9?rewind:undo
     alpha(min(1,3*j),()=>card(g,'回到起點','Return to start',702,90,gold,412))
   })
 })
 alpha(win(t,3.72,5.27,.37),()=>{
   const x=mix(targetX,start,smooth(t,3.84,4.64))
   brace([targetX,461],[x,461],gold)
   label(g,'1',245,510,gold,151)
   pin(g,[start,307],gold)
   card(g,'向右沒有邊界','Unbounded to the right',891,226,blue,494)
 })
 alpha(smooth(t,4.65,5.23),()=>{
   const path=line(0,trace,201,u=>[X(2,u),Y(u)])
   const proj=path.at(-1)
   joins(g,[targetX,proj[1]],proj)
   curve(path,blue,3.5)
   pin(g,proj,gold,8.4)
   alpha(smooth(t,5.88,6.36),()=>card(g,'路徑示意','Schematic path',849,92,pale,424))
 })
}
function cloud(g,t){
 const {alpha,segment,txt,words,brace,curve}=g
 const grow=smooth(t,6.9,7.98),v=2.5*smooth(t,7.89,8.83)
 const time=mix(.03125,.125,grow),sd=sqrt(2*time)
 const X=d=>426+d*213,y=444
 const f=1-v*time
 const density=(x,m,s)=>exp(-.5*((x-m)/s)**2)*68/s
 const wave=(m,s)=>line(-1.63,3.48,281,u=>[X(u),y-density(u,m,s)])
 const p=wave(f,sd)
 segment([X(-1.63),y],[X(3.48),y],pale,2)
 curve(wave(1,.25),rule,3.3,[7,6])
 fill(g,p,blue,y,.16);curve(p,blue,3.9)
 dotCloud(g,X,f,sd,y,t)
 joins(g,[X(0),143],[X(0),y],wine)
 txt('0',X(0),489,25,wine)
 brace([X(f-sd),y+43],[X(f+sd),y+43],gold)
 joins(g,[X(f),y-density(f,f,sd)],[X(f),y],gold)
 alpha(1-smooth(t,7.95,8.35),()=>{
   label(g,'σ = √(2Dt)',300,79,blue,354)
   label(g,'t × '+num(time/.03125,1)+'      σ × '+num(sd/.25,1),840,78,ink,535)
 })
 alpha(smooth(t,7.91,8.34),()=>{
   label(g,'1 − vt',636,89,wine,340)
   g.arrow([X(1),239],[X(f),239],wine,3.9,11)
 })
 card(g,'自由擴散','Free diffusion',618,563,pale,386)
}
function dotCloud(g,X,m,s,y,t){
 for(let i=0;i<88;i++){
   const q=(i/87-.5)*4.66
   const a=.05+.89*((i*.618+.45*t)%1)
   const top=68/s*exp(-q*q/2)
   g.ring([X(m+q*s),y-top*a],2.9,blue+'9A')
 }
}
function firstHits(g,t){
 const {segment,curve,txt,alpha,ring}=g
 const f=smooth(t,8.79,10.26)
 const l=118,dy=395,top=110,turn=smooth(t,9.55,10.28)
 for(let k=0;k<7;k++){
   const j=6-k
   const s=clamp(f*1.7-.1*k)
   const path=line(0,s,121,z=>{
     const v=sketch(2,z)+.13*k*sin(PI*z)*(1+.51*sin(k+z*(29+2*k)))
     const p=[l+263*v,top+dy*z*(.28+.12*k)]
     const rest=[130+872*z*(.28+.12*k),179+j*47]
     return pair(p,rest,smooth(turn,0,.94))
   })
   curve(path,k%2?wine+'92':blue+'99',2.65)
   pin(g,path.at(-1),s===1?wine:gold,5.6)
 }
 alpha(1-turn,()=>{
   segment([l,top],[l,top+dy],wine,3.6)
   card(g,'首次到達','First hit',219,558,wine,287)
   card(g,'路徑示意','Illustrative paths',878,83,gray,440)
 })
}

const quant=range(32).map(j=>percentile(1-(j+.5)/32))
function waiting(g,t){
 const {alpha,segment,curve,brace,txt,ring}=g
 const n=quant.length
 const L=131,H=331,y=476
 const lens=smooth(t,13.49,14.62)
 const span=mix(8,128,lens)
 const X=x=>L+1002*x/span,Y=s=>y-H*s
 const rise=smooth(t,9.84,10.48)
 const tau=ramp(t,9.8,.53,10.96,1.7,11.96,7.82,12.6,5,13.49,8,14.62,120,15.94,30)
 const strips=1-win(t,11,12.37,.5)
 const shape=line(0,span,489,q=>[X(q),Y(survival(q))])
 segment([L,Y(1)],[L,y],pale,1.9);segment([L,y],[1133,y],pale,1.9)
 for(const j of [0,1])txt(String(j),80,Y(j),25,pale,77)
 txt('t',1183,476,30,pale,67,'center',true)
 alpha(strips*(1-smooth(t,13.53,14.16)),()=>{
   for(let j=0;j<n;j++){
     const full=min(span,quant[j])
     const start=[L,mix(180+46*(j%7),Y((j+.5)/n),rise)]
     const end=[X(full),start[1]]
     const lit=full>tau
     const thick=mix(2.6,H/n-.9,smooth(t,11.77,12.97))
     segment(start,end,(lit?wine:blue)+'C1',thick)
     ring(end,3.1,lit?wine:blue)
   }
 })
 alpha(smooth(t,10.77,11.56),()=>{
   const v=smooth(t,10.8,11.82)
   const path=slice(shape,v*488)
   curve(path,blue,3.7)
   pin(g,path.at(-1),blue,6.1)
   const area=line(0,tau,391,u=>[X(u),Y(survival(u))])
   alpha(smooth(t,12.77,13.54),()=>fill(g,area,gold,y,.19))
 })
 const score=survival(tau),x=X(tau),pt=[x,Y(score)]
 segment([x,124],[x,493],gold,2.5,[7,4]);pin(g,pt,wine,7.6)
 txt(num(tau,t<13?1:0),x,528,26,gold,123)
 alpha(win(t,9.86,11.22,.3),()=>card(g,'等權重示例','Equal-weight example',631,70,pale,504))
 alpha(win(t,10.97,12.22,.27),()=>{
   label(g,'S(t) = P(H > t)',340,73,blue,493)
   label(g,'S(t) → 0',936,73,wine,384)
 })
 alpha(win(t,12.03,13.93,.34),()=>{
   label(g,'E[min(H, t)] = ∫₀ᵗ S(u) du',624,68,ink,702,34)
   alpha(smooth(t,12.91,13.45),()=>txt(num(restricted(tau)),809,242,32,gold,212))
 })
 alpha(win(t,13.79,15.22,.32),()=>{
   label(g,'S(t)  ≈  1 / √(π t)',355,78,blue,470,32)
   label(g,'E[H] = ∞',945,78,wine,357,39)
   if(span>72){
     const start=span/6.2,end=start*4
     for(const k of [start,end]){
       const p=[X(k),Y(survival(k))]
       segment([p[0],y],p,wine,5.2);pin(g,p,wine,5.8)
     }
     brace([X(start),311],[X(end),311],gold,2.5)
     txt('× 4',X((start+end)/2),266,27,gold,144)
   }
 })
 alpha(smooth(t,15,15.38),()=>{
   label(g,'t = '+num(tau,1),306,71,gold,349)
   label(g,'E[min(H, t)] = '+num(restricted(tau)),859,71,blue,582)
   card(g,'未完成也計至期限','Count unfinished waits to the limit',781,254,pale,591)
 })
}
const attempts=[[1.02,.57],[.73,.41],[.37,.87]]
export const segments=c=>{let y=0;return attempts.map(([hit,alarm])=>{
 const start=y,stop=y+min(hit,alarm),success=hit<alarm
 y=stop+(success?0:c)
 return {start,stop,again:y,success}
})}
function race(g,t,late=false){
 const {alpha,segment,brace,txt,curve,ring}=g
 const u=t-(late?42:16)
 const c=late?ramp(u,-.2,0,.87,.5,1.92,.5,2.32,.1,2.71,1,3.19,.5):.23*smooth(u,2.91,3.61)
 const strip=late?1:smooth(u,2.38,3.3)
 const q=segments(c)
 const full=q.at(-1).again
 const X=a=>136+987*a/(late?3.5:2.02)
 // Fold the three winning durations into a single active-time ruler.
 if(!late&&u>2.01&&u<4.16)for(const [i,[hit,alarm]] of attempts.entries()){
   const a=smooth(u,2.03+.132*i,3.02+.257*i)
   const y=mix(203+126*i,302,a)
   const p=mix(150,X(q[i].start),a)
   const end=mix(150+891*min(hit,alarm),X(q[i].stop),a)
   alpha(sin(PI*a),()=>{
     segment([p,y],[end,y],blue,5.5+2.5*a)
     pin(g,[end,y],gold,7.4)
     if(i<2)g.cross([end,y],9,wine)
   })
 }
 alpha(1-strip,()=>{
   const base=203,hh=126
   for(const [i,[hit,alarm]] of attempts.entries()){
     const y=base+i*hh
     const a=smooth(u,.11+i*.48,.86+i*.47)
     const L=150,ds=891
     alpha(a,()=>{
       const x=L+ds*hit,v=L+ds*alarm
       segment([L,y],[x,y],blue+'62',2.1,[5,6])
       const draw=clamp((u-i*.29)/1.49)
       const k=L+ds*min(hit,alarm)*draw
       segment([L,y],[k,y],blue,5)
       segment([v,y-33],[v,y+33],wine,4.1)
       waypoint(g,x,y,blue)
       pin(g,[k,y],gold)
       if(alarm<hit&&draw===1)g.cross([v,y],9,wine)
     })
   }
   alpha(1-smooth(u,1.73,2.34),()=>{
     label(g,'P(R > t) = exp(−rt)',389,71,wine,585)
     label(g,'E[R] = 1 / r',939,71,ink,407)
   })
   alpha(smooth(u,1.78,2.29),()=>label(g,'min(H, R)',613,77,ink,378))
   card(g,'示例中的三次競賽','Three illustrative races',640,554,pale,487)
 })
 alpha(strip,()=>{
   const y=302
   const roll=late?clamp(.5*(u+.1)):clamp((u-2.81)/1.86)
   const end=late?full*roll:full*smooth(u,2.86,4.76)
   for(const [i,a] of q.entries()){
     const p=X(a.start),v=X(a.stop),b=X(a.again)
     const ratio=late?1:smooth(u,2.68+.47*i,3.23+.57*i)
     alpha(ratio,()=>{
       segment([p,y],[v,y],blue,9)
       const path=line(0,1,100,s=>[mix(p,v,s),y-35*sketch(i,s)])
       curve(path,blue,2.6)
       joins(g,[p,y],path[0],pale)
       if(!a.success){
         g.cross([v,y],10,wine)
         if(b-v>2){
           rect(g,v,y-68,b-v,136,wine+'23')
           segment([v,y],[b,y],wine,5,[4,6])
           brace([v,y+89],[b,y+89],wine,2.6)
           if(b-v>19)txt('c',mix(v,b,.5),y+129,29,wine,69,'center',true)
         }
       }else waypoint(g,v,y,blue)
     })
   }
   highlight(g,[X(end),302],gold)
   alpha(late?1:win(u,2.76,4.18,.21),()=>{
     card(g,'主動搜尋','Active search',327,74,blue,384)
     label(g,'c = '+num(c,2),934,74,wine,379)
     label(g,'T = A + c N',641,531,ink,503,34)
   })
   if(!late)alpha(smooth(u,3.95,4.29),()=>{
     label(g,'T = min(H, R) + I(R ≤ H) (c + T′)',646,65,ink,1004,33)
     card(g,'新一次獨立嘗試','Fresh independent attempt',639,527,blue,555)
   })
 })
}
function renewal(g,t){
 const {alpha,words,segment,curve,txt,brace}=g
 const r=ramp(t,20.8,.45,21.9,1,22.9,2.5,23.97,1.2)
 const q=chance(r),f=1-q
 const L=144,W=978,y=221
 const n=1+floor(11*smooth(t,20.79,22.91))
 const shift=smooth(t,22.88,23.7)
 const z=1-smooth(t,23.82,24.49)
 const p=1-f**n
 segment([L,y],[L+W,y],rule,25)
 for(let k=0;k<n;k++){
   const x=L+W*(1-f**k),end=L+W*(1-f**(k+1))
   if(end-x<1)break
   rect(g,x,y-14,end-x-1,28,k%2?blue+'BA':blue)
   segment([end,y+16],[end,y+29],paper,1.4)
 }
 const x0=L+W*q
 brace([L,y-53],[x0,y-53],blue)
 label(g,'p = '+num(q),mix(L,x0,.5),109,blue,317)
 label(g,'1 − p',mix(x0,L+W,.5),109,wine,270)
 brace([x0,y-53],[L+W,y-53],wine)
 const u=clamp((t-20.77)/2.95)
 const wave=line(0,1,151,k=>[L+W*(1-q)*(.5+.5*cos(PI*k))+q*W,239+132*sin(PI*k)])
 curve(wave,wine,2.7,[6,5])
 pin(g,wave[floor(150*((3.7*u)%1))],gold)
 alpha(win(t,20.73,22.08,.24),()=>card(g,'失敗後再試','Try again after a miss',638,489,wine,531))
 alpha(win(t,21.87,23.25,.28),()=>{
   label(g,'E[N] = (1 − p) + (1 − p)² + …',645,447,ink,894,33)
   label(g,'= (1 − p) / p ≈ '+num(f/q),645,543,wine,617,33)
 })
 alpha(smooth(t,23,23.41),()=>{
   label(g,'E[T] = (1 − p) / p  ×  (1 / r + c)',640,477,ink,1037,36)
   txt('r = '+num(r,2),287,351,25,blue,267)
 })
}

const fx=u=>151+985*(log10(u)-log10(ticks[0]))/(log10(ticks.at(-1))-log10(ticks[0]))
const fy=p=>423-281*sqrt(clamp(p))
function logAxes(g,s=1){
 const {segment,txt,alpha}=g
 alpha(s,()=>{
   for(const u of [.1,1,10,100,1000]){
     const x=fx(u)
     joins(g,[x,143],[x,424],rule)
     txt(String(u),x,458,23,gray,134)
   }
   for(const v of [1,.5,.1,.01]){
     const y=fy(v)
     segment([151,y],[1136,y],rule,1.6,[4,6])
     txt(Math.round(100*v)+'%',90,y,23,pale,98)
   }
   segment([151,423],[1136,423],pale,1.6)
   txt('t',1176,426,25,pale,77,'center',true)
 })
}
const curvePoints=row=>ticks.map((v,j)=>[fx(v),fy(row.counts[j]/size)])
function chart(g,a,s=1){
 const {segment,curve,txt,alpha,words,ring}=g
 const ref=record(0,a.drift,0),compare=a.rate!==0
 logAxes(g)
 const baseline=curvePoints(ref),b=curvePoints(a)
 if(compare)curve(baseline,blue,3.6,[8,6])
 curve(slice(b,s*55),wine,4)
 for(const t of deadlines){
   const idx=ticks.indexOf(t)
   if(idx<=55*s){
     ring(b[idx],7.2,paper)
     ring(b[idx],4.8,wine)
   }
 }
 const x=fx(a.deadline),y=fy(a.left/size)
 joins(g,[x,122],[x,423],gold)
 pin(g,[x,y],gold,8)
 joins(g,[x,122],[839,91],gold)
 card(g,'尚未完成','Still searching',1020,55,wine,342)
 txt(comma(a.left)+' / 50,000',1020,110,30,wine,331)
 label(g,'τ = '+a.deadline,603,69,gold,194,30)
 if(compare)alpha(s,()=>{
   g.segment([160,70],[240,70],blue,3.6,[8,6])
   label(g,'r = 0',326,70,blue,165,29)
 })
 alpha(s,()=>{
   g.txt('r = '+a.rate+'      v = '+a.drift+'      c = '+a.delay,633,555,27,ink,422)
   words('理論平均','Theory mean',235,532,23,ink,238)
   txt(num(a.theory),235,579,27,wine,189)
   words('樣本中位數','Sample median',1003,532,23,ink,263)
   txt(num(a.median),1003,579,27,wine,224)
 })
}
function groups(g,t){
 const {alpha,txt,curve,ring,segment,words}=g
 const step=smooth(t,23.91,25.45)
 const reshape=smooth(t,26.33,27.22)
 const q=smooth(t,24.91,26.32)
 const a=inspect()
 const data=curvePoints(a)
 alpha(1-reshape,()=>{
   for(let j=0;j<21;j++){
     const i=j%7,k=floor(j/7)
     const delay=smooth(step,.012*j,.65+.012*j)
     // The 21 circles branch from one race and settle onto the sample grid.
     const x=mix(629,190+149*i,delay),y=mix(219,207+105*k,delay)
     const h=16+15*sin(PI*q)
     alpha(Math.min(1,3.4*delay),()=>{
       for(let v=0;v<9;v++){
         const w=clamp(q*9-v)
         if(w>.01){
           const p=circle(x,y,h,(v/9+.11*q)*tau)
           ring(p,3.7,k===0?blue:k===1?gold:wine)
         }
       }
       ring([x,y],h+10,rule,2.2)
       pin(g,[x,y],k===0&&i===4?wine:blue,6)
     })
   }
   alpha(win(t,23.92,25.19,.28),()=>{
     label(g,'H',228,76,blue,282)
     label(g,'min(H, R)',621,76,ink,448)
     label(g,'R',1049,76,wine,225)
     g.arrow([288,76],[468,76],blue,3)
     g.arrow([988,76],[795,76],wine,3)
   })
   alpha(smooth(t,25,25.39),()=>{
     label(g,'3 × 7 × 50,000',629,75,ink,620,36)
     alpha(smooth(t,25.87,26.45),()=>txt('1,050,000',628,535,39,wine,425))
   })
 })
 alpha(reshape,()=>{
   const b=smooth(t,26.21,27.61)
   logAxes(g)
   const profile=slice(data,55*b)
   colored(g,profile,wine)
   const index=t<28?0:t<28.44?1:2
   const sweep=ramp(t,26.62,.32,27.54,5,27.93,5,28.31,10,28.57,10,28.93,30,29.55,30)
   const x=fx(sweep)
   const y=fy(countAt(a,sweep))
   segment([x,123],[x,426],gold,2.3,[6,5])
   highlight(g,[x,y],gold)
   const key=[5,10,30][index]
   const measured=inspect({deadline:key})
   alpha(stepNear(sweep,key),()=>{
     label(g,'t = '+key,x,77,gold,179,29)
     txt(comma(measured.left)+' / 50,000',950,210,34,wine,393)
   })
   alpha(1-smooth(t,28.79,29.37),()=>label(g,'r = 2.5     v = c = 0',592,548,ink,659))
   alpha(smooth(t,29.08,29.51),()=>{
     const n=smooth(t,29.08,29.91)
     const start=fx(30)
     g.brace([start,507],[start+245*n,507],pale)
     txt('?',start+268*n,516,37,wine,95)
     card(g,'樣本中的零','Zero observed',405,539,wine,466)
   })
 })
}
const stepNear=(u,x)=>1-smooth(abs(u-x)/x,.01,.11)
function countAt(a,v){
 const i=ticks.findIndex(u=>u>=v)
 if(i<1)return (i<0?a.counts.at(-1):a.counts[0])/size
 const fraction=log10(v/ticks[i-1])/log10(ticks[i]/ticks[i-1])
 return mix(sqrt(a.counts[i-1]/size),sqrt(a.counts[i]/size),fraction)**2
}
function minimum(g,t){
 const {alpha,txt,segment,curve,words,ring,brace}=g
 const r=ramp(t,29.91,.135,30.91,2.5,31.71,6.8,32.94,.14,33.99,14.4,34.46,9.4,35.4,4.2,36.78,optimum().rate)
 const launch=smooth(t,29.87,30.94)
 const bend=win(t,33.85,36.57,.56)
 const first=1-smooth(t,31.6,32.26)
 const X=a=>157+63.5*a,Y=m=>487-105*(m-1)
 const low=optimum()
 alpha(1-bend,()=>{
   segment([157,487],[1143,487],gray,2.4)
   for(const a of [0,2.5,5,10,15])txt(String(a),X(a),527,23,gray,112)
   txt('r',1176,486,27,gray,93,'center',true)
   alpha(first,()=>{
     const pos=x=>453-289*chance(x)
     const path=line(0,15*launch,240,f=>[X(f),pos(f)])
     colored(g,path,blue)
     pin(g,[X(r),pos(r)],gold)
     label(g,'p = exp(−√r)',576,66,blue,522,37)
     txt('p = '+num(chance(r)),911,223,30,blue,345)
     alpha(1-smooth(t,30.69,31.18),()=>label(g,'x₀ = D = 1',435,207,ink,293,28))
   })
   alpha(1-first,()=>{
     const y=Y(mean(r))
     clipped(g,149,106,1001,388,()=>{
       const path=line(.09,15.1,319,a=>[X(a),Y(mean(a))])
       curve(path,wine,4)
       joins(g,[X(r),487],[X(r),y],gold)
       pin(g,[X(r),y],gold,8.7)
       const col=t>34?blue:gold
       const v=(.5*exp(sqrt(r))*sqrt(r)-Math.expm1(sqrt(r)))/(r*r)
       const a=min(1.35,.764/(abs(v)+.015),r-.065)
       segment([X(r-a),y+105*v*a],[X(r+a),y-105*v*a],col,3.6)
     })
     alpha(1-smooth(t,35.76,36.29),()=>{
       label(g,'E[T] = (exp(√r) − 1) / r',642,77,ink,788,35)
       label(g,'r = '+num(r,2),633,237,blue,312,29)
       label(g,'E[T] = '+num(mean(r)),645,293,wine,338,30)
     })
     alpha(smooth(t,36.19,36.72),()=>{
       const a=[X(low.rate),Y(low.time)]
       g.ring(a,20,blue,2.6)
       joins(g,a,[456,172],blue)
       label(g,'r* ≈ 2.540',565,136,blue,305,31)
       label(g,'E[T] ≈ 1.544',604,202,wine,298,32)
     })
   })
 })
 alpha(bend,()=>{
   const x=z=>161+342*z,y=z=>477-151*z
   const z=ramp(t,33.93,.001,34.89,2.35,35.68,sqrt(low.rate))
   const two=a=>2*(1-exp(-a))
   const h=line(0,2.46,190,a=>[x(a),y(two(a))])
   segment([x(0),y(0)],[x(2.46),y(2.46)],blue,3.7)
   curve(h,wine,4.4)
   segment([x(z),y(z)],[x(z),y(two(z))],gold,3.4)
   for(const v of [z,two(z)])pin(g,[x(z),y(v)],gold)
   label(g,'z = √r',265,65,ink,264)
   label(g,'z = 2 (1 − exp(−z))',815,67,wine,588)
   alpha(smooth(t,34.89,35.6),()=>{
     g.cross([x(0),y(0)],13,wine)
     txt('0',x(0),526,28,gray,94)
     const m=x(sqrt(low.rate))
     joins(g,[m,y(sqrt(low.rate))],[m,481],gold)
     txt('1.594',m,533,32,gold,179)
   })
 })
}

function tails(g,t){
 const {alpha,curve,segment,words,txt,ring,brace}=g
 const roll=smooth(t,36.87,37.98)
 const tail=smooth(t,39.12,39.94)
 const a=record(0),b=record()
 const grid=smooth(t,40.63,41.24)
 alpha(1-grid,()=>{
   logAxes(g,roll)
   const phi=x=>mix(151+985*(x/4096)**.15,fx(x),roll)
   for(const [i,row] of [a,b].entries()){
     const col=i?wine:blue
     const path=ticks.map((x,j)=>[phi(x),fy(row.counts[j]/size)])
     curve(path,col,3.7,i?[]:[8,6])
     // Travel on the measured polyline between the exact sample quantiles.
     const a1=sqrt(.5),a2=.1
     const z=mix(a1,a2,tail),idx=row.counts.findIndex(k=>sqrt(k/size)<=z)
     const left=sqrt(row.counts[idx-1]/size),right=sqrt(row.counts[idx]/size)
     const along=mix(Math.log(ticks[idx-1]),Math.log(ticks[idx]),(left-z)/(left-right))
     const deadline=Math.exp(mix(mix(Math.log(row.median),along,smooth(tail,0,.08)),Math.log(row.p99),smooth(tail,.94,1)))
     const point=[phi(deadline),fy(mix(sqrt(.5),.1,tail)**2)]
     alpha(smooth(t,37.53,38.47),()=>{
       joins(g,point,[point[0],423],col)
       pin(g,point,col,7.8)
       const x=i?912:324
       alpha(1-sin(PI*tail),()=>txt('r = '+row.rate+'    '+num(tail<.5?row.median:row.p99),x,74,29,col,440))
     })
   }
   alpha(smooth(t,37.72,38.42),()=>{
     const y=fy(mix(sqrt(.5),.1,tail)**2)
     segment([151,y],[1136,y],gold,2.1,[5,6])
     const u=1-sin(PI*tail)
     alpha(u*smooth(t,38.08,38.35),()=>tail<.5?card(g,'完成一半','50% complete',630,548,gold,409):card(g,'完成 99%','99% complete',630,548,gold,414))
   })
   alpha(win(t,36.91,38.08,.4),()=>card(g,'樣本完成時間','Sample completion times',633,553,ink,510))
 })
 alpha(grid,()=>{
   const X=i=>154+158*i
   const Y=a=>462-(a-.82)*115
   segment([143,462],[1117,462],rule,2)
   for(const [i,r] of rates.entries()){
     txt(String(r),X(i),509,23,gray,111)
     const a=record(r)
     const f=smooth(t,40.76+.077*i,41.44+.051*i)
     const y=Y(mix(.82,a.median,f)),h=Y(mix(.82,a.average??3.84,f))
     segment([X(i),y],[X(i),h],gray+'6E',2.8,[5,6])
     if(a.average==null)g.arrow([X(i),152],[X(i),112],wine,2.2)
     else ring([X(i),h],7.7,wine)
     ring([X(i),y],9,blue,3.3)
     if(i===3)alpha(f,()=>{ring([X(i),y],16,blue,2.35);txt(num(a.median),X(i)-58,397,26,blue,127)})
     if(i===4)alpha(f,()=>{ring([X(i),h],16,wine,2.35);txt(num(a.average),X(i),324,26,wine,152)})
   }
   txt('r',1165,510,26,gray,64,'center',true)
   card(g,'樣本中位數','Sample median',440,70,blue,383)
   card(g,'有限平均估計','Finite-mean estimate',912,70,wine,437)
 })
}
function charged(g,t){
 const {segment,curve,alpha,txt,words,brace}=g
 const delay=ramp(t,44.76,0,45.39,.1,45.61,.5,45.97,1)
 const opt=optimum(0,delay)
 const x=r=>135+184*r,y=m=>480-(m-1)*96
 const m=[x(opt.rate),y(opt.time)]
 segment([135,480],[1128,480],rule,2)
 for(const r of [0,1,2,3,4,5])txt(String(r),x(r),518,24,pale,82)
 txt('r',1171,482,27,pale,82,'center',true)
 clipped(g,126,111,1006,385,()=>{
   for(const c of [0,.1,.5,1,delay]){
     curve(line(.045,5.2,253,r=>[x(r),y(mean(r,0,c))]),c===delay?wine:rule,c===delay?4.2:2.1)
   }
   joins(g,m,[m[0],480],gold)
   pin(g,m,gold)
 })
 label(g,'c = '+num(delay,2),303,67,wine,262)
 label(g,'r* ≈ '+num(opt.rate),912,67,blue,343)
}
function budget(g,t){
 const {alpha,curve,segment,words,txt,brace}=g
 const u=smooth(t,45.89,46.78)
 const c=.5*smooth(t,46.88,47.8)
 const shift=smooth(t,47.82,48.83)
 const a=record(2.5),b=record(10)
 const X=q=>137+982*q/mix(4.1,14.5,shift)
 const row=(src,y,show)=>{
   const x=X(src.average*show),end=X((src.average+c*src.resets)*show)
   const col=blue
   segment([137,y],[x,y],col,13)
   segment([x,y],[end,y],wine,13)
   for(let i=1;i<=floor(src.resets);i++){
     const pos=X((src.average+c*i)*show)
     if(c*show>.025)segment([pos,y-10],[pos,y+10],paper,2.1)
   }
   pin(g,[x,y],blue,6.2);pin(g,[end,y],gold,7.1)
   const nn=src.resets
   alpha(show,()=>{
     txt('r = '+src.rate,191,y-56,26,ink,161)
     txt((g.lang==='zh'?'平均 N':'Avg. N')+' ≈ '+num(nn),439,y-56,25,wine,265)
     txt(num(src.average)+' + '+num(c*nn)+' = '+num(src.average+c*nn),916,y-56,26,ink,496)
   })
 }
 const y=mix(333,216,shift)
 row(a,y,u)
 alpha(shift,()=>row(b,411,shift))
 alpha(1-smooth(t,48.71,49.25),()=>{
   card(g,'主動搜尋','Active search',347,68,blue,375)
   card(g,'準備時間','Setup time',923,68,wine,358)
   label(g,'c = '+num(c,2),650,550,gold,362)
 })
 alpha(smooth(t,48.91,49.58),()=>{
   label(g,'T = A + c N',642,75,ink,444,38)
   label(g,'c = 0.5',626,554,wine,309,31)
 })
}
function directed(g,t){
 const {alpha,txt,words,segment,curve,ring,brace}=g
 const v=ramp(t,49.75,1,51.64,1,52.31,4)
 const c=ramp(t,52.93,0,53.23,.1,53.54,.5,53.96,1)
 const low=optimum(v,c)
 const scale=ramp(t,50.04,2.04,51.67,1.64,52.45,.45,53.87,2)
 const X=r=>148+181*r,Y=m=>489-347*m/scale
 const degree=smooth(t,49.87,50.84)
 const arrow=1-smooth(t,50.56,51.07)
 alpha(arrow,()=>{
   const x=1044-788*degree
   segment([139,295],[1127,295],rule,2)
   waypoint(g,139,295)
   g.arrow([1044,295],[x,295],blue,4.5,14)
   pin(g,[x,295],gold)
   label(g,'E[H] = 1 / v',683,442,blue,480)
 })
 alpha(1-arrow,()=>{
   segment([148,489],[1088,489],rule,2.5)
   for(const r of [0,1,2,3,4,5])txt(String(r),X(r),537,23,gray,101)
   txt('r',1157,502,26,gray,64,'center',true)
   clipped(g,128,128,959,374,()=>{
     curve(line(0,5,186,k=>[X(k),Y(mean(k,v,c))]),wine,4.15)
     segment([148,Y(1/v)],[1053,Y(1/v)],blue,2.5,[6,6])
     const test=mean(2.5,v,c)
     joins(g,[X(2.5),Y(test)],[X(2.5),489],gold)
     pin(g,[X(2.5),Y(test)],wine,6.4)
     pin(g,[X(low.rate),Y(low.time)],gold,8)
   })
   alpha(1-smooth(t,51.66,52.21),()=>{
     label(g,'r* ≈ 1.372',420,178,gold,308)
     label(g,'E[T] ≈ 0.851',420,236,blue,396)
   })
   alpha(win(t,52.16,53.07,.25),()=>{
     txt('0.250',246,343,29,blue,189)
     txt('0.293',603,186,29,wine,204)
   })
   alpha(smooth(t,53,53.4),()=>{
     label(g,'r* = 0',310,224,gold,252)
   })
 })
 label(g,'v = '+num(v,1),320,65,blue,297)
 label(g,'c = '+num(c,1),926,65,wine,294)
}
function local(g,t){
 const {alpha,txt,segment,brace,curve,ring}=g
 const v=ramp(t,53.82,4,54.72,1)
 const c=.5*smooth(t,55.01,55.8)
 const X=a=>200+400*a,y=282
 const cv=2/v,gate=1+2*v*c
 const spot=[X(cv),y]
 segment([X(0),y],[X(2.2),y],rule,7)
 segment([X(gate),y],[X(2.2),y],blue,7)
 segment([X(gate),187],[X(gate),380],wine,4)
 highlight(g,spot,blue)
 label(g,'CV² = '+num(cv,2),X(cv),137,blue,260,29)
 label(g,'1 + 2c / m',X(gate),420,wine,297,29)
 label(g,'v = '+num(v,1)+'     c = '+num(c,2),594,61,ink,472,26)
 alpha(win(t,54.61,55.7,.3),()=>card(g,'少量重啟令平均下降','A small rate lowers the mean',629,533,blue,638))
 alpha(smooth(t,55.65,55.93),()=>card(g,'一階導數為零','The first derivative is zero',612,533,wine,544))
}

export const lab={
 chapter:10,
 title:['改變重啟率，誰還在搜尋？','Who is still searching?'],
 intro:['每組有五萬次完整搜尋。實線連接選定條件下仍在搜尋的比例。虛線是不重啟的對照。時間用對數刻度，比例用平方根刻度。數字取自實際觀測期限，零次並非保證。','Each group contains 50,000 completed searches. The solid curve joins observed unfinished fractions. The dashed one shows no restart. Time uses a log scale and the fraction uses a square-root scale. Counts at each deadline are measured. Zero observed is no guarantee.'],
 controls:[
   {key:'rate',label:['重啟率 r','Rate r'],value:2.5,options:rates.map(r=>[r,String(r),String(r)])},
   {key:'drift',label:['漂移 v','Drift v'],value:0,options:drifts.map(r=>[r,String(r),String(r)])},
   {key:'delay',label:['準備時間 c','Delay c'],value:0,options:delays.map(r=>[r,String(r),String(r)])},
   {key:'deadline',label:['期限 τ','Deadline τ'],value:5,options:deadlines.map(r=>[r,String(r),String(r)])}
 ],
 readout(p){
   const a=inspect(p),left=comma(a.left),limited=num(a.limited),b=inspect({...p,rate:0}),ref=comma(b.left)
   return ['期限 '+a.deadline+' 時，尚餘 '+left+' 次，不重啟時為 '+ref+' 次。樣本第 99 百分位為 '+num(a.p99)+'，計至期限的樣本平均為 '+limited+'。理論平均為 '+num(a.theory)+'。','At time '+a.deadline+', '+left+' remained unfinished versus '+ref+' without restart. Sample 99th percentile '+num(a.p99)+'. Sample mean capped at the deadline '+limited+'. Theoretical mean '+(Number.isFinite(a.theory)?num(a.theory):'infinite')+'.']
 }
}
function interactive(g,t){
 const picks=[{drift:1,delay:.5}, {drift:1},{drift:1,rate:1},{deadline:10},{deadline:30},{deadline:5},{delay:.5},{delay:1},{delay:.5},{}]
 const cuts=[56.29,56.69,57,57.42,57.83,58.26,58.77,59.19,59.63]
 const at=cuts.filter(x=>x<=t).length
 const point=inspect(picks[at])
 chart(g,point)
 // Each measured setting changes discretely. Concentric rings draw the eye
 // to the new observed count. They do not interpolate the observations.
 const edge=cuts[at-1]??55.85,next=cuts[at]??60.31
 const fraction=clamp((t-edge)/(next-edge))
 const x=fx(point.deadline),y=fy(point.left/size)
 g.alpha(1-fraction,()=>{
   g.ring([x,y],13+37*fraction,gold,2.2)
   g.ring([x,y],11+23*fraction,wine,1.8)
 })
}
export const finishPos=[targetX+unitPixels*3.76,307]
function recall(g,t){
 const {alpha,curve,segment,ring,words,brace,txt}=g
 const v=smooth(t,59.81,60.93),rewind=smooth(t,60.85,61.7),newTry=smooth(t,62.5,63.96)
 const axis=307
 segment([targetX,axis],[1181,axis],rule,2)
 waypoint(g,targetX,axis)
 ring(landing,16,gold,2.5)
 card(g,'目標','Target',targetX,394,wine,150)
 card(g,'起點','Start',landing[0],231,gold,172)
 const u=max(v*(1-rewind),newTry)
 const p=[targetX+unitPixels*sketch(0,u),axis]
 const history=line(0,u,202,q=>[mix(landing[0],finishPos[0],q),533-31*(sketch(0,q)-1)])
 alpha(1-win(t,60.88,62.77,.35),()=>{
   curve(history,blue,2.8)
   pin(g,history.at(-1),blue,6)
   joins(g,p,history.at(-1))
 })
 const r=rewind*(1-smooth(t,62.02,62.88))
 alpha(r,()=>{
   const step=smooth(t,61.51,62.89)
   const a=[.07,.39,.46,.93]
   for(let j=0;j<4;j++){
     const x=mix(a[j],.2*(1+j),step)
     const start=392+656*x
     segment([start,429],[start,515],wine,3.1)
     dot(g,[start,453],wine,5.5)
   }
   alpha(1-step,()=>card(g,'獨立重新抽取','Independent new draws',709,550,pale,530))
   alpha(step,()=>card(g,'固定時間表？','Fixed schedule?',704,555,wine,451))
 })
 alpha(win(t,59.96,62.79,.34),()=>{
   const jump=1-smooth(t,61.15,61.87)
   curve(line(0,1,127,q=>[mix(finishPos[0],landing[0],q),307-147*sin(PI*q)]),gold+'88',2.5,[7,6])
   card(g,'保留了甚麼？','What carries over?',679,68,ink,537)
 })
 highlight(g,p,gold)
}
function dot(g,p,col,r){g.ring(p,r,col)}
export function finalAnswer(c,s){recall(pen(c,s.lang),64)}
const offsets=[0,4,10,16,24,30,37,42,46,50,56,60]
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params){chart(g,inspect(s.params));return}
 const t=offsets[s.chapter]+s.cue+s.u
 const layer=(f,a,b,d=.47)=>{if(t>=a&&t<=b)g.alpha(win(t,a,b,d),()=>f(g,t))}
 layer(walk,-1,7.31)
 layer(cloud,6.79,9.24)
 layer(firstHits,8.78,10.41)
 layer(waiting,9.89,16.18)
 layer(race,15.81,21.16)
 layer(renewal,20.76,24.29)
 layer(groups,23.75,30.23)
 layer(minimum,29.76,37.18)
 layer(tails,36.77,42.17)
 layer((g,t)=>race(g,t,true),41.79,45.25)
 layer(charged,44.79,46.23)
 layer(budget,45.76,50.24)
 layer(directed,49.8,54.24)
 layer(local,53.85,56.18)
 layer(interactive,55.79,60.21)
 layer(recall,59.79,65)
 carry(g,t)
}
// Carry the reading point through a change of coordinates. A short broken
// trail denotes camera motion only. A solid data curve always stays in place.
function carry(g,t){
 const move=(a,b,p,q,h,ink=gold)=>{
   const k=smooth(t,a,b)
   if(k===0||k===1)return
   const at=v=>{
     const u=pair(p,q,v)
     u[1]+=h*sin(PI*v)
     return u
   }
   g.alpha(win(k,0,1,.19),()=>{
     g.curve(line(max(0,k-.28),k,32,at),ink+'91',2.7,[4,5])
     pin(g,at(k),ink,7.6)
   })
 }
 if(t>8.47&&t<9.54){
   // Pull representative positions out of the free cloud. The seven
   // schematics each restart from x = 1 before they approach zero.
   for(let j=0;j<7;j++){
     const x=.688+.208*(j-3)
     const p=[426+213*x,444-65*exp(-.5*((x-.688)/.5)**2)]
     move(8.48+.032*j,9.08+.068*j,p,[381,110],-36,j%2?wine:blue)
   }
 }
 if(t>15.48&&t<16.76){
   const x=131+1002*30/128
   // Convert the restricted wait back into one strip, then clone the strip
   // for three races between the hit and the independent alarm.
   const k=smooth(t,15.59,16.35)
   for(let i=0;i<3;i++){
      const a=smooth(t,15.84,16.62)
      const y=mix(476,203+126*i,k)
      const start=mix(131,150,k)
      const w=mix(x-131,891*attempts[i][0],k)
      g.alpha(win(t,15.53,16.75,.35)*(1-.65*a),()=>{
         const p=[start+w,y]
         g.segment([start,y],p,blue,3.5,[5,6])
         g.ring(p,10,blue,2.4)
      })
   }
   move(15.64,16.52,[x,476-331*survival(30)],[150,203],-66)
 }
 if(t>20.38&&t<21.54){
    const k=smooth(t,20.58,21.39)
    const x=136+987*segments(.23).at(-1).again/2.02
    const p=chance(ramp(t,20.8,.45,21.9,1))
    const right=mix(x,144+978*p,k)
    g.alpha(win(t,20.51,21.39,.28),()=>{
      const y=mix(302,221,k)
      g.segment([mix(136,144,k),y],[right,y],blue,8+18*k)
      pin(g,[right,y],gold)
    })
 }
 if(t>26.18&&t<27.57){
   const b=smooth(t,26.21,27.61)
   const loc=slice(curvePoints(inspect()),b*55).at(-1)
   move(26.19,27.53,[190+4*149,207],loc,-62,wine)
 }
 if(t>29.38&&t<30.84){
   const r=ramp(t,29.91,.135,30.91,2.5)
   move(29.55,30.54,[fx(30),423],[157+63.5*r,453-289*chance(r)],-82)
 }
 // Same curve parameter, now its contribution to the mean.
 if(t>31.56&&t<32.32){
   const r=ramp(t,30.91,2.5,31.71,6.8,32.94,.14)
   const x=157+63.5*r
   move(31.56,32.31,[x,453-289*chance(r)],[x,487-105*(mean(r)-1)],0)
 }
 if(t>35.84&&t<36.95){
   const {rate:r,time:m}=optimum()
   move(35.86,36.76,[161+342*sqrt(r),477-151*sqrt(r)],[157+63.5*r,487-105*(m-1)],38)
 }
 if(t>40.24&&t<41.73){
   // Return down each measured tail to its median, then place the readings
   // on the seven-rate grid.
   for(const r of [0,2.5]){
     const row=record(r),m=row.median
     const x=154+158*rates.indexOf(r)
     const q=exp(mix(Math.log(row.p99),Math.log(m),smooth(t,40.28,40.81)))
     const pos=[fx(q),fy(countAt(row,q))]
     g.alpha(win(t,40.25,40.91,.138),()=>pin(g,pos,blue))
     move(40.76,41.51,[fx(m),fy(.5)],[x,462-(m-.82)*115],-62,blue)
   }
 }
 if(t>41.48&&t<42.5){
   const a=record()
   const u=t-42
   const r=clamp(.5*(u+.1)),c=.5*smooth(u,-.2,.87)
   move(41.49,42.46,[154+158*4,462-(a.average-.82)*115],[136+987*r*(1.35+2*c)/3.5,302],-72)
 }
 if(t>45.49&&t<46.81){
   const x=137+982*record().average*smooth(t,45.89,46.78)/4.1
   const delay=ramp(t,44.76,0,45.39,.1,45.61,.5,45.97,1)
   const a=optimum(0,delay)
   move(45.55,46.66,[135+184*a.rate,480-96*(a.time-1)],[x,333],-18)
 }
 if(t>49.52&&t<50.46){
   const end=137+982*record(10,0,.5).average/14.5
   move(49.56,50.45,[end,411],[1044-788*smooth(t,49.87,50.84),295],67)
 }
 if(t>53.56&&t<54.48){
   const v=ramp(t,53.82,4,54.72,1)
   move(53.61,54.46,[148,489-347*.25/2],[200+400*2/v,282],-29)
 }
 if(t>55.57&&t<56.25){
   const a=inspect({drift:1,delay:.5})
   move(55.57,56.25,[1000,282],[fx(5),fy(a.left/size)],-51)
 }
 if(t>59.72&&t<60.41){
   const u=smooth(t,59.81,60.93)
   move(59.73,60.4,[fx(5),fy(inspect().left/size)],[targetX+unitPixels*sketch(0,u),307],-47)
 }
}
