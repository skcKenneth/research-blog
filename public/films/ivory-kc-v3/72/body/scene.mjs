// A receiver on a map becomes an air column, a proxy sample and a tree assignment.
import {ids,range,sum,avg,fmt,sign,forcing,local,admitted,proxy,block,noon,hours,baseline,planted,paired,initial,second,smooth,threshold,hot,steps,layout,empty,gain,inspect,changeNote} from './data.mjs'
export {lab} from './data.mjs'
export const nativePalette=true,landing=[345,151],offsets=[1,11,21,31,41,56]
const {sin,cos,PI,exp,max,min,abs,round,floor,sqrt,log,atan2,hypot}=Math,turn=2*PI
const wine='#7A1E3A',blue='#086C70',ink='#231F23',grey='#5E5256',rule='#BBAD9F',gold='#875607',leaf='#236743',paper='#FBF6E9'
const unit=x=>min(1,max(0,x)),M=(x,y,u)=>x+u*(y-x),S=(v,l=0,r=1)=>{const u=unit((v-l)/(r-l));return u*u*(3-2*u)}
const span=(q,a,b,w=.3)=>S(q,a,a+w)*(1-S(q,b-w,b))
const xy=(a,b,t)=>[M(a[0],b[0],t),M(a[1],b[1],t)],shift=(a,x,y=0)=>[a[0]+x,a[1]+y]
const polar=(p,r,a)=>shift(p,r*cos(a),-r*sin(a))

const rate=(x,l,r)=>unit((x-l)/(r-l))
function brush(c,L){
 c.lineJoin=c.lineCap='round'
 function fade(a,f){
  if(a<.001)return
  const old=c.globalAlpha;c.globalAlpha*=unit(a);f();c.globalAlpha=old
 }
 function curve(fn,col=wine,w=3,n=100,end=1,start=0,dash=[]){
  if(end<=start)return
  c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath()
  for(let k=0;k<=n;k++)c[k?'lineTo':'moveTo'](...fn(M(start,end,k/n)))
  c.stroke();c.setLineDash([])
 }
 function seg(a,b,col=grey,w=2,dash=[]){
  c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath()
  c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([])
 }
 function arrow(a,b,col=ink,w=4){
  const x=b[0]-a[0],y=b[1]-a[1],l=hypot(x,y)
  if(l<1)return
  const angle=atan2(-y,x),r=min(l*.48,w*3.3)
  seg(a,b,col,w)
  for(const s of [-1,1])seg(b,polar(b,r,angle+PI+s*.49),col,w)
 }
 function dot(p,r=6,col=gold){c.fillStyle=col;c.beginPath();c.arc(...p,r,0,turn);c.fill()}
 function halo(p,r=8,col=gold){
  dot(p,2.55*r,col+'13');dot(p,1.7*r,col+'25');dot(p,r+2,paper);dot(p,r,col)
 }
 function ring(p,r,col=rule,w=2){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(...p,r,0,turn);c.stroke()
 }
 function text(str,x,y,r=28,col=ink,m=1020){
  if(c.globalAlpha<=.5)return
  c.font='500 '+r+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
  const alpha=c.globalAlpha;c.globalAlpha*=S(alpha,.5,.8)
  c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(str,x,y,m);c.globalAlpha=alpha
 }
 function words(z,e,x,y,col=ink,size=25,w=380){
  if(L!=='en')text(z,x,y-(L==='both'?.65*size:0),size,col,w)
  if(L!=='zh')text(e,x,y+(L==='both'?.65*size:0),size,col,w)
 }
 function brace(a,b,col=gold,w=2.5){
  seg(a,b,col,w)
  const x=a[0]===b[0]?8:0,y=x?0:8
  for(const p of [a,b])seg(shift(p,-x,-y),shift(p,x,y),col,w)
 }
 function trace(fn,x,col=gold,r=7){
  for(let i=11;i>0;i--)seg(fn(max(0,x-i*.005)),fn(max(0,x-(i-1)*.005)),col+'93',(13-i)*.55)
  halo(fn(x),r,col)
 }
 return {c,fade,curve,seg,arrow,dot,halo,ring,text,words,brace,trace}
}

const sky='#287E97',sun='#D69722'
const tick=(g,p,q,col=gold,r=8)=>g.ring(p,r*(2+.35*sin(5*q)),col+'93',2)
function poly(g,pts,fill,stroke=undefined,w=1.5){
 const c=g.c;c.fillStyle=fill;c.beginPath()
 pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.closePath();c.fill()
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}

function box(g,p,w,h,color,stroke,wid=2){
 const [x,y]=p
 poly(g,[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],color,stroke,wid)
}
function move(p,b,t,f=-85){return shift(xy(p,b,t),0,f*sin(t*PI))}
function band(g,x,y,w,h,col){if(abs(w)>.001)box(g,[x+w/2,y],abs(w),h,col)}

const rust='#9B4421',deep='#24577F',C=[wine,deep,blue]
const bw=(g,c,y,r=0)=>g.seg([640-r,y],[640+r,y],c,3)
function star(g,p,r,q){
 g.dot(p,r*1.8,sun+'16');g.dot(p,r*1.27,sun+'3A');g.dot(p,r,paper);g.dot(p,r*.88,sun)
 for(let j=0;j<16;j++){
  const a=turn*j/16+q*.37
  g.seg(polar(p,1.23*r,a),polar(p,(j%2?1.5:1.81)*r,a),gold,2.4)
 }
}
function beam(g,a,b,q,j=0,w=2,col=sun){
 g.seg(a,b,col+'66',w)
 const t=(q*.83+j*.217)%1
 if(hypot(b[1]-a[1],b[0]-a[0])>45){
  g.seg(xy(a,b,max(0,t-.076)),xy(a,b,t),col,w+1)
  g.dot(xy(a,b,t),w+1,col)
 }
}

