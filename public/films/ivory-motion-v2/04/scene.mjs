/** Which side was heated? All times, temperatures and coordinates are dimensionless.
 * Only the layouts, trial counts and certificates are read from the published record.
 * Time advances from the cue clock. All other diagrams are evaluated from the model.
 */
import {trials,designs,bounds} from './data.mjs'
export const times=[.08,.12,.18,.26,.38,.52,.72,1]
const {PI,exp,cos,sin,sqrt,abs,hypot}=Math
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const mix=(a,b,p)=>a+(b-a)*p
function move(q,a,b){const x=clamp((q-a)/(b-a));return x*x*(3-2*x)}
const f=(n,d=2)=>n.toFixed(d)
const modes=Array.from({length:33},(_,j)=>PI*(j+1))
function shape(a,t,D=.05){
  if(!(t>=.08))throw new RangeError('Use a model time of at least 0.08')
  const v=[]
  for(const w of modes){
    const e=exp(-D*w*w*t)
    if(e<1e-18)break
    v.push(2*cos(w*a)*e)
  }
  return x=>{
    // The midpoint annihilates odd modes analytically.
    const p=2*cos(PI*x)
    let y=1,k=1,m=x===.5?0:p/2
    for(const r of v){
      y+=r*m
      const next=(x===.5?0:p)*m-k;k=m;m=next
    }
    return y
  }
}
export function kernel(x,t,a=.23){return shape(a,t)(x)}
export const readings=(x,delay=0,a=.23)=>times.map(t=>kernel(x,t+delay,a))
const dot=(a,b)=>a.reduce((v,u,i)=>v+u*b[i],0)
const diff=(a,b)=>a.map((v,i)=>v-b[i])
const target=readings(.5)
export function profile(a,x=.5){
  const y=x===.5?target:readings(x),candidate=readings(x,0,a)
  const strength=clamp(dot(candidate,y)/dot(candidate,candidate),.7,1.3)
  const response=candidate.map(r=>strength*r)
  const delta=diff(response,y)
  return {strength,response,sse:dot(delta,delta)}
}
export function information(x,delay=0){
  const mu=readings(x,delay)
  const shift=times.map(t=>modes.reduce((sum,w,j)=>sum-2*w*sin(w*.23)*((x===.5&&j%2===0)?0:cos(w*x))*exp(-.05*w*w*(t+delay)),0))
  const aa=dot(mu,mu),bb=dot(shift,shift),ab=dot(mu,shift)
  const max=(aa+bb+hypot(aa-bb,2*ab))/2
  return {mu,shift,smallest:Math.max(0,(aa*bb-ab*ab)/max)/.05**2}
}
// Integrate each positive normal tail directly. Subtracting a CDF from one erases rare events.
const nodes=[.125233408511469,.367831498998180,.587317954286617,.769902674194305,.904117256370475,.981560634246719]
const weights=[.249147045813403,.233492536538355,.203167426723066,.160078328543346,.106939325995318,.047175336386512]
function normalTail(z){
  if(z===0)return .5
  let sum=0
  for(let i=0;i<12;i++)for(let k=0;k<6;k++){
    const a=i+.5,b=.5*nodes[k]
    sum+=weights[k]*(exp(-.5*(z+a-b)**2)+exp(-.5*(z+a+b)**2))
  }
  return .5*sum/sqrt(2*PI)
}
export function compare({x,delay}){
  const left=readings(x,delay),right=readings(1-x,delay)
  const distance=hypot(...diff(left,right))/.05
  return {left,right,distance,error:normalTail(distance/2)}
}
const percent=e=>e<.00005?'< 0.005%':f(e*100)+'%'
export const lab={
 title:['將溫度計移離中點','Move the probe off centre'],
 intro:['一次只發出一個脈衝。兩個已知位置 0.23、0.77 機會相等。拖動測點，再延後八次取樣。比較預測距離及理論誤判率。數值按無量綱模型即時計算。',
        'One pulse, equally likely at 0.23 or 0.77. Move the probe, then delay all eight readings. Compare separation and theoretical error, calculated live in model units.'],
 chapter:3,
 controls:[
  {key:'x',label:['測點位置 x','Probe position x'],min:.46,max:.54,step:.001,value:.5},
  {key:'delay',label:['整組取樣延遲','Delay of all readings'],min:0,max:8,step:.1,value:0}
 ],
 format(key,v){return f(v,key==='x'?3:1)},
 readout(p){
   const {distance,error}=compare(p),d=f(distance,3),e=percent(error),v=information(p.x,p.delay).smallest,h=v<.0005?'< 0.0005':f(v,3)
   return ['在 A = 1、a = 0.23、固定 D = 0.05 下，局部資訊的最小特徵值為 '+h+'。兩組預測相距 '+d+' 個標準差。最佳二選一誤判率 '+e+'。此值不適用於未知強度與擴散率的連續反演。',
    'At A = 1 and a = 0.23 with D fixed at 0.05, the smallest local information eigenvalue is '+h+'. The two predictions are '+d+' standard deviations apart. Optimal two-choice error '+e+'. This assumes known strength and diffusivity.']
 }
}
export function filmProbe(q,last=false){
  if(last)return {x:.49,delay:4*move(q,5.91,6.84)+4*move(q,7.27,7.78)}
  return {x:.5-.005*move(q,5.86,6.56)-.005*move(q,7,7.56)-.01*move(q,8.99,9.6),delay:0}
}

export const nativePalette=true
const A='#9B4421',B='#A12B4B',teal='#086C70',gold='#875607',
      ink='#231F23',dim='#5E5256',rail='#AC998A',paper='#FBF6E9',wash='#E8DDCC',wine='#7A1E3A'
