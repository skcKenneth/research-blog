// EP02 · A conserved unit of dye, two paths to the same observation point.
// The body already supplies its own ivory palette and exact transport model.
import {opening,mix,unit,step,text,line,dot,glow,fade,paper,wine,ink,pale,gold,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {survival,tanks,sensor,within,peak,alarm,first} from './body/dataModel.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const lab=body.lab,nativePalette=true
const [intro,cut,closing]=sections
const plate=(g,t,lang,p=null)=>body.draw(g,stateAt(original,t,lang,p,lab))
const tau=Math.PI*2, pi=Math.PI, trig=Math.sin
const route=[1,5], color=[wine,teal], T=3, threshold=.55
const level=v=>v.toFixed(3)
const axis=(g,q,x,y,size,c)=>text(g,q,x,y,size,c,'center','sans')
const xy=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
function path(g,pts,c,width=3,fill=false){
 if(pts.length<2)return
 g.beginPath()
 pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p))
 if(fill){g.closePath();g.fillStyle=c;g.fill()}
 else{g.strokeStyle=c;g.lineWidth=width;g.stroke()}
}
const points=(f,n=80,from=0,to=1)=>Array.from({length:n+1},(_,i)=>f(mix(from,to,i/n)))
function wave(g,x,y,w,h,c,phase){
 if(h<=.02||w<=.02)return
 const amplitude=Math.min(6,h*.18,w*.11)
 const edge=points(u=>[x+u*w,y+amplitude*trig(phase+u*tau)],24)
 path(g,[...edge,[x+w,y+h],[x,y+h]],c+'C9',1,true)
 path(g,edge,c,Math.min(3,h))
 if(w>21&&h>15)line(g,[x+8,y+10],[x+8,y+h-6],'#FFFFFF87',3)
}
function trace(g,f,u,c,r=6){
 for(let i=16;i>0;i--){
   line(g,f(unit(u-i*.006)),f(unit(u-(i-1)*.006)),c+'88',r*(1-i/18))
 }
 glow(g,f(u),c,r)
}
function prologue(g,f,lang){
 // At q=0 tank zero is full and centred at (640,184). Its meniscus
 // crosses (640,120). The pen joins the actual frame there.
 opening(g,f,[640,120],()=>plate(g,0,lang),teal)
 // Six stations on the companion arc, one bypass on its open side.
 fade(g,step(f,.32,.43)*(1-step(f,.574,.619)),()=>{
   const along=u=>{
     const r=132+5.8*trig(u*5*tau),a=pi*(.23+1.54*u)
     return [640+r*Math.cos(a),293+r*trig(a)]
   }
   const a=along(0),b=along(1)
   const jump=u=>[a[0]+78*trig(pi*u),mix(a[1],b[1],u)]
   const h=step(f,.38,.60)
   path(g,points(jump,35,0,h),wine,2.8)
   for(let j=0;j<6;j++){
     const p=along(j/5)
     dot(g,p,7.3,teal);dot(g,p,3.8,paper)
   }
   fade(g,4*h*(1-h),()=>{dot(g,jump(h),5.5,gold);dot(g,along(h),5.5,gold)})
 })
}
function bell(g,x,y,rang,c,pulse){
 const p=rang?gold:c
 path(g,points(u=>[x-16*Math.cos(pi*u),y-16*trig(pi*u)],30),p,3)
 path(g,[[x-16,y],[x-20,y+9],[x+20,y+9],[x+16,y]],p,3)
 dot(g,[x,y+15],4,p)
 if(!rang)return
 for(let i=0;i<2;i++){
    const z=(pulse+i*.50)%1
    fade(g,1-z,()=>{
      for(let j=0;j<2;j++){
        const radius=22+18*z,a=u=>pi*(j-.23+.46*u)
        path(g,points(u=>[x+radius*Math.cos(a(u)),y+radius*trig(a(u))],16),gold,2.7)
      }
    })
 }
}
function ending(g,t,lang){
 const [A,B,C,D,F]=closing
 const blend=(a,b)=>step(t,a,b)
 const jump=(a,b)=>unit((t-a)/(b-a))
 const u=jump(A,B),v=jump(B,C),w=jump(C,D),z=jump(D,F)
 const swap=step(u,.005,.089),gather=step(u,.113,.472)
 const scatter=step(v,0,.283)
 const replay=step(w,.012,.832),align=step(z,.03,.401)
 const mu=T*(1-step(u,.46,.98)+replay)
 const stock=survival(mu)
 const values=route.map(m=>tanks(m,mu))
 const inColor=(j,i)=>j&&i!==5?[teal,'#388789','#51989B','#77ABAB','#3C8286'][i]:color[j]
 const x=i=>mix(103,718-214*align,i/5)
 const y=j=>184+j*284
 const half=34-9*align
 const H=143
 const X0=mix(786,650,align),X1=1084
 const X=h=>mix(X0,X1,h/T)
 const bottom=j=>mix(y(j)+H/2,505,align),height=mix(H,495,align)
 const Y=(j,h)=>bottom(j)-height*h
 const when=route.map(m=>within(m,T))
 const point=(j,h)=>[X(h),Y(j,sensor(route[j],h))]
 const a0=step(v,.015,.31)
 const L=(zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+'  '+en
 const routeStep=(j,i)=>{
   const x0=x(i)+half+4,x1=x(j?i+1:5)-half-4
   const y0=y(j)-(j?0:51)
   return p=>[mix(x0,x1,p),y0-(j?0:272*p*(1-p))]
 }
 // Only paths from tank zero are highlighted. The other four direct
 // branches into tank five stay dry. Tracers show direction only.
 // Each dye level comes from the model.
 const links=(j,c)=>{
   const parts=j?5:1
   const choice=j?step(v,.51,.951):step(v,.205,.549)
   for(let i=0;i<parts;i++){
     const f=routeStep(j,i),frac=unit(parts*choice-i)
     if(!frac)continue
     const pts=points(f,32,0,frac)
     path(g,pts,c,3.2)
     const p=pts.at(-1),a=pts.at(-2),arg=Math.atan2(p[1]-a[1],p[0]-a[0])
     const wing=u=>[p[0]-10*Math.cos(arg+u),p[1]-10*trig(arg+u)]
     path(g,[wing(-.46),p,wing(.46)],c,3)
     if(frac<1)glow(g,p,c,5)
     fade(g,4*replay*(1-replay)*Math.sqrt(values[j][i]),()=>{
       for(let k=0;k<(j?1:3);k++)dot(g,f((3*replay+k/3)%1),5,c)
     })
   }
   // Each label is tied to the path between the two end vessels.
   fade(g,choice,()=>{
     const mid=(x(0)+x(5))*.5
     axis(g,j?L('五跳','5 jumps'):L('一跳','1 jump'),mid,y(j)-(j?112:145),27,c)
   })
 }
 // Match the verified last body frame, including t=3 and the sensor line.
 fade(g,1-swap,()=>plate(g,original.duration-.00001,lang))
 if(swap<=0)return
 g.lineCap='round';g.lineJoin='round'
 fade(g,swap,()=>{
   for(let j=0;j<2;j++){
     const c=color[j]
     fade(g,a0,()=>links(j,c))
     let used=0
     for(let i=0;i<6;i++){
       const value=values[j][i],old=134+202*i
       const r=mix(56,half,scatter),base=y(j)+mix(64,H/2,scatter)
       const h=mix(128,H,scatter),cx=mix(old,x(i),scatter)
       fade(g,1-gather+step(v,.15,.316),()=>{
         const col=!j&&i!==5&&i!==0?c+'66':c
         path(g,[[cx-r,base-h],[cx-r,base],[cx+r,base],[cx+r,base-h]],col,2.7)
         for(let k=1;k<=3;k++)line(g,[cx-r-5,base-h*k/4],[cx-r+5,base-h*k/4],col.length===7?col+'70':col,1.8)
         g.beginPath();g.ellipse(cx,base-h,r,5,0,0,tau);g.strokeStyle=col;g.lineWidth=2;g.stroke()
       })
       // Repack the actual amounts from the ending pose into equal sums.
       // During gathering, each film of dye preserves area = 108 × 128 × value.
       const net=640-384*stock+768*used
       const start=mix(old-54,net,gather),len=mix(108,768*value,gather)
       const left=mix(start,x(i)-half+2,scatter),width=mix(len,2*half-4,scatter)
       const massH=mix(len>0?13824*value/len:0,H*value,scatter)
       const flat=mix(y(j)+64,y(j)+9,gather)
       const bot=mix(flat,base,scatter)
       const phase=225+i+(u*15+v*9+w*12+z*10+4.7*blend(F,F+3.4))
       wave(g,left,bot-massH,width,massH,inColor(j,i),phase)
       if(i>0&&value>.004)fade(g,gather*(1-scatter),()=>line(g,[left,bot-19],[left,bot],paper,2.2))
       used+=value
       fade(g,step(v,.195,.34),()=>text(g,i,x(i),y(j)+98,26,c))
       if(i===5){
         fade(g,1-gather,()=>{
           const bar=y(j)+64-128*threshold
           line(g,[old-68,bar],[old+68,bar],gold,3,[6,4])
           bell(g,old,y(j)-103,alarm(route[j],T,threshold),c,75+3*u)
           text(g,level(sensor(route[j],T)),old,y(j)+96,27,c)
         })
       }
     }
     fade(g,step(u,.41,.49)*(1-step(v,0,.091)),()=>{
       const l=640-384*stock,r=640+384*stock,h=y(j)+(j?44:-44),dir=j?1:-1
       line(g,[l,h],[r,h],c,2)
       for(const k of [l,r])line(g,[k,h-7],[k,h+7],c,2)
       text(g,'Σ = '+level(stock),640,h+dir*42,37,c)
       glow(g,[r,y(j)],c,6)
     })
   }
   fade(g,1-step(u,.13,.42),()=>text(g,'T = 3.00     ·     θ = 0.55',640,329,31,gold,'center','bold'))
   fade(g,step(u,.37,.48)*(1-step(v,.01,.16)),()=>{
     for(const k of [-1,1]){
       const xx=640+k*384*stock
       line(g,[xx,y(0)+12],[xx,y(1)-12],pale+'70',2,[6,7])
     }
     text(g,'S(t) = exp(−0.1 t)',640,329,39,ink)
   })
 })
 // Draw the recording directly out of the rightmost tank. Its level
 // and the graph initially have a common baseline and vertical scale.
 const exposed=step(v,.821,1)
 if(exposed<=0)return
 const compare=step(z,.374,.773)
 const probeTime=T*step(z,.53,.992)
 const active=step(z,.421,.543)*(1-blend(F+.13,F+1.36))
 const labelX=1170
 const single=1-step(align,.46,.96)
 const curve=(j,u)=>points(h=>point(j,h),132,0,u)
 fade(g,exposed,()=>{
   for(let j=0;j<2;j++){
     const c=color[j],m=route[j],b=bottom(j),base=y(j)+H/2
     const theta=Y(j,threshold)
     const edge=x(5)+half+5,reader=base-H*values[j][5]
     line(g,[x(5)-half-5,base-H*threshold],[edge,base-H*threshold],gold,3,[6,4])
     fade(g,1-align,()=>{
       line(g,[edge,base-H*threshold],[X0,theta],gold+'AA',2,[5,5])
       line(g,[edge,reader],point(j,mu),c+'86',1.9,[6,5])
     })
     // When the two recording strips superimpose, retain just one scale.
     fade(g,j?single:1,()=>{
       line(g,[X0,b],[X1,b],pale,2.1)
       line(g,[X0,b],[X0,Y(j,.83)],pale,2)
       text(g,'0',X0-16,b+25,23,pale)
       text(g,'T = 3',X1+77,b+5,28,ink)
       for(const h of [1,2,3]){
         line(g,[X(h),b-6],[X(h),b+6],pale,1.7)
       }
       const xx=X0+(X1-X0)*step(v,.815,.997)
       line(g,[X0,theta],[xx,theta],gold,3,[7,7])
       fade(g,j?1-step(align,.08,.30):1,()=>text(g,'0.55',labelX,theta,33,gold))
     })
     // Strict open threshold: the endpoint at the first touch is hollow.
     if(j===0&&mu>first){
       const a=point(0,first),b=point(0,mu)
       const zone=points(h=>point(0,h),65,first,mu)
       path(g,[a,...zone,[b[0],theta]],wine+'1C',1,true)
     }
     path(g,curve(j,mu),c,4.4)
     const endpoint=point(j,mu)
     if(mu>0)glow(g,endpoint,c,mix(6.4,4.6,align))
     if(!j&&mu>=first){
       const P=point(0,first)
       dot(g,P,7,gold);dot(g,P,4.3,paper)
       const u=step(mu,first,first+.57)
       fade(g,1-u,()=>{
         g.beginPath();g.arc(...P,11+27*u,0,tau)
         g.lineWidth=2.7;g.strokeStyle=gold;g.stroke()
       })
     }
     const fire=alarm(m,mu,threshold)
     bell(g,x(5),y(j)-98,fire,c,1.04*Math.min(t,F+4.25))
     fade(g,step(z,.165,.431),()=>{
       axis(g,fire?L('警報','Alarm'):L('未響','Quiet'),x(5),y(j)-146,24,fire?gold:c)
     })
   }
 })
 // A common moving probe now samples BOTH fixed traces at the same time.
 // The left vessels stay at the deadline. The probe compares time slices.
 fade(g,active,()=>{
   const pts=route.map((_,j)=>point(j,probeTime))
   line(g,pts[0],pts[1],ink+'87',2,[5,6])
   for(let j=0;j<2;j++)glow(g,pts[j],color[j],7)
 })
 fade(g,step(z,.361,.552),()=>{
   text(g,'x₅(t)',X0,63,31,ink)
   for(let j=0;j<2;j++){
     const P=point(j,when[j]),c=color[j],max=peak(route[j],T)
     const y0=P[1],y1=Y(j,threshold)
     const k=step(z,.41+.085*j,.70+.085*j)
     fade(g,k,()=>{
       const bx=P[0]+(j?19:12)
       line(g,P,[bx,y0],c,2.5)
       line(g,[bx,y0],[bx,mix(y0,y1,k)],c,3)
       if(k>.99)line(g,[bx-6,y1],[bx+6,y1],c,2.5)
       glow(g,P,c,7.3)
       text(g,level(max),labelX,y0,36,c)
     })
   }
 })
 // The two measured gaps contract onto the same gold comparison.
 // Keep the traces and the original tank pair visible through the hold.
 fade(g,compare,()=>{
   const yy=565
   const values=[peak(5,T),threshold,peak(1,T)]
   const pos=[692,879,1067],colors=[teal,gold,wine]
   for(const [i,h]of values.entries()){
      const p=[labelX,Y(0,h)],q=[pos[i],yy]
      const a=step(z,.57+.07*i,.84+.07*i)
      const f=r=>xy(xy(p,[1235,yy],r),xy([1235,yy],q,r),r)
      if(a>0&&a<1)fade(g,4*a*(1-a),()=>trace(g,f,a,colors[i],4))
      fade(g,a,()=>text(g,i===1?'0.55':level(h),...q,34,colors[i]))
   }
   for(const xx of [785,972])fade(g,step(z,.82,.98),()=>text(g,'<',xx,yy,32,ink))
 })
 // Four notes bring the eye back to the upper crossing, then the two
 // peaks. The remaining seconds are a still, readable mathematical answer.
 for(const [at,p,c]of [
   [F+.96,point(0,first),gold], [F+1.84,point(1,when[1]),teal],
   [F+2.53,point(0,when[0]),wine], [F+3.27,[x(5),y(0)-98],gold]
 ]){
   const h=step(t,at-.18,at+.90)
   if(h>0&&h<1)fade(g,4*h*(1-h),()=>{
     g.beginPath();g.arc(...p,13+23*h,0,tau)
     g.strokeStyle=c;g.lineWidth=2.3;g.stroke()
   })
 }
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
