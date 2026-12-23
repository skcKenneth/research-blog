// Two stamped signs unfold from the KC pen. Nine individual strip shapes
// are carried by their own stationary points through the closing argument.
import {opening,mix,step,unit,fade,line,dot,glow,text,ink,teal,wine,gold,paper,pale} from './identity.mjs'
import * as body from './body/scene.mjs'
import {model,census,energy} from './body/dataModel.mjs'
import {study} from './body/dataStudy.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const violet='#494A90',pi=Math.PI
const {sin,cos}=Math
const mixPt=(a,b,z)=>[mix(a[0],b[0],z),mix(a[1],b[1],z)]
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const M=model(80),R=census(M),results=study.primary[80].found
const found=results['optimizer-stationary'],missing=R.filter(m=>!found.includes(m.key))
const saddle=missing.find(m=>m.key==='RU')
const choose=(lang,zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+'  '+en
function curve(g,a,col,w=2){
 if(a.length<2)return
 g.beginPath();g.moveTo(...a[0]);for(const p of a.slice(1))g.lineTo(...p)
 if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 else{g.closePath();g.fillStyle=col;g.fill()}
}
function ring(g,p,col,r,w=2.6){
 g.beginPath();g.arc(...p,r,0,2*pi);g.lineWidth=w;g.strokeStyle=col;g.stroke()
}
function prologue(g,f,lang){
 // The curved crease straightens into a strip. Its first quarter is
 // the antinode of the second mode, the first bend of the body film.
 const land=[640-985/4,310]
 const unwind=step(f,.52,.864)
 for(const j of [0,1]){
   const hue=j?teal:wine
   const progress=step(f,.07+.086*j,.552+.08*j)
   const P=(a,v=0)=>{
     // Reduce curvature while rotating the tangent so that no crease
     // doubles back when a circular stroke becomes the open strip.
     const u=unwind,base=157+23*j,phi=pi*u/2
     const arc=1.54*pi*(1-u),theta=arc*(a-.5)
     const length=mix(base*1.54*pi,985,u)*(1-.51*sin(pi*u))
     const r=arc>1e-7?length/arc:0
     const dx=r*2*sin(theta/2)**2+9*v*cos(theta)
     const dy=arc>1e-7?(r-9*v)*sin(theta):985*(a-.5)
     const wave=117*sin(2*pi*a)*(j?-1:1)*sin(pi*step(u,.55,1))
     return [640-base*(1-u)+dx*cos(phi)+dy*sin(phi)+17.68*u*v,
       293+17*u+dy*cos(phi)-dx*sin(phi)-3.22*u*v+67*sin(pi*u)**2-wave]
   }
   fade(g,step(progress,0,.16)*(1-step(f,.794,.974)),()=>{
     const edge=v=>seq(129,i=>P(progress*i/128,v))
     const a=edge(-1),b=edge(1)
     curve(g,[...a,...b.slice().reverse()],hue+'34',0)
     curve(g,a,hue,2.6);curve(g,b,hue,2.6)
     curve(g,edge(0),hue,2)
     for(let i=0;i<progress*32;i++)line(g,P(i/32,1),P(i/32,-1),hue+'96',1.5)
     glow(g,P(progress),hue,4.5)
   })
 }
 opening(g,f,land,()=>paint(g,0,lang),violet)
}
// An orthonormal local basis. Both sections and the whole patch below are
// direct evaluations of the quartic energy. Only the frame rotates.
const axes=saddle.H.eigen.slice().reverse().map(lambda=>{
 const x=saddle.H.B,y=lambda-saddle.H.A,r=Math.hypot(x,y)
 return [x/r,y/r]
})
const scale=.112
function section(a,b){
 const q=saddle.q.map((x,i)=>x+scale*(a*axes[0][i]+b*axes[1][i]))
 return {q,dE:energy(M,q)-saddle.E}
}
function relief(g,atlas,w,z){
 const origin=atlas.pos(saddle.q),rot=.68+.14*step(w,.12,.95)-.07*z
 const screen=(a,b)=>{
   const {dE}=section(a,b)
   return [947+174*(a*cos(rot)-b*sin(rot)),277+72*(a*sin(rot)+b*cos(rot))-52*dE]
 }
 fade(g,step(w,.02,.25),()=>{
   line(g,origin,screen(0,0),gold+'9A',2,[6,6])
   for(let j=0;j<20;j++){
     const b=j/10-1,a=seq(33,i=>screen(i/16-1,b)),d=seq(33,i=>screen(1-i/16,b+.1))
     curve(g,[...a,...d],j<10?teal+'21':wine+'21',0)
   }
   for(let i=-10;i<=10;i++)for(const k of [0,1]){
     const p=seq(34,j=>k?screen(i/10,j/16.5-1):screen(j/16.5-1,i/10))
     curve(g,p,(k?wine:teal)+(i?'6A':''),i?1.5:3.6)
   }
   glow(g,screen(0,0),gold,6.9)
   const t=step(w,.17,.4)-step(w,.42,.55),u=step(w,.56,.91)
   const point=screen(t,u),s=section(t,u),hue=w<.5?teal:wine
   curve(g,seq(33,i=>screen(t*i/32,u*i/32)),hue,6.6)
   glow(g,point,hue,7.4)
   line(g,origin,atlas.pos(s.q),paper,6)
   line(g,origin,atlas.pos(s.q),hue,3.6)
   glow(g,atlas.pos(s.q),hue,5.7)
   fade(g,step(w,.18,.27),()=>{
     const dE=s.dE
     text(g,'ΔE = '+(dE>0?'+':'')+dE.toFixed(3).replace('-','−'),951,480,35,hue)
   })
 })
}
const locations={
 U:[640,76],D:[640,546],o:[640,310],
 LU:[163,149],L:[163,310],LD:[163,469],
 RU:[1117,149],R:[1117,310],RD:[1117,469]
}
function ending(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(u<=.013)return paint(g,original.duration-.00001,lang)
 g.lineCap=g.lineJoin='round'
 const release=step(u,.013,.26),fan=step(u,.1,.49),pull=step(v,.6,1)
 const x=477+163*fan-273*pull
 const az=body.atlas(g,M,x,310,150-33*fan-7*pull,152-26*fan+26*pull)
 const msg=(zh,en,x,y,hue=ink,size=30,max=500)=>text(g,choose(lang,zh,en),x,y,size,hue,'center','sans',max)
 body.roots(g,az,()=>1,11)
 fade(g,1-release,()=>{
   g.font='400 29px "Cambria Math","Microsoft JhengHei","Segoe UI Symbol",serif'
   g.fillStyle=wine;g.textAlign='left';g.textBaseline='middle'
   g.fillText('M = 2   N = 80   φ = 0',76,62)
   body.choose(g,{lang},az,2)
 })
 for(const [i,m] of az.R.entries()){
   const p=az.pos(m.q),k=step(u,.25+.053*i,.56+.052*i)
   const valley=results.minimize.includes(m.key),flat=m.key==='o'
   const color=valley?teal:flat?violet:gold
   const j=valley?results.minimize.indexOf(m.key):0
   const lift=valley?step(v,.028+j*.108,.2+j*.108):flat?step(v,.61,.86):step(w,0,.2)
   const keep=1-step(v,.31+(valley?.28:0),.62+(valley?.20:0))
   if(k*keep>0){
     const h=k*keep,destination=locations[m.key]
     const a=mixPt(p,destination,h)
     fade(g,h,()=>{
       if(flat){
         // The unbent shape is drawn just above its own point.
         a[1]-=57*h
       }
       if(m.key==='U'||m.key==='D')line(g,p,a,color+'B0',1.9)
       else line(g,p,[a[0]+Math.sign(p[0]-a[0])*88*h,a[1]],color+'A8',2,[5,5])
       const edge=valley?7+4*lift:6
       body.ribbon(g,m.q,...a,h*(flat?141:186),h*33,color,edge)
       if(valley)fade(g,lift,()=>{
         for(const i of [-1,1])dot(g,[a[0]+i*93*h,a[1]],5,teal)
       })
     })
   }
   fade(g,lift,()=>{
     if(valley||flat)body.diamond(g,p,18,color)
     else{ring(g,p,paper,17,6);ring(g,p,gold,17,3)}
   })
   if(valley){
     const pulse=step(v,.43*j/4,.43*j/4+.28)
     fade(g,4*pulse*(1-pulse),()=>ring(g,p,color,15+23*pulse))
   }
   body.symbol(g,p,m,11)
 }
 fade(g,step(v,.7,.98)*(1-step(w,.018,.135)),()=>{
   msg('谷底','Minima',948,190,teal,30)
   text(g,'4 / 4',948,250,54,teal)
   msg('另有原點','Plus the origin',948,364,violet,29)
   text(g,'∇E(0) = 0',948,427,38,violet)
 })
 fade(g,1-step(z,.04,.37),()=>relief(g,az,w,z))
 for(const [i,m] of missing.entries()){
   const u=step(z,.07+.053*i,.385+.058*i)
   const dest=[811+96*i,255],p=mixPt(az.pos(m.q),dest,u)
   fade(g,step(u,0,.34),()=>{
     body.symbol(g,p,m,13)
     const pulse=step(t,F+.1+.44*i,F+.89+.44*i)
     fade(g,4*pulse*(1-pulse),()=>ring(g,dest,gold,18+12*pulse))
   })
 }
 fade(g,step(z,.33,.63),()=>{
   msg('漏掉四個鞍點','4 missed saddles',955,161,wine,32,505)
   text(g,'M = 2      N = 80      φ = 0',955,353,34,ink)
   fade(g,step(z,.56,.94),()=>{
     text(g,'M = 12',956,444,34,violet)
     msg('總數未知','Total unknown',956,510,violet,29,500)
   })
 })
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
