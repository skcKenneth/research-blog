import {run,titles,methods,names,tests,limits,at,film,elapsed,interpolate,pulse,
  cell,errorOrder,warningOrder,speedOrder,rho,pct,presets,study} from './data-model.mjs'

export const nativePalette=true
const {abs,floor,min,max,sin,cos,PI,sqrt,hypot}=Math, TAU=2*PI
const ink='#231F23',rose='#A12B4B',wine='#7A1E3A',teal='#00647A',gold='#875607',blue='#155C8A',
      purple='#514287',rail='#AB9B8C',dim='#5E5256',paper='#FBF6E9'
const clamp=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u,smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const add=([x,y],a,b)=>[x+a,y+b],xy=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const f=(v,n=3)=>(abs(v)<.5*10**-n?0:v).toFixed(n).replace('-','−')
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),points=(a,b,n,fn)=>seq(n+1,i=>fn(mix(a,b,i/n)))
const sci=v=>{if(abs(v)<1e-14)return '≈ 0'
 const [a,b]=v.toExponential(2).split('e')
 return a.replace('-','−')+' × 10'+String(Number(b)).split('').map(k=>k==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(k)]).join('')}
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
 return {g,lang,txt,pair,go,on,q,fade,path,line,curve,dot,halo,tail,arrow,brace,tick,post}
}


