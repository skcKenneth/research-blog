// Watch one of the two Gaussian probes. Each coloured tick below the
// trace is a stored two-second sample. No interpolated crossing times.
import {opening,mix,step,unit,fade,line,dot,glow,text,paper,ink,gold,pale,teal,red,wine} from './identity.mjs'
import * as body from './body/scene.mjs'
import {tests,limits,at} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {sin,cos,PI,max,min,floor}=Math
const tau=2*PI,ringA=[860,390],ringB=[860,230],emitter=[500,310],accent='#00647A'
const q0=tests[0],threshold=.12,rows=[0,2].map(j=>q0.methods[j].traces[0])
const yes=rows.map(row=>Array.from(row,(v,i)=>v>=threshold?2*i:-1).filter(t=>t>=0))
const [reference,reduced]=yes.map(row=>row.length*2)
const limit=limits[2],gap=reference-reduced
const windowed=(u,a,b,c,d)=>step(u,a,b)*(1-step(u,c,d))
const to=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)]
function path(g,pts,c,w=3,dash=[]){
 if(pts.length<2)return
 g.beginPath();g.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
 g.setLineDash(dash);g.strokeStyle=c;g.lineWidth=w;g.stroke();g.setLineDash([])
}
function circle(g,p,r,h,c,w=3){
 const points=[]
 for(let j=0;j<=96;j++){
   const a=tau*h*j/96
   points.push([p[0]+r*cos(a),p[1]+r*sin(a)])
 }
 path(g,points,c,w)
 return points.at(-1)
}
function pair(g,lang,zh,en,x,y,w,c,n=27){
 if(lang!=='en')text(g,zh,x,y-(lang==='both'?16:0),n,c,'center','bold',w)
 if(lang!=='zh')text(g,en,x,y+(lang==='both'?16:0),n-2,c,'center','sans',w)
}
function brace(g,a,b,y,c,w=3){
 line(g,[a,y],[b,y],c,w)
 for(const x of [a,b])line(g,[x,y-9],[x,y+9],c,w)
}
function question(g,t,lang){
 opening(g,t,ringA,()=>stock(g,0,lang),accent)
 // A single pen stroke unwinds into two matched one-sigma circles
 // equidistant from the actual holdout source.
 const h=step(t,.525,.925)
 for(let j=0;j<2;j++){
   const end=j?ringB:ringA
   const u=step(t,.28,.58),p=to([640,293],end,h)
   const r=mix(168,45,h)
   fade(g,windowed(t,.239,.4,.894,.993),()=>{
     const ps=[]
     for(let i=0;i<=90;i++){
       const v=u*i/90,a=(j?-1:1)*(1+h)*PI*v
       ps.push([p[0]+r*cos(a),p[1]+r*sin(a)])
     }
     path(g,ps,j?accent:wine,3.1)
     glow(g,ps.at(-1),gold,4.5)
   })
   fade(g,windowed(t,.751,.892,.926,.994),()=>{
     const k=step(t,.721,.956)
     line(g,emitter,to(emitter,p,k),ink+'8A',2,[6,8])
     dot(g,to(emitter,p,k),5,wine)
   })
 }
}
const X=t=>176+(t-400)*1.38,Y=v=>308-711*v
const sample=(i,t)=>[X(t),Y(at(rows[i],t))]
const stop=[176,308],sx=237,px=t=>sx+2*t
function trace(g,i,t,c){
 const pts=[]
 for(let k=400;k<t;k+=2)pts.push(sample(i,k))
 pts.push(sample(i,t))
 path(g,pts,c,5,i?[12,7]:[])
 if(t<1080)glow(g,pts.at(-1),c,6.4)
}
function collect(g,i,t,c,lang){
 const ys=390+79*i
 const times=yes[i]
 const n=times.filter(s=>s<=t).length
 const margin=46
 const settled=times.filter(s=>s<=t-margin).length
 line(g,[sx,ys],[px(reference),ys],pale+'48',2.5)
 for(let j=0;j<n;j++){
   const stamp=times[j],p=sample(i,stamp)
   const h=step(t,stamp,stamp+margin)
   const x=px(2*j+1)
   const pos=to(p,[x,ys],h)
   if(h<1){
     const aft=to(p,[x,ys],max(0,h-.09))
     line(g,aft,pos,c+'90',1.8)
     dot(g,pos,3.3,c)
   }else line(g,[x,ys-10],[x,ys+10],c,2.35)
 }
 if(settled>0)line(g,[sx,ys],[px(settled*2),ys],c,5.6)
 if(i)text(g,'POD-DEIM',131,ys,29,c,'center','sans',158)
 else pair(g,lang,'參考','Reference',132,ys,159,c,25)
 text(g,(2*settled)+' s',1146,ys,36,c)
}
function gaps(g,c,d,t,lang){
 const a=px(reduced),b=px(reference),z=b-2*limit
 const u=step(c,.587,.836),v=step(c,.791,.975)
 fade(g,u,()=>{
   brace(g,a,mix(a,b,u),ys,wine)
   const result=[a+u*(b-a),ys]
   if(u<1)glow(g,result,wine,5)
   text(g,gap+' s',(a+b)/2,571,32,wine)
 })
 fade(g,v,()=>{
   line(g,[b,402],[b,ys],ink+'90',2.4,[6,6])
   line(g,[a,478],[a,ys],wine,2.4,[5,6])
   const edge=mix(b,z,v)
   line(g,[edge,469],[b,469],gold,7.3)
   line(g,[edge,449],[edge,489],gold,3)
   line(g,[edge,449],[edge-76,437],gold,2)
   text(g,limit+' s',edge-119,437,29,gold)
 })
 const extra=step(d,.03,.271)
 fade(g,extra,()=>{
   const r=mix(a,z,extra)
   for(let i=0;i<5;i++){
     const h=mix(a,r,(i+.5)/5)
     line(g,[h-3,476],[h+3,462],wine,3.3)
   }
   if(extra<1)glow(g,[r,469],wine,5)
   text(g,gap+' s > '+limit+' s',253,546,44,wine)
 })
 // Move the highlight over the actual first and last sets of missed
 // samples. Their total is the duration difference, not a new time series.
 const left=step(d,.135,.469),right=step(d,.418,.776)
 for(const [i,[l,r]] of [[yes[0][0],yes[1][0]],[yes[1].at(-1)+2,yes[0].at(-1)+2]].entries()){
   const k=i?right:left,h=Y(threshold),x=X(l),y=X(r)
   if(k===0)continue
   for(let j=l;j<r;j+=2){
     if(j>=mix(l,r,k))break
     const p=sample(0,j)
     line(g,p,[p[0],h],gold+'80',2)
   }
   line(g,[x,h],[mix(x,y,k),h],gold,7)
   fade(g,k,()=>{
     const pos=[i?1057:216,133]
     line(g,[.5*(x+y),h],pos,gold,1.9,[5,6])
     text(g,(r-l)+' s',pos[0],95,30,gold)
   })
 }
 fade(g,step(d,.452,.802),()=>{
   pair(g,lang,'先驗證未用於調校的新對照','First test a fresh, untuned control',652,546,486,ink,26)
 })
 const h=step(t,F+.082,F+2.54)
 fade(g,windowed(t,F+.05,F+.69,F+2.25,F+2.93),()=>glow(g,[mix(a,z,h),469],wine,6))
}
const ys=522
function answer(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 if(a<=.0001)return stock(g,original.duration-.00001,lang)
 const field=1-step(a,.71,.988),hold=step(a,.239,.603)
 fade(g,field,()=>{
   body.nominal(g,lang,660+124*step(a,0,.783),-1)
   fade(g,step(a,.081,.295),()=>text(g,'0.04 m/s',1131,301,32,ink))
   fade(g,hold,()=>{
     circle(g,ringA,52,1,wine,4.4)
     const p=circle(g,ringA,56,step(a,.247,.685),paper,3.2)
     glow(g,p,gold,7)
   })
 })
 const h=step(a,.714,.998)
 fade(g,step(a,.663,.814)*(1-step(b,.018,.21)),()=>{
   const p=to(ringA,sample(0,400),h)
   p[1]-=101*sin(PI*h)
   circle(g,p,mix(46,13,h),1,wine,4)
   glow(g,p,gold,7.7)
 })
 fade(g,step(a,.836,.996),()=>{
   const pen=400+680*step(b,.024,.936),pen2=400+680*step(c,.011,.643)
   line(g,stop,[X(1080),stop[1]],pale+'AD',2.6)
   line(g,stop,[176,54],pale+'8C',2.4)
   line(g,[176,Y(threshold)],[X(1080),Y(threshold)],gold,2.2,[6,6])
   text(g,'0.12',113,Y(threshold),33,gold)
   text(g,'A',125,63,41,wine)
   for(const s of [400,740,1080])text(g,s+(s===1080?' s':''),X(s),336,26,pale)
   trace(g,0,pen,accent)
   collect(g,0,pen,accent,lang)
   fade(g,windowed(b,.336,.447,.706,.813),()=>{
     text(g,'+2 s',1083,106,40,accent)
   })
   fade(g,step(c,0,.166),()=>{
     trace(g,1,pen2,wine)
     collect(g,1,pen2,wine,lang)
   })
   gaps(g,c,d,t,lang)
 })
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return question(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 g.lineJoin='round';g.lineCap='round'
 answer(g,s.t-cut,s.lang)
}
