import {study} from './data.mjs'
const power=Object.freeze([-1.5,-1,-.5,0,.5,1,1.5,2])
const seq=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i))
const clamp=u=>Math.max(0,Math.min(1,u)),smooth=u=>clamp(u)**2*(3-2*clamp(u)),mix=(a,b,t)=>a+t*(b-a)
const abs=Math.abs,ln=Math.log,PI=Math.PI
const product=(v,a)=>v.reduce((r,x,i)=>r*x**a[i],1)
export const dimensions=(m,a)=>seq(3,j=>m.dim.reduce((v,row,i)=>v+row[j]*a[i],0))
const same=(v,w)=>v.every((x,i)=>x===w[i])
const libraries=study.map(m=>{
 const rows=seq(8**m.target.length,i=>seq(m.target.length,j=>power[Math.floor(i/(8**(m.target.length-1-j)))%8]))
 const levels=rows.map(a=>{
   const d=dimensions(m,a)
   const k=(m===study[1]?[0,2,1]:[0,1,2]).findIndex(j=>d[j]!==m.out[j])
   return k<0?3:k
 })
 const keep=rows.filter((_,i)=>levels[i]===3)
 return {rows,levels,keep}
})
export function library(b){return libraries[b]}
const units=[[1,1,1],[1,.01,1],[1,1,.001],[1,.01,.001],[.001,1,1]]
const labels=['kg · m · s','kg · cm · s','kg · m · ms','kg · cm · ms','g · m · s']
const names=[['阻力','Drag'],['單擺','Pendulum'],['擴散','Diffusion'],['無量綱','Unitless']]
const suffix=[' N',' s',' m','']
const fixed=(v,k=3)=>(abs(v)<.5*10**(-k)?0:v).toFixed(k).replace('-','−')
const small=v=>v===0?'0':abs(v)<.001||abs(v)>=10000?v.toExponential(2):fixed(v,abs(v)<.01?5:abs(v)<1?4:3)
const digits=x=>x.toFixed(6).replace(/\.?0+$/,'').replace('-','−')
const ratio=v=>'× '+digits(v)
const vec=v=>'('+v.map(digits).join(', ')+')'
const symbols=[['ρ','A','v','g'],['ℓ','g','m'],['D','t','c'],['Re','Pr','ζ']]
export function predict(b,id,u){
 const m=study[b],row=m.x[id],scales=m.dim.map(v=>product(u,v)),out=product(u,m.out)
 const x=row.map((v,i)=>v/scales[i])
 return m.fits.map(({coef,a})=>{
   const baseline=coef*product(row,a),changed=coef*product(x,a)
   const back=changed*out
   return {baseline,changed,back,scale:back/baseline,residual:ln(back/m.y[id]),x,scales,out}
 })
}
export function report({b,unit,id}){
 const pairs=seq(8,j=>predict(b,j,units[unit]))
 const errors=[0,1].map(k=>Math.sqrt(pairs.reduce((sum,a)=>sum+a[k].residual**2,0)/8))
 return {pairs,errors,focus:pairs[id-1],target:study[b].y[id-1]}
}
export const lab={
 chapter:2,title:['換單位，答案會變嗎？','Does the prediction travel?'],
 intro:['選一組八個模擬觀測，固定兩個擬合係數。改用另一組基本單位，然後把兩個預測換回原單位。先試單擺第 6 點的厘米和毫秒，再單改長度。橫軸顯示相對原預測的倍數。','Keep both fits fixed and convert each prediction back to its original units. Try centimeters and milliseconds on pendulum point 6. Then change length alone. Each dot shows a multiple of the same fit’s original prediction.'],
 controls:[
 {key:'b',label:['研究例子','Benchmark'],value:1,options:names.map(([z,e],i)=>[i,z,e])},
 {key:'unit',label:['質量、長度、時間','Mass, length, time'],value:3,options:labels.map((v,i)=>[i,v,v])},
 {key:'id',label:['觀測編號','Observation'],min:1,max:8,step:1,value:6}],
 readout(p){
   const {focus:f,errors:e,target:y}=report(p)
   const a=k=>small(f[k].back)+suffix[p.b]+' ('+ratio(f[k].scale)+')',t=small(y)+suffix[p.b]
   const rm=e.map(v=>fixed(v,4)).join(' / ')
   return ['模擬觀測 '+t+'。換回後，未篩選 '+a(0)+'，量綱篩選 '+a(1)+'。八點對數均方根誤差依次為 '+rm+'。','Simulated observation '+t+'. Converted back, raw '+a(0)+', filtered '+a(1)+'. Log RMSE across all eight observations in the same order is '+rm+'.']
 }
}

export const nativePalette=true
const paper='#FBF6E9',wine='#7A1E3A',ink='#231F23',grey='#625659',rule='#D0C0AE',gold='#875607',
  rose='#A12B4B',violet='#514287',teal='#086C70'



const starts=[0,15,30,48,58],pi=PI,sat=clamp
const {sin,cos,sqrt,log10}=Math
const at=(x,a,b)=>{const r=sat((x-a)/(b-a));return r*r*(3-2*r)}
const move=(a,b,r)=>a.map((z,j)=>mix(z,b[j],r))
const add=([x,y],u,v)=>[x+u,y+v]
const pick=(s,zh,en)=>s.lang==='zh'?zh:s.lang==='en'?en:zh+'  '+en
function state(s){
 const q=starts[s.chapter]+s.cue+sat(s.u)
 const S=(a,b)=>at(q,a,b),E=(a,b,c,d)=>S(a,b)*(1-S(c,d))
 const K=(...v)=>{for(let i=2;i<v.length;i+=2)if(q<=v[i])return mix(v[i-1],v[i+1],S(v[i-2],v[i]));return v.at(-1)}
 return {...s,q,S,E,K}
}
function fade(c,u,draw){if(u<.0002)return;c.save();const a=c.globalAlpha;c.globalAlpha=a*sat(u);draw();c.restore();c.globalAlpha=a}
function label(c,v,x,y,k=30,col=ink,align='center',math=false){
 c.font=math?'400 '+k+'px "Cambria Math","Microsoft JhengHei","Segoe UI Symbol",serif':
 '600 '+k+'px "Microsoft JhengHei","Segoe UI Symbol","Cambria Math",Arial,sans-serif'
 c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(String(v),x,y)
}
const eq=(c,v,x,y,k=35,col=ink,align='center')=>label(c,v,x,y,k,col,align,true)
const word=(c,s,zh,en,x,y,k=25,col=grey,align='center')=>label(c,pick(s,zh,en),x,y,k,col,align)
function path(c,pts,col=ink,w=3,pat=[]){
 if(pts.length<2)return
 c.beginPath();c.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
 if(!w){c.closePath();c.fillStyle=col;c.fill();return}
 c.lineWidth=w;c.strokeStyle=col;c.setLineDash(pat);c.stroke();c.setLineDash([])
}
const line=(c,a,b,col=grey,w=2,d=[])=>path(c,[a,b],col,w,d)
const guide=(c,a,b,col=grey,w=2)=>line(c,a,b,col,w,[5,7])
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function ball(c,p,col,r=6,w=0){
 if(r<=0)return;c.beginPath();c.arc(...p,r,0,2*pi)
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function glow(c,p,col=gold,r=7){
 for(const i of [3.3,2.4,1.7])ball(c,p,col+'16',r*i)
 ball(c,p,paper,r+2);ball(c,p,col,r)
}

function grad(c,a,b,k,l){
 const g=c.createLinearGradient(...a,...b)
 if(!g)return k
 g.addColorStop(0,k);g.addColorStop(1,l);return g
}
function arrow(c,a,b,col=wine,w=3,h=13){
 const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)
 if(n<.1)return
 const r=Math.min(.62,h/n),x=r*dx,y=r*dy
 line(c,a,add(b,-.6*x,-.6*y),col,w)
 path(c,[b,add(b,-x-.43*y,-y+.43*x),add(b,-x+.43*y,-y-.43*x)],col,0)
}
function ruler(c,a,b,col=gold,w=3){
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),x=7*Math.sin(angle),y=7*Math.cos(angle)
 line(c,a,b,col,w);for(const p of [a,b])line(c,add(p,-x,y),add(p,x,-y),col,w)
}



