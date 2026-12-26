import {opening,unit,mix,step,fade,line,dot,text,ink,pale,wine,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {demo,norm,survival,quantile,counts,target} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const land=body.landing,green='#365E4A'
const plate=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const loc=(lang,a,b)=>lang==='zh'?a:lang==='en'?b:a+'   '+b
const label=(g,s,x,y,c=ink,n=25,m=500)=>text(g,s,x,y,n,c,'center','bold',m)
const to=(a,b,t,h=0)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-h*Math.sin(Math.PI*t)]
const seeds=Array.from({length:100},(_,i)=>{
 const p=(i+.5)/100,angle=Math.PI*(.23+1.54*p)
 const z=quantile(survival,.5+Math.abs(p-.5))*(p<.5?-1:1)
 return [[640+142*Math.cos(angle),293+142*Math.sin(angle)],[537+122*z,438-763*norm(z)]]
})
// Equal probability marks on the pen arc become equal probability marks on a density.
function launch(g,f,lang){
 fade(g,step(f,.477,.609)*(1-step(f,.866,.973)),()=>{
  seeds.forEach(([a,b],i)=>{
   const t=step(f,.58+.00052*i,.883+.00051*i)
   const p=to(a,b,t,34*Math.sin(i*.0314))
   if(i===99)dot(g,p,9,paper)
   dot(g,p,i===99?6.7:2.7,i===99?gold:green)
  })
 })
 opening(g,f,land,()=>plate(g,0,lang),green)
}
const goal=i=>[700+41*(i%12),221+41*Math.floor(i/12)]
const slot=i=>[693+(i%17)*29,117+22*Math.floor(i/17)]
const filtered=i=>[95+(i%18)*26,537+23*Math.floor(i/18)]
function closing(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(u<.005)return plate(g,original.duration-.00001,lang)
 const L=(a,b)=>loc(lang,a,b)
 body.fixedBell(g)
 const k=step(u,.075,.415)
 fade(g,1-step(u,.02,.154),()=>{
  label(g,L('目標','Target')+'   36',929,152,green,26)
  label(g,'?',938,417,gold,54,89)
 })
 for(let i=0;i<target;i++)dot(g,to(goal(i),slot(i),k),mix(6.3,5.64,k),green)
 // Fill all places in the target, then let the other 32 crossings spill over it.
 for(let i=target;i<counts[0];i++){
  const f=step(u,.36+(i-target)*.0137,.505+(i-target)*.0137)
  if(f===0)continue
  const p=to(body.anchor,slot(i),f,58)
  if(f<1)dot(g,p,8,paper)
  dot(g,p,5.64,wine)
 }
 fade(g,step(u,.14,.412),()=>{
  label(g,L('固定高斯','Fixed Gaussian')+'   '+counts[0],923,64,wine,26,539)
 })
 fade(g,step(u,.45,.813),()=>{
  label(g,L('目標','Target')+'  '+target,324,129,green,26,475)
  line(g,[279,161],[369,161],green,2.4)
 })
 const emerge=step(v,.08,.33)
 fade(g,emerge,()=>{
  g.save();g.beginPath();g.rect(650,206,563,116+160*step(v,.287,.529));g.clip()
  body.severity(g,L,step(v,.378,.818),step(v,.749,.946),276)
  g.restore()
 })
 // A blank final place measures the one-count shortfall in filtered history.
 fade(g,step(w,.014,.272),()=>{
  label(g,L('過濾歷史','Filtered history')+'   '+counts[4],317,505,green,22,507)
  for(let i=0;i<target;i++){
   const p=filtered(i)
   dot(g,p,5.5,i===counts[4]?gold:green+'4F')
   dot(g,p,3.9,paper)
   if(i<counts[4])dot(g,p,5.5*step(w,.068+.018*i,.217+.018*i),green)
  }
  const a=step(w,.75,.965)
  if(a>0)line(g,[522,574],[522+30*a,574],gold,2.6)
 })
 fade(g,step(z,.045,.505),()=>{
  label(g,L('一次合成測試','One synthetic test'),923,529,pale,25,550)
  const f=step(z,.097,.914)
  line(g,[923-181*f,557],[923+181*f,557],gold,2)
 })
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 closing(g,s.t-cut,s.lang)
}