const sage='#78A775',mint='#D9E9D3',lightBlue='#CDE2E2'
const label=(g,z,e,x,y,col=grey,w=525,r=24)=>g.words(z,e,x,y,col,r,w)
function rect(g,x,y,w,h,c,o=null,d=1){box(g,[x+w/2,y+h/2],w,h,c,o,d)}
function group(g,p,s,t=0,n=5){
 for(const j of range(n)){
  const a=j*turn/5+PI*.5+t
  const z=polar(p,s*.265,a),r=s*.145
  g.dot(shift(z,2,3),r,leaf+'38');g.dot(z,r,leaf)
  g.dot(shift(z,-r*.2,-r*.25),r*.66,sage)
  g.seg(shift(z,-r*.48,-r*.66),shift(z,.29*r,.35*r),mint,1.6)
 }
}
const spot=(i,c=345,r=335,h=92)=>[c+(i%5-2)*h,r+(floor(i/5)-2)*h]
function tile(g,p,h,colour,border=rule){
 box(g,p,h-4,h-4,colour,border,1.2)
}
function stand(g,x,y,s,wind=0){
 const root=[x,y],tip=[x+wind,y-s*.73]
 g.seg(root,tip,'#714D36',s*.055)
 for(let i=0;i<5;i++){
  const f=(i-2)/2,a=[x+f*s*.236+wind,y-s*(.79-.14*abs(f))]
  g.seg(shift(root,wind*.3,-.34*s),a,'#714D36',s*.024)
  g.dot(a,.153*s,leaf)
  g.dot(shift(a,-.017*s,-.033*s),.131*s,i%2?sage:'#60925A')
  for(let j=1;j<=5;j++){
   const p=polar(a,.09*s,1.2566*j+f)
   g.seg(p,shift(p,s*.024,-s*.04),mint,.011*s)
  }
 }
}
function countScene(g,q){
 const k=S(q,1.79,2.88),push=S(q,2.96,3.87),pos=steps.filter(s=>!s.duplicate).map(s=>s.target).sort((a,b)=>a-b)
 const x=345+20*push
 for(const i of ids){
  const p=spot(i,x),j=pos.indexOf(i)
  if(i===2)continue
  g.fade(1-push,()=>{
   tile(g,p,92,j<0?'#E9E0D2':mint)
   if(j>=0)group(g,p,84)
   else{
    for(let l=0;l<2;l++){
     const b=shift(p,-20+38*l,-7+14*(i%3))
     box(g,b,24,47,'#B69A81'+'5D');box(g,shift(b,-3,-4),24,47,'#EEE6D9',rule)
    }
   }
   if(j>=0&&floor(k*8-.00001)===j)g.ring(p,43,gold,4)
  })
 }
 const p=xy(landing,[375,316],push)
 tile(g,p,M(92,328,push),mint)
 group(g,p,M(84,228,push))
 g.fade(1-k,()=>g.halo(p,6,gold))
 g.fade(1-push,()=>{
  label(g,'原程式 · 計數器','Code counter',909,112)
  g.text('50',909,199,62,wine)
  label(g,'地圖上的樹','Trees on the map',909,319)
  g.text('40',909,405,62,leaf)
  g.fade(k,()=>g.text('8 × 5  =  40',909,534,36,leaf))
  g.fade(1-k,()=>{g.curve(t=>[619+264*t,272+13*sin(PI*2*t)],gold,2,65,S(q,1,1.91));g.text('?',1036,301,52,gold)})
 })
}
function building(g,x,y,w,H,n=4){
 if(H<3)return
 const h=y-H
 rect(g,x,h,w,H,'#C6A687',rust)
 rect(g,x+9,h+5,w-18,H-6,'#ECDDC6')
 for(let a=0;a<n;a++){
  const b=x+13+a*(w-20)/n
  for(let j=0;j<H/31-1;j++)rect(g,b,h+13+j*31,(w-31)/n-3,15,'#8EA4A7')
 }
 g.seg([x-3,h],[x+w+3,h],wine,5)
}
function street(g,H=50){
 building(g,62,463,92,H*4.10,3);building(g,564,463,92,H*4.10,3)
 g.seg([53,464],[669,464],ink,3)
 rect(g,55,468,611,14,'#D8C09E')
 for(let i=0;i<30;i++)g.seg([57+20*i,471],[71+20*i,480],rule,1.5)
}
function skyRays(g,q,y=456){
 const p=[280,87]
 star(g,p,23,q)
 for(const i of range(7)){
  const x=195+48*i
  beam(g,[x-39,133],[x,y],q,i,3)
 }
}
function balance(g,q){
 const ground=S(q,4,4.9),air=S(q,5.72,6.75)
 skyRays(g,q)
 g.fade(ground,()=>rect(g,157,450,405,10,rust+'AC'))
 g.fade(air,()=>{
  rect(g,154,422,410,41,blue+'33')
  for(let j=0;j<28;j++){
   const u=(j/28+q*.061)%1
   g.dot([162+395*u,439+10*sin(j*3.4+q*6)],2.8,blue)
  }
  g.brace([176,423],[176,463],blue)
 })
 street(g)
 g.fade(1-air,()=>{
  for(let j=0;j<3;j++){
   const x=220+j*145,u=S(q,4.78+j*.24,5.36+j*.24)
   const col=[rust,blue,wine][j]
   const f=t=>[x+9*sin(12*t+q*3),452+(j===2?113:-148)*t]
   g.curve(f,col,4,52,u)
   if(u>.03)g.arrow(f(max(0,u-.14)),f(u),col,3)
  }
  label(g,'表面收支示意','Surface energy balance',933,104)
  g.fade(ground,()=>g.text('R = H + LE + G + ΔS',939,211,37,wine,531))
  for(let i=0;i<3;i++)g.fade(S(q,4.78+i*.24,5.32+i*.24),()=>label(g,...[['H  加熱空氣','H  Sensible heat'],['LE  蒸發水分','LE  Evaporation'],['G  傳入地底','G  Ground heat']][i],930,312+i*93,[rust,blue,wine][i]))
 })
 g.fade(air,()=>{
  g.brace([154,518],[564,518],grey)
  g.text('100 m',357,557,25,grey)
  g.fade(S(q,6.9,7.73),()=>g.text('10 m',214,392,24,blue))
  label(g,'正午街區示例 · 氣溫 30°C','Noon example · air at 30°C',960,70)
  const power=S(q,7.72,8.47)
  g.fade(1-power,()=>{
   const f=S(q,6.74,7.72)
   g.text('100 × 100 × 10',962,241,40,blue)
   band(g,763,342,398*f,36,blue)
   g.fade(f,()=>g.text('100 000 m³',962,439,40,blue))
  })
  g.fade(power,()=>{
   const amounts=[noon.solarW,noon.body,noon.convection,noon.radiation]
   let y=150
   for(let j=0;j<4;j++){
    const z=amounts[j]/1e6,k=j?S(q,8.79+.26*j,9.15+.26*j):S(q,7.82,8.78)
    const left=869,dx=z*110
    g.seg([left,y-20],[left,y+20],rule,2)
    band(g,left,y,dx*k,22,z>0?sun:blue)
    g.fade(k,()=>{g.text(['Q sun','Q body','Q conv','Q rad'][j],753,y,24,ink,100);g.text(sign(z*k,3),1165,y,26,ink,135)})
    y+=64
   }
   // Resolve every signed contribution before displaying its sum, then the temperature step.
   const settled=9.15+.26*(amounts.length-1)
   const r=S(q,10.19,10.64)
   g.fade(S(q,settled,10.19),()=>g.text('Σ Q = '+fmt(noon.watts/1e6,3)+' MW',955,419,31,gold))
   g.fade(r,()=>{
    g.text('ΔT = Σ Q × 60 s / (ρ c V)',952,489,30,ink)
    g.text(sign(noon.rise)+'°C',952,554,36,wine)
   })
   g.text('MW',1174,100,22,grey)
  })
 })
}
function wind(g,q){
 const H=50*S(q,11.79,13.39),n=floor(5*S(q,14.88,15.89)+.000001),b=local(5,H,0),v=local(5,H,n)
 const branch=S(q,16.73,17.58)
 const lift=H*4.1
 for(const j of range(6)){
  const a=u=>[67+600*u,127+j*46+sin(PI*u)*(7+3*j)+7*sin(8*u+j+q)]
  g.curve(a,blue+'54',1.7,54)
  for(const i of range(3)){
   const u=(i*.333+q*.3+j*.37)%1,p=a(u)
   const end=shift(p,v*10,5*cos(8*u+j+q))
   g.arrow(p,end,blue,3)
  }
 }
 street(g,H)
 for(let j=0;j<n;j++)stand(g,200+79*j,463,96,3+2*sin(j+q*3))
 g.brace([154,514],[564,514],grey)
 g.text('100 m',359,556,26,grey)
 if(H>10)g.text(fmt(H,0)+' m',110,520,23,rust,87)
 g.text('5 m/s',200,68,31,blue)
 g.fade(1-branch,()=>{
  label(g,'街谷示例','Street example',958,93)
  g.text('5 × exp(−0.2 H / 100)',959,194,33,ink,504)
  g.text(fmt(b)+' m/s',960,274,41,blue)
  band(g,786,338,b*70,24,lightBlue)
  band(g,786,338,v*70,24,blue)
  g.fade(S(q,14.7,15.3),()=>{
   g.text('× (1 − '+n+' × 0.05)',960,421,31,leaf)
   g.text(fmt(v)+' m/s',960,508,42,leaf)
  })
 })
 g.fade(branch,()=>{
  g.text('4.52 m/s',943,90,32,grey)
  for(const j of [0,1]){
   const x=804+j*278,col=j?leaf:blue
   const p=t=>[M(943,x,t),139+122*t]
   g.curve(p,col,3,28)
   g.halo(p((q*.86+j*.5)%1),5,col)
   g.text(j?'−25%':'0%',x,300,27,col)
   g.text(fmt(j?v:b)+' m/s',x,372,36,col)
   label(g,...(j?['舒適評分','Proxy score']:['對流','Convection']),x,476,col,247,25)
  }
 })
}
function speed(g,q){
 const x=k=>116+k*29,y=v=>371-v*49
 const t=23*S(q,18.78,19.69)
 const curve=u=>[x(u),y(forcing(u).upstream)]
 g.arrow([95,y(0)],[814,y(0)],grey,2);g.arrow([116,561],[116,68],grey,2)
 for(let i of [-3,0,5])g.text(fmt(i,0),75,y(i),23,grey)
 g.text('m/s',155,63,23,blue)
 g.curve(u=>curve(23*u),blue,3.6,110,t/23)
 for(const i of range(24))if(i<=t)g.dot(curve(i),5,forcing(i).upstream<0?wine:blue)
 for(let i of [0,12,23])g.text(String(i),x(i),564,24,grey)
 label(g,'模型時段','Model hour',600,532,grey,234,23)
 const p=curve(0),v=local(-3,50,0),a=S(q,19.66,20.81)
 g.halo(curve(t),5,gold);g.ring(p,13+6*sin(q*5),wine,3)
 g.seg(shift(p,20),[383,516],wine,2,[5,6]);g.text('−3 m/s',310,479,32,wine)
 label(g,'首個輸入 · 樓高 50 m','First input · H = 50 m',1022,107,ink,380)
 g.text('v = '+fmt(v)+' m/s',1023,222,30,wine)
 g.fade(a,()=>{
  g.text('h = 8 (1 + v / 2)',1021,335,30,ink)
  g.text(fmt(8*(1+v/2))+' W/(m² K)',1020,418,30,wine)
  label(g,'代入公式測試','Formula check',1020,517,grey,370)
 })
}
function shade(g,q){
 const K=S(q,21,22.89),d=246*K,texture=S(q,22.88,23.81)
 const h=235,o=[547,245],y=o[1]+h
 const source=[o[0]-d*.67,88]
 star(g,source,21,q)
 rect(g,79,y,1108,19,'#DBC6AA');g.seg([78,y],[1184,y],grey,3)
 for(const j of range(13)){
  const x=o[0]-168+j*28
  const gap=[2,6,8].includes(j)
  beam(g,[x-d*.49,o[1]-h*.49],[x,o[1]],q,j,2.5)
  if(gap)g.fade(texture,()=>beam(g,[x,o[1]],[x+d,y],q,j,2))
 }
 for(const i of [-1,1]){
  const p=shift(o,184*i)
  g.seg(p,shift(p,d,h),gold,2,[6,5])
 }
 const start=o[0]-184+d
 rect(g,start,y,368,19,leaf)
 g.fade(texture,()=>{for(let i of [2,6,8])rect(g,o[0]-168+i*28+d-6,y,12,19,sun)})
 g.seg(o,[o[0],y],'#81583A',17)
 for(const i of [-1,1])g.seg([547,y-111],shift(o,149*i),'#81583A',10)
 g.seg(shift(o,-184),shift(o,184),leaf,13)
 g.fade(texture,()=>{for(let i of range(13))if(![2,6,8].includes(i))g.dot(shift(o,-168+i*28,-16),21,i%2?sage:leaf)})
 label(g,'樹影幾何示意','Illustrative shadow',1001,110,grey,363)
 g.text('h = 4 m',1000,215,30,ink)
 g.text('d = '+fmt(d/h*4)+' m',1000,281,30,leaf)
 if(d>1e-4)g.brace([o[0],541],[o[0]+d,541],leaf,3)
 g.text('d',545+d/2,575,25,leaf)
}
function supply(g,q){
 const n=q<24.6?0:q<27.93?1:q<28.96?2:2+floor(3*S(q,28.96,29.75)+.000001)
 const blend=S(q,25.69,26.79),a=min(.7,.15*n),b=1-admitted(n)
 const tau=1-b,L=133,W=551
 const scene=S(q,28.74,29.61)
 label(g,'程式示例 · 整個街區','Example · whole block',390,73,ink)
 for(let i=0;i<12;i++){
  const x=L+i*45
  beam(g,[x,125],[x,235],q,i,2.6)
  g.fade(tau,()=>beam(g,[x,247],[x,406],q,i,2.6))
 }
 band(g,100,242,564,15,leaf+'2D')
 for(let i=0;i<n;i++)stand(g,159+i*109,419,159,sin(i+q*3)*4)
 g.seg([82,421],[678,421],grey,3)
 g.text('n = '+n,366,470,32,leaf)
 g.fade(blend,()=>g.text(fmt(tau*100,1)+'%',371,544,40,blue))
 g.fade(1-scene,()=>{
  for(const j of [0,1]){
   const y=j?300:98,col=j?blue:rust
   g.fade(j?blend:1,()=>{
    label(g,...(j?['程式 · 先乘 2.5','Code · scale by 2.5']:['文章 · 每棵扣 15%','Article · subtract 15% per tree']),960,y,col,520)
    const length=j?tau:1-a
    band(g,758,y+71,406,31,rule+'36')
    band(g,758,y+71,406*length,31,col)
    g.halo([758+406*length,y+71],5,gold)
    g.text(fmt(length*100,1)+'%',957,y+138,34,col)
   })
  }
  g.fade(S(q,27.7,28.29),()=>label(g,'最低餘量 30%','30% minimum remains',964,533,gold,457))
 })
 g.fade(scene,()=>{
  label(g,'正午直接扣減 · 平滑前','Noon deduction before blending',948,100,wine,508)
  g.text('2.5 n × (0.15 + 0.10)',948,212,35,wine,503)
  const r=block(30,50,n,12).deduction
  g.text('−'+fmt(r,3)+'°C',945,310,43,wine)
  for(let i=0;i<9;i++){
   const f=(q*.78+i/9)%1
   g.dot([805+i*35+11*sin(PI*f),483-103*f],3+4*f,blue+'89')
  }
  label(g,'未追蹤水量','No water balance',949,537,grey,420)
 })
}
function score(g,q){
 const r=S(q,31,31.87),b=S(q,31.91,32.21),w=S(q,32.29,32.88),d=S(q,33,33.75)
 const n=floor(5*S(q,33.96,34.81)+.000001),v=local(5,50,n)
 const T=30-3*S(q,35,35.82),f=S(q,35.81,36.78)
 const z=[T*r,10*b,-v*w,-.8*log(1.5)*d]
 const X=a=>111+21*a
 label(g,'評分示例 · 點','Illustrative score · points',411,79,ink,521)
 let tot=0
 for(let i=0;i<4;i++){
  const x=X(tot),dx=z[i]*21,y=166+86*i,col=[rust,gold,blue,leaf][i]
  g.seg([x,y-29],[x,y+40],col,2,[4,4])
  band(g,x,y,dx,27,col)
  if(abs(dx)>.05){
   if(i<3)g.seg([x+dx,y],[x+dx,y+86],col,2,[4,4])
   g.halo([x+dx,y],5,col)
  }
  tot+=z[i]
  g.fade([r,b,w,d][i],()=>g.text(i===0?'T = '+fmt(T*r)+'°C':i===1?sign(10*b):i===2?'−'+fmt(v*w):d<1?sign(z[i],3):'−0.8 ln(1.5)',1105,y,27,col,245))
 }
 g.seg([111,510],[964,510],grey,2)
 for(let a of [0,10,20,30,40])g.text(String(a),X(a),552,25,grey)
 g.arrow([X(tot),452],[X(tot),510],wine,4)
 g.text(fmt(tot),1100,516,40,wine,212)
 g.fade(span(q,33.81,34.97),()=>g.text('n = '+n,799,81,29,leaf))
 g.fade(span(q,35,35.95),()=>label(g,'假設氣溫下降 3°C','Assume a 3°C drop',877,81,blue,393))
 g.fade(f,()=>{
  label(g,'程式評分 ≠ 完整 PET','Proxy ≠ full PET',914,79,wine,514)
  g.fade(S(q,36.92,37.68),()=>{
   label(g,'缺少濕度','No humidity',305,280,blue,355)
   label(g,'缺少平均輻射溫度','No mean radiant temperature',384,413,blue,549)
   g.seg([94,335],[631+35*sin(q*4),335],rule,2,[8,5])
  })
 })
}
const tint=(u,lo=[240,219,182],hi=[134,31,57])=>'rgb('+lo.map((v,i)=>round(M(v,hi[i],unit(u)))).join(',')+')'
const tempColour=(v,base=32.4,scale=4.2)=>tint((v-base)/scale)
function grid(g,values,origin=345,step=92,cmap=tempColour,mark=-1,q=0){
 for(const i of ids){
  const p=spot(i,origin,335,step)
  tile(g,p,step,cmap(values[i],undefined,undefined),paper)
  if(mark===i)box(g,p,step-7,step-7,'#00000000',gold,4)
 }
 if(mark>=0)g.ring(spot(mark,origin,335,step),30+4*sin(4*q),paper,2.5)
}
function means(g,q){
 const s=S(q,39.83,40.91),bl=S(q,40.94,42.37),choose=S(q,42.8,43.69)
 const block=2,first=baseline.mean[block],secondVal=smooth[block]
 const arr=baseline.mean.map((v,i)=>M(v,smooth[i],bl))
 for(const i of ids){
  const p=spot(i)
  g.fade(i===block?1:s,()=>{
   tile(g,p,92,tempColour(arr[i]))
   if(i===block)g.ring(p,31+5*sin(q*4),paper,3)
   if(bl>0&&bl<1&&[1,3,6,7,8].includes(i)){
    const f=(q*1.2+i*.11)%1
    g.halo(xy(p,landing,f),4,gold)
   }
   if(choose>.001&&hot.includes(i))g.fade(choose,()=>g.dot(p,10,paper))
  })
 }
 label(g,...(bl<.5?['四個時段的平均評分','Four-slot mean score']:['高斯平滑 · σ = 0.5','Gaussian filter · σ = 0.5']),344,65,ink,591)
 const values=hours.map(k=>baseline.comfort[k][block])
 g.fade(1-choose,()=>{
  for(const i of range(4)){
   const p=xy(landing,[761+i*124,325],S(q,37.79+i*.18,38.41+i*.18))
   const h=(values[i]-30)*28
   g.fade(1-bl,()=>{
    if(q<37.86+i*.18)return
    const dy=S(q,38.08+i*.16,38.71+i*.16)
    g.halo(p,6,gold)
    if(dy>.01)band(g,p[0]-29,p[1]-h*dy*.5,58,h*dy,wine)
    g.fade(dy===1?1:0,()=>{
     g.text(String(hours[i]),p[0],365,23,grey)
     g.text(fmt(values[i]),p[0],p[1]-h*dy-31,25,wine)
    })
   })
  }
  g.fade(1-bl,()=>label(g,'模型時段 · 評分由 30 起','Model hour · bars start at 30',948,421,grey,525))
  g.fade(S(q,42.04,42.55),()=>{
   const w=S(q,41.18,42.44)
   label(g,'頂行中間 · 平滑前後','Top middle · before and after',950,148,grey,523)
   g.text(fmt(first,3)+'  →  '+fmt(secondVal,3),951,240,35,wine)
   g.curve(t=>[761+388*t,415-107*exp(-24*(t-.5)**2)],blue,3,65,w)
   g.halo([761+388*w,415-107*exp(-24*(w-.5)**2)],5,gold)
  })
  g.fade(S(q,38.93,39.81),()=>g.text(fmt(arr[2],3),951,522,41,wine))
 })
 g.fade(choose,()=>{
  const y=v=>478-(v-33)*104
  label(g,'第 70 百分位','70th percentile',936,72,ink,463)
  const r=S(q,43.04,43.63)
  g.seg([721,y(threshold)],[721+454*r,y(threshold)],gold,3,[6,4])
  g.text(fmt(threshold,3),1118,y(threshold)-42,27,gold)
  const rank=ids.slice().sort((a,b)=>smooth[b]-smooth[a])
  for(const [j,i] of rank.entries()){
   const p=[741+16.8*j,y(smooth[i])]
   g.seg(shift(p,0,5),[p[0],505],rule,2)
   g.dot(p,6,j<8?wine:grey)
   if(j<8&&j===floor(S(q,43.78,44.92)*7.999)){
    g.ring(p,12,gold,2);g.ring(spot(i),29,paper,3)
   }
  }
  g.fade(S(q,43.78,44.11),()=>g.text('8 / 25',940,553,31,wine))
 })
}
const arrival=[45.70,46.24,46.58,46.92,50.42,51.32,51.81,52.51,53.21,53.70]
const glyph=j=>[764+j%5*93,165+floor(j/5)*89]
const cell=(g,i,k=5)=>group(g,spot(i),82,0,k)
function plotAll(g,trees,mark,q=0){
 for(const i of ids){
  const p=spot(i)
  tile(g,p,92,trees[i]?mint:tempColour(smooth[i]))
  if(trees[i])cell(g,i)
  else if(hot.includes(i))g.dot(p,7,paper)
  if(mark===i)g.ring(p,39+2*sin(q*5),gold,4)
 }
}
function duplicateMark(g,j,a=1){
 const p=glyph(j)
 for(let i of [1,-1])g.seg(shift(p,-29,-29*i),shift(p,58*a-29,(58*a-29)*i),wine,4)
}
function place(g,q){
 let k=arrival.filter(last=>q>=last).length
 const prev=steps[k-1]||{trees:empty,counter:0,placed:0}
 const next=steps[k]
 const start=arrival[k]-(k===0?.65:k===4?.88:.32)
 const a=next?S(q,start,arrival[k]):0
 const j=next?next.target:4
 const planted=prev.trees
 const u=S(q,47.89,48.86)
 const highlight=q<47.85?(q<46.92?j:-1):k===4?1:next?next.target:-1
 plotAll(g,planted,highlight,q)
 label(g,'存檔程式 · 植樹次序','Archived code · assignment order',345,62,grey,588)
 label(g,'每次指定 5 棵','Five per assignment',949,65,ink,510)
 for(let i=0;i<10;i++){
  const p=glyph(i)
  g.ring(p,33,rule,1.7)
  if(i<k){group(g,p,69);if(steps[i].duplicate)duplicateMark(g,i)}
 }
 if(next&&a>.001){
  const p=xy(glyph(k),spot(j),a)
  g.dot(p,30,paper);g.ring(p,31,gold,2)
  g.seg(glyph(k),p,gold,1.8,[5,4]);group(g,p,69)
 }
 if(k===4&&q>=47.85){
  g.fade(u,()=>g.curve(t=>[spot(1)[0]+t*(glyph(4)[0]-spot(1)[0]),M(spot(1)[1],glyph(4)[1],t)+167*sin(PI*t)],gold,2.7,72,S(q,48.19,49.55)))
 }
 const ticked=prev.counter,actual=prev.placed
 label(g,'迴圈計數','Counter',812,364,wine,203)
 label(g,'圖上樹數','On map',1087,364,leaf,218)
 g.text(String(ticked),812,449,54,wine)
 g.text(String(actual),1087,449,54,leaf)
 if(q>47.01&&q<48.01)g.brace([812,493],[M(812,1087,S(q,47.01,47.88)),493],gold)
 if(q>=47.85&&q<50.92||q>=51.89&&q<52.97){
  const p=spot(q<50.92?1:3)
  g.ring(p,43+3*sin(6*q),wine,3)
  g.text('5  →  5',945,548,37,wine)
 }
 g.fade(S(q,53.76,54.66),()=>{
  label(g,'貪婪搜尋 · 未證最優','Greedy search · no optimality proof',952,540,grey,538)
  const t=(q-53.76)*.77
  if(t<1)g.halo(xy(spot(1),spot(3),t),5,gold)
 })
}
const peakSeries=r=>hours.flatMap(h=>r.comfort[h])
const vals=[peakSeries(baseline),peakSeries(planted)]
function compare(g,q){
 const a=S(q,55.2,56.85)
 const show=S(q,56.92,57.83)
 const photos=S(q,60.55,61.57)
 label(g,...(photos>.5?['兩次起始氣溫','Starting temperatures']:['重算 · 25 格 × 4 時段','Replay · 25 blocks × 4 slots']),343,70,ink,585)
 g.fade(1-photos,()=>{
  const Y=v=>504-(v-20)*20.5
  for(let j=0;j<2;j++){
   const c=j?leaf:wine,r=j?planted:baseline
   for(const i of range(100)){
    const t=unit((a*1.32-i*.0032)*1.2)
    const p=xy(spot(i%25,345,312,80),[116+(i%25)*19.2+floor(i/25)*3,Y(vals[j][i])],S(t))
    if(t>0)g.dot(p,3.35,c+'C6')
   }
   const m=Y(r.score)
   const u=j?show:1
   g.fade(S(q,56.40,56.88)*u,()=>{g.seg([104,m],[104+499*u,m],c,3);g.halo([104+499*u,m],5,c)})
  }
  g.seg([99,509],[612,509],grey,2);g.seg([99,509],[99,107],grey,2)
  for(const n of [20,25,30,35])g.text(String(n),66,Y(n),23,grey)
  g.text('1',115,548,23,grey);g.text('25',590,548,23,grey)
  label(g,'街區','Block',346,551,grey,235,22)
 })
 const delta=S(q,57.89,58.77),pct=S(q,58.91,59.75),other=S(q,59.83,60.42)
 g.fade(1-photos,()=>{
  label(g,'全區時段平均 · 評分點','Mean score · points',945,76,ink)
  for(let i of [0,1]){
   const y=174+i*94
   g.fade(i?show:1,()=>{
    label(g,...(i?['40 棵','40 trees']:['無樹','No trees']),823,y,grey,230)
    g.text(fmt(i?planted.score:baseline.score),1060,y,43,i?leaf:wine)
   })
  }
  g.fade(delta*(1-pct),()=>{
   g.text('Δ = '+sign(planted.score-baseline.score),941,384,38,wine)
   g.text('ΔT = '+sign(planted.temp-baseline.temp)+'°C',944,481,34,blue)
  })
  g.fade(pct,()=>{
   g.text('−'+fmt(gain(planted),1)+'%',954,374,49,blue)
   g.fade(1-other,()=>label(g,'存檔圖與重算吻合','Plot and replay agree',944,486,blue,530))
   g.fade(other,()=>{
    label(g,'英文圖說另寫 1.0%','Also in caption · 1.0%',956,499,grey,529)
    g.seg([803,552],[M(803,1097,S(q,60.19,60.79)),552],wine,2)
   })
  })
 })
 g.fade(photos,()=>{
  const a=S(q,61.82,62.47)
  const left=initial[2],right=M(second[2],initial[2],a)
  for(let j of [0,1]){
   const x=j?486:201,col=j?leaf:wine
   for(const i of ids){
    const p=spot(i,x,286,51),v=j?M(second[i],initial[i],a):initial[i]
    tile(g,p,51,tempColour(v,16.5,4))
    if(i===2)g.ring(p,19+sin(6*q)*2,paper,3)
   }
   g.text(fmt(j?right:left,3)+'°C',x,465,28,col)
   label(g,...(j?['40 棵','40 trees']:['無樹','No trees']),x,540,col,219)
  }
  label(g,'頂行中間 · 初值差','Top middle · initial gap',950,122,ink,488)
  g.text(sign(right-left,3)+'°C',951,222,42,wine)
  g.fade(S(q,62.39,62.64),()=>{
   label(g,'共用初值重算','Matched-start replay',948,365,leaf)
   g.text('−'+fmt(gain(paired),1)+'%',952,460,47,leaf)
  })
 })
}
function timeAudit(g,q){
 const t=S(q,62.86,63.86),n=floor(23*S(q,63.86,64.83)+.00001),v=S(q,64.88,65.85)
 const x=j=>123+j*43.5
 label(g,'外界氣溫輸入 · 每小時取樣','Ambient air input · hourly samples',642,67,ink,748)
 const pt=t=>[x(t),272-(forcing(t).ambient-18)*11.9]
 g.curve(f=>pt(23*f),rust,3,100,t)
 for(let j of range(24))if(j<=t*23){
  g.dot(pt(j),5.5,rust)
  g.seg(pt(j),[x(j),297],rule,1.4,[3,5])
  if([0,6,12,18,23].includes(j))g.text(String(j),x(j),321,23,grey)
 }
 g.halo(pt(t*23),5,gold)
 g.fade(t,()=>{
  label(g,'熱量更新 · 每步 60 秒','Heat updates · 60 s each',646,386,blue,761)
  for(const j of range(23))if(j<n){
   const a=[x(j)+5,457],b=[x(j+1)-5,457]
   g.arrow(a,b,blue,3)
  }
  g.text(n+' × 60 s  =  '+n+' min',642,514,31,blue)
  g.fade(v,()=>g.text('23 min  ≠  23 h',649,568,31,wine))
 })
}
function groveView(g,p,q=0){
 const {k,gap,change,v,start,shade}=inspect(p),a=337,b=932,h=77
 label(g,'日射扣減 · 原型算例','Solar reduction · prototype',a,66,leaf,527)
 label(g,'評分變化 · 相對無樹','Score change · vs no trees',b,66,blue,525)
 for(const j of [0,1]){
  for(const i of ids){
   const delta=gap[i],pos=spot(i,j?b:a,300,h)
   const col=j?tint(sqrt(abs(delta)/10),[232,225,209],delta>0?[131,43,65]:[7,98,111]):i===k?tint(shade/70,[232,225,209],[71,126,62]):'#E8E1D1'
   tile(g,pos,h,col,paper)
   if(i===k){
    box(g,pos,73,73,'#00000000',gold,4)
    if(!j&&p.n)group(g,pos,72,0,p.n)
   }
   if(j&&abs(delta)>=.005)g.text(sign(delta),...pos,21,abs(delta)>2?paper:ink,69)
  }
 }
 g.text(fmt(-shade,1)+'%',a,526,31,leaf)
 g.text(fmt(start[k])+'  →  '+fmt(v[k]),b,526,30,blue)
 label(g,'全區平均','District mean',638,241,ink,201,21)
 g.text(sign(change,3),638,303,31,blue)
 g.text('n = '+p.n,638,378,25,leaf)
 g.text('h = '+p.hour,638,430,25,grey)
 g.text('('+p.row+', '+p.col+')',a,574,23,grey)
 g.text('Δ  '+sign(gap[k]),b,574,24,blue)
 label(g,...changeNote,638,550,ink,360,22)
}
function testGrove(g,q){
 const i=floor(S(q,65.82,66.97)*4)
 groveView(g,{row:i+1,col:3,n:2,hour:12},q)
 const y=spot(i*5+2,337,300,77)[1]
 g.ring([337,y],37+3*sin(q*7),gold,2)
}
function routes(g,q){
 const u=S(q,67.72,68.92)
 plotAll(g,layout,-1,q)
 const nodes=[1,8,11,16,23]
 for(const j of nodes)g.ring(spot(j),16+4*sin(6*q+j),deep,3)
 label(g,'假設觀測點','Illustrative stations',340,61,grey,504)
 const path=t=>[151+414*t,421-195*sin(PI*t)+61*sin(turn*t)]
 g.curve(path,wine,5,90,u)
 g.halo(path(u),7,gold)
 label(g,'實地檢驗','Field checks',950,110,ink,490)
 for(let i of [0,1,2]){
  const a=S(q,66.95+i*.38,67.42+i*.38),p=[789,220+i*125]
  const word=[['風速','Wind speed'],['輻射','Radiation'],['行人路線','Walking routes']][i]
  g.fade(a,()=>{
   label(g,...word,1019,p[1],grey,325)
   if(i===1)star(g,p,20,q)
   else if(i===0){for(let j=0;j<3;j++)g.arrow(p,polar(p,34,q*4+turn*j/3),blue,4)}
   else g.curve(t=>shift(p,91*t-47,22*sin(turn*t)),wine,4,43,u)
  })
 }
}
function closing(g,q,a,b,d,v,enter=1){
 plotAll(g,layout,-1,q)
 const u=M(1,.84,S(a))
 label(g,'存檔程式 · 5 × 5 街區','Archived model · 5 × 5 blocks',345,64,grey,544)
 const n=round(a*10)
 g.fade(1-S(a,0,.42),()=>{
  label(g,'實際用多少棵樹？','How many trees entered the model?',951,198,wine,554)
  g.text('50  ?  40',944,326,54,ink)
 })
 g.fade(S(a,.31,.85),()=>{
  label(g,'每次指定 5 棵','Five per assignment',945,68,grey)
  for(const j of range(10)){
   g.ring(glyph(j),34,rule,1.8)
   group(g,glyph(j),70)
   if(steps[j].duplicate){
    const t=j===4?S(b,.02,.48):S(b,.49,.96)
    if(t>0){
     duplicateMark(g,j,t)
     const p=spot(steps[j].target)
     g.ring(p,39,wine,4)
     g.fade(1-S(d,0,.28),()=>{
      const path=f=>xy(glyph(j),p,f)
      g.curve(path,wine,2,68,t,0,[6,5])
      g.halo(path(t),5,gold)
     })
    }
   }
  }
  const repeats=+(b>=.48)+ +(b>=.96)
  g.fade(1-S(d),()=>g.text(!repeats?'10 × 5 = 50':'50 − '+5*repeats+' = '+(50-5*repeats),947,367,47,wine))
  g.fade(S(d),()=>g.text('8 × 5 = 40',952,369,48,leaf))
  g.fade(S(v),()=>{
   label(g,'原型評分下降 9.6%','Proxy score fell 9.6%',951,462,blue,517)
   label(g,'未經實地驗證','No field validation',953,546,grey,521)
  })
 })
}
export function answer(c,L,a,b,d,v){closing(brush(c,L),70+a+b+d+v,a,b,d,v)}
function question(g,q){
 closing(g,M(q,70,S(q,69,69.96)),0,0,0,0)
 g.fade(span(q,68.94,69.94,.22),()=>{const t=S(q,69,69.9);g.halo(xy(spot(1),spot(3),t),6,gold)})
}
// The same mark bridges a local change of scale or coordinates.
function bridge(g,q,a,b,from,to,oldDraw,newDraw,bend=-31){
 const h=S(q,a,b),p=t=>shift(xy(from,to,t),0,bend*sin(PI*t))
 g.fade(1-S(h,.12,.705),oldDraw)
 g.fade(S(h,.295,.88),newDraw)
 g.fade(S(h,.01,.29)*(1-S(h,.73,.99)),()=>{
  g.curve(p,blue+'6D',2.4,68,h)
  g.trace(p,h,gold,8)
 })
}






const scenes=[countScene,balance,wind,speed,shade,supply,score,means,place,compare,timeAudit,testGrove,routes,question]
const joins=[
 [4,[375,316],[345,446]],[11,[959,554],[200,68]],[19,[804,368],[116,518]],
 [21,[310,479],[547,245]],[24,[712,466],[355,238]],[31,[950,307],[113,166]],
 [38,[1100,516],landing],[45,[741,138],landing],[55,[345,150],[171,205]],[63,[487,289],[123,263]],
 [66,[642,464],[337,146]],[67,[337,453],[341,425]],[69,[562,421],landing]
]
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return groveView(g,s.params)
 for(let j=0;j<joins.length;j++){
  const [n,A,B]=joins[j]
  if(q<n-.26)return scenes[j](g,q)
  if(q<=n+.26)return bridge(g,q,n-.26,n+.26,A,B,()=>scenes[j](g,q),()=>scenes[j+1](g,q))
 }
 question(g,q)
}
