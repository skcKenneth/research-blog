import {rows,example,measure,blend,family,eigen,residual,evolve,angle,unit,quad,contour,decay,limit,lab,verdicts} from './data-model.mjs'
export {lab}
export const nativePalette=true
const {abs,floor,min,max,sin,cos,PI,sqrt,hypot}=Math, TAU=2*PI
const ink='#231F23',rose='#A12B4B',wine='#7A1E3A',teal='#086C70',gold='#875607',blue='#155C8A',
      purple='#514287',rail='#AB9B8C',dim='#5E5256',paper='#FBF6E9'
const clamp=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u,smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const add=([x,y],a,b)=>[x+a,y+b],xy=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const f=(v,n=3)=>(abs(v)<.5*10**-n?0:v).toFixed(n).replace('-','−')
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),points=(a,b,n,fn)=>seq(n+1,i=>fn(mix(a,b,i/n)))
const sci=v=>{if(abs(v)<1e-14)return '≈ 0'
 const [a,b]=v.toExponential(2).split('e')
 return a.replace('-','−')+' × 10'+String(Number(b)).split('').map(k=>k==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(k)]).join('')}
const [diagonal,full]=example.forms,base=full.P,alpha=full.alpha,seed=example.seed
const ends=example.ends,mat=family(example,.25),initial=[.72,.98]
const I=[.5,0,0,.5],R=ends.map(A=>residual(A,base,alpha)),Xi=v=>140+1000*v
const labelColor=c=>c>1e-10?rose:teal
function brush(g,lang,q){
 g.lineCap='round';g.lineJoin='round'
 const go=(a,b)=>smooth(q,a,b),on=(a,b,c,d)=>go(a,b)*(1-go(c,d))
 function fade(k,fn){
   if(k<.0001)return
   const a=g.globalAlpha
   g.globalAlpha=a*clamp(k);fn();g.globalAlpha=a
 }
 function txt(v,x,y,size=30,c=ink,w=1120,align='center',math=true){
   const h=g.globalAlpha
   if(h<.31)return
   g.globalAlpha*=smooth(h,.31,.78)
   g.font=math?'400 '+size+'px "Cambria Math",Georgia,"Microsoft JhengHei",serif':'600 '+size+'px "Microsoft JhengHei","Segoe UI",sans-serif'
   g.textAlign=align;g.textBaseline='middle';g.fillStyle=c
   g.fillText(String(v),x,y,w)
   g.globalAlpha=h
 }
 const pair=(zh,en,x,y,w,c=dim,size=26)=>{
   if(lang!=='en')txt(zh,x,y-(lang==='both'?16:0),size,c,w,'center',false)
   if(lang!=='zh')txt(en,x,y+(lang==='both'?16:0),max(22,size-2),c,w,'center',false)
 }
 function path(a,c=rail,w=2,d=false){
   if(a.length<2)return
   g.beginPath();g.moveTo(...a[0])
   for(let j=1;j<a.length;j++)g.lineTo(...a[j])
   if(!w){g.closePath();g.fillStyle=c;g.fill();return}
   if(d)g.setLineDash(d===true?[7,8]:d)
   g.lineWidth=w;g.strokeStyle=c;g.stroke()
   if(d)g.setLineDash([])
 }
 const line=(p,r,c,w,d)=>path([p,r],c,w,d)
 const curve=(a,b,fn,c,w=4,d=false,n=160)=>path(points(a,b,n,fn),c,w,d)
 function dot(p,c=gold,r=7,edge=paper,w=2){
   g.beginPath();g.arc(...p,r,0,TAU);g.fillStyle=c;g.fill()
   if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}
 }
 const halo=(p,c,r=8)=>{
   dot(p,c+'11',r+13,null);dot(p,c+'28',r+6,null);dot(p,c,r)
 }
 function tail(fn,t,c,r=8,len=.12){
   for(let i=9;i>0;i--)if(t>=i*len/9)fade((10-i)/11,()=>dot(fn(t-i*len/9),c,r*(10-i)/10,null))
   halo(fn(t),c,r)
 }
 function arrow(p,r,c=ink,w=3){
   const dx=r[0]-p[0],dy=r[1]-p[1],l=hypot(dx,dy)
   if(l<.4)return
   const k=min(.46,(8+w)/l),x=k*dx,y=k*dy
   line(p,add(r,-x*.78,-y*.78),c,w)
   path([r,add(r,-x+.46*y,-y-.46*x),add(r,-x-.46*y,-y+.46*x)],c,0)
 }
 const brace=(x,z,y,c=ink,w=2.6)=>{
   line([x,y],[z,y],c,w)
   for(const a of [x,z])line([a,y-8],[a,y+8],c,w)
 }
 const tick=(x,y,c=dim,h=8)=>line([x,y-h],[x,y+h],c,2)
 function post(p,r,c=gold,u=1){
   line(p,xy(p,r,u),c,2,true)
   dot(xy(p,r,u),c,5)
 }
 return {txt,pair,go,on,q,fade,path,line,curve,dot,halo,tail,arrow,brace,tick,post}
}

