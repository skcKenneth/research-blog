import {bench,witness,facts,profiles} from './data.mjs'
export const nativePalette=true
const {cos,sin,PI,hypot,exp,log,log10,min,max,abs,floor,round,sqrt,tanh}=Math
const tau=2*PI,step=tau/24
const ink='#231F23',muted='#625659',paper='#FBF6E9',jade='#086C70',red='#A12B4B',wine='#7A1E3A',
      gold='#875607',blue='#135E82',guide='#A69B91',wash='#E5DCCD'
const cs=[jade,red],orders=[1,2,4,8,16]
const clip=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u,blend=(p,r,u)=>p.map((a,i)=>mix(a,r[i],u))
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function go(t,a,b){let u=clip((t-a)/(b-a));return u*u*(3-2*u)}
const win=(t,a,b,r=.27)=>go(t,a,a+r)*(1-go(t,b-r,b))
const fmt=(v,n=3)=>v.toFixed(n).replace('-','−')
const starts=[0,9,18,26,35,43,55,62,69]
const add=([x,y],[a,b])=>[x+a,y+b],scale=([x,y],a)=>[a*x,a*y]
const mul=([x,y],[a,b])=>[x*a-y*b,x*b+y*a]
const div=([x,y],[a,b])=>[(x*a+y*b)/(a*a+b*b),(y*a-x*b)/(a*a+b*b)]
const rot=t=>[cos(t),sin(t)],cexp=([x,y],t)=>scale(rot(t*y),exp(t*x))
const h0=.001*12/sqrt(48),w0=.001*30/sqrt(48),phase=[cos(step)-1,sin(step)]
export const slope=h=>30/12*(1-tanh((h-25)/12)**2)/(1+tanh(25/12))
export const alphaCritical=h=>slope(h)*(1+cos(step))
export function roots(h=15,ratio=.9){
 const a=ratio*alphaCritical(h)
 const [x,y]=add([a*a,0],scale(phase,4*a*slope(h)))
 const s=sqrt((hypot(x,y)+x)/2),v=y/(2*s)
 return [[(-a+s)/2,v/2],[(-a-s)/2,-v/2]]
}
const poles=roots(),alpha=alphaCritical(15)*.9
export function pair(t,side=0){
 const [p,r]=poles,H=[h0,0],W=[side?-w0:w0,0]
 const a=div(add(mul(phase,W),scale(r,-h0)),add(p,scale(r,-1)))
 const P=mul(a,cexp(p,t)),R=mul(add(H,scale(a,-1)),cexp(r,t))
 return {H:add(P,R),W:div(add(mul(p,P),mul(r,R)),phase)}
}
export function next(a,b,dt=.5){
 const [p,r]=poles
 return add(mul(add(cexp(p,dt),cexp(r,dt)),b),scale(a,-exp(-alpha*dt)))
}
const recorded=[0,1].map(j=>seq(301,i=>pair(i/10,j)))
const value=(H,x)=>2*(H[0]*cos(step*x)-H[1]*sin(step*x))
export const mode=H=>seq(24,j=>value(H,j))
export function judge(rate){return rate>1e-6?1:rate< -1e-6?-1:0}
const rates=['0%','1%','5%'],family=[['混合反應率','Mixed rates'],['相同反應率','Equal rates']]
const rows=bench.map((noises,g)=>noises.map((methods,n)=>methods.map(([err,mask],l)=>{
 const wrong=Array.from(mask,v=>+v%3)
 const flip=wrong.filter(x=>x===1).length,edge=wrong.filter(x=>x===2).length
 return {g,n,l,order:orders[l]??1,err,wrong,flip,edge,count:mask.length,bad:flip+edge,all:(g?27:270)*(n?5:1)}
})))
export function record({g,n,l}){
 if(!rows[g]?.[n]?.[l]||l===5)throw RangeError('Choose an observed model')
 return rows[g][n][l]
}
export const lab={
 chapter:5,title:['抽走舊照片','Remove a frame'],
 intro:['先用混合反應率、無雜訊。改用 8、4、2 筆。再試 5% 雜訊，比較 1 與 16 筆。每點是一個非臨界判定。叉號表示判反，空心表示擬合臨界。誤差中位數另計入真實臨界案例。','Start with mixed rates and no noise. Shorten the history from 8 to 4 to 2 observations. Try 5% noise and compare 1 with 16. Each dot is a non-marginal sign check. Crosses mean opposite signs and open circles mean marginal fits. Error medians also include truly marginal cases.'],
 controls:[
   {key:'l',label:['保存觀測數','Observations kept'],value:3,options:orders.map((m,i)=>[i,m+' 筆 · '+(m-1)*.5+' 秒',m+' · '+(m-1)*.5+' s'])},
   {key:'n',label:['量測雜訊','Observation noise'],value:0,options:rates.map((r,i)=>[i,r,r])},
   {key:'g',label:['駕駛員','Drivers'],value:0,options:family.map((v,i)=>[i,...v])}
 ],
 readout(p){
   const {order:m,err,bad,count,flip,edge,all}=record(p)
   const e=err<1e-6?err.toExponential(3):fmt(err,5),sec=(m-1)*.5
   return ['包括當前共 '+m+' 筆，跨度 '+sec+' 秒。判定不一致 '+bad+'/'+count+'，其中判反 '+flip+'，擬合臨界 '+edge+'。共 '+all+' 項設定的 120 秒正規化誤差中位數為 '+e+'。增廣狀態 '+m*4+' 維。',
    m+' observations including now span '+sec+' s. '+bad+'/'+count+' mismatches. '+flip+' opposite, '+edge+' marginal. Median normalized error over 120 s for all '+all+' fits is '+e+'. Augmented dimension '+m*4+'.']
 }
}
// Arc length and subtended angle vary continuously. The same material
// coordinate carries a car, its wave sample, and a position on the ruler.
const pose=[
 [0,640,357,1212,tau],[.64,640,362,1290,tau],[1.9,640,1135,5030,tau],[4.63,640,1035,4470,tau],
 [5.77,662,343,1156,tau],[6.94,886,344,1244,tau],[7.91,901,337,1150,tau],
 [9.06,640,372,1072,0],[10.61,644,371,1070,0],[12.07,242,332,840,tau],
 [14.83,292,330,981,tau],[17.3,230,327,846,tau],[20.1,274,326,916,tau],
 [23,261,336,924,tau],[25.39,252,335,922,tau],[26.9,401,338,1131,tau],
 [28.9,402,343,1185,tau],[30,284,330,1030,tau],[31,297,333,983,tau],
 [32.15,687,347,1200,tau],[33.16,658,333,1125,tau],[34.92,640,342,1190,tau],
 [35.82,620,337,1170,tau],[37.81,436,338,1150,tau],[39.05,356,352,1040,tau],
 [40.99,322,351,1030,tau],[41.83,639,348,1077,0],[42.9,640,347,1032,0],
 [44.1,650,372,1082,.7],[45.44,642,376,1022,0],[46.78,638,324,1048,0],
 [48.35,616,313,1005,0],[49.81,642,314,1040,0],[51,636,364,1074,.68],
 [54.6,640,353,1080,.55],[55.7,636,357,1077,.05],[57.52,640,335,1052,.36],
 [59,635,352,1060,.62],[60.85,640,374,1038,.19],[61.84,640,353,1094,1.05],
 [62.93,641,356,1108,1.28],[64.12,638,362,1048,0],[65.62,619,344,1025,0],
 [67.06,637,332,1077,0],[68.44,648,354,1060,0],[69.91,635,361,1020,0],
 [72,636,353,1060,0],[73.68,639,329,1064,.26],[74.48,636,327,1055,.29],
 [75.51,640,357,1195,tau],[76,640,357,1212,tau]]
