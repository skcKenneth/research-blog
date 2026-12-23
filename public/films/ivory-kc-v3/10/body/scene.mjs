import {study} from './dataStudy.mjs'
import {designs,drive,mechanisms,state,sample,measures,scores,brier,avg,noise,pairs} from './dataModel.mjs'
const fix=(x,n=2)=>x.toFixed(n).replace('-','−')
const drives=designs.map(([a,w],i)=>[i,'振幅 '+fix(a)+'   ·   角頻率 '+fix(w),'A = '+fix(a)+'   ·   ω = '+fix(w)])
const input=(d)=>'A = '+fix(designs[d][0])+'     ω = '+fix(designs[d][1])
export const lab={
  chapter:7,title:['哪一刻相差最遠？','When is the gap widest?'],
  intro:['每個模型選用研究庫中的第一組參數。選擇正弦外力，再移動九個觀測時刻，比較無雜訊位置。瞬時差距只作示範，設計分數會用到全部參數及四項摘要。','Choose a sine drive and one of nine sampling times. The curves show the first parameter sample of each family without noise. The instantaneous gap differs from the design score, which uses all samples and four summaries.'],
  controls:[{key:'design',label:['外力組合','Drive'],value:14,options:drives},
    {key:'time',label:['觀測時刻','Time'],min:10,max:18,step:1,value:16}],
  readout({design,time}){
    const {rows,gaps,span}=sample(design,time),x=rows.map(a=>fix(a.x,3))
    return ['時間 '+time+'。范德波爾、瑞利和杜芬的位置分別為 '+x.join('、')+'。三對絕對差依次為 '+gaps.map(a=>fix(a,3)).join('、')+'，最大差距為 '+fix(span,3)+'。',
      'At t = '+time+' the Van der Pol, Rayleigh and Duffing positions are '+x.join(', ')+'. Absolute gaps V–R, V–D and R–D are '+gaps.map(a=>fix(a,3)).join(', ')+'. Largest gap '+fix(span,3)+'.']
  }
}

const {min,max,PI,sin,cos,sqrt,hypot,abs,log10,floor,exp}=Math
const clamp=(v,a=0,b=1)=>min(b,max(a,v))
const move=(q,a,b)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
const tau=2*PI,mix=(a,b,t)=>a+t*(b-a)
export const nativePalette=true
const A='#365E4A',B='#A12B4B',teal='#086C70',gold='#875607',
      ink='#231F23',dim='#5E5256',rail='#AC998A',paper='#FBF6E9',wash='#E8DDCC',wine='#7A1E3A'

const seq=(n,fn)=>Array.from({length:n},(_,j)=>fn(j))
const xy=(p,r,t)=>p.map((v,i)=>mix(v,r[i],t))
const plus=(p,x,y)=>[p[0]+x,p[1]+y]
const go=move,live=(q,a,b,r=.32)=>go(q,a,a+r)*(1-go(q,b-r,b))
const tint=[teal,B,gold]
const axis=u=>119+1042*u
function pen(c,lang){
 c.lineJoin='round';c.lineCap='round'
 const label=(v,x,y,size=30,col=ink,width=900,align='center',math=true)=>{
   c.font=math?'400 '+size+'px "Cambria Math",Georgia,"Microsoft JhengHei",serif':'600 '+size+'px "Microsoft JhengHei","Segoe UI",sans-serif'
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=col
   c.fillText(String(v),x,y,width)
 }
 const pair=(z,e,x,y,width,col=ink,size=26)=>{
   if(lang!=='en')label(z,x,y-(lang==='both'?15:0),size,col,width,'center',false)
   if(lang!=='zh')label(e,x,y+(lang==='both'?15:0),max(21,size-3),col,width,'center',false)
 }
 const fade=(k,fn)=>{
   if(k<=.0001)return
   const old=c.globalAlpha;c.globalAlpha*=clamp(k)
   fn();c.globalAlpha=old
 }
 const poly=(pts,col=rail,w=2,dash=false)=>{
   c.beginPath();c.moveTo(...pts[0])
   for(let j=1;j<pts.length;j++)c.lineTo(...pts[j])
   if(!w){c.fillStyle=col;c.fill();return}
   if(dash)c.setLineDash([7,8])
   c.lineWidth=w;c.strokeStyle=col;c.stroke()
   if(dash)c.setLineDash([])
 }
 const line=(p,r,col,w,dash)=>poly([p,r],col,w,dash)
 const curve=(fn,col,w=3,end=1,dash=false,n=138)=>poly(seq(n+1,j=>fn(end*j/n)),col,w,dash)
 const dot=(p,r,col,b=null,w=2)=>{
   c.beginPath();c.arc(...p,r,0,PI*2);c.fillStyle=col;c.fill()
   if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke()}
 }
 const mark=([x,y],j=0,r=8,col=tint[j])=>{
   if(!j)return dot([x,y],r,col,paper,1.8)
   if(j===2)return poly([[x,y-1.12*r],[x+r,y+r*.86],[x-r,y+r*.86]],col,0)
   poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],col,0)
 }
 const arrow=(p,r,col=ink,w=3)=>{
   const dx=r[0]-p[0],dy=r[1]-p[1],length=hypot(dx,dy)
   if(length<.25)return
   const a=min(.55,(8+w)/length),u=dx*a,v=dy*a
   line(p,plus(r,-u*.75,-v*.75),col,w)
   poly([r,plus(r,-u-v*.46,-v+u*.46),plus(r,-u+v*.46,-v-u*.46)],col,0)
 }
 const brace=(x,z,y,col=ink,w=2.6)=>{
   line([x,y],[z,y],col,w)
   for(const u of [x,z])line([u,y-9],[u,y+9],col,w)
 }
 const tail=(fn,u,col,r=7,len=.13)=>{
   const p=fn(u)
   for(let i=1;i<=7;i++)fade(.8-i*.094,()=>dot(fn(max(0,u-i*len/7)),r*(1-i*.105),col))
   dot(p,r,col,paper)
 }
 return {label,pair,fade,poly,line,curve,dot,mark,arrow,brace,tail}
}

