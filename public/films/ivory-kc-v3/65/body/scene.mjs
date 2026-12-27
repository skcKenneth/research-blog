// EP65 • one identity follows the note across layers and into a state graph.
import {counts,sweep,peakPairs,pairedCurves,meanField,clamp,letters,defaults,links,enabled,blueRoute,shortcut,schedule,solve,local,logistic} from './data.mjs'
export const nativePalette=true
const {sin,cos,PI,min,max,abs,floor}=Math,tau=2*PI
const wine='#7A1E3A',blue='#155C8A',teal='#086C70',gold='#875607',ink='#231F23',quiet='#625055',paper='#FBF6E9',grid='#BBAFA1',plum='#514287'
const mix=(a,b,u)=>a+(b-a)*u,pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const plus=([x,y],dx,dy)=>[x+dx,y+dy],polar=(p,r,a)=>plus(p,r*cos(a),r*sin(a))
const ease=(q,a,b)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
const span=(q,a,b,c,d)=>ease(q,a,b)*(1-ease(q,c,d))
const fmt=(x,n=2)=>x.toFixed(n).replace('-','−')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))

export const landing=[124,315]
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


const colors=[blue,teal,plum]
const lettersAt=[0,1,2,3,4,5,3.45,6]
const map=(i,k)=>[90+110*lettersAt[i],163+156*k-(i===6?61:0)]
const unroll=(i,k,q)=>pair([124+172*lettersAt[i],315-(i===6?95:0)],map(i,k),ease(q,1.98,3.88))
const pct=(v,n=1)=>fmt(v*100,n)+'%'
const a=local()
function at(p,q,start,end,f,d=.22){p.fade(span(q,start,start+d,end-d,end),f)}
function words(p,q,start,end,z,e,x=425,y=66,col=ink,w=715,n=26){
 at(p,q,start,end,()=>p.name(z,e,x,y,n,col,w))
}
function dot(p,v,i,col=ink,r=17,active=false){
 p.dot(v,r+2.6,col);p.dot(v,r,active?col:paper)
 p.txt(letters[i],v[0],v[1],21,active?paper:col,38)
}
function routes(p,mask=7,loc=map,t=0,results=null,add=[1,1,1]){
 for(let k=0;k<3;k++)if(enabled(mask,k))p.fade(add[k],()=>{
   for(const [i,j] of links[k])p.line(loc(i,k),loc(j,k),colors[k]+'8E',3)
   for(let i=0;i<8;i++){
    if(i===6&&k===0&&!results&&loc===map)continue
    const live=results?.times[i]!=null&&results.times[i]<=t&&results.path.some(([v,w,l])=>w===i&&l===k)
    if(!links[k].some(e=>e.includes(i))){
      const v=loc(i,k)
      if(i===6&&k===0&&loc!==map)dot(p,v,i,quiet,15)
      else if(i===0&&results)dot(p,v,i,wine,16,true)
      else p.dot(v,8,grid)
      continue
    }
    dot(p,loc(i,k),i,i===0?wine:colors[k],16,i===0||live)
   }
 })
}
function bridge(p,loc,i,k,l,col=gold){
 const a=loc(i,k),b=loc(i,l)
 p.line(plus(a,0,20),plus(b,0,-20),col,2.5,[4,6])
}
function packet(p,v,col=wine,r=8){
 const a=plus(v,-r,-r*.74),b=plus(v,r,r*.74)
 p.dot(v,1.68*r,paper)
 p.path([a,[b[0],a[1]],b,[a[0],b[1]],a],col,2.8)
 p.line(a,v,col,2);p.line([b[0],a[1]],v,col,2)
}
function courier(p,loc,steps,t,color,alpha=1){
 p.fade(alpha,()=>{
   for(const {a,b,k,prev,from,start,end} of steps){
    const x=loc(a,k),y=loc(b,k)
    if(prev!==-1&&prev!==k){
      const u=loc(a,prev)
      if(t>=from&&t<start){
        const w=(t-from)/(start-from),v=pair(u,x,w)
        const travel=pair(u,x,.15+.7*w)
        p.line(pair(u,x,.15),travel,color,3,[4,5]);packet(p,travel,color,8)
        p.arc(v,24,gold,3,w)
      }
      if(t>=start)p.line(pair(u,x,.15),pair(u,x,.85),color,2.6,[4,6])
    }
    if(t>=start){
     const u=clamp(t-start),pad=23/Math.hypot(y[0]-x[0],y[1]-x[1]),v=pair(x,y,pad+(1-2*pad)*u)
     p.line(pair(x,y,pad),v,color,5)
     if(t<end)p.fade(Math.min(1,u*7,(1-u)*7),()=>packet(p,v,color,8))
     else p.arc(y,24,color,3)
    }
   }
 })
}
function opening(p,q){
 const loc=(i,k)=>unroll(i,k,q),h=loc(7,0),b=loc(1,0)
 const v=ease(q,.22,1.7)
 p.fade(1-ease(q,1.89,2.19),()=>{
   p.name('八人示例  ·  要轉手幾次？','Eight fictional people  ·  How many handoffs?',640,66,29,ink,1070)
   p.txt('A   →   H',640,536,32,gold)
 })
 const grow=ease(q,2.52,3.2),last=ease(q,3,3.85)
 routes(p,7,loc,0,null,[1,grow,last])
 p.arc(h,27,gold,4)
 p.pulse(loc(0,0),ease(q,0,.95),wine,13)
 p.fade(span(q,.12,.31,1.76,2.28),()=>courier(p,loc,schedule(blueRoute,0),6*v,blue))
 p.pulse(b,ease(q,1.2,2.3),gold,10)
 for(const [i,k] of [[1,0],[6,1]])p.fade(k?last:grow,()=>{
   bridge(p,loc,i,k,k+1)
   p.spark(loc(i,k),loc(i,k+1),ease(q,2.12+k,3.1+k),gold,7)
 })
 p.fade(last,()=>p.arc(loc(7,2),27,gold,4))
 const t=3*ease(q,3.02,4.59)
 p.fade(ease(q,3.01,3.28),()=>courier(p,loc,schedule(shortcut,0),t,gold))
 p.fade(ease(q,3.61,4.07),()=>{
   p.name('相同字母，同一人','Same letter, same person',996,125,25,ink,443)
   for(const [j,i] of [1,6].entries()){
     const end=[945+j*129,342]
     for(const k of [j,j+1])p.spark(loc(i,k),end,ease(q,4.0+.22*j,4.9+.22*j),colors[k],6,-74)
     p.fade(ease(q,4.1,4.72),()=>dot(p,end,i,colors[j+1],22))
   }
   p.txt('A → B → G → H',995,486,28,gold,439)
 })
 words(p,q,3.14,5.54,'八人示例  ·  三層網絡','Eight people  ·  three layers',419,552,wine,716,24)
 const path=t=>pair(loc(1,1),loc(6,1),t)
 p.roller(q,4.95,5.92,path,wine,6)
}
const states=[[106,311],[404,188],[404,417],[747,188],[747,417],[951,299],[1151,299]]
const branch=[[0,1],[0,2],[1,3],[2,4],[3,5],[4,5],[5,6]]
const stateNames=[['未接觸','Unexposed'],['接觸真訊息','Saw factual'],['接觸假訊息','Saw false'],['分享真訊息','Shares factual'],['分享假訊息','Shares false'],['懷疑','Skeptical'],['退出','Left']]
const stateColors=[quiet,teal,wine,teal,wine,plum,quiet]
function stateGraph(p,q){
 p.name('代理的七個狀態  ·  主要轉移','Seven agent states  ·  selected transitions',640,66,27,ink,944)
 for(const [k,[i,j]] of branch.entries()){
   const t=[6.1,5.7,6.8,6.51,7.87,8.1,8.45][k]
   const a=states[i],b=states[j],c=stateColors[j]
   const path=f=>pair(pair(a,b,.14),pair(a,b,.85),f)
   p.fade(ease(q,t,t+.44),()=>p.tip(path(0),path(ease(q,t,t+.52)),c,3,11))
   p.roller(q,t,t+.89,path,c,6)
 }
 for(const i of [3,4]){
   const s=i===3?-1:1,f=t=>pair(states[i],states[6],t)
   const curve=t=>plus(f(t),0,93*s*sin(t*PI))
   p.fade(ease(q,8.29,8.9),()=>p.trace(curve,1,grid,2.5,[5,6]))
   p.roller(q,8.34+.16*(i-3),9.21+.24*(i-3),curve,quiet,5)
 }
 for(const [j,v] of states.entries()){
   p.fade(ease(q,[5.66,6.16,5.77,6.96,6.72,8.04,8.52][j],[6.1,6.69,6.35,7.58,7.22,8.42,8.98][j]),()=>{
    p.dot(v,26,stateColors[j]);p.dot(v,21,paper)
    p.name(...stateNames[j],v[0],v[1]+(j===1||j===3?-60:61),22,stateColors[j],j===0?130:198)
   })
   p.pulse(v,ease(q,9.01+j*.09,9.48+j*.09),stateColors[j],15)
 }
 const v=states[2]
 p.arc(v,18,wine,4,ease(q,6.17,6.87))
 p.fade(ease(q,9.1,9.74),()=>dot(p,states[2],1,wine,15,true))
}
function clocks(p,t,lag,show=1){
 const loc=map
 routes(p,7)
 for(const [i,k] of [[1,0],[6,1]])bridge(p,loc,i,k,k+1)
 courier(p,loc,schedule(blueRoute,0),t,blue)
 courier(p,loc,schedule(shortcut,lag),t,gold)
 p.arc(map(7,0),26,gold,3);p.arc(map(7,2),26,gold,3)
 const comp=3+2*lag
 p.name('每次換層等 '+lag+' 輪',lag===1?'Wait one round per switch':'Wait '+lag+' rounds per switch',1000,123,24,ink,441)
 for(const [i,n,col,name] of [[0,6,blue,['只走藍線','Blue only']],[1,comp,gold,['三次轉手','Three handoffs']]]){
    const y=260+149*i
    p.name(...name,936,y-56,23,col,242)
    const X=x=>830+47*x
    for(let j=0;j<n;j++){
       const waiting=i===1&&((j>=1&&j<1+lag)||(j>=2+lag&&j<2+2*lag))
       const v=[X(j),y],w=[X(j+1)-5,y]
       p.line(v,w,grid,13)
       if(t>j)p.line(v,pair(v,w,clamp(t-j)),waiting?plum:col,13*clamp(7*(t-j)))
       if(waiting)p.line(plus(v,19,-10),plus(v,19,10),paper,3)
    }
    p.txt(String(n),1194,y,29,col,58)
    p.fade(ease(t,n-.25,n),()=>p.arc([1194,y],22,col,2.5))
 }
 p.name('紫格為等待','Purple slots are waits',992,511,21,plum,401)
 p.name('新設示例  ·  第 '+floor(t+1e-9)+' 輪','New example  ·  round '+floor(t+1e-9),417,553,24,ink,684)
}
function race(p,q){
 // Two fresh starts. During the reset all moving/filled routes disappear.
 const lag=q<15.42?0:q<17.23?1:2
 const t=lag===0?track(q,[[10,0],[11,0],[11.99,1],[12.95,2],[13.94,3],[14.94,6]]):
   lag===1?5*ease(q,15.43,16.98):7*ease(q,17.23,18.34)
 const rest=span(q,15.02,15.34,15.5,15.81)+span(q,17.01,17.19,17.26,17.49)
 p.fade(1-rest,()=>clocks(p,t,lag))
 p.fade(rest,()=>{routes(p);p.name('同圖重新出發','Restart on the same graph',431,64,24,wine,543);p.glow(map(0,0),wine,9)})
 p.roller(q,10,11.08,u=>pair(map(0,0),map(1,0),u),gold,6)
 p.pulse(map(1,0),ease(q,11.85,12.68),gold,10)
}
function shared(p,q){
 const f=ease(q,18.38,19.37)
 const loc=(i,k)=>pair(map(i,k),[406,309],f)
 for(const k of [0,1]){
   const target=k?6:0
   const v=pair(map(target,k),k?[661,223]:[136,229],f),b=loc(1,k)
   p.line(v,b,colors[k],3)
   dot(p,v,target,colors[k])
   if(k===0){
     const w=pair(map(2,0),[132,417],f)
     p.line(w,b,blue,3);dot(p,w,2,blue)
   }
   p.fade(k?1-ease(f,.52,.67):1,()=>dot(p,b,1,colors[k]))
 }
 p.roller(q,18.87,19.95,t=>pair([136,229],[406,309],t),wine)
 p.fade(ease(q,18.89,19.39),()=>p.name('共用一個狀態','One shared state',991,291,25,ink,419))
}

