// Forty weighted places wind around KC and become the lesson's first ring.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {mass,weighted,fixed,total} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math
const blue='#365E4A'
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
const sample=(N,fn)=>Array.from({length:N},(_,j)=>fn(j/(N-1),j))
const gray='#d8c9bb'
const tau=2*PI,amber='#AA6810'
const radial=([x,y],a,r)=>[x+r*sin(tau*a),y-r*cos(tau*a)]
const O=[316,308],radius=168
const q=weighted(1/40,.05),bin=mass(40,q)
const yes=fixed[0][5],no=total-yes
function bead(g,p,col,r){
 dot(g,p,r,col)
 dot(g,[p[0]-r*.27,p[1]-r*.31],.248*r,paper+'CC')
}
function open(g,f,lang){
 const unwrap=step(f,.544,.929)
 const progress=step(f,.006,.65)
 const ringPoint=i=>{
   const a=i<=20?i/40:i/40-1
   const theta=tau*a*mix(.76,1,unwrap)
   const r=206+26*cos(2*theta)*sin(PI*progress)
   const p=[640+(r*1.76)*sin(theta),284-r*cos(theta)]
   return between(p,body.beadPoint(i),unwrap)
 }
 fade(g,1-step(f,.827,.973),()=>{
   for(let i=0;i<40;i++){
     const j=i%2===0?i/2:40-(i+1)/2
     const v=step(progress,.02*i,.02*i+.181)
     const p=ringPoint(j)
     const other=ringPoint((j+40+(j>20?1:-1))%40)
     const stage=between(j?other:[640,118],p,v)
     if(i>0&&v>0)line(g,other,stage,gray,2.4)
     fade(g,v,()=>{
       if(i%2&&j!==20){
         const a=ringPoint((j+1)%40)
         line(g,stage,a,blue+'70',4.5)
       }
       bead(g,stage,j?blue:amber,9.4)
     })
   }
   const last=step(f,.618,.946)
   fade(g,last,()=>line(g,ringPoint(19),ringPoint(20),gray,2.2))
   fade(g,step(f,.14,.43),()=>{
     const a=ringPoint(0)
     hoop(g,a,15+11*sin(PI*step(f,.41,.89)),gold,2.4)
   })
 })
 opening(g,f,body.landing,()=>paint(g,0,lang),blue)
}
function sector(g,o,r,p,col,width=7){
 if(p<=0)return
 g.lineWidth=width;g.strokeStyle=col;g.beginPath();g.arc(...o,r,-PI/2,-PI/2+tau*p);g.stroke()
}
function firstRound(g,u,v,w,lang){
 const withdraw=step(u,.039,.29)
 if(withdraw<1)fade(g,1-withdraw,()=>body.finalAnswer(g,{lang}))
 const back=step(u,0,.43)
 const pos=between([143,494-363/40],radial(O,0,radius),back)
 pos[0]-=113*sin(PI*back)
 if(u<.624)fade(g,step(u,0,.05)*(1-step(u,.43,.62)),()=>glow(g,pos,gold,8.4))
 const show=step(u,.116,.53)
 const turns=40*step(v,.036,.813)
 const n=Math.round(turns)
 const miss=(1-q)**n,m=step(v,.101,.368)
 fade(g,show*(1-step(w,0,.281)),()=>{
   const center=O
   hoop(g,center,radius,gray,2.5)
   for(let i=0;i<40;i++){
     const p=radial(center,i/40,radius)
     const f=step(u,.094+.003*i,.41+.003*i)
     const point=between(pos,p,f)
     bead(g,point,i?blue:amber,9.4)
   }
   const above=radial(center,0,radius)
   hoop(g,above,15+6*sin(PI*step(u,.22,.814)),gold,2.4)
   fade(g,m,()=>{
     hoop(g,O,radius+28,gray,5)
     sector(g,O,radius+28,miss,wine,7.4)
     glow(g,radial(O,miss,radius+28),wine,6.3)
   })
   fade(g,(1-step(v,.003,.108))*step(u,.32,.677),()=>{
     text(g,'40 q',316,273,34,blue)
     text(g,'≈ 1.049',316,343,43,gold)
     words(g,lang,'下一輪期望顆數','Expected next count',316,68,25,ink,433)
   })
   fade(g,m*(1-step(w,0,.104)),()=>{
     text(g,'(1 − q) ^ '+n,316,268,31,ink,'center','bold',281)
     text(g,(100*miss).toFixed(2)+'%',316,340,43,wine)
     words(g,lang,'每次都落空','No gold on any draw',316,64,25,wine,457)
   })
   const x=k=>615+88*k,y=p=>468-808*p
   const scale=step(u,.25,.719)
   line(g,[569,468],[1190,468],gray,2)
   for(let j=0;j<7;j++){
     const h=(j===6?bin.slice(6).reduce((a,b)=>a+b,0):bin[j])*scale
     const p=[x(j),y(h)]
     const col=j?blue:wine
     fade(g,1-(j?.73:0)*m,()=>{
       line(g,[x(j),468],p,col+'8A',16)
       glow(g,p,col,7)
     })
     text(g,j===6?'6+':String(j),x(j),506,25,col)
   }
   fade(g,scale,()=>{
     words(g,lang,'下一輪抽中金色的次數','Gold draws in the next round',880,562,23,ink,583)
     fade(g,1-step(v,.091,.42),()=>{
       const p=x(40*q)
       path(g,[[p,116],[p,467]],gold,2.3,[5,6])
       line(g,[p,115],[830,81],gold,2)
       text(g,'40 q',895,76,31,gold)
     })
     fade(g,step(v,.691,.93),()=>{
       const pt=[x(0),y(bin[0])]
       line(g,[pt[0]+8,pt[1]-8],[807,104],wine,2.3)
       text(g,'34.55%',942,87,38,wine)
     })
   })
 })
}
// The 2,500 points are grouped by their final outcome, without using
// the order or trajectories of any archived individual replicate.
const pitch=9.05
export function mark(j,shift=1){
 const col=j%50,row=Math.floor(j/50)
 const x=737+col*pitch
 return [x,92+pitch*row+(j<yes?-21:21)*shift]
}
function records(g,w,z,lang){
 const show=step(w,.038,.346),grow=step(w,.13,.841)
 const slide=step(z,.041,.719)
 const p=yes/total
 fade(g,show,()=>{
   const col=blue
   hoop(g,O,radius,gray,2)
   for(let i=0;i<40;i++){
     const a=radial(O,i/40,radius)
     bead(g,a,i?col:amber,9.3)
   }
   hoop(g,radial(O,0,radius),17,gold,2.6)
   fade(g,step(w,.118,.322),()=>{
     text(g,'N = 20',316,274,33,ink)
     text(g,'s = 0.05',316,339,34,gold)
   })
   fade(g,step(w,.123,.317)*(1-step(z,0,.244)),()=>{
     words(g,lang,'最終固定','Eventually fixed',316,65,27,gold,427)
     fade(g,step(w,.53,.84),()=>text(g,'238 / 2,500 = 9.52%',316,542,36,gold,'center','bold',524))
   })
   fade(g,slide,()=>{
     words(g,lang,'一顆金珠起步','One gold bead to start',316,66,25,ink,448)
     words(g,lang,'2,500 條路徑','2,500 histories',316,550,25,ink,421)
     const start=[O[0]+radius+17,O[1]]
     const track=(x,up)=>between(start,[711,up?91:351],x)
     for(const [up,c,label] of [[false,wine,['消失','Lost']],[true,gold,['固定','Fixed']]]){
       const end=track(1,up)
       const level=up?94:348
       const k=step(z,.04,.795)
       const pts=sample(59,u=>{
         const h=k*u
         const a=up?step(h,.348,1):step(h,0,1)
         return [mix(start[0],end[0],h),mix(start[1],level,a)]
       })
       path(g,pts,c,up?3.3:4.2)
       glow(g,pts.at(-1),c,6.3)
       const y=up?81:425
       words(g,lang,...label,566,y,24,c,161)
       text(g,up?'238':'2,262',566,y+54,31,c,'center','bold',169)
       text(g,up?'9.52%':'90.48%',566,y+97,29,c,'center','bold',169)
     }
   })
   const launch=[O[0]+radius,O[1]]
   for(let j=0;j<total;j++){
     const k=step(grow,.76*(j%50)/50,.24+.76*(j%50)/50)
     if(k<=0)continue
     const v=mark(j,slide)
     const a=between(launch,v,k)
     const color=j<yes?amber:wine
     dot(g,a,3.54,color)
   }
 })
}
function ending(g,t,lang){
 const frac=(a,b)=>unit((t-a)/(b-a))
 const u=frac(A,B),v=frac(B,C),w=frac(C,D),z=frac(D,F)
 g.lineJoin=g.lineCap='round'
 if(w<.29)firstRound(g,u,v,w,lang)
 if(w>.037)records(g,w,z,lang)
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
