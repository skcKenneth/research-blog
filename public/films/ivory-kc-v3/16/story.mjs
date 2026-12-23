// Sixteen beads divide into eight low and eight high Gauss evaluations.
// The fold is supplied, never recovered by the joining polynomial.
import {opening,mix,step,unit,fade,line,dot,glow,text,paper,ink,gold,pale,teal,red,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {study} from './body/dataStudy.mjs'
import {standard,cross,reference,globalY,splitY} from './body/dataModel.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {sin,cos,PI,min,max}=Math
const X=x=>640+500*x,Y=y=>470-350*y,pt=(x,y)=>[X(x),Y(y)]
const to=(p,r,t)=>[mix(p[0],r[0],t),mix(p[1],r[1],t)]
const f=(x,n=3)=>x.toFixed(n)
const windowed=(u,a,b,c,d)=>step(u,a,b)*(1-step(u,c,d))
const nodes=fit=>fit.node_inputs.map((d,i)=>[standard(d),fit.node_outputs[i]])
const whole=nodes(study.global),piece=[...nodes(study.left),...nodes(study.right)]
const T=study.protocol.hot_conversion_threshold,xn=whole[8][0],hot=reference(0),cold=reference(0,true)
const actual=study.uncertainty.analytic_hot_probability,globalRate=(1-cross)/2,localRate=study.metrics[1].hot_probability
const truth=[0,1].map(j=>Array.from({length:293},(_,i)=>{
 const t=i/292,x=j?t:-((1-t)**2)
 return pt(x,reference(x,!j))
}))
const rail='#AB9B8C'
function path(g,a,c,w=3){
 if(a.length<2)return
 g.beginPath();g.moveTo(...a[0]);for(let i=1;i<a.length;i++)g.lineTo(...a[i])
 if(w===0){g.closePath();g.fillStyle=c;g.fill();return}
 g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function curve(g,fn,last,c,w=3,n=240){
 if(last<=0)return
 path(g,Array.from({length:n+1},(_,i)=>fn(last*i/n)),c,w)
}
function point(g,p,c=gold,r=7.8,bg=paper){
 dot(g,p,r+2,bg);dot(g,p,r,c)
}
function pair(g,lang,z,e,x,y,max,c=ink,size=26){
 if(lang!=='en')text(g,z,x,y-(lang==='both'?16:0),size,c,'center','bold',max)
 if(lang!=='zh')text(g,e,x,y+(lang==='both'?16:0),size-2,c,'center','sans',max)
}
function brace(g,x,z,y,c,w=2.5){
 line(g,[x,y],[z,y],c,w)
 for(const v of [x,z])line(g,[v,y-8],[v,y+8],c,w)
}
function question(g,t,lang){
 const land=pt(...whole[7])
 opening(g,t,land,()=>stock(g,0,lang),teal)
 // The ends nearest the break finish the arc last. Centres are exact
 // measured ordinates when the samples settle into place.
 for(const j of [0,1]){
   const arc=u=>{
     const a=PI*(j?1.53+.42*u:.96-.42*u)
     return [640+167*cos(a),293+167*sin(a)]
   }
   fade(g,windowed(t,.285,.45,.65,.87),()=>curve(g,arc,step(t,.285,.58),teal+'AC',2,54))
 }
 for(let i=0;i<16;i++){
   const j=i>=8,u=(i%8)/7,v=j?u:1-u
   const a=PI*(j?1.53+.42*u:.96-.42*u)
   const from=[640+167*cos(a),293+167*sin(a)],toDot=pt(...whole[i])
   const k=step(t,.538+.078*(1-v),.883+.063*(1-v))
   const trail=r=>{
     const p=to(from,toDot,r)
     p[1]+=(j?-1:1)*35*sin(PI*r)
     return p
   }
   fade(g,windowed(t,.28+.17*u,.44+.14*u,.89,.986),()=>{
     if(k>0&&k<1)for(let h=7;h>=1;h--){
       fade(g,(8-h)*.07,()=>dot(g,trail(max(0,k-.017*h)),3.9,teal))
     }
     point(g,trail(k),gold,mix(3.4,7.8,k))
   })
 }
}
function dots(g,h){
 whole.forEach(([x,y],i)=>{
   const [z,r]=piece[i]
   const xx=mix(x,z,h),yy=h===0?y:h===1?r:reference(xx)
   if(h>0&&h<1){
     line(g,pt(x,y),pt(xx,yy),gold+'89',2,[4,5])
     point(g,pt(x,y),paper,5.8,gold)
   }
   point(g,pt(xx,yy))
 })
}
function limitMarks(g,t){
 const lo=pt(0,mix(cold,splitY(0,true),t)),hi=pt(0,mix(hot,splitY(0),t))
 const c=t>.5?teal:ink
 point(g,lo,paper,7.5,c)
 point(g,hi,c,9)
}
function globalCurve(g,loss,restore,weight){
 // Peel outward from zero without changing the value at any retained x.
 fade(g,weight,()=>{
   for(const s of [-1,1]){
     const peel=u=>{const x=s*(loss+(1-loss)*u);return pt(x,globalY(x))}
     if(loss<1)curve(g,peel,1,red,5.6,300)
     if(loss>0&&loss<1)glow(g,peel(0),red,7)
   }
   if(restore>0){
     const join=u=>{const x=2*u-1;return pt(x,globalY(x))}
     curve(g,join,restore,red,5.6,550)
     if(restore<1)glow(g,join(restore),red,7)
   }
 })
}
function area(g,b){
 const w=step(b,.38,.92)
 if(w===0)return
 // Move projections downward from the actual branch, leaving aligned
 // vertical samples. The horizontal length has exactly half the total.
 const boundary=truth[1].map(([x,y])=>[x,mix(y,470,w)]).reverse()
 path(g,[...truth[1],...boundary],teal+'11',0)
 for(let k=0;k<20;k++){
   const x=(k+.5)/20,p=pt(x,reference(x)),target=pt(x,0)
   const t=step(b,.34+.011*k,.76+.011*k)
   fade(g,step(b,.34,.47)*(1-step(b,.83,1)),()=>{
     line(g,p,target,teal+'73',1.8,[6,8])
     point(g,to(p,target,t),teal,5.4)
   })
 }
}
function strip(g,c){
 const r=step(c,.47,.78),x=X(cross),y=Y(T)
 if(!r)return
 const z=mix(y,544,r)
 path(g,[[640,y],[x,y],[x,z],[640,z]],red+'30',0)
 for(let yy=y+16;yy<z;yy+=14)line(g,[640,yy],[x,yy-16],wine+'7A',2.1)
 for(const a of [640,x])line(g,[a,y],[a,z],wine,2,[6,6])
 point(g,[x,y],red,7.6)
 fade(g,r,()=>{
   brace(g,640,x,425,wine)
   line(g,[x+8,425],[758,390],wine,2.2)
   text(g,'ΔP ≈ −'+f(actual-globalRate,4),913,390,35,wine)
 })
}
function answer(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 const live=step(a,.009,.147)
 const split=step(d,.31,.79),newNodes=step(d,.054,.486)
 fade(g,1-step(a,.035,.161),()=>stock(g,original.duration-.00001,lang))
 fade(g,live,()=>{
   const pen=step(a,.255,.795),back=step(c,.008,.635)
   const centre=step(a,.34,.8)
   const bar=step(b,.49,.93)
   line(g,pt(-1,0),pt(1,0),rail,2.4)
   for(const x of [-1,0,1]){
     line(g,pt(x,-.021),pt(x,.021),pale,2)
     fade(g,step(a,.106,.15)*(1-step(b,.48,.76)),()=>text(g,x===-1?'−1':String(x),X(x),504,27,pale))
   }
   fade(g,step(a,.106,.15)*(1-step(b,.52,.89)),()=>text(g,'ξ',1182,470,32,pale))
   area(g,b)
   for(const branch of truth)path(g,branch,ink,mix(4.5,8,split))
   globalCurve(g,pen,back,1-.73*step(d,.12,.61))
   if(split>0)for(const s of [-1,1]){
     const fn=u=>{const x=s*(1-u);return pt(x,splitY(x,s<0))}
     curve(g,fn,split,teal,4.6,250)
     if(split<1)glow(g,fn(split),teal,7)
   }
   dots(g,newNodes)
   fade(g,1-step(a,.21,.62),()=>{
     for(const x of [-xn,xn])line(g,pt(x,0),pt(x,1),gold,2,[7,8])
   })
   fade(g,windowed(a,.056,.22,.4,.61),()=>{
     for(const i of [7,8])glow(g,pt(...whole[i]),gold,9.6)
   })
   const lo=pt(0,cold),hi=pt(0,hot)
   fade(g,1-step(c,.39,.65),()=>{
     line(g,lo,to(lo,hi,centre),gold,2.8,[7,8])
   })
   fade(g,step(a,.28,.68)*(1-step(b,.02,.36)),()=>{
     text(g,'0.173',522,Y(cold)-38,35,ink)
     text(g,'0.928',750,Y(hot)+42,35,ink)
     text(g,'8 + 8 = 16',343,260,43,gold)
     const k=step(a,.58,.99)
     for(const [p,j] of [[lo,1],[hi,-1]]){
       const h=(1-k)*170
       line(g,p,[640,p[1]-j*h],gold,3)
     }
   })
   fade(g,step(b,.006,.214),()=>{
     const u=step(b,.003,.583)
     const end=pt(2*u-1,T)
     line(g,pt(-1,T),end,gold,3,[10,7])
     if(u<1)glow(g,end,gold,6)
     text(g,'0.8',93,Y(T),31,gold)
     fade(g,step(b,.35,.66),()=>text(g,'y ≥ 0.8',341,129,38,gold))
   })
   fade(g,bar,()=>{
     line(g,[640,470],[640+500*bar,470],teal,9)
     brace(g,640,1140,470,teal,2.5)
     fade(g,1-step(d,.05,.29),()=>text(g,'P = '+f(actual*100,0)+'%',364,496,38,teal))
   })
   fade(g,step(b,.66,.95)*(1-step(c,0,.21)),()=>{
     text(g,'½',881,315,59,teal)
     brace(g,140,1140,553,pale)
     text(g,'2',640,578,27,pale)
   })
   strip(g,c)
   fade(g,step(c,.68,.99),()=>{
     const x=X(cross),u=step(c,.66,.956)
     line(g,[140,544],[1140,544],rail,2.2)
     line(g,[x,544],[mix(x,1140,u),544],red,8.5)
     brace(g,x,1140,544,red,2)
     text(g,'P₁₅ ≈ '+f(globalRate*100,2)+'%',364,565,38,wine)
   })
   fade(g,step(d,0,.278),()=>{
     const z=step(d,.01,.366)
     line(g,[640,79],[640,mix(79,470,z)],gold,2.5,[6,6])
     text(g,'ξ = 0',640,53,34,gold)
     fade(g,step(d,.16,.48),()=>text(g,'N = 8 + 8 = 16',902,273,33,teal))
     fade(g,step(d,.38,.77),()=>pair(g,lang,'摺點已知，搜尋成本另計','Known fold, search cost excluded',351,294,461,ink))
     fade(g,step(d,.46,.78),()=>text(g,'P₇₊₇ = '+f(100*localRate,0)+'%',364,496,38,teal))
     // The red gap is missing from the lower ruler only. The upper ruler
     // retains the entire right half after using the known boundary.
     const h=step(d,.48,.969)
     line(g,[640,470],[640+500*h,470],teal,11)
     if(h>0&&h<1)glow(g,[640+500*h,470],teal,6)
     const k=step(t,F+.13,F+2.91)
     fade(g,windowed(t,F+.06,F+.85,F+2.22,F+3.18),()=>{
       const y=mix(544,470,k)
       brace(g,640,X(cross),y,wine,4.5)
     })
   })
   limitMarks(g,step(d,.712,.8))
 })
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return question(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 g.lineJoin='round';g.lineCap='round'
 answer(g,s.t-cut,s.lang)
}
