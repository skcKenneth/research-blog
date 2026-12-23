/** Which side was heated? All times, temperatures and coordinates are dimensionless.
 * Only the layouts, trial counts and certificates are read from the published record.
 * Time advances from the cue clock. All other diagrams are evaluated from the model.
 */
import {trials,designs,bounds} from './data.mjs'
export const times=[.08,.12,.18,.26,.38,.52,.72,1]
const {PI,exp,cos,sin,sqrt,abs,hypot}=Math
const A='#FFAA69',B='#FF88A4',probe='#78E3D6',gold='#FFD27A',white='#FFF3E7',
      dim='#C8C0CC',paper='#342C36',wine='#7A1E3A',matte='#17141C',line='#665665'
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const mix=(a,b,p)=>a+(b-a)*p
function move(q,a,b){const x=clamp((q-a)/(b-a));return x*x*(3-2*x)}
const f=(n,d=2)=>n.toFixed(d)
const modes=Array.from({length:33},(_,j)=>PI*(j+1))
function shape(a,t){
  if(!(t>=.08))throw new RangeError('Use a model time of at least 0.08')
  const v=[]
  for(const w of modes){
    const e=exp(-.05*w*w*t)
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
function pen(c,lang){
  c.lineJoin='round';c.lineCap='round'
  function txt(t,x,y,size=27,color=white,width=1120,align='center',weight=600){
    t=String(t)
    const font=n=>weight+' '+n+'px "Microsoft JhengHei", Arial, sans-serif'
    c.font=font(size);c.textAlign=align;c.textBaseline='middle';c.fillStyle=color
    if(t.length*size>width){
      const w=c.measureText(t).width
      if(w>width)c.font=font(size*width/w)
    }
    c.fillText(t,x,y)
  }
  function pair(zh,en,x,y,width,col=white,size=27,align='center'){
    if(lang==='both'){
      txt(zh,x,y-15,size,col,width,align)
      txt(en,x,y+16,Math.max(21,size-4),col,width,align,500)
    }else txt(lang==='zh'?zh:en,x,y,size,col,width,align)
  }
  function veil(k,fn){
    if(k<=0)return
    const old=c.globalAlpha;c.globalAlpha*=clamp(k);fn();c.globalAlpha=old
  }
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function poly(pts,col,w=3,dash=false){
    c.beginPath();c.moveTo(...pts[0])
    for(let j=1;j<pts.length;j++)c.lineTo(...pts[j])
    if(w===0){c.fillStyle=col;c.fill();return}
    if(dash)c.setLineDash([10,9])
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
    if(dash)c.setLineDash([])
  }
  const rule=(x,y,u,v,col=line,w=2,dash=false)=>poly([[x,y],[u,v]],col,w,dash)
  function dot(x,y,r,col,stroke=0){
    c.beginPath();c.arc(x,y,r,0,PI*2)
    if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}
    else {c.fillStyle=col;c.fill()}
  }
  function mark(x,y,col=probe,r=8){
    dot(x,y,2.25*r,col+'1E');dot(x,y,r+2,matte)
    poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],col,0)
  }
  function arrow(x,y,u,v,col,w=4){
    const n=hypot(u-x,v-y)
    if(n<1)return
    const s=Math.min(n*.36,14)/n,a=(u-x)*s,b=(v-y)*s
    rule(x,y,u-a*.7,v-b*.7,col,w)
    poly([[u,v],[u-a+b*.48,v-b-a*.48],[u-a-b*.48,v-b+a*.48]],col,0)
  }
  function curve(fn,col,w=4,dash=false,n=144){poly(Array.from({length:n+1},(_,i)=>fn(i/n)),col,w,dash)}
  return {c,txt,pair,veil,box,poly,rule,dot,mark,arrow,curve}
}
function sweep(g,q,at,first,next){
  const p=move(q,at,at+.082)
  if(p===0)return first()
  if(p===1)return next()
  first()
  const {c,box,rule}=g, x=38+p*1204
  c.save();c.beginPath();c.rect(38,88,x-38,512);c.clip();box(38,88,1204,512,matte);next();c.restore()
  rule(x,96,x,586,wine,4)
}
function ribbon(g,y,dataset,progress,second=0){
  const {box,txt,rule,dot,mark}=g, X=j=>175+132*j
  box(93,y-66,1094,132,paper);box(93,y-66,1094,5,wine)
  const f0=clamp(progress)*8
  for(let j=0;j<8;j++){
    const x=X(j),dx=dataset[j]-second
    const v=clamp(f0-j),h=44*dx*v
    if(j)rule(x-66,y-50,x-66,y+49,line,1)
    for(let k=-2;k<=2;k++)dot(x+k*21,y+54,3,matte)
    rule(x-43,y+27,x+43,y+27,line)
    box(x-31,y+27-h,62,h,probe+'61')
    rule(x-31,y+27-h,x+31,y+27-h,probe,4)
    txt(f(dataset[j],2),x,y-38,22,v===1?white:line)
  }
  for(let j=0;j<8;j++)txt(f(times[j]),X(j),y+94,22,dim)
  txt('t',86,y+94,23,dim);txt('u',63,y,26,probe)
  if(progress>0&&progress<1)mark(X(f0-.5),y+30,white,7)
}
function paperTrail(g,q){
  const {pair,rule,txt,curve,mark,poly,veil,dot}=g
  const X=x=>101+1078*x, y=410
  const cycle=move(q,6.03,6.74),run=move(q,7,8.84)
  const t=mix(mix(.08,.24,move(q,3.65,5.28)),.08,cycle)+.92*run
  const left=shape(.23,t),right=shape(.77,t)
  ribbon(g,167,target,mix(1,times.filter(v=>v<=t).length/8,cycle))
  const show=move(q,1.72,2.63),showRight=move(q,2.03,2.99),heat=move(q,3.2,4.03)
  if(q<1.1)pair('熱源在左，還是在右？','Was the pulse on the left or the right?',640,328,834,white,32)
  rule(X(0),y,X(1),y,dim,9)
  for(const i of [0,1]){rule(X(i),y-28,X(i),y+28,white,5);txt(i,X(i),y+58,23,dim)}
  const field=(kernel,sign,col,a)=>{
    const pts=Array.from({length:201},(_,j)=>[X(j/200),y+sign*heat*29*kernel(j/200)])
    poly([[X(0),y],...pts,[X(1),y]],col+'32',0)
    poly(pts,col,4,sign>0)
    mark(X(a),y,col,10);mark(X(.5),y+sign*heat*29*kernel(.5),probe,9)
  }
  veil(show,()=>{
   txt('a = 0.23',X(.23),450,25,A);mark(X(.23),y,A,10)
   veil(heat,()=>field(left,-1,A,.23))
  })
  veil(showRight,()=>{
   txt('a = 0.77',X(.77),369,25,B);mark(X(.77),y,B,10)
   veil(cycle,()=>field(right,1,B,.77))
  })
  veil(move(q,.74,1.51),()=>{
    rule(X(.5),301,X(.5),507,probe,2,true);dot(X(.5),y,6,probe)
    txt('x = 0.50',X(.5),303,25,probe)
  })
  if(q<3.5)pair('絕熱邊界','Insulated ends',640,556,475,dim)
  else {
    txt('A = 1',220,561,26,white);txt('t = '+f(t),639,561,28,gold)
    txt('D = 0.05',1064,561,26,white)
  }
}
function symmetry(g,q){
  const {pair,txt,poly,curve,mark,rule,arrow}=g
  const X=x=>116+1048*x,y=340,w=shape(.23,.24),flip=move(q,0,1.72),split=move(q,3,4.29)
  const m=x=>(w(x)+w(1-x))/2, delta=x=>(w(x)-w(1-x))/2
  const source=mix(.23,.77,flip)
  rule(X(0),y,X(1),y,dim,3)
  for(const x of [0,1])txt(x,X(x),y+31,24,dim)
  if(q<3){
    pair('同一條棒，兩個方向','One rod, two orientations',640,127,801,white)
    curve(x=>[X(x),y-55*w(x)],A+'70',4)
    curve(x=>[X(x),y-55*w(1-x)],B+'70',4,true)
    curve(x=>[X(mix(x,1-x,flip)),y-55*w(x)],flip<.5?A:B,5,flip>.5)
    mark(X(source),y,flip<.5?A:B,11)
    arrow(X(.23),431,X(.77),431,gold)
    txt('a',X(.23),473,27,A);txt('1 − a',X(.77),473,27,B)
    txt('x = 1/2',640,549,32,probe)
    rule(640,173,640,504,probe,2,true)
    mark(640,y-55*w(.5))
  }else{
    const u=.5-Math.round(110*move(q,5.22,5.96))/1000
    pair('共同部分','Shared part',253,125,333,gold)
    pair('左右差異的一半','Half the contrast',963,125,421,A)
    curve(x=>[X(x),y-59*m(x)],gold,4)
    curve(x=>[X(x),y-mix(59,83,split)*delta(x)-59*m(x)*(1-split)],A,4)
    curve(x=>[X(x),y+mix(59,83,split)*delta(x)-59*m(x)*(1-split)],B,4,true)
    rule(X(u),182,X(u),475,probe,2,true)
    mark(X(u),y-mix(59,83,split)*delta(u)-59*m(u)*(1-split),probe)
    mark(X(u),y+mix(59,83,split)*delta(u)-59*m(u)*(1-split),probe)
    txt('x = '+f(u,3),355,542,28,probe)
    txt('Δu = '+f(w(u)-w(1-u),3),902,542,28,white)
  }
}
function labels(g,q){
  const {txt,pair,rule,mark,box,dot,veil}=g
  const t=.14+.65*move(q,6,9.7),field=shape(.23,t)
  const Y=[284,443],add=move(q,9,9.85)
  const L=field(1/3),R=field(2/3)
  pair('左側熱源','Left pulse',308,130,483,A);pair('右側熱源','Right pulse',970,130,483,B)
  for(const k of [0,1]){
    const x=85+k*663,col=k?B:A
    rule(x,197,x+449,197,dim,7)
    mark(x+449*(k?.77:.23),197,col,9)
    for(let j=0;j<2;j++){
      const u=j===k?L:R, y=mix(Y[j],358,add),offset=j*add*116*(k?R:L)
      dot(x+449*(1+j)/3,197,9,probe)
      veil(1-add,()=>{txt(j?'2/3':'1/3',x+27,y,24,probe);txt(f(u,3),x+399,y,24,col)})
      box(x+81+offset,y-20,u*116,40,j?col+'86':col)
      if(j)rule(x+81+offset,y+21,x+81+offset+116*u,y+21,white,3,true)
    }
    veil(add,()=>txt('Σ = '+f(L+R,3),x+224,444,31,gold))
  }
  rule(640,140,640,491,line)
  txt('t = '+f(t),640,551,28,white)
}
const local=information(.5)
const landscape=Array.from({length:701},(_,j)=>profile(.15+j/1000).sse)
function sensitivity(g,q){
  const {txt,pair,rule,arrow,box,mark,veil}=g
  const gain=1+.24*move(q,.75,1.72), nudged=.23+.03*move(q,2,2.89)
  const u=readings(.5,0,nudged), rows=[220,395],x=i=>244+129*i
  const derivatives=move(q,2.95,3.68)
  pair('八個時刻的局部變化','Local changes at eight times',640,127,734,white)
  for(const j of [0,1]){
    const y=rows[j],col=j?probe:A
    txt(j?'Δa':'ΔA',116,y,34,col)
    rule(193,y,1206,y,line)
    for(let i=0;i<8;i++){
      const v=target[i],pixel=(j?u[i]-v:v*(gain-1))*400
      const change=mix(pixel,j?.03*local.shift[i]*400:v*.24*400,derivatives)
      const b=y+23
      rule(x(i)-32,b,x(i)+32,b,dim,3)
      box(x(i)-12,b-change,24,change,col+'3b')
      arrow(x(i),b,x(i),b-change,col,5)
      if(j)txt(f(times[i]),x(i),472,23,dim)
    }
  }
  txt('t',118,472,25,dim)
  if(q<3)txt('A = '+f(gain)+'        a = '+f(nudged),640,551,29,white)
  else{
    txt('F = JᵀJ / σ²',375,548,30,white)
    veil(move(q,3.6,4.34),()=>txt('λ min = '+f(local.smallest,3),855,548,30,gold))
  }
}
function scan(g,q){
  const {txt,pair,rule,mark,curve,box,poly,veil}=g
  const zoom=move(q,7.87,8.9),lo=mix(.182,.15,zoom),hi=mix(.278,.85,zoom)
  const a=mix(.187,.23,move(q,5,5.94))+.033*move(q,6.1,7)-.033*move(q,7,7.84)+.54*move(q,8.24,9.23)
  const p=profile(a), X=t=>217+956*(t-lo)/(hi-lo)
  const Y=s=>460-192*Math.log1p(250*s)/Math.log1p(250*mix(.15,20,zoom))
  const idx=j=>249+127*j
  pair('目標與擬合','Target and fit',136,158,180,white,22)
  for(let j=0;j<8;j++){
    const x=idx(j), b=208
    box(x-27,b-target[j]*36,25,target[j]*36,probe+'c5')
    box(x+2,b-p.response[j]*36,25,p.response[j]*36,A)
    rule(x-37,b,x+37,b,line)
  }
  rule(217,460,1173,460,line);rule(217,265,217,460,line)
  txt('0',184,460,24,dim);txt('a',1208,461,26,dim)
  const points=[]
  for(let i=0;i<=390;i++){
    const u=mix(lo,hi,i/390)
    const v=clamp((u-.15)*1000,0,700), k=Math.floor(v)
    points.push([X(u),Y(mix(landscape[k],landscape[Math.min(700,k+1)],v-k))])
  }
  poly(points,white,4)
  rule(X(a),240,X(a),460,gold,2,true);mark(X(a),Y(p.sse),gold)
  for(const z of [.23,.77])if(z<=hi){
    mark(X(z),460,z===.23?A:B,8);txt(f(z),X(z),496,24,z===.23?A:B)
  }
  pair('平方誤差','Squared error',123,330,156,dim,22);txt('log(1 + 250 E)',124,389,21,dim,154)
  txt('A = '+f(p.strength,3),203,558,27,probe)
  txt('a = '+f(a,3),502,558,27,A)
  txt('E = Σ Δu² = '+f(p.sse,4),920,558,27,gold)
  veil((hi-.77)/.08,()=>{rule(X(.23),481,X(.77),481,dim,1.5,true);txt('0.54',691,507,24,dim)})
}
export function filmProbe(q,last=false){
  if(last)return {x:.49,delay:4*move(q,6,6.8)+4*move(q,7.38,7.91)}
  return {x:.5-.005*move(q,6,6.67)-.005*move(q,7,7.66)-.01*move(q,9,9.68),delay:0}
}
function decision(g,p,q=null){
  const {txt,pair,rule,mark,dot,box,curve,poly,veil}=g
  const {left,right,error,distance}=compare(p)
  const x=i=>124+61*i
  const show=q===null?1:move(q,2.66,4.9)
  const stage=q===null?1:move(q,1.95,3.45)
  const rod=u=>158+383*(u-.46)/.08
  pair('測點局部放大','Probe position, magnified',342,127,522,probe)
  rule(rod(.46),194,rod(.54),194,dim,6)
  for(const v of [.46,.50,.54]){
    rule(rod(v),182,rod(v),204,dim,2)
    txt(f(v),rod(v),229,22,dim)
  }
  mark(rod(p.x),194,probe,12)
  txt('x = '+f(p.x,3),344,270,27,probe)
  const y=v=>480-124*v
  rule(85,y(0),594,y(0),line)
  rule(85,y(1),594,y(1),line,1,true)
  txt('1',62,y(1),21,dim);txt('0',62,y(0),21,dim)
  for(let i=0;i<8;i++){
    const reveal=q===null?1:move(q,-.38+i*.11,.22+i*.11),u=y(left[i]*reveal),v=y(right[i]*reveal)
    rule(x(i)-9,u,x(i)-9,480,A+'4d',5);rule(x(i)+9,v,x(i)+9,480,B+'4d',5)
    dot(x(i)-9,u,7,A);mark(x(i)+9,v,B,7)
    rule(x(i)-9,u,x(i)+9,v,gold,2)
    txt(i+1,x(i),506,21,dim)
    if(q!==null&&q>2.96&&q<4.03){
      const k=1-abs(8*move(q,3,3.95)-.5-i)
      veil(k,()=>box(x(i)-26,309,52,167,gold+'26'))
    }
  }
  txt('τ = '+f(p.delay,1),150,558,25,white)
  dot(305,557,7,A);txt('0.23',357,558,25,A);mark(442,558,B,8);txt('0.77',494,558,25,B)
  rule(640,112,640,575,line)
  pair('兩個已知候選','Two known alternatives',933,128,540,white)
  const span=Math.max(6,distance/2+3.35),X=u=>935+256*u/span
  const Y=(z,d)=>388-166*exp(-.5*(z-d)**2)
  const t=distance/2
  rule(677,388,1193,388,dim);rule(935,191,935,388,line,2,true)
  for(const j of [0,1]){
    const sign=j?1:-1,mean=t*sign,col=j?B:A
    const edge=[ [935,388] ]
    for(let i=0;i<=96;i++){
      const z=-sign*span*i/96
      edge.push([X(z),Y(z,mean)])
    }
    edge.push([X(-span*sign),388])
    veil(.8*stage,()=>poly(edge,col+'66',0))
    curve(k=>{const z=mix(-span,span,k*(q===null?1:move(q,.81+0.3*j,1.79+.21*j)));return [X(z),Y(z,mean)]},col,4,j===1)
    veil(q===null?1:move(q,1,2),()=>rule(X(mean),222,X(mean),388,col+'75',2,true))
  }
  if(distance>1.9){txt('L',X(-t),193,24,A);txt('R',X(t),193,24,B)}
  txt('σ = 0.05',937,424,23,dim)
  if(q===null||q<7.99||q>10.99){
    veil(2*show-1,()=>{
      txt('‖Δu‖ / σ = '+f(distance,3),938,472,26,white)
      pair('理論誤判率','Theoretical error',825,548,280,gold,24)
      txt(percent(error),1090,548,33,gold,245)
    })
    if(q!==null)veil(1-2*show,()=>pair('相同先驗機會','Equal prior probabilities',938,521,488,gold))
  }else{
    const r=trials.find(v=>abs(v.x-p.x)<1e-10)
    if(r){pair('模擬誤判','Simulated errors',818,477,268,white,23);txt(r.wrong+' / 10,000',1099,478,26,white)}
    pair('理論誤判率','Theoretical error',825,555,267,gold,24)
    txt(percent(error),1090,555,31,gold,233)
  }
}

