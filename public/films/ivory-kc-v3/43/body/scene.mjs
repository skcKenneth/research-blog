// Count, reweight, sample, then turn those same draws into histories.
// The animated paths are classroom simulations. Study estimates enter as
// separate point measurements with sampling uncertainty.
import {history,inspect,defaults,batches,weighted,mixPair,random,H,decay,squeeze,mass,kimura,wilson,clamp,sizes,weights,fixed,exchange,gaps,diversity,total,paths,horizon} from './data.mjs'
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
const goldBead='#AA6810'
const dot=(g,p,col,r=9)=>{
 g.ring(p,r,col)
 if(r>6)g.ring([p[0]-r*.29,p[1]-r*.33],r*.24,paper+'AB')
}
const origin=[640,304],R=210
export const beadPoint=i=>circle(...origin,R,-PI/2+tau*i/40)
export const landing=beadPoint(0)
const q0=weighted(1/40,.05),prob=mass(40,q0)
const dice=random(1511*batches[0]),uniforms=range(40).map(()=>dice())
const X=f=>121+1038*f
function lottery(g,t){
 const {alpha,words,txt,curve,ring,segment,brace}=g
 const peel=smooth(t,2.92,3.93)
 const active=smooth(t,4,4.81)
 const belt=smooth(t,3.39,4.34)
 const drop=smooth(t,5.68,6.07)
 const p=weighted(.025,.05*active)
 const y=mix(221,145,drop)
 const slot=i=>i===0?0:p+(i-1)*(1-p)/39
 const slotPoint=i=>[X((slot(i)+slot(i+1))/2),y]
 const dotAt=k=>{
   const u=smooth(peel,k*.006,.75+k*.006)
   const shift=2*PI*k/40-PI/2
   const lift=44*sin(PI*u)*cos(shift)
   return add(pair(beadPoint(k),slotPoint(k),u),[0,lift])
 }
 const pairAt=k=>{
   const z=smooth(t,.9+.035*k,1.49+.035*k)*(1-smooth(t,2.59,3.18))
   return pair(dotAt(k),dotAt(k%2?k-1:k+1),.125*z)
 }
 alpha(1-belt,()=>{
   const old=range(40).map(pairAt)
   curve([...old,pair(old[39],old[0],1-smooth(t,2.9,3.1))],rule,2)
   for(let k=0;k<40;k+=2){
     const v=smooth(t,.89+.034*k,1.21+.034*k)
     alpha(v,()=>segment(old[k],old[k+1],blue+'60',11))
   }
   const start=smooth(t,.13,.89)
   for(let j=0;j<40;j++){
     const a=j?.47+.53*smooth(start,j/48,j/48+.17):1
     alpha(a,()=>dot(g,old[j],j?blue:goldBead,10))
   }
   const at=old[0]
   ring(at,17+13*sin(PI*clamp(t)),gold,2.5);g.halo(at,30,gold)
   alpha(win(t,.11,1.26,.29),()=>{
     txt('1 × 1.05',640,258,39,gold,266)
     txt('39 × 1.00',640,350,27,blue)
     segment([640,144],[640,218],gold,2.4,[7,7])
   })
   alpha(win(t,1.04,2.15,.34),()=>words('一珠一份','One bead per copy',640,300,31,ink,340))
   alpha(win(t,1.93,3.29,.3),()=>{
     txt('2 × 20 = 40',640,270,37,ink,326)
     txt('p = 1 / 40',640,345,34,gold,300,'center',true)
   })
 })
 alpha(belt,()=>{
   for(let k=0;k<40;k++){
     const col=k===0?goldBead:blue
     const a=X(slot(k)),b=X(slot(k+1))
     rect(g,a+1,y-17,b-a-2,34,col+'43')
     dot(g,slotPoint(k),col,7.3)
   }
   alpha(win(t,3.81,5.93,.26),()=>{
     const left=244,right=710,mid=left+224*(1+.05*active)
     const v=smooth(t,3.83,4.48)
     lineGuide(g,[121,y+22],[left,351],v)
     lineGuide(g,[X(p),y+22],[mid,351],v)
     const top=354
     rect(g,left,top,224*(1+.05*active),43,goldBead)
     rect(g,mid+3,top,224,43,blue)
     segment([left+224,top-14],[left+224,top+55],paper,2.3,[5,5])
     txt((1+.05*active).toFixed(2),left+112,top+21,26,paper,168)
     txt('1.00',mid+115,top+21,26,paper,165)
     alpha(smooth(t,4.26,5.07),()=>{
       txt('1.05',968,330,33,gold)
       segment([830,371],[1106,371],ink,2.6)
       txt('39 + 1.05',968,408,33,blue)
     })
     alpha(smooth(t,4.83,5.65),()=>txt('q = p(1 + s) / (1 + sp) ≈ 0.0262',644,527,35,wine,877,'center',true))
   })
   alpha(smooth(t,5.78,6.09),()=>{
     const n=40*smooth(t,5.95,6.95)
     const drift=smooth(t,6.76,7.41)
     let hits=0
     for(let i=0;i<40;i++){
       const u=uniforms[i],a=clamp(n-i),hit=u<p,col=hit?goldBead:blue
       if(a<=0)continue
       if(hit&&a>.99)hits++
       const start=[X(u),y+33],target=[X((i+.5)/40),385]
       const pos=pair(start,target,a*a)
       segment(start,pos,col+'6F',1.5)
       dot(g,pos,col,hit?10:6)
       if(hit)ring(pos,14,gold,2.6)
     }
     alpha(1-drift,()=>{
       txt('q ≈ 0.0262',253,66,28,gold,345)
       txt(floor(n)+' / 40',940,65,29,ink,251)
       words('抽中金色  '+hits,'Gold draws  '+hits,640,495,27,gold,458)
     })
   })
 })
}
function add(p,q){return [p[0]+q[0],p[1]+q[1]]}
function lineGuide(g,u,v,r){g.segment(u,pair(u,v,r),gray,1.8,[5,6])}
function bars(g,t){
 const {alpha,words,txt,segment,brace,ring}=g
 const k=smooth(t,6.85,7.66),miss=smooth(t,7.83,8.37)
 const x=j=>130+j*105,y=488
 const squash=1-.25*miss
 const expand=smooth(t,9.53,10.23)
 const X=j=>mix(x(j),136+8*j,expand)
 const Y=j=>mix(y-(j===6?prob.slice(6).reduce((a,b)=>a+b,0):prob[j])*905*squash*k,507-11*j,expand)
 alpha(1-expand,()=>{
   segment([106,y],[814,y],pale,2)
   for(let j=0;j<=6;j++){
     const P=[X(j),Y(j)],col=j===0?wine:blue
     segment([P[0],y],P,col+'6C',20)
     pin(g,P,col,8)
     txt(j===6?'6+':String(j),x(j),533,28,col,75)
   }
   words('金珠數目','Gold count',462,76,24,ink,358)
   alpha(1-miss,()=>{
     const A=x(40*q0)
     segment([A,132],[A,485],gold,2.3,[6,6])
     txt('40 q ≈ 1.049',985,213,33,gold,369,'center',true)
     words('期望值','Expected count',979,301,26,gold,363)
     g.arrow([872,233],[A+11,138],gold,2.5)
   })
   alpha(miss,()=>{
     const n=Math.round(40*smooth(t,7.83,9.24))
     const O=[992,293],rad=121,remain=(1-q0)**n
     ring(O,rad,rule,7)
     ring(O,rad,wine,9,remain)
     pin(g,circle(...O,rad,remain*tau-PI/2),wine,8)
     txt((100*remain).toFixed(1)+'%',...O,38,wine,232)
     txt('(1 − q) ^ '+n,992,82,32,ink,365,'center',true)
     for(let j=0;j<40;j++)dot(g,[898+21*(j%10),465+24*floor(j/10)],j<n?wine:rule,5.8)
     alpha(smooth(t,9.05,9.56),()=>txt('34.6%',x(0),Y(0)-42,29,wine,153))
   })
 })
}

