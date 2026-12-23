// A road of fixed arclength unfolds into the first physical scene. The
// answer is a second reading of its detector and a separate t=6 cell mean.
import {opening,mix,step,unit,fade,line,dot,glow,text,ink,teal,wine,gold,paper,pale,red} from './identity.mjs'
import * as body from './body/scene.mjs'
import {solve,reference,shock,parcel,sample} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {cos,sin,PI}=Math
const coarse=solve(),fine=solve(0,100),arrival=coarse.base.arrival
const L=104,U=1184,Y=rho=>484-264*rho
const choose=(l,z,e)=>l==='zh'?z:l==='en'?e:z+'  '+e
function stroke(g,points,col,width,dash=[]){
  g.save();g.lineWidth=width;g.strokeStyle=col;g.setLineDash(dash)
  g.beginPath();g.moveTo(...points[0])
  for(let j=1;j<points.length;j++)g.lineTo(...points[j])
  g.stroke();g.restore()
}
function prologue(g,f,lang){
  g.lineJoin=g.lineCap='round'
  const unwrap=step(f,.63,.905),h=1-unwrap,d=step(f,.05,.49),t=.75*step(f,.081,.91)
  // Fixed length. Curvature tends continuously to zero, preserving the
  // relative separation of parcels as the front moves against their flow.
  const at=(x,r=0)=>{
    const s=(x-1)*540,theta=h*s/193
    return [644+s*(theta?sin(theta)/theta:1)+r*sin(theta),
            276-182*h+(h?193/h*(1-cos(theta)):0)-r*cos(theta)]
  }
  fade(g,d*(1-step(f,.84,.979)),()=>{
    const start=1-d,stop=1+d
    for(const r of [-1,1]){
      const edge=Array.from({length:145},(_,i)=>at(mix(start,stop,i/144),r*mix(11,23,unwrap)))
      stroke(g,edge,pale+'65',1.85)
    }
    for(let j=-22;j<=41;j++){
      const tag=(j+.5)*.024,x=parcel(tag,t)
      if(x<start||x>stop)continue
      const c=x<shock(t)?teal:wine
      line(g,at(Math.max(start,parcel(tag,Math.max(0,t-.1)))),at(x),c+'33',5.5)
      dot(g,at(x),mix(4.4,5.13,unwrap),c)
    }
    line(g,at(shock(t),-26),at(shock(t),26),red,3.4)
    dot(g,at(shock(t),-26),5.7,red)
    fade(g,step(f,.57,.76),()=>line(g,at(.8,-17),at(.8,27),gold,2.3,[5,5]))
  })
  opening(g,f,body.landing,()=>paint(g,0,lang),teal)
}
function bracket(g,a,b,y,c){
  line(g,[a,y],[b,y],c,3.6)
  for(const x of [a,b])line(g,[x,y-9],[x,y+9],c,3.3)
}
function mixedCell(g,z,lang){
  const level=step(z,.31,.61),use=step(z,.61,.86)
  const mid=shock(6),i=17,avg=reference(i,50,6)
  const x=v=>mix(86,411,(v-i*coarse.dx)/coarse.dx)
  const left=x(.68),right=x(.72),h=x(mid),b=484
  const mean=coarse.history.at(-1)[i]
  for(const [a,end,v,c] of [[left,h,.1,teal],[h,right,.95,wine]]){
    const y=Y(mix(v,avg,level))
    g.fillStyle=c+'2B';g.fillRect(a,y,end-a,b-y)
    line(g,[a,y],[end,y],c,5)
  }
  line(g,[left,b],[right,b],pale)
  for(const [xx,k] of [[left,'0.68'],[h,'0.70'],[right,'0.72']]){
    line(g,[xx,220],[xx,b],xx===h?red:pale,1.8,xx===h?[6,6]:[])
    text(g,k,xx,511,25,xx===h?red:pale)
  }
  fade(g,1-.82*level,()=>stroke(g,[[left,Y(.1)],[h,Y(.1)],[h,Y(.95)],[right,Y(.95)]],wine,3.6,[7,5]))
  text(g,'t = 6',h+39,176,33,ink,'left')
  fade(g,use,()=>{
    glow(g,[h,Y(mean)],teal)
    text(g,avg.toFixed(3),h-19,Y(mean)-35,33,teal,'right')
    text(g,'L¹ ≈ '+coarse.norm.toExponential(2).split('e')[0]+' × 10⁻¹¹',h,560,34,wine)
  })
}
function answer(g,lang,open,v,w,z){
  const squeeze=step(z,.018,.39)
  const l=mix(mix(725,L,step(open,.125,1)),549,squeeze)
  const X=t=>mix(l,U,(t-2.8)/2.4)
  const t=mix(mix(3.45,4,step(v,.013,.455)),arrival,step(w,.06,.727))
  const rho=sample(coarse,t).reading,x=X(t),y=Y(rho),xt=X(4),xc=X(arrival)
  const exact=step(v,.41,.58),light=step(w,.67,.804)
  const endTime=mix(t,6,step(z,.06,.385))
  const r=mix(579,U,open),x0=mix(.695,.66,squeeze),x1=1.6-x0
  const {z:flag,front}=body.road(g,{lang},endTime,{l:L,r,x0,x1,d:coarse,grid:50})
  fade(g,1-step(z,.286,.455),()=>text(g,'t = '+endTime.toFixed(2),L,57,34,ink,'left'))
  text(g,'Godunov   ·   N = 50',U,57,27,teal,'right','bold')
  // The field label yields to a scale-linked projection from the detector.
  fade(g,open*(1-squeeze),()=>{
    line(g,[flag,141],[x,y],teal+'86',2.4,[6,6])
    text(g,'x = 0.80',flag+33,54,28,gold,'left')
  })
  fade(g,step(z,.29,.45),()=>{
    line(g,[front,143],[248.5,204],wine+'85',2.4,[6,6])
    mixedCell(g,z,lang)
  })
  line(g,[l,220],[l,484],pale)
  line(g,[l,484],[U,484],pale)
  text(g,'ρ',l-20,197,28,ink,'right')
  text(g,'t',U+22,487,28,ink)
  line(g,[l,Y(.8)],[U,Y(.8)],gold,2.7,[10,6])
  text(g,'0.80',l-12,Y(.8),26,gold,'right')
  for(const j of [3,4,5])text(g,String(j),X(j),509,26,pale)
  stroke(g,[[l,Y(.1)],[xt,Y(.1)],[xt,Y(.95)],[U,Y(.95)]],red,4.5,[10,6])
  const points=[[l,Y(sample(coarse,2.8).reading)]],before=[]
  for(const [j,a] of coarse.times.entries()){
    if(a<=2.8||a>5.2)continue
    const p=[X(a),Y(coarse.signal[j])]
    if(a<=t)before.push(p)
    points.push(p)
  }
  points.push([U,Y(sample(coarse,5.2).reading)])
  stroke(g,points,teal+'71',4)
  stroke(g,[points[0],...before,[x,y]],teal,5.5)
  line(g,[x,y],[x,484],teal+'8A',2.3,[5,5])
  fade(g,exact,()=>{
    glow(g,[xt,Y(.8)],red,7.5)
    text(g,'t* = 4',xt-14,181,32,wine,'right')
  })
  fade(g,exact*(1-squeeze),()=>{
    text(g,'ρ ≈ '+rho.toFixed(3),x+29,y+48,33,teal,'left')
  })
  glow(g,[x,y],t>=arrival?gold:teal,8.2)
  if(w>.035){
    const reveal=step(w,.035,.167),delta=t-4
    fade(g,reveal,()=>{
      g.fillStyle=gold+'13';g.fillRect(xt,Y(.8),x-xt,484-Y(.8))
      bracket(g,xt,x,533,gold)
      text(g,'Δt = +'+delta.toFixed(6),(xt+x)/2,571,37,gold)
    })
  }
  fade(g,light,()=>{
    line(g,[xc,Y(.8)],[xc,484],gold,2.5,[6,5])
    text(g,'t ≈ '+arrival.toFixed(4),xc,181,32,gold)
    glow(g,[xc,Y(.8)],gold,8.2)
  })
  fade(g,step(z,.59,.86),()=>{
    text(g,choose(lang,'單一模擬波','One simulated wave'),L,53,27,pale,'left','bold',445)
  })
}
function ending(g,t,lang){
  if(t<.00001)return paint(g,original.duration-.00001,lang)
  g.lineJoin=g.lineCap='round'
  const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
  const open=step(u,.53,.995)
  if(u<=.53){
    const n=u<.43?fine:coarse
    body.linked(g,{lang},n,mix(4.51,3.45,step(u,.015,.49)),.8,{done:true,old:n===coarse?fine:null,mark:1-step(u,.1,.34)})
    return
  }
  if(open<.34)fade(g,1-step(open,0,.34),()=>{
    body.linked(g,{lang},coarse,3.45,.8,{probeOnly:true})
  })
  answer(g,lang,open,v,w,z)
}
export function draw(g,s){
  if(s.params)return paint(g,0,s.lang,s.params)
  if(s.t<intro)return prologue(g,s.t/intro,s.lang)
  if(s.t<cut)return paint(g,s.t-intro,s.lang)
  ending(g,s.t-cut,s.lang)
}
