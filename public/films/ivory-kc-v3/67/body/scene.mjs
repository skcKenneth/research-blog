// EP67 • The same water moves through the valves, the balance and the final answer.
import {defaults,clamp,A,H,base,state,atStep,steady,depth,match,curve,matrix,mean,samples,heights,areas,value,integrate} from './data.mjs'
export const nativePalette=true
const {sin,cos,PI,min,max,abs,floor}=Math,tau=2*PI
const wine='#7A1E3A',blue='#155C8A',teal='#086C70',gold='#875607',ink='#231F23',quiet='#625055',paper='#FBF6E9',grid='#BBAFA1',plum='#514287'
const mix=(a,b,u)=>a+(b-a)*u,pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const plus=([x,y],dx,dy)=>[x+dx,y+dy],polar=(p,r,a)=>plus(p,r*cos(a),r*sin(a))
const ease=(q,a,b)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
const span=(q,a,b,c,d)=>ease(q,a,b)*(1-ease(q,c,d))
const fmt=(x,n=2)=>x.toFixed(n).replace('-','−')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))

export const landing=[162,183]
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



function at(p,q,a,b,f,d=.21){p.fade(span(q,a,a+d,b-d,b),f)}
function words(p,q,a,b,z,e,x=1030,y=60,col=ink,w=392,n=24){
 at(p,q,a,b,()=>p.name(z,e,x,y,n,col,w))
}
const y0=399,Y=h=>y0-36*h
function vessel(p,x,y,w,col){
 const z=min(1,w/160),f=(dx,dy)=>[x+z*dx,y+z*dy]
 p.path([f(-32,-5),f(-32,-24),f(7,-24),f(7,-5)],paper,1,true)
 p.path([f(-32,-5),f(-32,-24),f(7,-24),f(7,-5)],col,2.4)
 p.line(f(-36,-26),f(12,-26),col,3.8)
 for(const i of [-23,-12,-1])p.dot(f(i,-17),3.2*z,blue)
 p.line(f(-11,-26),f(-11,-42),ink,2.4)
 p.path([f(-11,-42),f(7,-38),f(-11,-33)],gold,1,true)
 p.path([f(-55,-11),f(25,-11),f(54,-19),f(38,-1),f(-40,-1)],col,1,true)
 p.line(f(-43,-8),f(27,-8),paper,1.4)
 p.dot(f(32,-10),2.2*z,paper)
}
function tank(p,q,x,w,h,col,boat=false){
 const top=Y(h),left=x-w/2,right=x+w/2
 p.path([[left,top],[right,top],[right,443],[left,443]],col+'22',1,true)
 p.path([[left,top],[right,top],[right,top+9],[left,top+9]],col+'25',1,true)
 p.line([left,top],[right,top],col,3.5)
 const rows=floor((443-top-11)/19)
 for(let j=0;j<rows;j++){
   const u=j%2?1:-1
   p.trace(t=>[left+8+(w-16)*t,top+16+19*j+2.2*sin(5*PI*t+u*q*2.5+1.9*j)],1,col+'4A',1.55,[],25)
 }
 for(const k of [0,1,2,3,4,5,6])p.line([left+2,Y(k)],[left+(k%3?9:17),Y(k)],quiet,2)
 p.line([left+2,y0],[right-2,y0],quiet,1.65,[5,6])
 p.path([[left,156],[left,443],[right,443],[right,156]],ink,5)
 for(let i=0;i<2;i++)p.line([i?left-6:right-6,156],[i?left+6:right+6,156],ink,5.5)
 if(boat)vessel(p,x,top,w,boat===true?wine:boat)
 p.txt(fmt(h,2)+' m',x,115,25,col,min(158,w+22))
}
// Water travels along a schematic culvert. The fractional position follows transferred volume.
function canal(p,pts,f,col,active=true){
 let lengths=[0]
 for(let i=1;i<pts.length;i++)lengths.push(lengths.at(-1)+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 const len=lengths.at(-1)
 function pos(u){
   const x=clamp(u)*len
   for(let j=1;j<lengths.length;j++)if(x<lengths[j])return pair(pts[j-1],pts[j],(x-lengths[j-1])/(lengths[j]-lengths[j-1]))
   return pts.at(-1)
 }
 p.path(pts,quiet,14);p.path(pts,paper,10)
 const mid=pos(.5),open=active?span(f,0,.075,.94,1):0
 p.fade(open,()=>{
    p.path(pts,col+'91',8)
    const n=Math.ceil(len/61)
    for(let i=0;i<n;i++){
      const u=(i/n+f)%1
      const a=pos(max(0,u-5/len)),b=pos(min(1,u+5/len))
      p.tip(a,b,col,2.7,7)
    }
    p.glow(pos(f),col,4.8)
 })
 p.dot(mid,12,ink);p.dot(mid,9,paper)
 const d=-PI/2*(1-open)
 p.line(polar(mid,7,d),polar(mid,-7,d),open>.5?col:wine,3.6)
}
const configs=[[[222],222],[[222,599],222],[[166,437,691],175],[[128,321,515,709],127]]
const fixed=(v,n=0)=>fmt(abs(v)<.0000001?0:v,n)+' m³'
const phases={store:['閘室 → 側池','Chamber → basin'],return:['側池 → 閘室','Basin → chamber'],out:['閘室 → 下游','Chamber → downstream'],up:['上游 → 閘室','Upstream → chamber']}
function locks(p,q,s,{reveal=1,datum=true,outer=true,marks=false}={}){
 const [xs,w]=configs[s.n],b=s.phase
 const col=s.n===1?teal:blue
 // Width reflects square plan footprints in the lab, each level uses the same meter scale.
 for(const [j,x] of xs.entries())p.fade(j?reveal:1,()=>{
   const h=j?s.levels[j-1]:s.h,c=j?[null,teal,blue,plum][j]:wine
   const width=j?w*Math.sqrt(s.ratio):w
   tank(p,q,x,width,h,c,j===0)
   p.name(j?'側池 '+j:'閘室',j?'Basin '+j:'Chamber',x,59,22,c,min(168,w+34))
   if(marks){
     const yy=Y(j?s.initial[j-1]:H)
     p.line([x+width/2-25,yy],[x+width/2,yy],gold,4.5)
   }
 })
 if(datum)p.txt('0',xs[0]-w/2-21,y0,21,quiet,29)
 for(let j=0;j<s.n;j++)p.fade(reveal,()=>{
   const wB=w*Math.sqrt(s.ratio),y=467+j*28
   const path=s.n===1?[[xs[0]+w/2,422],[xs[1]-wB/2,422]]:
     [[xs[0]+(j-1)*31,443],[xs[0]+(j-1)*31,y],[xs[j+1],y],[xs[j+1],443]]
   const use=b.j===j
   const f=b.t*(2-b.t)
   canal(p,use&&b.kind==='return'?path.reverse():path,f,b.kind==='return'?teal:blue,use)
 })
 if(outer&&b.j<0){
   const inlet=b.kind==='up',pt=xs[0]-w/2
   // Common schematic side port below datum. The labeled arrows identify each external source or sink.
   const middle=pt>85?pt-40:pt-11
   let path=[[pt,422],[middle,422],[middle,471],[xs[0]-w*.07,471]]
   if(s.n>1)path=[[xs[0]-w*.38,443],[xs[0]-w*.38,525]]
   p.fade(span(b.t,0,.075,.945,1),()=>canal(p,inlet?path.reverse():path,b.t,inlet?wine:gold))
 }
}
function gauge(p,x,y,width,v,col,den=600,n=0){
 p.line([x,y],[x+width,y],grid,4)
 if(v>1e-5){
   p.line([x,y],[x+width*v/den,y],col,11)
   p.glow([x+width*v/den,y],col,5.2)
 }
 p.txt(fixed(v,n),x+width*.5,y-36,27,col,width+52)
}
function meter(p,z,e,x,y,w,v,col,den=600,n=0){
 p.name(z,e,x,y,21,col,w+64)
 gauge(p,x-w/2,y+89,w,v,col,den,n)
}
function ledger(p,s,n=0){
 meter(p,'排到下游','Downstream',1031,161,284,s.out,gold,600,n)
 meter(p,'側池回送','Returned by basins',1031,303,284,s.returned,teal,600,n)
 meter(p,'上游取水','Upstream draw',1031,445,284,s.up,wine,600,n)
}
function captionPhase(p,s,y=563,n=0){
 const b=s.phase.t===0&&s.steps.length>1?s.steps.at(-2):s.phase
 if(s.complete){
   p.name('完成一輪','One complete cycle',416,y,22,ink,688)
 }else{
   const [z,e]=phases[b.kind],suffix=b.j<0?'':' '+(b.j+1)
   p.name(z+suffix+'    '+fixed(abs(b.v),n),e+suffix+'    '+fixed(abs(b.v),n),416,y,22,b.j<0?b.kind==='up'?wine:gold:teal,700)
 }
}

function first(p,q){
 const k=track(q,[[0,0],[4.4,0],[5.79,1],[7,1],[7.93,2],[8.93,3],[9.71,4]])
 const s=atStep(k)
 locks(p,q,s,{reveal:ease(q,3,3.8),marks:true})
 const intro=1-ease(q,3.65,3.98)
 p.fade(intro,()=>{
   p.name('理想算例','Ideal example',1031,64,25,wine)
   p.name('上游要補多少水？','How much from upstream?',1031,171,25,ink,402)
   p.line([72,183],[72,249],blue,3);p.line([72,299],[72,399],blue,3)
   p.fade(ease(q,.15,.94),()=>p.txt('6 m',71,274,22,blue,60))
   p.fade(ease(q,.95,1.6),()=>{
     p.bracket([111,474],[333,474],wine)
     p.txt('A = 100 m²',222,521,26,wine)
   })
   p.fade(ease(q,2.05,2.65),()=>{
     p.txt('100 m² × 6 m',1031,260,32,ink)
     gauge(p,879,436,304,base,blue)
     p.roller(q,2.26,2.97,t=>[879+304*t,436],gold)
   })
   p.fade(ease(q,3.01,3.62),()=>{
     p.bracket([488,474],[710,474],teal)
     p.txt('A = 100 m²',599,521,26,teal)
   })
   p.fade(span(q,.03,.41,2.66,3.02),()=>{
     // Sketch the proposed motion in the margin before water starts to move.
     const down=t=>[454,Y(6*(1-t))],up=t=>[613,Y(6*t)]
     p.tip(down(0),down(1),wine,3,16,[6,7])
     p.tip(up(0),up(1),teal,3,16,[6,7])
     const u=ease(q,.19,1.46),v=ease(q,1.46,2.86)
     p.line([455,y0],[613,y0],grid,2,[4,7])
     if(q<1.46)p.fade(1-ease(q,1.26,1.46),()=>vessel(p,...down(u),146,wine))
     else p.fade(ease(q,1.46,1.66),()=>vessel(p,...up(v),146,teal))
     p.name('升降示意','Trip sketch',532,476,21,quiet,235)
   })
   p.pulse(landing,ease(q,.03,.96),gold,7)
   p.roller(q,.92,1.96,t=>[111+222*t,474],wine)
   p.roller(q,1.91,2.86,t=>[132,Y(6*t)],blue)
   p.roller(q,3,3.94,t=>[488+222*t,474],teal)
 })
 p.fade(span(q,3.98,4.25,6.75,7),()=>{
   p.name('等面積','Equal surface areas',1031,64,24,wine)
   p.txt('(6 + 2) ÷ 2 = 4 m',1031,186,31,ink)
   p.line([111,Y(4)],[710,Y(4)],gold,2.3,[7,7])
   gauge(p,884,394,294,s.sent,teal)
   p.name('存入側池','Moved into storage',1031,284,23,teal)
   p.fade(ease(q,5.92,6.33),()=>p.txt('100 m² × 2 m = 200 m³',1031,503,27,wine,394))
   p.roller(q,5.87,6.96,t=>[111+599*t,Y(4)],gold)
 })
 p.fade(ease(q,7,7.27),()=>{
   p.name('收支  ·  理想算例','Balance  ·  ideal example',1031,59,23,ink,395)
   ledger(p,s)
 })
 p.fade(ease(q,4,4.34),()=>{
   if(q<9.71)p.fade((1-span(q,6.83,7,7,7.17))*(1-span(q,7.82,7.93,7.93,8.04))*(1-span(q,8.82,8.93,8.93,9.04)),()=>captionPhase(p,s))
   else p.name('每輪節省三分之一','One third saved per cycle',416,558,23,teal,678)
 })
}
const graph=(t,Q)=>[878+t*15,447-11*Q]
const reading=x=>x>0&&x<.005?' < 0.005':' = '+fmt(x,2)
function head(p,q){
 const t=track(q,[[10,0],[14.83,0],[16.56,10],[17.77,10],[18.82,20]])
 const s=atStep(t/20),gap=s.h-s.levels[0],Q=10*Math.sqrt(max(0,gap))
 locks(p,q,s)
 p.fade(1-ease(q,18.54,18.85),()=>{
   p.guide([333,Y(s.h)],[445,Y(s.h)])
   p.guide([375,Y(s.levels[0])],[487,Y(s.levels[0])])
   p.bracket([410,Y(s.h)],[410,Y(s.levels[0])],gold,3,7)
   p.glow([410,Y(s.h)],gold,5)
   p.glow([410,Y(s.levels[0])],gold,5)
 })
 words(p,q,9.98,12.07,'第一次交換慢鏡','First exchange in slow motion',399,544,wine,678)
 at(p,q,12.07,19.06,()=>{
   p.txt('Δh'+reading(gap)+' m',227,531,29,wine,310)
   p.txt('Q'+reading(Q)+' m³/s',600,531,29,teal,315)
 })
 p.fade(1-ease(q,13.81,14.02),()=>{
   p.name('理想孔口流','Ideal orifice model',1031,66,24,blue)
   p.txt('Δh = 6 − 2 = 4 m',1031,170,28,ink)
   p.trace(u=>[877+300*u,405-115*Math.sqrt(u)],ease(q,10.16,11.89),teal,4)
   p.line([877,405],[1177,405],ink)
   p.line([877,405],[877,258],ink)
   p.txt('Δh   (m)',1030,440,22,wine)
   p.txt('Q   (m³/s)',925,232,22,teal)
   p.fade(ease(q,12,12.49),()=>{
     p.txt('Q = 10 √Δh',1031,518,32,teal)
     p.roller(q,12,13.86,u=>[877+300*u,405-115*Math.sqrt(u)],gold,6)
     p.guide([1177,290],[1177,405]);p.txt('4',1177,437,22,wine)
     p.txt('20',1126,259,24,teal)
   })
   p.roller(q,10.9,11.95,u=>[410,Y(2+4*u)],gold)
 })
 p.fade(ease(q,14.02,14.26)*(1-ease(q,18.9,19.11)),()=>{
   p.name('流量  ·  理想算例','Flow  ·  ideal example',1024,62,24,teal,405)
   p.txt('Q   (m³/s)',882,175,22,teal,159)
   p.line(graph(0,0),graph(21,0),ink,2.3);p.line(graph(0,0),graph(0,22),ink,2.3)
   for(let i=0;i<3;i++){
     p.txt(i*10,...plus(graph(i*10,0),0,24),20,quiet)
     if(i)p.txt(i*10,...plus(graph(0,i*10),-25,0),20,quiet)
   }
   p.txt('t   (s)',1176,510,21,quiet,105)
   p.path([graph(0,0),graph(0,20),graph(t,Q),graph(t,0)],teal+'38',1,true)
   p.line(graph(0,20),graph(20,0),teal+'6F',2,[4,7])
   p.line(graph(0,20),graph(t,Q),teal,4)
   p.line(graph(t,0),graph(t,Q),wine,2.8)
   p.glow(graph(t,Q),wine,6.4)
   p.fade(1-ease(q,15.12,15.83),()=>{
     const u=ease(q,14.08,14.87)
     p.path([graph(0,20),graph(10*u,20),graph(10*u,0)],gold,3,false,[4,7])
     p.txt('200 ÷ 20 = 10 s ?',1030,555,27,gold,358)
   })
   p.fade(ease(q,15.83,16.06),()=>p.txt('V = '+fixed(s.sent,1),1031,557,27,teal,355))
   p.roller(q,16.65,17.78,u=>graph(10*u,20-10*u),gold)
   p.roller(q,18.44,19,u=>graph(20*u,0),wine)
 })
 p.fade(ease(q,19.11,19.33),()=>{
   p.name('整個週期','Whole cycle',1031,68,25,ink,410)
   for(const [i,[z,e,c]] of [['側池交換','Exchanges',teal],['排水與補水','Drain and refill',blue],['閘門動作','Gate movements',wine]].entries()){
     const y=187+142*i
     p.fade(ease(q,19.08+i*.17,19.45+i*.17),()=>{
       p.arc([889,y],27,c,4,ease(q,19.13+.14*i,19.68+.14*i));p.name(z,e,1061,y,23,c,249)
     })
   }
 })
 words(p,q,19.06,20.2,'20 秒只算第一次交換','20 s for just the first exchange',409,541,wine,685,24)
}
function double(p,q){
 const n=q<25?2:3
 const x=n===2?track(q,[[20,0],[21,0],[21.85,1],[22.11,1],[23.08,2],[23.47,3],[23.88,4],[24.32,5],[24.85,6]]):8*ease(q,25,25.85)
 const s=atStep(x,n)
 locks(p,q,s,{marks:true})
 p.name('等面積循環算例','Equal-area cycle',1031,58,24,wine)
 p.fade(1-ease(q,23,23.2),()=>{
   for(const [i,v] of s.levels.entries()){
     p.name('側池 '+(i+1)+' 收水','Into basin '+(i+1),1031,172+i*158,23,i?blue:teal)
     gauge(p,883,269+i*158,296,A*(v-s.initial[i]),i?blue:teal,300)
   }
   p.fade(1-ease(q,21.78,22.01),()=>p.txt('(6 + 3) ÷ 2 = 4.5 m',1031,522,26,ink,400))
   p.fade(ease(q,22.01,22.19),()=>p.txt('(4.5 + 1.5) ÷ 2 = 3 m',1031,522,26,ink,400))
 })
 p.fade(ease(q,23.2,23.43),()=>ledger(p,s))
 captionPhase(p,s)
}
function economy(p,q){
 const x=105,scale=1.04
 p.name('每輪上游取水量','Upstream draw per cycle',381,65,25,wine,568)
 for(const [i,n] of [0,1,2,3].entries()){
   const y=164+92*i,v=state({count:n}).up
   p.txt(n,71,y,25,ink)
   p.line([x,y],[x+base*scale,y],grid,3)
   const t=ease(q,25.87+.13*i,26.3+.13*i)
   if(t>0){
     p.line([x,y],[x+v*t*scale,y],wine,15)
     p.glow([x+v*t*scale,y],gold,5)
   }
   p.fade(t,()=>p.txt(fixed(v),x+v*scale-64,y-34,24,wine))
 }
 p.guide([x+240*scale,440],[x+240*scale,497]);p.guide([x+300*scale,348],[x+300*scale,497])
 p.bracket([x+240*scale,497],[x+300*scale,497],teal,3.7)
 p.txt('60 m³',x+270*scale,533,26,teal)
 p.name('池數','Basins',101,542,21,quiet,118)
 p.name('假設成本  ·  第三個池','Fictional cost  ·  third basin',1013,63,24,wine,438)
 p.fade(ease(q,26.37,26.95),()=>{
   p.txt('−60',862,171,27,wine)
   p.name('現在','Now',862,239,21,ink,121)
   p.line([862,195],[1140,195],ink,2.3)
   for(const i of [0,1,2]){
     const xx=862+i*139
     p.dot([xx,195],6,ink)
     if(i>0)p.fade(ease(q,27.13+(i-1)*.22,27.65+(i-1)*.22),()=>{
       p.txt('−6',xx,171,27,wine)
       p.name('第 '+i+' 年','Year '+i,xx,239,21,ink,115)
     })
   }
 })
 const price=Math.round(500+500*ease(q,29.03,29.84))/1000,v=value(price)
 p.fade(ease(q,27.93,28.28),()=>{
   p.txt('p = '+fmt(price,3)+' / m³',1010,322,27,teal)
   p.txt('−60 + (60p − 6) × (1/1.05 + 1/1.05²)',1007,380,22,ink,456)
   p.line([817,474],[1197,474],grid,3.5)
   p.line([1007,452],[1007,491],ink,2.8)
   p.line([1007,474],[1007+v*4.38,474],v<0?wine:teal,10)
   p.glow([1007+v*4.38,474],v<0?wine:teal,5.6)
   p.name('淨值  '+fmt(v,2),'Net benefit  '+fmt(v,2),1007,546,23,v<0?wine:teal,396)
 })
 p.roller(q,27,27.88,t=>[862+278*t,195],gold)
 p.roller(q,28.21,29,t=>[x+(300-60*t)*scale,497],teal)
}

function pairlock(p,q){
 const linked=q>33.94,t=linked?track(q,[[33.94,0],[34.32,0],[35.17,1],[36,1],[36.92,2]]):track(q,[[30,0],[32,0],[32.91,1],[33.82,2]])
 const s=match(t,linked),a=1-span(q,33.75,33.94,33.94,34.13)
 p.fade(a,()=>{
   for(const [i,x] of [222,599].entries()){
     const c=i?blue:wine,y=i?s.right:s.left
     p.fade(i?ease(q,29.99,30.64):1,()=>{
       tank(p,q,x,222,y,c,c)
       p.name(i?'上升':'下降',i?'Rising':'Lowering',x,62,23,c)
       p.fade(span(q,30.77,31.08,31.88,32.18),()=>{
         const dx=i?742:79
         p.tip([dx,Y(i?0:6)],[dx,Y(i?6:0)],c,3.8,15)
         p.roller(q,30.82,32.06,u=>[dx,Y(6*(i?u:1-u))],gold)
       })
     })
   }
   if(linked)canal(p,[[333,422],[488,422]],s.share/300,teal)
   for(const [j,[start,end]] of [[[222,443],[57,490]],[[765,490],[599,443]]].entries()){
     const u=linked?t-1:t-j
     p.fade(span(u,0,.09,.91,1),()=>canal(p,[start,j?[599,490]:[222,490],end],u,j?wine:gold))
   }
   p.name(linked?'兩室接通  ·  假設算例':'兩室分開  ·  假設算例',linked?'Linked  ·  synthetic pair':'Separate  ·  synthetic pair',1022,61,24,ink,405)
   meter(p,'兩室交換','Between chambers',1031,161,284,s.share,teal)
   meter(p,'排到下游','Downstream',1031,303,284,s.out,gold)
   meter(p,'上游取水','Upstream draw',1031,445,284,s.up,wine)
 })
 words(p,q,30,32.03,'兩室各 100 平方米','100 m² in each chamber',411,554,ink,675)
 words(p,q,32.03,33.49,'沒有直接交換','No direct transfer',411,554,ink,675)
 words(p,q,33.49,34.31,'同一對船  ·  重試','Same two boats  ·  retry',411,554,wine,675)
 words(p,q,34.31,37,'左室 → 右室','Left chamber → right chamber',411,554,teal,675)
 p.fade(ease(q,36.98,37.24),()=>{
   p.name('若右船遲到？','If the right boat is late?',408,562,21,ink,652)
   p.line([141,487],[679,487],grid,3)
   p.dot([141,487],9,wine)
   const end=141+538*ease(q,37.05,38)
   p.line([141,487],[end,487],gold,3,[5,7])
   p.glow([end,487],blue,7)
 })
 p.roller(q,35.16,36.01,u=>[222+377*u,Y(3)],gold,5)
}
const cell=j=>[157+180*(j%3),182+133*floor(j/3)]
function factors(p,q){
 p.name('原程式  ·  假設傳送係數','Archived transfer factors',346,61,24,ink,576)
 const t=ease(q,38,39.17)*9
 for(let i=0;i<9;i++){
   const v=matrix[i],pt=cell(i),c=!v?quiet:i%4===0?wine:teal
   p.fade(ease(t,i-.55,i+.35),()=>{
     p.arc(pt,48,grid,2)
     if(v)p.arc(pt,48,c,7,v)
     p.txt(fmt(v),...pt,24,c)
   })
 }
 p.name('平均包括對角線和零值','Mean includes diagonal and zeros',346,562,22,wine,634)
 p.name('靜態係數','Static factors',957,65,24,wine)
 p.txt('0.95 × 3 + 0.90 × 2 + 0.85',960,199,27,ink,472)
 p.line([767,231],[1152,231],ink,2.8)
 p.txt('9',960,264,26,ink)
 p.fade(ease(q,39,39.43),()=>p.txt(fmt(100*mean,2)+'%',960,359,41,teal))
 p.fade(ease(q,39.31,39.68),()=>p.name('未計到達時間與水量','No arrival times or volumes',960,491,23,wine,498))
 p.roller(q,38.96,39.97,u=>[157+360*u,248],gold)
}
const mark=(n,v)=>[106+103*(n-1),481-9.2*(v-42)]
function audit(p,q){
 p.name('原程式  ·  節水率','Notebook  ·  savings',397,61,25,wine,685)
 p.line(mark(1,42),mark(7,42),ink,2);p.line(mark(1,42),mark(1,82),ink,2)
 for(let i=1;i<=7;i++)p.txt(i,...plus(mark(i,42),0,25),21,quiet)
 for(const v of [50,60,70,80]){
   p.txt(v+'%',...plus(mark(1,v),-36,0),20,quiet,60)
   p.guide(mark(1,v),mark(7,v))
 }
 p.name('池數','Number of basins',402,562,22,ink)
 p.name('三個池','Three basins',1009,62,25,ink)
 const xy=mark(3,63)
 p.glow(xy,teal,8)
 p.fade(1-ease(q,41.72,42.15),()=>{
   p.roller(q,40.09,41,u=>pair([792,193],xy,u),teal,6.5)
   p.pulse(xy,ease(q,41,41.9),teal,21)
 })
 p.name('輸入的參考點','Entered reference',1009,151,22,teal,350)
 p.txt('63%',1009,218,34,teal)
 const t=29*ease(q,41.93,42.85)
 p.fade(ease(q,41.9,42.12),()=>{
   for(let i=0;i<=t;i++){
     const n=samples[i],pt=mark(n,curve(n))
     if(i)p.line(mark(samples[i-1],curve(samples[i-1])),pt,blue,3.2)
     p.dot(pt,4.8,blue)
   }
   p.name('取樣 30 點','30 samples',1009,303,22,blue,348)
   p.txt('100 (1 − 1/(n+1)) (0.95 − 0.05 ln n)',1009,359,22,blue,435)
 })
 p.fade(ease(q,42.78,43.17),()=>{
   p.guide(mark(3,42),mark(3,curve(3)))
   p.arc(mark(3,curve(3)),9,gold,3.4)
   p.txt('n = 3   →   '+fmt(curve(3),2)+'%',1009,403,27,blue)
 })
 p.fade(ease(q,43.19,43.58),()=>{
   p.name('新等面積循環算例','New equal-area cycle',1009,482,22,wine,348)
   p.txt('60%',1009,550,31,wine)
   p.glow(mark(3,60),wine,6.5)
   p.roller(q,43.11,43.99,u=>pair(mark(3,curve(3)),mark(3,60),u),wine)
 })
}
function proxy(p,q){
 p.name('經濟圖  ·  預設區間','Economic plot  ·  preset band',348,63,24,ink,564)
 const y=v=>490-14*(v-45)
 const u=ease(q,44.05,44.89)
 p.path([[176,y(65)],[176+402*u,y(65)],[176+402*u,y(60)],[176,y(60)]],teal+'39',1,true)
 p.line([176,y(45)],[176,y(70)],ink)
 for(let i=45;i<=70;i+=5){
   p.guide([176,y(i)],[578,y(i)])
   p.txt(i+'%',124,y(i),24,i===60||i===65?teal:quiet)
 }
 p.name('預先指定為最佳','Marked optimal in advance',355,552,21,teal,546)
 p.name('圖中的成本代理量','Plot cost proxy',957,62,24,wine)
 p.txt('n × h × A',957,158,34,wine)
 const a=[856,411],b=[1051,411],c=[1134,337],d=[939,337]
 const h=124*ease(q,44.91,45.79)
 p.path([a,b,c,d],teal+'2A',1,true)
 p.path([a,b,c,d,a],teal,3)
 for(const v of [a,b,c,d])p.line(v,plus(v,0,-h),wine,3)
 const lifted=[a,b,c,d,a].map(v=>plus(v,0,-h))
 p.path(lifted,blue+'1C',1,true);p.path(lifted,blue,3)
 p.txt('m²',950,445,24,teal)
 p.txt('m',816,407-h/2,24,wine)
 p.fade(ease(q,45.35,45.88),()=>p.txt('1 × m × m² = m³',959,525,30,ink))
}
function vector(p,q){
 p.name('原輸出  ·  4 個池','Saved output  ·  4 basins',625,59,24,wine,640)
 const slot=(i,k)=>[236+i*172,173+148*k]
 p.name('高度','Heights',109,173,21,blue,137)
 p.name('面積','Areas',109,321,21,teal,137)
 for(let k=0;k<2;k++)for(const [i,v] of (k?areas:heights).entries()){
   const d=46+(i+4*k)*.105
   const pt=slot(i,k),c=k?i?teal:wine:blue
   p.fade(ease(q,d-.13,d+.09),()=>{
     p.txt(fmt(v,2),...pt,27,c,151)
     p.line(plus(pt,-52,26),plus(pt,52,26),c,3.4)
   })
 }
 const a=slot(4,0),b=slot(0,1)
 p.fade(ease(q,47.03,47.22),()=>{
   p.txt('9.60',...a,27,wine)
   p.name('高度欄 5','Height slot 5',1118,173,21,wine,202)
   p.path([plus(a,0,27),plus(a,0,65),plus(b,0,-83),plus(b,0,-32)],wine,2.8,false,[4,7])
   p.roller(q,47.15,47.91,u=>[mix(a[0],b[0],u),238],wine,6)
   p.bracket([189,391],[1145,391],wine,3,7)
   p.name('4 個高度，6 個面積','4 heights, 6 area entries',650,469,24,wine,654)
   p.txt('9.60 < 50',646,550,24,ink)
 })
}
function budget(p,q){
 const x=620+383*(2*ease(q,48,49.1)-1)
 p.name('原程式  ·  預算限制','Archived budget constraint',635,62,26,wine,663)
 p.txt('B − C ≤ 0     ⇔     C ≥ B',634,160,34,ink)
 p.line([145,287],[1120,287],ink,3)
 p.line([620,287],[1120,287],wine,12)
 p.line([620,238],[620,315],ink,3.6)
 p.glow([x,287],gold,8)
 p.txt('C',x,215,26,gold,45)
 p.name('預算 B','Budget B',620,368,23,ink)
 p.name('未通過','Rejected',288,366,23,quiet)
 p.name('通過此項','Accepted',955,366,23,wine)
 p.fade(ease(q,49,49.45),()=>{
   p.name('先核對每一步的水量','Check each water balance first',634,478,24,teal,753)
   p.txt('ΔV = Vᵢₙ − Vₒᵤₜ',637,554,27,ink)
   p.roller(q,49,49.95,u=>pair([1003,287],[761,287],u),teal)
 })
}

function cold(p,q){
 const k=track(q,[[50,0],[50.91,0],[51.83,1],[52.09,1],[52.76,2],[53.77,3],[54.94,4]])
 const s=atStep(k,1,1,1)
 locks(p,q,s,{marks:true})
 p.name('從零起步  ·  理想算例','Zero start  ·  ideal example',1031,61,24,wine,398)
 ledger(p,s)
 if(q<54.94)captionPhase(p,s)
 else {
   p.txt('450 − 300 = 150 m³',402,539,30,wine)
   p.bracket([746,Y(1.5)],[746,Y(0)],gold,3.4)
   p.roller(q,54.96,55.89,u=>[746,Y(1.5*u)],gold)
 }
 p.roller(q,50,50.94,u=>[488+222*u,Y(0)],teal)
 p.roller(q,51.74,52.17,u=>[111+599*u,Y(3)],gold)
}
function validation(p,q){
 const xy=i=>[95+117*i,455-131*(2-2/(4**i))]
 p.name('每輪結束的側池水位','Basin level after each cycle',391,61,24,ink,624)
 p.line([95,455],[725,455],ink)
 p.line([95,455],[95,155],ink)
 p.line([95,193],[726,193],teal,2.3,[6,6])
 p.txt('2 m',62,193,21,teal,46)
 p.txt('0',62,455,21,ink)
 const x=5*ease(q,55.93,56.99)
 for(let i=0;i<=5;i++){
   p.txt(i,xy(i)[0],482,21,quiet)
   if(i<=x){
     if(i>0)p.line(xy(i-1),xy(i),wine,3.3)
     p.glow(xy(i),wine,5)
     if(i>0&&i<=3)p.txt(fmt(2-2/(4**i),i===3?5:i+1),xy(i)[0]+(i===1?39:0),xy(i)[1]+36,21,wine,105)
   }
 }
 if(x<5)p.roller(q,55.93,56.99,u=>{
   const i=min(4,floor(5*u))
   return pair(xy(i),xy(i+1),5*u-i)
 },gold)
 p.name('已完成輪數','Completed cycles',400,557,22,quiet)
 p.fade(1-ease(q,56.87,57.04),()=>{
   p.name('每輪的水位差','Gap after each cycle',1002,63,23,wine)
   p.txt('2 − bₖ',1002,208,30,ink)
   p.line([915,245],[1089,245],ink,2.5)
   p.txt('4',1002,276,29,ink)
   p.txt('=  2 − bₖ₊₁',1002,363,29,wine)
   p.roller(q,56,56.92,u=>[915+174*u,245],gold)
 })
 at(p,q,57.04,58.1,()=>{
   p.name('先前 10 秒流量積分','Earlier 10 s flow integral',1009,64,23,wine,412)
   for(const [i,m] of [1,2,10,100].entries()){
     p.fade(ease(q,57.06+.115*i,57.34+.115*i),()=>{
       const y=157+i*79
       p.txt('Δt = '+(10/m)+' s',890,y,22,quiet,154)
       p.txt(fixed(integrate(m),2),1130,y,23,blue,180)
     })
   }
   p.name('解析值 150 立方米','Exact volume  150 m³',1011,523,22,teal,385)
 },.14)
 p.fade(ease(q,58.1,58.32),()=>{
   p.name('實地核對','Field checks',1019,62,24,ink)
   for(const [i,[z,e,col]] of [['閥門流量','Valve flows',blue],['操作紀錄','Operations',teal],['故障情境','Failure scenarios',wine]].entries()){
     const y=180+i*138
     p.fade(ease(q,58.04+.18*i,58.41+.18*i),()=>{
       p.arc([866,y],37,col,4,ease(q,58.04+.18*i,58.56+.18*i))
       if(i===0)p.trace(u=>[840+52*u,y+9*sin(2*u*PI)],1,col,3)
       if(i===1)for(const k of [-1,0,1])p.line([850,y+11*k],[882,y+11*k],col,3)
       if(i===2)p.cross([866,y],14,col)
       p.name(z,e,1070,y,22,col,287)
     })
   }
 })
}
function home(p,q,r=0){
 const k=track(r,[[0,0],[.49,1],[.96,2],[1.88,3],[2.91,4]])
 const s=atStep(k)
 locks(p,q,s,{marks:true})
 p.name('等面積循環算例','Equal-area cycle',1031,61,24,wine,406)
 ledger(p,s)
 p.fade(1-ease(r,0,.16),()=>{
   p.name('起點  ·  側池 2 米','Start  ·  basin at 2 m',407,553,24,teal,653)
   p.roller(q,59.14,59.94,u=>[488+222*u,Y(2)],gold)
 })
 p.fade(span(r,.18,.35,2.77,2.97),()=>captionPhase(p,s))
 p.fade(ease(r,2.98,3.41),()=>{
   p.txt('600 − 400 = 200 m³',402,502,29,wine)
   p.txt('200 / 600 = 1/3',402,556,32,teal)
   p.roller(r,3.08,3.91,u=>pair([895,392],[560,556],u),teal,6)
   p.pulse([918,392],ease(r,3.06,3.97),teal,6)
 })
}
function experiment(p,b){
 const s=state(b)
 locks(p,3+b.progress/100,s,{marks:true})
 p.name(b.count===0?'無池基準':b.empty?'零起點  ·  算例':'循環起點  ·  算例',b.count===0?'No-basin baseline':b.empty?'Zero start  ·  example':'Periodic start  ·  example',1031,61,22,wine,399)
 ledger(p,s,1)
 captionPhase(p,s,563,1)
}
export const lab={
 chapter:2,title:['側池存了多少，回來多少？','How much comes back from storage?'],
 intro:['理想閘室面積 100 平方米，升程 6 米。金線標出原水位，零點代表下游水位。排水時由池 1 起逐池接通，回注時倒序。進度條為各步等長的示意，並非實際計時。選零個池可看基準，此時面積和起點選項不適用。','The ideal chamber covers 100 m² with a 6 m lift. Gold marks starting levels. Zero marks the downstream level. Store from basin 1 onward and return in reverse. Equal slider intervals show operations, not elapsed time. At zero basins the area and starting level have no effect.'],
 controls:[
 {key:'count',label:['側池數量','Basin count'],min:0,max:3,step:1,value:1},
 {key:'ratio',label:['每個側池的面積','Area per basin'],options:[[.5,'50 平方米','50 m²'],[1,'100 平方米','100 m²'],[2,'200 平方米','200 m²']],value:1},
 {key:'empty',label:['側池起始水位','Initial basin levels'],options:[[0,'循環狀態','Repeating'],[1,'零水位','Zero']],value:0},
 {key:'progress',label:['操作進度 (%)','Cycle progress (%)'],min:0,max:100,step:2,value:100}
 ],
 readout(params){
   const s=state({...defaults,...params}),a=fixed(s.sent,1),b=fixed(s.returned,1),v=fixed(s.storage,1)
   const first='存入 '+a+'，回送 '+b+'。',second='Stored '+a+' and returned '+b+'. '
   if(!s.complete)return [first+'目前室、池合計水量變化 '+v+'。',''+second+'Current change in total stored volume '+v+'.']
   const ratio=fmt(s.avoided/6,1)+'%'
   if(abs(s.storage)>1e-8)return [first+'池內淨增加 '+v+'。本輪取水比基準少 '+ratio+'，尚未復位。',second+'Storage rose by '+v+'. This cycle used '+ratio+' less upstream water. Levels have changed.']
   return [first+'水位已復位，取水比基準少 '+ratio+'。',second+'Levels reset. Upstream draw fell by '+ratio+' against the baseline.']
 }
}
const joins=[[20,[435,Y(4)],[437,Y(3)]],[25,[691,Y(1.5)],[709,Y(1.2)]],[26,[599,420],[390,497]],[30,[1007,474],[222,356]],[33.94,[599,183],[222,183]],[38,[679,487],[247,381]],[40,[608,247],mark(3,63)],[44,mark(3,60),[176,280]],[46,[856,213],[236,232]],[48,[325,251],[712,287]],[50,[761,287],[599,399]],[56,[599,Y(1.5)],[212,258]],[59,[680,193],[599,Y(2)]]]
function body(p,q){
 if(q>59.96)q=59.96+.04*ease(q,59.96,59.998)
 // One chamber persists through the replay of the first exchange.
 p.fade(1-ease(q,9.86,10),()=>first(p,q))
 at(p,q,10,20,()=>head(p,q),.18)
 at(p,q,20,25,()=>double(p,q),.17)
 at(p,q,25,26,()=>double(p,q),.12)
 at(p,q,26,30,()=>economy(p,q),.16)
 at(p,q,30,38,()=>pairlock(p,q),.16)
 at(p,q,38,40,()=>factors(p,q),.14)
 at(p,q,40,44,()=>audit(p,q),.16)
 at(p,q,44,46,()=>proxy(p,q),.16)
 at(p,q,46,48,()=>vector(p,q),.16)
 at(p,q,48,50,()=>budget(p,q),.16)
 at(p,q,50,56,()=>cold(p,q),.16)
 at(p,q,56,59,()=>validation(p,q),.16)
 p.fade(ease(q,59,59.16),()=>home(p,q))
 p.fade(span(q,9.86,10,10,10.18),()=>locks(p,10,atStep(0),{marks:true}))
 for(const [t,from,to] of joins)if(abs(q-t)<.39){
   const f=ease(q,t-.375,t+.375),v=plus(pair(from,to,f),0,-37*sin(f*PI))
   p.fade(span(q,t-.38,t-.21,t+.21,t+.38),()=>{
     for(let i=1;i<7;i++){
       const u=max(0,f-i*.025),a=plus(pair(from,to,u),0,-37*sin(PI*u))
       p.dot(a,7-i*.85,teal+'91')
     }
     p.glow(v,teal,7)
     for(const j of [1,2])p.trace(u=>plus(v,11*j*cos(2*PI*u),6*j*sin(2*PI*u)+12),1,j===1?gold:teal,2)
   })
 }
}
export function draw(g,s){
 const p=tools(g,s.lang)
 if(s.params)return experiment(p,{...defaults,...s.params})
 body(p,10*s.chapter+s.cue+s.u)
}
export function answer(g,lang,r){
 const p=tools(g,lang)
 if(r<=0)return body(p,60)
 home(p,60+r,r)
}
