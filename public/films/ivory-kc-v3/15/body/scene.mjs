// All distances are in the dimensionless slab or in its recorded release plot.
// q counts narration cues. Only values labelled tau are simulation coordinates.
import {lab,trial,profile,contrasts,periods,series,harmonic,arithmetic,
        defaults,value,names,labels,audit} from './data-model.mjs'
export {lab}
export const nativePalette=true
const paper='#FBF6E9',wine='#7A1E3A',ink='#231F23',grey='#625659',rule='#D0C0AE',gold='#875607',
  rose='#A12B4B',violet='#514287',teal='#086C70'

const starts=[0,7,16,26,35,44,50]
const A=trial(1000,1),B=trial(1000,32),D=trial(10,4),fit=trial(1000,1,1)
const fitted=contrasts.slice(1).map(k=>trial(k,1,1))
const dotColor={adequate:teal,grey,breakdown:rose,control:grey}
const cm=[gold,wine,teal],style=[[13,7],[5,7],[17,6,3,6]]
const pct=(v,k=1)=>fix(100*v,k)+'%'
const pi=Math.PI,seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const sat=x=>Math.max(0,Math.min(1,x))
const mix=(a,b,r)=>a+(b-a)*r
const at=(x,a,b)=>{const r=sat((x-a)/(b-a));return r*r*(3-2*r)}
const move=(a,b,r)=>a.map((z,j)=>mix(z,b[j],r))
const add=([x,y],u,v)=>[x+u,y+v]
const fix=(x,k=2)=>x.toFixed(k).replace('-','−')
const pick=(s,zh,en)=>s.lang==='zh'?zh:s.lang==='en'?en:zh+'  '+en
function state(s){
 const q=starts[s.chapter]+s.cue+sat(s.u)
 const S=(a,b)=>at(q,a,b),E=(a,b,c,d)=>S(a,b)*(1-S(c,d))
 const K=(...v)=>{for(let i=2;i<v.length;i+=2)if(q<=v[i])return mix(v[i-1],v[i+1],S(v[i-2],v[i]));return v.at(-1)}
 return {...s,q,S,E,K}
}
function fade(c,u,draw){if(u<.0002)return;c.save();const a=c.globalAlpha;c.globalAlpha=a*sat(u);draw();c.restore();c.globalAlpha=a}
function clip(c,x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function label(c,v,x,y,k=30,col=ink,align='center',math=false){
 c.font=math?'400 '+k+'px "Cambria Math","Microsoft JhengHei","Segoe UI Symbol",serif':
 '600 '+k+'px "Microsoft JhengHei","Segoe UI Symbol","Cambria Math",Arial,sans-serif'
 c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(String(v),x,y)
}
const eq=(c,v,x,y,k=35,col=ink,align='center')=>label(c,v,x,y,k,col,align,true)
const word=(c,s,zh,en,x,y,k=25,col=grey,align='center')=>label(c,pick(s,zh,en),x,y,k,col,align)
function path(c,pts,col=ink,w=3,pat=[]){
 if(pts.length<2)return
 c.beginPath();c.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
 if(!w){c.closePath();c.fillStyle=col;c.fill();return}
 c.lineWidth=w;c.strokeStyle=col;c.setLineDash(pat);c.stroke();c.setLineDash([])
}
const line=(c,a,b,col=grey,w=2,d=[])=>path(c,[a,b],col,w,d)
const guide=(c,a,b,col=grey,w=2)=>line(c,a,b,col,w,[5,7])
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function ball(c,p,col,r=6,w=0){
 if(r<=0)return;c.beginPath();c.arc(...p,r,0,2*pi)
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function glow(c,p,col=gold,r=7){
 for(const i of [3.3,2.4,1.7])ball(c,p,col+'16',r*i)
 ball(c,p,paper,r+2);ball(c,p,col,r)
}

function grad(c,a,b,k,l){
 const g=c.createLinearGradient(...a,...b)
 if(!g)return k
 g.addColorStop(0,k);g.addColorStop(1,l);return g
}
function arrow(c,a,b,col=wine,w=3,h=13){
 const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)
 if(n<.1)return
 const r=Math.min(.62,h/n),x=r*dx,y=r*dy
 line(c,a,add(b,-.6*x,-.6*y),col,w)
 path(c,[b,add(b,-x-.43*y,-y+.43*x),add(b,-x+.43*y,-y-.43*x)],col,0)
}
function ruler(c,a,b,col=gold,w=3){
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),x=7*Math.sin(angle),y=7*Math.cos(angle)
 line(c,a,b,col,w);for(const p of [a,b])line(c,add(p,-x,y),add(p,x,-y),col,w)
}