const {min,max,round,log1p,floor}=Math
const seq=(n,fn)=>Array.from({length:n},(_,j)=>fn(j))
const xy=(p,r,t)=>p.map((v,i)=>mix(v,r[i],t))
const plus=(p,x,y)=>[p[0]+x,p[1]+y]
const go=move,live=(q,a,b,r=.32)=>go(q,a,a+r)*(1-go(q,b-r,b))
const tint=[A,B],sgn=[1,-1],sites=[.23,.77],names=['D-opt','E-opt','Ext. E','⅓, ⅔','¼, ½','Maximin']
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
// The horizontal material coordinate belongs to the tape, the rod,
// its sensor positions and the eventual source search.
function bar(g,y,x=119,z=1161,t=1){
 const {line,fade}=g
 line([x,y],[z,y],wash,9)
 line([x,y],[z,y],dim,2)
 fade(t,()=>{
   for(const [X,k] of [[x,-1],[z,1]]){
     line([X,y-20],[X,y+20],ink,3.6)
     for(let i=0;i<4;i++)line([X,y-19+10*i],[X+12*k,y-10+10*i],rail)
   }
 })
}
function needle(g,x,y,k=1){
 g.fade(k,()=>{
   g.line([x,y-37],[x,y],teal,7)
   g.line([x,y-29],[x,y-16],paper,2)
   g.dot([x,y],10,teal,paper)
 })
}
function gradientBand(g,vals,o,col,amount=.23){
 const {poly,line,fade}=g
 fade(amount,()=>poly([...vals,...o.slice().reverse()],col,0))
 for(let i=0;i<vals.length;i+=2)fade(amount*.87,()=>line(o[i],vals[i],col,1.45))
}
const grid=seq(161,i=>i/160)
function cast(g,X,Y,k,col,amp=.24,drawLine=true,dash=false){
 const arr=grid.map(u=>X(u,k(u))),base=grid.map(Y)
 gradientBand(g,arr,base,col,amp)
 if(drawLine)g.poly(arr,col,4,dash)
}
function glyph(g,u,y,j,k=1){
 const {dot,line,fade,mark}=g
 const x=axis(u)
 fade(k,()=>{
   for(let i=3;i>=1;i--)fade(.13,()=>dot([x,y],11+i*6,tint[j]))
   mark([x,y],j,12)
 })
}
const tapeX=i=>202+i*125
function tape(g,Y,amp,count=8,slide=1){
 const {line,fade,poly,dot}=g
 line([142,Y],[1142,Y],rail,1.8)
 const all=target.map((n,i)=>[tapeX(i),Y-n*amp])
 for(let i=0;i<8;i++){
   const p=all[i],a=[p[0],Y]
   dot(a,2,dim)
   fade(clamp(count-i),()=>{
     const z=xy(a,p,slide)
     line(a,z,teal,2.3)
     dot(z,7,teal,paper)
   })
 }
}


function rodY(q){
 return 429-146*go(q,5.51,6.59)+83*go(q,9.19,10.86)+28*go(q,12.32,13.42)-65*go(q,13.59,14.85)+29*go(q,15.89,17.04)
}
export function samplingTime(q){
 const a=.72*(go(q,3.58,5.53)-go(q,5.55,6.18))
 return clamp(.08+a+.92*go(q,6.14,8.26)-.74*go(q,8.92,9.94),.08,1)
}
function opening(g,q){
 const {label,pair,line,curve,fade,dot,poly,arrow,tail,mark,brace}=g
 const r=go(q,.72,1.81),t=samplingTime(q)
 const y=rodY(q),Y=403+171*r,h=176-121*r
 const a=shape(.23,t),b=x=>a(1-x),reverse=go(q,5.75,6.41)
 const sy=75-29*go(q,5.36,6.08)+30*go(q,8.76,10.02)
 const unroll=1
 const read=t<1?max(0,times.filter(z=>z<=t+.0001).length):8
 const count=q<6?8-8*go(q,1.72,2.66):q>8.26?8:read
 fade(1-go(q,8.81,9.54),()=>{
   for(const z of [Y+14,Y-h-16])line([142,z],[1142,z],rail,1.6,true)
   for(const [x,s] of [[142,-1],[1142,1]]){
     const fray=j=>[x+s*((j%2)*7-3),Y+14-(h+30)*j/20]
     poly(seq(21,fray),rail,1.4)
     for(let i=0;i<7;i++)dot([x-10*s,Y-h-6+(h+10)*i/6],2.3,rail)
   }
   tape(g,Y,h,count,unroll)
   fade(live(q,8.16,9.35,.22),()=>{
     const u=go(q,8.21,9.09)
     const v=a=>{
       const i=min(6,floor(a*7)),t=mix(times[i],times[i+1],7*a-i)
       return [tapeX(7*a),Y-h*kernel(.5,t)]
     }
     curve(v,A,4,u)
     curve(v,B,3,u,true)
     tail(v,u,teal,6)
     fade(live(q,8.2,8.98,.18),()=>label('L(½,t) = R(½,t)',640,72,36,teal))
   })
   fade(1-go(q,.73,1.32),()=>{
     label('?',640,116,64,wine)
     for(const [j,start] of sites.entries()){
       const x=axis(start),from=[x,115],u=go(q,0,.9)
       const path=v=>[mix(x,640+(-1+2*j)*76,v),115-35*sin(PI*v)]
       curve(path,tint[j],2.4,1,true)
       tail(path,u,tint[j],7,.18)
       mark(from,j,11)
     }
     for(let i=0;i<8;i++)fade(go(q,.09*i,.09*i+.28),()=>label(f(target[i],3),tapeX(i),Y+51,26,teal))
   })
 })
 const open=go(q,.72,1.59)
 const rx=.5*open
 fade(open,()=>bar(g,y,axis(.5-rx),axis(.5+rx),open))
 fade(live(q,1,3.76),()=>{
   label('x = ½',640,y-93,37,teal)
   label('0',119,y+39,26);label('1',1161,y+39,26)
   for(const [x,k] of [[119,1],[1161,-1]]){
     const slide=go(q,1.14,2.23)
     arrow([x+k*123,y-35],[x+k*max(1,123-122*slide),y-35],dim,3)
     arrow([x,y-63],[x+k*90*go(q,1.62,2.57),y-63],teal,3)
   }
 })
 fade(1-go(q,1.94,2.47),()=>{
   const a=go(q,.35,1.29)
   tail(v=>[mix(203,640,v),mix(395,y-40,v)-114*sin(v*PI)],a,teal,6)
 })
 for(const j of [0,1]){
   const x=axis(sites[j]),k=go(q,1.78+j*.48,2.37+j*.48),z=y-222*(1-go(q,2.84+j*.12,3.71+j*.15))
   fade(k*(1-go(q,3.75,4.07)),()=>{
     arrow([x,z],[x,y-17],tint[j])
     mark([x,z],j,11)
     label(f(sites[j]),x,z-45,36,tint[j])
   })
 }
 fade(live(q,2.87,4.16,.35),()=>{
   label('A = 1',482,91,39,ink)
   label('D = 0.05',797,91,39,ink)
 })
 fade(go(q,3.6,4.09),()=>{
   for(const [j,v] of [a,b].entries())fade(j?reverse:1,()=>{
     const k=sgn[j]*sy
     const F=x=>[axis(x),y-k*v(x)]
     cast(g,(x,z)=>[axis(x),y-k*z],x=>[axis(x),y],v,tint[j],.16)
     glyph(g,sites[j],y,j)
     fade(live(q,3.97,5.48),()=>{
       for(let i=1;i<=3;i++){
         let h=shape(.23,max(.08,t-.076*i))
         fade(.42-i*.08,()=>curve(x=>[axis(x),y-sy*h(x)],A,2,1,true))
       }
       dot(F(.23),7,A,paper)
     })
     fade(live(q,6.19,9.31),()=>{
       line([640,y],F(.5),teal,4)
       mark(F(.5),j,8)
       const i=read-1
       if(i>=0&&q<8.46){
         const w=times[i],next=times[i+1]??1.1,gain=go(t,w,w+(next-w)*.39)
         const p=[640,y-k*target[i]],p1=[tapeX(i),Y-h*target[i]]
         line(p,p1,tint[j],1.5,true)
         const path=v=>plus(xy(p,p1,v),(-1+2*j)*sin(v*PI)*71,0)
         tail(path,gain,tint[j],6)
       }
     })
   })
   fade(live(q,4.88,6.13,.3),()=>{
     const v=go(q,4.87,5.93)
     const path=u=>[axis(u),y-sy*a(u)]
     const n=round(160*v),z=grid.slice(0,n+1)
     if(n>0)gradientBand(g,z.map(path),z.map(u=>[axis(u),y]),A,.20)
     tail(path,v,A)
     line(path(v),[axis(v),y],A,2.8)
     label('∫₀¹ u(x,t) dx = 1',849,102,42,A)
   })
   fade(live(q,6,9.32,.36),()=>label('t = '+f(t,2),1016,77,32,dim))
 })
 needle(g,640,y,go(q,.68,1.16))
 fade(live(q,8.76,10.24,.42),()=>{
   const z=y-sy*a(.5)
   brace(axis(.23),640,98,A)
   brace(640,axis(.77),98,B)
   label('0.27',498,63,33,A);label('0.27',782,63,33,B)
   line([640,98],[640,y+sy*a(.5)],teal,2,true)
   dot([640,z],7,teal)
 })
}