const Bpoint=[406,309],neighborhood=[[136,229],[132,417],[661,223]]
function contacts(p,q){
 for(const [j,v] of neighborhood.entries()){
   const col=j===2?teal:blue,active=j!==1
   p.line(v,Bpoint,col,4)
   dot(p,v,[0,2,6][j],active?wine:col,20,active)
   if(active)p.spark(v,Bpoint,ease(q,20.01+j*.26,21.25+j*.26),wine,8)
   p.pulse(v,ease(q,21+.21*j,21.77+.21*j),col,9)
 }
 dot(p,Bpoint,1,ink,22)
 p.name('局部示例  ·  紅色正在分享','Local example  ·  red is sharing',401,68,25,wine,673)
 for(const j of [0,1]){
   const loc=[j?589:213,344+j*39]
   at(p,q,20.7+.36*j,26.07,()=>p.txt(j?'1 / 1':'1 / 2',loc[0],loc[1],26,j?teal:blue,139))
 }
 for(const [j,c] of [blue,teal].entries()){
   const v=[967,235+157*j],k=j?1:.5
   p.line([809,v[1]],[1156,v[1]],grid,16)
   const t=track(q,[[20,0],[21.55+j*.38,k],[23.18,k],[23.94,k*a.congestion],[24.25,k*a.congestion],[25.18,k*a.congestion*a.beta]])
   const w=[809+347*t,v[1]]
   p.line([809,v[1]],w,c,16);p.glow(w,c,6)
   p.fade(span(q,21.55+j*.38,21.73+j*.38,23,23.18)+span(q,23.94,24.06,24.13,24.25)+ease(q,25.18,25.39),()=>p.txt(pct(t,1),988,v[1]-49,26,c,175))
   p.spark(Bpoint,w,ease(q,21.93+j*.46,22.88+j*.46),c,6,j?-21:31)
 }
 words(p,q,20.1,23.06,'每層活躍比例','Active fraction by layer',986,75,ink,453,24)
 words(p,q,23.06,24.54,'擁擠調整','Congestion adjustment',986,75,plum,439,24)
 words(p,q,24.54,26.12,'每層接觸機率','Exposure chance by layer',986,75,ink,431,24)
 at(p,q,21.98,24.02,()=>p.txt('1 / (1 + ⅔) = 0.60',981,524,25,plum,438))
 at(p,q,24.02,26.09,()=>p.txt('β × 0.60 = 0.048',981,524,25,plum,438))
 words(p,q,22.93,26.18,'注意力 1  ·  動量 0','Attention 1  ·  momentum 0',400,546,quiet,615,24)
 p.roller(q,25.12,26.1,x=>pair([809+347*a.a,235],[809+347*a.b,392],x),gold,6)
}
function rectangle(p,x,y,w,h,col){p.path([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],col,1,true)}
function overlap(p,q){
 const r=373,x=174,y=132
 const f=ease(q,25.91,26.88),v=ease(q,26.51,27.33)
 const w=r*a.a,h=r*a.b
 p.name('獨立抽樣  ·  單位正方形','Independent draws  ·  unit square',373,65,25,ink,620)
 p.path([[x,y],[x+r,y],[x+r,y+r],[x,y+r],[x,y]],grid,3)
 rectangle(p,x,y,w,r*f,blue+'97')
 rectangle(p,x,y,r*v,h,teal+'9D')
 p.fade(v,()=>rectangle(p,x,y,w,h,wine))
 p.txt('2.4%',102,325,24,blue,114)
 p.txt('4.8%',366,552,24,teal,138)
 p.roller(q,26.09,27.44,t=>[x+r*t,y+r*(.5+.35*sin(tau*t))],gold,6)
 p.fade(ease(q,26.94,27.57),()=>{
   p.line([x+w,y+h],[808,228],wine+'85',2,[4,6])
   p.arc([x+w*.5,y+h*.5],24,wine,3)
   const s=ease(q,27.06,27.93)
   const u=pair([x,y],[812,174],s)
   const mag=1+13*s
   rectangle(p,u[0],u[1],w*mag,h*mag,wine+'B7')
   p.fade(ease(q,27.93,28.14),()=>{
     p.name('重疊  ·  放大十四倍','Overlap  ·  14× detail',975,75,24,wine,448)
     p.txt(pct(a.overlap,4),1081,271,27,wine,234)
     p.txt('0.024 × 0.048',1081,336,22,quiet,246)
   })
   p.pulse([x+w*.5,y+h*.5],ease(q,27.1,28.05),wine,9)
 })
 at(p,q,28,29.4,()=>{
   p.txt('2.4% + 4.8% − 0.1152%',965,477,24,ink,484)
   p.txt('= '+pct(a.any,4),965,552,30,wine,435)
   p.roller(q,28.05,29.18,t=>pair([991,334],[986,448],t),wine,5)
 })
 p.fade(ease(q,29.18,29.88),()=>{
   for(let j=0;j<28;j++){
     const pt=pair([x+72+(j%7)*37,y+105+floor(j/7)*54],[x+r*.5,y+r*.5],ease(q,29.16,30.05))
     p.dot(pt,7,j%2?blue:teal)
   }
 })
}
function gate(p,q){
 const origin=[147,310],hub=[467,310],ctr=[985,304]
 p.name('B 已接觸  ·  假訊息','B has seen a false item',354,71,26,wine,609)
 p.line(origin,[385,310],grid,4)
 dot(p,origin,1,wine,26,true)
 const arc=ease(q,30.15,31.7)
 p.arc(hub,82,grid,12);p.arc(hub,82,wine,13,.2*arc)
 p.roller(q,30.1,31.17,x=>pair(origin,plus(hub,-83,0),x),gold)
 p.fade(ease(q,31.47,31.8),()=>p.txt(pct(a.review,0),hub[0],hub[1],30,wine,128))
 p.name('進入檢視','Review',hub[0],454,25,wine)
 p.pulse(origin,ease(q,31.2,32.12),gold,13)
 p.fade(span(q,31.75,32.16,33.94,34.18),()=>{
    p.name('全聲譽  ·  效用','Payoff at full reputation',991,75,25,ink,435)
    for(let j=0;j<3;j++){
      const end=[839+j*145,239]
      p.spark(plus(hub,82,0),end,ease(q,31.91+j*.18,32.63+j*.18),j===2?teal:blue,8,-52)
      p.fade(ease(q,32.39+j*.17,32.74+j*.17),()=>{
        p.arc(end,44,j===2?teal:blue,3);p.txt('½',end[0],end[1],31,j===2?teal:blue)
      })
      p.spark(end,ctr,ease(q,33+j*.12,33.68+j*.12),gold,6,42)
    }
    p.fade(ease(q,33,33.68),()=>p.txt('1.5 − 0.1 = 1.4',990,437,29,ink,408))
 })
 p.fade(ease(q,34.16,34.47),()=>{
    const xy=u=>[988+52*u,426-254*logistic(u)]
    const v=xy(a.payoff)
    p.line([774,426],[1199,426],grid,2);p.line([988,161],[988,426],grid,2)
    p.trace(x=>xy(8*x-4),1,teal,4)
    p.roller(q,34.07,34.89,x=>xy(5.4*x-4),teal,6)
    p.fade(ease(q,34.46,34.91),()=>{
     p.guide([v[0],426],v);p.glow(v,gold,7)
     p.txt('1.4',v[0],461,22,quiet)
     p.txt(pct(a.share,1),872,203,27,teal,168)
    })
    p.name('分享  ·  已檢視','Share after review',990,73,25,teal,403)
    p.spark(v,[718,473],ease(q,35.05,35.91),teal,7,20)
    p.fade(ease(q,35.17,35.92),()=>p.txt('0.2 × 0.802… ≈ 16.0%',761,550,26,wine,559))
 })
}
function initial(p,q){
 const m=ease(q,36.04,36.98)
 p.name('同樣五百人，起點不同','Five hundred agents, different starts',640,62,28,ink,1073)
 for(const [j,z,e] of [[0,'代理模型','Individual agents'],[1,'平均場','Mean field']]){
   const x=102+j*624
   p.name(z,e,x+211,145,23,j?plum:blue,443)
   for(let i=0;i<500;i++){
     const source=polar([473,313],68+.041*i,i*2.399)
     const active=i<40
     const pt=pair(source,[x+(i%25)*18,206+floor(i/25)*14],m)
     const c=i<15?teal:i<40?wine:grid
     p.dot(pt,active?5.6:3.8,c)
     if(active&&j===1)p.dot(pt,3.3,paper)
   }
   p.fade(ease(q,37.15,38.45),()=>{
     p.name(j?'40 已接觸，0 分享':'0 已接觸，40 分享',j?'40 exposed · 0 sharing':'0 exposed · 40 sharing',x+218,541,25,j?plum:blue,496)
     p.bracket([x,186],[x+432,186],gold,2,4)
   })
   p.roller(q,38.63+.25*j,39.89+.21*j,t=>[x+432*t,186],gold,5)
 }
}