// A continuous way to subdivide the material. The central slow layer grows
// from zero width as the outer quarters contract. Either phase totals 1/2.
function layers(logN){
 const m=Math.floor(logN),n=2**m,h=(logN-m)/8,out=[]
 for(let i=0;i<n;i++){
   const p=[0,.25-h,.5-h,.5+h,.75+h,1]
   for(let j=0;j<5;j++){
     const a=(i+p[j])/n,b=(i+p[j+1])/n,slow=j%2===0
     if(b-a<1e-10)continue
     if(out.length&&out.at(-1).slow===slow)out.at(-1).b=b
     else out.push({a,b,slow,color:slow?wine:teal})
   }
 }
 return out
}
function plate(c,{x=140,w=1000,y=449,h=300,r=0,solid=0,alpha=1,edges=1}={}){
 const blocks=layers(r)
 const X=a=>x+w*a,Y=u=>y-h*u
 fade(c,alpha,()=>{
   for(const {a,b,color} of blocks){
     const l=X(a),L=w*(b-a)
     rect(c,l,Y(1),L+.01,h,grad(c,[0,Y(1)],[0,y],color+'1D',color+'57'))
     rect(c,l,y-6,L,6,color)
     if(a>0)line(c,[l,Y(1)],[l,y-1],color+'84',1.4)
   }
   fade(c,solid,()=>rect(c,x,Y(1),w,h,grad(c,[0,Y(1)],[0,y],'#F7E8BD','#DDB469')))
   fade(c,edges,()=>path(c,[[x,y],[x,Y(1)],[x+w,Y(1)],[x+w,y],[x,y]],ink,2))
 })
 return {x,y,h,w,X,Y,blocks}
}
function concentration(c,p,d,t,opacity=1,outline=true){
 const {X,Y}=p,z=profile(d,t)
 const pts=z.map((v,i)=>[X((i+.5)/z.length),Y(v)])
 const curve=[[X(0),Y(t===0?1:0)],...pts,[X(1),Y(t===0?1:0)]]
 fade(c,opacity,()=>{
   path(c,[[X(0),Y(0)],...curve,[X(1),Y(0)]],grad(c,[0,Y(1)],[0,Y(0)],violet+'24',violet+'93'),0)
   if(outline)path(c,curve,violet,3.9)
 })
 return curve
}
function sinks(c,p,u,level,alpha=1){
 fade(c,alpha,()=>{
   for(const dir of [-1,1]){
     const a=p.X((dir+1)/2),b=a+dir*69
     for(const j of [0,1,2]){
       const y=p.y-(.10+j*.13)*p.h
       const speed=(u+j*.22)%1
       fade(c,Math.min(1,level*3),()=>{
         const z=dir*57*speed
         line(c,[a+dir*8,y],[b,y],violet+'4d',2)
         fade(c,Math.sin(pi*speed),()=>arrow(c,[a+z-dir*15,y],[a+z+dir*11,y],violet,2.8,10))
       })
     }
   }
 })
}
function graph(x=148,y=486,w=972,h=357,max=.48,min=0,bottom=0,top=1){
 const X=t=>x+w*(t-min)/(max-min),Y=z=>y-h*(z-bottom)/(top-bottom)
 return {x,y,w,h,max,min,bottom,top,X,Y,p:(t,z)=>[X(t),Y(z)]}
}
function axes(c,g,alpha=1,letter='F'){
 const {x,y,w,h}=g
 fade(c,alpha,()=>{
   path(c,[[x,y-h],[x,y],[x+w,y]],grey,2.1)
   eq(c,letter,x-29,y-h-24,32,ink)
   eq(c,'τ',x+w+31,y,34,ink)
 })
}
function section(g,a,end=g.max,start=g.min){
 const lo=Math.max(g.min,start),hi=Math.min(g.max,Math.max(lo,end))
 const pts=[g.p(lo,value(a,lo))]
 for(let i=Math.floor(lo*1000)+1;i<hi*1000;i++)pts.push(g.p(i/1000,a[i]))
 pts.push(g.p(hi,value(a,hi)))
 return pts
}
function curve(c,g,a,end=g.max,col=violet,pat=[],w=4.5){
 const points=section(g,a,end),p=points.at(-1)
 clip(c,g.x-2,g.y-g.h-3,g.w+5,g.h+6,()=>path(c,points,col,w,pat))
 return p
}
function pair(c,g,d,t=g.max,mark=true,alpha=1){
 const col=cm[d.method],a=curve(c,g,d.F,t)
 let b
 fade(c,alpha,()=>{
   b=curve(c,g,d.M,t,col,style[d.method],4)
   if(mark)glow(c,b,col,6)
 })
 if(mark)glow(c,a,violet,7)
 return [a,b]
}
function threshold(c,g,z,rate=1,col=gold,legend=true){
 const y=g.Y(z)
 fade(c,rate,()=>{
   guide(c,[g.x,y],[g.x+g.w,y],col,2.2)
   if(legend)eq(c,pct(z,0),g.x-16,y,28,col,'right')
 })
}
function phase(q){return (q%1+1)%1}


// Opening and closing share the same two specimens. At the common time,
// the two right-hand markers display cumulative fractions, not heights.
function specimens(c,s,r,compact,t,desat,shown){
 const w=mix(978,708,compact)
 const plates=[0,r].map((n,j)=>plate(c,{x:151,w,y:231+225*j,h:126,r:n,solid:desat}))
 const bottom=467,top=108,Y=z=>mix(bottom,top,z),xs=[971,1115]
 for(const [i,d] of [A,B].entries())concentration(c,plates[i],d,t,compact)
 fade(c,compact*(1-s.S(6.39,6.58)),()=>{
   for(const [j,d] of [A,B].entries()){
     const x=xs[j],v=value(d.F,t),y=Y(v),col=j?teal:violet
     sinks(c,plates[j],phase(s.q*1.9),1-v,shown)
     line(c,[x,bottom],[x,top],rule,2.4)
     rect(c,x-19,y,38,bottom-y,col+'38')
     line(c,[x,bottom],[x,y],col,3.2)
     glow(c,[x,y],col,7)
     eq(c,'N = '+d.n,x,top-43,29,col)
     fade(c,shown,()=>eq(c,pct(v,1),x,514,31,col))
   }
   guide(c,[909,Y(.9)],[1167,Y(.9)],gold,3)
   eq(c,'90%',1210,Y(.9),26,gold)
 })
 return plates
}
function opening(c,s){
 const {S,K,E,q}=s
 const t=K(4,0,4.85,.087,5.36,B.e[1],5.84,B.e[1],6.37,A.e[1])
 const r=5*S(1.95,2.89),solid=E(2.91,3.39,3.64,4.03)
 const compact=S(3.82,4.30)
 const out=S(6.58,7.19)
 if(!out){
   const [p]=specimens(c,s,r,compact,t,solid,S(4.19,4.58))
   fade(c,E(.02,.39,.91,1.24),()=>{
     ruler(c,[p.x,64],[p.X(S(.00,.57)),64],gold,2.8)
     ruler(c,[p.x,512],[p.X(S(.24,.84)),512],gold,2.8)
     eq(c,'L = 1',640,285,40,ink)
   })
   fade(c,E(.82,1.14,1.94,2.18),()=>{
     for(const [i,z] of p.blocks.entries()){
       const u=S(.86+.16*i,1.29+.16*i)
       const x=p.X((z.a+z.b)/2)
       ruler(c,[p.X(z.a)+6,68],[p.X(mix(z.a,z.b,u))-6,68],z.color)
       fade(c,u,()=>{
         eq(c,z.slow?'¼':'½',x,165,50,z.color)
         word(c,s,...(z.slow?['慢','Slow']:['快','Fast']),x,277,25,z.color)
       })
     }
   })
   fade(c,E(1.99,2.29,2.93,3.24),()=>{
     const length=p.w/(2**r)
     ruler(c,[151,499],[151+length,499],wine)
     fade(c,S(2.64,2.91),()=>eq(c,'N = 32',640,548,39,wine))
   })
   fade(c,E(2.94,3.32,3.77,4.02),()=>{
     eq(c,'Dₕ = 2 / 1,001',640,282,40,gold)
     for(const j of [0,1]){
       const y=231+225*j
       const u=S(2.95,3.68)
       line(c,[151,y-65],[151+978*u,y-65],gold,4,[14,7])
       glow(c,[151+978*u,y-65],gold)
     }
   })
   fade(c,E(4.16,4.46,4.99,5.28),()=>eq(c,'τ₉₀ = ?',489,545,37,wine))
   fade(c,E(5.36,5.67,6.4,6.58),()=>{
     const X=t=>145+1720*t
     line(c,[145,515],[858,515],grey)
     eq(c,'τ',878,515,33,grey)
     for(const [i,u] of [B.e[1],t].entries()){
       const col=i?violet:teal
       const x=X(u)
       if(i)line(c,[X(B.e[1]),515],[x,515],violet,4.5)
       glow(c,[x,515],col,7)
       if(!i||q>6.19)fade(c,i?S(6.19,6.34):1,()=>eq(c,fix(u,5),x,562,31,col))
     }
   })
   return
 }
 const u=out
 const a=plate(c,{x:mix(151,140,u),w:mix(708,1000,u),y:mix(231,449,u),h:mix(126,300,u),r:2*u})
 const b=plate(c,{x:151,w:708,y:456+78*u,h:126*(1-u),r:5,alpha:1-u})
 concentration(c,b,B,t,1-u)
 concentration(c,a,A,t,1-u)
 concentration(c,a,D,0,u)
}