function mark(P,x,y,c,r=9){P.dot([x,y],paper,r,c,3);P.dot([x,y],c,3,null)}
function matrix(P,x,y,A,kind='A',k=1,n=3){
 const {txt,path}=P
 const w=161*k,d=62*k
 for(const j of [-1,1]){
   const u=x+j*w
   path([[u-12*j,y-d],[u,y-d],[u,y+d],[u-12*j,y+d]],dim,2.5)
 }
 A.forEach((v,i)=>{
   const c=kind==='L'?ink:i===1?rose:i===2?teal:i?purple:blue
   txt(typeof v==='string'?v:f(v,n),x+(i%2?1:-1)*w*.48,y+(i<2?-1:1)*d*.49,33*k,c,136*k)
 })
}
const width=1000
function railTheta(P,y=315,u=null,w=1,mid=640){
 const {txt,line,dot,halo}=P,l=mid-w*500,r=mid+w*500
 line([l,y],[r,y],rail,3)
 dot([l,y],teal,9);dot([r,y],wine,9)
 if(u!==null)halo([mix(l,r,u),y],gold,9)
}
function ell(P,M,x,y,scale=1,value=1,c=teal,w=4,progress=1){
 const to=([a,b])=>[x+a*scale,y-b*scale]
 const fn=t=>to(contour(M,t,value))
 P.curve(0,progress*TAU,fn,c,w,false,180)
 return fn
}
function first(P){
 const {q,go,on,fade,line,txt,halo,brace,tick,dot,pair}=P
 const y=315,x=.5+.30*go(0,.5)-.65*go(.5,.96)+.51*go(1,1.91)
 const appear=go(3,3.85)
 railTheta(P,y)
 fade(1-go(4.01,4.34),()=>{
   txt('0',140,361,30,dim);txt('1',1140,361,30,dim)
   txt('θ',1190,y,36,ink)
 })
 fade(1-go(.92,1.24),()=>{
   const h=Xi(x)
   halo([h,y],gold)
   line([h,y],[h,221],gold,2.3,true)
   txt('θ = '+f(x,2),h,186,36,gold)
   fade(go(.06,.54),()=>matrix(P,640,496,family(example,x)))
 })
 const scan=go(.96,1.94)
 fade(on(.93,1.2,3.39,3.92),()=>{
   for(const [i,t] of seed.entries()){
     const r=smooth(scan*27,i,i+3)
     if(!r)continue
     const h=Xi(t),toe=y-118*decay(example,t)
     line([h,y],[h,mix(y,toe,r)],teal+'92',2.5)
     dot([h,mix(y,toe,r)],teal,6.5)
     dot([h,y],gold,7)
     if(r<1)halo([h,y],gold,7)
   }
   fade(1-go(1.93,2.27),()=>txt(Math.min(25,floor(scan*27))+' / 25',640,146,42,teal))
   const a=Xi(seed[15]),b=Xi(seed[16]),mid=(a+b)/2
   fade(go(2,2.32),()=>{
     const h=go(2,2.86)
     brace(a,b,394,gold)
     line([a,y+14],[a,394],gold,1.8,true);line([b,y+14],[b,394],gold,1.8,true)
     halo([mix(a,b,h),y],wine,6)
     txt('?',mid,446,48,wine)
   })
 })
 // Collapse subpixel runs only while indistinguishable. The local view
 // shows actual 1/20000-spaced grid positions in [0.04935, 0.04955].
 const zoom=on(4,4.81,5.07,5.44)
 fade(on(2.98,3.16,5.08,5.48),()=>{
   const n=floor(20000*appear)
   if(zoom<.0001){
     line([140,y],[Xi(n/20000),y],purple,9)
     if(n<20000)halo([Xi(n/20000),y],purple,7)
   }else{
     const span=.0002**zoom
     const a=.04935*(1-span)/(1-.0002)
     const b=a+span,spacing=1000/20000/span
     if(spacing<1.2)line([140,y],[1140,y],purple,9)
     else for(let j=Math.ceil(a*20000-1e-9);j<=Math.floor(b*20000+1e-9);j++){
       const x=140+1000*(j/20000-a)/span
       dot([x,y],purple,min(10,spacing*.36+3),spacing<14?null:paper)
     }
     fade(smooth(zoom,.79,.99),()=>{
       const l=.04935,r=.04955
       for(const v of [l,r]){
         const x=140+1000*(v-a)/span
         line([x,315],[x,372],dim,2,true)
         txt(f(v,5),x,404,30,purple)
       }
       const xl=140+1000*(l-a)/span+spacing,m=xl+.5*spacing
       brace(xl,xl+spacing,219,gold)
       for(const x of [xl,xl+spacing])line([x,219],[x,300],gold+'8C',2,true)
       txt('0.00005',m,177,34,gold)
       txt('?',m,274,39,wine)
     })
   }
   fade(1-go(4,4.33),()=>txt(n.toLocaleString('en-US'),640,146,46,purple))
 })
 fade(go(5.12,5.57),()=>{
   const z=go(5.21,5.92)
   for(const x of [140,1140]){
     ell(P,base,x,315,26,.85,teal,3,z)
     halo([x,315],gold,7)
   }
   pair('共用同一個 P','One shared P',640,211,461,ink,31)
 })
}
function flow(P){
 const {q,go,on,fade,txt,line,path,dot,halo,arrow,curve,pair}=P
 const enter=go(6,6.84),swap=go(13.76,14.16)
 if(q<6.71)fade(1-go(6.02,6.67),()=>first(P))
 const t=2.9*go(7.66,11.89)
 const a=evolve(ends[0],t,[.85,.85]),fixed=go(12.73,13.24)
 // The empty-state test and the rate-only drawings are new initial
 // states. They do not continue the trajectory below zero.
 const empty=[.88,0],x=a.map((v,i)=>mix(mix(v,empty[i],fixed),.88,swap))
 const left=mix(140,376,enter),right=mix(140,904,enter),y=315-18*enter
 const A=family(example,go(14.07,14.89))
 const rateView=go(11.96,12.52)
 const r=x.map(v=>103*sqrt(v))
 const col=[teal,rose]
 fade(go(6.02,6.29)*(1-go(15,15.55)),()=>{
   for(let j=0;j<2;j++){
     const h=j?right:left,c=col[j],z=max(0,r[j]*enter)
     if(z>0)dot([h,y],c+'26',z,c,3.8)
     else dot([h,y],c,4)
     fade(enter,()=>{
       txt('x'+(j?'₂':'₁'),h,y-17,40,c)
       txt(f(x[j],2),h,y+23,33,ink)
     })
   }
   fade(on(6.9,7.33,7.82,8.16),()=>pair('無指定單位','No assigned units',640,467,539,dim,27))
   fade(on(6.53,6.99,7.85,8.31),()=>{
     const t=go(6.81,7.82)
     for(const [j,h] of [left,right].entries())curve(-PI/2,-PI/2+TAU*t,u=>[h+103*cos(u),y+103*sin(u)],col[j]+'8F',2.5,true)
   })
   // Upper arc is 1 → 2, lower arc is 2 → 1. Particle speed is a visual
   // cue. Equation labels distinguish amounts per time from rate constants.
   for(const j of [0,1]){
     const dir=j?-1:1,h1=j?right:left,h2=j?left:right,k=j?A[1]:A[2],c=col[j]
     const vol=k*x[j],weight=mix(vol,k,rateView)
     const z=go(7.85+j*.99,8.66+j*.98),u=j?1:-1
     const fn=v=>[mix(h1+dir*(r[j]+16),h2-dir*(r[1-j]+16),v),y+u*(42+117*4*v*(1-v))]
     if(z>0){
       curve(0,z,fn,c+'69',2+weight*3.2)
       arrow(fn(max(0,z-.087)),fn(z),c,4.2)
       fade(min(1,vol/.10),()=>{
         for(let h=0;h<5;h++){
           const s=(q*.83+.2*h)%1
           if(s<z){
             for(let a=4;a>0;a--)dot(fn(max(0,s-.013*a)),c+'5C',5-.8*a,null)
             dot(fn(s),c,5.7)
           }
         }
       })
       fade(z*(1-on(9.93,10.22,11.93,12.2)),()=>{
         const showRate=q>=11.94
         txt((j?'k₂₁':'k₁₂')+(showRate?'':' x'+(j?'₂':'₁'))+' = '+f(showRate?k:vol),640,j?518:81,34,c)
       })
     }
   }
   fade(on(9.96,10.17,10.81,11.06),()=>{
     for(const j of [0,1]){
       const u=go(10.13+j*.18,10.71+j*.12),y=j?345:254
       const s=j?'k₂₁ x₂':'k₁₂ x₁'
       fade(1-smooth(u,.61,1),()=>{
         txt('−'+s,524+39*u,y,31,col[j]);txt('+'+s,756-39*u,y,31,col[j])
       })
       fade(smooth(u,.48,1),()=>txt('0',640,y,38,col[j]))
     }
   })
   fade(on(10.73,11.3,11.91,12.19),()=>{
     const g=go(10.75,11.81)
     for(const [j,h] of [left,right].entries()){
       const sign=j?1:-1,start=h+sign*(r[j]+8)
       const loss=-(A[j]+A[j+2])*x[j]
       arrow([start,y],[start+sign*95*g,y],wine,3+22*loss)
       for(let k=0;k<3;k++){
         const time=(k/3+q)%1
         fade((1-time)*g,()=>dot([start+sign*95*time,y],wine,6))
       }
     }
     txt('x₁ + x₂ = '+f(x[0]+x[1]),640,247,33,ink)
     txt('− r₁ x₁ − r₂ x₂ < 0',640,335,33,wine)
   })
   fade(on(12,12.39,12.95,13.34)+go(13.98,14.36),()=>matrix(P,640,297,A,'A',.86))
   fade(on(13,13.32,13.79,14.03),()=>{
     txt('x₂ = 0',640,245,33,ink)
     txt('x₂′ = k₁₂ x₁ > 0',640,335,32,teal)
     const u=go(13.13,13.96)
     arrow([801,297],[801+55*u,297],teal,4)
   })
 })
}


