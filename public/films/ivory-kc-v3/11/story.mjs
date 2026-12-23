// EP11 · One missing coordinate and two leak signatures.
import {opening,mix,unit,step,text,line,dot,glow,fade,paper,wine,red,ink,pale,gold,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {layouts,edges} from './body/data.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const lab=body.lab,nativePalette=true
const [intro,cut,closing]=sections
const plate=(g,t,lang,p=null)=>body.draw(g,stateAt(original,t,lang,p,lab))
const tau=2*Math.PI,blue='#155C8A',grey='#66585A'
const xy=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const arc=(p,q,r,u)=>xy(xy(p,q,u),xy(q,r,u),u)
const label=(g,t,x,y,s,c,max=1160)=>text(g,t,x,y,s,c,'center','sans',max)
const pick=body.filmPair(true),omitted=body.profile(pick.method,pick.drop)
const all=body.profile(pick.method,0),pair=omitted.pairs[0],lost=omitted.lost
const sites=layouts[pick.method],zones=[pair.a,pair.b],colors=[blue,gold]
const scores=[body.benchmark(2,8,40),body.benchmark(3,8,40)]
const size=35*35,delta=scores[1].hits-scores[0].hits
const station=(id,x=104,y=90,d=87)=>[x+id%6*d,y+Math.floor(id/6)*d]
function ring(g,p,r,c,w=2){
 g.beginPath();g.arc(...p,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function echo(g,p,h,c,r=12,width=16){
 if(h>0&&h<1)fade(g,4*h*(1-h),()=>ring(g,p,r+width*h,c,2.6))
}
function square(g,[x,y],r,c){
 g.fillStyle=paper;g.fillRect(x-r,y-r,2*r,2*r)
 g.strokeStyle=c;g.lineWidth=2.5;g.strokeRect(x-r,y-r,2*r,2*r)
}
function trail(g,path,h,c,r=5){
 if(h<=0||h>=1)return
 fade(g,step(h,0,.11)*(1-step(h,.89,1)),()=>{
   for(let k=18;k>0;k--)line(g,path(unit(h-k*.006)),path(unit(h-(k-1)*.006)),c+'A9',r*(1-k/19))
   glow(g,path(h),c,r)
 })
}
function prologue(g,f,lang){
 // The first two sites are pixels of the actual zoomed-in network.
 // The pen joins the right rim of the gold ring at node 30.
 const focus=zones.map(id=>station(id,370,-677,217))
 opening(g,f,[focus[1][0]+34,focus[1][1]],()=>plate(g,0,lang),blue)
 const onArc=u=>{
   const a=Math.PI*(.23+1.54*u),r=132+5.8*Math.sin(tau*5*u)
   return [640+r*Math.cos(a),293+r*Math.sin(a)]
 }
 for(let i=0;i<7;i++){
   const p=onArc(i/6)
   fade(g,step(f,.308+i*.019,.392+i*.019)*(1-step(f,.544,.634)),()=>{
     square(g,p,6.8,teal);dot(g,p,2.6,teal)
   })
 }
 for(const [i,p]of focus.entries()){
   const u=step(f,.557+.037*i,.93)
   const q=arc(onArc(i?2/6:4/6),i?[381,310]:[557,127],p,u)
   fade(g,step(f,.509,.631)*(1-step(f,.891,1)),()=>{
     ring(g,q,7+27*u,colors[i],2.5)
     if(u<1)dot(g,q,4*(1-u),colors[i])
   })
 }
}
// Multiplying the omitted coordinate by h and renormalizing each
// seven-vector gives the exact two endpoint signatures at h=0 and h=1.
function readings(h){
 const rows=zones.map(zone=>{
   const row=all.vectors[zone-1].map((v,i)=>v*(i+1===pick.drop?h:1))
   const length=Math.hypot(...row)
   return row.map(v=>v/length)
 })
 const d=Math.hypot(...rows[0].map((v,i)=>v-rows[1][i]))
 return {rows,d}
}
const X=i=>650+81*i,base=415,barX=X(pick.drop-1)
const distX=d=>625+556*d/.9
function bars(g,u,v,z,h){
 const {rows,d}=readings(h)
 for(const [j,id]of zones.entries())text(g,'#'+id,680+130*j,75,32,colors[j])
 text(g,'d = '+d.toFixed(4),1070,75,35,wine)
 for(const [i,id]of sites.entries()){
   const x=X(i),visible=id===lost?h:1
   text(g,String(id),x,base+31,25,visible>.5?grey:red)
   for(const [j,c]of colors.entries()){
     const cx=x+(j?13:-13),height=291*rows[j][i],top=base-height
     if(height<.1)continue
     const paint=g.createLinearGradient(cx,top,cx,base)
     paint.addColorStop(0,c+'CA');paint.addColorStop(1,c+'45')
     g.fillStyle=paint;g.fillRect(cx-10,top,20,height)
     line(g,[cx-10,top],[cx+10,top],c,2.3)
   }
 }
 line(g,[611,base],[1180,base],grey,2)
 fade(g,1-step(h,0,.23),()=>{
   line(g,[barX,base-105],[barX,base],red+'71',2,[4,6])
   for(const a of [-1,1])line(g,[barX-11,base-42-a*11],[barX+11,base-42+a*11],red,4)
   echo(g,[barX,base-42],step(u,.04,.445),red,17)
 })
 const tips=rows.map(row=>base-291*row[pick.drop-1])
 // Bracket the newly restored coordinate, distinct from the full chord d.
 const bracket=step(v,.473,.84)*(1-step(z,.42,.61))
 fade(g,bracket,()=>{
   const x=barX+39,y=mix(tips[0],tips[1],bracket)
   line(g,[x,tips[0]],[x,y],wine,3)
   for(const a of [tips[0],y])line(g,[x-6,a],[x+6,a],wine,2.4)
   echo(g,[x,y],step(v,.792,.996),gold,7)
 })
 // Sweep the actual 595 post-omission distances. Never leave their
 // distribution visible when the missing sensor is being restored.
 const spread=step(u,.087,.466),returning=step(z,.857,.973)
 const shown=spread*(1-step(v,.011,.171))+returning
 const y=523,p=[distX(d),y],scan=step(u,.319,.82)
 fade(g,spread,()=>{
   line(g,[625,y],[1181,y],pale,2)
   fade(g,shown,()=>{
     const pairs=omitted.pairs,n=pairs.length
     for(let i=0;i<Math.floor(n*spread);i++){
       const k=n-i-1,a=pairs[k]
       dot(g,[distX(a.d),y-4.7*(k%6)],a.d<.05?2.9:1.8,a.d<.05?red:pale+'95')
     }
     const k=Math.round((n-1)*(1-scan))
     if(scan>0)glow(g,[distX(pairs[k].d),y-4.7*(k%6)],gold,6)
     fade(g,step(u,.784,.928)*step(shown,.53,.94),()=>text(g,'min d   ·   #'+pair.a+'  /  #'+pair.b,902,561,28,wine))
   })
   fade(g,1-step(shown,.057,.502),()=>{
     for(const a of [0,.3,.6,.9]){
       const x=distX(a)
       line(g,[x,y-5],[x,y+6],pale,2)
       text(g,String(a),x,y+30,23,pale)
     }
     line(g,[distX(pair.d),y],p,wine,4.5)
     ring(g,[distX(pair.d),y],7,wine,2.5)
     glow(g,p,teal,7)
   })
 })
 return p
}
// Same left half of the last frame and lab, clipped before its graph.
// The right half uses the same readings with a continuous restore action.
function network(g,u,v,w,h,lang){
 const shrink=step(w,.01,.197)
 const at=id=>station(id)
 fade(g,1-step(w,.065,.124),()=>{
   const scale=mix(1,36.8/87,shrink)
   g.translate(...xy(station(0),site(1,0),shrink));g.scale(scale,scale);g.translate(-104,-90)
   g.beginPath();g.rect(50,48,532,520);g.clip()
   plate(g,0,lang,{...pick,drop:h>.18?0:pick.drop})
   const a=at(pair.a),b=at(pair.b)
   echo(g,b,step(u,.013,.381),red,30)
   const focus=step(u,.511,.796)*(1-step(v,0,.217))
   fade(g,focus,()=>{
     line(g,xy(a,b,.21),xy(a,b,.21+.58*focus),wine,2.8,[4,5])
     for(const [i,p]of [a,b].entries())ring(g,p,27+3*focus,colors[i],2.6)
   })
   echo(g,a,step(u,.598,.912),blue,21)
   echo(g,b,step(u,.708,.992),gold,25)
 })
 const route=t=>arc(at(lost),[722,583],[barX,base-42],t)
 trail(g,route,step(v,.005,.296),teal,5)
}
// A second copy of the same weighted network shows where the two
// designs differ. All seven sites participate in each benchmark.
const cx=j=>167+j*269
const site=(j,id)=>station(id,cx(j)-92,39,36.8)
const color=j=>j?teal:red
function designs(g,w,L){
 for(let j=0;j<2;j++){
   const expand=j?step(w,.01,.197):1
   fade(g,j?step(w,.065,.124):step(w,.145,.259),()=>{
     const c=color(j),at=id=>xy(station(id),site(j,id),expand)
     const sensors=layouts[j+2]
     for(const [a,b,k]of edges)line(g,at(a),at(b),'#C5B6A4',mix(7,3.2,expand)*k)
     for(let i=0;i<36;i++){
       const p=at(i),r=mix(9,3.8,expand)
       dot(g,p,r,paper);ring(g,p,r,pale,1.6)
       if(!i)dot(g,p,r,blue)
       if(sensors.includes(i)){
         square(g,p,mix(21,8.5,expand),c);dot(g,p,r*.89,c)
       }
     }
     fade(g,step(w,.153,.26),()=>label(g,j?L('考慮缺失','Dropout-aware'):L('完整讀數','Nominal'),cx(j),252,23,c,251))
   })
 }
 for(const [i,id]of [1,12,30,34].entries()){
   trail(g,t=>xy(site(1,id),site(0,id),t),step(w,.144+.009*i,.245+.009*i),gold,3.6)
 }
}
function experiment(g,w,z,L){
 const t=step(z,0,.225),p=step(w,.207,.531),q=step(w,.478,.895)
 const show=step(w,.197,.297)
 const bell=a=>[cx(0)+204*(a-.5),484-130*Math.exp(-.5*((a-.5)/.147)**2)]
 const prob=a=>[cx(1)+76*Math.sin(tau*a),419-76*Math.cos(tau*a)]
 fade(g,show,()=>{
   label(g,L('雜訊','Noise')+'  8%',cx(0),297,24,pale)
   fade(g,step(w,.449,.582),()=>{
     label(g,L('少一個讀數','1 missing')+'  40%',mix(cx(1),417,t),297,23,pale,250)
     fade(g,t,()=>line(g,[77,318],[526,318],pale+'77',1.8))
   })
   fade(g,1-t,()=>{
     line(g,[62,484],[273,484],pale,2)
     for(let i=0;i<92;i++){
       const a=i/92*p,b=(i+1)/92*p
       const A=bell(a),B=bell(b)
       line(g,A,[A[0],484],blue+'34',2.4);line(g,A,B,blue,3)
     }
     if(p>0)glow(g,bell(p),blue,5)
     fade(g,step(w,.424,.589),()=>{
       ring(g,[cx(1),419],76,'#DECFB9',13)
       g.beginPath();g.arc(cx(1),419,76,-tau/4,tau*(.4*q-.25))
       g.strokeStyle=gold;g.lineWidth=13;g.lineCap='butt';g.stroke()
       if(q>0)glow(g,prob(.4*q),gold,6)
       fade(g,1-step(t,0,.18),()=>text(g,'−1',cx(1),419,31,gold))
     })
   })
 })
 // The same conditions apply to both layouts. Each grid is ordered
 // by the aggregate count in that arm, not by paired trial identity.
 const reach=step(z,.074,.446)
 if(t>0){
   for(let j=0;j<2;j++){
     const c=color(j),count=scores[j].hits,active=Math.floor(reach*count)
     for(let i=0;i<size;i++){
       const row=Math.floor(i/35),col=i%35
       const end=[cx(j)+5.28*(col-17),335+5.28*(34-row)]
       const f=step(t,.11*row/34,.87+.11*row/34)
       const pos=xy(j?prob(i/size):bell(i/size),end,f)
       dot(g,pos,2.02*f,i<active?c:'#D9CEBD')
     }
     fade(g,step(z,.366,.477),()=>text(g,count.toLocaleString('en-US')+' / 1,225',cx(j),554,28,c))
   }
   fade(g,step(z,.388,.501),()=>text(g,'+'+delta,302,425,32,gold))
 }
}
function ending(g,t,lang){
 const [A,B,C,D,F]=closing,jump=(a,b)=>unit((t-a)/(b-a))
 const u=jump(A,B),v=jump(B,C),w=jump(C,D),z=jump(D,F)
 const L=(zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+'   '+en
 if(!u)return plate(g,original.duration-.00001,lang)
 const h=step(v,.236,.649)*(1-step(z,.6,.848))
 network(g,u,v,w,h,lang)
 designs(g,w,L)
 experiment(g,w,z,L)
 const mark=bars(g,u,v,z,h)
 // Return from the seven-site comparison to the one vulnerable pair.
 // Keep this illustrative omission separate from the random losses above.
 echo(g,site(1,lost),step(z,.414,.575),red,9,6)
 const pointer=a=>arc(site(1,lost),[702,128],[barX,base-42],a)
 trail(g,pointer,step(z,.51,.686),red)
 for(const [at,p,c,r]of [[.91,[barX,base-42],red,14],[1.8,mark,gold,9],[2.52,site(1,lost),teal,10],[3.29,mark,wine,8]]){
   echo(g,p,step(t,F+at-.18,F+at+.84),c,r,c===teal?5:16)
 }
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
