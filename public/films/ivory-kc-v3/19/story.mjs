// The line between two systems becomes a chord of the directional residual.
// Always mix two values in ONE direction. Never interpolate eigenvalues.
import {opening,mix,step,unit,fade,line,dot,glow,text,paper,ink,gold,pale,teal,red,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {example,decay,contour,residual,quad,unit as direction} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {sin,cos,PI}=Math
const {P,alpha}=example.forms[1],R=example.ends.map(A=>residual(A,P,alpha))
const seed=example.seed,gap=[seed[15],seed[16]],mid=(gap[0]+gap[1])/2
const rail='#AB9B8C',violet='#514287',ends=[teal,red]
const chart=t=>140+1000*t,left=641,right=1140,zero=159
const y=q=>zero-309*q
const colour=q=>q>0?red:teal
const residualAt=(i,a)=>quad(R[i],direction(a))
const segment=a=>[[left,y(residualAt(0,a))],[right,y(residualAt(1,a))]]
const sel=-1.03
const f=(v,n=3)=>v.toFixed(n).replace('-','−')
const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const windowed=(u,a,b,c,d)=>step(u,a,b)*(1-step(u,c,d))
function stroke(g,fn,c,w=3,n=165){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...fn(0))
 for(let i=1;i<=n;i++)g.lineTo(...fn(i/n))
 g.stroke()
}
function point(g,p,c,r=8){
 dot(g,p,r+1.7,paper);dot(g,p,r,c)
}
function brace(g,l,r,h,c,w=2.6){
 line(g,[l,h],[r,h],c,w)
 for(const x of [l,r])line(g,[x,h-8],[x,h+8],c,w)
}
function pair(g,lang,zh,en,x,y,w,c=wine){
 if(lang!=='en')text(g,zh,x,y-(lang==='both'?16:0),28,c,'center','bold',w)
 if(lang!=='zh')text(g,en,x,y+(lang==='both'?16:0),26,c,'center','sans',w)
}
function question(g,t,lang){
 opening(g,t,[640,315],()=>stock(g,0,lang),teal)
 // Pull the outer arc out by its two tips. The midpoint is the actual
 // first theta = 1/2 marker. Full-stress endpoints land on 0 and 1.
 fade(g,windowed(t,.295,.436,.875,.975),()=>{
   const expand=step(t,.55,.935)
   const extent=step(t,.29,.54)
   for(const i of [0,1]){
     const side=i?1:-1
     const fn=u=>{
       const a=u*PI/2
       return [640+side*mix(171*sin(a),500*u,expand),
               mix(293-171*cos(a),315,expand)]
     }
     stroke(g,u=>fn(u*extent),ends[i],3,70)
     point(g,fn(extent),ends[i],6+expand*3)
     fade(g,windowed(t,.49,.61,.76,.903),()=>{
       for(const u of [.25,.5,.75])point(g,fn(u),ends[i],3.8)
     })
   }
 })
}
// Matching the last view of the body, remove the interpolating guide
// first. Then each stem folds down to the parameter line and disappears.
function withdraw(g,a,b){
 const peel=step(a,.032,.45),k=step(a,.499,.965)
 const profile=x=>[chart(x),445-342*decay(example,x)]
 for(const [i,x] of seed.entries()){
   const h=step(a,.121+.011*i,.397+.011*i)
   fade(g,1-step(h,.59,1),()=>{
     const p=[chart(x),445],v=between(profile(x),p,h)
     line(g,p,v,gold+'6D',2,[7,8]);point(g,v,gold,7)
   })
 }
 if(peel<1){
   for(const x of [0,1]){
     const end=mix(mid,x,peel)
     stroke(g,u=>profile(mix(end,x,u)),violet,3.7,200)
     if(peel>0)glow(g,profile(end),violet,5)
   }
 }
 fade(g,1-step(b,.001,.165),()=>{
   const l=chart(gap[0]*(1-k)),r=chart(mix(gap[1],1,k))
   brace(g,l,r,506,wine)
   text(g,'?',(l+r)/2,557,42,wine)
 })
 fade(g,step(a,.432,.668)*(1-step(b,0,.13)),()=>{
   const x=chart(mid)
   glow(g,[x,445],wine,7)
   line(g,[x,439],[x,362],wine,2,[6,6])
   text(g,'θ ≈ '+f(mid),x,329,34,wine)
 })
}
const origin=[309,299],at=v=>[origin[0]+79*v[0],origin[1]-79*v[1]]
function ruler(g,b,phi){
 const h=step(b,.009,.475),s=step(b,.338,.619)
 fade(g,h,()=>{
   line(g,[83,299],[535,299],rail,2.1)
   line(g,[309,87],[309,511],rail,2.1)
   for(const v of [1,.6,.26]){
     const u=step(b,.005+.13*(1-v),.474+.16*(1-v))
     if(!u)continue
     const fn=t=>at(contour(P,t, v))
     stroke(g,i=>fn(i*2*PI*u),v===1?teal:teal+'68',v===1?4.8:2.4,190)
     if(u<1&&v===1)glow(g,fn(u*2*PI),teal,6)
   }
   text(g,'V = xᵀ P x',307,60,38,ink)
   text(g,'α ≈ '+f(alpha,8),308,553,36,teal)
 })
 fade(g,s,()=>{
   const unitPt=at(direction(phi)),tip=at(contour(P,phi))
   stroke(g,u=>at(direction(u*2*PI)),rail+'8C',1.7,110)
   line(g,origin,unitPt,gold,4)
   line(g,unitPt,tip,gold,2,[7,6])
   point(g,unitPt,gold,6);glow(g,tip,gold,7)
 })
}
function chords(g,sweep){
 if(!sweep)return
 // Each line is a complete affine residual at a single unit vector.
 // Opposite vectors agree, so half a turn covers all distinct values.
 for(let j=0;j<64;j++){
   const k=step(sweep,j/64,(j+1)/64)
   if(k>0)fade(g,.19*k,()=>line(g,...segment(sel+j*PI/64),teal,2.4))
 }
}
function average(g,c,d,t,lang,phi){
 const a=residualAt(0,phi),b=residualAt(1,phi)
 const [l,r]=segment(phi),m=step(c,.035,.334),sweep=step(d,.002,.69)
 chords(g,sweep)
 const u=.25*step(c,.154,.423)+.64*step(c,.422,.723)-.61*step(c,.732,.986)
   +(.99-.28)*step(d,.016,.375)+(mid-.99)*step(d,.385,.82)
 const p=between(l,r,u),v=mix(a,b,u)
 line(g,l,between(l,r,m),wine,5)
 fade(g,step(c,.111,.26),()=>{
   const x=p[0]
   line(g,[x,zero],p,gold,2.6,[7,6])
   glow(g,p,gold,9)
   fade(g,1-step(d,.004,.264),()=>{
     // The two distances give the coefficients at the opposite ends.
     line(g,[left,zero],[x,zero],red,6)
     line(g,[x,zero],[right,zero],teal,6)
     text(g,'θ = '+f(u,2),892,472,35,gold)
     text(g,'xᵀ L(θ) x  ≈  '+f(v,4)+'  ≤ 0',887,548,34,colour(v))
   })
 })
 fade(g,1-step(d,.004,.263),()=>{
   text(g,f(a),left,472,31,teal)
   text(g,f(b),right,472,31,red)
 })
 fade(g,step(d,.251,.444),()=>{
   const from=mix(left,right,gap[0]),to=mix(left,right,gap[1])
   const wide=step(d,.167,.64)
   line(g,[mix(from,left,wide),zero],[mix(to,right,wide),zero],teal,7)
   text(g,'V(t) ≤ V(0) exp(−2αt)',893,475,39,teal)
   fade(g,step(d,.535,.896),()=>pair(g,lang,'只限這一對，最優值未定','For this pair, optimality remains open',897,548,614))
   // Echo the gap pointed out by the very last body cue. This time the
   // chord remains visible across its full width, even with no samples.
   const k=step(t,F+.065,F+2.566)
   fade(g,windowed(t,F+.053,F+.74,F+2.34,F+3.135),()=>{
     const x=mix(from,to,k),v=mix(a,b,(x-left)/(right-left))
     const h=y(v)
     line(g,[x,zero],[x,h],gold,2,[5,6]);glow(g,[x,h],gold,6)
     brace(g,from,to,zero-18,gold)
   })
 })
}
function answer(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 if(a<=.01)return stock(g,original.duration-.00001,lang)
 {
   const z=step(b,0,.405)
   const l=[mix(140,left,z),mix(445,zero,z)],r=[right,l[1]]
   line(g,l,r,rail,2.6)
   fade(g,z,()=>line(g,l,r,ink,2.6))
   if(b<.17)withdraw(g,a,b)
   const phi=mix(.92,sel,step(b,.39,.784))+PI*step(d,.002,.69)
   ruler(g,b,phi)
   fade(g,step(b,.271,.5),()=>{
     text(g,'0',601,zero,31,ink)
     fade(g,1-step(c,.002,.302),()=>text(g,'qᵢ = xᵀ Lᵢ x',893,75,39,ink))
     fade(g,step(c,.197,.469)*(1-step(d,.031,.3)),()=>{
       text(g,'(1 − θ) q₀ + θ q₁ ≤ 0',893,75,39,wine)
     })
     fade(g,step(d,.182,.393),()=>text(g,'∀ θ ∈ [0, 1]    xᵀ L(θ) x ≤ 0',889,75,36,ink))
   })
   const check=step(b,.702,.965)
   const pts=segment(phi)
   for(const [i,q] of [l,r].entries()){
     const u=step(b,.598+.104*i,.862+.103*i)
     const p=between(q,pts[i],u)
     line(g,q,p,ends[i]+'AA',2.5,[7,6])
     point(g,p,ends[i],9)
   }
   fade(g,check,()=>average(g,c,d,t,lang,phi))
 }
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return question(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 g.lineJoin='round';g.lineCap='round'
 answer(g,s.t-cut,s.lang)
}
