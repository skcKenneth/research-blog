// A nine-point keyboard crosses the lander, the score plane and an observer's balance.
import {values,crews,A,B,take,stages,points,rules,allowed,select,original,fair,area,tool,stations,hidden,switchBonus} from './data.mjs'
export {lab} from './data.mjs'
export const nativePalette=true,landing=[640,290],offsets=[1,11,22,34,46,57]
const {sin,cos,PI,exp,max,min,abs,round,floor,sqrt,log,atan2,hypot}=Math,turn=2*PI
const wine='#7A1E3A',blue='#086C70',ink='#231F23',grey='#5E5256',rule='#BBAD9F',gold='#875607',leaf='#365E4A',paper='#FBF6E9'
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



const C=[wine,blue,'#494A90','#984819',leaf],names=['Alice','Bob','Charlie','David','Erin']
function box(g,p,w,h,color,stroke,wid=2){
 const [x,y]=p
 poly(g,[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],color,stroke,wid)
}
function move(p,b,t,f=-85){return shift(xy(p,b,t),0,f*sin(t*PI))}
function band(g,x,y,w,h,col){if(w>0)box(g,[x+w/2,y],w,h,col)}
function key(g,p,s=1){
 const [x,y]=p
 box(g,[x,y+6*s],198*s,83*s,gold)
 box(g,p,198*s,83*s,paper,gold,3*s)
 for(let j=0;j<4;j++)for(let i=0;i<10;i++){
  if(j===3&&i>=2&&i<=7)continue
  box(g,shift(p,(i-4.5)*18*s,(j-1.5)*17*s),14*s,12*s,i===4&&j===1?sun:gold)
 }
 box(g,shift(p,0,25.5*s),101*s,12*s,gold)
}
function crate(g,p,r,col){
 const a=shift(p,-r,-r*.57),b=shift(p,r,-r*.57),c=shift(p,0,-r*1.12),d=shift(p,0,0)
 poly(g,[a,c,b,d],paper,col)
 for(const [q,shade] of [[a,'C5'],[b,'E4']])poly(g,[q,d,shift(d,0,1.04*r),shift(q,0,1.04*r)],col+shade,col,1.2)
 g.seg(xy(a,c,.48),xy(d,b,.48),gold,1.6)
}
function lens(g,p,r,col,q){
 g.ring(p,r+7,col+'50',2)
 for(let i=0;i<3;i++)g.curve(t=>polar(p,r+7,q*1.4+turn*i/3+t*.97),col,3,22)
}
function stake(g,p,i,r=25){
 const col=C[i];g.dot(p,r+3,paper);g.dot(p,r,col);g.text('ABCDE'[i],...p,r*1.28,paper)
}
const dock=(j,k)=>[k?865+66*(j%5):145+66*(j%5),211+72*floor(j/5)]
const land=(g,q)=>{
 const u=S(q,1.6,2.95),z=S(q,2.85,4.21),o=[640,296]
 for(let j=0;j<3;j++){
  const rad=165+53*j,theta=q*.54+j*2.3
  const orbit=t=>shift(o,(rad+125)*cos(turn*t),rad*.84*sin(turn*t))
  g.curve(orbit,rule+'89',2,94)
  g.halo(orbit(theta/turn),4,j===1?blue:gold)
 }
 const r=M(153,87,u)
 g.dot(o,r+8,'#C6744425');g.dot(o,r,'#ECD0B3');g.ring(o,r,C[3],3)
 for(let j=-3;j<=3;j++){
  const y=r*j*.206,l=sqrt(r*r-y*y)
  g.curve(t=>shift(o,l*(2*t-1),y+(1-(2*t-1)**2)*r*.061*sin(j*4+t*6+q)),C[3]+'71',4,40)
 }
 const dest=move(landing,[640,174],u,-9)
 g.fade(1-z,()=>key(g,dest,M(1.34,.67,u)))
 g.fade(z,()=>g.words('兩人分配','Two recipients',640,69,ink,27,600))
 g.fade(1-u,()=>{g.dot([640,390],30,paper);g.text('9',640,390,45,wine)})
 g.fade(u*(1-z),()=>{g.dot(o,33,paper);g.text('30',640,296,41,wine)})
 for(let j=0;j<30;j++){
  const t=S(q,1.65+j*.069,2.14+j*.07),a=turn*j/30+.27*q
  if(t)g.fade(t,()=>crate(g,xy(shift(o,490*cos(a),246*sin(a)),shift(o,160*cos(a),152*sin(a)),t),11,C[j%5]))
 }
 // The recipients remain in the foreground while the cargo crosses their paths.
 g.fade(u,()=>{for(let j=4;j>=0;j--){
  const a=PI/2+turn*(j+.5)/5
  const p=xy(shift(o,-361*cos(a),208*sin(a)),[j?980:300,309],z)
  g.fade(j<2?1:1-S(z,0,.28),()=>stake(g,p,j,29))
 }})
}
const order=[19,2,10,17,...values.map((_,i)=>i).filter(i=>![19,2,10,17].includes(i))]
function sort(g,q){
 const result=[0,0],counts=[0,0],orderTime=[6.06,7.14,8.04,8.58,...Array.from({length:26},(_,i)=>8.97+i*.045)]
 const t=j=>S(q,orderTime[j],orderTime[j]+(j===0?.64:j<4?.46:.43))
 for(const k of [0,1]){
  g.curve(a=>shift([k?997:277,310],201*cos(turn*a),181*sin(turn*a)),C[k]+'62',3,84)
  g.curve(a=>shift([k?997:277,310],201*cos(turn*a),181*sin(turn*a)),C[k],4,49,.21+sin(2*q)*.07,0)
  g.text(names[k],k?997:277,76,34,C[k])
 }
 let pending=[]
 for(let j=0;j<30;j++){
  const i=order[j],k=take(original.mask,i)?0:1,r=t(j),p=dock(counts[k]++,k)
  const o=[640+((j%3)-1)*62,174+floor(j/3)*33]
  const a=S(q,j<4?orderTime[j]-(j===0?1.57:.49):orderTime[j]-.23,orderTime[j]-.01)
  const start=xy(o,[640,290],a),f=move(start,p,r,-72)
  if(r===1)result[k]+=values[i][k]
  if(i===19&&a>.1)pending.push(()=>key(g,f,M(.88,.26,r)))
  else if(j<4&&a>0&&r<1)pending.push(()=>crate(g,f,M(16+26*a,19,r),C[k]))
  else if(r===1||j>=4&&r>0)crate(g,f,19,C[k])
  else g.fade(.64,()=>crate(g,o,12,rule))
 }
 pending.forEach(f=>f())
 for(const k of [0,1])g.text(String(result[k]),k?997:277,550,42,C[k])
 const labels=[['鍵盤','Keyboard'],['絲綢','Silk'],['餐具','Cutlery'],['毛衣','Sweater']]
 for(let j=0;j<4;j++)g.fade(span(q,j===0?4.52:orderTime[j]-.43,orderTime[j]+(j<2?.56:.18),.139),()=>{
  g.words(...labels[j],640,94,gold,25,280)
  const row=values[order[j]]
  for(const k of [0,1])g.text('AB'[k]+'  '+row[k],k?721:559,527,31,C[k],145)
 })
 g.fade(S(q,10.36,10.64),()=>g.text('Σ = '+(result[0]+result[1]),640,299,34,gold,270))
}
function judge(g,q){
 const t=S(q,11.77,12.67),r=S(q,14.92,15.47)*(1-S(q,15.93,16.62)),v=S(q,17.44,18.86)*(1-S(q,20.09,20.61))
 const [l,b]=original.rows[0],rows=original.rows,k=r>.5?1:0,mask=original.mask
 const hide=v===1,vals=t<.5?original.own:rows[k].map((x,i)=>x-(hide&&i?values[15][0]:0))
 const cols=t<.5?[wine,blue]:[C[k],C[k]],loc=[0,0]
 const d=S(q,20.27,21.45)
 for(let i=0;i<2;i++){
  const y=213+i*203,scale=.278+.137*d,w=vals[i]*scale
  g.text(names[i],136,y,32,C[i],165)
  band(g,251,y,w,39,cols[i]+'BE')
  g.text(String(vals[i]),294+w,y,27,cols[i],79)
  g.fade(d,()=>{const p=[251+1044.5*scale,y];g.seg(shift(p,0,-35),shift(p,0,45),gold,4,[7,6])})
 }
 for(let j=0;j<30;j++){
  const i=take(mask,j)?0:1
  const p=[273+loc[i]++*47,150+i*203]
  if(j===15){
   g.ring(p,19,rule);const z=move(p,[1111,338],v,-60)
   g.fade(1-.77*v,()=>crate(g,z,15,C[i]))
   lens(g,z,17,gold,q)
  }else crate(g,p,13,C[i])
 }
 const o=[M(212,1081,S(t,0,.48)),73]
 g.fade(1-t,()=>g.text('836 / 3015 ≈ 0.28',640,73,37,ink))
 g.fade(t,()=>g.words(k?'由 Bob 評分':'由 Alice 評分',k?'Bob judges':'Alice judges',640,72,C[k],27,550))
 g.fade(t,()=>{stake(g,o,k);lens(g,o,28,C[k],q)})
 const delta=vals[1]-vals[0],s=S(q,13.06,14.84)
 g.fade(s*(1-d),()=>{
  const a=[251+vals[0]*(.278+.137*d),468],b=[251+vals[1]*(.278+.137*d),468]
  g.brace(a,xy(a,b,S(q,13.12,14.68)),gold,3)
  g.text(vals[1]+' − '+vals[0]+' = '+(delta<0?'−'+abs(delta):delta),640,536,33,ink)
  if(k===0)g.halo(xy(a,b,(sin(4*q)+1)/2),5,gold)
 })
 g.fade(d,()=>g.text('2089 / 2 = 1044.5',640,542,35,gold))
 g.fade(+hide,()=>g.text('−200',1111,273,28,gold,152))
 const r0=[251+vals[0]*(.278+.137*d),213]
 g.halo(r0,6+sin(5*q),sun)
}