const sample=(f,n=112)=>seq(n+1,i=>f(i/n))
const hues=[wine,teal],methods=[['未篩選','Raw'],['量綱篩選','Filtered']]
const specimen=study[1],obs=5,[ell,grav,mass]=specimen.x[obs],period=2*PI*sqrt(ell/grav)
const originalPair=predict(1,obs,units[0]),converted=predict(1,obs,units[3])
function pin(c,p,j,r=10){
 if(j){
   rect(c,p[0]-r-2,p[1]-r-2,2*r+4,2*r+4,paper)
   rect(c,p[0]-r,p[1]-r,2*r,2*r,teal)
 }else{ball(c,p,paper,r+3);ball(c,p,wine,r)}
}
function experiment(c,s){
 const p=s.params,{b,unit,id}=p,{focus,errors,target}=report(p)
 const X=r=>311+179*log10(r)
 word(c,s,...names[b],65,68,30,ink,'left')
 eq(c,'#'+id+'      '+small(target)+suffix[b],625,68,32,violet)
 eq(c,labels[unit],1205,68,31,grey,'right')
 for(let i=-1;i<=3;i++){
   const x=X(10**i)
   guide(c,[x,195],[x,451],i?rule:gold,i?1.7:2.5)
   eq(c,'×'+10**i,x,477,29,i?grey:gold)
 }
 for(const j of [0,1]){
   const v=focus[j],hue=hues[j],y=227+155*j,x=X(v.scale)
   const t=y-53
   word(c,s,...methods[j],80,t,30,hue,'left')
   eq(c,small(v.baseline)+suffix[b],541,t,35,ink)
   arrow(c,[690,t],[779,t],grey,2.6)
   eq(c,small(v.back)+suffix[b],979,t,35,hue)
   line(c,[132,y],[848,y],rule,2)
   line(c,[X(1),y],[x,y],hue,5,j?[9,7]:[])
   pin(c,[x,y],j,12)
   eq(c,ratio(v.scale),981,y,31,hue)
 }
 word(c,s,'八點對數誤差','Log RMSE (8)',79,557,27,grey,'left')
 for(const j of [0,1]){
   pin(c,[630+j*307,557],j,10)
   eq(c,fixed(errors[j],5),745+j*307,557,34,hues[j])
 }
}

// The angular amplitude is illustrative. The clock is the generating
// small-angle law for observation six, never either of the trial fits.
export function swing(c,time,x=640,y=95,R=384,ticks=0){
 const angle=t=>.59*cos(2*pi*t/period),P=(a,r=R)=>[x+r*sin(a),y+r*cos(a)]
 const curve=(r,w=1)=>sample(t=>P(mix(-.59,.59,t*w),r))
 const p=P(angle(time)),O=[x,y]
 path(c,[O,...curve(R)],grad(c,O,[x,y+R],wine+'01',wine+'13'),0)
 for(const k of [.25,.5,.75,1])path(c,curve(R*k),k===1?wine:rule,k===1?3:1.5)
 for(let j=-10;j<=10;j++){
   const a=j*.059
   line(c,P(a,R-4),P(a,R+(j%5===0?18:9)),wine,1.9)
   if(j%5===0)guide(c,O,P(a),rule,1.6)
 }
 for(let j=0;j<=15;j++){
   const p=P(angle(time-.23*(1-j/15)))
   fade(c,.08+.34*j/15,()=>ball(c,p,violet,4+j*.67))
 }
 line(c,[x-70,y-10],[x+70,y-10],ink,4.3)
 for(let j=-4;j<=3;j++)line(c,[x+j*16,y-10],[x+j*16+11,y-23],grey,2.2)
 line(c,O,p,ink,4.6)
 ball(c,O,ink,10);ball(c,O,paper,4)
 ball(c,p,paper,25);ball(c,p,wine,22)
 ball(c,add(p,-6,-7),paper+'B7',6)
 if(ticks>0)fade(c,ticks,()=>{
   const r=x-.59*R-45
   ruler(c,[r,y],[r,y+R],violet,2.8)
   for(let i=1;i<=ell*100;i++){
     const Y=y+i/(100*ell)*R
     line(c,[r,Y],[r+(i%10===0?16:6),Y],violet,i%10===0?2.4:1.3)
   }
 })
 return {p,O,R,P}
}

// Logarithmic seconds ruler. The coloured markers carry the same fit
// through the change of convention, and the endpoints never get refitted.
export function predictions(c,s,k=0,pulse=0){
 const X=v=>641+170*log10(v)
 for(let n=0;n<=3;n++){
   const x=X(10**n)
   line(c,[x,204],[x,398],rule,1.6)
   eq(c,10**n+' s',x,434,27,grey)
 }
 for(let j=0;j<2;j++){
   const start=originalPair[j].baseline,y=249+105*j
   const v=start*Math.pow(converted[j].scale,k),x=X(v),pt=[x,y]
   const hue=hues[j],anchor=j?455:155
   line(c,[641,y],[1151,y],grey+'80',1.9)
   line(c,[641,y],pt,hue,4.6,j?[9,6]:[])
   if(!j&&pulse)ball(c,pt,hue+'A5',14+14*pulse,2.7)
   pin(c,pt,j,11)
   const xx=mix(756,1060,k*(1-j))
   const end=[xx,anchor+(j?30:22)]
   path(c,[pt,[x,mix(y,end[1],.44)],end],hue+'B6',2,[4,6])
   eq(c,fixed(v)+' s',xx,anchor+(j?64:-8),39,hue)
   word(c,s,...methods[j],xx,anchor+(j?111:-62),26,hue)
 }
}