const starts=[0,10,20,27,37,46,53,58]
const labels=study.models,strat=[['固定','Fixed'],['適應','Adaptive'],['先知','Oracle']],scheme=[B,teal,A]
const grid=(n,f)=>seq(n+1,i=>f(i/n))
const cloud=study.library[14],initial=study.trial[0]
const field=['x(18)','x̄','σₓ','0.35 v(18)']
const shift=[315,643,963]
const pct=(p,d=1)=>fix(p*100,d)+'%'
const example=(g,t,x=1070,y=70)=>g.fade(t,()=>g.pair('示意','Illustration',x,y,265,dim))
function coil(g,x,y,to,col=ink,w=2.8){
 const K=t=>[x+23*sin(16*PI*t),mix(y+13,to-15,t)+5*sin(32*PI*t)]
 g.line([x,y],K(0),col,w)
 g.curve(K,col,w,1,false,192)
 g.line(K(1),[x,to],col,w)
 g.line([x-46,y],[x+46,y],ink,4)
 for(let i=-3;i<=3;i++)g.line([x+12*i-5,y-7],[x+12*i,y],dim,1.6)
}
function inkTrace(g,P,u,col,base,w=3.7,r=8){
 for(let j=0;j<u*96;j++){
   const p=P(j/96),d=p[1]-base
   g.fade(.18,()=>g.line(p,[p[0],base],col,2.3))
 }
 g.curve(P,col,w,u)
 if(r)g.tail(P,u,col,r,.055)
}
function swing(g,q){
 const {label,mark,line,curve,dot,fade,arrow}=g
 const p=go(q,2.24,3.61),rise=go(q,.69,1.73)
 const phase=3.9*q-.5
 const amp=55+96*rise
 const mid=312-amp*sin(phase)
 const t=10+8*go(q,3.64,6.94)
 const as=mechanisms(14,t),eq=['μ (1 − x²) v','μ (1 − v²) v','−β x³']
 const masses=[0,1,2].map(j=>state(14,j,t))
 const sep=go(q,3.37,4.24)
 const points=seq(3,j=>[mix(192,shift[j],p),mix(mid,321-65*masses[j].x,sep)])
 const fadeOut=go(q,6.55,7.26)
 fade((1-p),()=>{
   example(g,1,1094,67)
      line([79,312],[1168,312],rail,2,true)
   const K=t=>[mix(281,1154,t),312-amp*sin(phase-12*t)]
   inkTrace(g,K,go(q,-.22,1.48),wine,312)
   line([192,mid],K(0),wine,2.5,true)
   fade(live(q,-.52,2.47),()=>{
     for(let i=0;i<6;i++){
       const x=368+101*i,v=sin(phase-i*PI/3)
       arrow([x,89],[x,89-46*v],v<0?B:teal,4)
       dot([x,89],4.2,ink)
     }
   })
 })
 fade(1-fadeOut,()=>{
   fade(1-go(p,.03,.28),()=>{
     coil(g,192,70,mid,ink)
     dot([192,mid],27,wine,paper,2)
   })
   for(const [j,[x,y]] of points.entries()){
     const col=tint[j]
     const k=live(q,3.63+j,5.19+j,.42)
     fade(go(q,1.96,2.63)*(1-.5*sep+.5*k),()=>{
       const xo=x+(j-1)*12*(1-p)
       fade(go(p,.08,.42),()=>coil(g,xo,88,y,col))
       mark([xo,y],j,15,col)
       fade(go(p,.55,.88),()=>{
         line([xo-93,321],[xo+93,321],rail,1.7,true)
         label(labels[j],xo,499,31,col)
         label(eq[j],xo,546,36,col)
       })
     })
     fade(k,()=>{
       const v=masses[j].v
       const a=[x+98,y],b=plus(a,0,-as[j]*13.75)
       // Shadow of the highlighted nonlinear term along this actual path.
       const historyPoint=f=>{
         const time=mix(max(10,t-1.13),t,f)
         return [x+98-(1-f)*92,321-65*state(14,j,time).x]
       }
       fade(.51,()=>curve(historyPoint,col,2.4,1,true,48))
       arrow(a,b,col,5);dot(a,4,col)
       const u=j!==1?masses[j].x:v
       label((j===1?'v':'x')+' = '+fix(u),x,48,29,ink)
       if(j===1)arrow([x-72,y],[x-72,y-24*v],dim,3)
       else line([x-51,321],[x-51,y],dim,3)
     })
   }
 })
}
function phaseDrive(g,q){
 const {label,fade,line,arrow,curve,dot}=g
 const u=go(q,6.67,8.02),ang=2*tau*u,r=123
 const at=t=>[247+r*cos(tau*t),309-r*sin(tau*t)]
 const p=at(2*u),x=440+686*u
 curve(at,rail,2)
 arrow([247,309],p,wine,3.7)
 const y=309-r*cos(ang)
 line(p,[p[0],309],teal,2)
 line([247,309],[p[0],309],dim,2,true)
 line(p,[x,p[1]],teal,1.5,true)
 line([440,309],[1126,309],rail,2)
 dot(p,8,wine,paper)
 const fn=t=>[440+686*t,309-r*sin(2*tau*t)]
 curve(t=>[440+686*t,309-r*cos(2*tau*t)],dim,3,u,true)
 dot([x,y],6,dim,paper)
 inkTrace(g,fn,u,teal,309)
 fade(live(q,6.98,8.15),()=>{
   label('A cos(ωt)',586,108,34,dim)
   label('A sin(ωt)',960,108,34,teal)
   label('ωt',247,491,34)
 })
}
const chartPoint=(t,x)=>[147+113*(t-10),314-72*x]
function chart(g,d,t,end=18,width=3.2,single=-1){
 const {line,curve,mark,fade}=g
 line([132,314],[1093,314],rail,2)
 for(let i=0;i<9;i++)line([147+113*i,308],[147+113*i,321],dim,1.6)
 for(let j=0;j<3;j++)if(single<0||single===j){
   const P=u=>{const a=mix(10,end,u);return chartPoint(a,state(d,j,a).x)}
   curve(P,tint[j],width,1,j===1,152)
   const a=chartPoint(t,state(d,j,t).x)
   mark(a,j,9)
 }
}
function driveFan(g,q){
 const {label,curve,line,mark,fade}=g
 const k=go(q,8.61,9.26),arrive=go(q,7.71,8.5)
 const focus=go(q,8.36,8.92)
 const centre=t=>[440+686*t,309-123*sin(2*tau*t)]
 for(let d=0;d<15;d++){
   const x=179+341*(d%3),y=158+90*floor(d/3)
   const col=d===14?teal:d%3===2?gold:B
   const fn=t=>xy(centre(t),[x+t*250,y-21*drive(d,9*t)],arrive)
   fade((d===14?1:1-.75*focus)*(1-k),()=>curve(fn,col,2.65))
 }
 fade(live(q,8.09,8.77),()=>{
   label('ω',101,78,32)
   for(let i=0;i<3;i++)label(fix(designs[i][1]),304+i*341,78,29)
   for(let i=0;i<5;i++)label(fix(designs[3*i][0]),101,158+90*i,28)
   label('A',101,568,32)
 })
 const t=10+8*go(q,8.77,9.98)
 fade(k,()=>{
   chart(g,14,t,t,4)
   fade(go(q,8.76,9.24),()=>label(input(14),640,66,32))
   line(chartPoint(t,-2.63),chartPoint(t,2.63),dim,1.8,true)
   for(let j=0;j<3;j++){
     mark([shift[j]-113,548],j,9)
     label(labels[j],shift[j],548,30,tint[j])
   }
 })
}