const map=(a,b)=>[105+a*.313,507-b*.117],O=map(0,0)
function plane(g,corner=0){
 const x=map(1045,0)[0],y=map(0,1712)[1]
 if(corner)g.fade(corner,()=>{
  poly(g,[[x,y],[x,96],[759,96],[759,y]],blue+'15')
  g.seg([x,507],[x,94],gold,2.5,[7,6]);g.seg([105,y],[759,y],gold,2.5,[7,6])
  g.text('1045',x,540,26,gold);g.text('1712',68,y,24,gold,58)
 })
 g.arrow(O,[787,507],wine,3);g.arrow(O,[105,72],blue,3)
 g.text('Alice',710,549,29,wine);g.text('Bob',106,45,27,blue)
 g.text('0',83,534,24,grey)
}
function locus(g,data=points,n=data.length){
 for(let j=0;j<n;j++){
  const p=data[j]
  g.dot(map(p.a,p.b),n<120?4:1.9,allowed(p)?blue+'B1':wine+'74')
 }
}
function loc(g,p,q,col=gold){
 const z=map(p.a,p.b)
 g.seg(map(p.a,0),z,col,2,[5,7]);g.seg(map(0,p.b),z,col,2,[5,7])
 g.halo(z,8,col);lens(g,z,11,col,q)
}
function compact(g,p,q,lab=false){
 const {a,b,mask,rule,scale,envy,score}=p,cnt=[0,0]
 g.words(...rules[rule].slice(1),1025,77,gold,26,401)
 g.text('('+a+',  '+b+')',1025,164,34,ink,410)
 for(let i=0;i<2;i++)g.text('AB'[i],859,235+i*127,27,C[i])
 for(let j=0;j<30;j++){
  const i=take(mask,j)?0:1,k=cnt[i]++,p=[915+(k%9)*34,227+i*127+floor(k/9)*33]
  crate(g,p,11,C[i])
  if(take(mask^original.mask,j))g.ring(p,16,gold,2)
 }
 g.words(envy.length?'有人想交換':'無人想交換',envy.length?'Swap preferred':'No envy',1025,476,envy.length?wine:blue,26,375)
 g.text((lab&&scale!==1?'A × '+scale+'     ':'')+(rule===2?'Π':'Σ')+' = '+score,1025,553,30,ink,400)
 loc(g,p,q)
}
function labScene(g,q,params){
 plane(g,1);locus(g)
 compact(g,select(params.rule,params.scale),q,true)
}
function axes(g,q){
 const u=S(q,21.95,22.47),v=S(q,22.41,22.95),w=S(q,23,23.92),z=S(q,24,24.61)
 plane(g,w)
 const a=map(836,0),b=map(836,3015)
 g.arrow(O,xy(O,a,u),wine,6)
 g.arrow(a,xy(a,b,v),blue,6)
 g.halo(xy(xy(O,a,u),b,v),9,gold)
 g.text('(836, 3015)',1008,118,34,ink,380)
 g.fade(w,()=>{
  g.text('A ≥ 1045',1008,225,34,wine)
  g.text('B ≥ 1712',1008,293,34,blue)
  const a=map(1045,1712);lens(g,a,21,gold,q)
 })
 g.fade(z,()=>{
  g.words('可能分法','Possible splits',1008,417,gold,25)
  const r=floor(30*z)
  g.text('2^'+r+' = '+(2**r).toLocaleString('en-US'),1008,507,30,ink,416)
  for(let j=0;j<r;j++)g.dot([870+j*10,550],3,C[j%2])
 })
}
const zoom=(a,b)=>[125+2.68*a,514-1.28*b]
function branches(g,q){
 g.arrow(zoom(0,0),zoom(246,0),wine,3)
 g.arrow(zoom(0,0),zoom(0,330),blue,3)
 g.text('Alice',755,552,29,wine);g.text('Bob',125,60,28,blue)
 g.words('首四件放大','First four · zoom',1024,83,grey,25,387)
 for(const i of [0,50,100,150,200])g.text(String(i),...shift(zoom(i,0),0,39),24,grey)
 for(const i of [70,170,270])g.text(String(i),...shift(zoom(0,i),-47),24,grey)
 const show=(idx,m,col,w=2,begin=0)=>{
  let x=0,y=0
  for(let i=0;i<4;i++){
   const p=zoom(x,y)
   if(take(idx,i))x+=values[i][0];else y+=values[i][1]
   if(i<begin)continue
   const r=zoom(x,y),u=S(m,i,i+1)
   if(!u)break
   const pos=xy(p,r,u)
   g.seg(p,pos,col,w);g.dot(pos,w+1,col)
  }
 }
 const n=q<26?S(q,24.88,26):q<27?1+2*S(q,26,27):3+S(q,27,27.94)
 const r=S(q,27.75,28.24),v=S(q,28.87,29.57),f=S(q,30,30.88)
 g.fade(1-.85*r,()=>{for(let k=1;k<=Math.ceil(n);k++)
  g.fade(S(n,k-1,k-.94),()=>{for(let j=0;j<2**k;j++)show(j,min(n,k),sky+'AF',2.55,k-1)})})
 const nearChoice=min(abs(q-26),abs(q-26.5),abs(q-27))
 g.fade((1-r)*S(nearChoice,0,.113),()=>{
  const j=max(0,Math.ceil(n)-1),row=values[j]
  g.words(...[['工具箱','Tools'],['食品','Food'],['絲綢','Silk'],['記憶體','Memory']][j],1027,211,gold,27,350)
  g.text('A  +'+row[0],1027,328,37,wine)
  g.text('B  +'+row[1],1027,411,37,blue)
  const pos=zoom(30*S(n),0);g.halo(pos,8,gold)
 })
 g.fade(r,()=>{
  g.fade(1-.73*v,()=>show(8,4,wine,4))
  g.fade(v,()=>show(3,4,blue,4))
  g.text('A = 50',1027,173,35,ink)
  const o=zoom(50,166),l=[606,260],u=S(q,27.85,28.61)
  g.seg(o,xy(o,l,u),gold+'88',2,[5,5]);g.ring(o,22,gold,2)
  g.fade(u,()=>{
   g.dot(l,93,paper);g.ring(l,93,rule,3)
   g.seg(shift(l,0,-76),shift(l,0,76),rule,2)
   for(const j of [0,1])g.fade(j?v:1,()=>{
    const z=shift(l,0,(1-2*j)*40),col=j?blue:wine
    g.halo(z,7,col);g.text(String(j?170:162),...shift(z,39),23,col)
    g.text(j?'B = 70 + 100':'B = 70 + 22 + 70',1027,j?390:282,29,col,389)
   })
  })
  g.fade(f,()=>{
   g.brace([558,300],[558,M(300,220,f)],gold)
   g.text('170 − 162 = 8',1027,504,31,gold,372)
   g.halo([558,M(300,220,f)],4,gold)
  })
 })
}
function ray(g,a,b,scale=1,col=gold){
 const score=scale*a+b,l=max(0,(score-B)/scale),r=min(A,score/scale)
 if(l<=r)g.seg(map(l,score-scale*l),map(r,score-scale*r),col,3.1)
}
function search(g,q){
 const j=floor(M(4,30,S(q,30.85,31.93))),n=stages[j].length,x=S(q,31.93,33.35)
 plane(g,S(q,31.76,32.16));locus(g,stages[j])
 const s=round(M(0,fair.sum,x))
 g.fade(1-S(q,31.83,32.28),()=>{
  g.words('恢復全圖','Full scale',1024,104,grey,25)
  g.text(j+' / 30',1024,224,44,ink)
  g.words('保留點','Retained points',1024,329,blue,25)
  g.text(String(n),1024,435,45,blue)
 })
 g.fade(span(q,32.06,33.45,.28),()=>{
  g.text('2086',1024,119,44,blue)
  g.words('保留點','Retained points',1024,196,blue,25)
  g.text('A + B = '+s,1024,348,34,ink)
 })
 if(x>0)ray(g,0,s)
 g.fade(S(q,33.35,33.56),()=>{
  loc(g,fair,q);g.text('(1045, 2755)',1024,134,35,ink)
  g.text('Σ = 3800',1024,252,39,blue)
  g.text('3851 − 3800',1024,365,32,grey)
  g.text('= 51',1024,451,41,gold)
 })
}