const c0=tests[0],ref=c0.methods[0],train=run.cases[5],cols=[teal,purple,wine,dim]
const letters='ABCD',th=.12,rings=[[6.2,1.7],[6.2,3.3]],cells=seq(864,cell)
const tones=[teal,purple].map(c=>seq(129,i=>c+Math.round(255*sqrt(i/128)).toString(16).padStart(2,'0')))
const tint=(v,m)=>tones[+(v<0)][Math.round(128*clamp(abs(v)/m))]
function label(P,t,x,y,w=285,c=ink,n=26){
 if(typeof t==='string'||t[0]===t[1])P.txt(typeof t==='string'?t:t[0],x,y,n,c,w,'center',false)
 else P.pair(...t,x,y,w,c,n)
}
function diamond(P,[x,y],r=9,c=ink){
 for(const [k,z] of [[r+3,paper],[r,c]])P.path([[x,y-k],[x+k,y],[x,y+k],[x-k,y]],z,0)
}
function ring(P,p,r,c=ink,w=3,h=1){
 if(h<=0)return
 P.curve(0,TAU*h,t=>add(p,r*cos(t),r*sin(t)),c,w,false,74)
}
const main=[240,60,800]
function map([x,y,w]){
 const u=w/8,h=5*u,dx=w/36,dy=h/24
 const pt=([a,b])=>[x+a*u,y+h-b*u]
 return {x,y,w,h,dx,dy,u,pt,centre:i=>pt(cells[i])}
}
// Isolines are a guide to the cell-centred field. In ambiguous squares
// decide which pair to connect from the bilinearly averaged centre.
function isolines(P,F,arr,level,c){
 const {dx,dy,x,y}=F,g=P.g
 g.beginPath()
 for(let j=0;j<23;j++)for(let i=0;i<35;i++){
   const k=i+36*j,a=arr[k],b=arr[k+1],c=arr[k+37],d=arr[k+36]
   if(min(a,b,c,d)>=level||max(a,b,c,d)<level)continue
   const X=x+(i+.5)*dx,Y=y+(23.5-j)*dy,pts=[]
   if((a>=level)!==(b>=level))pts.push([X+dx*(level-a)/(b-a),Y])
   if((b>=level)!==(c>=level))pts.push([X+dx,Y-dy*(level-b)/(c-b)])
   if((c>=level)!==(d>=level))pts.push([X+dx*(level-d)/(c-d),Y-dy])
   if((a>=level)!==(d>=level))pts.push([X,Y-dy*(level-a)/(d-a)])
   if(pts.length===4&&((a+b+c+d>=4*level)!==(a>=level)))pts.push(pts.shift())
   for(let k=0;k<pts.length;k+=2){g.moveTo(...pts[k]);g.lineTo(...pts[k+1])}
 }
 g.strokeStyle=c;g.lineWidth=1.9;g.stroke()
}
function field(P,F,arr,{scale=.9,grid=0,contours=0,flow=0,time=0}={}){
 const {g,line,fade,arrow}=P,{x,y,w,h,dx,dy}=F
 g.fillStyle=teal+'0B';g.fillRect(x,y,w,h)
 if(arr)for(let i=0;i<864;i++){
   if(!arr[i])continue
   g.fillStyle=tint(arr[i],scale)
   g.fillRect(x+i%36*dx,y+(23-floor(i/36))*dy,dx+.22,dy+.22)
 }
 fade(grid,()=>{
   for(let i=0;i<=36;i++)line([x+i*dx,y],[x+i*dx,y+h],ink+'2F',1)
   for(let i=0;i<=24;i++)line([x,y+i*dy],[x+w,y+i*dy],ink+'2F',1)
 })
 if(arr)fade(contours,()=>{for(const v of [.1,.28,.54,.8])isolines(P,F,arr,v*scale,paper+'A6')})
 fade(flow,()=>{
   for(let j=0;j<4;j++)for(let i=0;i<5;i++){
     const z=(time+.046*sin(j*7)+i*.2+1)%1
     const p=[x+z*(w-65)+6,y+(.085+j*.275)*h]
     fade(4*z*(1-z),()=>{arrow(p,add(p,48,0),paper,5);arrow(p,add(p,48,0),ink,2.5)})
   }
 })
}
function probes(P,F,on=0,focus=-1,weight=0,letters=true){
 for(let j=0;j<2;j++){
   if(focus!==-1&&j!==focus)continue
   const p=F.pt(rings[j]),r=F.u*.45
   P.fade(weight,()=>{
     for(let i=0;i<864;i++){
       const [x,y]=cells[i],d=((x-6.2)**2+(y-rings[j][1])**2)/(.45**2)
       if(d<12)P.dot(F.centre(i),paper,6*Math.exp(-d/4),null)
     }
     for(const k of [1.5,2,2.5])ring(P,p,k*r,paper+'77',1.7)
   })
   P.fade(on,()=>P.dot(p,gold+'6F',r,null))
   ring(P,p,r,paper,8);ring(P,p,r,on>.5?gold:ink,4)
   P.dot(p,on>.5?gold:ink,4)
   if(letters){
     const [x,y]=p
     P.dot([x+r+24,y],paper,18.5,null)
     P.txt(j?'B':'A',x+r+24,y,29,ink)
   }
 }
}
function samples(P,F,h=1){
 run.points.forEach((k,i)=>{
   const t=smooth(5*h,i,i+2)
   P.fade(t,()=>diamond(P,F.centre(k),6.6,ink))
 })
}
function moving(P,F,t,grid,flow,weight,focus=-1){
 const v=at(ref.traces[0],t)
 field(P,F,film(t),{grid,flow,time:(t-420)/193,contours:.93})
 diamond(P,F.pt(c0.xy),11,rose)
 probes(P,F,smooth(v,.118,.122),focus,weight)
 return v
}
// The same measured nominal state carries into the KC answer.
export function nominal(g,lang,t,focus=-1){
 moving(brush(g,lang,0),map(main),t,.3,.5,0,focus)
}
function first(P){
 const {q,fade,go,on,txt,halo,line,brace,pair}=P
 const t=478+72*go(0,1)+130*go(1,2)+112*go(2,3)-372*go(3,3.95)+255*go(4,5)+138*go(5,6)+97*go(6,7)+160*go(7,8)
 const F=map(main),origin=F.pt(c0.xy),v=moving(P,F,t,.24+.72*on(3,3.45,4.16,4.63),.36+.62*on(3.78,4.21,5,5.81),on(5.85,6.2,6.9,7.27))
 fade(1-go(.94,1.27),()=>{
   txt('?',1120,306,59,wine)
   for(const r of rings)ring(P,F.pt(r),46+21*go(0,.95),gold+'A5',2)
 })
 fade(on(.92,1.42,1.98,2.34),()=>{
   for(let i=0;i<2;i++){
     const p=F.pt(rings[i])
     line(origin,xy(origin,p,go(.98,1.75)),paper,3,[7,7])
   }
   txt('A = B',1136,274,37,teal)
   txt(f(v),1136,337,35,teal)
 })
 fade(on(1.96,2.24,2.88,3.19),()=>{
   for(let i=0;i<6;i++){
     const h=go(1.96+i*.072,2.61+i*.06),tip=[1124,136+i*66]
     const p=xy(F.pt(rings[i%2]),tip,h)
     line(F.pt(rings[i%2]),p,ink+'54',2,true);halo(p,gold,6)
   }
   txt('6 ?',1137,534,34,wine)
 })
 fade(on(2.99,3.34,3.97,4.29),()=>{
   brace(240,1040,565,teal)
   txt('8 m',1115,563,34,teal);txt('5 m',166,314,34,teal)
   const j=floor(go(3.1,3.92)*35)
   line([240+F.dx*(j+.5),60],[240+F.dx*(j+.5),560],paper,3)
   txt('36 × 24',1136,284,32,ink);txt('864',1136,343,37,wine)
 })
 fade(on(3.98,4.24,4.98,5.25),()=>{
   for(let i=0;i<3;i++){
     const h=(q-4+i/3+1)%1
     fade(sin(PI*h),()=>ring(P,add(origin,185*h,0),117*sqrt(h),paper,3))
   }
   txt('0.04 m/s',1142,255,34,ink);txt('0.03 m²/s',1142,333,31,teal)
 })
 fade(on(4.98,5.26,5.9,6.16),()=>{
   txt('−λc',1134,237,44,wine);txt('λ = 0.0025',1140,310,32,ink);txt('s⁻¹',1142,358,28,ink)
   for(let i=0;i<5;i++){
     const h=(q+i*.2)%1,p=F.pt([3.6+i*.42,2+.76*sin(i*11)])
     fade(sin(PI*h),()=>P.dot(p,paper,13*(1-h)+1,null))
   }
 })
 fade(on(5.94,6.31,6.92,7.25),()=>{
   txt('σ',1130,225,47,gold);txt('0.45 m',1130,281,33,gold)
   for(const r of rings){
     const p=F.pt(r)
     line(p,add(p,0,-45*go(6.1,6.87)),paper,4)
   }
 })
 fade(go(7.11,7.53),()=>pair('合成場','Synthetic',1131,303,176,dim,29))
}
const m2=[103,160,503]
function training(P){
 const {q,fade,go,on,line,txt,curve,brace,dot,halo,pair}=P
 const h=go(8.04,8.95)
 // The camera expands a small source rectangle. Its true 1:2 aspect
 // ratio is fixed and the source remains at its geometric centre.
 const zoom=go(8.19,9.53),v=mix(100,220,zoom),cx=mix(500,350,zoom),cy=310
 const pos=([x,y])=>[cx+(x-2.6)*v,cy-(y-2.5)*v]
 fade(1-go(8.1,8.98),()=>first(P))
 fade(go(8,8.24),()=>{
   const pts=run.train.map(pos),central=[cx,cy]
   const active=go(11.79,12.3)
   for(const [i,t] of [[0,2],[2,3],[3,1],[1,0]]){
     line(pts[i],xy(pts[i],pts[t],h),dim,2.3,[6,6])
     dot(pts[i],rail,7)
   }
   for(const [i,k] of [[0,3],[1,2]]){
     const t=go(9.86+.36*i,10.47+.36*i)
     line(pts[i],xy(pts[i],pts[k],t),i?purple:teal,3)
   }
   const axis=t=>637+.45*t,py=[205,459,332]
   for(let i=0;i<4;i++){
     const p=pts[i],z=go(8.82+.22*i,9.29+.22*i),col=i===0||i===3?teal:purple
     fade(z,()=>{
       const t=go(9.3+.22*i,10.29+.14*i)
       const [x,y]=xy(p,[axis(run.train[i][2]),py[+(i===1||i===2)]],t)
       halo(p,col,9)
       txt(letters[i],p[0]+(i<2?-37:37),p[1],35,col)
       fade(sin(PI*t),()=>{line(p,[x,y],col,2,true);dot([x,y],col,8)})
     })
   }
   dot(central,paper,17,rose,3)
   if(!active)txt('?',cx,cy,27,wine)
   fade(active,()=>diamond(P,central,12,wine))
   const time=1200*go(10.87,11.98)
   for(let i=0;i<3;i++){
     const t=[240,720,480][i],y=py[i],k=[teal,purple,wine][i],z=go(...[[9.91,10.55],[10.32,10.94],[11.98,12.95]][i])
     const fn=u=>[axis(u),y-60*pulse(u,t)]
     fade(z,()=>{
       line([637,y],[1177,y],rail,2)
       curve(0,1200*z,fn,k,4)
       if(z<1)halo(fn(1200*z),k)
       txt(['A, D','B, C','H'][i]+'    '+t/60+' min',716,y-94,31,k)
       fade(on(10.86,11.05,11.88,12.12),()=>halo(fn(time),k,7))
       fade(on(11,11.41,11.94,12.26),()=>{
         brace(axis(t),axis(t+360),y+19,k)
         txt('6 min',axis(t+180),y+47,27,k)
       })
     })
   }
   fade(active*(1-go(14.02,14.38)),()=>txt('H',cx+41,cy,32,wine))
   fade(on(11.93,12.51,13.92,14.32),()=>txt('(2.6, 2.5) m',350,554,32,wine))
   fade(on(12.95,13.39,14.51,14.95),()=>{
     const p=[647,542],z=go(13,13.92)
     P.arrow(p,[647+147*z,542],teal,4)
     txt('0.04 m/s',884,542,30,ink);txt('0.0025 s⁻¹',1088,542,30,ink)
   })
   fade(go(14.07,14.67),()=>{
     const r=go(14,14.92)
     ring(P,central,21+52*r,wine,2.6)
     txt('?',350,554,53,wine)
   })
 })
}

