// A divided arc opens out from KC into the pendulum. Its bob continues
// through both readings of the ruler and becomes the body in a drag test.
import {opening,mix,step,unit,fade,line,dot,glow,text,ink,teal,wine,gold,paper,pale} from './identity.mjs'
import * as body from './body/scene.mjs'
import {study} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const violet='#514287',pi=Math.PI
const {sin,cos,log10,sqrt}=Math
const row=study[1].x[5],[length,gravity]=row,period=2*pi*sqrt(length/gravity)
const predictions=body.predict(1,5,[1,.01,.001])
const arc=(origin,r,a)=>[origin[0]+r*sin(a),origin[1]+r*cos(a)]
const land=arc([640,97],395,.59)
const shift=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const wave=t=>cos(2*pi*t/period)
const choose=(l,z,e)=>l==='zh'?z:l==='en'?e:z+'  '+e
function path(g,f,c,w=2,n=100){
 g.beginPath()
 g.moveTo(...f(0))
 for(let i=1;i<=n;i++)g.lineTo(...f(i/n))
 g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function prologue(g,f,lang){
 g.lineCap=g.lineJoin='round'
 const z=step(f,.595,.876),radius=mix(162,395,z)
 const O=[640,mix(293,97,z)]
 const angle=mix(pi,.59,z)
 // Twenty equal angular intervals become the scale on the body arc.
 fade(g,step(f,.06,.2)*(1-step(f,.855,.985)),()=>{
   const pos=(t,r=radius)=>arc(O,r,angle*t)
   const left=step(f,.065,.537)
   // The uppermost tick splits in two as the circle opens. The bob
   // follows its left end, then sweeps across to the rightmost tick.
   const theta=angle*(2*(f<.537?left:step(f,.672,.89))-1)
   path(g,t=>pos(-1+2*t*left),violet+'B8',2.4,148)
   for(let i=-10;i<=10;i++){
     fade(g,step(left,(i+10)/21,(i+11)/21),()=>{
       line(g,pos(i/10,radius-4),pos(i/10,radius+(i%5===0?18:9)),i%5?violet:gold,2.2)
     })
   }
   fade(g,step(f,.685,.813),()=>{
     for(let j=1;j<=3;j++)path(g,t=>pos(2*t-1,radius*j/4),pale+'4f',1.4)
     for(let i=-2;i<=2;i++)line(g,O,pos(i*.5),gold+'6B',1.5,[4,8])
     line(g,O,arc(O,radius,theta),ink,3.4)
     dot(g,O,8,ink)
   })
   const p=arc(O,radius,theta)
   glow(g,p,wine,mix(5,16,z))
 })
 // Keep the cord behind the shrinking initials.
 fade(g,step(f,.664,.72)*(1-step(f,.825,.895)),()=>{
   const center=shift([640,293],land,step(f,.62,.965))
   dot(g,center,149*(1-.935*step(f,.62,.92)),paper)
 })
 opening(g,f,land,()=>paint(g,0,lang),violet)
}
// The strip below the apparatus always spans one physical second. Relabel
// the same endpoints while sampling the bob's recent angular displacement.
function scale(g,t,v){
 const inCm=step(v,.035,.48),inMs=step(v,.36,.87)
 const Y=89+340*inCm
 fade(g,step(v,.035,.15)*(1-step(v,.49,.69)),()=>{
   glow(g,[55.4,Y],violet,5.7)
   line(g,[69,Y],[111,Y],violet+'A2',2.3)
 })
 line(g,[55.4,430],[55.4,475],violet+'97',1.9,[4,6])
 line(g,[55.4,475],[110,475],violet+'97',1.9)
 fade(g,1-step(inCm,.15,.52),()=>text(g,length.toFixed(4)+' m',128,478,32,violet,'left'))
 fade(g,step(inCm,.52,.88),()=>text(g,(100*length).toFixed(2)+' cm',128,478,32,violet,'left'))
 const P=u=>[77+426*u,528-22*wave(t-1+u)]
 line(g,[77,528],[503,528],pale+'6D',1.3,[4,7])
 path(g,P,gold,3.4)
 for(let i=0;i<=10;i++){
   const u=i/10,k=step(inMs,u*.65,.31+u*.65)
   line(g,[P(u)[0],555],[P(u)[0],555-(i%10===0?13:7)*k],gold,2.3)
   fade(g,k,()=>dot(g,P(u),3.4,gold))
 }
 glow(g,P(1),gold,5.2)
 line(g,[77,555],[503,555],gold,2.2)
 for(const p of [77,503])line(g,[p,542],[p,560],gold,2.3)
 fade(g,1-step(inMs,.17,.52),()=>text(g,'1 s',290,583,30,gold))
 fade(g,step(inMs,.52,.89),()=>text(g,'1000 ms',290,583,30,gold))
}
// The two pendulum estimates are compared only after conversion to
// seconds, on the same horizontal logarithmic scale as in the first cue.
function read(g,lang,u,v,w,z,t){
 const enter=step(u,.21,.57),zoom=step(w,.15,.75)
 fade(g,(1-step(z,.18,.36))*enter,()=>{
   scale(g,t,v)
   body.predictions(g,{lang},zoom,step(w,.54,.75)*(1-step(w,.76,.98)))
   const begin=641+170*log10(predictions[0].baseline),end=begin+170*log10(predictions[0].scale)*zoom
   fade(g,step(zoom,.035,.34),()=>{
     line(g,[begin,264],[begin,314],wine+'AA',2,[3,6])
     line(g,[end,264],[end,314],wine+'AA',2,[3,6])
     line(g,[begin,306],[end,306],gold,3.1)
     for(const x of [begin,end])line(g,[x,296],[x,316],gold,2.9)
     fade(g,step(w,.75,.815),()=>{
       text(g,'× '+predictions[0].scale.toFixed(0),end+37,308,33,gold,'left')
       const x=641+170*log10(predictions[1].baseline)
       g.fillStyle=paper;g.fillRect(x+34,334,69,40)
       text(g,'× 1',x+44,354,33,teal,'left')
     })
   })
 })
}
function flow(g,z,t,ball,lang){
 // This is an alternative discriminating measurement in the force example.
 // The trajectories indicate changing speed, not measured fluid velocities.
 const move=step(z,.29,.53),up=step(z,.51,.92)
 const P=shift(ball,[309,307],move)
 const speed=1+up,r=mix(22,66,move)
 const heading=choose(lang,'阻力','Drag')
 const begin=D+.51*(F-D),span=.41*(F-D)
 const u=unit((t-begin)/span)
 // Integral of 1 + smootherstep, for continuous motion at the chosen speed.
 const offset=(t-D)+span*(u**6-3*u**5+2.5*u**4)+Math.max(0,t-begin-span)
 fade(g,step(z,.33,.56),()=>{
   const end=146+162*speed
   text(g,heading,(146+end)/2,77,32,wine,'center','bold')
   line(g,[146,119],[end,119],gold,4)
   for(const k of [-1,1])line(g,[end-15,119+k*9],[end,119],gold,4)
   for(let j=-6.5;j<=6.5;j++){
     const col=j<0?teal:violet
     const f=p=>[65+488*p,307+21*j+Math.sign(j)*(77-11*Math.abs(j))*Math.exp(-20*(p-.5)**2)]
     path(g,f,col+'65',2.3)
     for(let i=0;i<4;i++){
       const s=(i*.25+offset*.205)%1
       fade(g,unit(11*Math.min(s,1-s)),()=>dot(g,f(s),3.9,col))
     }
   }
   text(g,speed.toFixed(2).replace(/\.00$/,'')+' v₀',309,515,38,gold)
   body.drag(g,{lang},up,step(z,.43,.77))
   fade(g,step(z,.65,.91),()=>{
     // Three equal force intervals separate the predictions at twice v₀.
     const x=1157
     line(g,[x,429],[x,429-103*(speed**2-1)],gold,2.9)
     for(let j=1;j<=4;j++)if(j<=speed**2+1e-8){
       line(g,[x-7,532-103*j],[x+7,532-103*j],gold,2.9)
     }
   })
 })
 fade(g,step(z,.194,.33),()=>{
   for(const k of [1.53,1.32,1.15])dot(g,P,r*k,wine+'0D')
   dot(g,P,r+2,paper);dot(g,P,r,wine)
   dot(g,[P[0]-r*.255,P[1]-r*.307],r*.246,paper+'A6')
 })
}
function ending(g,t,lang){
 const t0=original.duration-.00001
 if(t<.00001)return paint(g,t0,lang)
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 // The last swing eases to rest as the comparison changes subject.
 const h=unit((z-.27)/.08)
 const time=t0+Math.min(t,D+.27*(F-D))+.08*(F-D)*(h-h**3+.5*h**4)
 g.lineCap=g.lineJoin='round'
 const old=1-step(u,0,.3)
 const opacity=1-step(z,.21,.35)
 const ball=arc([301,89],340,.59*wave(time))
 fade(g,opacity,()=>{
   body.swing(g,time,301,89,340,1)
 })
 fade(g,old,()=>body.drag(g,{lang},old,old))
 read(g,lang,u,v,w,z,time)
 if(z>.19)flow(g,z,t,ball,lang)
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