// Pull one reading off the pendulum and resolve it into the three slots.
function question(c,s){
 const {S,E,K,q}=s,k=S(.41,1.42)
 const x=640-341*k,R=395-49*k
 const cm=E(2.03,2.61,5.66,6.35),ms=E(2.47,2.95,5.66,6.35)
 const p=swing(c,s.t,x,97,R,E(1.84,2.46,7.82,8.62))
 fade(c,E(1.02,1.62,5.89,6.28),()=>{
   predictions(c,s,E(3.07,4.15,5.66,6.4),E(4.07,4.55,4.96,5.36))
 })
 fade(c,E(1.99,2.44,5.83,6.25),()=>{
   eq(c,cm>.55?fixed(100*ell,2)+' cm':fixed(ell,4)+' m',179,522,29,violet)
   eq(c,ms>.55?'1 s = 1000 ms':'1 s',431,522,29,gold)
 })
 fade(c,E(6.27,6.6,7.12,7.59),()=>{
   eq(c,'P = 2π √(ℓ/g)',888,163,51,ink)
   const u=S(6.25,6.94)
   const P=r=>[645+509*r,332-62*cos(2*pi*r)]
   path(c,sample(t=>P(t*u)),gold,3.8)
   guide(c,[632,332],[1168,332],rule)
   line(c,p.p,P(u),gold+'72',1.9,[6,5]);glow(c,P(u),gold)
   fade(c,S(6.53,6.94),()=>{ruler(c,[645,407],[1154,407],gold);eq(c,'P ≈ '+fixed(period)+' s',900,446,30,gold)})
 })
 const vals=[fixed(ell,4)+' m',fixed(grav,3)+' m/s²',fixed(mass,4)+' kg']
 const h=S(7.86,8.57)
 for(let i=0;i<3;i++){
   const src=[move(p.O,p.p,.5),[p.p[0],p.p[1]+68],p.p][i]
   const hue=[teal,violet,wine][i]
   fade(c,E(7+i*.19,7.23+i*.21,8.89,9.08),()=>{
     const a=move([707+i*168,512],[838+i*113,303],h)
     fade(c,1-h,()=>{
       if(i===1)arrow(c,add(p.p,0,27),src,violet,3.4)
       path(c,[src,[570,src[1]],[a[0],a[1]-43]],hue+'96',1.9,[5,6])
       eq(c,vals[i],a[0],a[1]+52,25,hue)
     })
     eq(c,symbols[1][i],...a,50,hue)
     fade(c,h,()=>eq(c,'abc'[i],a[0]+37,a[1]-34,29,hue))
   })
 }
 fade(c,E(8.1,8.53,8.97,9.13),()=>eq(c,'P = C',703,302,42,ink))
}
function exponents(c,s){
 const {S,E,K,q}=s
 const depth=S(9.9,10.61),k=S(9.01,9.79)
 for(const j of [0,1,2]){
   const hue=[teal,violet,wine][j],y=165+135*j
   fade(c,E(8.96+.068*j,9.3+.068*j,10.08,10.54),()=>{
     const x=606-372*S(9.58,10.25)
     const w=74+37*S(9.62,10.44)
     eq(c,'abc'[j],x-61,y,38,hue)
     for(const [i,n] of power.entries()){
       const u=sat(8*k-i),xx=x+w*i
       fade(c,u,()=>{
         line(c,[xx,y+11],[xx,y+25],hue,2)
         eq(c,digits(n),xx,y-19,28,hue)
         const end=lattice(s,i*(j===0?64:j===1?8:1))
         glow(c,move([xx,y+27],end,depth),hue,5.6)
       })
     }
   })
 }
}
function lattice(s,i){
 // A rotated basis in exponent coordinates. a runs along the foreground
 // row, b recedes into the page, c stacks the eight mass slices.
 const a=Math.floor(i/64)-3.5,b=Math.floor(i/8)%8-3.5,d=i%8-3.5
 const r=.48+.16*sin(.88*s.q)
 return [390+58*(a*cos(r)+b*sin(r)),306+21*(b*cos(r)-a*sin(r))-42*d]
}
function cloud(c,s,b,tests,{ramp=1,exclude=0,probe=-1,center=0,origin=[392,304]}={}){
 const {rows,levels}=library(b),four=b===0
 const points=rows.map((a,i)=>{
   const p=four?[126+(i%64)*8.4,79+Math.floor(i/64)*7.22]:lattice(s,i)
   return center?move(p,origin,center):p
 })
 const active=rows.filter((a,i)=>levels[i]>=Math.floor(tests+.14)&&!(exclude>=1&&a.includes(.5))).length
 // Keep a guide through surviving levels of the same cube.
 if(b===1||b===2){
   const plane=3
   const corner=(a,t)=>points[a*64+t*8+plane]
   fade(c,at(tests,.17,1)*(1-at(tests,1.25,2)),()=>{
     const loop=[corner(0,0),corner(7,0),corner(7,7),corner(0,7),corner(0,0)]
     path(c,loop,teal+'21',0);path(c,loop,teal+'9A',2.5)
   })
   fade(c,at(tests,1.18,2)*(1-at(tests,2.64,3)),()=>line(c,b===1?corner(0,2):corner(4,0),b===1?corner(7,2):corner(4,7),violet,3.4))
 }
 for(let i=0;i<rows.length;i++){
   const a=rows[i],lev=levels[i],p=points[i]
   const reject=lev===3?0:at(tests,lev,lev+.87)
   if((b===1||b===2)&&reject>0&&reject<1){
     const a=Math.floor(i/64),z=Math.floor(i/8)%8
     const dest=lev===0?points[a*64+z*8+3]:
       lev===1?(b===1?points[a*64+19]:points[4*64+z*8+3]):
       points[b===1?275:291]
     const p1=move(p,dest,reject)
     line(c,p,p1,rule+'57',1)
     ball(c,p1,gold+'AD',2.84)
   }
   const deleted=exclude&&a.includes(.5)?exclude:0
   const k=sat((ramp*1.2-i/rows.length)*5)*(1-reject)*(1-deleted)
   if(four){
     const size=.66+4.87*k
     rect(c,p[0]-size/2,p[1]-size/2,size,size,k?lev===3?teal:violet+'B2':rule)
   }else{
     if(k<.001){ball(c,p,rule+'B5',1.56);continue}
     const hue=lev===3&&tests>2?teal:lev===2&&tests>1?violet:lev>0&&tests>0?teal:wine
     ball(c,p,hue+(tests&&lev>=tests?'DA':'A4'),(4.1+(i%8)*.23)*k)
   }
 }
 if(tests>2.2&&b!==3)for(let i=0;i<rows.length;i++){
   const a=rows[i]
   if(levels[i]===3)fade(c,at(tests,2.23,2.9)*(a.includes(.5)?1-exclude:1),()=>glow(c,points[i],teal,10))
 }
 if(probe>=0){
   const p=points[probe]
   glow(c,p,gold,9)
   guide(c,p,[719,294],gold+'AC',1.9)
 }
 return {active,points}
}
function dotPlot(c,s,j,v){
 const {q,S,E,K}=s,m=specimen,a=m.fits[j],hue=hues[j]
 const offset=j?mix(ln(2*pi),ln(a.coef),S(59,59.83)):ln(a.coef)*S(11.86,12.91)
 const rawLogs=m.x.map(r=>ln(product(r,a.a)))
 const res=rawLogs.map((x,i)=>x+offset-ln(m.y[i]))
 const X=p=>157+(p+1.3)*158,Y=p=>488-(p+4)*66
 const P=(i,t)=>[X(ln(m.y[i])),Y(rawLogs[i]+t)]
 const mu=res.reduce((x,y)=>x+y)/8,rmse=Math.hypot(...res)/sqrt(8)
 fade(c,v,()=>{
   for(let i=-4;i<=2;i++){
     line(c,[110,Y(i)],[657,Y(i)],rule+'BC',1.4)
     eq(c,i,83,Y(i),23,grey)
   }
   eq(c,'ln P',374,545,31,grey)
   eq(c,'ln P̂',98,46,28,hue)
   path(c,[[-1.5], [1.84]].map(([t])=>[X(t),Y(t)]),ink,2.6,[6,6])
   for(let i=0;i<8;i++){
     const p=P(i,offset),goal=[p[0],Y(ln(m.y[i]))]
     const lift=j?1:S(11.18+i*.062,11.48+i*.062)
     const t=move([384,311],p,lift)
     line(c,goal,t,hue+'B6',3.3)
     ball(c,goal,paper,8);ball(c,goal,ink,6.6)
     pin(c,t,j,6.6)
   }
   if(j){
     eq(c,'P = C √(ℓ/g)',953,151,42,teal)
     word(c,s,'生成式','Generating law',953,237,26)
     eq(c,'C = 2π ≈ 6.28319',953,290,34,grey)
     word(c,s,'擬合','Fit',953,407,26)
     eq(c,'C = '+fixed(Math.exp(offset),5),953,464,37,teal)
   }else{
     eq(c,'ln P̂ = ln C + a ln ℓ',956,92,35,wine)
     eq(c,'+ b ln g + c ln m',997,142,35,wine)
     fade(c,1-S(13.81,14.09),()=>{
       eq(c,'ln C = '+fixed(offset),948,231,32)
       const X=x=>855+39*x
       guide(c,[X(0),290],[X(0),524],grey)
       for(let i=0;i<8;i++){
         const y=301+i*29,x=X(res[i]*(1+20*S(12.97,13.44)))
         line(c,[X(0),y],[x,y],res[i]>0?teal:wine,5)
         ball(c,[x,y],res[i]>0?teal:wine,5)
       }
       fade(c,E(11.85,12.16,12.94,13.18),()=>{
         word(c,s,'平均殘差','Mean gap',1106,338,24,grey)
         eq(c,fixed(mu),1106,409,36,ink)
       })
       fade(c,S(13.21,13.5),()=>{
         eq(c,'× 21',844,567,27,violet)
         eq(c,'RMSE',1106,342,29,grey);eq(c,fixed(rmse,5),1106,397,35,wine)
       })
     })
     fade(c,S(13.95,14.25),()=>{
       eq(c,'(a, b, c) = '+vec(a.a),961,253,35,wine)
       eq(c,fixed(a.base,5)+' + '+fixed(a.penalty,5),961,370,35,ink)
       const t=S(14.21,14.89)
       line(c,[806,412],[806+310*t,412],gold,3)
       fade(c,t,()=>eq(c,'= '+fixed(a.base+a.penalty,5),961,472,39,wine))
     })
   }
 })
}


