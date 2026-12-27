// A blossom, a circle of influence, a segmented strip, and the square of paired draws.
import {all,amount,bonus,price,weights,codes,groups,starts,names,pct,integer,sample,pick,defaults} from './data.mjs'
export const nativePalette=true,landing=[640,302]
const ivory='#FBF6E9',ink='#231F23',pale='#5E5256',wine='#7A1E3A',gold='#875607',leaf='#365E4A',iris='#514287',orange='#9B4421'
const flowers=[orange,wine,leaf],cases=[ink,wine,leaf,iris]
const {PI,cos,sin,round,abs,max,min}=Math,tau=2*PI
const U=t=>max(0,min(1,t)),M=(a,b,t)=>a+(b-a)*t,pt=(a,b,t)=>a.map((v,j)=>M(v,b[j],t))
const S=(q,a,b)=>{const t=U((q-a)/(b-a));return t*t*(3-2*t)}
const windowAt=(q,a,b,c,d)=>S(q,a,b)*(1-S(q,c,d))
const say=(L,zh,en)=>L==='en'?en:L==='zh'?zh:zh+' · '+en
const degree=(p,a,r)=>[p[0]+r*cos(a),p[1]+r*sin(a)]
function layer(g,a,f){if(a<=0)return;g.save();g.globalAlpha*=U(a);f();g.restore()}
function drawAt(g,[x,y],angle,scale,f){if(scale<=0)return;g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);f();g.restore()}
function txt(g,s,x,y,h=30,c=ink,w=1160){
 g.font='500 '+h+'px "Microsoft JhengHei","Segoe UI Symbol","PingFang TC",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,w)
}
function stroke(g,c,w,ds=[]){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.setLineDash(ds);g.stroke();g.setLineDash([])}
function poly(g,pts,c,w=2,ds=[],f=null){g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));if(f){g.closePath();g.fillStyle=f;g.fill()}stroke(g,c,w,ds)}
function line(g,a,b,c,w,ds){poly(g,[a,b],c,w,ds)}
function trace(g,fn,u,c,w=3,n=50,ds=[]){if(u>0)poly(g,Array.from({length:n+1},(_,i)=>fn(u*i/n)),c,w,ds)}
function rect(g,x,y,w,h,c){if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(x,y,w,h)}
function ring(g,p,r,c,w=2,ds=[]){g.beginPath();g.arc(...p,r,0,tau);stroke(g,c,w,ds)}
function dot(g,p,r,c){if(r<=0)return;g.beginPath();g.arc(...p,r,0,tau);g.fillStyle=c;g.fill()}
function focus(g,p,r,c=gold){dot(g,p,r*2.4,c+'22');dot(g,p,r+2,ivory);dot(g,p,r,c)}
function mark(g,p,i,r=13,fill=flowers[i]){
 if(r<=0)return
 if(i===0){dot(g,p,r,fill);return}
 const n=i===1?4:3
 poly(g,Array.from({length:n},(_,j)=>degree(p,tau*j/n-PI/2,r*1.18)),fill,1.5,[],fill)
}
function petal(g,[x,y],a,r,col){
 drawAt(g,[x,y],a,r/100,()=>{
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-17,-18,-70,-72,-32,-95)
  g.bezierCurveTo(-13,-107,0,-93,7,-94);g.bezierCurveTo(51,-110,60,-38,0,0)
  const grad=g.createLinearGradient(0,0,0,-102)
  grad.addColorStop(0,'#C75B77');grad.addColorStop(.3,'#F7C8CA');grad.addColorStop(.85,'#FFEEE2');grad.addColorStop(1,'#FAD4CC')
  g.fillStyle=grad;g.fill();stroke(g,col,1.55)
  for(let k=-2;k<=2;k++){
   g.beginPath();g.moveTo(0,-8);g.bezierCurveTo(3*k,-32,17*k,-43,k*12,-79+5*abs(k));stroke(g,'#A12B4B4D',1.23)
  }
 })
}
function bloom(g,p,r,opening=1){
 for(let j=0;j<5;j++)petal(g,p,.16+tau*j/5,r*(.7+.3*opening)*(1+.05*sin(6*j)),wine)
 dot(g,p,r*.14,'#D8A354')
 for(let j=0;j<18;j++){
  const a=j*tau/18,q=degree(p,a,r*(.2+.136*(j%2)))
  line(g,degree(p,a,r*.07),q,gold,max(1,r*.009));dot(g,q,max(1.7,r*.025),j%2?'#CA7A24':gold)
 }
 dot(g,p,r*.082,gold);dot(g,p,r*.045,'#FFF1A3')
}
function bee(g,p,i,a,r,f){
 drawAt(g,p,a,r/44,()=>{
  const col=flowers[i]
  for(const k of [-1,1]){
   for(let j=0;j<3;j++){
    const x=10-j*7
    poly(g,[[x,0],[x+3-j*6,k*15],[x+12-j*13,k*(20+2*j)]],ink,2)
   }
   g.beginPath();g.moveTo(17,0);g.quadraticCurveTo(25,k*12,34,k*10);stroke(g,ink,1.8);dot(g,[34,k*10],1.8,ink)
  }
  g.beginPath();g.ellipse(-12,0,22,i===1?10:13,0,0,tau);g.fillStyle=i?'#E9C189':'#F6B64B';g.fill();stroke(g,ink,1.7)
  for(let j=0;j<3;j++){
   const x=-11-7*j,h=(i===1?7:10)-(j===2?2:0)
   g.beginPath();g.moveTo(x,-h);g.quadraticCurveTo(x-5,0,x,h);stroke(g,i?col:ink,4)
  }
  dot(g,[4,0],13,col);dot(g,[18,0],9,ink)
  for(const k of [-1,1]){
   dot(g,[20,k*4],2.1,ivory)
   drawAt(g,[5,k*3],k*(.22*cos(tau*f)+.20),1,()=>{
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-13,k*30,-35,k*26,-30,k*16)
    g.quadraticCurveTo(-26,k*6,0,0);g.fillStyle='#FFFDF0D8';g.fill();stroke(g,col,1.5)
    line(g,[0,0],[-27,k*17],col+'9A',1.1)
   })
  }
 })
}
function journey(g,fn,u,i,r,phase){
 const p=fn(u),b=fn(u+.0001)
 for(let j=0;j<16;j++)layer(g,1-j/16,()=>line(g,fn(max(0,u-(j+1)/70)),fn(max(0,u-j/70)),flowers[i],3-j*.14))
 bee(g,p,i,Math.atan2(b[1]-p[1],b[0]-p[0]),r,phase)
}
function lattice(g,q,focusPoint,s){
 const appear=S(q,6,6.88),close=S(q,8.28,9.05),side=6+round((1-close)*3)
 const depth=5-round(1-close)
 const opacity=appear*(1-S(q,19.12,20.4))*(1-.48*S(q,10,11))
 layer(g,opacity,()=>{
 for(let i=-side;i<=side;i++)for(let j=-depth;j<=depth;j++){
  const x=focusPoint[0]+i*s,y=focusPoint[1]+j*s,p=[x,y]
  const area=(i+5)**2+(j+1.65)**2<6.5||(i-4)**2+(j+3)**2<5
  const house=(i+4.2)**2+(j-2.4)**2<3.7
  const a=U(9.5-3*close-abs(i))*U(5.5-(1-close)-abs(j))
  layer(g,a,()=>{
   const split=S(q,7,7.54+((i+10)%4)*.11)
   rect(g,x-.49*s,y-.49*s,.98*s,.98*s,'#EAE6C8')
   layer(g,split,()=>rect(g,x-.49*s,y-.49*s,.98*s,.98*s,area?'#C6D9BF':house?'#DCC7BE':'#F2E9CC'))
   if(!i&&!j)return
   if((area||house)&&split>.002){
    layer(g,split,()=>{
     if(area){
      for(let k=-1;k<=1;k++)dot(g,[x+k*s*.166,y+.092*s*(k*k-.66)],s*(k?.129:.183),k===0?leaf:'#69926F')
     }else{
      rect(g,x-s*.147,y-s*.033,s*.294,s*.211,'#B5897A')
      poly(g,[[x-.2*s,y-.03*s],[x,y-.195*s],[x+.2*s,y-.03*s]],wine,2.2)
     }
    })
   }else{
    for(let k=-1;k<=1;k++)line(g,[x-.26*s,y+k*.164*s],[x+.26*s,y+k*.164*s],'#94835488',1.75)
   }
  })
 }
 })
}
function field(g,q,L){
 const shrink=S(q,5.86,6.93),zoom=S(q,8.28,9.05)
 const p=pt(landing,[366,298],zoom),s=M(55,42,zoom)
 const vanish=S(q,29.4,30.52),P=pt(p,[145,492],vanish)
 lattice(g,q,p,s)
 layer(g,windowAt(q,6.42,6.96,8.13,8.63),()=>{
   txt(g,'100 × 100',640,41,29,leaf)
   txt(g,say(L,'局部示意','Sample patch'),640,576,27,pale)
 })
 const R=M(M(126+9*S(q,1,1.9)-50*S(q,2.94,3.94),25,shrink),50,zoom)
 layer(g,1-S(q,31.8,32.38),()=>bloom(g,P,M(R,27,vanish),S(q,1,1.8)))
 if(q<9.06)intro(g,q,L,p,s,shrink,zoom)
 if(q>8.93&&q<20.3)flight(g,q,L)
 if(q>18.45&&q<30.5)crop(g,q,L)
}
const A=[366,298],pitch=42,coords=(x,y)=>[A[0]+pitch*x,A[1]+pitch*y]
const left=[-4,2],pos=[left,[-2.4,-1.8],[3,-1]]
function intro(g,q,L,p,s,shrink,zoom){
 const arrange=S(q,3,3.96),show=S(q,2.93,3.76)
 for(let i=0;i<3;i++){
  const t=S(q,1+i*.245,1.42+i*.255)
  const a=[3.53,-1.41,.6][i]
  const land=degree(p,a,100)
  const start=[[128,310],[844,139],[1167,419]][i]
  const flight=z=>pt(pt(start,land,z),degree(p,a+.19,195),sin(PI*z)*.66)
  const orbit=windowAt(q,1.97,2.25,3.01,4.04)
  const path=z=>degree(flight(z),a+.5*sin(PI*(q-2))+i*.7,orbit*(52+32*sin(2*q+i)))
  const label=[321+i*319,156]
  const ship=pt(pt(path(t),[label[0],i===1?153:242],arrange),[p[0]+s*pos[i][0],p[1]+s*pos[i][1]],shrink)
  layer(g,t*(1-S(q,8.7,9.04)),()=>{
   if(q<2&&t<1)journey(g,flight,t,i,52,q*3)
   else bee(g,ship,i,Math.atan2(p[1]-ship[1],p[0]-ship[0]),M(54,23,shrink),q*2.5)
  })
  layer(g,show*(1-shrink),()=>{
   line(g,[ship[0],ship[1]-47],[ship[0],ship[1]-77],flowers[i],2)
   mark(g,[ship[0],ship[1]-77],i,12)
  })
  layer(g,windowAt(q,4+i*.2,4.39+i*.2,5.74,6.13),()=>{
   const cx=[289,640,991][i],cy=[409,494,409][i]
   mark(g,[cx,cy-39],i,15)
   txt(g,say(L,...groups[i]),cx,cy,27,flowers[i],335)
  })
  layer(g,shrink*(1-S(q,8.95,9.045)),()=>mark(g,ship,i,10))
 }
 const crowd=windowAt(q,2,2.69,3.02,3.59)
 for(let j=0;j<6;j++)layer(g,crowd,()=>{
  const a=tau*j/6+1.24*q,r=240+39*sin(j*14)
  const path=t=>[640+r*cos(a-.94+t),303+r*.74*sin(a-.94+t)]
  journey(g,path,.94,j%2?2:0,29,4*q+j)
 })
 layer(g,windowAt(q,5,5.54,5.93,6.41),()=>txt(g,say(L,'模擬示意','Illustration'),640,565,27,leaf))
}