const names=['D-opt','E-opt','Ext. E','1/3 + 2/3','1/4 + 1/2','Maximin']
function budget(g,q){
  const {txt,pair,rule,mark,dot,veil,box}=g
  const choice=q<3.54?3:q<4?4:q<4.24?0:q<4.48?1:q<4.72?2:5
  const {site,time}=designs[choice]
  const X=i=>135+101*i, T=i=>206+144*i
  pair('選兩個測點','Choose two sites',330,129,476,probe)
  pair('選四個共同時間','Choose four common times',909,129,475,gold)
  rule(78,213,1192,213,line,6)
  for(let i=0;i<11;i++){
    const on=site.includes(i)
    if(on)mark(X(i),213,probe,12)
    else dot(X(i),213,6,dim)
    txt(i+1,X(i),253,23,on?probe:dim)
  }
  txt('j',68,253,24,dim)
  for(let i=0;i<7;i++){
    const on=time.includes(i),k=T(i)
    txt(f(.08+.92*i/6,2),k,333,24,on?gold:dim)
    for(let j=0;j<2;j++){
      const y=387+j*52
      if(i===0)txt([1,2][j],89,y,24,probe)
      box(k-46,y-16,92,32,on?wine:paper)
      if(on){
        const v=move(q,-.19+(i/7+j)*.38,.03+(i/7+j)*.38)
        rule(k-33,y,k-33+66*v,y,gold,4)
        dot(k-33+66*v,y,6,gold)
      }
    }
  }
  txt('t',89,333,24,dim)
  if(q<2)txt('x = j / 12         2 × 4 = 8',640,536,31,white)
  else if(q<3)txt('55 × 35 = 1,925',640,536,35,gold)
  else {txt(names[choice],295,536,32,probe);txt('x = '+site.map(k=>f((k+1)/12,3)).join(' , '),848,536,29,white)}
}
function nuisance(g,q){
  const {txt,pair,rule,mark,box,arrow}=g
  const X=u=>108+1064*u,a=.23,b=a+.32*move(q,5.83,6.93)
  pair('同一組參數，八次讀數','One parameter set across all eight readings',640,132,940,white,29)
  txt('0.7 ≤ A ≤ 1.3',304,219,31,A)
  txt('0.04 ≤ D ≤ 0.06',952,219,31,B)
  rule(108,355,1172,355,dim,6)
  box(X(a+.2),328,X(.85)-X(a+.2),54,wine+'88')
  for(const v of [.15,.85]){
    rule(X(v),327,X(v),381,dim,2);txt(f(v),X(v),416,24,dim)
  }
  mark(X(a),355,A,10);mark(X(b),355,probe,10)
  rule(X(a+.2),294,X(a+.2),423,gold,2,true)
  txt('Δ = 0.20',X(a+.2),273,26,gold)
  arrow(X(a),308,X(b),308,white,3)
  txt('|Δa| = '+f(b-a,3),635,480,33,b-a>=.2?B:white)
  if(b-a>=.2)pair('大幅位置錯誤','Large location error',635,553,568,B);else pair('未達門檻','Below threshold',635,553,568,dim)
}
function outcomes(g,q){
  const {txt,pair,rule,box,dot,mark,veil}=g
  const median=q>=9&&q<9.97, late=q>=9.97,progress=move(q,7.98,8.76)
  const sorted=[3,4,0,1,2,5]
  if(q<8)pair('預留真值 × 配對噪聲','Held-out truths × paired noise samples',357,128,628,white)
  else if(median)pair('位置誤差中位數','Median location error',350,128,542,probe)
  else pair('大幅錯誤次數','Large location mistakes',350,128,550,B)
  txt('τ = '+(late?4:0)+'      σ = 0.05',957,128,29,dim)
  if(q<8){
    const n=clamp(q-7)
    for(let i=0;i<64;i++)for(let j=0;j<32;j++){
      box(120+16.5*i,199+9*j,11,6,i<=64*n?probe+'90':paper)
    }
    txt('64 × 32 = 2,048',640,548,32,gold)
    return
  }
  for(const [i,k] of sorted.entries()){
    const r=designs[k],y=214+56*i,col=median?probe:B
    const v=median?r.median/.0065:late?r.errors[2]/130:0
    const m=median?move(q,9+i*.06,9.45+i*.06):late?move(q,10+i*.063,10.55+i*.063):progress
    txt(names[k],171,y,24,white,211)
    rule(314,y,944,y,line,2)
    box(314,y-8,630*v*m,16,col+'7a')
    mark(314+630*v*m,y,col,8)
    veil((m-.75)*4,()=>txt(median?f(r.median,6):r.errors[late?2:0]+' / 2,048',1090,y,26,col))
  }
  if(late)veil(move(q,11,11.57),()=>txt('31 − 29 = 2',644,562,29,gold))
  else txt('n = 2,048',644,562,26,dim)
}
function certificate(g,q){
  const {pair,txt,rule,dot,box,mark,veil,poly}=g
  if(q<2){
    pair('兩個網格點之間','Between two grid points',622,128,740,white)
    const k=move(q,.71,1.64)
    for(let i=0;i<9;i++){
      const x=359+69*i,y=206+39*i
      rule(359,y,911,y,line)
      rule(x,206,x,518,line)
      for(let j=0;j<=8;j++){
        const s=k*clamp(1-abs(i-4)/4)*clamp(1-abs(j-4)/4)
        dot(x,206+39*j,5+2*s,probe)
      }
    }
    txt('D',284,357,28,dim);txt('a',638,559,28,dim)
    box(635,362,69,39,gold+'35');mark(635+k*39,362+k*25,gold,10)
    return
  }
  if(q<4)pair('連續分離距離的包絡','Bounds on continuous separation',396,122,655,white,25)
  else pair('理想估計器的錯誤率上界','Ideal estimator error bound',424,122,684,white,25)
  if(q<4){txt('τ',303,178,23,dim);txt('0',417,178,22,dim);txt('1',1022,178,22,dim)}
  else{txt('τ',303,178,23,dim);txt('5%',451,178,22,gold);rule(451,197,451,562,gold,2,true)}
  const X=v=>417+605*v
  for(const [i,r] of bounds.entries()){
    const y=214+i*48,amt=move(q,2+.096*i,2.28+.096*i),k=move(q,4,4.38)
    const low=mix(r.low,0,k),high=mix(r.high,r.upper,k)
    const col=k>.5?B:r.low>0?probe:dim
    veil(amt,()=>{
      txt(names[r.index],153,y,22,white,210);txt(r.tau,303,y,23,dim)
      rule(X(low),y,X(high),y,col,4)
      if(r.low>0&&k<.5)dot(X(low),y,6,col)
      else dot(X(low),y,6,col,2)
      mark(X(high),y,col,8)
      if(q>=4)txt(f(r.upper*100,2)+'%',1156,y,22,col)
    })
  }
  if(q<4)veil(move(q,3,3.55),()=>txt('5 / 8',1037,125,34,probe))
  else txt('0 / 8',1037,125,34,B)
}
export function draw(c,s){
  const g=pen(c,s.lang),q=s.cue+s.u
  if(s.params){decision(g,s.params);return}
  switch(s.chapter){
    case 0:paperTrail(g,q);break
    case 1:sweep(g,q,6,()=>symmetry(g,q),()=>labels(g,q));break
    case 2:sweep(g,q,5,()=>sensitivity(g,q),()=>scan(g,q));break
    case 3:decision(g,filmProbe(q),q);break
    case 4:if(q<6)sweep(g,q,5,()=>budget(g,q),()=>nuisance(g,q))
      else sweep(g,q,7,()=>nuisance(g,q),()=>outcomes(g,q));break
    case 5:sweep(g,q,5,()=>certificate(g,q),()=>decision(g,filmProbe(q,true)));break
  }
}
