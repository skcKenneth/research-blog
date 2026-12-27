// Two rulers. Only the three exclusion discs and method settings carry over to the five-stop illustration.
import {defaults,clamp,leg,table,solve,at,zones,pts,hubs,labels} from './data.mjs'
import {cloud,robustness,performance as runtimes,sensitivity,ablation,moments} from './data-records.mjs'
export const nativePalette=true
const {sin,cos,PI,min,max,abs,floor}=Math,tau=2*PI
const wine='#7A1E3A',blue='#155C8A',teal='#086C70',gold='#875607',ink='#231F23',quiet='#625055',paper='#FBF6E9',grid='#BBAFA1',plum='#514287'
const mix=(a,b,u)=>a+(b-a)*u,pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const plus=([x,y],dx,dy)=>[x+dx,y+dy],polar=(p,r,a)=>plus(p,r*cos(a),r*sin(a))
const ease=(q,a,b)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
const span=(q,a,b,c,d)=>ease(q,a,b)*(1-ease(q,c,d))
const fmt=(x,n=2)=>x.toFixed(n).replace('-','−')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))

const S=([x,y])=>[79+62*x,549-62*y],P=pts.map(S)
export const landing=P[0]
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


const mid=923,cols=[gold,teal,plum],base=solve(),wide=solve({radius:125}),short=solve({radius:125,metric:0})
const sample=base.edges[1][5],avg=sample.c/sample.d-1
const sel=base.trips.find(t=>t.code==='HDBCAEH')
const rnd=(q,a,b)=>clamp((q-a)/(b-a))
function square(p,r,k=11,c=gold){
 const a=seq(5,j=>polar(r,k*1.41,PI*.25+j*PI/2))
 p.path(a,paper,1,true)
 p.path(a,c,3)
 p.dot(r,k*.51,c)
}
function axes(p,k=1,halo=1,t=1){
 const {fade,line,dot,arc,txt,bracket}=p
 for(let i=0;i<=8;i++){
   const h=79+62*i,v=549-62*i
   line([h,53],[h,549],grid+(i%8===0?'CC':'55'),1.6)
   line([79,v],[575,v],grid+(i%8===0?'CC':'55'),1.6)
 }
 for(const [a,b,r] of zones){
   const center=S([a,b]),R=r*62*k
   fade(halo,()=>{for(let i=1;i<14;i++){
     const alpha=.26*Math.exp(-((i*2/62)**2)/.045)
     fade(alpha,()=>arc(center,R+2*i,wine,2.15))
   }})
   dot(center,R,'#F1DBD8')
   for(let j=-14;j<=14;j+=7){
     if(abs(j)>R-2)continue
     const h=Math.sqrt(R*R-j*j)*.707
     line(plus(center,.707*j-h,.707*j+h),plus(center,.707*j+h,.707*j-h),wine+'88',1.9)
   }
   arc(center,R,wine,2.6)
 }
 fade(t,()=>{bracket([79,576],[327-52,576],quiet,1.6,5);bracket([379,576],[575,576],quiet,1.6,5);txt('8 km',327,576,22,quiet)})
}
function marks(p,list=P,fadeH=1,light=0){
 const {dot,txt,fade,glow}=p
 list.forEach((r,i)=>{
  const col=i?blue:gold
  fade(i?1:fadeH,()=>{
    if(i){dot(r,11,paper);dot(r,7,blue)}else square(p,r)
    if(i===light)p.arc(r,16,col,2)
    const d=i===0?[-25,15]:i===5?[9,-24]:[0,-26],l=plus(r,...d)
    dot(l,14,paper);txt(labels[i],...l,21,col,28)
  })
 })
}
function route(p,model,trip,t=1,col=teal,animate=false,w=3.4){
 if(!trip||t<=0)return
 const points=trip.order.map(i=>S(model.nodes[i]))
 let left=clamp(t)*trip.d
 for(let j=0;j<6;j++){
   const leg=trip.links[j],a=points[j],b=points[j+1]
   const f=min(1,left/leg.d),end=pair(a,b,f)
   p.line(a,end,col,w)
   if(f>.56)p.tip(pair(a,b,.43),pair(a,b,.55),col,2.3,9)
   if(left<=leg.d+1e-8||j===5){
     if(animate){
       p.line(pair(a,b,max(0,f-.12)),end,gold,4)
       p.dot(end,4,gold)
     }
     break
   }
   left-=leg.d
 }
}
function reveal(p,a,b,t,col=teal,w=4){
 if(t<=0)return
 const c=pair(a,b,t)
 p.line(a,c,col,w);p.dot(c,3.8,col)
}
function switchAt(p,q,t,f,g){
 p.fade(1-ease(q,t-.2,t),f)
 p.fade(ease(q,t,t+.2),g)
}
function tape(p,y,t,x,n,col,s=null,scale=1){
 p.line([704,y],[704+scale*t*x,y],col,7)
 const f=clamp(t)
 for(let i=0;i<n*f;i++)p.line([704+i*scale,y-8],[704+i*scale,y+8],col,1.6)
 p.dot([704+scale*t*x,y],7,col)
 if(s)p.fade(f,()=>p.txt(s,mid,y+40,26,col,518))
}
function one(p,q){
 const {name,line,fade,txt,arc,dot,trace,path,glow}=p
 const o=S(zones[0])
 name('五站示例','Five-stop example',mid,69,24,quiet,480)
 const h=ease(q,.85,1.93)*(1-ease(q,4.9,5.36))
 const a=pair(P[0],P[1],h*.36)
 if(h>0)line(P[0],a,wine,3,[7,6])
 p.fade(span(q,1.81,2,4.83,5.28),()=>p.cross(a,8,wine))
 p.pulse(P[0],q/1.03)
 p.pulse(P[1],q-.28,blue)
 p.pulse(o,(q-1.46)/1.72,wine,26)
 for(let i=0;i<3;i++)p.pulse(S(zones[i]),(q-2.89-i*.34)/1.22,wine,23)
 for(let i=1;i<6;i++)p.pulse(P[i],(q-3.9-i*.11)/1.03,teal,10)
 switchAt(p,q,4.8,()=>{
   const center=[mid,302],a=clamp(q/2.1),r=93
   for(let i=0;i<3;i++){
     const u=ease(q,.22*i,.77+.22*i)*(.2+.8*ease(q,2.6,4.3))
     arc(center,r+14+i*14,wine+'30',6,u,.23*q)
   }
   dot(center,r,'#F3DEDC');arc(center,r,wine,4)
   const start=[mid-212,461],end=pair(start,[mid+212,143],a*.317)
   p.line(start,end,wine,4,[8,8]);glow(start,gold,7);p.glow([mid+212,143],blue,7)
   fade(ease(q,1.88,2.21),()=>p.cross(end,11,wine))
   p.txt('H',mid-211,498,25,gold)
   p.txt('A',mid+247,143,25,blue)
   fade(ease(q,2.14,2.72),()=>name('禁飛區','No-fly zone',mid,303,26,wine,177))
   fade(ease(q,3.2,4.6),()=>txt('3 ×',mid,533,27,quiet))
 },()=>{
   const x=t=>699+439*t,j=clamp((q-4.8)/2.96)
   const G=t=>[x(t),412-230*Math.exp(-((.65*t)**2)/.045)]
   line([699,412],[1150,412],quiet,2)
   p.tip([699,412],[699,149],wine,2)
   const f=ease(q,4.87,6.28)
   if(f>0)path([[699,412],...seq(65,i=>G(f*i/64)),[x(f),412]],wine+'1F',1,true)
   trace(G,f,wine,4)
   const t=clamp((q-5.05)/2.87)
   const pt=plus(o,24.8+.65*62*t,0)
   line(plus(o,24.8,0),pt,gold,3)
   dot(pt,5,gold)
   p.guide([x(t),412],G(t));glow(G(t),gold,6)
   txt('5',666,181,24,wine)
   txt('0',678,435,21,quiet)
   txt('0.65 km',1115,451,21,quiet)
   fade(ease(q,5.81,6.41),()=>txt('σ = 0.15 km',960,195,26,plum))
   fade(ease(q,6.1,6.65),()=>{
     name('波動示意（放大）','Amplified schematic',1011,290,22,teal,354)
     trace(u=>[x(u),412-14*(sin(10*u)*cos(8*u)+sin(7*u))],ease(q,6.07,7.78),teal,2)
   })
   name('距邊界的距離','Distance from the rim',mid,532,23,quiet,471)
   fade(ease(q,7,7.9),()=>reveal(p,P[1],P[5],ease(q,7,7.9),teal,3))
 })
}
function two(p,q){
 const {fade,txt,name,line,path,glow}=p
 p.line(P[1],P[5],teal,3)
 const t=rnd(q,8,9.35)
 const r=rnd(q,9,11.57),i=min(99,floor(r*100))
 const x=j=>699+4.5*j, y=h=>372-h*56
 const h=ease(q,11.92,12.97),b=sample.samples
 name('A 到 E 的場值','Field values on A to E',mid,65,24,teal,515)
 p.dot(pair(P[1],P[5],t),4,gold)
 p.fade(1-ease(q,13,13.6),()=>{
   for(let j=0;j<=i;j++){
     const m=pair(P[1],P[5],j/99),v=mix(b[j],avg,h)
     p.dot(m,1.8,j===i?gold:teal)
     line([x(j),372],[x(j),y(v)],wine+'AD',3.4)
   }
   line([694,372],[1154,372],quiet,2)
   p.tip([694,372],[694,133],quiet,2)
   txt('U',657,154,25,wine)
   txt('A',695,402,23,teal);txt('E',1149,402,23,teal)
   p.fade(1-h,()=>{
     glow([x(i),y(b[i])],gold,5)
     txt((i+1)+' / 100',1032,150,24,quiet)
     const j=pair(P[1],P[5],i/99)
     const a=S(at(pts[1],pts[5],i/99).map(x=>.16*floor(x/.16)))
     p.fade(span(q,9.51,10,11.49,12),()=>{
       line(j,a,gold,2);p.arc(a,7,wine,2)
       const A=[714,500]
       p.path([A,plus(A,80,0),plus(A,80,-62),plus(A,0,-62),A],grid,2)
       const B=plus(A,(j[0]-a[0])*8,(j[1]-a[1])*6)
       p.dot(B,4,teal);p.tip(B,A,wine,2,8);p.glow(A,gold,5)
       name('讀左下角','Lower left node',989,468,22,wine)
     })
   })
   fade(h,()=>{
     p.line([694,y(avg)],[1149,y(avg)],gold,3)
     txt('Σ U / 100  =  '+fmt(avg,3),mid,476,32,wine)
   })
 })
 fade(ease(q,13.61,13.92),()=>{
   const u=ease(q,13.63,14.86),v=mix(sample.d,sample.c,u)
   tape(p,206,1,sample.d,sample.d,teal,'d = '+fmt(sample.d)+' km',72)
   tape(p,364,1,v,v,wine,null,72)
   // Show the calculated cost and its coefficient together, once the ruler has finished stretching.
   fade(ease(q,14.86,15.02),()=>{
     txt('C = '+fmt(sample.c),mid,404,26,wine,518)
     txt('C = d × (1 + '+fmt(avg,3)+')',mid,519,30,ink)
   })
   p.roller(q,14.87,15.94,r=>[704+sample.c*72*r,364],gold,6)
 })
}
function three(p,q){
 const {txt,name,line,fade}=p
 p.line(P[1],P[5],teal,3)
 const A=ease(q,16,16.93),B=ease(q,17,17.92),C=ease(q,18,18.91)
 const terms=[200*A,50*B,72*C],power=terms.reduce((a,b)=>a+b)
 let left=698
 name('功率與耗電','Power and energy',mid,65,25,quiet)
 terms.forEach((x,i)=>{
   const to=left+x*1.4,c=[teal,plum,wine][i]
   if(x>0)fade(clamp(x/8),()=>line([left,205],[to,205],c,17))
   fade([A,B,C][i],()=>txt(fmt(x,0),(left+to)/2,166,24,c))
   left=to
 })
 txt('P = '+fmt(power,0)+' W',mid,262,32,ink)
 const x=ease(q,21.28,22.84),v=mix(sample.d,sample.c,x)
 switchAt(p,q,19.85,()=>{
   fade(A,()=>txt('200',729,391,29,teal))
   fade(B,()=>txt('+ 50 × 1',881,391,29,plum))
   fade(C,()=>txt('+ 0.02 × 60²',1087,391,28,wine))
   p.roller(q,18.79,19.84,u=>[698+u*450.8,205],gold,6)
   fade(ease(q,17,17.8),()=>txt('1 kg    ·    60 km/h',mid,515,26,quiet))
 },()=>{
   const val=v*322/60
   txt(fmt(v)+' / 60   ×   322',mid,341,29,plum)
   tape(p,425,1,val,0,x>.5?wine:teal,'≈ '+fmt(val)+' Wh',13.4)
   p.roller(q,19.88,21.29,u=>pair(P[1],P[5],u),gold,3.3)
   p.fade(ease(q,22.9,23.38),()=>name('按評分估算','Score-based estimate',mid,547,23,wine,441))
   p.roller(q,22.81,23.95,u=>[704+u*val*13.4,425],gold,5)
 })
}

