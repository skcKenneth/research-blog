import {critical,stiffness,load,oneMode,inspect,score,targets,defaults,all,reference,starts,eta} from './data-model.mjs'
import {folds} from './data-folds.mjs'
import {search} from './data-search.mjs'
export {defaults}
export const nativePalette=true,offsets=[0,10,17,25,40,47,53,59,65]
const {PI,sin,cos,abs}=Math,tau=2*PI
const paper='#FBF6E9',wine='#7A1E3A',teal='#086C70',iris='#514287',gold='#875607',faint='#CFBFAF',ink='#231F23',muted='#625055'
const aligned=all[24],quarter=all[26],back=all[30]
const phaseLabel=['0','π/4','π/2','3π/4','π','5π/4','3π/2','7π/4']
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const clip=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t
const step=(x,a=0,b=1)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
const span=(t,a,b,c,d)=>step(t,a,b)*(1-step(t,c,d))
const add=(a,x,y)=>[a[0]+x,a[1]+y],to=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const polar=(a,t,r)=>add(a,cos(t)*r,sin(t)*r)
function glide(t,...p){
 for(let i=2;i<p.length;i+=2)if(t<p[i])return mix(p[i-1],p[i+1],step(t,p[i-2],p[i]))
 return p.at(-1)
}
const L=(s,z,e)=>s.lang==='en'?e:s.lang==='zh'?z:z+'   '+e
const num=(v,d=3)=>v.toFixed(d).replace('-','−')
function fade(g,f,fn){if(f<.001)return;g.save();g.globalAlpha*=clip(f);fn();g.restore()}
function text(g,x,y,str,c=ink,n=25,w=424,anchor='center'){
 g.textAlign=anchor;g.textBaseline='middle';g.fillStyle=c
 g.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
 g.fillText(String(str),x,y,w)
}
function path(g,pts,c,w=2,dash=[],fill=false){
 if(!pts.length)return
 g.beginPath();g.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
 if(fill){g.closePath();g.fillStyle=c;g.fill();return}
 g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.stroke()
 if(dash.length)g.setLineDash([])
}
const line=(g,a,b,c=faint,w=2,dash=[])=>path(g,[a,b],c,w,dash)
const drawTo=(g,f,u,c,w=3,n=124,dash=[])=>path(g,seq(n+1,j=>f(j*u/n)),c,w,dash)
function dot(g,p,r,c,b=null,z=1.8){
 if(r<=0)return
 g.beginPath();g.arc(...p,r,0,tau)
 if(c){g.fillStyle=c;g.fill()}
 if(b){g.strokeStyle=b;g.lineWidth=z;g.stroke()}
}
function ping(g,p,t,c=gold,r=9){
 if(t>0&&t<1)fade(g,4*t*(1-t),()=>dot(g,p,r+23*t,null,c,2.4))
}
function arrow(g,a,b,c,w=3,scale=1){
 const d=Math.atan2(a[1]-b[1],a[0]-b[0]),r=Math.min(Math.hypot(a[0]-b[0],a[1]-b[1])*.64,14*scale)
 if(r<.01)return
 line(g,a,b,c,w);path(g,[polar(b,d-.5,r),b,polar(b,d+.5,r)],c,w)
}
function pin(g,p,c=gold,r=8){
 path(g,[add(p,-r,0),add(p,0,-1.25*r),add(p,r,0),add(p,0,1.25*r)],c,1,[],true)
 dot(g,p,2.35,paper)
}
function spot(g,p,c=wine){dot(g,p,8,c,paper,2);dot(g,p,2.7,paper)}
function scaleMark(g,a,b,y,c,u=1){
 if(u<=0)return
 const x=mix(a,b,u)
 line(g,[a,y],[x,y],c,4)
 for(const x0 of [a,x])line(g,[x0,y-8],[x0,y+8],c,2.8)
}
function trail(g,p,t,c=gold,r=6){
 if(t<=0||t>=1)return
 for(let k=0;k<9;k++)dot(g,p(Math.max(0,t-k*.0065)),r*(9-k)/9,c+'58')
 dot(g,p(t),r,c,paper,1.7)
}
const value=(v,x)=>{
 const s=clip(x)*(v.length-1)
 return mix(v[Math.floor(s)],v[Math.ceil(s)],s%1)
}
export const X=u=>102+1076*u,landing=[X(.25),302]
const geom=(y,gain,x=102,w=1076)=>({y,gain,x,w})
const at=(a,x,y=0)=>[a.x+a.w*x,a.y-a.gain*y]
const evaluate=p=>x=>value(p.marks,x)
const sine=(m,h)=>x=>h*sin(m*PI*x)
function supports(g,a,z=1){
 for(const u of [0,1]){
  const p=at(a,u)
  path(g,[p,add(p,-13*z,24*z),add(p,13*z,24*z),p],ink,2.4)
  line(g,add(p,-23*z,24*z),add(p,23*z,24*z),ink,2.2)
  for(let j=0;j<5;j++)line(g,add(p,(-12+j*8)*z,25*z),add(p,(-19+j*8)*z,32*z),ink+'91',1.6)
  dot(g,p,6*z,paper,ink,2.4)
 }
}
// Front and side edges follow the same displacement. Thickness is graphical.
// Tangent and second derivative use the unexaggerated numerical field.
function ribbon(g,a,fn,c=wine,z=1,amount=1,from=0){
 const f=x=>at(a,x,fn(x)),front=seq(181,i=>f(mix(from,amount,i/180)))
 const top=front.map(p=>add(p,8*z,-13*z)),foot=front.map(p=>add(p,0,6*z))
 path(g,[...front,...top.slice().reverse()],c+'1c',1,[],true)
 path(g,[...front,...foot.slice().reverse()],c+'65',1,[],true)
 path(g,top,c+'8e',2*z);path(g,foot,c+'a5',1.6*z)
 for(let j=0;j<=180;j+=4)line(g,front[j],top[j],c+'53',1.2*z)
 path(g,front,c,3.6*z)
}
function shape(g,a,p,c=wine,z=1){
 line(g,at(a,0),at(a,1),muted+'87',1.5,[6,7])
 ribbon(g,a,evaluate(p),c,z)
 supports(g,a,z)
}
function ghost(g,a,p,c=teal,u=1){
 drawTo(g,x=>at(a,x,value(p.marks,x)),u,c,2.6,180,[8,7])
}
function screw(g,p,d){
 const points=seq(30,j=>[p[0]+sin(tau*6*j/29)*6,p[1]+j*d/29])
 path(g,points,teal+'a9',1.8)
 line(g,add(p,-9,d),add(p,9,d),teal,2.5)
}
// Building an energy by varying one trial deflection. This deformation is an
// admissible test function, not an interpolated equilibrium branch.
function start(g,s,q){
 const a=geom(glide(q,0,302,3.44,302,4.74,318,6.68,260,7.89,236,9.12,205,10,137),
  glide(q,0,3100,4,3010,6,2830,8,2400,9,1960,10,1781))
 const m=step(q,5.83,6.89),single=step(q,3.8,4.74)
 const height=glide(q,0,.045,5,.045,5.4,.062,5.88,.045,7.67,.045,8,.029,8.88,.058,9.39,.069,10,.018)
 const trial=x=>mix(height*sin(PI*x),height*sin(tau*x),m)
 const fn=x=>mix(value(aligned.marks,x),trial(x),single)
 const p=x=>at(a,x,fn(x))
 const f=span(q,.05,1,3.41,3.88),e=step(q,1,1.86)
 line(g,at(a,0),at(a,1),muted+'92',1.7,[7,7])
 fade(g,span(q,4.7,5.19,6.47,7.13),()=>{
  for(let i=1;i<20;i++){
   const x=i/20,d=a.y-p(x)[1],u=step(q,4.78+.028*i,5.31+.026*i)
   if(abs(d)>21)screw(g,p(x),d*u)
  }
 })
 fade(g,span(q,2.04,2.87,7.49,7.95),()=>{
  const t=step(q,1.91,2.87)
  for(const x of [0,1]){
   const sign=x?-1:1,d=sign*49*t
   arrow(g,add(at(a,x),-d,0),add(at(a,x),-sign*11,0),teal,4)
  }
  fade(g,1-step(q,3,3.76),()=>text(g,646,86,L(s,'平均負載','Mean load')+'   48',teal,27,481))
 })
 ribbon(g,a,fn)
 supports(g,a)
 fade(g,1-step(q,3.2,3.87),()=>{
  pin(g,landing,gold,11);ping(g,landing,step(q,0,.94))
  const end=to(landing,p(.25),f)
  line(g,landing,end,gold,2.4,[6,6]);spot(g,end,gold)
  ping(g,p(.25),e,wine)
  text(g,landing[0],354,'¼',gold,31,70)
  fade(g,step(q,1.62,2.47),()=>{
   text(g,102,366,'0',ink,23,52);text(g,1178,366,'1',ink,23,52)
  })
 })
 fade(g,span(q,2.97,3.35,4.01,4.42),()=>{
  const shift=step(q,3.1,3.94)
  for(let j=0;j<2;j++){
   const x=.25+.5*j
   dot(g,p(x),16+14*shift,null,wine,2.4)
   const y=j===0?144:100,x1=X(.5*j+.46-.125*shift)
   arrow(g,[x1,y],[x1,y+58],teal,4)
  }
  text(g,639,526,'B(x)      N(x)',ink,29,407)
 })
 fade(g,span(q,4,4.49,4.96,5.24),()=>{
  const u=step(q,4,4.92)
  drawTo(g,p,u,teal,3.5);trail(g,p,u)
  text(g,640,461,'y = a sin(πx)',teal,30)
 })
 fade(g,span(q,4.92,5.25,5.83,6.14),()=>{
  fade(g,1-step(q,5.79,5.97),()=>text(g,640,489,'½ K y²',teal,32))
  const h=step(q,5.11,5.95)
  arrow(g,[641,301],to([641,301],add(p(.5),0,23),h),gold,3.5)
 })
 fade(g,span(q,5.98,6.37,7.76,8.05),()=>{
  const x=glide(q,6,.095,6.69,.25,7,.25,7.91,.59)
  const c=p(x),d=(fn(x+.0001)-fn(x-.0001))/.0002
  const h=81*a.gain*d/a.w
  line(g,add(c,-81,h),add(c,81,-h),gold,3.7)
  spot(g,c,gold);ping(g,c,span(q,6,6.56,6.56,7.05))
  fade(g,1-step(q,6.82,7.04),()=>text(g,613,505,'½ B(x) (y″)²',wine,30,356))
  fade(g,step(q,7.05,7.34),()=>text(g,613,505,'− ½ N(x) (y′)²',teal,30,386))
 })
 fade(g,span(q,7.83,8.16,9.13,9.44),()=>{
  const h=Math.min(2,height/.029)
  for(let j=0;j<2;j++){
   const y=441+88*j,c=j?wine:teal,n=j?4:2,v=h**n
   text(g,170,y,j?'a⁴':'a²',c,30,130)
   line(g,[251,y],[251+46*v,y],c,16)
   for(let k=1;k<v;k++)line(g,[251+46*k,y-11],[251+46*k,y+11],paper,2)
   text(g,330+46*v,y,'× '+num(v,1),c,25,124)
  }
 })
 fade(g,span(q,9,9.42,9.81,10.05),()=>{
  const single=oneMode(),x=t=>640+538*t,y=v=>511-580*v
  const plot=t=>[x(2*t-1),y(single.energy((2*t-1)*.078))]
  line(g,[102,511],[1178,511],faint)
  drawTo(g,plot,step(q,9,9.79),wine,3.3,129)
  const a=plot(.5+.5*height/.078)
  spot(g,a);text(g,641,434,'E(a)',ink,27,185)
 })
}