function axes(g,x,y,r,h,u){
 line(g,[x,y],[x,y-h*u],pale,2.3)
 line(g,[x,y],[x+r*u,y],pale,2.3)
}
function flight(g,q,L){
 const d=S(q,11,11.87)*4+4*windowAt(q,14,14.9,16,16.6)
 const p=coords(-4+d,2),u=S(q,8.93,9.12)
 const points=[p,coords(...pos[1]),coords(...pos[2])]
 for(let i=0;i<3;i++)layer(g,u*(1-S(q,18.92,19.28)),()=>{
  const here=points[i]
  mark(g,here,i,14)
  if(i===0)bee(g,[here[0]+35,here[1]-16],i,0,36,3*q)
 })
 const first=coords(...left)
 layer(g,windowAt(q,9,9.51,9.91,10.13),()=>{
  const center=[932,300]
  trace(g,t=>degree(center,-PI/2+t*tau,142),S(q,9.01,9.94),leaf,2.5,88,[6,6])
  bee(g,center,0,-.38,81,1.8*q)
  const names=[['位置','Position'],['年齡','Age'],['健康','Health'],['能量','Energy']]
  for(let k=0;k<4;k++)layer(g,S(q,9+k*.216,9.26+k*.216),()=>{
   const a=tau*k/4-PI/2
   const loc=degree(center,a,k%2?221:193)
   dot(g,degree(center,a,142),5,leaf)
   txt(g,say(L,...names[k]),...loc,26,ink,138)
  })
 })
 layer(g,windowAt(q,10.14,10.44,10.94,11.48),()=>{
  const v=M(.7,.1,S(q,10.12,10.87))
  txt(g,say(L,'本地資源','Resources')+'   '+v.toFixed(2),951,147,30)
  line(g,[740,269],[1160,269],pale,2)
  rect(g,740,234,v*600,35,leaf);rect(g,740+v*600,234,420-v*600,35,iris)
  txt(g,say(L,'覓食','Feed')+'   '+Math.round(Number(v.toFixed(2))*100/.7)+'%',838,338,28,leaf)
  txt(g,say(L,'移動','Move')+'   '+(100-Math.round(Number(v.toFixed(2))*100/.7))+'%',1087,338,28,iris)
  txt(g,'min(1, R / 0.7)',950,430,34,ink)
 })
 layer(g,windowAt(q,11,11.41,17.27,18.02),()=>{
  line(g,first,p,wine,5);dot(g,first,7,gold)
  for(let j=1;j<=d;j++)line(g,coords(-4+j,1.85),coords(-4+j,2.15),wine,2.5)
  const travel=S(q,11.44,12.09),r=pt([first[0],445],[747,477],travel)
  const projected=[r[0]+M(42,52,travel)*d,r[1]]
  layer(g,1-S(q,12.22,12.88),()=>{line(g,first,r,gold,2,[6,7]);line(g,p,projected,gold,2,[6,7])})
  line(g,r,projected,wine,4)
  txt(g,'d = '+Number(d.toFixed(1)),(r[0]+projected[0])/2,r[1]+44,29,wine)
 })
 const x=747,y=477,Y=v=>y-v*826,X=t=>x+t*52
 layer(g,windowAt(q,11.67,12.22,17.67,18.0),()=>{
  axes(g,x,y,455,352,S(q,11.66,12.29))
  txt(g,say(L,'能量成本','Energy cost'),948,67,30,ink)
  layer(g,windowAt(q,12,12.37,12.98,13.28),()=>txt(g,'d × √d / 100',974,192,36,wine))
  const len=4*S(q,12.36,13.73)+4*S(q,15,15.81)
  trace(g,t=>[X(len*t),Y(price(len*t))],1,leaf,4.8)
  layer(g,windowAt(q,13.54,13.84,16,16.48),()=>{
   const v= S(q,14,14.9),h=.08+.08*v
   line(g,[x,Y(.08)],[X(4),Y(.08)],leaf,1.6,[5,5])
   dot(g,[X(4),Y(.08)],6,leaf)
   txt(g,'0.08',693,Y(.08),26,leaf)
   if(v>0)line(g,[X(4),Y(.08)],[X(d),Y(h)],gold,3,[7,6])
   layer(g,v,()=>{
    line(g,[x,Y(h)],[X(d),Y(h)],gold,1.6,[5,5]);dot(g,[X(d),Y(h)],6,gold)
   })
   layer(g,S(q,14.66,14.96),()=>txt(g,'0.16',693,Y(.16),26,gold))
  })
  const h=price(len)
  line(g,[X(len),y],[X(len),Y(h)],leaf,2,[4,4])
  focus(g,[X(len),Y(h)],6.8,leaf)
  layer(g,windowAt(q,13.39,13.86,14.02,14.49),()=>txt(g,'4 × 2 / 100 = 0.08',976,190,31,wine))
  layer(g,windowAt(q,15.67,15.96,16,16.45),()=>{
   poly(g,[[X(8)-14,Y(.16)],[X(8),Y(.16)],[X(8),Y(price(8))],[X(8)-14,Y(price(8))]],wine,3)
   txt(g,'≈ 0.226',1092,230,31,leaf)
  })
  layer(g,S(q,16.21,16.76),()=>{
   const flight=price(4),cost=.3*S(q,16.52,17.34),x=X(4)
   rect(g,x-35,Y(flight),70,flight*826,leaf)
   rect(g,x-35,Y(flight+cost),70,cost*826,wine)
   txt(g,'0.08',1081,Y(.04),31,leaf)
   layer(g,S(q,16.79,17.32),()=>txt(g,'0.30',1081,Y(.23),31,wine))
   layer(g,S(q,17.32,17.63),()=>txt(g,'0.38',x,Y(.38)-36,35,wine))
  })
 })
 layer(g,windowAt(q,18,18.27,18.95,19.43),()=>{
  const a=S(q,18.14,18.67),b=S(q,18.56,18.96)
  mark(g,[783,281],0,19)
  for(let i=-1;i<=1;i++){
   const p=[780+305*a,281+i*96*a]
   line(g,[783,281],p,flowers[0],2,[5,6]);mark(g,p,0,16)
  }
  layer(g,1-b,()=>{mark(g,[955,449],2,16);ring(g,[955,449],28+b*31,leaf,3)})
  txt(g,say(L,'繁殖','Reproduction'),948,101,30,orange)
  txt(g,say(L,'移除','Removal'),951,527,30,pale)
 })
}
// Distances from the crop center in grid units. A mark exactly at radius 5 is outside.
export function nearby(q){
 const d=3+2*windowAt(q,24,24.59,25.105,25.51)
 const a=[[0,2,0],[-.8*d,-.6*d,1],[3,-1,2]]
 const more=[[-3.2,1,1],[1.4,-3.3,1],[2.6,1.3,1],[-.6,-3.85,1],[.5,3.7,1],[-2.7,2.57,2],[3.78,.21,2],[-.75,3.2,2],[2.81,-2.65,2]]
 const k=max(0,Math.floor(5*U((q-26.96)/.95)+4*U((q-28)/.78)+1e-7))
 a.push(...more.slice(0,k))
 return a.slice(0,Math.round(a.length*(1-S(q,29,29.56))))
}
function crop(g,q,L){
 const a=nearby(q),w=amount(a),v=bonus(w)
 const radius=pitch*5
 layer(g,S(q,18.93,19.27)*(1-S(q,29.27,30.2)),()=>{
  const circle=S(q,19.25,20.64)
  const f=t=>degree(A,-PI*.13+tau*t,radius)
  trace(g,f,circle,leaf,3.4,116)
  layer(g,1-S(q,20.66,21.48),()=>{
   line(g,A,f(circle),gold,2.2,[6,7]);focus(g,f(circle),7)
  })
  for(let i=0;i<a.length;i++){
   const [x,y,id]=a[i],p=coords(x,y)
   layer(g,.24+.48*windowAt(q,21.6,22.22,23.74,24.3),()=>line(g,A,p,flowers[id],2.5,[5,5]))
   mark(g,p,id,i<3?16:12)
   if(i<3){
    const k=windowAt(q,21.18+i*.44,21.9+i*.44,id===1?23.75:24.95,id===1?24.02:25.57)
    layer(g,k,()=>txt(g,String(weights[id]),p[0],p[1]+(id===0?41:-38),29,flowers[id]))
   }
   if(i===1)layer(g,windowAt(q,24,24.32,25.36,25.7),()=>{
    line(g,A,p,wine,3,[6,5])
    ring(g,p,24+(d0(x,y)===5?5:0),gold,2.5)
   })
  }
  const dd=a[1]?d0(...a[1]):0
  const distance=dd===5?'d = 5.00':dd>=4.995?'d < 5':'d = '+dd.toFixed(2)
  txt(g,q>=23.98&&q<25.55?distance:'d < 5',366,550,31,leaf)
 })
 layer(g,windowAt(q,19.48,20.04,21.74,22.14),()=>{
  const n=round(5*S(q,20,20.93))
  for(let i=0;i<=5;i++){
   const p=[719+i*88,306]
   line(g,[p[0],296],[p[0],316],pale,2.2)
   txt(g,String(i),p[0],357,26,pale)
   if(i<=n&&i<5)dot(g,p,8,leaf)
  }
  line(g,[719,306],[719+S(q,20,20.93)*440,306],leaf,3)
  dot(g,[1159,306],13,ivory);ring(g,[1159,306],12,wine,3.8)
  txt(g,say(L,'到格心距離','Distance to center'),939,187,31,ink)
  layer(g,S(q,21,21.69),()=>txt(g,say(L,'瞬間位置','Snapshot'),939,451,29,wine))
 })
 const X=t=>724+t*54,Y=b=>474-b*310
 layer(g,windowAt(q,21.83,22.46,29.76,30.39),()=>{
  const unwrap=S(q,25.035,25.75)
  let x=0
  for(let i=0;i<a.length;i++){
   const [dx,dy,id]=a[i]
   if(dx*dx+dy*dy>=25)continue
   const add=weights[id]*S(q,21.98+i*.35,22.56+i*.35)
   const p=[M(744+165*i,X(x),unwrap),M(273,474,unwrap)]
   const left=M(157,54,unwrap)*add
   line(g,p,[p[0]+left,p[1]],flowers[id],M(19,11,unwrap))
   if(i<3)layer(g,(1-S(q,24.82,25.06))*S(q,22.1+i*.38,22.56+i*.38),()=>{
    mark(g,[p[0]+left/2,p[1]-67],id,13)
    txt(g,weights[id].toFixed(1),p[0]+left/2,p[1]+67,30,flowers[id])
   })
   x+=add
  }
  layer(g,windowAt(q,23.25,23.78,24.81,25.02),()=>txt(g,'W = '+w.toFixed(1),945,446,43,wine))
  layer(g,S(q,24.98,25.63),()=>{
   axes(g,724,474,476,354,unwrap)
   const y=Y(v),x=X(w)
   const end=S(q,25.62,26.61)*2.1+S(q,26.98,27.88)*4.15+S(q,28,28.84)*2.32
   trace(g,t=>[X(t*end),Y(bonus(t*end))],1,leaf,4.4)
   line(g,[x,474],[x,M(474,y,S(q,25.33,25.9))],wine,2.4,[5,5])
   line(g,[x,y],[M(x,724,S(q,25.74,26.32)),y],gold,2.4,[5,5])
   focus(g,[x,y],7,wine)
   txt(g,'W = '+w.toFixed(1),946,535,29,wine)
   layer(g,1-S(q,28.9,29.45),()=>{
    txt(g,say(L,'加成','Bonus')+'   '+Number((100*v).toFixed(1))+'%',955,66,31,leaf)
    layer(g,windowAt(q,26,26.34,26.95,27.38),()=>txt(g,'0.16 × 2.1 = 0.336',972,218,30))
    layer(g,S(q,27.33,27.89),()=>{
     line(g,[X(6.25),174],[X(6.25),464],gold,2.5,[6,6])
     ring(g,[X(6.25),Y(1)],12,gold,2.6)
     txt(g,'6.25',X(6.25),123,25,gold)
    })
   })
   layer(g,S(q,29.47,29.79),()=>{
    txt(g,say(L,'基礎產量','Base yield')+' × (1 − δC)',949,64,29,wine)
   })
  })
 })
}
function d0(x,y){return Math.hypot(x,y)}


