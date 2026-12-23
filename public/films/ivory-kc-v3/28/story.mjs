// The difference between the two KC contours is the signed heat gap.
// A second pair of rulers compares counts and yields on distinct scales.
import {opening,mix,step,unit,fade,line,dot,glow,text,ink,wine,gold,paper,pale} from './identity.mjs'
import * as body from './body/scene.mjs'
import {draws,limit,high,low,roots,initialSlice,conversion,removal,A as nominal,B as robust} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const pine='#365E4A',pi=Math.PI,turn=2*pi
const {sin,cos}=Math
const triplet=roots(initialSlice),stable=triplet.filter(r=>r.stable).length
const choose=(l,z,e)=>l==='zh'?z:l==='en'?e:z+'   '+e
const to=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const polar=(x,y,r,f)=>[x+r*sin(turn*f),y-r*cos(turn*f)]
const xAt=p=>mix(-.94,.94,p)
const diff=x=>conversion(x)-removal(x,initialSlice)
function path(g,fn,a,b,col,w=3,dash=[]){
 if(b<=a)return
 g.beginPath();g.moveTo(...fn(a))
 for(let i=1;i<=168;i++)g.lineTo(...fn(mix(a,b,i/168)))
 g.setLineDash(dash);g.lineWidth=w;g.strokeStyle=col;g.stroke();g.setLineDash([])
}
function bracket(g,x,X,y,color=gold){
 line(g,[x,y],[X,y],color,3.5)
 for(const a of [x,X])line(g,[a,y-8],[a,y+8],color,3)
}
function prologue(g,f,lang){
 g.lineCap=g.lineJoin='round'
 const unroll=step(f,.605,.916),q=step(f,.022,.535)
 // The folded curves have exactly the three zeros of the displayed section.
 const point=(p,curve)=>{
   const x=xAt(p),r=200+(curve?1:-1)*138*diff(x)
   const at=polar(640,293,r,mix(-.357,.357,p))
   const flat=[640+551*x,506-386*(curve?conversion(x):removal(x,initialSlice))]
   const uv=to(at,flat,unroll)
   uv[1]-=69*sin(pi*unroll)*(1-.6*p)
   return uv
 }
 const edge=p=>point(p,true),straight=p=>point(p,false)
 fade(g,step(f,.04,.145)*(1-step(f,.81,.98)),()=>{
   g.save();g.beginPath();g.rect(59,52,1162,494);g.clip()
   for(let i=0;i<=112;i++){
     const v=i/112
     if(v>q)break
     line(g,edge(v),straight(v),diff(xAt(v))>0?pine+'68':wine+'50',1.8)
   }
   path(g,straight,0,q,wine,3.1,[8,6])
   path(g,edge,0,q,pine,3.9)
   fade(g,1-step(f,.46,.57),()=>glow(g,edge(q),gold,5.8))
   g.restore()
 })
 opening(g,f,body.landing,()=>paint(g,0,lang),pine)
}
const gx=x=>640+551*x
function again(g,u,v,lang){
 const release=step(u,.081,.356),project=step(u,.33,.53)
 const a=step(u,.467,.799),exit=step(v,0,.31)
 const source=1-step(u,.02,.17)
 if(source>0)fade(g,source,()=>paint(g,original.duration-.00001,lang))
 if(u===0)return
 // Both circumferences open into the same mathematical section as in the
 // opening. The count marks leave before the roots are classified.
 const axis=312
 const pos=(p,curve)=>{
   const x=xAt(p),circle=polar(curve?936:344,276,164,mix(-.5,.5,p))
   const raw=506-386*(curve?conversion(x):removal(x,initialSlice))
   const y=mix(raw,axis-(curve?1:0)*1370*diff(x),project)
   const unfold=to(circle,[gx(x),y],release)
   return to(unfold,[mix(169,1149,p),curve?393:187],exit)
 }
 const green=p=>pos(p,true),red=p=>pos(p,false)
 fade(g,step(u,.018,.075)*(1-step(exit,.75,1)),()=>{
   g.save();g.beginPath();g.rect(64,86,1152,439);g.clip()
   const clear=1-.89*step(u,.544,.67)*(1-step(exit,.09,.45))
   fade(g,clear,()=>{
     fade(g,step(release,.77,1)*(1-exit),()=>{
       for(let j=0;j<=144;j++){
         const p=j/144
         line(g,green(p),red(p),diff(xAt(p))>0?pine+'40':wine+'40',2)
       }
     })
     path(g,green,0,1,pine,4.5)
   })
   path(g,red,0,1,wine,3.4,[10,6])
   g.restore()
   for(const [j,r] of triplet.entries()){
     const p=(r.x+.94)/1.88
     const [x,y]=red(p)
     fade(g,step(release,.75,1)*(1-step(exit,0,.14)),()=>{
       const color=r.stable?pine:wine
       const t=step(a,j*.19,j*.19+.62)
       const h=y-59*r.growth*t
       if(t>0)line(g,[x,y],[x,h],color,5)
       dot(g,[x,y],8,paper);dot(g,[x,y],5,color)
       glow(g,[x,h],t>.03?color:gold,8.5)
       fade(g,step(t,.9,1),()=>{
         const shift=r.stable?48:-40
         text(g,(r.growth>0?'+':'−')+Math.abs(r.growth).toFixed(2),x,h+shift,34,color)
       })
     })
   }
   fade(g,a*(1-step(exit,0,.16)),()=>{
     text(g,'σ = max Re λ(J)',640,53,34,ink)
     text(g,choose(lang,'穩定','Stable')+'    '+stable+' / '+triplet.length,640,557,33,pine,'center','bold')
   })
 })
}
// Sorted tally marks encode counts only. No alignment of individual
// scenarios is inferred from either the geometry or the stored totals.
function answer(g,v,w,z,lang){
 const form=step(v,.162,.362),fill=step(v,.36,.838)
 const tuck=step(w,0,.42),measure=step(w,.14,.65),stack=step(w,.63,.974)
 const shift=step(z,.06,.48)
 const x=169,r=mix(1149,790,shift),width=r-x
 const at=n=>x+width*n/draws
 const a=mix(187,161,tuck),b=mix(393,255,tuck)
 fade(g,form,()=>{
   const threshold=at(limit)
   bracket(g,x,threshold,94)
   line(g,[threshold,105],[threshold,b+29],gold+'AD',2.3,[6,6])
   text(g,'8 / 160 = 5%',threshold+29,94,31,gold,'left')
   for(const [j,m] of [high,low].entries()){
     const y=j?b:a
     const q=j?step(v,.579,.897):fill,stop=at(m*q)
     text(g,j?'m(B)':'m(A)',x-26,y,32,j?pine:wine,'right')
     g.fillStyle=pine+'1B';g.fillRect(x,y-13,width,26)
     g.fillStyle=wine;g.fillRect(x,y-13,stop-x,26)
     for(let k=0;k<=draws;k++){
       const h=k%10===0?17:12
       line(g,[at(k),y-h],[at(k),y+h],k%10===0?pale+'75':paper+'AB',k%10===0?1.45:1)
     }
     line(g,[x,y-13],[stop,y-13],wine,2)
     line(g,[x,y+13],[stop,y+13],wine,2)
     if(q>0){
       line(g,[stop,y-16],[stop,y+16],wine,2.5)
       if(q<1)glow(g,[stop,y],wine,5.3)
     }
     fade(g,step(q,.983,1),()=>{
       const xx=j?threshold+55:stop-14
       text(g,m+' / '+draws,xx,y-39,34,wine,j?'left':'right')
     })
   }
   const y1=369,y2=mix(495,447,stack)
   const ratio=robust/nominal,t1=x+width*measure,t2=x+width*ratio*measure
   fade(g,measure,()=>{
     text(g,'Y(A)',x-26,y1,32,wine,'right')
     text(g,'Y(B)',x-26,y2,32,pine,'right')
     line(g,[x,y1],[t1,y1],wine,11)
     line(g,[x,y2],[t2,y2],pine,11)
     glow(g,[t1,y1],wine,8.1);glow(g,[t2,y2],pine,8.1)
     fade(g,step(measure,.80,1),()=>{
       text(g,nominal.toFixed(3)+' min⁻¹',x+24,y1-35,30,wine,'left')
       text(g,robust.toFixed(3)+' min⁻¹',x+24,y2+37,30,pine,'left')
     })
     fade(g,stack,()=>{
       g.fillStyle=gold+'17';g.fillRect(t2,y1,t1-t2,y2-y1)
       for(const a of [t1,t2])line(g,[a,y1],[a,488],gold,2.4,[5,5])
       bracket(g,t2,t1,499)
       text(g,'−'+(100*(1-ratio)).toFixed(2)+'%',.5*(t1+t2),547,43,gold)
     })
   })
   const fresh=step(z,.38,.852)
   fade(g,step(z,.12,.54),()=>{
     text(g,choose(lang,'同一組','Shared sample'),r,57,27,pine,'right','bold',323)
   })
   if(fresh>0){
     const cx=1032,cy=304,r0=144
     for(let k=0;k<42;k++){
       const p=k/42
       path(g,t=>polar(cx,cy,r0,t),p,Math.min(p+.54/42,fresh),pale,2.7)
     }
     fade(g,step(fresh,.13,.72),()=>text(g,'?',cx,cy,83,pale))
     fade(g,step(fresh,.42,.87),()=>text(g,choose(lang,'獨立檢驗','Fresh test'),cx,509,28,pale,'center','bold',363))
   }
 })
}
function ending(g,t,lang){
 if(t<.00001)return paint(g,original.duration-.00001,lang)
 g.lineCap=g.lineJoin='round'
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(v<.31)again(g,u,v,lang)
 if(v>0)answer(g,v,w,z,lang)
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
