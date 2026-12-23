// EP06 · The missing pipe and the mode that grew.
import {opening,mix,unit,step,text,line,dot,glow,fade,paper,wine,red,ink,pale,gold,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {growth,triangle,inBand} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const lab=body.lab,nativePalette=true
const [intro,cut,closing]=sections
const plate=(g,t,lang,p=null)=>body.draw(g,stateAt(original,t,lang,p,lab))
const tau=2*Math.PI,mode=[-.5,1,-.5],example=triangle()
const q=example.q[1],s=example.s[1],weight=q/3
const xy=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const label=(g,word,x,y,size,c)=>text(g,word,x,y,size,c,'center','sans')
const X=v=>594+97*v
function oval(g,p,r,h,c,w=0){
 g.beginPath();g.ellipse(...p,r,h,0,0,tau)
 if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 else{g.fillStyle=c;g.fill()}
}
function echo(g,p,u,c){
 if(u<=0||u>=1)return
 fade(g,4*u*(1-u),()=>oval(g,p,13+20*u,13+20*u,c,2.6))
}
function prologue(g,f,lang){
 // The three curved ripples leave the KC arc and settle onto the exact
 // surface heights of the three cylinders at the body's first frame.
 const surfaces=mode.map((v,i)=>[335+305*i,(i===1?170:430)-2*.98*82*.084*v])
 opening(g,f,surfaces[1],()=>plate(g,0,lang),teal)
 for(const [i,k] of [.39,(1.5-.23)/1.54,0].entries()){
   const r=132+5.8*Math.sin(tau*5*k),a=Math.PI*(.23+1.54*k)
   const p=[640+r*Math.cos(a),293+r*Math.sin(a)]
   const u=step(f,.61,.915),m=xy(p,surfaces[i],u)
   m[1]-=(i===1?11:47)*4*u*(1-u)
   const h=step(f,.345+.09*k,.447+.09*k)
   fade(g,h*(1-step(f,.89,1)),()=>{
     const rad=9+73*step(f,.75,.93)
     oval(g,m,rad,rad*.26+1,teal,2.7)
     dot(g,m,3.6,gold)
     const j=step(f,.39+.08*k,.622+.06*k)
     fade(g,4*j*(1-j),()=>oval(g,m,10+21*j,4+8*j,teal,1.7))
   })
 }
}
function pipe(g,a,b,w,c){
 if(w<.001)return
 const d=25*w
 line(g,a,b,c,d+2)
 line(g,a,b,paper,d*.77)
 line(g,a,b,c+'4D',d*.55)
 line(g,a,b,'#FFFFFF91',d*.12)
}
function tank(g,[x,y],r,offset,ghost,contrast){
 const h=.98*r,b=y+h,top=y-h,lip=.26*r
 const m=y-2*h*offset,col=contrast>0?red:teal
 const glass=g.createLinearGradient(x-r,0,x+r,0)
 glass.addColorStop(0,'#E2D8C8');glass.addColorStop(.32,'#FFFDF7');glass.addColorStop(1,'#EDE3D2')
 g.fillStyle=glass;g.fillRect(x-r,top,2*r,2*h)
 const water=(tint,c)=>{
   oval(g,[x,b],r,lip,tint)
   g.fillStyle=tint;g.fillRect(x-r,m,2*r,b-m)
   oval(g,[x,m],r,lip,c)
   oval(g,[x,m],r*.87,lip*.76,tint,1.4)
 }
 water('#AFD9D1',teal)
 fade(g,contrast,()=>water('#EBB5B9',col))
 g.fillStyle='#FFFFFF70';g.fillRect(x-.74*r,top+.3*r,r*.13,1.6*r)
 oval(g,[x,top],r,lip,ink,2)
 for(const k of [-1,1])line(g,[x+k*r,top],[x+k*r,b],ink,2)
 for(let j=-2;j<=2;j++)line(g,[x+.66*r,y+.3*j*h],[x+.86*r,y+.3*j*h],ink,1.6)
 g.beginPath();g.ellipse(x,b,r,lip,0,0,Math.PI);g.lineWidth=2;g.strokeStyle=ink;g.stroke()
 // Both surfaces use the same vertical scale. The dashed rim denotes
 // the much smaller perturbation on the unsampled, complete triangle.
 fade(g,contrast,()=>{
   const my=y-2*h*ghost
   g.setLineDash([5,4]);oval(g,[x,my],r,lip,teal,2.7)
 })
}
function tanks(g,u,v,z,L,tick,compact){
 const arrive=step(u,.036,.335),swap=step(u,.465,.966)
 const pts=[[118,388],[303,157],[488,388]]
 const weights=example.weights.map(a=>mix(weight,a,swap))
 const shown=Math.round(weights[0]*100)
 const values=[shown,shown,180-2*shown]
 // The 24-node audit is over. The three anchors of its circle dissolve
 // into the separate illustrative example from the opening question.
 const pos=pts.map((p,i)=>{
   const a=tau*((i-1)/3-.25)
   return xy([304+177*Math.cos(a),311+177*Math.sin(a)],p,arrive)
 })
 fade(g,step(u,.02,.105),()=>{
   for(let i=0;i<3;i++){
     const a=pos[i],b=pos[(i+1)%3],c=i===2?gold:teal
     fade(g,1-.65*compact,()=>pipe(g,a,xy(a,b,step(u,.16,.406)),weights[i],c))
     if(i===2)fade(g,swap*(1-.55*compact),()=>line(g,a,b,gold,2,[6,9]))
     const j=i===2?0:i===0?-68:68
     const n=values[i]/100
     fade(g,step(u,.29,.447)*(1-.45*compact)*(i===2?1-step(swap,.91,1):1),()=>{
       const [x,y]=xy(a,b,.5)
       text(g,n.toFixed(2).replace(/0$/,''),x+j,y+(i===2?44:-22),30,c)
     })
   }
   for(const [i,p]of pos.entries()){
     const a=.084*mode[i],h=step(arrive,.14,.97)
     if(h<1)dot(g,p,9,teal)
     if(h>0)tank(g,p,62*h,a*Math.exp(growth(s)*tick),a*Math.exp(growth(q)*tick),step(z,.135,.39))
   }
   fade(g,step(u,.24,.446),()=>{
     const pulse=Math.sin(Math.PI*step(v,0,.402))
     text(g,'Σ w = '+q.toFixed(1),303,mix(530,503,compact),37+6*pulse,wine)
   })
   fade(g,step(z,.694,.946),()=>label(g,L('誤報','False alarm'),303,562,34,red))
 })
}
// The same spectral axis continues out of the audit. The audit's bounds
// and verdict stay with that case; the new dots are both from triangle().
function plot(g,u,v,w,z,L,compact){
 const top=mix(124,95,compact),base=mix(472,248,compact)
 const p=[X(q),mix(202,135,compact)]
 const split=.18*step(v,.46,1)+.82*step(w,.04,.663)
 const y=mix(p[1],mix(348,206,compact),step(v,.414,.97))
 const values=example.s.map(a=>mix(q,a,split))
 const pts=values.map(a=>[X(a),y])
 const hit=inBand(values[1])
 const hot=step(values[1],2,2.7)
 g.fillStyle='#F5DCDD';g.fillRect(X(2),top,X(5)-X(2),base-top)
 for(const edge of [2,5])line(g,[X(edge),top],[X(edge),base],gold,2,[7,7])
 line(g,[X(0),base],[X(6),base],pale,2)
 for(let j=0;j<=6;j++){
   line(g,[X(j),base-5],[X(j),base+6],pale,2)
   text(g,String(j),X(j),base+27,21,'#655A58','center','bold')
 }
 text(g,'2 < q < 5',X(3.5),mix(82,56,compact),34,wine)
 fade(g,step(u,.303,.57),()=>{
   text(g,q.toFixed(1),p[0]-38,p[1],33,teal,'right')
   label(g,L('原圖','Original'),1106,p[1],25,teal)
   glow(g,p,teal,8.5)
   oval(g,p,15,15,teal,2.6)
   echo(g,p,step(v,.124,.417),teal)
   echo(g,p,step(v,.212,.507),teal)
   // Two copies leave one repeated eigenvalue. Their trails mark the
   // ordered correspondence; only the horizontal coordinate measures q.
   fade(g,step(v,.414,.582),()=>{
     line(g,p,[p[0],y],gold+'72',2,[5,6])
     for(const [i,d]of pts.entries()){
       const c=i&&hit?red:gold
       line(g,[p[0],y],d,c,3)
       if(i&&hit)line(g,[X(2),y],d,red,5)
       dot(g,d,10,paper);dot(g,d,8,c)
       fade(g,step(split,.46,.91),()=>{
         g.fillStyle=c;g.fillRect(d[0]-9,d[1]-9,18,18)
       })
       fade(g,step(split,.65,.99),()=>{
         text(g,example.s[i].toFixed(1),d[0]+(i?23:-23),d[1],31,c,i?'left':'right')
       })
     }
     if(hit)echo(g,[X(2),y],step(values[1],2,2.65),gold)
     fade(g,step(v,.61,.905),()=>label(g,L('抽樣圖','Sampled'),1106,y,25,hit?red:gold))
   })
 })
 fade(g,hot*(1-step(compact,0,.4)),()=>{
   const h=step(w,.631,.875),d=step(w,.833,.981)
   line(g,pts[1],[X(s),mix(y,base,h)],red,2,[5,7])
   if(d>0)line(g,[X(2),base],[X(mix(2,s,d)),base],red,4)
   label(g,L('失穩帶','Growth band'),X(3.5),153,26,wine)
   fade(g,h,()=>text(g,'1.8 < 2 < 2.7 < 5',888,557,34,wine))
 })
 return [p,pts[1]]
}
function divergence(g,z,L,tick){
 const point=(a,t)=>[626+390*t/25,521-51*Math.exp(growth(a)*t)]
 const ends=[q,s].map(a=>point(a,tick))
 fade(g,step(z,.185,.288),()=>{
   line(g,[626,320],[626,521],pale,2)
   line(g,[626,521],[1033,521],pale,2)
   text(g,'t',1034,547,26,pale)
   text(g,'1',602,470,24,pale)
   line(g,[619,470],[1016,470],pale+'93',1.8,[6,7])
   text(g,'|Δu(t)| / |Δu(0)|',776,336,29,ink)
   for(const [i,a]of [q,s].entries()){
     const c=i?red:teal,p=ends[i]
     g.beginPath()
     for(let j=0;j<=90;j++)g[j?'lineTo':'moveTo'](...point(a,tick*j/90))
     g.lineWidth=4.8;g.strokeStyle=c;g.stroke()
     glow(g,p,c,6)
     fade(g,step(z,i?.451:.309,i?.655:.536),()=>{
       label(g,i?L('增長','Growth'):L('衰減','Decay'),1126,p[1],26,c)
     })
   }
 })
 return ends
}
function ending(g,t,lang){
 const [A,B,C,D,F]=closing,jump=(a,b)=>unit((t-a)/(b-a))
 const u=jump(A,B),v=jump(B,C),w=jump(C,D),z=jump(D,F)
 const L=(zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+'   '+en
 const compact=step(z,0,.248),tick=25*step(z,.219,.848)
 const out=step(u,.003,.173)
 if(!out)return plate(g,original.duration-.00001,lang)
 const marks=plot(g,u,v,w,z,L,compact)
 // Keep the axis and the band title at full opacity as the case changes.
 // Dissolve only the outgoing network, its observed points and its verdict.
 fade(g,1-out,()=>{
   g.beginPath()
   g.rect(0,0,566,590);g.rect(580,163,640,279);g.rect(580,524,640,66)
   g.clip()
   plate(g,original.duration-.00001,lang)
 })
 tanks(g,u,v,z,L,tick,compact)
 const ends=divergence(g,z,L,tick)
 for(const [at,p,c]of [[.91,marks[0],teal],[1.8,marks[1],red],[2.51,ends[0],teal],[3.24,ends[1],red]]){
   echo(g,p,step(t,F+at-.17,F+at+.88),c)
 }
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