const field=shape(.23,.26)
function reflection(g,q){
 const {label,pair,line,curve,fade,dot,poly,arrow,tail,mark,brace}=g
 const y=rodY(q),moveB=go(q,11.8,13),turn=PI*(go(q,9.89,11.51)-go(q,11.55,12.78))
 const subtract=go(q,13.68,14.74),restore=go(q,15.94,16.78)
 const lift=go(q,12.76,13.62),reduce=subtract*(1-restore)
 const h=76+26*moveB+33*reduce-27*restore
 const flip=u=>[640+1042*(u-.5)*cos(turn),y+164*(u-.5)*sin(turn)]
 const common=x=>(field(x)+field(1-x))*.5
 const Y=(j,x)=>y-h*((j?field(1-x):field(x))-reduce*common(x))*(j?2*moveB-1:1)
 const retract=go(q,16.57,17.56)
 bar(g,y)
 fade((1-turn/PI*.76)*(1-go(q,16.21,17.16)),()=>glyph(g,.77,y,1))
 fade(1-retract,()=>{
   const D=grid.map(x=>[axis(x),Y(1,x)])
   gradientBand(g,D,grid.map(x=>[axis(x),y]),B,.15)
   poly(D,B,4,true)
   const o=grid.map(flip),v=o.map(([x,t],i)=>[x,Y(0,grid[i])+t-y])
   gradientBand(g,v,o,A,abs(cos(turn))*.16)
   poly(o,A,2);poly(v,A,4)
   mark(flip(.23),0,10)
   fade(live(q,9.83,12.97,.42),()=>{
     const p=flip(.23),r=flip(.77)
     const sweep=x=>[640-281.34*cos(PI*x),y-.27*164*sin(PI*x)]
     curve(sweep,gold,2,turn/PI,true)
     tail(sweep,turn/PI,A,9)
     mark(r,1,9)
     for(const x of [.09,.16,.28,.42,.5,.63,.77,.88]){
       const a=flip(x),b=plus(a,0,-h*field(x))
       line(a,b,A,2)
       dot(b,5,A,paper)
     }
     label('x    ↦    1 − x',640,74,40,wine)
     fade(go(q,11.48,12.26),()=>{
       line([640,137],[640,554],teal,2.7,true)
       label('½',640,566,33,teal)
     })
   })
   fade(lift*(1-go(q,14.04,14.85)),()=>{
     const cr=x=>[axis(x),y-h*(1-reduce)*common(x)]
     for(let j=0;j<=24;j++){
       const u=j/24,P=cr(u)
       line([P[0],Y(0,u)],[P[0],Y(1,u)],rail,1.8)
       dot(P,4.5,teal,paper,1)
     }
     curve(cr,teal,4,go(q,12.86,13.87))
     label('C = (L + R) / 2',640,65,40,teal)
   })
   fade(live(q,14.58,16.27),()=>{
     const X=.5-.088*go(q,15.29,16.02)
     const a=[axis(X),Y(0,X)],b=[axis(X),Y(1,X)]
     line(a,b,ink,3);mark(a,0);mark(b,1)
     label('L − C',336,93,36,A);label('R − C',944,93,36,B)
     label('x = '+f(X,3),axis(X),523,32,teal)
     fade(go(q,15.03,15.58),()=>{
       line([640,y-104],[640,y+104],teal,2,true)
       label('0',668,y+28,30,teal)
     })
   })
 })
 fade(live(q,14.01,15.51,.38),()=>{
   const p=.09+.41*go(q,14.17,15.35)
   for(const v of [p,1-p])for(let j=0;j<2;j++){
     arrow([axis(v),y],[axis(v),Y(j,v)],tint[j],3.5)
     mark([axis(v),Y(j,v)],j,7)
   }
 })
 const reach=go(q,15.83,16.73)
 const source=.5-.088*go(q,15.29,16.02)
 fade(1-reach,()=>needle(g,axis(source),y))
 const join=go(q,19.39,20.22)
 const side=j=>axis(mix(source,.5,reach)+(-1+2*j)*reach*(1-join)/6)
 for(const j of [0,1])needle(g,side(j),y,reach)
 const zoom=go(q,16.74,17.81)
 fade(zoom*(1-join),()=>{
   const add=go(q,18.84,19.51),split=go(q,17.41,17.92)
   for(const j of [0,1]){
     const x=side(j)
     
     // Both signed channels travel to their own slot. Switching a hypothesis
     // exchanges lengths. Adding joins the two ends on a common scale.
     const commonY=150+j*321
     const start=208
     let total=0
     for(const h of [0,1]){
       const u=field((1+(h^j))/3)
       const origin=[side(h),Y(j,(h+1)/3)]
       const base=[mix(241+h*503,start+total*321,add),commonY]
       const dest=[base[0]+u*mix(178,321,add),base[1]]
       const head=xy(origin,dest,zoom)
       const foot=xy([side(h),y],base,zoom)
       if(j===1){
         // Trace the very same magnitude from the opposite labelled channel.
         const transit=go(q,17.77+.17*h,18.71+.17*h)
         const source=[241+(1-h)*503+u*178,150]
         const arc=t=>plus(xy(source,head,t),(h?1:-1)*72*sin(t*PI),0)
         fade(live(q,17.73,19.12,.28),()=>{
           curve(arc,h?A:B,2,transit,true)
           tail(arc,transit,h?A:B,7)
         })
       }
       arrow(foot,head,tint[j],5)
       mark(head,j,9)
       fade(go(q,17.64,17.99)*(1-add),()=>label(f(u,3),(head[0]+foot[0])/2,head[1]+(j?39:-36),31,tint[j]))
       total+=u
     }
     fade(split,()=>label(j?'R':'L',133,commonY,36,tint[j]))
     fade(add,()=>label('≈ '+f(total,3),1087,commonY,35,tint[j]))
   }
   fade(go(q,17.69,18.01)*(1-add),()=>{
     for(const j of [0,1])label(j?'x = ⅔':'x = ⅓',451+j*377,396,33,teal)
   })
 })
}