function threshold(g,s,q){
 const a=geom(137,1781),z=step(q,10,10.92),pick=step(q,11,11.9),settle=step(q,12,12.88)
 const fn=x=>.018*(mix(sin(tau*x),sin(PI*x),z)*(1-pick)+mix(sin(3*PI*x),sin(tau*x),settle)*pick)
 const u=step(q,14.87,15.94),clear=step(q,15.98,16.93)
 const atPin=[X(.25),137]
 line(g,at(a,0),at(a,1),faint,1.5,[7,7])
 fade(g,1-clear,()=>{
  ribbon(g,a,fn);supports(g,a)
  fade(g,1-step(q,12.87,13.32),()=>{
   text(g,640,48,'Ncrit(m)  =  B (mπ)²  +  K / (mπ)²',ink,25,782)
  })
  fade(g,step(q,13.25,13.69),()=>text(g,640,48,'B = 1          K = 480',ink,25,536))
   const x=v=>228+8.45*v,yi=m=>224+91*(m-1)
  for(let m=1;m<=3;m++){
   const B=(m*PI)**2,k=critical(m)-B,entry=step(q,10.22+.5*m,10.94+.51*m)
   const y=yi(m),X=x(B*entry),right=x(B*entry+k*settle)
   fade(g,entry,()=>{
    text(g,139,y,'m = '+m,muted,24,151)
    line(g,[228,y],[X,y],wine,12)
    if(settle>0)line(g,[X,y],[right,y],teal,12)
    dot(g,[right,y],8,m===2?gold:ink,paper)
    fade(g,settle,()=>text(g,right+75,y,num(critical(m),2),m===2?gold:ink,24,124))
   })
  }
  fade(g,step(q,13.02,13.72),()=>{
   const x1=x(critical(2))
   line(g,[x1,yi(2)-26],[x1,463],gold,2,[5,4])
   ping(g,[x1,yi(2)],step(q,13.26,14.1),gold,11)
   const r=step(q,13.9,14.94)
   fade(g,r,()=>{
    const p=[x(48*r),463]
    line(g,[228,463],p,iris,4)
    line(g,add(p,0,-13),add(p,0,13),iris,3.2)
    text(g,p[0]-59,435,'48',iris,26,78)
    scaleMark(g,p[0],x1,473,gold,r)
   })
  })
  fade(g,u,()=>{
   for(let j=0;j<22;j++){
    const p=[131+34*j,547],t=clip(1.6*u-.6*j/21)
    line(g,add(p,0,9),add(p,0,9-25*t),teal,3)
    dot(g,add(p,0,9-25*t),6*t,teal)
   }
   text(g,1061,537,'ΔE > 0    (1 ≤ m ≤ 22)',teal,25,314)
  })
 })
 fade(g,clear,()=>{
  line(g,at(geom(302,1),0),at(geom(302,1),1),faint,2,[5,6])
  ribbon(g,geom(302,1840),x=>.032*sin(tau*x));supports(g,geom(302,1))
  pin(g,to(atPin,landing,clear))
 })
}
function fields(g,s,q){
 const a=geom(302,1840),trial=sine(2,.032)
 const z=step(q,17,17.98),amp=step(q,19,19.92),u=step(q,23,23.96)
 const b=x=>[X(x),131-z*(stiffness(x)-1)*391]
 const n=x=>[X(x),481-amp*(load(x,.18,PI/2*u)-48)*5.5]
 const phi=PI*u/2
 const soft=span(q,18,18.87,22.81,23.64)
 const m=span(q,20,20.74,20.75,21.17)
 for(let j=0;j<2;j++){
  const x=.25+.5*j,p=b(x),base=at(a,x,trial(x))
  fade(g,soft,()=>{
   line(g,p,base,wine+'82',2.8,[7,7])
   spot(g,p,wine);spot(g,base,wine)
  })
  ping(g,base,step(q,22+.17*j,22.74+.17*j),wine)
  ping(g,p,step(q,17.91+.33*j,18.6+.33*j),wine,7)
 }
 const max=span(q,20.95,21.63,24.47,25)
 fade(g,max,()=>{
  for(let i=0;i<3;i++){
   const x=i*.5-u/8
   if(x<0)continue
   const from=n(x),toPt=at(a,x,trial(x))
   line(g,from,toPt,teal+'81',2.5,[6,6]);spot(g,from,teal)
   const h=step(q,21+.122*i,21.6+.12*i),dx=70*h
   const t=1840*.032*tau*cos(tau*x)/1076
   line(g,add(toPt,-dx,t*dx),add(toPt,dx,-t*dx),teal,3)
  }
 })
 line(g,at(a,0),at(a,1),faint,1.8,[6,5])
 ribbon(g,a,trial);supports(g,a)
 fade(g,1-step(q,17.67,18.12),()=>pin(g,landing))
 for(const [i,fn,y,col]of [[0,b,131,wine],[1,n,481,teal]]){
  const show=i?step(q,18.91,19.41):1
  fade(g,show,()=>{
   line(g,[102,y],[1178,y],faint,1.6,[6,5])
   const pts=seq(165,j=>fn(j/164))
   path(g,[[102,y],...pts,[1178,y]],col+'15',1,[],true)
   path(g,pts,col,3.4)
   for(const x of [.25,.75])line(g,[X(x),y-6],[X(x),y+6],col)
  })
 }
 fade(g,m,()=>{
  const x=step(q,19.96,20.89)
  const p=b(x),r=n(x)
  line(g,p,r,gold,2,[6,6]);spot(g,p,gold);spot(g,r,gold)
 })
 text(g,634,50,'B(x) = 1 + 0.12 cos(4πx)',wine,26,670)
 fade(g,step(q,19,19.49),()=>{
  text(g,634,569,'N(x) = 48 [1 + 0.18 cos(4πx + φ)]',teal,25,782)
 })
 fade(g,step(q,23,23.61),()=>{
  const p=[X(.5),391],r=[X(.5-u/8),391]
  arrow(g,p,r,gold,3)
  text(g,789,392,'Δx = −⅛',gold,26,215)
  text(g,1004,392,'φ = π/2',teal,24,211)
  ping(g,n(.5-u/8),step(q,24,24.83),teal)
 })
 fade(g,span(q,17.95,18.36,19.08,19.55),()=>{
  text(g,X(.25),380,'¼',wine,30,67)
  text(g,X(.75),404,'¾',wine,30,67)
 })
}
// A target is a coordinate in the unit interval, not a fitted parameter.
// The two metric segments adjacent to the same fold can be placed end to end.
function measures(g,a,r,top,reveal=1,separate=0,focus=0,label=1){
 const offsets=seq(4,i=>(i%2?1:-1)*23*separate)
 const x=v=>a.x+a.w*v
 for(let j=0;j<4;j++){
  const v=r.pins[j],k=r.nearest[j]
  const c=j%2?teal:wine
  const p=[x(v),top+offsets[j]],f=clip(1.54*reveal-.18*j)
  fade(g,f,()=>{
   line(g,[p[0],a.y],p,gold+'70',1.7,[3,7])
   pin(g,p)
   if(k==null)return
   const h=to(p,[x(k),p[1]],f)
   scaleMark(g,p[0],h[0],h[1],c)
   pin(g,p)
   line(g,[x(k),a.y],h,c+'68',1.7,[4,4])
   fade(g,label,()=>{
    const dx=x(v)+((j%2?1:-1)*(j<2&&separate>0?16:0))
    text(g,dx,top+66,num(r.distances[j],3),c,22,115)
   })
   if(focus>0&&focus<1)ping(g,h,clip(1.54*focus-j*.18),c,6)
  })
 }
}
function crest(g,a,p,u,point=1){
 for(const [i,x] of p.extrema.entries()){
  const t=step(u,.32*i,.68+.32*i)
  if(!t)continue
  const base=at(a,x),end=at(a,x,value(p.marks,x)),z=to(base,end,t)
  line(g,base,z,gold,2,[5,5])
  spot(g,z,wine)
  fade(g,t*point,()=>{
   const ty=i===0?end[1]-48:end[1]+39
   text(g,end[0],ty,num(x),wine,24,151)
  })
 }
}
function four(g,s,q){
 const a=geom(glide(q,25,302,26.57,210,29.98,210,30.78,196),glide(q,25,1840,26.86,2180,29.93,2180,30.82,1910))
 const build=step(q,24.83,25.88)
 fade(g,1-step(q,25.04,25.79),()=>ribbon(g,a,sine(2,.032)))
 fade(g,1-step(q,25.77,26.22),()=>{
  for(let j=1;j<=22;j++){
   const z=clip(build*1.47-.47*(j-1)/21)
   const p=x=>at(a,x,sin(PI*j*x)*.067*z/Math.sqrt(j))
   fade(g,z,()=>drawTo(g,p,1,j===2?wine:iris+'4c',j===2?3.8:1.25,145))
  }
  text(g,640,538,'y = Σ qₘ sin(mπx)       m = 1, …, 22',iris,26,741)
 })
 const change=glide(q,25,0,26.14,0,27.04,1,31.18,1,31.98,0,32.97,0,34.55,1)
 const old=step(q,25.63,26.12)
 line(g,at(a,0),at(a,1),faint,1.8,[6,5])
 fade(g,old,()=>{
  // A traveling reveal compares independent solves. No intermediate phase is claimed.
  fade(g,1-change,()=>ribbon(g,a,evaluate(aligned)))
  fade(g,change,()=>ghost(g,a,aligned,iris+'a9'))
  if(change>0)ribbon(g,a,evaluate(quarter),wine,1,change)
  if(change>0&&change<1)spot(g,at(a,change,value(quarter.marks,change)),gold)
 })
 supports(g,a)
 fade(g,span(q,26.32,26.74,29.54,30.02),()=>{
  const c=step(q,26.52,27.84)
  crest(g,a,quarter,c)
  for(let j=0;j<2;j++){
   const y=428+54*j
   const x0=aligned.extrema[j],x1=quarter.extrema[j]
   arrow(g,[X(x0),y],[X(mix(x0,x1,c)),y],teal,3)
   text(g,636,y,num(x0)+'  →  '+num(x1),teal,25,316)
   ping(g,at(a,x1,value(quarter.marks,x1)),step(q,28+.29*j,28.57+.29*j),wine)
  }
  fade(g,step(q,29,29.46),()=>text(g,640,549,L(s,'摺數','Folds')+'   2',wine,27))
  for(let i=0;i<2;i++){
   const x=quarter.extrema[i],p=at(a,x,value(quarter.marks,x))
   ping(g,p,step(q,28.94+.23*i,29.61+.23*i),teal)
  }
 })
 const show=step(q,29.86,30.95),measure=step(q,30.84,31.79)
 const endpoints=aligned.extrema.map((x,j)=>mix(x,quarter.extrema[j],change))
 const r=score(endpoints)
 fade(g,show,()=>{
  for(const [j,v] of targets.entries()){
   const t=clip(show*1.72-.24*j),p=at(a,v)
   fade(g,t,()=>{
    pin(g,p,gold,9)
    text(g,p[0],67,['⅛','⅜','⅝','⅞'][j],gold,27,61)
    line(g,[p[0],89],p,gold+'6e',1.7,[5,6])
    ping(g,p,t)
   })
  }
  for(let j=0;j<2;j++){
   const x=endpoints[j],p=at(a,x,mix(value(aligned.marks,aligned.extrema[j]),value(quarter.marks,quarter.extrema[j]),change))
   line(g,p,[p[0],351],wine+'83',2,[6,6])
   fade(g,1-span(change,0,.1,.9,1),()=>spot(g,p,wine))
  }
  const apart=1-step(q,34.97,35.96)
  measures(g,a,r,371,measure,apart,span(q,32,32.91,34.39,35.14),step(q,31.11,31.82)*(1-span(change,0,.12,.88,1)))
  for(const j of [0,1]){
   const t=step(q,35+j*.93,35.92+j*.93)
   if(t===0)continue
   const x0=X(.125+.5*j),x1=X(.375+.5*j)
   scaleMark(g,x0,x1,481,gold,t)
   fade(g,t,()=>text(g,(x0+x1)/2,517,'¼',gold,30,95))
  }
  fade(g,step(q,36.32,37.08),()=>{
   text(g,640,536,'(¼ + ¼) / 4 = 0.125',ink,29,323)
   const f=step(q,37,37.87)
   line(g,[707,561],[707+88*f,561],gold,3)
  })
  const t=step(q,37.91,38.91)
  ping(g,at(a,quarter.extrema[0],value(quarter.marks,quarter.extrema[0])),t,teal)
  if(q>38.9){
   const f=step(q,38.89,39.98)
   drawTo(g,x=>at(a,x,value(quarter.marks,x)),f,teal,3.2)
   trail(g,x=>at(a,x,value(quarter.marks,x)),f)
  }
 })
}