// Cumulative column totals. Each trace passes only through the recorded endpoints.
const CX=t=>145+7*t,CY=sum=>492-sum*.00165
function history(g,q,L){
 const p=[CX(0),CY(0)]
 layer(g,windowAt(q,30.29,30.59,31.91,32.14),()=>{
  for(let j=0;j<14;j++){
   const u=S(q,30.47+.046*j,31.01+.065*j)
   const a=pt([244+j%7*133,173+124*Math.floor(j/7)],p,u)
   bloom(g,a,(1-u)*33+.1)
   if(u<1)dot(g,a,4,gold)
  }
  layer(g,windowAt(q,30.35,30.62,30.81,30.96),()=>txt(g,'Σ '+say(L,'作物格','Crop cells'),632,68,30,leaf))
  layer(g,S(q,31,31.54),()=>txt(g,say(L,'累計','Sum')+'   ·   kg',622,396,31,ink))
 })
 layer(g,windowAt(q,30.97,31.65,41.4,42.34),()=>{
  const ax=S(q,30.98,31.94)
  axes(g,145,492,725,404,ax)
  txt(g,say(L,'模型累計產量','Cumulative model output')+'   (kg)',456,49,29,wine,770)
  for(const t of [0,25,50,75,100]){
   line(g,[CX(t),492],[CX(t),501],ink,2)
   txt(g,String(t),CX(t),528,25,pale)
  }
  txt(g,say(L,'模擬步','Model step'),495,572,25,pale)
  for(let t=0;t<=200000;t+=100000){
   const y=CY(t)
   txt(g,integer(t),89,y,24,pale,94)
   line(g,[140,y],[CX(100*ax),y],pale+'38',1.9,[4,6])
  }
 })
 const step=[round(63*S(q,32.04,32.95)+37*S(q,33,33.92)),round(100*S(q,34,34.91)),round(64*S(q,37,37.91)+36*S(q,38,38.85)),round(71*S(q,35,35.95)+29*S(q,36.02,36.94))]
 for(const i of [0,1,3,2]){
  const n=step[i],c=cases[i]
  if(n===0)continue
  const row=all[i][n-1]
  const end=[CX(n),CY(row.sum)]
  const dash=[[],[5,7],[],[14,6]][i]
  layer(g,1-S(q,i===2?41.57:41,i===2?42.35:41.74),()=>{
   const pts=[p,...all[i].slice(0,n).map(row=>[CX(row.t),CY(row.sum)])]
   poly(g,pts,c,i===2?5:3.7,dash)
   if(n<100)focus(g,end,7,c)
   if(n===100){
    const y=CY(row.sum)
    const lineY=[260,326,116,188][i]
    const show=S(q,[33.85,34.86,38.8,36.89][i],[34,35.1,39.12,37.16][i])
    layer(g,show,()=>{
     line(g,end,[920,lineY],c,2)
     txt(g,say(L,...names[i])+'   '+integer(round(row.sum)),1078,lineY,25,c,307)
    })
   }
  })
  const st=[32,34,37,35][i],finish=[33.88,34.91,38.86,36.99][i]
  layer(g,windowAt(q,st,st+.29,finish-.28,finish),()=>{
   txt(g,say(L,...names[i])+'    N₀ = '+starts[i],417,113,27,c)
   txt(g,'N('+n+') = '+integer(row.n),334,176,28,c)
   if(row.n===0){
    const zero=all[i].find(r=>!r.n)
    const x=CX(zero.t),y=CY(zero.sum)
    line(g,[x,486],[x,y],gold,2.8,[5,5])
    dot(g,[x,y],7,gold)
   }
  })
  if(q>=38.92&&i===2)continue
  if(n===100)layer(g,1-S(q,41,41.45),()=>dot(g,end,7,c))
 }
 layer(g,windowAt(q,38.96,39.27,40.02,40.36),()=>{
  const a=CY(all[0][99].sum),b=CY(all[2][99].sum)
  const x=887,u=S(q,39,39.72),y=M(a,b,u)
  line(g,[x,a],[x,y],gold,3.4)
  for(const yy of [a,y])line(g,[x-9,yy],[x+9,yy],gold,3.5)
  txt(g,'Δ / '+say(L,'基準','Baseline'),350,124,30,gold)
  txt(g,'+'+(100*(a-y)/(492-a)).toFixed(1)+'%',350,186,38,leaf)
 })
 layer(g,windowAt(q,40.37,40.68,40.89,41.36),()=>{
  const u=S(q,40.34,40.96)
  txt(g,'N₀     500     →     800',370,111,30)
  txt(g,'C      0.3     →     0.1',370,166,30,leaf)
  line(g,[340,205],[340+160*u,205],gold,3.5)
 })
 if(q>=38.92)layer(g,1-S(q,42.3,42.99),()=>{
  const u=S(q,41.55,42.4),v=S(q,42.3,43.29)
  const main=pt([845,CY(all[2][99].sum)],[640,95],u)
  focus(g,main,7+4*sin(PI*u),leaf)
  for(let i=0;i<3;i++){
   const p=pt(main,[cols[i],158],v)
   layer(g,v,()=>{line(g,main,p,flowers[i],2.8);mark(g,p,i,12)})
  }
 })
}
const cols=[276,640,1004],barX=108,barW=1064
function ribbon(g,row,x,y,w,h,visible=1){
 rect(g,x,y,w,h,'#EDE2D5')
 for(let i=0;i<3;i++){
  const s=row.b[i],v=row.p[i]
  rect(g,x+s*w,y,w*min(v,max(0,visible-s)),h,flowers[i])
 }
}
function seam(g,row,L,y,u,expand=1){
 const w=barW,b=barX+row.b[1]*w
 const x0=barX+row.b[2]*w
 const start=pt([b,y],[490,y+84],u),end=pt([x0,y],[490+min(524,row.p[1]*w*20),y+84],u)
 const width=M(34,680,u)
 layer(g,u,()=>{
  const h=39
  line(g,[b,y],start,wine,2.3,[5,6])
  line(g,[x0,y],end,wine,2.3,[5,6])
  rect(g,start[0]-width*.25,start[1],width*.25,h,flowers[0])
  rect(g,start[0],start[1],end[0]-start[0],h,wine)
  rect(g,end[0],start[1],max(0,width*.75-end[0]+start[0]),h,leaf)
  line(g,[start[0]-width*.25,start[1]-4],[start[0]-width*.25,start[1]+h+4],ink,2.5)
  line(g,[start[0]+width*.75,start[1]-4],[start[0]+width*.75,start[1]+h+4],ink,2.5)
  layer(g,S(u,.57,.97)*expand,()=>{
   txt(g,'×20',242,y+101,28,gold)
   txt(g,'S = '+row.counts[1],1100,y+101,30,wine)
  })
 })
}
function recordTime(q){
 let t=100-99*S(q,44,44.94)
 t+=29*S(q,47,47.95)+14*S(q,48,48.94)
 if(q>=50.39)t++
 t+=55*S(q,50.85,51.93)
 return round(t)
}
function population(g,q,L){
 const t=recordTime(q),row=all[2][t-1]
 const go=S(q,52.32,52.99),wide=S(q,45,45.97)
 const hide=1-S(q,52.08,52.37)
 layer(g,windowAt(q,42.33,42.78,52.05,52.71),()=>{
  const x=M(864,640,S(q,42.67,43.76))
  txt(g,'N = '+integer(row.n),x,71,39,leaf)
  layer(g,S(q,43.74,44.32),()=>txt(g,say(L,'步','Step')+' '+t,247,71,29,pale))
  layer(g,windowAt(q,44.54,44.86,45.41,45.85),()=>txt(g,'N₀ = 800',992,71,28,leaf))
 })
 for(let i=0;i<3;i++){
  const x=cols[i],c=flowers[i]
  layer(g,S(q,42.77+i*.18,43.23+i*.18)*hide,()=>{
   mark(g,[x,158],i,17)
   txt(g,say(L,...groups[i]),x,206,27,c,327)
   txt(g,integer(row.counts[i]),x,261,36,c)
   layer(g,windowAt(q,46.02+i*.12,46.58+i*.12,52.01,52.6),()=>txt(g,pct(row.p[i]),x,310,28,c))
   const to=[barX+barW*(row.b[i]+row.p[i]/2),366]
   layer(g,windowAt(q,45,45.88,51.73,52.35),()=>line(g,[x,329],to,c,2.1,[4,5]))
  })
 }
 const flow=S(q,44.91,45.36)
 if(flow){
  const W=M(796,barW,wide),x=640-W/2
  const w=M(W,418,go),Y=M(366,83,go),X=M(x,123,go)
  layer(g,flow,()=>ribbon(g,row,X,Y,w,M(46,25,go)))
  layer(g,windowAt(q,45.04,45.59,46.6,47),()=>{
   line(g,[x,464],[x+W,464],gold,2.5)
   for(const b of [x,x+W])line(g,[b,452],[b,476],gold,2.5)
   layer(g,1-S(q,45.71,45.98),()=>txt(g,'N = '+row.n,640,509,30,gold))
   layer(g,S(q,46.01,46.4),()=>txt(g,'100%',640,509,30,gold))
  })
 }
 const z=windowAt(q,49,49.78,50.72,51.13)
 if(z)seam(g,row,L,413,z)
 layer(g,windowAt(q,50.93,51.53,52,52.5),()=>{
  const x=barX+barW*row.b[2]
  line(g,[x,460],[barX+barW,460],leaf,3)
  for(const y of [x,barX+barW])line(g,[y,448],[y,472],leaf,2.5)
  txt(g,pct(row.p[2]),640,505,38,leaf)
 })
}


