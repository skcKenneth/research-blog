// The crest gauge stays in the same coordinate system throughout the film.
// q counts aligned cues. Physical time and return periods have independent axes.
import {defaults,clamp,sea,slope,attenuation,capital,damage,depth,quantile,exceed,plan,inspect,annual,sensitivity,archive,percent,probability,money} from './data.mjs'
export const nativePalette=true
const {sin,cos,PI,min,max,abs,floor}=Math,tau=2*PI
const wine='#7A1E3A',blue='#155C8A',teal='#086C70',gold='#875607',ink='#231F23',quiet='#625055',paper='#FBF6E9',grid='#BBAFA1',plum='#514287'
const mix=(a,b,u)=>a+(b-a)*u,pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const plus=([x,y],dx,dy)=>[x+dx,y+dy],polar=(p,r,a)=>plus(p,r*cos(a),r*sin(a))
const ease=(q,a,b)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
const span=(q,a,b,c,d)=>ease(q,a,b)*(1-ease(q,c,d))
const fmt=(x,n=2)=>x.toFixed(n).replace('-','−'),m=x=>fmt(x,3)+' m'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const Y=h=>470-76*h, crest=392
export const landing=[crest,Y(2)]
const q99=quantile(.99),other=quantile(.99,1)
const depthMark=d=>d>0&&d<.0005?'0 < d < 0.001 m':'d = '+fmt(d,3)+' m'
function pen(c,lang){
 c.lineCap='round';c.lineJoin='round'
 function fade(v,f){
   if(v<=.00001)return
   const a=c.globalAlpha;c.globalAlpha*=clamp(v);f();c.globalAlpha=a
 }
 function txt(s,x,y,n=29,col=ink,w=485){
   c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
   c.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
   c.fillText(String(s),x,y,w)
 }
 function name(z,e,x,y,n=26,col=ink,w=360){
   if(lang!=='en')txt(z,x,y-(lang==='both'?.64*n:0),n,col,w)
   if(lang!=='zh')txt(e,x,y+(lang==='both'?.64*n:0),n,col,w)
 }
 function line(a,b,color,width=2,dash=[]){
   c.lineWidth=width;c.strokeStyle=color
   if(dash.length)c.setLineDash(dash)
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
   if(dash.length)c.setLineDash([])
 }
 function arc(p,r,color,width=2,f=1,b=-PI/2){
   if(r<=0||f<=0)return
   c.beginPath()
   if(f>=1)c.arc(...p,r,0,tau)
   else c.arc(...p,r,b,b+tau*f)
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function dot(p,r,color){if(r>0){c.beginPath();c.arc(...p,r,0,tau);c.fillStyle=color;c.fill()}}
 function glow(p,col,r=7){
    dot(p,2.9*r,col+'15');dot(p,1.85*r,col+'2F');dot(p,r+2,paper);dot(p,r,col)
 }
 function tip(a,b,color,w=3,n=11,dash=[]){
   line(a,b,color,w,dash)
   const d=Math.atan2(a[1]-b[1],a[0]-b[0])
   if(Math.hypot(a[1]-b[1],a[0]-b[0])<n)return
   for(const u of [-.56,.56])line(b,polar(b,n,d+u),color,w)
 }
 function bracket(p,q,col,w=2.6,h=9){
   const a=abs(p[0]-q[0])>abs(p[1]-q[1])
   line(p,q,col,w)
   for(const u of [p,q])line(plus(u,a?0:-h,a?-h:0),plus(u,a?0:h,a?h:0),col,w)
 }
 function spark(a,b,u,col=gold,r=6,arch=0){
   if(u<=0||u>=1)return
   const f=t=>plus(pair(a,b,t),0,arch*sin(t*PI))
   fade(min(1,10*u,10*(1-u)),()=>{
     for(let k=8;k>0;k--)line(f(max(0,u-k*.018)),f(max(0,u-(k-1)*.018)),col+'77',r*(1-k/9))
     glow(f(u),col,r)
   })
 }
 function pulse(p,u,col=gold,r=18){
   if(u>0&&u<1)fade(sin(PI*u),()=>arc(p,r+u*44,col,3.2*(1-u)+1))
 }
 function cross(p,r,col=quiet){for(const h of [1,-1])line(plus(p,-r,h*r),plus(p,r,-r*h),col,3.5)}
 return {fade,txt,name,line,arc,dot,glow,tip,bracket,spark,pulse,cross}
}

function tools(g,lang){
 const p=pen(g,lang)
 function path(a,col,w=3,fill=false,dash=[]){
   if(a.length<2)return
   g.beginPath();g.moveTo(...a[0]);for(let j=1;j<a.length;j++)g.lineTo(...a[j])
   if(fill){g.closePath();g.fillStyle=col;g.fill()}
   else {g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])}
 }
 function trace(f,t,col,w=3,dash=[],n=76){if(t>0)path(seq(n+1,i=>f(t*i/n)),col,w,false,dash)}
 function guide(a,b){p.line(a,b,grid,1.7,[5,7])}
 function roller(q,a,b,at,col=gold,r=7){
   const t=ease(q,a,b)
   p.fade(span(q,a,a+.18,b-.18,b),()=>{
     trace(x=>at(max(0,t-.13*(1-x))),1,col+'6F',4,[],10);p.glow(at(t),col,r)
   })
 }
 return {...p,path,trace,guide,roller,lang}
}
function coast(p,v){
 const {fade,dot,line,txt,arc,path,glow,bracket}=p
 const {q,S,X,h,w}=v,a=attenuation(w),water=S+X*a,high=Y(water),top=Y(h),low=Y(S),right=555
 // The surge terminates exactly at the gauge. Interior ripples have zero amplitude there.
 const wave=(u,z)=>high+min(9,22*water)*(1-u)*(.91*sin(20*u-3*q+z)+.39*sin(43*u-5*q+z))
 const profile=seq(81,j=>[mix(54,crest,j/80),wave(j/80,0)])
 const clip=clamp((water-h)*30)
 // Ground and waterfront houses.
 path([[54,470],[191,468],[250,438],[300,452],[355,469],[crest,470],[right,470],[right,482],[54,482]],'#DCCBB2',0,true)
 for(let i=0;i<4;i++){
   const x=407+38*i,y=470-[71,97,54,82][i],height=470-y
   path([[x,y],[x+30,y],[x+30,470],[x,470]],['#D8C3A2','#C7D7D3','#E6CCA8','#D7CEDB'][i],0,true)
   path([[x-2,y],[x+15,y-14],[x+32,y]],i%2?blue:wine,4)
   for(let k=0;k<2;k++)for(let j=0;j<floor(height/20);j++)line([x+9+12*k,y+11+18*j],[x+9+12*k,y+17+18*j],i===2?wine:quiet,4.8)
 }
 path([...profile,[crest,470],[54,470]],'#8DBAD29D',0,true)
 path([[54,low],[crest,low],[crest,470],[54,470]],'#155C8A5D',0,true)
 path(profile,blue,3.4)
 for(let k=0;k<9;k++){
   const t=(q*.122+k*.37)%1,x=65+t*263,y=mix(high,470,.18+.66*((k*.37)%1))
   fade(.76*sin(PI*t)*clamp(water*2),()=>p.trace(u=>[x+u*(18+5*k),y+2*sin(5*u+q+k)],1,k%3?paper:blue,2.4,[],14))
 }
 // A wetland is a multiplier of X only. Pale extension reaches the unattenuated level.
 fade(w,()=>{
   const raw=Y(S+X)
   path([[54,raw],[crest,raw],[crest,high],[54,high]],teal+'14',0,true)
   line([119,raw],[crest,raw],teal,2,[8,6]);bracket([348,raw],[348,high],teal,2,6)
   for(let i=0;i<18;i++){
     const x=193+i*8,b=468-25*sin(i*PI/18),l=41+23*sin(i*3.4),wind=6*sin(q*2+i*.4)
     const reed=t=>[x+wind*t*t,b-l*t]
     p.trace(reed,1,teal,2.5,[],10)
     for(const s of [1,-1])path([reed(.25),plus(reed(.58),s*9,-3),reed(.49)],teal,0,true)
     if(i%3===0)line(reed(.85),reed(1),gold,4.5)
   }
 })
 if(S>0)line([54,low],[crest,low],blue,2.5,[8,5])
 for(let i=0;i<=8;i++){
   const y=Y(i*.5);line([60,y],[i%2?70:78,y],blue,2)
   if(i%2===0)txt(i/2,95,y,20,ink,26)
 }
 txt('m',78,134,22,blue,52)
 line([60,Y(4)],[60,470],blue,1.8)
 // This intrusion encodes the excess d, not a simulated onshore flood map.
 if(clip>0)fade(clip,()=>{
   const y=470-76*(water-h)
   path([[crest,top],[crest+8,high],[crest+14,y],[right,y],[right,470],[crest,470]],wine+'4A',0,true)
   line([401,y],[right,y],wine,2.8)
   bracket([414,top],[414,high],wine,3.3,8)
   for(let k=0;k<6;k++){
     const u=(q*1.4+k/6)%1
     dot([crest+12+6*sin(u*PI),mix(high,y,u)],3,wine)
   }
 })
 if(h>0){
   path([[373,470],[384,top],[397,top],[402,470]],'#A96A76',0,true)
   line([crest,470],[crest,top],wine,6)
   for(let k=1;k<h;k++)line([383,Y(k)],[397,Y(k)],paper,2)
   line([378,top],[405,top],wine,5)
 }
 glow([crest,top],gold,7.5);dot([crest-13,high],5.5,blue)
 fade(clamp(abs(water-h)*9),()=>bracket([366,high],[366,top],water>h?wine:gold,2,6))
}
// Piecewise motion with zero velocity at a held landmark.
function track(t,k){
 for(let j=1;j<k.length;j++)if(t<k[j][0])return mix(k[j-1][1],k[j][1],ease(t,k[j-1][0],k[j][0]))
 return k.at(-1)[1]
}
function sample(q){
 const x=track(q,[[0,.36],[1,.5],[2,0],[2.64,0],[3,1.2],[4.32,1.2],[5.2,0],[8.95,0],[9.9,1.6],[10.75,2.1],[11.1,1.1],[12,1.5],[13,q99],[17,q99],[17.52,other],[18,q99],[20,q99],[21,2.558],[21.43,2.558],[22,2.568],[23,2.568],[24,2.55801],[24.45,3.558],[24.65,3.558],[25,4.55],[26,2.56],[26.65,2.5],[27,3],[28.68,3],[29,1],[30,3],[31,1.9],[33,1.9],[33.35,0],[34.75,0],[35.91,q99],[37,q99],[37.7,3.42],[38.7,2.9],[39,1.2],[45,1.2],[46,1.85],[47.5,1.45],[48,3.3],[49.6,2.7],[51,3.45],[51.91,4.8],[52.6,1.9],[54,2.4],[54.81,3.3],[56,1.99],[57,3.6],[58.87,4.77],[59.49,q99],[60,q99],[61,other],[63,other],[64,.4],[64.5,1.5],[65,0],[66,0],[66.6,1.2],[67,1.2],[68,2.9],[70,3.25],[71,2.8],[72,1.2]])
 const S=track(q,[[0,0],[2,0],[2.58,.8],[4,.8],[4.95,0],[6,0],[7,.442],[8,.3145],[8.8,.442],[9,0],[18,0],[19,.442],[33,.442],[33.36,0],[34.75,.442],[39,.442],[39.12,0],[40,.442],[72,.442]])
 const h=track(q,[[0,2],[19,2],[20,3],[31,3],[31.22,0],[32,4],[33,4],[33.39,2],[34.102,2],[34.133,3],[45,3],[46,0],[47.73,0],[48.5,3],[50,3],[50.45,4],[52,4],[52.6,3],[57,3],[58.08,4],[59,4],[59.42,3],[61.3,3],[61.95,4],[63,4],[64,2],[72,2]])
 const w=track(q,[[0,0],[27.2,0],[28,1],[30.71,1],[31.18,0],[32,0],[32.75,1],[33.4,0],[35,0],[35.8,1],[45,1],[45.86,0],[47.7,0],[48.41,1],[50,1],[50.39,0],[50.63,0],[50.99,1],[63,1],[64,0]])
 return {q,h,w,S,X:x}
}
function readGauge(p,v){
 const {q,h,w,S,X}=v,{txt,fade,name}=p
 const H=S+X*attenuation(w),d=max(0,H-h)
 // The bottom annotation changes when the marsh is introduced.
 txt('h = '+fmt(h,2)+' m',205,59,29,wine,299)
 txt('S = '+fmt(S,3)+' m',465,59,26,blue,209)
 txt('H = '+fmt(S,3)+' + '+(w>1e-6?fmt(attenuation(w),2)+' × ':'')+fmt(X,3)+' ≈ '+fmt(H,3)+' m',304,519,25,blue,505)
 fade(1-ease(q,26.8,27.01),()=>txt(d>0&&d<.0005?depthMark(d):'d = max(0, H − h) = '+fmt(d,3)+' m',304,566,25,d>0?wine:quiet,510))
 fade(ease(q,27.01,27.3),()=>name(w>.5?'有濕地':'無濕地',w>.5?'With marsh':'No marsh',292,566,21,teal,285))
}