function controls(P){
 const {q,go,on,fade,line,dot,txt,brace,pair,halo}=P
 if(q<15.54)flow(P)
 if(q<16.66){
   const h=go(15.39,15.93)
   fade(on(15.09,15.51,16.19,16.61),()=>{
     for(const j of [0,1]){
       const x=640+(j?1:-1)*349
       matrix(P,x,177,ends[j])
       txt(j?'A₁':'A₀',x,72,36,j?rose:teal)
       for(let i=0;i<4;i++){
         const from=[x+(i%2?1:-1)*77,177+(i<2?-1:1)*30]
         const to=[640+(i%2?1:-1)*77,400+(i<2?-1:1)*30]
         const u=smooth(1.35*h,i*.10,i*.1+1)
         const p=xy(from,to,u)
         fade(4*u*(1-u),()=>{line(from,p,j?rose:teal,2,true);dot(p,j?rose:teal,7)})
       }
     }
     fade(h,()=>{matrix(P,640,400,family(example,.5));txt('(A₀ + A₁) / 2',640,518,37,ink)})
   })
 }
 const start=go(16.12,16.77),unfold=go(16.56,17.163),reverse=go(20.23,21)
 const rowX=(j,t)=>640+(t-.5)*250*j
 const rowY=j=>mix(mix(335,123+j*93,unfold),485,reverse)
 fade(start,()=>{
   const chosen=go(17.83,18.22),mid=rowY(3)
   for(let j=0;j<5;j++){
     const y=rowY(j),lo=rowX(j,0),hi=rowX(j,1),t=go(17.04+.158*j,17.32+.158*j)
     const k=j===4?1:j===3?1-reverse:1-.66*chosen-.34*reverse
     fade(k,()=>{
       fade(unfold*(1-reverse),()=>txt('s = '+f(j/4,2),83,y,24,dim,81))
       fade(j===4?1:unfold*.8,()=>line([lo,y],[hi,y],rail,2.5))
       fade(1-.63*chosen,()=>dot([640,y],rail,4.5))
       for(const d of [lo,hi])dot([d,y],d<640?teal:d===640?gold:rose,9)
       if(t>0&&t<1)fade(4*t*(1-t),()=>{for(const d of [lo,hi])halo([d,y],gold)})
       fade(t*(1-chosen),()=>line([lo,y],[hi,y],gold,4))
       if(q>=20)fade(1-reverse,()=>{
         const u=go(20+.036*j,20.67+.036*j)
         line([lo,y],[mix(lo,hi,u),y],teal,5)
         if(u<1&&u>0)halo([mix(lo,hi,u),y],teal,6)
       })
     })
   }
   fade(1-unfold,()=>{
     const z=go(16.4,16.94)
     brace(640,640+500*z,254,gold)
     txt('Aₘ',640,405,37,gold)
   })
   const theta=.5+.4*go(18.01,18.61)-.65*go(18.62,19.45),x=rowX(3,theta)
   fade(on(17.89,18.26,19.92,20.24),()=>{
     // Retain s = 0.75 while varying only theta.
     const a=rowX(3,0),b=rowX(3,1)
     // Each endpoint's coefficient is its distance from the opposite end.
     line([a,mid],[x,mid],rose,5)
     line([x,mid],[b,mid],teal,5)
     fade(go(19.12,19.5),()=>{
       const k=go(19.21,19.95)
       brace(a,mix(a,x,k),mid+25,rose,2)
       brace(x,mix(x,b,k),mid+25,teal,2)
       fade(k,()=>{
         txt(f(theta,2),(x+a)*.5,mid+54,26,rose)
         txt(f(1-theta,2),(x+b)*.5,mid+54,26,teal)
       })
     })
     halo([x,mid],gold)
     line([x,mid],[x,mid-33],gold,2,true)
     txt('θ = '+f(theta,2),x,mid-56,30,gold)
     txt('A = '+f(1-theta,2)+' A₀ + '+f(theta,2)+' A₁',640,566,34,ink)
   })
 })
}
const ground=473,DY=d=>ground-386*d
function spectrum(P){
 const {q,go,on,fade,line,txt,arrow,halo,curve,dot,brace,pair}=P
 const morph=go(21,21.66),flip=go(23,23.77),lift=go(23.43,24.22)
 const u=.89*go(21,21.96)-.75*go(22,22.95)+.58*go(23,23.88)
 const vals=eigen(family(example,u)),c=914
 const i0=mix(485,ground,morph)
 railTheta(P,i0)
 fade(on(21,21.34,23.91,24.29),()=>{
   const h=Xi(u)
   halo([h,i0],gold)
   txt('θ = '+f(u,2),640,548,35,ink)
   const L=v=>c+195*v,y=214
   const tip=[L(vals[1]),y],p=xy(tip,[L(-vals[1]),y],flip)
   const off=119*sin(PI*flip)
   p[1]-=off
   line([L(-3.65),y],[L(1.21),y],rail,2.5)
   line([c,y-66],[c,y+55],dim,2.5)
   txt('0',c,y+91,30,ink)
   fade(1-go(22.82,23.33),()=>{
     halo([L(vals[0]),y],purple,8)
     txt('λ₁ ≈ '+f(vals[0]),350,136,35,purple)
     txt('λ₂ ≈ '+f(vals[1]),797,136,35,wine)
     fade(go(22.03,22.8),()=>arrow([L(vals[0])+22,y],[tip[0]-21,y],wine,3.6))
   })
   fade(1-lift,()=>{
     line(tip,p,gold,3,true);halo(p,wine,8)
     line([h,i0],p,dim+'9F',1.8,true)
   })
   fade(go(23.15,23.53),()=>{
     txt('d = −max Re λ = '+f(-vals[1],5),500,359,37,teal)
     const z=xy(p,[h,DY(-vals[1])],lift)
     halo(z,teal)
     line([h,i0],z,teal,3)
   })
 })
 if(q<23.77)return
 const move=go(26.19,27.02),span=.027**move
 // Centre the camera at the dense minimizer, while preserving linear
 // theta and d coordinates. Clip the mathematical domain before drawing.
 const minD=example.dense,t0=example.minTheta
 const frac=mix(t0,.59,move),a=max(0,t0-frac*span),b=a+span
 const vertical=386*(5250**move)
 const ylo=mix(DY(minD),421,move)
 const X=t=>140+1000*(t-a)/span,Y=d=>ylo-vertical*(d-minD)
 const loc=t=>[X(t),Y(decay(example,t))]
 const dense=go(26,26.62)
 fade(go(23.78,24.19),()=>{
   txt('θ',1187,ground,32,ink)
   if(move>.12){
     for(const v of [a,b])txt(f(v,5),X(v),511,29,dim)
   }else for(const v of [0,.5,1])txt(f(v,1),Xi(v),511,27,dim)
   fade(1-go(25.99,26.37),()=>{
     line([140,ground],[140,96],rail,2)
     for(const d of [.25,.5,.75])txt(f(d,2),95,DY(d),25,dim)
     txt('d',140,65,32,ink)
   })
   const reveal=go(24,24.93)
   for(const [i,t] of seed.entries()){
     if(t<a||t>b)continue
     const target=loc(t)
     if(target[1]<61||target[1]>ground)continue
     const k=smooth(1.4*reveal,i/65,1+i/65),start=[Xi(t),ground]
     if(k<1)line(start,xy(start,target,k),gold+'69',2.2)
     dot(xy(start,target,k),gold,7.7)
   }
   fade(on(24,24.37,24.93,25.17),()=>txt('25      seed = 90905',511,126,32,gold))
   fade(dense,()=>{
     // The analytic two-by-two profile is a visual guide, never the proof.
     let data=[]
     for(let i=0;i<=576;i++){
       const p=loc(mix(a,b,i/576))
       if(p[1]>=65&&p[1]<=ground)data.push(p)
     }
     P.path(data,purple,4.3)
     for(let i=0;i<data.length;i+=max(1,floor(7*(1-move))))dot(data[i],purple,1.9,null)
   })
   const e=loc(example.where),r=loc(t0)
   fade(go(25,25.72),()=>{
     const t=go(25,25.9)
     line([140,Y(example.low)],[mix(1140,e[0],t),e[1]],gold,2,true)
     halo(e,gold)
     fade(1-go(26,26.29),()=>{
       txt('min₂₅ d ≈ '+f(example.low,8),533,172,38,gold)
       txt('θ ≈ '+f(example.where,5),420,271,32,ink)
       line([325,307],e,gold,2,true)
     })
   })
   fade(dense,()=>halo(r,purple,7))
   fade(go(26.91,27.28),()=>{
     const t=go(27,27.8)
     line(e,[e[0],207],gold,2.2,true)
     txt(f(example.low,8),e[0],174,32,gold)
     txt('25',e[0],123,33,gold)
     line(r,[r[0],mix(r[1],221,t)],purple,2.4,true)
     fade(t,()=>{
       txt(f(example.dense,8),r[0],174,32,purple)
       txt('20,001',r[0],123,33,purple)
     })
     fade(go(28,28.44),()=>{
       const h=go(28.04,28.82)
       line(e,[mix(e[0],r[0],h),e[1]],gold,2,true)
       const x=r[0]+47
       line(r,[x,r[1]],purple,2,true)
       brace(e[0],r[0],526,dim)
       for(const y of [r[1],e[1]])line([x-7,y],[x+7,y],wine,2.7)
       line([x,r[1]],[x,mix(r[1],e[1],h)],wine,3.1)
       txt('Δd ≈ '+f(example.low-example.dense,8),640,569,33,wine)
     })
   })
 })
}


