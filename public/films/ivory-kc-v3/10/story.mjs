// EP10 · The tip is the mass. A response is evidence only to the extent
// that it distinguishes the candidate predictions under the common drive.
import {opening,step,mix,line,fade,dot,glow,text,wine,ink,paper,gold,teal,pale,red,unit} from './identity.mjs'
import * as body from './body/scene.mjs'
import {study} from './body/dataStudy.mjs'
import {drive,state} from './body/dataModel.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const lab=body.lab,nativePalette=true
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,p=null)=>body.draw(g,stateAt(original,t,lang,p,lab))
const {PI,sin,cos,max,min,floor}=Math,tau=2*PI
const rail='#AC998A',shades=[teal,red,gold],xs=[315,643,963]
const win=(v,a,b,c,d)=>step(v,a,b)*(1-step(v,c,d))
const xy=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function path(g,fn,n,col,w=3,dash=[]){
 g.beginPath();g.setLineDash(dash)
 for(let i=0;i<=n;i++)g[i?'lineTo':'moveTo'](...fn(i/n))
 g.strokeStyle=col;g.lineWidth=w;g.stroke();g.setLineDash([])
}
function mark(g,p,j,r){
 const [x,y]=p,col=shades[j]
 if(!j)return dot(g,p,r,col)
 g.beginPath()
 if(j===1){
   g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y)
 }else{
   g.moveTo(x,y-1.12*r);g.lineTo(x+r,y+.86*r);g.lineTo(x-r,y+.86*r)
 }
 g.closePath();g.fillStyle=col;g.fill()
}
function ring(g,[x,y],r,col,w=2,dash=[]){
 g.beginPath();g.setLineDash(dash);g.arc(x,y,r,0,tau)
 g.lineWidth=w;g.strokeStyle=col;g.stroke();g.setLineDash([])
}
function pair(g,lang,zh,en,x,y,w,col=ink,size=27){
 if(lang!=='en')text(g,zh,x,lang==='both'?y-15:y,size,col,'center','bold',w)
 if(lang!=='zh')text(g,en,x,lang==='both'?y+15:y,size-2,col,'center','sans',w)
}
const spring=(x,top,bottom,u)=>[x+23*sin(16*PI*u),mix(top+13,bottom-15,u)+5*sin(32*PI*u)]
function coil(g,x,top,bottom,col=ink,s=1){
 const K=u=>spring(x,top,bottom,u*s)
 line(g,[x-46*s,top],[x+46*s,top],ink,4)
 for(let i=-3;i<=3;i++)line(g,[x+12*i-5,top-7],[x+12*i,top],pale,1.6)
 line(g,[x,top],K(0),col,2.8)
 path(g,K,192,col,2.8)
 if(s>=1)line(g,K(1),[x,bottom],col,2.8)
}
const mass=[192,312-55*sin(-.5)]
function question(g,f,lang){
 opening(g,f,mass,()=>stock(g,0,lang),teal)
 // A winding follows the companion arc, then straightens into the eight
 // turns of the spring at the exact displacement of the first illustration.
 const grow=step(f,.327,.574),unwind=step(f,.621,.897)
 const strand=s=>{
   const u=s*grow,z=PI*(.29+1.42*u),r=157+9*sin(16*PI*u)
   return xy([640+r*cos(z),293+r*sin(z)],spring(192,70,mass[1],u),unwind)
 }
 fade(g,win(f,.305,.372,.867,.973),()=>{
   path(g,strand,208,teal,2.7)
   dot(g,strand(1),4.6,gold)
 })
 fade(g,win(f,.852,.908,.934,.999),()=>{
   const radius=mix(11,27,step(f,.843,.962))
   ring(g,mass,radius,wine,3.4)
   line(g,[192,70],[192,83],ink,2.8)
   line(g,[146,70],[238,70],ink,3.6)
 })
}
// These are the last *real* three curves on the common observation axis.
// Retract them to their measured positions before switching to the expressly
// hypothetical case where all three predictions move together.
const chart=(j,t)=>[147+113*(t-10),314-72*state(14,j,t).x]
const swingY=(a,u)=>295-(52+90*step(a,.264,.489))*sin(15*a-6.6*u-3.1)
function agreement(g,lang,a,b){
 const rewind=step(a,.044,.308),align=step(a,.227,.442)
 const end=1-step(b,.003,.111)
 const strength=step(a,.241,.486),common=swingY(a,0)
 fade(g,1-step(a,.036,.142),()=>stock(g,original.duration-.00001,lang))
 fade(g,step(a,.006,.096)*end,()=>{
   fade(g,1-rewind,()=>{
     for(let j=0;j<3;j++){
       const p=u=>chart(j,10+8*mix(rewind,1,u))
       path(g,p,152,shades[j],3.2,j===1?[7,8]:[])
     }
   })
   fade(g,strength,()=>{
     line(g,[108,295],[1174,295],rail,1.8,[6,8])
     line(g,[192,common],[1071,common],gold+'C9',2.35,[10,7])
     pair(g,lang,'示意','Illustration',1100,72,219,pale,24)
     text(g,'x₁ = x₂ = x₃',640,549,37,wine)
   })
   for(let j=0;j<3;j++){
     const from=chart(j,18),x=mix(from[0],xs[j],rewind)
     const y=mix(from[1],common,align),p=[x,y]
     fade(g,step(rewind,.31,.88),()=>coil(g,x,79,y,shades[j]))
     if(rewind>0&&rewind<1)fade(g,.5*sin(PI*rewind),()=>{
       line(g,from,p,shades[j],2,[5,8])
     })
     fade(g,strength,()=>{
       const P=u=>[x+mix(33,139,u),swingY(a,u)]
       line(g,[x,y],P(0),shades[j],1.6,[5,5])
       path(g,P,87,shades[j],2.9,j===1?[7,6]:[])
       for(let n=0;n<=25;n++)fade(g,.16,()=>line(g,P(n/25),[P(n/25)[0],295],shades[j],1.6))
       text(g,study.models[j],x,489,31,shades[j])
     })
     mark(g,p,j,9+9*rewind)
   }
 })
}
const prior=[1/3,1/3,1/3]
const waveX=i=>182+183*i
const wave=(i,u)=>[waveX(i)+143*(u-.5),459-31*drive(study.trial[i].design,10*u)]
const barX=i=>167+70*i,zero=320
const H=v=>zero-403*max(0,v)
const chosen=study.trial.map(r=>r.design)
const O=[624,304],outer=250,inner=218
const place=(r,a)=>[O[0]+r*cos(a),O[1]+r*sin(a)]
const polar=i=>-PI/6-tau*(i+.5)/210
const bead=(s,i)=>place(s?outer:inner,polar(i))
function choose(g,lang,b,c){
 // Every constellation uses the pre-observation scores from one actual
 // adaptive trial. The value −1 denotes an unavailable drive, never a bar.
 const stage=6*unit((b-.166)/.834),k=min(5,floor(stage)),u=stage-k
 const r=study.trial[k],prev=study.trial[k-1]
 const raise=step(u,.006,.27),fall=step(u,.36,.738),weigh=step(u,.75,.996)
 const lift=step(b,.019,.163),shrink=step(c,.022,.117)
 const revealAxis=step(b,.080,.163)*(1-shrink)
 const focus=r.design,tip=[barX(focus),H(r.scores[focus])]
 const weights=prev?prev.p:prior
 const shown=weights.map((v,i)=>mix(v,r.p[i],weigh))
 fade(g,revealAxis,()=>{
   pair(g,lang,'一次模擬','One trial',149,65,184,pale,25)
   text(g,'P(M)',312,63,30,ink)
   let x=378
   for(const [j,p] of shown.entries()){
     const width=535*p
     g.fillStyle=shades[j];g.fillRect(x,54,width,19)
     x+=width
   }
   fade(g,1-4*weigh*(1-weigh),()=>{
     const v=weigh<.5?weights[0]:r.p[0]
     text(g,'P(V) = '+(100*v).toFixed(1)+'%',1062,64,29,teal)
   })
   for(const val of [.2,.4]){
     text(g,val.toFixed(1),86,H(val),24,pale)
     line(g,[144,H(val)],[1166,H(val)],rail+'95',1.55,[6,8])
   }
   line(g,[142,zero],[1171,zero],ink,2.1)
   text(g,'S',87,zero,30,wine)
 })
 for(const [i,v] of r.scores.entries()){
   const x=barX(i)
   if(v>=0){
     const s=mix(prev?prev.scores[i]:v,v,raise)
     const tint=i===focus?gold:wine
     const at=xy([xs[i%3],swingY(1,0)],[x,H(s)],lift)
     const scale=i===focus?1-fall:1
     fade(g,step(b,.009,.09)*scale*(1-shrink),()=>{
       line(g,[at[0],mix(swingY(1,0),zero,lift)],at,tint,3.6)
       dot(g,at,7.1,tint)
     })
   }
   fade(g,revealAxis,()=>{
     const picked=v<0||i===focus&&fall>.7
     text(g,String(i),x,354,25,picked?rail:ink)
     if(picked)line(g,[x-13,365],[x+13,344],pale,2.2)
   })
 }
 const award=step(u,.128,.36)
 fade(g,award*(1-fall)*(1-shrink),()=>{
   ring(g,tip,13+6*award,gold,2.8)
   glow(g,tip,gold,6.2)
 })
 const endPoint=wave(k,0)
 const gap=167+70*(floor((endPoint[0]-167)/70)+.5)
 const trail=h=>{
   // Route the moving score through the nearest gap between drive indices.
   if(h<.65){
     const u=h/.65
     return [mix(tip[0],gap,step(u)),mix(tip[1],323,u)-48*sin(PI*u)]
   }
   return [mix(gap,endPoint[0],step(h,.819,1)),mix(323,endPoint[1],(h-.65)/.35)]
 }
 fade(g,sin(PI*fall)*(1-shrink),()=>{
   path(g,q=>trail(fall*q),96,gold,2,[7,6])
   glow(g,trail(fall),gold,7)
 })
 for(let i=0;i<=k;i++){
   const reveal=i===k?step(u,.729,.999):1
   if(!reveal)continue
   const sink=step(c,.053+.011*i,.239+.009*i),target=bead(1,0)
   const P=v=>xy(wave(i,v),target,sink)
   fade(g,sin(PI*sink),()=>{
     line(g,wave(i,1),P(1),gold+'BB',2.4,[6,5])
   })
   fade(g,1-sink,()=>{
     path(g,v=>P(reveal*v),96,teal,3.2)
     fade(g,reveal*(1-shrink),()=>text(g,'#'+chosen[i],waveX(i),548,29,teal))
   })
   fade(g,1-step(sink,.92,1),()=>glow(g,P(reveal),gold,5.8))
 }
}
// Ring position indexes the recorded family and trial within each strategy.
// Different seeds were used. These are totals, not matched noise draws.
const final=study.perf.slice(0,2).map(s=>s.at(-1))
const misses=Array.from(final[0].flags,(v,i)=>v==='0'?i:-1).filter(i=>i>=0)
const pitch=70
const cluster=[[624,208],[536,349],[712,349]]
const seed=(j,n)=>{
 const r=n<7?18:41
 const a=n<7?tau*n/7:tau*(n-7)/19
 return [cluster[j][0]+r*cos(a),cluster[j][1]+r*sin(a)]
}
function cross(g,[x,y],r,w){
 for(const h of [-1,1])line(g,[x-r,y+h*r],[x+r,y-h*r],red,w)
}
function counts(g,lang,c,d){
 const adaptive=step(c,.124,.591),fixed=step(c,.551,.894)
 // Preserve the sample count on the outside of the diagram. Each ring
 // contains 3 groups of 70. Only the inner ring has any classification misses.
 for(const s of [1,0]){
   const n=(s?adaptive:fixed)*210
   const col=s?teal:wine,r=s?outer:inner
   const unfold=step(n,0,21)
   fade(g,.37*unfold,()=>ring(g,O,r,col,1))
   for(let i=0;i<n;i++){
     const p=bead(s,i)
     const hit=final[s].flags[i]==='1'
     fade(g,unit(n-i),()=>{
       if(hit)dot(g,p,s?2.87:2.54,col)
       else {dot(g,p,3.44,paper);cross(g,p,2.82,2.15)}
     })
   }
   fade(g,win(n,0,13,196,210),()=>{
     glow(g,place(r,polar(n-.5)),s?teal:red,6)
   })
   const anchor=bead(s,s?66:90),Y=s?157:375
   fade(g,step(n,135,208),()=>{
     line(g,anchor,[326,Y],col,2.1)
     dot(g,anchor,6,col)
     pair(g,lang,...(s?['自適應','Adaptive']:['固定','Fixed']),185,Y-60,246,col,30)
     text(g,final[s].correct+' / '+final[s].flags.length,185,Y+10,46,col)
   })
 }
 // Copies of the missed trials make the eight small gaps legible.
 for(const [k,n] of misses.entries()){
   const moved=step(c,.751+.014*k,.879+.014*k)
   const p=bead(0,n),z=[93+k*26,459]
   const flight=x=>{
     const bend=[366+8*k,450+4*k]
     if(x<.62)return xy(p,bend,step(x,0,.62))
     return xy(bend,z,step(x,.62,1))
   }
   fade(g,step(fixed*210,n,n+4),()=>{
     fade(g,sin(PI*moved),()=>{
       path(g,x=>flight(moved*x),56,red+'9D',1.65,[4,7])
       dot(g,flight(moved),11,paper)
     })
     cross(g,flight(moved),3+3.8*moved,2.7)
   })
 }
 fade(g,step(c,.96,.999),()=>text(g,String(misses.length),327,459,34,red))
 // Recall the same three mass shapes. They stand for families here.
 const trace=step(c,.201,.407),split=step(d,.021,.336)
 const settle=step(d,.297,.534)
 fade(g,trace,()=>{
   for(let j=0;j<3;j++){
     const x=624+(j-1)*111,y=317-(1-split)*40*sin(6*PI*c+j*1.3)
     const p=xy([x,y],cluster[j],split)
     fade(g,1-step(split,0,.55),()=>coil(g,x,211,y,shades[j]))
     fade(g,1-settle,()=>mark(g,p,j,17))
     fade(g,step(split,.47,1),()=>{
       ring(g,cluster[j],50,shades[j]+'6D',1.4,[5,6])
       text(g,study.models[j],cluster[j][0],j?427:139,25,shades[j])
     })
     for(let n=0;n<26;n++){
       const point=seed(j,n)
       const a=step(d,.197+.0038*n,.413+.004*n)
       fade(g,a,()=>mark(g,xy(cluster[j],point,a),j,4.35))
     }
   }
   fade(g,1-step(d,.034,.223),()=>text(g,'3 × '+pitch,624,421,34,ink))
   fade(g,step(d,.337,.511),()=>text(g,'3 × 26',624,281,30,ink))
 })
}
// A generated trial uses a particle inside the list. The moving rays join
// three particular simulated trials to their exact particle indices. There is
// no inference about the question-mark spring beyond the model library.
function boundary(g,lang,d,t){
 for(let j=0;j<3;j++){
   const i=[13,30,42][j],n=(7*i+3*j)%26
   const a=bead(1,j*pitch+i),b=seed(j,n)
   const u=step(d,.305+.041*j,.483+.052*j)
   fade(g,win(d,.297+.04*j,.357+.04*j,.529+.04*j,.651+.05*j),()=>{
     const p=xy(a,b,u)
     line(g,a,p,shades[j]+'BC',2,[5,6])
     glow(g,p,shades[j],5.5)
   })
 }
 const arrive=step(d,.486,.798)
 const x=1081,top=128
 const shift=step(d,.66,.986)
 const y=339+shift*(49*sin((t-D)*4-.3))
 fade(g,arrive,()=>{
   const bob=spring(x,top,y,arrive)
   coil(g,x,top,y,wine,arrive)
   fade(g,1-arrive,()=>glow(g,bob,gold,6))
   fade(g,step(arrive,.693,.99),()=>{
     line(g,[959,339],[1203,339],rail,2,[7,7])
     dot(g,[x,y],37,paper)
     ring(g,[x,y],35,wine,4.3)
     text(g,'?',x,y,45,wine)
     pair(g,lang,'真實彈簧','Real spring',x,498,261,ink,29)
   })
 })
}
function finish(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 if(b<.21)agreement(g,lang,a,b)
 if(b>0&&c<.33)choose(g,lang,b,c)
 if(c>.119)counts(g,lang,c,d)
 if(d>.28)boundary(g,lang,d,t)
}
export function draw(g,s){
 g.lineJoin='round';g.lineCap='round'
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return question(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 finish(g,s.t-cut,s.lang)
}
