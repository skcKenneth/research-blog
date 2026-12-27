// The decimal pen becomes a corner of the farm. Each crossing has one source of truth.
import {values,defaults,invoice} from './data.mjs'
export const nativePalette=true,offsets=[1,13,25,37,49]
const green='#365E4A',wine='#7A1E3A',blue='#155C8A',gold='#875607',paper='#FBF6E9',ink='#231F23',light='#CEBFAE',quiet='#625055'
const pi=Math.PI
const {sin,cos,min,max,abs,floor,ceil,round}=Math
const cap=x=>Math.min(1,Math.max(0,x)),lerp=(a,b,u)=>a+(b-a)*u
const go=(q,a,b)=>{const u=cap((q-a)/(b-a));return u*u*(3-2*u)}
const on=(q,a,b,c,d)=>go(q,a,b)*(1-go(q,c,d))
const pair=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t))
const add=([x,y],dx,dy)=>[x+dx,y+dy]
const polar=(p,r,a)=>add(p,r*cos(a),r*sin(a))
const fmt=v=>String(+v.toFixed(2)).replace('-','−')
function pen(g,L){
 g.lineCap='round';g.lineJoin='round'
 function fade(a,f){
   if(a<=.00001)return
   const prev=g.globalAlpha;g.globalAlpha*=cap(a);f();g.globalAlpha=prev
 }
 function word(t,x,y,n=28,c=ink,w=540){
   g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
   g.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Arial",sans-serif'
   g.fillText(String(t),x,y,w)
 }
 function note(z,e,x,y,n=24,c=quiet,w=448){
   const d=L==='both'?.625*n:0
   if(L!=='en')word(z,x,y-d,n,c,w)
   if(L!=='zh')word(e,x,y+d,n,c,w)
 }
 function path(ps,c,w=2,dash=[]){
   if(ps.length<2)return
   g.setLineDash(dash);g.strokeStyle=c;g.lineWidth=w;g.beginPath()
   for(let i=0;i<ps.length;i++)g[i?'lineTo':'moveTo'](...ps[i])
   g.stroke();g.setLineDash([])
 }
 function line(a,b,c,w=2,dash=[]){path([a,b],c,w,dash)}
 function face(ps,c){g.beginPath();for(let j=0;j<ps.length;j++)g[j?'lineTo':'moveTo'](...ps[j]);g.closePath();g.fillStyle=c;g.fill()}
 function band(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function disk(p,r,c,edge=null,sw=2.3){
   if(r<=0)return
   g.beginPath();g.arc(...p,r,0,pi*2);g.fillStyle=c;g.fill()
   if(edge){g.strokeStyle=edge;g.lineWidth=sw;g.stroke()}
 }
 function pin(p,c,r=7,a=0,hollow=false){
   fade(a,()=>{disk(p,r+12,c+'19');disk(p,r+6,c+'2F')})
   disk(p,r+3,paper);disk(p,r,hollow?paper:c,c,2.5)
 }
 function halo(p,r,c,w=2.6){disk(p,r,'#00000000',c,w)}
 function curve(fn,a,b,c,w=3,dashes=[],n=100){
   if(abs(a-b)<1e-8)return
   path(Array.from({length:n+1},(_,k)=>fn(lerp(a,b,k/n))),c,w,dashes)
 }
 function brace(a,b,y,c,t=1){
   const x=lerp(a,b,t)
   line([a,y],[x,y],c,2.6)
   for(const k of [a,x])line([k,y-9],[k,y+9],c,2.6)
 }
 return {fade,word,note,path,line,face,band,disk,pin,halo,curve,brace}
}


const dot=[385,300]
export const landing=dot
const bend=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],go(t,0,1))]
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const spark=(t,r=1)=>r*(1+cos(2*pi*t))/2
function headline(p,alpha,t=0,x=385,y=300){
 const {word,note,pin,fade,brace,line}=p
 fade(alpha,()=>{
    for(const i of [0,1]){
       const cx=x+i*510
       for(const s of [-1,1])word('0',cx+s*61,y-49,155,wine)
       pin([cx,y],wine,11,spark(t))
    }
    word('–',x+255,y-49,100,quiet)
    word('kWh / kg',x+255,y+78,43,ink)
    fade(on(t,1,1.97,3.61,4.19),()=>{
       const f=go(t,1,1.94),j=go(t,2.03,2.94),k=go(t,3,3.75)
       brace(x-118,x+118,y+38,wine,f)
       fade(j,()=>brace(x+392,x+628,y+38,wine,j))
       fade(k,()=>{
         line([x+115,y+124],[x+395,y+124],gold,3)
         pin([x+115+280*k,y+124],gold,5,1)
       })
    })
    note('存檔顯示範圍','Printed range',x+255,y-192,26,quiet)
 })
}
function rack(p,q){
 const {line,word,note,pin,path,curve,fade,face,halo,disk,brace}=p
 if(q<4.78)headline(p,1-go(q,3.83,4.56),q)
 const glow=go(q,11.69,12.76)*(1-go(q,13.43,14.16))+go(q,22.21,23.52)
 const full=go(q,4.32,5.83),rise=go(q,5.36,6.87)
 const base=300+158*rise,aisle=on(q,10,10.91,12,12.89)
 const A=(u,v,h)=>[385+350*u-248*v,base+68*u+90*v-79-63*h]
 const progress=[full,go(q,6.12,6.85),go(q,7,7.87),...each(4,i=>go(q,8+i*.19,8.35+i*.19))]
 const top=max(0,progress.slice(1).reduce((a,b)=>a+b,0)-1)
 const rect=(a,b,c,d,h)=>[A(a,b,h),A(c,b,h),A(c,d,h),A(a,d,h)]
 function shape(ps,c,k,w){
   face(ps,c)
   path([...ps,ps[0]],k,w)
 }
 const focus=go(q,12.58,13.7)*(1-go(q,22,23.36))
 const shrink=1-go(q,24.72,25.92)
 fade(shrink,()=>{
  fade(go(q,4,4.54)*(1-.97*go(q,12.74,13.31)*(1-go(q,22.24,23.29))),()=>{
    const f=rect(0,0,full,full,-.19)
    shape(f,'#DED3BE54',quiet,2.2)
    const foot=rect(0,0,full,full,0)
    shape(foot,'#EBDEC7',green,2.6)
    if(q<6.9)pin(A(full,full,0),wine,6.5,1)
    fade(rise,()=>{
      for(const a of [0,1])for(const b of [0,1])
       line(A(a,b,0),A(a,b,max(0,top)),quiet+'70',3)
    })
    const pulse=go(q,22.99,23.9)*6+go(q,11.78,12.84)*6
    for(let i=0;i<6;i++){
     const h=progress[i+1]
     if(!h)continue
     fade(h*(1-.7*focus),()=>{
       const height=max(0,progress.slice(1,i+2).reduce((a,b)=>a+b,0)-1)
       const extent=1-.1*aisle
       const f=rect(0,0,extent,1,height)
       face([f[2],f[3],add(f[3],0,7),add(f[2],0,7)],'#63836D')
       face([f[2],f[1],add(f[1],0,7),add(f[2],0,7)],green)
       shape(f,'#DCE6CB',green,2.5)
       fade(aisle,()=>shape(rect(extent,0,1,1,height),'#DFC4BB',wine,1.6))
       for(let k=1;k<10;k++){
        line(A(extent*k/10,0,height),A(extent*k/10,1,height),'#8AA085',1.3)
        line(A(0,k/10,height),A(extent,k/10,height),'#8AA085',1.3)
       }
       for(let j=0;j<4;j++){
        const v=(j+.5)/4
        for(let k=0;k<7;k++){
          const u=(k+.5)/7*extent,w=A(u,v,height)
          for(let t=-1;t<=1;t++)face([w,add(w,t*8-4,-6),add(w,t*12,-11+2*abs(t)),add(w,t*8+4,-6)],t===0?'#3D6A55':'#688D59')
        }
        const bright=glow*(.72+.28*cos((i+j*.15-q)*3))
        fade(bright,()=>{
          const a=A(0,v,height+.35),b=A(extent,v,height+.35)
          face([a,b,add(b,0,21),add(a,0,21)],'#FFDC795E')
          line(a,b,'#B9781C',5);line(a,b,'#FFF4BD',2.5)
          disk(pair(a,b,(pulse/6+j/4)%1),4,gold)
        })
       }
       if(i===5){
          const src=rect(.6,.4,.64,.45,5)
          fade(focus,()=>shape(src,'#FFF9BC',gold,3.2))
       }
       const l=go(q,22.62+i*.22,23.25+i*.22)
       fade(l,()=>{
         const a=f[1],b=[793,303]
         curve(t=>bend(a,b,t),0,l,gold,3)
         disk(bend(a,b,((q*1.9+.13*i)%1)*l),5,gold)
       })
     })
    }
    fade(go(q,6,6.78)*(1-go(q,12.37,13)),()=>{
      const a=go(q,6.14,9.24),x=91,y=A(0,1,max(top,0))[1]
      fade(on(q,8.9,9.19,11.91,12.2),()=>{
        const u=go(q,8.92,9.92),v=go(q,10.92,11.88)
        const start=A(1-.1*aisle,1,top),corner=A(1-.1*aisle,0,top)
        const end=A(1-.1*aisle,0,top*(1-v))
        line(start,pair(start,corner,u),wine,4)
        if(u>=1)line(corner,end,wine,4)
        pin(u<1?pair(start,corner,u):end,wine,5,1)
      })
      line([x,base+11],[x,y],wine,3)
      for(let i=0;i<=max(top,0);i++)line([x-9,base+11-63*i],[x+9,base+11-63*i],wine,3)
      pin([x,y],wine,5,a)
    })
  })
  if(q<4.95)fade(1-go(q,4.4,4.95),()=>pin(pair(dot,A(0,0,0),go(q,3.83,4.54)),wine,11,spark(q)))
  fade(go(q,4.57,5.01)*(1-go(q,12.4,12.98)),()=>{
    note('佔地面積','Footprint',960,102,27,quiet)
    word('20 × 25 = 500 m²',960,177,36,green)
    const n=progress.slice(1).filter(x=>x>.5).length
    fade(go(q,6.2,6.78),()=>{
      note('架面總面積','Shelf area',960,298,27,quiet)
      const area=round(500-50*aisle)
      word(n+' × '+area+' m²',960,373,37,ink)
      word('= '+(n*area).toLocaleString('en-US')+' m²',960,443,45,wine)
    })
    fade(aisle,()=>note('走道扣減 '+fmt((500-round(500-50*aisle))/5)+'%','Aisle '+fmt((500-round(500-50*aisle))/5)+'%',960,540,25,wine))
  })
  fade(focus,()=>{
     const origin=A(.62,.425,5),dest=[415,326]
     for(const [i,z] of rect(.6,.4,.64,.45,5).entries()){
       const target=add(dest,...[[-26,-65],[180,-7],[26,65],[-180,7]][i])
       line(z,pair(z,target,focus),gold+'9D',1.9,[6,5])
     }
     const f=[[-26,-65],[180,-7],[26,65],[-180,7]].map(v=>pair(origin,add(dest,...v),focus))
     shape(f,'#F7E1A1',gold,4)
     const beam=[add(dest,-97,-175),add(dest,105,-117)]
     const light=pair(beam[0],beam[1],.5-.5*cos(q*3.1))
     face([...beam,f[1],f[2],f[3]],'#F9BD364A')
     line(...beam,gold,14);line(...beam,'#FFF6CE',7)
     pin(light,gold,5,1)
     fade(go(q,13.06,13.58)*(1-go(q,22.02,22.27)),()=>{
       note('算例','Example',408,458,26,quiet)
       word('100 W  /  1 m²',408,539,39,wine)
     })
  })
  const x=962
  fade(on(q,13.74,14.45,18.65,19),()=>{
    note('筆記中的單位','Notebook units',x,97,27,quiet)
    fade(on(q,13.95,14.38,15.9,16.13),()=>{
      const t=go(q,14.18,15.82)
      brace(x-166,x+180,179,green,t)
      pin([x-166+346*t,179],green,4,1)
    })
    const cancel=go(q,17,17.52),flip=go(q,17.43,17.99),finish=go(q,18,18.67)
    fade(1-flip,()=>{
       word('µmol',x-116,226,34,green)
       line([x-214,292],[x+214,292],wine,3)
       fade(go(q,15.9,16.57),()=>{
         word('µmol',x-116,360,34,green)
         word('/',x-12,360,39,quiet)
       })
       for(const y of [226,360])line([x-178,y+18],[x-178+124*cancel,y+18-36*cancel],wine,cancel*4+.01)
    })
    word('/ m²',x+60,226,35,ink)
    fade(1-go(finish,0,.38),()=>{
      word('/ s',x+157,226,35,ink)
      fade(go(q,15.9,16.57),()=>word('J',x+52-121*flip,360-134*flip,40,wine))
    })
    fade(go(finish,.38,.76),()=>word('W',x-69,226,40,wine))
    fade(go(q,17.96,18.65),()=>word('1 J / s = 1 W',x,452,38,green))
  })
  fade(on(q,19,19.4,22.17,22.69),()=>{
    note('每平方米','Per square meter',x,95,26,quiet)
    word('100 W  ÷  1,000',x,190,34,green)
    word('= 0.1 kW',x,253,45,green)
    const h=go(q,19.04,19.9)
    line([x-176,286],[x-176+352*h,286],green,5)
    fade(on(q,19.13,19.5,20.04,20.29),()=>{
      const d=go(q,19.06,19.97)
      for(let i=0;i<4;i++)word([0,1,0,0][i],x-96+i*64,399,43,green)
      pin([x+128-192*d,430-18*abs(cos(3*pi*d))],wine,5,1)
    })
    fade(go(q,20.29,20.77),()=>{
     note('存檔的標籤','Notebook label',x,355,24,wine)
     word('100  ÷  1,000,000',x,423,33,ink)
     word('0.0001 kW',x,482,40,wine)
     fade(go(q,21,21.87),()=>word('× 1,000',x,548,32,wine))
    })
  })
  fade(on(q,22.7,23.27,24.64,25.01),()=>{
    note('照明功率算例','Example lighting load',994,160,26,green,438)
    word('500 × 0.1 = 50 kW',996,272,34,ink,382)
    fade(go(q,24.01,24.66),()=>word('6 × 50 = 300 kW',996,364,36,wine,382))
  })
 })
}
// A charging ribbon splits into 24 heat stripes and a remainder of 6.
// The blue input always starts separately, so a thermal stripe never becomes a bill item.
function ribbon(p,q){
 const {line,curve,note,word,fade,disk,brace,pin}=p
 const open=go(q,24.66,25.94),stripe=go(q,26,26.98)
 const heat=on(q,26.83,28.94,32.84,33.93)
 const groups=on(q,30.88,31.89,32.89,33.89)
 const weigh=go(q,32.53,33.99)
 const job=go(q,34.06,34.87)
 const flatten=go(q,36.77,37.92),x0=lerp(793,98,open)
 const input=go(q,31.74,32.85)
 const height=lerp(4.8,5.8,weigh)
 const first=lerp(303,lerp(159,188,weigh),open)
 const front=lerp(793,lerp(460,1140,weigh),open)
 const pack=(i,u,at)=>{
   const dx=i%4,dy=floor(i/4)
   return pair(at,[120+110*dy+60*u,371-48*dx],flatten)
 }
 function stripeLine(i,x,y,X,c,alpha){
   fade(alpha,()=>{
     const a=pack(i,0,[x,y]),b=pack(i,1,[X,y]),h=lerp(lerp(height+.5,height-.9,stripe),46,flatten)
     line(a,b,c,h)
     fade(1-flatten,()=>{
       disk(pair(a,b,(.84*q+.141*i)%1),1.9,'#FFF4D9')
     })
   })
 }
 fade(open,()=>{
    for(let i=0;i<30;i++){
      const y=first+height*i
      stripeLine(i,x0,y,front,gold,1)
      if(i<6){
        fade(heat,()=>{
          line([front,y],[front+568*heat,y],gold+'61',3.2)
          disk([front+568*heat*((q*.8+i*.18)%1),y],2.1,gold)
        })
      }else{
        const j=i-6,Y=282+5.6*j+groups*(6*floor(j/3)-19),to=[1074,Y],from=[front,y]
        const f=t=>bend(from,to,t)
        fade(heat,()=>{
          curve(f,0,heat,wine,4,[],24)
          disk(f(heat*((q*.83+i*.078)%1)),2,'#FFF1DB')
        })
      }
    }
    for(let j=0;j<8;j++){
      const y=268.6+j*22.8
      fade(groups,()=>brace(1080,1102,y,wine))
      const Y=lerp(456+5.8*j,first+height*(30+j),weigh)
      stripeLine(30+j,x0,Y,lerp(998,1140,weigh),blue,input)
    }
    for(let j=0;j<2;j++)stripeLine(38+j,x0,first+height*(38+j),front,green,job)
 })
 fade(go(open,.87,1)*(1-go(weigh,0,.36)),()=>{
    note('照明用電算例','Lighting example',271,79,25,gold)
    word('300 kWh',271,341,36,gold)
    fade(stripe*(1-go(heat,0,.09)),()=>word('30 × 10 kWh',958,253,39,gold))
    fade(heat,()=>{
      note('需移走的熱','Heat to remove',906,74,24,wine)
      word('300 × 0.8 = 240 kWh',906,126,30,wine)
      fade(on(q,28.76,29.3,30.19,30.86),()=>{
        brace(531,1062,438,wine,go(q,28.7,29.92))
        note('已計入照明','Already counted in lighting',800,523,26,wine)
      })
    })
    fade(groups,()=>{
      word('240 ÷ 3',249,402,34,blue)
      note('冷卻用電算例','Cooling example',263,548,23,blue)
      fade(input,()=>word('80 kWh',775,544,37,blue))
    })
 })
 fade(go(weigh,.36,.88)*(1-flatten),()=>{
   for(const [i,r] of [['照明','Lights','300',gold],['冷卻','Cooling','80',blue],['其他','Other','20',green]].entries()){
     fade(i===2?job:1,()=>{
       note(r[0],r[1],253+381*i,68,24,r[3])
       word(r[2]+' kWh',253+381*i,129,32,r[3])
     })
   }
   word((job>.5?'400':'380')+' kWh',640,481,43,wine)
   fade(on(q,34.65,35.26,35.81,36.08),()=>{
     const hy=188+height*(30+8*go(q,34.71,35.6)+2*go(q,35.6,35.92))
     line([1152,188],[1152,hy],wine,3)
     pin([1152,hy],wine,5,1)
   })
   fade(go(q,35.74,36.57),()=>word('× $0.20 / kWh = $80',640,553,34,green))
 })
}
function units(p,q,lab=null){
 const {line,word,note,face,band,pin,halo,disk,fade,brace}=p
 const kept=lab?lab.kept:8,weight=lab?lab.weight:25,cents=lab?lab.cents:20
 const rep=lab?1:go(q,38,38.94),bunch=lab?1:go(q,39.82,40.71),arr=lab?1:go(q,42.87,43.84)
 const move=lab?1:go(q,43.84,44.93),pay=lab?1:go(q,46.72,47.58)
 const totals=invoice({kept,weight,cents})
 const top=lab?428:423
 const fold=lab?0:go(q,47.93,48.92)
 const unit=400*10/kept,base=(lab?43:152)
 const X=i=>165+i*105
 const color=[gold,blue,green]
 function bundle(i,x,y,w,h,inset=0){
    for(let j=0;j<3;j++){
      const r=[0,.75,.95,1]
      band(x-w/2,y-r[j+1]*h,w,h*(r[j+1]-r[j])-.55,color[j])
    }
    line([x-w/2,y],[x+w/2,y],paper,1)
 }
 fade(1-fold,()=>{
   const u=go(q,37.92,38.54)
   if(!lab)fade(1-u,()=>{
     for(let i=0;i<40;i++){
       const a=[120+110*floor(i/4),371-48*(i%4)]
       const b=add(a,60,0)
       const at=pair(a,[X(0)-38,top-base*i/40],u),to=pair(b,[X(0)+38,top-base*i/40],u)
       line(at,to,i<30?gold:i<38?blue:green,lerp(46,3.5,u))
     }
   })
   fade(lab?1:u,()=>{
    for(let i=0;i<10;i++){
      const x=X(i),a=go(rep*10,i-1,i),remove=i>=kept?arr:0
      fade(a,()=>{
        const shift=i<kept?0:move
        if(shift<1)fade(1-shift,()=>bundle(i,x,top,76,base))
        fade(bunch,()=>{
           const m=lab?weight/25:1
           const y=470+remove*28
           fade(1-.79*remove,()=>{
              const r=26*m**.5
              const shade=green
              disk([x,y],r,'#D1DEBC',green)
              for(let k=0;k<6;k++){
                const A=polar([x,y],r*.92,pi*k/3)
                const B=polar([x,y],r*.46,pi*(k+.5)/3)
                line([x,y],A,green,1.3)
                disk(B,r*.22,'#9AB284')
              }
           })
           if(remove>0)fade(remove,()=>line([x-19,y+18],[x+19,y-18],wine,3))
        })
      })
    }
    if(move>0){
      for(let k=0;k<kept;k++){
        for(let j=kept;j<10;j++){
          const part=base/kept,b=[X(k),top-base-part*(j-kept)]
          const s=[X(j),top-part*k]
          const w=pair(s,b,move)
          bundle(j,w[0],w[1]-53*sin(move*pi),76,part)
        }
      }
    }
    const count=arr>.5?kept:10
    const split=move>.85
    const amt=split?unit:400
    fade(lab?1:go(q,38.65,39.2),()=>{
      note('用電算例','Example electricity',290,65,25,quiet,435)
      word('4,000 kWh',290,130,38,gold)
      note('電費','Bill',642,65,25,quiet)
      word('$'+fmt(totals.bill),642,130,38,green)
      fade(bunch,()=>{
         note(arr>.5?'可售重量':'總重量',arr>.5?'Saleable mass':'Gross mass',980,65,25,quiet,380)
         word(count+' × '+weight+' = '+(count*weight)+' kg',980,130,30,wine)
      })
    })
    fade((lab?1:on(q,40.92,41.69,42.98,43.33)+on(q,44.81,45.36,48,48.85)),()=>{
       const value=fmt(amt/weight)
       word(Math.abs(amt-round(amt))>.00001||Math.abs(amt/weight*100-round(amt/weight*100))>.00001?'4,000 ÷ '+totals.mass+' ≈ '+value+' kWh/kg':fmt(amt)+' ÷ '+weight+' = '+value+' kWh/kg',435,555,34,ink,720)
       fade(pay,()=>word('≈ $'+totals.perKg.toFixed(2)+' / kg',1003,555,32,wine,418))
    })
    fade(lab?1:on(q,39.74,40.66,43.51,43.82)+on(q,44.95,45.19,47.56,48.34),()=>{
      const y=top-base*(split?10/kept:1)-28
      brace(X(0)-38,X(0)+38,y,wine)
      word((abs(amt-round(amt))>.00001?"≈ ":"")+fmt(amt)+' kWh',X(0)+180,y,27,wine,237)
    })
    if(!lab){
      fade(on(q,38.51,39,39.93,40.37),()=>word('10 × 400 kWh',640,536,35,gold))
      fade(on(q,45.8,46.28,46.83,47.23),()=>word('+25%',1016,277,40,wine))
      fade(bunch,()=>{
        const y=top+6
        const x=X(0)-43+((q*.48)%1)*(105*(count-1)+86)
        line([X(0)-43,y],[x,y],green,3)
        disk([x,y],5,green)
      })
    }
   })
 })
 if(!lab)fade(fold,()=>pin([158,461],wine,6,1))
}
const rankX=(x,z)=>158+950*x/.06*z,rankY=i=>461-312*i/(values.length-1)
const boundary=values.findIndex(v=>v*1000>.05)
function archive(p,q){
 const {line,word,note,fade,pin,halo,disk,brace,band,path}=p
 const n=max(1,round(1100*go(q,49,50.61))),range=go(q,49,50.21)
 const zoom=on(q,52.03,53.04,54.95,55.92)
 const zoomAmount=10**(3*zoom)
 const factor=10**(3*on(q,54.95,55.92,59.15,59.88))
 // As the sensitivity factor rises, the zoom falls by the same factor.
 const gain=zoomAmount*factor
 const test=on(q,54.87,55.94,59.19,59.9)
 const marker=on(q,50.83,51.43,51.63,51.82)+on(q,56.67,57.71,58.92,59.15)
 const head=on(q,59.92,60.38,61,61.33)
 const original=1-go(q,59.29,59.92)
 const chart=1-go(q,62.85,63.42)
 const ytick=498
 const tick=go(q,49.62,50.75)
 const highlight=on(q,57.15,58.23,58.9,59.13)
 fade(original+go(q,61.33,61.76),()=>{
   fade(chart,()=>{
    const close=go(q,62.18,62.71)
    const gain2=10**(3*close)
    const x=rankX(.05,1)
    fade(range,()=>{
      fade((marker+go(q,61,61.83))*(1-go(q,62.02,62.18)),()=>{
        band(158,146,x-158,315,'#557B4913')
        line([x,461],[x,145],wine,3.5,[7,6])
        word('0.05',x,111,31,wine)
      })
      line([158,461],[158,461-326*range],quiet,2)
      line([158,461],[158+950*range,461],quiet,2)
      for(const i of [1,550,1100]){
         line([146,rankY(i-1)],[158,rankY(i-1)],quiet,2)
         word(i,96,rankY(i-1),24,quiet,100)
      }
      fade(tick,()=>{
        for(let k=0;k<=6;k++){
          const pos=158+950*k/6
          line([pos,461],[pos,472],quiet,2)
          const near=zoomAmount*gain2>1.001
          const actual=(.01*k)/(zoomAmount*gain2)
          word(k===0?'0':actual.toFixed(near?5:2),pos,ytick,24,quiet,148)
        }
      })
      fade(1-go(test,0,.2),()=>note('存檔排序','Archive rank',217,66,23,quiet,314))
      fade(go(test,.2,.49),()=>note('倍率測試','Scale check',217,66,23,wine))
      fade(1-go(q,58.88,59.23),()=>word(factor>1.01?'× '+fmt(factor):'1,100',560,66,33,green))
      word('kWh / kg',640,556,27,quiet)
    })
    const place=i=>[rankX(values[i],gain*gain2),rankY(i)]
    const ps=each(n,place)
    path(ps,green,5.7)
    fade(highlight,()=>path(ps.slice(boundary),wine,7))
    const headAt=place(n-1)
    const k=min(n-1,round((n-1)*((sin(2.4*q)+1)/2)))
    const probe=place(k)
    fade(on(q,50.4,51,53.27,53.85)+on(q,54.57,55,57.68,58.24),()=>{
       line([158,probe[1]],probe,gold,2,[5,6]);line(probe,[probe[0],461],gold,2,[5,6])
       pin(probe,gold,6,1)
    })
    pin(headAt,wine,5.6,spark(q))
    fade(on(q,53.06,53.64,54.43,54.96)+on(q,62.71,62.78,62.85,63.29),()=>{
       pin(place(0),green,6,1)
       brace(158,place(0)[0],414,green)
       word('≈ 0.0000106',439,407,25,green)
       word('≈ 0.0000541',915,84,30,wine)
    })
    fade(highlight,()=>{
      const mid=rankY(boundary-1)
      line([1136,149],[1136,mid],wine,4)
      word('66',1180,157,25,wine)
      word('1,034',618,421,34,green)
    })
    fade(on(q,61.41,61.91,62.04,62.41),()=>word('1,100 → 0.0',640,317,48,wine))
   })
 })
 headline(p,head,q)
 fade(on(q,59.48,59.89,60.45,60.86)+on(q,61.02,61.28,61.62,61.96),()=>{
    const t=on(q,59.52,60.46,61.05,61.87)
    const f=u=>[158+(385-158)*u+200*u*(1-u),149+151*u+172*sin(pi*u)]
    p.curve(f,cap(t-.35),t,wine,3)
    pin(f(t),wine,9,1)
 })
 fade(go(q,63.17,63.56),()=>{
    const mass=go(q,63.12,63.8)
    const sale=go(q,63.95,64.66)
    const x=lerp(636,389,sale)
    note('同期實測','Same period',x,91,28,quiet)
    note('電錶用電量','Metered electricity',x,197,29,gold)
    line([x-229,267],[x+229,267],wine,3)
    fade(mass,()=>note('可售重量','Saleable mass',x,336,29,green))
    fade(go(sale,.67,.99),()=>{
      word('×',x+306,267,48,wine)
      note('每度電費','Price per kWh',966,267,32,wine)
      const t=go(q,64.2,64.92)
      brace(164,1124,436,gold,t)
      fade(t,()=>note('每公斤可售重量的電費','Electricity cost per saleable kilogram',640,525,31,wine,1100))
    })
 })
}
export function answer(g,L,a,b,c,d){
 archive(pen(g,L),a<=.05?60.95:60.95+1.05*a+b+c+d)
}
export const lab={
 chapter:3,title:['電量相同，分母不同','One meter, different denominators'],
 intro:['假設用電量為 4,000 度，分攤給十份貨物中的可售部分。選擇可售份數、每份重量和電價。','Allocate 4,000 kWh to the saleable part of 10 equal lots. Choose the lot count, weight and tariff. Illustrative only.'],
 controls:[
   {key:'kept',label:['可售份數','Saleable lots'],min:2,max:10,step:1,value:defaults.kept},
   {key:'weight',label:['每份重量（公斤）','kg per lot'],min:15,max:35,step:5,value:defaults.weight},
   {key:'cents',label:['每度電價（分）','Cents per kWh'],min:10,max:30,step:5,value:defaults.cents}
 ],
 readout(params){
   const {mass,intensity,bill,perKg}=invoice(params),r=fmt(intensity),d=perKg.toFixed(2)
   return ['電費 $'+bill+'，可售 '+mass+' 公斤。每公斤約 '+r+' 度電，即 $'+d+'。','Bill $'+bill+' over '+mass+' saleable kg. About '+r+' kWh and $'+d+' per kg.']
 }
}
export function draw(g,s){
 const p=pen(g,s.lang)
 if(s.params)return units(p,46,s.params)
 const q=offsets[s.chapter]+s.cue+s.u
 if(q<25.92)rack(p,q)
 if(q>=24.66&&q<37.92)ribbon(p,q)
 if(q>=37.92&&q<49)units(p,q)
 if(q>=49)archive(p,min(60.95,q))
}