// Five control volumes illustrate conservation. The signs on a face
// share the same symbol. Summing contracts each internal pair to zero.
function conservation(c,s){
 const {q,S,E,K}=s
 const cells=E(8.68,9.23,11.46,12.04),gather=S(12.69,13.68),open=S(13.89,14.64)
 const shrink=1-open
 const t=K(7,0,7.99,0,8.83,.014,11.54,.014,12.73,.04,13.33,0,14.29,D.e[0],14.84,D.e[1],15.36,.32,16.03,.32)
 const a=plate(c,{x:140,w:(1000-488*gather)*shrink,y:449-106*cells,h:(300-101*cells)*shrink,r:2,alpha:1-open})
 if(open<1){
   concentration(c,a,D,t,1-.79*cells)
   sinks(c,a,q*1.4,1,E(7.93,8.41,8.76,9.07)+E(11.45,11.89,12.85,13.38))
 }
 fade(c,E(7.08,7.36,7.78,8.10),()=>{
   eq(c,'c(x, 0) = 1',640,70,43,violet)
   ruler(c,[140,502],[140+1000*S(7.03,7.71),502],ink)
   eq(c,'1',640,547,37)
 })
 fade(c,E(7.88,8.18,8.7,8.96),()=>{
   for(const dir of [0,1]){
     const x=a.X(dir)
     glow(c,[x,a.y],gold,8)
     eq(c,'0',x,504,36,gold)
     guide(c,[x,a.Y(1)],[x,a.y],gold)
   }
 })
 fade(c,cells,()=>{
   const join=S(10.73,11.42),both=S(9.82,10.53),solo=E(8.78,9.22,10.65,11.18)
   const u=.52+.48*Math.sin(q*pi*3)
   const focus=3
   rect(c,a.X(.6),a.Y(1),a.w*.2,a.h,gold+'2c')
   for(let i=0;i<5;i++){
     const x=a.X(i/5),w=a.w/5
     const weight=i===focus?1:i===4?both:join
     rect(c,x,a.Y(1),w,a.h,grad(c,[x,a.Y(1)],[x,a.y],paper+'D8',violet+'32'))
     line(c,[x,a.Y(1)],[x,a.y],ink,2.6)
     fade(c,weight,()=>eq(c,'m'+['₁','₂','₃','₄','₅'][i],x+w/2,a.y-46,32,violet))
   }
   for(let i=0;i<=5;i++){
     const x=a.X(i/5),y=a.y-126,dir=i<3?-1:1,ext=i===0||i===5
     const reach=i===3||i===4?1:i===5?both:S(10.29+i*.055,10.92+i*.055)
     const span=45+14*u
     fade(c,reach*(ext?1:1-join),()=>{
       arrow(c,[x-dir*span,y],[x+dir*span,y],ext?wine:teal,4,15)
       const v=phase(1.65*q)
       glow(c,[x+dir*span*(2*v-1),y],ext?wine:teal,5)
       eq(c,i===3?'J₃':i===4?'J₄':'J'+['₀','₁','₂','','','₅'][i],x,99,30,ext?wine:teal)
     })
     if(!ext)fade(c,reach*both*(1-join),()=>{
       const h=51*(1-join)
       eq(c,'−',x-h,390,34,wine)
       eq(c,'+',x+h,390,34,teal)
       if(join>0)ball(c,[x,390],gold+'3d',18*join)
     })
   }
   fade(c,solo,()=>{
     const x=640-242*both
     eq(c,'dm₄ / dt',x-121,507,39,wine)
     fade(c,at(both,.8,1),()=>eq(c,'+ dm₅ / dt',x+48,507,38,teal))
     eq(c,'=  J₃ − J₄',x+84+170*both,507,39,wine)
     fade(c,at(both,.8,1),()=>eq(c,'+ J₄ − J₅',x+430,507,38,teal))
   })
   fade(c,S(11.08,11.45),()=>eq(c,'dM / dt  =  J₀ − J₅',640,520,43,wine))
 })
 fade(c,E(11.88,12.19,13.59,14.10),()=>{
   const end=S(11.94,12.66),z=profile(D,t)
   for(let i=0;i<128*end;i+=2){
     const y=a.Y(z[i])
     line(c,[a.X(i/128),a.y],[a.X(i/128),y],violet+'43',2)
   }
   eq(c,'M = '+fix(1-value(D.F,t),3),a.X(.5),532,37,violet)
   fade(c,1-gather,()=>eq(c,'M = ∫₀¹ c(x,t) dx',a.X(.5),86,38,violet))
 })
 const close=S(15.57,16.23)
 const chartX=Math.max(mix(728,140,open),a.X(1)+76*shrink)
 const g=graph(chartX,mix(449,442,open),Math.max(1,1140-chartX),mix(300,316,open),.32)
 fade(c,S(13.11,13.61),()=>{
   axes(c,g,1-close)
   const ps=section(g,D.F,t)
   const p=ps.map(([x,y],i)=>[x,mix(y,442-316*(1-i/(ps.length-1)),close)])
   path(c,p,violet,4.2)
   const cursor=p.at(-1)
   fade(c,1-close,()=>glow(c,cursor,violet,8))
   fade(c,E(13.12,13.34,13.72,13.95),()=>{
     const fraction=value(D.F,t),x=a.X(1)
     eq(c,'F = 1 − M = '+fix(fraction,3),932,532,34,wine)
     line(c,[x,449],[x,449-300*fraction],wine,5)
     guide(c,[x,cursor[1]],cursor,wine)
   })
   for(const [j,z] of [.5,.9].entries()){
     const v=D.e[j],y=g.Y(z),x=g.X(v)
     const k=S(13.94+.49*j,14.22+.49*j)*(1-close)
     threshold(c,g,z,k,j?gold:teal,false)
     fade(c,k,()=>eq(c,pct(z,0),g.x-19,y,28,j?gold:teal,'right'))
     fade(c,S(14.31+.53*j,14.61+.53*j)*(1-close),()=>{
       guide(c,[x,y],[x,g.y],j?gold:teal)
       glow(c,[x,y],j?gold:teal)
       eq(c,(j?'t₉₀':'t₅₀')+' ≈ '+fix(v,4),x,517,34,j?gold:teal)
     })
   }
 })
}
// The resistance coordinate is cumulative thickness / diffusivity. In
// steady state it gives the concentration drop, exactly, at every interface.
function seriesLaw(c,s){
 const {q,S,E,K}=s
 const close=S(15.57,16.23),start=S(16.12,16.69),lift=S(19.45,20.34)
 const r=5*S(24.92,25.87),k=K(16,1,17.31,1,18.94,10)
 const flatten=S(25.81,26.35)
 const p=plate(c,{r,y:442-111*lift+42*flatten,h:316-108*lift+16*flatten,alpha:close})
 const {X,Y,blocks}=p
 const R=(k+1)/2
 let v=1
 const ticks=[]
 for(const block of blocks){
   const {a,b,slow,color}=block
   const h=(b-a)*(slow?k:1)/R
   ticks.push({...block,h,v})
   const left=[X(a),Y(mix(v,1,flatten))],right=[X(b),Y(mix(v-h,1,flatten))]
   fade(c,S(16.01,16.24),()=>line(c,left,right,color,5))
   v-=h
 }
 fade(c,E(16.07,16.43,18.31,18.80),()=>{
   eq(c,'1',94,Y(1),35,ink);eq(c,'0',1183,Y(0),35,ink)
   eq(c,'c(0) = 1',290,70,33,wine)
   eq(c,'c(1) = 0',994,70,33,wine)
   fade(c,start,()=>word(c,s,'穩態','Steady state',638,70,25,grey))
 })
 const advect=E(16.77,17.31,18.49,19.02)
 fade(c,advect,()=>{
   const y=p.y-57
   for(let j=0;j<3;j++){
     const x=[265,641,1015][j]
     arrow(c,[x-73,y],[x+73,y],gold,4,15)
     const f=phase((q-16.62)*1.84)
     glow(c,[mix(x-73,x+73,f),y],gold,6)
     eq(c,'J',x,y+31,29,gold)
   }
   eq(c,'J = −D dc/dx',640,530,39,wine)
 })
 fade(c,E(17.69,18.17,19.61,20.08),()=>{
   for(const {a,b,h,v,color} of ticks){
     path(c,[[X(a),Y(v)],[X(b),Y(v)],[X(b),Y(v-h)]],color+'2F',0)
     guide(c,[X(a),Y(v)],[X(b),Y(v)],color)
     ruler(c,[X(b)-11,Y(v)],[X(b)-11,Y(v-h)],color)
     fade(c,S(18.89,19.13),()=>eq(c,h>.3?'5/11':'1/11',X((a+b)/2),Y(v)-35,30,color))
   }
   fade(c,S(18.67,19.12),()=>eq(c,'5/11 + 5/11 = '+pct(10/11,1),648,530,40,wine))
 })
 fade(c,lift*(1-flatten),()=>{
   let z=0
   for(const {a,b,h,v,color} of ticks){
     const x1=mix(X(a),X(z),lift),x2=mix(X(b),X(z+h),lift)
     const y=mix(Y(v),391,lift)
     const p1=[x1,y],p2=[x2,mix(Y(v-h),391,lift)]
     line(c,p1,p2,color,10)
     if(r<.01){
       fade(c,E(20,20.48,21.45,21.87),()=>{
         line(c,[X(a),Y(v)],p1,color+'6A',1.5)
         eq(c,a===.25?'½ / Df':'¼ / Dₛ',(x1+x2)/2,y+51,30,color)
       })
     }
     z+=h
   }
   fade(c,E(20.14,20.55,20.99,21.34),()=>eq(c,'R = Σ ℓᵢ / Dᵢ',640,537,41,ink))
   fade(c,E(21.15,21.56,22.13,22.49),()=>eq(c,'Dₕ = 1 / R',640,535,43,gold))
   fade(c,E(21.77,22.16,23.63,24.05),()=>{
     eq(c,'Dₛ = 1 / κ',270,74,36,wine)
     eq(c,'Df = 1',640,74,36,teal)
     eq(c,'Dₛ = 1 / κ',1000,74,36,wine)
   })
   fade(c,E(22.22,22.72,23.15,23.51),()=>{
     for(const [i,x] of [366,640,914].entries())eq(c,i===1?'½':'κ / 4',x,453,34,i===1?teal:wine)
     eq(c,'R = (κ + 1) / 2',640,535,39,ink)
   })
   // Slide the right slow quarter next to the left one. The total
   // resistance remains fixed as the like terms collect.
   fade(c,E(23.24,23.43,23.86,24.06),()=>{
     const r=S(23.29,23.84),a=500*k/(k+1)
     const middle=1000-2*a,dx=140+a
     const y=451
     line(c,[140,y],[dx,y],wine,10)
     line(c,[dx+(1-r)*middle,y],[dx+(1-r)*middle+a,y],wine,10)
     const lo=dx+r*a,y2=y-31*Math.sin(pi*r)
     line(c,[lo,y2],[lo+middle,y2],teal,10)
     guide(c,[140,397],[140,y],wine)
     guide(c,[1140,397],[1140,y],wine)
   })
   fade(c,S(23.49,23.86)*(1-S(25.63,25.91)),()=>eq(c,'Dₕ = 2 / (κ + 1)',640,521,42,gold))
   fade(c,E(24.01,24.32,24.8,25.12),()=>{
     const x=X(0),w=1000*S(23.97,24.83)
     for(const [i,z] of [harmonic(k),arithmetic(k)].entries()){
       const y=48+i*53,col=i?rose:gold
       line(c,[x,y],[x+w*z,y],col,6,i?[]:[9,7])
       eq(c,(i?'Dₐ':'Dₕ')+' = '+fix(z,3),x+w*z+126,y,31,col)
     }
   })
   fade(c,E(24.95,25.24,25.76,26.01),()=>ruler(c,[X(0),447],[X(1),447],ink))
 })
}

