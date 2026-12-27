// Two heat traces, one bead. q counts spoken cues internally, not elapsed model time.
import {T,B,kappa,defaults,clamp,reports,sensor,offsets,rate,mode,temp,truth,dt,curvature,residual,misfit,posterior,solve,fieldError,rms} from './data.mjs'
export const nativePalette=true
const {sin,cos,PI,min,max,abs,floor}=Math,tau=2*PI
const wine='#7A1E3A',blue='#155C8A',teal='#086C70',gold='#875607',ink='#231F23',quiet='#625055',paper='#FBF6E9',grid='#BBAFA1',plum='#514287'
const mix=(a,b,u)=>a+(b-a)*u,pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const plus=([x,y],dx,dy)=>[x+dx,y+dy],polar=(p,r,a)=>plus(p,r*cos(a),r*sin(a))
const ease=(q,a,b)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
const span=(q,a,b,c,d)=>ease(q,a,b)*(1-ease(q,c,d))
const fmt=(x,n=2)=>x.toFixed(n).replace('-','−')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))

export const landing=[640,242]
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

function track(t,k){
 for(let j=1;j<k.length;j++)if(t<k[j][0])return mix(k[j-1][1],k[j][1],ease(t,k[j-1][0],k[j][0]))
 return k.at(-1)[1]
}


