// EP14 · A conservation triangle cannot certify a small global error.
import {opening,mix,unit,step,text,line,dot,glow,fade,paper,wine,ink,pale} from './identity.mjs'
import * as body from './body/scene.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const plate=(g,t,lang,p=null)=>body.draw(g,stateAt(original,t,lang,p,lab))
const blue='#00647A',gold='#8D5907',rose='#A12B4B',green='#086C56'
const cols=[blue,rose,green],component=['s','εc','p']
const P=[[118,467],[374,85],[630,467]],small=[[73,444],[263,161],[453,444]]
const tau=2*Math.PI
const pt=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const offset=(p,x,y)=>[p[0]+x,p[1]+y]
const sum=(a,f)=>a.reduce((s,x,i)=>s+f(x,i),0)
const coord=(v,verts=P)=>[0,1].map(k=>sum(verts,(a,i)=>a[k]*v[i]))
const shape=u=>[(1-u)**2,2*(1-u)*u,u*u]
const refShape=shape(.85),dotShape=shape(.55)
const illustration=refShape.map((v,i)=>Math.abs(v-dotShape[i]))
const grid=Array.from({length:10},(_,i)=>body.series(i,3))
const r=grid[0],target=r.truth,trial=r.paths[0],apColor=[blue,rose]
const peaks=r.paths.map(s=>s.errors.indexOf(Math.max(...s.errors)))
const nearest=grid.reduce((a,x,i)=>x.ratio<grid[a].ratio?i:a,0)
const weighted=([s,c,p])=>[s,r.e*c,p]
const langText=(g,t,x,y,size,col,width=1160)=>text(g,t,x,y,size,col,'center','sans',width)
function poly(g,pts,c,w=3,dash=[]){
 if(pts.length<2)return
 g.beginPath();g.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
 if(!w){g.closePath();g.fillStyle=c;g.fill()}
 else{g.setLineDash(dash);g.lineJoin='round';g.lineCap='round';g.strokeStyle=c;g.lineWidth=w;g.stroke();g.setLineDash([])}
}
function ring(g,p,r,c,w=2){
 g.beginPath();g.arc(...p,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function echo(g,p,u,c,r=8){
 if(u>0&&u<1)fade(g,4*u*(1-u),()=>ring(g,p,r+16*u,c,2.5))
}
function diamond(g,p,c=gold,r=9){
 dot(g,p,r+2,paper)
 poly(g,[[0,-r],[r,0],[0,r],[-r,0]].map(([x,y])=>offset(p,x,y)),c,0)
}
function send(g,a,b,h,u,c){
 if(u<=0||u>=1)return
 const at=t=>offset(pt(a,b,t),0,-4*h*t*(1-t))
 fade(g,step(u,0,.14)*(1-step(u,.88,1)),()=>{
   for(let j=14;j>0;j--)line(g,at(unit(u-j*.007)),at(unit(u-(j-1)*.007)),c+'97',4*(1-j/15))
   glow(g,at(u),c,5.2)
 })
}
function prologue(g,f,lang){
 // Reproduce the body's cubic easing at q=0. The nib reaches its
 // first gold diamond, not the centre of a generic triangle.
 const u=.05/1.56,landing=coord(shape(.26+.74*u*u*(3-2*u)))
 const release=step(f,.62,.965)
 const nib=offset(pt([669,358],landing,release),0,-125*Math.sin(release*Math.PI))
 const sites=[.39,(1.5-.23)/1.54,0].map((k,i)=>{
   const a=Math.PI*(.23+k*1.54),r=132+5.8*Math.sin(tau*k*5)
   return pt([640+r*Math.cos(a),293+r*Math.sin(a)],P[i],step(f,.605,.856))
 })
 fade(g,step(f,.691,.812)*(1-step(f,.856,.984)),()=>{
   for(const [j,c]of cols.entries()){
     const p=sites[(j+1)%3],q=sites[(j+2)%3]
     poly(g,[p,q,nib],c+'19',0);line(g,p,q,c,2.3);line(g,q,nib,c+'7E',1.8)
   }
 })
 opening(g,f,landing,()=>fade(g,step(f,.836,.96),()=>plate(g,0,lang)),blue)
 for(const [j,c]of cols.entries())fade(g,step(f,.322+.041*j,.433+.041*j)*(1-step(f,.855,.953)),()=>{
   dot(g,sites[j],7.5,paper);dot(g,sites[j],5.6,c)
 })
}
function outline(g,verts,p){
 for(const [j,c]of cols.entries()){
   const a=verts[(j+1)%3],b=verts[(j+2)%3]
   poly(g,[a,b,p],c+'19',0)
   for(let i=1;i<5;i++)line(g,pt(a,verts[j],i/5),pt(b,verts[j],i/5),c+'39',1.1)
   line(g,a,b,c,2.5);line(g,a,p,c+'72',1.6)
   text(g,component[j],...offset(verts[j],0,j===1?-36:37),31,c)
 }
}
function example(g,u,L,lang){
 const out=step(u,.005,.165),returning=step(u,.611,.758)
 // In the sketch the two triples are not solver data. Take differences
 // of barycentric components, never the Euclidean length on the canvas.
 fade(g,1-out,()=>{
   g.beginPath();g.rect(655,26,581,559);g.clip()
   plate(g,original.duration-.00001,lang)
 })
 const p=coord(shape(.85*(1-returning))),q=coord(shape(.55*(1-returning)))
 outline(g,P,p)
 poly(g,Array.from({length:95},(_,i)=>coord(shape(.85*(1-returning)*i/94))),gold,3)
 line(g,p,q,wine,3,[7,6]);glow(g,q,blue,8.5);diamond(g,p,gold,11)
 echo(g,q,step(u,0,.29),blue,11);echo(g,p,step(u,.083,.392),gold,13)
 fade(g,step(out,.9,1)*(1-step(u,.532,.611)),()=>{
   langText(g,L('幾何示例','Illustration'),946,81,26,pale)
   for(const [j,d]of illustration.entries()){
     const t=step(u,.125+.052*j,.301+.052*j),y=168+102*j
     const end=[817+650*d,y],c=cols[j]
     send(g,[p,q,p][j],end,52,t,c)
     text(g,['|Δs|','ε |Δc|','|Δp|'][j],739,y,30,c)
     line(g,[817,y],[1104,y],'#D7C7B9',2)
     line(g,[817,y],pt([817,y],end,t),c,9)
     fade(g,t,()=>text(g,d.toFixed(2),1163,y,28,c))
   }
   const a=step(u,.326,.427)
   fade(g,a,()=>text(g,'max = '+Math.max(...illustration).toFixed(2),963,488,36,wine))
 })
}
// Display a common 40-fold enlargement of both points about their
// midpoint. This magnifies their positions only. Scores come from
// componentwise maxima over all 161 matching outputs.
function pathView(g,u,v,w,z){
 const compact=step(w,.012,.356)
 const vertices=P.map((p,i)=>pt(p,small[i],compact))
 const initial=peaks[0]*step(u,.758,1)
 const scan=initial+(r.total-peaks[0])*step(v,.015,.478)
 const seek=step(z,.363,.832),index=Math.round(mix(scan,peaks[0],seek))
 const shown=Math.round(scan)
 const x=v=>coord(weighted(v),vertices)
 const mark=x(trial.states[index]),ref=x(target[index])
 outline(g,vertices,ref)
 poly(g,target.slice(0,shown+1).map(x),gold,4.8)
 poly(g,trial.states.slice(0,shown+1).map(x),blue,2.5,[5,6])
 for(let j=0;j<=shown;j+=8)dot(g,x(target[j]),2.65,gold)
 dot(g,mark,5.5,blue);diamond(g,ref,gold,4.3)
 const lens=pt([374,227],[263,271],compact),focus=pt(mark,ref,.5)
 const magnify=p=>offset(lens,40*(p[0]-focus[0]),40*(p[1]-focus[1]))
 const a=magnify(mark),b=magnify(ref)
 fade(g,step(u,.761,.958),()=>{
   line(g,focus,lens,pale+'98',1.9,[4,6])
   ring(g,focus,11,wine,2.3)
   const radius=mix(69,58,compact)
   dot(g,lens,radius,paper);ring(g,lens,radius,wine,2.3)
   line(g,a,b,wine,2.7,[5,4]);glow(g,a,blue,6.6);diamond(g,b,gold,8)
   text(g,'×40',lens[0]+radius+52,lens[1]-24,24,pale)
   const ox=mix(372,261,compact)
   dot(g,[ox-102,552],7,blue);text(g,'AP',ox-60,552,28,blue)
   diamond(g,[ox+34,552],gold);text(g,'Ref',ox+89,552,28,gold)
   echo(g,b,step(z,.74,.96),gold,10)
 })
 fade(g,compact,()=>text(g,'ε = '+r.e,263,59,29,wine))
 return [a,b]
}
const chart=(i,error)=>[747+433*i/r.total,427-250*error/.006]
const ratioX=i=>568+71.5*i,ratioY=x=>411-257*(x-1)
const ratioAt=i=>[ratioX(i),ratioY(grid[i].ratio)]
function comparison(g,u,v,w){
 const start=step(u,.699,.869),pack=step(w,.015,.234)
 const t=(peaks[0]*step(u,.758,1)+(r.total-peaks[0])*step(v,.015,.478))/r.total
 const result=[1104,530]
 fade(g,start*(1-pack),()=>{
   text(g,'ε = '+r.e+'       h = '+r.h,950,64,30,wine)
   text(g,'max ( |Δs|, ε |Δc|, |Δp| )',948,120,28,ink)
   line(g,[747,170],[747,427],pale,2);line(g,[747,427],[1180,427],pale,2)
   text(g,'t',1206,427,25,pale)
   for(const i of [0,80,160]){
     const [x,y]=chart(i,0)
     line(g,[x,y],[x,y+6],pale,1.5);text(g,(i*r.h).toFixed(0),x,y+25,22,pale)
   }
   for(const e of [.002,.004,.006]){
     const [x,y]=chart(0,e)
     line(g,[x,y],[1180,y],'#D7C7B9',1.4,[5,7])
     text(g,e,x-11,y,21,pale,'right')
   }
   for(const [j,path]of r.paths.entries()){
     const n=Math.round(r.total*(j?step(v,.369,.783):t)),c=apColor[j]
     const pts=path.errors.slice(0,n+1).map((e,i)=>chart(i,e))
     poly(g,pts,c,3.2,j?[7,5]:[])
     if(!j||n>0)dot(g,pts.at(-1),5,c)
     if(n>=peaks[j]){
       const p=chart(peaks[j],path.maxError),h=step(v,.243+.327*j,.601+.305*j)
       ring(g,p,6.5,c,2.4)
       const ref=[856,503+j*55]
       send(g,p,ref,25,h,c)
       fade(g,h,()=>text(g,(j?'BE   ':'AP   ')+path.maxError.toFixed(7),...ref,29,c))
     }
   }
   const reach=step(v,.428,.722)
   if(reach>0)line(g,[730,530],[730+250*reach,530],ink,3)
   fade(g,step(v,.76,.949),()=>text(g,'≈ '+r.ratio.toFixed(4),...result,33,wine))
 })
 send(g,result,ratioAt(0),51,step(w,.025,.361),blue,7)
}
function ratios(g,w,z){
 const min=ratioAt(nearest),up=step(w,.21,.392)
 const zoom=step(w,.621,.966),Y=ratioY(1),lens=[673,291]
 const high=offset(lens,0,20*(min[1]-Y))
 fade(g,up,()=>{
   text(g,'E(AP) / E(BE)      h = '+r.h,892,66,32,ink)
   line(g,[539,Y],[1231,Y],gold,2.5,[6,6])
   line(g,[539,ratioY(2)],[1231,ratioY(2)],pale+'60',1.6,[6,6])
   for(const k of [1,2])text(g,k,513,ratioY(k),25,k===1?gold:pale)
   text(g,'ε',513,464,26,pale)
   for(const [i,d]of grid.entries()){
     const x=ratioX(i),c=i===nearest?wine:blue
     const t=i===0?1:step(w,.237+i*.037,.425+i*.037)
     const base=[x,Y],p=ratioAt(i)
     text(g,d.e<.001?d.e.toExponential(0).replace('e-','e−'):String(d.e),x,464,21,pale)
     line(g,base,pt(base,p,t),c+'95',3.8)
     fade(g,t,()=>dot(g,pt(base,p,t),5.6,c))
     echo(g,p,step(z,.032+i*.025,.253+i*.025),c,6)
   }
   fade(g,zoom,()=>{
     // Only the displacement above the unit threshold is enlarged.
     // The original ten dots and their common scale remain fixed.
     const a=pt([min[0],Y],lens,zoom),b=pt(min,high,zoom)
     line(g,min,b,wine+'87',1.8,[4,6])
     line(g,[min[0],Y],a,gold+'87',1.8,[4,6])
     line(g,offset(a,-33,0),offset(a,33,0),gold,2.4)
     line(g,a,b,wine,3.7);dot(g,b,6.4,wine)
     fade(g,step(zoom,.56,1),()=>{
       text(g,'1',lens[0]-48,lens[1],24,gold)
       text(g,'×20',lens[0]+53,(lens[1]+high[1])/2,24,pale)
       text(g,grid[nearest].ratio.toFixed(4),high[0],high[1]-31,28,wine)
     })
   })
   fade(g,step(z,.16,.493),()=>text(g,'E(BE) < E(AP)       10 / 10',891,551,33,wine))
   echo(g,ratioAt(0),step(z,.466,.824),blue,8)
 })
 return high
}
function ending(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(u<=0)return plate(g,original.duration-.00001,lang)
 const L=(zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+'   '+en
 if(u<.758)example(g,u,L,lang)
 const focus=u>=.758?pathView(g,u,v,w,z):null
 if(u>.69&&w<.362)comparison(g,u,v,w)
 if(w>.21){
   const min=ratios(g,w,z)
   for(const [time,p,c]of [[.89,min,wine],[1.72,ratioAt(0),blue],[2.54,focus[0],blue],[3.3,focus[1],gold]]){
     echo(g,p,step(t,F+time-.15,F+time+.74),c,7)
   }
 }
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
