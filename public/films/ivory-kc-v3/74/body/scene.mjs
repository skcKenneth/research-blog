// A dot at the crossing of three altitudes is the state, not a fourth series.
import {samples,avg,centroid as O,R,H,unit,vertices as V,reference,project,foot,
 delta,displace,changed,distance,defaults,stats} from './data.mjs'
export const nativePalette=true,offsets=[1,13,25,39,51]
const green='#365E4A',wine='#7A1E3A',blue='#155C8A',gold='#875607',paper='#FBF6E9',ink='#231F23',light='#CEBFAE',quiet='#625055'
const colors=[green,wine,blue],names=['A','B','C'],pi=Math.PI
const {sin,cos,min,max,abs,floor,ceil,round}=Math
const cap=x=>Math.min(1,Math.max(0,x)),lerp=(a,b,u)=>a+(b-a)*u
const go=(q,a,b)=>{const u=cap((q-a)/(b-a));return u*u*(3-2*u)}
const on=(q,a,b,c,d)=>go(q,a,b)*(1-go(q,c,d))
const pair=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t))
const add=([x,y],dx,dy)=>[x+dx,y+dy]
const polar=(p,r,a)=>add(p,r*cos(a),r*sin(a))
const fmt=v=>String(+v.toFixed(2)).replace('-','−')
const balanced=v=>{const a=Math.round(v[0]*100),b=Math.round(v[1]*100);return [a/100,b/100,(12000-a-b)/100]}
const trio=v=>'( '+balanced(v).map(x=>fmt(x)).join(' , ')+' )'
const traceX=k=>112+844*k/499,traceY=a=>500-39*a
const trace=(i,k)=>[traceX(k),traceY(samples[i][k])]
export const landing=trace(0,0)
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
const bx=i=>760+164*i,baseY=426
function baseline(p,q){
 const {fade,line,path,pin,note,word,band,brace,disk}=p
 const retract=go(q,11.87,12.93),appear=go(q,1,1.85)
 const axes=appear*(1-retract)
 const count=round(8*go(q,1.09,2)+17*go(q,2,2.84)+90*go(q,3,3.93)+384*go(q,4,4.94))
 const from=round(100*go(q,8,8.49)*(1-go(q,9,9.49)))
 const width=100+round(400*go(q,9,9.49)),end=from+width
 const level=avg(from,end),x0=traceX(from),x1=traceX(end-1)
 const shade=on(q,7,7.6,10.37,11.38)
 fade(axes,()=>{
    for(const j of [0,2,4,6,8,10]){
       const y=traceY(j)
       line([106,y],[112+844*appear,y],j?light:quiet,j?1.2:2.8,j?[5,7]:[])
       word(j,80,y,23,quiet)
    }
    for(const j of [0,5,10,15,20,25,30]){
       const x=traceX(j*499/30)
       line([x,500],[x,508],quiet)
       word(j,x,530,22,quiet)
    }
    note('模型時間','Model time',1094,518,22,quiet,214)
    note('存檔模擬 0','Archive run 0',240,55,24,green,245)
    fade(on(q,4.03,4.91,6.69,6.94),()=>note('500 個合成樣本','500 synthetic samples',685,55,24,quiet,390))
 })
 fade(shade,()=>{
   band(x0,91,x1-x0,409,gold+'13')
   for(const x of [x0,x1])line([x,91],[x,500],gold,2.2,[6,7])
   fade(1-go(q,9.8,10.06),()=>brace(x0,x1,560,gold))
   if((width<=110||width>=490)&&q<10.03)fade(1-go(q,9.68,10.03),()=>word('n = '+width,(x0+x1)/2,584,22,gold))
 })
 const label=[['植被','Vegetation'],['草食動物','Herbivores'],['捕食者','Predators']]
 for(let i=0;i<3;i++){
    const head=i?round(499*go(q,i===1?6.01:6.23,i===1?6.74:6.97)):count
    if(i&&head===0)continue
    const color=colors[i],last=trace(i,head),to=[bx(i),baseY]
    const shape=(j,k)=>[lerp(j[0],to[0],retract),lerp(j[1],to[1],retract)-sin(retract*pi)*sin(pi*k/499)*49]
    fade(1-retract,()=>{
      const pos=shape(last,head)
      fade(i?1-.68*shade:1,()=>path(samples[i].slice(0,head+1).map((_,j)=>shape(trace(i,j),j)),color,i?2.6:3.4))
      fade((1-go(q,11.78,12.08))*(i?go(q,i===1?6.22:6.48,i===1?6.77:6.98):go(q,1.19,1.82)),()=>{
         const y=[226,434,338][i]
         if(head===499)line(pos,[991,y],color,2.2)
         note(...label[i],1106,y,23,color,204)
      })
    })
    pin(shape(last,head),retract>.98?color:(i===0?gold:color),7-retract,1)
 }
 fade(on(q,1.58,1.96,3.38,3.94),()=>{
    const y=landing[1]
    line([112,y],[112+835*go(q,1.64,3.85),y],gold,2.5,[7,6])
    word('7.78',323,y-30,27,gold,120)
 })
 fade(on(q,2.26,2.82,3.6,3.97),()=>{
    const t=trace(0,25)
    line(t,add(t,78,-30),gold)
    word('1.48',t[0]+121,t[1]-35,27,gold)
 })
 fade(on(q,3.75,3.99,4.38,4.9),()=>{
    const a=trace(0,115)
    line(a,add(a,56,-31),gold,2.5)
    word('10.39',a[0]+111,a[1]-34,25,gold)
 })
 fade(on(q,4.88,5.3,5.84,6.1),()=>{
   const k=round(499*go(q,5,5.95))
   for(let i=max(0,k-30);i<=k;i++)disk(trace(0,i),3,gold)
   pin(trace(0,k),gold,6,1)
 })
 fade(shade,()=>{
   const y=traceY(level)
   line([x0,y],[x1,y],gold,4)
   pin([x1,y],gold,6,1)
   word('μ = '+level.toFixed(1),694,55,35,gold)
   fade(on(q,8.06,8.39,8.8,9.08),()=>{
     const old=traceY(avg(0,100)),x=traceX(99),u=go(q,8.42,8.92)
     line([112,old],[x,old],gold,2.6,[6,6])
     line([x,old],[x,lerp(old,y,u)],gold,3.2)
     pin([x,old],gold,5,0,true);pin([x,lerp(old,y,u)],gold,5,u)
     word('5.1',215,old+29,24,gold)
   })
 })
 fade(on(q,10.03,10.7,11.41,11.94),()=>{
   const u=go(q,10,10.8)
   const l=go(q,10.82,11.24)
   fade(1-l,()=>line([464,572],[464+318*u,572],green,2.4))
   fade(l,()=>{word('N(t)',512,567,26,green);word('f(t, N*)',749,567,26,wine)})
   note('取樣均值','Sample mean',340,572,22,green,212)
   fade(u,()=>note('平均變化率','Mean rate',947,572,22,wine,206))
 })
 fade(go(q,12.93,12.99),()=>note('自創例子','Illustration',326,546,24,quiet,500))
}
function triangle(p,u=1){
 const {fade,line,word,path}=p
 fade(u,()=>{
   for(let i=0;i<3;i++){
      line(V[i],pair(V[i],V[(i+1)%3],u),ink,3.4)
      for(let k=1;k<6;k++){
         const r=k/6
         const a=pair(V[i],V[(i+1)%3],r),b=pair(V[i],V[(i+2)%3],r)
         line(a,pair(a,b,u),colors[i]+'2D',1.45)
      }
      word(names[i],...[ [326,44],[69,494],[584,494] ][i],31,colors[i],54)
   }
 })
}
const circle=k=>project(reference(k))
function lengths(p,v,{alpha=[1,1,1],form=1,areas=0,slide=0}={}){
 const {fade,face,line,pin,path}=p,a=project(v)
 for(const i of [0,1,2])fade(alpha[i],()=>{
    const b=foot(v,i),c=colors[i]
    const t=pair([bx(i),baseY-unit*v[i]],a,form),s=pair([bx(i),baseY],b,form)
    const focus=go(slide,i,i+.73)
    fade(areas,()=>{
      const l=V[(i+1)%3],r=V[(i+2)%3]
      face([a,l,r],c+'26')
      line(a,pair(a,l,areas),c,2.2,[5,5]);line(a,pair(a,r,areas),c,2.2,[5,5])
      fade(focus,()=>line(l,pair(l,r,focus),c,5.8))
    })
    line(s,t,c,5.4);pin(s,c,4.8)
    fade(go(form,.8,1),()=>{
       const dx=a[0]-b[0],dy=a[1]-b[1],norm=Math.hypot(dx,dy),x=dx/norm*12,y=dy/norm*12
       path([add(b,x,y),add(b,x-y,y+x),add(b,-y,x)],c,2)
    })
 })
}
function cycle(p,q){
 const {fade,pin,word,line,note,disk,curve,brace}=p
 const start=go(q,13,13.91),link=go(q,15,15.87)
 const k=2*go(q,20,21.12)+2*go(q,21.91,22.82)+4*go(q,23.91,24.96)
 const v=reference(k),pos=project(v)
 const areas=on(q,18,18.88,19.43,19.94)
 const orbit=go(q,19.99,20.58),waves=on(q,19.9,20.36,24.81,25.73)
 fade(1-go(q,14.26,14.88),()=>note('自創例子','Illustration',326,546,24,quiet,500))
 triangle(p,link)
 fade(go(q,13.09,13.91)*(1-go(q,15.4,16.05)),()=>note('虛構族群','Illustrative groups',924,119,26,quiet))
 for(const i of [0,1,2]){
    const x=bx(i),y=baseY-unit*v[i]*start
    fade(1-go(q,18.76,19.31),()=>{
       line([x,baseY],[x,y],colors[i],5)
       pin([x,baseY],colors[i],6,1-start)
       fade(start,()=>{pin([x,y],colors[i],7);word(v[i].toFixed(0),x,y-37,35,colors[i]);word(names[i],x,baseY+38,30,colors[i])})
    })
    fade(on(q,16+i*.5,16.73+i*.47,18.62,18.92),()=>{
       const a=foot(v,i)
       line([x,y],a,colors[i]+'70',1.5,[5,7])
    })
 }
 fade(on(q,14,14.72,18.99,19.39),()=>{
    const t=go(q,14,14.85)
    brace(722,1125,509,gold,t)
    word('60 + 30 + 30 = 120',924,560,33,gold)
 })
 fade(link*(1-go(q,24.82,25.73)),()=>{
   lengths(p,v,{form:link,areas,slide:3*go(q,18,19.87)})
   for(let i=0;i<3;i++){
     const glow=on(q,16+i*.52,16.48+i*.53,16.85+i*.6,17.65+i*.57)
     fade(glow,()=>{const b=foot(v,i);line(b,pair(b,pos,glow),colors[i]+'3E',16)})
   }
 })
 fade(on(q,19.4,19.78,19.96,20.17),()=>{
    word('½ b (A + B + C)',908,224,36,ink)
    word('= ½ b × 120',908,302,36,gold)
    note('同一底長','Equal bases',908,404,24,quiet)
 })
 fade(orbit,()=>{
   curve(circle,0,min(4,k),gold,3.1)
   line(O,pos,gold,2.5)
   disk(O,4,gold)
 })
 fade(waves,()=>{
    const waypoint=(i,r)=>[682+122*r,490-reference(r)[i]*5.9]
    line([676,254],[1180,254],quiet,2.2,[7,7]);word('40',642,254,24,quiet,64)
    for(const i of [0,1,2]){
       const j=min(4,k)
       curve(r=>waypoint(i,r),0,j,colors[i],3.3,[],120)
       fade(1-go(q,23.68,23.91),()=>pin(waypoint(i,min(k,4)),colors[i],6))
       fade(go(q,23.91,24.08),()=>pin(waypoint(i,max(0,k-4)),colors[i],6))
       const peak=[4,4/3,8/3][i]
       fade(go(j,peak-.15,peak),()=>word(names[i],682+122*peak,78,28,colors[i]))
    }
    const t=k>4?k-4:k
    fade(1-on(q,23.68,23.91,23.92,24.12),()=>line([682+122*t,105],[682+122*t,407],gold,1.8,[5,6]))
    word(trio(v),927,472,31,green,560)
    fade(on(q,21,21.36,21.71,22.05),()=>note('半圈','Half a turn',930,550,23,wine))
    fade(on(q,22.87,23.35,24.2,24.69),()=>word('( 40 , 40 , 40 )',929,550,29,gold))
 })
 fade(on(q,22.66,23.07,23.79,24.05),()=>{
   const u=go(q,22.59,23.88),a=circle(2*u),b=circle(2*u+2)
   line(a,b,wine,2.5,[5,4]);pin(a,wine,6);pin(b,wine,6);pin(O,gold,5,1)
 })
 fade(link,()=>pin(pos,ink,8.4,1))
}