function climate(p,v){
 const {q,S}=v,{name,txt,fade,line,glow,trace,path,bracket,roller}=p
 fade(1-ease(q,3.73,3.95),()=>{
   // Extend the top across the town, then project the height onto a fresh ruler.
   const top=[crest,Y(2)],x=874,b=469,z=Y(2),y=Y(S+v.X),r=ease(q,.02,1.67)
   line(top,[mix(crest,1180,r),z],wine,2.2,[8,7])
   p.pulse(top,clamp(q),gold,21)
   fade(ease(q,.56,1.4),()=>{
     line([x,b],[x,z],wine,11);bracket([x+102,b],[x+102,z],gold)
     txt('2 m',1058,394,36,wine,127)
     name('虛構城鎮','Fictional town',885,101,28,quiet,442)
     txt('$10,000,000,000',890,193,43,wine,502)
     line([680,b],[1174,b],quiet,2.5)
     line([797,b],[797,Y(S)],blue,28)
     line([797,Y(S)],[797,y],teal,28)
     glow([797,y],blue,7)
   })
   fade(ease(q,2,2.5),()=>txt(fmt(S,1)+' + '+fmt(v.X,1)+'  =  '+fmt(S+v.X,1)+' m',873,537,32,blue,510))
   fade(ease(q,3,3.39),()=>{txt('$0',1069,272,40,gold,124);p.pulse([x,z],ease(q,3,3.83))})
 })
 fade(ease(q,3.95,4.34),()=>{
   const gap=1.6+2*ease(q,5,6),t=50*ease(q,6,7)
   const rate=.04-.03*span(q,7,8,8,8.8),X=t=>684+9.2*t,y=r=>474-26*r
   const pt=u=>[X(u*50),y(slope(u*50,rate))]
   txt('dS/dt = 3.4 (T − T₀)   mm/yr',911,72,30,blue,601)
   p.tip([684,474],[1196,474],quiet,2);p.tip([684,474],[684,133],quiet,2)
   for(const j of [0,5,10]){txt(j,633,y(j),23,quiet,60);p.guide([684,y(j)],[1145,y(j)])}
   txt('50 yr',1144,507,22,quiet,100)
   txt('ΔT = '+fmt(q<6?gap:1.6+rate*50,1)+'°C',893,133,26,ink,288)
   const u=ease(q,4.15,5),pt2=j=>[X(50*j),y(3.4*mix(1.6,gap,j)*u)]
   if(q<6){trace(pt2,u,blue,4);glow(pt2(u),gold)}
   else {
     const k=t/50
     trace(j=>[X(50*j),y(slope(j*50))],1,grid,2,[5,7])
     path([[684,474],...seq(41,i=>pt(i*k/40)),[X(t),474]],blue+'33',0,true)
     trace(pt,1,blue,4);line([X(t),474],pt(k),gold,2.8);glow(pt(k),gold)
     roller(q,6.35,7.09,u=>pair(pt(k),[crest-13,Y(S)],u),blue)
   }
   fade(ease(q,6,6.42),()=>txt('∫ (dS/dt) dt  =  '+fmt(1000*S,1)+' mm',900,558,27,wine,556))
   fade(ease(q,8.02,8.34),()=>{
     const s=ease(q,8,8.97)
     p.tip([1036,277],[1036,297+85*s],wine,3.2)
     name('沉降','Subsidence',849,378,23,wine,236)
   })
 })
}
function tails(p,v){
 const {q}=v,{fade,line,txt,name,path,trace,glow,dot,guide}=p
 const rank=[1,5,0,6,3,2,4],f=ease(q,10,11),into=ease(q,10.89,11.94)
 const X=x=>670+151*x,Y=y=>467-59*y
 const point=(r,tail)=>[X(r),Y(quantile(1-10**-r,tail))]
 const field=1-ease(q,10.92,11.25)
 fade(field,()=>{
   name('每年最高峰','Annual maxima',910,87,26,blue,504)
   line([619,468],[1199,468],quiet,2)
   for(let i=0;i<7;i++){
     const k=rank[i],h=quantile((k+.5)/7),b=656+i*82
     const take=ease(q,9+.069*i,9.6+.05*i),r=-Math.log10(1-(k+.5)/7)
     const to=pair([656+k*82,467-117*h],point(r,0),into),peak=pair([b,467-117*h],to,f)
     fade(1-take,()=>path([[b-37,467],[b-27,412],[b-11,467],peak,[b+11,467],[b+24,419],[b+37,467]],blue,2.9))
     line([peak[0],467],peak,blue,3.8);dot(peak,7,gold)
     p.pulse(peak,take,gold,7)
   }
 })
 fade(ease(q,11.25,11.69),()=>{
   line([670,467],[1170,467],quiet,2);line([670,467],[670,135],quiet,2)
   for(let j=1;j<=5;j++){txt(j,639,Y(j),22,quiet,42);guide([670,Y(j)],[1160,Y(j)])}
   txt('m',636,132,21,quiet,40)
   for(let i=1;i<=3;i++){line([X(i),468],[X(i),477],quiet);txt(10**i,X(i),505,23,quiet,97)}
   name('重現期・年','Return period in years',916,556,22,quiet,525)
   const end=3.1*ease(q,11.12,12.43)
   trace(t=>point(t*end,0),1,blue,4)
   const stop=track(q,[[11,.01],[12,1.08],[13,2],[14,2],[15,2],[16,3.1],[17,2]])
   const a=point(stop,0),b=point(stop,1)
   line([a[0],467],a,gold,2.8,[6,6]);glow(a,blue,7)
   fade(1-ease(q,13.85,14.17),()=>txt('P(X > x) = '+fmt(100*10**-stop,2)+'%',921,70,30,blue,544))
   fade(span(q,14.17,14.39,14.77,15),()=>txt('μ = 1.2 m      σ = 0.4 m',921,70,29,blue,546))
   fade(ease(q,15,15.32),()=>{
     txt('c = −ξ',725,66,32,ink,200)
     txt('c = +0.1',1014,51,25,blue,320)
     txt('ξ = +0.1',1014,94,25,wine,320)
     const r=ease(q,15,17.35)
     trace(t=>point(t*r*3.1,1),1,wine,3.6,[8,5]);glow(point(r*3.1,1),wine,5)
   })
   fade(span(q,16,16.23,16.91,17.15),()=>{
     line([670,Y(5.2)],[1165,Y(5.2)],blue,2,[8,4])
     txt('5.2 m',749,125,22,blue,140)
   })
   fade(ease(q,17,17.38),()=>{
     p.bracket(a,b,gold);glow(b,wine,7)
     txt(fmt(q99),1058,351,23,blue,121);txt(fmt(other),855,169,23,wine,137)
   })
   for(let j=0;j<2;j++)p.pulse(a,ease(q,13+j*.42,13.48+j*.42),gold,8)
 })
}
function loss(p,v){
 const {q,S,h,X}=v,d=depth(S,X,h,0),l=damage(d)
 const {fade,line,txt,name,path,trace,glow,dot,guide}=p
 const x=d=>724+158*d,y=d=>473-309*damage(d)/10000
 // Begin with a magnified excess, then draw the jump and its positive branch.
 txt(depthMark(d),733,61,27,wine,269)
 txt('L = '+money(l),1057,61,28,blue,332)
 fade(1-ease(q,20.72,21),()=>{
   const proj=[867,mix(292,411,ease(q,19,20))],top=[crest,Y(h)],water=[crest-13,Y(S+X)]
   const delta=(S+X-h)*124
   // Magnified gap inherits the sign of the physical gap.
   const P=[proj[0],proj[1]-delta]
   line(top,proj,wine,2.1,[7,8]);line(water,P,blue,2.1,[6,5])
   line([674,P[1]],[1034,P[1]],blue,5);line([664,proj[1]],[1082,proj[1]],wine,5)
   p.bracket([938,proj[1]],[938,P[1]],gold,3)
   glow(proj,gold);glow(P,blue)
   txt('max ( 0, H − h )',925,504,33,ink,499)
 })
 fade(ease(q,21,21.33),()=>{
   line([663,473],[1193,473],quiet,2);line([724,473],[724,143],quiet,2)
   for(const j of [1,2])txt(j,x(j),507,23,quiet,60)
   txt('d  (m)',1144,509,24,quiet,100)
   for(const s of [0,.5,1]){guide([724,473-309*s],[1193,473-309*s]);txt(s*100+'%',653,473-309*s,21,quiet,102)}
   line([668,473],[724,473],wine,4)
   const end=track(q,[[21,.01],[22,.07],[23,2.89],[26,2.89]])
   trace(t=>[x(mix(.0000001,end,t)),y(mix(.0000001,end,t))],1,wine,4.4)
   const y0=y(.00000001)
   line([724,473],[724,y0],gold,2,[4,5])
   dot([724,473],6,wine);dot([724,y0],7,paper);p.arc([724,y0],7,wine,2.8)
   const pt=[x(d),y(d)]
   line([x(d),473],pt,blue,2);glow(pt,blue,6.4)
   p.pulse(pt,ease(q,21.45,22.23),wine)
   fade(span(q,22,22.38,23.86,24.1),()=>{
     p.tip([910,390],[738,y0],gold,2.7)
     txt('11.92%',982,393,25,gold,136)
   })
   fade(ease(q,23.88,24.08),()=>txt(fmt(100*l/10000,1)+'%',1006,117,22,wine,214))
   fade(ease(q,22.5,22.97),()=>txt('L / V = 1 / (1 + exp[−2(d − 1)])    d > 0',912,563,24,ink,583))
   p.roller(q,23.05,24,t=>[x(1.5*(1-t)),y(max(1e-8,1.5*(1-t)))],gold)
   p.roller(q,25.1,26.3,t=>[x(2*(1-t)),y(max(1e-8,2*(1-t)))],gold)
   for(let i=0;i<6;i++)p.pulse([724,y0],ease(q,26+i*.12,26.49+i*.12),wine,7)
 })
}

