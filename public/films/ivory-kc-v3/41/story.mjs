import {opening,unit,mix,step,fade,line,dot,text,ink,pale,wine,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {rows,demand,zero,upper} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const plate=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math,T=PI*2,sea='#365E4A',land=body.landing
const fixed=rows[1],refuge=rows[5],chance=zero(.01)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const to=(p,q,f)=>[mix(p[0],q[0],f),mix(p[1],q[1],f)]
const writing=(g,fn)=>fade(g,step(g.globalAlpha,.46,.93),fn)
const label=(g,str,x,y,c=ink,size=25,width=361)=>writing(g,()=>text(g,str,x,y,size,c,'center','bold',width))
function path(g,pts,c,w=2,dash=[],fill=false){
 if(pts.length<2)return
 g.save();g.beginPath();g.moveTo(...pts[0])
 for(let j=1;j<pts.length;j++)g.lineTo(...pts[j])
 if(fill){g.closePath();g.fillStyle=c;g.fill()}
 else{g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.stroke()}
 g.restore()
}
const polar=(o,r,h)=>add(o,r*sin(T*h),-r*cos(T*h))
function launch(g,f,lang){
 // Carry the open arc to the population. Its beads land in the actual
 // spiral of seventy. Eight on the edge take on the colour of the pen.
 fade(g,step(f,.54,.641)*(1-step(f,.875,.997)),()=>{
  const a=step(f,.59,.91)
  const pos=to([640,293],[225,287],a)
  const r=14.3*Math.sqrt(70)+8
  const arc=seq(131,i=>{
   const u=i/130
   return polar(pos,mix(132+5.8*sin(T*5*u),r,a),mix(.365+.77*u,u,a))
  })
  path(g,arc,sea,2)
  for(let j=0;j<70;j++){
   const v=step(f,.573+.116*j/70,.866+.097*j/70)
   const p=arc[Math.round(j*130/69)],q=polar([225,287],14*Math.sqrt(j+.5),j*.38196601125)
   fade(g,step(v,0,.38),()=>dot(g,to(p,q,v),2+4.5*v,j>=62?gold:sea))
  }
 })
 opening(g,f,land,()=>plate(g,0,lang),sea)
}
function ring(g,p,u,c=gold){
 if(u<=0||u>=1)return
 fade(g,4*u*(1-u),()=>path(g,seq(57,j=>polar(p,8+24*u,j/56)),c,2.2))
}
function mark(g,p,c=gold){
 dot(g,p,14,c+'27');dot(g,p,9,paper);dot(g,p,7,c);dot(g,p,2,paper)
}
function crop(g,x0,y0,w,h,fn){
 g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();fn();g.restore()
}
const slot=(i,j)=>[75+i%15*21.4,154+198*j+Math.floor(i/15)*13.4]
function results(g,lang,L,u,v,w,z){
 const a=step(u,.17,.81),b=step(v,.45,.947),c=step(w,.07,.93)
 // Keep each of the 150 places aligned with the final question. They are
 // count positions, not identifiers of individual simulated trajectories.
 crop(g,0,0,413,499,()=>body.closingPlate(g,{lang},0,1))
 for(let i=0;i<fixed[2];i++){
  const k=unit(a*fixed[2]-i)
  dot(g,slot(i,0),4.93*Math.sqrt(k),wine)
 }
 const track=Math.min(149,Math.floor(150*b))
 if(b>0&&b<1)ring(g,slot(track,1),b,sea)
 for(let j=0;j<2;j++){
  const row=j?refuge:fixed,r=j?b:a,col=j?sea:wine,y=j?326:128
  fade(g,step(r,.68,.95),()=>{
   label(g,row[2]+' / 150',337,y,col,22,124)
   label(g,'Ȳ = '+row[3].toFixed(3),224,y+170,col,23,262)
  })
 }
 if(c>0){
  const pts=150*c
  for(let j=0;j<pts;j++)path(g,seq(25,i=>polar(slot(j,1),5,i/24)),gold+'99',1.6)
 }
 fade(g,1-step(u,.06,.22),()=>label(g,'? / 150',220,546,gold,28))
 fade(g,step(u,.34,.77),()=>label(g,'N = 200',220,566,pale,24,344))
}
const pos=n=>[529+599*n/150,452-296*zero(.01,n)]
function chanceGraph(g,L,w,z,hold){
 const h=step(w,.07,.93),k=h*150,Q=pos(k),end=pos(150)
 const x=i=>pos(i)[0],y=p=>452-296*p
 line(g,[529,123],[529,452],pale,2)
 line(g,[529,452],[1161,452],pale,2)
 for(const v of [0,.5,1]){
  label(g,v,483,y(v),pale,22,59)
  line(g,[529,y(v)],[1128,y(v)],pale+'5a',1.5,[6,6])
 }
 for(const n of [0,50,100,150])label(g,n,x(n),483,pale,22,73)
 label(g,'n',1189,452,pale,23)
 label(g,'p = 1%     Pr(X = 0) = 0.99ⁿ',855,64,sea,31,643)
 const a=seq(Math.floor(k)+1,pos)
 if(k%1)a.push(Q)
 path(g,[[529,452],...a,[Q[0],452]],sea+'0c',1,[],true)
 path(g,a,sea,4)
 for(let n=0;n<=k;n+=10)dot(g,pos(n),3,sea)
 line(g,[529,Q[1]],Q,gold,1.9,[6,5])
 line(g,Q,[Q[0],452],gold,1.9,[6,5]);mark(g,Q)
 if(h<1){
  const i=Math.min(149,Math.floor(k))
  fade(g,4*h*(1-h),()=>line(g,slot(i,1),Q,gold+'7d',1.8,[4,6]))
 }
 fade(g,step(h,.73,.989),()=>{
  label(g,(100*chance).toFixed(1)+'%',1035,262,gold,38,213)
  line(g,[1064,292],add(end,-6,-12),gold,2)
  ring(g,end,hold)
 })
 const f=step(z,.08,.83)
 fade(g,1-step(z,.05,.32),()=>label(g,L('獨立模擬','Independent runs'),855,554,pale,25,573))
 fade(g,step(z,.23,.62),()=>{
  label(g,L('合成模型，即時準確讀數','Synthetic model, exact current reading'),834,552,pale,23,765)
  line(g,[834,577],[834+278*f,577],gold,2.1)
  line(g,[834,577],[834-278*f,577],gold,2.1)
 })
}
function answer(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(u<.01)return plate(g,original.duration-.00001,lang)
 const L=(a,b)=>lang==='zh'?a:lang==='en'?b:a+'   '+b
 const p=step(v,.019,.49)
 const k=step(w,.016,.148)
 results(g,lang,L,u,v,w,z)
 fade(g,1-k,()=>crop(g,413,0,867,610,()=>body.closingPlate(g,{lang},p,1)))
 fade(g,k,()=>chanceGraph(g,L,w,z,step(t,F,F+2)))
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 answer(g,s.t-cut,s.lang)
}