function compress(P){
 const {q,g,go,on,fade,dot,txt,line,brace,pair,halo}=P
 if(q<15.46)fade(1-go(15,15.46),()=>training(P))
 const F=map(m2)
 const pos=5*go(18.58,20.36),l=floor(pos)
 const time=30*go(21,21.98),k=min(29,floor(time))
 const projected=interpolate(run.projected[l],run.projected[min(5,l+1)],smooth(pos-l,0,1))
 const dynamic=interpolate(run.evolving[k],run.evolving[k+1],time-k)
 const raw=train.methods[0].maps[1]
 const r=go(20.88,21.19),base=interpolate(projected,dynamic,r)
 fade(on(15.08,15.55,21.98,22.44),()=>{
   const a=go(18.07,18.58)
   field(P,F,interpolate(raw,base,a),{grid:1-a*.87,contours:.89})
   diamond(P,F.pt(train.xy),10,rose)
   pair('訓練 A','Training A',211,93,222,teal)
   txt(f(420+time*12,0)+' s',528,93,34,ink)
   fade(1-go(18.04,18.43),()=>{
     const scan=go(15.65,16.87),index=min(863,floor(scan*864))
     const [x,y]=F.centre(index)
     const top=119,dy=5.16,end=top+72*dy
     const X=690,d=2.45
     const cols=floor(51*go(16.28,17.04)+153*go(17.04,17.91))
     // One in twelve cells and every third saved column are visible at this scale.
     for(let j=0;j<72;j++){
       for(let i=0;i<cols;i++){
         const v=run.matrix[204*j+i]
         if(v>.0004){g.fillStyle=tint(v,.9);g.fillRect(X+i*d,top+j*dy,d+.2,dy+.18)}
       }
       if(j<=72*scan){
         g.fillStyle=tint(raw[12*j],.9)
         g.fillRect(639,top+j*dy,18,dy+.2)
       }
     }
     for(let i=0;i<5;i++){
       const x=X+i*d*51
       line([x,top],[x,end],rail,1.8)
       if(i<4)txt(letters[i],x+25.5*d,end+26,26,dim)
     }
     if(cols>0&&cols<204)line([X+d*cols,top],[X+d*cols,end],wine,3)
     const u=go(15.06,15.91)
     fade(1-go(16.13,16.52),()=>{
       txt('Δt = 12 s',913,241,38,teal)
       for(let j=0;j<13;j++){
         const t=smooth(14*u,j,j+2)
         line([767+27*j,325],[767+27*j,325-53*t],teal,4)
       }
     })
     fade(go(15.6,15.98),()=>{
       const to=[648,top+(index+.5)/864*(end-top)]
       line([F.x,y],[F.x+F.w,y],paper,3)
       line([x,y],to,wine,2.4,true);halo([x,y],wine,6);dot(to,wine,5)
       txt('36 × 24 = 864',337,551,35,teal)
       fade(go(16.18,16.7),()=>txt('4 × 151 = 604',944,65,35,ink))
       fade(go(16.76,17.33),()=>pair('抽點顯示','Subsample',945,563,272,dim,23))
     })
   })
   fade(go(18.27,18.69),()=>{
     const u=go(18.17,19.01)
     const coeff=interpolate(run.weights[k],run.weights[k+1],time-k)
     for(let i=0;i<6;i++){
       const x=713+i*88,z=smooth(pos+1,i,i+1)
       const v=mix((i<1?u:z)*run.singular[i]/run.singular[0],.48+.05*coeff[i],r)
       const top=410-274*v
       const c=i%2?purple:teal
       line([x,410],[x,136],rail+'8D',2)
       line([x,410-274*.48*r],[x,top],c,9)
       dot([x,top],c,9)
       fade(1-r,()=>txt('σ'+'₁₂₃₄₅₆'[i],x,453,30,c))
       fade(r,()=>txt('a'+'₁₂₃₄₅₆'[i],x,453,30,c))
       if(r<1&&z<1&&z>0)line([x,top],F.pt(train.xy),dim+'97',1.8,true)
       fade(r,()=>txt(f(coeff[i],2),x,83,25,ink))
     }
     fade(1-r,()=>txt('r = '+(l+1),936,68,39,ink))
     fade(on(19.88,20.36,20.91,21.18),()=>{
       txt('Eᵣ / E  ≈  '+pct(run.energy[l]),932,530,38,teal)
       const k=go(20.09,20.94)
       line([710,573],[710+469*run.energy[l]*k,573],teal,4)
     })
     fade(r,()=>line([669,278.5],[1196,278.5],dim,2,true))
     txt('c ≈ U a',343,550,39,ink)
   })
 })
 fade(go(22.14,22.49),()=>{
   const z=go(24.18,24.66)
   const tilt=go(22.32,23.1)
   const h=go(23.49,23.96)
   // Only training A and the held-out centre are field snapshots. Cross-fade
   // them at fixed coordinates, without claiming a sweep of source locations.
   for(let j=0;j<2;j++){
     const x=103+j*562,fieldMap=map([x,160,503]),cx=x+251
     const Y=fieldMap.y
     fade(j?tilt:1,()=>{
       for(const n of [0,1])fade(n?z:1-z,()=>{
         const arr=run.sources[n?1+j:0],c=j?rose:teal
         if(j&&h<1)field(P,fieldMap,null,{grid:.8})
         fade(j?h:1,()=>field(P,fieldMap,arr,{scale:.08,contours:.96,grid:.8}))
         if(!j)diamond(P,fieldMap.pt(n?c0.xy:train.xy),10,rose)
         fade(j?h:1,()=>txt('max q ≈ '+f(Math.max(...arr))+' s⁻¹',cx,536,33,c))
       })
       txt(j?'POD-DEIM · 4':'POD · 864',cx,91,36,j?wine:teal)
       if(!j){
         fade(1-z,()=>txt('A',241,291,30,ink))
         fade(z,()=>txt('H',327,316,30,ink))
       }
       if(j){
         samples(P,fieldMap,go(22.9,23.59))
         const tip=fieldMap.pt(c0.xy)
         fade(go(24.46,24.92),()=>{
           for(const k of run.points)line(fieldMap.centre(k),tip,wine,2,true)
           ring(P,tip,24+16*go(24.4,24.98),wine,3)
         })
       }else{
         const where=x+503*go(22.21,22.99)
         fade(1-go(22.98,23.24),()=>line([where,Y],[where,Y+fieldMap.h],teal,3))
       }
     })
   }
 })
}
const checkWords=[['全場','Field'],['積分','Integral'],['時長','Duration']]
const frame=(x,y,w,h,top=.4,lo=0,hi=1800)=>({
 x,y,w,h,top,lo,hi,X:t=>x+w*(t-lo)/(hi-lo),Y:v=>y-h*v/top
})
function baseAxis(P,H,ratio=1){
 const {x,y,w,h,top,lo,hi,X,Y}=H
 P.line([x,y-h],[x,y],rail,2.4)
 P.line([x,y],[x+w,y],rail,2.4)
 for(const t of [lo,(lo+hi)/2,hi])P.txt(t+(t===hi?' s':''),X(t),y+29,26,dim)
 P.fade(ratio,()=>{
   P.line([x,Y(th)],[x+w,Y(th)],gold,2.6,[7,7])
   P.txt('0.12',x-47,Y(th),27,gold)
 })
}
function trace(P,H,row,col,t=H.hi,dashed=false,fill=0,shine=true){
 const {X,Y,lo,hi}=H,end=max(lo,min(hi,t))
 const pts=[]
 for(let j=Math.ceil(lo/2);j<=floor(end/2);j++)pts.push([X(j*2),Y(row[j])])
 const tip=[X(end),Y(at(row,end))]
 pts.push(tip)
 P.fade(fill,()=>P.path([[X(lo),Y(0)],...pts,[tip[0],Y(0)]],col+'40',0))
 P.path(pts,col,4.4,dashed?[11,7]:false)
 if(shine)P.halo(tip,col,7)
 return tip
}
function ticks(P,H,row,t,c,dy){
 let n=0
 for(let j=0;j<=floor(min(1800,t)/2);j++)if(row[j]>=th){
   if(2*j>=H.lo&&2*j<=H.hi)P.line([H.X(j*2),H.Y(th)+dy],[H.X(j*2+2),H.Y(th)+dy],c,6)
   n++
 }
 return 2*n
}
function gates(P){
 const {q,go,on,fade,line,txt,dot,pair,halo}=P
 if(q<25.39)fade(1-go(25,25.4),()=>compress(P))
 const t=458+516*go(25,28.93)
 fade(go(25.05,25.42),()=>{
   fade(1-go(28.89,29.42),()=>{
     const F=map(m2)
     moving(P,F,t,.25+.6*go(27.74,28.47),.53,0)
     fade(1-go(28.98,29.31),()=>{
       txt('Δt = 2 s',232,94,35,teal)
       txt('1800 s',483,94,34,ink)
     })
   })
   fade(1-go(27.88,28.28),()=>{
     for(let i=0;i<2;i++){
       const y=155+126*i
       const h=go(25.09+i,25.94+i)
       fade(h*3,()=>{
         txt((2-i)+' s',718,y,34,i?purple:teal)
         line([779,y],[1179,y],rail,2)
         for(let k=0;k<=16;k+=2-i)if(k<=16*h){
           const x=779+k*25
           P.tick(x,y,i?purple:teal,16)
         }
         halo([779+400*h,y],i?purple:teal,6)
       })
     }
     fade(go(26.44,26.87),()=>txt(pct(run.refinement)+'  <  3%',978,383,41,teal))
     fade(go(27.04,27.42),()=>{
       for(let j=0;j<5;j++){
         const z=go(27+j*.13,27.37+j*.13)
         line([806+83*j,464],[806+83*j,464-34*z],teal,3)
         dot([806+83*j,464-34*z],teal,7)
       }
       txt('min c = 0',972,525,39,teal)
     })
   })
   fade(go(29,29.4),()=>{
     const H=frame(145,455,473,309),u=go(29,29.92),row=ref.traces[0],clock=440+650*go(30,30.96)
     baseAxis(P,H,go(29.9,30.28))
     trace(P,H,row,teal,1800*u,false,1-go(29.97,30.5),u<1)
     fade(1-go(29.96,30.29),()=>txt('∫ c dt ≈ '+f(elapsed(row,1800*u)[1],1),386,79,36,teal))
     fade(go(30,30.31),()=>{
       const n=ticks(P,H,row,clock,teal,-10)
       txt('c ≥ 0.12      '+n+' s',389,79,35,teal)
       if(clock<1090)halo([H.X(clock),H.Y(at(row,clock))],gold,7)
     })
   })
   const z=go(31,31.98)
   for(let j=0;j<3;j++){
     const y=170+j*131,x=862,a=go(28+j,28.89+j)
     const end=mix([1049,1168,1106][j],1031,z)
     fade(a*2,()=>{
       label(P,checkWords[j],756,y,166,ink,25)
       line([x,y],[1181,y],rail,2)
       line([x,y],[mix(x,end,a),y],teal,5)
       P.tick(end,y,gold,17)
       halo([mix(x,end,a),y],teal,6)
       fade(1-z,()=>txt(['5%','8%','40 s'][j],end,y-40,31,gold))
     })
   }
   fade(z,()=>{
     line([1031,119],[1031,479],gold,2.6,true)
     txt('1',1031,82,36,gold)
     pair('誤差 ÷ 上限','Error / limit',900,548,361,dim)
     for(let j=0;j<2;j++){
       const u=go(32.02+.37*j,32.58+.37*j)
       fade(u,()=>txt(j?'POD-DEIM':'POD',906,235+131*j,31,j?wine:purple))
     }
   })
 })
}