// Push two independent parameter directions through all eight observations.
// The final arrows use separate scales because the parameters have different units.
const midInfo=information(.5)
const trace=seq(701,i=>profile(.15+i/1000).sse)
function inverse(g,q){
 const {label,line,curve,fade,arrow,dot,mark,poly,brace,tail}=g
 const up=go(q,21,21.87)*(1-go(q,21.91,22.23))
 const shift=go(q,22,22.85)*(1-go(q,22.91,23.33))
 const unfold=go(q,22.79,23.76),collect=go(q,24.33,25.41),fit=go(q,24.67,25.39)
 const flat=go(q,25.8,26.62),back=go(q,27.87,28.94)
 const y=358+76*go(q,19.73,20.56)+59*go(q,25.66,26.78)
 const w=.23+.043*shift
 const pos=.15+.165*go(q,24.6,25.55)-.16*go(q,25.55,26.17)+.075*go(q,26.21,26.96)+.025*sin(2*PI*go(q,27,27.95))+.54*go(q,28.02,28.95)
 const a=mix(w,pos,fit),r=profile(a)
 const strength=mix(1+.22*up,r.strength,fit)
 const values=readings(.5,0,a).map(v=>v*strength)
 const railY=y,zoom=go(q,25.92,27)*(1-back)
 const x0=mix(0,.15,go(q,25.91,26.86)),x1=1-.15*go(q,25.91,26.86)-.54*zoom
 const X=v=>axis((v-x0)/(x1-x0))
 const G=v=>[X(v),y-355*log1p(250*profile(v).sse)/log1p(250*profile(.5).sse)]
 bar(g,y+42*unfold*(1-collect),119,1161,1-go(q,24.38,25.49))
 fade(go(q,19.88,20.22)*(1-go(q,22.74,23.47)),()=>{
   const z=shape(a,.26)
   const p=u=>[axis(u),y-103*z(u)*strength]
   const sample=go(q,19.54,20.35)
   curve(p,A,3.8,sample)
   const strip=grid.map(u=>p(u))
   gradientBand(g,strip,grid.map(u=>[axis(u),y]),A,.09*sample)
   needle(g,640,y)
   glyph(g,a,y,0)
   fade(go(q,20.38,21.2),()=>{
     label('A = '+f(strength),307,88,34,A)
     label('a = '+f(a,3),961,88,34,wine)
   })
 })
 fade(go(q,19.62,20.37)*(1-flat),()=>{
   const sum=go(q,25.43,26.52),baseY=mix(532,249,unfold)
   const scale=mix(211,157,unfold)
   for(let i=0;i<8;i++){
     const x=tapeX(i)
     const b=[x,baseY],P=[x,baseY-target[i]*scale]
     const v=values[i]-target[i],pred=[x,baseY-values[i]*scale]
     fade(1-unfold+collect,()=>{
       line(b,P,rail,2)
       dot(P,6,teal,paper)
       mark(pred,0,7)
       const t=go(q,25.79+i*.054,26.53+i*.045)
       fade(fit,()=>{
         const h=abs(P[1]-pred[1]),point=xy([x,min(P[1],pred[1])],G(a),t)
         const side=h*(1-t)
         const square=[point,plus(point,side,0),plus(point,side,side),plus(point,0,side)]
         poly(square,wine+'55',0)
         line(P,pred,wine,3)
       })
     })
     fade(unfold*(1-collect),()=>{
       const v=midInfo.shift[i],m=midInfo.mu[i]
       const v1=[x,249-147*m],v2=[x,476-22.8*v]
       arrow([x,249],v1,A,4.5)
       arrow([x,476],v2,B,4.5)
       for(const [j,d] of [v1,v2].entries())mark(d,j,6)
       const ratio=go(q,23.8,24.85)
       line([x,249-147*m],xy(v1,[x,249-22.8*v],ratio),teal,2.6,true)
       fade(ratio,()=>mark([x,249-22.8*v],1,7))
     })
   }
   fade(unfold*(1-collect),()=>{
     label('∂A',93,179,34,A)
     label('∂a',93,409,34,B)
     fade(go(q,23.91,24.52),()=>label('λₘᵢₙ ≈ '+f(midInfo.smallest,2),640,550,36,ink))
   })
   fade(fit,()=>{
     line([201,343],[1079,343],rail,2)
     const v=201+(strength-.7)/.6*878
     dot([v,343],8,A)
     label('A = '+f(strength,3),v,390,29,A)
     fade(1-sum,()=>{label('0.7',145,343,26);label('1.3',1138,343,26)})
   })
 })
 fade(go(q,24.54,25.06)*(1-go(q,28.93,29.67)),()=>{
   glyph(g,(a-x0)/(x1-x0),y,0,go(q,25,25.52))
   dot([X(a),y],8,ink,paper)
 })
 fade(go(q,26.01,26.93),()=>{
   // Re-project the cached exact profile samples, including both zeroes.
   const height=355/log1p(250*trace[350])
   const points=[]
   for(let i=0;i<=700;i++){
     const v=.15+i/1000
     if(v>=x0-1e-9&&v<=x1+1e-9)points.push([X(v),y-height*log1p(250*trace[i])])
   }
   poly(points,ink,3.7)
   const p=G(a)
   line([X(a),y],p,teal,3)
   dot(p,8,teal,paper)
   fade(go(q,26.66,26.91)*(1-go(q,27.74,28.11)),()=>{
     label('E = ∑ (A Kᵢ − uᵢ)²',660,70,40)
     label('E = '+f(r.sse,4),660,142,36,teal)
   })
   label('0.23',X(.23),540,33,A)
   fade(go(q,26.68,27.02),()=>label('log (1 + 250 E)',1013,78,28,dim))
   fade(go(q,28.82,29.17),()=>{
     label('0.77',X(.77),540,33,B)
     mark([X(.23),y],0,10);mark([X(.77),y],1,10)
     brace(X(.23),X(.77),578,wine)
     label('0.54',640,544,36,wine)
     const v=go(q,29.11,29.98)
     for(const j of [0,1]){
       const a=sites[j],r=[X(a),y]
       const f=t=>plus(xy(r,[640,185],t),0,-111*sin(t*PI))
       curve(f,tint[j],2,v,true)
       tail(f,v,tint[j])
     }
   })
 })
}