const plotX=t=>143+8.92*t,plotY=p=>494-363*p
function graph(g,h,t,more=1,filter=null){
 const {alpha,curve,segment,txt,words,ring}=g
 const last=clamp(t,0,horizon),n=floor(last)
 const project=(fn,t=last)=>{
   const pts=range(floor(t)+1).map(k=>[plotX(k),plotY(fn(k))])
   if(t%1)pts.push([plotX(t),plotY(mix(fn(floor(t)),fn(ceil(t)),t%1))])
   return pts
 }
 const rows=h.rows
 for(let i=0;i<3;i++){
   const y=plotY(i/2)
   segment([plotX(0),y],[plotX(100),y],rule,1.7,i===1?[5,7]:[])
   txt(String(i*.5),86,y,24,pale,83)
 }
 for(const j of [0,25,50,75,100])txt(String(j),plotX(j),533,23,pale,100)
 words('輪數','Round',236,571,21,gray,177)
 for(let i=0;i<paths;i++){
   if(filter&&!filter(i))continue
   const path=h.count[i],k=path[n],stop=k===0||k===h.C
   const col=k===0?wine:k===h.C?goldBead:blue
   const pts=project(j=>path[j]/h.C)
   curve(pts,col+(stop?'54':'80'),2.35)
   ring(pts.at(-1),3.5,col)
 }
 const trends=[project(j=>h.trend[j]),project(j=>rows[j].mean)]
 alpha(more,()=>{
   for(const [i,pts] of trends.entries()){
     const col=i?wine:blue
     curve(pts,paper,7.5)
     curve(pts,col,4.5,i?[]:[10,8])
     pin(g,pts.at(-1),col,6.5)
   }
   words('不抽樣','No draws',296,58,24,blue,295)
   segment([80,58],[146,58],blue,3.7,[9,6])
   words('樣本平均','Sample mean',796,58,24,wine,334)
   segment([537,58],[601,58],wine,4)
 })
 const b=h.rows[n]
 for(const [k,col,label] of [['fixed',gold,['固定','Fixed']],['open',blue,['途中','Open']],['lost',wine,['消失','Lost']]]){
   const y=plotY(k==='fixed'?1:k==='lost'?0:.5)
   words(...label,1143,y-21,22,col,147)
   txt(String(b[k]),1143,y+34,32,col,138)
 }
}
function fans(g,t){
 const a=history(),z=ramp(t,9.67,0,10.93,17,11.7,71,12.86,100)
 graph(g,a,z,0)
 g.words('32 條教學路徑','32 teaching paths',563,60,25,ink,528)
 const state=a.rows[floor(z)]
 for(const j of [0,1]){
   const n=j?state.fixed:state.lost
   if(n){
     const y=plotY(j),col=j?gold:wine
     const first=a.rows.findIndex(q=>j?q.fixed:q.lost)
     g.segment([plotX(first),y],[plotX(z),y],col+'49',9)
     pin(g,[plotX(z),y],col,7)
   }
 }
}
function record(g,t){
 const {alpha,curve,txt,words,segment,ring,brace}=g
 const pop=smooth(t,12.63,13.92),change=smooth(t,14.95,15.52),fold=smooth(t,15.95,16.31)
 const fixedNow=fixed[0][0]+(fixed[0][5]-fixed[0][0])*change
 const n=floor(fixedNow)
 const y=77,dx=9.22
 const start=115
 const end=start+49*dx
 const panel=1-fold
 alpha(panel,()=>{
   const r=min(total,ceil(total*pop))
   // A single path becomes one mark. Rearrangement is by outcome only.
   for(let j=0;j<r;j++){
     const col=j<n?goldBead:blue+'7C'
     const a=floor(j/50),b=j%50
     const at=[start+b*dx,y+a*dx]
     const p=pair([plotX(mix(0,100,j/total)),plotY((j%16)/16)],at,smooth(pop,j*.58/total,.42+j*.58/total))
     ring(p,j<n?3.85:2.95,col)
   }
   alpha(smooth(t,13.32,13.89),()=>{
     words('按結局排列','Grouped by outcome',340,568,22,gray,503)
     txt('N = 20',897,83,34,ink,320,'center',true)
     alpha(change===0||change===1?1:0,()=>txt('s = '+(change<.5?'0':'0.05'),898,153,32,blue,355,'center',true))
     const pause=change===0||change===1?1:0
     alpha(pause,()=>{
       txt(n+' / 2,500',902,253,48,gold,485)
       txt('= '+(n/total*100).toFixed(2)+'%',899,330,38,gold,384)
       if(change<.5){
         words('中性期望','Neutral expectation',896,429,24,ink,408)
         txt('62.5',898,506,36,ink)
       }else{
         words('消失','Lost',899,425,24,wine,333)
         txt('2,262',900,508,39,wine)
       }
     })
     const row=ceil(n/50)
     brace([end+22,y-5],[end+22,y-5+row*dx],gold)
     lineGuide(g,[end+38,y+row*dx/2],[687,249],1)
   })
 })
 alpha(fold,()=>{
   const y=p=>466-3090*p
   segment([119,466],[1153,466],rule,2.1)
   segment([119,y(.1)],[1153,y(.1)],gray,2.4,[6,6])
   txt('10%',76,y(.1),23,gray,77)
   sizes.forEach((n,j)=>{
     const x=204+211*j
     const stop=fixed[j][5]/total
     const k=smooth(t,15.96+j*.082,16.47+j*.082)
     const m=y(stop*k)
     segment([x,466],[x,m],blue,6)
     pin(g,[x,m],goldBead,9)
     alpha(k,()=>txt((stop*100).toFixed(2)+'%',x,y(stop)-61,28,gold,184))
     txt(String(n),x,511,27,ink,153)
   })
   txt('N',90,510,29,ink)
   txt('s = 0.05',637,565,30,blue,336,'center',true)
 })
}
const fractions=[.75,.25]
function wheel(g,x,y,r,f,marked=0,count=40,emphasis=0){
 const {ring,segment}=g
 ring([x,y],r,blue+'3A',8)
 if(f>0)ring([x,y],r,goldBead,9,f)
 ring([x,y],r-16,rule,1.65)
 if(count<=60){
   for(let i=0;i<count;i++){
     const p=circle(x,y,r,tau*(i+.5)/count-PI/2)
     g.ring(p,6.4,paper)
     dot(g,p,(i+.5)/count<f?goldBead:blue,5.2)
   }
 }
 const pt=circle(x,y,r,tau*f-PI/2)
 if(marked>0)g.alpha(marked,()=>pin(g,pt,gold,7.8))
}
function couple(g,t,again=false){
 const u=t-(again?38:17)
 const {alpha,segment,curve,ring,brace,txt,words}=g
 const enter=smooth(u,-.35,.5),c=[320,960]
 const y=255,r=131
 const sel=again?1:smooth(u,.86,1.88)
 const strength=again?.1*smooth(u,.25,1.55):.1*smooth(u,1.89,2.84)
 const returnGold=again?0:smooth(u,3.76,4.34)
 const regain=again?0:smooth(u,4.24,4.53)
 const pair0=[.75,mix(.25,0,returnGold)]
 const first=pair0.map((p,j)=>weighted(p,(j?-.03:.03)*sel))
 const m=mix(strength,regain*.1,returnGold)
 const f=mixPair(...first,m)
 const sampled=again?0:smooth(u,4.54,4.86)
 const q=(x)=>117+1046*x
 const path=(i,z)=>[mix(c[i],c[1-i],z),254+(i?87:-87)*sin(PI*z)]
 alpha(enter,()=>{
   for(let j=0;j<2;j++){
     const X=c[j],col=j?wine:blue
     wheel(g,X,y,r,f[j],1,0)
     txt(f[j].toFixed(3),X,y,37,col,232)
     txt('s = '+(j?'−':'')+'0.03',X,68,27,col,282,'center',true)
     if(u>1.65||again)alpha(smooth(u,again?0:1.76,again?.42:2.23),()=>{
       const pts=line(.2,.8,81,v=>path(j,v))
       curve(pts,col+'84',2.2,[6,5])
       const phase=(u-.1)*(1+j*.31)
       for(let i=0;i<6;i++){
         const z=(phase+i/6)%1
         if(z>=0)dot(g,path(j,.2+.6*z),col,3+4*sin(PI*z))
       }
       g.arrow(pts[78],pts[80],col,2.8,12)
     })
   }
   const keep=again?1-smooth(t,39.78,40.00):1
   alpha(keep*smooth(u,again?.04:1.87,again?.59:2.38),()=>txt('m = '+m.toFixed(3),640,256,29,ink,296,'center',true))
   const left=q(f[1]),right=q(f[0]),mid=(left+right)/2
   segment([117,456],[1163,456],rule,2.3)
   segment([q(first[1]),456],[q(first[0]),456],wine+'39',11)
   segment([left,456],[right,456],blue,5.4)
   pin(g,[left,456],wine);pin(g,[right,456],blue)
   segment([mid,430],[mid,483],gold,3.2)
   alpha(keep*(1-returnGold),()=>txt('Δ′ = (1 − 2m) Δ',637,543,32,ink,526,'center',true))
   alpha(returnGold,()=>txt('0   →   '+f[1].toFixed(3),641,543,33,wine,445))
   if(sampled>0)for(let j=0;j<2;j++){
     const rng=random(1332+j)
     for(let i=0;i<40;i++){
       const v=rng(),pos=circle(c[j],y,r+23,tau*(i+.5)/40-PI/2)
       if(i<40*sampled)dot(g,pos,v<f[j]?goldBead:blue,6.6)
     }
   }
 })
}
function gapStudy(g,t){
 const {alpha,segment,words,txt,curve}=g
 const x=i=>218+396*i
 const y=p=>487-318*p
 segment([143,487],[1144,487],rule,2.5)
 alpha(smooth(t,40,40.21),()=>{
   for(let j=0;j<3;j++)txt('m = '+exchange[j],x(j),543,25,ink,263)
 })
 for(let k=0;k<2;k++){
   const col=k?wine:blue
   const u=smooth(t,39.91+k*.63,41.13+k*.63)
   const marks=gaps[k].map((p,j)=>[x(j)+52*(k?1:-1),y(p)])
   alpha(u,()=>{
     for(const [j,p] of marks.entries()){
       const v=clamp(2.8*u-.9*j)
       const m=pair([p[0],487],p,v)
       segment([m[0],487],m,col,5.2)
       pin(g,m,col)
       alpha(smooth(v,.68,1),()=>txt(gaps[k][j].toFixed(3),p[0],p[1]-33,24,col,102))
     }
     txt('N = '+[50,200][k],[460,842][k],64,28,col,251)
   })
 }
 alpha(win(t,40,40.73,.22),()=>words('1,800 次的平均絕對差','Mean absolute gap over 1,800 runs',715,294,24,gray,480))
}