function assignment(h){
 return pts.slice(1).map(a=>h.map((b,i)=>({i,...leg(a,b)})).filter(r=>r.ok).sort((a,b)=>a.c-b.c)[0])
}
const assigns=assignment(hubs)
const rank=[...cloud].sort((a,b)=>a[6]-b[6])
const center=seq(6,i=>rank.slice(0,4).reduce((v,row)=>v+row[i]/4,0))
const hubList=x=>seq(3,i=>x.slice(2*i,2*i+2))
const demoCMA=rank.map(row=>assignment(hubList(row)))
function four(p,q){
 const {name,line,txt,fade}=p
 const gone=1-ease(q,27.62,28.3)
 name('五站示例','Five-stop example',mid,65,24,quiet)
 for(let i=1;i<3;i++)fade(ease(q,24+.18*i,24.61+.18*i)*gone,()=>square(p,S(hubs[i]),11,cols[i]))
 let total=0
 assigns.forEach(({i,c},j)=>{
   const u=ease(q,24.94+j*.22,25.31+j*.22)
   total+=u*c
   fade(gone,()=>{
     const a=P[j+1],b=S(hubs[i]),col=cols[i]
     reveal(p,a,b,u,col,2.9)
     const v=165+j*57
     fade(u,()=>{txt(labels[j+1],683,v,23,col);txt(fmt(c),1147,v,24,col)})
     reveal(p,[731,v],[731+c*62,v],u,col,6)
     p.spark(a,b,rnd(q,26+j*.1,26.62+j*.1),col,4)
   })
 })
 fade(gone,()=>{
   txt('Σ min C = '+fmt(total),mid,507,28,ink)
   p.pulse(P[0],q-26.93,gold)
 })
 fade(ease(q,28.32,28.61),()=>{
   const s=rnd(q,28.31,31.9)
   route(p,base,base.best,s,teal,true)
   const t=ease(q,29,30.3)
   const u=ease(q,30.17,31.25)
   for(let i=0;i<120;i++){
     const a=[698+31.6*(i%15),148+32*floor(i/15)]
     const b=[780+56*(i%6),161+40*floor(i/6)]
     const f=ease(t,i/152,i/152+.2)
     const g=ease(u,i/245,i/245+.49)
     fade(f*(i>=36?1-g:1),()=>p.dot(pair(a,i<36?b:a,g),7,i<36?teal:quiet))
   }
   txt(base.best.code.split('').join('   '),mid,459,28,teal)
   fade(1-ease(q,30,30.42),()=>txt('5 × 4 × 3 × 2 × 1 = 120',mid,533,28,ink))
   fade(ease(q,30.42,30.8),()=>txt('36 / 120',mid,533,32,wine))
   p.pulse(P[0],q-30.95,gold)
 })
}
function five(p,q){
 const {fade,line,txt,name,glow}=p
 const origin=[4,4,3.2,4.8,4.8,3.2],xy=r=>[928+(r[0]-4)*174,311-(r[1]-4)*153]
 const hot=(q-33.3)*3.23
 name('首輪抽樣・五站示例','First draw · five stops',mid,64,23,quiet,500)
 const h=ease(q,32,33.19),m=ease(q,36.39,37.21),end=1-ease(q,39.11,39.88)
 fade(end,()=>{
   const selected=min(8,max(0,floor(hot)))
   for(let j=0;j<3;j++){
     const b=S(hubList(origin)[j])
     const a=S(hubs[j])
     fade(j===0?1:h,()=>square(p,pair(a,b,h),9,cols[j]))
   }
   const x0=xy(origin)
   p.guide([706,311],[1149,311]);p.guide([928,126],[928,478])
   txt('x₁',1177,311,23,quiet);txt('y₁',929,110,23,quiet)
   const r=ease(q,37,38.86)
   p.fade(1-m,()=>p.arc(x0,85,grid,2,ease(q,32.1,33.29)))
   const ctr=pair(x0,xy(center),m)
   const f=a=>plus(ctr,(90+58*r)*cos(a*tau)+30*r*sin(a*tau),(85-26*r)*sin(a*tau)-14*r*cos(a*tau))
   fade(m,()=>p.trace(f,1,plum,2.4,[6,6]))
   p.roller(q,37.02,39.19,f,gold)
   for(const [j,row] of cloud.entries()){
     const t=ease(q,33+j*.061,33.61+j*.061)
     const a=pair(x0,xy(row),t)
     const winner=rank.indexOf(row)<4
     fade(t*(winner?1:1-.77*m),()=>{
       p.dot(a,winner?7:5,winner?teal:quiet)
       if(winner)fade(m,()=>line(a,ctr,teal+'77',2))
     })
     for(const [i,u] of hubList(row).entries()){
       const z=pair(S(hubList(origin)[i]),S(u),t)
       fade(t*(winner?1:1-.84*m),()=>p.dot(z,4,cols[i]))
     }
   }
   const switchToBest=ease(q,35.71,35.98)
   const pick=switchToBest>.5?rank[0]:cloud[selected]
   const id=rank.indexOf(pick)
   fade(span(q,33.48,33.9,36,36.38),()=>{
     glow(xy(pick),gold,7)
     for(let j=0;j<3;j++)square(p,S(hubList(pick)[j]),8,cols[j])
     for(const [j,a] of demoCMA[id].entries())line(P[j+1],S(hubList(pick)[a.i]),cols[a.i],2)
   })
   glow(ctr,gold,5)
   fade(m,()=>hubList(center).forEach((a,i)=>square(p,S(a),9,cols[i])))
   switchAt(p,q,33.41,()=>txt('(x₁, y₁)    (x₂, y₂)    (x₃, y₃)',mid,531,28,ink),()=>{
     switchAt(p,q,36.39,()=>txt('Σ min C = '+fmt(pick[6]),mid,526,28,teal),()=>{
       switchAt(p,q,37.56,()=>txt('4 / 9   →   ('+fmt(center[0])+', '+fmt(center[1])+')',mid,524,25,teal),()=>name('橢圓示意圖','Illustrative ellipse',mid,527,22,plum))
     })
   })
 })
}
function six(p,q){
 const {name,txt,fade,line}=p
 const j=clamp((q-46.01)*4,0,7.8)
 const trails=[3,4,5].map(n=>{
   let a=1
   for(let i=0;i<Math.ceil(j);i++)a=mix(a,min(1,max(.01,.5*a)+(n===3?0:1/base.best.c)),clamp(j-i))
   return a
 })
 const w=trails.map((a,i)=>a/base.edges[0][i+3].c**2)
 const sum=w.reduce((x,y)=>x+y)
 const f=ease(q,40.81,41.92),b=ease(q,42,42.72)
 const s=1-ease(q,42.87,43.25)+ease(q,46.09,46.36)
 fade(s,()=>{
   name('首站選擇','First stop',mid,69,24,quiet)
   for(const [i,v] of w.entries()){
     const z=[blue,plum,teal][i],r=175+98*i
     const scale=mix(trails[i],mix(v*4,v/sum,b),f)*ease(q,40+.2*i,40.45+.2*i)
     const start=[717,r],end=[717+295*scale,r]
     txt(labels[i+3],677,r,25,z)
     reveal(p,start,end,1,z,8)
     const a=pair(P[0],P[i+3],ease(q,40+.2*i,40.5+.2*i))
     line(P[0],a,z,1.9+4.8*scale)
     p.spark(P[0],P[i+3],rnd(q,46.35+.14*i,47.54+.16*i),z,4)
     switchAt(p,q,41,()=>txt('τ = 1',1117,r,23,z),()=>{
       switchAt(p,q,42.2,()=>txt(fmt(v,3),1117,r,23,z),()=>txt(fmt(100*v/sum,1)+'%',1117,r,24,z))
     })
   }
   if(q<44)txt('w = τ / C²       P = w / Σ w',mid,508,27,ink,510)
   else txt('0.01 ≤ τ ≤ 1      Δτ = 1 / '+fmt(base.best.c),mid,509,25,ink,545)
 })
 const final=base.trips.find(o=>o.code==='HEABCDH')
 fade(span(q,43.25,43.42,44.84,44.99),()=>{
   const t=track(q,[[43.25,0],[44,.72],[44.78,1]])
   route(p,base,final,t,teal,true)
   name('逐站扣除估算耗電','Subtract each leg',mid,69,24,quiet,498)
   let value=0,left=t*final.d
   final.links.forEach((b,i)=>{
     const u=clamp(left/b.d),a=[705+i*75,320],pt=plus(a,0,-19*u*b.c)
     left-=b.d;value+=u*b.c
     line(a,pt,i===5?wine:teal,12);txt(final.code[i+1],a[0],359,24,i===5?wine:teal)
   })
   txt(fmt(500-value*322/60)+' Wh',mid,484,30,ink)
 })
 fade(span(q,44.99,45.05,46,46.09),()=>{
   const f=ease(q,45.22,45.75)
   fade(1-f,()=>route(p,base,sel,1,wine))
   fade(f,()=>route(p,base,base.best))
   txt('2-opt',mid,104,30,ink)
   for(const [i,t] of [sel,base.best].entries()){
     const col=i?teal:wine,y=214+i*144
     txt(t.code.split('').join('   '),mid,y,27,col)
     txt('C = '+fmt(t.c),mid,y+55,26,col)
     const a=[735,y-41],b=[1111,y-41]
     p.line(a,pair(a,b,i?f:1-f),col,3.5)
   }
 })
}