const PX=(i,p)=>[165+i*155,448-310*p]
const initialP=seq(3,()=>1/3)
export const distances=cloud.map(group=>group.map(point=>hypot(...point.map((v,j)=>v-initial.obs[j]))))
export const likelihood=r=>exp(-.5*(r/noise)**2)
const LL=r=>[162+242*r,476-330*likelihood(r)]
function predictions(g,q){
 const {line,curve,fade,label,mark,dot,brace,pair}=g
 const cut=go(q,9.8,10.79),spread=go(q,10.78,11.81)
 const toX=go(q,11.78,12.91),lower=go(q,12.73,13.52),rank=go(q,13.81,14.63)
 const norm=go(q,14.85,15.79),toP=go(q,16,16.97)
 const X=v=>660+173*v,Y=j=>mix(174+128*j,303+92*j,lower)
 fade(live(q,10.19,11.96),()=>{
   for(let j=0;j<3;j++)label(labels[j],shift[j],112,32,tint[j])
   label('p = 1 / 3',639,509,40)
   fade(spread,()=>label('26 × 1 / 26',640,570,28,dim))
 })
 fade(live(q,12.22,15.08),()=>{
   for(let j=0;j<3;j++){
     line([156,Y(j)],[1130,Y(j)],rail,1.4)
     label(['V','R','D'][j],110,Y(j),32,tint[j])
   }
   label('x(18)',635,555,34)
   fade(rank,()=>{
     const x=X(initial.obs[0])
     const len=go(q,14.22,14.89)
     line([x,252],[x,252+280*len],wine,2.8,true)
     label('y₁ = '+fix(initial.obs[0]),x,555,30,wine)
   })
 })
 // All 15 initial design scores are real, including those that were not chosen.
 fade(live(q,12.84,14.66),()=>{
   const P=j=>[151+68*j,213-261*scores[j].score]
   for(let j=0;j<15;j++){
     const a=P(j),o=[a[0],213],k=go(q,12.87+j*.036,13.42+j*.036)
     const b=xy(o,a,k)
     const col=j===14?teal:dim
     line(o,b,col,2.5);dot(b,7,col,paper)
   }
   line([103,213],[1165,213],rail,1.7)
   fade(go(q,13.66,14.17),()=>label('#14',1165,91,33,teal))
 })
 fade(live(q,15.04,16.42),()=>{
   const k=go(q,14.87,15.78)
   line([162,476],[1130,476],rail,2.2)
   line([162,476],[162,129],rail,2.2)
   label('L',112,146,37,ink)
   label('r = ‖z − y‖₂',937,550,33)
   label('L ∝ exp(−r² / 2σ²)',788,126,37,teal)
   curve(t=>LL(4*t),ink,3,k)
   for(let i=0;i<=4;i++)label(i,LL(i)[0],504,24)
   fade(go(q,15.66,16.32),()=>label('w′  ∝  w L',865,250,42,wine))
 })
 for(let j=0;j<3;j++)for(let i=0;i<26;i++){
   const a=chartPoint(18,state(14,j,18).x)
   const p=xy(a,[shift[j],288],cut)
   const theta=i*2.4,r=20*sqrt(i+.5)
   const orb=plus(p,r*cos(theta)*spread,r*sin(theta)*spread)
   const h=cloud[j][i][0],dist=distances[j][i]
   const cloudPoint=[X(h),Y(j)+14*sin(theta)]
   const v=xy(orb,cloudPoint,toX)
   const ll=LL(dist),m=xy(v,ll,norm)
   const z=xy(m,PX(1,initial.p[j]),toP)
   const radius=mix(mix(13,7,spread),2.5+18*sqrt(initial.weights[j][i]*initial.p[j]),norm)
   if(norm>.4&&norm<1)fade(sin(norm*PI)*.26,()=>line(v,ll,tint[j],1.25))
   if(toP>0&&toP<1)fade(sin(toP*PI)*.24,()=>line(ll,z,tint[j],1.4))
   fade((i===0?1:spread)*(1-go(toP,.77,.99)),()=>mark(z,j,mix(radius,4.5,toP)))
 }
}
const six=study.trial
const posteriorP=(i,j)=>i>0?six[i-1].p[j]:1/3
function history(g,q){
 const {mark,label,line,fade,curve,tail,pair,dot}=g
 const r=go(q,16.18,16.94)+2*go(q,16.93,17.92)+go(q,17.99,18.91)+2*go(q,18.91,19.96)
 const now=floor(r)
 const melt=go(q,19.74,20.62)
 fade(1-melt,()=>{
   for(let i=0;i<=6;i++){
     const a=PX(i,0),z=PX(i,1)
     line(a,z,rail,1.3,true)
     const k=clamp(r-i+1)
     if(i>0){
       const d=six[i-1].design
       fade(k,()=>{
         const path=t=>[a[0]-59+118*t,511-14*drive(d,t*10)]
         curve(path,gold,2.8,k)
         label('#'+d,a[0],560,28,gold)
       })
     }
   }
   label('p',89,276,38)
   for(const v of [0,1]){line(PX(0,v),PX(6,v),rail,2);label(v,111,PX(0,v)[1],27,dim)}
      for(let j=2;j>=0;j--){
     const P=t=>{const i=min(5,floor(t));return xy(PX(i,posteriorP(i,j)),PX(i+1,posteriorP(i+1,j)),t-i)}
     for(let i=1;i<=min(6,now+1);i++){
       const z=min(i,r)
       if(z<i-1)continue
       line(P(i-1),P(z),tint[j],3.4,j===1)
     }
     for(let i=0;i<=now;i++)mark(P(i),j,8)
     tail(t=>P(r*t),1,tint[j],7,.026)
   }
   fade(live(q,17.48,19.44),()=>{
          line(PX(0,.95),PX(6,.95),dim,1.6,true)
     label('95%',1172,PX(0,.95)[1],28,dim)
     for(const i of [3,4])fade(go(r,i-.12,i),()=>{
       const x=PX(i,1)[0],y=posteriorP(i,0)
       line(PX(i,y),[x,104],teal,1.5,true)
       label(pct(y),x,73,31,i===4?wine:teal)
     })
   })
   fade(1-go(q,17.43,17.85),()=>{
     for(let j=0;j<3;j++){
       mark([shift[j]-106,76],j,9)
       label(labels[j],shift[j],76,29,tint[j])
     }
   })
 })
}