const left=386,right=991
const field=(x,y)=>[78+616*x,396-230*y]
function title(p,z,e,x=left,color=ink){
 p.name(z,e,x,70,27,color,x===left?615:465)
}
function note(p,z,e,x=left,color=quiet){
 p.name(z,e,x,549,24,color,x===left?637:468)
}
function at(p,q,a,b,fn,d=.22){p.fade(span(q,a,a+d,b-d,b),fn)}
function label(p,q,a,b,z,e,x=left,col=ink){at(p,q,a,b,()=>title(p,z,e,x,col))}
function legend(p,q,a,b,z,e,x=left,col=quiet){at(p,q,a,b,()=>note(p,z,e,x,col))}
function rod(p,f=field){
 const a=f(0,0),b=f(1,0)
 p.line(a,b,grid,9)
 p.line(a,b,ink,1.6)
 for(let i=0;i<=16;i++){
  const v=pair(a,b,i/16)
  p.line(plus(v,0,-4),plus(v,0,i%4===0?12:5),i%4===0?ink:quiet,1.6)
 }
 for(const z of [a,b]){p.dot(z,9,ink);p.dot(z,5,paper)}
}
function stripe(p,f,at,col,t=1){
 for(let j=0;j<64&&j/64<t;j++){
   const x=(j+.5)/64,y=at(x)
   p.line(f(x,0),f(x,y),col+(y<0?'30':'19'),max(1,(f(1,0)[0]-f(0,0)[0])/64-1.6))
 }
}
function bead(p,f,x,v,col=gold,r=8){
 const a=f(x,v),b=f(x,0)
 p.line(b,a,col,2.5,[3,6]);p.dot(b,5,col);p.glow(a,col,r)
 return a
}
function curve(p,f,g,col=wine,width=5,t=1,dash=[]){
 p.trace(x=>f(x,g(x)),t,col,width,dash,128)
}
function motion(p,q,a,b,f,g,col=gold){
 p.roller(q,a,b,x=>f(x,g(x)),col)
}
function split(p,q){
 const narrow=ease(q,3.02,4.22)
 const f=(x,y)=>[mix(96+1088*x,78+616*x,narrow),mix(416,396,narrow)-mix(174,179,narrow)*y]
 const t=T*ease(q,2.25,5.91),g=x=>temp(x,B,t),h=x=>temp(x,-B,t)
 stripe(p,f,g,wine);rod(p,f)
 curve(p,f,g)
 p.fade(ease(q,1.95,2.2),()=>{
  const a=ease(q,1.96,2.24)
  curve(p,f,h,teal,4.5,a)
  p.fade(1-a,()=>p.glow(f(a,h(a)),teal,7))
 })
 const center=bead(p,f,.5,g(.5))
 p.pulse(center,ease(q,0,1.04),gold,15)
 p.fade(1-ease(q,2.88,3.37),()=>{
  p.name('合成熱棒  ·  哪一邊較暖？','Synthetic rod  ·  Which half was warmer?',640,74,28,wine,960)
  p.txt('x = ½      u = '+fmt(g(.5),3),640,536,31,gold,650)
 })
 for(const x of [0,1]){
  at(p,q,.86,2.63,()=>p.txt('0',f(x,0)[0],469,26,ink,55))
  p.pulse(f(x,0),ease(q,1.05+x*.18,1.89+x*.18),blue,10)
 }
 motion(p,q,.18,1.57,f,g,wine);motion(p,q,2.32,3.92,f,h,teal)
 label(p,q,3.45,6.53,'同一中央讀數','Same center reading',left,gold)
 at(p,q,3.47,6.56,()=>p.txt('u(½) = '+fmt(g(.5),3),left,548,30,gold))
 p.fade(span(q,3.97,4.38,6.14,6.7),()=>{
   const u=ease(q,3.98,5.04)
   for(const j of [1,2]){
    const a=j===1?blue:plum,w=j===1?1:B
    const line=x=>[789+406*x,(j===1?244:395)-113*w*mode(j,x,t)]
    const v=x=>pair(f(x,g(x)),line(x),u)
    p.fade(u,()=>p.line(line(0),line(1),grid,2.5))
    p.trace(v,1,a,4)
    p.roller(q,4+.33*(j-1),5.57+.35*(j-1),v,a)
    p.fade(u,()=>p.glow(v(.5),gold,6))
    p.fade(ease(q,5.02,5.15),()=>p.txt(j===1?'sin(πx)   ×   '+fmt(mode(1,.5,t),3):'sin(2πx)   ×   '+fmt(B*mode(2,.25,t),3),right,j===1?295:547,23,a,425))
   }
   label(p,q,4.35,5.11,'分解','Two components',right,blue)
   at(p,q,5.11,6.21,()=>p.txt('λ₂ = 4 λ₁',right,68,29,plum))
   p.pulse([992,395],ease(q,5.07,6.14),gold,9)
 })
}
function operator(p,q){
 label(p,q,6.6,10.27,'正向映射  ·  示意','Forward map  ·  schematic',left,wine)
 label(p,q,6.7,8.08,'一族溫度場','Family of temperature fields',right,teal)
 // Symbolic signal paths only. No learned parameter values are used.
 const f=x=>[86+391*x,295-64*sin(PI*x)-28*sin(2*PI*x+.66*(q-6))]
 p.line([86,344],[477,344],grid,3)
 p.trace(f,ease(q,6.14,7.11),wine,5)
 p.roller(q,6.79,8.32,f,wine)
 p.fade(ease(q,6.94,7.16),()=>p.txt('k(x)',284,406,30,wine))
 const a=[511,278],b=[748,278],d=[1044,278]
 p.tip(a,b,ink,3)
 p.glow(b,gold,6)
 p.spark(a,b,ease(q,7.12,7.92),wine)
 at(p,q,6.56,8.17,()=>p.txt('Gθ',628,224,36,ink))
 p.fade(1-ease(q,7.81,8.28),()=>{
   for(let j=0;j<6;j++){
     const v=x=>[793+355*x+j*8,333+16*j-159*temp(x,.6,.14+.09*j)]
     p.trace(v,ease(q,6.83+.076*j,7.67+.076*j),teal,4-j*.32)
     p.roller(q,6.78+.062*j,7.7+.062*j,v,teal,4)
   }
   p.txt('u(x,t)',right,491,28,teal)
 })
 p.fade(ease(q,8.2,8.55),()=>{
   const y=169
   const h=x=>x<.33?pair(b,[793,y],3*x):x<.67?pair([793,y],[996,y],(x-.33)/.34):pair([996,y],d,(x-.67)/.33)
   p.trace(h,ease(q,8.22,8.96),blue,3)
   for(let j=0;j<6;j++){
     const x=805+j*34,pt=[x,y-[32,18,52,22,36,13][j]*ease(q,8.2+.05*j,8.62+.05*j)]
     p.line([x,y],pt,blue,4);p.dot(pt,4,blue)
   }
   p.roller(q,8.25,9.16,h,blue,5)
   p.txt('ℱ⁻¹ R ℱ',896,225,24,blue,193)
   p.fade(ease(q,8.92,9.37),()=>{
     const l=x=>x<.26?pair(b,[789,407],x/.26):x<.74?pair([789,407],[998,407],(x-.26)/.48):pair([998,407],d,(x-.74)/.26)
     p.trace(l,1,teal,3)
     for(let j=0;j<6;j++)p.dot([804+j*35,407],5,teal)
     p.roller(q,8.91,9.76,l,teal,6)
     p.txt('W',895,452,25,teal)
   })
   p.arc(d,20,ink);p.dot(d,18,paper);p.txt('+',1044,277,30)
   p.fade(ease(q,9.48,9.84),()=>{
    p.tip([1066,278],[1110,278],ink);p.txt('σ',1132,276,34,ink)
    p.tip([1157,278],[1205,278],ink);p.spark([1059,278],[1207,278],ease(q,9.47,10.09),gold)
   })
   note(p,'頻域與逐點分支','Spectral and pointwise paths',right,blue)
   p.txt('v  →  σ(Wv + ℱ⁻¹ R ℱv)',left,546,29,ink,620)
 })
}