export function demonstration(q){
 if(q>=59)return filmProbe(q-54,true)
 if(q<35)return {x:.5-.005*live(q,31.82,35,.74),delay:0}
 return filmProbe(q-30)
}
// Project the known Gaussian hypotheses onto the direction of their difference.
// On the standardized axis the means are at ±d/2 and the decision cut is zero.
function bell(g,p,d,center,Y,unit,H,amount=1,trace=0){
 const {line,fade,poly,curve,dot}=g
 const spread=460/unit
 const peak=z=>exp(-z*z/2)
 line([center-472,Y],[center+472,Y],rail,2)
 for(const j of [0,1]){
   const mu=(j===0?-1:1)*d/2
   const P=z=>[center+unit*z,Y-H*peak(z-mu)]
   const c=tint[j]
   const a=P(mu)
   const points=seq(141,i=>P((j?-1:1)*spread*i/140))
   fade(.34*amount,()=>poly([[center,Y],...points,[points.at(-1)[0],Y]],c,0))
   line(a,[a[0],Y],c,1.8,true)
   curve(t=>P((2*t-1)*spread),c,4,1,!!j,194)
   g.mark(a,j,8)
   if(trace>0&&trace<1){
     const scan=z=>P((j?-1:1)*z*2.1)
     const s=scan(trace)
     g.tail(scan,trace,tint[j],5.4,.18)
     line(s,[s[0],Y],tint[j],2)
   }
 }
 const top=Y-H*peak(d*.5)
 line([center,Y+11],[center,Y-H-23],dim,2,true)
 dot([center,top],5,ink,paper)
}
function verdict(g,q,p,lab=false){
 const {label,pair,line,curve,dot,mark,arrow,brace,poly,fade,tail}=g
 const {left:L,right:R,distance:d,error}=compare(p)
 const reprise=!lab&&q>=59
 const actual=lab||reprise
 const carry=reprise?go(q,59,59.94):1
 const load=actual?carry:go(q,30,31.37),gauss=actual?carry:go(q,34.62,35.53)
 const Y=actual?474:490
 const back=reprise?go(q,61.99,63.15):0
 const top=mix(493,152,load)+262*back
 const x0=mix(.15,0,load),x1=1-x0
 const X=v=>axis((v-x0)/(x1-x0))
 const t=.26+p.delay+.74*back
 const focus=actual?1:go(q,34.86,35.95)
 const lens=lab?0:live(q,39.66,41.35,.48)
 const zoom=actual?carry:go(q,30.42,31.38)
 const probeX=X(p.x)
 const amplitude=actual?42+127*back:36
 const clear=max(lens,!actual?go(q,41.39,41.98):0)
 const profileTime=shape(.23,t)
 fade(zoom*(1-clear)*(1-go(back,0,.27)),()=>{
   const x=640+(p.x-.5)*3880,y=84
   const from=[probeX,top-9]
   for(let k of [-1,1])line([X(.5+k*.04),top],[640+k*155.2,y],rail,1.6,true)
   line([484.8,y],[795.2,y],dim,2)
   for(let i=-4;i<=4;i++){
     const x=640+38.8*i
     line([x,y-5],[x,y+5],i?rail:dim,2)
   }
   line([x,y],from,teal,1.5)
   dot([x,y],6,teal,paper,1)
 })
  fade(1-lens,()=>bar(g,top))
 if(q<31.16&&!actual){
   const H=355/log1p(250*trace[350])
   const profilePoints=trace.map((n,i)=>[X(.15+i*.001),top-H*log1p(250*n)*(1-go(q,30,31.02))])
   fade(1-go(q,30.23,30.97),()=>poly(profilePoints,ink,3))
 }
 for(const [j,a] of sites.entries()){
   glyph(g,(a-x0)/(x1-x0),top,j,(1-clear)*(reprise?carry:1))
   fade(zoom*(1-clear),()=>{
     const P=u=>[X(u),top-amplitude*profileTime(j?1-u:u)]
     const u=x=>mix(x0,x1,x)
     curve(v=>P(u(v)),tint[j],3.5,1,!!j)
     const P0=P(p.x)
     line([probeX,top],P0,tint[j],2)
     mark(P0,j,6.5)
   })
 }
 needle(g,probeX,top,load*(1-clear))
 fade(load*(1-clear)*(1-back),()=>{
   label('x = '+f(p.x,3),probeX,52,34,teal)
   if(actual)fade((1-go(back,0,.3))*go(carry,.83,1),()=>label('τ = '+f(p.delay,1),993,211,30,dim))
   else fade(live(q,30.58,32.3),()=>{
     for(let j=0;j<2;j++)label('½',X(sites[j]),top+52,35,tint[j])
   })
 })
 // Every residual is cut from the same pair of predictions as d.
 const demo=actual?1:go(q,32.54,33.65)
 const fan=actual?1:go(q,33.36,34.8)
 const separate=lab?0:live(q,37.81,41.72)
 const shrink=actual?1:go(q,32.94,34.41)
 const base=mix(462,284,shrink),scale=mix(159,69,shrink)
 fade((actual?go(carry,.86,.98):go(q,30.94,32.14))*(1-lens)*(1-separate)*(1-go(back,0,.23))*(actual?1:1-go(q,41.03,41.68)),()=>{
   const span=actual?68:mix(102,69,shrink)
   for(let i=0;i<8;i++){
     const x=640+span*(i-3.5),l=base-L[i]*scale,r=base-R[i]*scale
     if(!actual)fade(live(q,31.47,33.19),()=>{
       const u=go(q,31.48+i*.086,32.52+i*.067)
       const F=v=>[x+11*exp(-8*(v-.5)**2),l+scale*.05*(8*v-4)]
       curve(F,teal,2,u)
       line([x,l-3*scale*.05],[x,l+3*scale*.05],teal,2,true)
     })
     line([x-6,base],[x-6,l],A,2)
     line([x+6,base],[x+6,r],B,2)
     mark([x-6,l],0,6);mark([x+6,r],1,7)
     line([x-6,l],[x+6,r],dim,1.6)
     if(!actual)fade(demo*(1-go(q,33.91,34.48)),()=>{
       const v=go(q,32.74+i*.07,33.63+i*.075)
       const s=abs(r-l)*1.64
       const z=xy([x+10,l],[640,410],v),h=s*(1-v)
       poly([z,plus(z,h,0),plus(z,h,h),plus(z,0,h)],teal+'66',0)
     })
   }
   if(!actual)fade(live(q,31.81,32.97),()=>label('σ = 0.05',640,548,33,teal))
 })
 if(!actual)fade(live(q,33.26,34.99,.28),()=>{
   const n=go(q,33.13,33.94)
   label('√ ∑ (Lᵢ − Rᵢ)²',640,mix(531,364,fan),39,ink)
   const h=go(q,33.91,34.59)
   fade(h,()=>{
     line([640-149*h,mix(560,394,fan)],[640+149*h,mix(560,394,fan)],ink,2.5)
     label('σ',640,mix(565,427,fan),35,teal)
   })
 })
 const unit=430/max(6.8,d*.5+3)
 fade(gauss*(1-go(back,0,.34))*(actual?1:1-go(q,41.14,41.87)),()=>{
   const h=actual?135:mix(29,141,go(q,34.85,35.84))
   const trace=lab?0:go(q,36.46,37.01)+go(q,37.44,38.05)+go(q,60.74,61.35)+go(q,61.68,62.09)
   bell(g,p,d,640,Y,unit,h,focus,trace-floor(trace))
   const left=640-unit*d/2,right=640+unit*d/2
   fade(focus*(1-lens),()=>{
     brace(left,right,Y+27,dim)
     label('d = '+f(d,2),331,552,32,dim)
     label((error<.00005?'P ':'P = ')+percent(error),930,552,35,wine)
   })
 })
 if(reprise){
   fade(back,()=>{
     const F=u=>[X(u),top-amplitude*profileTime(u)]
     const v=go(q,62.12,63.31),n=round(v*160),segment=grid.slice(0,n+1)
     gradientBand(g,segment.map(F),segment.map(u=>[X(u),top]),A,.18)
     tail(F,v,A)
     fade(go(q,62.56,62.99)*(1-go(q,63.28,63.72)),()=>label('∫₀¹ u(x,t) dx = 1',640,132,42,A))
     const k=go(q,63,63.91)
     for(const [j,a] of sites.entries()){
       const path=v=>[mix(X(a),640,v),top-84*sin(PI*v)]
       curve(path,tint[j],2.3,k,true)
       tail(path,k,tint[j],7)
       fade(k,()=>label(f(a,2),X(a),491,38,tint[j]))
     }
     fade(go(q,63.39,63.97),()=>label('?',640,83,65,wine))
   })
 }
 if(!actual){
   fade(live(q,41.13,41.91,.23),()=>label('A = ?     D = ?',640,269,42,ink))
   fade(live(q,37.81,40.07,.36),()=>{
     const entry=q<39.59?trials[2]:trials[3]
     const pulse=go(q,37.85,38.92)
     const count=entry.wrong
     fade(q<39.03?1-go(q,38.82,39.03):go(q,39.56,39.74),()=>{
       for(let i=0;i<47;i++){
         const z=[416+i*9.54,281]
         fade(go(pulse,i/71,.34+i/71),()=>dot(z,3.6,count?B:rail))
       }
       label(count+' / 10,000',640,221,38,B)
     })
   })
   fade(lens,()=>{
     const k=go(q,39.74,40.84),height=92
     const gain=exp(d*d/8)
     const span=.15,range=255
     const O=xy([640,Y],[640,273],k),xScale=mix(unit,range/span,k)
     const amp=mix(141,height*gain,k)
     for(const j of [0,1]){
       const mean=(j-.5)*d
       const f=z=>[640+xScale*z,O[1]-amp*exp(-.5*(z-mean)**2)]
       const arc=seq(81,i=>f((-1+2*j)*(-span)*i/80))
       poly([O,...arc,[arc.at(-1)[0],O[1]]],tint[j]+'55',0)
       curve(v=>f((2*v-1)*span),tint[j],3,1,!!j)
       line([640+sgn[j]*unit*span,Y],[640+sgn[j]*xScale*span,O[1]],rail,2,true)
     }
     line([640-xScale*span,O[1]],[640+xScale*span,O[1]],dim,2)
     fade(go(k,.85,.98),()=>{
       label('y × '+f(gain*height/141,0),1037,188,27,teal)
       label('x × '+f(xScale/unit,1),1037,229,27,teal)
       label('P ≈ 9.61 × 10⁻⁸',640,547,38,wine)
     })
   })
 }
}


