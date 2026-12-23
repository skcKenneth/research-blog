// EP24. The pen lands between two cars. Their common headway survives
// exchanging the instantaneous speeds. The full ring then becomes H.
import {opening,mix,step,unit,fade,line,dot,glow,text,ink,gold,teal,red,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {sin,cos,PI}=Math,tau=2*PI
const blend=(p,r,u)=>p.map((v,i)=>mix(v,r[i],u))
const cross=(p,x,y)=>[p[0]+x,p[1]+y]
const arc=(p,r,u)=>cross(p,r*sin(tau*u),-r*cos(tau*u))
const span=(q,a,b,c,d)=>step(q,a,b)*(1-step(q,c,d))
const blue='#135E82',mist='#B7ABA1'
const start=body.camera(0),land=body.point(start,.5)
const tight=[640,1265,6500,tau],small=[244,292,tau*132,tau]
const H0=body.pair(0).H,H1=body.pair(.5).H
const samples=[H0,H1,body.next(H0,H1,.5)]
const det=Math.exp(-body.alphaCritical(15)*.9*.5)
const firstTerm=body.next([0,0],H1,.5)
const vector=(origin,H)=>cross(origin,39400*H[0],-39400*H[1])
function path(g,f,c,w=3,limit=1,n=96){
 if(limit<=0)return
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...f(0))
 for(let i=1;i<=n;i++)g.lineTo(...f(i*limit/n))
 g.stroke()
}
function arrow(g,p,r,col,w=4){
 const v=[r[0]-p[0],r[1]-p[1]],h=Math.hypot(...v)
 if(h<.4)return
 const [x,y]=v.map(x=>x*Math.min(.42,15/h))
 line(g,p,cross(r,-.8*x,-.8*y),col,w)
 g.beginPath();g.moveTo(...r);g.lineTo(...cross(r,-x-.44*y,-y+.44*x))
 g.lineTo(...cross(r,-x+.44*y,-y-.44*x));g.closePath();g.fillStyle=col;g.fill()
}
function label(g,lang,zh,en,x,y,col,n=29){
 if(lang!=='en')text(g,zh,x,y-(lang==='both'?15:0),n,col,'center','bold')
 if(lang!=='zh')text(g,en,x,y+(lang==='both'?15:0),n-2,col,'center','sans')
}
function question(g,t,lang){
 opening(g,t,land,()=>stock(g,0,lang),teal)
 // Twenty-four marks complete a broken arc, then each one reaches the
 // centre of its own car. The pen lands on the road between 11 and 12.
 fade(g,span(t,.298,.42,.879,.994),()=>{
   const grow=step(t,.316,.62),join=step(t,.6,.911)
   const p=[640,mix(293,start[1],step(t,.751,.929))],r=mix(159,start[2]/tau,step(t,.711,.912))
   const angle=u=>mix(.365+.77*u,.5+u,join)
   const at=u=>arc(p,r,angle(u))
   path(g,at,teal,2.1,grow,140)
   for(let j=0;j<24;j++){
     const u=(j+.5)/24,col=j===11?red:j===12?teal:ink
     const lead=step(grow,u-.08,u)
     fade(g,lead,()=>{
       const z=at(u),a=angle(u)
       line(g,cross(z,-5*sin(tau*a),5*cos(tau*a)),cross(z,5*sin(tau*a),-5*cos(tau*a)),col,1.6)
       dot(g,z,j===11||j===12?6.3:3.4,col)
     })
   }
   fade(g,step(t,.774,.909),()=>path(g,u=>body.point(start,(11.5+u)/24),gold,4.2))
 })
}
function swap(g,a,b,c,lang){
 const arrival=step(a,.08,.64),returning=step(c,.001,.399)
 const camera=blend(blend(start,tight,arrival),small,returning)
 fade(g,1-step(c,.352,.527),()=>body.photograph(g,{lang},camera,1-step(a,.018,.106)))
 const u=step(b,.086,.52)
 // Kinematic illustration only. Hold the photograph fixed. The two
 // arrows use one scale. Their difference is the instantaneous gap rate.
 fade(g,step(a,.326,.598)*(1-step(c,0,.203)),()=>{
   const a0=11.5/24,a1=12.5/24
   const measure=(u,h)=>body.point(camera,mix(a0,a1,u),h)
   path(g,u=>measure(u,92),gold,3)
   for(const x of [0,1])line(g,measure(x,81),measure(x,103),gold,3)
   text(g,'15 m',...measure(.5,139),41,gold)
   const v=[5-u,4+u],h=v[1]-v[0],show=step(a,.49,.86)
   for(let j=0;j<2;j++){
     const pos=body.at(camera,11+j),col=j?teal:red
     const p=[pos[0]-76,362],z=cross(p,34*v[j]*show,0)
     line(g,cross(pos,0,35),[pos[0],348],mist,2,[5,6])
     arrow(g,p,z,col,5)
     const k=1-step(b,.014,.086)+step(b,.52,.61)
     fade(g,k*step(a,.785,.898),()=>text(g,v[j].toFixed(0)+' m/s',pos[0],406,35,col))
   }
   fade(g,step(a,.792,.957),()=>{
     const zero=[640,505],end=cross(zero,157*h,0),col=h<0?red:teal
     line(g,[483,505],[797,505],mist,2.4)
     line(g,[640,489],[640,521],ink,3)
     // This is a magnified signed ruler in m/s.
     arrow(g,zero,end,col,5)
     for(const x of [483,797])line(g,[x,495],[x,515],mist,2.3)
     const minus=1-step(b,.01,.086),plus=step(b,.52,.616)
     fade(g,minus,()=>text(g,'dhᵢ / dt  =  4 − 5  =  −1 m/s',640,559,37,red))
     fade(g,plus,()=>text(g,'dhᵢ / dt  =  5 − 4  =  +1 m/s',640,559,37,teal))
     fade(g,step(b,.263,.523),()=>dot(g,[483,505],5.5,red))
   })
 })
}
function observed(g,lang,c,d,t){
 const resolve=step(c,.342,.54),here=step(c,.515,.898),next=step(d,.165,.66)
 const O=j=>[244+396*j,292],col=[teal,teal,gold]
 fade(g,step(c,.365,.546),()=>label(g,lang,
   '線性環路 · 反應率相同 · 第一車距模態 · 無雜訊',
   'Linear ring · equal response rates · first gap mode · noiseless',640,58,wine))
 // The second snapshot advances half a second along the actual path.
 // The third ring grows from the recurrence, not from H1 alone.
 for(let i=2;i>=0;i--){
   const u=[resolve,here,next][i]
   if(u===0)continue
   const origin=i===1?blend(O(0),O(1),u):O(i)
   const H=i===1?body.pair(.5*u).H:samples[i]
   const r=mix(132,117,resolve),z=col[i]
   const at=(j,radius)=>arc(origin,radius,(j+.5)/24-.5)
   const vals=body.mode(H)
   fade(g,i===2?step(u,.0,.34):i===1?step(u,.045,.48):resolve,()=>{
     path(g,t=>arc(origin,r,t),mist,2.1,i===2?step(u,0,.38):1)
     // Magnified deviations on the 24 sample radii. The first Fourier
     // coefficient inside uses its own fixed length scale for every ring.
     const swell=i===2?step(u,.63,.97):resolve
     const mark=j=>at(j,r+swell*7870*vals[j])
     fade(g,swell,()=>{for(let j=0;j<24;j++){
       const p=mark(j)
       line(g,at(j,r),p,vals[j]<0?blue:z,2.5)
       line(g,p,mark((j+1)%24),z+'99',1.8)
       dot(g,p,4.6,vals[j]<0?blue:z)
     }})
     const pen=vector(origin,H)
     const shadow=[pen[0],origin[1]]
     line(g,cross(origin,-87,0),cross(origin,98,0),mist,1.65)
     line(g,cross(origin,0,-87),cross(origin,0,87),mist,1.65)
     fade(g,step(c,.84,1)*swell,()=>{
       line(g,shadow,pen,blue,3,[4,4])
       line(g,cross(origin,0,pen[1]-origin[1]),pen,blue,2,[4,6])
     })
     if(i===2){
       // Draw tr(E)H1 first. The second vector subtracts det(E)H0,
       // which points along the real axis for this selected start.
       const corner=vector(origin,firstTerm)
       const subtract=firstTerm.map((v,j)=>v-det*H0[j])
       const tip=vector(origin,subtract)
       const left=blend(origin,corner,step(u,.025,.48)),tail=blend(corner,tip,step(u,.48,.742))
       fade(g,1-step(u,.8,.985),()=>{
         arrow(g,origin,left,teal,4.4)
         arrow(g,corner,tail,red,4)
         glow(g,u<.48?left:tail,gold,5)
       })
     }
     fade(g,i===2?step(u,.705,.94):1,()=>arrow(g,origin,pen,z,4.6))
     dot(g,origin,4.6,ink)
     const stamp=i===1?step(c,.898,.97):i===2?step(u,.82,.99):step(u,.64,.94)
     fade(g,stamp,()=>{
       text(g,['H₀    0 s','H₁    0.5 s','H₂    1 s'][i],origin[0],149,31,z)
       const value=(1000*samples[i][0]).toFixed(3)+' + '+(1000*samples[i][1]).toFixed(3)+' i'
       text(g,value+'  mm',origin[0],475,30,z)
     })
   })
 }
 // Both observations feed the prediction. The two weights are in the
 // recurrence below. The first observation alone cannot fix the second.
 fade(g,step(here,.755,1),()=>{
   const a=[244,442],b=[640,442]
   line(g,a,b,teal,3)
   for(const p of [a,b])line(g,p,cross(p,0,-10),teal,3)
   const h=step(d,.035,.324)
   const link=u=>[640+242*u,442-150*step(u,.185,.925)]
   path(g,link,gold,3,h)
   fade(g,step(h,.77,1),()=>arrow(g,link(.918),link(1),gold,3.5))
 })
 fade(g,step(c,.67,.923)*(1-step(d,.46,.636)),()=>{
   text(g,'H₂ = tr(E) H₁ − det(E) H₀',640,550,38,wine)
 })
 fade(g,step(d,.624,.883),()=>label(g,lang,
  '兩筆複數讀數足夠推算下一筆。真實車流仍待驗證。',
  'Two complex readings suffice here. Real traffic remains untested.',640,549,wine))
 fade(g,span(t,F+.09,F+.67,F+2.16,F+3.04),()=>{
   const f=step(t,F+.068,F+2.368)
   const path=t=>blend(O(2),vector(O(2),samples[2]),t)
   glow(g,path(f),gold,6)
 })
}
function answer(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 if(a<.006)return stock(g,original.duration-.00001,lang)
 if(c<.53)swap(g,a,b,c,lang)
 if(c>.34)observed(g,lang,c,d,t)
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return question(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 g.lineJoin='round';g.lineCap='round'
 answer(g,s.t-cut,s.lang)
}