function ratio(P,m,x,y,w,k=1,span=8){
 const {txt,line,dot,fade}=P
 const errs=c0.methods[m].errors
 const a=x+124,d=w/span,c=cols[m]
 label(P,methods[m],x+39,y-78,141,c,26)
 line([a+d,y-44],[a+d,y+189],gold,2.6,true)
 txt('1',a+d,y-67,29,gold)
 for(let j=0;j<3;j++){
   const Y=y+76*j,s=errs[j]/limits[j],u=smooth(k*1.4,j*.2,1+j*.2)
   label(P,checkWords[j],x+49,Y,117,ink,23)
   line([a,Y],[a+w,Y],rail,2)
   line([a,Y],[a+d*s*u,Y],c,6)
   dot([a+d*s*u,Y],c,7)
   fade(u,()=>txt(f(s,2)+'×',a+w+73,Y,28,s>1?wine:teal))
 }
}
function clocks(P){
 const {q,go,on,fade,line,txt,pair,halo,dot}=P
 if(q<33.53)fade(1-go(33,33.52),()=>gates(P))
 const open=go(33.05,33.53),condense=go(37.77,38.41)
 const moving=go(33,33.7)
 const H=frame(mix(145,155,moving),mix(455,446,moving),mix(473,950,moving)-399*condense,280,.394,0,1800)
 const {X,Y}=H
 const t=416+157*go(33,33.97)+422*go(34,35)+805*go(35,35.88)
 const lines=c0.methods.map(m=>m.traces[0])
 fade(open*(1-go(42.94,43.39)),()=>{
   baseAxis(P,H)
   const area=on(37,37.46,38.16,38.83)+on(40.91,41.39,41.85,42.21)
   const top=trace(P,H,lines[0],teal,t,false,area,t<1800)
   fade(1-go(35.95,36.27),()=>{
     const s=ticks(P,H,lines[0],t,teal,-13)
     line([top[0],Y(0)],top,teal,2,true)
     txt('A    '+s+' s',492,75,41,teal)
     fade(on(33.61,33.96,34.88,35.32),()=>txt('+ 2 s',747,76,34,gold))
     fade(go(35.07,35.7),()=>{
       txt('B    '+s+' s',816,75,41,teal)
       line([X(556),Y(.12)+14],[X(mix(556,966,go(35.01,35.91))),Y(.12)+14],teal,6)
     })
   })
   fade(go(35.95,36.32),()=>{
     txt('A    410 s',257,75,37,teal)
     ticks(P,H,lines[0],1800,teal,-11)
   })
   for(let j=1;j<4;j++){
     const from=[0,36,39,42][j],next=[0,39,42,43.5][j],col=cols[j]
     const reveal=go(from,from+(j===3?.68:.95)),r=368+1432*reveal
     fade(on(from,from+.22,next-.25,next+.06),()=>{
       const a=trace(P,H,lines[j],col,r,true,0,r<1800)
       const duration=ticks(P,H,lines[j],r,col,12)
       txt(methods[j][1]+'    '+duration+' s',561,75,34,col,341)
       if(r<1800)line(a,[X(r),Y(0)],col,2,true)
       fade(area,()=>{
         // Fill the instantaneous difference separately from the integral
         // test, which uses the two complete signed integrals.
         const u=go(from+.91,from+1.98)
         const upper=points(0,1800*u,280,t=>[X(t),Y(at(lines[j],t))])
         const lower=points(1800*u,0,280,t=>[X(t),Y(at(lines[0],t))])
         P.path([...upper,...lower],col+'45',0)
         txt(f(ref.areas[0],2)+'   →   '+f(c0.methods[j].areas[0],2),407,547,35,col)
       })
       fade(1-area,()=>{
         const delta=duration-410
         fade(go(from+.62,from+.92),()=>txt((delta<0?'−':'+')+abs(delta)+' s',411,544,37,abs(delta)>40?wine:teal))
       })
       if(j===2)fade(on(39.97,40.33,40.85,41.08),()=>{
         // Separate the 14 missed samples on the rising side from the
         // 16 on the falling side. Each contributes exactly two seconds.
         for(const [i,[start,end]] of [[556,584],[934,966]].entries()){
           const cut=go(40.03+i*.32,40.51+i*.31),from=X(start),to=X(end)
           const y=Y(th)
           line([from,y],[mix(from,to,cut),y],gold,8)
           const a=[(from+to)/2,y],b=[i?602:231,220]
           line(a,xy(a,b,cut),gold,2,true)
           fade(cut,()=>txt((end-start)+' s',b[0],186,31,gold))
         }
         fade(go(40.43,40.95),()=>txt('60 s − 40 s = 20 s',981,536,32,wine))
       })
       let prog=go(from+(j===1?1.87:.31),from+(j===1?2.94:j===2?1.23:.98))
       fade(prog*2,()=>{
         ratio(P,j,767,208,215,prog,j===3?24:8)
         fade(go(from+(j===1?2.22:j===2?1.88:.64),from+(j===1?2.82:j===2?2.65:.96)),()=>{
           const [e,d]=c0.methods[j].errors
           txt(pct(e)+'   /   '+pct(d),985,460,31,ink)
           pair('全場與積分','Field and integral',992,536,347,dim,24)
         })
       })
     })
   }
 })
 fade(go(43.19,43.56),()=>{
   ratio(P,1,100,201,263,go(43.14,43.78));ratio(P,2,680,201,263,go(43.22,43.98))
   fade(go(43.42,43.9),()=>pair('兩者均未通過對照','Both fail the control',640,515,668,wine,35))
 })
}
function comparison(P,p,scan=null,focus=0){
 const {line,txt,halo,pair,fade}=P
 const {c,ref,model,z,t,reference,prediction,duration,errors}=study(p)
 const m=p.method,inkM=cols[m],H=frame(561,366,576,236,.54)
 const lower=map([81,367,334]),upper=map([81,88,334])
 // One common colour scale for the two snapshots, including the
 // small negative predictions. Geometry is in concentration units,
 // with the same square-root opacity mapping used inside the maps.
 const axis=455
 for(let j=0;j<100;j++){
   const v=.9-(j+.5)/100
   P.g.fillStyle=tint(v,.9)
   P.g.fillRect(axis-8,133+3.6*j,16,3.66)
 }
 line([axis-12,457],[axis+12,457],dim,2)
 txt('0.9',axis,104,23,teal)
 txt('0',axis+28,457,22,dim)
 txt('−0.1',axis,518,23,purple)
 for(const [i,F] of [upper,lower].entries()){
   const cur=i?model:ref
   field(P,F,cur.maps[p.frame],{contours:.82,grid:.18})
   const src=F.pt(i&&m===3?run.train[letters.indexOf(c.lookup.at(-1).toUpperCase())]:c.xy)
   diamond(P,src,7.6,rose)
   probes(P,F,Number(at(cur.traces[z],t)>=th),z,0,false)
   if(i&&m===2){
     samples(P,F)
     fade(focus,()=>{
       for(const k of run.points){
         const a=F.centre(k)
         line(a,xy(a,src,focus),wine,2,true)
       }
       ring(P,src,16+7*focus,wine,3)
     })
   }
   label(P,methods[i?m:0],i?227:209,F.y-32,242,i?inkM:teal,24)
   txt(t+' s',377,F.y-32,26,dim)
 }
 label(P,titles[p.case],655,70,239,ink,29)
 txt(z?'B':'A',829,70,38,gold)
 txt('u = '+String(c.u)+' m/s',1041,70,30,dim)
 if(scan===null)baseAxis(P,H)
 const pos=scan??t
 for(const [i,row] of [reference,prediction].entries()){
   const col=i?inkM:teal
   trace(P,H,row,col,1800,!!i,0,false)
   if(scan!==null){
     line([H.X(pos),H.y],[H.X(pos),H.Y(at(row,pos))],col,2,true)
   }
   const point=[H.X(pos),H.Y(at(row,pos))]
   if(i)diamond(P,point,8,col)
   else halo(point,col,7)
 }
 line([H.X(pos),H.y-H.h],[H.X(pos),H.y+3],dim+'AD',2,true)
 txt(duration[0]+' s',639,453,35,teal)
 txt(duration[1]+' s',846,453,35,inkM)
 const dx=duration[1]-duration[0]
 txt('Δ = '+(dx>0?'+':'')+f(dx,0)+' s',1077,453,33,ink)
 fade(1-focus,()=>{
   pair('全場誤差','Field error',628,541,257,dim,25)
   txt(pct(errors[0]),844,541,34,inkM)
   if(p.case===3)txt('λ = 0.006 s⁻¹',1082,541,29,dim)
   else if(p.case===4)pair('不設上限','No gate',1082,541,229,dim,25)
   else txt('c ≥ 0.12',1082,541,30,gold)
 })
 fade(focus,()=>txt('max qᵢ ≈ '+sci(Math.max(...c.sampled))+' s⁻¹',874,542,35,wine))
}
function compare(P){
 const {q,fade,go,on}=P
 if(q<44.41)fade(1-go(44,44.42),()=>clocks(P))
 fade(on(44.09,44.49,52.02,52.46),()=>baseAxis(P,frame(561,366,576,236,.54)))
 const paths=[
   [0,2,44,45.05,406,1070],[1,2,45.05,46.11,913,1610],
   [2,2,46.11,49.08,415,1167],[3,2,49.08,50.16,421,1055],[4,1,50.16,52.24,960,1647]]
 // Move the trace cursor through actual samples. On case changes only
 // the outgoing and incoming measured states are used. Maps show the
 // explicitly labelled pulse midpoint, not the moving cursor time.
 for(const [i,m,a,b,t,s] of paths){
   const h=on(i?a-.099:a+.21,i?a+.086:a+.56,b-.097,b+.077)
   const scan=i===2?415+274*go(46,46.95)+97*go(47,47.9)+381*go(48,48.97):mix(t,s,go(a,b-.15))
   fade(h,()=>comparison(P,{...presets,case:i,method:m},scan,i===2?on(46.91,47.71,47.92,48.39):0))
 }
 // Keep the old pulse visible while the delay is measured on the same axis.
 fade(on(45.06,45.32,45.91,46.18),()=>{
   const H=frame(561,366,576,236,.54)
   const k=go(45.05,45.89)
   for(let m of [0,2])fade(.32,()=>trace(P,H,c0.methods[m].traces[1],cols[m],1800,m===2,0,false))
   P.arrow([H.X(556),182],[H.X(556+540*k),182],gold,3.5)
   P.txt('+ 540 s',H.X(826),145,30,gold)
 })
}

