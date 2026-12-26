// The bent line is the first 26 units of the simulated domain. Its outer
// traces are later profiles. Only the first profile unrolls into the film.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {trial,held,frame,level} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math
const blue='#00647A'
const between=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)]
function words(g,lang,z,e,x,y,size=26,col=ink,width=350){
 if(lang!=='en')text(g,z,x,y-(lang==='both'?size*.67:0),size,col,'center','bold',width)
 if(lang!=='zh')text(g,e,x,y+(lang==='both'?size*.63:0),size,col,'center','bold',width)
}
function hoop(g,p,r,col,w=2){
 g.beginPath();g.arc(...p,r,0,2*PI);g.lineWidth=w;g.strokeStyle=col;g.stroke()
}
function bracket(g,x,X,y,col=gold){
 line(g,[x,y],[X,y],col,3)
 for(const xx of [x,X])line(g,[xx,y-8],[xx,y+8],col,2.7)
}
function path(g,pts,col,w,dash=[]){
 if(pts.length<2)return
 g.save()
 g.setLineDash(dash)
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.lineWidth=w
 g.beginPath();g.moveTo(...pts[0])
 for(let k=1;k<pts.length;k++)g.lineTo(...pts[k])
 g.stroke()
 g.restore()
}
function open(g,f,lang){
 const a=trial(0,1)
 const unroll=step(f,.612,.936)
 for(let i=3;i>=0;i--){
   const arrive=step(f,.027+i*.069,.457+i*.066)
   const light=i?(.86-i*.124)*(1-step(f,.55+i*.031,.745+i*.023)):1-step(f,.891,.975)
   const now=a.frames[i*15]
   const place=(x,u)=>{
     const angle=mix(-2.126,2.126,x/26)
     const radius=168+i*22+u*19.6
     const p=[640+1.58*radius*sin(angle),293-radius*cos(angle)]
     const q=[112+1056*x/26,402-236*u]
     return between(p,q,unroll)
   }
   const pts=[],foot=[],pos=52*arrive
   const color=i?blue:wine
   fade(g,light*step(arrive,0,.034),()=>{
     for(let j=0;j<=Math.ceil(pos);j++){
       const s=Math.min(j,pos),k=Math.floor(s),u=mix(now.u[k],now.u[k+1],s-k)
       const q=place(s*.5,u),h=place(s*.5,0)
       pts.push(q);foot.push(h)
       if(j%2===0){
         line(g,q,h,color+'58',1.7)
         if(!i)dot(g,h,2.3,pale+'87')
       }
     }
     path(g,foot,color+'50',1.5)
     path(g,pts,color,i?2.4:4.65+unroll)
     if(arrive>0&&arrive<1)glow(g,pts.at(-1),i?blue:wine,i?3.8:6)
     if(arrive>.289){
       let p=14
       for(let j=14;j<=52;j++)if(now.u[j]>=level)p=j
       fade(g,step(arrive,p/52,p/52+.036),()=>glow(g,place(p*.5,now.u[p]),color,i?4:7.7))
     }
   })
 }
 opening(g,f,body.landing,()=>paint(g,0,lang),blue)
}
const representative=()=>trial(0,1,1,100)
const [,local,global]=held
const left=318,right=1150
const mark=(j,i)=>{
 const a=PI*mix(-.862,.862,j/89),r=211+i*36
 return [640+1.42*r*sin(a),297-r*cos(a)]
}
const row=(j,i)=>[left+(right-left)*j/89,164+i*203]
const X=t=>137+1011*(t-70)/30,Y=u=>456-322*u
const traceValue=(a,t)=>a.line[Math.round(t/a.dt)]
function counting(g,u,v,w,lang){
 const opacity=1-step(u,.014,.183)
 if(opacity>0)fade(g,opacity,()=>body.finalAnswer(g,{lang}))
 if(u<.014)return
 const a=representative()
 const last=frame(a,85)
 const unfold=step(v,.103,.511)
 const appear=step(u,.014,.188)
 const spin=step(u,.052,.537)
 const order=step(u,.293,.77)
 const leave=step(w,.005,.295)
 // Each marker starts on the crest. Once collected the marks represent
 // sorted counts for the two methods, without pairing individual cases.
 for(const i of [1,0]){
   const cohort=i?global:local
   const col=i?blue:wine
   const stretch=step(v,.421,.732)
   const shown=i?step(v,0,.167):1
   const y=164+i*203
   const costX=mix(left,right,cohort.cost/global.cost)
   const flow=i?step(v,.017,.214):1
   for(let j=0;j<90;j++){
     const k=160*j/89,n=Math.floor(k)
     const high=mix(last.u[n],last.u[Math.min(160,n+1)],k-n)
     const from=[100+1070*j/89,394-213*high]
     const target=between(mark(j,0),mark(j,i),flow)
     const advance=step(spin,.16*j/89,.835+.16*j/89)
     const p=between(between(from,target,advance),row(j,i),unfold)
     const lost=j>=cohort.quiet
     const r=mix(6.4,3.44,unfold)
     const tick=step(order,.8*j/89,.18+.8*j/89)
     const fill=i?flow:tick
     const alpha=appear*shown*(1-leave)
     fade(g,alpha,()=>{
       if(!lost){
         dot(g,p,r,paper)
         hoop(g,p,r,col,1.4)
         if(fill>.001)dot(g,p,r*fill,col)
       }else{
         hoop(g,p,r+1,gold,2.2)
         if(fill>.001)hoop(g,p,r+6*sin(fill*PI),gold,1.4)
       }
     })
   }
   fade(g,step(unfold,.71,1)*(1-step(w,.004,.18)),()=>{
     words(g,lang,i?'全域周期作用':'局部脈衝',i?'Periodic global':'Local pulse',172,y,26,col,228)
     text(g,cohort.quiet+' / 90',697,y-60,40,col)
     const l=mix(left,costX,stretch)
     line(g,[left,y+53],[l,y+53],col,8)
     dot(g,[l,y+53],7.8,col)
     text(g,'E',226,y+68,30,col)
     fade(g,step(stretch,.53,.95),()=>{
       text(g,cohort.cost.toFixed(3),i?1067:490,y+87,30,col)
     })
   })
 }
 const duration=1-step(v,.042,.317)
 fade(g,step(spin,.41,.86)*duration,()=>{
   words(g,lang,'局部脈衝','Local pulse',640,209,29,wine,404)
   text(g,'85 / 90',640,293,61,wine)
   words(g,lang,'整段低於門檻','Below throughout',640,386,26,pale,385)
 })
 fade(g,step(order,.85,1)*(1-step(v,0,.165)),()=>{
   const pos=mark(87,0)
   path(g,[[pos[0]+18,pos[1]+10],[951,pos[1]+10],[992,425]],gold,2.3,[5,5])
   text(g,'5',1080,320,47,gold)
   words(g,lang,'達門檻','Reached cutoff',1080,391,23,gold,268)
 })
 const basis=step(v,.681,.99)
 const unitCost=(right-left)*local.cost/global.cost
 fade(g,step(v,.584,.797)*(1-step(w,.038,.245)),()=>{
   for(let j=0;j<7;j++){
     const grow=step(basis,.72*j/6,.72*j/6+.28)
     if(grow===0)continue
     const x=left+unitCost*j
     line(g,[x+5,511],[x+5+(unitCost-10)*grow,511],wine,6.7)
     dot(g,[x+5+(unitCost-10)*grow,511],4.8,wine)
   }
   text(g,'7 ×',236,510,31,wine)
   fade(g,step(v,.829,.967),()=>text(g,'4.183 / 29.428   ≈   1 / 7',674,564,31,ink))
 })
 // Let the global baseline stretch into the new time axis.
 fade(g,step(w,0,.138)*(1-step(w,.297,.432)),()=>{
   const q=step(w,.063,.384)
   line(g,between([left,420],[X(70),Y(0)],q),between([right,420],[X(100),Y(0)],q),blue,8-6*q)
 })
}