function reed(p,x,y,w=1){
 for(let j=-1;j<=1;j++)p.line([x,y],[x+10*j,y-w*(14+8*(1-abs(j)))],teal,3.4)
}
function choices(p,v){
 const {q,X,S,w,h}=v,{txt,name,fade,glow,line,guide,bracket}=p
 fade(1-ease(q,30.73,30.99),()=>{
   const y=x=>475-x*93
   txt('H = S + '+fmt(attenuation(w))+' X',914,66,32,ink,502)
   const A=y(S+X),B=y(S+X*attenuation(w))
   line([664,475],[1160,475],grid,2)
   for(const [x,t] of [[749,A],[1025,B]]){
     line([x,475],[x,y(S)],blue,29);line([x,y(S)],[x,t],teal,29)
     glow([x,t],gold,6)
   }
   guide([749,A],[1142,A]);guide([1025,B],[1142,B])
   bracket([984,A],[984,B],wine,3)
   txt('−'+fmt(.2*w*X)+' m',1138,363,24,wine,164)
   txt('X = '+fmt(X)+' m',744,535,24,blue,253)
   txt(fmt(attenuation(w),2)+' X',1046,535,24,teal,196)
   for(let i=0;i<6;i++)p.spark([768,A],[1009,B],(q*.78+i*.15)%1,gold,4,-35)
   fade(w,()=>reed(p,1060,474))
 })
 fade(span(q,30.99,31.32,32.9,33.13),()=>{
   const f=ease(q,31.99,32.96)
   txt('$50M × h   +   $20M × w',916,67,29,ink,535)
   for(let i=0;i<5;i++){
     const x=664+i*122
     for(let j=0;j<2;j++){
       const y=273+189*j
       fade(j?ease(f,i*.11,.54+i*.1):ease(q,31+i*.15,31.22+i*.15),()=>{
         line([x-36,y],[x+36,y],blue,2)
         line([x+9,y],[x+9,y-i*21],wine,7)
         if(j)reed(p,x-12,y)
         txt('$'+capital(i,j)+'M',x,y+33,22,j?teal:wine,113)
         if(j)guide([x,337],[x,368])
         if(abs(h-i)<.49&&Math.round(w)===j)glow([x+9,y-i*21],gold,5)
       })
     }
     txt(i+' m',x,553,21,quiet,87)
   }
 })
 fade(ease(q,33.13,33.43),()=>{
   const xx=t=>676+9.6*t,y=s=>467-589*s
   const cut=27,mark=sea(cut),u=ease(q,33.36,34.75)
   name('分期示例・未定價','Unpriced staged example',903,78,25,plum,510)
   line([676,467],[1176,467],quiet,2);line([676,467],[676,159],quiet,2)
   line([676,y(mark)],[1158,y(mark)],gold,2.4,[6,5])
   txt('S(27)',637,y(mark),20,gold,65)
   p.trace(t=>[xx(50*t),y(sea(50*t))],u,blue,4)
   glow([xx(50*u),y(sea(50*u))],blue)
   const hold=ease(q,34.102,34.133)
   fade(hold,()=>{
     const old=[xx(29),y(mark)]
     p.tip(old,[old[0],y(mark)-94*hold],wine,3)
     txt('+1 m',old[0]-58,y(mark)-103,22,wine,87)
   })
   txt('50 yr',1150,504,22,quiet,101)
   fade(1-ease(q,35,35.31),()=>txt('S(t) > S(27)   ⇒   h(t + 1) = 3 m',901,559,25,ink,559))
   fade(ease(q,35.31,35.63),()=>{
     txt('3 × $50M + $20M = $170M',908,557,26,wine,565)
     p.spark([xx(29),y(mark)-94],[crest,Y(h)],ease(q,35.1,35.99),gold,8,66)
   })
 })
}
// A fixed low-discrepancy set for the *illustration*. It is neither an archived draw nor used in the ranking.
const unit=i=>((i+1)*.6180339887498949)%1
const trials=seq(1000,i=>quantile(unit(i)))
function accounting(p,v){
 const {q}=v,{fade,line,name,txt,glow,dot}=p
 fade(1-ease(q,38.81,39.06),()=>{
   txt('$170M + E[PV(L)]',910,67,32,wine,534)
   const n=floor(1000*ease(q,36.62,37.95)),collapse=ease(q,38.01,38.98)
   const stem=[909,410]
   for(let i=0;i<n;i++){
     const x=621+11.73*(i%50),y=167+15*(i/50|0)
     const loss=damage(depth(sea(50),trials[i],3,1))
     const z=pair([x,y],stem,collapse)
     dot(z,loss?5:2.1+.9*trials[i],loss?wine:blue+'99')
   }
   if(n>0)glow(pair([621+11.73*((n-1)%50),167+15*((n-1)/50|0)],stem,collapse),gold,4)
   fade(1-ease(q,37.82,38.02),()=>txt('N = '+n,909,503,26,quiet,454))
   name('示例抽樣','Illustrative draws',906,560,20,quiet,469)
   fade(ease(q,38,38.29),()=>txt('Σ Lᵢ / 1,000',911,506,29,blue,463))
   p.spark([crest,Y(3)],[904,115],ease(q,36,36.97),gold,10,-68)
 })
 fade(span(q,39.06,39.32,42.76,43),()=>{
   const T=50*ease(q,39.07,40),r=track(q,[[40,.0],[41,.04],[41.25,.04],[41.55,.01],[41.81,.07],[42.23,.04]])
   const x=t=>656+t*10.36,weight=t=>(1+r)**-t,y=u=>463-258*u
   const collapse=ease(q,42.12,43.17)
   txt('r = '+fmt(100*r,1)+'%',751,73,29,wine,280)
   txt('$1 × (1+r)⁻⁵⁰ = $'+fmt(weight(50),3),1041,73,25,blue,354)
   line([656,463],[1194,463],quiet,2)
   for(let i=0;i<=T;i++){
     const a=[x(i),463],b=[x(i),y(weight(i))],z=pair(b,[900,366],collapse)
     line(pair(a,[900,366],collapse),z,i%10===0?wine:blue+'9A',i%10===0?4.1:2.2)
     dot(z,2.9,i%10===0?wine:blue)
   }
   fade(1-collapse,()=>{glow([x(T),y(weight(T))],gold);txt('0',656,498,22,quiet,68);txt('50 yr',1161,498,22,quiet,109)})
   txt('C = K + Σ E[Lₜ] / (1 + r)ᵗ',908,559,28,ink,532)
   fade(1-ease(q,40.13,40.49),()=>txt('N = '+(floor(T)+1),907,137,25,gold,240))
   fade(span(q,40.82,41.01,42.14,42.35),()=>{
     // Compare proportional changes using each year's weight at 4% as its base.
     const change=t=>Math.round(100*((1.04/(1+r))**t-1))
     const signed=n=>(n>0?'+':'')+n+'%'
     name('相對於 4% 折現率','Change from 4% rate',757,142,21,quiet,250)
     txt('10 yr   '+signed(change(10)),1031,123,23,blue,266)
     txt('50 yr   '+signed(change(50)),1031,164,23,wine,266)
   })
 })
 fade(ease(q,43,43.4),()=>{
   name('示例・全期成本','Illustrative path totals',913,74,26,ink,502)
   const costs=seq(40,i=>.15+unit(i)*.3+.5*unit(i)**8).sort((a,b)=>a-b)
   const mean=costs.reduce((s,c)=>s+c,0)/40
   const x=i=>643+i*13.93,y=u=>470-302*u
   for(let i=0;i<40;i++){
     const pt=[x(i),y(ease(q,43+i*.009,43.37+i*.009)*costs[i])]
     line([x(i),470],pt,i>37?wine:blue+'84',7)
   }
   line([621,470],[1208,470],quiet,2)
   fade(1-ease(q,44,44.24),()=>{
     const t=ease(q,43.42,44)
     p.bracket([x(38),153],[x(38)+14*t,153],wine)
     txt('2 / 40 = 5%',925,161,27,wine,316)
   })
   fade(ease(q,44,44.27),()=>{
     line([621,y(mean)],[1192,y(mean)],gold,3,[6,6])
     txt('E[C]',793,y(mean)-51,27,gold,240)
     p.spark([621,y(mean)],[1192,y(mean)],ease(q,44,45))
   })
   name('人數另計','Count exposure separately',906,549,22,quiet,536)
 })
}