const knot=t=>chartPoint(t,state(14,0,t).x)
const clean=measures(14,0)
const fx=i=>[222,499,775,1041][i]
const fpos=(i,v)=>[fx(i),371-96*v]
function compress(g,q){
 const {mark,pair,fade,line,label,dot,curve,tail,arrow,brace}=g
 const rewind=go(q,19.77,20.74)
 const draw=go(q,20.65,21.94)
 const sampleTime=go(q,21.82,22.95)
 const avgTime=go(q,23.65,24.49)
 const scatter=go(q,24.18,24.87),slope=go(q,24.8,25.52)
 const carry=go(q,25.26,26.02)
 const v=state(14,0,18).v
 const pivot=knot(18)
 // Three schedules at the ceiling in the early version. No numerical y scale.
 fade(1-go(q,20.92,21.84),()=>{
   for(let j=0;j<3;j++){
     const path=t=>{
       const y=157+9*j+(130+8*j)*(1-t)**2
       const z=xy(PX(6,posteriorP(6,j)),[147+902*t,y],rewind)
       return xy(z,knot(10+8*t),draw)
     }
     curve(path,scheme[j],3.2,rewind)
     tail(path,rewind,scheme[j],8)
   }
   fade(live(q,20.15,21.23),()=>pair('早期版本示意','Earlier version · illustration',640,80,550,dim,30))
 })
 fade(draw*(1-carry),()=>{
   curve(t=>knot(10+8*t),teal,3.8,draw)
   line([147,314],[1051,314],rail,1.8)
   fade(1-slope,()=>{
     for(let j=0;j<9;j++){
       const p=knot(10+j),a=chartPoint(10+j,0)
       const z=xy([147,314],a,draw)
       const k=go(sampleTime,j/11,(j+3)/11)
       line(z,xy(a,p,k),rail,2,true)
       fade(k,()=>{dot(p,7.8,teal,paper);label(j+10,p[0],534,28,dim)})
     }
     const time=10+8*sampleTime
     const a=knot(time)
     fade(live(q,21.76,23.38),()=>{
       line([a[0],110],[a[0],509],dim,1.6,true)
       tail(t=>knot(10+8*t),sampleTime,wine,8)
     })
     fade(live(q,22.84,24.1),()=>{
       label('x(18) = '+fix(clean[0]),1002,73,34,teal)
       const t=go(q,22.96,23.91)
       arrow([1051,314],[1051,mix(314,pivot[1],t)],teal,4.6)
     })
   })
   fade(avgTime*(1-go(slope,.07,.55)),()=>{
     const z=chartPoint(10,clean[1])[1]
     line([147,z],[1051,z],wine,2.8)
     for(let j=0;j<9;j++){
       const p=knot(j+10),r=[p[0],z]
       const a=xy(p,r,avgTime)
       dot(a,6.7,wine,paper)
       const k=xy(a,p,scatter)
       line(a,k,p[1]<z?teal:B,6.8)
     }
     label('x̄ = '+fix(clean[1]),467,80,34,wine)
     fade(scatter,()=>label('σₓ = '+fix(clean[2]),814,80,34,teal))
   })
   fade(go(slope,.49,.96),()=>{
     const a=plus(pivot,-226,144*v),b=plus(pivot,113,-72*v)
     line(a,b,wine,3)
     line(pivot,[a[0],pivot[1]],dim,1.6,true)
     line([a[0],pivot[1]],a,wine,2.7)
     dot(pivot,8,wine,paper)
     label('0.35 v(18) = '+fix(clean[3]),640,73,36,wine)
   })
 })
 const src=[pivot,chartPoint(13,clean[1]),chartPoint(14,clean[1]+clean[2]),pivot]
 for(let j=0;j<4;j++){
   const a=src[j],o=fpos(j,clean[j]),b=fpos(j,initial.obs[j])
   const k=go(q,25.41+j*.08,25.87+j*.08)
   const t=go(q,26+j*.09,26.58+j*.09)
   const r=xy(a,o,k),p=xy(r,b,t)
   fade(k,()=>{
     const c=field[j]
     line([fx(j),133],[fx(j),475],rail,1.8)
     fade(live(q,25.98,27.14),()=>{
       const gauss=u=>{
         const sigma=(u-.5)*3.2
         return plus(o,-60*exp(-.5*sigma**2),-sigma*noise*96)
       }
       curve(gauss,dim,1.9,1,true)
       if(!j)label('σ = 0.65',640,68,31,dim)
     })
     dot(o,7,paper,teal)
     arrow(r,p,wine,3.5)
     dot(p,8,wine,paper)
     label(c,fx(j),516,29,ink)
     fade(1-go(q,25.98,26.27),()=>label(fix(clean[j],3),fx(j),565,27,teal))
     fade(go(t,.66,.99),()=>label(fix(initial.obs[j],3),fx(j),565,27,wine))
   })
 }
}