// Move from the layered slab to the clock shared by every comparison.
// Positions within a substep interval represent sample spacing, not F.
function clock(c,s){
 const {q,S,E,K}=s
 const drop=S(26.35,27.14),rise=S(26.28,27.13)
 const control=E(30.73,31.27,31.87,32.06)
 const grid=E(28.81,29.42,29.72,29.98)
 const substep=E(29.96,30.23,30.7,31.06),refine=E(32.07,32.45,33.79,34.14)
 const r=5-3*S(28.63,29.19)
 const plateY=mix(373,537,drop)
 const p=plate(c,{x:140,w:1000,y:plateY,h:mix(224,51,drop),r,solid:control,alpha:1-S(31.92,32.48)})
 fade(c,1-drop,()=>{
   const time=.076*drop
   concentration(c,p,B,time)
   sinks(c,p,phase(1.81*q),1,S(26.28,26.61))
 })
 const g=graph(140,426-77*refine,1000,310-64*refine,.6)
 const scale=K(26.78,0,27.95,.275,28.71,.6)
 fade(c,rise,()=>{
   axes(c,g,1-S(34.77,35.15))
   const end=curve(c,g,D.M,scale,gold,style[0],4)
   fade(c,1-S(28.55,28.91),()=>glow(c,end,gold))
   fade(c,E(26.42,26.92,27.91,28.32),()=>{
     const v=K(26.96,0,27.8,D.pred[1])
     guide(c,[g.X(v),g.y],g.p(v,value(D.M,v)),gold)
     eq(c,'τ = Dₕ t',747,65,40,gold)
     eq(c,'0',135,458,26,ink)
     eq(c,'0.6',1135,458,26,ink)
   })
   fade(c,E(28.04,28.46,28.82,29.18),()=>{
     const x=K(28,D.pred[0],28.92,D.pred[1]),v=value(D.M,x)
     guide(c,[g.x,g.Y(v)],g.p(x,v),gold)
     guide(c,[g.X(x),g.y],g.p(x,v),gold)
     glow(c,g.p(x,v),gold)
     eq(c,'D / Dₕ = 1',785,65,37,gold)
   })
   fade(c,E(28.87,29.21,30.62,31.07),()=>{
     const t=K(28.91,0,29.91,.344,30.8,.6)
     const e=curve(c,g,D.F,t)
     glow(c,e,violet)
   })
 })
 fade(c,1-rise,()=>eq(c,'τ = Dₕ t',640,500,41,gold))
 fade(c,grid,()=>{
   for(let i=0;i<=256;i++){
     const a=p.X(i/256),edge=(i%64===16||i%64===48)
     fade(c,S(28.67+i/340,28.92+i/340),()=>line(c,[a,edge?469:492],[a,edge?549:535],edge?ink:grey,edge?2.6:1))
   }
   eq(c,'256',647,579,33,violet)
   word(c,s,'逐層計算','Resolved layers',850,68,25,violet)
 })
 fade(c,substep,()=>{
   const i=.212
   const a=mix(g.X(i),140,substep),b=mix(g.X(i+.001),1140,substep)
   const y=548
   path(c,[[a,y],g.p(i,value(D.F,i)),g.p(i+.001,value(D.F,i+.001)),[b,y]],violet+'17',0)
   guide(c,[a,y],g.p(i,value(D.F,i)),violet)
   guide(c,[b,y],g.p(i+.001,value(D.F,i+.001)),violet)
   for(let j=0;j<=128;j++){
     const x=mix(a,b,j/128),h=j%16===0?38:16
     line(c,[x,y-h],[x,y],j<128*S(30.03,30.77)?violet:rule,2.6)
   }
   eq(c,'0.001 / 128',640,581,32,violet)
   eq(c,'Δτ = 0.001',885,63,34,gold)
 })
 fade(c,control,()=>{
   const t=K(30.83,.01,31.83,.6),v=value(D.M,t)
   const pos=g.p(t,v)
   guide(c,[pos[0],g.y],pos,grey)
   glow(c,pos,gold,7.5)
   word(c,s,'均勻板','Uniform slab',643,515,25,ink)
   eq(c,'κ = 1',331,69,35,ink)
   fade(c,S(31.24,31.66),()=>eq(c,'1,024      |ΔF| ≤ '+fix(audit.control,8),854,68,34,violet))
 })
 fade(c,refine,()=>{
   const focus=S(32.86,33.51)
   const cases=contrasts.flatMap(k=>periods.map(n=>trial(k,n)))
   const max=cases.findIndex(d=>d.refine===audit.refinement)
   for(const [i,d] of cases.entries()){
     const x=158+41.8*i,y=496,a=S(31.91+i*.035,32.36+i*.035),h=115*d.refine/audit.refinement*a
     const col=i===max?wine:violet
     fade(c,i===max?1:1-.56*focus,()=>{
       line(c,[x,y],[x,y-h],col,4)
       ball(c,[x,y-h],col,5)
     })
   }
   line(c,[140,496],[1140,496],rule)
   fade(c,1-S(32.82,33.08),()=>{
     eq(c,'256  →  512',358,553,36,violet)
     eq(c,'Δτ  →  Δτ / 2',918,553,36,wine)
   })
   fade(c,S(33.08,33.43),()=>{
     const x=158+41.8*max
     ruler(c,[x+31,381],[x+31,496],wine)
     eq(c,'max |ΔF| = '+fix(audit.refinement,8),797,553,36,wine)
   })
   eq(c,'4 × 6 = 24',540,64,34,ink)
 })
 fade(c,S(34.01,34.34),()=>{
   const v=S(34,35.06)
   const t=.6*v,z=value(D.F,t)
   const p=curve(c,g,D.F,t)
   glow(c,p,violet)
   fade(c,1-S(34.74,35.06),()=>{
     const x=140+1000*z
     line(c,[140,483],[x,483],violet,8)
     line(c,[x,483],[1140,483],teal,8)
     eq(c,'F + M = 1',313,549,34,ink)
     eq(c,'< 2.3 × 10⁻¹³',656,549,31,violet)
     eq(c,audit.count+' / '+audit.count,998,549,34,teal)
   })
 })
}
function stamp(c,p,verdict,r=13){
 const col=dotColor[verdict]
 ball(c,p,col+'19',1.64*r)
 if(verdict==='adequate'){ball(c,p,col,r,3.4);ball(c,p,col,4)}
 else if(verdict==='breakdown'){
   line(c,add(p,-r,-r),add(p,r,r),col,4.8)
   line(c,add(p,r,-r),add(p,-r,r),col,4.8)
 }else if(verdict==='grey')line(c,add(p,-r,0),add(p,r,0),col,5.5)
 else ball(c,p,col,r*.65,2.5)
}
const meters=[rose,teal,violet]
function errors(c,s){
 const {q,S,E,K}=s
 const peak=D.peak/1000,zoom=S(35.08,35.61),sweep=S(35.74,36.06)
 const inTail=S(36.29,36.63),settle=S(37.02,37.4)
 const start=.038*sweep+.163*inTail
 const max=.6*(.021/.6)**zoom+.044*sweep+.162*inTail
 const pad=mix(.046,.014,inTail)
 const b=Math.max(0,value(D.F,start)-pad),hi=Math.min(1,value(D.M,max)+pad)
 const g=graph(140,426,1000,310,max,start,b,hi)
 const t=Math.min(max,Math.max(start,peak*zoom+max*(1-zoom)))
 fade(c,1-S(36.89,37.18),()=>{
   axes(c,g)
   pair(c,g,D,max,false)
   fade(c,1-S(35.71,35.81),()=>{
     const f=value(D.F,t),m=value(D.M,t),a=g.p(t,f),p=g.p(t,m)
     ruler(c,a,p,rose,4)
     guide(c,a,[a[0],g.y],rose)
     glow(c,a,violet,6);glow(c,p,gold,6)
     fade(c,zoom,()=>eq(c,'max |ΔF| = '+fix(D.err[0],5),755,61,37,rose))
   })
   for(const [j,z] of [.5,.9].entries()){
     if(z<b||z>hi||D.pred[j]<start||D.e[j]>max)continue
     const v=j?inTail:sweep*(1-inTail)
     fade(c,v,()=>{
       threshold(c,g,z,1,meters[j+1])
       const x=g.X(D.e[j]),y=g.Y(z),a=g.X(D.pred[j])
       for(const [X,col] of [[x,violet],[a,gold]]){
         glow(c,[X,y],col)
         guide(c,[X,y],[X,g.y],col)
       }
       ruler(c,[a,396],[x,396],meters[j+1])
       eq(c,'|Δτ| / τ = '+pct(D.err[j+1],2),640,544,35,meters[j+1])
     })
   }
 })
 const X=z=>289+861*z/.07,leave=S(38.64,39.09)
 fade(c,E(38.12,38.5,38.79,38.99),()=>stamp(c,[1021,240],D.verdict,13))
 // Each ruler leaves its own measured difference, takes its normalized
 // length, then joins the common error axis. No fitted data enter this test.
 fade(c,E(35.12,35.37,35.65,35.91),()=>eq(c,'κ = 10      N = 4',637,548,33,wine))
 if(q>=35.61&&q<=37.45){
   const v=graph(140,426,1000,310,.021,0,0,value(D.M,.021)+.046)
   const origins=[
     [v.p(peak,value(D.F,peak)),v.p(peak,value(D.M,peak))],
     [D.pred[0],D.e[0]].map(x=>[140+1000*(x-.038)/.027,396]),
     [D.pred[1],D.e[1]].map(x=>[140+1000*(x-.201)/.026,396])]
   for(const [i,z] of D.err.entries()){
     const t=[35.65,36.14,36.79][i],u=S(t,t+.24)
     const x=194+i*337,y=187+i*123
     const [a,b]=origins[i].map((p,j)=>move(move(p,[x+j*280*z/.07,470],u),[X(j*z),y],settle))
     fade(c,E(t-.04,t+.12,37.30,37.45),()=>{
       ruler(c,a,b,meters[i],4);glow(c,b,meters[i],5)
     })
   }
 }
 fade(c,S(37.20,37.44)*(1-leave),()=>{
   const lo=X(.02),hi=X(.05)
   const warn=S(37.85,38.37)
   rect(c,X(0),117,lo-X(0),391,teal+'13')
   fade(c,warn,()=>{
     rect(c,lo,117,hi-lo,391,grey+'19')
     rect(c,hi,117,X(.07)-hi,391,rose+'15')
     guide(c,[hi,106],[hi,520],rose)
     eq(c,'5%',hi,70,34,rose)
   })
   guide(c,[lo,106],[lo,520],teal)
   eq(c,'2%',lo,70,34,teal)
   for(const [j,z] of D.err.entries()){
     const y=187+123*j,r=mix(396,y,settle),a=X(z),col=meters[j]
     eq(c,['max |ΔF|','|Δτ₅₀| / τ₅₀','|Δτ₉₀| / τ₉₀'][j],X(0)-27,r,31,col,'right')
     line(c,[X(0),r],[a,r],col,6)
     glow(c,[a,r],col,6)
     eq(c,pct(z,2),a+32,r,31,col,'left')
     fade(c,E(37.36+.14*j,37.51+.14*j,38.5,38.83),()=>{
       const m=mix(a,lo,S(37.37+.14*j,37.63+.14*j))
       ruler(c,[a,r+33],[m,r+33],col,2)
     })
   }
   fade(c,S(38.09,38.5),()=>{
     eq(c,'κ = 10      N = 4',627,555,36,wine)
   })
 })
}
function outcomes(c,s){
 const {S,E}=s
 const u=S(38.98,39.45),remove=S(39.45,40.08),sort=S(42.9,43.68),shrink=S(43.68,44.3)
 const pos=(i,j)=>[263+161*j,173+110*i-remove*66]
 const reveal=(i,j)=>i===0?1:S(39.91+.33*j+.04*i,40.25+.33*j+.04*i)
 const counts={adequate:0,grey:0,breakdown:0}
 const lanes={adequate:0,grey:1,breakdown:2}
 fade(c,E(38.81,38.97,39.81,40.23),()=>stamp(c,move([1021,240],pos(1,2),u),D.verdict,13))
 fade(c,S(39.04,39.4),()=>{
   fade(c,1-S(42.91,43.26),()=>{
     for(const [j,n] of periods.entries())eq(c,n,pos(0,j)[0],77,34,ink)
     eq(c,'N',1182,77,31,grey)
     for(const [i,k] of contrasts.entries()){
       const [x,y]=pos(i,0)
       fade(c,i?1:1-remove,()=>{
         eq(c,'κ = '+k,184,y,29,ink,'right')
         line(c,[219,y],[1110,y],rule,1.6)
       })
     }
   })
   for(const [i,k] of contrasts.entries())for(const [j,n] of periods.entries()){
     const d=trial(k,n),cat=d.verdict
     const a=pos(i,j)
     if(i===0){fade(c,1-remove,()=>stamp(c,add(a,0,-40*remove),cat));continue}
     const lane=lanes[cat],number=counts[cat]++
     const z=[377+68*number,165+142*lane]
     let p=move(move([1021,240],a,u),z,sort)
     const end=k===1000&&n===1
     const v=i===1&&j===2?S(39.61,39.97):j<=2?reveal(i,j):j===3?S(40.99+i*.16,41.28+i*.16):S(41.96+(j-4)*.35+i*.06,42.29+(j-4)*.35+i*.06)
     const weight=1-S(43.65,44.02)
     fade(c,end?1:weight,()=>{
       if(v<1&&!(i===1&&j===2))ball(c,p,rule,6*(1-v))
       if(end)p=move(p,[640,162],shrink)
       fade(c,v,()=>stamp(c,p,cat,13+4*(1-sort)*S(42.64,42.94)))
     })
   }
   for(const [k,lane] of Object.entries(lanes)){
     fade(c,E(43.36,43.71,43.73,44.05),()=>{
       word(c,s,...labels[k],307,165+lane*142,25,dotColor[k],'right')
       eq(c,counts[k],1105,165+lane*142,48,dotColor[k])
     })
   }
 })
}


