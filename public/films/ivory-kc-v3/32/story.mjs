// Same pin, same coordinates, two independently solved load phases. Only the
// forcing wave and the lengths on the rulers move between the two settings.
import {opening,unit,mix,step,fade,line,dot,text,ink,pale,wine,gold,paper,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {all,score,load,targets} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const plate=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {X,landing:land}=body,{sin,cos,PI}=Math,iris='#514287'
const before=all[24],after=all[26],report=score(after.extrema),peak=r=>r.peak.toFixed(3)
const n=before.marks.length-1
const point=(r,x)=>[X(x),217-1606*r.marks[Math.round(n*x)]]
const seq=(k,f)=>Array.from({length:k},(_,i)=>f(i))
const add=(p,x,y)=>[p[0]+x,p[1]+y],to=(p,q,f)=>[mix(p[0],q[0],f),mix(p[1],q[1],f)]
const label=(g,str,x,y,c=ink,size=25,width=360)=>text(g,str,x,y,size,c,'center','bold',width)
function path(g,p,c,w=2,dashes=[],fill=false){
 if(p.length<2)return
 g.save();g.lineCap='round';g.lineJoin='round'
 g.beginPath();g.moveTo(...p[0])
 for(let j=1;j<p.length;j++)g.lineTo(...p[j])
 if(fill){g.closePath();g.fillStyle=c;g.fill()}
 else {g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dashes);g.stroke()}
 g.restore()
}
function spot(g,p,c,r=7){
 dot(g,p,r+1.8,paper);dot(g,p,r,c);dot(g,p,r*.33,paper)
}
function pin(g,p,r=9){
 path(g,[add(p,-r,0),add(p,0,-1.25*r),add(p,r,0),add(p,0,1.25*r)],gold,1,[],true)
 dot(g,p,2.35,paper)
}
function pulse(g,p,c,u){
 if(u<=0||u>=1)return
 fade(g,4*u*(1-u),()=>path(g,seq(49,i=>add(p,(10+19*u)*cos(PI*i/24),(10+19*u)*sin(PI*i/24))),c,2.2))
}
function left(g,x,y,d,c){
 if(d<1)return
 line(g,[x,y],[x-d,y],c,3)
 const a=Math.min(11,d*.6)
 path(g,[[x-d+a,y-.55*a],[x-d,y],[x-d+a,y+.55*a]],c,3)
}
function launch(g,f,lang){
 // The turquoise outer arc opens into a ribbon at the exact sampled height
 // of the opening profile. Its quarter station meets the original gold pin.
 fade(g,step(f,.553,.64)*(1-step(f,.861,.98)),()=>{
  const s=step(f,.58,.891)
  const trace=(x,k)=>{
   const q=.5+(k-.5)*x,a=PI*(.23+1.54*q),r=132+5.8*sin(10*PI*q)
   const src=[640+r*cos(a),293+r*sin(a)]
   const dest=[X(x)+8*k,land[1]-3100*before.marks[Math.round(x*n)]-13*k]
   return to(src,dest,s)
  }
  const top=seq(n+1,i=>trace(i/n,1)),base=seq(n+1,i=>trace(i/n,0))
  path(g,top,teal+'8c',1.6);path(g,base,wine,3)
  fade(g,step(s,.56,.94),()=>{
   path(g,[...base,...top.slice().reverse()],teal+'1B',1,[],true)
   for(let i=0;i<=n;i+=6)line(g,base[i],top[i],teal+'96',1.4)
  })
  const p=base[n/4]
  spot(g,p,gold,6.8)
  line(g,p,to(p,land,step(f,.855,.94)),gold,2.15,[6,6])
 })
 opening(g,f,land,()=>plate(g,0,lang),teal)
}
function strip(g,L,u,v,t){
 const shape=step(u,.133,.546),ctx=step(u,.1,.26)
 const wave=after.marks.map((h,i)=>[X(i/n),217-1606*h])
 const edge=wave.map(p=>add(p,8,-13)),foot=wave.map(p=>add(p,0,6))
 line(g,[102,217],[1178,217],pale+'87',1.5,[6,7])
 fade(g,1-.56*step(u,.148,.279)*(1-step(u,.478,.714)),()=>{
  path(g,[...wave,...edge.slice().reverse()],wine+'1C',1,[],true)
  path(g,[...wave,...foot.slice().reverse()],wine+'64',1,[],true)
  path(g,edge,wine+'8e',2);path(g,foot,wine+'a5',1.6)
  for(let i=0;i<=n;i+=7)line(g,wave[i],edge[i],wine+'53',1.2)
  path(g,wave,wine,3.65)
 })
 for(const a of [102,1178]){
  path(g,[[a,217],[a-13,241],[a+13,241],[a,217]],ink,2.4)
  line(g,[a-23,241],[a+23,241],ink,2.2)
  for(let j=0;j<5;j++)line(g,[a-12+j*8,242],[a-19+j*8,249],ink+'91',1.6)
  dot(g,[a,217],7,ink);dot(g,[a,217],4.8,paper)
 }
 fade(g,ctx,()=>{
  for(const [j,c] of [iris,wine].entries()){
   const x=185+827*j
   line(g,[x-93,61],[x-33,61],c,3.5,j?[]:[8,6])
   text(g,j?'φ = π/2':'φ = 0',x+36,61,30,c)
  }
  label(g,'η = 0.18    ·    '+L('22 模態','22 modes'),640,61,pale,24,523)
 })
 const k=Math.floor(n*shape)
 path(g,seq(k+1,i=>point(before,i/n)),iris,2.8,[8,6])
 if(shape>0&&shape<1)spot(g,point(before,k/n),iris,6)
 for(let i=0;i<2;i++){
  const a=before.extrema[i],b=after.extrema[i],p=point(before,a),q=point(after,b)
  const old=[X(a),217],now=[X(b),217]
  const show=i?step(v,0,.376):step(u,.585,.906)
  const found=step(shape,a-.05,a+.123)
  fade(g,found,()=>{
   line(g,p,old,i?iris:gold,2,[5,5])
   spot(g,p,iris)
   if(i)spot(g,old,iris,4.6)
   else {
    pin(g,old,10)
    pulse(g,old,gold,step(u,.36,.674))
    pulse(g,old,gold,step(t,F+.04,F+1.25))
    text(g,'¼',X(a)+20,253,28,gold)
   }
  })
  line(g,now,q,wine,1.8,[4,4]);spot(g,q,wine)
  const dy=i?-28:29
  left(g,old[0],217+dy,(old[0]-now[0])*show,gold)
  pulse(g,q,wine,i?step(v,.089,.53):step(u,.674,.995))
  fade(g,show,()=>{
   const vals=[a,b].map(x=>Math.round(n*x)+'/'+n)
   text(g,vals[0],old[0]-92,316,27,iris)
   text(g,'→',old[0],316,29,gold)
   text(g,vals[1],old[0]+92,316,27,wine)
  })
 }
}
function compression(g,L,u){
 const s=step(u,.157,.68),a=step(u,.319,.749)
 const y=(x,p)=>440-283*(load(x,after.h,p)/48-1)
 const at=(x,p)=>[X(x),y(x,p)]
 line(g,[102,440],[1178,440],pale+'87',1.6,[5,7])
 path(g,seq(241,j=>at(j/240,0)),iris,2.7,[8,6])
 const top=seq(241,j=>at(j/240,after.f*a))
 fade(g,step(u,.149,.285),()=>{
   path(g,[...top,[1178,440],[102,440]],teal+'10',1,[],true)
   path(g,top,teal,3.65)
   const p=at(.5-a/8,after.f*a)
   line(g,p,add(p,0,51),teal,2.2,[4,4])
   spot(g,p,teal)
   left(g,X(.5),359,1076*a/8,gold)
   fade(g,step(a,.42,1),()=>text(g,'λ / 4',X(.5)+50,359,26,gold))
 })
 fade(g,s,()=>{
  label(g,L('壓縮波','Compression')+'     N(x) / 48',640,550,teal,26,700)
  for(const x of [.25,.75])pulse(g,at(x,.5*PI*a),teal,step(u,.6,.97))
 })
}
// Both values are taken at the maximum of the sampled absolute second
// derivative. In the shifted solution this is not the trough coordinate.
function bending(g,v){
 const Y=k=>541-81*k
 const k=step(v,.071,.214)
 fade(g,k,()=>{
  line(g,[102,541],[1178,541],pale+'76',1.6)
  text(g,'|y″|',133,376,30,ink)
 })
 for(const [j,r] of [before,after].entries()){
  const q=j?step(v,.29,.843):step(v,.049,.489)
  const col=j?wine:iris
  const pt=i=>[X(i/n),Y(r.curvature[i])]
  const h=Math.floor(n*q)
  path(g,seq(h+1,pt),col,j?3.6:2.8,j?[]:[8,6])
  if(q>0&&q<1)spot(g,pt(h),col,6)
  const p=[X(r.at),Y(r.peak)]
  fade(g,step(q,r.at-.026,r.at+.122),()=>{
   line(g,p,[p[0],541],col+'97',1.8,[5,6])
   spot(g,p,col)
   pulse(g,p,col,j?step(v,.621,.961):step(v,.201,.636))
   text(g,peak(r),p[0],p[1]-31,29,col)
  })
 }
}
// Each ruler is exactly a quarter strip wide. The two extremes and all four
// targets are integer multiples of 1/600, so no rounding enters the sum.
const denom=2*n,parts=report.distances.map(x=>Math.round(denom*x))
function pair(g,i,w,z,t){
 const x0=X(targets[2*i]),x1=X(targets[2*i+1]),m=(x0+x1)*.5
 const b=after.extrema[i],delta=m-X(b)
 const r=step(w,.074+i*.081,.279+i*.081)
 const move=step(w,.264+.251*i,.643+.251*i)
 const x=m-delta*move,y=417
 fade(g,r,()=>{
  const p=point(after,b)
  fade(g,step(move,.63,1),()=>{
   line(g,p,[p[0],288],wine+'73',1.7,[4,5])
   line(g,[p[0],337],[p[0],y],wine+'73',1.7,[4,5])
  })
  line(g,[m,348],[m,434],iris+'a6',2,[5,5])
  if(move>0)left(g,m,376,m-x,gold)
  const shiftX=[x0,x1]
  for(const j of [0,1]){
   const idx=2*i+j,xp=shiftX[j],c=j?teal:wine
   line(g,[xp,233],[xp,290],gold+'65',1.55,[4,6])
   line(g,[xp,337],[xp,y],gold+'65',1.55,[4,6])
   line(g,[xp,y],[mix(xp,x,r),y],c,8)
   pin(g,[xp,y],10)
   const h=[xp+(j?35:-35),380]
   text(g,['⅛','⅜','⅝','⅞'][idx],h[0],h[1],31,gold)
   const pulseStart=.315+.134*idx
   pulse(g,[xp,y],gold,step(z,pulseStart,pulseStart+.232))
   const show=step(move,.65,1)
   const mid=.5*(xp+x)
   fade(g,1-step(move,0,.3),()=>text(g,'⅛',mid,y+40,30,c))
   fade(g,show,()=>text(g,parts[idx]+'/'+denom,mid,y+40,25,c))
   const u=step(t,F+1.14+.64*i,F+1.79+.65*i)
   if(u>0&&u<1)spot(g,[mix(xp,x,u),y],gold,5.5)
  }
  spot(g,[x,y],ink)
  fade(g,step(w,.778+.04*i,.993+.005*i),()=>{
   path(g,[[x0,475],[x0,487],[m-23,487]],gold,2.15)
   path(g,[[x1,475],[x1,487],[m+23,487]],gold,2.15)
   text(g,'¼',m,487,28,gold)
  })
 })
}
function sum(g,w,z,t){
 fade(g,step(w,.126,.37),()=>{
  text(g,'max |y″|',207,548,29,pale)
  text(g,peak(before),333,548,31,iris)
  text(g,'→',408,548,29,gold)
  text(g,peak(after),483,548,31,wine)
 })
 const arrive=step(z,0,.289)
 for(let i=0;i<2;i++){
  const x=X(.25+.5*i),end=822+69*i
  if(arrive>0&&arrive<1){
   const travel=q=>[mix(x,end,q),507+41*q-9*sin(PI*q)]
   path(g,seq(13,j=>travel(Math.max(0,arrive-.011*(12-j)))),gold+'87',2.8)
   spot(g,travel(arrive),gold,6.1)
  }
 }
 fade(g,step(z,.274,.392),()=>{
  text(g,'d  =',736,548,31,ink)
  text(g,'( ¼ + ¼ ) / 4',877,548,31,gold)
  text(g,'=  ⅛',1043,548,33,teal)
  const s=step(z,.32,.825)
  line(g,[1010,570],[1010+69*s,570],teal,2.35)
  pulse(g,[1065,548],teal,step(t,F+2.25,F+3.84))
 })
}
function answer(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 const L=(a,b)=>lang==='zh'?a:lang==='en'?b:a+'   '+b
 const change=step(u,.011,.134)
 if(change<1)fade(g,1-change,()=>plate(g,original.duration-.00001,lang))
 if(!change)return
 fade(g,change,()=>{
  strip(g,L,u,v,t)
  fade(g,step(u,.092,.176)*(1-step(v,.02,.168)),()=>compression(g,L,u))
  fade(g,1-step(w,.01,.126),()=>bending(g,v))
  if(w>0){
   pair(g,0,w,z,t);pair(g,1,w,z,t);sum(g,w,z,t)
  }
 })
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 answer(g,s.t-cut,s.lang)
}
