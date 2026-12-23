// One curve, how many answers? The two opening fits stay fixed. As dot
// thirteen moves, *all* 900 losses and the cutoff are recalculated.
import {opening,step,mix,line,dot,glow,fade,text,paper,ink,gold,teal,wine} from './identity.mjs'
import * as scene from './body/scene.mjs'
import {fit,narrow,response,extremes,shake} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=scene.lab
const [intro,cut,[A,B,C,D,F]]=sections
const body=(g,t,lang,p=null)=>scene.draw(g,stateAt(original,t,lang,p,lab))
const first=fit(narrow),near=fit({...narrow,extra:.1}),far=fit({...narrow,extra:2})
const proposal=state=>state.rows[state.rows.length-1]
const purple='#514287',rose='#A12B4B',axis='#786C67',muted='#63585B',sun='#F9D268'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const lerp=([x,y],[u,v],s)=>[mix(x,u,s),mix(y,v,s)]
const add=([x,y],u,v)=>[x+u,y+v]
const win=(t,a,b,c,d)=>step(t,a,b)*(1-step(t,c,d))
const mark=([s,y])=>[113+1039*s/.14,505-406*y/.42]
const landing=mark(first.rows[0])
const low=response(2,first.a),high=response(2,first.b)
function path(g,p,col,k=0,dash=[]){
 if(p.length<2)return
 g.beginPath();g.moveTo(...p[0])
 for(let j=1;j<p.length;j++)g.lineTo(...p[j])
 if(k){g.strokeStyle=col;g.lineWidth=k;g.setLineDash(dash);g.stroke();g.setLineDash([])}
 else{g.closePath();g.fillStyle=col;g.fill()}
}
function math(g,val,x,y,k=35,col=ink,align='center'){
 g.font='400 '+k+'px "Cambria Math","Microsoft JhengHei","Segoe UI Symbol",serif'
 g.textBaseline='middle';g.textAlign=align;g.fillStyle=col;g.fillText(String(val),x,y)
}
function circle(g,[x,y],r,col,k=0){
 g.beginPath();g.ellipse(x,y,r,r,0,0,Math.PI*2)
 if(k){g.strokeStyle=col;g.lineWidth=k;g.stroke()}
 else{g.fillStyle=col;g.fill()}
}
function tip(g,v,col){
 circle(g,v,17.15,col+'24');circle(g,v,9,paper);circle(g,v,7,col)
}
function prologue(g,u,lang){
 opening(g,u,landing,()=>body(g,0,lang),purple)
 // Register one sample in both coordinates. No fitted curve precedes it.
 const s=step(u,.785,.943)
 fade(g,win(u,.78,.87,.936,1),()=>{
   const [x,y]=landing
   for(const p of [[113,y],[x,505]]){
     line(g,p,lerp(p,landing,s),gold,2.7,[4,6]);circle(g,p,4.2,gold)
   }
   circle(g,landing,40-27*s,gold,2.65)
 })
}
function view(t){
 const lens=win(t,B-.39,B+1.59,B+2.55,B+4.93)
 const short=step(t,B+2.68,B+5.59)
 const upper=mix(1.65-1.23*lens*lens,1.26,step(t,D-.99,D+1.23))
 const max=2.1-1.96*lens,right=1125-430*short
 const X=x=>mix(113,right,x/max),Y=y=>mix(505,99,y/upper)
 const P=([x,y])=>[X(x),Y(y)]
 const Q=(x,params)=>P([x,response(x,params)])
 return {lens,max,right,upper,X,Y,P,Q}
}
const fmt=v=>String(+v.toFixed(3))
function axes(g,p,t){
 const {max,upper,right,X,Y}=p
 path(g,[[113,92],[113,505],[right+6,505]],axis,2.3)
 math(g,'S',right+30,505,30);math(g,'y',113,65,30)
 const ticks=1-win(t,B-.68,B-.385,B+1.58,B+1.97)-win(t,B+2.33,B+2.55,B+4.94,B+5.19)
 for(const i of [0,.5,1]){
   const x=X(max*i),y=Y(upper*i)
   line(g,[x,505],[x,511],axis,2)
   fade(g,!i?1:ticks,()=>math(g,fmt(max*i),x,531,23,muted))
   if(!i)continue
   line(g,[107,y],[113,y],axis,2)
   fade(g,ticks,()=>math(g,fmt(upper*i),101,y,23,muted,'right'))
 }
 const a=X(.02),b=X(.12)
 g.fillStyle='#A12B4B12';g.fillRect(a,99,b-a,406)
 for(const x of [a,b])line(g,[x,99],[x,505],'#7A1E3A70',1.5,[7,7])
}
function observations(g,p){
 for(const row of first.rows){
   const x=p.P(row)
   circle(g,x,8.7,paper);circle(g,x,6.9,ink)
 }
}
function chartClip(g,{right},draw){
 g.save();g.beginPath();g.rect(112,99,right-111,407);g.clip();draw();g.restore()
}
function recollect(g,p,t){
 const {X,Q,max,Y}=p
 const retire=1-step(t,B+1.95,B+3.09)
 const u=1-step(t,B-.92,B-.40)
 fade(g,retire,()=>{
   chartClip(g,p,()=>{
     for(const [m,col,dash] of [[first.a,purple,[]],[first.b,rose,[12,8]]]){
       path(g,seq(116,j=>Q(max*(j/115),m)),col,5,dash)
     }
   })
 })
 fade(g,u,()=>{
   const x=X(2),a=Q(2,first.a),b=Q(2,first.b)
   const edge=seq(93,i=>Q(2*i/92,first.a)),returning=seq(93,i=>Q(2*(1-i/92),first.b))
   path(g,[...edge,...returning],'#A12B4B24')
   line(g,[x,99],[x,505],gold,2,[7,7]);line(g,a,b,gold,6)
   tip(g,a,purple);tip(g,b,rose)
   math(g,low.toFixed(3),x-26,Math.min(a[1]+41,485),31,purple,'right')
   math(g,high.toFixed(3),x-26,Math.max(b[1]-40,107),31,rose,'right')
   const y=Y((low+high)/2)
   fade(g,1-step(t,A+.32,A+1.39),()=>math(g,'?',x+57,y,62,wine))
   const scan=step(t,A+.08,A+2.84)
   fade(g,win(t,A+.06,A+.73,A+2.68,A+3.06),()=>{
     for(const [m,col] of [[first.a,purple],[first.b,rose]]){
       const lead=seq(24,j=>Q(2*scan*(1-.006*(23-j)),m))
       path(g,lead,col,6);glow(g,lead.at(-1),col,7.5)
     }
   })
   const z=step(t,A+2.53,B-1.56)
   fade(g,step(t,A+2.39,A+3.06),()=>{
     const pin=lerp(a,b,z)
     for(const q of [a,pin])line(g,add(q,11,0),add(q,43,0),gold,3)
     line(g,add(a,34,0),add(pin,34,0),gold,3)
     glow(g,add(pin,34,0),gold,6.5)
     fade(g,step(z,.72,1),()=>math(g,'Δy ≈ '+(high-low).toFixed(3),x-160,y,42,wine))
   })
 })
}
function lastDot(t){
 const take=step(t,C+1.17,C+4.61)
 const x=mix(.1,2,take)
 if(!take)return near
 if(take===1)return far
 return fit({...narrow,extra:x})
}
function sample(g,p,t,state){
 const [s,y]=proposal(state),v=p.P([s,y]),h=step(t,B+.31,B+1.71)
 const enter=step(t,B+.21,B+.81)
 const abandon=1-step(t,B-.82,B-.40)
 const xLabel=mix(650,390,step(t,B+2.95,B+5.61))
 fade(g,abandon,()=>math(g,'S = 2.00',650,573,33,gold))
 fade(g,enter,()=>{
   const q=add(v,0,-142*(1-h))
   line(g,q,[q[0],505],gold,2.2,[5,6])
   fade(g,1-step(t,B+1.53,B+2.68),()=>{
     const w=step(t,B+.66,B+1.72)
     circle(g,v,33-17*w,gold,2.5)
   })
   const pulse=win(t,C-.05,C+.68,C+4.07,C+4.88)
   // A constant additive displacement from the synthetic truth. At no
   // stage is the earlier choice retained as a fourteenth observation.
   fade(g,pulse,()=>{
     const span=seq(83,j=>.1+(s-.1)*j/82)
     const v1=span.map(x=>p.Q(x)),v2=span.map(x=>p.P([x,response(x)+narrow.noise*shake(narrow.samples)]))
     path(g,[...v1,...v2.slice().reverse()],'#CD962873')
     path(g,v1,teal,2.5,[5,7]);path(g,v2,gold,2.2)
   })
   circle(g,q,16,paper);circle(g,q,13.4,gold);circle(g,q,7.6,sun)
   const compare=step(t,D+.18,D+1.92)
   math(g,'S₁₃',xLabel-62-64*compare,573,33,gold)
   fade(g,1-step(compare,0,.38),()=>math(g,'=',xLabel-12,573,33,gold))
   fade(g,step(compare,.61,.99),()=>math(g,'0.10 →',xLabel-20,573,33,gold))
   math(g,s.toFixed(2),xLabel+45+51*compare,573,33,gold)
 })
}