// The experiment has six discrete period counts. The intermediate
// re-arrangement is geometric. Change the curve only at recorded designs.
function revisit(c,s){
 const {q,S,E,K}=s
 const arrive=S(43.85,44.61),fold=S(49.63,50.27)
 const r=5*S(46.91,47.75)*(1-fold)
 const d=trial(1000,2**Math.floor(r))
 const zoom=E(48.11,48.64,49.03,49.58)
 plate(c,{x:640-500*arrive,w:1000*arrive,y:162-48*arrive,h:62*arrive,r})
 const lo=.00086*zoom**8,hi=.47*(.00129/.47)**zoom
 const low=Math.max(0,value(B.F,lo)-.003),high=Math.min(1,value(B.M,hi)+mix(.04,.004,zoom))
 const g=graph(140,497,1000,305,hi,lo,low,high)
 const t=K(44.21,0,45.43,A.pred[1],45.91,A.pred[1],46.51,A.e[1],47.56,.47,48.13,.001,49.58,.001,49.72,.47)
 fade(c,arrive,()=>{
   axes(c,g)
   fade(c,1-zoom,()=>threshold(c,g,.9,E(44.68,45.19,47.82,48.07)))
   const a=pair(c,g,d,q>47.55?hi:t,q<47.02)
   if(t>=A.pred[1]&&q<46.92){
     const x=g.X(A.pred[1]),y=g.Y(.9),right=g.X(t)
     guide(c,[x,y],[x,g.y],gold)
     glow(c,[x,y],gold)
     eq(c,fix(d.pred[1],5),x,548,33,gold)
     ruler(c,[x,459],[right,459],wine)
     guide(c,[right,a[0][1]],[right,g.y],violet)
     fade(c,E(45.49,45.71,45.91,46.27),()=>eq(c,pct(value(d.F,t)),x+111,a[0][1]+29,32,violet))
     fade(c,E(46.27,46.56,46.8,46.92),()=>{
       eq(c,fix(d.e[1],5),g.X(d.e[1]),548,33,violet)
       eq(c,'−'+pct(d.err[2]),.5*(x+right),420,40,wine)
     })
   }
   fade(c,E(47.92,48.13,49.13,49.53),()=>{
     const p=g.p(t,value(B.F,t)),b=g.p(t,value(B.M,t))
     ruler(c,p,b,rose,4)
     glow(c,p,violet,6);glow(c,b,gold,6)
     guide(c,p,[p[0],g.y],rose)
     fade(c,at(zoom,.934,1),()=>{
       eq(c,'τ = 0.001',Math.max(p[0],280),554,32,rose)
       eq(c,'|ΔF| = '+fix(B.err[0],5),867,416,36,rose)
     })
   })
   fade(c,E(44.11,44.56,49.64,50.13),()=>{
     eq(c,'κ = 1,000',290,157,30,ink)
     fade(c,1-at(r%1,.04,.27),()=>eq(c,'N = '+d.n,989,157,30,ink))
   })
   fade(c,E(49.08,49.44,49.64,49.95),()=>{
     const a=1000/32
     ruler(c,[140,140],[140+a,140],wine)
     eq(c,'1 / 32',640,160,31,wine)
   })
 })
}
function mse(r){
 let sum=0
 for(let i=fit.lo;i<=fit.hi;i++)sum+=(series(i/1000,r)-fit.F[i])**2
 return sum/(fit.hi-fit.lo+1)
}
const objective=seq(133,i=>{const a=.425+i*(.725-.425)/132;return [a,mse(a)]})
function early(c,s){
 const {q,K,S,E}=s
 const a=E(50.85,51.73,53.61,54.62),reserve=E(51.56,52.07,53.91,54.73)
 const fitScan=S(51.81,52.82),rat=mix(1,fit.ratio,fitScan)
 const drawRatio=q<51.81?A.M:q>=52.82?fit.M:seq(601,i=>series(i/1000,rat))
 const slide=E(52.73,53.20,55.61,56.22),tail=E(55.69,56.36,56.94,57.64)
 const graphHeight=305-96*reserve-92*slide+53*tail
 const exposure=S(50.37,51.21)*(1-S(54.01,54.73))
 const bar=E(50.18,51.04,57.75,58.24)
 const g=graph(140,497-96*reserve-132*slide,1000-473*reserve,graphHeight,
   .47-.361*a-.014*tail,.301*tail,.827*tail,1-.042*tail)
 const [lo,hi]=[fit.lo/1000,fit.hi/1000]
 const sheet=S(57.64,58.07)
 const horizon=mix(.47,hi,exposure)
 const drawEnd=Math.min(g.max,horizon)
 if(q<57.69)plate(c,{x:140,w:1000,y:114-14*bar,h:62-27*bar,r:0})
 fade(c,1-sheet,()=>{
   axes(c,g)
   curve(c,g,fit.F,drawEnd)
   curve(c,g,drawRatio,drawEnd,q<51.81?gold:wine,[12,7],4)
   fade(c,exposure,()=>{
     const x=g.X(hi)
     rect(c,g.X(lo),g.y-g.h,x-g.X(lo),g.h,teal+'12')
     guide(c,[x,g.y-g.h],[x,g.y],teal)
     fade(c,E(51.18,51.59,52.84,53.12),()=>{
       for(const i of [fit.lo,fit.hi])glow(c,g.p(i/1000,fit.F[i]),teal,7)
       eq(c,'10% ≤ F ≤ 50%',g.x+.48*g.w,g.y-g.h+42,33,teal)
     })
     fade(c,E(51.74,52.04,52.71,53.12),()=>{
       for(let i=fit.lo;i<=fit.hi;i+=2){
         const x=g.X(i/1000),y=g.Y(fit.F[i])
         line(c,[x,y],[x,g.Y(drawRatio[i])],rose+'86',3)
       }
       const j=Math.round(mix(fit.lo,fit.hi,fitScan))
       const x1=g.X(j/1000),y=g.Y(fit.F[j]),d=g.Y(drawRatio[j])-y
       rect(c,x1,y,Math.abs(d),d,rose+'45')
       ruler(c,[x1,y],[x1,y+d],rose)
     })
   })
   fade(c,E(50.12,50.62,50.94,51.19),()=>{
     const t=K(50.03,.452,51.14,.095)
     const p=g.p(t,value(fit.F,t)),b=g.p(t,value(drawRatio,t))
     ruler(c,p,b,rose,4)
     glow(c,p,violet);glow(c,b,gold)
     eq(c,'D / Dₕ = ?',831,553,34,wine)
   })
   fade(c,E(51.70,52.10,52.8,53.00),()=>{
     const X=r=>768+364*(r-.425)/.30,Y=v=>396-52500*v
     const p=objective.map(([r,v])=>[X(r),Y(v)])
     path(c,[[768,167],[768,396],[1132,396]],grey,2.2)
     path(c,p,wine,3.5)
     const r=Math.min(.725,rat),y=Y(mse(r))
     if(rat<=.725)glow(c,[X(r),y],wine,7)
     eq(c,'Σ (ΔF)² / 88',968,137,32,wine)
     eq(c,'D / Dₕ = '+fix(rat,4),941,467,32,wine)
   })
   fade(c,slide,()=>{
     const release=S(53.86,54.84),timed=E(54.68,55.37,55.58,55.77)
     for(const [i,d] of fitted.entries()){
       const y=426+65*i,col=[teal,violet,wine][i]
       const e=d.early,w=471*e/.01
       const left=mix(315,140+1000*d.e[1]/.47,release),right=mix(315+w,140+1000*d.pred[1]/.47,release)
       const enter=S(52.87+i*.14,53.21+i*.14)
       eq(c,'κ = '+d.k,229,y,29,col)
       line(c,[left,y],[mix(left,right,enter),y],col,5)
       glow(c,[mix(left,right,enter),y],col,6)
       fade(c,E(53.00,53.22,53.75,54.05),()=>{
         guide(c,[786,y-24],[786,y+24],ink)
         eq(c,fix(e,5),891,y,29,col)
       })
       fade(c,release,()=>{
         fade(c,E(54.66,54.96,55.53,55.75),()=>guide(c,[left,g.Y(.9)],[left,y],col+'84',1.7))
         fade(c,timed,()=>eq(c,'+'+pct(d.err[2]),1110,y,31,col))
       })
     }
     fade(c,E(53.00,53.22,53.75,54.05),()=>eq(c,'0.01',786,374,28,ink))
   })
   fade(c,E(54.37,54.78,57.57,57.92),()=>{
     threshold(c,g,.9)
     const p=g.p(fit.e[1],.9),b=g.p(fit.pred[1],.9)
     const a=g.p(fit.e[1],value(fit.M,fit.e[1]))
     guide(c,p,add(p,0,g.y-p[1]),violet)
     guide(c,b,add(b,0,g.y-b[1]),wine)
     glow(c,p,violet);glow(c,b,wine)
     eq(c,'κ = 1,000     D / Dₕ = '+fix(fit.ratio,4),505,131,31,wine)
     fade(c,tail,()=>{
       const y=g.y-51
       ruler(c,[p[0],y],[b[0],y],wine)
       eq(c,'Δτ = '+fix(fit.pred[1]-fit.e[1],4),(p[0]+b[0])/2,g.y+44,32,wine)
       const u=S(56.01,56.73)
       path(c,[a,p,move(p,b,u)],rose,3)
       glow(c,a,rose,5.8);glow(c,move(p,b,u),rose,6)
       eq(c,'ΔF',p[0]+56,(p[1]+a[1])/2-3,28,rose)
     })
   })
   fade(c,E(57.54,57.68,57.87,58.07),()=>{
     const x=g.X(hi)
     guide(c,[x,g.y-g.h],[x,g.y],teal)
     word(c,s,'擬合','Fit',x-70,554,24,teal)
     word(c,s,'保留檢驗','Held out',x+178,554,24,wine)
   })
 })
}
function answer(c,s){
 const {S}=s
 const v=S(57.69,58.29),divide=S(58.67,59.37)
 const r=4*v+divide
 const y=100+92*v+246*divide,w=1000-345*divide,x=140
 const d=trial(1000,16)
 plate(c,{x,w,y,h:35+73*v,r})
 fade(c,S(58.01,58.3),()=>{
   fade(c,1-S(58.64,59.01),()=>{
     const g=graph(140,499,1000,258,.46)
     axes(c,g)
     const u=mix(.04,.46,S(57.96,58.61))
     pair(c,g,d,u,u<.46)
     threshold(c,g,.9)
     eq(c,'N = 16',344,557,34,violet)
     eq(c,'max ε ≤ 2%',926,557,34,teal)
     stamp(c,[779,555],'adequate',11)
   })
   fade(c,S(58.98,59.38),()=>{
     plate(c,{x,w:655,y:192,h:108,r:0})
     const X=t=>852+329*t/.4
     for(const [j,h] of [A,B].entries()){
       const y=j?408:197
       const u=S(59.13+.15*j,59.72+.14*j)
       const p=mix(X(0),X(h.e[1]),u)
       line(c,[X(0),y],[X(.4),y],rule,2.4)
       line(c,[X(0),y],[p,y],violet,4.6)
       glow(c,[p,y],violet,7)
       guide(c,[X(h.pred[1]),y-70],[X(h.pred[1]),y+26],gold,3)
       eq(c,'N = '+h.n,460,j?489:235,34,ink)
       fade(c,u,()=>eq(c,fix(h.e[1],5),p,y+54,29,violet))
     }
     eq(c,'τ₉₀',861,96,36,ink)
     eq(c,fix(B.pred[1],5),X(B.pred[1]),96,31,gold)
     eq(c,'Dₕ = 2 / 1,001',451,284,37,gold)
   })
 })
}