// Keep the original local history underneath the continuation. The
// untreated comparison ends at 85. Its curve stops at that boundary.
function continuation(g,w,z,lang){
 const a=representative(),bare=trial(0,0)
 const reach=step(w,.296,.496),extend=step(w,.54,.932),beyond=step(z,.037,.788)
 const t=70+15*reach+5*extend+10*beyond
 const now=Math.round(t/a.dt)*a.dt
 const x=X(now),end=[x,Y(traceValue(a,now))]
 const gate=Y(level),cut=X(85),cross=X(a.pass)
 const col=now<90?wine:blue
 const plot=(sim,t0,t1,color,width,dash=[])=>{
   if(t1<=t0)return
   const pts=[]
   for(let i=Math.round(t0/sim.dt);i<=Math.round(t1/sim.dt);i++){
     pts.push([X(i*sim.dt),Y(sim.line[i])])
   }
   path(g,pts,color,width,dash)
 }
 const axis=step(w,.17,.391)
 fade(g,axis,()=>{
   g.fillStyle=blue+'0D'
   g.fillRect(X(70),gate,cut-X(70),456-gate)
   line(g,[X(70),456],[X(100),456],pale,2.1)
   line(g,[X(70),gate],[X(100),gate],gold,2.5,[8,6])
   line(g,[cut,131],[cut,472],pale,2.25,[7,6])
   text(g,'u(48,t)',136,65,30,ink,'left')
   text(g,'0.45',116,gate,26,gold,'right')
   text(g,'t',1185,456,30,ink)
   text(g,'70',X(70),494,24,pale)
   text(g,'85',cut,494,29,wine)
   text(g,'100',X(100),494,24,pale)
   words(g,lang,'開場例子','Opening example',644,68,27,ink,421)
 })
 const end0=Y(traceValue(a,85)),end1=Y(traceValue(a,90))
 fade(g,step(w,.317,.449),()=>{
   plot(a,70,Math.min(85,now),wine,5.7)
   if(now>85)plot(a,85,now,blue,5.7)
   glow(g,end,col,8.3)
 })
 fade(g,step(w,.402,.537),()=>{
   glow(g,[cut,end0],wine,7.3)
   text(g,traceValue(a,85).toFixed(3),cut-67,end0-30,29,wine)
   const len=mix(cut,cross,extend)
   if(len>cut+1)bracket(g,cut,len,539,blue)
   fade(g,step(extend,.31,.84),()=>text(g,'+ 5',mix(cut,cross,.5),574,28,blue))
 })
 fade(g,step(extend,.726,.964),()=>{
   line(g,[cross,end1],[cross,472],blue,2.2,[7,6])
   text(g,'90',cross,494,29,blue)
   hoop(g,[cross,end1],14.6,blue,2.9)
   dot(g,[cross,end1],7.4,blue)
   text(g,traceValue(a,90).toFixed(3),cross-72,end1-48,29,blue)
 })
 // Show the earlier crossing on the original unforced example. The
 // narrower bracket below the axis still measures 85 to 90 only.
 const reveal=step(z,.072,.473)
 const edge=70+15*reveal
 const delta=step(z,.459,.945)
 fade(g,step(z,.019,.236),()=>{
   plot(bare,70,edge,pale,3.8,[10,6])
   const p=[X(edge),Y(traceValue(bare,edge))]
   dot(g,p,6.2,pale)
   if(edge>=bare.pass)hoop(g,[X(bare.pass),Y(traceValue(bare,bare.pass))],10.3,pale,2.5)
 })
 fade(g,step(z,.132,.365),()=>{
   words(g,lang,'無作用','No pulse',303,177,26,pale,253)
   line(g,[392,195],[X(81),Y(traceValue(bare,81))],pale,1.9,[5,5])
 })
 fade(g,step(z,.317,.624),()=>{
   words(g,lang,'局部脈衝','Local pulse',1043,365,27,blue,317)
   const spot=[X(91),Y(traceValue(a,91))]
   path(g,[[990,316],[965,spot[1]],spot],blue,2.2,[5,6])
 })
 fade(g,step(z,.446,.697),()=>{
   const q=mix(X(bare.pass),cross,delta)
   line(g,[X(bare.pass),gate],[q,gate],gold,4)
   if(delta<.999)glow(g,[q,gate],gold,5.8)
   for(const xx of [X(bare.pass),cross])hoop(g,[xx,gate],13+9*sin(PI*delta),gold,2.25)
 })
}
function ending(g,t,lang){
 const frac=(a,b)=>unit((t-a)/(b-a))
 const u=frac(A,B),v=frac(B,C),w=frac(C,D),z=frac(D,F)
 g.lineJoin=g.lineCap='round'
 if(w<.44)counting(g,u,v,w,lang)
 if(w>.168)continuation(g,w,z,lang)
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