function inverse(p,q){
 const xAt=b=>right+194*b
 const b=track(q,[[10,B],[11.98,B],[13.33,-B],[13.84,-1],[15.29,1],[16.21,-.77],[17.57,0],[18.18,0],[18.99,-B],[19.85,B]])
 const g=x=>temp(x,b),h=x=>temp(x,-B)
 rod(p)
 stripe(p,field,g,wine)
 curve(p,field,truth,wine+'73',3,1,[6,7])
 curve(p,field,g,wine)
 motion(p,q,10.13,11.67,field,g,teal)
 const center=bead(p,field,.5,g(.5))
 p.pulse(center,ease(q,10.27,11.5),gold)
 title(p,'合成熱棒  ·  固定熱擴散率','Synthetic rod  ·  fixed diffusivity',left,wine)
 p.txt('B = '+fmt(b,2)+'      u(½) = '+fmt(g(.5),3),left,548,27,ink,600)
 p.fade(1-ease(q,12.82,13.17),()=>{
   p.txt('y = H u + ε',right,69,30,ink)
   p.txt('u(x,0) = sin(πx) + B sin(2πx)',right,546,25,ink,458)
   const y=x=>[792+x*394,315-102*B*sin(tau*x)]
   p.line([792,315],[1186,315],quiet,2)
   const a=x=>[792+x*394,315-102*b*sin(tau*x)]
   p.trace(a,ease(q,10.28,11.83),plum,5);p.roller(q,10.28,11.83,y,plum)
   p.fade(ease(q,11.05,11.47),()=>p.glow(a(.5),gold))
   p.spark(center,a(.5),ease(q,10.22,11.16),gold,5,-58)
 })
 p.fade(span(q,13.18,13.59,17.94,18.25),()=>{
   const penalty=ease(q,15.97,16.88)
   const a=v=>[xAt(v),403-201*(misfit(v)+penalty*v*v)]
   p.line([782,403],[1199,403],grid,2)
   p.guide([right,152],[right,401])
   for(const v of [-1,0,1])p.txt(fmt(v,0),xAt(v),443,24,ink)
   at(p,q,13.2,16,()=>p.txt('[ u(½) − y ]²',right,69,28,teal))
   at(p,q,16,18.26,()=>p.txt('[ u(½) − y ]² + λ B²',right,69,28,teal))
   p.trace(x=>a(x*2-1),ease(q,13.84,15.29),teal,5)
   const v=a(b)
   p.glow(v,wine,8)
   p.spark(center,v,ease(q,13.12,13.91),gold,6,-66)
   p.pulse(v,ease(q,17.4,18.08),wine,8)
   p.txt('B',right,495,23,ink)
   p.txt('λ = '+fmt(penalty),right,565,24,plum)
 })
 p.fade(ease(q,18.12,18.58),()=>{
  const x=.25,u=truth(x),v=h(x),s=ease(q,18.19,19.01)
  curve(p,field,h,teal,4,s,[7,6])
  const t=bead(p,field,x,g(x),gold)
  p.pulse(t,ease(q,18.11,18.89),gold)
  const y=m=>[right,443-399*m]
  for(const [val,col,x0] of [[u,wine,885],[v,teal,1097]]){
    const c=[x0,y(val)[1]]
    p.line([x0,443],c,col,9);p.glow(c,col);p.txt(fmt(val,3),x0,c[1]-44,26,col,149)
    p.txt(val===u?'B = +0.75':'B = −0.75',x0,474,24,col,198)
  }
  p.bracket(y(v),y(u),gold)
  p.glow(y(g(.25)),gold)
  p.spark(t,y(g(.25)),ease(q,18.34,19.07),gold,5,44)
  p.txt('u = '+fmt(g(.25),3),right,392,23,gold,158)
  title(p,'四分之一處  ·  兩個候選','Two candidates at x = ¼',right,plum)
  p.name('金點為目前值','Gold dot · current value',879,552,22,gold,249)
  p.txt('Δu = '+fmt(u-v,3),1122,552,26,ink,204)
 })
}
// Coarse and fine profiles always share the same observation time.
const resolutions=[4,8,16,64]
function gridMix(q,thresholds,fun){
 let v=fun(resolutions[0])
 for(let i=0;i<thresholds.length;i++)v=mix(v,fun(resolutions[i+1]),ease(q,thresholds[i],thresholds[i]+.48))
 return v
}
function crossGrid(p,q,thresholds,fn){
 for(let j=0;j<=thresholds.length;j++){
   const u=j?ease(q,thresholds[j-1],thresholds[j-1]+.48):1
   const v=j===thresholds.length?0:ease(q,thresholds[j],thresholds[j]+.48)
   p.fade(u*(1-v),()=>fn(resolutions[j]))
 }
}
function heatStrip(p,err,y=460,gain=1/.09){
 for(let i=0;i<96;i++){
   const x=(i+.5)/96,v=abs(err(x))
   p.line([78+x*616,y-10],[78+x*616,y+10],plum+'15',6)
   p.fade(clamp(v*gain),()=>p.line([78+x*616,y-10],[78+x*616,y+10],plum,6))
 }
}
function grids(p,q){
 const times=[23.98,24.92,25.45]
 const end=ease(q,25.97,26.6)
 const f=(n,x)=>temp(x,B,T,n)
 const base=x=>mix(gridMix(q,times,n=>f(n,x)),f(4,x),end)
 const gap=x=>f(64,x)-f(4,x)
 const adjust=ease(q,27.96,28.96)
 const g=x=>base(x)+adjust*gap(x)
 const h=x=>g(x)-truth(x)
 rod(p)
 curve(p,field,truth,wine,5)
 const sweep=ease(q,20.14,21.54)
 const a=x=>field(x,base(x))
 const c=x=>field(x,truth(x))
 p.path([...seq(129,j=>a(j/128*sweep)),...seq(129,j=>c((128-j)/128*sweep))],gold+'36',1,true)
 curve(p,field,g,teal,4,sweep,[9,5])
 p.roller(q,20.14,21.54,a,teal)
 p.fade(1-end,()=>crossGrid(p,q,times,N=>{
    for(let j=0;j<=N;j++)p.fade(ease(q,19.84+j/N*.88,20.33+j/N*.88),()=>p.dot(field(j/N,f(N,j/N)),N>16?3:6,teal))
 }))
 p.fade(end,()=>{
    for(let j=0;j<=4;j++)p.dot(field(j/4,f(4,j/4)),5,teal)
    curve(p,field,x=>f(4,x),teal+'88',3,1,[6,7])
    for(let j=0;j<=64;j++)p.dot(field(j/64,f(64,j/64)),3,plum)
 })
 title(p,'精確解  ·  網格近似','Exact and grid solutions',left,wine)
 legend(p,q,19.9,24.99,'酒紅為精確解，藍綠為網格解','Exact in red, grid in teal',left,teal)
 at(p,q,24.99,26.17,()=>{heatStrip(p,h);note(p,'絕對誤差  ·  0 至 0.09','Absolute error  ·  0 to 0.09',left,plum)})
 legend(p,q,26.17,30.16,'藍綠為粗網格，紫點為細網格','Teal coarse grid, purple fine nodes',left,teal)
 const x=track(q,[[20,0],[21.99,.25],[22.86,.25],[23.48,.5],[23.95,.25],[25.16,.25],[26.63,.89],[27.03,.05],[28.01,.94],[29,.14],[30,.83]])
 const low=field(x,g(x))
 bead(p,field,x,g(x),gold,6)
 p.fade(1-ease(q,25.83,26.22),()=>{
   label(p,q,19.89,22.88,'同一位置的溫度','At the same position',right)
   const r=t=>[791+t*403,398-289*truth(t)]
   at(p,q,20.05,23,()=>{
     p.trace(r,sweep,wine,4)
     p.trace(t=>[791+t*403,398-289*g(t)],sweep,teal,4,[7,5])
     for(let j=0;j<=4;j++)if(j/4<=sweep)p.dot([791+j/4*403,398-289*g(j/4)],6,teal)
     p.bracket(r(x),[791+x*403,398-289*g(x)],gold,3,8)
     p.spark(low,[791+x*403,398-289*g(x)],ease(q,21.88,22.95),gold,6,-67)
     p.txt('x = '+fmt(x,3)+'      |Δu| = '+fmt(abs(h(x)),4),right,464,23,gold,443)
   })
   at(p,q,23,26.18,()=>{
      title(p,'衰減率  ·  短波','Short-wave decay rate',right,blue)
      const ax=n=>796+92*resolutions.indexOf(n)
      const y=v=>321-34*v
      p.line([782,y(rate(2))],[1191,y(rate(2))],wine,3,[6,8])
      p.line([782,y(0)],[1191,y(0)],grid,2)
      p.txt('4κπ² ≈ '+fmt(rate(2),3),right,137,23,wine)
      for(const [i,N] of resolutions.entries()){
         p.fade(ease(q,[23,...times][i],[23,...times][i]+.48),()=>{
           const a=[ax(N),y(rate(2,N))]
           p.line([ax(N),321],a,teal,9);p.glow(a,teal,5)
           p.txt(fmt(rate(2,N),2),ax(N),362,22,ink,84)
           p.txt('N='+N,ax(N),425,22,teal,86)
         })
      }
      p.fade(1-ease(q,23.72,24.2),()=>{
        for(const t of [0,.25,.5])p.glow(field(t,f(4,t)),gold,6)
      })
   })
   p.txt('RMSE = '+fmt(rms(h),5),right,549,26,plum)
 })
 p.fade(ease(q,26.28,26.6),()=>{
   title(p,'成對修正  ·  已知細解','Paired correction  ·  fine run known',right,plum)
   const s=t=>[789+t*408,272-1450*gap(t)]
   p.line([789,272],[1197,272],grid,3)
   p.trace(s,ease(q,26.47,27.9),plum,5)
   p.fade(ease(q,27.89,28.09),()=>p.glow(s(x),gold,6))
   p.spark(low,s(x),ease(q,26.83,27.46),gold,5,-60)
   for(let j=0;j<9;j++)p.spark(s(j/8),field(j/8,g(j/8)),ease(q,27.94+j*.036,28.7+j*.036),plum,4,-67)
   p.txt('δ = u₆₄ − u₄',right,424,30,plum)
   p.txt('u₄ + '+fmt(adjust)+' δ',right,548,27,teal)
   motion(p,q,29,30.13,field,g,plum)
 })
}