function identify(c,s){
 const {S,K,E,q}=s
 if(q<10.88){
   const f=S(8.93,9.82)
   fade(c,1-f,()=>question(c,s))
   if(q>=8.92)exponents(c,s)
 }
 if(q>=9.9&&q<11.8){
   const t=S(9.95,10.61),close=S(10.96,11.62)
   fade(c,t*(1-close),()=>{
     const raw=library(1).rows.findIndex(a=>same(a,specimen.fits[0].a))
     const {points}=cloud(c,s,1,0,{ramp:t,center:close})
     const p=points[raw]
     fade(c,E(10.39,10.81,10.94,11.19),()=>{
       glow(c,p,gold,8);line(c,p,[726,312],gold,2,[7,6])
       eq(c,'ℓᵃ gᵇ mᶜ',937,217,47,ink)
       eq(c,'8 × 8 × 8 = 512',937,311,41,wine)
       eq(c,vec(specimen.fits[0].a),937,399,35,gold)
     })
   })
 }
 if(q>=11&&q<15.42)dotPlot(c,s,0,E(11.28,11.65,14.78,15.11))
 if(q<14.94||q>=24.78)return
 const t=K(16,0,16.92,1,17.62,1,18.68,2,19.03,2,19.84,3)
 fade(c,E(15.02,15.51,20.69,20.96),()=>{
   const {active,points}=cloud(c,s,1,t,{center:1-S(14.96,15.53)})
   const target=library(1).rows.findIndex(a=>same(a,specimen.target))
   const direct=points[target]
   const x=962
   fade(c,S(15.07,15.44),()=>{
     eq(c,'P = C ℓᵃ gᵇ mᶜ',x,89,42,ink)
     eq(c,'[P] = M⁰ L⁰ T¹',x,162,35,violet)
     const tests=['M','T','L']
     for(const [j,a] of ['c = 0','−2 b = 1','a + b = 0'].entries()){
       const y=254+77*j
       const z=[S(16,16.51),S(16.98,17.39),S(18.6,19.19)][j]
       const u=sat(t-j)
       fade(c,z,()=>{
         eq(c,tests[j],780,y,32,grey)
         eq(c,a,925,y,34,ink)
         fade(c,u,()=>eq(c,['m⁰','1/√g','√ℓ'][j],1126,y,34,teal))
         const l=[64,8,1][j]
         line(c,[844,y+25],[844+164*u,y+25],teal,3)
       })
     }
     eq(c,'512  →  '+active,x,504,40,teal)
     fade(c,S(19.88,20.45),()=>{
       eq(c,'C ≈ '+fixed(specimen.fits[1].coef,5),x,566,34,gold)
       guide(c,direct,[769,507],gold)
     })
   })
 })
 // The single admissible power becomes the centre of a spreading kernel.
 // Its width follows sqrt(D t), with C carried by the fitted model.
 const point=lattice(s,4*64+2*8+3)
 fade(c,E(20.95,21.22,21.84,22.04),()=>{
   const t=S(20.81,22.12),p=move(point,[373,306],S(20.76,21.31))
   const r=177*sqrt(t)
   for(let j=11;j>=1;j--){
     const b=r*sqrt(j/7)
     ball(c,p,violet+'09',b);ball(c,p,violet+'65',b,1.9)
   }
   glow(c,p,teal,8);ruler(c,p,add(p,r,0),gold,3.7)
   word(c,s,...names[2],946,162,32,violet)
   eq(c,'L = C √(D t)',946,259,47)
   eq(c,'√((L²/T) T) = L',946,363,35,teal)
   eq(c,vec(study[2].target),946,459,34,grey)
 })
 if(q>=21.78)forces(c,s,E(22.03,22.38,23.88,24.27),K(22.8,0,23.56,3))
}
function forces(c,s,k,t,fixedSet=false){
 const {q,S,E}=s
 fade(c,k,()=>{
   const center=fixedSet?1-S(53.83,54.14):1-S(21.83,22.29)
   const {points,active}=cloud(c,s,0,t,{center})
   const x=948
   eq(c,'[F] = M L T⁻²',x,92,40,wine)
   const result=fixedSet?S(54,54.32):S(23.21,23.57)
   fade(c,1-at(result,0,.48),()=>{
     eq(c,'ρᵃ Aᵇ vᶜ gᵈ',x,247,50)
     eq(c,'8⁴ = 4096',x,332,39,grey)
   })
   for(const [j,a] of library(0).keep.entries()){
     const i=library(0).rows.findIndex(v=>same(v,a)),p=points[i]
     const hue=j?violet:teal,y=220+164*j
     fade(c,at(result,.48,1),()=>{
       const t=fixedSet?S(54+.12*j,54.81+.12*j):S(23.17+.15*j,23.69+.15*j)
       const end=move(p,[752,y],t)
       path(c,[p,end],hue,2.8,[6,5]);glow(c,end,hue,7)
       eq(c,j?'C ρ A √A g':'C ρ A v²',963,y,40,hue)
       eq(c,vec(a),963,y+55,28,grey)
     })
   }
   eq(c,'4096  →  '+active,x,537,38,teal)
 })
}