export const schedules=[[0,7,14,4,10,2],six.map(z=>z.design),[13,2,10,8,14,5]]
const arm=(j,t)=>[231+895*t,133+j*143+44*sin(t*PI+j*.8)]
const midCol=i=>325+i*259
function schedulesView(g,q){
 const {line,curve,label,pair,fade,tail,dot,mark,arrow,brace}=g
 fade(live(q,26.81,27.64),()=>{
   // Draw the six-drive budget from a single noisy observation vector.
   for(let j=0;j<4;j++){
     const k=go(q,26.81+j*.047,27.4+j*.047)
     const route=t=>plus(xy(fpos(j,initial.obs[j]),arm(0,(j+.5)/6),t),43*sin(t*PI),0)
     curve(route,wine,1.8,k,true);tail(route,k,wine,6)
   }
 })
 const split=go(q,30.67,31.58),rank=go(q,32.61,33.76)
 const collapse=go(q,33.63,34.49)
 for(let j=0;j<3;j++){
   const start=26.79+j,run=go(q,start,start+1.1),col=scheme[j]
   const y=188+j*143,perf=study.perf[j][5]
   const P=t=>arm(j,t)
   fade(go(q,start,start+.36)*(1-collapse),()=>{
     pair(...strat[j],134,y-18,175,col,29)
     fade(1-split,()=>{curve(P,rail,2,run,true);tail(P,run,col,6)})
     for(let d=0;d<6;d++){
       const id=schedules[j][d]
       const k=go(q,start+d*.147,start+.35+d*.147)
       const b=P((d+.5)/6)
       const wave=u=>plus(b,(u-.5)*106,-16*drive(id,10*u))
       fade(k*(1-go(split,.08,.78)),()=>{
         curve(wave,col,3,k)
         label('#'+id,b[0],b[1]+47,25,col)
       })
     }
     fade(live(q,31.78+j*.13,33.08),()=>{
       const v=go(q,31.9+j*.13,32.72+j*.13)
       const P=t=>[1104-t*181,y]
       fade(sin(v*PI),()=>{curve(P,col,2,v,true);tail(P,v,col,5)})
       label(String(20260728+j),1104,y-29,27,col)
     })
     fade(go(q,33.17,33.78),()=>label(perf.correct+' / 210',1104,y,31,col))
   })
   if(split>0)for(let i=0;i<210;i++){
     const a=floor(i/70)
     const x=midCol(a)+(i%14-6.5)*14,py=y+((floor(i/14)%5)-2)*14.5
     const k=go(q,30.75+.0022*i,31.43+.0022*i)
     const z=xy(P((i%6+.5)/6),[x,py],k)
     const wrong=perf.flags[i]==='0',v=go(rank,i/285,i/285+.26)
     const w=xy(z,[347+j*273,317],collapse)
     fade(k*(1-go(collapse,.58,.99)),()=>{
       dot(w,4.35,rail)
       fade(v,()=>{
         if(!wrong)dot(w,5.1,teal)
         else{
           line(plus(w,-5,-5),plus(w,5,5),B,3.1)
           line(plus(w,5,-5),plus(w,-5,5),B,3.1)
         }
       })
     })
   }
 }
 fade(live(q,29.22,30.89),()=>{
   const t=go(q,29.13,30.22)
   const src=[290,558],dest=arm(2,0)
   const P=u=>xy(src,dest,u)
   line(src,dest,dim,2,true)
   tail(P,t,teal,8)
   label('Van der Pol',463,552,30,teal)
   label('θ = ?',675,552,32,wine)
   fade(go(q,29.95,30.64),()=>pair('對照','Comparator',1011,546,266,A,28))
 })
 fade(live(q,31.24,33.98),()=>{
   for(let i=0;i<3;i++)label(labels[i],midCol(i),85,28,tint[i])
   fade(1-go(q,31.83,32.22),()=>label('3 × 70 = 210',640,559,35))
   fade(live(q,31.97,32.92),()=>pair('首個試驗的隨機種子','Seed for first trial',1073,83,310,dim))
   fade(go(q,33.22,33.67),()=>label('210 − 202 = 8',640,559,36,wine))
 })
}
const examples=[[.6,.3,.1],[.9,.05,.05]]
export function areas(k){
 return examples[k].map((p,j)=>({p,error:abs(p-Number(j===0)),area:(p-Number(j===0))**2}))
}
function loss(g,q){
 const {label,line,fade,pair,poly,curve,tail,dot}=g
 const grow=go(q,34.71,35.64),join=go(q,35.71,36.43)
 example(g,1-join,1081,71)
 fade(1-go(join,.02,.61),()=>{
   label('(1, 0, 0)',646,69,36,ink)
   for(const k of [0,1]){
     const y=301+207*k
     const show=go(q,33.88+k*.25,34.45+k*.25)
     fade(show,()=>{
       label(pct(examples[k][0],0),138,y-43,40,teal)
       const W=652
       let from=239
       areas(k).forEach(({p,error},j)=>{
         const x=from
         const t=go(q,34.7+j*.121,35.52+j*.121)
         const a=xy([x,y],[303+j*224,y],t)
         const w=mix(p*W*show,300*error,t)
         const h=mix(30,300*error,t)
         const z=[a,plus(a,0,-h),plus(a,w,-h),plus(a,w,0)]
         poly(z,tint[j]+'56',0);poly([...z,a],tint[j],2)
         fade((k===0||j===0?1:0)*(1-go(t,.09,.41)),()=>label(fix(p,2),a[0]+w*.5,y+36,27,tint[j],max(52,w+12)))
         fade(go(t,.41,.85),()=>label(fix(error,2)+'²',a[0]+w*.5,y+36,30,tint[j]))
         from+=W*p*show
       })
       fade(go(q,35.23,35.78),()=>label(fix(brier(examples[k],0),3),1066,y-32,39,wine))
     })
   }
   fade(grow,()=>label('Brier  =  (p₁ − 1)²  +  p₂²  +  p₃²',620,134,35,wine))
 })
 fade(sin(join*PI),()=>{
   for(let i=0;i<3;i++){
     const r=t=>xy([335+i*224,301],[1039,185+137*i],t)
     curve(r,wine,2,join,true);tail(r,join,scheme[i],7)
   }
 })
 fade(go(join,.43,.91),()=>{
   const origin=157,dx=953/.055
   const k=go(q,35.99,36.56)
   label('Brier',638,77,39)
   for(let j=0;j<3;j++){
     const v=study.perf[j][5].means[1],x=origin+dx*v
     const y=185+j*137,col=scheme[j]
     const x1=mix(1039,x,k)
     line([origin,y],[1127,y],rail,1.8)
     line([origin,y],[x1,y],col,6)
     dot([x1,y],10,col,paper)
     pair(...strat[j],j?660:335,y-51,244,col,29)
     fade(go(k,.84,.99),()=>label(fix(v,5),j?x+79:x-69,y+48,30,col))
   }
   line([origin,153],[origin,523],dim,2)
   label('0',origin,564,30)
 })
}


