// A total loses a direction. The same direction reappears as a
// diagonal slice, a pair of projections and a deliberately loose box.
import {sample as d,unit as clamp,seq,mix,at,split,section,cloud,gain,ranks,quantile,slices,population,clipOne,sum} from './data-model.mjs'
export const nativePalette=true
export const offsets=[0,8,15,21,29,41,50,57,66,72]
const {sin,cos,PI,min,max,abs,sqrt,hypot,round,floor,ceil}=Math,tau=PI*2
const green='#365E4A'
const paper='#FBF6E9',ink='#231F23',wine='#7A1E3A',gold='#875607',purple='#494A90',teal='#086C70',blue='#135E82',lineGrey='#A99D8D',ash='#64565C',pale='#DBCEBB'
const S=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const range=(q,a,b,c,d)=>S(q,a,b)*(1-S(q,c,d))
const slide=(q,...args)=>{
 for(let i=2;i<args.length;i+=2)if(q<args[i])return mix(args[i-1],args[i+1],S(q,args[i-2],args[i]))
 return args.at(-1)
}
const fmt=(n,k=3)=>n.toFixed(k).replace('-','−')
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const blend=(p,z,t)=>p.map((v,j)=>mix(v,z[j],t))
const number=(v,d=2)=>String(Number(v.toFixed(d))).replace('-','−')
const signed=v=>v>0?'+'+number(v):number(v)
const pairRange=(l,r)=>'['+number(l)+', '+number(r)+']'
export const lab={
 chapter:9,title:['固定總數，改變分布','One total, many allocations'],
 intro:['第三區固定為 6。先移動金點，再把報告改成 22、誤差上限改成 1。還有哪些分布符合報告？金點仍在其中嗎？','Fix region 3 at six. Move the gold point. Then try a report of 22 with tolerance 1. Which allocations fit? Does the gold point still qualify?'],
 controls:[
  {key:'shift',label:['由第二區撥給第一區','Transfer from region 2 to region 1'],min:-2,max:2,step:.25,value:0},
  {key:'report',label:['三區合計的報告值','Reported three-region total'],min:14,max:24,step:.5,value:19},
  {key:'error',label:['誤差上限','Error limit'],value:0,options:[[0,'0（精確示例）','0 (exact example)'],[1,'±1','±1'],[5,'±5','±5']]}
 ],
 format(key,v){return key==='shift'?signed(v):number(v)},
 readout({shift,report,error}){
   const z=section(shift,report,error)
   const P='('+number(z.x)+', '+number(z.y)+', 6)'
   if(z.empty)return [P+' 合計 19。這份報告與目前限制沒有交集。',P+' totals 19. The report conflicts with the allowed ranges.']
   const x=pairRange(z.lx,z.hx),y=pairRange(z.ly,z.hy)
   return [P+' 合計 19。金點'+(z.retained?'符合':'不符合')+'報告。第一區範圍 '+x+'，第二區 '+y+'。兩區仍須同時滿足總數限制。',P+' totals 19. The point '+(z.retained?'fits':'misses')+' the report. Region 1 spans '+x+', region 2 spans '+y+'. Both must still satisfy the sum constraint.']
 }
}
function pen(c,lang){
 c.lineCap='round';c.lineJoin='round'
 const fade=(a,f)=>{if(a<.002)return;const p=c.globalAlpha;c.globalAlpha=p*clamp(a);f();c.globalAlpha=p}
 const txt=(s,x,y,n=29,col=ink,w=1010)=>{
  c.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
  c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(String(s),x,y,w)
 }
 const pair=(zh,en,x,y,col=ink,n=28,w=800)=>{
  if(lang!=='en')txt(zh,x,y-(lang==='both'?16:0),n,col,w)
  if(lang!=='zh')txt(en,x,y+(lang==='both'?16:0),lang==='both'?n-2:n,col,w)
 }
 const path=(v,col,w=3,dash=[])=>{
  if(v.length<2)return
  c.beginPath();c.moveTo(...v[0])
  for(let i=1;i<v.length;i++)c.lineTo(...v[i])
  if(!w){c.closePath();c.fillStyle=col;c.fill();return}
  c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.setLineDash([])
 }
 const curve=(f,col,w=3,k=1,d=[],n=150)=>{if(k>.001)path(seq(n+1,i=>f(k*i/n)),col,w,d)}
 const line=(p,z,col=lineGrey,w=2,d=[])=>path([p,z],col,w,d)
 const dot=(p,col,r=7)=>{c.beginPath();c.arc(...p,r,0,tau);c.fillStyle=col;c.fill()}
 const ring=(p,r,col=gold,w=2.6)=>{c.beginPath();c.arc(...p,r,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 const pin=(p,col=gold,r=8,k=0)=>{
  if(k>0)fade(k*.14,()=>dot(p,col,r*2.8))
  dot(p,paper,r+2.2);dot(p,col,r)
  if(k>0)fade(k,()=>ring(p,r+7,col,2.7))
 }
 const arrow=(p,z,col=ink,w=3)=>{
  const r=hypot(z[0]-p[0],z[1]-p[1]);if(r<.001)return
  const x=(p[0]-z[0])*min(.42,14/r),y=(p[1]-z[1])*min(.42,14/r)
  line(p,add(z,.7*x,.7*y),col,w)
  path([z,add(z,x+.45*y,y-.45*x),add(z,x-.45*y,y+.45*x)],col,0)
 }
 const bracket=(x,y,h,col=gold,w=9)=>{
  line([x,y],[x,h],col,3)
  for(const u of [y,h])line([x-w,u],[x+w,u],col,3)
 }
 return {txt,pair,fade,path,curve,line,dot,ring,pin,arrow,bracket}
}

const edge=(g,a,b,c,w=2,d=[])=>{
 const v=[[a[0],a[1]],[b[0],a[1]],b,[a[0],b[1]],a]
 g.path(v,c,w,d)
}
const ray=(g,p,r,t,c,w=3,bow=0)=>{
 const f=k=>add(blend(p,r,k),0,-bow*sin(PI*k))
 g.curve(f,c,w,t,[],46);g.pin(f(t),c,6)
}
const cap=(g,p,r,c,w=3)=>{
 g.line(p,r,c,w)
 for(const z of [p,r])g.line(add(z,0,-9),add(z,0,9),c,2.7)
}
const grape=(j,k)=>[366+274*j,432-32*k]
export const landing=grape(1,4)
export const xy=([a,b])=>[183+102*(a-6),501-102*(b-3)]
export const finalPose=xy([8,5])
const orb=(j,r=211)=>[640+r*cos(-PI/3*2+j*PI/3),310+197*r/211*sin(-PI/3*2+j*PI/3)]
const colors=[wine,teal,purple,wine,teal,purple]
function allocation(g,z,q=null){
 const {fade,line,txt,pair,pin,ring,path,dot,arrow}=g
 const still=q===null,short=!still&&q<9
 const A=xy([z.x,z.y])
 const t=still?1:short?S(q,4.92,5.59):S(q,28.97,29.59)
 const current=still||q>=72
 const clues=current?1:short?0:range(q,29.32,29.68,35.12,35.5)
 const shade=current?1:short?0:S(q,34.82,35.65)
 const ink2=z.retained?green:wine
 for(let i=0;i<=4;i++){
   line(xy([6+i,3]),xy([6+i,7]),pale,1.5)
   line(xy([6,3+i]),xy([10,3+i]),pale,1.5)
   txt(6+i,xy([6+i,3])[0],536,25,wine)
   txt(3+i,142,xy([6,i+3])[1],25,teal)
 }
 txt('I₁',638,501,32,wine);txt('I₂',184,54,30,teal)
 const square=z.square.map(xy)
 path([...square,square[0]],ash,2)
 const v=z.band.map(xy)
 if(v.length){
    if(z.error>0)fade(.14,()=>path(v,green,0))
    for(const [j,e] of z.edges.entries()){
      if(!e.length||j===1&&!z.error)continue
      const [a,b]=e.map(xy)
      line(a,blend(a,b,t),green,z.error===0?4.4:3)
      dot(a,green,4.8);dot(blend(a,b,t),green,4.8)
    }
    if(shade>0){
      const p=z.box.map(xy)
      fade(shade,()=>{
        path([...p,p[0]],purple,2.8,[9,7])
        const a=xy([z.lx,3]),b=xy([z.hx,3])
        cap(g,add(a,0,72),add(b,0,72),wine,5)
        g.bracket(93,xy([6,z.ly])[1],xy([6,z.hy])[1],teal)
      })
    }
 }
 const h=short?1:still?1:q<70?1-S(q,35.13,35.49):1
 fade(h,()=>{
   line(A,xy([z.x,3]),wine,2.2,[4,5])
   line(A,xy([6,z.y]),teal,2.2,[4,5])
   pin(A,gold,9.5,1)
   if(!z.retained)ring(A,25,wine,3)
 })
 if(short){
   txt('I₁ + I₂ = 13',907,235,38,green)
   txt(number(z.x,1)+' + '+number(z.y,1)+' + 6 = 19',909,341,34,ink)
   return
 }
 fade(clues,()=>{
   txt(number(z.x)+' + '+number(z.y)+' + 6 = 19',915,121,34,gold,466)
   })
 fade(short?0:current?1:range(q,29.03,29.47,36.84,37.06),()=>{
     const tag=z.error?' ± '+number(z.error):''
     txt('I₁ + I₂ + 6 = '+number(z.report)+tag,924,211,31,green,525)
 })
 if(current){
   if(!z.empty){
     txt('I₁  ∈  '+pairRange(z.lx,z.hx),918,312,32,wine)
     txt('I₂  ∈  '+pairRange(z.ly,z.hy),918,376,32,teal)
   }else txt('∅',918,348,57,wine)
   pair(z.empty?'無可行分布':z.retained?'金點符合報告':'金點在帶外',z.empty?'Empty intersection':z.retained?'Gold point retained':'Gold point excluded',919,498,ink2,30)
   return
 }
 fade(range(q,30,30.39,32.83,33.19),()=>{
   txt('I₂ ∈ [3, 7]',912,299,32,teal)
   const a=S(q,30.83,31.79),x=13-(3+4*a)
   pin(xy([x,13-x]),teal,6.5,1)
   fade(S(q,31,31.43),()=>{
     txt('13 − 7  ≤  I₁  ≤  13 − 3',917,384,31,wine)
     const t=S(q,31.54,32.87)
     cap(g,[183,571],[183+408*t,571],wine,5)
     fade(t,()=>txt('6 ≤ I₁ ≤ 10',916,480,34,wine))
   })
 })
 fade(range(q,33.21,33.75,36.8,37.19),()=>{
   txt('I₁  ∈  '+pairRange(z.lx,z.hx),912,314,33,wine)
   txt('I₂  ∈  '+pairRange(z.ly,z.hy),912,387,33,teal)
   fade(S(q,35.32,36.31),()=>{
     const p=xy([z.lx,z.ly]),u=S(q,35.31,36.84)
     const v=xy([9,6])
     line(v,blend(v,p,u),purple,3.4,[5,5]);pin(blend(v,p,u),purple,7,1)
     txt('8 + 5 + 6 < 21',910,481,32,purple)
   })
 })
}
function first(g,q){
 const {fade,path,pin,dot,txt,line,ring,curve}=g
 const turn=S(q,4.57,5.14)
 const u=slide(q,0,0,.8,.45,1.6,0,2,0,3.67,2,4.35,2,5.13,2,5.89,-2,6.32,0)
 const climb=(j,t)=>{
   const from=grape(1,4-j),to=grape(0,8+j)
   return add(blend(from,to,t),0,-(176-47*j)*sin(PI*t))
 }
 const count=Number(u>.5)+Number(u>1.5)
 fade(1-S(q,4.56,4.86),()=>{
   for(let j=0;j<3;j++){
     const p=grape(j,0)
     line(add(p,-53,25),add(p,53,25),colors[j],3.6)
     for(let i=0;i<[8,3,6][j];i++)dot(grape(j,i),colors[j],11.6)
     txt([8+count,5-count,6][j],p[0],504,36,colors[j])
     fade(range(q,.71,1.39,4.26,4.58),()=>txt('I'+['₁','₂','₃'][j],p[0]-62,p[1]-58,29,colors[j]))
     fade(range(q,3.75,4.16,4.56,4.89),()=>{
       const high=[10,7,8][j]
       g.bracket(p[0]+52,grape(j,high-1)[1],grape(j,high-5)[1],colors[j])
       txt('±2',p[0]+99,grape(j,high-3)[1],26,colors[j])
     })
   }
   for(let j=0;j<2;j++){
     const h=clamp(u-j)
     if(h>0&&h<1)curve(t=>climb(j,t),gold,2,h,[],48)
     pin(climb(j,h),gold,11,j===0?1:.32)
   }
   const v=S(q,.01,.76)
   for(const i of [-1,1])line([640+i*53,565],[640+i*(53+225*v),565],gold,3.2)
   txt('19',640,562,42,ink)
   fade(S(q,2.82,3.51)*(1-S(q,4.51,4.79)),()=>{
     txt('−2',640,209,32,teal)
     txt('+2',366,81,32,wine)
   })
 })
 if(turn>0)fade(S(q,4.81,5.14),()=>allocation(g,section(u),q))
 if(turn>0&&turn<1){
   // The nineteen dots themselves stretch into the diagonal.
   fade(range(turn,0,.27,.7,1),()=>{
     for(let i=0;i<19;i++){
       const f=i/18
       const seed=i<10?grape(0,i):i<13?grape(1,i-10):grape(2,i-13)
       const point=xy([6+4*f,7-4*f])
       dot(add(blend(seed,point,turn),0,-32*sin(PI*turn)),green,7.5-3*turn)
     }
   })
   pin(add(blend(grape(0,8),xy([10,3]),turn),0,-81*sin(PI*turn)),gold,8,1)
 }
}
function gather(g,q){
 const {pin,pair,fade,line,txt,dot,ring}=g
 const h=S(q,5.95,6.59),arc=S(q,7.47,8.48)
 if(q<6.59)fade(1-h,()=>first(g,min(q,6.29)))
 const v=slide(q,6.9,0,7.45,2,7.96,0)
 const r=split(v)
 fade(h,()=>{
   for(let i=0;i<6;i++){
     const origin=i<3?xy([8,5]):[976,303]
     const row=[167+188*i,263]
     const p=blend(blend(origin,row,S(q,5.97,6.78)),orb(i),arc)
     const pinch=1-S(arc,.13,.42)
     fade(1-S(arc,.6,1),()=>{
       const f=pinch*S(q,6.16,6.74)
       ring(p,7+41*f,colors[i],2.3)
       if(f<1)fade(1-f,()=>dot(p,colors[i],4.7))
       fade(S(q,6.32,6.73)*(1-S(arc,.16,.35)),()=>txt(number(r[i],1),...p,31,colors[i]))
     })
   }
   for(let j=0;j<2;j++){
    const x=355+564*j
    fade(range(q,6.46,6.91,7.49,7.75),()=>{
      cap(g,[x-224,355],[x+224,355],green,3)
      txt(j?16:19,x,412,35,green)
      const f=S(q,6.52,7.2)
      line([x,449],blend([x,449],[640+(j?49:-49),534],f),gold,3)
    })
   }
   fade(range(q,6.73,7.06,7.55,7.84),()=>txt(35,640,536,42,gold))
 })
}

function people(g,q){
 const {pin,pair,fade,line,txt,dot,arrow,curve,ring}=g
 const enter=S(q,7.61,8.5)
 if(q<8.5)fade(1-S(q,8.18,8.5),()=>gather(g,q))
 const k=slide(q,8.1,0,9.3,5,11.95,66,12.85,120)
 const pop=seq(6,i=>at(d.pop.map(row=>row[i]),k))
 fade(enter,()=>{
   for(let i=0;i<6;i++){
     const p=orb(i),r=orb((i+1)%6)
     const u=blend(p,r,.21),v=blend(p,r,.79)
     const flow=slide(q,8.12,0,10.12,.5,11.6,1,12.99,1.96,14.92,2.5)+i/6
     const hz=flow%1
     line(p,blend(p,r,enter),pale,2.2)
     const source=pop[i]>pop[(i+1)%6]
     const from=source?u:v,to=source?v:u
     const h=abs(pop[i]-pop[(i+1)%6])
     fade(.33+.67*min(1,h/70),()=>{
       arrow(from,to,i===0?gold:green,2.3)
       pin(blend(from,to,hz),i===0?gold:green,i===0?6:4)
     })
   }
   for(let i=0;i<6;i++){
     const p=orb(i),c=colors[i]
     dot(p,paper,45)
     ring(p,34+(pop[i]-900)*.05,c,3.2)
     fade(S(q,8.08,8.31),()=>txt(i+1,...p,28,c))
     const x=p[0]+(p[0]>640?119:-119)
     fade(S(q,8.34,8.92),()=>txt(fmt(pop[i],1),x,p[1],25,c))
   }
   fade(range(q,8.29,8.94,12.57,12.89),()=>{
     txt('Nᵢ = Sᵢ + Iᵢ + Rᵢ',640,274,32,ink)
     fade(range(q,9.04,9.48,10.24,10.82),()=>{
       const t=S(q,9.39,10.61)
       for(let i=0;i<3;i++){
         const p=[556+84*i,354]
         ring(p,26,colors[i],2.5)
         txt(['S','I','R'][i],...p,26,colors[i])
         if(i<2)pin(add(p,31+21*t,0),gold,4.7)
       }
     })
     fade(range(q,10.69,11,11.82,12.12),()=>{
       txt('1 → 2   (−δ, +δ)',640,356,31,gold)
       const p=add(orb(0),0,-44),z=add(orb(1),0,-44),h=S(q,10.85,11.89)
       g.curve(t=>add(blend(p,z,t),0,-32*sin(PI*t)),gold,2.6,h)
       pin(add(blend(p,z,h),0,-32*sin(PI*h)),gold,7.4,1)
     })
     fade(S(q,12.12,12.34),()=>txt('Σ Nᵢ = 6,000',640,354,33,green))
   })
   fade(S(q,12.93,13.18),()=>{
     const a=slide(q,12.95,0,13.63,.5,14.29,-.5,14.94,0)
     txt('Sᵢ',544,261,31,wine);txt('Iᵢ',736,261,31,teal)
     for(let j=0;j<2;j++){
       const x=543+194*j,y=354+(j?-1:1)*a*85
       line([x-42,423],[x+42,423],ash,2)
       line([x,410],[x,y],colors[j],27)
     }
     const w=clamp(a+.5)
     pin([mix(545,735,w),318-16*sin(w*PI)],gold,7.2,1)
     txt('±0.5',640,396,27,gold)
   })
 })
}
// One carrier moves right on the receipt clock, then back to the
// measurement clock. These are model days on the horizontal axis.
const graph=(t,y)=>[132+t*42,510-y*.49]
const truePoint=t=>graph(t,at(d.group,t))
function dates(g,q){
 const {fade,txt,pair,line,dot,pin,arrow,curve,ring,path}=g
 const h=S(q,14.79,15.48)
 if(q<15.48)fade(1-h,()=>people(g,min(q,14.96)))
 if(h<1)pin(add(blend(orb(0),truePoint(0),h),0,-41*sin(PI*h)),gold,7,1)
 const day=slide(q,15.09,0,16.01,15,17.28,15,18.62,20)
 const flight=slide(q,17.1,15,17.94,20,18.91,20,19.66,15)
 const observed=d.y[15],point=graph(flight,observed)
 fade(h,()=>{
   line(graph(0,0),graph(24,0),ash,2.6)
   for(let j=0;j<=23;j++){
     const p=graph(j,0)
     line(p,add(p,0,j%5?7:13),ash,1.8)
     if(j%5===0)txt(j,p[0],553,26,ash)
   }
   pair('日','Day',1181,523,ash,25)
   const v=seq(ceil(day),j=>truePoint(j))
   v.push(truePoint(day))
   path(v,wine,4.6)
   for(const p of v)dot(p,wine,4.7)
   pin(truePoint(day),wine,8,1)
   fade(range(q,15.15,15.61,16.62,17.04),()=>{
      txt('I₁ + I₂ + I₃',382,112,36,wine)
      txt('r = 0',382,179,29,ash)
   })
   fade(S(q,15.93,16.24),()=>{
     const p=truePoint(15)
     line(p,graph(15,0),wine,2,[4,6])
     dot(p,wine,7)
     txt(fmt(d.group[15],2),625,356,28,wine)
   })
   fade(S(q,16.39,16.87),()=>{
     const tip=add(point,0,-16-80*S(q,16.31,16.99))
     line(add(point,0,-13),tip,green,2.5,[5,5])
     ring(point,13,green,3)
     pin(tip,gold,6.2,1)
     fade(1-S(q,17.02,17.31),()=>txt(fmt(observed,2),867,212,29,green))
     fade(range(q,16.81,17.19,18.93,19.24),()=>{
       const x=501
       txt('e ≈ +4.94',x,164,30,green)
       cap(g,[x-116,220],[x+116,220],teal,3.6)
       pin([x+116*(observed-d.group[15])/5,220],gold,7,1)
       txt('−5',x-116,267,25,teal);txt('+5',x+116,267,25,teal)
     })
     const t=slide(q,17.16,15,17.91,20,18.91,20,19.66,15,20.83,20)
     const m=graph(15,0)[0],X=graph(t,0)[0]
     if(t>15.005){
       arrow([q>19.83?m:graph(q<18.92?15:20,0)[0],85],[X,85],green,3.3)
     }
     txt('15',m,51,29,green);txt('20',graph(20,0)[0],51,29,green)
     fade(S(q,18.06,18.54),()=>{
       line(truePoint(20),graph(20,0),lineGrey,2,[5,6])
       txt(fmt(d.group[20],2),1055,158,28,wine)
     })
     fade(S(q,19.78,20.04),()=>{
       const from=[m,430],to=[X,430]
       arrow(from,to,green,3)
       pin(to,gold,6.3)
       txt('d = 5',858,473,28,green)
     })
   })
 })
}

const reg=(day,y)=>[118+1044*day/120,502-1.41*y]
const actual=t=>reg(t,at(d.reg1,t))
function profile(g,day,a=1){
 const {path,line,pin,txt,dot,fade}=g
 const X=seq(ceil(day),j=>j).concat([day])
 const lo=X.map(j=>reg(j,at(d.enkf.lo,j))),hi=X.map(j=>reg(j,at(d.enkf.hi,j)))
 line(reg(0,0),reg(120,0),ash,2.2)
 fade(.2*a,()=>path([...lo,...hi.slice().reverse()],teal,0))
 fade(a,()=>{path(lo,teal,2.4);path(hi,teal,2.4)})
 path(X.map(actual),wine,3.7)
 pin(actual(day),gold,7,1)
 for(let j=0;j<=120;j+=20){
   const p=reg(j,0)
   line(p,add(p,0,12),ash,2)
   txt(j,p[0],542,25,ash)
 }
}
const coords=c=>[640+(c.x-19)*85,421-63*(c.y-6)]
function ensemble(g,q){
 const {line,path,txt,pair,fade,pin,dot,ring,arrow}=g
 const h=S(q,20.86,21.63)
 if(q<21.63)fade(1-S(q,20.86,21.14),()=>dates(g,min(q,20.93)))
 if(h<1)pin(add(blend([972,430],coords(cloud[104]),h),0,-112*sin(PI*h)),gold,7,1)
 const t=S(q,21.11,22.57),r=S(q,24.06,25.77)
 const sorted=S(q,26.97,27.63)
 const calm=range(q,25.8,26.18,26.75,27.06)
 const back=S(q,27.79,28.34)
 fade(S(q,21.09,21.57)*(1-back),()=>{
   fade((1-sorted)*(1-calm),()=>{
     line([116,496],[1162,496],ash,2.1)
     line([116,141],[116,496],ash,2.1)
     txt('I₁',79,237,29,wine)
     txt('Σ I',1194,499,28,green)
     for(let i=14;i<=24;i+=2)txt(i,640+(i-19)*85,535,26,ash)
   })
   fade(1-calm,()=>{
     pair('示意','Sketch',214,63,ash,24)
     fade(1-sorted,()=>txt('N = 500',1027,62,31,green))
     const G=range(q,22.88,23.58,24.01,24.52)
     for(const [i,u] of cloud.entries()){
       const z=u.y+u.adjust*r
       const from=blend([952,427],coords(u),t)
       const a=[from[0],from[1]-63*u.adjust*r]
       const p=blend(a,[201+169*(u.y+u.adjust-6),337+(i%17-8)*5],sorted)
       const c=i===104?gold:i%3?green:teal
       fade(.61,()=>dot(p,c,3.45))
     }
     fade(G,()=>{
       const v=S(q,22.95,23.85)
       const f=k=>coords({x:14+10*k,y:8+(10*k-5)/3})
       line(f(0),f(v),wine,3.3)
       pin(f(v),gold,8,1)
     })
     fade(range(q,23.93,24.34,25.87,26.18),()=>{
       const X=640+2*85
       line([X,127],[X,492],purple,2.6,[5,5])
       txt('y = 21',X,94,28,purple)
       for(const i of [11,42,202,279,287,337,445,491]){
         const u=cloud[i],p=coords(u),z=add(p,0,-63*u.adjust*r)
         arrow(p,z,wine,2.5)
         pin(z,gold,5.6)
       }
       fade(range(q,24.11,24.38,24.83,25.06),()=>txt('K ≈ '+fmt(gain),448,62,32,wine))
       fade(range(q,25.06,25.26,25.62,25.80),()=>txt('Var = 1 / 3',448,62,32,wine))
     })
     fade(sorted,()=>{
       const v=S(q,27.34,27.89)
       const a=201+169*(quantile(.025)-6),b=201+169*(quantile(.975)-6)
       cap(g,[a,434],[b,434],teal,4)
       for(const [x,t]of[[a,'2.5%'],[b,'97.5%']]){
         line([x,434],[x,337-v*62],teal,2.7,[4,6]);txt(t,x,487,29,teal)
       }
       txt('95%',640,187,43,wine)
       
     })
   })
   fade(calm,()=>{
     // Euclidean projection onto the nonnegative two-coordinate face.
     const a=[410,459],b=[777,92]
     line(a,b,green,4.5)
     line(a,[892,459],ash,2);line([410,94],[410,459],ash,2)
     // Local (S,I) slice with R fixed. Its perpendicular foot in
     // Cartesian count coordinates lies on the feasible segment.
     const end=[690,179],out=[885,374]
     line(end,out,lineGrey,2,[5,5]);dot(out,wine,7.5)
     const now=blend(out,end,S(q,26.07,26.86))
     arrow(out,now,gold,3.7);pin(now,gold,8,1)
     txt('S + I = N',953,136,33,green)
     txt('R = 0',953,194,27,ash)
     txt('S',936,459,30,ink);txt('I',410,54,30,ink)
   })
 })
 if(back>0)fade(back,()=>{
   const t=slide(q,27.79,0,28.22,15,28.53,15,28.97,23)
   profile(g,t)
   txt('I₁',92,84,34,wine)
   fade(S(q,28.21,28.47),()=>{
     const x=reg(15,0)[0]
     line([x,336],[x,466],gold,2.2,[5,5])
     const f=q>29?1:S(q,28.19,28.91)
     const y=n=>340-(n-118.55)*115
     const py=y(d.reg1[15]),ey=y(d.enkf.lo[15])
     arrow([733,ey],[733,135],teal,3.2);line([719,ey],[747,ey],teal,3.5);pin([733,py],wine,8,1)
     txt('≈ ×82',847,149,27,ash)
     line(actual(15),[703,py],lineGrey,2,[5,5])
     txt('t = 15',562,145,29,ash)
     txt('118.70',859,ey-19,29,teal)
     txt('118.55',859,py+26,29,wine)
     fade(f,()=>ring([733,py],19,wine,2.7))
   })
 })
}
function geometry(g,q){
 const {fade,pin,line}=g
 const h=S(q,28.96,29.56)
 if(h<1)fade(1-S(q,28.96,29.23),()=>ensemble(g,min(q,28.99)))
 const m=slide(q,29,2,30.73,0,31.91,0,32.82,2,33.84,0)
 const e=S(q,33.02,33.95),y=19+3*S(q,34.02,34.93)
 fade(S(q,29.18,29.55),()=>allocation(g,section(m,y,e),q))
 if(h<1)pin(add(blend([733,340],xy([8+m,5-m]),h),0,-88*sin(PI*h)),gold,7,1)
}

function tube(g,q){
 const {fade,line,path,pin,txt,pair,ring}=g
 const turn=S(q,36.91,37.63)
 if(q<37.63)fade(1-S(q,36.91,37.24),()=>geometry(g,min(q,36.94)))
 const start=blend(xy([8,7]),[212,319],turn)
 const end=blend(xy([10,5]),[266,392],turn)
 const show=range(q,37.12,37.87,38.51,38.92)
 fade(S(q,36.91,37.19),()=>{
   edge(g,start,end,wine,3.4)
   const T=S(q,37.22,38.02)
   fade(show,()=>{
     const f=(u,t)=>[mix(237,990,t),mix(323,390,u)-(40+151*4*u*(1-u))*sin(PI*t)]
     for(const s of [0,.25,.5,.75,1]){
       const z=t=>f(s,t),c=s===0||s===1?green:gold
       g.curve(z,c,3.3,T);pin(z(T),c,6,s===.5?1:0)
     }
     fade(1-S(q,38.23,38.51),()=>pair('示意','Sketch',1048,102,ash,24))
   })
   fade(S(q,38.15,38.66),()=>{
     const box=[117,89],corner=[1047,445]
     const t=S(q,38.13,38.78)
     const boxStart=blend(start,box,t),boxEnd=blend(end,corner,t)
     edge(g,boxStart,boxEnd,green,3,[8,6])
     txt('Y',1199,104,32,green)
     const h=slide(q,38.55,0,39.16,1,39.45,1,39.89,.5,40.13,.5,40.86,.5)
     const a=336*h
     const right=266+887*h,top=319-242*h
     const hull=[[212,319],[212,392],[266,392],[right,392-60*h],[right,top],[212+412*h,top]]
     const ok=top>89&&right<1047
     const col=ok?teal:wine
     fade(.12,()=>path(hull,col,0))
     path([...hull,hull[0]],col,2.8)
     // [0,h] times each interval separately gives a full rectangular enclosure.
     edge(g,[212,top],[right,392],col,2.6,[6,6])
     const addSpace=11*S(q,40.03,40.88)
     const p=[212+412*h-addSpace,top-addSpace],r=[right+addSpace,392-60*h+addSpace]
     edge(g,p,r,col,3.5)
     pin([right,top],gold,7,1)
     txt('B',178,356,29,wine)
     fade(range(q,38.71,39.1,39.91,40.21),()=>txt(ok?'B + [0,h] F(Y)  ⊂  int(Y)':'B + [0,h] F(Y)  ⊄  int(Y)',640,531,34,col))
     fade(S(q,40.16,40.43),()=>{
       for(const [w,x] of [[-1,212+412*h],[1,right]]){
         g.arrow([x,359],[x+w*addSpace*3,359],gold,3.4)
       }
       pair('向外捨入','Round outward',640,533,wine,27)
     })
   })
 })
}
const hit=(i,j)=>d.enkf.mask[i][j]==='1'
const onGrid=(i,j,k)=>[119+8.64*j,mix(513,128+i*66,k)]
function score(g,q){
 const {fade,txt,pair,line,dot,pin,path,ring}=g
 const t=S(q,40.86,41.5),day=slide(q,40.86,0,41.95,44,42.86,120)
 if(q<41.5){
   fade(1-S(q,40.86,41.09),()=>tube(g,min(q,40.93)))
   pin(add(blend([709.5,198],actual(day),t),0,-54*sin(PI*t)),gold,7.2,1)
 }
 const fold=S(q,42.91,43.69),summary=S(q,45.17,46.6)
 const test=range(q,43.5,44.21,45.14,45.57)
 const port=n=>[145+20.2*n,464]
 const height=n=>245*(d.enkf.hits[n]-520)/200
 const top=n=>[port(n)[0],464-height(n)]
 fade(S(q,41.03,41.49),()=>{
   fade(1-fold,()=>profile(g,day))
   fade(1-summary,()=>{
     const show=S(q,44.02,44.89)
     const x=118+1044*show
     for(let i=0;i<6;i++){
       const m=i?S(q,42.94+.11*i,43.27+.11*i):S(q,41.83,42.18)
       fade(m,()=>{
         if(i===0&&q<42.4&&m<1)return
         for(let j=0;j<min(120,floor(day));j++){
           const good=hit(i,j),p=onGrid(i,j,fold)
           const z=blend(p,top(0),summary)
           if(good)dot(z,test&&p[0]>x?lineGrey:green,3.65)
           else{
             line(add(z,-3,-5),add(z,3,5),wine,2.4)
             line(add(z,-3,5),add(z,3,-5),wine,2.4)
           }
         }
         fade(S(fold,.41,.80)*(1-S(q,45.03,45.29)),()=>txt(i+1,76,onGrid(i,0,fold)[1],25,ink))
       })
     }
     fade(fold,()=>{
       txt('6 × 120 = 720',640,58,32,ink)
       const p=blend(onGrid(0,6,1),top(0),summary)
       fade(S(q,44.87,45.34),()=>{ring(p,16,gold,3);ring(p,21,wine,1.8)})
       fade(test,()=>line([x,95],[x,496],gold,2.7))
       fade(S(q,43.96,44.26),()=>{
         const n=d.enkf.mask.reduce((s,row)=>s+row.slice(0,ceil(120*show)).split('1').length-1,0)
         txt((q>=44.92?642:n)+' / 720',634,556,36,green)
       })
     })
   })
   fade(summary,()=>{
     line([119,464],[1168,464],ash,2)
     const perfect=top(0)[1]+height(0)-245
     line([119,perfect],[1168,perfect],green,2.8,[7,5])
     txt('720',73,perfect,25,green)
     txt('520',73,464,25,ash)
     const rise=S(q,47.83,48.85)
     for(let j=0;j<50;j++){
       const v=S(q,45.7+.018*j,46.12+.018*j)
       const p=blend(port(j),top(j),v)
       line(port(j),p,teal,4)
       dot(p,teal,5)
       fade(S(q,47.74+j*.012,48.1+j*.012),()=>dot([p[0],perfect],wine,5.3))
     }
     fade(range(q,46.36,46.91,48.46,49.02),()=>{
       const y=464-245*(720*d.enkf.coverage-520)/200
       const u=S(q,46.81,47.78)
       line([118,y],[118+1044*u,y],gold,3.5);pin([118+1044*u,y],gold,6.3)
       txt('94.05%',640,97,40,gold)
     })
     fade(1-S(q,48.32,48.53),()=>txt('EnKF',176,528,30,teal))
     fade(S(q,48.32,48.85),()=>{
       txt('EnKF    0 / 50',344,539,32,teal)
       pair('外框','Box',827,534,wine,26);txt('50 / 50',941,539,32,wine)
       const x=145+990*S(q,48.96,49.9)
       pin([x,perfect],wine,6.2,1)
       fade(S(q,49.02,49.36),()=>pair('完整路徑','Complete paths',640,90,ink,29))
     })
   })
 })
}

function widths(g,q){
 const {fade,txt,pair,line,path,pin,dot,arrow,bracket}=g
 const h=S(q,49.76,50.48)
 if(h<1){
   fade(1-S(q,49.76,50.09),()=>score(g,min(49.92,q)))
   const x=145+990*S(q,48.96,49.9)
   const y=195+931*d.enkf.lo[20]/d.pop[20][0]
   pin(add(blend([x,219],[y,229],h),0,-87*sin(PI*h)),gold,7.3,1)
 }
 fade(S(q,50.04,50.44),()=>{
   const left=195,W=931
   const x=t=>left+W*t
   fade(1-S(q,50.84,51.36),()=>{
     const p=20
     const z=S(q,50.07,50.98)
     cap(g,[x(0),317],[x(1),317],ash,3.4)
     txt('N₁(20) ≈ '+fmt(d.pop[p][0],2),640,420,32,ink)
     const y=229
     const a=x(d.enkf.lo[p]/d.pop[p][0]),b=x(d.enkf.hi[p]/d.pop[p][0])
     cap(g,[a,y],[b,y],teal,6)
     for(const k of [a,b])line([k,y+10],[k,317],teal,2,[4,5])
     pin([mix(a,b,z),y],gold,7.3,1)
     txt('U − L',a+14,162,33,teal)
     fade(S(q,50.27,50.72),()=>txt('≈ 2.84%',640,513,31,teal))
   })
   fade(S(q,51.02,51.64),()=>{
     const sep=range(q,52.76,53.46,55.65,56.28)
     const back=S(q,55.71,56.39)
     const k=slide(q,52.84,0,53.41,1,54.28,1,54.6,2,54.74,2,55.01,3,55.74,3,56.4,4)
     const y=209
     const inBetween=(j)=>{
       const n=min(3,floor(k))
       return mix(slices[n][j],slices[n+1][j]??slices[n][j],k-n)
     }
     const m=[0,1].map(inBetween)
     const amount=S(q,50.89,52.41)
     const ticks=[0,.1,.2,.3,.4,.5]
     for(const f of ticks){
       line([x(2*f),y],[x(2*f),444],pale,2)
       txt(round(f*100)+'%',x(2*f),482,24,ash)
     }
     for(const j of [0,1]){
       const a=m[j],col=j?teal:wine
       const long=2*a*amount
       const Y=y+61+j*126
       const end=x(long)
       fade(j?1-back:1,()=>{
         if(j)txt('EnKF',108,Y,27,col)
         else pair('外框','Box',108,Y,col,25)
         line([left,Y],[end,Y],col,9)
         pin([end,Y],col,8.5,1)
         const stop=abs(k-round(k))<.018
         if(stop){
            const target=round(k),v=slices[target][j]
            fade(S(q,51.93,52.43),()=>txt(fmt(v*100,j||target>0&&target<4?3:2)+'%',min(1033,end+122),Y-46,32,col))
         }
       })
     }
     fade(1-S(q,52.76,53.01),()=>txt('g = 2     d = 5     |e| ≤ 5',637,94,33,ink))
     fade(sep,()=>{
       txt('g = 6',261,95,32,green)
       for(let j=0;j<=2;j++){
         const p=[492+224*j,100]
         line(add(p,-48,0),add(p,48,0),lineGrey,2.2)
         txt('d = '+j*5,p[0],64,27,ash)
       }
       pin([492+224*clamp((k-1)/2)*2,100],gold,7.3,1)
       fade(range(q,55,55.32,55.77,55.99),()=>{
         for(let i=0;i<4;i++){
           const t=S(q,55.03+.13*i,55.22+.14*i)
           const r=[480+132*i,552]
           edge(g,add(r,-25,-10-t*12),add(r,25,10+t*12),wine,2.3)
         }
       })
     })
     fade(back,()=>{
       txt('g = 2     d = 5     q = 0',640,101,32,green)
       const x0=x(2*slices[0][0])
       line([x0,229],[x0,316],gold,2.7,[5,4])
       txt('48.40%',x0-9,344,26,gold)
     })
   })
 })
}
const daily=(i,y)=>[128+10.14*(i-21),519-401*y/6000]
function forecast(g,q){
 const {txt,fade,pin,pair,line,dot,arrow,path,ring,curve}=g
 const h=S(q,56.84,57.51)
 if(h<1){
   fade(1-S(q,56.84,57.1),()=>widths(g,min(q,56.94)))
   const t=S(q,56.84,57.26)
   const p=blend([195,270],[138,391],t),r=blend([195+1862*slices[4][0],270],[1098,391],t)
   fade(1-S(q,57.25,57.51),()=>{line(p,r,gold,3.4);pin(r,gold,6,1)})
 }
 fade(S(q,57.04,57.45),()=>{
   const roll=S(q,57.79,58.5)
   fade(1-roll,()=>{
     const x=t=>138+48*t
     const y=391
     line([138,y],[x(20),y],ash,2.7)
     for(let i=0;i<=20;i++){
       dot([x(i),y],i<=15?green:lineGrey,4)
       if(i%5===0)txt(i,x(i),y+48,27,ash)
     }
     const u=S(q,57.13,57.87)
     ray(g,[x(15),y],[x(20),y],u,gold,3,116)
     pair('量度','Measured',x(15)-61,215,green,25)
     pair('收到','Received',x(20)+26,215,gold,25)
     txt('d = 5',401,295,34,ink)
   })
   const pivot=S(q,62.88,63.7)
   if(pivot>0&&pivot<1){
     const tip=add(blend(daily(26,d.peak[0]),[128,297],pivot),0,-58*sin(PI*pivot))
     const right=blend(daily(120,d.peak[0]),[1170,297],pivot)
     fade(range(pivot,0,.25,.73,1),()=>{
       line(tip,right,green,2.6,[5,5])
       for(let i=0;i<50;i++){
         const p=blend(tip,right,i/49)
         dot(p,green,3.6)
       }
       txt('P − Pᵣ',646,tip[1]-62,32,green)
     })
     pin(tip,gold,8.4,1)
   }
   fade(roll*(1-S(q,62.88,63.29)),()=>{
     const floor=slide(q,58.22,0,59.56,1)
     const cursor=slide(q,58,21,58.89,120,59.04,120,59.89,21,60.84,120)
     const p=daily(21,0),r=daily(120,0),a=daily(21,6000),b=daily(120,6000)
     line(p,r,ash,2)
     for(let j=21;j<=120;j++){
       const u=daily(j,0)
       line(u,add(u,0,7),lineGrey,1.8)
       fade(S(q,59.71+(j-21)/125,59.92+(j-21)/125),()=>dot(add(u,0,17),green,3.4))
     }
     txt(21,p[0],574,26,ash);txt(120,r[0],574,26,ash)
     fade(floor,()=>{
       const pt=blend(p,a,floor),rt=blend(r,b,floor)
       fade(.083,()=>edge(g,pt,r,wine,0))
       line(pt,rt,wine,3.7);line(p,r,wine,3.7)
       txt('0',79,517,26,wine)
       fade(S(floor,.82,.99),()=>txt('6,000',75,pt[1],25,wine))
       const axis=daily(cursor,0)[0]
       fade(1-S(q,60.8,61.24),()=>{
         line([axis,pt[1]],[axis,r[1]],gold,2.3,[6,6]);pin([axis,pt[1]],gold,6.9,1)
       })
       fade(range(q,59.01,59.5,60.68,61.08),()=>{
         txt('max L ≤ P ≤ max U',640,292,33,wine)
         fade(S(q,59.94,60.41),()=>txt('Uₙ ≥ max L',640,376,32,green))
       })
     })
     fade(range(q,60.91,61.39,61.93,62.23),()=>{
       pair('100 個候選日期','100 possible dates',640,244,green,32)
       txt('50 / 50',640,359,32,wine)
       ring(add(daily(21+99*S(q,61.01,61.99),0),0,17),9,green,2.2)
     })
     fade(S(q,61.87,62.21),()=>{
       const x=S(q,61.89,62.87)
       const j=21+99*x
       const point=t=>daily(t,at(d.total,t))
       path(seq(Math.ceil(j)-20,i=>point(21+i)).concat([point(j)]),green,4.4)
       pin(point(j),green,6)
       const peak=point(26)
       pin(peak,gold,8.6,1)
       line(peak,[253,274],gold,2.6)
       txt('26',258,230,32,green)
       txt('1,424.32',367,273,31,wine)
       fade(S(q,62.42,62.79),()=>txt('r = 0',921,207,32,ash))
     })
   })
   fade(S(q,63.24,63.71),()=>{
     const y=v=>297-2.59*v
     const X=i=>128+20.8*i
     const u=S(q,63.13,64.85)
     const mark=j=>[X(j),y(0)]
     line([110,297],[1170,297],ash,2.3);txt('0',70,297,24,ash)
     for(let j=0;j<50;j++){
       const m=clamp(50*u-j)
       if(!m)continue
       const [lo,hi]=d.gaps[j]
       const a=blend(mark(j),[X(j),y(lo)],m),b=blend(mark(j),[X(j),y(hi)],m)
       const col=lo>0||hi<0?wine:teal
       line(a,b,col,3.7)
       dot(a,col,3.8);dot(b,col,3.8)
     }
     txt('EnKF',222,62,28,teal)
     fade(range(q,63.09,63.58,64.18,64.52),()=>txt('Pⱼ = max Σ Iᵢⱼ',696,59,31,green))
     fade(S(q,64.44,64.83),()=>{
       const w=22,[lo,hi]=d.gaps[w]
       ring([X(w),y(lo)],12+6*S(q,64.62,65.78),wine,3.5)
       const p=[X(w),y(lo)]
       line(add(p,11,-10),[X(w)+11,88],wine,2,[4,6])
       txt('+29.30',X(w)+18,62,28,wine)
       txt('49 / 50',973,63,34,teal)
       const v=S(q,65,65.87)
       line([128,571],[128+1019*v,571],pale,2)
       for(let j=0;j<50*v;j++)dot([X(j),571],j===w?wine:teal,5.2)
     })
   })
 })
}

function diagnosed(g,q){
 const {fade,line,txt,pair,pin,ring,dot,bracket,arrow,path}=g
 const show=S(q,65.79,66.47)
 if(q<66.47){
   fade(1-S(q,65.79,66.11),()=>forecast(g,min(65.95,q)))
   pin(add(blend([128+20.8*22,297-2.59*d.gaps[22][0]],[525.5,345],show),0,-77*sin(PI*show)),gold,7.5,1)
 }
 const next=S(q,69.84,70.47)
 const zoom=slide(q,68.86,1,69.31,.364)
 const x=v=>626+201*zoom*(v-8.5)-403*(1-zoom)
 fade(S(q,66.05,66.47)*(1-S(q,69.84,70.09)),()=>{
   const truth=[x(8),345]
   const u=slide(q,66.96,8.5,67.54,8.5,67.95,9.5,68.91,9.5,69.21,8.5)
   const [a,b]=clipOne(u)
   const col=a<=8?green:wine
   line([x(6),345],[min(1166,x(19)),345],ash,2.2)
   for(let j=6;j<=10;j++){
     const p=[x(j),345]
     line(add(p,0,-9),add(p,0,10),ash,2.3)
     txt(j,p[0],401,26,ash)
   }
   const radius=2*S(q,66.25,66.92)
   cap(g,[x(8-radius),179],[x(8+radius),179],purple,4.6)
   txt('I₁ ∈ [6, 10]',x(8),113,34,purple)
   pin(truth,gold,9.4,1)
   fade(S(q,66.59,67.16),()=>{
     cap(g,[x(a),271],[x(b),271],col,7)
     for(const h of [x(a),x(b)])line([h,278],[h,337],col,2,[5,6])
     line([x(u),238],[x(u),285],col,2.5)
     pin([x(u),248],col,6.2)
     txt(number(u)+' ± 1',x(u),215,27,col)
     fade(1-S(q,68.77,69.12),()=>{
       txt(pairRange(a,b),640,511,35,col)
       fade(S(q,67.84,68.23),()=>{
         ring(truth,21+14*S(q,68.17,68.92),wine,3.4)
         line(add(truth,0,-47),[x(a),298],wine,2.5,[4,5])
       })
     })
   })
   fade(S(q,69.3,69.78),()=>{
     cap(g,[x(17),271],[x(19),271],wine,7)
     txt('18 ± 1',x(18),215,28,wine)
     const u=S(q,69.37,69.91)
     arrow([x(17)-16,271],[mix(x(17)-17,800,u),271],wine,3)
     arrow([x(9.5)+16,271],[mix(x(9.5)+17,653,u),271],green,3)
     txt('∅',726,269,58,ink)
     pair('沒有交集','Empty intersection',736,489,wine,30)
   })
 })
 if(next>0&&next<1)pin(add(blend([x(8),345],[118,484],next),0,-61*sin(PI*next)),gold,7.5,1)
 if(next>0)fade(S(q,70.05,70.47),()=>{
   const rate=slide(q,69.93,1,70.77,41,71.43,65,71.94,120)
   const p=t=>[118+(t-1)*1044/119,484-at(d.zero,t-1)*.337]
   line([118,484],[1162,484],ash,2.3)
   line([118,87],[118,484],ash,2)
   txt('0',78,482,28,ash);txt('120',1162,524,25,ash)
   txt('q = 0',331,121,31,green)
   const pts=seq(ceil(rate)-1,j=>p(1+j));pts.push(p(rate))
   fade(.085,()=>path([[118,484],...pts,[p(rate)[0],484]],wine,0))
   path(pts,wine,4)
   line([118,484],[p(rate)[0],484],teal,4);pin([p(rate)[0],484],teal,7.2,1)
   pin(p(rate),wine,7.1)
   fade(S(q,71.32,71.65),()=>{
     pin(p(65),gold,7.4,1);line(p(65),[680,86],gold,2)
     txt('≈ 1,063.63',721,51,32,wine)
     txt('65',p(65)[0],524,26,wine)
     line(p(65),[p(65)[0],484],gold,2,[5,5])
   })
 })
}
function returnToLine(g,q){
 const t=S(q,71.91,72.51)
 if(t<1)g.fade(1-S(q,71.91,72.2),()=>diagnosed(g,min(q,71.94)))
 const k=slide(q,71.9,0,72.68,2,73.06,-.25,73.68,-1.2,74.27,0,74.62,-1.66,75.18,1.64,75.89,0)
 const r=range(q,72.88,73.54,73.82,74.29)
 const e=range(q,72.79,73.27,73.87,74.41)
 const z=section(k,19+3*r,e)
 g.fade(S(q,72.15,72.51),()=>allocation(g,z,q))
 if(t<1)g.pin(add(blend([1162,484],xy([z.x,z.y]),t),0,-152*sin(PI*t)),gold,7.7,1)
}
export function draw(ctx,s){
 const g=pen(ctx,s.lang)
 if(s.params){
   const {shift,report,error}=s.params
   return allocation(g,section(shift,report,error))
 }
 const q=offsets[s.chapter]+s.cue+s.u
 if(q<5.95)first(g,q)
 else if(q<7.61)gather(g,q)
 else if(q<14.79)people(g,q)
 else if(q<20.86)dates(g,q)
 else if(q<28.96)ensemble(g,q)
 else if(q<36.91)geometry(g,q)
 else if(q<40.86)tube(g,q)
 else if(q<49.76)score(g,q)
 else if(q<56.84)widths(g,q)
 else if(q<65.79)forecast(g,q)
 else if(q<71.91)diagnosed(g,q)
 else returnToLine(g,q)
}