// The gap trace always starts at zero. For a very early maximum a linear
// detail view of the early grid is labelled with its own horizontal scale.
function experiment(c,s){
 const {contrast:k,periods:n,method,tau}=Object.assign({},defaults,s.params)
 const d=trial(k,n,method),col=cm[method],t=d.peak/1000
 const factor=dotColor[d.verdict]
 const g=graph(122,444,506,309,.6)
 const end=Math.min(.6,Math.max(.007,2.25*t))
 const right=graph(786,444,396,284,end,0,0,d.err[0]*1.15)
 plate(c,{x:122,y:90,w:506,h:43,r:Math.log2(n),solid:k===1?1:0})
 axes(c,g)
 threshold(c,g,.9,1,gold,false)
 eq(c,'90%',69,g.Y(.9),24,gold)
 pair(c,g,d,.6,false)
 const p=g.p(tau,value(d.F,tau)),v=g.p(tau,value(d.M,tau))
 guide(c,[p[0],g.y],[p[0],g.y-g.h],ink)
 ruler(c,p,v,rose,3)
 glow(c,p,violet,6.7);glow(c,v,col,5)
 eq(c,'τ = '+fix(tau,3),g.x+117,500,31,ink)
 eq(c,'|ΔF| = '+fix(value(d.gap,tau),5),g.x+380,500,30,rose)
 axes(c,right,1,'|ΔF|')
 const ps=section(right,d.gap)
 path(c,[[right.x,right.y],...ps,[right.X(end),right.y]],grad(c,[0,right.Y(d.err[0])],[0,right.y],rose+'55',rose+'09'),0)
 path(c,ps,rose,4)
 const u=right.p(t,d.err[0])
 guide(c,u,[u[0],right.y],rose)
 glow(c,u,rose)
 if(tau<end)ball(c,right.p(tau,value(d.gap,tau)),ink,4)
 eq(c,'max = '+fix(d.err[0],5),968,76,35,rose)
 eq(c,'0',right.x,482,26,grey);eq(c,fix(end,4),right.X(end),482,26,grey)
 eq(c,'τ = '+fix(t,3),963,511,27,rose)
 line(c,[115,569],[171,569],violet,4.1)
 word(c,s,'逐層','Resolved',190,569,24,violet,'left')
 line(c,[397,569],[454,569],col,4,style[method])
 word(c,s,...names[method],468,569,24,col,'left')
 stamp(c,[813,567],d.verdict,12)
 word(c,s,...labels[d.verdict],855,568,24,factor,'left')
}
export function draw(c,options){
 c.save();c.lineCap='round';c.lineJoin='round'
 if(options.params)experiment(c,options)
 else{
   const s=state(options),q=s.q
   if(q<7.19)opening(c,s)
   if(q>=7.19&&q<16.23)conservation(c,s)
   if(q>=15.57&&q<26.35)seriesLaw(c,s)
   if(q>=26.35&&q<35.06)clock(c,s)
   if(q>=35.06&&q<39.39)errors(c,s)
   if(q>=38.66&&q<44.30)outcomes(c,s)
   if(q>=43.85&&q<50.27)revisit(c,s)
   if(q>=50.27&&q<58.43)early(c,s)
   if(q>=57.69)answer(c,s)
 }
 c.restore()
}