function square(g,t){
 const {alpha,segment,curve,brace,ring,txt,words}=g
 const begin=smooth(t,21.8,22.62),unroll=smooth(t,22.57,23.46)
 const side=390,x=133,y=116
 const p=ramp(t,21.79,.5,23,.33,24.2,.33,25.48,.5,25.94,1,26.42,.6,26.8,.24,27.21,.5,27.86,.73)
 const w=p*side,h=(1-p)*side
 alpha(1-unroll,()=>{
   wheel(g,x+195,y+195,164,p,1)
   txt(p.toFixed(2),x+195,y+195,34,gold,241)
   const v=(t-22)*.83
   for(let j=0;j<2;j++){
     const a=circle(x+195,y+195,199,tau*(j?.5-v:v))
     pin(g,a,j?wine:blue)
     segment(a,circle(x+195,y+195,168,tau*(j?.5-v:v)),gray,2.1)
   }
 })
 alpha(unroll,()=>{
   segment([x,y+side+16],[x+w,y+side+16],goldBead,9)
   segment([x+w,y+side+16],[x+side,y+side+16],blue,9)
   segment([x-16,y+side],[x-16,y+h],goldBead,9)
   segment([x-16,y+h],[x-16,y],blue,9)
   rect(g,x,y,w,h,goldBead+'6C')
   rect(g,x+w,y+h,h,w,wine+'58')
   rect(g,x,y+h,w,w,rule+'66')
   rect(g,x+w,y,h,h,rule+'66')
   const a=23.01,b=24.19,s=smooth(t,a,b)
   for(const z of [0,1]){
     const u=z?1-s:s
     const p=[x+side*u,y+side*((.15+1.78*s)%1)]
     alpha(win(t,22.91,24.27,.25),()=>{
       segment([x-16,p[1]],p,gray,1.85,[6,6]);segment([p[0],y+side+16],p,gray,1.85,[6,6])
       pin(g,p,z?wine:blue)
     })
   }
   const solid=win(t,23.85,25.83,.38)
   alpha(solid,()=>{
     txt('p (1 − p)',x+w/2,y+h/2,24,ink,Math.max(w-7,4),'center',true)
     txt('p (1 − p)',x+w+h/2,y+h+w/2,24,ink,Math.max(w-7,4),'center',true)
   })
   txt('p = '+p.toFixed(2),x+195,567,27,ink,312)
 })
 const show=smooth(t,23.87,24.81)
 alpha(begin*(1-show),()=>{
   const k=smooth(t,22,23.91)
   const q=[826+166*cos(5*k),303+99*sin(5*k)]
   pin(g,q,blue,10)
   pin(g,[2*877-q[0],606-q[1]],wine,10)
   words('兩次獨立抽樣','Two independent draws',874,119,25,ink,486)
   alpha(smooth(t,22.43,22.89),()=>words('同色還是異色？','Same or different?',873,505,25,blue,488))
 })
 const D=f=>676+476*f,J=u=>470-u*564
 alpha(show,()=>{
   const col=t<27?wine:blue
   segment([676,470],[1152,470],gray,2)
   const up=smooth(t,24,25.45)
   curve(line(0,up,121,u=>[D(u),J(H(u))]),blue,3.5)
   segment([D(p),470],[D(p),J(H(p))],col,4)
   const pt=[D(p),J(H(p))]
   pin(g,pt,col,8)
   txt('H = 2p (1 − p)',912,75,34,ink,511,'center',true)
   txt('H = '+H(p).toFixed(3),914,551,30,col,414)
   txt('0',673,503,23,pale,100)
   txt('1',1152,503,23,pale,100)
   alpha(win(t,25.04,26.19,.28),()=>{
     segment([D(.5),470],[D(.5),J(.5)],gold,2,[5,5])
     txt('0.5',D(.5),145,25,gold,131)
   })
 })
}
function collision(g,t){
 const {alpha,segment,curve,txt,words,brace,ring}=g
 const side=400,d=10,x=129,y=105
 const u=smooth(t,27.65,28.68)
 const i=min(39,floor(40*ramp(t,27.9,.12,28.69,.68,29.74,.42,30.86,.21)))
 const j=min(39,floor(40*ramp(t,27.9,.56,28.89,.26,29.48,.45,30.04,.42,30.7,.89)))
 const at=(a,b)=>[x+d*a+5,y+d*b+5]
 const z=smooth(t,28.77,29.72)
 for(let k=0;k<=40;k++){
   const stop=clamp(u*1.4-.01*k)*side
   segment([x+k*d,y],[x+k*d,y+stop],rule,1.25)
   segment([x,y+k*d],[x+stop,y+k*d],rule,1.25)
   if(k<40&&k<40*z)rect(g,x+k*d+.25,y+k*d+.25,9.5,9.5,wine)
 }
 const p=at(i,j)
 segment([p[0],y],[p[0],y+side],goldBead+'6B',9)
 segment([x,p[1]],[x+side,p[1]],blue+'64',9)
 dot(g,[p[0],y-23],goldBead);dot(g,[x-23,p[1]],blue)
 pin(g,p,i===j?wine:blue,6.4)
 words('兩個位置','Two positions',331,555,24,ink,367)
 alpha(1-z,()=>{
   const left=[827,301],right=[1004,301]
   for(const [k,v] of [i,j].entries()){
     const m=k?right:left
     g.ring(m,61,rule,3.2);txt(String(v+1),...m,38,k?blue:gold,99)
   }
   txt('40 × 40 = 1,600',904,144,33,ink,474)
 })
 alpha(z,()=>{
   const v=smooth(t,29.59,30.79)
   txt('40 / 1,600 = 1 / 40',885,145,35,wine,546)
   const n=40*(1-H(.5))
   for(let j=0;j<40;j++){
     const p=[696+j%10*42,245+floor(j/10)*42]
     if(j<40*v||j===0)dot(g,p,j?blue:wine,10)
     else ring(p,10,rule,2.4)
   }
   alpha(v,()=>txt('E[H′] = (39 / 40) H',898,491,32,blue,563,'center',true))
 })
}
function scales(g,t){
 const {alpha,curve,segment,words,txt}=g
 const h=history(),u=clamp(t-30.91)
 const p=h.count.find(v=>v.at(-1)===h.C)
 const last=100*smooth(u,.04,.95)
 const a=slice(range(101).map(i=>[121+10.31*i,440-271*p[i]/h.C]),last)
 const n=a.at(-1)
 segment([121,440],[1152,440],rule,2)
 curve(a,blue,3.3)
 pin(g,n,gold,7.3)
 const q=value(p,last)/h.C
 const k=H(q)*250
 rect(g,n[0]-9,n[1]-k,18,k,goldBead+'49')
 lineGuide(g,n,[n[0],440],1)
 txt('p = '+q.toFixed(3),275,75,28,blue,299)
 txt('H = '+H(q).toFixed(3),926,75,28,gold,352)
 words('單一路徑','One path',639,548,24,ink,447)
}
function neutral(g,t){
 const {alpha,segment,brace,words,txt,ring,curve}=g
 const k=smooth(t,31.79,32.72),split=smooth(t,32.66,33.92)
 const x=p=>148+965*p,y=275
 const p=ramp(t,31.7,.25,32.52,.4,33.38,.4,34.5,.025)
 const bars=mass(40,p)
 segment([x(0),y],[x(1),y],gray,2)
 for(let j=0;j<=40;j++){
   const prob=bars[j]
   if(prob<.0001)continue
   const f=j/40,r=3+14*Math.sqrt(prob)
   const left=pair([x(f),y-376*prob],[x(0),y-145],split)
   const right=pair([x(f),y-376*prob],[x(1),y-145],split)
   alpha(1-split,()=>segment([x(f),y],[x(f),y-376*prob],blue,3))
   if(f<1)ring(left,r*Math.sqrt(1-f),wine)
   if(f>0)ring(right,r*Math.sqrt(f),goldBead)
 }
 alpha(split,()=>{
   txt('0',x(0),84,28,wine,105)
   txt('1',x(1),84,28,gold,105)
   const scale=smooth(t,32.9,33.75)
   segment([x(0),y],[x(p),y],goldBead,14)
   segment([x(p),y],[x(1),y],blue,14)
   const d=x(p)
   brace([x(0),317],[d,317],gold)
   txt('p = '+p.toFixed(3),max((x(0)+d)/2,216),359,27,gold,266)
   alpha(1-smooth(t,33.84,34.3),()=>txt('E[p∞] = 0 (1 − p) + 1 p = p',651,501,35,ink,728,'center',true))
   alpha(smooth(t,33.91,34.39),()=>txt('P = 1 / (2N)',673,495,40,wine,509,'center',true))
 })
 alpha(1-split,()=>{
   const end=x(p)
   segment([end,97],[end,354],gold,2.7,[5,7])
   g.arrow([end-31,408],[end,371],gold,3)
   txt('E[p′] = p',665,462,38,gold,424,'center',true)
   words('權重相同','Equal weights',888,95,24,blue,396)
 })
}
function benchmark(g,t){
 const {alpha,words,txt,segment,ring,curve,brace}=g
 const open=smooth(t,35.7,36.28)
 alpha(1-open,()=>{
   const p=smooth(t,34.65,35.75)
   const y=268
   const x=j=>234+j*204
   for(let j=0;j<4;j++){
     ring([x(j),y],44,rule,3)
     alpha(smooth(p,.19*j,.56+.19*j),()=>ring([x(j),y],9,blue))
     txt(String(j),x(j),y+93,26,gray,96)
   }
   segment([x(0),y],[x(2*p),y],goldBead,6)
   pin(g,[x(2*p),y],goldBead,10)
   txt('N = 500',638,75,30,ink)
   const tick=x(2.5)
   segment([tick,152],[tick,349],blue,2.8,[6,5])
   txt('2.5',tick,121,30,blue,158)
   words('2 次固定，2,500 次試驗','2 fixations in 2,500 trials',646,509,26,gold,557)
 })
 alpha(open,()=>{
   const X=s=>172+18640*s,Y=v=>497-3020*v
   const trace=smooth(t,35.81,36.91)
   segment([172,497],[1104,497],gray,2)
   segment([172,112],[172,497],gray,2)
   for(const p of [0,.05,.1]){
     segment([172,Y(p)],[1104,Y(p)],rule,1.9,[6,5])
     txt(p===0?'0':p*100+'%',98,Y(p),24,pale,98)
   }
   for(const p of [0,.01,.02,.03,.04,.05])txt(String(p),X(p),536,23,pale,113)
   txt('s',1170,533,29,ink,89,'center',true)
   const col=blue
   const vals=line(0,.05*trace,193,s=>[X(s),Y(kimura(500,s))])
   curve(vals,col,3.8);pin(g,vals.at(-1),col)
   for(const [k,s] of weights.entries()){
     const x=X(s),n=fixed[4][k]
     const h=n/total
     const v=smooth(t,36+k*.081,36.45+k*.081)
     alpha(v,()=>{
       const a=smooth(t,36.89+.09*k,37.53+.08*k)
       const [l,r]=wilson(n).map(q=>Y(mix(h,q,a)))
       if(a>.01)brace([x,l],[x,r],wine,2.7)
       ring([x,Y(h)],9,paper);dot(g,[x,Y(h)],wine,6.4)
     })
   }
   txt('N = 500',271,58,28,ink,339)
   words('擴散近似','Diffusion estimate',626,57,23,blue,324)
   alpha(smooth(t,36.93,37.5),()=>txt('95% Wilson',992,61,27,wine,304))
 })
}
const colors=[blue,'#736185',goldBead,wine]
function bottle(g,t){
 const {alpha,segment,curve,words,txt,brace,ring}=g
 const reach=ramp(t,41.7,0,43.9,39,44.22,40,45.64,49,46.35,50,47.56,180)
 const crowd=smooth(t,43.81,44.45)*(1-smooth(t,45.89,46.38))
 const n=roundN(reach)
 const focus=smooth(t,46.71,47.24)
 const x0=mix(474,158,focus),x1=mix(1065,994,focus)
 const X=u=>mix(x0,x1,u/180)
 const Y=v=>491-685*v
 alpha(1-smooth(t,46.54,46.9),()=>{
   const O=[248,313]
   const r=132-46*crowd
   const maxBeads=40
   const area=squeeze(10,reach)
   // The colored sector gives retained expected diversity relative to H0.
   ring(O,r,rule,13)
   ring(O,r,wine,14,area/.5)
   const target=circle(...O,r,tau*area/.5-PI/2)
   pin(g,target,wine,8)
   ring(O,r-21,rule,1.8)
   txt('N = '+n,...O,30,ink,224)
   words('保留比例','Retained fraction',249,90,23,wine,350)
   txt((100*area/.5).toFixed(1)+'%',248,536,32,wine,323)
 })
 segment([x0,491],[x1,491],pale,2.2)
 segment([x0,Y(.5)-4],[x0,491],pale,2)
 const bandStart=X(39),bandEnd=X(49)
 rect(g,bandStart,137,bandEnd-bandStart,354,wine+'14')
 for(const x of [bandStart,bandEnd])segment([x,141],[x,491],wine+'52',1.9,[6,5])
 for(const p of [0,.25,.5])txt(String(p),x0-19,Y(p),22,pale,90,'right')
 alpha(1-smooth(t,48.63,48.9),()=>{
   for(const r of [0,40,100,180])txt(String(r),X(r),537,24,pale,101)
 })
 for(const [k,[size,val]] of diversity.entries()){
   const compare=k===0||k===3
   alpha(compare?1:win(t,47.79,48.97,.39),()=>{
     const col=compare?colors[k]:gold
     const q=line(0,reach,200,j=>[X(j),Y(squeeze(size,j))])
     const p=q.at(-1)
     curve(q,col,compare?3.8:2.5,k===0?[7,5]:[])
     if(compare)pin(g,p,col)
     alpha(smooth(t,47.42,47.79),()=>{
       const z=[x1,Y(val)]
       ring(z,10,paper);ring(z,7,col)
       const pos=[176,242,313,399][k]
       lineGuide(g,[x1+8,z[1]],[1049,pos],1)
       txt(size+' → '+val.toFixed(3),1145,pos,24,col,186)
     })
   })
 }
 alpha(win(t,41.91,44.01,.25),()=>txt('1 − 1 / 1,000 = 0.999',798,77,33,blue,653,'center',true))
 alpha(win(t,43.93,46.24,.25),()=>{
   const exp=clamp(floor(reach)-39,0,10)
   txt('0.95 ^ '+exp+' = '+(.95**exp).toFixed(3),782,73,33,wine,586)
   for(let j=0;j<10;j++){
     const a=625+37*j
     const col=j<exp?wine:rule
     dot(g,[a,402],col,8)
     segment([a,421],[a,452-29*(.95**min(j+1,exp))],col,4)
   }
 })
 alpha(win(t,46,47.6,.29),()=>{
   txt('N = 500',783,73,31,ink)
   words('較慢衰減','Slower decline',812,428,22,wine,442)
 })
 alpha(win(t,47.52,48.90,.32),()=>{
   words('曲線為期望值','Expected curves',337,62,24,blue,442)
   words('點為一萬個位置的平均','Means over 10,000 sites',908,62,24,wine,495)
 })
}
const roundN=t=>t>=40&&t<50?10:500
function checks(g,t){
 const {curve,words,segment,txt,alpha}=g
 const X=v=>149+4.47*v,Y=v=>484-627*v
 segment([149,484],[1043,484],rule,2.4)
 const p=smooth(t,48.7,49.92)
 for(const [k,n] of [500,100,20].entries()){
   const a=line(0,p*200,161,u=>[X(u),Y(decay(n,u))])
   const color=[blue,gold,wine][k]
   curve(a,color,3.7);pin(g,a.at(-1),color)
   alpha(smooth(t,49.18,49.82),()=>txt('N = '+n,1142,Y(decay(n,200)),24,color,178))
 }
 alpha(smooth(t,48.9,49.11),()=>{
   for(const q of [0,50,100,150,200])txt(String(q),X(q),532,24,gray,106)
 })
 alpha(smooth(t,48.90,49.11),()=>words('每個規模 8,000 個位置','8,000 sites per size',645,78,25,ink,473))
}
function histories(g,t){
 const {words,txt,curve,segment,alpha,ring}=g
 const sim=history({initial:1})
 const n=ramp(t,49.64,0,50.63,62,51.44,100)
 const k=smooth(t,50.23,51.8)
 const mask=smooth(t,52.87,53.27),reveal=smooth(t,53.44,54.63)
 const center=sim.rows.at(-1).mean
 const pick=sim.count.filter(h=>h.at(-1)===sim.C)
 const x=plotX,y=plotY
 for(let i=0;i<2;i++){
   segment([x(0),y(i)],[x(100),y(i)],rule,1.7)
   txt(String(i),82,y(i),25,gray,78)
 }
 const show=1+floor(31*smooth(t,50.05,52.73))
 alpha(1-mask,()=>{
   for(let i=0;i<show;i++){
     const p=sim.count[i]
     const path=slice(range(101).map(j=>[x(j),y(p[j]/sim.C)]),n)
     curve(path,i===0?goldBead:blue+'81',i===0?3.8:2.1)
     ring(path.at(-1),4,blue)
   }
   const means=slice(range(101).map(j=>[x(j),y(sim.count.slice(0,show).reduce((s,v)=>s+v[j]/(sim.C*show),0))]),n)
   alpha(k,()=>{
     curve(means,paper,8);curve(means,wine,4)
     pin(g,means.at(-1),wine)
     words('前 '+show+' 條路徑平均','Mean of '+show+' paths',621,67,25,wine,540)
     txt(((494-means.at(-1)[1])/363).toFixed(3),1144,means.at(-1)[1],28,wine,177)
   })
   words('教學模擬','Teaching example',638,554,24,gray,472)
 })
 alpha(mask,()=>{
   const paths=pick.filter(v=>v[1]===pick[0][1])
   const candidates=paths.length>1?paths:pick
   for(const [i,p] of candidates.entries()){
     const v=smooth(reveal,0,.3+i*.06)
     const back=range(101).map(j=>[x(100-j),y(p[100-j]/sim.C)])
     const pts=slice(back,v*100)
     curve(pts,i?blue+'91':wine,2.8)
     pin(g,pts.at(-1),i?blue:wine,4.6)
   }
   pin(g,[x(100),y(1)],goldBead,9)
   const points=[0,100]
   if(paths.length>1)points.splice(1,0,1)
   for(const a of [10,20,30,45,55,70,85,95])if(candidates.every(v=>v[a]===candidates[0][a]))points.splice(-1,0,a)
   const split=smooth(t,53.81,54.74)
   alpha(split,()=>{
     for(const a of points){
        const p=[x(a),y(candidates[0][a]/sim.C)]
        ring(p,8,paper);dot(g,p,goldBead,6.3)
     }
     words('相同觀測點','Same observations',608,65,24,ink,472)
   })
   alpha(win(t,52.95,54,.25),()=>txt('?',x(100)-87,y(1)+74,45,gold))
   alpha(smooth(t,54.62,55.12),()=>{
     const at=10+52*smooth(t,54.92,55.8)
     const ys=candidates.map(v=>y(value(v,at)/sim.C))
     const b=min(...ys),d=max(...ys)
     if(d-b>2)g.brace([x(at),b],[x(at),d],gold,3)
     words('可能路徑','Possible paths',641,546,23,pale,462)
   })
 })
}
function verification(g,t){
 const {alpha,curve,ring,segment,txt,words}=g
 const k=smooth(t,56.67,57.49),stop=smooth(t,57.68,58.3)
 alpha(1-stop,()=>{
   const O=[360,310],r=183
   ring(O,r,rule,2.5)
   for(let j=0;j<40;j++){
     const a=-PI/2+j*tau/40,b=a-k*(j%2)*tau/40
     const p=circle(...O,r,b)
     dot(g,p,j?blue:goldBead,9.6)
     if(j%2)segment(p,circle(...O,r,a-tau/40),blue+'62',6)
   }
   alpha(1-k,()=>{
     for(let j=0;j<6;j++){
       const v=smooth(t,55.78+j*.14,56.14+.14*j)
       const x=756+j*64
       curve([[x-11,324],[x,337],[x+19,302]],v>.6?blue:rule,5.4)
       if(v>0)ring([x,323],23+6*v,blue,2.1,v)
     }
     words('六項測試','Six tests',921,182,27,ink,362)
   })
   alpha(k,()=>{
     txt('1 / 40 = 0.025',914,207,37,blue,473)
     g.arrow([914,266],[914,338],wine,3)
     txt('1 / 20 = 0.050',914,404,37,wine,488)
     g.cross([914,407],46,wine)
   })
 })
 alpha(stop,()=>{
   const h=history(),p=h.count.find(v=>v[3]>0&&v[10]===0)||h.count[1]
   const z=ramp(t,57.75,0,58.64,11,59.82,23)
   const x=j=>159+41*j,y=j=>431-32*j
   const pts=slice(range(24).map(j=>[x(j),y(p[j])]),z)
   segment([159,y(0)],[1102,y(0)],rule,3)
   curve(pts,wine,4)
   for(const m of pts)dot(g,m,wine,5)
   pin(g,pts.at(-1),wine)
   txt('0',99,431,27,pale,82)
   alpha(1-smooth(t,59.61,59.85),()=>words('沒有遷入或突變','No migration or mutation',622,115,25,ink,703))
   alpha(win(t,59.12,59.76,.20),()=>words('合成例子','Synthetic case',625,532,26,blue,465))
 })
}