const libraryX=cloud.map(row=>row.map(v=>v[0]))
const centroids=libraryX.map(avg),mean=avg(centroids)
const spread=libraryX.map((a,i)=>sqrt(avg(a.map(v=>(v-centroids[i])**2))))
export function centreDemo(j,q){
 const u=go(q,37.83,38.82),v=go(q,38.91,39.89)
 const scale=.25+1.08*v
 const c=[-1.57,-.53,.51][j]+.84*u
 return seq(26,i=>c+scale*(i-12.5)/13)
}
const Z=x=>666+x*171
function clouds(g,q){
 const {label,line,mark,brace,fade,pair,arrow,dot}=g
 const toReal=go(q,39.72,40.64),collapse=go(q,40.75,41.48),again=go(q,41.63,42.35)
 const release=go(q,42.58,43.35)
 const join=collapse-again+release
 const y=j=>162+j*133
  const C=j=>mix(avg(centreDemo(j,q)),centroids[j],toReal)
 example(g,1-go(q,39.59,40.07),1120,70)
 for(let j=0;j<3;j++){
   const a=centreDemo(j,q),x=Z(C(j)),z=y(j),col=tint[j]
   const shift=go(q,37.83,38.82)
   const start=go(q,37.01+j*.062,37.72+j*.062)
   const p=[x,z]
   fade(go(start,.31,.94)*(1-go(join,.02,.6)),()=>{
     label(labels[j],153,z,26,col,196)
     const w=Z(C(j)+spread[j])-x
     line([272,z],[1130,z],rail,1.4)
     fade(live(q,37.93,38.9),()=>{
       const old=Z(avg(centreDemo(j,37)))
       arrow([old,z-47],[x,z-47],gold,3)
     })
     fade(toReal*(1-again),()=>{
       brace(x-w,x+w,z+43,col,2.2)
       line([x,z+7],[Z(mean),z+7],col,3.4)
     })
   })
   for(let i=0;i<26;i++){
     const b=Z(mix(a[i],libraryX[j][i],toReal))
     const pt=[b,z+sin(i*2.4)*19]
     const origin=[157+953*study.perf[j][5].means[1]/.055,185+j*137]
     const r=xy(xy(origin,pt,start),[261,182+j*111],join)
     fade((1-join)*start,()=>mark(r,j,5.4))
   }
   fade(start*(1-join),()=>dot(p,11,paper,col,3.8))
 }
 fade(1-go(join,.05,.61),()=>{
   fade(live(q,38.12,39.98),()=>{
     const a=Z(C(0)),b=Z(C(1)),c=Z(C(2))
     brace(a,b,514);brace(b,c,514);label('Δ',.5*(a+b),555,34);label('Δ',.5*(c+b),555,34)
   })
   fade(toReal*(1-again),()=>{
     line([Z(mean),105],[Z(mean),478],wine,2,true)
     label('x(18)',Z(mean),69,33,wine)
     label('Var(between)  /  (Var(within) + 0.65²)',646,551,35)
   })
   fade(again,()=>{
     const t=go(q,42.19,42.77)
     for(let i=0;i<3;i++){
       const [a,b]=pairs[i],color=i?dim:wine
       const path=u=>plus(xy([Z(C(a)),y(a)],[Z(C(b)),y(b)],u),i===1?-51*sin(PI*u):i===0?62*sin(PI*u):0,0)
       g.curve(path,color,i===0?4:2,t,i!==0)
       g.tail(path,t,color,5)
     }
   })
 })
}
const scorePt=d=>[283+351*(d%3),509-800*scores[d].score]
function ranking(g,q){
 const {label,line,fade,dot,pair,arrow,curve,brace,mark,tail}=g
 const s=scores[14],A=go(q,40.81,41.42)-go(q,41.71,42.21)
 const D=go(q,42.84,43.36),sum=go(q,43.64,44.36)
 const toChart=go(q,44.18,44.94)
 const collapse=go(q,46.34,46.91)
 fade((1-toChart)*A,()=>{
   const y0=475
   const avgY=y0-176*s.across
   for(let i=0;i<4;i++){
     const x=202+i*248,h=s.ratio[i]
     const p=xy([261,182+111*(i%3)],[x,y0-176*h],A)
     line([x,y0],[x,p[1]],teal,9);dot(p,8,teal,paper)
     label(field[i],x,524,30)
     label(fix(h,3),x,p[1]-39,29,teal)
   }
   const length=go(q,41.12,41.89)
   line([116,avgY],[116+1016*length,avgY],wine,2.6,true)
   fade(length,()=>label('0.72 × '+fix(s.across,4),640,64,35,wine))
 })
 fade(D*(1-go(toChart,.1,.59)),()=>{
   const y0=171
   for(let i=0;i<3;i++){
     const v=s.comparisons[i],p=[256,y0+i*123]
     const t=go(q,42.96+i*.099,43.39+i*.099)
          const col=i?dim:gold
     fade(1-sum,()=>{
       const b=plus(p,255*v*t,0)
       label(['V–R','V–D','R–D'][i],153,p[1],32,col)
       line(p,b,col,6);dot(b,8,col,paper)
       label(fix(v,3),b[0]+81,b[1],30,col)
     })
   }
   fade(1-sum,()=>label('0.28 × '+fix(s.floor,4),640,531,36,gold))
   fade(sum,()=>{
     const base=[212,334],rat=plus(base,.72*s.across*1700,0)
     const b=plus(rat,.28*s.floor*1700,0)
     line(base,rat,teal,23);line(rat,b,gold,23)
     label('0.72 × '+fix(s.across,4),459,236,38,teal)
     label('0.28 × '+fix(s.floor,4),949,236,38,gold)
     label('S₁₄ = '+fix(s.score,5),642,447,39,wine)
   })
 })
 // Keep the end of the sum in view as it moves to the point for drive 14.
 fade(live(q,44.17,45,.18),()=>{
   const P=t=>plus(xy([212+s.score*1700,334],scorePt(14),t),79*sin(t*PI),0)
   curve(P,teal,2.4,toChart,true)
   tail(P,toChart,teal,10)
 })
 fade(go(toChart,.26,.81)*(1-collapse),()=>{
   line([213,509],[1096,509],dim,2.4)
   line([213,509],[213,94],dim,2.4)
   label('S',132,98,36)
   for(const k of [0,.2,.4]){const y=509-800*k;label(fix(k,1),156,y,26,dim);line([213,y],[1111,y],rail,1,true)}
   for(let i=0;i<3;i++)label('ω = '+fix(designs[i][1]),283+351*i,549,28)
   const focus=go(q,44.83,45.44)
   for(let j=0;j<5;j++){
     const col=j===4?teal:dim
     const value=go(q,44.36+j*.06,44.98+j*.06)
     fade(1-(j===4?0:.63*focus),()=>{
       for(let i=0;i<3;i++){
         const d=3*j+i,p=scorePt(d)
         const origin=[p[0],509]
         const curr=xy(origin,p,value)
         if(i)line(xy([p[0]-351,509],scorePt(d-1),value),curr,col,j===4?3:1.55,true)
         dot(curr,j===4?9:5,col,paper,1.4)
       }
     })
   }
   const x=go(q,44.99,45.97)*2
   const pt=r=>{const i=min(1,floor(2*r));return xy(scorePt(12+i),scorePt(13+i),2*r-i)}
   const a=pt(x/2)
   tail(pt,x/2,wine,8)
   fade(focus,()=>{
     label('A = 1.45',540,72,34,teal)
     for(let j=0;j<3;j++){
       const p=scorePt(12+j)
       fade(1-go(abs(j-x),.26,.58),()=>label(fix(scores[12+j].score,3),p[0],p[1]-46,29,wine))
     }
   })
 })
}