export function camera(q){
 const i=max(1,pose.findIndex(v=>v[0]>=min(q,76)))
 return blend(pose[i-1].slice(1),pose[i].slice(1),go(q,pose[i-1][0],pose[i][0]))
}
export function point(cam,u,h=0){
 const [x,y,L,a]=cam,s=a*(u-.5)
 if(abs(a)<.00001)return [x+(u-.5)*L,y-h]
 return [x+(L/a+h)*sin(s),y-L/a*(cos(s)-(1+cos(a/2))*.5)-h*cos(s)]
}
export const at=(c,j,h=0)=>point(c,(j+.5)/24,h)
const polar=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)]
function pen(ctx,s){
 ctx.lineCap='round';ctx.lineJoin='round'
 ctx.beginPath();ctx.rect(38,22,1204,577);ctx.clip()
 const tx=(v,x,y,n=28,c=ink,w=700,align='center')=>{
   ctx.fillStyle=c;ctx.textBaseline='middle';ctx.textAlign=align
   ctx.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
   ctx.fillText(String(v),x,y,w)
 }
 const label=(z,e,x,y,w=540,c=ink,n=27)=>{
   if(s.lang==='both'){tx(z,x,y-14,n,c,w);tx(e,x,y+15,max(21,n-4),c,w)}
   else tx(s.lang==='zh'?z:e,x,y,n,c,w)
 }
 const path=(P,c,w=3,d=[])=>{
   if(!P.length)return
   ctx.beginPath();ctx.moveTo(...P[0]);for(let i=1;i<P.length;i++)ctx.lineTo(...P[i])
   if(w===0){ctx.closePath();ctx.fillStyle=c;ctx.fill();return}
   ctx.lineWidth=w;ctx.strokeStyle=c;ctx.setLineDash(d);ctx.stroke();if(d.length)ctx.setLineDash([])
 }
 const line=(a,b,c=guide,w=2,d=[])=>path([a,b],c,w,d)
 const curve=(f,c,w=3,u=1,d=[],n=96)=>path(seq(n+1,k=>f(u*k/n)),c,w,d)
 const dot=(p,r,c,b=null,w=2)=>{
   ctx.beginPath();ctx.arc(...p,r,0,tau);ctx.fillStyle=c;ctx.fill()
   if(b){ctx.lineWidth=w;ctx.strokeStyle=b;ctx.stroke()}
 }
 const diamond=([x,y],r,c)=>path([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],c,0)
 const arrow=(a,b,c=ink,w=3)=>{
   const d=add(b,scale(a,-1)),r=hypot(...d)
   if(r<.2)return
   const u=scale(d,min(.44,max(10,3.8*w)/r)),z=add(b,scale(u,-1)),v=[u[1]*.48,-u[0]*.48]
   line(a,add(b,scale(u,-.72)),c,w);path([b,add(z,v),add(z,scale(v,-1))],c,0)
 }
 const fade=(v,fn)=>{if(v<=.002)return;ctx.save();ctx.globalAlpha*=clip(v);fn();ctx.restore()}
 const focus=(p,r,c)=>{
   for(const f of [2.8,1.95])fade(.105,()=>dot(p,r*f,c))
   dot(p,r,c,paper,1.7)
 }
 const push=(a,p,fn)=>{ctx.save();ctx.translate(...p);ctx.rotate(a);fn();ctx.restore()}
 const bracket=(a,b,c=gold,h=8)=>{line(a,b,c,2.5);for(const [x,y] of [a,b])line([x,y-h],[x,y+h],c,2.5)}
 return {tx,label,path,line,curve,dot,diamond,arrow,fade,push,bracket,focus}
}
function car(g,p,angle,col,size){
 g.push(angle,p,()=>{
   const body=[[-.52,-.21],[-.43,-.29],[.32,-.29],[.5,-.18],[.52,.18],[.32,.29],[-.43,.29],[-.52,.21]]
   g.path(body.map(v=>scale(v,size)),col,0)
   g.path([[.12,-.22],[.27,-.16],[.27,.16],[.12,.22]].map(v=>scale(v,size)),paper,0)
   if(size>23){
     g.line([-.31*size,-.18*size],[-.31*size,.18*size],paper,2)
     for(const h of [-.22,.22])g.line([-.22*size,h*size],[.04*size,h*size],paper,1.5)
   }
 })
}
export function opening(q){
 const delta=-.013*go(q,2,2.9)+.013*go(q,3,3.37)+.013*go(q,3.38,4.03)-.013*go(q,4.67,5.56)
 return seq(24,j=>(j+.5)/24+(j===11?-delta/2:j===12?delta/2:0))
}
function wire(g,q,c){
 const {line,dot,curve,fade}=g
 const road=max(1-go(q,8.1,9.2),go(q,74.48,75.62)),thick=clip((c[2]-1340)/3000)
 const R=mix(15,59,thick)*road
 const edge=go(q,41,42)*(1-go(q,73.85,75.48))
 const openingSpan=q<9?opening(q):opening(0)
 curve(u=>point(c,u),wash,2*R+4)
 if(road>.01)fade(road,()=>{
   for(const h of [R,-R])curve(u=>point(c,u,h),guide,1.7)
   curve(u=>point(c,u),paper,3,1,[12,12])
   // The two wheelbase marks are the endpoints of an arc, not a chord.
   // Keep it on the same material part of the road as we zoom.
   const a=openingSpan[11],b=openingSpan[12]
   curve(u=>point(c,mix(a,b,u)),gold,3.4)
   for(const [u,col] of [[a,red],[b,jade]]){
     line(point(c,u,-R),point(c,u,R),col,2.3)
   }
 })
 fade(1-road,()=>curve(u=>point(c,u),q>=35&&q<41?gold:muted,2.2,1,q>11&&q<35?[5,8]:[]))
 for(let j=0;j<24;j++){
   const u=openingSpan[j],z=point(c,u),theta=c[3]*(u-.5)
   const color=j===11?red:j===12?jade:ink
   fade(road,()=>car(g,z,theta,color,(22+46*thick)*road))
   fade((1-road)*(1-go(q,25.65,26.44)+go(q,34.9,35.48))*(1-.55*edge),()=>{
     const h=4+4*(j%6===0)
     line(point(c,u,-h),point(c,u,h),color,2.2)
   })
 }
}
// Reuse this exact drawing in the KC handoffs. The end shot and the
// beginning of the film have identical road geometry.
export function photograph(ctx,s,c=camera(0),question=0){
 ctx.save()
 const g=pen(ctx,s)
 wire(g,76,c)
 g.fade(question,()=>returnTrip(g,76,c))
 ctx.restore()
}