const choices=[3,4,0,1,2,5]
const choose=(n,k)=>k===0?[[]]:n<k?[]:[...choose(n-1,k),...choose(n-1,k-1).map(a=>[...a,n-1])]
const siteSets=choose(11,2),timeSets=choose(7,4)
const siteX=i=>axis((i+1)/12),timeX=i=>245+i*132
function sensorDesign(g,q){
 const {label,pair,line,curve,fade,mark,dot,brace,arrow,poly}=g
 const y=152+45*go(q,41.52,42.66)+112*go(q,47.75,48.86)
 const choice=q<45.46?3:q<45.96?4:q<46.2?0:q<46.48?1:q<46.76?2:5
 const {site,time}=designs[choice]
 const s=go(q,41.62,42.71),power=go(q,46.95,47.88),shift=go(q,47.79,48.83)
 const a=.23+.316*shift,D=.05+.009*sin(power*2*PI),strength=1+.278*sin(PI*power)
 const t=.26,v=shape(a,t,D)
 fade(1-go(q,48.8,49.54),()=>bar(g,y))
 const p=u=>[axis(u),y-strength*44*v(u)]
 const mu=go(q,41.84,42.35)
 fade(mu*(1-go(q,48.83,49.45)),()=>{
   gradientBand(g,grid.map(p),grid.map(u=>[axis(u),y]),A,.13)
   curve(p,A,3)
   glyph(g,a,y,0)
   for(let j=0;j<11;j++)dot([siteX(j),y],site.includes(j)?7:4,site.includes(j)?teal:dim)
   for(let j=0;j<2;j++){
     const x=mix(axis(.48),siteX(site[j]),s)
     needle(g,x,y)
     mark([x,p((site[j]+1)/12)[1]],j,7,teal)
   }
 })
 const unwind=live(q,42.78,44.98,.39)
 fade(s*(1-go(q,47.74,48.27)),()=>{
   for(let k=0;k<7;k++){
     const x=timeX(k),chosen=time.includes(k),i=time.indexOf(k)
     const T=.08+.92*k/6
     const local=shape(a,T,D)
     const show=go(q,42.78,43.26)
     fade(chosen?1:show,()=>{
       dot([x,390],chosen?6.3:4.2,chosen?gold:rail)
       fade(show*go(q,44.96,45.21),()=>label(f(T,2),x,433,23,chosen?gold:dim))
     })
     if(chosen)for(let j=0;j<2;j++){
       const index=site[j],z=siteX(index)
       const origin=[z,y+9]
       const r=local((index+1)/12)*strength
       const base=[x+(j?9:-9),378],end=plus(base,0,-31*r)
       const at=go(q,41.82+i*.13,42.52+i*.13)
       const path=t=>[mix(origin[0],end[0],t),mix(origin[1],end[1],t)-26*sin(PI*t)]
       fade(1-unwind,()=>{
         curve(path,j?B:A,1.5,at,true,52)
         line(base,end,j?B:A,3)
         mark(path(at),j,7,j?B:A)
         fade(live(q,44.86,47.04,.22),()=>{
           const current=[45.46,45.96,46.2,46.48,46.76,47],prev=[44.86,...current]
           const id=max(0,current.findIndex(v=>q<=v)),u=go(q,prev[id],current[id])
           g.tail(path,u,j?B:A,5,.21)
         })
       })
     }
   }
   fade(1-go(q,42.75,43.09),()=>label('2 × 4 = 8',640,485,44))
   fade(unwind,()=>{
     const u=go(q,42.9,43.92)
     const n=round(siteSets.length*u),m=round(timeSets.length*u)
     const arch=(x,z,p,factor,col,alpha)=>{
       fade(alpha,()=>curve(t=>[mix(x,z,t),p+(z-x)*factor*sin(t*PI)],col,2,1,false,41))
     }
     for(let j=0;j<n;j++){
       const [k,l]=siteSets[j]
       arch(siteX(k),siteX(l),y,.135,teal,j===n-1?1:.22)
     }
     for(let j=0;j<m;j++){
       const row=timeSets[j]
       for(let k=0;k<3;k++)arch(timeX(row[k]),timeX(row[k+1]),390,-.122,gold,j===m-1?1:.15)
     }
     label('C(11,2) = '+siteSets.length,925,69,32,teal)
     label('C(7,4) = '+timeSets.length,925,452,32,gold)
     const meet=go(q,43.93,44.81)
     fade(meet,()=>{
       for(const [j,v] of [55,35].entries()){
         const [x,h]=xy([j?869:922,j?439:84],[j?521:379,539],meet)
         label(v,x,h,39,j?gold:teal)
       }
       fade(go(meet,.965,1),()=>{
         label('×',450,539,39)
         label('=  1,925',712,539,42,wine)
       })
     })
   })
   fade(live(q,44.93,47.13,.26),()=>{
     label(names[choice],640,77,37,teal)
     const [k,l]=site
     label('x = ('+f((k+1)/12,3)+', '+f((l+1)/12,3)+')',640,517,32)
   })
   fade(go(q,47,47.36),()=>{
     label('A = '+f(strength,3),396,530,32,A)
     label('D = '+f(D,3),839,530,32,B)
   })
 })
 fade(live(q,47.75,49.03,.39),()=>{
   const cut=axis(.43)
   line([cut,y-142],[cut,y+162],gold,2.5,true)
   line([cut,y+73],[axis(.85),y+73],B+'36',36)
   label('0.20',cut,104,33,gold)
   mark([axis(.23),y],0,10)
   brace(axis(.23),axis(a),y+73,shift>=.2/.316?B:teal)
   label('|Δa| = '+f(a-.23,3),654,524,39,a-.23>=.2?B:teal)
 })
}
function counts(g,q){
 const {label,line,curve,dot,mark,fade,poly,brace,pair}=g
 const shape=go(q,49.73,50.62),med=live(q,50.78,52.11,.64),late=go(q,52.13,52.84),detail=go(q,52.89,53.86)
 const center=[640,303]
 const P=(j,r)=>[640+r*cos(j*PI/3),303+r*sin(j*PI/3)]
 fade(1-go(q,49.96,50.45),()=>{
   for(let i=0;i<64;i++){
     const u=go(q,48.86+i*.005,49.65+i*.005)
     const x=294+11*i
     const base=xy([axis(i/63),309],[x,478],u)
     for(let j=0;j<32;j++){
       const p=xy(plus(base,0,-10*j*u),center,shape)
       dot(p,2.9,teal)
     }
   }
   fade(go(q,49.11,49.54),()=>{
     brace(294,987,511)
     label('64 × 32 = 2,048',640,557,35)
   })
 })
 const departing=go(q,53.91,54.31),named=go(q,50.02,50.65)
 fade(named,()=>{
   for(let j=0;j<6;j++){
     const index=choices[j],r=designs[index]
     const col=j===0?teal:j===5?B:ink
     const z=med>0?r.median*24400*med:r.errors[2]*1.16*late
     const focus=detail*+(j===2||j===5),to=j===2?[787,315]:[497,315]
     const end=xy(P(j,42+z),to,focus)
     const outer=P(j,214)
     fade(1-go(detail,.18,.67),()=>{
       line(P(j,42),outer,rail,1.6)
       line(P(j,42),P(j,42+z),col,5)
       if(z>0)dot(P(j,42),5,col)
     })
     fade(j===2||j===5?1:1-go(detail,.04,.32),()=>dot(end,7,col,paper))
     fade((1-go(detail,.01,.35)+go(focus,.56,.87))*(1-departing),()=>{
       const [x,y]=xy(P(j,258),plus(to,0,-98),focus)
       label(names[index],x,y,27,col)
       fade(go(med,.5,.97),()=>{
         const tip=plus(P(j,234),j===1||j===2?-113:113,j%3===0?53:17)
         label(f(r.median,6),...tip,25,col)
       })
       fade(go(late,.43,.98),()=>{
         const u=P(j,135),k=j*PI/3
         const a=xy(plus(u,-31*sin(k),31*cos(k)),plus(to,0,73),focus)
         label(r.errors[2],...a,31,col)
       })
     })
   }
   fade(1-go(q,50.68,51.05),()=>{
     label('0',640,303,40)
     label('σ = 0.05',1021,149,31,dim)
     label('τ = 0',1021,205,33,teal)
   })
   fade(med,()=>pair('位置誤差中位數','Median location error',1029,441,322,teal,27))
   fade(late-detail,()=>label('τ = 4',1021,153,36,B))
   fade(go(detail,.66,.98),()=>{
     brace(497,787,315,dim)
     fade(1-departing,()=>label('31 − 29 = 2',640,503,42))
     const slide=go(q,53.48,54.19)
     for(const [j,n] of [29,31].entries())for(let k=0;k<n;k++){
       const head=[j?787:497,315],end=[j?962:318,120+11*k]
       const pt=xy(head,end,slide)
       fade(1-departing,()=>dot(pt,4,k>=29?B:teal))
     }
   })
 })
}