// Columns are log-noise levels, rows are sample sizes. A dot always
// represents one archived exact-recovery flag. No random resampling.
function bank(c,s,b,focus,t,filter=0,alpha=1){
 const [raw,valid]=study[b].banks,X=i=>195+147*(i%4),Y=i=>157+112*Math.floor(i/4)
 const C=[X(3),Y(3)]
 const place=(i,r)=>[X(i)+(r%6-2.5)*17,Y(i)+(Math.floor(r/6)-1.5)*17]
 const misses=raw.cells[3].split('').map((v,r)=>v==='0'?r:-1).filter(r=>r>=0)
 fade(c,alpha,()=>{
   for(let j=0;j<4;j++){
     eq(c,[8,12,20,40][j],90,Y(j*4),29,grey)
     eq(c,['0.01','0.05','0.10','0.20'][j],X(j),73,27,grey)
   }
   eq(c,'n',64,88,29,wine);eq(c,'σ',101,48,29,violet)
   for(let i=0;i<16;i++){
     const z=sat(t*16-i)
     for(let r=0;r<24;r++){
       const point=place(i,r),k=at(z,.42*r/24,.57+.42*r/24)
       const p=move([X(i),Y(i)],point,k)
       const on=raw.cells[i][r]==='1'
       const f=at(filter,i/24,(i+9)/24),hue=f>.48?teal:wine
       const radius=5.1-.9*focus
       if(f>.48?valid.cells[i][r]==='1':on)ball(c,p,hue,radius*(.26+.74*k))
       else ball(c,p,gold,radius,2.35)
     }
   }
   fade(c,focus,()=>{
     for(const j of [0,1]){
       const side=j?1:-1
       line(c,add(C,57,side*42),[826,167+side*93],gold+'BC',2)
     }
     rect(c,824,67,373,207,paper)
     for(let r=0;r<24;r++){
       const p=move(place(3,r),[867+r%6*56,95+Math.floor(r/6)*50],focus)
       if(raw.cells[3][r]==='1')ball(c,p,wine,10.8)
       else ball(c,p,gold,10.8,4.6)
     }
     word(c,s,'未找回','Missed',998,347,29,gold)
     eq(c,misses.length+' / 24',998,413,53,gold)
   })
 })
}
function banks(c,s){
 const {q,S,K,E}=s
 const b=q<27.96?1:0,m=study[b]
 const lifting=E(25.91,26.48,26.78,27.26),change=E(27.78,27.96,27.96,28.14)
 const t=S(24,25.78),h=S(28.26,28.88),fold=S(29.69,30.08)
 const a=S(24.26,24.72)*(1-fold)
 bank(c,s,b,lifting,t,h,a*(1-.75*change))
 fade(c,a*(1-change)*(1-lifting),()=>{
   word(c,s,...names[b],981,91,31,ink)
   fade(c,E(24.41,24.88,25.68,25.97),()=>{
     const u=S(24.27,25.07)
     eq(c,'4 × 4',981,216,49,violet)
     fade(c,u,()=>eq(c,'16 × 24 = 384',981,337,39,ink))
     line(c,[833,387],[833+296*S(25.08,25.91),387],teal,3.2)
   })
   fade(c,S(27.19,27.51),()=>{
     for(let j=0;j<2;j++){
       const y=195+197*j,hue=hues[j]
       fade(c,j?S(27.44,27.79):1,()=>{
         word(c,s,...methods[j],981,y,26,hue)
         eq(c,m.banks[j].total+' / 384',981,y+61,44,hue)
         fade(c,S(29.02+.22*j,29.48+.22*j),()=>{
           eq(c,'RMSE ≈ '+fixed(m.banks[j].avg,6),981,y+119,28,grey)
         })
       })
     }
     const k=S(26.95,27.79)
     fade(c,1-S(27.78,28.04),()=>ruler(c,[801,285],[801+360*k,285],gold))
   })
 })
 // The small, deliberately selected challenge is a separate draw.
 fade(c,E(30.05,30.39,31.85,32.23),()=>{
   const k=S(29.85,30.82)
   for(let j=0;j<80;j++){
     const p=[186+100*(j%10),116+57*Math.floor(j/10)]
     const t=sat(80*k-j)
     const src=[195+147*(j%4),157+112*(Math.floor(j/4)%4)]
     const z=move(src,p,t)
     const highlight=j===specimen.attempt-1?S(31.54,32.09):0
     fade(c,.28+.72*t,()=>{
       for(let i=0;i<8;i++){
         const f=i*pi/4,r=15+2*highlight
         ball(c,add(z,r*cos(f),r*sin(f)),highlight>.3?wine:rule,4)
       }
       if(j<specimen.attempt)fade(c,at(q,31+.118*j,31.18+.118*j),()=>ball(c,p,j===6?wine:violet,6.5))
       if(highlight)ball(c,p,wine,25*highlight,2.8)
     })
   }
   fade(c,S(30.04,30.61),()=>word(c,s,'刻意尋找失敗例','Selected challenge',640,47,29,wine))
   eq(c,'8 × 80',640,570,34,grey)
 })
}
// Numerator, denominator, quotient. Both fraction bars are built from the
// actual input-unit factors, keeping each selected coefficient fixed.
function formula(c,j,x,y,top,bottom,hue=hues[j],size=34){
 eq(c,top,x,y-31,size,hue)
 line(c,[x-70,y],[x+70,y],hue,2.8)
 eq(c,bottom,x,y+31,size,hue)
}
function unitsLesson(c,s){
 const {q,S,E,K}=s
 const a=S(34.02,34.96),b=S(38.02,39.26),h=S(42.03,42.89)
 const u=[1,10**(-2*a),10**(-3*b)],m=predict(1,obs,u)
 const p=E(31.74,32.58,42.99,43.39),l=1/u[1],g=l*u[2]**2
 const fmt=x=>digits(Number(x.toPrecision(3)))
 const point=[786,116],spot=move(point,[301,82],S(31.91,32.75))
 fade(c,p,()=>{
   const aa=S(31.93,32.71)
   swing(c,s.t,spot[0],spot[1],340*aa,S(33.81,34.36))
   fade(c,1-S(33.65,34.06),()=>word(c,s,'第 7 組','Draw 7',300,530,30,violet))
   fade(c,S(34,34.41),()=>{
     const left=161,right=437
     eq(c,'ℓ × '+fmt(l),left,493,30,violet)
     eq(c,'g × '+fmt(g),right,493,30,gold)
     fade(c,E(34,34.52,37.78,38.25),()=>eq(c,'1 m = 100 cm',300,559,31,grey))
     fade(c,S(38.28,38.8),()=>eq(c,'1 s = 1000 ms',300,559,31,grey))
   })
   for(const j of [0,1]){
     const col=hues[j],y=172+j*246
     const active=1-E(39.89,40.21,40.86,41.18)*(1-j)*.65-E(41,41.23,41.81,42.07)*j*.65
     fade(c,S(32.2+.21*j,32.68+.21*j)*active*(1-S(42.92,43.09)),()=>{
       const k=S(35.01,35.68)
       const x=840-63*k
       word(c,s,...methods[j],x,y-101,27,col)
       eq(c,fixed(specimen.fits[j].coef,3),x-91,y,32,col)
       formula(c,j,x+53,y,'√ℓ',j?'√g':'g',col,37)
       fade(c,E(32.78,33.14,34.87,35.08),()=>{
         const r=S(32.9+.17*j,33.37+.17*j)
         path(c,sample(t=>add([x+53,y+30],56*cos(t*2*pi*r),34*sin(t*2*pi*r))),gold,2.7)
       })
       fade(c,k,()=>{
         eq(c,'×',943,y,31,grey)
         formula(c,j,1024,y,fmt(sqrt(l)),fmt(j?sqrt(g):g),col,28)
       })
       fade(c,S(35.62,36.33),()=>{
         const v=m[j],value=v.changed/v.baseline
         eq(c,'= '+fmt(value),1164,y,28,col)
       })
       fade(c,S(36.36,37.12),()=>{
         const v=m[j]
         const a=at(b,0,.09)*(1-at(b,.993,1))
         fade(c,1-a,()=>{
           const from=fixed(v.changed,b===1?1:3)+(b>.48?' ms':' s')
           const to=fixed(v.back)+' s'
           const L=925-126*h
           eq(c,from,L,y+98,31,col)
           fade(c,at(h,.28,.79),()=>{
             arrow(c,[L+127,y+98],[L+188,y+98],gold,2.6)
             eq(c,to,L+288,y+98,32,col)
           })
         })
       })
     })
   }
 })
}