function approach(g,q,c){
 const {line,arrow,curve,dot,bracket,fade,label,tx}=g
 const [x,y]=c
 const pos=opening(q),cars=[11,12].map(j=>point(c,pos[j]))
 fade(1-go(q,.68,1.25),()=>{
   label('24 輛車','24 cars',x,y-27,218,ink,33)
   tx('360 m',x,y+38,33,jade)
 })
 fade(win(q,1.29,5.25,.49),()=>{
   const [[l,Y],[r]]=cars
   const a=pos[11],b=pos[12]
   curve(u=>point(c,mix(a,b,u),77),gold,3.1)
   for(const v of [a,b])line(point(c,v,65),point(c,v,89),gold,3)
   tx(fmt(360*(b-a),1)+' m',x,point(c,.5,113)[1],34,gold)
   fade(min(1,abs(b-a-1/24)*100),()=>{
     for(const j of [11,12]){
       // Ghosts retain the two positions in the original photograph.
       line(at(c,j,-51),at(c,j,51),muted,1.9,[4,6])
       curve(u=>point(c,mix((j+.5)/24,pos[j],u),-43),j===11?red:jade,4.6)
     }
   })
   const d=go(q,1.98,2.85)-go(q,2.96,3.27)-go(q,3.34,4)
   for(const j of [0,1]){
     const a=[cars[j][0]-46,Y+85],v=93+(j? -1:1)*39*d
     line(cars[j],[cars[j][0],Y+77],guide,1.8,[5,6])
     line([a[0]+93,a[1]-10],[a[0]+93,a[1]+10],guide,1.6)
     arrow(a,add(a,[v,0]),cs[1-j],5)
     tx(j?'vᵢ₊₁':'vᵢ',a[0]+v*.5,Y+120,32,cs[1-j])
   }
   fade(go(q,3.79,4.19),()=>{
     tx('dhᵢ / dt   =   vᵢ₊₁  −  vᵢ',x,Y+193,40,wine)
     const u=go(q,4.06,4.69)
     line([x+44,Y+218],[x+44+65*u,Y+218],jade,4)
     line([x+169,Y+218],[x+169+35*u,Y+218],red,4)
   })
 })
 fade(win(q,5.22,6.36,.3),()=>{
   const sweep=go(q,5.0,6.31)
   curve(u=>point(c,u,-26),gold,5,sweep)
   for(let i=0;i<24;i++)if((i+.5)/24<=sweep)line(at(c,i,-21),at(c,i,-33),gold,2.6)
   g.focus(point(c,sweep,-26),6,gold)
   tx('∑ hᵢ = 360 m',x,min(504,y),38,gold)
 })
 fade(win(q,5.93,7.25,.37),()=>{
   const V=h=>30*(tanh((h-25)/12)+tanh(25/12))/(1+tanh(25/12))
   const f=h=>[125+10*h,448-8*V(h)],h=7+34*go(q,5.97,7.26),z=f(h)
   arrow([125,448],[618,448],muted);arrow([125,448],[125,144],muted)
   tx('h',610,478,28);tx('V(h)',188,160,31,jade)
   curve(u=>f(46*u),jade,4);line([z[0],448],z,red,3,[5,6])
   arrow([z[0]-31,448-8*V(h-6)],[z[0]-31,z[1]],gold,5)
   line([125,z[1]],z,jade,2,[5,6])
   g.focus(z,7,jade)
   tx('dvᵢ / dt = αᵢ [ V(hᵢ) − vᵢ ]',351,535,33)
 })
 fade(win(q,6.96,8.54,.4),()=>{
   for(let j=0;j<48;j++){
     const u=go(q,6.95+j*.01,7.62+j*.01),end=[182+(j%8)*43,192+floor(j/8)*48]
     const z=blend(at(c,j%24),end,u),col=j<24?jade:red
     fade(j===23?1-go(q,7.74,8.06):1,()=>{
        dot(z,9,col)
        if(j===23){line(add(z,[-12,12]),add(z,[12,-12]),ink,3)}
     })
   }
   tx('24 + 24 − 1 = 47',337,524,40)
 })
}
function wave(g,q,c){
 const {line,curve,dot,fade,label,tx,arrow}=g
 const a=-1.6-2.87*go(q,9.74,11.24)+4.47*go(q,11.24,13.36)
 const v=go(q,8.68,9.84),m=go(q,10.52,12.19)
 function loc(j,h){
   return blend(at(c,j,h),[468+(j+.5)*30,349-h],m)
 }
 const f=j=>loc(j,132*v*cos(j*step+a))
 fade(win(q,8.23,13.74,.54),()=>{
   curve(t=>loc(24*t-.5,0),guide,2)
   // Each coloured patch joins neighbouring measured heights to their
   // own locations. The samples never slide to follow the crest.
   for(let j=0;j<48;j++){
     const k=(j-1)/2
     const col=cos((k+.25)*step+a)>0?jade:blue
     fade(.115,()=>g.path([loc(k,0),f(k),f(k+.5),loc(k+.5,0)],col,0))
   }
   for(let j=0;j<24;j++){
     const p=f(j),b=loc(j,0)
     line(b,p,guide,1.8)
     dot(p,6.5,j===11?red:jade)
   }
   curve(t=>f(24*t-.5),jade,4)
   const t=-a/step,z=f(t)
   fade(go(q,9.21,9.66),()=>{
     line(loc(t,0),z,gold,4)
     g.focus(z,8,gold)
     tx('2 |H|',z[0],z[1]-42,29,gold)
   })
 })
 fade(win(q,11.56,13.69,.44),()=>{
   const p=c.slice(0,2),z=add(p,[119*cos(a),-119*sin(a)])
   line([p[0]-131,p[1]],[p[0]+133,p[1]],guide)
   line([p[0],p[1]-136],[p[0],p[1]+136],guide)
   line(z,[z[0],p[1]],jade,2,[6,5])
   line(z,[p[0],z[1]],jade,2,[6,5])
   line(p,[z[0],p[1]],jade,3.6)
   line(p,[p[0],z[1]],blue,3.6)
   const rim=[p[0]+119*cos(a),p[1]-119*sin(a)]
   curve(t=>blend(rim,f(0),t),guide,2,1,[6,5])
   arrow(p,z,jade,6)
   tx('H',...add(p,scale([cos(a),-sin(a)],165)),32,jade)
   fade(go(q,12,12.48),()=>{
     const w=a+1.33
     arrow(p,add(p,[81*cos(w),-81*sin(w)]),red,5)
     tx('W',...add(p,[115*cos(w),-115*sin(w)]),31,red)
     tx('(Re H, Im H, Re W, Im W)',830,535,31)
   })
 })
}

