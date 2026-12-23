// The six strands trace individual forecasts into a common number line.
// Each mark in the final field has a fixed case, coordinate and time.
import {opening,mix,step,unit,fade,line,dot,glow,text,ink,wine,gold,paper,pale} from './identity.mjs'
import * as body from './body/scene.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const pine='#365E4A',sea='#494A90',pi=Math.PI
const {sin,cos,floor,round}=Math
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const shift=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const choose=(l,z,e)=>l==='zh'?z:l==='en'?e:z+'  '+e
const first=body.example(0,.075),old=body.example(0),wide=body.example(.002)
const X=x=>640+(x-1)*2140
const before=body.total(0,0),after=body.total(0,20)
const cells=seq(888,i=>{
  const row=floor(i/111),j=i%111,b=floor(row/2),d=row%2
  return {b,d,j,tick:after.rows[b].steps[d][j]}
})
function prologue(g,f,lang){
 // Draw the six threads as a fan around KC. The small ticks settle on
 // precisely the abscissas of the opening example before the ink releases.
 g.lineJoin=g.lineCap='round'
 const arc=step(f,.48,.868),stretch=step(f,.64,.934)
 fade(g,step(f,.03,.24)*(1-step(f,.837,.99)),()=>{
   const sectors=seq(6,i=>i)
   for(const i of sectors){
     const c=i%2?sea:pine
     const a=(i-2.5)*.691,cap=[640+109*(i-2.5),89+8*(i-2.5)**2]
     const tip=[X(first.points[i]),320]
     const radius=t=>158+49*t+15*sin(pi*t)
     const turn=t=>a+.76*(1-t)*step(f,.14,.6)+.28*t
     const p=t=>[640+radius(t)*sin(turn(t)),293-radius(t)*cos(turn(t))]
     const path=t=>{
       const d=[mix(cap[0],tip[0],t*t*(3-2*t)),mix(cap[1],320,t)]
       return shift(p(t),d,mix(arc,stretch,t))
     }
     fade(g,step(f,.055+.036*i,.19+.036*i),()=>{
       const u=step(f,.11+.038*i,.46+.032*i)
       g.beginPath();g.moveTo(...path(0))
       for(let j=1;j<=58;j++)g.lineTo(...path(u*j/58))
       g.lineWidth=3;g.strokeStyle=c+'BB';g.stroke()
       dot(g,path(0),7.2,c)
       glow(g,path(u),c,5.9)
       const v=step(f,.67,.832)
       if(v){
         const y=320-20*v
         line(g,[tip[0],y],[tip[0],320+19*v],c,2)
       }
     })
   }
   const w=step(f,.62,.86)
   if(w)line(g,[640-535*w,320],[640+535*w,320],pale+'8F',2)
   // Keep the shrinking mark legible in front of the emerging strands.
   fade(g,step(f,.51,.65)*(1-step(f,.827,.914)),()=>{
     const center=shift([640,293],body.landing,step(f,.62,.965))
     dot(g,center,151*(1-.935*step(f,.62,.92)),paper)
   })
 })
 opening(g,f,body.landing,()=>paint(g,0,lang),pine)
}
function interval(g,u,v,w,lang){
 const offset=.002*step(v,.048,.829),d=body.example(offset)
 fade(g,1-step(w,0,.217),()=>{
   body.strip(g,lang,offset,1,step(v,.4,.58)*(1-step(v,.65,.9)))
   const x1=X(d.mean-d.radius),x2=X(d.mean+d.radius)
   const rise=step(u,.02,.68)
   fade(g,rise,()=>{
     // Only the two endpoints move. The mean marker and all six
     // projections remain fixed, even while the interval changes status.
     for(const x of [x1,x2]){
       const y=320+141*rise
       line(g,[x,437],[x,y],pine,2.6)
       glow(g,[x,y],pine,6.1)
     }
     const d=(x2-x1)*.5*rise
     line(g,[640-d,461],[640+d,461],pine,2.5)
     const digits=offset===0?'σ':'(σ + '+(offset===.002?'0.002':offset.toFixed(5))+')'
     fade(g,step(u,.29,.86),()=>{
       text(g,'μ ± k '+digits,640,534,39,ink)
       fade(g,step(v,.82,.99),()=>text(g,'ΔW ≈ '+(2*(wide.radius-old.radius)).toFixed(4),1044,535,32,gold))
     })
   })
 })
}
function actual(g,w,z,lang){
 // First unfold a count for the paired S test. Then put back the four
 // case boundaries, in the saved order. No forecast values are simulated.
 const lift=step(w,.243,.364),tick=round(step(w,.365,.801)*20)
 const t=step(z,.012,.597),d=body.total(0,tick)
 const msg=(zh,en,x,y,n,c)=>text(g,choose(lang,zh,en),x,y,n,c,'center','bold')
 const x0=141,y0=86,dx=7.33
 const point=(b,i,j)=>[x0+dx*j,y0+b*118+i*33]
 const bound=step(z,.49,.83)
 const hot=x=>sin(pi*unit((z-x)/.31))
 for(const [i,{b,d,j,tick:first}] of cells.entries()){
   const p=[82+(i%37)*16,63+21*floor(i/37)]
   const start=[X(1+wide.radius*((i%37)/18-1)),320]
   const u=step(w,.03+.105*(i/888),.225+.12*(i/888))
   const flight=step(t,.059*b,.804+.059*b)
   const q=shift(shift(start,p,u),point(b,d,j),flight)
   q[1]-=sin(flight*pi)*24
   const ok=first<=tick,extra=ok&&first>0
   const h=extra?gold:ok?pine:wine
   const thin=step(flight,.17,.98)
   fade(g,u,()=>{
     // An uncovered reading is hollow. A new hit is gold and has a
     // second short cap when the coordinates line up.
     const width=mix(10.8,5.9,thin),height=mix(10.8,26.4,thin)
     const x=q[0]-width*.5,y=q[1]-height*.5
     g.fillStyle=h;g.fillRect(x,y,width,height)
     if(!ok){
       g.fillStyle=paper;g.fillRect(x+1.7,y+1.9,width-3.4,height-3.8)
     }else if(extra&&thin>.8){
       g.fillStyle=gold;g.fillRect(x,y-4,width,2.2)
     }
   })
 }
 fade(g,lift*(1-step(z,.04,.30)),()=>{
   msg('結構模型','Structured',935,89,29,pine)
   text(g,'S     '+before.hits+' / 888',935,168,37,ink)
   const right=943
   line(g,[right,216],[right,291],gold,3)
   for(const side of [-1,1])line(g,[right,291],[right+side*10,274],gold,3.2)
   if(tick)text(g,'+'+(d.hits-before.hits),1043,246,36,gold)
   text(g,d.hits+' / 888',935,366,59,pine)
   text(g,(100*d.share).toFixed(2)+'%',935,461,42,pine)
   const x=935+474*(d.share-.5)
   line(g,[698,535],[1172,535],pale+'68',3.6)
   line(g,[698,535],[x,535],pine,5.6)
   glow(g,[x,535],pine,6.3)
 })
 fade(g,step(z,.46,.64),()=>{
   for(let b=0;b<4;b++){
     const y=y0+b*118+16.5
     const r=after.rows[b],miss=222-r.hits
     text(g,'ABCD'[b],63,y,37,ink)
     for(let i=0;i<2;i++)text(g,i?'y':'x',104,y0+b*118+i*33,25,pale)
     text(g,r.hits+' / 222',1106,y-8,36,pine)
     fade(g,step(z,.524+.05*b,.709+.045*b),()=>{
       text(g,choose(lang,'漏失','Missed')+'  '+miss,1106,y+36,25,miss?wine:pale,'center','bold')
     })
     if(miss){
       const k=hot(.53+b*.139)
       fade(g,k,()=>{
         const x=x0+dx*110*step(z,.53+b*.139,.84+b*.139)
         line(g,[x,y-38],[x,y+37],wine,2.3)
       })
     }
   }
   fade(g,bound,()=>{
     text(g,'S      '+before.hits+' / 888  →  '+after.hits+' / 888',628,555,40,pine)
     text(g,'+'+(after.hits-before.hits),995,555,35,gold)
   })
 })
}
function ending(g,t,lang){
 if(t<.00001)return paint(g,original.duration-.00001,lang)
 g.lineJoin=g.lineCap='round'
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(w<.218)interval(g,u,v,w,lang)
 if(w>0)actual(g,w,z,lang)
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
