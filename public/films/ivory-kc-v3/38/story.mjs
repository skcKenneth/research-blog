// The opening ratio trace touches zero. Return to its diagonal,
// then test what the three open circles leave unresolved.
import {opening,step,mix,unit,fade,line,dot,glow,text,wine,gold,ink,paper,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {seq,traces,stable,rest,saddle,fixed,pass,arrival,means,hits,only,missing,trials,bound} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {cos,sin,PI,min,max,floor}=Math,tau=2*PI
const sage='#365E4A',ash='#64565C',pale='#D3C4B1'
const span=(u,a,b,c,d)=>step(u,a,b)*(1-step(u,c,d))
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const blend=(p,r,t)=>[mix(p[0],r[0],t),mix(p[1],r[1],t)]
const arc=(p,r,t,h=66)=>add(blend(p,r,t),0,-h*sin(PI*t))
const label=(g,s,x,y,col,n=30,w=540)=>text(g,String(s),x,y,n,col,'center','bold',w)
function pair(g,lang,z,e,x,y,c,n=27){
 if(lang!=='en')label(g,z,x,y-(lang==='both'?16:0),c,n)
 if(lang!=='zh')label(g,e,x,y+(lang==='both'?16:0),c,n-1)
}
function drawLine(g,a,c,w=3.4){
 if(a.length<2)return
 g.beginPath();g.moveTo(...a[0])
 for(const p of a.slice(1))g.lineTo(...p)
 g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function ring(g,p,c,r=10,w=2.7){
 g.beginPath();g.arc(...p,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function clipped(g,x,y,w,h,cb){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();cb();g.restore()
}
const sample=traces[3].filter(p=>p[0]<=10)
const chart=([t,m])=>[143+100*t,303-175*m]
const points=sample.map(chart)
function begin(g,u,lang){
 opening(g,u,body.landing,()=>stock(g,0,lang),sage)
 // A short echo of the actual plotted trace unfolds across the arc,
 // then pulls back to the first vertex before the replay begins.
 fade(g,span(u,.212,.384,.888,.98),()=>{
   const k=step(u,.22,.579)
   const v=step(u,.573,.808)
   const pull=step(u,.742,.953)
   const echo=[]
   for(const [i,p]of points.entries()){
     const f=i/(points.length-1)
     const theta=PI*(1+f),r=168+10*sample[i][1]
     const start=[640+r*cos(theta),293+r*sin(theta)]
     const current=blend(start,p,v)
     const tip=blend(current,body.landing,pull)
     if(f<=k)echo.push(tip)
   }
   const z=blend([640,293],body.landing,step(u,.62,.965))
   const width=139*(1-.935*step(u,.62,.92))
   const clear=p=>max(step(u,.81,.894),step(Math.hypot(p[0]-z[0],p[1]-z[1]),width+2,width+25))
   for(const [i,p]of echo.entries()){
     if(i)fade(g,min(clear(p),clear(echo[i-1])),()=>line(g,echo[i-1],p,sage,2.3))
     fade(g,clear(p),()=>{
       const exact=sample[i][0]===4
       dot(g,p,exact?5.5:3.1,exact?gold:sage)
       if(exact)ring(g,p,gold,10,2)
     })
   }
 })
}
const plane=([u,v])=>[344+106*u,431-106*v]
const project=p=>plane(p.map(n=>n/3))
const num=hits.at(-1),capped=means.at(-1)
const row=body.closingPoints
function geometry(g,a,b,c,lang){
 const turn=step(a,.012,.571)
 const fit=step(a,.266,.849)
 const exit=step(c,.002,.162)
 const o=plane([0,0]),z=plane([3.35,3.35])
 if(turn<1){
   // Preserve each vertex while its height shrinks onto the line of ties.
   const p=points.map(([x,y])=>blend([x,y],blend(o,z,(x-143)/1000),turn))
   fade(g,1-turn,()=>drawLine(g,p,wine,3.8))
   glow(g,blend(body.finalPose,blend(o,z,.4),turn),gold,7.5)
 }
 const k=step(a,.22,.64)
 fade(g,1-exit,()=>{
   line(g,blend([143,303],o,turn),blend([1143,303],z,turn),sage,2.4,[6,6])
   fade(g,k,()=>{
     for(let i=0;i<2;i++){
       const p=plane(i?[0,3.35]:[3.35,0])
       line(g,o,p,ash,2.5)
       label(g,i?'v':'u',p[0]+(i?-30:33),p[1],i?teal:wine)
       const path=seq(127,j=>{
          const x=3.35*fit*j/126
          return plane(i?[x,fixed(x)]:[fixed(x),x])
       })
       drawLine(g,path,i?teal:wine,3.9)
       if(fit<1)glow(g,path.at(-1),i?teal:wine,5.6)
     }
   })
   for(const [i,r]of rest.entries()){
     const p=plane(r)
     const t=step(a,.403+.079*i,.641+.079*i)
     fade(g,t,()=>{
       dot(g,p,11,paper)
       if(i===1)ring(g,p,gold,8)
       else{
         const col=i?teal:wine
         dot(g,p,8.6,col)
         ring(g,p,col,15+9*(1-t),2.3)
       }
     })
   }
   fade(g,step(a,.348,.705)*(1-step(b,.044,.266)),()=>{
     label(g,'m = 0',943,170,ink,39)
     label(g,'u = v',943,237,sage,35)
     pair(g,lang,'相等','A tie',945,328,gold,29)
   })
   const travel=step(b,.018,.719)
   fade(g,step(b,.025,.194),()=>{
     const h=.5*step(b,.054,.264)
     line(g,plane([0,h]),plane([3.35-h,3.35]),teal,2.5)
     line(g,plane([h,0]),plane([3.35,3.35-h]),wine,2.5)
     const j=arrival*travel,u=min(arrival-1,floor(j))
     const p=blend(project(pass[u]),project(pass[u+1]),step(j-u,.47,.967))
     const route=pass.slice(0,u+1).map(project)
     drawLine(g,[...route,p],gold,3.7)
     for(const z of route)dot(g,z,4.4,gold)
     glow(g,p,gold,7.2)
     fade(g,step(b,.6,.749),()=>ring(g,p,teal,17))
     pair(g,lang,'示意','Sketch',213,187,ash,26)
     fade(g,step(b,.235,.498),()=>{
       label(g,'v − u > 0.5',972,177,teal,34)
       pair(g,lang,'首次到達','First arrival',971,273,teal,28)
     })
   })
 })
}
const X=x=>216+7.6*x
const item=(g,p,yes,r=8.3)=>{
 if(yes)dot(g,p,r,teal)
 else{dot(g,p,r,paper);ring(g,p,wine,r)}
}
function answer(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 const old=()=>stock(g,original.duration-.00001,lang)
 if(a<.002)return old()
 fade(g,1-step(a,.002,.17),()=>clipped(g,0,0,1280,96,old))
 if(a<.17)fade(g,1-step(a,.002,.17),()=>clipped(g,1162,249,100,124,old))
 if(c<.256)geometry(g,a,b,c,lang)
 const gather=step(b,.381,.96)
 const lock=step(c,.152,.335)
 const split=step(c,.43,.799)
 const height=step(d,.07,.6)
 const y1=mix(196,144,height),y2=mix(347,267,height)
 const target=j=>[mix(X(0),X(only),(j+.5)/num),y1]
 const left=mix(only,only*num/trials,split)
 const end=left+split*missing*bound/trials
 const release=step(t,F+3.76,F+5.06)
 const releaseGold=blend([X(end),y2],[640,127],release)
 const dim=step(c,.05,.218)
 fade(g,1-dim,()=>{
   label(g,'Ω = 18',277,579,ash,28)
   fade(g,1-step(b,.36,.61),()=>label(g,'T  ?',926,577,wine,32))
   fade(g,step(b,.568,.893),()=>label(g,num+' / '+trials,920,572,teal,33))
 })
 // The open outcomes are never assigned individual arrival times.
 // The bars show aggregate contributions to the two different means.
 if(lock>0)fade(g,lock,()=>{
    label(g,'Ω = 18',178,57,ash,28)
    const run=step(c,.123,.392)
    const p=[X(only*run),y1]
    line(g,[X(0),y1],p,teal,10)
    for(let j=0;j<2;j++){
      const r=j?y2:y1
      fade(g,j?step(c,.38,.63):1,()=>{
        line(g,[X(0),r-14],[X(0),r+14],ash,2.6)
        label(g,'n = '+(j?trials:num),123,r,ink,31)
      })
    }
    fade(g,step(c,.264,.432),()=>{
       pair(g,lang,'到達者','Arrivals',518,y1-58,teal,26)
       label(g,'≈ '+only.toFixed(2),p[0]+103,y1,teal,33)
    })
    fade(g,step(c,.37,.563),()=>{
       pair(g,lang,'截頂','Capped',470,y2-57,wine,26)
       line(g,[X(0),y2],[X(left),y2],teal,10)
       line(g,[X(left),y2],[X(end),y2],wine,10)
       for(let i=0;i<=missing;i++){
         const x=X(left+(end-left)*i/missing)
         line(g,[x,y2-10],[x,y2+10],wine,2.7)
       }
       glow(g,releaseGold,gold,6.2)
    })
    fade(g,step(c,.731,.91),()=>label(g,'≈ '+capped.toFixed(2),X(capped)+106,y2,wine,34))
    fade(g,span(c,.485,.725,1.1,1.4)*(1-step(d,.021,.26)),()=>{
      label(g,'3 × 240 / 20 = 36',831,426,wine,29)
    })
 })
 for(let j=0;j<trials;j++){
   const known=j<num
   const f=step(c,.001+.005*j,.25+.005*j)
   const p=target(j)
   const r=known?p:[mix(X(only)+72*(j-num),X(left+(j-num+.5)*(end-left)/missing),split),y2-38]
   const from=arc(row(j),r,f,29)
   if(known){
     const w=step(gather,j/20,(j+3)/20)
     fade(g,1-step(c,.4,.616),()=>item(g,from,true,8.3-2.3*f))
     fade(g,w*(1-f)*.7,()=>ring(g,from,teal,14.2,2.1))
   }else{
     const u=step(d,.037+(j-num)*.078,.511+(j-num)*.078)
     const z=arc(from,[811+49*(j-num),393],u,-21)
     item(g,z,false,8.6)
     const at=step(b,.593,.989)
     fade(g,((j===trials-1?1-step(a,.02,.38):0)+at)*(1-lock),()=>ring(g,z,gold,16,2.6))
   }
 }
 fade(g,step(d,.296,.646),()=>{
   label(g,'T > 240',605,393,wine,37)
   for(let j=0;j<missing;j++){
     const z=[811+49*j,393]
     const v=step(d,.4+.075*j,.71+.064*j)
     line(g,add(z,0,15),add(z,0,15+33*v),wine,2.2,[4,5])
     fade(g,v,()=>label(g,'?',z[0],459,wine,28))
   }
   fade(g,step(d,.511,.836),()=>pair(g,lang,'未截頂的平均值未知','Uncapped mean unknown',640,541,ink,31))
 })
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return begin(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 g.lineJoin='round';g.lineCap='round'
 answer(g,s.t-cut,s.lang)
}