function arrows(g,q,c){
 const {line,curve,dot,fade,label,tx,arrow}=g
 const [x,y]=c,O=[x,y]
 const history=.35+5.65*go(q,18.45,21.23)
 const t=14*go(q,13.1,15.51)*(1-go(q,15.55,16.23))+30*go(q,16.47,18.14)*(1-go(q,18.14,18.95))+history*go(q,18.25,18.67)+18*go(q,21.39,25.94)
 const twin=win(q,16.07,18.35,.37)
 const to=(z,k=57700)=>[x+k*z[0],y-k*z[1]]
 const {H,W}=pair(t)
 fade(win(q,13.35,26.7,.39),()=>{
   line([x-136,y],[x+136,y],guide);line([x,y-136],[x,y+136],guide)
   // A fading trail of the actual complex state, including the second
   // initial speed only during the indistinguishable-photographs test.
   for(let j=0;j<=(twin>.01?1:0);j++){
     const a=max(t-7,0),col=cs[j]
     fade((j?twin:1)*(1-go(q,21.03,21.64)),()=>{
       for(let k=0;k<18;k++){
         const pos=u=>to(pair(mix(a,t,u),j).H)
         fade((k+1)/28,()=>line(pos(k/18),pos((k+1)/18),col,3.8))
       }
     })
   }
   fade(max(1-go(q,16.26,16.9),go(q,21.7,22.32)*(1-go(q,23.37,24.15)),go(q,25.59,26.05)),()=>{
     const pend=to(W,30600)
     arrow(O,pend,red,5)
     fade(twin,()=>arrow(O,to(pair(t,1).W,30600),red,4))
   })
   fade(twin,()=>arrow(O,to(pair(t,1).H),red,5))
   fade(win(q,17.96,21.53,.44),()=>{
     arrow(O,to([w0*exp(-alpha*t),0],30600),red,6)
   })
   fade(win(q,21.25,26.09,.42),()=>{
     for(let i=0;i<3;i++){
       const z=to(pair(t+i*.5).H)
       line(O,z,i===2?gold:muted,i===2?4:2);dot(z,4,i===2?gold:muted)
     }
   })
   arrow(O,to(H),jade,6)
   fade(win(q,13,15.94),()=>{
     tx('H',x-48,y+191,31,jade);tx('W',x+48,y+191,31,red)
     const step1=go(q,13.59,14.7),step2=go(q,14.36,15.63)
     const z=to(H),dz=to(add(H,scale(mul(phase,W),1.86*step1)))
     arrow(z,dz,jade,3)
     const w=to(W,30600),dw=to(add(W,scale(add(scale(H,slope(15)),scale(W,-1)),2.55*alpha*step2)),30600)
     arrow(w,dw,red,3)
     const showH=go(q,13.42,13.84),showW=go(q,13.96,14.39)
     for(const [pt,col,u,row,eq] of [[dz,jade,showH,220,'dH / dt  =  a W'],[dw,red,showW,333,'dW / dt  =  α (c H − W)']]){
       const end=[532,row]
       fade(u,()=>{
         curve(k=>add(blend(pt,end,k),[0,-51*sin(k*PI)]),col,1.9,u,[4,7])
         dot(end,5,col)
         tx(eq,838,row,44,col)
       })
     }
     fade(go(q,14.29,14.81),()=>{
       tx('a = exp(2πi / 24) − 1',812,440,32)
       tx('c = V′(15)',812,502,33)
     })
   })
   fade(win(q,16.03,18.31,.33),()=>{
     const graph=(j,u)=>[472+u*22,333-pair(u,j).H[0]*72800]
     arrow([458,333],[1180,333],muted,2)
     tx('Re H',483,142,30,jade)
     tx('30 s',1130,544,27,muted)
     const strip=seq(81,k=>graph(0,t*k/80)).concat(seq(81,k=>graph(1,t*(80-k)/80)))
     fade(.16,()=>g.path(strip,wine,0))
     line(graph(0,t),graph(1,t),gold,3.4)
     for(let j=1;j>=0;j--){
       const z=graph(j,t),h=to(pair(t,j).H)
       line(h,z,cs[j],2,[4,6])
       curve(u=>graph(j,t*u),cs[j],4,1,j?[10,6]:[])
       g.focus(z,7,cs[j])
     }
   })
   fade(win(q,18.28,21.28,.43),()=>{
     tx('W(t) = e⁻ᵅᵗ W(0)',726,115,34,red)
     const a=history
     tx('+ α c ∫₀ᵗ e⁻ᵅ⁽ᵗ⁻ˢ⁾ H(s) ds',866,175,35,jade,660)
     const p=s=>[514+99*s,480-224*exp(-alpha*(a-s))]
     line([514,480],[1140,480],muted)
     fade(.085,()=>g.path([[514,480],...seq(81,j=>p(j*a/80)),[p(a)[0],480]],jade,0))
     for(let i=0;i<60&&i<=a*10;i++){
       const z=p(i/10)
       line([z[0],480],z,jade,4.7);dot(z,3,gold)
     }
     curve(u=>p(u*a),jade,4)
     const z=p(a)
     line(z,[z[0],480],red,3,[7,7]);g.focus(z,8,red)
     tx('0',512,520,27);tx('t',z[0],520,30,red)
     fade(go(q,19.81,20.37),()=>{
       line([514,480],p(0),red,4.5)
       line(p(0),[626,362],red,2,[5,6])
       g.focus(p(0),5,red)
       tx('e⁻ᵅᵗ = '+fmt(exp(-alpha*a),5),727,333,31,red)
     })
   })
 })

 fade(win(q,21.04,26.15,.46),()=>{
   const f=(u,k=0)=>[502+56*u,336-pair(t+(u-5)*.5).H[k]*59200]
   const reveal=go(q,24.45,25.34)
   curve(u=>f(12*u),muted,2.6)
   fade(reveal,()=>{
     curve(u=>f(12*u,1),blue,3,1,[10,6])
     for(const i of [5,6,7]){
       line(f(i),f(i,1),blue,1.7,[4,5])
       dot(f(i,1),7,paper,i===7?gold:blue,3)
     }
   })
   for(let i=0;i<=12;i++){
     const z=f(i),sel=i>=5&&i<=7,colour=i===7?gold:sel?jade:guide
     line([z[0],336],z,colour,2,[4,6]);dot(z,sel?8:5,colour)
     if(sel)fade(go(q,21.97,22.71),()=>line(to(pair(t+(i-5)*.5).H),z,colour,1.7,[5,8]))
   }
   fade(1-go(q,21.62,21.96),()=>{
     g.bracket([782,191],[838,191],gold)
     tx('0.5 s',810,149,33,gold)
   })
   fade(win(q,22.06,23.29,.29),()=>tx('(H, W)ₙ₊₁ = E (H, W)ₙ',820,157,37))
   fade(win(q,23.06,24.26,.36),()=>tx('E² = tr(E) E − det(E) I',820,157,38))
   fade(go(q,24.02,24.42),()=>{
     tx('Hₙ₊₂ = tr(E) Hₙ₊₁ − det(E) Hₙ',820,157,35)
     tx('H = (Re H, Im H)',820,535,33,jade)
     fade(reveal,()=>line([868,559],[929,559],blue,3,[8,5]))
   })
 })
}
function traffic(g,q,c){
 const {line,curve,dot,fade,label,tx,arrow}=g
 const [x,y,L]=c,r=L/tau
 const outer=t=>polar(x,y,r,step*(t-11.5)-PI/2)
 const h=go(q,30.95,31.98),a=facts.patterns[2],b=facts.patterns[3]
 const targets=seq(24,j=>[...b].map((v,i)=>v===a[j]?i:null).filter(v=>v!==null)[[...a.slice(0,j)].filter(v=>v===a[j]).length])
 const i=24*go(q,32,33.83)
 fade(win(q,25.74,35.74,.61),()=>{
   for(let j=0;j<24;j++){
     const positive=a[j]==='+',p=outer(mix(j,targets[j],h))
     const colour=positive?jade:red
     const z=blend(p,[x,y],sin(h*PI)*(positive?-.12:.15))
     const hit=clip(i-targets[j])
     dot(z,14+4*hit,colour,paper,2);line(add(z,[-6,0]),add(z,[6,0]),paper,2.6)
     if(positive)line(add(z,[0,-6]),add(z,[0,6]),paper,2.6)
   }
   fade(1-go(q,26.67,27.3),()=>{
     tx('12 × 1.3 α',846,265,41,jade);tx('12 × 0.7 α',846,392,41,red)
   })
   fade(win(q,26.76,31.74,.55),()=>{
     const z=[x,y],theta=-1-1.7*(q-27)
     const ratio=(ang,k)=>[x+cos(ang)*r*k,y+sin(ang)*r*k]
     const to=(u,k)=>ratio(theta+u*tau,.59+.19*cos(k*tau*u))
     curve(u=>to(u,3),guide,2)
     for(let j=0;j<24;j++){
       const p=to(j/24,3)
       line(outer(j),p,guide,1.5)
       dot(p,4,muted)
     }
     const v=ratio(theta,.47)
     arrow(z,v,jade,5)
     const path=t=>blend(to(t,3),v,go(t,.59,1)+1-go(t,0,.41))
     curve(path,red,3,1,[6,6])
     for(let j=0;j<3;j++)dot(path(((q-26)*.56+j/3)%1),7,gold)
     fade(win(q,26.76,29.27,.43),()=>{
       const low=t=>[625+531*t,316+50*sin(theta+t*tau)]
       const high=t=>[625+531*t,336+77*sin(theta+3*t*tau)]
       for(let j=0;j<24;j++){
         const u=j/24
         line(low(u),high(u),guide,1.6)
         dot(low(u),3.5,jade);dot(high(u),3.5,red)
       }
       curve(low,jade,3);curve(high,red,3)
       tx('k = 1',716,167,35,jade)
       label('隱藏模態','Hidden modes',1005,514,326,red,32)
       const u=go(q,27.15,27.95)-go(q,28.02,28.88)
       const exchange=t=>add(blend(low(.11),high(.855),t),[0,-145*sin(PI*t)])
       curve(exchange,gold,2.5,u,[6,9])
       g.focus(exchange(u),7,gold)
     })
   })

   fade(win(q,28.98,31.49,.48),()=>{
     const u=go(q,29,29.8)+go(q,30,31.25)-go(q,29.8,30)
     const k=q<30?1:0,y0=k?-7:-4
     const f=j=>[547+4.2*j,515-(log10(profiles[k][j])-y0)*81]
     for(let j=0;j<5;j++){
       line([547,515-81*j],[1177,515-81*j],guide,1,[5,6])
       tx(y0+j,511,515-81*j,24,muted)
     }
     const col=k?red:jade
     const count=round(150*u)
     g.path(seq(count+1,f),col,4)
     const current=f(count)
     line([current[0],515],current,col,2,[4,6])
     g.focus(current,7,gold)
     tx(k?'log₁₀ ‖F(t)‖₂':'log₁₀ ‖K(t)‖ꜰ',821,136,36,col)
     tx('0',547,553,26);tx('30 s',1157,553,26)
   })
   fade(win(q,31.55,35.21,.41),()=>{
     const trace=t=>polar(x,y,L/tau+26,step*(t-11.5)-PI/2)
     const f=trace(i),r=go(q,32.91,33.57)
     curve(u=>trace(i*u),gold,3.5)
     line(f,blend(f,outer(i),.38),gold,2.7);dot(f,6.5,gold)
     fade(1-go(r,0,.46),()=>{
       tx('vᵢ₊₁ = fᵢ vᵢ',x,y-56,40)
       tx('fᵢ = 1 +',x-72,y+28,28)
       tx('λ (λ + αᵢ)',x+57,y+7,26)
       line([x-4,y+31],[x+119,y+31],ink)
       tx('c αᵢ',x+59,y+56,27)
     })
     fade(go(r,.49,1),()=>{
       tx('∏ fᵢ = 1',x,y-35,45)
       tx('12 × 1.3 α',x,y+23,25,jade)
       tx('12 × 0.7 α',x,y+60,25,red)
     })
     fade(go(q,33.79,34.61),()=>{
       const z=[x+351,y],radius=75
       facts.critical.forEach((v,j)=>{
         const p=polar(...z,radius,tau*j/5)
         line(p,z,muted,2);dot(p,7,red)
         dot(blend(p,z,go(q,33.83+j*.08,34.75+j*.08)),8,gold)
       })
       tx('α* ≈ '+fmt(facts.critical[0],5),z[0],y+117,26)
     })
   })
 })
}
function stability(g,q,c){
 const {line,curve,dot,fade,label,tx,arrow}=g
 const [x,y,L]=c,r=L/tau
 fade(win(q,35.02,38.83,.65),()=>{
   const theta=(q-35)*3.25
   const end=polar(x,y,r,theta)
   arrow([x,y],end,ink,3)
   tx('1',...polar(x,y,r*.74,theta+.22),33)
   for(const j of [0,1]){
     const steps=10*go(q,35.78+j*.67,37.12+j*.78),M=j?1.026:.91
     const z=i=>polar(x,y,r*M**i,-.9-.55*i)
     fade(go(q,35.58+j*.68,35.98+j*.68),()=>{
       curve(u=>z(u*steps),cs[j],3.2)
       for(let k=1;k<=steps;k++){
         const edge=polar(x,y,r,-.9-.55*k)
         line(edge,z(k),cs[j]+'88',2)
         dot(z(k),5,cs[j])
       }
       g.focus(z(steps),7,cs[j])
     })
   }
   fade(go(q,36.71,37.43)*(1-go(q,38.19,38.45)),()=>{
     tx('ρ = max |μ|',937,229,39)
     tx('ŝ = log(ρ) / Δt',937,342,40,red)
     tx('Δt = 0.5 s',937,450,29,muted)
   })
 })
 fade(win(q,38.35,41.45,.45),()=>{
   const ratio=.8+.36*go(q,38.3,39.84)-.16*go(q,39.84,40.73)
   const f=z=>[616+1295*(z-.8),332-25700*roots(15,z)[0][0]]
   const rate=roots(15,ratio)[0][0],P=f(ratio)
   const z=polar(x,y,r*exp(rate*.5),-roots(15,ratio)[0][1]*(q-38)*9)
   arrow([x,y],z,rate>0?red:jade,4)
   dot(z,7,ink)
   tx('s = max Re λ',875,136,37)
   line([592,332],[1173,332],muted)
   fade(1-go(q,39.8,40.29),()=>curve(t=>f(.8+.4*t),ink,4))
   line(P,[P[0],332],red,3)
   fade(1-go(q,39.9,40.35),()=>curve(t=>add(blend(z,P,t),[0,-48*sin(PI*t)]),guide,1.8,1,[5,6]))
   g.focus(P,8,rate>0?red:jade)
   tx('α / α*',1135,468,26)
   tx('1',875,374,26)
   fade(win(q,38.93,40.39),()=>tx('α* = c (1 + cos(2π / 24))',854,531,31))
   fade(go(q,40.19,40.62),()=>{
      tx('α* ≈ '+fmt(facts.critical[0],5)+'   (±30%)',869,537,31)
      for(let i=0;i<7;i++){
        let d=.13*.53**i
        const z=go(q,40.12+i*.12,40.35+i*.12)
        for(const j of [-1,1])dot([f(1+j*d)[0],332],5*z,gold)
      }
   })
 })
}