// Every strand goes from one response curve to its own grid coordinate.
// The full search runs before this camera crops to the final twenty fits.
const knot=(m,z)=>[960+(m.c-mix(14.5,14,z))*mix(13.3,45,z),306+(m.r-mix(19,19.5,z))*mix(18.2,47,z)]
const cell=(m,k)=>k===0?.55+1.25*m.c/29:.05+.95*(29-m.r)/29
const key=m=>30*m.r+m.c
function mesh(g,z,alpha){
 fade(g,alpha,()=>{
   const X=c=>knot({r:0,c},z)[0],Y=r=>knot({c:0,r},z)[1]
   const xs=[0,29],rs=[10,27],lo=[11,17],hi=[17,22]
   for(let r=0;r<30;r++)for(let c=0;c<30;c++){
     const p=knot({r,c},z)
     if(p[0]<747||p[0]>1167||p[1]<116||p[1]>484)continue
     const pad=Math.min(p[0]-747,1167-p[0],p[1]-116,484-p[1])
     fade(g,.65*step(pad,0,16),()=>circle(g,p,1.6+z,'#AF9F92'))
   }
   for(const [cs,rows,visible] of [[xs,rs,1-step(z,0,.038)],[lo,hi,step(z,.81,.99)]]){
     fade(g,visible,()=>{
       for(const c of cs){
         line(g,[X(c),507],[X(c),515],axis,2)
         math(g,fmt(cell({c},0)),X(c),540,24,muted)
       }
       for(const r of rows){
         line(g,[1181,Y(r)],[1189,Y(r)],axis,2)
         math(g,cell({r},1).toFixed(2),1193,Y(r),22,muted,'left')
       }
     })
   }
   path(g,[[743,507],[1181,507],[1181,118]],axis,2.2)
   math(g,'K',1181,85,31);math(g,'V',1211,507,31)
 })
}
const params=new Map()
function template(m){
 const i=key(m)
 if(!params.has(i)){
   const y=response(2,m),u=(y-low)/(high-low),color=[0,1,2].map(k=>Math.round(mix([81,66,135][k],[161,43,75][k],u)))
   params.set(i,{color:'#'+color.map(c=>Math.max(0,Math.min(255,c)).toString(16).padStart(2,'0')).join(''),
      values:seq(95,j=>[2*j/94,response(2*j/94,m)])})
 }
 return params.get(i)
}
function bridge(v,w,r){
 const a=add(v,(w[0]-v[0])*.54,0),b=add(w,-(w[0]-v[0])*.39,0)
 const point=u=>{
   const c=lerp(a,b,u)
   return lerp(lerp(lerp(v,a,u),c,u),lerp(c,lerp(b,w,u),u),u)
 }
 return seq(32,j=>point(j*r/31))
}
function procession(g,p,t,state){
 const appear=step(t,B+1.94,B+4.7)
 if(appear<=0)return
 const zoom=step(t,C+4.74,D+1.93)
 const chart=step(t,B+5.32,C-.44)
 const emit=step(t,B+5.14,C-.15)
 const reveal=step(t,D+.12,D+2.27)
 const [least,most]=extremes(state.near,2)
 mesh(g,zoom,chart)
 // A faint window at S = 2 spans the predictions made by this selection.
 const bounds=[p.Q(2,least),p.Q(2,most)]
 const count=state.near.length
 chartClip(g,p,()=>{
   fade(g,appear*(.104+.15*zoom),()=>{
     for(const m of state.near){
       const {color,values}=template(m)
       path(g,values.map(p.P),color,2.5)
     }
   })
   fade(g,step(t,B+3.18,B+4.88),()=>{
     for(const m of [least,most]){
       const {color,values}=template(m)
       path(g,values.map(p.P),color,3)
     }
   })
 })
 fade(g,emit,()=>{
   path(g,bounds,gold,4.6)
   for(const x of bounds)circle(g,x,4.2,gold)
 })
 if(chart>0){
   for(const m of state.near){
     const r=step(emit,m.r/60,.49+m.r/60)
     if(r<=0)continue
     const v=p.Q(2,m),q=knot(m,zoom),{color}=template(m)
     const link=bridge(v,q,r)
     fade(g,.137+.24*zoom,()=>path(g,link,color,1.35+.54*zoom))
     fade(g,1-step(r,.76,1),()=>circle(g,link.at(-1),3.4,color))
   }
 }
 const trace=step(t,D+.83,F+.77)
 const selected=[least,most]
 for(const [i,m] of selected.entries()){
   const v=step(trace,i*.38,.60+i*.38)
   if(v<=0)continue
   const {values}=template(m),color=i?rose:purple
   const where=knot(m,zoom),arc=bridge(p.Q(2,m),where,1)
   const span=[...values.map(p.P),...arc.slice(1)],k=Math.floor((span.length-1)*v)
   fade(g,.87,()=>path(g,span.slice(0,k+1),color,3.55))
   fade(g,step(v,.66,.89),()=>{
     const [x,y]=p.Q(2,m)
     math(g,response(2,m).toFixed(3),x-15,y+(i?-42:47),33,color,'right')
   })
   fade(g,win(v,0,.025,.88,1),()=>glow(g,span[k],color,6))
 }
 const contrast=step(t,D+1.62,F+.75)
 for(const m of state.near){
   const r=step(emit,m.r/60,.49+m.r/60),position=knot(m,zoom)
   const {color}=template(m),highlight=selected.includes(m)?contrast:0
   const size=(4.86+6.45*zoom)*step(r,.8,1)
   if(size<.01)continue
   circle(g,position,size+1.92,paper);circle(g,position,size,color)
   fade(g,highlight,()=>{
     const accent=m===most?rose:purple
     circle(g,position,size,accent);circle(g,position,size+4,gold,2.9)
   })
 }
 fade(g,step(t,B+4.71,B+5.72),()=>{
   const x=884+52*reveal
   math(g,String(count),x,70,52,wine)
   text(g,'組   pairs',x+61,71,26,muted,'left','bold')
   fade(g,reveal,()=>math(g,near.near.length+' →',x-106,70,39,muted))
 })
}
function ending(g,t){
 const p=view(t),state=t<C?near:lastDot(t)
 g.save();g.lineCap='round';g.lineJoin='round'
 axes(g,p,t)
 observations(g,p)
 if(t<B+3.1)recollect(g,p,t)
 procession(g,p,t,state)
 sample(g,p,t,state)
 g.restore()
}
export function draw(g,s){
 if(s.params)return body(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return body(g,s.t-intro,s.lang)
 ending(g,s.t-cut)
}
