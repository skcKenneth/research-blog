import {study} from './dataStudy.mjs'
import {solve,doubled,samples,rateLimit,methods} from './dataModel.mjs'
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
const tint=[teal,gold,'#514287']
function pen(c,lang){
 c.lineJoin='round';c.lineCap='round'
 const label=(v,x,y,size=30,col=ink,width=900,align='center',math=true)=>{
   // Transfer labels only after their objects are established.
   const opacity=c.globalAlpha
   if(opacity<=.48)return
   c.globalAlpha=opacity*go(opacity,.48,.82)
   c.font=math?'400 '+size+'px "Cambria Math",Georgia,"Microsoft JhengHei",serif':'600 '+size+'px "Microsoft JhengHei","Segoe UI",sans-serif'
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=col
   c.fillText(String(v),x,y,width)
   c.globalAlpha=opacity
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

const fixed=(a,n=2)=>(Math.abs(a)<.5*10**-n?0:a).toFixed(n).replace('-','−')
const sci=(x,n=2)=>x.toExponential(n).replace('e+','E+').replace('e-','E−')
const zh=['精確解','歐拉法','四階法','隱式法','歐拉截斷','截斷再縮放']
const opts=methods.map((name,i)=>[i,zh[i],name])
export const lab={
  chapter:7,title:['負半杯水去了哪裡？','Where did half a cup go?'],
  intro:['兩杯單向轉移示例。由 (1, 0) 出發，流出速率等於左杯存量。改變步長，選一個方法看液面。零線下的橫紋代表負數。圖中誤差取兩杯各自與精確解之差的絕對值中較大者。截斷及縮放均從歐拉法開始。','A one-way example starting at (1, 0). The outflow rate equals the amount on the left. Choose one step and a method. Stripes below zero show deficits. Error is the larger of the two absolute differences from the exact solution. Clipping and rescaling start from Euler.'],
  controls:[{key:'h',label:['步長','Step size'],min:0,max:3,step:.05,value:1.5},
            {key:'method',label:['顯示方法','Method shown'],options:opts,value:1}],
  format(key,value){return key==='h'?fixed(value):String(value)},
  readout({h,method}){
    const {a,b,min,total,error}=solve(h)[method],delta=total-1
    return [zh[method]+'。左杯 '+fixed(a,4)+'，右杯 '+fixed(b,4)+'。'+(min<0?'有負值。':'兩杯非負。')+'總量 '+fixed(total,4)+'，變化 '+fixed(delta,4)+'。最大絕對誤差 '+fixed(error,4)+'。',
      methods[method]+'. Left '+fixed(a,4)+', right '+fixed(b,4)+'. '+(min<0?'A negative amount.':'Both nonnegative.')+' Total '+fixed(total,4)+', change '+fixed(delta,4)+'. Maximum absolute error '+fixed(error,4)+'.']
  }
}

// The two-cup teaching example and the three-tank study never share a
// numerical trajectory. Their common objects are a level, a flux and zero.
const starts=[0,11,20,30,37,44,51,56]
const violet=tint[2],methodInk=[ink,B,violet,teal,gold,wine]
const win=(x,a,b,c,d)=>go(x,a,b)*(1-go(x,c,d))
const P=(v,d=2)=>fixed(v,d)
const series=(n,f)=>seq(n+1,i=>f(i/n))
function ring(g,p,r,c,w=2.4){g.dot(p,r,paper,c,w)}
function segment(g,a,b,x,col,w=2.3){
 g.line([x,a],[x,b],col,w)
 for(const y of [a,b])g.line([x-7,y],[x+7,y],col,w)
}
function flash(g,p,u,col=gold,r=9){
 if(u<=0||u>=1)return
 g.fade(sin(PI*u)*.92,()=>ring(g,p,r+13*u,col,2.5))
}
// An empty glass has a geometric base at zero. Signed deficits are drawn
// OUTSIDE that volume, without depicting a liquid of negative depth.
function vessel(g,j,x,y,r,scale,v,cap=1.64,reference=null){
 const {line,curve,poly,dot,fade}=g,c=tint[j]
 const b=y-v*scale,top=y-cap*scale
 const oval=(a,n=1)=>t=>[x+r*cos(tau*t),a+n*r*.108*sin(tau*t)]
 const sides=[x-r,x+r]
 for(const xx of sides)line([xx,top],[xx,y],dim,2.7)
 for(let k=0;k<=floor(cap*4);k++){
   const z=y-scale*k/4
   line([x-r,z],[x-r+(k%4?8:17),z],dim,1.5)
 }
 curve(oval(top),rail,2,1,false,50)
 poly(series(32,oval(y)),paper,0)
 if(v>1e-9){
   poly([...series(24,t=>oval(y)(.5*t)),...series(24,t=>oval(b)(.5+.5*t))],c+'3E',0)
   for(const i of [-1,1]){
     const a=x+i*r*.84
     fade(.37,()=>line([a,y],[a,b],paper,5))
   }
   fade(min(v*8,1),()=>{
     poly(series(48,oval(b)),c+'5B',0)
     curve(oval(b),c,2.5,1,false,48)
     curve(t=>oval(b,.78)(.57+.22*t),paper,2.5,1,false,16)
   })
 }else if(v<0){
   poly([[x-r,y],[x+r,y],[x+r,b],[x-r,b]],B+'1C',0)
   for(let z=y+6;z<b-2;z+=8)line([x-r+3,z],[x+r-3,z],B,2.3)
   for(const xx of sides)line([xx,y],[xx,b],B,2.1,true)
   line([x-r,b],[x+r,b],B,3.7)
 }
 curve(oval(y),dim,2.1,1,false,48)
 line([x-r-14,y],[x+r+14,y],ink,2)
 if(reference!==null){
   const u=y-scale*reference
   line([x-r-8,u],[x+r+8,u],ink,2.2,true)
   ring(g,[x+r+8,u],4.8,ink,1.7)
 }
 const p=[x+r,b]
 dot(p,5.6,v<0?B:c,paper,1.5)
 return p
}
function hose(g,p,q,u,n=8,col=teal,strength=1){
 const {line,dot,fade}=g
 line(p,q,rail+'68',16)
 line(p,q,paper,10)
 fade(strength,()=>{
   for(let j=0;j<n;j++){
     const v=((u+j/n)%1+1)%1
     fade(sin(v*PI),()=>dot(xy(p,q,v),4.3,col))
   }
 })
}
function flow(g,q,open,through){
 const p=[443,337],r=[837,337],x=640,y=337
 hose(g,p,r,through,14,teal,open)
 ring(g,[x,y],19,ink)
 const a=PI/2*(1-open)
 g.line([x-15*cos(a),y-15*sin(a)],[x+15*cos(a),y+15*sin(a)],teal,6)
 g.line([x,y-19],[x,y-49],dim,3)
 g.line([x-19,y-49],[x+19,y-49],wine,6)
 g.fade(open,()=>g.arrow([x+42,y-30],[x+109,y-30],teal,3.3))
}
const cupX=j=>j?934:346
function opening(g,q){
 const {fade,label,line,arrow,curve,dot}=g
 const show=go(q,1.82,2.86),rewind=go(q,4.03,4.81),open=go(q,.16,.45)*(1-go(q,1,1.24))
 const going=.54*go(q,.265,1.25)
 const f=1-exp(-going),a=mix(mix(1-f,-.5,show),1,rewind)
 const y=381,sc=175,spread=go(q,4.66,5.24),lower=go(q,2.52,2.9)*(1-rewind)
 const p=[a,1-a]
 fade(1-spread,()=>{
   line([164,y],[1119,y],rail,1.7,true)
   label('0',120,y,29,ink)
   fade(1-go(q,1.73,2.05),()=>flow(g,q,open,f*2.8))
   fade(win(q,1.01,1.45,1.97,2.38),()=>{
     const v=go(q,1.06,1.95)
     arrow([147,220],[147,232+123*v],gold,4)
     const z=mix(228,y,v)
     line([230,z],[461,z],gold,2.7,true)
     label('A ≥ 0 ?',624,180,42,wine)
   })
   fade(go(q,2.08,2.63)*(1-go(q,3.81,4.37)),()=>{
     const t=go(q,3.05,3.66),r=165
     const x=522,z=145
     label('h = 1.50',640,513,33,wine)
     line([x,z],[x+r*1.5,z],gold,7)
     fade(t,()=>{
       arrow([x+1.5*r,z-15],[x+(1.5-.5*t)*r,z-15],B,4.3)
       line([x+r,z+10],[x+r,z+32],ink,2.8)
       label('1',x+r,z+59,31,ink)
     })
     fade(go(q,3.46,3.93),()=>label('−0.5 + 1.5 = 1',640,266,34,ink))
   })
 })
 for(const [j,v] of p.entries()){
   const x=mix(cupX(j),j?1082:183,spread)
   const m=vessel(g,j,x,y,97-30*spread,sc,v)
   label('AB'[j],x,56,36,tint[j])
   fade(1-go(spread,.01,.56),()=>{
     const at=x+(j?163:-163)
     const z=v<0?B:tint[j]
     label(P(v),at,m[1]-26,30,z)
     line([at-22,m[1]],[at+22,m[1]],z,2.4)
     fade(lower,()=>flash(g,m,go(q,2.61,3.52),z))
   })
 }
}
const graphX=h=>322+332*h,graphY=a=>381-175*a
const node=(h,v)=>[graphX(h),graphY(v)]
const exactPoint=t=>node(t,exp(-t))
function compare(g,q){
 const {fade,line,label,curve,tail,dot,arrow}=g
 const draw=go(q,5.01,5.39),reach=go(q,5.24,6.95),h=1.5*go(q,7.2,8.89)
 const t=2*reach,shift=go(q,6.88,7.29)
 const a=mix(exp(-t),1-h,shift)
 const move=go(q,10.76,11.36)
 for(let j=0;j<2;j++){
   const v=j?1-a:a
   const x=mix(j?1082:183,j?634:222,go(q,10.94,11.37))
   vessel(g,j,x,381,67+8*move,175,mix(v,1-j,move))
   label('AB'[j],x,56,36,tint[j])
 }
 fade(draw*(1-go(q,10.55,11.15)),()=>{
   const origin=node(0,0),tip=exactPoint(t)
   line(origin,node(2,0),dim,2.2)
   line(origin,node(0,1.35),dim,2.2)
   for(const z of [0,1,1.5,2]){
     line(node(z,-.03),node(z,.03),dim,2)
     label(P(z,z===1.5?1:0),graphX(z),414,25,dim)
   }
   label('1',292,206,28,teal)
   label('h',990,447,26,dim)
   const E=1-h,p=node(h,E)
   curve(u=>exactPoint(t*u),teal,4)
   if(!shift){
     tail(u=>exactPoint(t*u),1,teal,7,.076)
     line(tip,[250,tip[1]],teal,1.8,true)
   }
   fade(1-shift,()=>{
     const x=graphX(t),v=exp(-t)
     if(t<1.54)arrow([x,tip[1]],[x+117,tip[1]+117*175*v/332],gold,3.7)
     label('A′ = −A',492,95,36,teal)
     label('B′ = A',817,95,36,gold)
     fade(go(q,5.8,6.38),()=>label('A(h) = e⁻ʰ',631,268,34,teal))
   })
   fade(shift,()=>{
     label('A = 1 − h',491,95,35,B)
     label('B = h',827,95,35,gold)
     const r=go(q,7.04,7.96)
     line(node(0,1),node(1.72*r,1-1.72*r),B,2.25,true)
     line(node(0,1),p,B,4.2)
     line(p,[250,p[1]],B,1.9,true)
     dot(p,8,B,paper)
     const k=go(q,8.58,9.13)
     fade(k,()=>{
       segment(g,p[1],graphY(0),875,B,3.3)
       label('−0.5',930,465,30,B)
     })
     flash(g,node(1,0),go(q,9.02,9.87),gold,13)
     fade(go(q,9.1,9.59),()=>label('1 − h = 0',547,535,31,B))
     const z=go(q,9.74,10.57)
     fade(z,()=>{
       line(p,xy(p,exactPoint(h),z),gold,4)
       ring(g,exactPoint(h),8,teal)
       label('0.223',831,300,28,teal)
     })
   })
 })
}

// The directed cycle is shown at k = 120. Pair each outflow and inflow
// before moving that pair into the same column of the generator.
const tx=j=>222+412*j
const Q=[['−k','k','0'],['0','−1','1'],['0.35','0','−0.35']]
const mx=(i,j)=>[449+188*i,149+105*j]
function cycle(g,q,late=false){
 const {fade,line,label,curve,arrow,tail,dot}=g
 const build=go(q,10.91,11.5),loop=go(q,11.83,12.68)
 const stage=late?0:go(q,13.67,14.37)
 const f=go(q,11.27,12.17),t=go(q,12.14,13.74)
 const values=late?[1,0,0]:t?samples(study.slow,.04+.96*t):samples(study.fast,f)
 const delta=go(q,11.65,12.73)
 for(let j=0;j<3;j++){
   const x=tx(j),u=values[j],k=j<2?1:build
   fade((1-stepOff(stage))*k,()=>{
     if(j===2||late||q>=11.37){
       vessel(g,j,x,381,75,175,u)
       label('ABC'[j],x,56,36,tint[j])
     }
     fade(go(q,11.37,11.98),()=>label(P(u,3),x,430,28,tint[j]))
   })
 }
 function stepOff(t){return go(t,.11,.74)}
 for(let j=0;j<3;j++){
   const a=tx(j),b=tx((j+1)%3),bottom=j===2
   const origin=bottom?[a,461]:[a+77,240],end=bottom?[b,461]:[b-78,240]
   const I=go(q,11.06+j*.45,11.64+j*.46)
   const path=u=>plus(xy(origin,end,u),0,bottom?82*sin(u*PI):-50*sin(u*PI))
   const extent=bottom?loop:I
   fade((1-stepOff(stage))*extent,()=>{
     curve(path,tint[j],3.8,extent)
     const u=clamp(extent-.051)
     arrow(path(u),path(extent),tint[j],3.7)
     const m=bottom?delta*.64+.24:1.42*f+.7*t
     for(let n=0;n<6;n++){
       const z=(m+n/6)%1
       if(z<extent)fade(sin(z*PI),()=>dot(path(z),5.7,gold,paper))
     }
     const p=path(.5)
     label(['k = 120','1','0.35'][j],p[0],p[1]-40,30,tint[j])
   })
   if(late)continue
   for(let h=0;h<2;h++){
     const k=go(q,12.86+.16*j+.05*h,13.3+.16*j+.08*h)
     const dst=mx(j,(j+h)%3)
     const start=plus(path(h ? .82 : .18),0,bottom?45:60)
     const p=xy(start,dst,stage)
     const traveling=win(stage,.015,.28,.78,.986)
     fade(k*traveling,()=>dot(p,7,tint[j],paper))
     fade(k*(1-traveling),()=>label(Q[j][(j+h)%3],...p,33,tint[j]))
   }
 }
 if(late)return
 fade(go(stage,.53,.97),()=>{
   label('Q =',254,251,43,wine)
   for(let j=0;j<3;j++){
     label('0',...mx(j,(j+2)%3),32,rail)
     label('ABC'[j],mx(j,0)[0],73,30,tint[j])
     const u=go(q,14.29+.12*j,14.71+.08*j)
     const [x,y]=mx(j,2)
     line([x-55,y+58],[x-55+110*u,y+58],tint[j],3)
     fade(u,()=>label('0',x,y+102,33,tint[j]))
   }
   for(const s of [-1,1]){
     const x=637+s*298
     line([x,102],[x,402],ink,3.5)
     for(const y of [102,402])line([x,y],[x-s*28,y],ink,3.5)
   }
   fade(go(q,14.44,14.78),()=>label('1ᵀ Q = 0',637,553,35,wine))
 })
}
const centers=[252,640,1028]
const mapSpot=(m,i,j,split)=>[mix(640,centers[m],split)+(j-6)*mix(36,24,split),315+(5-i)*mix(33,26,split)]
function flag(g,p,negative,r){
 const c=negative?B:teal
 if(!negative){ring(g,p,r,c,2);return}
 const [x,y]=p
 g.dot(p,r+2,B+'24')
 for(const u of [-1,1])g.line([x-r,y-r*u],[x+r,y+r*u],c,2.77)
}
function grids(g,q,repeat=false){
 const {line,fade,label,curve,tail,pair,brace}=g
 const z=repeat?q-51:q-15
 const split=repeat?1:go(z,.988,1.78)
 const probes=repeat?go(z,.14,1.24):go(z,2.32,3.43)
 const select=repeat?go(z,.764,1.46):go(z,3.91,4.57)
 const pulse=repeat?go(z,1.07,1.86):go(z,4.36,4.96)
 const shrink=repeat?go(z,1.61,2.25):go(z,4.78,5.21)
 for(let m=0;m<3;m++){
   const x=mix(640,centers[m],split),c=methodInk[m+1],map=study.maps[m]
   const alpha=m===1?1:split
   const r=mix(7.4,5,split)
   fade(alpha*(m<2?1-.28*select:1),()=>{
     for(let i=0;i<11;i++)for(let j=0;j<13;j++){
       const progress=(j+13*(10-i))/143
       const reveal=repeat?go(z,.012*m+.0016*j+.018*i,.431+.012*m+.0016*j+.018*i):go(z,-.165+.018*i+.028*j,.323+.018*i+.028*j)
       const end=mapSpot(m,i,j,split)
       const p0=repeat?[638+(j-6)*30,314]:mx(0,1)
       const p=xy(p0,end,reveal)
       const scan=repeat?1:go(probes,.81*progress,.81*progress+.126)
       const hit=map.flags[i][j]==='1'
       fade(reveal,()=>{
         if(scan<1)g.dot(p,r,rail+'91')
         fade(scan,()=>flag(g,p,hit,r))
       })
     }
     const v=go(split,.56,1)
     fade(v,()=>{
       label(methods[m+1],x,106,33,c)
       const a=repeat?go(z,.26,.84):go(z,3.043+.37*m,3.53+.37*m)
       fade(a,()=>label(map.count+' / 143',x,510,33,map.count?B:teal))
     })
   })
 }
 if(!repeat){
   fade(go(z,.21,.78)*(1-go(split,0,.4)),()=>{
     label('k',311,312,33,teal)
     label('180',363,151,27,teal)
     label('2',363,481,27,teal)
     label('0.002',430,531,26,dim)
     label('0.45',851,531,26,dim)
     label('Δt',640,535,32,dim)
     label('11 × 13 = 143',640,75,35,wine)
   })
   fade(win(z,1.15,1.69,1.97,2.32),()=>label('143 × 3 = 429',640,561,32,wine))
   fade(win(z,2,2.47,3.65,4.13),()=>label('min yᵢ < −10⁻¹²',640,53,32,wine))
   fade(sin(PI*probes),()=>{
     const y=185+260*probes
     for(const x of centers)line([x-162,y],[x+162,y],gold,2.3)
   })
 }else{
   fade(go(z,1.02,1.51),()=>{
     label('max |ΔΣ| = '+sci(study.maps[2].drift,2),922,560,30,teal)
   })
 }
 const pick=mapSpot(2,0,12,1)
 flash(g,pick,pulse,gold,9)
 if(shrink){
   const end=repeat?[911,335]:[250,206]
   const path=u=>plus(xy(pick,end,u),0,-120*sin(PI*u))
   curve(path,gold,2,shrink,true)
   tail(path,shrink,teal,7)
 }
}
// The single retained quantity is read as a height in the glass, the
// ordinate of the endpoint, and the unknown in the implicit balance.
const one=.4,half=doubled(1.5),E=exp(-1.5)
function implicit(g,q){
 const {line,label,fade,dot,curve,tail,brace}=g
 const algebra=go(q,20.93,21.52),draw=go(q,21.46,22.64),exact=go(q,22.8,23.69)
 const h=1.5*draw,v=solve(h)[3]
 const refine=go(q,23.77,25.07),z=go(q,25.04,25.91)
 const sink=go(q,26.33,27.63)
 const a=[v.a,v.b]
 for(let i=0;i<2;i++){
   const x=i?1082:183,y=381
   const amount=mix(a[i],i?1-half.half:half.half,sink)
   vessel(g,i,x,y,67,175,amount,1.64,exact===1?i?1-E:E:null)
   label('AB'[i],x,56,36,tint[i])
 }
 fade(1-go(q,21.46,21.91),()=>{
   const shift=go(q,20,20.73)
   const xp=mix(249,532,shift),yp=mix(206,257,shift)
   const dest=[xp,yp]
   line([249,206],dest,teal,3)
   dot(dest,8,teal,paper)
   fade(1-algebra,()=>{
     label('A₁ = 1 − h A₁',640,180,42,teal)
     label('B₁ = h A₁',640,374,39,gold)
     fade(shift,()=>g.arrow(dest,[750,326],gold,3.7))
   })
   fade(algebra,()=>{
     label('(1 + h) A₁ = 1',640,170,39,teal)
     label('A₁ = 1 / (1 + h)',640,375,40,teal)
   })
 })
 fade(go(q,21.58,21.98),()=>{
   const p=node(h,v.a),end=node(1.5,half.half),middle=node(.75,half.middle)
   line(node(0,0),node(1.73,0),dim,2)
   line(node(0,0),node(0,1.29),dim,2)
   label('0',322,411,26,dim)
   label('1.5',820,411,26,dim)
   label('h',930,411,29,dim)
   line(node(0,1),p,teal,3.4)
   ring(g,p,8.1,teal)
   fade(1-go(q,23.65,24.13),()=>{
     line([250,p[1]],p,teal,2,true)
     label('A₁ = '+P(v.a,3),559,93,34,teal)
     label('h = '+P(h),854,93,28,ink)
   })
   fade(exact,()=>{
     curve(t=>exactPoint(1.5*exact*t),wine,3.6)
     ring(g,exactPoint(1.5*exact),6.8,wine)
     fade(1-go(q,23.91,24.45),()=>{
       segment(g,graphY(one),graphY(E),882,gold,3.4)
       label('exp(−1.5) ≈ '+P(E,4),536,501,32,wine)
       label('Δ = '+P(one-E,4),859,501,31,gold)
     })
   })
   const first=clamp(2*refine),second=clamp(2*refine-1)
   const tip=xy(node(0,1),middle,first),r=xy(middle,end,second)
   fade(go(refine,0,.07),()=>{
     line(node(0,1),tip,gold,3.5)
     dot(tip,7,gold,paper)
     if(second>0){line(middle,r,gold,3.5);dot(r,7,gold,paper)}
     line(middle,node(.75,0),rail,1.6,true)
     label('0.75',571,411,26,dim)
     fade(first*(1-go(q,25.22,25.94)),()=>label('1 / 1.75 = '+P(half.middle,4),632,103,34,gold))
     fade(second*(1-z),()=>label('1 / 1.75² = '+P(half.half,4),634,512,34,gold))
   })
   fade(z,()=>{
     // Expand the small measured difference. Keep the construction connected.
     const x0=870,x1=955
     segment(g,p[1],end[1],x0,violet,3.4)
     const lo=mix(p[1],252,z),hi=lo+(end[1]-p[1])*(1+7*z)
     line([x0,p[1]],[x1,lo],rail,1.7)
     line([x0,end[1]],[x1,hi],rail,1.7)
     segment(g,lo,hi,x1,violet,3.7)
     label('×8',950,211,24,violet)
     label('0.4000 − 0.3265 ≈ '+P(half.difference,4),640,513,33,violet)
     fade(go(q,25.78,26.32),()=>label('h → h/2 + h/2',634,94,35,teal))
     flash(g,end,go(q,26.15,27.1),gold,9)
     fade(sink,()=>line([250,end[1]],end,gold,2,true))
   })
 })
}

// The six records here are separate runs at k=120. Accepted times keep
// their actual spacing. Rejected attempts have a count, not invented times.
const adXY=r=>[143+10.2*r.steps,417-7660*r.error]
function work(g,q){
 const {fade,line,label,pair,curve,dot,tail}=g
 const lift=go(q,27.43,28.32),cost=go(q,28.95,29.6),exit=go(q,29.61,30.25)
 const rows=study.adaptive
 const P=adXY(rows[0])
 const route=t=>plus(xy(node(1.5,half.half),P,t),0,-67*sin(PI*t))
 fade(1-lift,()=>{curve(route,teal,2,lift,true);tail(route,lift,teal)})
 fade(go(lift,.17,.9),()=>{
   const v=5*go(q,28.07,28.97)
   const row=rows[min(5,floor(v+.30))]
   line([169,99],[169,417],ink,2)
   line([169,417],[962,417],ink,2)
   pair('相對誤差','Relative error',217,66,260,ink,25)
   label('k = 120',1094,106,32,teal)
   label('ε = '+Pnum(row.tol,4),641,77,32,dim)
   for(let i=0;i<rows.length;i++){
     const r=rows[i],p=adXY(r),progress=clamp(1+v-i)
     if(i>0)line(adXY(rows[i-1]),xy(adXY(rows[i-1]),p,progress),teal,3)
     fade(progress,()=>{
       const z=r.solves/3-r.steps
       line(p,[p[0],417],rail,1.5,true)
       ring(g,p,7.4,teal)
       label(r.steps,p[0],449,26,ink)
       if(i===0||i===5)label(Pnum(r.error,4),p[0]+5,p[1]-38,28,teal)
       if(cost){
         fade(cost,()=>{
           if(i===0||i===5){
             const u=i===0?466:885,h=i?257:p[1]
             line(p,[u,h],gold,2.3,true)
             label('3 × ('+r.steps+' + '+z+') = '+r.solves,u+(i?-136:136),h,27,gold)
           }
         })
       }
     })
   }
   pair('接納步數','Accepted steps',1094,423,222,ink,25)
   const x=t=>201+359*t
   line([201,531],[919,531],ink,2)
   for(const t of row.times)line([x(t),518],[x(t),544],teal,2.6)
   label('0',164,531,24,dim)
   label('t = 2',982,531,25,dim)
   fade(cost,()=>{
     for(let j=0;j<row.solves/3-row.steps;j++){
       for(let k=0;k<3;k++)dot([1064+22*j,518+11*k],4.2,gold)
     }
   })
 })
 const p=adXY(rows.at(-1)),path=t=>plus(xy(p,phasePoint(1,0),t),0,-95*sin(PI*t))
 fade(exit*(1-go(q,30,30.31)),()=>{curve(path,teal,2.6,exit,true);tail(path,exit,teal)})
}
function Pnum(a,r){return fixed(a,r)}
// Plot the state (A,B) against its conservative line. Negative coordinates,
// mass error normal to the line and componentwise error are independent.
const phasePoint=(a,b)=>[895+144*a,424-113*b]
const phase=({a,b})=>phasePoint(a,b)
export function coordinateState(h,method){
 const a=solve(h)
 return {now:a[method],exact:a[0],p:phase(a[method]),target:phase(a[0])}
}
function cupsAndPlane(g,h,method,o={}){
 const {fade,line,label,pair,dot,curve,arrow,brace}=g
 const {now,exact,target}=coordinateState(h,method)
 const z=o.from===undefined?now:solve(h)[o.from],k=o.progress??1
 const a=mix(z.a,now.a,k),b=mix(z.b,now.b,k)
 const x=phasePoint(a,b),err=max(abs(a-exact.a),abs(b-exact.b))
 const col=methodInk[method],minValue=min(a,b),s=a+b
 const show=o.stats??1,reveal=o.reveal??1,original=o.original??1
 const bridge=o.bridge??0
 const scale=mix(221/max(1.5,h),175,bridge)
 const zero=mix(330,381,bridge)
 for(let j=0;j<2;j++){
   const u=j?b:a,ref=j?exact.b:exact.a,X=mix(166+237*j,tx(j),bridge)
   // Reset the two teaching glasses as the first vessels of the cycle.
   // Drain the old illustration before establishing the new initial state.
   const amount=u*(1-go(bridge,0,.48))+(1-j)*go(bridge,.48,1)
   vessel(g,j,X,zero,69+bridge*6,scale,amount,mix(max(1.50,h),1.64,bridge),original>.86&&bridge<.01?ref:null)
   fade((1-bridge)*k,()=>label('AB'[j]+' = '+P(u,3),X,63,30,u<0?B:tint[j]))
 }
 fade(1-bridge,()=>{line([71,zero],[498,zero],dim,1.6,true);label('0',535,zero,24,dim)})
 const sticky=o.total??1
 fade(sticky,()=>{
   const where=520
   const x0=115,d=309/max(1,s,h)
   const split=x0+d*b,right=x0+d*s
   line([x0,where],[split,where],gold,7.5)
   if(a!==0)line([split,where-9],[right,where-9],a<0?B:teal,6)
   if(a<0)g.arrow([split,where-9],[right,where-9],B,3.2)
   line([x0+d,where-21],[x0+d,where+13],ink,2.7)
   fade(k,()=>label('A + B = '+P(s,3),268,563,31,abs(s-1)<1e-9?teal:B))
 })
 fade(reveal,()=>{
   fade(k,()=>pair(zh[method],methods[method],697,64,207,col,29))
   label('h = '+P(h),1009,61,33,ink)
   g.poly([[895,81],[1158,81],[1158,424],[895,424]],teal+'0E',0)
   line([565,424],[1173,424],ink,2.2)
   line([895,82],[895,483],ink,2.2)
   label('A',1200,424,29,teal)
   label('B',866,104,29,gold)
   for(const i of [-2,-1,1]){
     const [X,y]=phasePoint(i,0)
     line([X,y-7],[X,y+7],dim,1.65)
     label(i<0?'−'+(-i):i,X,453,23,dim)
   }
   for(const i of [1,2,3]){
     const [X,y]=phasePoint(0,i)
     line([X-7,y],[X+7,y],dim,1.65)
   }
   // Unit total is a diagonal. A solid segment marks the physical portion.
   line(phasePoint(-2,3),phasePoint(1.48,-.48),rail,2.7,true)
   line(phasePoint(0,1),phasePoint(1,0),teal,4)
   label('A + B = 1',1101,208,27,teal)
   line([1041,230],phasePoint(.515,.485),teal,1.5,true)
   const path=t=>phase(solve(t*h)[method])
   if(method!==0)fade(.35,()=>curve(path,col,3.8,1,false,130))
   fade(original,()=>{
     line(target,[895,target[1]],ink,1.65,true)
     line(target,[target[0],424],ink,1.65,true)
     ring(g,target,10.4,ink,2.5)
   })
   if(o.source!==undefined)fade(o.source,()=>{
     const p=phase(solve(h)[1]),r=phase(solve(h)[4])
     line(p,r,B,2.8,true)
     ring(g,p,6.8,B)
     if(method===5){line(r,x,gold,2.9,true);ring(g,r,6.3,gold)}
   })
   if(show>0&&method!==0)fade(show,()=>{
     const corner=[x[0],target[1]]
     line(target,corner,wine,2.8)
     line(corner,x,wine,2.8)
   })
   const color=minValue<0?B:col
   dot(x,7.8,color,paper)
   if(o.flash)flash(g,x,o.flash,color)
   fade(show*k,()=>{
     label('min = '+P(minValue,3),715,557,30,minValue<0?B:teal)
     label('‖e‖∞ = '+P(err,4),1062,557,30,wine)
   })
 })
}
function repair(g,q){
 const a=go(q,30.14,31.59),clip=go(q,32.01,32.97),scale=go(q,34.02,34.94)
 const h=1.5*a
 const m=q<32?1:q<34?4:5
 cupsAndPlane(g,h,m,{
   from:m===1?1:m===4?1:4,progress:m===1?1:m===4?clip:scale,
   original:go(q,34.84,35.51),source:win(q,32,32.55,35.19,36.02),
   bridge:go(q,36.42,37.06),reveal:1-go(q,36.41,36.93),
   total:win(q,30.63,31.29,36.39,36.86),stats:go(q,35.03,35.97),
   flash:q<34?go(q,32.93,33.94):go(q,35.96,36.89)
 })
 const {label,line,fade}=g
 fade(win(q,32.94,33.24,33.83,34.05),()=>{
   const t=go(q,33.03,33.84)
   line([321,486],[321+103*t,486],B,3.5)
   label('+0.5',370,457,29,B)
 })
 fade(win(q,34.94,35.29,36.23,36.87),()=>{
   const gap=exp(-1.5),u=go(q,35.1,36.45)
   segment(g,330,330-221/1.5*gap*u,264,wine,2.9)
   label('0.223',280,272,26,wine)
 })
}

// Use the dense early trace all the way through the change of time scale.
// Its last point equals sample eight on the long trace.
const swift=t=>t<=.08?samples(study.fast,t/.08):samples(study.slow,t/2)
const yNet=v=>440-284*v
function dynamics(g,q){
 const {fade,line,curve,dot,label,tail,pair,brace}=g
 const from=go(q,37.57,38.1),u=go(q,38.02,38.94),expand=go(q,38.89,39.99)
 const last=mix(.08,2,expand),span=u*last
 const X=t=>149+982*t/last
 const detail=go(q,39.88,40.68)
 if(from<1)fade(1-from,()=>cycle(g,14,true))
 for(let j=0;j<3;j++){
   const P=t=>[X(t),yNet(swift(t)[j])]
   const p=xy([tx(j)+75,381-175*(j===0)],P(span),from)
   fade(from,()=>{
     if(span<=.08)curve(v=>P(span*v),tint[j],3.7,1,j===2,160)
     else{
       curve(v=>P(.08*v),tint[j],3.7,1,j===2,160)
       curve(v=>P(.08+(span-.08)*v),tint[j],3.7,1,j===2,190)
     }
     if(j===2){
       line([149,440],[1131,440],rail,1.45)
       label('0',108,440,27,dim);label('1',108,156,27,dim)
     }
       fade((1-expand)*go(from,.83,1),()=>{
       label('ABC'[j],213+376*j,86,31,tint[j])
       label(Pnum(swift(span)[j],3),342+376*j,86,29,tint[j])
     })
   })
   dot(p,7,tint[j],paper)
 }
 fade(from,()=>{
   label('0',149,480,27,dim);label('t = '+P(last),1131,480,28,dim)
   line([X(span),144],[X(span),440],dim,1.8,true)
   const x=X(.08)
   fade(expand,()=>{
     line([x,145],[x,440],gold,2.1,true)
     label('k = 120',258,69,31,teal)
     label('0.08',239,477,24,gold)
     fade(1-detail,()=>label('y(t) = exp(tQ) y₀',806,74,34,ink))
   })
   fade(detail,()=>{
     label('1 − h k ≥ 0',588,69,35,wine)
     label('h ≤ 1 / 120',966,69,35,teal)
     const arm=go(q,40.06,40.87),n=240*go(q,40.83,41.86)
     const dl=982*rateLimit(120)/2
     line([149,501],[149+dl,501],wine,4)
     line([149+dl,501],[149+dl*(1+16*arm),550],rail,1.6)
     line([149,501],[149,550],rail,1.6)
     brace(149,149+dl*(1+16*arm),552,wine)
     fade(arm,()=>label('×17',271,553,24,wine))
     for(let i=0;i<=n;i++){
       const x=149+i*dl
       line([x,495],[x,i%48?506:521],i%48?teal:wine,i%48?1.2:2.8)
       if(i%48===0)dot([x,495],3.6,wine)
     }
     fade(go(n,94,220),()=>label('2 ÷ (1 / 120) = 240',704,553,30,teal))
   })
 })
}
function four(g,q){
 const {fade,label,dot,line,curve,tail,pair}=g
 const h=3*go(q,41.99,42.88),r=solve(h)[2]
 const values=[-1,-(1-h/2),-(1-h/2*(1-h/2)),-(1-h*(1-h/2*(1-h/2)))]
 for(let j=0;j<4;j++){
   const x=691+135*j,z=values[j],phase=go(q,41.75+.105*j,42.27+.11*j)
   fade(phase,()=>{
     const y=280-39*z
     line([x,280],[x,y],violet,3.1)
     dot([x,y],7,violet,paper)
     label('k'+(j+1),x,413,28,violet)
     label(P(z,3),x,460,25,ink)
   })
 }
 line([629,280],[1169,280],rail,2.1)
 label('RK4',763,82,34,violet)
 label('h = '+P(h),1012,82,32,ink)
 for(let j=0;j<2;j++){
   const x=181+j*236,v=j?r.b:r.a
   vessel(g,j,x,381,70,178,v,1.55)
   label('AB'[j]+' = '+P(v,3),x,62,29,v<0?B:tint[j])
 }
 pair('兩杯示例','Two cups',312,540,334,dim,25)
 fade(go(q,42.67,42.95),()=>{
   label('A + B = 1',871,548,32,teal)
   flash(g,[487,381-178*r.b],go(q,42.75,43.16),B)
 })
}
const netP=(t,v)=>[167+451*t,yNet(v)]
function early(g,q){
 const {line,curve,fade,dot,label,brace}=g
 const t=go(q,42.97,43.74)
 for(let j=0;j<3;j++){
   const fn=u=>netP(2*u,samples(study.slow,u)[j])
   curve(fn,tint[j]+'9D',2.7,1,true,200)
   const f=v=>[167+902*v,samples(study.fast,v)[j]]
   curve(v=>[f(v)[0],yNet(f(v)[1])],tint[j],3.8,t,false,160)
   dot([f(t)[0],yNet(f(t)[1])],6,tint[j],paper)
 }
 line([167,440],[1069,440],rail,2)
 label('k = 120',282,82,31,teal)
 label('0.08 / 2 = 4%',865,82,32,ink)
 const x=167+.04*902
 line([x,440],[mix(x,1069,t),501],gold,2.1)
 line([167,440],[167,501],gold,2.1)
 brace(167,mix(x,1069,t),501,gold)
 label('×25',615,549,30,gold)
}
// At k=2 the target step .45 gives five equal intervals. The plotted
// straight segments do not create extra numerical steps.
function verify(g,q){
 const {fade,line,label,curve,dot,tail,pair,brace}=g
 const reveal=go(q,43.89,44.87),r=go(q,44.83,45.84)
 const inspect=go(q,46.94,47.86),compare=go(q,47.74,48.69)
 const X=v=>167+902*v,Y=yNet
 const comp=go(q,48.05,48.61)
 const f=study.coarse[0],ref=study.ref.at(-1)
 const err=hypot(...f.at(-1).map((x,j)=>x-ref[j]))/hypot(...ref)
 label('k = 2',239,73,32,teal)
 fade(1-go(q,44.85,45.22),()=>label('y(t) = exp(tQ) y₀',695,75,36,ink))
 line([167,440],[1069,440],rail,2.2)
 for(let j=0;j<3;j++){
   const p=t=>[X(t),Y(samples(study.ref,t)[j])]
   curve(p,tint[j],3.6,reveal,j===2,100)
   tail(p,reveal,tint[j],6.8,.031)
 }
 for(let i=0;i<=5;i++){
   const x=X(i/5),z=go(r,.14*i,.14*i+.22)
   fade(z,()=>{
     line([x,139],[x,440],rail,1.4,true)
     label(P(.4*i,1),x,477,25,dim)
     for(const j of [0,1,2]){
       const y=Y(f[i][j])
       if(i>0)line([X((i-1)/5),Y(f[i-1][j])],[x,y],tint[j]+'83',1.9,true)
       ring(g,[x,y],7,tint[j])
       flash(g,[x,y],go(inspect,i*.14,.27+i*.14),gold)
     }
   })
 }
 fade(r,()=>{ring(g,[1057,73],8.2,ink);label('Euler',1136,73,30,ink)})
 fade(win(q,45.15,45.43,45.94,46.19),()=>label('Euler    RK4    Implicit',646,550,33,ink))
 fade(win(q,46,46.38,46.89,47.19),()=>{
   label('N = ⌈2 / 0.45⌉ = 5',629,73,31,ink)
   const t=go(q,46.21,46.9)
   brace(167,X(.225-.025*t),518,gold)
   label('h = 2 / 5 = 0.4',735,536,32,gold)
 })
 fade(win(q,47,47.39,47.84,48.14),()=>{
   label('min = 0',549,73,32,teal)
   label('max |ΔΣ| = '+P(study.cornerDrift,0),755,548,31,wine)
   const x=X(inspect)
   line([x,134],[x,440],gold,2.3)
 })
 fade(compare,()=>{
   for(let j=0;j<3;j++){
     const y=Y(f.at(-1)[j]),z=Y(ref[j]),x=1101+29*j
     line([1069,y],[x,y],tint[j],1.8,true)
     line([1069,z],[x,z],dim,1.8,true)
     segment(g,z,y,x,tint[j],3.6)
   }
   label('‖y₅ − y(2)‖₂ / ‖y(2)‖₂',647,70,33,ink)
   fade(comp,()=>label('≈ '+P(err,5),650,546,40,wine))
 })
}
const logX=x=>290+641*(x+16)/96
function arithmetic(g,q){
 const {line,label,fade,pair,arrow,dot,curve,tail}=g
 const switchOver=go(q,49.77,50.28)
 fade(1-switchOver,()=>{
   for(let i=0;i<3;i++){
     const r=study.maps[i],x=logX(log10(r.drift)),y=163+128*i
     const t=go(q,48.79+.11*i,49.49+.09*i),c=methodInk[i+1]
     const from=netP(2,study.coarse[0].at(-1)[i])
     const P=u=>plus(xy(from,[x,y],u),-40*sin(PI*u),0)
     const p=P(t)
     const amount=go(t,.25,.86)
     line(xy(p,[290,y],amount),p,c,3.4);dot(p,7,c,paper)
     fade(go(t,.56,1),()=>{label(methods[i+1],174,y,29,c);label(sci(r.drift),1099,y,28,c)})
   }
   for(const e of [-16,0,20,40,60,80])label(e,logX(e),496,23,dim)
   label('log₁₀ max |ΔΣ|',632,555,32,ink)
 })
 fade(switchOver,()=>{
   const z=go(q,50.19,50.86)
   label('(10¹⁶ + 1) − 10¹⁶',640,90,39,wine)
   for(const j of [0,1]){
     const y=236+146*j,c=j?B:teal
     pair(...(j?['雙精度','Binary64']:['精確算術','Exact']),217,y,226,c,27)
     label('10 000 000 000 000 00',615,y,35,ink)
     label(j?'0':'1',803,y,36,c)
     const left=mix(430,765,z)
     line([430,y+26],[left,y+26],c,2.8)
     fade(z,()=>{
       arrow([843,y],[1004,y],c,3.4)
       label(j?(1e16+1)-1e16:1,1073,y,42,c)
     })
   }
   pair('示例','Illustration',644,542,254,dim,26)
 })
}

// A shrinking step in the two-cup illustration reduces the local endpoint
// error. Nonlinear rates are then left deliberately unspecified.
function scope(g,q){
 const {line,curve,dot,label,fade,tail,arrow,pair}=g
 const end=go(q,53.68,54.42)
 const h=1.8-1.54*go(q,53,53.97)
 const X=x=>183+419*x,Y=x=>457-284*x
 const I=u=>[X(u),Y(1/(1+u))],E=u=>[X(u),Y(exp(-u))]
 fade(1-end,()=>{
   line([183,457],[1021,457],dim,2)
   curve(u=>I(2*u),teal,3.8);curve(u=>E(2*u),wine,3.8,1,true)
   const p=I(h),z=E(h)
   label('A₁ = 1 / (1 + h)',373,86,33,teal)
   label('A = e⁻ʰ',775,86,33,wine)
   pair('兩杯示例','Two cups',1099,84,194,ink,25)
   line(p,z,gold,4)
   dot(p,7.6,teal,paper);ring(g,z,7,wine)
   label('h = '+P(h),577,536,32,ink)
   label('Δ = '+P(1/(1+h)-exp(-h),4),955,536,29,gold)
 })
 const shift=go(q,54.82,55.81)
 const left=xy(I(h),[167,330],end),right=xy(E(h),[405,330],end)
 for(let i=0;i<2;i++){
   const origin=i?E(h):I(h)
   const finish=i?[952,317]:[333,317]
   const v=plus(xy(xy(origin,finish,end),i?right:left,shift),0,-70*sin(PI*shift))
   const color=tint[i]
   fade(end,()=>{
     ring(g,v,mix(9,52,end),color,3.3)
     fade(go(end,.53,1),()=>label('AB'[i],...v,37,color))
   })
 }
 fade(win(q,54.06,54.45,54.88,55.28),()=>{
   const u=go(q,54.28,55.03)
   arrow([409,317],[409+464*u,317],ink,3.1)
   label('F(A, B)',639,227,36,wine)
   fade(sin(PI*u),()=>dot([409+464*u,317],7,gold,paper))
 })
 fade(go(q,55.02,55.52),()=>{
   label('A < 0 ?',859,101,42,B)
   const y=302
   for(let j=0;j<2;j++){
     const x=718+319*j
     const z=go(q,55.14+.13*j,55.75+.13*j)
     const a=[859,154],p=xy(a,[x,255],z)
     arrow(a,p,j?teal:gold,3)
     fade(z,()=>{
       pair(...(j?['數值步進','Numerical step']:['連續方程','Equation']),x,y+19,269,ink,28)
       label(j?'y → y + h Q y':'y′ = Q y',x,413,32,j?teal:gold)
     })
   }
 })
}
function closeFilm(g,q){
 const crossing=go(q,56.03,57.78),clip=go(q,58.01,58.7),implicitStep=go(q,59.05,59.82)
 const method=q<58?1:q<59?4:3
 const h=.25+1.25*crossing
 cupsAndPlane(g,h,method,{
   from:method===1?1:method===4?1:4,progress:method===1?1:method===4?clip:implicitStep,
   source:win(q,58.02,58.38,58.79,59.22),
   reveal:1-go(q,60.75,61.38),total:go(q,57.24,57.69),original:go(q,57.65,58.08),stats:go(q,57.77,58.29),
   flash:q<58?go(q,56.83,57.51):q<59?go(q,58.47,59):go(q,59.57,60.04)
 })
 const {fade,line,arrow,label,curve,tail}=g
 fade(win(q,59.82,60.13,60.44,60.78),()=>{
   for(const [j,v] of [one,1-one].entries()){
     const x=166+j*237,y=330-221*v/1.5
     segment(g,330,y,x+87,tint[j],3.4)
     flash(g,[x+87,y],go(q,60,60.61),tint[j])
   }
 })
 const u=go(q,60.36,60.89)
 fade(1-go(q,60.86,61.19),()=>{
   if(u)g.dot([115+206*u,520],6,teal,paper)
 })
 const k=go(q,60.92,61.87)
 if(k){
   const a=phase(solve(h)[3]),p=phase(solve(h)[0])
   fade(k,()=>{
     const delta=one-E
     const U=166+87,V=330-221*one/1.5
     segment(g,V,V+221*delta/1.5,U,wine,3.4)
     const R=[U,V+221*delta/1.5]
     g.dot(R,5.2,wine,paper)
     line(R,[287,R[1]],wine,2.2)
   })
   const span=go(q,61.08,61.84),spread=go(q,60.78,61.32)
   const t=1.5*span,point=(m,T)=>[623+352*T,438-283*solve(T)[m].a]
   // Draw the error at a common horizon h. Each point is a *single*
   // implicit step at that h, never the path through intermediate steps.
   for(let j=0;j<2;j++){
     const col=j?teal:wine,fn=v=>point(j?3:0,t*v)
     const p0=j?a:p,target=fn(1)
     const transfer=u=>plus(xy(p0,target,u),0,-95*sin(PI*u))
     fade(1-spread,()=>curve(transfer,col,2.2,spread,true))
     g.dot(transfer(spread),7,col,paper)
     fade(spread,()=>curve(fn,col,3.6,1,!j))
   }
   fade(spread,()=>{
     const exact=point(0,t),last=point(3,t)
     line([623,438],[1151,438],dim,2)
     line([623,134],[623,438],dim,2)
     line(last,exact,gold,4.8)
     for(let i=0;i<52*span;i++){
       const h=i*1.5/52
       fade(.23,()=>line(point(0,h),point(3,h),gold,3))
     }
     label('1 / (1 + h)',768,84,30,teal)
     label('e⁻ʰ',1063,84,34,wine)
     label('h = '+P(t),761,552,31,ink)
     label('Δ = '+P(solve(t)[3].error,4),1067,552,31,wine)
     label('1',589,155,26,dim)
     flash(g,last,go(q,61.65,62),gold,9)
   })
 }
}
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params)return cupsAndPlane(g,s.params.h,s.params.method)
 const q=starts[s.chapter]+s.cue+s.u
 // Global ordinal coordinates survive chapter seeking and do not depend on
 // the length of the narration. Only the lab and the captions are external.
 const play=(a,b,c,d,fn)=>{if(q>a&&q<d)g.fade(win(q,a,b,c,d),()=>fn(g,q))}
 if(q<5.24)opening(g,q)
 if(q>=5.24&&q<11.37)compare(g,q)
 play(10.9,11.22,14.87,15.36,cycle)
 play(14.73,15.22,19.86,20.28,grids)
 play(19.88,20.31,27.44,28.03,implicit)
 play(27.27,27.88,29.63,30.16,work)
 play(29.83,30.34,37,37.23,repair)
 play(36.99,37.22,41.53,42,dynamics)
 play(41.79,42.13,42.86,43.13,four)
 // Bring four of the time marks onto the four stages, then return to
 // the early interval. Travel strokes are guides, never trajectory data.
 if(q>41.47&&q<42.41)for(let j=0;j<4;j++){
   const a=go(q,41.47+.044*j,42.04+.104*j)
   const p=[149+982*(j+1)/5,495],r=[691+135*j,280]
   const path=u=>plus(xy(p,r,u),0,-139*sin(PI*u))
   g.fade(sin(PI*a),()=>{g.curve(path,violet,1.9,a,true);g.tail(path,a,violet,6)})
 }
 if(q>42.75&&q<43.44){
   const a=go(q,42.75,43.44)
   const route=u=>plus(xy([487,447.75],netP(0,1),u),0,-81*sin(PI*u))
   g.fade(sin(PI*a),()=>{g.curve(route,gold,2.2,a,true);g.tail(route,a,gold,6.5)})
 }
 play(42.96,43.25,43.69,44.07,early)
 play(43.73,44.19,48.71,49.16,verify)
 play(48.68,49.11,50.78,51.17,arithmetic)
 play(50.9,51.27,52.90,53.30,(g,q)=>grids(g,q,true))
 play(53.01,53.34,55.79,56.19,scope)
 play(55.84,56.24,62.01,63,closeFilm)
}