function seven(p,q){
 const {line,name,txt,fade,guide}=p
 const x=i=>146+i*78,y=c=>461-23*(c-13),mean=moments[0]
 const t=ease(q,53.29,53.76)
 const u=ease(q,51.91,52.86)
 const toEnergy=a=>a*(t<.5?1:322/60),units=1-span(q,53.09,53.29,53.76,53.96)
 name('存檔・八組模擬','Archive · eight simulations',391,65,24,quiet,576)
 fade(1-ease(q,54.85,55.11),()=>{
   for(const [i,c] of [14,19,24].entries()){
     line([108,y(c)],[722,y(c)],grid,1.5,[5,7])
     fade(units,()=>txt(fmt(toEnergy(c),t<.5?0:1),74,y(c),20,quiet,66))
   }
   robustness.forEach(([j,c])=>{
     const z=(j===5||j===7)?wine:teal,v=ease(q,48+j*.1,48.68+j*.1)
     line([x(j),471],[x(j),mix(471,y(c),v)],z+'77',4)
     p.dot([x(j),mix(471,y(c),v)],8,z)
     txt(42+j,x(j),502,23,z)
     p.pulse([x(j),y(c)],(q-48.91-j*.17)/.92,z,4)
     p.pulse([x(j),y(c)],(q-51.02-(j===7?.35:j===5?0:40))/.86,z,6)
   })
   name('隨機種子','Random seed',397,556,21,quiet,381)
   fade(u,()=>{
     line([104,y(mean)],[104+610*u,y(mean)],gold,3)
     p.bracket([723,y(mean-u*moments[1])],[723,y(mean+u*moments[1])],gold)
   })
   p.roller(q,52.95,54.27,v=>[104+610*v,y(mean)],gold)
 })
 const r=1000
 fade(1-ease(q,50.78,51),()=>{
   name('抽出五站','Sampling five stops',r,119,23,quiet,418)
   const h=ease(q,49.6,50.75)
   for(let i=0;i<50;i++){
     const a=[852+i%10*33,212+floor(i/10)*43]
     const selected=i%10===2
     const b=[922+39*floor(i/10),489]
     const f=ease(q,48.5+i*.024,49.15+i*.024)
     p.fade(f,()=>p.dot(pair(a,b,selected?h:0),selected?7:5,selected?teal:grid))
   }
   p.fade(h,()=>txt('50 → 5',r,554,25,teal))
 })
 fade(span(q,51,51.26,54.8,55.11),()=>{
   switchAt(p,q,52,()=>{
     name('評分範圍','Score range',r,166,25,quiet)
     txt('14.28 — 24.10',r,293,34,wine,390)
   },()=>{
     name('平均值與標準差','Mean and standard deviation',r,138,23,quiet,425)
     fade(units,()=>txt(fmt(toEnergy(mean))+' ± '+fmt(toEnergy(moments[1])),r,257,33,gold,416))
     fade(1-units,()=>txt('× 322 / 60',r,218,27,plum))
     fade(units,()=>t<.5?name('等效公里','Equivalent km',r,350,24,quiet):txt('Wh',r,350,28,quiet))
     const v=ease(q,54.01,54.83)
     fade(v,()=>{
       line([830,435],[1170,435],teal,15);line([830,435],[830+v*340*robustness[5][2]/500,435],wine,15)
       txt('8 / 8     > 370 Wh',r,516,26,teal,408)
     })
   })
 })
 fade(ease(q,55.11,55.25),()=>{
   name('各自刻度','Separate scales',910,65,24,quiet,438)
   for(let j=0;j<2;j++){
     const z=j?plum:teal
     const mid=305+j*598
     txt(['CMA-ES','ACO'][j],mid,138,28,z)
     const a=runtimes.slice(8*j,8*j+8),factor=j?980:5
     for(const tick of (j?[0,.10,.20]:[0,20,40])){
       const y=403-tick*factor
       p.line([mid-216,y],[mid+216,y],grid,1.5,[5,6])
       txt(fmt(tick,j?2:0)+' s',mid+275,y,20,z,101)
     }
     for(let [v,i] of a){
       const f=ease(q,55.1+i*.039,55.61+i*.038)
       const x=mid-201+i*57,y=403-v*factor
       line([x,403],[x,mix(403,y,f)],z,8)
     }
     const m=a.reduce((s,r)=>s+r[0]/8,0)
     name('平均運算時間','Mean runtime',mid,477,23,quiet,464)
     txt(fmt(m)+' s',mid,552,28,z)
   }
 })
}
function eight(p,q){
 const {name,fade,txt,line}=p
 const arr=[0,3,4,1,2,5]
 name('存檔・平均值','Archived means',640,67,24,quiet,578)
 fade(1-ease(q,60.77,61.02),()=>{
   const title=[['原設定','Baseline'],['載荷加倍','Double load'],['容量減兩成','Capacity −20%'],['風速加五成','Wind +50%'],['風速減五成','Wind −50%'],['半徑加四分之一','Radius +25%']]
   txt('C',549,126,25,teal);txt('Wh',1000,126,25,wine)
   arr.forEach((r,j)=>{
     const y=185+73*j,t=[56.03,57,58,59,59.34,60][j],u=ease(q,t,t+.64)
     fade(u,()=>{
       name(...title[j],194,y,20,quiet,283)
       for(let idx=0;idx<2;idx++){
         const a=364+idx*442,c=idx?wine:teal,b=sensitivity[r][idx]
         line([a,y],[a+273,y],grid+'88',3)
         reveal(p,[a,y],[a+273*b/(idx?124:22),y],u,c,6)
         txt(fmt(b),a+331,y,23,c,106)
       }
     })
   })
 })
 fade(ease(q,61.02,61.2),()=>{
   const data=[['不倒序','MMAS'],['加倒序','MMAS + 2-opt'],['重新求解甲','Fresh solve A'],['重新求解乙','Fresh solve B']]
   const x=t=>357+(t-12)*44
   name('平均評分與一個標準差','Mean score and one standard deviation',644,134,23,quiet,721)
   for(const [j,[c,s]] of ablation.entries()){
     const y=219+j*89,k=j<2?teal:plum
     const h=ease(q,61+j*.16+(j>=2?.68:0),61.57+j*.16+(j>=2?.68:0))
     fade(h,()=>{
       name(...data[j],190,y,22,k,260)
       p.bracket([x(c-s*h),y],[x(c+s*h),y],k,3.2)
       p.glow([x(c),y],k,6)
       txt(fmt(c)+' ± '+fmt(s),1069,y,26,k,300)
     })
   }
   const r=ease(q,62.98,63.88)
   for(let j=0;j<4;j++){
     const a=[534+74*j,558]
     p.fade(r,()=>p.glow(a,plum,5))
     if(j)p.line(plus(a,-74,0),plus(a,-74*(1-r),0),plum,2,[5,6])
   }
 })
}
const touch=1+sample.clearance/.3
function compare(p,r,animate=true){
 const {txt,name,fade,line}=p
 
 const s=short.best,w=wide.best
 const metric=ease(r,1.12,2)
 name('半徑增四分之一・示例','Example · radii +25%',mid,66,24,quiet,539)
 for(const [j,t] of [s,w].entries()){
   const k=j?teal:wine,v=206+j*163
   const a=t.d,b=t.c
   txt(t.code.split('').join('  '),mid,v-39,24,k)
   const x=695+16*a,end=695+16*mix(a,b,metric)
   line([695,v],[x,v],k,8);line([x,v],[end,v],gold,8);p.dot([end,v],6,gold)
   txt('d  '+fmt(a)+' km',801,v+42,23,k,218)
   fade(metric,()=>txt('C  '+fmt(b),1060,v+42,23,gold,202))
   
   if(animate)p.roller(r,.04+j*.92,.98+j*.92,u=>[695+16*u*a,v],k,5)
 }
 const u=ease(r,2,2.68)
 switchAt(p,r,2,()=>txt('Δd = +'+fmt(w.d-s.d)+' km',mid,525,29,quiet),()=>{
   txt(fmt(short.wh)+'  →  '+fmt(wide.wh)+' Wh',mid,513,28,plum,517)
   fade(u,()=>name('模型估算','Model estimate',mid,562,21,quiet,396))
 })
}
function nine(p,q){
 const {txt,name,line,fade}=p
 const k=1+.25*ease(q,64.13,65.95)
 if(k<touch){
   fade(clamp((touch-k)*23),()=>route(p,base,base.best,1,teal))
 }
 fade(1-ease(q,66.85,67.1),()=>{
   
   const d=.3+sample.clearance
   name('A 與 E 的連線','The link from A to E',mid,71,23,quiet)
   const o=[920,281],radius=271*.3*k
   p.dot(o,radius,'#F1DBD8');p.arc(o,radius,wine,3)
   const y=281+271*d
   const f=clamp((touch-k)*19)
   fade(f,()=>line([712,y],[1148,y],teal,3))
   fade(1-f,()=>p.cross([920,y],11,wine))
   txt('r × '+fmt(k),mid,448,27,ink)
   fade(ease(q,66,66.76),()=>txt('36   →   20',mid,533,30,teal))
 })
 const b=ease(q,68.07,68.77)
 fade((1-b)*ease(q,67,67.19),()=>route(p,short,short.best,ease(q,67,67.97),wine,true))
 fade(b,()=>route(p,wide,wide.best,ease(q,68.09,69.77),teal,true))
 fade(span(q,67.1,67.31,69.78,70.04),()=>{
   name('半徑增四分之一・示例','Example · radii +25%',mid,66,24,quiet,539)
   for(let [j,t] of [short.best,wide.best].entries()){
     const c=j?teal:wine
     fade(j?b:1,()=>{
       const y=186+j*178
       txt(t.code.split('').join('   '),mid,y-39,26,c)
       line([690,y],[690+16*t.d,y],c,7)
       const u=ease(q,68.03,69.5)
       line([690+16*t.d,y],[690+16*mix(t.d,t.c,u),y],gold,7)
       txt(fmt(t.d)+' km',800,y+44,26,c)
       fade(u,()=>txt('C  '+fmt(t.c),1054,y+44,25,gold))
     })
   }
   fade(ease(q,69.07,69.61),()=>txt('Δd = +'+fmt(wide.best.d-short.best.d)+' km',mid,526,27,ink))
 })
 fade(ease(q,70.04,70.25),()=>{
   name('示例預算','Illustrative budget',mid,71,25,quiet)
   const x=t=>734+(t-140)*42
   for(const [i,m] of [short,wide].entries()){
     const y=193+150*i,c=i?teal:wine,b=ease(q,70.05+.21*i,70.67+.25*i)
     line([x(140),y],[x(150),y],grid,2)
     for(const t of [140,150])line([x(t),y-10],[x(t),y+10],quiet,2)
     const point=x(mix(140,m.wh,b))
     line([x(140),y],[point,y],c,3)
     p.dot([point,y],7,c)
     txt(fmt(m.wh)+' Wh',1070,y+48,27,c)
   }
   p.line([x(145),132],[x(145),411],gold,3,[6,7])
   txt('145 Wh',x(145),474,29,gold)
   for(const t of [140,150])txt(t+' Wh',x(t),474,24,quiet)
   fade(ease(q,71,71.74),()=>name('按評分估算','Score-based estimate',mid,551,22,quiet))
   p.pulse(S(zones[2]),q-71,wine,25)
 })
}