const a1=mode(1,.5),a2=B*mode(2,.25)
const crest=Math.acos((Math.sqrt(a1*a1+32*a2*a2)-a1)/(8*a2))/PI
function physics(p,q){
 const d=.1*span(q,33.98,34.97,37.56,38.1)
 const x=track(q,[[30,.158],[31.28,crest],[32.49,crest],[33.85,.84],[34.85,.84],[35.97,.25],[40,.25]])
 const g=t=>truth(t)+d
 rod(p)
 stripe(p,field,truth,wine)
 curve(p,field,truth,wine,5)
 p.fade(span(q,33.97,34.24,37.87,38.13),()=>curve(p,field,g,plum,5))
 title(p,'熱方程  ·  內部檢查','Heat equation  ·  interior test',left,wine)
 const pos=bead(p,field,x,g(x),gold)
 p.fade(1-ease(q,37.76,38.05),()=>{
    // Draw the tangent and a moving chord through the same function.
    const h=.083+.034*cos(3.6*q)
    const slope=PI*(a1*cos(PI*x)+2*a2*cos(tau*x))
    const l=v=>g(x)+slope*(v-x)
    const y1=field(x-h,g(x-h)),y2=field(x+h,g(x+h))
    p.line(y1,y2,teal,3)
    p.line(field(x-h,l(x-h)),field(x+h,l(x+h)),gold,3)
    for(const v of [y1,y2])p.dot(v,5,teal)
    const dir=plus(pos,0,-64*dt(x))
    p.tip(pos,dir,blue,4)
    p.pulse(pos,ease(q,30.89,31.97),blue,9)
    p.txt('x = '+fmt(x,3)+'       u + '+fmt(d,3),left,548,27,wine)
 })
 for(const z of [0,1]){
   p.fade(span(q,34.08,34.53,37.86,38.06),()=>{
    const v=field(z,d)
    p.glow(v,plum);p.bracket(plus(v,z?-16:16,0),plus(field(z,0),z?-16:16,0),gold,3,4)
    const u=ease(q,35.98+.31*z,36.78+.27*z)
    p.fade(sin(PI*u),()=>p.arc(v,10+28*u,gold,3))
   })
 }
 p.fade(1-ease(q,37,37.33),()=>{
   p.txt('r = uₜ − κ uₓₓ',right,73,31,ink)
   for(const [j,v,col,name] of [[0,dt(x),blue,'uₜ'],[1,kappa*curvature(x),teal,'κ uₓₓ']]){
     const axis=853+276*j,Y=235-130*v
     p.line([axis,170],[axis,422],grid,2)
     p.line([axis,235],[axis,Y],col,11)
     p.glow([axis,Y],col)
     p.txt(name,axis,144,26,col,184)
     p.txt(fmt(v,3),axis,466,25,col,169)
     p.spark(pos,[axis,Y],ease(q,30.54+j,31.64+j),col,5,-44)
   }
   p.guide([802,235],[1180,235])
   p.line([853,235-130*dt(x)],[1129,235-130*dt(x)],gold,2,[6,6])
   p.txt('r = 0',right,546,31,teal)
 })
 p.fade(span(q,37.33,37.47,37.93,38.1),()=>{
    title(p,'三種檢查','Three checks',right)
    for(const [i,z,e,v] of [[0,'量度偏差','Reading gap',d],[1,'內部殘差','Interior residual',0],[2,'端點偏差','End gap',d]]){
      const y=191+126*i
      p.name(z,e,888,y,24,ink,242);p.txt(fmt(v,3),1122,y,27,v>0?plum:teal,152)
      p.line([1079,y+35],[1079+v*925,y+35],plum,4)
    }
 })
 p.fade(ease(q,38.11,38.49),()=>{
   const ts=[38.96,39.26,39.61]
   title(p,'精確解的離散殘差','Discrete test on the exact field',right,plum)
   p.txt('x = ¼     h = 1 / N',left,548,26,gold)
   const show=gridMix(q,ts,n=>1/n)
   for(const j of [-1,1]){
    const z=x+j*show,v=field(z,truth(z))
    p.line(pos,v,blue,3);p.glow(v,blue,5)
   }
   p.txt('uₓₓ ≈ (u₋ − 2u + u₊) / h²',right,147,24,blue,463)
   for(const [i,N] of resolutions.entries()){
     const y=227+89*i,r=abs(residual(.25,N))
     p.fade(ease(q,[38.13,...ts][i],[38.13,...ts][i]+.41),()=>{
       p.txt('N='+N,818,y,22,ink,99)
       p.line([885,y],[885+1150*r,y],teal,9);p.dot([885+1150*r,y],5,teal)
       p.txt(fmt(r,5),1156,y,22,teal,135)
     })
   }
   p.txt('|rₕ|',right,559,26,plum)
 })
}
// A unit-height density draws attention to width. A separate bracket is in B units.
function bell(p,a,likelihood=0){
 const r=posterior(a),x=b=>right+101*b
 const y=(b,m,s)=>[x(b),393-216*Math.exp(-.5*((b-m)/s)**2)]
 const f=z=>y(4.4*z-2.2,r.m,r.sd)
 p.line([x(-2.2),393],[x(2.2),393],ink,2)
 for(let i=-2;i<=2;i++){
   p.line([x(i),389],[x(i),399],ink,2);p.txt(fmt(i,0),x(i),424,21,ink,33)
 }
 p.trace(t=>y(t*4.4-2.2,0,1),1,grid,3,[6,5],132)
 p.path([[x(-2.2),393],...seq(221,j=>f(j/220)),[x(2.2),393]],teal+'22',1,true)
 p.trace(f,1,teal,4,[],256)
 p.fade(likelihood,()=>{
   const v=r.obs[1]
   p.trace(t=>v?y(t*4.4-2.2,(v.y-v.g)/v.h,a.sigma/v.h):y(0,0,1).map((z,i)=>i===0?x(t*4.4-2.2):z),1,blue,3,[6,5],220)
 })
 p.line([x(B),157],[x(B),394],wine,2,[4,6]);p.dot([x(B),393],5,wine)
 p.bracket([x(r.lo),472],[x(r.hi),472],plum,3,7)
 p.dot([x(r.m),472],6,teal)
 p.txt('B     95%  [ '+fmt(r.lo,3)+',  '+fmt(r.hi,3)+' ]',right,546,23,plum,453)
 return {r,x,y}
}
function obsPlot(p,a,fit=1){
 const r=posterior(a),g=x=>temp(x,r.m,T,a.N)
 stripe(p,field,truth,wine);rod(p)
 curve(p,field,truth,wine,5)
 p.fade(fit,()=>curve(p,field,g,teal,4.5,1,[9,6]))
 for(const {x,y} of r.obs){
   p.bracket(field(x,y-a.sigma),field(x,y+a.sigma),gold,3,13)
   bead(p,field,x,y,gold,6)
 }
 return g
}
function uncertainty(p,q){
 const noise=ease(q,43,43.9)
 const both=q>=43.01
 const s=track(q,[[40,.03],[47,.03],[47.95,.08],[48.52,.01]])
 const a={N:q<48.74?0:4,count:both?2:1,sigma:s,noise}
 const trans=1-span(q,42.74,42.97,43.05,43.31)-span(q,48.53,48.73,48.75,48.98)
 // Switch sensor set and resolution only when the corresponding estimate has faded out.
 const fit=ease(q,41.02,41.98)*trans
 const g=obsPlot(p,a,fit)
 const x=both?.25:.5,y=truth(x)+(both?.012*noise:0)
 const v=field(x,y)
 p.pulse(v,ease(q,40,41.02),gold,19)
 if(both)p.pulse(v,ease(q,43,44.11),gold,12)
 const offset=track(q,[[40,.5],[41,.5],[42.94,.5],[43.58,.25]])
 p.roller(q,42.65,43.65,t=>field(offset,truth(offset)),gold,6)
 motion(p,q,40.03,41.14,field,truth,wine)
 p.fade(trans,()=>p.txt('σ = '+fmt(s,3)+'      y = '+fmt(y,3),left,549,26,gold))
 p.fade(trans,()=>{
    title(p,a.N?'粗網格  ·  四格':'合成讀數  ·  精確正向解',a.N?'Coarse model  ·  four intervals':'Synthetic readings  ·  exact model',left,wine)
    p.fade(ease(q,40.2,41.12),()=>{
       const {r,x:pos,y:pt}=bell(p,a,span(q,42,42.3,45.67,45.95))
       p.roller(q,40.52,41.93,t=>pt(t*4.4-2.2,0,1),teal,6)
       p.roller(q,41.95,42.95,t=>[pos(t*4.4-2.2),177],blue,6)
       p.spark(v,[pos(r.m),177],ease(q,43.71,44.87),gold,6,34)
       p.roller(q,44.92,46.36,t=>pt(r.m+(t*2-1)*2.7*r.sd,r.m,r.sd),teal,6)
       p.pulse([pos(r.m),472],ease(q,46.07,46.94),teal,10)
       p.pulse([pos(B),393],ease(q,48.92,49.95),wine,9)
       p.txt('B̄ = '+fmt(r.m,3)+'      B* = 0.75',right,129,21,ink,407)
    })
    label(p,q,40,42,'先驗  ·  峰高歸一','Prior  ·  unit peak',right,teal)
    label(p,q,42,45.08,'藍虛線為似然  ·  峰高歸一','Dashed likelihood  ·  unit peak',right,blue)
    label(p,q,45.08,49.98,'後驗  ·  峰高歸一','Posterior  ·  unit peak',right,teal)
 })
 motion(p,q,45.73,47.03,field,g,teal)
 motion(p,q,49,50.12,field,g,teal)
}