function mark(p,i,b,r,col=i%2?teal:wine){
 if(i%2){p.path([[b[0],b[1]-r*1.3],[b[0]+r*1.3,b[1]],[b[0],b[1]+r*1.3],[b[0]-r*1.3,b[1]]],col,0,true)}
 else p.dot(b,r,col)
}
function ledger(p,v){
 const {q}=v,{txt,name,line,fade,guide,glow}=p
 const zoom=ease(q,47.79,48.82),show=1-ease(q,51.81,52.04)
 fade(show,()=>{
   name('封存抽樣・總成本','Archived sample totals',911,67,25,ink,589)
   const X=i=>mix(713+archive[i][1]*2.09,732+(i-6)*141,zoom)
   const y=z=>mix(471-95*Math.log10(z/100),475-1.46*(z-150),zoom)
   const pos=i=>[X(i),y(archive[i][3])]
   line([694,475],[1206,475],quiet,2)
   fade(1-ease(q,47.58,47.99),()=>{
     for(let j=0;j<4;j++){
       const b=471-j*95
       guide([695,b],[1196,b])
       txt(['$100M','$1B','$10B','$100B'][j],639,b,21,quiet,96)
     }
     name('建造費','Construction cost',928,557,21,quiet,400)
     for(let j=0;j<=4;j++)txt('$'+j*50+'M',713+104.5*j,508,20,quiet,95)
   })
   fade(ease(q,48.19,48.81),()=>{
     for(const n of [150,250,350]){guide([694,475-1.46*(n-150)],[1191,475-1.46*(n-150)]);txt('$'+n+'M',641,475-1.46*(n-150),22,quiet,99)}
     for(let i=6;i<=9;i++){
       const x=732+141*(i-6)
       txt(floor(i/2)+' m',x,511,22,quiet,114)
       if(i%2)reed(p,x,568)
     }
   })
   // Do not extrapolate an off-canvas log coordinate into the magnification.
   for(let i=0;i<10;i++){
     if(i<6&&zoom>0)continue
     const a=pos(i),f=ease(q,45+i*.039,45.59+i*.039)
     if(f<=0)continue
     const b=pair([a[0],475],a,f)
     line([b[0],475],b,i%2?teal+'65':wine+'65',4)
     mark(p,i,b,8)
     if(i>=6)fade(ease(q,48.57,48.81),()=>txt('$'+fmt(archive[i][3],2)+'M',b[0],b[1]-41,21,i%2?teal:wine,134))
   }
   fade(span(q,46,46.25,47.68,47.83),()=>{
     p.arc(pos(0),15,gold,2.5);p.pulse(pos(0),ease(q,46.2,46.94),wine)
     txt('$158.075B',918,138,25,wine,255)
     for(let j=0;j<7;j++){
       const u=clamp((q-47)*1.85-j*.115)
       line([888+j*39,334],[888+j*39,334-85*u],gold,8)
     }
   })
   for(let i=0;i<4;i++){
     const t=clamp(q-48-i),k=[7,7,8,9][i]
     p.pulse(pos(k),t,gold,10)
   }
   fade(span(q,48.65,48.99,50.16,50.41),()=>txt('$170M + $2.45M',987,209,25,teal,301))
   fade(span(q,50.76,51.07,51.81,52.02),()=>{
     txt('Σ Lᵢ = $0',1012,190,29,wine,279)
     p.spark([1155,315],[1094,215],ease(q,51,51.98),gold)
   })
 })
 fade(ease(q,52.04,52.38),()=>{
   name('封存的最低成本','Archived minima',911,76,26,ink,549)
   const f=ease(q,52,53.35)
   for(const [j,[r,i,c]] of sensitivity.entries()){
     const x=689+j*151,y=460-(c-170)*28,k=ease(f,j*.17,.46+j*.17)
     const pt=[x,mix(460,y,k)]
     line([x,460],pt,teal,4);mark(p,i,pt,10)
     fade(k,()=>txt('$'+fmt(c,1)+'M',x,pt[1]-39,21,teal,136))
     txt(r+'%',x,494,23,quiet,96)
     reed(p,x+25,566);txt('3 m',x-20,553,23,teal,63)
   }
   p.roller(q,53,54.15,u=>[684+465*u,367-175*u*u],wine)
 })
}
function compare(p,v){
 const {q}=v,{txt,name,fade,line,glow,dot}=p
 fade(1-ease(q,56.79,57),()=>{
   const us=seq(12,i=>unit(i)),xy=(i,h)=>[643+i*48,285-44*h]
   const f=ease(q,56,56.94)
   name('示例抽樣','Example draws',907,70,25,quiet,409)
   for(let i=0;i<12;i++){
     const t=ease(q,54+i*.054,54.32+i*.054)
     const h=quantile(us[i]),h2=quantile(mix(unit(i+14),us[i],f))
     const a=xy(i,h),b=plus(xy(i,h2),0,208)
     fade(t,()=>{
       line([a[0],285],a,blue,4);line([b[0],493],b,teal,4)
       dot(a,6,blue);dot(b,6,teal)
       fade(f,()=>{p.guide(a,b);p.spark(a,b,(q+i*.06)%1,gold,4)})
     })
   }
   fade(1-ease(q,56,56.29),()=>{
     const a=[911,346];txt('seed = 42',...a,24,quiet,338)
     line([845,361],[845+135*ease(q,55,55.9),361-30*ease(q,55,55.9)],wine,2.7)
   })
   fade(ease(q,56,56.37),()=>name('共用相同風暴','Same storms',902,552,21,teal,375))
 })
 fade(span(q,57,57.26,58.77,59),()=>{
   const k=ease(q,57,58.56)
   const at=t=>[657+t*512,467-316*exceed(1.2+t*4)]
   const threshold=(4-sea(50))/.8
   const z=(threshold-1.2)/4
   name('有界分布・越堤機率','Bounded tail · chance of crossing',911,67,24,blue,544)
   line([657,467],[1184,467],quiet,2)
   p.trace(at,k,blue,4);glow(at(k),gold)
   for(const u of [0,z,1])txt(fmt(1.2+4*u,2),at(u)[0],502,21,quiet,88)
   txt('X  (m)',908,560,23,quiet,156)
   fade(ease(q,57.78,58.22),()=>{
     p.bracket(plus(at(z),0,-82),plus(at(1),0,-82),wine,3.4)
     p.guide(plus(at(z),0,-82),at(z))
     txt('P = '+probability(plan(9).probability),987,239,25,wine,392)
     p.spark(plus(at(z),0,-82),plus(at(1),0,-82),ease(q,58.19,59.05))
   })
 })
}
// A linear cost axis for the three contenders, shared by both tail models.
function contest(p,q,opts=defaults,fixed=false){
 const {name,txt,fade,line,guide}=p
 const f=fixed?opts.tail:ease(q,60.08,61.04),pre=fixed?1:ease(q,59,59.7)
 const A=[7,8,9].map(i=>plan(i,{...opts,tail:0})),B=[7,8,9].map(i=>plan(i,{...opts,tail:1}))
 const scale=max(900,...B.map(r=>r.total*1.08))
 const X=x=>668+513*x/scale
 const ws=[1-f,f]
 for(let j=0;j<2;j++){
   const col=j?wine:blue
   const b=747+j*297
   p.line([b-110,57],[b+110,57],col,1+5*ws[j],j?[10,5]:[])
   txt(j?'ξ = +0.1':'ξ = −0.1',b,98,26,col,234)
 }
 for(const [j,{i,wall,wet,total}] of A.entries()){
   const y=214+j*111,b=mix(total,B[j].total,f),x=X(b*pre)
   const alpha=fixed?0:span(q,59.95,60.32,62.5,63.02)
   fade(alpha,()=>{
     guide([X(total),y-18],[X(B[j].total),y-18])
     p.arc([X(total),y-18],6,blue,2)
   })
   line([668,y],[x,y],wet?teal:wine,5.5);mark(p,i,[x,y],9)
   txt(wall+' m',614,y-3,23,quiet,65)
   if(wet)reed(p,651,y+5)
   const label=fixed||f<.00001||f>.99999
   if(label)fade(pre,()=>txt(money(b),min(1146,x+58),y-45,23,wet?teal:wine,171))
   if((f<=.001&&j===0)||(f>=.999&&j===2))p.arc([x,y],17,gold,2.8)
 }
 // The highlight traverses both shape signs before the last question.
 if(!fixed)p.roller(q,62,63.04,t=>[747+297*t,57-18*sin(t*PI)],gold,5)
 name('積分重算・三個方案','Integrated costs · three plans',921,542,22,ink,480)
 txt(opts.rate+'%',1185,544,22,quiet,73)
}

