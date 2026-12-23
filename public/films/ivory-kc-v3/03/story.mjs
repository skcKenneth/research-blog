// One observed bridge, no inferred flow. All masks and witnesses belong to
// the body's first 13 by 13 teaching example, never to either aerial survey.
import {opening,step,mix,line,fade,dot,glow,text,wine,paper,gold} from './identity.mjs'
import * as scene from './body/scene.mjs'
import {before,masks,gap,spare} from './body/data-story.mjs'
import {loops,cell,snap,V,range} from './body/data-motion.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true, lab=scene.lab
const [inTime,outTime,[A,B,C,D,F]]=sections
const stock=(g,t,lang,p=null)=>scene.draw(g,stateAt(original,t,lang,p,lab))
const ice='#E1ECEB',rim='#93BABD',water='#2079A2',blue='#155C8A',deep='#103E65',sun='#FFDE78',snow='#FFFCF2'
const [apart,together]=masks,source=cell(spare),target=cell(gap)
const n=before.n,common=snap(before),moved=snap(together),path=together.lr
const win=(t,a,b,c,d)=>step(t,a,b)*(1-step(t,c,d))
const add=([x,y],u,v)=>[x+u,y+v]
const block=(x,y,w=1,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
function shape(g,pts,col,width=0,close=true,dash=[]){
 if(pts.length<2)return
 g.beginPath();g.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
 if(close)g.closePath()
 if(width){
   g.strokeStyle=col;g.lineWidth=width;g.setLineDash(dash);g.stroke();g.setLineDash([])
 }else{g.fillStyle=col;g.fill()}
}
function partial(pts,u){
 const v=(pts.length-1)*Math.max(0,Math.min(1,u)),i=Math.floor(v)
 return i<pts.length-1?[...pts.slice(0,i+1),V(pts[i],pts[i+1],v-i)]:pts
}

// The nib touches the centre of the projected missing cell of the actual
// first aerial view. Its four neighbours register briefly on the same mesh.
const aerial=([x,y])=>[640+1010*(x-n/2)/n,320+454*(y-n/2)/n]
const land=aerial(target)
function prologue(g,f,lang){
 opening(g,f,land,()=>stock(g,0,lang),blue)
 const a=win(f,.79,.885,.948,1)
 fade(g,a,()=>{
   const r=step(f,.79,.944)
   for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const [i,j]=add(target,x,y)
     const pts=block(i-.5,j-.5).map(aerial)
     fade(g,.66*(1-r),()=>shape(g,pts,blue,1.8))
   }
   const corners=block(6,6).map(aerial).map(q=>V(land,q,1.62-.62*r))
   for(let j=0;j<4;j++){
     const p=corners[j],a=V(p,corners[(j+1)%4],.43),b=V(p,corners[(j+3)%4],.43)
     shape(g,[a,p,b],gold,3.3,false)
   }
 })
}

