import {opening,unit,mix,step,fade,line,dot,text,ink,pale,wine,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {field,scores,sums} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const plate=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const land=body.landing,sea='#365E4A',demo=field()
const to=(p,q,u)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)]
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const point=(i,k)=>[661+336*k,147+101*i]
const loc=(lang,a,b)=>lang==='zh'?a:lang==='en'?b:a+'   '+b
const label=(g,s,x,y,c=ink,n=25,m=500)=>text(g,s,x,y,n,c,'center','bold',m)
function launch(g,f,lang){
 // Ten intervals of the signature arc straighten into the probability ruler.
 fade(g,step(f,.493,.618)*(1-step(f,.87,.988)),()=>{
  const c=[640,293],angle=t=>Math.PI*(.23+1.54*t)
  const arc=t=>add(c,132*Math.cos(angle(t)),132*Math.sin(angle(t)))
  const pivot=t=>to(arc(t),body.wrist(0,t),step(f,.585+.038*t,.915+.032*t))
  for(let i=0;i<110;i++){
   const t=i/110
   line(g,pivot(t),pivot((i+1)/110),t<.8?gold:sea,2.1)
  }
  for(let i=0;i<=10;i++){
   const p=pivot(i/10)
   dot(g,p,i===8?10:4,paper);dot(g,p,i===8?7:2.8,i<=8?gold:sea)
  }
 })
 opening(g,f,land,()=>plate(g,0,lang),sea)
}
function closing(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(u<.005)return plate(g,original.duration-.00001,lang)
 const L=(a,b)=>loc(lang,a,b)
 const h=1+3*step(v,.045,.863)
 const k=step(u,.14,.92)
 if(u<.28){
  // During the first few frames keep the exact question in place, then
  // pull its marks into the two measured lengths.
  const fadeOut=step(u,.02,.27)
  body.ruler(g,h,1,1)
  fade(g,1-fadeOut,()=>{
   g.beginPath();g.rect(524,0,746,600);g.clip()
   body.finish(g,lang)
  })
  if(k>0)body.combine(g,h,step(k,0,.68),step(k,.27,1),{compact:1})
 }else body.closingPlate(g,h,k,0,L)
 const p=sums(scores(h)),d=p[0]-p[1]
 const gap=step(u,.81,.96)
 fade(g,gap,()=>{
  const [a,b]=[point(0,p[0]),point(1,p[1])]
  line(g,add(a,0,18),[a[0],292],sea+'66',1.8,[4,6])
  line(g,add(b,0,13),[b[0],292],wine+'66',1.8,[4,6])
  line(g,[a[0],292],[b[0],292],gold,2.6)
  for(const q of [a,b])dot(g,[q[0],292],4,gold)
  label(g,'A − B = '+(d<0?'−':'+')+Math.abs(d).toFixed(3),898,54,d>=0?sea:wine,26,473)
 })
 const transition=step(w,0,.97)
 fade(g,step(v,.1,.5)*(1-step(w,.01,.27)),()=>{
  label(g,'h = '+h.toFixed(2),886,402,gold,26,296)
  const pos=x=>670+(x-1)*144
  line(g,[670,353],[1102,353],pale,2)
  const crossing=23/13
  line(g,[pos(crossing),342],[pos(crossing),364],wine,2.3)
  label(g,'A = B',pos(crossing),323,wine,20,133)
  line(g,[670,353],[pos(h),353],gold,3)
  dot(g,[pos(h),353],8,paper);dot(g,[pos(h),353],6,gold)
 })
 const before=demo.rows[0].t[0],after=demo.rows[1].t[0]
 const pivot=mix(before,after,step(transition,.43,.95))
 fade(g,step(transition,.17,.42),()=>{
  body.ribbon(g,pivot,2,423,step(transition,.16,.4),before)
  label(g,L('總額','Budget')+'   2',885,355,ink,24,475)
 })
 fade(g,step(z,.12,.86),()=>{
  const h=step(z,.12,.89)
  line(g,[882-303*h,568],[882+303*h,568],gold,2.2)
  label(g,L('兩格示例，沒有實地驗證','Two-cell example, no field test'),884,544,pale,23,703)
 })
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 closing(g,s.t-cut,s.lang)
}