const red=counts[4],green=counts[3],sum=r=>r.reduce((a,b)=>a+b,0),average=r=>sum(r)/r.length
const chart=(i,n)=>[688+2.53*i,457-1.09*n]
function history(p,q){
 const t=track(q,[[40,0],[41.65,0],[42.56,32],[42.98,36],[43.98,36],[44.9,167],[45.53,199]])
 const i=floor(t)
 const head=red[i],tail=green[i]
 p.name('原程式重跑  ·  每點一人','Code replay  ·  one dot per agent',331,68,25,ink,582)
 // Dots are anonymous occupancy slots. The total always remains 500.
 const X=x=>87+(x%25)*19.1,Y=x=>204+floor(x/25)*14
 for(let k=0;k<500;k++){
   const c=k<head?wine:k<head+tail?teal:grid
   p.dot([X(k),Y(k)],c===grid?3.9:5.6,c)
 }
 p.name('假  '+String(head),'False  '+String(head),205,146,23,wine,205)
 p.name('真  '+String(tail),'Factual  '+String(tail),449,146,23,teal,205)
 p.name('第 '+i+' 輪  ·  活躍分享者','Round '+i+'  ·  active sharers',321,548,24,ink,568)
 p.name('同時分享的人數','Simultaneous sharers',941,69,25,ink,496)
 p.line(chart(0,0),chart(199,0),ink,2);p.line(chart(0,0),chart(0,280),ink,2)
 for(const n of [0,100,200]){
   const v=chart(0,n)
   p.txt(String(n),644,v[1],22,quiet,62)
   if(n)p.line(v,chart(199,n),grid,1.4,[3,7])
 }
 for(const n of [0,50,100,150,199])p.txt(String(n),chart(n,0)[0],490,21,quiet,62)
 const fill=ease(q,43.97,44.88)
 p.fade(fill,()=>{
   for(let j=0;j<=i;j++)p.line(chart(j,0),chart(j,red[j]),wine+'39',2.5)
 })
 for(const [r,c,k] of [[red,wine,32],[green,teal,36]]){
   const end=chart(i,r[i])
   const pts=seq(i+1,j=>chart(j,r[j]))
   p.path(pts,c,4)
   p.glow(end,c,5)
   p.spark([r===red?205:449,177],end,ease(q,r===red?40.05:40.92,r===red?41.39:41.98),c,6,-52)
   if(i>=k){
     const v=chart(k,r[k])
     p.dot(v,6,c)
     const y=r===red?133:312
     p.txt(String(r[k]),r===red?771:811,y,24,c,88)
     p.pulse(v,ease(q,r===red?42.95:43.4,r===red?43.64:44.12),c,8)
   }
 }
 p.fade(ease(q,44,44.75),()=>p.name('累計 '+sum(red.slice(0,i+1))+' 代理輪次','Sum  '+sum(red.slice(0,i+1))+' agent-rounds',946,558,23,wine,501))
 p.roller(q,45.38,46.1,x=>chart(199*x,red[Math.round(x*199)]),wine,5)
}
function ablation(p,q){
 const f=ease(q,46.87,47.94)
 p.name('跨層配對清單  ·  示意','Stored pairs  ·  schematic',309,70,24,ink,549)
 for(let k=0;k<3;k++){
   const y=175+134*k
   p.line([87,y],[535,y],colors[k],2)
   for(let j=0;j<17;j++)p.dot([87+j*28,y],6,colors[k])
 }
 for(let j=0;j<51;j++){
   const k=j%3,h=(k+1)%3,x=87+28*floor(j/3)
   const a=[x,175+k*134],b=[x,175+h*134]
   const route=t=>plus(pair(a,b,t),k===2?11*sin(PI*t):k===0?-8*sin(PI*t):0,0)
   const t=ease(q,46+j*.01,46.49+j*.01)
   p.trace(route,t*(1-f),colors[k]+'AD',2)
   if(f>0&&f<1)p.dot(route(1-f),3,gold)
 }
 p.txt('51 → 0',314,537,31,wine,182)
 const x=j=>681+2.56*j,y=m=>433-1.06*m
 p.name('同種子  ·  假訊息分享者','Same seed  ·  false-item sharers',940,69,24,wine,537)
 const pts=seq(200,i=>[x(i),y(red[i])])
 p.line([681,433],[1191,433],grid,2);p.path(pts,wine,5)
 const u=ease(q,47.89,49.09),i=floor(u*199)
 p.path(pts.slice(0,i+1),teal,3,false,[6,5])
 p.fade(ease(q,47.84,48.19),()=>{
   p.glow(pts[i],teal,6)
   p.txt('Δ = 0',945,534,27,teal)
 })
 p.roller(q,49.03,50.03,t=>pair(pts[32],[482,301],t),gold,6)
}
const barX=j=>[273,948][j],barY=n=>478-n*1.05
const peaks=[0,1].map(j=>average(peakPairs.map(r=>r[j])))
const meanPaths=pairedCurves.map(rows=>seq(150,t=>average(rows.map(row=>row[t]))))
const curvePeaks=meanPaths.map(r=>max(...r))
function paired(p,q){
 const z=span(q,49.99,50.38,52.88,53.02)
 p.fade(z,()=>{
  p.fade(1-ease(q,51.82,51.99),()=>p.name('重跑  ·  五組配對，每次 150 輪','Replay  ·  five pairs of 150-round runs',640,64,26,wine,854))
  p.fade(ease(q,51.99,52.19),()=>p.name('先找各次峰值，再平均','Find the five peaks, then average',640,64,26,wine,834))
  for(const j of [0,1]){
   const x=barX(j)
   p.name(j?'三個速率同時改動':'基準',j?'Three rates changed':'Original settings',x,549,24,j?plum:wine,424)
   p.fade(ease(q,52,52.26),()=>p.line([x,137],[x,478],grid,3))
   for(const n of [100,200,300])p.fade(ease(q,52,52.26),()=>{p.line([x-8,barY(n)],[x+8,barY(n)],quiet,2);p.txt(String(n),x+(j?57:-57),barY(n),21,quiet,54)})
   p.fade(1-ease(q,51.66,52.11),()=>{
     const v=[x,309]
     for(let k=0;k<500;k++){
       const r=[v[0]+(k%25-12)*10,v[1]+(floor(k/25)-9.5)*10]
       p.dot(r,3.8,k<25?wine:k<40?teal:grid)
     }
   })
  }
  for(let j=0;j<3;j++){
    const c=[wine,teal,quiet][j]
    const y=224+j*80
    const n=['β(M) × 0.4','β(F) × 1.2','γ × 1.5'][j]
    p.spark([386,y],[836,y],ease(q,50.02+.16*j,50.9+.16*j),c,6)
    at(p,q,50.8+j*.17,52,()=>p.txt(n,612,y,27,c,288))
  }
  for(const [j,row] of peakPairs.entries()){
    const start=51.99+j*.072
    const from=[barX(0),barY(row[0])],to=[barX(1),barY(row[1])]
    const u=ease(q,start,start+.29)
    p.fade(ease(q,start,start+.18),()=>{
     p.dot(from,6,wine);p.line(from,pair(from,to,u),[blue,teal,plum,gold,quiet][j],3)
     p.fade(u,()=>p.dot(to,6,plum))
     p.spark(from,to,u,gold,5)
    })
  }
  for(const [j,mean] of peaks.entries()){
   const v=[barX(j),barY(mean)],col=j?plum:wine
   p.fade(ease(q,52.46+j*.09,52.66+j*.09),()=>{
    p.line(plus(v,-29,0),plus(v,29,0),col,5)
    p.txt(fmt(mean,1),v[0]+(j?135:-135),v[1],31,col,160)
    for(const row of peakPairs)p.spark([barX(j),barY(row[j])],v,ease(q,52.45+j*.08,52.74+j*.08),col,4)
   })
  }
 })
 // Show the very same five trajectories, then average across runs at each time.
 p.fade(span(q,53.02,53.21,53.96,54.19),()=>{
  p.name('先逐輪平均，再找峰值','Average each round, then find the peaks',640,65,26,ink,950)
  for(const j of [0,1]){
    const color=j?plum:wine,mid=319+j*634
    const xy=(t,n)=>[mid-242+484*t/149,442-.84*n]
    const series=meanPaths[j],peak=curvePeaks[j],round=series.indexOf(peak)
    const v=xy(round,peak)
    p.line(xy(0,0),xy(149,0),grid,2)
    for(const row of pairedCurves[j])p.path(row.map((n,t)=>xy(t,n)),color+'51',2)
    const t=ease(q,53.14,53.71)
    const line=series.map((n,i)=>xy(i,n))
    p.path(line.slice(0,1+floor(t*149)),color,4.5)
    p.glow(line[floor(t*149)],color,5)
    p.name(j?'改動後':'基準',j?'Changed':'Baseline',mid,133,22,color,395)
    for(const k of [0,149])p.txt(String(k),xy(k,0)[0],471,21,quiet,63)
    p.fade(ease(q,53.61,53.79),()=>{
       p.guide(v,xy(round,0));p.glow(v,gold,7)
       p.pulse(v,ease(q,53.62,54.04),gold,9)
       p.name('第 '+round+' 輪  ·  '+fmt(peak,1),'Round '+round+'  ·  '+fmt(peak,1),mid,542,25,color,460)
    })
  }
 })
 p.fade(ease(q,54.19,54.43),()=>{
   p.name('五次試驗  ·  每次 150 輪','Five runs  ·  150 rounds each',640,65,26,ink,973)
   const row=[[257,147],curvePeaks,peaks]
   p.name('基準','Baseline',595,141,22,wine,217)
   p.name('改動後','Changed',1004,141,22,plum,228)
   const labels=[['原文  ·  平均曲線峰值','Article · peak of mean curve'],['重跑  ·  平均曲線峰值','Replay · peak of mean curve'],['重跑  ·  各次峰值的平均','Replay · mean of run peaks']]
   for(let j=0;j<3;j++){
     const h=223+j*108,on=[54.21,54.42,54.99][j]
     p.fade(ease(q,on,on+.17),()=>{
       p.name(...labels[j],230,h,23,j===2?quiet:ink,365)
       for(let k=0;k<2;k++){
         const x=463+413*k,len=row[j][k]*.79,c=k?plum:wine
         p.line([x,h],[x+len,h],j===2?c+'93':c,11)
         p.txt(String(row[j][k]),x+len+64,h,26,c,105)
         if(j===2)p.pulse([x+len,h],ease(q,55.09+.13*k,55.57+.11*k),c,6)
       }
     })
   }
   p.fade(ease(q,55.34,55.62),()=>p.name('與原文的差異仍未解','The gap with the article remains unresolved',640,548,23,wine,940))
 })
 // Peak markers carry the question between the two summaries.
 for(const j of [0,1]){
   const x=77+634*j+484*meanPaths[j].indexOf(curvePeaks[j])/149
   const carry=span(q,52.91,53.02,53.02,53.2)+span(q,53.97,54.19,54.19,54.32)
   p.fade(carry,()=>{
     const curve=meanPaths[j].map((n,t)=>[77+634*j+484*t/149,442-.84*n])
     p.path(curve,j?plum:wine,3.5)
     p.glow([x,442-.84*curvePeaks[j]],gold,6)
   })
   p.spark([barX(j),barY(peaks[j])],[x,442-.84*curvePeaks[j]],ease(q,52.83,53.29),gold,6,20)
   p.spark([x,442-.84*curvePeaks[j]],[463+413*j+curvePeaks[j]*.79,331],ease(q,53.94,54.55),gold,6,-37)
 }
}
function sensitivity(p,q){
 const xy=([v,n])=>[167+(v-.1)*2200,459-(n-200)*1.67]
 p.name('存檔  ·  每個設定一次，100 輪','Saved sweep  ·  one 100-round run per setting',640,64,26,ink,1037)
 p.line([164,135],[164,459],ink);p.line([164,459],[1087,459],ink)
 for(const n of [200,250,300,350]){
   const y=xy([0,n])[1]
   p.line([165,y],[1088,y],grid,1.3,[5,8]);p.txt(String(n),114,y,22,quiet,119)
 }
 for(let j=0;j<=4;j++)p.txt(fmt(.1*(1+j),1),167+220*j,497,22,ink,136)
 p.txt('β(M)',641,555,27,wine)
 p.name('分享峰值','Peak count',1151,302,21,wine,151)
 for(const [i,row] of sweep.entries()){
   const a=xy(row),u=ease(q,56.04+i*.081,56.47+i*.081)
   p.line([a[0],459],pair([a[0],459],a,u),wine+'53',2.8)
   p.glow(pair([a[0],459],a,u),wine,6)
   p.fade(ease(q,56.61+i*.08,56.95+i*.08),()=>p.txt(String(row[1]),a[0],a[1]-33,21,wine,85))
   if([3,4,5].includes(i))p.pulse(a,ease(q,57.04+.19*(i-3),57.69+.19*(i-3)),teal,6)
 }
}
function finale(p,q){
 const v=[638,303]
 p.fade(ease(q,57.95,58.55),()=>{
  routes(p,7)
  p.roller(q,58.08,59.12,t=>pair(map(1,1),map(6,1),t),teal,7)
  p.pulse(map(6,1),ease(q,58.8,59.59),wine,11)
  p.roller(q,59.07,59.97,t=>pair(map(6,2),map(7,2),t),gold,7)
  p.arc(map(7,2),27,gold,3)
  p.name('合成網絡','Synthetic network',412,553,24,quiet)
  p.name('誰錯失了有用訊息？','Who misses useful messages?',1001,194,24,teal,438)
  p.fade(ease(q,58.67,59.34),()=>p.name('誤判後如何申訴？','How can errors be appealed?',1001,381,24,wine,438))
 })
}