function archive(p,q){
 // Method sketch. No fictitious sampled paths, calibration or run data.
 p.fade(1-ease(q,52.02,52.58),()=>{
  label(p,q,50,52.12,'文章描述的反演方法','Inverse methods in the study',left,wine)
  const source=[196,304],obs=[1070,304]
  p.txt('a',134,304,39,wine);p.glow(source,wine,9)
  p.txt('y',1131,304,39,gold);p.glow(obs,gold,9)
  for(const [j,z,e,col] of [[0,'伴隨優化','Adjoint optimization',wine],[1,'馬可夫鏈抽樣','Markov chain sampling',blue],[2,'集合卡爾曼更新','Ensemble Kalman update',teal]]){
   const t0=49.94+j*.51
   const path=x=>[196+874*x,304+158*(j-1)*sin(PI*x)]
   const z0=path(.5)
   at(p,q,t0,52.29,()=>{
      p.trace(path,ease(q,t0,t0+.73),col,3)
      p.name(z,e,z0[0],z0[1]+42,23,col,409)
      p.roller(q,t0,t0+.73,path,col,6)
      p.roller(q,t0+.6,t0+1.34,x=>path(1-x),gold,6)
   })
  }
 })
 p.fade(span(q,52.23,52.71,57.17,57.68),()=>{
   p.name('原文報告  ·  合成資料的正向均方誤差','Reported forward MSE  ·  synthetic data',640,68,28,wine,1006)
   const z=log=>251+90*(log+12)
   p.line([z(-12),426],[z(-2),426],ink,2)
   for(let i=-12;i<=-2;i++){
    const x=z(i)
    p.line([x,149],[x,426],grid,1.4,[3,7])
    p.line([x,426],[x,435],ink,2);p.txt(fmt(i,0),x,460,21,ink,72)
   }
   for(const [j,[name,en,mse,word]] of reports.entries()){
     const y=170+101*j,x=z(Math.log10(mse)),col=[wine,teal,plum][j]
     const t=[52.8,53.93,54.39][j]
     p.fade(ease(q,t,t+.35),()=>{
       p.fade(1-ease(q,57.02,57.34),()=>p.name(name,en,137,y,24,col,160))
       const u=ease(q,t,t+.67)
       p.line([z(-12),y],[mix(z(-12),x,u),y],col,4)
       p.glow([mix(z(-12),x,u),y],col,7)
       p.fade(ease(q,t+.53,t+.74),()=>p.txt(word,x+(j===0?140:-132),y-30,25,col,220))
       p.pulse([x,y],ease(q,55.02+.25*j,55.74+.25*j),col,10)
     })
   }
   p.txt('log₁₀ MSE',640,550,28,ink)
   legend(p,q,55.89,57.2,'未核實原始訓練紀錄','Original runs unverified',right,wine)
   p.roller(q,53.2,53.99,t=>[z(-11+t),426],gold,6)
   p.roller(q,56.08,57.24,t=>[z(-12+10*t),426],gold,6)
 })
 p.roller(q,51.87,52.95,x=>pair([1070,304],[251,426],x),gold,7)
 p.roller(q,57.02,57.86,x=>pair([1151,426],field(.5,truth(.5)),x),gold,7)
}
function fitCheck(p,q){
 const a=defaults,r=solve(a),g=obsPlot(p,a,ease(q,57.51,58.33))
 label(p,q,57.68,61,'合成熱棒  ·  真值與重建','Synthetic rod  ·  truth and fit',left,wine)
 legend(p,q,57.4,59.92,'酒紅為真值，藍綠為重建','Truth in red, fit in teal',left,teal)
 p.fade(ease(q,57.76,58.12),()=>{
   title(p,'兩種誤差','Two different errors',right,plum)
   const at=x=>[787+409*x,227-4550*(g(x)-truth(x))]
   p.line([787,227],[1196,227],grid,2)
   p.trace(at,ease(q,57.78,58.88),plum,4)
   p.roller(q,57.78,58.88,at,plum)
   p.txt('RMSE(u) = '+fmt(r.rmse,5),right,338,25,plum)
   p.fade(ease(q,58.27,58.81),()=>{
     p.line([788,439],[1192,439],grid,2)
     const z=b=>790+395*(b-.6)/.32
     p.bracket([z(B),439],[z(r.m),439],gold)
     p.dot([z(B),439],6,wine);p.dot([z(r.m),439],6,teal)
     p.txt('|ΔB| = '+fmt(abs(r.bias),5),right,542,26,gold)
     p.pulse([z(r.m),439],ease(q,58.59,59.58),teal,6)
   })
 })
 motion(p,q,57.35,58.67,field,truth,wine)
 motion(p,q,58.78,59.98,field,g,teal)
 p.fade(ease(q,59.01,59.46),()=>{
   for(let j=1;j<=7;j++){
    const x=j/8
    p.fade(ease(q,58.99+.095*j,59.29+.095*j),()=>p.arc(field(x,truth(x)),10,gold,2))
   }
 })
}
function finish(p,r){
 const h=x=>temp(x,-B),x=.5-.25*ease(r,.92,1.93),d=ease(r,1.91,2.72)
 const k=ease(r,2.8,3.96)
 const f=(u,v)=>[mix(78,94,k)+mix(616,1092,k)*u,396-230*v]
 rod(p,f)
 stripe(p,f,truth,wine)
 curve(p,f,truth,wine)
 p.fade(1-.55*d,()=>curve(p,f,h,teal,4.5,1,[8,6]))
 const a=bead(p,f,x,truth(x),gold),b=f(x,h(x))
 p.fade(ease(r,1.01,1.36),()=>{p.glow(b,teal,6);p.bracket(plus(a,-22,0),plus(b,-22,0),gold,3,5)})
 const cx=mix(left,640,k)
 p.name('合成熱棒  ·  兩個候選','Synthetic rod  ·  two candidates',cx,69,27,wine,623)
 p.txt('x = '+fmt(x,3)+'      Δu = '+fmt(truth(x)-h(x),3),cx,540,27,gold,578)
 p.fade(1-ease(r,2.69,2.97),()=>{
   const ax=y=>[right,461-y*341]
   p.line([right,128],[right,466],grid,3)
   for(const [j,v,col] of [[-1,truth(x),wine],[1,h(x),teal]]){
     const w=plus(ax(v),j*86,0)
     p.line(plus(ax(0),86*j,0),w,col,7);p.glow(w,col)
     p.txt(fmt(v,3),w[0],w[1]-48,25,col,147)
   }
   title(p,'預測讀數','Predicted readings',right)
   p.spark(a,plus(ax(truth(x)),-86,0),ease(r,1.9,2.6),gold,6,-36)
   p.fade(d,()=>{
      p.line([807,ax(truth(.25)+.012)[1]],[1174,ax(truth(.25)+.012)[1]],gold,2,[6,5])
      p.txt('y = '+fmt(truth(.25)+.012,3),right,547,27,gold)
   })
 })
 p.pulse(a,ease(r,2.01,3.13),gold)
 p.roller(r,2.88,3.92,t=>f(.25+.5*t,truth(.25+.5*t)),wine,6)
 p.pulse(b,ease(r,3.27,4.03),teal)
}
function experiment(p,a){
 const r=solve(a),g=obsPlot(p,a),x=a.probe,v=field(x,r.at)
 const err=fieldError(r.m,a.N)
 heatStrip(p,err,461,4)
 p.line(v,[v[0],472],plum,2,[3,5]);p.dot(v,5,plum);p.dot([v[0],461],6,plum)
 p.name('合成熱棒  ·  酒紅真值與藍綠重建','Synthetic rod  ·  red truth, teal fit',left,68,25,wine,636)
 p.txt('x = '+fmt(x,3)+'       |Δu| = '+fmt(abs(r.error),5),left,548,25,plum,635)
 bell(p,a)
 title(p,'後驗  ·  峰高歸一','Posterior  ·  unit peak',right,teal)
 p.txt('B̄ = '+fmt(r.m,3)+'      B* = 0.75',right,129,21,ink,407)
}
export const lab={
 chapter:4,title:['哪一支溫度計看得見短波？','Which thermometer sees the short wave?'],
 intro:['合成熱棒的 B 真值是 0.75。金點是讀數，短橫線標出上下各一個假設標準差。紫色條帶表示絕對溫度誤差，深色端為 0.25。右圖灰虛線為標準常態先驗，藍綠為後驗，酒紅線為真值。紫線標出模型的 95% 後驗區間。','Synthetic rod with true B = 0.75. Gold dots show readings with whiskers one assumed standard deviation either way. The purple strip maps absolute field errors from zero to 0.25. The gray dashed prior is standard normal. Teal shows the posterior, red marks truth and purple spans the model’s 95% posterior interval.'],
 controls:[
 {key:'N',label:['正向解的格數','Forward model intervals'],options:[[0,'精確解','Exact'],...[4,8,16,64].map(n=>[n,String(n),String(n)])],value:0},
 {key:'count',label:['感測器位置','Sensor locations'],options:[[1,'中央','Center'],[2,'中央與 ¼','Center and ¼'],[3,'中央、¼ 與 ¾','Center, ¼ and ¾']],value:2},
 {key:'noise',label:['固定讀數偏差','Fixed reading offsets'],options:[[1,'0、+0.012、−0.006','0, +0.012, −0.006'],[0,'無','None']],value:1},
 {key:'sigma',label:['假設雜訊標準差','Assumed noise deviation'],options:[.01,.03,.08].map(x=>[x,String(x),String(x)]),value:.03},
 {key:'probe',label:['量度重建誤差的位置','Inspect the field error at x'],options:[.125,.25,.375,.5,.625,.75,.875].map(x=>[x,String(x),String(x)]),value:.25}
 ],
 readout(a){
  const r=solve(a),sd=fmt(r.sd,4),m=fmt(r.m,4),e=fmt(r.rmse,5),v=fmt(r.at,5)
  return ['B 後驗平均 '+m+'，標準差 '+sd+'。95% 區間'+(r.covers?'涵蓋':'不涵蓋')+'真值。129 點的溫度均方根誤差為 '+e+'，選定位置的重建值為 '+v+'。','Posterior mean B is '+m+' with standard deviation '+sd+'. The 95% interval '+(r.covers?'contains':'misses')+' the truth. Field RMSE across 129 points is '+e+'. The selected fitted value is '+v+'.']
 }
}
function body(p,q){
 if(q>59.95)q=59.95+.05*ease(q,59.95,59.998)
 p.fade(1-ease(q,6.18,6.94),()=>split(p,q))
 at(p,q,6.34,10.34,()=>operator(p,q),.37)
 at(p,q,10.34,20.03,()=>inverse(p,q),.34)
 at(p,q,20.03,30.16,()=>grids(p,q),.32)
 at(p,q,30.16,40.11,()=>physics(p,q),.29)
 at(p,q,40.11,50.09,()=>uncertainty(p,q),.31)
 p.fade(ease(q,49.95,50.35)*(1-ease(q,57.78,58.04)),()=>archive(p,q))
 p.fade(ease(q,57.34,57.88),()=>fitCheck(p,q))
 for(const t of [10.34,20.03,30.16,40.11,50.05])p.fade(span(q,t-.34,t,t,t+.35),()=>{
   rod(p);curve(p,field,truth,wine)
 })
 for(const [t,a,b] of [[10.38,[1044,278],field(.5,truth(.5))],[20.03,field(.25,truth(.25)),field(0,0)],[30.16,field(.85,truth(.85)),field(.17,truth(.17))],[40.11,field(.25,truth(.25)),field(.5,truth(.5))],[50,field(.25,truth(.25)),[196,304]]]){
   p.roller(q,t-.34,t+.4,x=>plus(pair(a,b,x),0,-58*sin(PI*x)),gold,8)
 }
}
export function draw(g,s){
 const p=tools(g,s.lang)
 if(s.params)return experiment(p,{...defaults,...s.params})
 body(p,s.chapter*10+s.cue+s.u)
}
export function answer(g,lang,r){
 const p=tools(g,lang)
 if(r<=0)return body(p,60)
 p.fade(1-ease(r,.01,.44),()=>body(p,60))
 p.fade(ease(r,.44,.75),()=>finish(p,r))
 p.fade(span(r,.03,.44,.44,.75),()=>{rod(p);curve(p,field,truth,wine)})
 p.roller(r,.1,.81,x=>polar(field(.5,truth(.5)),21*sin(PI*x),tau*x),gold,8)
}