function check(g,s,q){
 const reveal=step(q,40,41.9),show=step(q,41.81,42.89),grad=step(q,42.86,43.94)
 const a=geom(glide(q,40,196,41,158,46.32,158,47,201),glide(q,40,1910,40.75,1690))
 const c=[wine,teal,iris],names=['q₁','q₃']
 shape(g,a,reference)
 fade(g,1-step(q,42.78,43.01),()=>{
  for(let j=0;j<3;j++){
   const f=clip(1.65*reveal-.325*j)
   const strip=geom(396,1150,106+j*370,320)
   fade(g,f*(1-show),()=>{
    line(g,at(strip,0),at(strip,1),faint,1.8,[6,4])
    const p=x=>at(strip,x,value(starts[j].marks,x))
    drawTo(g,p,f,c[j],3,106)
    trail(g,p,f,c[j])
    text(g,strip.x+160,494,j===0?L(s,'隨機','Random'):names[j-1],c[j],23,238)
   })
  }
  fade(g,show,()=>{
   const base=447
   line(g,[98,base],[1161,base],faint,2)
   for(let j=2;j>=0;j--){
    const history=search.runs[j],x=i=>135+37*i,y=v=>base-40*Math.asinh(23*v)
    const n=1+Math.floor(clip(1.1*show)*(history.length-1))
    const pts=history.slice(0,n).map(([e],k)=>[x(k),y(e)])
    path(g,pts,c[j],3.3,j?[6,5]:[])
    for(const p of pts)dot(g,p,4,c[j])
    spot(g,pts.at(-1),c[j])
   }
   text(g,150,541,L(s,'迭代','Iteration'),muted,23,215)
   text(g,1073,390,'E = 0',muted,25,153)
   text(g,1054,526,'−0.03127',wine,29,223)
  })
 })
 fade(g,span(q,42.9,43.29,43.97,44.36),()=>{
  const points=search.runs[0]
  const map=(k,t)=>[152+36*k,314-22*Math.log10(t)]
  const turn=grad*(points.length-1),n=Math.floor(turn)
  const pts=points.slice(0,n+1).map(([,v],j)=>map(j,v))
  path(g,pts,wine,3)
  for(const p of pts)dot(g,p,4,wine)
  spot(g,pts.at(-1),gold)
  text(g,251,553,L(s,'梯度範數','Gradient norm'),wine,25,379)
  text(g,1093,452,'1.27 × 10⁻⁹',gold,25,227)
 })
 fade(g,step(q,43.99,44.44),()=>{
  // The dark ticks are actual quadrature locations. Show a 1/20 window
  // of the 201, 401 and 801 point rules so adjacent marks remain distinct.
  const f=step(q,44,44.94)
  const focus=at(a,.25,value(reference.marks,.25))
  for(const j of [0,1,2]){
   const y=311+85*j,n=10*2**j,v=clip(f*2.1-.55*j)
   fade(g,v,()=>{
    text(g,167,y,20*n+1,ink,25,122)
    const pt=i=>[277+554*i/n,y]
    line(g,pt(0),pt(n),muted+'70')
    for(let i=0;i<=n;i++){
     const p=pt(i),c=j===0||i%2===0?teal:wine
     line(g,add(p,0,-10*v),add(p,0,10*v),c,2.5)
    }
    const r=step(q,45+j*.22,45.43+j*.22)
    fade(g,r,()=>text(g,1028,y,['9.00 × 10⁻⁵','2.18 × 10⁻⁵',L(s,'參照','Reference')][j],j===2?ink:teal,25,282))
   })
  }
  line(g,add(focus,-27,20),[277,281],gold+'78',1.9,[6,5])
  line(g,add(focus,27,20),[831,281],gold+'78',1.9,[6,5])
  pin(g,focus)
  for(let j=0;j<2;j++){
   const r=step(q,44.93+.34*j,45.68+.33*j)
   line(g,[882,331+85*j],[882+290*r,331+85*j],teal,2.8)
   ping(g,[883+290*r,331+85*j],r,teal,4)
  }
  const t=step(q,46,46.89)
  for(let j=0;j<22;j++){
   const v=clip(1.61*t-.61*j/21)
   dot(g,[282+j*25,551],5*v,iris)
  }
  fade(g,t,()=>text(g,1034,550,L(s,'模態','Modes')+'   22',iris,24,314))
 })
}
function bendGraph(g,a,item,show,drawPeak,color,dash=[]){
 const y=v=>530-90*v
 const trace=x=>[a.x+a.w*x,y(value(item.curvature,x))]
 if(show>0){
  drawTo(g,trace,show,color,3.1,224,dash)
  trail(g,trace,show,color)
 }
 if(drawPeak>0){
  const p=trace(item.at),z=at(a,item.at,value(item.marks,item.at))
  line(g,z,to(z,p,drawPeak),color+'86',2.3,[5,6])
  spot(g,p,color);ping(g,p,drawPeak,color)
  labelPeak(g,p,color,item)
 }
}
function labelPeak(g,p,c,item){
 text(g,p[0],p[1]-39,num(item.peak,3),c,27,145)
}
function bend(g,s,q){
 const a=geom(201,1690),swap=step(q,49.91,50.61)
 line(g,at(a,0),at(a,1),faint,1.5,[7,6])
 fade(g,1-swap,()=>ribbon(g,a,evaluate(aligned)))
 if(swap>0){
  ghost(g,a,aligned,wine+'8f',swap)
  ribbon(g,a,evaluate(quarter),teal,1,swap)
 }
 supports(g,a)
 const reveal=step(q,47.88,48.99),h=span(q,46.96,47.16,48.94,49.39)
 fade(g,h,()=>{
  const x=glide(q,47,.05,47.78,.95,48,.95,48.97,.101,49.34,.25)
  const p=at(a,x,value(aligned.marks,x)),d=(value(aligned.marks,x+.001)-value(aligned.marks,x-.001))/.002
  const dy=99*a.gain*d/a.w
  line(g,add(p,-99,dy),add(p,99,-dy),gold,3.4);spot(g,p,gold)
 })
 fade(g,step(q,47.45,48.31),()=>{
  line(g,[102,530],[1178,530],faint,2)
  text(g,169,386,'|y″|',ink,29,121)
  bendGraph(g,a,aligned,reveal,step(q,49,49.83),wine)
  if(q>=50)bendGraph(g,a,quarter,step(q,50,50.76),step(q,50.49,51.12),teal)
 })
 fade(g,step(q,50.96,51.64),()=>{
  const t=step(q,51,51.96)
  text(g,648,63,L(s,'摺數','Folds')+'  2      d = 0.125',ink,24,487)
  const y=530-90*aligned.peak*.5
  line(g,[443,y],[443+506*t,y],gold,2,[6,5])
  text(g,658,410,'½ × 1.857',gold,23,219)
  ping(g,[X(quarter.at),530-90*quarter.peak],step(q,51.8,52.9),teal)
  fade(g,step(q,52,52.67),()=>text(g,634,568,L(s,'無量綱','Dimensionless'),muted,23,414))
 })
}
// The quarter-wave landscape within the pure second mode is computed
// analytically. A second, lower path comes from scaling the solved mixture.
const guide=oneMode(.18,PI/2)
const q2=quarter.cost[0]+quarter.cost[1]+quarter.cost[3]
const q4=quarter.cost[2]+quarter.cost[4]
export const mixed=t=>q2*t*t+q4*t**4
function landscape(g,s,q){
 const a=geom(177,2583)
 const search=step(q,52.99,53.93),blend=step(q,55.92,56.98),probe=glide(q,53,.03,53.92,.025,54.46,-.03,55,.026,55.71,0,55.97,0,56.32,.0183,57.94,.0183,58.91,.0183)
 const mixture=evaluate(quarter),pure=sine(2,probe)
 const fn=x=>mix(mix(mixture(x),pure(x),search),mixture(x),blend)
 line(g,at(a,0),at(a,1),faint,1.6,[5,6])
 ribbon(g,a,fn,teal)
 fade(g,span(q,56,56.51,57.03,57.88),()=>{
  drawTo(g,x=>at(a,x,pure(x)),1,iris,2.3,125,[7,5])
 })
 supports(g,a)
 fade(g,span(q,53.03,53.38,55.84,56.26),()=>{
  const x=t=>660+14400*t,y=e=>518-9360*e
  const P=t=>[x(t),y(guide.energy(t))]
  line(g,[109,518],[1171,518],muted,1.7)
  const r=step(q,53.14,54.22)
  drawTo(g,u=>P(mix(-.032,.032,u)),r,iris,3.6,150)
  const p=P(probe);spot(g,p,gold);ping(g,p,step(q,55.33,55.96))
  line(g,[p[0],518],p,gold,2,[5,4])
  text(g,658,317,'E(a)  ≈  12.52 a² + 7449.27 a⁴',iris,24,527)
  text(g,1173,553,'a',muted,26,71)
  text(g,650,555,'0',gold,26,75)
  text(g,684,57,'m = 2       φ = π/2',iris,24,416)
 })
 fade(g,step(q,56.12,56.66),()=>{
  const f=step(q,56.54,57.84),gauge=step(q,58.02,58.84)
  const P=t=>[156+816*t,351-mixed(t)*86500]
  line(g,[121,351],[1172,351],faint,2)
  drawTo(g,P,f,teal,3.8)
  const p=P(f)
  line(g,[p[0],351],p,teal+'8a',2.4,[6,5])
  spot(g,p,wine)
  text(g,156,313,'E = 0',ink,23,154)
  text(g,605,312,L(s,'混合模態','Mixed modes'),teal,24,511)
  fade(g,step(q,57.29,57.79),()=>text(g,1102,492,num(quarter.energy,5),wine,25,214))
  for(let j=0;j<3;j++){
   const p=[454+175*j,558]
   const u=clip(2*gauge-j/2)
   dot(g,p,6*u,iris);ping(g,p,u,iris)
  }
 })
}

