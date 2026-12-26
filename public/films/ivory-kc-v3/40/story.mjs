// The gold nib divides into a solid stroke and a dashed stroke. Two
// calipers from that same pair unfold into their own units in the answer.
import {opening,step,mix,unit,fade,line,dot,glow,text,wine,gold,ink,paper,teal} from './identity.mjs'
import * as body from './body/scene.mjs'
import {curves,coord,measure} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const ocean='#00647A',ash='#65545A',pale='#CABAA6'
const {PI,sin,cos,max,min}=Math
const mixP=(a,b,u)=>a.map((x,j)=>mix(x,b[j],u))
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const lim=(q,a,b,c,d)=>step(q,a,b)*(1-step(q,c,d))
const ring=(g,p,r,c,w=2.4)=>{
 g.beginPath();g.arc(...p,r,0,2*PI);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
const say=(g,s,x,y,c=ink,r=30,w=480)=>text(g,s,x,y,r,c,'center','bold',w)
const bi=(g,lang,z,e,x,y,c=ink,r=27,w=395)=>{
 if(lang!=='en')say(g,z,x,y-(lang==='both'?16:0),c,r,w)
 if(lang!=='zh')say(g,e,x,y+(lang==='both'?16:0),c,r-1,w)
}
function pen(g,u,lang){
 opening(g,u,body.landing,()=>stock(g,0,lang),ocean)
 const head=t=>{
   const a=step(t,.62,.965)
   return [mix(669,body.landing[0],a),mix(358,body.landing[1],a)-125*sin(a*PI)]
 }
 fade(g,lim(u,.647,.729,.858,.977),()=>{
  const tail=step(u,.719,.965),tip=step(u,.64,.938)
  const track=(v,sign)=>{
   const p=head(.62+.345*v)
   return add(p,0,sign*48*sin(v*PI)**2)
  }
  const n=100
  for(let k=0;k<n;k++){
    const v=mix(tail,tip,k/n),w=mix(tail,tip,(k+1)/n)
    for(let j=0;j<2;j++){
     if(j&&k%6>2)continue
     const sign=j?-1:1
     line(g,track(v,sign),track(w,sign),j?ocean:wine,3.7)
    }
    if(k%5===0)line(g,track(v,-1),track(v,1),gold+'49',1.4)
  }
  for(let j=0;j<2;j++)glow(g,track(tip,j?-1:1),j?ocean:wine,4.8)
 })
}
const m=measure(1,.5)
const point=(t,p)=>[135+591*t/1.47,488-364*p]
const vertical=curves[1].map(c=>point(m.peak.time,coord(c,m.peak.time)))
const horizontal=[m.reduced,m.full].map(t=>point(t,m.h))
const height=m.peak.gap*100,time=m.shift*100
const gx=n=>850+n*307/(8.3*1.17)
const limit=gx(5),score=[height,time]
const threshold=(g,y,u)=>{
 const x=limit
 line(g,[850,y],[1157,y],pale,2.8)
 line(g,[x,y-18],[x,y+17],gold,3)
 dot(g,[x,y-18],4.7,gold)
 fade(g,1-u,()=>ring(g,[x,y],23,gold,2))
}
function answer(g,t,lang){
 if(t<1e-6)return stock(g,original.duration,lang)
 const a=step(t,A,B),b=step(t,B,C),c=step(t,C,D),d=step(t,D,F)
 body.readers(g,lang,{show:0,shrink:1-step(a,0,.26)+lim(b,.04,.21,.41,.73),lit:lim(a,0,.13,.26,.76)})
 for(let i=0;i<2;i++){
  const v=i?b:a,my=214+240*i,swatch=i?ocean:wine
  const delta=step(v,.04,.6),span=step(v,.17,.8),scale=step(v,.08,.67),x=gx(score[i])
  threshold(g,my,delta)
  fade(g,1-step(v,.018,.23),()=>{
   say(g,i?'5%':'5 pp',limit,my-58,gold,30)
   say(g,'?',limit,my+51,swatch,34)
  })
  const ends=i?horizontal:vertical,off=-(i?52:105)*sin(span*PI)
  // The end caps stay on the moving segment. The two units normalize differently.
  const p=add(mixP(ends[0],[850,my],span),0,off),r=add(mixP(ends[1],[x,my],span),0,off)
  fade(g,step(v,.04,.22),()=>{
   const z=Math.atan2(r[1]-p[1],r[0]-p[0]),dx=8*sin(z),dy=-8*cos(z)
   line(g,p,r,swatch,mix(4.5,10,span))
   for(const e of [p,r])line(g,add(e,dx,dy),add(e,-dx,-dy),swatch,2.1)
   glow(g,r,swatch,5.5)
  })
  fade(g,step(v,.5,.75),()=>{
   if(i)bi(g,lang,'半高時間誤差','Half-time error',1004,my-85,swatch)
   else bi(g,lang,'最大高度差','Maximum gap',1004,my-85,swatch)
   const textValue=i?'6.7%':'3.4 pp'
   fade(g,1-step(c,.06,.28),()=>say(g,'≈ '+textValue,1004,my+51,swatch,30))
   fade(g,step(c,.27,.55),()=>say(g,textValue+(i?' > 5%':' < 5 pp'),1004,my+51,i?wine:teal,30))
  })
  const n=step(c,.02+i*.3,.55+i*.3)
  fade(g,n,()=>{
   const k=mix(x,limit,n)
   line(g,[x,my-20],[k,my-20],i?wine:teal,3.1)
   line(g,[x,my-26],[x,my-14],i?wine:teal,2.9)
   line(g,[k,my-26],[k,my-14],i?wine:teal,2.9)
  })
  // Both allowances are fixed at five. Light dotted brackets locate the comparison.
  fade(g,lim(d,.02,.2,.64,.92),()=>{
   const radius=13+12*sin(PI*d)
   ring(g,[limit,my],radius,gold,2)
  })
 }
 fade(g,step(d,.21,.81),()=>bi(g,lang,'僅限此合成示例','For this synthetic pair',995,557,ash,24,391))
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return pen(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 g.lineJoin='round';g.lineCap='round'
 answer(g,s.t-cut,s.lang)
}