const GX=i=>673+64*i
function orbit(p,k,error,drawNew=1,appear=1,open=1,ring=0,showPhase=1){
 const {fade,line,word,pin,disk,curve,halo}=p
 triangle(p)
 curve(circle,0,4,gold,3.1)
 disk(O,4,gold)
 const u=circle(k),b=project(displace(reference(k),error))
 for(let i=0;i<4;i++){
   const m=circle(i)
   fade(appear,()=>pin(m,gold,5,0,true))
 }
 fade(showPhase,()=>line(O,u,gold,2.5))
 fade(ring,()=>curve(t=>project(displace(reference(t),8)),0,4,blue,3,[5,6]))
 fade(drawNew,()=>{
    line(u,b,wine,5.2)
    fade(open,()=>{
       const x=b[0]+27
       line(u,[x,u[1]],gold,1.7,[4,4]);line(b,[x,b[1]],gold,1.7,[4,4])
       line([x,u[1]],[x,b[1]],gold,2.3)
    })
 })
 pin(u,ink,8.4,1)
 fade(drawNew,()=>{
    if(abs(error)>.03)pin(b,ring>.85?blue:wine,7.6,1)
    else halo(u,14,wine,3)
 })
}
function comparison(p,q){
 const {fade,word,note,line,brace}=p
 const t=4*go(q,26,26.93),a=round(1200*go(q,27,27.86))/1200
 const changes=[24*a,-12*a,-12*a],v=balanced(reference(t))
 orbit(p,t,24*a,a,1,on(q,29,29.86,30.72,31))
 fade(go(q,26.02,26.54)*(1-go(q,30.91,31.38)),()=>{
    note('同一相位','Same phase',908,95,25,green)
    for(const i of [0,1,2]){
       const x=743+i*164
       word(names[i],x,176,31,colors[i])
       word(fmt(v[i]),x,232,31,colors[i])
       fade(a,()=>{
         const z=changes[i],focus=on(q,29.01,29.48,29.89,30.36)
         fade(i===0?1:1-.72*focus,()=>{
           word((z>0?'+':'')+fmt(z),x,297,30,wine)
           line([x-53,335],[x+53,335],gold,2.3)
           word(fmt(v[i]+z),x,378,34,colors[i])
         })
       })
    }
    fade(on(q,28,28.42,28.76,29),()=>{brace(696,1124,427,gold,go(q,28,28.9));word('84 + 18 + 18 = 120',908,492,33,wine)})
    fade(on(q,29.02,29.56,29.81,30),()=>word('max(24, 12, 12) = 24',912,485,32,wine))
    fade(on(q,30,30.46,30.9,31.24),()=>{
       const m=go(q,30.04,30.97)
       for(const i of [1,2])line([743,423],[743+164*i*m,423+31*i*m],colors[i],2.5)
       word('24 = 12 + 12',917,540,32,green)
    })
 })
}
function plot(p,{last=8,limit=5,showLimit=1,signed=0,constant=0,primary=1,accent=-2,display=0,callout=0,odd=0,
                 bound=0,span=0,control=0,fill=0,after=5,mark=0,impact=0,flat=0}={}){
 const {word,line,fade,band,pin,halo,path,brace,disk}=p
 const x0=GX(0),x1=GX(8)
 const baseline=lerp(441,301,signed),dy=lerp(12,8.3,signed)
 const Y=d=>baseline-d*dy
 const val=i=>lerp(distance(i),delta(i),signed)
 const hi=Y(limit),color=display>.5?blue:wine
 fade(showLimit,()=>{
    band(x0-18,hi,x1-x0+36,baseline-hi,green+'18')
    line([x0-19,hi],[x1+22,hi],gold,2.8,[7,6])
    word(fmt(limit),624,hi,25,gold,44)
 })
 line([x0-20,baseline],[x1+20,baseline],quiet,2.7)
 word('k',624,483,25,quiet,52)
 for(let i=0;i<9;i++){
    const x=GX(i)
    line([x,baseline],[x,baseline+6],ink,1.6)
    word(i,x,483,24,quiet,41)
 }
 function group(isConst,exposure){
   const col=isConst?blue:wine,amount=i=>isConst?8:val(i)
   fade(exposure,()=>{
      const pins=[]
      for(let i=0;i<9;i++){
         const a=go(last,i-.59,i)
         if(a<.001)continue
         const x=GX(i),y=Y(amount(i)),current=[x,y]
         const pulse=max(0,1-abs(i-accent)*1.5)
         fade(a,()=>{
           if(i>0)line([GX(i-1),Y(amount(i-1))],pair([GX(i-1),Y(amount(i-1))],current,a),col+'AA',2.2,[4,7])
           line([x,baseline],[x,y],col+'8D',3.3)
         })
         pins.push({x,y,i,a,pulse})
      }
      for(const {x,y,i,a,pulse} of pins)fade(a,()=>{
        const inside=abs(amount(i))<limit
        pin([x,y],col,7.3,pulse,!inside&&showLimit>.95)
        if(i%2&&odd>0)fade(odd,()=>halo([x,y],15,gold,2.8))
        if(i===0||!isConst){
          const t=amount(i)
          const label=(signed>.99&&t>0?'+':'')+fmt(t)
          // Keep numeric labels clear of a moving threshold and of the signed fold.
          const yy=t<0?y+30:t===0?y-31:y-32
          const clear=go(abs(yy-hi),12,29)
          const stable=1-on(signed,.001,.07,.92,.999)
          const mixSafe=constant*primary>.01&&i>0?0:1
          fade((showLimit>.05?clear:1)*stable*mixSafe,()=>word(label,x,yy,23,col,57))
        }
        if(callout&&i===1)fade(callout,()=>halo([x,y],19,gold,3.5))
        if(impact&&[2,4].includes(i))fade(impact,()=>halo([x,y],17,gold,3.4))
        if(mark&&i===4)fade(mark,()=>halo([x,y],16,gold,3.2))
      })
   })
 }
 group(false,primary)
 group(true,constant)
 fade(bound,()=>{
    const pts=[0,2,4,6,8].map(i=>[GX(i),Y(distance(i))])
    for(let j=0;j<4;j++){
       const r=cap(4*bound-j)
       if(r>0)line(pts[j],pair(pts[j],pts[j+1],r),gold,2.5,[5,6])
    }
 })
 fade(span,()=>{
   brace(GX(after)-13,GX(8)+15,513,green,span)
   for(let i=after;i<=8;i++)if(i<=last){
      const y=Y(amountAt(i,display))
      fade(go(span,0,1),()=>halo([GX(i),y],14,green,2.6))
   }
 })
 fade(fill,()=>band(x0-15,Y(3),x1-x0+30,3*dy,green+'32'))
 function amountAt(k,m){return m>.5?8:val(k)}
}
const stepTime=q=>go(q,33,33.92)+go(q,35,35.96)+go(q,36,36.43)+go(q,36.48,36.96)+
  go(q,39,39.3)+go(q,39.32,39.62)+go(q,39.63,39.93)+go(q,40,40.85)