function thresholds(g,q,c){
 const {line,curve,dot,fade,label,tx,arrow,bracket}=g
 const [x,y,L]=c
 fade(max(win(q,41.19,43.43,.5),win(q,45.96,50.37,.48)),()=>{
   const zoom=go(q,41,42.2)-go(q,42.36,43.34)+go(q,47.87,48.5)-go(q,48.66,49.23)
   const offset=q<44?0:-161
   const o=x+offset,k=2.8+85*zoom
   for(let j=0;j<20;j++)line([o+(j-9.5)*.1*k,y-104],[o+(j-9.5)*.1*k,y+105],wash,k/10+.65)
   for(let j of [-1,1]){
     line([o+j*k,y-102],[o+j*k,y+103],gold,2.4)
     tx(j<0?'−1':'+1',o+j*max(26,k),y+158,28,gold)
   }
   tx('10⁻⁶ s⁻¹',1101,y+171,26,muted)
   fade(win(q,41.42,43.44),()=>{
     const P=[o+k*(-2.7+5.8*go(q,41.27,43.46)),y],col=P[0]<o-k?jade:P[0]>o+k?red:gold
     dot(P,10,col)
     tx('s',P[0],y-51,36,col)
     label('衰減','Decay',288,y+87,250,jade,33)
     label('增長','Growth',920,y+87,205,red,33)
     label('臨界','Marginal',o,y-162,300,gold,32)
   })
   fade(win(q,45.73,50.4,.47),()=>{
     const u=go(q,47.19,47.93),v=go(q,49.01,49.75),m=8-4*u-2*v
     for(let i=0;i<8;i++){
       const a=clip(m-7+i)
       const X=621+(i-3.5)*56
       fade(a,()=>dot([X,546+25*(1-a)],11,i===7?red:jade))
     }
     for(let j=0;j<2;j++){
       const [,,,,s,,two,four,eight]=witness[j]
       const val=mix(mix(eight,four,u),two,v)
       // Move the camera over the growth ruler. Only the endpoints are measured fits.
       const h=y+(j?1:-1)*64,T=[o+s*1e6*k,h],P=[o+val*1e6*k,h]
       const col=j?gold:red
       if(T[0]<1190){
         dot(T,8,paper,ink,3)
         if(!j)tx('s ≈ +160.84',min(1063,T[0]),h-96,29)
       }
       line([min(T[0],1280),h],[max(0,P[0]),h],col,2,[7,6])
       if(P[0]>75&&P[0]<1206){
         if(!j)g.diamond(P,11,col);else dot(P,9,col)
         const val0=u===0?eight:v===1?two:four
         const stable=m===8||m===4||m===2
         const txt=(j?'B':'A')+(stable?'  '+(val0>=0?'+':'')+fmt(1e6*val0,j&&m===4?3:2):'')
         const atY=h+(j?51:-52),atX=max(157,min(1128,P[0]+(j?119:-141)))
         line(P,[atX,h+(j?27:-28)],col,1.7)
         tx(txt,atX,atY,27,col)
       }
     }
     fade(zoom,()=>{
       arrow([o-177,y-67],[o-238,y-67],red,4)
       tx('A   −37.27',o-271,y-155,28,red)
     })
   })
 })
 fade(win(q,42.95,45.34,.5),()=>{
   const split=go(q,43.64,44.78)
   for(let i=0;i<297;i++){
     const j=i%33,b=point(c,(j+.5)/33),v=go(q,42.91+j*.008,43.59+j*.008)
     const z=point(c,(j+.5)/33,((floor(i/33)-4)*29)*v)
     fade(1-.94*split,()=>dot(z,6,i===148?gold:jade))
   }
   fade(1-split,()=>tx('297 × 30',x,113,36))
   fade(split,()=>{
     for(let i=0;i<30;i++){
       const z=point(c,(i+.5)/30),k=i<12?0:i<18?1:2,col=[jade,gold,red][k]
       const p=blend(point(c,.5),z,split)
       curve(t=>[p[0]+6*sin(3*t+i),p[1]-110*t],col,3,1)
       dot(p,6,col)
     }
     for(let j=0;j<3;j++){
       label(['訓練 12','驗證 6','測試 12'][j],['12 train','6 validate','12 test'][j],x+L*(j-1)*.302,190,204,[jade,gold,red][j],30)
     }
   })
 })
 fade(win(q,44.89,46.13,.45),()=>{
   const z=point(c,.92)
   for(let j=0;j<8;j++){
     const p=point(c,.09+j*.091),v=go(q,44.88+j*.06,45.7+j*.04)
     const f=t=>[mix(p[0],z[0],t),mix(p[1],z[1],t)-(109+12*j)*sin(t*PI)]
     curve(f,guide,2)
     for(let k=0;k<4;k++)dot(add(p,[0,14+k*19]),6,k<2?jade:red)
     dot(f(v),7,jade)
   }
   g.diamond(z,15,gold)
   tx('Xₙ₊₁ ≈ ∑ Aⱼ Xₙ₋ⱼ',x,529,37)
 })
}