const options=(a,k='')=>a.map(v=>[v,v+k,v+k])
export const lab={
 chapter:8,
 title:['同一批包裹，哪條路勝出？','Which loop wins for the same five parcels?'],
 intro:['新設的五站示例。比較 120 個次序，正反向分開數。隱藏環帶只改顯示，禁飛區、網格和回程預算檢查始終生效。能耗按場評分估算。','New five-stop example. Compare 120 orders counting both directions. Hiding the halos only changes the display. Circle, grid and round-trip budget checks always apply. Energy uses the field score.'],
 controls:[
  {key:'hub',label:['出發樞紐','Depot'],value:1,options:options([1,2,3])},
  {key:'radius',label:['禁飛區半徑','No-fly radius'],value:100,options:options([100,125],'%')},
  {key:'metric',label:['排名準則','Rank by'],value:1,options:[[0,'幾何長度','Length'],[1,'場評分','Field score']]},
  {key:'payload',label:['固定載荷','Constant load'],value:1,options:options([1,2],' kg')},
  {key:'budget',label:['模型預算','Model budget'],value:500,options:options([90,125,145,500],' Wh')},
  {key:'halo',label:['懲罰環帶','Penalty halos'],value:1,options:[[1,'顯示','Show'],[0,'隱藏','Hide']]}
 ],
 readout(params){
   const v={...defaults,...params},a=solve(v),x=a.best
   const n=a.trips.length,k=a.count
   const j=fmt(abs(a.margin)),t=fmt(x.d),e=fmt(a.wh),s=fmt(x.c)
   if(!a.ok)return ['通過幾何和網格檢查有 '+n+' 個次序，但預算不足。最低估算耗電 '+e+' 瓦時，仍欠 '+j+' 瓦時。',n+' orders pass geometry and grid checks. None fits the budget. Minimum estimate '+e+' Wh, short by '+j+' Wh.']
   return ['有 '+n+' 個次序通過幾何和網格檢查，當中 '+k+' 個符合預算。'+x.code+' 長 '+t+' 公里，評分 '+s+'，估計耗電 '+e+' 瓦時，餘 '+j+' 瓦時。定速不停站約 '+t+' 分鐘。',n+' orders pass geometry and grid checks, '+k+' fit the budget. '+x.code+' covers '+t+' km in '+t+' min at constant speed without stops. Score '+s+', estimated '+e+' Wh, margin '+j+' Wh.']
 }
}
function experiment(p,v){
 const {name,txt,fade}=p
 const a=solve(v)
 axes(p,v.radius/100,v.halo)
 if(a.ok)route(p,a,a.best)
 marks(p,a.nodes.map(S))
 name('五站示例','Five-stop example',mid,62,24,quiet)
 txt(a.count+' / 120',mid,146,32,a.ok?teal:wine)
 if(a.ok){
   txt(a.best.code.split('').join('    '),mid,227,28,teal,513)
   txt('d = '+fmt(a.best.d)+' km',mid,297,28,v.metric===0?gold:quiet)
   txt('C = '+fmt(a.best.c),mid,361,28,v.metric?gold:quiet)
 }else{
   name('沒有符合預算的迴路','No loop fits the budget',mid,240,26,wine,519)
   name('最低估算耗電','Minimum energy estimate',mid,339,24,quiet,477)
 }
 txt(fmt(a.wh)+' / '+v.budget+' Wh',mid,448,30,a.ok?teal:wine)
 txt('Δ = '+fmt(a.margin)+' Wh',mid,531,29,a.ok?teal:wine)
}
const parts=[one,two,three,four,five,six,seven,eight,nine]
function body(p,q){
 if(q>71.95)q=71.95+.05*ease(q,71.95,71.998)
 const alpha=1-span(q,47.66,48,64,64.17)
 const k=1+.25*ease(q,64.13,65.95)
 p.fade(alpha,()=>axes(p,k,ease(q,3.9,5.45)))
 // Pass the focus across the new example / archive boundaries.
 for(let j=0;j<8;j++){
   const a=[146+j*78,471]
   const b=[79+62*(j+.5),549]
   p.roller(q,47.59+j*.022,48.29+j*.022,u=>plus(pair(b,a,u),0,-38*sin(u*PI)),teal,4)
   p.roller(q,55.6+j*.02,56.38+j*.02,u=>plus(pair([104+j*57,403],[364+33*j,185],u),0,-36*sin(u*PI)),teal,4)
   p.roller(q,63.61+j*.02,64.33+j*.02,u=>plus(pair([532+28*j,558],b,u),0,-32*sin(u*PI)),plum,4)
 }
 for(const [j,fn] of parts.entries()){
   const a=8*j,b=a+8
   const f=(j?ease(q,a,a+.13):1)*(j===8?1:1-ease(q,b-.14,b))
   p.fade(f,()=>fn(p,q))
 }
 p.fade(alpha,()=>marks(p,P,1-span(q,31.83,32.09,39.43,39.99),-1))
}
export function draw(g,s){
 const p=tools(g,s.lang)
 if(s.params)return experiment(p,{...defaults,...s.params})
 body(p,8*s.chapter+s.cue+s.u)
}
export function answer(g,lang,r){
 const p=tools(g,lang)
 if(r<=0)return body(p,72)
 const f=ease(r,.098,.24)
 p.fade(1-ease(r,.001,.097),()=>body(p,72))
 p.fade(span(r,.002,.098,.098,.24),()=>{axes(p,1.25);route(p,wide,wide.best);marks(p)})
 p.fade(f,()=>{
   const t=ease(r,1.02,1.83)
   axes(p,1.25)
   p.fade(1-t,()=>route(p,short,short.best,ease(r,.01,.96),wine,true))
   p.fade(t,()=>route(p,wide,wide.best,ease(r,1.03,2.87),teal,true))
   marks(p)
   compare(p,r)
   p.pulse(P[0],r-2.93,gold,16)
 })
}
