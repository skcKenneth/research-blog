// EP15. Split a ring into two slabs. After the body, return to the
// N = 1 specimen and test three *separate* early fits on the held-out tail.
import {opening,mix,step,unit,fade,line,dot,glow,text,ink,teal,wine,pale,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {trial,value} from './body/data-model.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const violet='#514287',pi=Math.PI
const cases=[10,100,1000].map(k=>{
 const d=trial(k,1,1)
 // The maximum is taken over the fitting grid only. The late crossing
 // times are interpolated separately by the archived model on the full grid.
 let index=d.lo
 for(let i=d.lo+1;i<=d.hi;i++)if(d.gap[i]>d.gap[index])index=i
 return {...d,index,ref:d.e[1],est:d.pred[1]}
})
const mixPt=(a,b,z)=>[mix(a[0],b[0],z),mix(a[1],b[1],z)]
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const materials=[[0,.25,wine],[.25,.75,teal],[.75,1,wine]]
const choose=(lang,zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+'  '+en
function poly(g,points,col,w=0,dash=[]){
 if(!points.length)return
 g.beginPath();g.moveTo(...points[0])
 for(const a of points.slice(1))g.lineTo(...a)
 if(w){
   g.setLineDash(dash);g.lineJoin='round';g.lineCap='round'
   g.lineWidth=w;g.strokeStyle=col;g.stroke();g.setLineDash([])
 }else{g.closePath();g.fillStyle=col;g.fill()}
}
function tick(g,p,q,col,w=2.3){
 const dx=q[0]-p[0],dy=q[1]-p[1],r=Math.hypot(dx,dy)
 if(r<.01)return
 const x=-6*dy/r,y=6*dx/r
 line(g,p,q,col,w)
 for(const [a,b] of [p,q])line(g,[a-x,b-y],[a+x,b+y],col,w)
}
function diamond(g,[x,y],col,r){
 for(const [R,c] of [[r+2,paper],[r,col]])poly(g,[[x,y-R],[x+R,y],[x,y+R],[x-R,y]],c)
}
function ping(g,p,col,z){
 if(z<=0||z>=1)return
 fade(g,4*z*(1-z),()=>{g.beginPath();g.arc(...p,8+19*z,0,2*pi);g.lineWidth=2.6;g.strokeStyle=col;g.stroke()})
}
function prologue(g,f,lang){
 // Both C arcs have the same fractional partition as the initial slabs.
 // The pen lands at the upper specimen's first quarter boundary.
 const land=[151+.25*978,231]
 for(const j of [0,1]){
   const grow=step(f,.14+.06*j,.57+.04*j),u=step(f,.59+.026*j,.88+.026*j)
   const pos=(a,v)=>{
     const angle=pi*mix(1.79,.21,a),r=153+20*j+11*v
     const start=[640+r*Math.cos(angle),293+r*Math.sin(angle)]
     return mixPt(start,[151+978*a,231+225*j-126*v],u)
   }
   fade(g,step(grow,0,.25)*(1-step(f,.822,.982)),()=>{
     for(const [a,b,c] of materials){
       if(grow<=a)continue
       const x=Math.min(b,grow)
       const edge=v=>seq(49,i=>pos(mix(a,x,i/48),v))
       const low=edge(0),high=edge(1)
       poly(g,[...low,...high.reverse()],c+'28')
       poly(g,low,c,2.6);poly(g,high,c+'9F',1.5)
       line(g,pos(a,0),pos(a,1),c,2)
       line(g,pos(x,0),pos(x,1),c,2)
       dot(g,pos(a,0),3.9,c)
     }
   })
 }
 opening(g,f,land,()=>paint(g,0,lang),teal)
}
// Draw the existing upper plate without the harmonic predictions or N=32.
// Geometry at u=0 is the exact geometry in the last body frame.
function plate(g,x,y,w,h){
 for(const [a,b,c] of materials){
   const grad=g.createLinearGradient(0,y-h,0,y)
   grad.addColorStop(0,c+'1D');grad.addColorStop(1,c+'57')
   g.fillStyle=grad;g.fillRect(x+a*w,y-h,(b-a)*w+.01,h)
   g.fillStyle=c;g.fillRect(x+a*w,y-6,(b-a)*w,6)
   if(a)line(g,[x+a*w,y-h],[x+a*w,y-1],c+'84',1.4)
 }
 poly(g,[[x,y],[x,y-h],[x+w,y-h],[x+w,y],[x,y]],ink,2)
}
function curve(g,p,series,left,right,col,dash=[]){
 const pts=[p(left,value(series,left))]
 for(let i=Math.floor(1000*left)+1;i<1000*right;i++)pts.push(p(i*.001,series[i]))
 pts.push(p(right,value(series,right)))
 poly(g,pts,col,3.6,dash)
 return pts.at(-1)
}
function ending(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(!u)return paint(g,original.duration-.00001,lang)
 const out=step(u,.028,.19)
 if(out<1){
   paint(g,original.duration-.00001,lang)
   // Only the upper three-layer cross-section survives the handoff.
   fade(g,out,()=>{
     g.fillStyle=paper
     g.fillRect(0,0,1280,81);g.fillRect(0,195,1280,412)
     g.fillRect(0,81,137,114);g.fillRect(798,81,482,114)
   })
   return
 }
 const size=step(u,.19,.455),tail=step(v,.52,.97),zoom=step(w,.19,.56)
 const lower=zoom*.30,upper=mix(mix(.107,.46,tail),.43,zoom)
 const bottom=.82*zoom,top=mix(mix(.54,1,tail),.96,zoom)
 const left=302,span=679
 const X=a=>left+(a-lower)/(upper-lower)*span
 const showEarly=step(z,.22,.4),hideRatio=step(z,.01,.18)
 const msg=(zh,en,x,y,col,size,max)=>text(g,choose(lang,zh,en),x,y,size,col,'center','sans',max)
 fade(g,step(u,.35,.54)*(1-hideRatio),()=>{
   text(g,'D',106,46,31,wine)
   text(g,'fit',128,54,20,wine)
   text(g,'/ Dₕ',165,46,30,wine)
 })
 fade(g,step(u,.57,.82)*(1-tail),()=>text(g,'10% ≤ F ≤ 50%',593,46,30,teal))
 fade(g,showEarly,()=>{
   text(g,'10% ≤ F ≤ 50%',142,36,25,teal)
   text(g,'max |ΔF|',142,66,26,teal)
 })
 fade(g,step(z,.04,.37),()=>text(g,'Δτ / τ₉₀',1112,46,29,wine))
 for(const [j,d] of cases.entries()){
   const y=146+j*177,spread=step(u,.215,.467)
   const base=mix(192,160,size)+j*177*spread
   if(j===0||spread>0)fade(g,j===0?1:step(spread,0,.22),()=>plate(g,mix(140,57,size),base,mix(655,170,size),mix(108,30,size)))
   const r=step(u,.39+.041*j,.63+.041*j)
   fade(g,r,()=>{
     text(g,'κ = '+d.k,142,y-43,30,ink)
     fade(g,1-hideRatio,()=>text(g,d.ratio.toFixed(4),142,y+50,29,wine))
     fade(g,showEarly,()=>text(g,d.early.toFixed(5),142,y+50,29,teal))
   })
   const Y=a=>y+57-117*(a-bottom)/(top-bottom)
   const p=(a,b)=>[X(a),Y(b)]
   const h=d.hi/1000,l=d.lo/1000
   const seen=step(u,.30+.075*j,.84+.076*j)
   if(!seen)continue
   const reveal=Math.max(lower,mix(h*seen,upper,tail))
   fade(g,step(seen,0,.17),()=>{
     // At the beginning, shade only the actual calibration indices.
     fade(g,1-step(w,.10,.22),()=>{
       g.fillStyle=teal+'11';g.fillRect(X(l),y-60,X(h)-X(l),117)
       line(g,[X(h),y-60],[X(h),y+57],teal+'88',1.7,[4,5])
     })
     line(g,[left,y+57],[left+span,y+57],pale+'6c',1.8)
     text(g,'τ',left+span+19,y+57,23,pale)
     const r=curve(g,p,d.F,lower,reveal,violet)
     const m=curve(g,p,d.M,lower,reveal,wine,[10,6])
     if(seen<1||tail>0&&tail<1){
       glow(g,r,violet,5.1);diamond(g,m,wine,6.1)
     }
     const cross=step(w,.01+.047*j,.24+.047*j)
     fade(g,cross,()=>{
       const y9=Y(.9)
       const a=p(d.ref,.9),b=p(d.est,.9),v=p(d.ref,value(d.M,d.ref))
       if(j===0)fade(g,step(w,.48,.62),()=>{
         // Name the two intersections directly, retaining both the shape
         // and the line type when the colors are indistinguishable.
         line(g,[a[0]-41,64],[a[0],y9-13],violet+'A0',1.9)
         line(g,[b[0]+48,64],[b[0],y9-13],wine+'A0',1.9,[6,5])
         msg('逐層','Resolved',a[0]-57,42,violet,25,240)
         msg('早期擬合','Early fit',b[0]+72,42,wine,25,240)
       })
       const through=step(w,.01,.3)
       line(g,[left,y9],[left+span*through,y9],teal,2.2,[5,6])
       text(g,'90%',left-13,y9,25,teal,'right')
       if(through>=(a[0]-left)/span)glow(g,a,violet,6)
       if(through>=(b[0]-left)/span)diamond(g,b,wine,8.5)
       const measure=step(w,.48+.056*j,.70+.056*j)
       const reach=step(w,.66+.033*j,.92+.033*j)
       fade(g,measure,()=>{
         tick(g,a,mixPt(a,v,measure),wine,2.9)
         dot(g,v,4.5,wine)
       })
       fade(g,step(reach,0,.22),()=>{
         const head=mixPt(a,b,reach)
         line(g,a,head,wine,4.4)
         glow(g,a,violet,6)
         diamond(g,head,wine,8.6)
       })
       fade(g,step(zoom,.72,1),()=>{
         for(const [v,x,col] of [[d.ref,a[0],violet],[d.est,b[0],wine]]){
           line(g,[x,y9+5],[x,y+52],col+'76',1.6,[4,5])
           text(g,v.toFixed(4),x,y+73,25,col)
         }
       })
       const answer=step(z,.03+j*.144,.41+j*.144)
       fade(g,answer,()=>{
         text(g,'+'+(100*(d.est-d.ref)/d.ref).toFixed(1)+'%',1111,y,36,wine)
         ping(g,b,wine,step(z,.13+.147*j,.45+.147*j))
       })
       for(const [k,pnt,col] of [[0,a,violet],[1,b,wine]])ping(g,pnt,col,step(t,F+.6+j*.62+.34*k,F+1.35+j*.62+.34*k))
     })
     const pull=step(v,.06*j,.337+.06*j)
     if(pull>0&&tail<1)fade(g,1-step(v,.49,.68),()=>{
       // The early ruler is enlarged 45 times in the fraction direction.
       const a=p(d.index/1000,d.F[d.index]),b=p(d.index/1000,d.M[d.index])
       const scale=45*117/(top-bottom)
       const low=mixPt(b,[1048,y+48],pull)
       const high=mixPt(a,[1048,y+48-d.early*scale],pull)
       line(g,a,high,teal+'68',1.6,[5,6])
       line(g,b,low,teal+'55',1.6,[5,6])
       tick(g,high,low,teal,3.4)
       for(const [pnt,col] of [[a,violet],[b,wine]])dot(g,pnt,3.7,col)
       fade(g,step(pull,.64,1),()=>{
         const limit=y+48-.01*scale
         line(g,[1028,limit],[1208,limit],pale,1.7,[5,5])
         text(g,d.early.toFixed(5),1146,y+10,29,teal)
         text(g,'0.01',1138,limit-21,25,ink)
       })
     })
   })
 }
 fade(g,step(v,.10,.28)*(1-step(v,.49,.68)),()=>text(g,'× 45',1099,45,30,teal))
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
