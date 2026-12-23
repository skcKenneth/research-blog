// A strip of four-by-four cells curls around the nib. After the film, two
// separate orbits unpack into counts, then into ranks for two distinct medians.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,teal,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math
const between=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)]
const count=160,ind=body.results[2],net=body.results[3]
const cells=body.links.map((_,k)=>k)
const fixed=(x,y,pitch,i)=>[x+pitch*((i%4)-1.5),y+pitch*((i>>2)-1.5)]
const offset=i=>Math.abs(i%4-1)+Math.abs((i>>2)-1)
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
function open(g,f,lang){
 const fold=step(f,.59,.919),reach=step(f,.01,.49)
 const target=i=>fixed(body.landing[0]+62,body.landing[1]+62,124,i)
 const loc=i=>{
   const r=248-27*Math.floor(i/4),a=((i%4)-1.5)*1.08
   const q=[640+r*sin(a),293-r*cos(a)]
   return between(q,target(i),fold)
 }
 const pts=cells.map(loc)
 // Draw each of the 24 side connections exactly once. Curved rows straighten
 // without introducing diagonal neighbors when the network opens out.
 fade(g,step(f,.023,.12)*(1-step(f,.77,.961)),()=>{
   for(const i of cells)for(const j of body.links[i]){
     if(j<i)continue
     const u=unit((reach*5-i%4-.16*(i>>2))/1.4)
     const active=i===5||j===5
     const left=pts[i],right=pts[j]
     const path=q=>{
       const z=between(left,right,q)
       if(j===i+1){
         const a=((i%4)-1.5+q)*1.08,r=248-27*Math.floor(i/4)
         return between([640+r*sin(a),293-r*cos(a)],between(target(i),target(j),q),fold)
       }
       return z
     }
     let prev=left
     for(let h=1;h<=14&&u>0;h++){
       const next=path(h*u/14)
       line(g,prev,next,active?teal:teal+'62',active?3.4:1.75)
       prev=next
     }
     if(active){
       const p=step(f,.32,.682)
       fade(g,sin(PI*p),()=>glow(g,path(i===5?p:1-p),gold,4.7))
     }
   }
   for(const i of cells){
     const u=step(reach*5,i%4+.16*(i>>2),i%4+.69+.16*(i>>2))
     const color=i===5?wine:offset(i)===1?teal:pale
     const p=pts[i],r=(i===5?9:6)+fold*(i===5?6:4)
     fade(g,u,()=>{
       dot(g,p,r,paper);hoop(g,p,r,color,2.2);dot(g,p,r*.47,color)
       if(i===5){
         const t=step(f,.35,.77)
         fade(g,sin(t*PI),()=>hoop(g,p,r+21*t,wine,2.2))
       }
     })
   }
 })
 opening(g,f,body.landing,()=>paint(g,0,lang),teal)
}
function orbit(side,j){
 const a=PI*(-.72+1.44*(j>>2)/39),r=159+19*(j%4)
 return [(side?984:296)+r*sin(a),296-r*cos(a)]
}
const label=(g,lang,side,x,y,w=360)=>{
 if(side)words(g,lang,'健康組誤報','False alarms',x,y,27,teal,w)
 else words(g,lang,'故障組及時預警','Timely warnings',x,y,27,wine,w)
}
// There is no identity correspondence between runs inferred from totals.
// A fixed ordering simply fills the old count, then the numerical excess.
function tally(g,i,j,a){
 const side=i===1
 const x0=side?984:296
 const middle=[x0+(j%16-7.5)*24.5,293+(Math.floor(j/16)-4.5)*24.5]
 return between(orbit(side,j),middle,a)
}
function unfold(g,u,v,w,lang){
 const fromBody=1-step(u,.012,.125)
 if(fromBody>0)fade(g,fromBody,()=>body.finalAnswer(g,{lang}))
 if(u<.014)return
 const rank=step(w,.018,.46)
 const counts=step(u,.019,.092)
 for(const i of [0,1]){
   const key=i?'falseAlarm':'hit',col=i?teal:wine
   const n=net[key],old=ind[key],extra=n-old
   const x=i?984:296,p=i?v:u
   const open=step(p,i?.045:.094,i?.44:.474)
   const lifted=step(p,.448,.86)
   const stay=1-step(w,.012,.236)
   fade(g,counts,()=>{
     for(let j=0;j<count;j++){
       const point=tally(g,i,j,open)
       const excess=j>=old&&j<n
       const drawRank=!i&&j<net.hit
       const k=excess?(j-old)/extra:0
       const p=step(lifted,k*.31,.68+k*.31)
       const r=excess?7.5+sin(p*PI)*2:6.25
       const c=excess?gold:col
       const target=drawRank?rankPoint(j,net.hit,411):point
       fade(g,drawRank?1-step(w,.32,.466):1-step(w,.045,.31),()=>{
         const pt=between(point,target,rank)
         if(j<n)dot(g,pt,mix(r,2.5,rank),c)
         else hoop(g,pt,r,'#A99A8B',1.6)
         if(excess)hoop(g,pt,9.9,gold,1.5)
       })
       if(excess){
         const end=[640+30*(j-old-(extra-1)/2),i?391:212]
         const pt=between(point,end,p)
         pt[1]-=(i?1:-1)*38*sin(p*PI)
         fade(g,step(p,.001,.15)*stay,()=>glow(g,pt,gold,8.3))
       }
     }
     fade(g,stay*step(u,.112,.144)*(1-step(open,.01,.19)),()=>{
       label(g,lang,i,x,225,264)
       text(g,n+' / '+count,x,305,40,col,'center','bold')
       text(g,'+ '+extra,x,372,33,gold)
     })
     fade(g,stay*step(open,.77,.999),()=>{
       label(g,lang,i,x,72)
       text(g,'n = '+count,x,136,26,pale)
       text(g,old+'  →  '+n,x,475,43,col)
       const y=i?182.75:403.25
       const X=x+(old%16-7.5)*24.5
       fade(g,step(lifted,.02,.61),()=>{
         const stop=X-11+24.5*extra*lifted
         bracket(g,X-11,stop,i?y-17:y+20)
       })
     })
     fade(g,stay*step(lifted,.26,.93),()=>{
       text(g,'+ '+extra,640,i?327:148,46,gold)
       line(g,[i?783:497,i?391:212],[i?701:528,i?391:212],gold,2.3,[5,7])
     })
   })
 }
 fade(g,step(u,.47,.71)*(1-step(w,.013,.19)),()=>{
   words(g,lang,'獨立累積和  →  圖累積和','Independent CUSUM  →  Graph CUSUM',640,554,26,ink,685)
 })
}
function rankPoint(j,n,y){
 return [640+6.6*(j-(n-1)/2),y]
}
function medians(g,w,z,lang){
 const out=step(z,.032,.46)
 const layers=step(w,.16,.47)
 const spread=step(w,.42,.83)
 const wordsOut=1-step(z,0,.21)
 for(const [i,row] of [ind,net].entries()){
   const y=i?411:208,n=row.hit,ink0=i?teal:wine
   const start=Math.floor((n-1)/2),end=Math.ceil((n-1)/2)
   const q=step(w,i?.32:.17,i?.459:.47)
   const exit=i?1-step(z,.3,.49):1-step(z,.07,.28)
   for(let j=0;j<n;j++){
     const point=rankPoint(j,n,y)
     const orig=i?between(tally(g,0,j,1),point,step(w,.018,.46)):between(rankPoint(j,net.hit,411),point,q)
     const p=between(orig,i?finalDot(0,j):rankPoint(j,net.hit,411),out)
     const central=j>=start&&j<=end
     const distance=Math.min(Math.abs(j-start),Math.abs(j-end))
     const a=step(spread,(1-distance/(n/2))*.83,(1-distance/(n/2))*.83+.16)
     fade(g,q*exit,()=>{
       if(central&&a>.96)glow(g,p,gold,3.2)
       else dot(g,p,mix(2.6,i?5.45:2.6,out),a>.52?ink0:'#B8A99A')
     })
   }
   fade(g,layers*wordsOut,()=>{
     words(g,lang,i?'圖累積和':'獨立累積和',i?'Graph CUSUM':'Independent CUSUM',294,y-73,25,ink0,351)
     text(g,'n = '+n,294,y+51,27,ink0)
     const limit=mix(6.6*((n-1)/2),i?8:10,spread)
     for(const sign of [1,-1]){
       const x=640+sign*limit
       line(g,[x,y-17],[x,y+18],gold,2.7)
     }
     fade(g,step(spread,.79,.984),()=>{
       const mark=start===end?'#'+(start+1):'#'+(start+1)+'  ·  #'+(end+1)
       text(g,mark,640,y-47,29,gold)
       text(g,row.lead+' s',640,y+50,37,ink0)
     })
   })
 }
 fade(g,step(w,.395,.639)*wordsOut,()=>words(g,lang,'按提前時間排序','Ranked by lead time',640,63,26,pale,600))
 fade(g,step(w,.803,.986)*wordsOut,()=>{
   line(g,[852,258],[930,258],gold,2.8)
   line(g,[852,461],[930,461],gold,2.8)
   line(g,[912,258],[912,461],gold,2.8)
   text(g,'+ '+(net.lead-ind.lead)+' s',986,351,40,gold)
 })
}
function finalDot(side,j){
 const x=side?1005:275
 return [x+(j%16-7.5)*22,283+(Math.floor(j/16)-4.5)*22]
}
function limit(g,z,lang){
 const land=step(z,.21,.475),project=step(z,.412,.769)
 const fold=step(z,.59,.948)
 for(const side of [0,1]){
   const key=side?'falseAlarm':'hit',a=ind[key],b=net[key],x=side?1005:275
   const col=side?teal:wine
   for(let j=0;j<count;j++){
     const p=finalDot(side,j)
     const v=side?step(z,.18+.18*(j%16)/15,.456+.18*(j%16)/15):step(z,.356,.5)
     fade(g,v,()=>{
       if(j>=b)hoop(g,p,5.5,'#AB9A8D',1.5)
       else if(j>=a){dot(g,p,6.9,gold);hoop(g,p,9,gold,1.5)}
       else dot(g,p,5.45,col)
     })
   }
   fade(g,land,()=>{
     label(g,lang,side,x,81,362)
     text(g,'n = '+count,x,135,26,pale)
     text(g,a+'  →  '+b,x,446,39,col)
     text(g,'+ '+(b-a),x,507,41,gold)
   })
 }
 fade(g,land,()=>words(g,lang,'模擬','Simulation',640,81,26,ink,301))
 // Reconstruct the sixteen synthetic sites. The question mark emerges
 // in the empty neighborhood where independent observations would go.
 const place=i=>{
   const square=fixed(640,283,65,i)
   const a=2*PI*i/16
   const open=[640+125*sin(a),283-125*cos(a)]
   const pos=between(square,open,fold)
   return between(finalDot(0,9*16+i),pos,project)
 }
 const pts=cells.map(place)
 fade(g,step(z,.414,.59)*(1-step(fold,.02,.79)),()=>{
   for(const i of cells)for(const j of body.links[i])if(i<j)
     line(g,pts[i],pts[j],offset(i)===0||offset(j)===0?teal:'#B5A292',2.5)
 })
 for(const i of cells){
   const p=pts[i]
   fade(g,step(project,.13,.64),()=>{
     dot(g,p,10,paper);hoop(g,p,10,i===5?wine:teal,2.1)
     fade(g,1-fold,()=>dot(g,p,i===5?6:4,i===5?wine:teal))
   })
 }
 fade(g,step(fold,.46,.875),()=>text(g,'?',640,283,105,gold))
 fade(g,step(z,.693,.872),()=>words(g,lang,'獨立量測','Independent data',640,475,26,pale,339))
 fade(g,step(z,.545,.748),()=>words(g,lang,'獨立累積和  →  圖累積和','Independent CUSUM  →  Graph CUSUM',640,559,24,ink,660))
}
function ending(g,t,lang){
 const frac=(a,b)=>unit((t-a)/(b-a))
 const u=frac(A,B),v=frac(B,C),w=frac(C,D),z=frac(D,F)
 g.lineCap=g.lineJoin='round'
 if(w<.469)unfold(g,u,v,w,lang)
 if(w>.161&&z<.494)medians(g,w,z,lang)
 if(z>.18)limit(g,z,lang)
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
