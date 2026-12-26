import {defaults,reported,raw,classes,temperature,scores,sums,field,place,gain,value,marginal,rescale,cap,read} from './data-model.mjs'
export {defaults}
export const nativePalette=true,offsets=[0,6,11,19,28,35,45,51,55,59]
export const landing=[155,180]
const {PI,sin,cos,sqrt,max,min,abs,floor}=Math,T=2*PI
const sea='#365E4A',wine='#7A1E3A',gold='#875607',ink='#231F23',gray='#625055',pale='#D1C3B0',paper='#FBF6E9',blue='#3C578A',rose='#A12B4B'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const clip=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u,step=(x,a=0,b=1)=>{let v=clip((x-a)/(b-a));return v*v*(3-2*v)}
const span=(x,a,b,c,d)=>step(x,a,b)*(1-step(x,c,d))
const at=([x,y],u,v)=>[x+u,y+v],to=(p,q,u)=>p.map((n,i)=>mix(n,q[i],u))
const polar=(p,r,f)=>at(p,r*sin(T*f),-r*cos(T*f))
const loc=(lang,a,b)=>lang==='zh'?a:lang==='en'?b:a+'   '+b
const whole=(x,n)=>min(n-1,floor(clip(x)*n))
const fade=(g,a,f)=>{if(a<=.001)return;g.save();g.globalAlpha*=clip(a);f();g.restore()}
function line(g,p,q,c=ink,w=2,dash=[]){
 g.save();g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.setLineDash(dash)
 g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();g.restore()
}
function dot(g,p,r,c,outline=0){
 if(r<.01)return
 g.beginPath();g.arc(...p,r,0,T)
 if(outline){g.lineWidth=outline;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function path(g,a,c,w=2,fill=false){
 if(!a.length)return
 g.beginPath();g.moveTo(...a[0]);for(const p of a.slice(1))g.lineTo(...p)
 if(fill){g.closePath();g.fillStyle=c;g.fill()}else{g.lineJoin='round';g.lineWidth=w;g.strokeStyle=c;g.stroke()}
}
function text(g,s,x,y,c=ink,n=25,m=440,math=false){
 if(g.globalAlpha<.055)return
 g.save();g.font=(math?'italic ':'600 ')+n+'px '+(math?'"Cambria Math",Georgia,serif':'"Microsoft JhengHei","Segoe UI Symbol",Arial,sans-serif')
 g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(String(s),x,y,m);g.restore()
}
function mark(g,p,c=gold,r=7){
 dot(g,p,2*r,c+'22');dot(g,p,r+2,paper);dot(g,p,r,c);dot(g,p,r*.28,paper)
}
function ripple(g,p,a,col=gold,r=35){
 if(a<=0||a>=1)return
 fade(g,sin(PI*a),()=>dot(g,p,8+r*a,col,2.3))
}
function bracket(g,a,b,c,h=8){
 line(g,a,b,c,2);for(const p of [a,b])line(g,at(p,0,-h),at(p,0,h),c,2)
}
function travel(g,p,q,a,c=gold,r=7){
 if(a<=0)return
 const b=to(p,q,clip(a))
 line(g,p,b,c,3.5)
 if(a<1){line(g,to(p,q,clip(a-.13)),b,c,6);mark(g,b,c,r)}
}
function project(g,a,b,u,c){
 const p=to(a,b,u)
 line(g,a,p,c+'6d',1.7,[4,6])
 mark(g,p,c,5)
}
const L0=loc
const palette=[gold,sea,wine,rose]
const fix=(v,d=2)=>v.toFixed(d)
export const wrist=(i,s)=>[[155,256,375,474][i],500-400*s]
const center=[886,283],style=[sea,wine],digit=(i)=>i?'B':'A'
function glyph(g,p,i,r=10){
 const c=palette[i]
 if(i<2){
  dot(g,p,r+3,paper);dot(g,p,r,c);dot(g,p,r*.42,paper)
 }else{
  const pts=seq(4,j=>polar(p,r+3,j/4))
  path(g,pts,c,1,true);path(g,pts.map(v=>to(p,v,.46)),paper,1,true)
 }
}
// Four movable marks keep their shapes throughout the construction.
export function ruler(g,h=1,appear=1,guide=0,selected=-1){
 const s=scores(h)
 line(g,[91,100],[91,500],gray,2)
 for(const v of [0,.5,1]){
  const y=wrist(0,v)[1]
  line(g,[89,y],[515,y],v===0?gray:pale,1.6,v===0?[]:[6,6]);text(g,v,61,y,gray,22,43)
 }
 for(let i=0;i<4;i++){
  const p=wrist(i,s[i]),q=wrist(i,0),top=wrist(i,raw[i]),col=palette[i]
  const a=i===0?1:step(appear,(i-1)*.16,.67+(i-1)*.16)
  const pt=to(q,p,a)
  if(a>0)fade(g,a,()=>{
   if(h>1.005){
    line(g,q,top,col+'37',3,[4,8])
    dot(g,top,5,col+'80',1.5)
   }
   line(g,q,pt,col+'1e',31);line(g,q,pt,col,5)
   for(let j=1;j<=10*s[i]*a;j++){
    const m=wrist(i,.1*j)
    line(g,at(m,-9,0),at(m,9,0),col+'96',1.6)
   }
   if(selected===i)dot(g,pt,22,col+'29')
   glyph(g,pt,i,12)
   fade(g,step(a,.74,.995),()=>text(g,fix(s[i],h>1.005?3:2),pt[0],pt[1]-34,col,25,89))
  })
 }
 if(guide>0)fade(g,guide,()=>{
  for(let j=0;j<2;j++){
   const p=wrist(2*j,0),q=wrist(2*j+1,0)
   bracket(g,at(p,0,23),at(q,0,23),style[j],5)
   text(g,digit(j),(p[0]+q[0])/2,554,style[j],29,99,true)
  }
 })
}
function initial(g,x,L){
 const a=step(x,.01,.94),b=step(x,1.01,1.92)
 if(x<3.2){
  const P=j=>[692+(j%10)*40,103+floor(j/10)*39]
  fade(g,1-step(x,2.74,3.2),()=>{
   const u=clip(a*1.091)
   for(let j=0;j<100;j++){
    const p=P(j),v=step(u,j*.006,.37+j*.006)
    const at=to(landing,p,v)
    if(v>0){
     dot(g,at,10*v,gold+'9c',1.9)
     if(j<50)dot(g,at,8*v*step(b,j*.011,.46+j*.011),sea)
    }
   }
   fade(g,a,()=>text(g,L('假設','Suppose')+'    p = 0.80',883,52,gold,25,531))
   fade(g,b,()=>{
    text(g,L('觀察頻率','Frequency')+'    0.50',883,520,sea,26,580)
    line(g,[658,280],[1080,280],sea,2.4)
   })
   const v=step(x,2,2.95)
   fade(g,b,()=>{
    line(g,landing,[155,300],wine,2.5,[6,5])
    travel(g,landing,[155,300],b,sea)
    mark(g,[155,300],sea,7)
    text(g,'0.50',265,300,sea,25,89)
    fade(g,v,()=>{
     line(g,[213,180],[213,180+120*v],wine,2.5)
     for(const y of [180,180+120*v])line(g,[201,y],[225,y],wine,2.5)
     text(g,'0.30',295,240,wine,29,114)
     text(g,L('有人出現','Human presence'),326,390,ink,24,322)
    })
   })
  })
 }
 if(x>3)fade(g,span(x,3,3.59,5.81,6.15),()=>{
  const u=step(x,3,3.96),s=step(x,4,4.96)
  const p=[733,286],q=[1048,286],row=[p,q]
  for(let j=0;j<2;j++){
   const mid=row[j],col=style[j]
   const rim=seq(91,i=>polar(mid,123,i/90*u))
   path(g,rim,col,3)
   text(g,digit(j),mid[0],106,col,33,93,true)
  }
  for(let j=0;j<4;j++){
   const q=at(row[floor(j/2)],j%2?46:-46,0),p=wrist(j,raw[j])
   const m=to(p,q,step(x,3+.087*j,3.69+.087*j))
   glyph(g,m,j,15)
   fade(g,s,()=>text(g,fix(raw[j]),m[0],m[1]+46,palette[j],24,72))
  }
  for(let i=0;i<4;i++)ripple(g,wrist(i,raw[i]),step(x,4+.145*i,4.52+.145*i),palette[i],23)
  const f=step(x,5.03,5.88)
  if(f>0){
   const r=886+119*sin(2*PI*f)
   line(g,[633,498],[1139,498],gray,2)
   line(g,[633,498],[r,498],sea,11);line(g,[r,498],[1139,498],wine,11)
   mark(g,[r,498],gold);text(g,'?',r,541,gold,31,80)
  }
 })
}
function mesh(g,p,h,a=1,color=sea){
 if(a<=0)return
 const point=(i,j)=>at(p,h*(i/20-.5),h*(j/20-.5))
 for(let j=0;j<=20;j++){
  const v=step(a,.014*j,.72+.014*j)
  for(let k=0;k<2;k++)line(g,point(k?j:0,k?0:j),point(k?j:20*v,k?20*v:j),color+'78',1.5)
 }
}
function dataRoles(g,x,L){
 const target=[742,293],h=step(x,6,7.15),f=step(x,7,7.88)
 for(let j=0;j<4;j++){
  const p=wrist(j,raw[j]),q=at(target,j%2?53:-53,j>1?53:-53)
  fade(g,1-f,()=>glyph(g,to(p,q,step(x,6+j*.09,6.68+j*.09)),j,11))
 }
 fade(g,h,()=>mesh(g,target,286,f))
 fade(g,f,()=>text(g,'20 × 20',742,482,sea,27,250))
 const words=[L('擬合','Fit'),L('評估','Evaluate'),L('區間','Intervals'),L('檢查','Check')]
 const a=step(x,10.05,10.98)
 for(let i=0;i<4;i++){
  const q=[1004,108+122*i],source=[885,178+79*i],c=palette[i],u=step(x,7.29+i*.095,7.68+.095*i)
  const v=step(x,8+i*.45,8.58+.45*i)
  fade(g,u,()=>{
   const end=to(source,q,u)
   line(g,source,end,c+'80',2,[5,6])
   for(let j=0;j<8;j++){
    const z=at(end,(j%4-1.5)*12,j<4?-7:7)
    dot(g,z,4,paper);dot(g,z,4,c,1.4)
    dot(g,z,4*clip(10*v-j),c)
   }
   fade(g,v,()=>text(g,words[i],1131,q[1],c,23,190))
   if(a>0&&a<1)project(g,end,source,a,c)
  })
 }
 if(a>0)fade(g,a,()=>line(g,[949,409],[1214,409],gold,2,[5,6]))
}
function warm(g,x,L){
 const a=step(x,11.01,11.88),u=step(x,12.88,14.67),temp=1+u
 const v=temperature(classes,temp),p=center
 const reveal=step(x,12,12.93)
 if(reveal>0&&reveal<1){
  const bead=polar(p,168,.8*reveal)
  path(g,seq(75,j=>polar(p,168,j*.8*reveal/74)),gold,2.8);mark(g,bead,gold,5)
 }
 const select=step(x,15,15.96)
 let start=0
 for(let i=0;i<4;i++){
  const d=v[i],s=start,m=s+d*.5;start+=d
  const q=polar(p,i===1?select*21:0,m)
  const outer=seq(101,j=>polar(q,155,a*(s+d*j/100)))
  const inner=seq(101,j=>polar(q,109,a*(s+d*(100-j)/100)))
  path(g,[...outer,...inner],palette[i]+'de',1,true)
  if(a>.2)line(g,inner.at(-1),outer[0],paper,3)
  if(i===1&&select>0){
   const w=polar(q,184,m)
   fade(g,select,()=>{dot(g,w,15,paper);text(g,'K',w[0],w[1],sea,27,65,true)})
  }
 }
 if(a<1){const z=polar(p,132,a*.8);project(g,landing,z,a,gold)}
 fade(g,a,()=>{
  text(g,'T = '+fix(temp),p[0],p[1]-36,gray,24,168)
  text(g,fix(v[0],3),p[0],p[1]+11,gold,32,161)
  text(g,'Σ = 1',p[0],p[1]+57,gray,23,148)
 })
 const r=step(x,14,14.92)
 fade(g,reveal*(1-step(x,14.86,15.16)),()=>{
  text(g,'p → p¹⁄ᵀ / Σ p¹⁄ᵀ',881,506,ink,29,471,true)
  if(r>0)fade(g,r,()=>text(g,'T = 2     √p',881,552,gold,24,392))
 })
 fade(g,select,()=>text(g,L('指定類別','Named class')+'    K',890,529,sea,25,482))
}
function curve(g,x,L,h){
 const q=(p,v)=>[658+421*p,493-405*v]
 const f=step(x,16,16.92)
 const v=p=>q(p,rescale(p,h))
 line(g,q(0,0),q(1,0),gray);line(g,q(0,0),q(0,1),gray)
 line(g,q(0,0),q(1,1),gray+'77',2,[6,7])
 const linePts=seq(130,i=>v(f*i/129))
 path(g,linePts,wine,4);if(f<1)mark(g,v(f),gold,6)
 text(g,'p',1111,493,gray,28,54,true);text(g,'q',658,54,gray,28,51,true)
 fade(g,f,()=>{
  text(g,'q = p / (p + h (1 − p))',889,552,ink,26,557,true)
  text(g,'h = '+fix(h),875,89,gold,25,175)
  for(const i of [0,1,2]){
   const p=raw[i],z=v(p)
   line(g,q(p,0),z,palette[i]+'87',1.8,[4,6])
   line(g,z,q(0,rescale(p,h)),palette[i]+'87',1.8,[4,6])
   glyph(g,z,i,9)
  }
 })
 const k=step(x,17.97,18.92)
 if(k>0&&k<1)for(const i of [0,1,2]){
  const p=raw[i],s=rescale(p,h)
  const src=v(p),d=wrist(i,s)
  const dest=to(src,d,k)
  fade(g,sin(PI*k),()=>{line(g,src,dest,palette[i]+'89',1.4,[5,8]);glyph(g,dest,i,7)})
 }
}
// Transfer each of the four lengths from its original baseline to one of two sums.
export function combine(g,h,move=1,show=1,{rawTrace=false,compact=0,labels=true}={}){
 const s=scores(h),z=sums(s)
 for(let j=0;j<2;j++){
  const c=style[j],y=mix(178,147,compact)+mix(187,101,compact)*j
  const U=mix(400,336,compact),left=661
  const a=j?show:move
  if(a<=0)continue
  fade(g,step(a,.31,.92),()=>{
   line(g,[left,y],[left+U*1.12,y],pale,1.7)
   text(g,digit(j),597,y,c,31,61,true)
   if(labels)text(g,fix(z[j]),left+U*z[j],y-42,c,26,113)
   if(rawTrace){
    const prev=sums(raw)[j]
    line(g,[left,y+24],[left+U*prev,y+24],gray+'92',2,[5,6])
    dot(g,[left+U*prev,y+24],5,gray,1.7)
   }
  })
  for(let k=0;k<2;k++){
   const i=j*2+k,x0=left+(k?s[i-1]*U:0)
   const b=step(a,.18*k,.82+.18*k),p=to(wrist(i,0),[x0,y],b),q=to(wrist(i,s[i]),[x0+U*s[i],y],b)
   if(b>0){
    const lift=sin(PI*b)*(k?-37:32)
    const first=at(p,0,lift),last=at(q,0,lift)
    line(g,first,last,palette[i]+'2b',24)
    line(g,first,last,palette[i],7)
    dot(g,first,4,paper);glyph(g,last,i,9)
   }
  }
 }
}
function totals(g,x,L,h){
 const a=step(x,19,19.9),b=step(x,20,20.86)
 combine(g,h,a,b,{rawTrace:x>21})
 const v=span(x,20.55,20.92,23.58,23.96)
 const z=sums(scores(h)),gap=z[0]-z[1]
 if(x>22&&x<23){
  const p=[661+400*z[1],365]
  const k=step(x,22.02,22.93)
  ripple(g,p,k,wine,31);if(k>0&&k<1)project(g,p,[p[0],469],k,wine)
 }
 fade(g,v,()=>{
  const end=z.map(v=>661+400*v)
  for(let j=0;j<2;j++)line(g,[end[j],202+187*j],[end[j],469],style[j]+'69',1.9,[5,7])
  bracket(g,[end[0],469],[end[1],469],gold)
  text(g,'A − B = '+(gap>=0?'+':'')+fix(gap,3),885,540,gap>=0?sea:wine,28,403)
 })
 const k=step(x,23.07,23.93)
 if(k>0&&k<1){
  const p=to([661,178],[661+400*z[0],178],k)
  const q=to([661,365],[661+400*z[1],365],k)
  fade(g,sin(k*PI),()=>line(g,p,q,gold,2.1,[4,4]))
 }
}
const demo=field()
function square(g,x,L){
 const u=step(x,24,24.88),v=step(x,25,25.56),w=step(x,25.32,25.95)
 const p=[676,118],len=356,cut=demo.s[0],tail=demo.s[1]
 const pos=(a,b)=>at(p,len*a,len*b),cross=1-tail
 const verts=(a,b,c,d)=>[pos(a,b),pos(c,b),pos(c,d),pos(a,d)]
 const labels=[0,1,1,2]
 const boxes=[verts(cut,0,1,cross),verts(0,0,cut,cross),verts(cut,cross,1,1),verts(0,cross,cut,1)]
 const h=step(x,26.03,26.95)
 const dest=[verts(.5,tail,1,1),verts(0,0,.5,cross),verts(0,cross,.5,1),verts(.5,0,1,tail)]
 const shift=step(x,27.29,27.71),fadeSquare=1-step(x,27.04,27.32)
 fade(g,fadeSquare,()=>{
  const outline=verts(0,0,1,1)
  for(let j=0;j<4;j++)travel(g,outline[j],outline[(j+1)%4],clip(4*u-j),gray,4)
  fade(g,1-step(h,.04,.99),()=>{
   if(v>0)travel(g,pos(cut,0),pos(cut,1),v,gold,5)
   if(w>0)travel(g,pos(0,cross),pos(1,cross),w,sea,5)
  })
  fade(g,step(w,.34,.99),()=>{
   for(let i=0;i<4;i++){
    const points=boxes[i].map((p,j)=>to(p,dest[i][j],h)),k=labels[i],c=[gray,sea,wine][k]
    path(g,points,c+(k===1?'51':'16'),1,true);path(g,[...points,points[0]],paper,1.7)
    if(i<2){const m=to(points[0],points[2],.5);text(g,k,...m,c,33,60)}
   }
  })
  fade(g,u*(1-step(h,.09,.48)),()=>{
   text(g,'q₁ = 0.50',766,77,gold,25,227)
   text(g,'q₂ ≈ 0.059',1127,460,sea,23,170)
   if(w>0)line(g,pos(1,cross),[1047,460],sea)
  })
  fade(g,h,()=>text(g,'Pr(Z = 1) = 0.50',856,526,sea,29,405))
 })
 fade(g,shift,()=>{
  const y=300,xs=[660,878,1096]
  line(g,[612,y],[1152,y],gray,2)
  for(let j=0;j<3;j++){
   const top=y-313*demo.pmf[0][j]
   line(g,[xs[j],y],[xs[j],top],sea,5);dot(g,[xs[j],top],9,sea)
   text(g,j,xs[j],y+34,ink,25,60)
  }
  bracket(g,[660,388],[878+218*step(x,27.42,27.96),388],gold,12)
  text(g,L('示意加闊','Illustrative widening'),875,456,gold,25,528)
 })
}
// Share axis uses abstract budget units. The derivative of the second gain
// is shown as a positive marginal value evaluated at B minus the first share.
const splitAxis=(t,B=2)=>617+t/B*554
export function ribbon(g,t,B=2,y=479,motion=1,ghost=null,values=true){
 const x=u=>splitAxis(u,B),p=[x(t),y]
 const lo=max(0,B-cap),hi=min(B,cap)
 for(const [j,z]of [t,B-t].entries()){
  const start=x(j?B:0),end=mix(start,x(t),motion),c=style[j]
  line(g,[start,y],[end,y],c+'2c',32);line(g,[start,y],[end,y],c,7)
  const m=(start+end)/2
  if(values)fade(g,step(motion,.76,.99),()=>{
   text(g,digit(j)+'  '+fix(z),j?1043:746,y+58,c,26,222)
  })
 }
 for(const k of [lo,hi])line(g,[x(k),y-16],[x(k),y+16],gray,2)
 line(g,[x(B/2),y-27],[x(B/2),y+28],gold,2,[4,4])
 if(ghost!==null){line(g,[x(ghost),y-24],[x(ghost),y+24],pale,3);dot(g,[x(ghost),y],6,gray,2)}
 if(motion>=.997)mark(g,p,gold,8)
}
function marginalChart(g,weights,t,B=2,progress=1,kind='slope',ghost=null){
 const X=a=>splitAxis(a,B),top=Math.max(...weights),W=top>1.13?308/top:277,Y=z=>391-W*z
 const fn=(i,a)=>kind==='gain'?gain(weights[i],a):marginal(weights[i],i?B-a:a)
 const point=(i,a)=>[X(a),Y(fn(i,a))]
 line(g,[617,68],[617,391],gray,1.8);line(g,[617,391],[1170,391],gray,1.8)
 for(const f of [0,.5,1]){
  const a=B*f
  text(g,fix(a,1),X(a),418,gray,22,72)
  if(f===.5)line(g,[X(a),391],[X(a),77],gold+'6D',1.8,[5,6])
 }
 for(let j=0;j<2;j++){
  const pts=seq(100,i=>point(j,B*i*progress/99)),col=style[j]
  path(g,pts,col,4.3)
  if(progress<1)mark(g,pts.at(-1),col,6)
 }
 if(kind==='slope'){
  const p=point(0,t),q=point(1,t)
  if(ghost!==null)line(g,[X(ghost),92],[X(ghost),469],gray+'63',2,[5,5])
  fade(g,step(progress,.61,.98),()=>{
   line(g,[p[0],479],[p[0],min(p[1],q[1])],gold,2.3,[4,6])
   if(abs(p[1]-q[1])<3)mark(g,p,gold,8)
   else{dot(g,p,6,sea);dot(g,q,6,wine)}
  })
 }
}
function allocation(g,x,L,h){
 const f=step(x,28,28.98),a=step(x,29,29.88)
 const t= x<31? .56+.88*a:place(sums(scores(h)))[0]
 const p=step(x,31,31.78),u=mix(1.44,t,p)
 ribbon(g,x<31?t:u,2,479,f,x>33?demo.rows[0].t[0]:null)
 fade(g,span(x,28.24,28.93,30,30.44),()=>{
  text(g,'A + B = 2',888,122,ink,36,401,true)
  text(g,'A, B ≤ 1.5',888,202,gray,28,351)
  const left=splitAxis(.5),right=splitAxis(1.5)
  bracket(g,[left,315],[right,315],gold,9)
  for(const j of [left,right])line(g,[j,315],[j,452],gold+'8d',2,[5,5])
  if(x>=29)mark(g,[splitAxis(t),315],gold,6)
 })
 if(x>=30&&x<31.15)fade(g,span(x,30.17,30.41,30.9,31.13),()=>{
  marginalChart(g,sums(raw),0,2,step(x,30.21,30.95),'gain')
  text(g,'u(t) = z (1 − e⁻ᵗ)',900,95,ink,25,391,true)
 })
 if(x>=31.03){
  fade(g,step(x,31.03,31.28),()=>{
   marginalChart(g,sums(scores(h)),u,2,step(x,31.05,31.81),'slope',x>33?demo.rows[0].t[0]:null)
   fade(g,1-step(x,33.94,34.19),()=>text(g,'mA (t)  =  mB (2 − t)',889,57,ink,26,530,true))
   const m=step(x,32.1,32.93)
   if(m>0&&m<1)project(g,[splitAxis(u),391-277*marginal(1,u)],[splitAxis(u),479],m,gold)
   const fadeRegret=step(x,34,34.87)
   fade(g,fadeRegret,()=>{
    fade(g,step(x,34.19,34.43),()=>text(g,'R = U* − U',871,59,ink,28,452,true))
    bracket(g,[871-89*fadeRegret,86],[871+89*fadeRegret,86],gold,5)
   })
  })
 }
}
// Reported points stay discrete. Only the projection onto the axis moves.
function networks(g,x,L){
 const a=step(x,35,35.85)
 const origin=[890,304]
 for(let i=0;i<20;i++){
  const q=[644+i%5*120,123+Math.floor(i/5)*120],u=step(a,i*.021,.59+i*.021)
  const p=q
  const b=37
  if(i===0||u>0)fade(g,i===0?1:step(u,0,.3),()=>mesh(g,p,2*b,u,i%2?sea:blue))
 }
 fade(g,a,()=>text(g,L('合成網絡','Synthetic networks')+'   20 × 400',889,550,ink,25,593))
}
function calibration(g,x,L){
 const f=step(x,36.56,37.03),a=step(x,37,37.91),p=[669,473],point=(i,j)=>at(p,i*385,-j*385)
 line(g,p,point(1,0),gray);line(g,p,point(0,1),gray)
 text(g,'p',1089,475,gray,23,62,true);text(g,'f',666,53,gray,25,62,true)
 line(g,p,point(1,1),pale,2.5,[5,5])
 for(let i=0;i<5;i++){
  const u=step(f,i*.096,.61+i*.096)
  const b=point((i+1)/5,0)
  line(g,b,at(b,0,-352*u),gray+'33',1.3,[3,6])
 }
 const q=point(.8,.5),m=point(.8,.8)
 fade(g,f,()=>{
  travel(g,m,q,step(f,.19,.87),wine);mark(g,m,gold);mark(g,q,sea)
  text(g,'0.30',1054,220,wine,24,101)
 })
 fade(g,a,()=>{
  text(g,'ECE = Σ w |f − p̄|',879,548,ink,27,564,true)
  const t=to(q,[991,517],a)
  bracket(g,at(t,-a*64,0),at(t,a*64,0),gold,4)
 })
}
const reportNames=[['最高分類','Top label'],['指定類別','Named class'],['相對遺憾率','Relative regret'],['覆蓋率','Coverage']]
const reportTags=[['原始','Raw'],['溫度','Temperature'],['任務','Task']]
function estimates(g,x,L,index){
 const row=reported[index],label=reportNames[index]
 const t0=[38,39,41,44][index],vo=step(x,t0,t0+.42)
 const domain=[[0,.36],[0,.14],[0,3.25],[.8,1]][index]
 const X=n=>624+(n-domain[0])*525/(domain[1]-domain[0])
 const isRegret=index===2
 text(g,L(...label)+(index<2?'   ECE':''),879,63,ink,26,649)
 line(g,[624,485],[1149,485],gray,1.8)
 const tick=index===3?[.8,.9,1]:index===2?[0,1,2,3]:index===1?[0,.04,.08,.12]:[0,.1,.2,.3]
 for(const v of tick){
  const xx=X(v)
  text(g,v+(isRegret?'%':''),xx,519,gray,22,87)
  line(g,[xx,485],[xx,116],v===.9?gold:pale,1.6,[5,5])
 }
 const timing=[[38.02,38.38],[39.04,39.47,40.03],[41.075,42,42.46],[44.01,44.42]][index]
 for(let j=0;j<row.length;j++){
  const lift=step(x,timing[j],timing[j]+(index===2&&!j?.8:index===1&&j===2?.73:.45))
  if(!lift)continue
  const label=index===3?(j?L('加闊後','Widened'):L('原本','Base')):L(...reportTags[j])
  const y=(row.length===2?200:167)+j*(row.length===2?164:121),[val,spread]=row[j],c=[wine,blue,sea][j],d=isRegret?2:3
  const final=[X(val),y],p=to([X(domain[0]),y],final,lift)
  let wh=index===2?step(x,43+j*.09,43.53+j*.13):step(lift,.87,.999)
  fade(g,step(lift,.01,.29),()=>{
   line(g,[X(domain[0]),y],p,c+'36',14)
   line(g,[X(domain[0]),y],p,c,3)
   fade(g,step(lift,.79,.97),()=>{
    const tag=label+'    '+fix(val,d)+(isRegret?'%':'')+'  ± '+fix(spread,d)+(isRegret?'%':'')
    text(g,tag,882,y-43,c,24,614)
   })
   if(wh>0)bracket(g,[X(val-wh*spread),y],[X(val+wh*spread),y],c,9)
   mark(g,p,c,8)
  })
 }
 if(vo<1)line(g,[624,485],[624+vo*525,485],gold,2)
 if(index===2){
  const a=step(x,43,43.88)
  fade(g,a,()=>text(g,L('跨次離散程度','Reported spread'),885,565,gray,22,517))
 }
}
function cumulative(g,x,L){
 const a=step(x,45,45.91),b=step(x,46.04,46.93),c=step(x,47.05,47.86)
 const X=v=>604+566*v
 for(let i=0;i<2;i++){
  const y=169+i*165,dist=demo.pmf[i]
  let p=0
  text(g,digit(i),559,y,style[i],26,45,true)
  for(let j=0;j<3;j++){
   const t=p+dist[j],q=[X(p),y],z=[X(t),y],color=[gray,style[i],gold][j]
   fade(g,step(a,.19*j,.57+.19*j),()=>{
    const end=to(q,z,step(a,j*.19,.57+.19*j))
    line(g,q,end,color+'33',44);line(g,q,end,color,6)
    line(g,at(q,0,-27),at(q,0,27),paper,3.5)
    text(g,j,(q[0]+z[0])/2,y-46,color,22,36)
   })
   p=t
  }
  fade(g,c,()=>text(g,fix(dist[2]*100,2)+'%',1044,y+59,gold,23,140))
 }
 const m=step(x,46.38,47.65)
 fade(g,b,()=>{
  text(g,'95%',X(.95),69,gold,24,111)
  line(g,[X(.95),95],[X(.95),95+306*b],gold,2.1,[4,4])
 })
 if(m>0){
  fade(g,m,()=>{
   const X=v=>765+(v-.94)*435/.06
   text(g,L('放大右尾','Tail detail'),632,508,gray,21,225)
   line(g,[X(.95),451],[X(.95),561],gold,2.1,[4,4])
   for(let i=0;i<2;i++){
    const y=479+57*i,col=style[i],q=[X(1-demo.pmf[i][2]),y]
    line(g,[765,y],[1200,y],pale,2)
    const p=to([1200,y],q,step(x,46.97+i*.35,47.6+i*.36))
    line(g,p,[1200,y],col,4)
    glyph(g,p,2*i,8)
   }
  })
 }
}
function costly(g,x,L){
 const h=step(x,48,48.95)
 const v=step(x,49.61,49.94),q=step(x,50.01,50.92)
 const m=demo.rows[1],u=demo.rows[2]
 const t=mix(m.t[0],u.t[0],h)
 ribbon(g,t,2,474,1,m.t[0])
 const tone=step(x,48.9,49.19)
 fade(g,1-step(x,48.65,48.9),()=>{
  text(g,L('教學上端點','Teaching endpoints'),878,85,ink,24,624)
  for(let j=0;j<2;j++){
   const y=194+j*122
   text(g,digit(j),612,y,style[j],26,51,true)
   for(let i=0;i<demo.upper[j];i++){
    const z=[687+i*232,y]
    line(g,z,at(z,220*h,0),style[j],9)
    glyph(g,at(z,220*h,0),j*2,9)
   }
  }
 })
 fade(g,tone,()=>{
  const field=v>=.5?'mean':'stress'
  const end=field==='mean'?0.67:2,lo=field==='mean'?.56:1.76
  const X=n=>659+476*(n-lo)/(end-lo)
  text(g,field==='mean'?L('按平均數評分','Score on means'):L('按上端點評分','Score on upper counts'),884,83,ink,26,665)
  for(const [j,policy]of [m,u].entries()){
   const y=187+142*j,profit=policy[field],color=j?wine:sea
   const factor=step(x,48.96,49.53)
   const p=[mix(659,X(profit),factor),y]
   const show=1-4*v*(1-v)
   fade(g,show,()=>{
    line(g,[659,y],p,color+'27',20);line(g,[659,y],p,color,4.7)
    mark(g,p,color)
    fade(g,step(factor,.72,1),()=>text(g,(j?L('上端點方案','Upper plan'):L('平均方案','Mean plan'))+'    '+fix(profit,4),892,y-38,color,23,548))
   })
  }
  for(const z of [lo,end])text(g,fix(z),X(z),378,gray,22,103)
  if(q>0){
   const t=q*(X(m.mean)-X(u.mean))
   bracket(g,[X(u.mean),238],[X(u.mean)+t,238],gold,7)
  }
 })
}
function context(g,x,L){
 const p=center,a=step(x,51,51.91),b=step(x,52,52.89),c=step(x,53,53.98),d=step(x,54,54.84)
 fade(g,1-c,()=>{
  const target=[872,178]
  const q=to(landing,target,a)
  glyph(g,q,0,15)
  fade(g,a,()=>{
   text(g,L('有人出現','Human presence'),872,107,ink,27,513)
   for(let i=0;i<2;i++){
    const r=[702+i*337,371],m=to(target,r,b)
    line(g,target,m,gray,2.1,[5,6])
    glyph(g,m,0,10)
    fade(g,b,()=>text(g,i?L('職員','Staff'):L('獲准訪客','Visitor'),r[0],435,ink,25,288))
   }
  })
 })
 if(c>0)fade(g,c,()=>{
  const u=step(x,53.14,53.93)
  mesh(g,p,281,u)
  for(let j=0;j<4;j++){
   const q=polar(p,211,j/4+.125),r=polar(p,211,(j+1)/4+.125)
   line(g,q,to(q,r,u),wine,2.6,[7,6])
  }
  text(g,L('合成範圍','Simulation only'),887,509,wine,24,520)
  if(d>0){
   const r=854+177*d
   fade(g,d,()=>{line(g,[r,143],[r,424],gold,3);text(g,'?',r,94,gold,27,73)})
  }
 })
}
function rounded(g,x,L){
 const k=step(x,55,55.93),m=step(x,56,56.88),u=step(x,57,57.95),a=step(x,58,58.92),v=step(x,59,59.94)
 const X=j=>607+j*72
 const label=L('論文報告','Reported')
 text(g,'2.64%',897,98,ink,30,318)
 const p=[X(0),171],q=[X(8),171]
 travel(g,p,q,k,wine)
 for(let j=0;j<8;j++){
  const a=step(m,j*.05,.63+j*.05),col=j?sea:wine
  if(a>0){
   line(g,[X(j)+5,171],[mix(X(j)+5,X(j+1)-5,a),171],col,19)
   line(g,[X(j),154],[X(j),188],paper,2)
  }
 }
 fade(g,m,()=>text(g,'0.33%',X(0)+36,228,wine,23,127))
 if(u>0){
  bracket(g,[X(1),251],[mix(X(1),X(8),u),251],gold)
  fade(g,u,()=>{
   text(g,'7 / 8 = 87.50%',908,312,sea,31,417)
   text(g,label+'   87.46 ± 2.20 %',885,419,wine,25,656)
  })
 }
 fade(g,a*(1-step(x,59,59.28)),()=>{
  text(g,L('差 0.04 個百分點','Gap of 0.04 percentage points'),881,505,gray,22,694)
  bracket(g,[881-229*a,541],[881+229*a,541],gold,5)
 })
 fade(g,step(x,59.31,59.91),()=>{
  text(g,L('未經獨立重跑','No independent rerun'),885,526,gray,24,625)
  bracket(g,[885-175*v,552],[885+175*v,552],gold,4)
 })
}
function study(g,x,L){
 const a=step(x,35.85,36.72)
 const ring=[283,279]
 for(let j=0;j<20;j++){
  const p=polar(ring,179,j/20)
  const q=[644+(j%5)*120,123+floor(j/5)*120]
  const f=step(a,j*.018,.64+j*.018)
  if(f>0){
   const dest=to(q,p,f)
   mesh(g,dest,mix(76,28,f),f,j%2?blue:sea)
   dot(g,dest,3,sea)
  }
 }
 fade(g,step(a,.84,1),()=>{
  text(g,'20 × 400',283,255,ink,33,269)
  text(g,L('合成格','Synthetic cells'),283,307,gray,21,303)
  const y=step(x,43,43.91)
  if(y>0&&y<1){
   const curve=seq(80,i=>polar(ring,149,i*y/79))
   path(g,curve,gold,2);mark(g,curve.at(-1),gold,4)
  }
  text(g,L('論文報告','Paper results'),283,535,wine,25,395)
 })
}
export function closingPlate(g,h=1,progress=0,r=0,L=(a,b)=>a+'   '+b){
 ruler(g,h,1,1)
 if(progress>0)combine(g,h,step(progress,0,.68),step(progress,.27,1),{compact:1,rawTrace:h>1.001})
 if(r>0){
  const t=place(sums(scores(h)))[0],v=mix(demo.rows[0].t[0],t,step(r,.37,.88))
  ribbon(g,v,2,432,step(r,0,.31),demo.rows[0].t[0])
  fade(g,step(r,.27,.43),()=>text(g,L('預算','Budget')+'   2',888,355,ink,25,405))
 }
}
function question(g,x,L){
 const f=step(x,60.08,60.96)
 const u=step(x,61.02,61.92)
 const h=mix(4,1,f)
 closingPlate(g,h)
 const p=[742,202],q=[1020,202]
 for(let j=0;j<4;j++){
  const target=at(j<2?p:q,j%2?46:-46,0),a=wrist(j,scores(h)[j])
  fade(g,f,()=>{
   const z=to(a,target,step(f,0,.94))
   glyph(g,z,j,13)
  })
 }
 fade(g,f,()=>{
  text(g,'A',742,127,sea,30,77,true);text(g,'B',1020,127,wine,30,77,true)
  const k=step(x,61,61.91)
  line(g,[620,399],[1170,399],gray,2.8)
  const t=895+98*sin(T*k)
  bracket(g,[620,399],[t,399],sea,12);bracket(g,[t,399],[1170,399],wine,12)
  mark(g,[t,399])
  text(g,'?',t,451,gold,32,70)
  text(g,L('兩格示例','Two-cell example'),895,548,gray,24,511)
 })
}
export function finish(g,lang){question(g,62,(a,b)=>loc(lang,a,b))}
export const lab={
 title:['個別排序和總和','Order and totals'],
 intro:['圓點屬甲格，菱形屬乙格。試把勝算除數由 1 增至 4，再改變預算或比較上端點。這是獨立教學例子。','Circles belong to A, diamonds to B. Try odds divisors 1 and 4. Change the budget or compare upper endpoints in this separate example.'],
 chapter:4,
 controls:[
  {key:'factor',label:['勝算除數','Odds divisor'],min:1,max:8,step:.25,value:4},
  {key:'budget',label:['預算單位','Budget units'],min:1,max:3,step:.05,value:2},
  {key:'plan',label:['分配依據','Plan weights'],options:[[0,'原始總和','Original sums'],[1,'調整總和','Adjusted sums'],[2,'95% 上端點','95th percentiles']],value:1}
 ],
 format(key,n){return Number(n).toFixed(2)},
 readout(p){
  const a=read(p),out='A = '+fix(a.t[0])+', B = '+fix(a.t[1]),means=a.z.map(x=>fix(x,3)).join(' / '),weights=a.weights.map(x=>fix(x,3)).join(' / ')
  return ['調整總和 '+means+'。方案權重 '+weights+'。分配 '+out+'。每格上限 1.5。','Adjusted sums '+means+'. Weights '+weights+'. Allocation '+out+'. Cap 1.5 per cell.']
 }
}
function experiment(g,s,L){
 const a=read(s.params),t=a.t[0]
 ruler(g,a.factor,1,1)
 text(g,L('調整分數','Adjusted scores'),292,55,ink,24,442)
 marginalChart(g,a.weights,t,a.budget)
 ribbon(g,t,a.budget,479)
 text(g,'A   '+fix(a.weights[0],3)+'      B   '+fix(a.weights[1],3),883,53,gray,25,527)
}
export function draw(g,s){
 const L=(a,b)=>loc(s.lang,a,b)
 if(s.params)return experiment(g,s,L)
 const x=offsets[s.chapter]+s.cue+s.u
 const layer=(a,b,fn,left=.18,right=.21)=>fade(g,span(x,a,a+left,b-right,b),()=>fn(g,x,L))
 const h=1+3*(span(x,17,17.91,18.69,19.02)+span(x,21.01,21.95,27.86,28.18)+span(x,33,33.91,50.29,51.01)+step(x,54.26,55.1))
 if(x<60){
  const off=span(x,35.63,36.01,44.97,45.29)
  fade(g,1-off,()=>ruler(g,h,step(x,3,3.95),step(x,3.31,3.93)))
 }
 if(x<6.16)initial(g,x,L)
 layer(6.1,11.1,dataRoles,.31,.39)
 layer(10.96,16.07,warm,.21,.28)
 layer(15.94,19.05,(g,x,L)=>curve(g,x,L,h),.25,.27)
 layer(19,24.07,(g,x,L)=>totals(g,x,L,h),.21,.21)
 layer(24,28.05,square,.19,.28)
 layer(28,35.11,(g,x,L)=>allocation(g,x,L,h),.12,.29)
 layer(35,36.1,networks,.15,.35)
 layer(35.79,44.96,study,.13,.26)
 if(x>44.38&&x<45.33)fade(g,span(x,44.38,44.58,45.18,45.33),()=>{
  const p=[283,279]
  for(let j=0;j<4;j++){
   const src=polar(p,179,(j+2)/5)
   const dest=wrist(j,demo.s[j]),f=step(x,44.52+.077*j,45+.072*j)
   const q=to(src,dest,f)
   line(g,src,q,palette[j]+'75',1.8,[4,6])
   glyph(g,q,j,11)
  }
 })
 layer(36.46,38.01,calibration,.27,.17)
 for(const [i,[a,b]]of [[38,39],[39,41],[41,44],[44,45]].entries())layer(a,b,(g,x,L)=>estimates(g,x,L,i),.083,.091)
 layer(45,48.09,cumulative,.17,.29)
 layer(48,51.11,costly,.15,.29)
 layer(51,55.04,context,.13,.25)
 layer(55,60.13,rounded,.13,.26)
 if(x>=60)question(g,x,L)
}