function renderLab(g,h,n=100,styles=1){
 graph(g,h,n,styles)
 const note='N = '+h.N+'      s = '+h.s.toFixed(2)+'      p(0) = '+(h.first/h.C).toFixed(3)
 g.txt(note,675,582,25,ink,716,'center',true)
}
export const lab={
 chapter:11,title:['重抽一批，路徑會一樣嗎？','Do the paths repeat?'],
 intro:['在封閉的抽樣模型中比較 32 條新路徑。拖動輪數可來回查看。粗實線是路徑平均，虛線只重複加權。兩端的數字只計到所選輪數。','Scrub through 32 new classroom paths in a closed model. The thick solid line is the sample mean. The dashed line repeats weighting alone. Endpoint counts are cumulative through the selected round.'],
 controls:[
   {key:'size',label:['規模 N','Size N'],value:20,options:[20,50,100].map(n=>[n,String(n),String(n)])},
   {key:'weight',label:['加權優勢','Extra weight'],value:5,options:[0,1,5].map(n=>[n,n+'%',n+'%'])},
   {key:'initial',label:['起點','Start'],value:0,options:[[0,'一顆','One bead'],[1,'一成','10%']]},
   {key:'batch',label:['抽樣批次','Draws'],value:0,options:[0,1,2].map(k=>[k,'第 '+(k+1)+' 批','Batch '+(k+1)])},
   {key:'round',label:['輪數','Round'],value:100,min:0,max:100,step:1}
 ],readout(p){
   const a=inspect(p)
   return ['第 '+a.t+' 輪，32 條路徑中有 '+a.fixed+' 條固定，'+a.lost+' 條消失，'+a.open+' 條仍在途中。樣本平均為 '+a.mean.toFixed(3)+'，只加權為 '+a.trend.toFixed(3)+'。','Round '+a.t+' of 100. Of 32 paths, '+a.fixed+' fixed, '+a.lost+' lost and '+a.open+' remain open. Mean '+a.mean.toFixed(3)+'. Weighting alone '+a.trend.toFixed(3)+'.']
 }
}
function labFilm(g,t){
 const unfold=smooth(t,59.73,60.75)
 const settings=[{}, {batch:1}, {batch:1,size:100},{batch:1,size:100,initial:1}, {}]
 const edges=[63,64,64.55,65.04]
 const which=edges.filter(k=>t>=k).length
 const index=edges.findIndex(k=>Math.abs(t-k)<.237)
 const ribbon=smooth(t,62,62.74)
 const restart=ramp(t,59.82,0,60.97,1,61.84,78,62.88,100,65.03,100,65.35,23,65.99,100)
 const show=k=>renderLab(g,history(settings[k]),restart,ribbon)
 if(index<0)show(which)
 else{
   const u=smooth(t,edges[index]-.235,edges[index]+.235)
   const x=111+951*u
   // A travelling seam separates two batches. Keep the labels uncut.
   const before=g.txt,words=g.words
   const ruler=(k,left,width)=>{
     g.txt=(...a)=>{};g.words=(...a)=>{}
     clipped(g,left,94,width,413,()=>show(k))
     g.txt=before;g.words=words
   }
   ruler(index, x,1242-x)
   ruler(index+1,38,x-38)
   const noop=()=>{}
   const free={...g,ring:noop,halo:noop,curve:noop,segment:noop,
     txt:(s,X,Y,...q)=>g.alpha(Y>=550||X>1100?1-sin(PI*u):1,()=>before(s,X,Y,...q))}
   renderLab(free,history(settings[which]),restart,ribbon)
   g.segment([x,108],[x,503],gold,2.5,[6,6]);pin(g,[x,496],gold,6)
 }
 g.alpha(1-ribbon,()=>g.words('32 條教學路徑','32 teaching paths',610,59,25,ink,460))
 g.alpha(1-unfold,()=>{wheel(g,643,279,127,.025,1)})
}
export function finalAnswer(c,s){renderLab(pen(c,s.lang),history())}
const offsets=[0,10,17,22,28,32,38,42,48,53,56,60]
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params){
   const a=inspect(s.params)
   renderLab(g,a.h,a.t)
   return
 }
 const t=offsets[s.chapter]+s.cue+s.u
 const layer=(f,a,b,d=.45)=>{if(t>=a&&t<=b)g.alpha(win(t,a,b,d),()=>f(g,t))}
 layer(lottery,-1,7.27)
 layer(bars,6.75,10.19)
 layer(fans,9.71,13.13)
 layer(record,12.67,17.37)
 layer(couple,16.82,22.34)
 layer(square,21.91,27.98)
 layer(collision,27.54,31.27)
 layer(scales,30.81,32.25)
 layer(neutral,31.75,35.07)
 layer(benchmark,34.63,38.22)
 layer((g,t)=>couple(g,t,true),37.59,40.34)
 layer(gapStudy,39.8,42.23)
 layer(bottle,41.77,49.19)
 layer(checks,48.69,50.22)
 layer(histories,49.75,56.22)
 layer(verification,55.72,60.27)
 layer(labFilm,59.74,67)
}