const tolPos=(tol,e)=>[189+223*log10(.001/tol),507-102*(log10(e)+7.5)]
function verify(g,q){
 const {line,curve,mark,dot,fade,tail,label,brace,arrow,pair}=g
 const m=go(q,46.26,47.14)
 const at=scorePt(7)
 const u=go(q,46.65,47.91),crop=go(q,48.29,49.12)
 const P=t=>[183+t*893,294-state(7,0,10+t*8).x*73]
 const ord=go(q,47.75,48.69)
 fade(1-crop,()=>{
   const p=xy(at,P(0),m)
   dot(p,14,teal+'35',teal,3)
   fade(go(m,.68,.96),()=>{
     line([147,294],[1126,294],rail,1.5)
     inkTrace(g,P,u,teal,294)
     label('Van der Pol',321,75,33,teal)
     label(input(7),890,75,33,ink)
     for(let i=0;i<15;i++){
       const x=143+71*i,c=i===7?teal:dim
       const z=[x,508]
       if(i<8&&i/8<=ord)dot(z,9,teal,paper)
       else dot(z,5,paper,c,1.5)
       label(i,x,554,26,c)
     }
     fade(ord,()=>{
       const pos=[143+7*71,508]
       const fn=t=>plus(xy(pos,P(.5),t),87*sin(t*PI),0)
       curve(fn,teal,2.5,ord,true);tail(fn,ord,teal,5)
     })
   })
 })
 const w=go(q,48.69,49.39)
 fade(sin(crop*PI),()=>{
   for(let i=0;i<4;i++){
     const path=t=>xy(P(1-i/8),tolPos(...study.checks[0]),t)
     curve(path,teal,1.6,crop,true);tail(path,crop,teal,6)
   }
 })
 const zoom=go(q,49.95,50.63)*(1-go(q,50.86,51.62))
 const exact=study.checks.map(r=>tolPos(...r))
 const relax=go(q,51.83,52.78)
 fade(w,()=>{
   const points=exact.map((p,i)=>{
     const a=i===2||i===3?[417+380*(i-2),353-(study.checks[i][1]-1.27e-5)*550e6]:p
     return xy(p,a,zoom)
   })
   const shown=2*go(q,48.81,49.98)+go(q,50.08,50.79)+go(q,50.88,51.79)
   fade((1-go(zoom,.09,.65))*(1-go(relax,.01,.55)),()=>{
     line([145,126],[145,512],dim,2);line([145,512],[1107,512],dim,2)
     for(let i=4;i<=7;i++){
       const y=tolPos(1e-3,10**(-i))[1]
       line([145,y],[1093,y],rail,1.25,true)
       label(['10⁻⁴','10⁻⁵','10⁻⁶','10⁻⁷'][i-4],96,y,25,dim)
     }
     pair('容差收緊','Tighter tolerance',524,558,370,ink,26)
     pair('參考容差 10⁻¹⁰','Reference tolerance 10⁻¹⁰',904,166,450,dim,26)
     arrow([718,557],[958,557],dim,3)
     label('‖s − s*‖ / ‖s*‖',374,76,31)
     label('s = ( x(18), x̄, σₓ, 0.35 v(18) )',892,76,31)
   })
   for(let i=0;i<=min(4,floor(shown)+1);i++){
     const p=points[i],k=clamp(shown-i+1),col=i===3?B:teal
     const o=i?points[i-1]:p,pt=xy(o,p,k),other=i<2||i>3
     fade((other?1-zoom:1)*(1-relax),()=>{
       if(i)fade(i===2?1-zoom:1,()=>line(o,pt,col,3.6))
       dot(pt,8,col,paper,2)
     })
   }
   fade(go(zoom,.39,.9),()=>{
     const a=points[2],b=points[3]
     line(a,[b[0],a[1]],rail,2,true)
     arrow([b[0],a[1]],b,B,4)
     label('1.270 × 10⁻⁵',a[0]-61,a[1]-69,34,teal)
     label('1.290 × 10⁻⁵',b[0]+61,b[1]-67,34,B)
     label('5 × 10⁻⁵',a[0],465,29)
     label('1 × 10⁻⁵',b[0],465,29)
     pair('局部放大','Detail',640,81,310,dim)
   })
   fade(go(q,51.41,51.81)*(1-go(relax,.08,.52)),()=>{
     label('7.72 × 10⁻⁸',1068,398,34,teal)
     label('2 × 10⁻⁷',1088,558,28)
   })
 })
 fade(relax,()=>{
   // The other 14 drives are context, not extra numerical checks.
      const o=tolPos(...study.checks[4])
   for(let i=0;i<15;i++){
     const z=xy(o,[190+225*(i%5),148+151*floor(i/5)],relax)
     if(i!==7)dot(z,12,paper,rail,1.8)
     else{
       dot(z,18,teal,paper)
       label('#7',z[0]+59,z[1],32,teal)
     }
   }
   fade(go(relax,.5,.95)*(1-go(q,52.71,53.03)),()=>label('Van der Pol  ·  θ₁',640,548,32,teal))
 })
}


const corners=[[551,128],[212,459],[889,459]]
const region=(j,i)=>{
 const k=15+7*sqrt(i),a=i*2.4
 return plus(corners[j],cos(a)*k,sin(a)*k)
}
function enclosed(g,q){
 const {line,label,fade,mark,dot,curve,tail,pair,poly}=g
 const a=go(q,52.82,53.51),shard=go(q,53.76,54.69)
 const top=study.perf[1][5].means[0]
 const fold=go(q,54.65,55.62),step=go(q,55.92,56.85)
 const confirm=go(q,56.79,57.81)
 const drift=go(q,53.62,54.16)
 const O=[640-360*drift,297],rad=168-12*drift
 const arc=t=>plus(O,rad*sin(t*tau),-rad*cos(t*tau))
 fade(1-go(fold,.05,.55),()=>{
   fade(1-go(shard,.57,1),()=>{
   curve(arc,rail,2)
   curve(arc,teal,14,a*top)
   tail(arc,a*top,teal,8)
   })
   fade(go(a,.81,.98),()=>label('99.2%',O[0],287,55,teal))
   fade(shard,()=>label('210',1009,305,46,wine))
   fade(a,()=>pair('適應策略','Adaptive',O[0],537,371,teal,30))
 })
 for(let i=0;i<210;i++){
   const j=floor(i/70),k=go(q,53.91+.0021*i,54.38+.0021*i)
   const f=i%70,p=plus([666,297],(f%14-6.5)*22,((floor(f/14)%5)-2)*22)
   const z=plus(p,0,(j-1)*119)
   const pt=xy(plus([640,297],168*sin(tau*i/210),-168*cos(tau*i/210)),z,k)
   const end=xy(pt,corners[j],fold)
   fade(k*(1-fold),()=>dot(end,4.8,tint[j]))
 }
 fade(fold*(1-go(confirm,.09,.63)),()=>{
   const col=teal
   const pts=corners.map(c=>xy(O,c,fold))
   poly(pts,teal+'19',0);poly([...pts,pts[0]],teal,2.4,true)
   for(const [j,z] of pts.entries()){
     for(let i=0;i<26;i++)mark(xy(z,region(j,i),fold),j,5.1)
     label(labels[j],z[0],z[1]+(j?92:-79),30,tint[j])
   }
   fade((1-go(step,.02,.52))*go(fold,.24,.77),()=>label('3 × 26 = 78',561,362,35,ink))
   const v=xy(region(0,7),[1089,282],step)
   dot(v,17,paper,wine,3.7)
   fade(step,()=>label('?',v[0],v[1]-64,39,wine))
   fade(go(step,.59,.91),()=>label('Σ p = 1',548,359,36))
 })
 fade(confirm,()=>{
   const fn=(j,t)=>[147+951*t,304-106*sin(t*10+j*.15)]
   for(let j=0;j<3;j++){
     const curveFn=t=>xy(corners[j],fn(j,t),confirm)
     curve(curveFn,tint[j],3.2,confirm)
   }
   for(let i=0;i<=14;i++){
     const t=i/14,p=xy(corners[1],fn(1,t),confirm),obs=plus(p,0,-105*cos(t*8)-39)
     const transient=go(q,57.19+.033*i,57.48+.032*i)*go(confirm,t-.1,t)
     fade(transient,()=>{
       line(p,xy(p,obs,transient),wine,2.2,true)
       dot(xy(p,obs,transient),7,ink,paper)
     })
   }
   example(g,1,1086,79)
 })
}
export function labProjection(design,time){
 const {rows,gaps,span}=sample(design,time)
 const ys=rows.map(a=>chartPoint(time,a.x)[1])
 const indices=[0,1,2].sort((a,b)=>ys[a]-ys[b])
 return {rows,gaps,span,ys,indices}
}
function together(g,d,t){
 const {mark,dot,fade,arrow,line,label,pair,brace}=g
 const {rows,gaps,span,ys,indices}=labProjection(d,t)
 const x=chartPoint(t,0)[0]
 chart(g,d,t,18)
 const upper=ys[indices[0]],lower=ys[indices[2]]
 line([x,113],[x,521],dim,1.7,true)
 const s=1137
 for(let j=0;j<3;j++){
   const z=[x,ys[j]],r=[s,ys[j]],col=tint[j]
   line(z,r,col,1.88,true)
   mark(z,j,9);mark(r,j,7)
 }
 line([s+25,upper],[s+25,lower],wine,3.8)
 for(const y of [upper,lower])line([s+16,y],[s+36,y],wine,2.8)
 label(input(d),354,67,31)
 label('t = '+fix(t,Number.isInteger(t)?0:1),760,67,33,ink)
 label('Δ = '+fix(span,3),1075,67,33,wine)
 for(let j=0;j<3;j++){
   const p=shift[j],col=tint[j]
   mark([p-134,552],j,9)
   label(labels[j]+'   '+fix(rows[j].x,3),p+4,552,28,col,249)
 }
 }