function axes(P,x,y,w,h=w){
 P.arrow([x-w,y],[x+w,y],rail,2.2)
 P.arrow([x,y+h],[x,y-h],rail,2.2)
 P.txt('x₁',x+w+30,y,29,ink)
 P.txt('x₂',x,y-h-22,29,ink)
}
function ray(P,M,origin,h,k,ang,col=gold,showUnit=false){
 const [x,y]=origin,v=unit(ang),b=contour(M,ang,k)
 const tip=[x+h*b[0],y-h*b[1]]
 const w=showUnit?[x+h*v[0],y-h*v[1]]:tip
 if(showUnit)P.line(w,tip,col,2,true)
 P.arrow(origin,w,col,3.2);P.dot(w,col,6)
 P.halo(tip,col,6)
 return w
}
const E0=quad(base,initial)
const energyAt=t=>quad(base,evolve(mat,t,initial))
const envelope=(t,k)=>E0*Math.exp(-2*k*t)
function energy(P){
 const {q,fade,on,go,txt,arrow,line,dot,curve,pair,halo}=P
 if(q<29.53)fade(1-go(29,29.52),()=>spectrum(P))
 const reveal=go(29,29.62),open=go(34.55,35.16)
 const x=mix(640,326,open),y=314,origin=[x,y]
 const M=blend(blend(I,diagonal.P,go(32,32.91)),base,go(33,33.93))
 const polar=go(31,31.93)
 const S=135-17*go(32,32.88)-38*go(33,33.91)
 const p0=Math.atan2(initial[1],initial[0]),k=quad(M,initial)
 const to=([a,b])=>[x+S*a,y-S*b]
 const t=1.8*go(35,35.96)+1.1*go(36,36.96)+1.1*go(37,37.97)
 const value=energyAt(t)
 fade(reveal,()=>{
   axes(P,x,y,245,226)
   const u=go(29.16,29.92),p=to(initial)
   fade(1-go(31.24,31.66),()=>{
     const a=[p[0],y],b=[x,p[1]]
     line(origin,xy(origin,a,u),teal,6);line(origin,xy(origin,b,u),rose,6)
     for(const [i,r] of [a,b].entries()){
       const h=go(29.87+i*.16,30.49+i*.15)
       const w=xy(r,p,h)
       line(r,w,i?rose:teal,2,true);dot(w,i?rose:teal,7)
     }
     fade(go(30.23,30.62),()=>txt('(0.72, 0.98)',914,129,32,ink))
     fade(go(30.45,30.83),()=>arrow(origin,p,gold,3.3))
     fade(on(30.22,30.61,30.97,31.26),()=>txt('?',725,277,45,wine))
   })
   if(q>=31){
     const level=mix(k,value,open)
     for(const a of [.26,.58,1]){
       const fn=v=>to(contour(M,v,a*level))
       const start=p0
       const h=a===1?polar:go(33.65+(1-a)*.41,34.6+.18*(1-a))
       if(h>0)curve(start,start+TAU*h,fn,a===1?teal:teal+'69',a===1?4.8:2.25,false,184)
     }
     fade(on(31,31.19,34.7,35.08),()=>{
       const ang=p0+TAU*(polar+go(33.93,34.96))
       ray(P,M,origin,S,k,ang)
       const phi=angle(M)
       fade(on(31.96,32.33,33.92,34.35),()=>{
         for(const a of [phi,phi+PI/2]){
           const b=contour(M,a,k)
           line(to(b),to(b.map(v=>-v)),dim,2,true)
         }
       })
     })
   }
   fade(on(31,31.38,34.59,34.88),()=>{
     txt('V = xᵀ P x',260,189,40,ink)
     matrix(P,238,313,M,'P',.84)
     fade(on(32.94,33.24,33.86,34.13),()=>txt('2 q x₁ x₂',1010,254,36,rose))
     fade(go(34.02,34.41),()=>{
       txt('x ≠ 0',1012,251,35,ink)
       txt('V > 0',1012,315,43,teal)
       txt('λₘᵢₙ(P) ≈ '+f(eigen(M)[0]),970,392,30,dim)
     })
   })
   const state=v=>to(evolve(mat,v,initial))
   fade(open,()=>{
     curve(0,t,state,wine,4.6)
     dot(state(0),gold,5);halo(state(t),wine,7.5)
     const X=t=>681+120*t,Y=v=>480-242*v
     const trajectory=v=>[X(v),Y(energyAt(v))]
     const p=trajectory(t),h=go(35,35.11)
     line(state(t),p,wine+'65',1.7,true)
     line([681,114],[681,480],rail,2.4);line([681,480],[1179,480],rail,2.4)
     txt('V',681,80,32,ink);txt('t',1203,480,32,ink)
     for(const j of [0,2,4])txt(j,X(j),509,26,dim)
     curve(0,t,trajectory,wine,5)
     halo(p,wine,8)
     fade(1-go(37.71,38.08),()=>txt('V(t) = '+f(value),926,558,32,wine))
     const rate=alpha*(.45+.55*go(38.02,38.95)),stop=4*go(36,36.97)
     const bound=v=>[X(v),Y(envelope(v,rate))]
     fade(go(36,36.23),()=>{
       P.path([...points(0,min(t,stop),96,trajectory),...points(min(t,stop),0,96,bound)],teal+'25',0)
       curve(0,stop,bound,teal,4.4)
       if(stop<4)halo(bound(stop),teal)
       txt('V(t) ≤ V(0) exp(−2αt)',937,126,31,teal)
       fade(go(36.74,37.17),()=>txt('V′ ≤ −2α V',994,223,32,teal))
       fade(go(37.83,38.13),()=>txt('α = '+f(rate,7),931,558,34,teal))
       const v=min(t,stop)
       if(v>0)line(trajectory(v),bound(v),gold,3)
     })
   })
 })
}
const center=[317,302],dialSize=75,reach=1,lo=638,hi=1137,zero=163
const graphAt=(u,v)=>[mix(lo,hi,u),zero-298*v]
const Pvalue=(L,a)=>quad(L,unit(a))
function dial(P,M,phi,emphasis=1){
 const [x,y]=center
 axes(P,x,y,238,222)
 for(const h of [.23,.56,1])ell(P,M,x,y,dialSize,h,h===1?teal:teal+'5E',h===1?4.4:2.3)
 P.fade(emphasis,()=>{
   P.curve(0,TAU,v=>[x+dialSize*cos(v),y-dialSize*sin(v)],rail,1.8,true)
   ray(P,M,center,dialSize,1,phi,gold,true)
 })
}
function formula(P,phi,u,show){
 const {fade,line,txt,halo}=P
 const a=Pvalue(R[0],phi),b=Pvalue(R[1],phi)
 const left=graphAt(0,a),right=graphAt(1,b),tip=xy(left,right,u)
 line(left,tip,teal,4.3);line(tip,right,rose,4.3)
 for(const [p,c] of [[left,teal],[right,rose]]){
   line([p[0],zero],p,c+'7F',2.2,true);P.dot(p,c,8.5)
 }
 line([tip[0],zero],tip,gold,2.8,true);halo(tip,gold,8)
 fade(show,()=>{
   txt(f(a),lo,488,29,teal);txt(f(b),hi,488,29,rose)
   txt('θ = '+f(u,2),891,489,32,ink)
   txt('xᵀ L(θ) x ≈ '+f(mix(a,b,u),5),896,557,36,wine)
 })
}
function proof(P){
 const {q,fade,on,go,txt,pair,line,path,halo,curve,dot,brace}=P
 if(q<39.5)fade(1-go(39,39.5),()=>energy(P))
 const L0=blend(...R,.25)
 const theta=.25*(1-go(42,42.78))+go(43,43.84)
 const L=blend(...R,theta)
 const alphaStar=example.dense
 const alphaTry=mix(alpha,alphaStar,go(47.1,47.97))
 const worst=residual(ends[0],base,alphaTry)
 const phi0=angle(L0),fixed=-1.03
 const angleNow=q<42?mix(TAU*go(39.92,40.95),phi0+TAU,go(41.03,41.92)):
   q<44?angle(L):q<47?mix(angle(R[1]),fixed,go(44,44.51))+TAU*go(46.01,46.94):
   mix(fixed,angle(worst),go(47,47.72))
 const replace=go(46.9,47.48),change=go(44,44.57)
 fade(go(39,39.5),()=>{
   dial(P,base,angleNow,go(39.29,39.82))
   fade(1-go(39.94,40.37),()=>{
     txt('V′ = xᵀ(AᵀP + PA)x',893,184,39,ink)
     fade(go(39.26,39.62),()=>txt('V′ + 2αV ≤ 0',893,271,42,wine))
     fade(go(39.45,39.94),()=>{
       txt('L = AᵀP + PA + 2αP',896,371,38,teal)
       P.brace(718,1087,407,teal)
     })
   })
   fade(go(39.91,40.39)*(1-replace),()=>{
     line([lo,zero],[hi,zero],ink,2.8)
     txt('0',603,zero,28,ink)
     fade(1-change,()=>{
       const w=a=>Pvalue(L,a)
       const map=u=>graphAt(u,w(TAU*u))
       const h=go(39.92,40.95)
       path([graphAt(0,0),...points(0,h,145,map),graphAt(h,0)],teal+'14',0)
       curve(0,h,map,teal,4.7)
       const a=q<40.96?angleNow:(angleNow%TAU+TAU)%TAU,p=map(a/TAU)
       halo(p,gold)
       line(p,[p[0],zero],gold,2,true)
       fade(1-go(40.86,41.31),()=>{
         txt('xᵀ L x ≤ 0',887,84,42,ink)
         txt('‖x‖ = 1',902,514,32,dim)
       })
       fade(go(40.91,41.26),()=>{
         txt('λₘₐₓ(L) = '+sci(eigen(L)[1]),898,76,37,teal)
         const x=mix(lo,hi,theta)
         line([lo,507],[hi,507],rail,2.4)
         dot([lo,507],teal,8);dot([hi,507],rose,8)
         halo([x,507],gold,7)
         txt('θ = '+f(theta,2),891,558,34,ink)
       })
     })
     fade(change,()=>{
       const u=1-.75*go(44.34,45.08)+.66*go(45.13,45.56)-.91*go(45.56,45.94)+go(46,46.98)
       fade(go(45.92,46.67),()=>{
         for(let j=0;j<48;j++){
           const a=j*PI/48
           line(graphAt(0,Pvalue(R[0],a)),graphAt(1,Pvalue(R[1],a)),teal+'31',1.6)
         }
       })
       txt('L(θ) = (1 − θ) L₀ + θ L₁',894,87,38,ink)
       formula(P,angleNow,u,go(44.27,44.71))
     })
   })
   fade(go(41.77,42.28)*(1-replace),()=>txt('α = '+f(alpha,9),320,557,33,teal))
   fade(replace,()=>{
     const l=R[0],a=eigen(l)[1],b=eigen(worst)[1]
     const y=v=>359-1.06e9*v
     const left=741,right=1053
     line([653,359],[1155,359],ink,2.5)
     txt('0',619,359,29,ink)
     for(const [x,t,c] of [[left,a,teal],[right,b,labelColor(b)]]){
       line([x,359],[x,y(t)],c,6)
       halo([x,y(t)],c)
       txt(sci(t),x,416,32,c)
     }
     txt('λₘₐₓ(L₀)',894,90,43,ink)
     txt('α = '+f(alphaTry,10),894,502,33,ink)
     fade(go(48.05,48.56),()=>pair('同一個 P 不通過','This P fails',898,557,427,rose))
     fade(go(48.07,48.93),()=>{
       const t=go(48.03,48.93)
       line([left,y(a)],[left,y(a)-80*t],teal,2,true)
       txt('≤ 0',left,244,39,teal)
       txt('> 0',right+71,231,39,rose)
     })
   })
 })
}