function limits(p,v){
 const {q}=v,{fade,line,txt,name,glow,trace,path}=p
 fade(1-ease(q,64.8,65.06),()=>{
   const f=ease(q,63.2,64.13)
   name('哪一條符合本地資料？','Which tail fits local data?',906,64,26,ink,562)
   const base=t=>[658+t*501,471-57*quantile(1-10**(-3.1*t))]
   const alt=t=>[658+t*501,471-57*quantile(1-10**(-3.1*t),1)]
   trace(base,1,blue,3.5);trace(alt,1,wine,3.5,[7,6])
   for(let i=0;i<9;i++){
     const t=(i+1)/10
     const pt=plus(pair(base(t),alt(t),.5),0,12*sin(i*7))
     fade(ease(q,64+i*.054,64.35+i*.064),()=>p.arc(pt,7,gold,2.5))
   }
   p.roller(q,63.11,64.18,u=>pair(base(u),alt(u),f))
   name('空心點為示意','Hollow dots are illustrative',907,550,22,quiet,496)
 })
 fade(span(q,65.06,65.38,67.83,68.05),()=>{
   const h=ease(q,65,65.95),a=ease(q,66,66.86),sum=ease(q,67,67.87)
   const pt=(t,j=0)=>[655+518*t,470-164*(sea(50*t)*(1+.2*h*j)+a*1.2)]
   name('示意範圍・未校準','Illustration without calibration',914,73,25,ink,563)
   line([655,470],[1189,470],quiet,2)
   path([...seq(40,i=>pt(i/39,-1)),...seq(40,i=>pt(1-i/39,1))],blue+'38',0,true)
   trace(t=>pt(t),1,blue,3.7)
   glow(pt(1),blue)
   fade(1-ease(q,67,67.36),()=>{
     txt('± '+fmt(20*h,0)+'%',790,168,27,blue,210)
     txt('+ '+fmt(a*1.2,1)+' m',1044,168,27,wine,245)
     txt('50 yr',1150,510,22,quiet,121)
   })
   fade(sum,()=>{
     const colors=[wine,plum,teal]
     colors.forEach((c,j)=>trace(t=>plus(pt(t),0,sum*(15*sin(11*t+q*(j+1))+11*sin((j+3)*t*7))-27*j),sum,c,2.9,[6,5]))
     txt('S + X + T + W',831,375,29,wine,321)
     p.pulse(pt(sum),sum,wine)
   })
 })
 fade(ease(q,68.05,68.4),()=>{
   name('示意街道・沒有地區數據','Example streets without local data',908,69,24,quiet,598)
   // Fluid follows the two drawn street profiles. No hydrodynamic inference.
   const front=track(q,[[68,0],[69,.67],[69.92,.91],[70.72,.72],[71.54,.1],[72,0]])
   for(let j=0;j<2;j++){
     const bottom=280+204*j,grade=i=>j===0?15*i:60*i
     const pts=seq(5,i=>[665+118*i,bottom-grade(i)*.44])
     const level=bottom-front*67
     path([[625,bottom],...pts,[1170,bottom-grade(4)*.44],[1170,bottom+16],[625,bottom+16]],'#DCCBAF',0,true)
     for(let i=0;i<4;i++){
       const [x,y]=pts[i],r=28
       path([[x,y],[x,y-47],[x+r,y-63],[x+56,y-47],[x+56,y]],i===3?wine+'78':gold+'70',0,true)
       path([[x-3,y-47],[x+r,y-63],[x+59,y-47]],i===3?wine:gold,3.4)
       if(i===3){
         line([x+18,y-30],[x+38,y-30],paper,6)
         line([x+28,y-40],[x+28,y-20],paper,6)
       }else line([x+27,y],[x+27,y-28],quiet,9)
       for(let k=0;k<i+1;k++){
         const pt=[x+66+11*k,y-8]
         line(pt,plus(pt,0,-10),quiet,3);p.dot(plus(pt,0,-16),4,quiet)
       }
     }
     const n=min(4,front*67/(j===0?6.6:26.4))
     path([[625,level],[665+n*118,level],[665+n*118,bottom-grade(n)*.44],[665,bottom],[625,bottom]],blue+'66',0,true)
     line([625,level],[665+n*118,level],blue,2.6)
     glow([665+n*118,level],blue,5)
   }
   p.roller(q,70,71.32,u=>[705+350*u,386-76*u-28*sin(u*PI)],gold)
   p.roller(q,71,72,u=>pair([1055,309],landing,u),gold)
   fade(ease(q,69,69.34),()=>name('居民與關鍵服務','Residents and essential services',902,554,22,quiet,519))
 })
}
function body(p,q){
 if(q>71.96)q=71.96+.04*ease(q,71.96,71.998)
 const v=sample(q)
 // Link the integral and display of S to the same simulation clock.
 if(q>=6&&q<=7)v.S=sea(50*ease(q,6,7))
 if(q>=33.36&&q<=34.75)v.S=sea(50*ease(q,33.36,34.75))
 if(q>=39.12&&q<=40)v.S=sea(50*ease(q,39.12,40))
 coast(p,v);readGauge(p,v)
 const sections=[climate,tails,loss,choices,accounting,ledger,compare,limits]
 for(const [j,fn] of sections.entries()){
   const start=9*j,end=start+9
   const alpha=(j?ease(q,start-.06,start+.18):1)*(1-ease(q,end-.26,end-.06))
   p.fade(alpha,()=>fn(p,v))
 }
 p.fade(span(q,59,59.27,62.79,62.95),()=>contest(p,q))
}
function experiment(p,a){
 const {S,X,all,selected,first}=inspect(a)
 const v={S,X,q:0,h:a.wall,w:a.wet}
 coast(p,v)
 p.txt('h = '+a.wall+' m',178,59,29,wine,209)
 p.txt('S = '+fmt(S,4)+' m',441,59,25,blue,219)
 p.txt('X₉₉ = '+fmt(X,3)+' m     H = '+fmt(S+X*attenuation(a.wet),3)+' m',298,515,24,blue,508)
 p.txt('P(H > h) = '+probability(selected.probability),298,561,25,wine,511)
 // All 10 choices on a log scale, including the two endpoints of the tested tail comparison.
 const x=i=>655+i*57.5,y=b=>470-93*Math.log10(b/100)
 p.name(a.tail?'厚尾・積分重算':'有界尾部・積分重算',a.tail?'Heavy tail · integral':'Bounded tail · integral',897,64,24,ink,527)
 p.txt('ξ = '+(a.tail?'+':'−')+'0.1     r = '+a.rate+'%',912,123,24,quiet,369)
 for(const c of [1e2,1e3,1e4,1e5]){p.guide([654,y(c)],[1190,y(c)]);p.txt(c<1e3?'$100M':'$'+(c/1e3)+'B',600,y(c),20,quiet,88)}
 for(const {i,total,wall,wet} of all){
   const pt=[x(i),y(total)]
   p.line([x(i),479],pt,wet?teal+'6F':wine+'6F',4)
   mark(p,i,pt,7)
   if(wet)reed(p,x(i),500,.67)
   if(i===first.i)p.arc(pt,14,gold,3)
   if(i===selected.i)p.arc(pt,21,plum,3)
   if(!wet)p.txt(wall+' m',x(i)+29,524,20,quiet,100)
 }
 p.txt('◯  '+money(selected.total),755,571,23,plum,292)
 p.txt('min  '+money(first.total),1068,571,23,gold,295)
}
export function answer(g,lang,r){
 const p=tools(g,lang)
 if(r<=0){body(p,72);return}
 const T=track(r,[[0,1.642],[.5,2],[.69,2],[.93,2.01],[1,2.01],[1.64,sea(50)+.8*q99],[2,sea(50)+.8*q99],[2.53,sea(50)+.8*other]])
 const w=ease(r,1,1.65),X=(T-sea(50))/attenuation(w)
 const v={q:72+min(r,3.77),S:sea(50),X,h:2+ease(r,1,1.71)+ease(r,2.4,2.93),w}
 coast(p,v);readGauge(p,v)
 p.fade(span(r,0,.18,.97,1.17),()=>{
   const d=max(0,T-v.h)
   p.name('越堤損失','Loss above the crest',903,158,30,wine,536)
   p.txt(d>0&&d<.00005?'0 < d < 0.01 cm':'d = '+fmt(d*100,2)+' cm',905,284,40,ink,533)
   p.txt(money(damage(d)),905,407,42,blue,528)
   p.pulse(landing,ease(r,.5,.98),wine)
 })
 p.fade(ease(r,1.03,1.36),()=>{
   p.name('兩次積分重算・4%','Two integrations at 4%',904,74,25,ink,527)
   for(let j=0;j<2;j++){
     const k=ease(r,j+1.13,j+1.86),col=j?wine:blue
     const y=254+151*j
     p.fade(k,()=>{
       p.txt('ξ = '+(j?'+':'−')+'0.1',690,y-50,25,col,163)
       p.line([620,y],[620+516*k,y],col,3,j?[7,5]:[])
       p.glow([620+516*k,y],gold,6)
       p.txt((3+j)+' m',877,y-51,27,teal,122)
       reed(p,930,y-41)
       p.txt(money(plan(j?9:7,{...defaults,tail:j}).total),1089,y-50,26,col,218)
     })
   }
   p.fade(ease(r,3,3.62),()=>p.name('虛構城鎮・仍需本地證據','Fictional town · local evidence needed',911,531,23,quiet,597))
 })
}
export function draw(g,s){
 const p=tools(g,s.lang)
 if(s.params)return experiment(p,{...defaults,...s.params})
 body(p,9*s.chapter+s.cue+s.u)
}
export const lab={
 title:['換一條風暴潮尾巴','Change the surge tail'],
 intro:['固定其餘參數，切換形狀參數的符號。水柱顯示第 50 年風暴潮第 99 百分位，紫圈標示所選方案，金圈標示總成本最低者。菱形代表濕地。','Flip the sign and hold other inputs fixed. Water shows the 99th percentile in year 50. Purple marks your selection, gold the lowest total. Diamonds include marsh.'],
 chapter:6,
 controls:[
  {key:'wall',label:['堤高（米）','Wall (m)'],min:0,max:4,step:1,value:3},
  {key:'wet',label:['濕地','Marsh'],options:[[0,'無','Off'],[1,'有','On']],value:1},
  {key:'tail',label:['分布形狀','Tail shape'],options:[[0,'程式 ξ = −0.1','Code ξ = −0.1'],[1,'文章 ξ = +0.1','Text ξ = +0.1']],value:0},
  {key:'fast',label:['每年增溫','Warming per year'],options:[[0,'0.01°C','0.01°C'],[1,'0.04°C','0.04°C']],value:1},
  {key:'rate',label:['折現率','Discount rate'],options:percent.map(n=>[n,n+'%',n+'%']),value:4}
 ],
 readout(params){
   const {selected:a,first:b}=inspect({...defaults,...params})
   const P=probability(a.probability)
   return [
    '第 50 年越堤機率 '+P+'，所選方案總成本 '+money(a.total)+'。十項中最低為 '+b.wall+' 米堤'+(b.wet?'配濕地':'')+'，共 '+money(b.total)+'。虛構城鎮的積分重算。',
    'Year 50 crossing chance '+P+'. Selected total '+money(a.total)+'. Lowest of ten is '+b.wall+' m'+(b.wet?' with marsh':' without marsh')+' at '+money(b.total)+'. Integrated model for a fictional town.'
   ]
 }
}
