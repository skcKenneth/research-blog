// Two clocks. The last three marks on one wave lead to the independent
// three-reading illustration, then to two counts from the synthetic audit.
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
const observations=seq(13).map(j=>{
 const t=j-12,v=.77*sin(.72*t+.8)+.12*cos(1.21*t)+.065*cos(t*7.3)
 return [568+40*t,306-145*v]
})
// The original scene starts at 37 percent of the twelve observed segments.
const land=pt(observations[4],observations[5],.37*12-4)
const toy=seq(121).map(j=>body.scalar(j+8))
const records=[[92,4608],[2084,6720]]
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
 // Extract consecutive samples from the KC arc and attach them to the
 // observed polyline. The nib itself settles on the interpolated endpoint.
 const positions=seq(5).map(j=>{
   const h=.5+.1*j,r=132+5.8*sin(h*5*tau),angle=PI*(.23+1.54*h)
   const start=[640+r*cos(angle),293+r*sin(angle)]
   return pt(start,observations[j],step(f,.59+.013*j,.866+.014*j))
 })
 fade(g,step(f,.623,.765)*(1-step(f,.864,.963)),()=>{
   path(g,positions,teal,3.3)
   for(const p of positions)dot(g,p,5,teal)
 })
 opening(g,f,land,()=>plate(g,0,lang),teal)
}
const reading=j=>[239+104*j,172-(j===1?46:0)]
function cover(g,a,u){
 if(a<=0)return
 const x=mix(1204,mix(568,665,step(u,.216,.449)),a),y=157
 g.fillStyle=paper;g.fillRect(x,y,1205-x,317)
 g.fillStyle=wine+'0D';g.fillRect(x,y,1205-x,317)
 for(let j=0;j<25;j++){
   const stop=1204-22*j
   if(stop>x)line(g,[stop,y],[Math.max(x,stop-129),y+317*unit((stop-x)/129)],wine+'30',2)
 }
 line(g,[x,y],[x,y+317],wine,2.8)
 fade(g,step(a,.69,.99),()=>{
   text(g,'?',928,309,63,wine)
   pulse(g,[929,308],step(u,.32,.66),wine,32)
 })
}
const rounded=v=>v.toFixed(5)
function sketch(g,L,u,v,w,z){
 // One scalar model supplies both ordinates. Only the display ranges
 // differ. The minimum is not subtracted from the displayed loss.
 const compact=step(w,.006,.395),expand=step(u,.25,.55)
 const j=Math.round(120*step(u,.492,.993)**2.5)
 const reveal=step(v,.261,.638),h=8*step(v,.35,.903)
 const anchor=mix(171,139,compact),right=mix(546,489,compact)
 const X=i=>mix(anchor,right,i/120)
 const Y=loss=>mix(446,254,compact)-mix(216,89,compact)*(loss-.24)/.01
 const fit=i=>[X(i),Y(toy[i].loss)]
 const trueY=mix(225,387,compact),eX=i=>mix(mix(740,139,compact),mix(1138,489,compact),i/8)
 const forecast=(i,r)=>[eX(i),trueY+(1-toy[r].values[i])*mix(430,193,compact)]
 const lossEnd=fit(j),predEnd=forecast(8,120)
 const cutaway=1-step(compact,.045,.295),nested=step(compact,.91,1)
 fade(g,expand*cutaway,()=>{
   label(g,L('三次讀數示例','Three readings'),346,68,25,pale)
   path(g,seq(3).map(reading),teal+'A4',2.6)
   for(let i=0;i<3;i++){
     const p=reading(i),c=i===1?gold:teal
     dot(g,p,6,c);text(g,i===1?1.5:1,...add(p,0,-28),27,c)
   }
   text(g,'k = '+(8+j),352,539,31,ink)
   label(g,L('八步預測','Eight-step forecast'),938,87,28,red)
 })
 fade(g,nested,()=>{
   label(g,L('示例','Illustration')+'     k = 8 → 128',285,56,25,pale,482)
   label(g,L('擬合損失','Fit loss')+'  ↓',306,117,27,teal,468)
   label(g,L('預測誤差','Forecast error')+'  ↑',306,341,27,red,470)
 })
 fade(g,expand,()=>{
   const y0=Y(.24)
   for(const val of [.24,.25]){
     line(g,[anchor,Y(val)],[right,Y(val)],grey,1.6,[6,5])
     text(g,val,anchor-16,Y(val),24,pale,'right')
   }
   line(g,[anchor,Y(.25)-10],[anchor,y0],pale,1.6)
   const stop=i=>add(fit(i),0,y0-fit(i)[1])
   const points=seq(j+1).map(fit)
   path(g,[stop(0),...points,stop(j)],teal+'14',1,true)
   path(g,points,teal,3.7)
   line(g,lossEnd,stop(j),teal,3.6)
   dot(g,fit(0),6,teal);glow(g,lossEnd,teal,7)
   for(const k of [0,120])text(g,k+8,X(k),y0+31,23,pale)
   fade(g,cutaway,()=>{
     text(g,'L ≈ '+rounded(toy[j].loss),386,310,34,teal)
     text(g,'k',right+30,y0+2,24,ink)
     const a=step(v,0,.28)
     if(v>0&&v<.34){
       const focus=fit(Math.round(120*a**3))
       line(g,focus,[focus[0],y0],teal,2)
       glow(g,focus,teal,5)
     }
     pulse(g,lossEnd,step(v,.09,.396),teal)
   })
   fade(g,nested,()=>text(g,'L ≈ '+rounded(toy[120].loss),388,212,24,teal))
   const follow=step(z,.01,.384)
   if(follow>0&&follow<1){
     const n=Math.round(120*follow**2.6)
     line(g,fit(n),stop(n),teal,2.5);glow(g,fit(n),teal,6)
   }
   pulse(g,lossEnd,step(z,.231,.475),teal)
 })
 fade(g,expand,()=>{
   const first=seq(9).map(i=>forecast(i,0))
   line(g,[eX(0),trueY],[eX(8)+24,trueY],gold,4)
   path(g,first,teal,2.1)
   for(const p of first)dot(g,p,4.7,teal)
   const n=Math.floor(h),pts=seq(n+1).map(i=>forecast(i,120))
   if(n<8)pts.push(pt(pts.at(-1),forecast(n+1,120),h-n))
   const last=pts.at(-1),top=[last[0],trueY]
   if(h>0){
     path(g,[...pts,top],red+'16',1,true)
     for(let i=0;i<=n;i++)line(g,first[i],pts[i],red+'54',1.7)
     path(g,pts,red,4)
     for(const p of pts)dot(g,p,5.6,red)
     line(g,last,top,red,3);glow(g,last,red,7)
   }
   text(g,'1',eX(0)-21,trueY,24,gold,'right')
   fade(g,cutaway,()=>{
     fade(g,step(reveal,.73,1),()=>text(g,'k = 8     ≈ '+rounded(toy[0].values[8]),978,187,28,teal))
     fade(g,step(v,.655,.887),()=>text(g,'k = 128     ≈ '+rounded(toy[120].values[8]),951,521,31,red))
   })
   fade(g,nested,()=>text(g,'|1 − b⁸| ≈ '+rounded(Math.abs(1-toy[120].values[8])),221,508,24,red))
   pulse(g,last,step(v,.772,.997),red,8)
   const sweep=step(z,.376,.91)
   if(sweep>0){
     const i=Math.round(8*sweep),p=forecast(i,120)
     line(g,[p[0],trueY],p,wine,3.1);glow(g,p,red,7)
     pulse(g,predEnd,step(z,.764,.98),red)
   }
 })
 cover(g,step(u,.05,.233)*(1-reveal),u)
 return [lossEnd,predEnd]
}
const locations=[[731,290],[1060,290]],radius=129
function evidence(g,L,w,z){
 const grow=step(w,.209,.446)
 fade(g,grow,()=>{
   label(g,L('合成測試的可比較配對','Comparable synthetic test pairs'),889,64,25,ink,679)
   for(const [i,[count,total]]of records.entries()){
     const p=locations[i],col=i?red:teal
     const show=step(w,i?.428:.24,i?.706:.453)
     const u=step(w,i?.52:.28,i?.805:.51),ratio=count/total
     fade(g,show,()=>{
       label(g,i?L('週期波','Wave'):L('線性系統','Linear'),p[0],119,25,col,280)
       arc(g,p,radius,1,grey,7)
       arc(g,p,radius,ratio*u,col,11)
       glow(g,ring(p,radius,ratio*u),col,6)
       line(g,add(p,-73,0),add(p,73,0),pale,2.2)
       text(g,count.toLocaleString('en-US'),...add(p,0,-39),41,col)
       text(g,total.toLocaleString('en-US'),...add(p,0,39),36,ink)
       pulse(g,ring(p,radius,ratio),step(w,i?.74:.45,i?.99:.72),col)
     })
   }
   fade(g,step(w,.746,.956),()=>label(g,L('波形的 2,084 對均來自隨機起點','All 2,084 wave pairs had random starts'),899,481,24,wine,660))
   fade(g,step(z,.53,.89),()=>label(g,L('用未見過的未來檢驗預測','Test against an unseen future'),896,547,26,ink,684))
 })
}
function ending(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 if(u<=0)return plate(g,original.duration-.00001,lang)
 const L=(zh,en)=>lang==='zh'?zh:lang==='en'?en:zh+'   '+en
 fade(g,1-step(u,.072,.324),()=>{
   g.beginPath();g.rect(40,21,875,559);g.clip()
   plate(g,original.duration-.00001,lang)
 })
 fade(g,1-step(u,.004,.103),()=>{
   g.beginPath();g.rect(915,21,329,559);g.clip()
   plate(g,original.duration-.00001,lang)
 })
 for(let j=0;j<3;j++)travel(g,observations[10+j],reading(j),54,step(u,.113+.026*j,.429+.018*j),j===1?gold:teal)
 const ends=sketch(g,L,u,v,w,z)
 if(w>0){
   for(let j=0;j<2;j++){
     const u=step(w,.105+.22*j,.358+.217*j)
     const launch=ends[j]
     // Route the second marker under the first count and up the gap
     // between the two rings, leaving both fractions unobscured.
     if(j===0)travel(g,launch,ring(locations[0],radius,0),38,u,teal)
     else if(u>0&&u<1){
       const rail=[[489,479],[886,454],[896,183],[1060,161]],k=Math.min(2,Math.floor(3*u))
       const p=pt(rail[k],rail[k+1],3*u-k)
       glow(g,p,red,5)
     }
   }
   evidence(g,L,w,z)
   for(const [j,loc]of locations.entries())pulse(g,ring(loc,radius,records[j][0]/records[j][1]),step(t,F+.27+j*.87,F+1.3+j*.87),j?red:teal)
   for(const [j,p]of ends.entries())pulse(g,p,step(t,F+1.85+j*.96,F+2.88+j*.96),j?red:teal)
 }
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