function closeFilm(g,q){
 const {fade,line,curve,label,mark,pair,dot,tail}=g
  for(let i=0;i<6;i++){
   const d=six[i].design
   const x=252+(i%3)*363,y=205+219*floor(i/3)
   const land=go(q,58.57,59.21)
   const P=t=>xy([x+247*(t-.5),y-51*drive(d,t*11)],chartPoint(10+t*8,state(13,i%3,10+t*8).x),land)
   const k=go(q,57.68+i*.12,58.17+i*.12)
   fade(k*(1-land),()=>{
     curve(P,tint[i%3],3.1,k);tail(P,k,tint[i%3],7)
     label('#'+d,x,y+109,29,dim)
   })
 }
 const v=go(q,58.91,59.99),d=q<60.04?13:q<60.44?12:q<60.76?13:14
 const t=10+6*v+2*go(q,60.96,61.87)
 const show=go(q,61.62,62.28)-go(q,62.65,63.33)
 fade(sin(show*PI),()=>{
   for(let j=0;j<3;j++){
     const start=chartPoint(18,state(14,j,18).x)
     const end=[214,459-3.83*(study.perf[j][0].correct-120)]
     const f=t=>plus(xy(start,end,t),0,(65-65*j)*sin(t*PI))
     curve(f,scheme[j],2,show,true);tail(f,show,scheme[j],9)
   }
 })
 fade(go(q,58.89,59.26)*(1-go(show,.14,.54)),()=>{
   const current=q<62.63?t:10+8*go(q,62.69,64)
   together(g,d,current)
   if(q>=60.04&&q<61.04){
     // Retain the last true shape as the new design is selected.
     const prev=q<60.44?13:q<60.76?12:13
     const start=q<60.44?60.04:q<60.76?60.44:60.76
     const extent=1-go(q,start,start+.28)
     for(let j=0;j<3;j++)fade(extent*.36,()=>curve(u=>{
       const z=10+8*u
       return chartPoint(z,state(prev,j,z).x)
     },tint[j],2.9,1,true))
   }
 })
 fade(go(show,.32,.84),()=>{
   const m=go(q,61.82,62.57)
   for(let j=0;j<3;j++){
     const values=study.perf[j],col=scheme[j]
     const P=t=>[214+161*t,459-3.83*(values[t].correct-120)]
     const a=m*5
     for(let i=0;i<6;i++){
       const p=P(i),k=clamp(1+a-i)
       if(i&&k>0)line(P(i-1),xy(P(i-1),p,k),col,3.1,j===1)
       fade(k,()=>mark(p,j,8,col))
       if(j===0)label(i+1,p[0],523,27)
     }
     const y=[410,329,211][j]
     pair(...strat[j],129,y,159,col,25)
     line([176,y-23],P(0),col,1.8,true)
     fade(go(m,.86,1),()=>{
       const yy=[235,163,85][j]
       line(P(5),[1051,yy],col,1.8,true)
       label(values[5].correct+' / 210',1133,yy,29,col)
     })
   }
   line([214,461],[1019,461],rail,2)
   pair('模擬輪次','Simulation round',640,559,378,dim,26)
 })
}
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params)return together(g,s.params.design,s.params.time)
 const q=starts[s.chapter]+s.cue+s.u
 if(q<7.26)swing(g,q)
 if(q>6.64&&q<8.5)g.fade(live(q,6.64,8.5,.49),()=>phaseDrive(g,q))
 if(q>7.88&&q<10.45)g.fade(go(q,7.88,8.41)*(1-go(q,9.87,10.45)),()=>driveFan(g,q))
 if(q>9.82&&q<17.03)g.fade(go(q,9.82,10.12),()=>predictions(g,q))
 if(q>16.23&&q<20.62)g.fade(go(q,16.33,16.93),()=>history(g,q))
 if(q>19.77&&q<27.41)g.fade(go(q,19.77,20.19)*(1-go(q,26.77,27.41)),()=>compress(g,q))
 if(q>26.79&&q<34.49)schedulesView(g,q)
 if(q>33.75&&q<37.78)g.fade(go(q,33.75,34.26)*(1-go(q,36.84,37.54)),()=>loss(g,q))
 if(q>37&&q<43.36)clouds(g,q)
 if(q>40.82&&q<47.16)ranking(g,q)
 if(q>46.2&&q<53.46)g.fade(go(q,46.2,46.57)*(1-go(q,52.7,53.46)),()=>verify(g,q))
 if(q>52.8&&q<58.72)g.fade(go(q,52.8,53.32)*(1-go(q,57.79,58.29)),()=>enclosed(g,q))
 if(q>57.68)closeFilm(g,q)
}
