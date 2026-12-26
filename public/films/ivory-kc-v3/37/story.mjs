import {opening,unit,mix,step,fade,line,dot,text,ink,pale,wine,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {compare,fraction,frame,defaults} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const plate=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math,T=PI*2,sea='#00647A',land=body.landing
const model=compare(defaults)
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
function diamond(g,p,r=6){
 const a=[add(p,0,-r),add(p,r,0),add(p,0,r),add(p,-r,0),add(p,0,-r)]
 path(g,a,paper,1,[],true);path(g,a,sea,2.7)
}
function ring(g,p,u,c=gold){
 if(u<=0||u>=1)return
 fade(g,4*u*(1-u),()=>path(g,seq(57,j=>add(p,(8+24*u)*cos(j*T/56),(8+24*u)*sin(j*T/56))),c,2))
}
// The opening arc fans out into shell faces. Its companion gold point
// goes directly to the pin used to set the scale of the square root.
const radial=(p,r,h)=>add(p,r*sin(h*T),-r*cos(h*T))
function launch(g,f,lang){
 fade(g,step(f,.549,.639)*(1-step(f,.892,.996)),()=>{
  for(let i=0;i<6;i++){
   const v=step(f,.578+.018*i,.872+.018*i)
   const c=to([640,293],[280,294],v),r=i===0?203:203/Math.cbrt(2)*(6-i)/5
   const a=seq(149,k=>{
    const u=k/148,z=mix(132+5.8*sin(T*5*u),r,v)
    return radial(c,z,mix(.365+.77*u,u,v))
   })
   fade(g,i===0?.77:.61*v,()=>{
    path(g,a,i===1?wine:sea,i<2?2.8:1.9)
    dot(g,a[113],3.7,i===1?wine:sea)
   })
  }
 })
 opening(g,f,land,()=>plate(g,0,lang),sea)
}
const {run,mark,ref,t:probe,state,simple}=model
const predict=simple(probe),actual=state.released,limit=run.limit
const X=v=>592+560*v/.3125,Y=f=>468-345*f/.68
const H=t=>[X(t),Y(simple(t))],P=t=>[X(t),Y(fraction(run,t))]
const O=[280,294]
const outer=203,inner=outer/Math.cbrt(2)
function pin(g,p,c=gold,r=7){
 dot(g,p,r*2.15,c+'24');dot(g,p,r+1.7,paper);dot(g,p,r,c);dot(g,p,r*.33,paper)
}
function helper(g,on){
 if(!on)return
 const A=[X(probe),468]
 for(let i=0;i<4;i++){
  const u=unit(on*4-i)
  if(!u)continue
  const p=[X(i*mark)+4,495],q=add(p,104*u,0)
  line(g,p,q,gold,2.5)
  for(const k of [p,q])line(g,add(k,0,-6),add(k,0,6),gold,2)
 }
 line(g,A,H(probe),gold,2,[5,5])
}
function scales(g,L,u,v,w,z,hold){
 const m=step(u,.233,.975),h=step(v,.02,.729),p=step(w,.033,.829),back=step(z,.17,.82)
 const y=Y(limit),B=P(probe),D=H(probe)
 // A horizontal projection preserves the numerical graph and both readings
 // while the turning angle in the circle encodes fraction of one full turn.
 line(g,[592,123],[592,468],pale+'af',1.8)
 line(g,[592,468],[1162,468],pale+'af',1.8)
 label(g,'F',576,103,wine,27,56)
 label(g,'τ',1187,468,pale,25,54)
 for(const [x,s,c,style] of [[591,L('擴散','Diffusion'),wine,0],[858,L('平方根','Square root'),sea,1]]){
  line(g,[x,51],[x+48,51],c,3.4,style?[8,6]:[])
  if(style)diamond(g,[x+24,51],6);else dot(g,[x+24,51],6,c)
  writing(g,()=>text(g,s,x+63,51,23,c,'left','bold',236))
 }
 fade(g,.29+.71*h,()=>{
  line(g,[592,y],[1152,y],gold,2.4,[6,6])
  label(g,'½',548,y,gold,29,63)
  if(h>0&&h<1)pin(g,[mix(592,1152,h),y],gold,5.5)
 })
 const dots=seq(100,j=>mix(mark,probe,j/99))
 path(g,[...dots.map(P),...dots.reverse().map(H)],gold+'19',1,[],true)
 path(g,seq(201,j=>P(.3125*j/200)),wine,4.4)
 path(g,seq(202,j=>H(.3125*(j/201)**2)),sea,3.7,[10,7])
 line(g,[X(mark),468],land,gold,2.3,[6,6]);helper(g,m)
 for(const [s,x] of [['τ₀',X(mark)],['4τ₀',X(probe)]])label(g,s,x,536,gold,27,125)
 for(const [f,c,q,end] of [[m,sea,D,[1112,126]],[p,wine,B,[1112,324]]]){
  const Z=c===wine?P:H
  if(f>0){
   const a=Z(probe*f)
   if(f<1)pin(g,a,c,7)
   else if(c===wine){dot(g,q,10,paper);dot(g,q,8,wine)}
   else diamond(g,q,8)
   fade(g,step(f,.53,.97),()=>{
    const s=c===wine?actual:predict
    line(g,q,to(q,end,step(f,.56,.94)),c,2.5)
    label(g,(100*s).toFixed(1)+'%',end[0]+15,end[1]+(c===wine?26:-25),c,31,178)
   })
  }
 }
 pin(g,land,gold,8)
 if(z>0){
  ring(g,land,back)
  const a=H(mix(mark,probe,back))
  if(back>0&&back<1)pin(g,a,gold,6)
 }
 if(hold>0&&hold<1)ring(g,[D[0],y],hold,gold)
}
function wheel(g,L,u,v,w,z,hold){
 const effect=step(u,.233,.975),h=step(v,.01,.93),p=step(w,.033,.829)
 const R=outer-28*effect,b=R/Math.cbrt(2),t=mix(probe,1,h),a=frame(run,t)
 const tint=C=>'rgb('+[248,242,230].map((v,i)=>Math.round(mix(v,[0,100,122][i],C))).join(',')+')'
 dot(g,O,R+2,sea);dot(g,O,R,tint(a.bulk))
 for(let j=a.c.length;j>0;j--)dot(g,O,b*j/a.c.length,tint(a.c[j-1]))
 path(g,seq(193,j=>radial(O,b,j/192)),paper,5)
 path(g,seq(193,j=>radial(O,b,j/192)),wine,2.2)
 const show=step(v,.12,.71)
 fade(g,show,()=>{
  label(g,'Vᵢ = Vₒ',280,244,ink,25,207)
  label(g,'F∞ = ½',280,310,wine,39,217)
  label(g,'M + F = 1',280,368,ink,24,177)
 })
 const eq=step(v,.09,.903)
 const arcs=[[predict,218,effect,sea],[.5,203,eq,gold],[actual,188,p,wine]]
 for(const [r,z,f,c]of arcs){
  if(!f)continue
  const y=c===sea?simple(probe*f):c===wine?fraction(run,probe*f):r*f
  path(g,seq(172,k=>radial(O,z,y*k/171)),c,c===gold?3.6:5.3,c===sea?[10,6]:[])
  const point=radial(O,z,y)
  if(c===wine){dot(g,point,10,paper);dot(g,point,8,wine)}
  else if(c===sea)diamond(g,point,8)
  else pin(g,point,c,6)
 }
 if(h>0){
  const a=step(v,.4,.85)
  for(const [p,q] of [[77,173],[420,523]])line(g,[280,p],[280,mix(p,q,a)],gold,2,[4,5])
 }
 label(g,L('等體積，封閉模型','Closed, equal volumes'),280,45,wine,25,461)
 fade(g,1-step(z,.02,.35),()=>label(g,'Bi = 3     V = 1',280,559,sea,26,441))
 fade(g,step(z,.32,.69),()=>label(g,L('合成例子','Synthetic example'),280,555,pale,24,452))
 if(hold>0&&hold<1)ring(g,[280,497],hold,gold)
}
function answer(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 const L=(a,b)=>lang==='zh'?a:lang==='en'?b:a+'   '+b
 const hold=step(t,F,F+1.96)
 const r=step(u,.037,.167)
 fade(g,1-r,()=>plate(g,original.duration-.00001,lang))
 fade(g,r,()=>{wheel(g,L,u,v,w,z,hold);scales(g,L,u,v,w,z,hold)})
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 answer(g,s.t-cut,s.lang)
}
