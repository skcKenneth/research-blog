// The pen becomes a coolant pointer. Keep that dial fixed on the way
// back from the three roots to the original pair of concentration starts.
import {opening,step,mix,unit,fade,line,dot,glow,text,wine,gold,ink,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {material,base,fold,starts,rhs} from './body/data-model.mjs'
import {tracks} from './body/data-traces.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {cos,sin,PI,hypot,floor,min}=Math,tau=PI*2
const cold='#135E82',hot='#9B4421',ash='#625659',mist='#AB9E8D'
const move=(p,x,y)=>[p[0]+x,p[1]+y]
const blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k))
const span=(z,a,b,c,d)=>step(z,a,b)*(1-step(z,c,d))
const Y=t=>307-75*t,K=x=>829+560*(x-.5)
const xy=([x,t])=>[K(x),Y(t)]
const anchor=body.dialTip(-4)
const colors=[cold,hot]
const gap=base[2]-base[0]
const number=n=>n.toFixed(3).replace('-','−')
function curve(g,f,k,c,w=2,dash=[],n=128){
 if(k<=0)return
 g.save();g.lineJoin='round';g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.setLineDash(dash)
 g.beginPath();g.moveTo(...f(0))
 for(let i=1;i<=n;i++)g.lineTo(...f(k*i/n))
 g.stroke();g.restore()
}
const circle=(g,p,r,c,w=2)=>curve(g,x=>move(p,r*cos(tau*x),r*sin(tau*x)),1,c,w,[],48)
function label(g,s,x,y,col,n=32,max=376){
 text(g,s,x,y,n,col,'center','bold',max)
}
function pair(g,lang,z,e,x,y,col,n=26,max=360){
 if(lang!=='en')label(g,z,x,y-(lang==='both'?16:0),col,n,max)
 if(lang!=='zh')label(g,e,x,y+(lang==='both'?16:0),col,n-1,max)
}
function pointer(g,a,b,col,w=3){
 const h=hypot(b[0]-a[0],b[1]-a[1]);if(h<1)return
 const d=min(.45,15/h),x=(b[0]-a[0])*d,y=(b[1]-a[1])*d
 line(g,a,move(b,-x*.63,-y*.63),col,w)
 g.beginPath();g.moveTo(...b)
 g.lineTo(...move(b,-x-y*.47,-y+x*.47))
 g.lineTo(...move(b,-x+y*.47,-y-x*.47))
 g.closePath();g.fillStyle=col;g.fill()
}
function launch(g,v,lang){
 opening(g,v,anchor,()=>{
   // The two right-hand marks appear only after their trails arrive.
   if(v>.978)return stock(g,0,lang)
   g.save();g.beginPath();g.rect(0,0,500,600);g.clip();stock(g,0,lang);g.restore()
   fade(g,step(v,.911,.976),()=>{
     g.save();g.beginPath();g.rect(500,0,780,600);g.clip();stock(g,0,lang);g.restore()
   })
 },hot)
 // A calibrated arc surrounding KC turns through a quarter circle.
 // At the landing it coincides point-for-point with the actual dial.
 const u=step(v,.588,.901),h=step(v,.299,.607)
 const center=blend([640,293],body.center,u)
 const tick=(i,r=0)=>{
   const a=PI*((i-20)*.0375-.5*(1-u)),R=mix(163,135,u)+r
   return move(center,R*sin(a),-R*cos(a))
 }
 fade(g,span(v,.303,.472,.861,.982),()=>{
   curve(g,t=>tick(40*t),h,hot,2.5)
   for(let j=0;j<=40;j++){
     if(h*40<j)break
     const major=j%10===0
     line(g,tick(j,major?-15:-7),tick(j,7),major?wine:mist,major?3.4:1.8)
   }
   const k=step(v,.695,.894)
   fade(g,k,()=>{
     pointer(g,center,blend(center,tick(20,-24),k),wine,6)
     dot(g,center,10,wine)
   })
 })
 // Two equal-height trails take the viewer to the opening dots.
 fade(g,span(v,.685,.755,.911,.977),()=>{
   const start=[624,310]
   for(let i=0;i<2;i++){
     const w=step(v,.693+.012*i,.924+.012*i)
     const dest=[826+(i?59:-59),Y(0)]
     const point=f=>move(blend(start,dest,f),0,(i?1:-1)*45*sin(PI*f))
     curve(g,point,w,colors[i],2.4)
     glow(g,point(w),colors[i],8)
   }
 })
}
// Keep the dial, needle and y axis of the exact last frame. Release
// only the old annotations where the new geometry will move.
function background(g,lang,a){
 const rest=()=>stock(g,original.duration-.00001,lang)
 if(a<=.006)return rest()
 const clip=(live)=>{
   g.save();g.beginPath()
   if(live){g.rect(0,0,490,367);g.rect(395,367,95,232)}
   else{g.rect(490,0,790,600);g.rect(0,367,395,233)}
   g.clip();rest();g.restore()
 }
 clip(true)
 fade(g,1-step(a,.009,.195),()=>clip(false))
}
const trip=(row,z)=>{
 const n=row.length-1,i=min(floor(z*n),n-1)
 return blend(row[i],row[i+1],z*n-i)
}
const thermal=(t,ratio,slim)=>{
 const [x,y]=body.coordinate(t)
 return [mix(x,K(material(t)),ratio)+(829-x)*.50*slim,y]
}
function saddle(g,p,k=9){
 dot(g,p,k+3,paper)
 line(g,move(p,-k,-k),move(p,k,k),wine,4.2)
 line(g,move(p,-k,k),move(p,k,-k),wine,4.2)
}
function answer(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 background(g,lang,a)
 if(a<=.006)return
 const enter=step(a,.1,.545),leave=step(d,.022,.562)
 const f=enter*(1-leave)
 // Re-express the same equilibrium as x(T), then return with a
 // compressed horizontal Tc scale to make room for an attached answer.
 const pivot=T=>thermal(T,f,leave)
 const show=step(a,.065,.185),sweep=step(a,.335,.842)
 const roll=1-step(d,.003,.21)
 const start=xy(starts[4])
 fade(g,show,()=>{
   fade(g,1-.85*f,()=>{
     for(const [u,v,col,dash] of [[-2.9,-fold,cold,[]],[-fold,fold,wine,[10,7]],[fold,2.9,hot,[]]])
       curve(g,s=>pivot(mix(u,v,s)),1,col,4.6,dash)
     for(const T of [-fold,fold])dot(g,pivot(T),6,gold)
   })
   fade(g,1-f,()=>line(g,[829,Y(-3)],[829,Y(3)],gold,2.9,[7,6]))
   for(const T of [base[0],base[2]]){
     const p=pivot(T)
     dot(g,p,11,paper)
     circle(g,p,9,T<0?cold:hot,2.7)
   }
   saddle(g,start)
 })
 const line0=i=>blend(start,xy(starts[i]),sweep)
 fade(g,step(a,.333,.54)*roll,()=>{
   for(const i of [0,1]){
     const p=line0(i)
     line(g,move(start,i?22:-22,0),p,mist,2,[5,7])
     circle(g,p,9,colors[i],3)
     fade(g,step(a,.612,.875),()=>label(g,'x = '+i,p[0],p[1]+(i?54:-54),colors[i],29))
   }
   fade(g,step(a,.45,.74)*(1-step(b,.035,.245)),()=>label(g,'T = 0',829,250,ink,33))
 })
 const work=step(a,.35,.57)*roll
 for(const i of [0,1]){
   const run=step(b,i?.383:.015,i?1:.807),u=run**1.56
   const row=tracks[i],col=colors[i]
   const z0=line0(i),position=v=>blend(start,xy(trip(row,v)),sweep)
   const p=position(u)
   fade(g,work,()=>{
      curve(g,position,u,col,4.8,[],205)
      // The first velocities at x=0 and x=1 are exact opposites.
      const rate=rhs(...starts[i],-4)[1]
      const l=span(b,i?.32:.003,i?.45:.079,i?.58:.24,i?.72:.36)
      fade(g,l,()=>{
        const s=i?-1:1
        pointer(g,move(z0,s*15,s*.8),move(z0,s*99,s*99*30/560),col,4)
        label(g,'T′(0) = '+(rate<0?'−':'+')+Math.abs(rate).toFixed(1),244,i?502:422,col,30)
      })
      glow(g,p,col,9.2)
   })
 }

 // A vertical caliper measures the late gap, then follows the two
 // equilibrium marks as the state plane folds back into the dial plot.
 const open=step(c,.006,.388),reveal=step(d,.383,.796)
 const hold=step(c,.335,.645)
 const foot=i=>{
   const p=xy(tracks[i].at(-1)),t=base[i*2]
   return blend(p,thermal(t,0,1),leave)
 }
 const x=mix(829,589,step(d,.211,.61))
 const levels=[0,1].map(i=>foot(i)[1])
 const top=[x,mix(307,levels[1],open)],bottom=[x,mix(307,levels[0],open)]
 const landing=step(t,F+3.8,F+5.1)
 fade(g,step(c,.009,.24),()=>{
   const end=blend([x,levels[1]],[640,127],landing)
   for(let i=0;i<2;i++){
     const p=foot(i),z=[x,p[1]]
     fade(g,1-landing,()=>{
       line(g,p,blend(p,z,open),colors[i],2,[5,5])
       line(g,move(z,-13,0),move(z,13,0),gold,3)
       glow(g,p,colors[i],8.5)
     })
   }
   const a0=blend(bottom,end,landing),a1=blend(top,end,landing)
   line(g,a0,a1,gold,3.2)
   if(landing>0)glow(g,a1,gold,6.2)
   fade(g,roll,()=>{
     saddle(g,start)
     fade(g,open,()=>{
       label(g,'+1.915',697,levels[1]-43,hot,33)
       label(g,'−1.915',966,levels[0]+47,cold,33)
     })
     fade(g,hold,()=>{
       const spot=step(c,.413,.966)
       circle(g,start,18+29*(1-spot),gold,2.8)
       line(g,move(start,38,-29),move(start,128,-99),wine,2.3)
       label(g,'(0.5, 0)',1034,149,wine,31)
       pair(g,lang,'鞍點','Saddle',1034,214,wine,27)
     })
   })
   fade(g,open,()=>label(g,'ΔT ≈ '+number(gap),242,424,gold,36))
 })
 fade(g,step(d,.149,.414),()=>{
   // The centre remains a cross. Only the outer states respond
   // inward on both sides. The arrows are in local mode coordinates.
   saddle(g,start)
   for(let i=0;i<3;i++){
     const T=base[i],p=pivot(T),col=[cold,wine,hot][i]
     const y=p[1]
     const h=step(d,.541+.039*i,.956+.009*i)
     fade(g,reveal,()=>{
       for(const s of [-1,1]){
         const start=i===1?20:61,end=i===1?61:20
         pointer(g,move(p,0,s*start),move(p,0,s*end),col,3)
         dot(g,move(p,0,s*mix(start,end,h)),4.6,col)
       }
       if(i===1){
         // One inward pair and one outward pair distinguish the saddle
         // from a repeller, in the same modal convention as the body.
         for(const s of [-1,1]){
           pointer(g,move(p,s*60,0),move(p,s*20,0),cold,3)
           dot(g,move(p,s*mix(60,20,h),0),4.5,cold)
         }
       }
       const offset=i===1?68:20
       line(g,move(p,offset,0),move(p,mix(offset,122,reveal),0),col,2.4,[5,5])
       fade(g,step(d,.468,.727),()=>{
         label(g,'T '+(i===1?'= 0':'≈ '+(i===2?'+':'')+number(T)),1077,y-28,col,32)
         pair(g,lang,i===1?'鞍點':'穩定',i===1?'Saddle':'Stable',1077,y+31,col,26)
       })
     })
   }
   fade(g,step(d,.633,.914),()=>pair(g,lang,'此無因次模型','Dimensionless model',242,516,wine,28,338))
 })
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 g.lineJoin='round';g.lineCap='round'
 answer(g,s.t-cut,s.lang)
}