const runColors=[blue,gold,wine,purple,'#8C3E21']
function warning(P){
 const {q,fade,on,go,txt,pair,dot,curve,line,halo}=P
 if(q<52.28)fade(1-go(52,52.39),()=>compare(P))
 const h=go(52.09,53.14),zoom=go(54.84,55.46)
 const F=map([mix(81,235,h)-131*zoom,mix(88,63,h)+75*zoom,mix(334,780,h)-223*zoom])
 fade(on(52.04,52.39,56,56.47),()=>{
   field(P,F,tests[2].methods[0].maps[1],{grid:h,contours:.78})
   const source=F.pt(tests[2].xy)
   diamond(P,source,11,wine)
   fade(1-go(52.88,53.31),()=>{
     txt('?',1097,279,76,wine)
     pair('移源','Source',1070,125,201,wine,26)
   })
   const u=go(52.96,53.92)
   for(const [j,k] of run.monitors.entries()){
     const t=smooth(u*26,j,j+3),p=F.centre(k)
     fade(t,()=>{
       dot(p,wine,6.2)
       if(t<1)ring(P,p,22-13*t,wine,2)
     })
   }
   fade(go(53,53.43)*(1-zoom),()=>{
     txt(Math.min(24,floor(u*26))+' / 24',1128,429,34,wine)
     const y=F.pt([0,5/3])[1]
     fade(go(54.22,54.9),()=>{
       const z=go(54.24,54.96)
       line([F.x,y],[F.x+F.w*z,y],wine,2,true);txt('5/3 m',1128,y,32,wine)
     })
     samples(P,F,go(53.95,54.6))
     fade(go(54.04,54.53),()=>txt('4',1128,253,36,ink))
   })
   fade(zoom,()=>{
     samples(P,F)
     const p=F.centre(run.monitors[min(23,floor(go(55,56)*24))])
     halo(p,wine,7)
     line(p,[717,312],wine+'97',1.9,true)
     txt('RMS(r)',949,259,40,teal)
     line([774,307],[1121,307],ink,2.7)
     txt('RMS(q) + 10⁻¹⁴',949,356,35,ink)
     fade(go(55.49,55.95),()=>txt('≈ '+f(tests[2].score,5),945,461,42,wine))
   })
 })
}
const rankY=i=>156+i*78
function ranks(P){
 const {q,fade,on,go,txt,pair,line,curve,halo,dot}=P
 if(q<56.49)fade(1-go(56.03,56.48),()=>warning(P))
 const prog=go(56.38,57.38),show=go(57.11,57.66)
 fade(go(56.09,56.47),()=>{
   fade(1-go(59.96,60.58),()=>{
     pair('全場誤差','Field error',281,78,318,ink,26)
     pair('預警分數','Warning score',1011,78,319,ink,26)
     for(const [i,j] of errorOrder.entries()){
       const v=warningOrder.indexOf(j),a=rankY(i),b=rankY(mix(i,v,prog)),c=runColors[j]
       const h=go(56.16,56.75),pt=u=>[417+429*u,mix(a,b,u*u*(3-2*u))]
       curve(0,h,pt,c+'B2',i<2?5.6:3)
       dot(pt(0),c,8);dot(pt(h),c,8)
       label(P,titles[j],147,a,191,c,24)
       txt(pct(tests[j].methods[2].errors[0]),324,a,28,ink)
       const z=go(57.51,58.61)
       fade(show,()=>{
         label(P,titles[j],968,b,183,c,24)
         txt(f(tests[j].score,5),1151,b,27,ink)
         if(i<2)halo(pt(go(57.24+i*.28,57.8+i*.24)),c,8)
       })
       fade(on(57.97,58.37,59.33,59.78),()=>halo(pt(z),c,6))
     }
     fade(1-show,()=>pair('排序後才四捨五入','Rounded after ranking',639,550,620,dim))
     fade(show,()=>line([842,rankY(2.5)],[1200,rankY(2.5)],gold,3,[7,7]))
     fade(on(57.51,57.8,58.01,58.42),()=>txt('0 / 2',640,546,40,wine))
     fade(go(58.25,58.7),()=>{
       txt('ρ = −0.50   <   +0.60',640,546,38,wine)
       const t=go(58.75,59.81)
       line([420,580],[420+440*t,580],wine,3)
     })
   })
 })
}
function speed(P){
 const {q,go,on,fade,txt,pair,line,dot,halo,brace}=P
 if(q<60.57)ranks(P)
 const order=go(62.05,62.98),X=r=>316+81*r
 fade(on(60.06,60.51,64.02,64.58),()=>{
   for(const [i,j] of warningOrder.entries()){
     const a=speedOrder.indexOf(j),z=go(60.08,60.94)
     const y=rankY(mix(i,a,order)),c=runColors[j]
     const k=go(61+i*.087,61.63+i*.084),end=X(tests[j].speed*k)
     const p=[mix(846,316,z),y]
     const val=tests[j].speed
     line(p,[mix(846,end,z),y],c,5.5)
     dot([mix(846,end,z),y],c,8)
     fade(z*(1-on(62.04,62.33,62.73,63)),()=>{
       label(P,titles[j],169,y,228,c,26)
       fade(k,()=>txt(f(val,2)+'×',end+62,y,29,c))
     })
   }
   fade(on(60.69,61.12,62.14,62.57),()=>{
     txt('T(full) / T(POD-DEIM)',635,74,36,ink)
     pair('只計線上求解','Online solve only',630,553,608,dim)
   })
   fade(go(62.25,62.71),()=>{
     line([X(5),121],[X(5),510],gold,3,true);txt('5×',X(5),79,35,gold)
     const v=tests[speedOrder[2]].speed,z=go(63,63.93)
     const u=X(v)
     fade(go(63,63.38),()=>{
       brace(u,mix(u,X(5),z),263,wine,3.1)
       halo([u,rankY(2)],wine,8)
       pair('中位數','Median',421,552,237,wine)
       txt(f(v,2)+'×  <  5×',754,552,43,wine)
     })
   })
 })
}
function finish(P){
 const {q,fade,go,on,txt,pair}=P
 if(q<64.59)speed(P)
 fade(go(64.19,64.63),()=>{
   const t=479+181*go(64.12,65.91)
   moving(P,map(main),t,.3,.5,0)
   fade(on(64.18,64.52,65.49,65.9),()=>{
     txt('0.04 m/s',1139,225,32,teal)
     txt('−60 s',1139,370,42,wine)
     fade(go(65,65.44),()=>txt('?',1139,480,62,wine))
   })
 })
}
const offsets=[0,8,15,25,33,44,52,60]
export function draw(g,s){
 const q=offsets[s.chapter]+s.cue+s.u,P=brush(g,s.lang,q)
 if(s.params)return comparison(P,s.params)
 if(q<8)first(P)
 else if(q<15)training(P)
 else if(q<25)compress(P)
 else if(q<33)gates(P)
 else if(q<44)clocks(P)
 else if(q<52)compare(P)
 else if(q<56)warning(P)
 else if(q<60)ranks(P)
 else if(q<64)speed(P)
 else finish(P)
}