function certify(g,q){
 const {label,pair,fade,line,curve,dot,mark,brace,poly}=g
 const grow=go(q,54.13,54.89),zoom=go(q,54.77,55.97)
 const morph=go(q,55.66,56.91),reach=go(q,56.68,57.6),risk=go(q,57.71,58.72),exit=go(q,58.64,59.41)
 function lattice(i,j){
   // A magnification of a cell in the illustrative parameter plane.
   const w=mix(290/3,145,grow)+167*zoom
   const x=642+(i-3.5)*w+45*(j-2.5)*grow
   const y=315+(j-2.5)*grow*(65+97*zoom)
   return [clamp(x,83,1199),clamp(y,64,551)]
 }
 fade(go(q,54.06,54.42)*(1-go(q,55.59,56.46)),()=>{
   for(let i=0;i<8;i++){
     line(lattice(i,0),lattice(i,5),rail,1.8)
     for(let j=0;j<6;j++){
       if(!i)line(lattice(0,j),lattice(7,j),rail,1.8)
       dot(lattice(i,j),5,dim,paper)
     }
   }
   const p=lattice(3,2),s=lattice(4,2),t=lattice(3,3),u=lattice(4,3)
   poly([p,s,u,t],B+'20',0)
   const h=go(q,54.76,55.73)
   const z=xy(xy(p,s,h*.63),xy(t,u,h*.63),.57)
   fade(h,()=>{
     dot(z,8,B);label('?',...plus(z,29,-35),36,B)
     label('a',1094,534,34,dim);label('D',170,112,32,dim)
   })
 })
 
 for(const [i,b] of bounds.entries()){
   const h=go(q,55.86+.047*i,56.83+.047*i)
   const x=mix(lattice(i,2)[0],224+119*i,morph)
   const top=bind=>507-bind*334
   const yMax=top(b.high),yMin=top(b.low)
   const lo=mix(507,yMin,reach),hi=mix(507,yMax,h)
   const y=mix(hi,top(b.upper),risk)
   const pos=[x,y],bot=[x,mix(lo,507,risk)]
   const col=b.low>0?teal:B
   fade(h*(1-exit),()=>{
     line(bot,pos,ink,2.3)
     if(risk<1){
       fade(1-risk,()=>{
         line(plus(pos,-11,0),plus(pos,11,0),dim,3)
         line(plus(bot,-11,0),plus(bot,11,0),col,4)
         dot(bot,6,col,paper)
       })
     }
     fade(reach*(1-risk),()=>{
       label(b.low===0?'?':'+',x,544,34,col)
     })
     fade(risk,()=>{
       mark(pos,1,8,wine)
       if(i===6)label(f(100*b.upper,2)+'%',x,y-38,30,wine)
     })
   })
 }
 fade(morph*(1-exit),()=>{
   line([168,507],[1144,507],rail,2)
   label('0',121,507,28)
   fade(1-go(risk,.05,.35),()=>{
     label('ℓ  ≤  d  ≤  u',650,67,39)
     fade(reach,()=>label('5 / 8',408,170,35,teal))
   })
   fade(risk,()=>{
     const h=507-334*.05
     line([168,h],[1144,h],B,2,true)
     label('5%',117,h-27,29,B)
     label('100%',116,173,28)
     fade(go(risk,.55,.92)*(1-go(q,58.61,58.91)),()=>{
       label('P( |â − a| ≥ 0.2 )  ≤  U',513,79,37,wine)
       const U=[224+119*6,507-334*bounds[6].upper]
       poly([[739,80],[905,80],[905,U[1]-9],[U[0]-12,U[1]-9]],wine,1.7,true)
     })
   })
 })
}
const starts=[0,10,20,30,42,54]
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params)return verdict(g,60,s.params,true)
 const q=starts[s.chapter]+s.cue+s.u
 if(q<9.94)opening(g,q)
 if(q>=9.94&&q<20.25)reflection(g,q)
 if(q>=19.54&&q<30)inverse(g,q)
 if(q>=30&&q<42.21)verdict(g,q,demonstration(q))
 if(q>=41.58&&q<49.62)sensorDesign(g,q)
 if(q>=48.86&&q<54.27)counts(g,q)
 if(q>=53.73&&q<59.42)certify(g,q)
 if(q>=59)verdict(g,q,demonstration(q))
}