function residuals(c,s){
 const {q,S,E,K}=s,b=q<47?1:0
 const r=study[b],reset=E(46.78,47,47,47.25)
 const step=b?S(43.89,44.78):S(47,47.46),amount=ln(100)*step
 const rise=S(43.28,43.73),open=E(45.66,45.91,47.21,47.37)
 const y0=410
 const mag=K(43.35,297,44.27,65,45.94,65,46.54,365,46.83,365,47.19,65)
 fade(c,rise*(1-S(47.84,48.13)),()=>{
   const width=667,X=i=>116+i*width/7
   fade(c,1-reset,()=>{
     word(c,s,...names[b],989,76,30,ink)
     for(const j of [0,1]){
       const y=186+j*210
       fade(c,S(43.58+.12*j,43.94+.12*j),()=>{
         word(c,s,...methods[j],990,y,27,hues[j])
         fade(c,S(44.94,45.49),()=>{
           const err=Math.hypot(r.fits[j].base,j?0:amount)
           eq(c,'RMSE ≈ '+fixed(err,6),990,y+64,33,hues[j])
         })
       })
     }
   })
   line(c,[X(0)-42,y0],[X(7)+44,y0],grey,2.3)
   eq(c,'0',52,y0,26,grey)
   fade(c,E(43.91,44.23,45.64,46.05),()=>eq(c,'ln(100) ≈ '+fixed(ln(100),4),397,49,33,gold))
   for(let i=0;i<8;i++){
     const a=predict(b,i,units[0]),x=X(i)
     const k=S(43.47+.033*i,43.61+.033*i)
     fade(c,k,()=>{
       for(let j=0;j<2;j++){
         const col=hues[j],dx=(j?1:-1)*12
         const p=[x+dx,y0-mag*(a[j].residual+(j?0:amount))]
         fade(c,j?1:1-open,()=>{
           line(c,[x+dx,y0],p,col+'72',5)
           pin(c,p,j,7.7)
         })
       }
       eq(c,i+1,x,556,28,grey)
     })
   }
   fade(c,E(44.06,44.5,45.63,45.91),()=>{
     const y=y0-mag*amount
     guide(c,[X(0)-35,y],[X(7)+28,y],gold)
     ruler(c,[67,y0],[67,y],gold)
   })
   fade(c,E(45.91,46.45,46.74,47.13),()=>word(c,s,'放大殘差','Enlarged residuals',426,94,28,teal))
   fade(c,S(47.19,47.72),()=>eq(c,'ρ A v² / √g',398,500,36,wine))
 })
}
function control(c,s){
 const {S,E,K,q}=s
 const b=q<51.93?3:2,m=study[b]
 const tests=b===3?3:3*S(52,52.93)
 const probe=b===3?Math.round(K(48,0,50.78,511,51.09,library(3).rows.findIndex(a=>same(a,m.target)))):-1
 const t=S(52.81,53.12),cut=E(51.74,51.93,51.93,52.17)
 const k=S(48.09,48.4)
 fade(c,k*(1-t),()=>{
   const {active}=cloud(c,s,b,tests,{center:1-k,probe})
   fade(c,1-cut,()=>{
     word(c,s,...names[b],971,104,31,violet)
     eq(c,'512  →  '+active,971,205,45,b===2?teal:ink)
     if(b===3){
       eq(c,vec(library(b).rows[probe]),971,291,32,gold)
       eq(c,'(M, L, T) = (0, 0, 0)',971,371,33,violet)
       fade(c,S(50.84,51.29),()=>{
         eq(c,'384 / 384',971,448,34,teal)
         eq(c,'RMSE ≈ '+fixed(m.banks[0].avg,6),971,520,31,grey)
       })
     }else eq(c,'C √(D t)',971,306,44,teal)
   })
 })
 const f=E(53.08,53.38,53.77,53.99)
 bank(c,s,2,0,t,1,f)
 fade(c,f,()=>{
   for(let j=0;j<2;j++){
     const y=161+j*187
     word(c,s,...methods[j],960,y,29,hues[j])
     eq(c,'384 / 384',960,y+65,44,hues[j])
   }
 })
 if(q>53.82)forces(c,s,E(53.98,54.23,54.76,55.04),3,true)
}
// Compare two admissible drag laws after matching both at v₀.
// Axes are normalized by their values at that one shared reference point.
export function drag(c,s,k,reach=1,detail=1){
 const v=1+k
 const X=n=>653+489*(n-.74)/1.41,Y=r=>532-103*r
 const P=(t,j)=>[X(t),Y(j?1:t*t)]
 const active=mix(1.05,2.12,reach)
 const x0=X(1),y0=Y(1)
 const names=['C₁ ρ A v²','C₂ ρ A √A g']
 for(const j of [0,1]){
   const hue=j?violet:teal
   const end=P(v,j),b=1+(j?0:v*v-1)
   const z=sample(t=>P(.78+(active-.78)*t,j))
   path(c,z,hue+'6D',3.4,j?[9,7]:[])
   path(c,sample(t=>P(1+k*t,j)),hue,5.2,j?[9,6]:[])
   glow(c,end,hue,8.7)
   const d=at(k,.09,.44)
   const x=j?944:794,y=j?476:118
   eq(c,names[j],x,y,32,hue)
   fade(c,d*detail,()=>eq(c,'× '+digits(Math.round(b*100)/100),x,y+43,30,hue))
 }
 line(c,[X(v),Y(1)],[X(v),Y(v*v)],gold,2.2,[4,6])
 ball(c,[x0,y0],gold,9)
 eq(c,'v₀',x0,476,31,grey)
 guide(c,[X(2),Y(4)],[X(2),Y(1)],grey)
 eq(c,'2v₀',X(2),476,31,grey)
}
function compare(c,s){
 const {q,S,E,K}=s
 const k=S(55.2,56.77),t=S(55.02,55.32),end=S(57.72,58.01)
 fade(c,t*(1-end),()=>{
   // Distance travelled between successive positions is proportional
   // to the selected speed. No force measurement is part of the study.
   const v=1+k
   const x=314,y=302
   for(let j=-5.5;j<=5.5;j++){
     const P=z=>[x+z*244,y+29*j+(j<0?-1:1)*(90-abs(j)*13)*Math.exp(-5*z*z)]
     path(c,sample(u=>P(2*u-1)),j>0?violet+'65':teal+'67',2.7)
     for(let i=0;i<3;i++){
       const d=((i/3+q*.73+S(55.2,56.77)*.42)%1)*2-1
       fade(c,sat((1-abs(d))*6),()=>ball(c,P(d),j>0?violet:teal,3.8))
     }
   }
   for(let i=0;i<8;i++)ball(c,[x,y],wine+'22',8*(9-i))
   ball(c,[x,y],wine,64);ball(c,[x-17,y-18],paper+'65',18)
   arrow(c,[127,65],[127+158*v,65],gold,4)
   eq(c,digits(Math.round(100*v)/100)+' v₀',344,547,38,gold)
   drag(c,s,k,t)
 })
}