function interpolated(k,mode=0){return lerp(delta(floor(k),mode),delta(ceil(k),mode),k-floor(k))}
function returnScene(p,q){
 const {fade,word,note,pin,line,curve,brace}=p
 const k=stepTime(q),limit=round(100*(5+go(q,47,47.94)+go(q,49,49.83)-2*go(q,51,51.62)))/100
 const secondary=on(q,52,52.97,57.75,58.87)
 const erase=on(q,51.25,51.94,55.58,56.12)
 const other=go(q,51.07,51.94)
 const display=secondary>.9
 const firstSample=on(q,33.83,34.64,34.85,35.15)
 const secondTrack=4*go(q,53,53.95)+4*go(q,54,54.84)
 const phase=other===0?k:8+secondTrack
 const shift=lerp(interpolated(k),8,secondary)
 const shown=q<51?k:q<52?8:q<55?secondTrack:8
 orbit(p,phase,shift,1,1,0,secondary,1)
 if(q<31.38)comparisonTextExit(p,q)
 fade(go(q,31.4,31.92),()=>{
    const signed=on(q,41.94,42.94,43.97,44.82)
    const showLimit=go(q,32,32.86)*(1-on(q,41.6,41.96,44.8,45.01))
    const odd=on(q,41,41.7,41.92,42.27)
    const envelope=on(q,44.82,45.03,45.11,45.37)
    const check=go(q,45,45.86)*(1-go(q,46.17,46.93))
    const altCheck=on(q,49.67,50.68,50.82,51)
    const start=q<49?5:3
    const pointer=q<42?k*(1-go(q,40.7,42)):q<44?8*go(q,42.89,43.97):q<45?8-11*go(q,44,44.95):q<52?-3:q<55?secondTrack:8-11*go(q,55,55.88)
    plot(p,{last:shown,limit,signed,showLimit,constant:secondary,primary:1-erase,accent:pointer,
       callout:firstSample,odd,bound:envelope,impact:on(q,37,37.76,38.15,38.93),span:check+altCheck,after:start,
       fill:on(q,44.45,44.97,45.22,45.66),mark:on(q,47.5,48.46,48.83,49.38),display:display?1:0})
    fade(on(q,31.06,31.69,41.72,41.92),()=>note('最大絕對偏差','Largest absolute gap',922,61,25,green,550))
    fade(on(q,42,42.56,43.98,44.69),()=>word('e(k + 2) = −e(k) / 2',958,59,31,green,465))
    fade(on(q,44.84,45.56,51.65,52.03),()=>note('最大絕對偏差','Largest absolute gap',922,61,25,green,550))
    fade(on(q,52.03,52.62,55.8,56.19),()=>note('固定偏差','Constant gap',922,76,25,blue,510))
    fade(on(q,56.19,56.92,60.81,61),()=>note('最大絕對偏差','Largest absolute gap',922,61,25,green,540))
 })
 // Quarter-turn checks are discrete. The dot between samples is a visual guide only.
 const entries=[
 [31.31,32,'D = | e | = 24'],[32,33,'D < 5'],[33.99,34.95,'D(1) = 0'],[35.43,36,'D(2) = 12'],[36.71,37.26,'D(4) = 6'],
 [37.31,38,'D(1) = D(3) = 0'],[38,38.97,'D < 5  ?'],[39.56,40,'0 , 3 , 0'],[40.04,40.99,'k > 8  ?'],[41.03,41.99,'e(1) = e(3) = … = 0'],
 [42.06,42.97,'+24 → −12'],[43.04,43.96,'−12 → +6 → −3'],[44,44.98,'D ≤ 3   (k ≥ 6)'],[45.05,46,'k ≥ 5'],
 [46.09,46.93,'k = 0, 1, 2, …'],[47.02,47.95,'D < 6  ?'],[48.02,48.96,'6 = 6'],[49.12,49.98,'6 < '+fmt(limit)],[50,51,'k ≥ 3'],
 [51,51.98,'D < '+fmt(limit)],[52.03,52.98,'(+8, −4, −4)'],[53,53.98,'D = 8'],[54,54.98,'8 > 5'],[55.02,55.98,'max D = 8'],[56.04,56.96,'24 = 3 × 8'],[60,60.98,'k = 1  ?     k = 5  ?']]
 for(const [a,b,t] of entries){
    const h=(b-a)*.37
    fade(on(q,a,a+h,b-h,b),()=>word(t,922,560,29,wine))
 }
 fade(on(q,31,31.71,40.55,40.96),()=>{
    const f=round(k)
    const settled=go(1-abs(k-f),.967,.998)
    fade(settled,()=>word('k = '+f+'     e = ΔA = '+fmt(delta(f)),326,552,28,wine))
 })
 fade(on(q,41,41.6,45.03,45.96),()=>word('24 → 12 → 6 → 3',326,552,27,green))
 fade(on(q,46.08,46.48,46.88,47),()=>{
    const u=go(q,46,46.95)
    curve(circle,0,4*u,wine,4.1,[5,6])
 })
 fade(on(q,47.05,47.88,51.46,51.91),()=>word('ε = '+fmt(limit),326,552,30,gold))
 fade(on(q,52,52.91,55.26,55.94),()=>word('Σ = 120',326,552,31,quiet))
 fade(on(q,57,57.48,57.73,58.05),()=>{
   note('峰值與回復','Peak and return',327,551,24,green)
   const u=go(q,57,57.94)
   line([727,153],[727,153+192*u],gold,2.7);line([715,153],[739,153],gold,2.7)
   line([715,153+192*u],[739,153+192*u],gold,2.7)
   word('24 − 8 = 16',891,182,28,gold)
 })
 fade(on(q,58.03,58.44,58.87,59.08),()=>note('吸引子？','Attractor?',327,551,24,gold))
 fade(on(q,59.08,59.44,59.8,60.1),()=>note('只屬示意','Illustration only',327,551,24,green))
 fade(on(q,59.91,60.42,60.84,61),()=>{
    const m=go(q,60,60.9)
    brace(GX(1),GX(5),516,gold,m)
 })
}
function comparisonTextExit(p,q){
 // The arithmetic markers retract into the first plotted sample.
 const {fade,word,line,note}=p
 fade(1-go(q,30.91,31.38),()=>{
   note('同一相位','Same phase',908,95,25,green)
   for(const i of [0,1,2]){
     const x=743+i*164
     word(names[i],x,176,31,colors[i])
     word([60,30,30][i],x,232,31,colors[i])
     word(['+24','−12','−12'][i],x,297,30,wine)
     line([x-53,335],[x+53,335],gold,2.3);word([84,18,18][i],x,378,34,colors[i])
   }
   fade(1-go(q,30.9,31.24),()=>{
     for(const i of [1,2])line([743,423],[743+164*i,423+31*i],colors[i],2.5)
     word('24 = 12 + 12',917,540,32,green)
   })
 })
}
export function answer(g,L,a,b,c,d){
 const p=pen(g,L),{fade,word,note}=p
 const k=8-7*go(a,0,.77)+3*go(b,0,1)+go(c,.02,.82)+3*go(d,0,.85)
 const gap=interpolated(k)
 orbit(p,k,gap,1,1,0,0,1)
 plot(p,{callout:go(a,.04,.84),impact:go(b,.03,.86)*(1-go(c,.01,.75)),span:go(c,0,.9)})
 fade(go(a,0,.78),()=>note('首次進入','First entry',775,61,24,gold,233))
 fade(go(c,.13,.92),()=>note('持續合格','Sustained entry',1073,61,24,green,264))
 fade(go(a,.1,.87),()=>word('k = 1',775,115,27,gold))
 fade(go(c,.24,.96),()=>word('k = 5',1073,115,27,green))
 fade(go(d,.02,.75),()=>word('Σ = 120',326,552,31,quiet))
 fade(go(c,.27,.87),()=>word('D ≤ 3 < 5',922,557,28,green))
}
export const lab={
 chapter:3,title:['第一次與持續回復','First and sustained return'],
 intro:['改變偏差界線，再逐點對照同相位的基準。只計嚴格低於界線的取樣。這是自創例子。','Move the limit and compare each sample at the same phase. Only gaps strictly below the limit count. Illustrative sequence.'],
 controls:[
   {key:'check',label:['取樣編號 k','Check k'],min:0,max:8,step:1,value:defaults.check},
   {key:'limit',label:['偏差界線','Strict upper limit'],min:2,max:12,step:1,value:defaults.limit},
   {key:'mode',label:['示意序列','Illustration'],value:defaults.mode,options:[[0,'交替衰減','Alternating decay'],[1,'固定偏差','Constant gap']]}
 ],
 readout({limit,mode,check}){
   const {first,sustained,peak}=stats(limit,mode),d=distance(check,mode)
   if(first===null)return ['偏差固定為 8，從未嚴格低於 '+limit+'。','The gap stays at 8 and never falls below '+limit+'.']
   return ['偏差 '+d+'，峰值 '+peak+'。第 '+first+' 次首次低於 '+limit+'，第 '+sustained+' 次起一直合格。','Gap '+d+', peak '+peak+'. First entry below '+limit+' at check '+first+'. Sustained entry at check '+sustained+'.']
 }
}
function interactive(p,{check,limit,mode}){
 const {fade,note,word}=p,err=delta(check,mode)
 orbit(p,check,err,1,1,1,mode)
 plot(p,{constant:mode,primary:1-mode,limit,accent:check,display:mode})
 note('取樣偏差','Sample gaps',924,58,25,green,500)
 word('k = '+check+'     e = '+fmt(err),326,553,28,wine)
 word(fmt(abs(err))+(abs(err)<limit?' < ':' ≥ ')+limit,924,555,31,abs(err)<limit?green:wine)
}
export function draw(g,s){
 const p=pen(g,s.lang)
 if(s.params)return interactive(p,s.params)
 const q=offsets[s.chapter]+s.cue+s.u
 if(q<13)return baseline(p,q)
 if(q<26){
    if(q>=25.74)return orbit(p,4,0,0,1,0)
    cycle(p,q)
    if(q>=25)for(let i=0;i<4;i++){
       const a=go(q,25+.15*i,25.49+.15*i)
       p.fade(a,()=>p.pin(circle(i),gold,5,0,true))
    }
    return
 }
 if(q<31)return comparison(p,q)
 returnScene(p,q)
}

