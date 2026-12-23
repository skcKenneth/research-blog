// The marked valve initiates the teaching example. The closing compares
// three numerical endpoints with the same one-way IVP at the same horizon.
import {opening,step,mix,line,fade,dot,glow,text,wine,ink,paper,gold,teal,pale,red,unit} from './identity.mjs'
import * as body from './body/scene.mjs'
import {solve} from './body/dataModel.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const lab=body.lab,nativePalette=true
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {sin,cos,PI,max,min,abs}=Math,T=2*PI
const rail='#AC998A',colors=[teal,gold],dimmer='#5E5256'
const xy=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const W=(u,a,b,c,d)=>step(u,a,b)*(1-step(u,c,d))
const f=(v,n=3)=>(abs(v)<.5*10**-n?0:v).toFixed(n).replace('-','−')
const H=1.5,[exact,euler,,back,clip]=solve(H)
const gap=back.a-exact.a
function path(g,fn,n,col,w=2){
 g.beginPath()
 for(let k=0;k<=n;k++)g[k?'lineTo':'moveTo'](...fn(k/n))
 if(w===0){g.closePath();g.fillStyle=col;g.fill()}
 else {g.lineWidth=w;g.strokeStyle=col;g.stroke()}
}
function ring(g,p,r,c,w=2){
 g.beginPath();g.arc(...p,r,0,T);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function arrow(g,p,b,c,w=3){
 const angle=Math.atan2(b[1]-p[1],b[0]-p[0])
 const len=min(11,.4*Math.hypot(p[0]-b[0],p[1]-b[1]))
 if(len<.2)return
 line(g,p,b,c,w)
 for(const a of [-.52,.52])line(g,b,[b[0]-len*cos(angle+a),b[1]-len*sin(angle+a)],c,w)
}
function pair(g,lang,zh,en,y,col=ink){
 if(lang!=='en')text(g,zh,640,lang==='both'?y-16:y,27,col,'center','bold',370)
 if(lang!=='zh')text(g,en,640,lang==='both'?y+16:y,26,col,'center','sans',370)
}
// Split the arc into two U-shaped glasses and draw the pipe right up to
// its closed valve. The body, not the signature, opens it and moves water.
function question(g,f,lang){
 opening(g,f,[640,337],()=>stock(g,0,lang),teal)
 const draw=step(f,.321,.589),depart=step(f,.62,.885)
 for(const j of [0,1]){
   const s=j?1:-1,x=j?934:346,col=colors[j]
   const arc=v=>{
     const t=draw*v,a=PI*(1.57+.86*t)
     const start=[640+157*s*cos(a),293+157*sin(a)]
     const rim=t<.4?[x+s*97,mix(94,381,t/.4)]:t<.6?[x+s*97*cos(PI*(t-.4)*5),381+10.48*sin(PI*(t-.4)*5)]:[x-s*97,mix(381,94,(t-.6)*2.5)]
     return xy(start,rim,depart)
   }
   fade(g,W(f,.32,.383,.848,.983),()=>{
     path(g,arc,160,col,2.85)
     dot(g,arc(1),5,col)
   })
   fade(g,W(f,.745,.824,.919,.986),()=>{
     const start=[640+197*s,337],p=xy(start,[640+19*s,337],step(f,.775,.927))
     line(g,start,p,col,3.2);glow(g,p,col,4)
   })
 }
}
// Reuse the exact dimensions of the last two body glasses. The lower
// hatching only denotes an algebraic deficit. No liquid flows below zero.
function glass(g,j,pose,value,ref=0,reference=0){
 const {x,base,r,scale,cap}=pose,hi=base-scale*cap,surface=base-scale*value
 const oval=(y,m=1)=>t=>[x+r*cos(T*t),y+m*r*.108*sin(T*t)]
 const c=colors[j]
 for(const p of [x-r,x+r])line(g,[p,hi],[p,base],dimmer,2.7)
 for(let i=0;i<=Math.floor(cap*4);i++){
   const y=base-scale*i*.25
   line(g,[x-r,y],[x-r+(i%4?8:17),y],dimmer,1.5)
 }
 path(g,oval(hi),50,rail,2)
 path(g,oval(base),32,paper,0)
 if(value>1e-9){
   path(g,t=>t<=.5?oval(base)(t):oval(surface)(t),48,c+'3E',0)
   for(const d of [-.84,.84])fade(g,.37,()=>line(g,[x+d*r,base],[x+d*r,surface],paper,5))
   fade(g,min(1,8*value),()=>{
     path(g,oval(surface),48,c+'5B',0)
     path(g,oval(surface),48,c,2.5)
     path(g,t=>oval(surface,.78)(.57+.22*t),16,paper,2.5)
   })
 }else if(value<0){
   g.fillStyle=red+'19';g.fillRect(x-r,base,2*r,surface-base)
   for(let y=base+6;y<surface-2;y+=8)line(g,[x-r+3,y],[x+r-3,y],red,2.4)
   for(const p of [x-r,x+r])line(g,[p,base],[p,surface],red,2,[7,7])
   line(g,[x-r,surface],[x+r,surface],red,3.5)
 }
 path(g,oval(base),48,dimmer,2.1)
 line(g,[x-r-14,base],[x+r+14,base],ink,2.2)
 fade(g,reference,()=>{
   const y=base-scale*ref
   line(g,[x-r-8,y],[x+r+8,y],ink,2.2,[7,8])
   dot(g,[x+r+8,y],5.75,ink)
   dot(g,[x+r+8,y],4.5,paper)
 })
 dot(g,[x+r,surface],7.1,paper)
 dot(g,[x+r,surface],5.6,value<0?red:c)
}
function geometry(j,u){
 return {x:mix(j?403:166,j?963:317,u),base:mix(330,378,u),r:mix(69,97,u),scale:mix(221/H,176,u),cap:mix(1.5,1.62,u)}
}
function exchange(g,lang,a){
 // Return the two endpoint marks to the same two readings in glass A.
 const k=step(a,.022,.288)
 fade(g,1-step(a,.032,.113),()=>stock(g,original.duration-.00001,lang))
 for(const [j,r] of [exact,back].entries()){
   const from=[1151,438-283*r.a],p=geometry(0,k)
   const to=[p.x+p.r,p.base-p.scale*r.a],col=j?teal:wine
   const route=u=>{
     const q=xy(from,to,u)
     return [q[0],q[1]-(j?145:74)*sin(PI*u)]
   }
   fade(g,W(a,.004,.066,.248,.344),()=>{
     path(g,t=>route(k*t),96,col+'AB',2.6)
     glow(g,route(k),col,6.4)
   })
 }
}
// Add B first, then A, retaining direction when A is negative. The gold
// 1.5-cup stroke stays fixed during clipping. Only its cancellation goes.
const sumX=v=>440+265*v
function sum(g,values,show,emphasis,excess,check){
 const y=479,x=sumX(0),end=sumX(values.b),total=sumX(values.a+values.b),one=sumX(1)
 const left=values.a<0?red:teal
 fade(g,show,()=>{
   line(g,[x,y],[end,y],gold,7)
   arrow(g,[end,y-12],[total,y-12],left,4.6)
   line(g,[one,y-33],[one,y+18],ink,2.6)
   text(g,'1',one,y+39,27,ink)
   fade(g,emphasis,()=>text(g,f(values.a,2)+' + '+f(values.b,2)+' = '+f(values.a+values.b,2),640,562,35,abs(values.a+values.b-1)>.001?red:ink))
   fade(g,excess,()=>{
     const z=sumX(clip.total),h=y-45
     line(g,[one,h],[z,h],red,3)
     for(const X of [one,z])line(g,[X,h+7],[X,h-7],red,2.8)
     text(g,'+0.50',(one+z)/2,h-32,31,red)
   })
   fade(g,check,()=>glow(g,[one,y],teal,6))
 })
}
function discrepancy(g,t,d){
 // Parallel boundaries transport precisely the same height from A to B.
 // This is a comparison of errors, never another numerical step.
 const land=step(d,.008,.29),detail=step(d,.45,.90),pulse=W(t,F+.15,F+1.05,F+1.87,F+3.31)
 const yA=378-176*back.a,yB=378-176*exact.b,L=176*gap
 const a=444,b=836
 const band=u=>[mix(a,b,u),mix(yA,yB,u)]
 fade(g,land,()=>{
   for(const j of [0,1]){
     const x=j?963:317,r=j?exact.b:exact.a,y=378-176*r
     const l=j?x+106:x-106,w=j?1146:134
     line(g,[l,y],[w,y],pale,2.2,[4,5])
     text(g,f(r),w,y-25,29,ink)
   }
   fade(g,step(d,.126,.224),()=>text(g,'exp(−1.5) ≈ '+f(exact.a),640,131,32,ink))
 })
 const measured=step(d,.21,.57)
 fade(g,measured,()=>{
   for(const j of [0,1]){
     const x=j?963:317,y=j?yB:yA
     const z=j?b:a
     const col=j?gold:teal
     g.fillStyle=wine+'1E'
     g.fillRect(x-96,y,192,L)
     // Equal hatching pitch on both sides permits direct height comparison.
     for(let k=-95;k<94;k+=11){
       const width=min(19,95-k)
       line(g,[x+k,y+L],[x+k+width,y+L-width*L/19],wine+'AA',1.65)
     }
     for(const dy of [0,L])line(g,[x+(j?-97:97),y+dy],[z,y+dy],col,2.2)
     arrow(g,[z,y+(j?0:L)],[z,y+(j?L:0)],wine,3.7)
   }
 })
 fade(g,detail,()=>{
   for(const off of [0,L]){
     const from=[a,yA+off],to=[b,yB+off]
     line(g,from,xy(from,to,detail),wine,1.9,[6,8])
   }
   const u=step(d,.475,.877)
   const stroke=t=>{
     const [x,y]=band(t)
     line(g,[x,y],[x,y+L],wine,4.5)
     for(const dy of [0,L])dot(g,[x,y+dy],4.1,wine)
   }
   fade(g,1-step(d,.87,.99),()=>stroke(u))
   fade(g,pulse,()=>stroke(1-step(t,F+.13,F+2.86)))
   text(g,'ΔA ≈ +'+f(gap),640,202,38,wine)
   text(g,'ΔB ≈ −'+f(gap),640,364,32,pale)
 })
}
function finish(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 const move=step(a,.11,.288),rewind=step(a,.288,.38),fly=step(a,.38,.766)
 const trim=step(b,.065,.565),renew=step(c,.009,.316),grow=step(c,.316,.756)
 // One fresh initial state for each of the two methods. Hide interpolated
 // labels while setting A,B back to 1,0 before applying backward Euler.
 const h=a<.38?H*(1-rewind):b<1?H*fly:c<.316?H*(1-renew):H*grow
 const v=a<.38?solve(h)[3]:b<=0?solve(h)[1]:c<=0?{a:mix(euler.a,clip.a,trim),b:clip.b}:
         c<.316?{a:renew,b:clip.b*(1-renew)}:solve(h)[3]
 if(a<.32)exchange(g,lang,a)
 const label=step(a,.094,.264)*(1-W(c,.004,.041,.295,.361))
 const stable=label*(1-W(b,.038,.119,.505,.61))*(1-W(a,.249,.286,.381,.414))
 const through=step(a,.141,.314)
 const refs=1-step(a,.132,.231)+step(d,.01,.278)
 for(const j of [0,1]){
   const p=geometry(j,move),value=j?v.b:v.a
   fade(g,step(a,.024,.098),()=>{
     glass(g,j,p,value,j?exact.b:exact.a,refs)
     fade(g,stable,()=>text(g,'AB'[j]+' = '+f(value),p.x,53,33,value<0?red:colors[j]))
   })
 }
 fade(g,through,()=>{
   fade(g,label*step(a,.29,.37),()=>text(g,'h = '+f(h,2),640,53,34,ink))
   const fw=step(a,.343,.429)*(1-step(b,.005,.088))
   fade(g,fw,()=>{
     pair(g,lang,'前向歐拉法','Forward Euler',139,red)
     text(g,'A = 1 − h',640,243,38,red)
     text(g,'B = h',640,305,35,gold)
   })
   fade(g,step(b,.078,.237)*(1-step(c,0,.059)),()=>{
     pair(g,lang,'截斷','Clipping',139,red)
     text(g,'max(0, −0.50) = 0',640,234,34,wine)
     text(g,'B = 1.50',640,311,34,gold)
   })
   const backward=step(c,.163,.342)*(1-step(d,.009,.156))
   fade(g,backward,()=>{
     pair(g,lang,'後向歐拉法','Backward Euler',141,teal)
     text(g,'A = 1 / (1 + h)',640,242,36,teal)
     text(g,'B = 1 − A',640,308,34,gold)
   })
   const zero=step(a,.357,.505)*(1-step(d,.039,.198))
   fade(g,zero,()=>{
     line(g,[178,378],[1102,378],rail,1.7,[6,8])
     text(g,'0',142,378,28,pale)
   })
   // Project the signed debt from the left cup to the exact length that
   // would disappear from the total if the clip were left undone.
   const to=step(a,.713,.956),amt=abs(euler.a)*(1-trim)
   fade(g,step(a,.69,.861)*(1-trim),()=>{
     for(const s of [0,1]){
       const p=[414,378+176*amt*s],r=[sumX(euler.b-amt*s),467]
       line(g,p,xy(p,r,to),red+'94',1.8,[5,7])
     }
   })
   sum(g,v,step(a,.656,.837)*(1-W(c,.002,.095,.263,.507)),
       stable*step(a,.764,.902)*(1-W(c,.002,.076,.682,.778)),
       step(b,.484,.791)*(1-step(c,0,.075)),
       W(d,.24,.34,.426,.57))
   fade(g,step(d,.309,.465),()=>{
     text(g,'A ≥ 0',317,500,30,teal)
     text(g,'B ≥ 0',963,500,30,teal)
   })
   if(d>0)discrepancy(g,t,d)
 })
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return question(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 g.lineCap='round';g.lineJoin='round'
 finish(g,s.t-cut,s.lang)
}
