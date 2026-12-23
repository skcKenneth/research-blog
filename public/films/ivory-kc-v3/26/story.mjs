// One marked group. Two turns either way. The eight positions stay
// attached to the dial while the same response law supplies both traces.
import {opening,unit,mix,step,fade,line,dot,glow,text,ink,pale,wine,gold,teal,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {simulate,reel,gaps} from './body/data-model.mjs'
import {study} from './body/data-study.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const plate=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math
const pigment=[ink,wine,teal,'#514287',gold]
const place=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f)]
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const label=(g,t,x,y,size,c=ink,w=446)=>text(g,String(t),x,y,size,c,'center','bold',w)
const first={x:640,y:307,r:217},last={x:303,y:307,r:196}
const at=(dial,k,r=0)=>body.rail({...dial,r:dial.r+r},k)
const land=at(first,0)
const runs=reel.slice(0,2).map((word,i)=>({
  word,gap:gaps(word,1),factor:study.rates[i],x:simulate(i,1,4,1,160).x.slice(0,161),
  hue:i?teal:wine,center:i?949:331
}))
function stroke(g,curve,to,col,w=2.5,n=128){
 if(to<=0)return
 g.beginPath();g.lineCap='round';g.lineJoin='round';g.lineWidth=w;g.strokeStyle=col
 g.moveTo(...curve(0))
 for(let i=1;i<=n;i++)g.lineTo(...curve(to*i/n))
 g.stroke()
}
function pulse(g,p,r,h,col){
 if(h<=0||h>=1)return
 fade(g,4*h*(1-h),()=>stroke(g,t=>add(p,(r+17*h)*cos(t*2*PI),(r+17*h)*sin(t*2*PI)),1,col,2,64))
}
function tip(g,curve,u,col,r=6){
 if(u<=0||u>=1)return
 for(let j=12;j>0;j--)line(g,curve(unit(u-.007*j)),curve(unit(u-.007*(j-1))),col+'98',5*(13-j)/12)
 glow(g,curve(u),col,r)
}
function openingDial(g,f,lang){
 // The eight ticks come off the KC outer arc in the order of the first two rotations.
 const u=step(f,.55,.913)
 fade(g,step(f,.54,.69)*(1-step(f,.88,.974)),()=>{
  const rail=a=>{
   const h=.03+.94*a,angle=PI*(.23+1.54*h),r=132+5.8*sin(10*PI*h)
   return place([640+r*cos(angle),293+r*sin(angle)],at(first,8*a),u)
  }
  stroke(g,rail,1,teal+'73',2)
  for(let i=0;i<8;i++){
   const p=rail(i/8),id=reel[0][i]
   dot(g,p,id===1?9:5,pigment[id])
   if(id===1)pulse(g,p,7,step(f,.67+i*.013,.88+i*.012),gold)
  }
 })
 opening(g,f,land,()=>plate(g,0,lang),teal)
}
function bead(g,p,id){
 const c=pigment[id]
 dot(g,p,20,paper)
 if(id===1)dot(g,p,26,c+'1B')
 dot(g,p,18.5,c)
 dot(g,p,16,paper)
 label(g,id,...p,22,c,27)
}
const midpoint=220,radius=149
function dialPosition(i,u){
 const center=runs[i].center
 const m=step(u,.12,.69)
 return i?{x:center,y:midpoint,r:radius}:{x:mix(last.x,center,m),y:mix(last.y,midpoint,m),r:mix(last.r,radius,m)}
}
function dial(g,i,u,progress,echo){
 const {word,gap,hue}=runs[i],c=dialPosition(i,u)
 const z=i?step(u,.34,.884):1
 const loop=t=>at(c,t*8)
 stroke(g,loop,z,pale+'BA',2.3)
 if(i)tip(g,loop,z,gold)
 const arc=(a,b)=>k=>at(c,mix(a,b,k),31)
 const split=gap[0]
 for(let j=0;j<2;j++){
  const t=step(progress,.018+.414*j,.41+.414*j)
  const track=arc(j?split:0,j?8:split)
  stroke(g,track,t,j?gold:hue,4.5)
  tip(g,track,t,gold,5.7)
  fade(g,step(t,.45,.85),()=>label(g,gap[j],...at(c,j?(split+8)/2:split/2,65),34,j?gold:hue,61))
 }
 const transfer=step(u,.26,.668)
 for(const [k,id]of word.entries()){
  let p=at(c,k)
  if(!i){
   // Keep each group and occurrence number tied to the corresponding
   // bead at the cut while changing to rotation.
   const rep=word.slice(0,k).filter(o=>o===id).length
   const from=runs[1].word.flatMap((a,j)=>a===id?[j]:[])[rep]
   p=at(c,mix(from,k,transfer),Math.sign(k-from)*46*sin(PI*transfer))
  }
  fade(g,i?step(z*8,k-.05,k+.63):step(u,.12,.19),()=>bead(g,p,id))
  if(id===1){
   pulse(g,p,22,step(u,k?.764:.658,k?.997:.892),gold)
   pulse(g,p,22,step(echo,k?.46:0,k?1:.54),hue)
  }
 }
}
const endSlot=48
function trace(g,i,c,u,v){
 const {x,hue}=runs[i],m=step(u,.114,.684)
 // Recover the last plot on its original scale. Enlarge the same first
 // 48 slots on BOTH dials, with a common 50% baseline and vertical gain.
 const n=160-112*step(u,.103,.48)
 const left=mix(674,c.x-106,m),right=mix(1193,c.x+106,m),y=mix(308,c.y,m)
 const gain=mix(149/.2,1870,step(u,.46,.72))
 const mark=(k,z)=>[mix(left,right,k/n),y-gain*(z-.5)]
 const P=k=>mark(k,x[k])
 const active=v*endSlot
 const path=(count,col,width)=>{
  const k=Math.floor(count)
  g.beginPath();g.strokeStyle=col;g.lineWidth=width;g.lineJoin='round';g.lineCap='round'
  g.moveTo(...P(0))
  for(let j=1;j<=k;j++)g.lineTo(...P(j))
  if(count>k)g.lineTo(...place(P(k),P(k+1),count-k))
  g.stroke()
 }
 line(g,[left,y],[right,y],gold+'91',1.8,[4,4])
 fade(g,1-.82*step(u,.65,.964),()=>path(n,hue,2.35))
 fade(g,step(u,.68,.96),()=>{
  label(g,'50%',c.x,c.y-98,21,gold,110)
  label(g,'0 ≤ k ≤ 48',c.x,c.y+98,21,pale,149)
  for(let k=0;k<=Math.floor(active);k++){
   const p=P(k)
   line(g,[p[0],y],p,hue+'39',2)
  }
  path(active,hue,2.8)
  const p=P(Math.floor(active))
  if(i){g.fillStyle=teal;g.fillRect(p[0]-4.7,p[1]-4.7,9.4,9.4)}
  else dot(g,p,5,hue)
 })
}
function ending(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 const L=(a,b)=>lang==='zh'?a:lang==='en'?b:a+'  '+b
 const first=step(u,.025,.139)
 if(first<1)fade(g,1-first,()=>plate(g,original.duration-.00001,lang))
 if(first===0)return
 fade(g,first,()=>{
  const travel=t=>add(place(at(last,0),at({x:949,y:midpoint,r:radius},0),t),0,-37*sin(PI*t))
  tip(g,travel,step(u,.119,.373),gold)
  for(let i=0;i<2;i++)trace(g,i,dialPosition(i,u),u,step(i?w:v,.118,.89))
  for(let i=0;i<2;i++){
   const p=i?w:v,echo=step(t,F+.1+1.45*i,F+1.6+1.45*i)
   dial(g,i,u,p,echo)
   const {factor,center,hue}=runs[i]
   fade(g,step(p,.66,.954),()=>{
    const value='γ ≈ '+factor.toFixed(5)+(i?' < 1':' > 1')
    text(g,value,center,430,31,hue,'center','math',379)
    line(g,[center-111,459],[center-111+222*step(p,.716,.993),459],hue,2.6)
   })
  }
  fade(g,step(v,.21,.52),()=>text(g,'β = 4',640,430,28,ink))
  fade(g,step(z,.05,.43),()=>{
   label(g,L('四個等大組別','Four equal groups'),201,520,23,ink,302)
   label(g,L('延遲一格','One slot of delay'),201,559,22,pale,306)
  })
  const a=step(z,.139,.819)
  fade(g,step(z,.081,.256),()=>{
   line(g,[436,522],[844,522],gold+'55',2)
   line(g,[436,522],[436+408*a,522],gold,4)
   for(let j=0;j<3;j++){
    const x=436+204*j
    fade(g,j===0?1:step(a,j*.5-.13,j*.5),()=>{
     dot(g,[x,522],6,gold)
     text(g,['3.75','4','4.25'][j],x,558,25,ink)
    })
   }
   if(a<1)glow(g,[436+a*408,522],gold,5)
   text(g,'β',640,488,27,gold)
  })
  fade(g,step(z,.52,.912),()=>{
   label(g,L('局部穩定','Local stability'),1069,501,23,pale,327)
   text(g,'W* = 5',1069,548,39,teal)
   line(g,[1005,574],[1005+128*step(z,.66,1),574],gold,2.6)
  })
 })
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return openingDial(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