function transfer(g,q,finish=false,a=0,b=0,c=0,h=0){
 const m=finish?1:S(q,35.87,36.73),k=finish?S(b,.01,.92):S(q,37.93,38.76)
 const gradingLanded=finish||q>=36.73,keyLanded=finish?b>=.92:q>=38.76
 const s=stations[Number(gradingLanded)+Number(keyLanded)]
 const ne=finish?S(c):S(q,38.77,39.58)
 const left=[278,234],right=[1002,234]
 const p=move(shift(right,88),shift(left,-88),m,-98),z=move(shift(right,-89),shift(left,89),k,-88)
 for(let i=0;i<2;i++){
  const o=i?right:left,v=s.rows[0][i],col=C[i],x=o[0]
  g.text(names[i],x,68,34,col)
  g.curve(t=>shift(o,197*cos(PI+PI*t),68*sin(PI*t)),col,4,60)
  g.seg(shift(o,-204),shift(o,204),col+'41',2,[4,5])
  g.text(String(v),x,377,43,wine)
  const w=v*.33
  band(g,x-213,426,w,24,wine+'B0')
  g.halo([x-213+w,426],5,gold)
  const cnt=[0,0]
  for(let j=0;j<30;j++){
   if(j===19||j===25)continue
   const n=take(s.mask,j)?0:1
   if(i!==n)continue
   const u=cnt[n]++
   crate(g,shift(o,-157+39*(u%9),12+floor(u/9)*29),12,C[n])
  }
 }
 const show=finish?1:S(q,34.08,34.88),jump=finish?0:span(q,34.78,36.96)
 g.fade(show,()=>{
  g.fade(jump,()=>{
   g.text('A  '+values[25][0],143,119,29,wine)
   g.text('B  '+values[25][1],1137,119,29,blue)
  })
  // The diagonal of the observer matrix gives the two owners' scores.
  // The two burgundy bars below compare both bundles using Alice's row.
  g.words('各自評分總和','Sum of own scores',640,237,ink,24,295)
  g.text(String(s.a),504,293,32,wine,86)
  g.text('+',572,293,29,ink)
  g.text(String(s.b),640,293,32,blue,86)
  g.text('=',708,293,29,ink)
  g.text(String(s.sum),776,293,32,ink,86)
  g.words('由 Alice 評分','Alice judges',640,363,wine,24,233)
 })
 const item=shift(p,0,-34),kbd=shift(z,0,-30)
 crate(g,item,33,gold);key(g,kbd,.66)
 const focus=finish?1:S(q,36.82,37.87)
 g.fade(1-focus,()=>lens(g,item,39,gold,q))
 g.fade(focus,()=>lens(g,kbd,65,gold,q))
 const diff=s.rows[0][0]-s.rows[0][1],w=unit(abs(diff)/417)
 g.text((diff<0?'−':'')+abs(diff),640,426,45,diff<0?wine:blue)
 g.fade(finish?1:1-S(q,37.89,38.32),()=>{
  if(!finish&&q<36.8)g.text('26',...item,24,paper)
 })
 g.fade(finish?S(a):S(q,36.64,37.37),()=>{
  const won=keyLanded
  g.fade(1-ne,()=>g.text(won?'−17 + 9 + 9 = 1':'1036 − 1053 = −17',640,534,36,ink))
  if(!won)g.fade(1-S(k,0,.16),()=>{g.text('9',...shift(kbd,0,-96),32,gold)})
  g.fade(ne,()=>{
   g.text('1045 > 1044',left[0],537,34,wine)
   g.text('2755 > 668',right[0],537,34,blue)
   g.words('無嫉妒','No envy',640,537,blue,24,225)
  })
 })
 if(finish){
  g.fade(S(h),()=>{g.brace([465,322],[M(465,815,S(h)),322],gold);g.halo([M(465,815,S(h)),322],5,gold)})
  g.fade(1-S(b),()=>g.halo([M(655,854,S(a)),452],6,gold))
  g.fade(Number(keyLanded)*(1-S(c)),()=>g.text('+9',left[0],326,24,wine))
  g.fade(S(c)*(1-S(h)),()=>g.text('−9',right[0],326,24,wine))
 }else{
  g.fade(1-focus,()=>{
   const x=M(640+190*w,640,S(q,34,37.86))
   g.seg([640,464],[x,464],gold,3)
   g.halo([x,464],5,gold)
  })
 }
}
function product(g,q){
 const u=S(q,39.95,40.83),w=S(q,42.97,44.09),k=S(q,44.87,45.82)
 let p=fair
 if(q>=42.97){
  const stop=M(0,A,w)
  for(const t of points)if(t.a<=stop&&t.a*t.b>p.a*p.b)p=t
  g.halo(map(stop,0),6,gold)
 }
 plane(g,1);locus(g)
 const z=map(p.a,p.b),x=xy(O,z,u)
 if(u)poly(g,[O,[O[0],x[1]],x,[x[0],O[1]]],blue+'21',blue,2)
 g.halo(x,8,gold);lens(g,x,13,gold,q)
 const v=span(q,40.95,43.03,.24)
 g.fade(1-v,()=>{
  g.words(k>.5?'原始座標':'乘積面積',k>.5?'Original axes':'Product area',1021,90,blue,26,382)
  g.text('('+p.a+',  '+p.b+')',1021,178,32,ink)
  g.fade(+(u===1),()=>g.text('Π = '+(k>.5?2:1)*p.a*p.b,1021,267,32,blue,396))
  g.fade(span(q,43.78,45.08),()=>g.words('五件易手','Five items moved',1021,405,gold,27,364))
  g.fade(k,()=>{
   const sol=select(0,2)
   ray(g,sol.a,sol.b,2,wine)
   loc(g,sol,q,wine)
   g.text('2A + B',1021,391,33,wine)
   g.text('('+sol.a+',  '+sol.b+')',1021,462,30,wine)
   g.text('A × 2',1021,552,29,gold)
  })
 })
 g.fade(v,()=>{
  g.words('存檔目標','Notebook objective',1026,90,wine,25,385)
  g.text('max Σ uᵢ',1026,171,36,wine)
  const s=S(q,41.02,41.88)
  g.seg([853,215],[853+353*s,215],rule,2)
  g.fade(s,()=>g.text('log(AB) = log A + log B',1026,269,29,blue,387))
  const o=[893,504],f=t=>shift(o,278*t,-74*log(1+6*t))
  g.arrow(o,shift(o,314),grey,2);g.arrow(o,shift(o,0,-182),grey,2)
  const z=S(q,41.92,42.96)
  g.curve(f,blue,4,60,z);g.halo(f(z),6,gold)
  g.text('1',893,539,24,grey);g.text('7',1171,539,24,grey)
 })
}
const tax=values[20],mean=tax.reduce((a,b)=>a+b,0)/5,sd=sqrt(tax.reduce((s,x)=>s+(x-mean)**2,0)/4)
const X=v=>640+v*6
function burden(g,q){
 const r=S(q,48.87,49.95),v=S(q,50.73,51.71)
 const u=S(q,46,46.95)
 g.arrow([174,302],[1169,302],ink,3)
 for(let j=-3;j<=4;j++){
  const p=[X(20*j),302]
  g.seg(shift(p,0,-8),shift(p,0,8),grey,2);g.text(String(20*j).replace('-','−'),...shift(p,0,34),23,grey)
 }
 g.words('高稅物業','Taxed property',640,73,ink,27,580)
 const lab=span(q,49.85,50.98)
 for(let i=0;i<5;i++){
  const t=i<2?S(q,46.86+.34*i,47.51+.34*i):S(q,47.91+(i-2)*.23,48.49+(i-2)*.23)
  const p=xy([248+196*[3,4,2,0,1][i],187],[X(tax[i]),i===3?139:201],u)
  const w=move(p,[p[0],302],t,15)
  g.seg(w,[w[0],p[1]],C[i],3)
  g.fade(1-t,()=>stake(g,w,i,19))
  g.fade(t,()=>{g.halo(w,7,C[i]);stake(g,p,i,21)})
 }
 g.fade(1-r,()=>{
  const z=[M(220,1100,S(q,45.9,48.94)),475]
  crate(g,z,41,gold);lens(g,z,45,gold,q)
 })
 g.fade(r,()=>{
  const p=[X(mean),302]
  for(const z of tax)g.halo(xy([X(z),389],[X(mean),389],r),5,gold)
  g.seg(shift(p,0,-141),shift(p,0,121),gold,2.5,[5,6])
  g.fade(1-v,()=>g.text('(50 + 75 − 30 − 50 − 40) / 5 = 1',640,459,32,gold))
  g.fade(lab,()=>{
   const n=S(q,49.83,50.82)
   g.text('s / 1 ≈ '+sd.toFixed(2),640,526,35,ink)
   band(g,311,567,658*n,9,gold)
  })
  g.fade(v,()=>{
   const a=[X(-50),445],b=[X(75),445]
   g.brace(a,xy(a,b,v),gold,4)
   g.halo(xy(a,b,v),7,gold)
   g.text('75 − (−50) = 125',640,530,35,gold)
  })
 })
}
function baseline(g,q){
 const r=S(q,51.9,52.81),v=S(q,52.91,53.68),z=[880,324],a=[480,324]
 g.words('示例 · David 只拿物業','Example · David takes only the property',640,82,ink,27,870)
 g.arrow([180,324],[1139,324],ink,3)
 for(let j=-80;j<=20;j+=10){
  const p=[880+8*j,324];g.seg(shift(p,0,-7),shift(p,0,7),grey,2)
  if(j%20===0)g.text(String(j).replace('-','−'),...shift(p,0,37),25,grey)
 }
 const p=xy(z,a,r),bo=shift(z,-560*v)
 g.halo(p,8,wine);g.seg(p,shift(p,0,-67),wine,2)
 crate(g,shift(p,0,-101),31,wine)
 g.fade(+(r===1),()=>g.text('−50',480,153,32,wine))
 g.fade(v,()=>{g.seg(shift(bo,0,-125),shift(bo,0,95),gold,3,[7,5]);g.halo(bo,7,gold)})
 g.fade(1-v,()=>g.words('零以下沒有實數對數','No real log below zero',640,511,wine,28,690))
 g.fade(S(q,53.68,53.91),()=>{g.brace([320,433],[480,433],gold,3);g.text('−50 − (−70) = 20',640,518,36,gold)})
}
function pair(g,q){
 const u=S(q,54.44,55.29)*(1-S(q,55.86,56.62)),v=u===1
 const p=[338,304],b=[943,304],z=move(b,shift(p,147),u,-83)
 for(let i=0;i<2;i++){
  const a=i?b:p
  g.ring(a,190,C[i]+'49',3)
  g.text(names[i],a[0],306-165,29,C[i])
 }
 const a=shift(p,-91)
 g.words('假設配對加成','Hypothetical pair bonus',640,63,gold,25,681)
 box(g,a,94,61,blue+'1C',blue,3)
 g.dot(a,18,blue);g.dot(a,10,paper)
 g.text('150',...shift(a,0,83),26,blue)
 box(g,z,79,47,paper,wine,3);g.dot(shift(z,-18),13,wine)
 g.text('A = 5',...shift(z,0,89),24,wine)
 if(v){
  g.seg(shift(a,46),shift(z,-42),gold,4,[7,6]);g.halo(xy(shift(a,46),shift(z,-42),S(q,55.24,55.88)),7,gold)
  g.text('+20',369,262,27,gold)
 }
 const n=switchBonus(1,+v)
 g.text(v?'150 + 5 + 20 = '+n:'Alice = '+n,640,553,36,wine)
 g.fade(1-S(u,.03,.22),()=>g.text('+0',640,313,30,grey))
 lens(g,z,50,gold,q)
}