function experiment(p,b){
 const r=solve(b)
 routes(p,b.mask,map,b.round,r)
 courier(p,map,r.steps,b.round,gold)
 for(let j=0;j<3;j++){
   if(enabled(b.mask,j)){
     const v=map(b.focus,j)
     p.arc(v,26,gold,3)
     if(!links[j].some(e=>e.includes(b.focus)))dot(p,v,b.focus,quiet,15)
   }else p.name('這一層已關閉','Layer off',417,163+j*156,22,quiet)
 }
 p.name('第 '+b.round+' 輪  ·  已到達 '+r.ready+' / 8','Round '+b.round+'  ·  reached '+r.ready+' / 8',395,551,24,wine,677)
 p.name('最早抵達輪次','Earliest round of arrival',1007,69,23,ink,424)
 for(const [j,t] of r.times.entries()){
   const y=146+47*j,inked=t!==null&&t<=b.round
   const col=j===b.focus?gold:inked?teal:quiet
   p.txt(letters[j],839,y,23,col,55)
   if(t!==null){
     p.line([899,y],[899+30*t,y],inked?teal:grid,6,inked?[]:[5,7])
     p.dot([899+30*t,y],6,col)
   }
   p.txt(t===null?'∞':String(t),1171,y,23,col,66)
 }
 p.name('∞  無路可達','∞  unreachable',1007,552,21,quiet,379)
}
export const lab={
 chapter:1,title:['有捷徑就一定更快嗎？','Is a shortcut always faster?'],
 intro:['八人合成圖從 A 出發。每次轉手用一輪，同一人換層需額外等待。金色標記所選目的地和已走過的最快路徑。右方實線表示已到達，灰色虛線預告最早抵達輪次。這裏假設每次都傳遞，沒有模擬分享意願。','Start at A on an eight-person synthetic graph. Each handoff takes one round. Switching layers adds a wait. Gold marks the target and the part of a fastest route already traveled. On the right, solid bars show arrivals and dashed bars show future times. Every message is passed on in this example.'],
 controls:[
 {key:'mask',label:['開啟的層','Layers in use'],options:[[7,'全部','All'],[1,'藍','Blue'],[2,'綠','Green'],[4,'紫','Purple'],[3,'藍和綠','Blue and green'],[5,'藍和紫','Blue and purple'],[6,'綠和紫','Green and purple']],value:7},
 {key:'lag',label:['每次換層等待輪數','Wait per transfer'],min:0,max:2,step:1,value:0},
 {key:'focus',label:['目的地','Destination'],options:[1,3,6,7].map(j=>[j,letters[j],letters[j]]),value:7},
 {key:'round',label:['觀察輪次','Observe round'],min:0,max:7,step:1,value:3}
 ],
 readout(params){
   const b={...defaults,...params},r=solve(b),letter=letters[b.focus]
   const v=r.arrival,how=r.steps.length
   const path='A'+r.path.map(e=>' → '+letters[e[1]]).join('')
   if(v===null)return ['在已開啟的層，A 無法到達 '+letter+'。','With these layers A cannot reach '+letter+'.']
   return [path+'。轉手 '+how+' 次，等候 '+(v-how)+' 輪，第 '+v+' 輪'+(v>b.round?'才會抵達。':'已抵達。'),path+'. '+how+' handoff'+(how===1?'':'s')+' plus '+(v-how)+' waiting rounds. '+(v>b.round?'Will arrive':'Arrived')+' in round '+v+'.']
 }
}
function body(p,q){
 if(q>59.96)q=59.96+.04*ease(q,59.96,59.998)
 p.fade(1-ease(q,5.45,5.86),()=>opening(p,q))
 at(p,q,5.86,10.02,()=>stateGraph(p,q),.34)
 at(p,q,10.02,18.45,()=>race(p,q),.29)
 at(p,q,18.45,20.04,()=>shared(p,q),.26)
 at(p,q,20.04,26.1,()=>contacts(p,q),.25)
 at(p,q,26.1,30.05,()=>overlap(p,q),.26)
 at(p,q,30.05,36.06,()=>gate(p,q),.3)
 at(p,q,36.06,40.05,()=>initial(p,q),.31)
 at(p,q,40.05,46.1,()=>history(p,q),.28)
 at(p,q,46.1,50,()=>ablation(p,q),.3)
 p.fade(1-ease(q,55.75,56.04),()=>{if(q>=49.72)paired(p,q)})
 at(p,q,56.04,58.12,()=>sensitivity(p,q),.27)
 p.fade(ease(q,58.12,58.42),()=>finale(p,q))
 for(const [t,start,end] of [[5.78,map(1,1),states[2]],[10.02,states[2],map(0,0)],[18.45,map(1,0),[406,309]],[20.04,[406,309],Bpoint],[26.1,[809,235],[174,132]],[30.05,[363,317],[147,310]],[36.06,[467,310],[638,309]],[40.05,[683,277],[290,277]],[46.1,chart(32,257),[764,161]],[50.09,[479,303],[273,287]],[56.04,[886,537],[167,409]],[58.12,[1047,167],map(1,1)]]){
   if(abs(q-t)<.45){
     const u=ease(q,t-.39,t+.39),v=plus(pair(start,end,u),0,-40*sin(PI*u))
     p.fade(span(q,t-.39,t-.19,t+.19,t+.39),()=>{
       p.arc(v,25+14*sin(PI*u),gold,2.5);packet(p,v,gold,13)
       for(let j=0;j<5;j++)p.dot(polar(v,36+.8*j,j*tau/5+6*u),3,j%2?teal:wine)
     })
   }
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
 p.fade(1-ease(r,.03,.35),()=>body(p,60))
 const rest=span(r,.92,1.06,1.13,1.29)
 p.fade(ease(r,.34,.57)*(1-rest),()=>{
   const lag=r<=1.09?0:2,t=lag===0?3*ease(r,.24,.94):7*ease(r,1.12,2.46)
   clocks(p,t,lag)
   p.pulse(map(7,0),ease(r,2.23,3.07),blue,12)
   p.pulse(map(7,2),ease(r,2.47,3.39),gold,12)
   p.roller(r,3.03,3.91,t=>pair(map(0,0),map(1,0),t),gold,6)
 })
 p.fade(rest,()=>{routes(p);p.name('重新出發','Restart',426,64,25,wine)})
 p.roller(r,.04,.63,t=>pair(map(7,2),map(0,0),t),wine,7)
}