const wheel=(i,j)=>polar([348,295],-PI/2+j*PI/4,64+34*i)
const ordered=all.map((_,i)=>i).sort((a,b)=>Number(!all[a].extrema.length)-Number(!all[b].extrema.length))
function map(g,s,q){
 const grow=step(q,58.91,59.92),fold=step(q,60.77,61.96),empty=step(q,61.95,62.95)
 const selected=[26,0,24,28,26],cuts=[59.92,60.84,62.06,63.04]
 const idx=cuts.filter(c=>q>=c).length,chosen=selected[idx]
 const fraction=idx===0?1:step(q,cuts[idx-1],cuts[idx-1]+.24)
 const hold=idx===4?1:1-step(q,cuts[idx]-.16,cuts[idx])
 const show=step(fraction,.25,1)*hold
 const retire=step(q,64.58,64.99)
 const item=all[chosen],phase=chosen%8,index=chosen>>3,focus=wheel(index,phase)
 fade(g,1-retire,()=>{
 for(let j=0;j<8;j++){
  const p=wheel(4,j)
  line(g,[348,295],to([348,295],p,grow),faint,1.5,[4,7])
  const t=polar([348,295],-PI/2+j*PI/4,245)
  fade(g,grow,()=>text(g,...t,phaseLabel[j],muted,21,112))
 }
 for(let i=0;i<5;i++){
  const r=clip(1.5*grow-.124*i)
  drawTo(g,u=>polar([348,295],tau*u-PI/2,64+i*34),r,faint,1.7,96)
  for(let j=0;j<8;j++){
   const p=wheel(i,j),h=all[8*i+j],v=step(r,j/8,(j+1)/8)
   if(v===0)continue
   dot(g,p,10*v,paper,muted,1.6)
   if(h.extrema.length){
    const k=ordered.indexOf(i*8+j)
    const a=clip(14*fold-k)
    for(const sign of [-1,1])dot(g,add(p,sign*4,0),3.5*a,wine)
    if(q>=63)ping(g,p,step(q,63+.013*k,63.81+.013*k),teal,8)
   }else{
    const k=ordered.indexOf(i*8+j)-14
    const z=clip(1.42*empty-.42*k/25)
    line(g,add(p,-5*z,0),add(p,5*z,0),muted,2)
   }
  }
 }
 fade(g,grow,()=>{
  fade(g,show,()=>{
   line(g,[348,295],focus,gold,1.8,[6,5])
   dot(g,focus,16,null,gold,2.6)
  })
  text(g,348,295,'φ',gold,27,43)
  text(g,345,572,'η = 0, 0.06, 0.12, 0.18, 0.24',muted,22,491)
 })
 })
 const a=geom(mix(243,217,retire),1606,mix(102,675,grow*(1-retire)),mix(1076,503,grow*(1-retire)))
 const p=x=>at(a,x,value(item.marks,x))
 if(fraction<1)fade(g,1-fraction,()=>shape(g,a,all[selected[idx-1]],wine,.92))
 fade(g,fraction,()=>shape(g,a,item,wine,.92))
 fade(g,grow*(1-retire),()=>{
  fade(g,show,()=>text(g,923,60,'η = '+num(item.h,2)+'       φ = '+phaseLabel[phase],teal,28,488))
  const f=step(q,59.37,60.68)
  const H=x=>[a.x+a.w*x,121-(stiffness(x)-1)*155]
  drawTo(g,H,f,wine,3);trail(g,H,f)
  fade(g,show,()=>{for(const x of item.extrema)spot(g,p(x))})
  text(g,925,366,'β = 0.12        N₀ = 48',muted,23,430)
  fade(g,step(q,61.47,61.89),()=>{
   text(g,925,438,L(s,'兩道摺','Two folds')+'   14 / 40',wine,25,491)
   text(g,925,487,L(s,'沒有摺','No fold')+'   26 / 40',muted,25,487)
  })
  fade(g,span(q,62.21,62.46,62.85,63.03),()=>text(g,924,555,L(s,'佔位值','Placeholder')+'  1',gold,24,427))
  fade(g,step(q,63.24,63.48),()=>text(g,924,555,'d = 0.125',teal,26,370))
  ping(g,focus,step(q,64,64.95),iris,11)
 })
}
const choices=(v,z,e)=>[v,z,e]
export const lab={
 chapter:8,title:['摺痕移動，評分看得出嗎？','Can the score see a moving fold?'],
 intro:['選擇研究中的離散設定，再移動第二個目標。目標只影響評分。重設會回到原來的四個目標。','Choose a tested setting, then move target 2. Only the score changes. Reset restores the four original targets.'],
 controls:[
  {key:'phase',label:['負載相位 φ','Load phase φ'],value:2,options:phaseLabel.map((f,j)=>[j,f,f])},
  {key:'amplitude',label:['負載振幅 η','Load amplitude η'],value:3,options:eta.map((v,j)=>[j,num(v,2),num(v,2)])},
  {key:'second',label:['第二個目標','Target 2'],value:375,min:180,max:460,step:5},
  {key:'view',label:['量度','Measure'],value:0,options:[choices(0,'四段距離','Four distances'),choices(1,'彎曲峰值','Peak bending'),choices(2,'剛度與負載','Stiffness and load')]}
 ],
 format(key,v){return key==='second'?num(v/1000):String(v)},
 readout(p){
  const {item:r,report:b}=inspect(p),z=p.second===375
  const label='η = '+num(r.h,2)+', φ = '+phaseLabel[p.phase]+'. '
  const marks=r.extrema.map(v=>num(v)).join(', '),n=num(r.peak),k=num(p.second/1000)
  const range=b.value===null?'':num(b.value,5)
  return [
   label+(z?'原來目標。':'自訂目標，')+'第二點 '+k+'。'+(r.extrema.length?'兩道摺位於 '+marks+'。平均距離 '+range+'，彎曲峰值 '+n+'。':'沒有摺通過篩選，無法量度距離。研究以 1 佔位。')+' 22 模態數值模型。',
   label+(z?'Original targets. ':'Custom targets. ')+'Target 2 at '+k+'. '+(r.extrema.length?'Two folds at '+marks+'. Mean distance '+range+'. Peak bending '+n+'.':'No detected fold. No distance to measure. The study stores 1 as a placeholder.')+' A 22-mode model.'
  ]
 }
}
function experiment(g,s,q,p){
 const {item:r,report:b}=inspect(p),a=geom(217,1606)
 const second=b.pins[1],custom=second!==.375
 const t=s.params?0:step(q,65,65.88)
 if(p.phase===2||p.phase===6)ghost(g,a,p.phase===2?back:quarter,iris+'9a',s.params?1:.17+.83*t)
 text(g,640,51,'η = '+num(r.h,2)+'      φ = '+phaseLabel[p.phase],teal,26,335)
 text(g,1074,51,L(s,'摺數','Folds')+'   '+r.extrema.length,ink,25,294)
 shape(g,a,r)
 crest(g,a,r,1,p.view===1?0:1)
 if(p.view===0){
  const zoom=s.params?0:span(q,68.25,68.86,69.81,70.08)
  pin(g,at(a,second),gold,10)
  const color=custom?iris:teal
  fade(g,1-step(zoom,0,.55),()=>{
  measures(g,a,b,391,1,1,0,1)
  text(g,285,544,(custom?L(s,'自訂','Custom'):L(s,'原來','Original'))+'   x₂ = '+num(second),color,23,466)
  text(g,740,544,b.value==null?L(s,'無距離','No distance'):'d = '+num(b.value,5),color,28,385)
  text(g,1096,544,'max |y″| = '+num(r.peak),wine,22,269)
  })
  if(!s.params){
   const shift=step(q,68.85,69.74)
   ping(g,at(a,second),step(q,66.32,67.34),gold)
   ping(g,at(a,second),step(q,68,68.9),teal)
   // Magnify the last 1/300 of the two distances. This slight motion
   // is a local geometric illustration, not a newly solved profile.
   fade(g,step(zoom,.45,1),()=>{
    const x=mix(r.extrema[0],.201,shift),u=460+(x-.2)*150000
    const P=at(a,r.extrema[0],value(r.marks,r.extrema[0]))
    line(g,add(P,0,13),[960,349],iris+'6d',1.9,[6,5])
    for(let j=0;j<2;j++){
     const y=388+78*j,c=j?teal:wine
     text(g,240,y,j?'x₂ = 0.200':'x₁ = 0.125',c,24,209)
     line(g,[460,y],[960,y],faint,2,[5,5])
     if(j===0)arrow(g,[460,y],[387,y],c,2.8)
     line(g,[460,y],[u,y],c,5)
     if(j===1)pin(g,[460,y])
     spot(g,[u,y],iris)
     text(g,1110,y,num(x-b.pins[j],5),c,24,181)
    }
    line(g,[u,388],[u,466],iris,1.7,[5,6])
    text(g,625,553,L(s,'局部示意','Detail')+'   x = '+num(x,5),iris,24,580)
   })
   if(q>=70)ping(g,[740,544],step(q,70,70.94),wine,17)
  }
 }else if(p.view===1){
  const y=v=>551-89*v
  line(g,[102,551],[1178,551],faint)
  drawTo(g,x=>[X(x),y(value(r.curvature,x))],1,teal,3.6,268)
  text(g,201,358,'|y″|',teal,26,124)
  if(r.extrema.length){
   const top=[X(r.at),y(r.peak)]
   line(g,top,[top[0],551],gold,2,[6,6]);spot(g,top,gold)
  }
  text(g,648,395,'max |y″|  ≈  '+num(r.peak),ink,25,316)
 }else{
  for(const [i,y] of [421,522].entries()){
   line(g,[102,y],[1178,y],faint,1.7,[6,6])
   const f=i?x=>[X(x),y-137*(load(x,r.h,r.f)/48-1)]:x=>[X(x),y-137*(stiffness(x)-1)]
   drawTo(g,f,1,i?teal:wine,3.5)
   text(g,69,y,i?'N':'B',i?teal:wine,23,42)
  }
 }
}
function timedExperiment(g,s,q){
 const phase=q>=65.38&&q<66.33?6:2,second=Math.round(glide(q,65,375,67,375,67.92,200,69.95,200,70.7,375))
 experiment(g,s,q,{...defaults,phase,second})
}
const scenes=[start,threshold,fields,four,check,bend,landscape,map,timedExperiment]
export function draw(g,s){
 g.lineCap='round';g.lineJoin='round'
 if(s.params)return experiment(g,s,65,{...defaults,...s.params})
 const q=offsets[s.chapter]+s.cue+s.u
 for(let i=0;i<scenes.length;i++){
  const a=offsets[i],b=offsets[i+1],enter=i?step(q,a-.113,a+.113):1,exit=b?1-step(q,b-.113,b+.113):1
  fade(g,enter*exit,()=>scenes[i](g,s,q))
 }
}