function limits(c,s){
 const {S,E,K,q}=s
 fade(c,E(57.78,58.17,58.69,58.97),()=>{
   // Four generators, always present in the finite list.
   const x=K(58,763,58.85,395)
   for(const [j,b] of [0,1,2,3].entries()){
     const m=study[b],y=119+128*j,k=S(57.86+.10*j,58.23+.10*j)
     const P=move([x,309],[558,y],k)
     fade(c,k,()=>{
       word(c,s,...names[b],335,y,29,violet)
       glow(c,P,teal,8)
       line(c,P,[677,y],teal,2.5)
       fade(c,S(58.22,58.44),()=>eq(c,vec(m.target),731,y,34,ink,'left'))
     })
   }
 })
 if(q>=58.72&&q<60.48)dotPlot(c,s,1,E(58.96,59.18,59.81,60.03))
 if(q<59.91)return
 const tests=3*S(60,60.83),exclude=S(61,61.79),entrance=S(60.02,60.34)
 fade(c,entrance*(1-S(61.84,62.11)),()=>{
   const {active,points}=cloud(c,s,1,tests,{exclude,center:1-entrance})
   const p=points[library(1).rows.findIndex(a=>same(a,specimen.target))]
   eq(c,'ℓᵃ gᵇ mᶜ',965,147,46)
   eq(c,'a = ½',965,261,40,exclude>.5?wine:teal)
   const start=[887,260]
   line(c,start,add(start,156*exclude,0),wine,4)
   guide(c,p,[828,261],gold)
   fade(c,exclude,()=>{
     for(const j of [-1,1])line(c,add(p,15,j*15),add(p,-15,-15*j),wine,3.9)
   })
   eq(c,exclude>=1?'7³ = 343':'8³ = 512',965,381,34,grey)
   eq(c,'→  '+active,965,473,52,active===0?wine:teal)
 })
 const z=S(62.1,62.52),reset=S(62.26,62.89),ask=S(63.82,64.36)
 fade(c,z,()=>{
   const p=lattice(s,4*64+2*8+3)
   const [x,y]=move(p,[301,89],z)
   swing(c,s.t,x,y,z*340,z)
   fade(c,1-at(ask,.02,.53),()=>{
     eq(c,reset<.5?fixed(ell,4)+' m':fixed(ell*100,2)+' cm',301,515,32,violet)
     if(reset<.5)eq(c,'s',301,564,29,gold)
     else eq(c,'1 s = 1000 ms',301,566,29,gold)
     eq(c,'C √(ℓ/g)',946,152,50,teal)
     eq(c,fixed(originalPair[1].baseline)+' s',946,261,41,teal)
     const end=E(62.31,62.86,63.78,64.11)
     fade(c,end,()=>{
       ruler(c,[814,316],[814+264*reset,316],gold)
       eq(c,fixed(converted[1].changed,1)+' ms',946,391,37,gold)
       eq(c,'÷ 1000',946,461,31,grey)
     })
   })
   fade(c,at(ask,.53,1),()=>drag(c,s,S(64.13,64.92),ask))
 })
}
export function draw(c,opts){
 c.lineJoin=c.lineCap='round'
 if(opts.params){experiment(c,opts);return}
 const s=state(opts),q=s.q
 if(!Number.isFinite(s.t))s.t=q*5
 if(q<24.78)identify(c,s)
 if(q>=24&&q<32.43)banks(c,s)
 if(q>=31.74&&q<43.67)unitsLesson(c,s)
 if(q>=43&&q<48.45)residuals(c,s)
 if(q>=47.91&&q<55.31)control(c,s)
 if(q>=54.81&&q<58.31)compare(c,s)
 if(q>=57.8)limits(c,s)
 carry(c,s)
}