function window(q){
 const n=q>=55.14?2:0,g=+(q>=59)
 const l=q<51.52?0:q<53?1:q<53.88?2:q<54.49?3:q<56.79?4:q<58?0:q<59?4:q<60?0:4
 return {g,n,l}
}
function votes(g,q,c,p,lab=false){
 const {line,curve,dot,fade,label,tx,arrow,bracket}=g
 const [x,y,L]=c
 const {g:f,n,l,order,err,count,bad,wrong,edge,flip,all}=record(p)
 const fold=lab?1:go(q,50.24,51.1)
 // Incompatible populations gather onto the road and split out again.
 // The observed totals never interpolate between sample groups.
 const group=lab?1:1-win(q,58.74,59.26,.26)
 const show=lab?1:(1-win(q,54.96,57.13,.18))*group
 const color=bad?red:jade
 const cols=count<=24?12:count===120?24:count===240?40:60,sz=count<=24?10:count===120?7:count===240?6:4.2
 const rows=count/cols,h=count===1200?10:count===240?31:37
 fade(show,()=>{
   const expand=lab?1:group*(1-.64*win(q,51.75,53.23,.68))
   const t=lab?1:q<55?go(q,51,54.65):q<59?go(q,56.91,58.92):go(q,59,60.85)
   const map=i=>{
     const f=(i%cols+.5)/cols,a=sin(f*PI)
     const p=point(c,f,(floor(i/cols)-(rows-1)*.5)*h*fold*expand)
     const nudge=lab?0:48*a*(1-expand)
     return [p[0],p[1]+group*(nudge-13*a*sin(f*tau-6*t))]
   }
   const ends=[]
   for(let i=0;i<count;i++){
     const z=map(i)
     if(wrong[i]){
       if(wrong[i]===1){
         for(const k of [1,-1])line(add(z,[-sz,k*sz]),add(z,[sz,-k*sz]),red,sz<5?2.6:3.8)
       }else dot(z,sz+1,paper,gold,sz<5?2.6:3.3)
       ends.push(z)
     }else fade(.58,()=>dot(z,sz*.78,jade))
   }
   if(!lab)fade((1-fold)*(1-go(q,50.49,50.78)),()=>{
     for(let j=0;j<30;j++)dot(point(c,(j+.5)/30,50+145*go(q,50.13,51)),7,muted)
   })
   const Y=118
   const W=32
   for(let i=0;i<order;i++){
     const z=[x+(i-(order-1)*.5)*W,Y+47]
     if(i){
       const left=add(z,[-W,0])
       curve(u=>add(left,[W*u,-11*sin(PI*u)]),gold,2,1,[],15)
     }
     line(add(z,[0,-8]),add(z,[0,8]),i===order-1?red:jade,5)
   }
   tx('m = '+order,x,Y-7,35)
   if(lab)label(family[f][0]+' · '+rates[n],family[f][1]+' · '+rates[n],218,136,349,muted)
   else if(q>=56.82)label(family[f][0]+' · '+rates[n],family[f][1]+' · '+rates[n],218,136,343,muted,26)
   if(ends.length>0){
     const v=ends.reduce((a,b)=>a[1]>b[1]?a:b)
     const p=[329,502]
     if(bad<15)fade(go(fold,.61,.97),()=>line(v,p,red,2,[4,5]))
   }
   fade(go(fold,.61,.97),()=>{
     // A fixed scale across all five lengths in each family keeps relative errors visible.
     const span=355*err/max(...orders.map((_,i)=>record({g:f,n,l:i}).err))
     const damp=lab?1:go(q,51.88,52.5),yy=496
     fade(damp,()=>{
        const x0=728,delta=min(393,span)
        const last=l===0?delta:355*record({g:f,n,l:l===4&&n===2?0:l-1}).err/max(...orders.map((_,i)=>record({g:f,n,l:i}).err))
        line([x0,yy],[x0+355,yy],guide,1.5)
        if(!lab&&l>0){
          const start=q<54.49?[0,51.52,53,53.88][l]:q<56.7?54.49:q<59?58:60
          const u=go(q,start,start+.51)
          line([x0,yy-13],[x0+min(last,393),yy-13],muted,2,[4,8])
          const z=x0+mix(min(last,393),delta,u)
          line([z,yy-13],[z,yy],gold,3)
        }
        line([x0,yy],[x0+delta,yy],jade,6)
        dot([x0+delta,yy],5,jade)
     })
     label('不一致 '+bad+' / '+count,'Mismatches '+bad+' / '+count,322,547,406,color,32)
     const e=err<1e-6?err.toExponential(2):fmt(err,5)
     label('誤差中位數 '+e,'Median error '+e,914,547,493,ink,31)
   })
   fade(1-go(fold,.4,.69),()=>tx('270 − 30 = 240',x,546,39))
 })
 if(!lab)fade(win(q,55.12,56.98,.38),()=>{
   const truePoint=j=>point(c,(j+.5)/24,94*cos(j*step-(q-55)*1.32))
   curve(t=>truePoint(t*24-.5),jade,4)
   for(let i=0;i<24;i++){
     const z=truePoint(i)
     line(at(c,i),z,guide,2)
     dot(z,5,jade)
     for(let j=0;j<5;j++){
       const t=go(q,55.14+j*.21,55.94+j*.21)
       const p=add(z,[(j-2)*6*t,27*t*sin(i*5+j*33)])
       line(z,p,red,1.4);dot(p,3.6,red)
     }
   }
   tx('σ = 0.05 σ'+'ₜᵣₐᵢₙ',x,147,41,red)
   fade(go(q,56,56.41),()=>tx('5 × 240 = 1,200',x,542,37))
 })
}
function nonlinear(g,q,c){
 const {line,curve,dot,fade,label,tx,arrow,bracket}=g
 const [x,y,L]=c
 fade(win(q,61.07,62.16,.36),()=>{
   for(let i=0;i<88;i++){
     const z=point(c,((i%44)+.5)/44,(i<44?1:-1)*go(q,60.9+.006*i,61.72+.005*i)*89)
     dot(z,7,paper,red,3)
   }
   tx('TLS   53 + 17 + 18 = 88',x,163,38,red)
 })
 fade(win(q,62.11,64.07,.41),()=>{
   const t=go(q,62.03,63.38)
   for(let j=0;j<288;j++){
     const i=j%48,v=i/48
     const p=point(c,(i+.5)/48,-24*floor(j/48)+62+69*sin(tau*v-3*t)*t)
     const fail=j===256||j===269
     const z=fail?blend(p,[x+(j===256?-74:74),523],go(q,63.04,63.84)):p
     dot(z,fail?8:5,fail?red:jade)
   }
   tx('288',x,134,37)
   fade(go(q,63.19,63.89),()=>tx('v < 0',x,523,29,red))
 })

 fade(win(q,63.89,69.27,.51),()=>{
   const big=q>=66.96
   const [amp,errs]=facts.hero[big?2:0]
   const zoom=go(q,67.41,68.54)
   const X=v=>mix(x+L*((log10(v)+2)/4-.5),x+L*(v-72.8437)/.0032,zoom)
   fade(1-go(q,66.94,67.37),()=>{
     for(const v of [.01,.1,1,10,100]){
       const z=X(v)
       line([z,y-15],[z,y+15],ink)
       tx(v,z,y+57,27)
     }
   })
   fade(go(q,68.38,68.73),()=>tx('72.845',X(72.845),y+53,26))
   tx('A = '+amp,x,130,36)
   const scale=big?go(q,66.95,67.34):1-go(q,66.59,66.96)
   fade(scale,()=>{
     for(let i=0;i<3;i++){
       const start=64.08+i*.67,t=go(q,start,start+.75)
       if(!big&&t===0)continue
       const v=errs[i],p=[X(v),y],col=[red,gold,jade][i]
       const z=big?[X(v),[y-94,y+136,y-132][i]]:[X(v),[y-105,y-116,y+143][i]]
       const pointAt=t=>{
         const origin=i===0?[x,y]:[X(errs[i-1]),y]
         return add(blend(origin,p,t),[0,-104*sin(t*PI)])
       }
       if(!big){
         curve(pointAt,col,2.1,t,[5,6]);dot(pointAt(t),9,col)
       }
       fade(big?go(q,67.02+i*.18,67.54+i*.38):t,()=>{
         line(p,z,col,2.5)
         dot(p,8,col,paper,2)
         let labelX=min(1108,max(171,z[0]))
         if(big&&i===0)labelX=mix(labelX-326,labelX,zoom)
         line(z,[labelX,z[1]],col,2)
         tx(['Ⅰ','Ⅱ','Ⅲ'][i]+'   '+fmt(v,big?5:4),labelX,z[1]+(z[1]<y?-28:27),29,col)
       })
     }
   })
 })
}
function returnTrip(g,q,c){
 const {line,curve,dot,fade,label,tx,arrow,bracket}=g
 const [x,y,L]=c
 const spread=go(q,71.87,72.9)
 const seat=i=>point(c,(i+.43)/17)
 fade(win(q,68.86,75.36,.61),()=>{
   const fill=go(q,68.87,69.86)
   for(let j=0;j<16;j++){
     const P=blend(seat(15),seat(j),fill),col=j===15?red:jade
     dot(P,9*(1-spread),col)
     for(let i=0;i<4;i++){
       const z=add(P,[0,(i-1.5)*39*spread])
       dot(z,8*spread,i<2?jade:red)
     }
   }
   fade(win(q,69.21,72.14,.4),()=>{
     const v=go(q,69.73,70.92)*15,k=go(q,70.98,71.78)
     const top=seat(15),end=seat(16),a=seat(0)
     for(let j=0;j<15;j++)fade(v-14+j,()=>{
       const A=seat(j),B=seat(j+1)
       curve(t=>[mix(A[0],B[0],t),A[1]-9-36*sin(t*PI)],gold,3)
     })
     tx('0.5 s',a[0],a[1]+48,25)
     tx('8 s',top[0]-17,top[1]+48,25,red)
     bracket([seat(15-v)[0],216],[top[0],216],jade,11)
     fade(go(q,69.83,70.1),()=>tx(floor(v)+' × 0.5 s'+(v===15?' = 7.5 s':''),x,156,37,jade))
     fade(k,()=>{
       g.diamond(end,11,gold)
       bracket([a[0],490],[end[0],490],gold,10)
       tx('16 × 0.5 s = 8 s',x,544,32,gold)
       tx('8.5 s',end[0]+9,end[1]+48,25,gold)
     })
   })
   fade(spread*(1-go(q,74,74.46)),()=>{
     tx('16 × 4 = 64',x,170,43)
     const t=go(q,72.86,73.77)
     for(let j=0;j<47;j++){
       const z=point(c,(j+.5)/47,-134)
       fade(t,()=>dot(blend(point(c,.5,-134),z,t),6,muted))
     }
     fade(t,()=>tx('24 + 24 − 1 = 47',x,546,34))
   })
 })
 fade(go(q,75.33,75.8),()=>{
   tx('hᵢ',x,y-35,41,jade)
   tx('vᵢ  ?',x,y+38,43,red)
 })
}
export function draw(ctx,s){
 const g=pen(ctx,s)
 if(s.params){const c=camera(52);wire(g,52,c);return votes(g,52,c,s.params,true)}
 const q=starts[s.chapter]+s.cue+s.u,c=camera(q)
 wire(g,q,c)
 if(q<9)approach(g,q,c)
 if(q>=8&&q<14)wave(g,q,c)
 if(q>=13&&q<27)arrows(g,q,c)
 if(q>=25&&q<36)traffic(g,q,c)
 if(q>=35&&q<42)stability(g,q,c)
 if(q>=41&&q<51)thresholds(g,q,c)
 if(q>=50&&q<62)g.fade(win(q,50.14,61.31,.48),()=>votes(g,q,c,window(q)))
 if(q>=60&&q<70)nonlinear(g,q,c)
 if(q>=68)returnTrip(g,q,c)
}
