// A gold shoulder, a material ruler, and three very different counts.
import {clamp,lerp as mix,sequence as seq,growth,frames,last,thresholds,histories,events,atlas,ref,view,finalPoint,power,prominence,balance,spectrum,interp} from './data-model.mjs'
export const nativePalette=true
export const offsets=[0,12,22,31,44,52,62,67]
const {sin,cos,PI,exp,min,max,sqrt,hypot,round,floor}=Math,tau=PI*2
const paper='#FBF6E9',ink='#231F23',wine='#7A1E3A',gold='#875607',purple='#494A90',teal='#086C70',blue='#135E82',lineGrey='#A99D8D',ash='#64565C',pale='#DBCEBB'
const S=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const range=(q,a,b,c,d)=>S(q,a,b)*(1-S(q,c,d))
const slide=(q,...args)=>{
 for(let i=2;i<args.length;i+=2)if(q<args[i])return mix(args[i-1],args[i+1],S(q,args[i-2],args[i]))
 return args.at(-1)
}
const fmt=(n,k=3)=>n.toFixed(k).replace('-','−')
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const blend=(p,z,t)=>p.map((v,j)=>mix(v,z[j],t))
const pc=j=>['1%','2.5%','5%','10%'][j]
export const lab={
 chapter:6,title:['這個小峰算不算？','Does the little peak count?'],
 intro:['先保持最後快照，把突出度從 2.5% 改成 5%。金圈內的小峰還在嗎？再回看時間 88.5 附近。改用物質坐標，比較同一快照的峰數。','Start at the last snapshot. Raise prominence from 2.5% to 5%. What happens inside the gold ring? Then revisit t = 88.5 and switch coordinates. Does the count change?'],
 controls:[
  {key:'frame',label:['快照','Snapshot'],min:0,max:180,step:1,value:180},
  {key:'rule',label:['最低突出度','Minimum prominence'],value:1,options:thresholds.map((_,j)=>[j,pc(j),pc(j)])},
  {key:'relative',label:['橫坐標','Horizontal coordinate'],value:0,options:[[0,'物理位置 x','Physical x'],[1,'物質坐標 ξ','Material ξ']]}
 ],
 format(key,v){return key==='frame'?String(v+1)+' / 181  ·  t = '+fmt(frames[v].t,2):String(v)},
 readout({frame,rule,relative}){
   const z=view(frame,rule,relative)
   const lead='t = '+fmt(z.t,2)+'  ·  L = '+fmt(z.length)+'  ·  '
   return [lead+'最低突出度 '+fmt(z.cutoff,4)+'，共 '+z.count+' 峰。主導模態 '+z.mode+'。至此峰數改變 '+z.changes+' 次。',lead+'Minimum prominence '+fmt(z.cutoff,4)+'. Peaks '+z.count+'. Dominant mode '+z.mode+'. Count changes so far '+z.changes+'.']
 }
}
function pen(c,lang){
 c.lineCap='round';c.lineJoin='round'
 const fade=(a,f)=>{if(a<.002)return;const p=c.globalAlpha;c.globalAlpha=p*clamp(a);f();c.globalAlpha=p}
 const txt=(s,x,y,n=29,col=ink,w=1010)=>{
  c.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
  c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(String(s),x,y,w)
 }
 const pair=(zh,en,x,y,col=ink,n=28,w=800)=>{
  if(lang!=='en')txt(zh,x,y-(lang==='both'?16:0),n,col,w)
  if(lang!=='zh')txt(en,x,y+(lang==='both'?16:0),lang==='both'?n-2:n,col,w)
 }
 const path=(v,col,w=3,dash=[])=>{
  if(v.length<2)return
  c.beginPath();c.moveTo(...v[0])
  for(let i=1;i<v.length;i++)c.lineTo(...v[i])
  if(!w){c.closePath();c.fillStyle=col;c.fill();return}
  c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.setLineDash([])
 }
 const curve=(f,col,w=3,k=1,d=[],n=150)=>{if(k>.001)path(seq(n+1,i=>f(k*i/n)),col,w,d)}
 const line=(p,z,col=lineGrey,w=2,d=[])=>path([p,z],col,w,d)
 const dot=(p,col,r=7)=>{c.beginPath();c.arc(...p,r,0,tau);c.fillStyle=col;c.fill()}
 const ring=(p,r,col=gold,w=2.6)=>{c.beginPath();c.arc(...p,r,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 const pin=(p,col=gold,r=8,k=0)=>{
  if(k>0)fade(k*.14,()=>dot(p,col,r*2.8))
  dot(p,paper,r+2.2);dot(p,col,r)
  if(k>0)fade(k,()=>ring(p,r+7,col,2.7))
 }
 const arrow=(p,z,col=ink,w=3)=>{
  const r=hypot(z[0]-p[0],z[1]-p[1]);if(r<.001)return
  const x=(p[0]-z[0])*min(.42,14/r),y=(p[1]-z[1])*min(.42,14/r)
  line(p,add(z,.7*x,.7*y),col,w)
  path([z,add(z,x+.45*y,y-.45*x),add(z,x-.45*y,y+.45*x)],col,0)
 }
 const bracket=(x,y,h,col=gold,w=9)=>{
  line([x,y],[x,h],col,3)
  for(const u of [y,h])line([x-w,u],[x+w,u],col,3)
 }
 return {txt,pair,fade,path,curve,line,dot,ring,pin,arrow,bracket}
}
const L=118,W=1044,B=478,H=169
const world=(w=W,b=B,h=H,lo=0)=>[L,w,b,h,lo]
const map=(a,x,u)=>[a[0]+a[1]*x,a[2]-(u-a[4])*a[3]]
const P=(a,u,j)=>map(a,(j+.5)/u.length,u[j])
const linePts=(a,u)=>u.map((y,i)=>P(a,u,i))
export const focus=finalPoint
const detail=j=>[L+W*(j-39)/13,B-(last.u[j]-.83)*343]
export const landing=detail(focus)
function plot(g,a,u,col=wine,tint=.084,w=4){
 const p=linePts(a,u)
 g.fade(tint,()=>g.path([[p[0][0],a[2]],...p,[p.at(-1)[0],a[2]]],col,0))
 g.path(p,col,w)
}
function ruler(g,a,div=10,col=ash){
 const p=[a[0],a[2]],r=[a[0]+a[1],a[2]]
 g.line(p,r,col,2.2)
 for(let j=0;j<=div;j++){
   const x=mix(p[0],r[0],j/div)
   g.line([x,p[1]-3],[x,p[1]+(j%5===0?13:7)],col,j%5?1.6:2.4)
 }
}
function shoulder(g,h,zoom,show=1){
 const {line,dot,pin,fade,path,ring}=g
 const at=i=>{const p=P(world(),last.u,i),z=detail(i);return [mix(p[0],z[0],zoom),mix(p[1],z[1],S(zoom,.89,1))]}
 const z=at(focus),coords=seq(160,i=>at(i))
 const points=coords.filter(p=>p[0]>=L&&p[0]<=L+W)
 const sel=seq(160,i=>i).filter(i=>coords[i][0]>=L&&coords[i][0]<=L+W)
 // Let the visible window move continuously, clipping line segments in x.
 for(const j of [-1,1]){
   const i=j<0?sel[0]:sel.at(-1),x=j<0?L:L+W
   if(!coords[i+j])continue
   const p=at(i),r=at(i+j)
   points[j<0?'unshift':'push'](blend(p,r,(x-p[0])/(r[0]-p[0])))
 }
 fade(.08,()=>path([[L,B],...points,[L+W,B]],wine,0))
 path(points,wine,4.4)
 line([L,B],[L+W,B],ash,2.1)
 fade(zoom,()=>{for(const i of sel)dot(at(i),wine,4.7)})
 fade(show,()=>pin(z,gold,9,1))
 if(h>0)fade(4*h*(1-h),()=>ring(z,19+h*27,gold,2))
 return at
}
function cosine(g,n,base=310,height=98,w=W,k=1,col=purple,x=L){
 const p=t=>[x+w*t,base-height*cos(PI*n*t)]
 g.line([x,base],[x+w,base],lineGrey,1.8,[5,6])
 g.curve(p,col,4.5,k,[],210)
 return p
}
function first(g,q){
 const {txt,fade,pair,pin,line,ring,path,curve,dot}=g
 const zoom=1-S(q,.58,1.22)
 fade(1-S(q,2.18,2.91),()=>{
   const p=shoulder(g,S(q,.015,.78),zoom,1-S(q,2.08,2.54))
   const pts=last.peaks[1]
   for(let j=0;j<pts.length;j++){
     const a=S(q,1.22+.045*j,1.34+.045*j)
     fade(a,()=>{
       const z=p(pts[j]),c=pts[j]===focus?gold:teal
       if(pts[j]!==focus)pin(z,c,7)
       txt(j+1,z[0],z[1]-40,27,c)
     })
   }
   fade(S(q,1.38,1.79),()=>{
     cosine(g,13,548,29,W,S(q,1.36,1.98),purple)
     txt('13',84,547,29,purple)
   })
 })
 const h=S(q,2.09,3)
 fade(h,()=>{
   const f=cosine(g,5,310,97,W,S(q,2.11,2.9))
   pin(f(S(q,2.11,2.9)),gold,7)
   txt('n = 5',640,104,38,purple)
 })
}
// Two local reaction fields and their distinct diffusion multipliers.
const plane=(g,h=0)=>{
 const x0=L,x1=L+W
 for(const x of [x0,x1])g.line([x,153],[x,461],ash,2.7)
 g.line([L,498],[L+W,498],ash,2)
 g.txt('0',L,537,27,ash);g.txt('1',x1,537,27,ash)
}
function fields(g,q){
 const {txt,pair,fade,curve,line,path,pin,dot,arrow}=g
 const open=S(q,3,3.89),fold=S(q,6.80,7)
 fade(1-S(q,3,3.39),()=>txt('n = 5',640,104,38,purple))
 fade(open*(1-fold),()=>plane(g))
 for(let i=0;i<2;i++){
   const c=i?teal:purple,dir=i?1:-1
   const m=310+dir*81*open*(1-fold)
   const strength=97*(1-open)+fold*97
   const wave=x=>{
    const y=44*range(q,4.25,5.04,5.94,6.33)*exp(-(i?.02:.0008)*25*PI*PI*S(q,5,5.92))
    const t=7*S(q,6,6.99)
    const d=sqrt(.99)
    // A single homogeneous linear perturbation with δu(0)=1, δv(0)=−0.9.
    const z=range(q,5.95,6.19,6.65,7)*35*exp(-t*.1)*(i?(-.9*cos(t*d)-d*sin(t*d)):cos(t*d))
    return [mix(L,L+W,x),m-(strength+(i?-y:y))*cos(5*PI*x)-z]
   }
   fade(i?open*(1-fold):1,()=>{
     curve(wave,c,4)
     const f=slide(q,3,1,3.87,.18,4.98,.82,5.88,.52,6.89,.2)
     pin(wave(f),i?teal:gold,7)
   })
 }
 fade(range(q,3.26,3.84,4.59,4.87),()=>{
    txt('u′ = 0.1 − u + u²v',640,109,35,purple)
    txt('v′ = 0.9 − u²v',640,450,35,teal)
    const x=mix(L,L+W,slide(q,3,1,3.87,.18,4.98,.82))
    line([x,243],[x,373],gold,2,[5,6])
 })
 fade(range(q,4.88,5.16,5.78,5.95),()=>{
   txt('Dᵤ = 0.0008',640,107,34,purple)
   txt('Dᵥ = 0.020',640,443,34,teal)
 })
 fade(range(q,5.97,6.24,6.67,7),()=>{
   txt('(u, v) = (1, 0.9)',640,113,36,wine)
   txt('Re λ = −0.1',640,458,31,ink)
 })
}
function baseline(g,q){
 const {fade,txt,pair,curve,line,dot,pin,arrow,path}=g
 const s=S(q,8.96,10.26),at=slide(q,7,.2,7.94,0,8.89,1,9.76,.5)
 const height=mix(97,34,s)
 const p=q<=11.09 ? cosine(g,5,mix(310,127,s),height) : null
 fade(1-s,()=>{
   fade(S(q,7,7.28),()=>{for(const i of [0,1]){
     const pt=p(i)
     line(add(pt,-57,0),add(pt,57,0),gold,3.8)
     pin(pt,gold,7)
   }})
   for(let j=0;j<5;j++)fade(S(q,8+.14*j,8.26+.14*j),()=>{
     txt(j+1,L+W*(j+.5)/5,480,29,ink)
     line([L+W*j/5,192],[L+W*j/5,443],lineGrey,1.7,[5,6])
   })
   pin(p(at),gold,8)
 })
 fade(range(q,7.63,8.11,8.86,9.23),()=>txt('n = 5',640,111,36,purple))
 fade(range(q,9.03,9.28,9.52,9.84),()=>{
   txt('Jₙ = J − (nπ)² diag(Dᵤ, Dᵥ)',640,515,37,wine)
 })
 const X=j=>L+87*j,Y=v=>365-291*v
 fade(s,()=>{
   line([L-23,365],[L+W+23,365],ash,2.1)
   for(let j=0;j<=12;j++){
     const k=S(q,9.5+.045*j,9.91+.045*j)
     fade(k,()=>{
       const p=[X(j),Y(growth[j]*k)],c=j===5?gold:growth[j]>0?teal:purple
       line([p[0],365],p,c,j===5?7:4)
       pin(p,c,j===5?9:6,j===5?1:0)
       txt(j,X(j),557,26,c)
     })
   }
   fade(range(q,10.06,10.84,11.04,11.28),()=>{
     const p=[X(5),Y(growth[5])]
     line(add(p,0,-20),add(p,0,-45),gold,2.2)
     txt('0.315',X(5),191,29,gold)
     line([X(5),220],add(p,0,-22),gold,2)
     const width=117*S(q,10.18,11.02)
     for(const i of [-1,1])line(add(p,16*i,0),add(p,i*(16+width),0),gold,1.8,[4,5])
   })
 })
}

// Pull the physical coordinate off the material ruler. The gold point
// continues to represent the same quarter along the strip.
function stretch(g,q){
 const {txt,pair,pin,fade,line,arrow,dot,path,curve,bracket}=g
 const drop=S(q,11.09,12.05)
 if(q<12.05)fade(1-drop,()=>baseline(g,q))
 if(q>11.09&&q<12.05)cosine(g,5,mix(127,233,drop),mix(34,69,drop),mix(W,W/2,drop))
 fade(drop,()=>{
   const length=slide(q,12.02,1,13.14,2,13.84,2,14.18,1,14.96,2,16.91,1,17.67,2,17.94,2,18.30,1,18.97,2)
   const w=W*length/2
   const y=mix(127,233,drop),x=mix(L+W/4,L+w/4,drop)
   const rulerY=453
   const area=S(q,17.99,18.47)
   const amp=mix(34,69,drop)
   const wave=t=>[L+t*mix(W,w,drop),mix(y-amp*cos(5*PI*t),349-(160+51*cos(5*PI*t))/length,area)]
   fade(area*.16,()=>path([[L,349],...seq(161,j=>wave(j/160)),[L+w,349]],teal,0))
   if(q>=12.05)curve(wave,purple,4.7)
   for(const k of [0,1])line([wave(k)[0],95],[wave(k)[0],359],ash,2.4)
   fade(area,()=>line([L,349],[L+w,349],ash,2.2))
   pin(wave(.25),gold,8,1)
   for(let j=0;j<=20;j++){
     const pos=L+w*j/20
     line([pos,349],[pos,349+(j%5===0?13:6)],j===5?gold:ash,2)
   }
   fade(1-area,()=>line([L,349],[L+w,349],ash,1.9))
   txt('L = '+fmt(length,2),L+w*.5,62,31,wine)
   fade(range(q,12.25,12.68,13.82,14.13),()=>{
     const p=wave(.4)
     for(const t of [0,.4])line([wave(t)[0],110],add(wave(t),0,-13),lineGrey,1.6,[4,5])
     const λ=p[0]-L
     line([L,110],[p[0],110],teal,3.3)
     fade(range(q,12.88,13.16,13.75,13.95),()=>{
       const probe=S(q,12.94,13.82)
       const tip=[p[0]+λ*probe,110]
       line([p[0],110],tip,teal,3.3)
       pin(tip,teal,5)
       line(tip,add(wave(.4+.4*probe),0,-9),teal,1.8,[5,5])
       txt('λ',p[0]+.5*λ,140,29,teal)
     })
     txt('λ',L+w*.2,140,29,teal)
     txt('k = 5π / L',640,455,34,purple)
     txt('≈ '+fmt(5*PI/length,2),640,520,31,purple)
   })
   fade(range(q,14.02,14.39,16.21,16.69),()=>{
     line(wave(.25),[x,349],gold,2.5,[6,6])
     const b=S(q,14.56,15.54),r=L+W/4
     fade(b,()=>{
       line([L,rulerY],[L+W,rulerY],ink,2)
       for(let j=0;j<=20;j++){
         const pt=[L+W*j/20,rulerY]
         line(pt,add(pt,0,j%5===0?14:6),ash,2)
         if(j%5===0)line([L+w*j/20,360],pt,j===5?gold:lineGrey,2,[6,6])
       }
       pin([r,rulerY],gold,7,1)
       txt('ξ = x / L = ¼',r,534,32,gold)
     })
     txt('x = '+fmt(length/4,2),x+108,395,29,wine)
   })
   fade(range(q,16.06,16.44,16.84,17.16),()=>{
     txt('∂ / ∂x = (1 / L) ∂ / ∂ξ',640,470,36,wine)
   })
   fade(range(q,17,17.36,17.91,18.17),()=>{
     txt('D / L²',423,480,37,teal)
     line([524,480],[1000,480],pale,10)
     line([524,480],[524+476/length**2,480],teal,10)
     pin([524+476/length**2,480],teal,8,1)
     txt('× '+fmt(1/length**2,2),752,544,32,teal)
   })
   fade(range(q,18.11,18.48,19.1,19.38),()=>{
     txt('L × ⟨u⟩ = 1',640,458,35,teal)
     txt('⟨u⟩ = '+fmt(1/length,2),640,526,31,purple)
   })
   fade(S(q,19.34,19.68),()=>{
     txt('− (L′ / L) u',422,476,36,purple)
     txt('− (L′ / L) v',852,476,36,teal)
     for(const x of [.2,.4,.6,.8]){
       const p=wave(x),t=S(q,19.13+x*.18,19.89)
       arrow(add(p,0,13),[p[0],p[1]+13+(328-p[1])*t],teal,3)
     }
   })
 })
}
function diffusion(g,q){
 const {line,txt,pair,curve,fade,pin,path,dot}=g
 const rise=S(q,19.89,20.54),show=S(q,20,20.47)
 if(q<20.54)fade(1-rise,()=>stretch(g,min(q,19.89)))
 fade(rise,()=>{
   const base=282
   const mode=[5,13,21],col=[purple,wine,teal]
   const β=S(q,20.71,21.57),join=S(q,21.54,21.97)
   const factor=n=>1/(1+.03*.02*(PI*n/2)**2)
   const part=(t,j)=>cos(mode[j]*PI*t)*mix(1,factor(mode[j]),β)
   for(let i=0;i<3;i++){
     const y=base+(i-1)*111-8
     fade(1-join,()=>{
       line([L,y],[L+W,y],lineGrey,1.4,[5,5])
       curve(t=>[L+W*t,y-44*part(t,i)],col[i],3.4)
       txt(mode[i],69,y,26,col[i])
     })
   }
   fade(1-S(q,21.24,21.56),()=>{
     const xs=[264,640,1016],u=3*S(q,19.99,21.09)
     for(let i=0;i<3;i++){
       const k=clamp(u-i)
       const p=[xs[i],535]
       line(add(p,-106,0),add(p,106,0),pale,5)
       line(add(p,-106,0),add(p,212*k-106,0),i===1?teal:wine,5)
       pin(add(p,212*k-106,0),i===1?teal:wine,5,k>0?1:0)
       if(i===1)pair('擴散','Diffusion',p[0],475,teal,25)
       else txt('½',p[0],484,32,wine)
     }
   })
   fade(range(q,20.78,21.08,21.35,21.63),()=>txt('1 / (1 + Δt Dᵥ (nπ / L)²)',640,60,32,teal))
   // Do not identify an illustrative three-mode sum with the true field.
   fade(join,()=>curve(t=>[L+t*W,base-53*(part(t,0)+part(t,1)+part(t,2))],purple,4.2))
 })
}
function crest(g,q){
 const {line,txt,fade,dot,pin,pair,bracket,curve}=g
 const intro=S(q,21.84,22.38)
 if(q<22.38)fade(1-intro,()=>diffusion(g,min(q,21.97)))
 fade(intro,()=>{
   const zoom=slide(q,21.84,0,22.79,1,26.47,1,27.15,0)
   const at=shoulder(g,0,zoom,1-S(q,26.7,27.15))
   const peak=at(focus),valley=at(44)
   const show=range(q,22.56,23.13,26.37,26.76)
   fade(show,()=>{
     const level=mix(detail(49)[1]-22,detail(44)[1],S(q,22.87,23.92))
     fade(.08,()=>g.path([[L,level],[L+W,level],[L+W,B],[L,B]],blue,0))
     line([L,level],[L+W,level],blue,2.8,[7,6])
     fade(S(q,23.82,24.22),()=>{
       pin(valley,blue,7)
       const top=mix(valley[1],peak[1],S(q,23.88,24.91))
       bracket(peak[0]-56,top,valley[1],gold)
       fade(S(q,24.9,25.24),()=>{
          const edge=valley[1]-343*view(180).cutoff*S(q,25.02,25.91)
          bracket(peak[0]+81,edge,valley[1],wine,8)
          line([peak[0]-34,edge],[peak[0]+67,edge],wine,2,[3,5])
       })
       line(add(peak,-56,0),add(peak,-20,0),gold,2,[4,4])
       txt('p ≈ '+fmt(prominence,3),247,peak[1]-62,30,gold)
     })
     fade(range(q,23.88,24.32,24.84,25.03),()=>pair('突出度','Prominence',284,112,gold,27))
     fade(range(q,25.05,25.38,25.85,26.21),()=>{
       txt('max(0.025 Δu, 0.0005)',385,110,32,wine)
       txt('≈ '+fmt(view(180).cutoff,4),385,167,29,wine)
     })
     fade(S(q,25.91,26.19),()=>{
       const y=540
       line([peak[0],y],[at(46)[0],y],teal,2.6)
       for(let i=42;i<=46;i++)fade(S(q,25.82+.082*(i-42),26.09+.082*(i-42)),()=>dot([at(i)[0],y],teal,i===42||i===46?7:4))
       txt('4',at(44)[0],576,25,teal)
     })
   })
 })
}
function spectrumScene(g,q){
 const {line,txt,pair,fade,path,curve,pin,dot}=g
 const h=S(q,27.15,27.82),chart=world(W,mix(B,305,h),mix(H,104,h))
 const xn=n=>L+W*(n-1)/24
 const zero=566
 const n=round(slide(q,27.23,1,28.56,13,29.2,13))
 const weight=power[n]
 const m=last.u.reduce((a,b)=>a+b)/160
 plot(g,chart,last.u)
 fade(h,()=>{
    const amp=spectrum(last.u,n),Z=t=>map(chart,t,m+amp*cos(n*PI*t))
    curve(Z,purple,3.4)
    line(map(chart,0,m),map(chart,1,m),ash,1.7,[5,6])
    line([L,zero],[L+W,zero],ash,2)
    for(let j=1;j<=25;j++){
      const y=power[j]*332
      const col=n===j?gold:teal
      const a=clamp((q-27.49)*15-j+.4)
      const p=[xn(j),zero-y*a]
      line([xn(j),zero],p,col,n===j?7:4)
      dot(p,col,n===j?7:4)
    }
    fade(S(q,27.73,27.98),()=>txt('n = '+n,xn(n),326,28,purple))
    line([xn(n),343],[xn(n),zero-332*weight-18],gold,2,[5,6])
    fade(range(q,27.94,28.44,28.99,29.23),()=>txt('pₙ = cₙ² / Σ cⱼ²',883,405,33,teal))
    fade(S(q,29.04,29.39),()=>txt('58.0%',768,375,30,gold))
    fade(S(q,29,29.34),()=>{
      // Cumulative power bar uses the same cosine coefficients as the stems.
      let sum=0
      const show=slide(q,29.04,0,29.6,.28,30,.744,30.93,1)
      const X=t=>L+405*t
      line([X(0),501],[X(1),501],pale,14)
      for(let i=1;i<=power.length;i++){
        const next=i===power.length?1:sum+power[i]
        if(power[i]>.002&&sum<show)line([X(sum),501],[X(min(next,show)),501],i===13?gold:i%2?purple:teal,12)
        sum=next
      }
      pin([X(show),501],wine,5)
    })
    fade(S(q,29.92,30.38),()=>{
      txt('H = −Σ pₙ ln pₙ / ln N',332,395,29,purple)
      txt('≈ '+fmt(last.entropy),332,451,30,purple)
    })
 })
}

// The true story and the lab share position, modes and peak masks.
const indexed=(a,u,j)=>P(a,u,j)
const bounds=(z,h=B)=>world(z.relative?W:W*z.length/last.length,h,H)
function markPeaks(g,z,frame,w=1,focusOn=false){
 const {pin,fade,dot,ring}=g
 const u=z.u
 for(const j of z.peaks){
   const p=indexed(frame,u,j)
   const k=j===focus&&focusOn
   fade(w,()=>pin(p,k?gold:teal,k?8:6.1,k?1:0))
 }
 if(focusOn&&!z.peaks.includes(focus)){
   const p=indexed(frame,u,focus)
   fade(w,()=>{ring(p,15,gold,2.5)})
 }
}
function growthStrip(g,q){
 const {txt,pair,curve,path,dot,pin,line,bracket,fade,ring}=g
 const k=slide(q,31.4,0,31.91,10,32.88,39,34.12,147,34.86,180,35.85,180,36.21,15,36.93,59,37.99,94,38.78,121,39.97,143,40.76,156,41.39,177,42.02,180)
 const z=view(k),d=bounds(z,460)
 d[3]=149
 const schedule=range(q,31.61,32.33,35.62,36.02)
 const counts=range(q,36.02,36.33,42.82,43.11)
 const f=S(q,31,31.40)
 // Run the strip backwards through the stored states into its first
 // snapshot. Keep the spectral legend off while the tape rewinds.
 if(q<31.4){
   const e=S(q,31,31.10)
   fade(1-e,()=>spectrumScene(g,30.999))
   const z=view(180*(1-f))
   const a=world(W*z.length/last.length,mix(305,460,f),mix(104,149,f))
   fade(e*(1-S(q,31.31,31.4)),()=>{plot(g,a,z.u);pin(P(a,z.u,focus),gold,7,1)})
 }

 fade(S(q,31.31,31.4),()=>{
   const r=[L+d[1],460]
   ruler(g,d)
   const W0=W/last.length
   const bline=[L+W0*exp(.01*z.t),512]
   const comparison=S(q,33.07,34.17)
   const v=1-S(q,42.89,43.47)
   fade(v,()=>{
     line([r[0],111],r,wine,2)
     pin(r,wine,7)
   })
   plot(g,d,z.u)
   fade(1-schedule,()=>markPeaks(g,z,d,1,k>169))
   fade(1-S(q,42.95,43.3),()=>{
     txt('t = '+fmt(z.record.t,2),241,54,27,ash)
     txt('L ≈ '+fmt(z.record.length),1012,54,29,wine)
   })
   fade(schedule,()=>{
     const r0=[r[0],512]
     line([L,512],r0,pale,2)
     line([L,512],bline,teal,4)
     pin(bline,teal,7,1)
     fade(comparison,()=>{
       line(bline,r0,wine,4)
       line(r,r0,wine,2.5,[4,6]);pin(r0,wine,7)
     })
     fade(range(q,31.91,32.49,33.25,33.52),()=>{
       txt('L = exp(0.01 t) (1 + 0.45 s)',875,142,32,wine)
       txt('s = 1 / (1 + exp((45 − t) / 8))',875,202,29,ash)
     })
     fade(S(q,33.92,34.37),()=>{
       txt('exp(0.01 t) ≈ '+fmt(exp(.01*z.t)),min(bline[0]-30,779),570,28,teal)
     })
     fade(S(q,34.86,35.21),()=>txt('L(0) ≈ 1.002',306,570,27,ash))
     fade(range(q,34.29,34.73,35.64,35.91),()=>{
       const x=mix(bline[0],r[0],S(q,34.55,35.71))
       line([bline[0],486],[x,486],wine,2.8)
       pin([x,486],gold,5.6,1)
       line([x,494],[x,510],wine,1.9,[2,4])
     })
   })
   fade(counts,()=>{
     const X=i=>L+i*W/180,Y=n=>580-9*n
     line([L,580],[L+W,580],lineGrey,2.1)
     const a=histories[1]
     const p=[]
     for(let i=0;i<=z.record.index;i++){
       if(i&&a[i]!==a[i-1])p.push([X(i),Y(a[i-1])])
       p.push([X(i),Y(a[i])])
     }
     path(p,purple,3.3)
     for(const j of events[1])if(j<=k)dot([X(j),Y(a[j])],a[j]<a[j-1]?wine:gold,4.9)
     pin([X(k),Y(z.count)],purple,6,1)
     // Trace the actual count changes, preserving the one decrease.
     for(const [i,j] of events[1].entries()){
       const b=41.1+.099*i
       fade(range(q,b,b+.12,b+.28,b+.44),()=>{
         const p=[X(j),Y(a[j])],c=a[j]<a[j-1]?wine:gold
         ring(p,9+7*S(q,b,b+.42),c,2.2)
       })
     }
     if(z.record.index===180){
       for(const [i,j] of z.peaks.entries()){
         const b=42.06+.065*i
         fade(range(q,b,b+.14,b+.25,b+.42),()=>{
           const p=P(d,z.u,j)
           ring(p,11+9*S(q,b,b+.42),j===focus?gold:teal,2.6)
         })
       }
     }
     txt('t',1202,573,25,ash)
     pair('峰數  '+z.count,z.count+' peaks',508,59,teal,25,216)
     fade(S(q,38,38.41),()=>pair('變化  '+z.changes,z.changes+' changes',739,59,purple,25,216))
   })
   // A count-preserving replacement is a thought experiment, visually
   // distinct from the actual counter on the stepped curve.
   fade(range(q,39.81,40.24,40.75,40.89),()=>{
     const alpha=S(q,40.21,40.76)
     const x=1154,y=255
     curve(t=>[x-70+t*140,y-69*((1-alpha)*exp(-100*(t-.22)**2)+alpha*exp(-100*(t-.78)**2))],purple,3.6)
     pair('示意','Sketch',x,321,ash,23)
   })
   fade(S(q,43.14,43.45),()=>{
     cosine(g,13,548,34,W,S(q,43,43.8))
     txt('13',75,548,28,purple)
     txt('58.0%',640,55,32,purple)
   })
 })
}
// Discrete atlas. The pulse is absent, each cell has its own seed.
const feet=(i,j)=>[181+147*i+46*j,553-68*j]
const rod=(r,q)=>add(feet(r.i,r.r),0,-12*mix(r.count,r.change,S(q,50.76,51.87)))
function survey(g,q){
 const {fade,txt,line,pair,dot,pin,ring,curve,path}=g
 const rise=S(q,44,44.82)
 if(q<44.82){
   fade(1-S(q,44,44.48),()=>growthStrip(g,43.98))
   // Unfold the last ruler into the two-dimensional parameter lattice.
   for(let j=0;j<6;j++){
     const u=S(q,44+.025*j,44.63+.03*j)
     const a=blend([L,460],feet(0,j),u),b=blend([L+W,460],feet(5,j),u)
     fade(4*u*(1-u),()=>{line(a,b,teal,2.1);pin(b,teal,5)})
   }
 }
 const floorRow=range(q,46.95,47.31,49.78,50.21)
 const pairRow=S(q,49.87,50.38)
 const A=atlas[18],B=atlas[24],K=atlas[21],J=atlas[22]
 fade(rise,()=>{
   for(let r=0;r<6;r++)line(feet(0,r),feet(5,r),lineGrey,1.5)
   for(let j=0;j<6;j++)line(feet(j,0),feet(j,5),lineGrey,1.5)
   fade(range(q,44.54,44.93,46.71,47.1),()=>{
     pair('36 次運行','36 runs',193,122,wine,28)
     txt('t = 70',193,194,30,ink)
   })
   const j=S(q,46.01,46.61)
   fade(range(q,45.8,46.14,46.81,47.04),()=>{
     const x=feet(0,0)
     g.arrow(x,blend(x,feet(5,0),j),purple,4)
     g.arrow(x,blend(x,feet(0,5),S(q,46.49,46.95)),teal,4)
     txt('b',251,280,27,teal)
     txt('g',976,552,28,purple)
   })
   for(const r of [...atlas].reverse()){
     const a=feet(r.i,r.r)
     const chosen=pairRow?(r===K||r===J):floorRow&&r.r===0
     const alpha=(r.r!==0?1-.76*floorRow:1)*(r===K||r===J?1:1-.84*pairRow)
     const k=S(q,44.1+r.r*.08+r.i*.045,45.06+r.r*.08+r.i*.045)
     const p=blend(a,rod(r,q),k)
     const c=r===J&&pairRow?gold:chosen?wine:purple
     fade(alpha,()=>{
       line(a,p,c,chosen?5.7:3)
       dot(a,c,3.5);pin(p,c,chosen?7:5)
       if(r.r===0)fade(floorRow,()=>txt(r.count,p[0],p[1]-34,27,c))
     })
   }
   fade(floorRow,()=>{
     txt('b = 0.72',213,292,29,wine)
     const x=L+63+147*slide(q,47.01,0,47.9,3,48.87,4)
     fade(1-S(q,48.88,49.14),()=>pin([x,553],gold,6,1))
     fade(1-S(q,49.68,49.93),()=>{
       for(let j=0;j<6;j++)txt(fmt(.004*j,3),feet(j,0)[0],585,23,purple)
     })
     for(const [i,r] of [A,B].entries())fade(S(q,47.82+.43*i,48.19+.43*i),()=>{
       const p=rod(r,q)
       ring(p,10+8*S(q,47.87+i*.43,48.45+i*.43),gold,3)
       fade(S(q,48.97,49.41),()=>{
         const x=467+i*367,y=62
         line(add(p,0,-58),blend(add(p,0,-58),[x,y+35],S(q,48.88+i*.14,49.78+i*.14)),lineGrey,2,[6,7])
         txt('seed '+r.seed,x,y,28,wine)
       })
     })
   })
   fade(pairRow,()=>{
     for(const [i,r] of [K,J].entries()){
       const p=rod(r,q),x=i?1009:461,y=109,c=i?gold:wine
       ring(p,16,c,3)
       line([x,y+44],add(p,i?18:-18,-13),c,2.1)
       const h=S(q,50.80,51.03)
       fade(1-S(q,50.6,50.76),()=>pair('6 峰','6 peaks',x,y,c,29))
       fade(h,()=>pair(r.change+' 次變化',r.change+' changes',x,y,c,29))
     }
     fade(S(q,49.95,50.28),()=>txt('g = 0.012',710,563,30,ink))
   })
 })
}

// Keep each grid on its own cell centres until its interpolated
// difference from the finest grid has been made visible.
function refine(g,q){
 const {fade,line,pin,pair,txt,curve,ring,dot,path,arrow}=g
 const enter=S(q,52,52.56),merge=S(q,55.31,56.16)
 if(q<52.56){
   fade(1-S(q,52,52.48),()=>survey(g,51.999))
   // Parallel rows of trials become three rulers at joint resolutions.
   for(let j=0;j<3;j++){
     const u=S(q,52,52.49+.03*j)
     const a=blend(feet(0,4-2*j),[254,222+157*j],u)
     const b=blend(feet(5,4-2*j),[1155,222+157*j],u)
     fade(4*u*(1-u),()=>{line(a,b,teal,2.1);pin(b,teal,5)})
   }
 }
 const col=[purple,teal,wine]
 const shift=S(q,57.81,58.35)
 fade(enter*(1-shift),()=>{
   const x=254,w=901
   fade((1-merge)*S(q,53.42,53.78),()=>txt('t = 45',640,52,29,ink))
   const t=slide(q,53,0,55.40,.34,56.63,.72,57.97,.98)
   for(const [j,r] of ref.entries()){
     const c=col[j],y=mix(222+157*j,272,merge),a=[x,w,y,mix(54,85,merge),0]
     const v=S(q,52.06+.06*j,52.56+.06*j)
     fade(v,()=>{
       ruler(g,a,20)
       const u=r.u.map(v0=>mix(1,v0,S(q,52.28+.12*j,53.27+.18*j)))
       plot(g,a,u,c,mix(.08,.039,merge),4.8-1.12*j)
       fade(1-S(q,55.3,55.57),()=>{
         txt(r.n,139,y-78,32,c)
         fade(S(q,53.83+.19*j,54.32+.19*j),()=>txt('Δt = '+r.h,139,y-32,25,c))
         fade(range(q,53.33,53.64,54.47,54.95),()=>{
          for(let k=0;k<r.n;k++)dot(P(a,u,k),c,2.3)
         })
       })
       const at=x+t*w
       fade(range(q,53.19,53.51,55.02,55.31),()=>{
          const i=round(t*(r.n-1))
          pin(P(a,u,i),gold,6,1)
       })
       fade(range(q,54.85,55.25,55.52,56.08),()=>{
         for(const k of r.peaks)pin(P(a,u,k),c,6.5)
       })
       fade(S(q,55.92,56.32),()=>{
         const p=[at,y-interp(u,t)*a[3]]
         pin(p,c,4.7)
         if(j>1)return
         const b=[x,w,435,850,0]
         line([x,435],[x+w,435],ash,2)
         plot(g,b,r.delta,c,.044,3.4)
         const z=[at,435-interp(r.delta,t)*850]
         line(add(p,0,12),z,lineGrey,1.8,[5,6])
         pin(z,c,6)
         txt('N = '+r.n,141,387+j*97,25,c)
         fade(S(q,56.91+.26*j,57.25+.26*j),()=>txt(fmt(100*r.error,2)+'%',141,426+j*97,29,c))
       })
     })
   }
   fade(merge,()=>txt('‖u − u₂₅₆‖₂ / ‖u₂₅₆‖₂',680,565,32,ink))
   fade(S(q,56,56.41),()=>txt('10 × Δu',141,327,25,ash))
 })
 fade(shift,()=>{
   const y=S(q,58.23,58.88)
   const z=S(q,58.78,59.42)
   const rise=S(q,58.94,59.61)

   fade(1-z,()=>{
     txt('0.1 − u',327,176,37,purple)
     txt('0.9',950,176,37,teal)
     const a=blend([529,176],[640,246],y),b=blend([756,176],[640,246],y)
     fade(1-S(y,.3,.63),()=>{
       txt('+ u²v',...a,34,purple)
       txt('− u²v',...b,34,teal)
     })
     fade(range(y,.23,.49,.72,1),()=>ring([640,246],19+39*y,gold,3.3))
     fade(range(y,.17,.47,.82,1),()=>{
       pin(a,purple,6);pin(b,teal,6)
     })
     line([327,217],[481,319],purple,2.6)
     line([950,217],[799,319],teal,2.6)
     txt('1 − u',640,319,36,wine)
   })
   const xx=t=>L+W*t/45
   const yy=m=>449-(m-1.9)*216
   fade(rise,()=>{
     txt('M = L ⟨u + v⟩',337,88,35,wine)
     txt('M′ = L (1 − ⟨u⟩)',909,88,35,teal)
     line([L,456],[L+W,456],lineGrey,2)
     line([L,156],[L,456],lineGrey,2)
     const draw=45*S(q,59.11,60.82)
     const j=min(floor(draw),44)
     const at=([t,m])=>[xx(t),yy(m)]
     const pt=blend(at(balance[j]),at(balance[j+1]),draw-j)
     const route=[...balance.slice(0,j+1).map(at),pt]
     path(route,wine,4.5)
     fade(.088,()=>path([[L,456],...route,[pt[0],456]],wine,0))
     pin(pt,gold,8,1)
     txt('M',79,169,28,wine)
     txt('0',L,485,25,ash)
     txt('45',L+W,485,25,ash)
     fade(S(q,60,60.44)*(1-S(q,61.71,61.94)),()=>{
       txt('max |R| ≈ 0.00129',332,552,30,purple)
       txt('min(u, v) > 0   (t = 45)',956,552,30,teal)
     })
     fade(S(q,60.74,61.24),()=>{
       txt('t = 45',1044,176,32,wine)
       txt('N = 192',218,200,28,wine)
       const i=round(42*S(q,60.86,61.82))+1
       const a=at(balance[i-1]),b=at(balance[i+1])
       const v=b[1]-a[1]
       line(add(a,-20,-20*v/(b[0]-a[0])),add(b,20,20*v/(b[0]-a[0])),teal,4)
       pin(at(balance[i]),teal,7,1)
     })
   })
 })
}

// A single plotting function serves film and experiment. The gold circle
// stays at sample 42 when that maximum ceases to pass the chosen rule.
export const finalPose=P(world(),last.u,focus)
function experiment(g,z,q=null){
 const {fade,txt,pair,dot,pin,ring,line,curve,path,bracket}=g
 const labOnly=q===null
 const d=bounds(z),u=z.u
 if(labOnly&&z.record.range<.62){
   // Tiny early perturbations need a labelled vertical zoom.
   const lo=min(...u),hi=max(...u)
   d[3]=277/(hi-lo);d[4]=lo-34/d[3]
   for(const s of [lo,hi]){
     const [x,y]=map(d,0,s)
     line([x-7,y],[x+d[1],y],lineGrey,1.65,[5,7])
     txt(fmt(s),77,y,22,purple,72)
   }
   txt("u",79,305,27,purple)
 }
 const retained=z.peaks.includes(focus)
 const goldPt=P(d,u,focus),end=z.record.index===180
 const u0=labOnly?1:1-S(q,68.88,69.16)
 const read=labOnly?1:range(q,65.93,66.19,67.87,68.28)
 plot(g,d,u)
 ruler(g,d)
 markPeaks(g,z,d,1,end)
 fade(u0,()=>{
   const u=read*(1-(labOnly?0:S(q,66.91,67.23)))
   fade(u,()=>{
     txt('t = '+fmt(z.record.t,2),245,61,28,ash)
     txt((z.relative?'ξ':'x')+' ∈ [0, '+(z.relative?'1':fmt(z.length))+']',983,61,28,ash)
   })
   pair(z.count+' 峰',z.count+' peaks',633,55,teal,27)
   if(!labOnly){
     fade(range(q,64.96,65.23,65.77,65.96),()=>{
       const a=S(q,64.96,65.89)
       const m=z.u.reduce((a,b)=>a+b,0)/z.u.length,w=spectrum(z.u,13)
       const c=x=>map(d,x,m+w*cos(13*PI*x))
       curve(c,purple,2.7,a)
       pin(c(a),purple,6)
     })
     fade(range(q,66.99,67.24,67.68,67.99),()=>{
       const edge=L+W*S(q,67.02,67.98)
       g.arrow([L,478],[edge,478],purple,4.3)
     })
     fade(range(q,64.89,65.36,65.78,65.97),()=>txt('n = '+z.mode,1006,57,30,purple))
     fade(range(q,67.24,67.48,67.79,68.15),()=>pair('一維模型','1D model',276,55,purple,26))
   }
   if(end){
     const x=p=>352+2600*p
     const y=551,b=x(prominence),a=x(z.cutoff)
     const pct=pc(z.rule)
     if(!labOnly){
       const t=range(q,62.74,63.11,63.49,63.64)
       fade(t,()=>{
         const k=S(q,62.74,63.45)
         const p=[x(z.record.range*mix(.025,.05,k)),y-26]
         pin(p,wine,6)
       })
     }
     line([352,y],[965,y],pale,6)
     line([352,y],[b,y],retained?gold:lineGrey,6)
     pin([b,y],gold,7,retained?1:0)
     line([b,y-17],[b,y-9],gold,2.7)
     line([a,y-19],[a,y+16],wine,4)
     txt('p ≈ '+fmt(prominence),207,547,29,gold)
     txt(pct+' Δu',1094,548,28,wine)
     const s=labOnly?.72:q<66?range(q,62.63,63.15,64.38,64.96):S(q,68,68.69)
     fade(s,()=>{
       const f=labOnly?.67:(q<66?S(q,62.21,64.82):S(q,68.24,69.13))
       ring(goldPt,20+14*f,gold,2.8)
     })
   }else{
     txt('n = '+z.mode,L+100,551,29,purple)
     txt('max('+pc(z.rule)+' Δu, 0.0005)',621,551,28,wine)
     pair(z.changes+' 次變化',z.changes+' changes',1024,554,teal,25)
   }
 })
 if(!labOnly)fade(S(q,69.14,69.46),()=>{
   const u=S(q,69.04,69.88)
   for(let j=0;j<z.peaks.length;j++){
     const p=P(d,z.u,z.peaks[j])
     fade(S(u,.065*j,.065*j+.38),()=>ring(p,17,z.peaks[j]===focus?gold:teal,2.4))
   }
   txt('5',388,551,42,purple)
   txt('9',640,551,42,teal)
   txt('13',892,551,42,purple)
   txt('?',643,55,39,ink)
 })
}
function revisit(g,q){
 const enter=S(q,61.88,62.48)
 if(q<62.19)g.fade(1-S(q,61.88,62.19),()=>refine(g,min(q,61.95)))
 if(q>61.88&&q<62.48){
   const u=S(q,61.88,62.48)
   g.fade(.88*sin(PI*u),()=>g.line([L,456+22*u],[L+W,456+22*u],ash,2))
 }
 if(q<62.48){
   // Follow the gold pen from the last mass sample back to the shoulder.
   const m=balance.at(-1)[1]
   const p=blend([L+W,449-(m-1.9)*216],finalPose,enter)
   g.pin(add(p,0,100*sin(PI*enter)),gold,8,1)
 }
 const pos=slide(q,66,180,66.30,169,66.84,180)
 const rule=q<63.45?1:q<65.19?2:q<66.08?3:q<68.22?2:1
 g.fade(S(q,62.07,62.48),()=>experiment(g,view(pos,rule),q))
}
export function draw(ctx,s){
 const g=pen(ctx,s.lang)
 if(s.params){
   const {frame,rule,relative}=s.params
   experiment(g,view(frame,rule,relative))
   return
 }
 const q=offsets[s.chapter]+s.cue+s.u
 if(q<3)first(g,q)
 else if(q<7)fields(g,q)
 else if(q<11.09)baseline(g,q)
 else if(q<19.89)stretch(g,q)
 else if(q<21.84)diffusion(g,q)
 else if(q<27.15)crest(g,q)
 else if(q<31)spectrumScene(g,q)
 else if(q<44)growthStrip(g,q)
 else if(q<52)survey(g,q)
 else if(q<61.88)refine(g,q)
 else revisit(g,q)
}