function compare(g,q){
 const r=S(q,57,57.97),v=S(q,58.81,59.38),k=v>.5?2:1
 const state=crews[k],s=state.rows[0],T=A/s.length
 g.words('原估值 · Alice 評分','Original bids · Alice judges',640,75,wine,25,660)
 g.fade(1-r,()=>{
  for(const [i,{users}] of crews.entries())for(let j=0;j<users.length;j++){
   const x=640+(j-users.length/2+.5)*115,y=173+105*i
   stake(g,[x,y],users[j],27)
   if(i===1)lens(g,[x,y],37,gold,q)
  }
 })
 const bar=V=>306+V*.66
 g.fade(r*abs(1-2*v),()=>{
  for(let i=0;i<s.length;i++){
   const t=k===1?S(q,57.67,58.61):S(q,59.1+.44*[0,2,1][i],59.88+.6*[0,2,1][i])
   const y=204+i*112,col=C[state.users[i]]
   g.text(names[state.users[i]],187,y,30,col,185)
   band(g,306,y,bar(s[i]*t)-306,39,col+'AD')
   g.halo([bar(s[i]*t),y],5,col)
   g.fade(+(t===1),()=>g.text(String(s[i]),max(bar(s[i]),bar(T))+60,y,29,col,91))
  }
  if(k===1)g.fade(S(q,58.61,58.79),()=>g.text('1080 − 1009 = 71',640,524,37,wine))
  else{
   const u=S(q,59.94,60.87),p=[bar(T),148]
   g.seg(p,shift(p,0,320*u),gold,3,[7,6]);g.halo(shift(p,0,320*u),4,gold)
   const b=S(q,61.08,61.68)
   g.fade(u*(1-b),()=>g.text('2089 / 3 ≈ 696.3',640,532,36,gold))
   g.fade(b,()=>{g.text('761 − 706 = 55',640,532,36,wine);lens(g,[bar(761),316],17,wine,q)})
  }
 })
}
function arrows(g,q){
 const {rows,own,totals,envy}=crews[3],o=[890,313],points=own.map((_,i)=>polar(o,195,PI/2-turn*i/5))
 g.words('五人 · 原估值','Five · original bids',321,78,ink,24,464)
 for(let i=0;i<5;i++){
  const y=174+89*i,t=S(q,61.86+.162*i,62.59+.162*i),x=145+own[i]*.246,share=145+totals[i]/5*.246
  stake(g,[94,y],i,21)
  band(g,145,y,(x-145)*t,32,C[i]+'A7')
  g.fade(+(t===1),()=>g.text(String(own[i]),x+50,y,26,C[i],86))
  g.seg([share,y-30],[share,y+30],gold,3,[4,4]);g.halo([M(145,x,t),y],4,C[i])
 }
 g.words('金線為五分之一','Gold marks one fifth',890,566,gold,23,519)
 const time=M(0,4,S(q,63.02,65.03))
 for(const [j,[i,k,gap]] of envy.entries()){
  const f=unit(time-j),p=points[i],z=points[k],a=xy(p,z,.14),b=xy(p,z,.86)
  if(f>0){g.arrow(a,xy(a,b,f),C[i],4);g.halo(xy(a,b,f),5,gold)}
 }
 for(const [i,p] of points.entries()){
  stake(g,p,i,28)
  const k=envy[min(envy.length-1,floor(time))][0]
  if(i===k)lens(g,p,34,C[k],q)
 }
 g.fade(S(q,64.97,65.52),()=>g.words('存檔分法','Saved split',1083,74,grey,22,279))
}
function answerView(g,q,a=0,b=0,d=0,h=0){
 transfer(g,q,true,a,b,d,h)
}
export function answer(c,L,a,b,d,h){answerView(brush(c,L),68+a+b+d+h,a,b,d,h)}
function settle(g,q){
 const w=S(q,65.89,67.82)
 g.fade(1-w,()=>{
  const p=move([704,310],[913,204],w,-126)
  key(g,p,M(1.6,.66,w))
  g.text('Alice   9',328,321,36,wine)
  g.text('Bob   10',1022,321,36,blue)
  g.halo(shift(p,0,96),7,gold)
 })
 g.fade(w,()=>answerView(g,M(q,68,w)))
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



const scenes=[land,sort,judge,axes,branches,search,transfer,product,burden,baseline,pair,compare,arrows,settle]
const joins=[
 [4,[640,296],[640,290]],[11,[640,299],[640,73]],[22,[685,213],O],[25,O,zoom(0,0)],
 [31,[558,220],O],[34,map(1045,2755),[1090,201]],[40,[640,426],O],[46,map(area.a,area.b),[640,302]],
 [52,[640,445],[880,324]],[54,[480,324],[943,304]],[57,[943,304],[640,278]],
 [62,[barMark(),316],[145,174]],[66,[890,313],[704,310]]
]
function barMark(){return 306+.66*761}
export function draw(c,s){
 const g=brush(c,s.lang),q=offsets[s.chapter]+s.cue+s.u
 if(s.params)return labScene(g,22,s.params)
 for(let j=0;j<joins.length;j++){
  const [n,A,B]=joins[j]
  if(q<n-.26)return scenes[j](g,q)
  if(q<=n+.26)return bridge(g,q,n-.26,n+.26,A,B,()=>scenes[j](g,q),()=>scenes[j+1](g,q))
 }
 settle(g,q)
}
