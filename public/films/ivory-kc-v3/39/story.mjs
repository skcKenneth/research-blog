// One drifting mixture unrolled from a polar strip into the lesson's actual trace.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {experiment,results,defaults,tau} from './body/data.mjs'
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
const sample=(N,fn)=>Array.from({length:N},(_,j)=>fn(j/(N-1),j))
const gray='#d8c9bb'
const data=experiment(defaults)
const introLine=body.firstLine()
function open(g,f,lang){
 const unfurl=step(f,.528,.924)
 const spread=mix(2.389,0,unfurl)
 const halo=step(f,.021,.335)*(1-step(f,.807,.974))
 fade(g,halo,()=>{
   const dots=body.firstSpan
   const u=step(f,.021,.539)
   const separate=step(f,.113,.49)*(1-step(f,.56,.779))
   const point=(i,series,shift=0)=>{
     const v=2*i/dots-1
     const a=v*spread
     const unitx=spread<.0001?v:sin(a)/sin(Math.min(PI/2,spread))
     const d=series?-69*series[body.startSample+i]:0
     const dr=d*(.243+.757*unfurl)+shift*separate
     const x=640+mix(410,544,unfurl)*unitx-dr*1.3*sin(a)
     const y=302+(dr-211*(1-unfurl))*cos(a)
     return between([x,y],series===data.input?introLine[i]:[96+6.8*i,302+d],step(f,.89,.93))
   }
   const n=Math.round(dots*u)
   const draw=(series,shift,col,w)=>{
     const p=Array.from({length:n+1},(_,i)=>point(i,series,shift))
     path(g,p,col,w)
     return p
   }
   draw(null,0,gray,2)
   const mid=draw(data.input,0,wine,3.5)
   fade(g,separate,()=>{
     const a=draw(data.clean,-51,blue,3)
     const b=draw(data.hum,31,gold,2.5)
     for(let i=0;i<=n;i+=10)line(g,a[i],b[i],pale+'6A',1.45)
     for(let i=0;i<=n;i+=10)dot(g,mid[i],3.6,wine)
   })
   const v=u*(1-step(f,.547,.9))*dots,j=Math.floor(v)
   const p=between(mid[Math.min(j,n)],mid[Math.min(j+1,n)],v-j)
   fade(g,1-step(f,.62,.78),()=>glow(g,p,gold,6.6))
 })
 opening(g,f,body.landing,()=>paint(g,0,lang),blue)
}
// Reallocate a fraction of the wanted 100 Hz phasor, including its phase.
// This is the steady 100 Hz example before any filtering, not a new run.
const wrap=angle=>[cos(angle),sin(angle)]
const add=(p,q)=>[p[0]+q[0],p[1]+q[1]]
const mul=(k,p)=>[k*p[0],k*p[1]]
const length=p=>Math.hypot(...p)
const s=mul(.32,wrap(.51)),i=mul(.57,wrap(.09)),sum=add(s,i)
export const phasors=q=>[mul(1-q,s),add(i,mul(q,s)),sum]
const projection=(v,angle)=>v[0]*sin(angle)+v[1]*cos(angle)
function arrow(g,p,q,col,size=4){
 line(g,p,q,col,size)
 const theta=Math.atan2(q[1]-p[1],q[0]-p[0])
 for(const z of [-.5,.5])line(g,q,add(q,mul(-Math.min(9,.65*length([q[0]-p[0],q[1]-p[1]])),wrap(theta+z))),col,size*.82)
}
function pin(g,v,col,r=6.9){
 dot(g,v,r+2.1,paper);glow(g,v,col,r)
}
function decomposition(g,u,v,w,lang){
 const rise=step(u,.06,.496)
 const cover=step(w,0,.235)
 if(u<.362)fade(g,1-step(u,.058,.36),()=>body.finalAnswer(g,{lang}))
 // Catch the open target marker on the spectrum and let the sum separate.
 const focus=[114+60*10.52-3.2,499-.32*(152/.68)]
 fade(g,step(u,0,.12)*(1-step(u,.32,.471)),()=>{
   const c=between(focus,[570,490],step(u,.18,.421))
   hoop(g,c,8+35*sin(PI*step(u,0,.56)),blue,3.1)
   dot(g,c,5,blue)
 })
 const q=.8*step(v,.03,.858)
 const vec=phasors(q)
 const theta=2*PI*(1.18*u+1.44*v+.18*w)
 const ys=[108,300,492]
 const names=[['目標','Wanted'],['嗡聲','Hum'],['總和','Sum']]
 fade(g,rise*(1-cover),()=>{
   for(const j of [2,0,1]){
     const start=j===2?.18:j===0?.36:.45
     const reveal=step(u,start,start+.34)
     const y=mix(492,ys[j],reveal)
     const h=77
     const p=[148,y]
     const col=[blue,gold,wine][j]
     const X=k=>mix(278,909,k)
     const Y=(k,a=vec[j])=>y-h*projection(a,theta-6*PI*k)
     const tip=(k,a=vec[j])=>[148+h*projection(a,k+PI/2),y-h*projection(a,k)]
     fade(g,reveal,()=>{
       hoop(g,p,h,gray,2)
       line(g,[p[0]-h,y],[X(1),y],gray,1.75)
       line(g,[p[0],y-h],[p[0],y+h],gray,1.4)
       if(v>0&&j!==2)fade(g,step(v,0,.26),()=>{
         path(g,sample(226,k=>[X(k),Y(k,phasors(0)[j])]),pale+'98',2.3,[5,6])
       })
       const pt=tip(theta)
       const wave=sample(221,k=>[X(k),Y(k)])
       path(g,wave,col,3.7)
       path(g,[pt,wave[0]],col,1.7,[6,5])
       arrow(g,p,pt,col,3.6)
       dot(g,p,4.1,col);pin(g,wave[0],col)
       if(j===2){
         const elbow=tip(theta,vec[0])
         line(g,p,elbow,blue,4.8);line(g,elbow,pt,gold,4.8)
         dot(g,elbow,4,blue);dot(g,pt,4.5,wine)
       }
       fade(g,step(reveal,.63,1),()=>{
         words(g,lang,...names[j],1077,y-19,25,col,248)
         text(g,length(vec[j]).toFixed(3),1077,y+37,30,col)
       })
     })
   }
   fade(g,step(u,.633,.925),()=>{
     text(g,'+',583,201,35,pale)
     text(g,'=',583,393,35,pale)
     text(g,'100 Hz',794,202,26,ink)
   })
 })
}
// Keep the common sum in view while measuring the published median gain.
function measurement(g,w,z,lang){
 const rise=step(w,.036,.286)
 const scale=step(z,.018,.518)
 const ybase=mix(490,449,scale)
 const X=x=>mix(x,80+.511*x,scale)
 const names=[['固定諧波','Fixed harmonics'],['追蹤諧波','Tracked harmonics']]
 const height=mix(22.9,19,scale)
 const delta=results.median[2]-results.median[1]
 const x0=X(640)
 const first=X(279),second=X(1001)
 const Y=db=>ybase-height*db
 fade(g,rise,()=>{
   const spine=step(w,.071,.249)
   line(g,[X(119),ybase],[X(1164),ybase],pale,2)
   fade(g,spine,()=>{
     words(g,lang,'12 條合成通道的中位數','Median across 12 synthetic channels',x0,mix(67,83,scale),mix(27,24,scale),ink,mix(761,552,scale))
     text(g,'0',X(91),ybase,24,pale)
   })
   for(const j of [0,1]){
     const k=step(w,j?.283:.109,j?.683:.481)
     const col=j?wine:blue
     const x=j?second:first
     const y=Y(results.median[j+1]*k)
     line(g,[x,ybase],[x,y],col,7)
     dot(g,[x,ybase],5.5,col);pin(g,[x,y],col,8)
     fade(g,step(k,.714,1),()=>{
       const txt=results.median[j+1].toFixed(2)+' dB'
       text(g,txt,x,y-40,mix(38,28,scale),col,'center','bold',258)
     })
     fade(g,step(w,.225,.434),()=>words(g,lang,...names[j],x,ybase+64,mix(26,23,scale),col,mix(354,251,scale)))
   }
   const k=step(w,.585,.835)
   fade(g,k,()=>{
     const top=Y(results.median[1]+delta*k),bottom=Y(results.median[1])
     path(g,[[first,bottom],[x0,bottom]],blue,1.9,[5,6])
     path(g,[[x0,top],[second,top]],wine,1.9,[5,6])
     for(const y of [bottom,top])line(g,[x0-10,y],[x0+10,y],gold,3.1)
     line(g,[x0,bottom],[x0,top],gold,4.1)
     fade(g,step(w,.711,.979),()=>{
       text(g,'+ '+delta.toFixed(2)+' dB',x0,bottom+62,mix(40,32,scale),gold,'center','bold',286)
     })
   })
 })
 const k=step(z,.178,.61)
 // One sum, two distinct ways to get it. The two sine waves in each
 // decomposition are shown as vectors at the same reference phase.
 fade(g,k,()=>{
   const x=772,y=318,h=442
   const end=a=>[x+h*a[0],y-h*a[1]]
   const zero=[x,y],pt=end(sum)
   const q=.8*step(z,.474,.901)
   const p=end(s),r=end(phasors(q)[0])
   const show=step(z,.45,.938)
   line(g,[x,y],[1208,y],gray,1.7)
   path(g,[zero,pt],wine,4.8)
   line(g,zero,p,blue,4.7);line(g,p,pt,gold,4.7)
   fade(g,show,()=>{
     path(g,[zero,r],blue,7,[6,6]);path(g,[r,pt],gold,3.2,[7,7])
     line(g,[r[0],r[1]+14],[r[0],379],blue,1.6)
     hoop(g,r,6.8,blue,2.8)
     text(g,length(phasors(q)[0]).toFixed(3),r[0],406,28,blue)
   })
   line(g,[p[0],p[1]-15],[p[0],202],blue,1.8)
   text(g,'0.320',p[0],177,28,blue)
   pin(g,p,blue,6.3);pin(g,pt,wine,8)
   dot(g,zero,6.6,ink)
   text(g,'0.872',pt[0],pt[1]-42,29,wine)
   fade(g,step(z,.375,.689),()=>{
     words(g,lang,'相同的 100 赫茲總和','Same 100 Hz sum',965,83,25,wine,493)
     words(g,lang,'目標振幅可以不同','Different possible targets',967,513,23,blue,478)
   })
 })
}
function ending(g,t,lang){
 const frac=(a,b)=>unit((t-a)/(b-a))
 const u=frac(A,B),v=frac(B,C),w=frac(C,D),z=frac(D,F)
 g.lineJoin=g.lineCap='round'
 if(w<.24)decomposition(g,u,v,w,lang)
 if(w>.03)measurement(g,w,z,lang)
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