export const lab={
  title:['移源與計時','Move the source, compare the clocks'],chapter:5,
  intro:['比較同一脈衝時刻的場與兩個模型的完整曲線。先由名義對照切換到移動源頭，上圈還會達到 0.12 嗎？五個測試取自固定記錄。訓練 A 另行重算，只供比較。',
    'Compare the fields at the same pulse phase and the traces over the full run. Move the source from the control to the upper ring’s vicinity. Does the prediction still reach 0.12? Five recorded tests and a separate training A replay.'],
  controls:[
    {key:'case',label:['個案','Case'],value:0,options:titles.map(([_,en],i)=>[i,names[i],i===5?'Training A replay':['Nominal control','Later pulse','Moved source','Faster flow and removal','Combined'][i]])},
    {key:'method',label:['比較方法','Comparison'],value:2,options:[[1,'POD','POD'],[2,'POD-DEIM','POD-DEIM'],[3,'投影查表','Projected lookup']]},
    {key:'zone',label:['觀測圈','Ring'],value:1,options:[[0,'下圈 A','Lower A'],[1,'上圈 B','Upper B']]},
    {key:'frame',label:['場快照','Field snapshot'],value:1,options:[[0,'脈衝起點','Pulse start'],[1,'脈衝中點','Midpoint'],[2,'脈衝終點','Pulse end']]}
  ],
  readout(p){
    const {duration:[a,b],t,errors:e,areas:[v,w],z}=study(p)
    const [x,y]=methods[p.method],zone=z?'B':'A',n=p.case
    const zh=n===5?'訓練示範，不計入測試。':n===0?'名義對照。其後個案只供診斷。':'此例只供診斷，不能據此歸因。'
    const en=n===5?'In-sample replay, excluded from the tests.':n===0?'Nominal control. The other tests remain diagnostic.':'Diagnostic only. The nominal control already failed.'
    return ['快照 '+t+' 秒。圈 '+zone+' 達標時間為全階 '+a+' 秒、'+x+' '+b+' 秒。積分分別為 '+v.toFixed(2)+' 及 '+w.toFixed(2)+'。全場相對誤差 '+pct(e[0])+'。'+zh,
      'Snapshot at '+t+' s. Ring '+zone+' reaches 0.12 for '+a+' s on the full grid and '+b+' s with '+y+'. Integrals are '+v.toFixed(2)+' and '+w.toFixed(2)+'. Relative field error is '+pct(e[0])+'. '+en]
  }
}