// Retain the final inspection mark until the camera has picked the tile up.
function callout(g,p,u){
 if(u>=1)return
 const z=add(p,21,-21),j=[720.45,213],k=[851,213]
 const q=partial([z,j,k],1-u)
 shape(g,q,wine,2.5,false)
 dot(g,z,7,snow);dot(g,z,4,wine)
 g.textAlign='center';g.textBaseline='middle'
 g.font='400 44px "Cambria Math","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
 g.fillStyle=wine;g.fillText('1 px = ? m',1016,213)
 g.fillStyle=blue;g.fillText('s ≥ τ',961,355)
 g.font='600 25px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
 g.fillStyle=wine;g.fillText('分類門檻  Cutoff',973,426)
}
function project(t){
 const fly=step(t,A+.29,B-.81),pitch=step(t,D-.45,F+.43)
 const zoom=step(t,C-.29,C+2.31)
 const w=mix(525+318*fly-185*zoom,958,pitch),h=mix(525+318*fly-304*zoom,421,pitch)
 const x=457+183*fly,y=mix(309+62*fly-62*zoom,295,pitch)
 const P=([i,j])=>[x+((i-6.5)*w-(j-6.5)*129*pitch)/n,y+(j-6.5)*h/n]
 return {P,pitch,fly,w,h,zoom}
}
// A faceted rim outside the image crop. It carries no additional samples.
const rimPoints=[[-.35,-.28],[1.8,-.58],[4.5,-.14],[6.55,-.45],[7.1,-.29],[9.2,-.5],[12,-.2],[13.21,-.28],[13.46,1.8],[13.22,3.5],[13.5,5],[13.12,7.35],[13.57,9.41],[13.18,12.07],[13.33,13.19],[11,13.55],[8.25,13.2],[7.4,13.58],[4.6,13.15],[2.05,13.46],[-.25,13.13],[-.51,11.7],[-.15,9.66],[-.56,8.11],[-.13,6.62],[-.45,4.24],[-.52,1.01]]
function platform(g,P,u){
 const edge=rimPoints.map(P),depth=u*37
 const lower=edge.map(p=>add(p,0,depth)),faces=['#83B0C0','#99C8D2','#C0DEE2','#AED0D9','#82B1BD']
 for(let i=0;i<edge.length;i++){
   const j=(i+1)%edge.length
   if(edge[j][0]>=edge[i][0])continue
   shape(g,[edge[i],edge[j],lower[j],lower[i]],faces[i%5])
   line(g,lower[i],lower[j],blue,1.35)
 }
 shape(g,edge,'#D3E6E7')
 shape(g,edge,'#7EA9B6',2.2)
}
// Project the *same* contour into the final view. These nested strokes,
// like the shore tints in the opening, carry no depth or speed information.
function bankInk(g,view){
 const {w,h,pitch,P}=view
 const amount=step(pitch,.04,.86)
 fade(g,amount,()=>{
   g.transform(w/n,0,-129*pitch/n,h/n,...P([0,0]))
   const ring=one[0]
   shape(g,ring,deep)
   g.clip()
   for(const [k,tone] of [[2.61,'#164D74'],[1.72,'#1A628D'],[.97,'#2079A2'],[.48,'#388DB1'],[.18,'#6EB4C9']]){
     shape(g,ring,tone,k)
   }
 })
}
function lattice(g,view){
 const {P,pitch}=view
 shape(g,block(0,0,n).map(P),ice)
 g.beginPath()
 for(const [x,y,w] of before.runs){
   const a=block(x,y,w,1).map(P)
   g.moveTo(...a[0]);for(const p of a.slice(1))g.lineTo(...p);g.closePath()
 }
 g.fillStyle=water;g.fill()
 bankInk(g,view)
 fade(g,.61-.22*pitch,()=>{
   g.beginPath()
   for(let i=0;i<=n;i++){
     g.moveTo(...P([i,0]));g.lineTo(...P([i,n]))
     g.moveTo(...P([0,i]));g.lineTo(...P([n,i]))
   }
   g.strokeStyle=rim;g.lineWidth=1.3;g.stroke()
 })
}
// The 46 fixed cells never move relative to the lattice. The remaining cell
// follows one reversible cubic, with the same endpoints as the body.
function arc(f){
 const u=1-f
 return [u*u*u*source[0]+3*u*u*f*6.28+3*u*f*f*7.91+f*f*f*target[0],
         u*u*u*source[1]+3*u*u*f*1.09+3*u*f*f*4.69+f*f*f*target[1]]
}
const arcPoints=range(66,i=>arc(i/65))
function tile(g,view,u,guide,frameStrength){
 const {P,w,h,pitch}=view,up=Math.sin(Math.PI*u),centre=P(arc(u))
 const sx=w/n,sy=h/n
 fade(g,guide,()=>{
   const a=arcPoints.map(P)
   shape(g,a,wine,2.4,false,[5,8])
   for(const p of [source,target]){
     const grid=block(p[0]-.5,p[1]-.5).map(P)
     shape(g,grid,wine,2.9,true,[8,6])
   }
 })
 g.save()
 g.translate(...centre)
 g.rotate(.22*up)
 g.transform(sx,0,-129*pitch/n,sy,0,0)
 g.scale(1+.14*up,1+.14*up)
 fade(g,up*.19,()=>{g.fillStyle=deep;g.fillRect(-.45,-.31,1,1)})
 g.fillStyle=blue;g.fillRect(-.5,-.5,1,1)
 g.restore()
 const frame=(w1,h1)=>block(-.5,-.5).map(([i,j])=>{
   const h=(i*w1-j*129*pitch/n)*(1+.14*up),k=j*h1*(1+.14*up),r=.22*up
   return add(centre,h*Math.cos(r)-k*Math.sin(r),h*Math.sin(r)+k*Math.cos(r))
 })
 shape(g,frame(sx-2,sy-2),sun,4)
 fade(g,frameStrength,()=>shape(g,frame(1.03*sx,1.03*sy),wine,3))
}
// Each walk begins at the corner closest to the gap. Contact across a
// corner alone never admits a step. Only the joined mask has a witness.
function shorelines(mask){
 return loops(mask).map(loop=>{
   const p=loop.slice(0,-1),d=p.map(([x,y])=>(x-target[0])**2+(y-target[1])**2)
   const i=d.indexOf(Math.min(...d))
   return [...p.slice(i),...p.slice(0,i+1)]
 })
}
const two=shorelines(apart),one=shorelines(together)
function outline(g,P,coast,r){
 for(const p of coast){
   const pts=partial(p,r).map(P)
   shape(g,pts,deep,3,false)
   fade(g,win(r,0,.15,.87,1),()=>glow(g,pts.at(-1),gold,5.6))
 }
}
function route(g,a,b,end=true,w=7){
 line(g,a,b,wine,w+4)
 line(g,a,b,sun,w)
 if(end){dot(g,b,w+3,wine);dot(g,b,w+.4,sun)}
}
function reach(g,P,t){
 const r=path.map(P)
 const old=1-step(t,A+.03,A+.82)
 const withdraw=step(t,B+.52,B+1.53)
 if(old===1){
   shape(g,r,wine,11,false);shape(g,r,sun,7,false)
   dot(g,r[12],10,wine);dot(g,r[12],7.4,sun)
 }else if(withdraw<1){
   // Retract into two stopped searches. They resume only on the joined mask.
   const a=V(r[5],r[6],old),b=V(r[7],r[6],old)
   const l=V(a,r[0],withdraw),z=V(b,r[12],withdraw)
   route(g,r[0],l,false)
   fade(g,1-step(withdraw,.76,1),()=>route(g,r[12],z,false))
   fade(g,old,()=>{dot(g,r[12],10,wine);dot(g,r[12],7.4,sun)})
   fade(g,(1-old)*(1-step(withdraw,.76,1)),()=>{
     for(const p of [l,z]){dot(g,p,10,wine);dot(g,p,7.4,sun)}
   })
 }
 fade(g,1-step(t,A+.15,A+.49),()=>shape(g,block(5.985,5.985,1.03).map(P),wine,3))
 const u=step(t,B+1.45,C-.54)
 if(u<=0)return
 const v=step(t,C-.3,C+.43),settled=step(t,D-.13,F-.89)
 const finish=V(r[0],r.at(-1),u)
 const w=7-2.5*v+1.1*settled
 route(g,r[0],finish,false,w)
 for(let i=0;i<n;i++){
   const a=step(12*u,i-.10,i)
   fade(g,a*(1-.78*v+.78*settled),()=>{
     const radius=(i===0||i===12)?8.1:5.1
     dot(g,r[i],radius+2,wine);dot(g,r[i],radius,sun)
   })
 }
 fade(g,1-step(u,.89,1),()=>glow(g,finish,gold,7))
}
function census(g,P,t){
 // One dot per water cell. The displaced dot shares its origin with the
 // returning tile. The ghost square is an outline only and is never counted.
 const wave=step(t,C-.44,C+1.98)*15
 for(const [i,j] of [...common,target]){
   const s=step(wave,i-.37+j*.081,i+1.24+j*.081)
   const amount=s*(1-step(t,D-.25+.07*i,D+.54+.07*i))
   const focus=i===target[0]&&j===target[1]
   fade(g,amount,()=>{
     const p=P([i,j]),r=(focus?9:5.4)*(1+.58*Math.sin(s*Math.PI))
     dot(g,p,r+1.85,focus?wine:blue);dot(g,p,r,focus?sun:snow)
   })
 }
 const hint=win(t,C+1.41,C+2.08,D-.59,D+.15)
 fade(g,hint,()=>{
   const u=step(t,C+1.52,D-.31)
   shape(g,block(source[0]-.5,source[1]-.5).map(P),wine,2.2,true,[7,6])
   const p=partial(arcPoints,u).map(P)
   shape(g,p,wine,2.8,false,[5,7])
   shape(g,p.slice(-6),wine,4.5,false)
 })
}
function labels(g,view,t){
 const {P,pitch,zoom}=view
 // Count only at the endpoints of the move, never a fractional component.
 const a=step(t,A+2.25,A+3.02),b=step(t,B+.77,B+1.48)
 const [x,y]=P([9.57,2.42-1.22*zoom+.56*pitch])
 fade(g,a,()=>{
   const base=x-49*b
   text(g,'β₀ = '+apart.stats.beta0,base,y,43,wine)
   fade(g,b,()=>text(g,'→',base+87,y,43,wine))
   fade(g,step(t,B+1.47,B+1.81),()=>text(g,''+together.stats.beta0,base+126,y,43,wine))
 })
 const [u,v]=P([3.24,1.51-.31*zoom+.56*pitch])
 fade(g,step(t,C+.33,C+1.39),()=>text(g,'φ = '+moved.length+' / '+(n*n),u,v,42,blue))
}
// The object under discussion is a path in a binary image. The final mark
// is a question about physical water, never a measured discharge or vector.
function flow(g,P,t){
 const a=step(t,D+1.37,F-.45),b=step(t,D+2.95,F-.29)
 const [x,y]=P(target),z=Math.max(y+126,P([6.5,9])[1]+45)
 fade(g,a,()=>{
   const p=[x,y+16]
   line(g,p,[x,mix(y+16,z-41,a)],wine,2.4,[5,6])
   dot(g,[x,y],11,wine);dot(g,[x,y],7.7,sun)
   g.save();g.translate(x,z);g.scale(a,a)
   g.beginPath();g.moveTo(0,-40);g.bezierCurveTo(-6,-26,-29,-3,-29,10)
   g.bezierCurveTo(-29,47,29,47,29,10);g.bezierCurveTo(29,-3,6,-26,0,-40)
   g.closePath();g.fillStyle=snow;g.fill();g.strokeStyle=blue;g.lineWidth=3.1;g.stroke()
   text(g,'?',0,6,43,wine)
   g.restore()
   fade(g,b,()=>{
     text(g,'實際水流',x-49,z+5,31,deep,'right','bold')
     text(g,'Actual flow',x+49,z+5,32,deep,'left','serif')
   })
 })
}
function ending(g,t){
 const view=project(t),{P,pitch,fly}=view
 const putBack=step(t,A+.43,A+2.37),slide=step(t,B+.03,B+1.52)
 const guide=win(t,A+.35,A+1.16,B+.91,B+1.86)
 g.save()
 g.lineJoin='round';g.lineCap='round'
 g.beginPath();g.rect(35,18,1210,584);g.clip()
 fade(g,step(pitch,0,.61),()=>platform(g,P,pitch))
 lattice(g,view)
 const split=win(t,A+1.93,A+2.63,B+.85,B+1.6)
 fade(g,split,()=>{
   fade(g,.34,()=>shape(g,two[1].map(P),deep))
   outline(g,P,two,step(t,A+2.16,B-.34))
 })
 fade(g,step(t,B+1.34,B+2.2),()=>outline(g,P,one,step(t,B+1.39,C+.14)))
 tile(g,view,1-putBack+slide,guide,step(t,A+.15,A+.49))
 reach(g,P,t)
 census(g,P,t)
 const u=step(t,A,A+.71)
 fade(g,1-u,()=>callout(g,P(target),u))
 // Ease the enlarged raster into the page at the crop edges without
 // hiding any water squares. The full footprint returns on the oblique view.
 fade(g,fly*(1-step(view.zoom,.66,.99)),()=>{
   for(const [y,v] of [[18,58],[602,554]]){
     const wash=g.createLinearGradient(0,y,0,v)
     wash.addColorStop(0,paper);wash.addColorStop(1,paper+'00')
     g.fillStyle=wash;g.fillRect(34,Math.min(y,v),1212,Math.abs(v-y))
   }
 })
 labels(g,view,t)
 flow(g,P,t)
 g.restore()
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<inTime)return prologue(g,s.t/inTime,s.lang)
 if(s.t<outTime)return stock(g,s.t-inTime,s.lang)
 ending(g,s.t-outTime)
}
