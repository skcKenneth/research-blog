import {opening,unit,mix,step,fade,line,dot,text,ink,pale,teal,wine,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {bootstrap,corner} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const plate=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const land=body.landing,centers=body.answerCenters
const to=(p,q,u)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)]
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const {sin,cos,PI}=Math
const trace=(g,p,q,v,c,r=5)=>{
 if(v<=0)return
 const tip=to(p,q,v)
 line(g,p,tip,c,r)
 if(v<1){dot(g,tip,r+2,paper);dot(g,tip,r,gold)}
}
function launch(g,f,lang){
 // Four points on the signature arc open out to the four terminal edges.
 const t=body.geometry(...land,1)
 fade(g,step(f,.528,.61)*(1-step(f,.886,.997)),()=>{
  for(let i=0;i<4;i++){
   const angle=[1.24,.76,1.76,.24][i]*PI
   const source=[640+132*cos(angle),293+132*sin(angle)]
   const node=to(source,t.base[i],step(f,.58,.869))
   const tip=to(source,t.end[i],step(f,.54,.91))
   const u=step(f,.592,.919)
   line(g,node,tip,teal+'37',12)
   line(g,node,tip,teal,3.6)
   trace(g,tip,node,u,teal,3.4)
   dot(g,tip,4+8*u,teal)
   dot(g,tip,2+6*u,paper)
   if(i%2===0)trace(g,node,land,step(f,.809,.951),gold,4)
  }
 })
 opening(g,f,land,()=>plate(g,0,lang),teal)
}
const loc=(lang,a,b)=>lang==='zh'?a:lang==='en'?b:a+'   '+b
const label=(g,s,x,y,c=ink,n=25,m=491)=>text(g,s,x,y,n,c,'center','bold',m)
function ring(g,p,r,c,w){
 g.beginPath();g.arc(...p,r,0,2*PI);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function answer(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(u<=.005)return plate(g,original.duration-.00001,lang)
 body.closingPlate(g,lang)
 const truth=body.geometry(281,304,.592)
 const top=stage=>[mix(truth.end[0][0],truth.end[2][0],stage),truth.end[0][1]-62*4*stage*(1-stage)]
 if(u<1){
  const a=step(u,.087,.968)
  fade(g,sin(a*PI),()=>{
   for(let i=0;i<15;i++){
    const p=top(Math.max(0,a-i/91))
    dot(g,p,7-i*.427,wine)
   }
   dot(g,top(a),9,gold)
  })
 }
 // Transfer the two sources of convergence across the open interval, then
 // let the first inferred tree acquire its upright interior edge.
 const target=body.geometry(centers[0][0],centers[0][1]-5,.221)
 for(const j of [0,2]){
  const start=truth.end[j],end=target.end[j]
  const a=step(u,j===0?.16:.32,.99)
  const b=1-step(v,.14,.415)
  if(a>0&&b>0)fade(g,b,()=>{
   const loc=f=>add(to(start,end,f),0,-(j===0?87:78)*sin(PI*f))
   for(let i=0;i<42;i++){
    const h=i/42,k=(i+1)/42
    if(h<a)line(g,loc(h),loc(Math.min(a,k)),wine+'58',2)
   }
   const r=loc(a)
   dot(g,r,11*a,paper);dot(g,r,8*a,wine);dot(g,r,3*a,paper)
  })
 }
 for(const [j,p]of centers.entries()){
  const s=j?w:v,col=j?teal:wine,n=bootstrap[j?3:1],r=step(s,.25,.96)
  for(let i=0;i<n;i++){
   const a=body.tallyPoint(...p,i,97)
   ring(g,a,3.8,'#6250556d',1.1)
   const b=unit(n*r-i)
   if(b>0)dot(g,a,b*4.08,col)
  }
  if(r>0&&r<1){
   const q=body.tallyPoint(...p,Math.floor(r*n),97)
   dot(g,q,7,paper);dot(g,q,5,gold)
  }
  fade(g,1-step(s,.022,.145),()=>{
   label(g,'?',...p,gold,41,110)
   label(g,'? / 250',p[0],481,'#625055',27,205)
  })
  const k=step(s,.145,.34)
  if(k>0){
   const a=body.geometry(p[0],p[1]-5,.221,0,j===0?step(s,.19,.58):0)
   fade(g,k,()=>body.tree(g,a,{tipLabels:false}))
   body.split(g,p[0],p[1]+60,j?0:1,step(s,.55,.78),23,132)
  }
  fade(g,step(r,.9,1),()=>label(g,n+' / '+n,p[0],481,col,27,209))
 }
 const discover=step(z,.04,.8),scope=step(z,.31,.92)
 const p=truth.base[0],q=truth.base[2]
 if(discover>0){
  trace(g,p,q,discover,gold,6)
  dot(g,truth.center,8,gold);dot(g,truth.center,2,paper)
 }
 // The forty dots form an independent denominator, spatially separate from the rings.
 for(let i=0;i<corner[1];i++){
  const m=step(z,.15+i*.008,.585+i*.008)
  if(m>0)fade(g,m,()=>{
   const point=[565+15.25*i,511]
   if(i<corner[0])dot(g,point,5.6,teal)
   else ring(g,point,5.6,pale,1.55)
  })
 }
 fade(g,scope,()=>{
  label(g,loc(lang,'另一網格角落','Separate grid corner')+'    log-det    '+corner.join(' / '),863,554,ink,24,753)
  line(g,[863,576],[863+275*scope,576],gold,2)
  line(g,[863,576],[863-275*scope,576],gold,2)
 })
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 answer(g,s.t-cut,s.lang)
}
