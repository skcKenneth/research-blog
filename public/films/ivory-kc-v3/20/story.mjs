// The gold sample gives a value. Five separate interval ceilings cover
// the remaining search. Their maximum fixes the top of the band.
import {opening,mix,unit,step,text,line,dot,glow,fade,paper,wine,ink,pale,teal,gold,red} from './identity.mjs'
import * as body from './body/scene.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const plate=(g,t,lang,p=null)=>body.draw(g,stateAt(original,t,lang,p,lab))
const {sin,cos,PI}=Math,tau=2*PI,grey='#D5C8B6'
const seq=n=>Array.from({length:n},(_,j)=>j)
const add=(a,x,y)=>[a[0]+x,a[1]+y]
const pt=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const ring=(p,r,t)=>add(p,r*sin(tau*t),-r*cos(tau*t))
const label=(g,t,x,y,n,col,width=1160)=>text(g,t,x,y,n,col,'center','sans',width)
const land=body.sketch[1],queue=body.bounds
const [lo,hi,peak,cells]=queue.at(-1),gap=hi-lo
const viewX=t=>117+685*(t-.4)/1.6
const viewY=v=>476-343*(v+.55)/2.22
const witness=[viewX(peak),viewY(lo)]
const all=seq(421).map(i=>i/420)
const small=seq(75).map(i=>i/74)
const windows=cells.map(([a,b,cap],i)=>{
 const scores=small.map(v=>body.score(mix(a,b,v)))
 const base=Math.min(...scores),ceiling=152+77*i
 const points=scores.map((v,j)=>[865+317*small[j],ceiling+46*(cap-v)/(cap-base)])
 return {a,b,cap,ceiling,points}
})
function path(g,pts,col,w=3,fill=false){
 if(pts.length<2)return
 g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...pts[0])
 for(let j=1;j<pts.length;j++)g.lineTo(...pts[j])
 if(fill){g.closePath();g.fillStyle=col;g.fill()}
 else{g.lineWidth=w;g.strokeStyle=col;g.stroke()}
}
function arc(g,p,r,t,col,w=2){
 if(t<=0)return
 const n=Math.ceil(160*t)
 path(g,seq(n+1).map(i=>ring(p,r,t*i/n)),col,w)
}
function pulse(g,p,t,col,r=8){
 if(t>0&&t<1)fade(g,4*t*(1-t),()=>arc(g,p,r+t*19,1,col,2.5))
}
function travel(g,a,b,h,t,col){
 if(t<=0||t>=1)return
 const at=u=>add(pt(a,b,u),0,-4*u*(1-u)*h)
 fade(g,step(t,0,.1)*(1-step(t,.92,1)),()=>{
   for(let j=14;j>0;j--)line(g,at(unit(t-j*.007)),at(unit(t-(j-1)*.007)),col+'91',4*(1-j/15))
   glow(g,at(t),col,5.6)
 })
}
function prologue(g,f,lang){
 // Recover the seven actual sketch samples from the mark. The gold one
 // receives the nib and remains the highest of the first seven.
 for(const [j,p]of body.sketch.entries()){
   const h=.2+j*.1,angle=PI*(.23+1.54*h),r=132+5.8*sin(h*5*tau)
   const a=[640+r*cos(angle),293+r*sin(angle)]
   const u=step(f,.584+.009*j,.881+.011*j)
   const d=pt(a,p,u),col=j===1?gold:teal
   fade(g,step(f,.559,.704)*(1-step(f,.892,.986)),()=>{
     const start=add(d,0,(485-p[1])*u*u)
     line(g,d,start,pale+'84',1.4,[3,4])
     dot(g,d,5.4,col)
   })
 }
 opening(g,f,land,()=>plate(g,0,lang),teal)
}
function summit(g,L,u,v,w,z){
 const zoom=step(u,.174,.802)
 const x0=mix(1.2,peak,step(u,.08,.34)),half=.8*Math.exp(-7.59*zoom)
 const s0=343/2.22,scale=s0*Math.exp(Math.log((159/gap)/s0)*zoom)
 const X=t=>459.5+342.5*(t-x0)/half,y=mix(viewY(lo),385,zoom),Y=v=>y-(v-lo)*scale
 const p=[X(peak),y],a=[117,y],b=[802,y]
 const upper=Y(hi),first=step(v,.021,.335)
 const curve=all.map(h=>x0+half*(2*h-1)).filter(t=>t>=.4&&t<=2).map(t=>[X(t),Y(body.score(t))])
 const coverage=step(v,.571,.963),focus=step(z,.397,.899)
 fade(g,step(u,.004,.149),()=>{
   fade(g,1,()=>{
     g.beginPath();g.rect(115,132,691,348);g.clip()
     fade(g,first,()=>{
       const until=mix(117,802,first)
       path(g,[[117,upper],[until,upper],[until,y],[117,y]],red+'13',1,true)
       line(g,[117,upper],[until,upper],red,3.7)
       dot(g,[until,upper],6,red)
     })
     line(g,a,b,gold,3.1)
     path(g,curve,ink,3.8)
     line(g,p,[p[0],479],gold,2,[3,6])
     if(coverage>0&&focus<1){
       const t=mix(peak-half,peak+half,coverage)
       const x=X(t),value=Y(body.score(t))
       const pos=[x,value]
       fade(g,step(v,.572,.616)*(1-step(v,.933,.999)),()=>{
         line(g,pos,[x,upper],red,2.1,[4,5])
         glow(g,pos,teal,5);dot(g,[x,upper],6,red)
       })
     }
     if(focus>0){
       // Compare the feasible point with the nearby dense-grid point from
       // the independent check. This lens does not assert any location bound.
       const centre=add(p,0,-79*focus),radius=60*focus
       const anchor=add(centre,-23*focus,19*focus)
       const xScale=342.5/half*mix(1,6,focus),yScale=scale*mix(1,180,focus)
       const at=t=>add(anchor,(t-peak)*xScale,-(body.score(t)-lo)*yScale)
       const dense=body.grid(200001)[0],ref=at(dense)
       dot(g,centre,radius,paper)
       fade(g,focus,()=>{
         g.beginPath();g.arc(...centre,radius,0,tau);g.clip()
         const lens=small.map(j=>at(peak+((j*2-1)*radius+23*focus)/xScale))
         path(g,lens,ink,2.8)
         line(g,add(anchor,-50,0),add(anchor,96,0),gold,2,[4,5])
         glow(g,anchor,gold,5.4);glow(g,ref,teal,5.4)
       })
       arc(g,centre,radius,1,teal,2.2)
       fade(g,step(focus,.53,1),()=>{
         text(g,'T × 6',279,284,24,pale)
         text(g,'J × 180',279,326,24,pale)
         text(g,'T* = ?',631,302,34,wine)
       })
     }
     glow(g,p,gold,8)
     pulse(g,p,step(u,.06,.33),gold)
     pulse(g,p,step(u,.732,.984),gold)
   })
   fade(g,step(u,.374,.646),()=>{
     text(g,'L',82,y,31,gold)
     text(g,'T ≈ '+peak.toFixed(7),457,73,31,gold)
     text(g,'z = −20         H = 0.5',453,118,26,pale)
     text(g,'L ≈ '+lo.toFixed(11),454,507,27,gold)
     fade(g,1-step(z,.242,.459),()=>label(g,L('可行點','Feasible point'),451,554,25,teal))
     fade(g,step(z,.349,.791),()=>label(g,L('峰頂位置仍未確定','Exact peak location unknown'),451,554,25,wine,698))
   })
   fade(g,first,()=>{
     text(g,'U',82,upper,31,red)
     text(g,'U ≈ '+hi.toFixed(11),455,upper-39,27,red)
     const x=771
     fade(g,step(w,.641,.956),()=>{
       line(g,[x,upper],[x,y],teal,2.4)
       for(const h of [upper,y])line(g,[x-8,h],[x+8,h],teal,2.4)
       pulse(g,[x,upper],step(z,.04,.43),red)
       pulse(g,[x,y],step(z,.153,.572),gold)
     })
   })
 })
 return p
}
function localCaps(g,L,u,v,w){
 const start=step(u,.609,.968),fadeOut=step(w,0,.176)
 fade(g,start*(1-fadeOut),()=>{
   label(g,L('5 個區間','5 intervals'),1017,76,26,ink,398)
   for(const [j,{points,ceiling}]of windows.entries()){
     const r=step(u,.594+.033*j,.778+.053*j)
     const a=step(v,.102+.116*j,.354+.123*j)
     fade(g,r,()=>{
       const n=Math.floor(r*(points.length-1))
       path(g,points.slice(0,n+1),teal,2.8)
       for(const p of [points[0],points.at(-1)])dot(g,p,3.7,teal)
       text(g,j+1,841,ceiling+24,22,pale)
       for(const p of [points[0],points.at(-1)])line(g,p,[p[0],ceiling],grey,1.6,[3,4])
       fade(g,a,()=>{
         const end=[865+317*a,ceiling]
         line(g,[865,ceiling],end,red,2.7)
         dot(g,end,4.6,red)
         const point=points[Math.floor(a*(points.length-1))]
         if(a<1)line(g,end,point,red,2)
       })
     })
   }
   label(g,L('各自縮放','Local scales'),1017,556,24,pale)
   fade(g,step(v,.741,.966),()=>{
     text(g,'U',1207,152,27,red)
     pulse(g,[1182,152],step(v,.801,.998),red)
   })
 })
 // A cap here is an upper bound, not a score measured at the peak.
 travel(g,[865,152],[802,226],29,step(v,.777,.999),red)
}
const gapAt=i=>[904+i*21.1,145-36*Math.log10(queue[i][1]-queue[i][0])]
function splits(g,L,w,z){
 const n=Math.round(13*step(w,.042,.654))
 const val=queue[n][1]-queue[n][0]
 const h=step(w,.602,.874),r=step(z,.005,.418)
 fade(g,step(w,.111,.273),()=>{
   label(g,L('分割','Splits')+'    '+n,1036,68,27,ink,339)
   for(const k of [0,2,4,6]){
     const y=145+36*k
     line(g,[897,y],[1196,y],k===6?teal:grey,k===6?2.4:1.5,k===6?[6,5]:[])
     text(g,['1','10⁻²','10⁻⁴','10⁻⁶'][k/2],885,y,24,k===6?teal:pale,'right')
   }
   const pts=seq(n+1).map(gapAt)
   path(g,pts,wine,3.3)
   for(const p of pts)dot(g,p,4.5,wine)
   glow(g,gapAt(n),val<=1e-6?teal:red,7)
   pulse(g,gapAt(13),step(w,.681,.978),teal)
   text(g,'U − L ≈ '+val.toExponential(4),1015,452,28,val<=1e-6?teal:red)
   fade(g,h,()=>text(g,'4.13 × 10⁻⁷ < 10⁻⁶',1016,504,30,teal))
   fade(g,r,()=>text(g,'L ≤ max J ≤ U',1017,557,29,wine))
 })
}
function ending(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(u<=0)return plate(g,original.duration-.00001,lang)
 const L=(zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+'   '+en
 fade(g,1-step(u,.012,.153),()=>plate(g,original.duration-.00001,lang))
 const p=summit(g,L,u,v,w,z)
 localCaps(g,L,u,v,w)
 if(w>0)splits(g,L,w,z)
 for(const [i,[a,col]]of [[gapAt(13),teal],[[771,226],red],[p,gold]].entries()){
   pulse(g,a,step(t,F+.19+i*1.1,F+1.32+i*1.1),col,9)
 }
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