// Keep the candidate or the observation in view while changing coordinate
// systems. These are changes of diagram, not extra simulation samples.
function carry(c,s){
 const {q,S,E,K}=s
 const connect=(a,b,start,end,point,hue=gold)=>{
   if(q<a||q>b)return
   const k=S(a,b),alpha=E(a,a+.22*(b-a),b-.23*(b-a),b)
   fade(c,alpha,()=>{
     const L=t=>{
       const p=move(start,end,t)
       p[1]-=29*sin(pi*t)
       return p
     }
     const p=L(k)
     path(c,sample(t=>L(t*k),23),hue+'4F',1.8)
     if(point===0||point===1)pin(c,p,point,7.4)
     else glow(c,p,hue,6.4)
   })
 }
 const centre=[383,310]
 if(q>10.83&&q<11.83){
   const raw=library(1).rows.findIndex(a=>same(a,specimen.fits[0].a))
   connect(10.83,11.39,lattice(s,raw),centre)
   for(let i=0;i<8;i++){
     const target=[157+158*(ln(specimen.y[i])+1.3),488-66*(ln(product(specimen.x[i],specimen.fits[0].a))+4)]
     connect(11.14,11.64+i*.022,centre,target,0)
   }
 }
 if(q>14.54&&q<15.7){
   const raw=library(1).rows.findIndex(a=>same(a,specimen.fits[0].a))
   for(let i=0;i<8;i++){
     const first=[157+158*(ln(specimen.y[i])+1.3),488-66*(ln(predict(1,i,units[0])[0].baseline)+4)]
     connect(14.54+i*.031,15.14+i*.022,first,centre,0)
   }
   connect(14.91,15.7,centre,lattice(s,raw))
 }
 if(q>=20.59&&q<22.57){
   connect(20.59,21.44,lattice(s,275),[373,306],2,teal)
   const t=S(21.63,22.43)
   fade(c,E(21.63,21.9,22.22,22.56),()=>{
     for(let j=0;j<5;j++){
       const w=(j+1)/5,R=214*w
       const loop=sample(f=>{
         const a=2*pi*f,A=cos(a),B=sin(a)
         const r=1/Math.max(abs(A),abs(B))
         return [mix(373+R*A,390+262*w*r*A,t),mix(306+R*B,306+224*w*r*B,t)]
       },160)
       path(c,loop,violet+'95',2.6)
     }
   })
 }
 if(q>23.68&&q<24.91){
   // The four by four layout opens along the two study design axes.
   fade(c,E(23.69,24.06,24.55,24.91),()=>{
     for(let i=0;i<16;i++){
       const end=[195+147*(i%4),157+112*Math.floor(i/4)]
       const u=S(23.68+i*.017,24.41+i*.015)
       const p=move([392,304],end,u)
       for(let j=0;j<24;j++)ball(c,add(p,(j%6-2.5)*17*u,(Math.floor(j/6)-1.5)*17*u),rule,4.1)
       glow(c,p,violet,5)
     }
   })
 }
 if(q>29.56&&q<30.65){
   for(let i=0;i<16;i++){
     const X=195+147*(i%4),Y=157+112*Math.floor(i/4)
     for(let j=0;j<8;j++){
       const t=j*pi/4
       connect(29.56+i*.013,30.48+i*.009,[X+(j%4-1.5)*17,Y+17*(j>3?1:-1)],
         [186+i%10*100+15*cos(t),116+57*Math.floor(i/10)+15*sin(t)],2,grey)
     }
   }
 }
 if(q>42.72&&q<43.89){
   // Return to the baseline before applying the common logarithmic
   // shift to the raw fit. The two marker shapes remain distinct.
   for(let i=0;i<8;i++)for(let j=0;j<2;j++){
     const z=predict(1,i,units[0])[j]
     const mag=K(43.35,297,44.27,65)
     const p=[116+i*667/7+(j?12:-12),410-mag*z.residual]
     const a=43.03+i*.027,b=43.61+i*.033
     const k=S(a,b-.085)
     const end=move([1087,270+j*246],p,k)
     end[1]-=34*sin(pi*k)
     fade(c,E(a,a+.085,b-.14,b),()=>{
       const from=[1087,270+j*246]
       path(c,sample(t=>{
         const pos=move(from,p,t*k);pos[1]-=34*sin(pi*t*k)
         return pos
       },36),hues[j]+'59',1.6)
       pin(c,end,j,7.7)
     })
   }
 }
 if(q>47.54&&q<48.66){
   for(let i=0;i<8;i++){
     const d=predict(0,i,units[3])[1]
     connect(47.58+.027*i,48.4+.029*i,[128+i*667/7,410-65*d.residual],lattice(s,i*64),1,teal)
   }
 }
 if(q>52.7&&q<53.62){
   for(let i=0;i<16;i++)connect(52.71+i*.008,53.39+i*.013,lattice(s,291),[195+147*(i%4),157+112*Math.floor(i/4)],2,teal)
 }
 if(q>53.65&&q<54.51)for(let j=0;j<2;j++)connect(53.67,54.46,[960,226+187*j],[391,305],2,j?violet:teal)
 if(q>54.65&&q<55.49){
   for(let i=0;i<2;i++){
     const n=library(0).rows.findIndex(a=>same(a,library(0).keep[i]))
     const u=[126+(n%64)*8.4,79+Math.floor(n/64)*7.22]
     connect(54.65,55.45,u,[743,429],2,i?violet:teal)
   }
 }
 if(q>57.58&&q<58.74){
   for(const i of [0,1])connect(57.58+.025*i,58.33,[1090,120+309*i],[559,121],2,i?violet:teal)
 }
 if(q>58.61&&q<59.38){
   for(let i=0;i<8;i++)connect(58.64+.02*i,59.16+.02*i,[559,247],
     [157+(ln(specimen.y[i])+1.3)*158,488-(4+ln(2*pi*sqrt(specimen.x[i][0]/specimen.x[i][1])))*66],1)
 }
 if(q>59.58&&q<60.58){
   for(let i=0;i<8;i++)connect(59.68+.017*i,60.29+.017*i,
    [157+(ln(specimen.y[i])+1.3)*158,488-(4+ln(predict(1,i,units[0])[1].baseline))*66],lattice(s,275),1)
 }
 if(q>61.71&&q<62.86)connect(61.76,62.55,lattice(s,275),[301,89])
}