const candidate=(p,h)=>{const z=h*sqrt(p*(1-p));return [p,z,z,1-p]}
const ratio=m=>m[1]/sqrt(m[0]*m[3])
// One out of twelve points in each active dimension, in both grids.
// Refinement bounds are taken from the archived full-stress search.
function lattice(a,b,h,z){
 return seq(441,i=>{
   const u=(i%21)/20,v=floor(i/21)/20
   const M=candidate(mix(a,b,u),mix(h,z,v))
   return {u,v,value:min(limit(ends[0],M),limit(ends[1],M))}
 })
}
const coarse=lattice(.02,.98,-.96,.96),fine=lattice(.428,.436,.784,.8)
const colFor=i=>[purple,teal][i]
function search(P){
 const {q,fade,go,on,dot,txt,line,brace,halo,pair}=P
 if(q<49.39)fade(1-go(49,49.4),()=>proof(P))
 const shift=go(50,50.41)-go(50.44,50.96)
 const M=blend(base,diagonal.P,shift)
 const phi=.254+TAU*go(49.26,51.93)
 fade(go(49,49.38),()=>{
   dial(P,M,phi,1-go(51.18,51.74))
   fade(1-go(50.92,51.32),()=>{
     matrix(P,888,260,M,'P',1.18)
     txt('P =',635,260,36,ink)
     fade(go(49.17,49.54),()=>{
       const h=go(49.25,49.96),x=702
       line([x,418],[x+360*M[0]*h,418],blue,7)
       line([x+360,418],[x+360-360*M[3]*h,418],purple,7)
       txt('p + (1 − p) = 1',884,478,34,ink)
       fade(go(49.93,50.22),()=>txt('q = '+f(M[1],6),892,103,35,rose))
     })
   })
   const zoom=go(51.41,51.91)
   fade(on(50.98,51.24,51.98,52.37),()=>{
     const pt=(u,v)=>[681+413*u,418-312*v]
     for(const [i,table] of [coarse,fine].entries()){
       fade(i?zoom:1-zoom,()=>{
         for(const {u,v,value} of table){
           const k=stepSave(u,v,q)
           const p=pt(u,v)
           dot(p,value>0?teal:rail,1.96+1.7*k,null)
         }
         const p=i?(base[0]-.428)/.008:(.432-.02)/.96
         const h=i?(ratio(base)-.784)/.016:(.792+.96)/1.92
         halo(pt(p,h),gold,6)
         if(!i){
           const [x,y]=pt(p,h)
           line([x-15,y-13],[x+15,y-13],gold,2.5)
           line([x-15,y+13],[x+15,y+13],gold,2.5)
         }
       })
     }
     line(pt(0,0),pt(1,0),dim,2)
     line(pt(0,0),pt(0,1),dim,2)
     txt('p',1131,417,28,ink);txt('h',680,67,28,ink)
     txt('241 × 241',890,469,34,ink)
     txt('q = h √(p(1 − p))',890,523,31,ink)
     pair('抽點顯示','Subsample',334,550,383,dim,25)
   })
   fade(on(52.15,52.42,52.95,53.37),()=>{
     const t=go(52.08,52.92)
     const limits=ends.map(A=>limit(A,base))
     for(let i=0;i<2;i++){
       const y=181+140*i
       line([709,y],[709+1430*limits[i]*t,y],i?rose:teal,5.5)
       txt(i?'A₁':'A₀',651,y,31,i?rose:teal)
       txt(f(limits[i],10),895,y-47,36,ink)
     }
     fade(t,()=>txt('min = '+f(min(...limits),10),885,454,34,wine))
   })
   fade(go(53.03,53.42),()=>{
     txt('α = min − 10⁻¹⁰',892,130,38,ink)
     txt(f(alpha,10),892,194,37,teal)
     for(let j=0;j<2;j++)fade(go(53.17+j*.3,53.58+j*.3),()=>{
       txt('λₘₐₓ(L'+(j?'₁':'₀')+') = '+sci(eigen(R[j])[1]),898,321+92*j,32,teal)
     })
   })
 })
}
const stepSave=(u,v,q)=>1-clamp(abs(.61*u+.39*v-(q-51)*1.1)*5)
function race(P){
 const {q,go,on,fade,txt,line,brace,pair,halo,dot,curve}=P
 if(q<54.43)fade(1-go(54,54.4),()=>search(P))
 const progress=go(55,55.94)*4,idx=min(4,floor(progress+.07)),current=rows[idx]
 const px=i=>802+i*96,py=x=>482-887*x
 const h=go(54.06,54.52)
 fade(h,()=>{
   const active=go(55.86,56.34)
   const fullAngle=TAU*(go(54.04,55)+go(55,56)+go(56,57.02)+go(57.05,58.03)+go(58.08,59.9))
   fade(1-go(59.87,60.51),()=>{
     axes(P,317,302,238,222)
     for(const [j,m] of current.forms.entries()){
       const r=ell(P,m.P,317,302,75,1,colFor(j),j?4.2:3.7)
       const tip=r(fullAngle)
       line(center,tip,colFor(j),2.2,true);dot(tip,colFor(j),7)
     }
   })
   fade(1-go(57.96,58.35),()=>{
     for(const j of [0,1]){
       const y=62+j*71
       pair(...formShort[j],726,y,181,colFor(j),23)
       txt(f(current.forms[j].alpha,8),956,y,33,colFor(j))
     }
     for(const [i,row] of rows.entries()){
       const x=px(i)
       txt(f(i/4,2),x,516,23,dim)
       if(i>idx)continue
       const k=i?smooth(progress,i-.09,i+.09):1
       const ys=row.forms.map(m=>py(m.alpha))
       line([x,ys[0]],[x,mix(ys[0],ys[1],k)],gold,3)
       for(let j=0;j<2;j++){
         const p=[x,ys[j]]
         if(j===1&&i===0)dot(p,paper,6,colFor(1),3)
         else dot(p,colFor(j),j?8:10)
       }
       if(i===idx)P.tick(x,482,gold,10)
     }
     line([761,482],[1191,482],rail,2)
     txt('s',1212,482,31,ink)
     const ht=py(example.dense)
     fade(active,()=>{
       const u=go(56,56.86)
       line([782,ht],[mix(782,1195,u),ht],gold,2.8,true)
       txt('min₂₀₀₀₁ ≈ '+f(example.dense,8),1079,194,29,gold,291)
       fade(go(56.98,57.51),()=>{
         const h=go(57.1,57.93)
         const x=1111,r=py(diagonal.alpha)
         line([x,ht],[x,mix(ht,r,h)],wine,3)
         for(const y of [ht,r])line([x-10,y],[x+10,y],wine,2.5)
         txt('−'+f(100*(1-diagonal.alpha/example.dense),2)+'%',941,565,36,wine)
       })
     })
   })
   fade(on(58,58.41,59.1,59.46),()=>{
     const a=go(58,58.65)
     for(let i=0;i<6;i++){
       const x=727+i*68,k=smooth(7*a,i,i+2)
       const p=[x,184],r=[x+12,198],s=[x+34,162]
       line(p,xy(p,r,clamp(k*2)),teal,5.5)
       if(k>.5)line(r,xy(r,s,k*2-1),teal,5.5)
     }
     fade(a,()=>{
       txt('6 / 6',918,259,39,teal)
       txt('241 → 121',918,344,36,dim)
       txt('max |Δα| ≈ 0.00006764',915,420,33,ink)
     })
   })
   fade(on(59.24,59.55,59.97,60.25),()=>{
     txt('α ≈ '+f(alpha,8),900,225,38,teal)
     const k=go(59.32,59.87)
     line([752,302],[752+287*k,302],teal,5)
     halo([752+287*k,302],teal)
     fade(k,()=>txt('αₒₚₜ = ?',893,395,46,wine))
   })
   fade(go(60.11,60.47),()=>{
     const k=go(60.31,61.16)
     const u=go(61,61.81),floorY=315+130*u
     const extent=364+136*k
     line([640-extent,floorY],[640+extent,floorY],rail,2.6)
     for(const j of [0,1]){
       const dir=j?1:-1,x=640+dir*(364+60*k)
       fade(1-k,()=>{matrix(P,x,182,ends[j]);txt(j?'A₁':'A₀',x,78,33,j?rose:teal)})
       dot([640+dir*extent,floorY],j?rose:teal,9)
     }
     fade(1-k,()=>pair('只限這一對','This pair only',640,410,432,ink,29))
     fade(u,()=>{
       for(const x of seed){
         const a=Xi(x),b=floorY-342*decay(example,x)
         line([a,floorY],[a,b],gold+'6D',2,true)
         dot([a,b],gold,7)
       }
       curve(0,u,t=>[Xi(t),floorY-342*decay(example,t)],purple,3.7,false,400)
       const a=Xi(seed[15]),b=Xi(seed[16])
       brace(a,b,506,wine)
       txt('?',(a+b)/2,557,42,wine)
     })
   })
 })
}
const formShort=[['對角','Diagonal'],['完整','Full']]
function experiment(P,params){
 const {q,fade,go,txt,pair,line,halo,dot,curve}=P
 const z=measure(params),{s,stage,form,theta}=params
 const X=u=>139+597*u,Y=d=>408-319*d
 const x=X(theta),y=Y(z.d),col=z.verdict==='all'||z.verdict==='same'?teal:z.verdict==='fail'?wine:gold
 line([139,408],[736,408],rail,2.6)
 line([139,408],[139,101],rail,2.6)
 for(const j of [0,1]){
   txt(j,X(j),440,27,dim)
   P.tick(X(j),408,dim,7)
 }
 txt('θ',773,408,32,ink)
 txt('d',105,103,32,ink)
 if(!stage)for(const t of z.row.seed)dot([X(t),Y(decay(z.row,t))],gold,7.8)
 else{
   curve(0,1,t=>[X(t),Y(decay(z.row,t))],dim,4.8)
   line([139,Y(z.alpha)],[736,Y(z.alpha)],gold,3,true)
 }
 line([x,408],[x,y],teal,3);halo([x,y],teal)
 txt('θ = '+f(theta,2),232,56,33,ink)
 txt('d = '+f(z.d,8),525,56,33,teal)
 txt('s = '+f(s,2),1013,56,33,ink)
 if(!stage){
   pair('抽樣最小值','Sample minima',998,134,383,dim)
   txt('25',984,227,32,gold)
   txt(f(z.row.low,8),984,278,39,gold)
   txt('20,001',984,345,32,purple)
   txt(f(z.row.dense,8),984,396,39,purple)
 }else{
   ell(P,z.P,1001,227,44,1,form?teal:purple,4.6)
   pair(...formShort[form],1011,375,310,form?teal:purple)
   txt('α = '+f(z.alpha,10),1002,439,32,gold)
 }
 const a=257,b=1023
 line([a,491],[b,491],rail,3)
 if(z.verdict==='all')line([a,491],[b,491],teal,6)
 if(stage)for(const i of [0,1]){
   const x=i?b:a,unchecked=i===1&&stage===1,c=unchecked?dim:labelColor(z.values[i])
   dot([x,491],unchecked?paper:c,8.5,unchecked?rail:paper)
   txt('λₘₐₓ(L'+(i?'₁':'₀')+')',x,531,29,ink)
   txt(unchecked?'?':sci(z.values[i]),x,571,32,c)
 }
 pair(...verdicts[z.verdict],640,551,430,col,27)
}
const offset=[0,6,14,21,29,39,49]
export function draw(g,s){
 const q=offset[s.chapter]+s.cue+s.u,P=brush(g,s.lang,q)
 if(s.params)return experiment(P,s.params)
 if(q<6)first(P)
 else if(q<15)flow(P)
 else if(q<21)controls(P)
 else if(q<29)spectrum(P)
 else if(q<39)energy(P)
 else if(q<49)proof(P)
 else race(P)
}