// The two axes are identically partitioned. A probe always uses the same half-open
// convention as sample(), including when a zero-width group vanishes.
const X0=123,Y0=124,side=418
function pairs(g,row,a,b,sideTurn,fill,diag,cut,probe){
 const B=row.b,P=row.p,e=side
 const X=u=>X0+u*e,Y=u=>Y0+u*e
 const x=X(a),y=Y(b)
 layer(g,S(sideTurn,0,.038),()=>{
  g.translate(M(X0,106,sideTurn),M(83,Y0,sideTurn))
  g.rotate(PI*.5*sideTurn)
  ribbon(g,row,0,0,e,25)
 })
 layer(g,fill,()=>{
  rect(g,X0,Y0,e,e,'#F0E7D8')
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const match=i===j,d=match?diag:1
   const w=e*P[i],h=e*P[j]
   if(w<.00001||h<.00001)continue
   const x0=X(B[i]),y0=Y(B[j])
   if(!match){
    rect(g,x0,y0,w,h,'#F9EED1')
    layer(g,cut,()=>rect(g,x0,y0,w,h,'#D59D3C'))
   }else{
    const s=S(d,i*.235,.53+i*.235)
    rect(g,x0,y0,w,h,flowers[i]+'28')
    layer(g,1-cut,()=>rect(g,x0,y0,w*s,h*s,flowers[i]))
    if(s>0)line(g,[x0,y0],[x0+w*s,y0+h*s],s>.99&&cut<.5?ivory:flowers[i],1.9,[4,6])
   }
   if(w>58&&h>58)layer(g,(match?1-cut:cut)*.93,()=>{
    // The column is the first draw, the row the second, matching the readout.
    mark(g,[x0+w/2-15,y0+h/2],i,10,match?ivory:flowers[i])
    mark(g,[x0+w/2+15,y0+h/2],j,10,match?ivory:flowers[j])
   })
  }
  for(const r of B){
   line(g,[X(r),Y0],[X(r),Y(1)],pale,1.5)
   line(g,[X0,Y(r)],[X(1),Y(r)],pale,1.5)
  }
 })
 if(row.n===0){
  for(const a of [0,1])line(g,[X(a),Y(0)],[X(1-a),Y(1)],pale,2.1,[4,8])
  return
 }
 layer(g,probe,()=>{
  line(g,[x,74],[x,M(113,y,fill)],ink,2.4,[5,4])
  layer(g,S(sideTurn,.91,1),()=>line(g,[72,y],[M(109,x,fill),y],ink,2.4,[5,4]))
  mark(g,[x,53],pick(row,a),13)
  layer(g,S(sideTurn,.9,1),()=>mark(g,[57,y],pick(row,b),12))
  layer(g,fill,()=>focus(g,[x,y],6.2,ink))
 })
}
function figures(g,row,run,L,weight=1){
 const a=row
 txt(g,say(L,...names[run])+'     ·     '+say(L,'步','Step')+' '+a.t,900,68,29,cases[run])
 for(let i=0;i<3;i++){
  const x=706+198*i
  mark(g,[x,122],i,15)
  if(L==='both')txt(g,groups[i][0],x,161,23,flowers[i],180)
  txt(g,groups[i][L==='zh'?0:1]+' ('+codes[i]+')',x,L==='both'?193:182,24,flowers[i],180)
  txt(g,integer(row.counts[i]),x,237,32,flowers[i])
 }
 layer(g,weight,()=>txt(g,'N = '+integer(row.n),902,291,32,ink))
}
function statistic(g,row,L,progress=1){
 txt(g,say(L,'抽到不同類','Different groups'),902,365,29,ink)
 txt(g,pct(row.d),902,432,53,gold)
 if(row.d==null){
  txt(g,say(L,'無法抽樣','No draw possible'),902,533,27,pale)
 }else{
  layer(g,progress,()=>txt(g,'1 − (p(H)² + p(S)² + p(G)²)',902,532,32,leaf))
 }
}
export function pairStage(q){
 const run=q<61.5?2:q<62.5?3:q<63.7?0:2
 const t=round(100-99*S(q,53,53.5)+99*S(q,59.48,60.85)-56*S(q,63.7,64.5))
 const a=.185+.58*windowAt(q,54.9,55.63,55.72,56.27),b=.63-.47*windowAt(q,55.22,55.84,55.93,56.5)
 return {a,b,row:all[run][t-1],run}
}
function comparison(g,q,L){
 const {row,run,a,b}=pairStage(q)
 const u=S(q,54,54.95),f=S(q,54.49,55.19),d=S(q,56,57.47),cut=S(q,58,58.88)
 
 const track=windowAt(q,53.33,53.93,56.06,56.56)+S(q,64.32,64.93)
 {
  ribbon(g,row,X0,83,side,25)
  pairs(g,row,a*S(q,53.36,53.94),b*S(q,54,54.92),u,f,d,cut,track)
  layer(g,S(q,53,53.72),()=>figures(g,row,run,L))
  if(q>=61){
   const shift=q<62?61.5:q<63?62.5:63.7
   const sweep=S(q,shift-.46,shift+.46),x=X0+sweep*side
   layer(g,4*sweep*(1-sweep),()=>{line(g,[x,Y0-15],[x,Y0+side+9],gold,3.4);focus(g,[x,Y0+side+9],6)})
  }
  layer(g,windowAt(q,53.36,53.91,56.1,56.72),()=>{
   const px=pick(row,a*S(q,53.36,53.94)),py=pick(row,b*S(q,54,54.92))
   mark(g,[831,425],px,26)
   layer(g,S(q,54.36,54.95),()=>{
    mark(g,[969,425],py,26)
    txt(g,px===py?'=':'≠',900,425,36,ink)
   })
  })
  layer(g,windowAt(q,56.54,56.87,57.94,58.31),()=>{
   txt(g,say(L,'抽到同類','Same group'),900,375,30)
   const list=['p(H)²','p(S)²','p(G)²']
   for(let i=0;i<3;i++)layer(g,S(q,56.62+i*.26,57.09+i*.26),()=>{
    txt(g,list[i],735+165*i,465,39,flowers[i])
    if(i>0)txt(g,'+',652+165*i,465,32,ink)
   })
  })
  layer(g,S(q,58.32,58.8),()=>statistic(g,row,L,S(q,58.42,58.98)))
 }
}
export function answer(g,L,a,b,c,d){
 const first=all[2][43],next=all[2][44]
 const shift=S(c,.14,.82),live=b>=.46?next:first
 // Carry the very same sample pair into the total comparison. Neither draw is resampled.
 const p=[310,307]
 const chart=1-S(c,.05,.54),blossom=S(c,.37,.94)
 layer(g,chart,()=>{
  ribbon(g,live,X0,83,side,25)
  pairs(g,live,.185,.63,1,1,1,1,1)
 })
 layer(g,1-S(a,0,.21),()=>{figures(g,first,2,L);statistic(g,first,L)})
 layer(g,S(a,.215,.42)*(1-S(c,0,.38)),()=>{
  txt(g,say(L,'保育','Conservation'),869,63,30,leaf)
  for(let i=0;i<2;i++){
   const r=i===0?first:next,y=143+i*170,span=596
   layer(g,i===0?1:S(a,.44,.68),()=>{
    txt(g,say(L,'步','Step')+' '+r.t,645,y,27,pale)
    txt(g,'N = '+integer(r.n),971,y,35,leaf)
    ribbon(g,r,590,y+39,span,38,i===0?1:S(b,.04,.73))
    // Both insets use the same magnification around the start of the specialist interval.
    layer(g,S(b,.07+i*.29,.41+i*.29),()=>{
     const seamX=590+span*r.b[1],seamEnd=590+span*r.b[2]
     const sliver=(seamEnd-seamX)*20
     line(g,[seamX,y+78],[686,y+108],wine,2)
     line(g,[seamEnd,y+78],[686+sliver,y+108],wine,2)
     rect(g,633,y+108,53,22,orange)
     rect(g,686,y+108,sliver,22,wine)
     rect(g,686+sliver,y+108,133-sliver,22,leaf)
     txt(g,'×20',567,y+117,25,gold)
     txt(g,'S = '+r.counts[1],972,y+117,30,wine)
    })
   })
  }
  layer(g,S(a,.65,.93),()=>txt(g,'ΔN = +'+(next.n-first.n),863,526,39,leaf))
 })
 // The retained upper mark becomes the empty outline over the blossom.
 const tracks=[[X0+side*live.p[0]/2,97],[X0+side*first.b[1],98],[57,Y0+side*.63]]
 const z=[.78,-1.58,3.44]
 for(let i=0;i<3;i++){
  const end=degree(p,z[i],i===1?188:120)
  const u=pt(tracks[i],end,shift)
  layer(g,S(c,.23,.45),()=>{
   if(i===1)poly(g,[0,1,2,3,4].map(j=>degree(u,j*PI/2,23)),wine,2.6,[5,5])
   else mark(g,u,i,14)
  })
 }
 layer(g,blossom,()=>{
  bloom(g,p,125*blossom)
  for(const i of [0,2]){
   const theta=z[i],loc=degree(p,theta,188+39*(1-blossom))
   bee(g,loc,i,theta+PI,48,1.2*c+1.2*d)
   if(shift===1)mark(g,degree(p,theta,120),i,14)
  }
 })
 layer(g,S(c,.39,.73),()=>{
  for(const [i,n] of next.counts.entries()){
   const y=157+106*i
   mark(g,[640,y],i,18)
   txt(g,say(L,...groups[i]),823,y,27,flowers[i],271)
   txt(g,integer(n),1080,y,36,flowers[i])
  }
  txt(g,'6,171     →     6,470',893,475,39,leaf)
  layer(g,S(c,.73,.97),()=>txt(g,say(L,'花朵示意','Symbolic blossom'),310,555,26,pale))
  layer(g,S(d,.04,.87),()=>txt(g,say(L,'整個模擬群體','Entire simulated population'),893,555,27,pale))
 })
}
export const lab={
 title:['從整個模擬群體抽兩次','Two draws from the whole simulated population'],
 intro:['全景觀的授粉者都有機會被抽中。第一次沿上方色帶讀取，第二次沿左側讀取。保持抽樣位置不變，試把保育的第 44 步推到第 45 步。','Sample all pollinators across the simulated landscape. Read the first draw across the top and the second down the left. Keep both positions fixed and try Conservation steps 44 and 45.'],
 chapter:5,
 controls:[
  {key:'run',label:['情境','Scenario'],value:defaults.run,options:names.map(([z,e],i)=>[i,z,e])},
  {key:'step',label:['模擬步','Step'],min:1,max:100,step:1,value:defaults.step},
  {key:'a',label:['第一次位置 (%)','First position (%)'],min:0,max:99.9,step:.1,value:defaults.a},
  {key:'b',label:['第二次位置 (%)','Second position (%)'],min:0,max:99.9,step:.1,value:defaults.b}],
 readout(p){
  const {row:r,run,i,j,match}=sample(p)
  return [0,1].map(k=>{
   const prefix=names[run][k]+' · '+r.t
   const draw=r.n?groups[i][k]+' × '+groups[j][k]+' ('+(match?['同類','same'][k]:['異類','different'][k])+')': ['沒有個體，抽樣機率未定義','No agents. Probability undefined'][k]
   return prefix+' · '+draw+' · '+['異類機率','P(different)'][k]+' '+pct(r.d)+' · '+['類群數','Groups'][k]+' '+r.rich+' · '+['模型累計產量','Model total'][k]+' '+r.sum.toFixed(2)+' kg'
  })
 }
}
function experiment(g,L,p){
 const {row:r,run,i,j,match}=sample(p)
 ribbon(g,r,X0,83,side,25)
 pairs(g,r,p.a/100,p.b/100,1,1,1,1,1)
 figures(g,r,run,L)
 statistic(g,r,L,0)
 if(r.n){
  mark(g,[796,526],i,18);mark(g,[1006,526],j,18)
  txt(g,match?say(L,'同類','same'):say(L,'異類','differ'),900,526,25,ink,152)
 }
}
export function draw(g,{chapter,cue,u,lang:L,params}){
 if(params)return experiment(g,L,params)
 const q=[1,9,20,30,42,53][chapter]+cue+u
 if(q<32.4)field(g,q,L)
 if(q>29.93&&q<43)history(g,q,L)
 if(q>42&&q<53)population(g,q,L)
 if(q>=53)comparison(g,q,L)
}
