import {scores,consistency} from './data.mjs'

// Masks encode the first successful offset trial. The two historical rules
// are endpoints; no forecast or multiplier is fitted while playing.
const [S,U]=[0,1],names=['S','U'],cases='ABCD'
const {max,min,sin,cos,sqrt,exp,PI,round,floor,abs}=Math
const clip=a=>max(0,min(1,a)),ease=a=>{const u=clip(a);return u*u*(3-2*u)}
const mix=(a,b,t)=>a+(b-a)*t,move=(q,l,h)=>ease((q-l)/(h-l))
const fmt=(x,p=3)=>x.toFixed(p).replace('-','−'),pc=(x,p=2)=>fmt(x*100,p)+'%'
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),avg=a=>a.reduce((x,y)=>x+y,0)/a.length
const source=scores.map(([k,data])=>data.map(([error,low,r,kept,width,x,y])=>({
  k,error,low,r,kept,width,steps:[x,y].map(a=>Array.from(a,c=>c.charCodeAt(0)-65))
})))
const cache=new Map()
export function audit(family,trial,tick){
 if(!Number.isInteger(family)||!Number.isInteger(trial)||!Number.isInteger(tick)||
    family<0||trial<0||tick<0||family>1||trial>3||tick>20)throw RangeError('score selector')
 const key=(family*4+trial)*21+tick
 if(cache.has(key))return cache.get(key)
 const z=source[family][trial],flags=z.steps.map(row=>row.map(s=>s<=tick))
 const counts=flags.map(row=>row.filter(Boolean).length),hits=counts[0]+counts[1]
 const both=flags[0].map((b,i)=>b&&flags[1][i]),together=both.filter(Boolean).length
 const out={...z,flags,counts,both,together,hits,share:hits/222,full:together===111,width:z.width+2*z.k*tick/10000}
 cache.set(key,out);return out
}
export function total(f,tick){
 const rows=arr(4,i=>audit(f,i,tick)),hits=rows.reduce((n,r)=>n+r.hits,0)
 const mean=key=>avg(rows.map(r=>r[key]))
 return {rows,hits,share:hits/888,error:mean('error'),min:min(...rows.map(r=>r.low)),
   width:mean('width'),r:mean('r'),kept:mean('kept'),full:rows.filter(r=>r.full).length}
}
export function example(offset,spread=.003){
 const mean=1,truth=1.16,k=scores[S][0],radius=k*(spread+offset)
 const points=arr(6,i=>mean+(2*i-5)*spread/sqrt(35/3))
 return {mean,truth,k,points,spread,radius,hit:abs(truth-mean)<=radius}
}
export function experiment(family=0,trial=1,tick=0,time=1){return {family,trial,tick,time}}
const alt=[['結構模型 S','Structured S'],['無約束模型 U','Unconstrained U']]
const pick=[['A · 第一個脈衝','A · First pulse'],['B · 第二個脈衝','B · Second pulse'],['C · 第一個抑制','C · First suppression'],['D · 第二個抑制','D · Second suppression']]
export const lab={
 title:['兩個都命中？','Both covered?'],chapter:4,
 intro:['每欄兩個讀數，線上方命中，下方漏失。先選 B，把加項從 0（原文）推到 0.002（十月修正），再逐欄比較。試試 A。中間寬度只供示範，預測與倍數固定。','Above the line means covered. Below means missed. In B, move from 0 (original) to 0.002 (October correction). Scan for columns with two hits. Then try A. Intermediate widths illustrate the change with forecasts and multiplier fixed.'],
 controls:[
  {key:'family',label:['模型','Family'],options:alt.map((row,i)=>[i,...row]),value:0},
  {key:'trial',label:['測試','Held-out case'],options:pick.map((row,i)=>[i,...row]),value:1},
  {key:'tick',label:['區間加項','Spread offset'],min:0,max:20,step:1,value:0},
  {key:'time',label:['時點編號','Time index'],min:1,max:111,step:1,value:1}
 ],
 format(key,v){return key==='tick'?fmt(v/10000,4):String(v)},
 readout({family:f,trial:i,tick:h,time:t}){
  const z=audit(f,i,h),n=z.flags.map(a=>Number(a[t-1])).reduce((a,b)=>a+b)
  const key=names[f]+' · '+cases[i],both=z.together+'/111',v=z.hits+'/222 ('+pc(z.share)+')'
  const rule=h===0?['原公式','Original']:h===20?['十月修正','October correction']:['寬度示例','Intermediate width']
  return [key+'　'+rule[0]+'。第 '+t+' 欄命中 '+n+'/2。逐格 '+v+'，同時 '+both+'，'+(z.full?'整條軌跡均覆蓋。':'未覆蓋整條軌跡。')+'平均全寬 '+fmt(z.width,4)+'，均方根誤差 '+fmt(z.error,4)+'。',
    key+' · '+rule[1]+'. Column '+t+' has '+n+'/2 hits. Scalar coverage '+v+'. Both at once '+both+'. '+(z.full?'The full path is covered.':'The full path is not covered.')+' Mean full width '+fmt(z.width,4)+'. RMSE '+fmt(z.error,4)+'.']
 }
}

// A quarter turn with unit radius provides a dimensionless integration sketch.
export function walk(n){
 const a=[[1,0]],h=PI/(2*n)
 for(let i=0;i<n;i++){
   const [x,y]=a[i]
   a.push([x-y*h,y+x*h])
 }
 return a
}
export function replay(q){
 const trial=q<7?1:q<8?0:q<8.52?2:3
 const h=round(20*move(q,3,4)),t=q<1?move(q,-.02,.91):q<7?.5+.5*cos(PI*(q-1)):q<8?move(q,7,8):q<8.52?move(q,8,8.5):move(q,8.52,9)
 return experiment(S,trial,h,round(1+110*t))
}

export const nativePalette=true
const page='#FBF6E9',ink='#231F23',grey='#625055',grid='#CDBEAC',gold='#875607',
 wine='#7A1E3A',pine='#365E4A',sea='#494A90',col=[pine,sea]
const tau=2*PI
const add=(a,x,y)=>[a[0]+x,a[1]+y],toward=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const sample=(f,n=92)=>arr(n+1,i=>f(i/n))
function pen(c,lang,q=0){
 c.lineCap=c.lineJoin='round'
 const a=(p,r)=>move(q,p,r),gate=(p,r,s,t)=>a(p,r)*(1-a(s,t))
 const fade=(v,f)=>{
   if(v<.0001)return
   const prev=c.globalAlpha
   c.save();c.globalAlpha=prev*clip(v);f();c.restore();c.globalAlpha=prev
 }
 const path=(pts,h=ink,w=3,d=[])=>{
   if(pts.length<2)return
   c.beginPath();c.moveTo(...pts[0])
   for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
   if(!w){c.closePath();c.fillStyle=h;c.fill();return}
   c.setLineDash(d);c.lineWidth=w;c.strokeStyle=h;c.stroke()
   if(d.length)c.setLineDash([])
 }
 const line=(p,r,h=grey,w=2,d=[])=>path([p,r],h,w,d)
 const guide=(p,r,h=grey,w=1.8)=>line(p,r,h,w,[5,7])
 const rect=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)}
 const dot=(p,h=ink,r=6,width=0)=>{
   if(r<=0)return
   c.beginPath();c.arc(...p,r,0,tau)
   if(!width){c.fillStyle=h;c.fill()}
   else{c.lineWidth=width;c.strokeStyle=h;c.stroke()}
 }
 const gem=(p,h=ink,r=11)=>path([add(p,-r,0),add(p,0,-r),add(p,r,0),add(p,0,r)],h,0)
 const pin=(v,p,r=10)=>{
   const put=v?dot:gem
   put(p,page,r+3);put(p,col[v],r)
 }
 const glow=(p,h=gold,r=7)=>{
   for(const k of [3.4,2.5,1.7])dot(p,h+'18',r*k)
   dot(p,page,r+1.8);dot(p,h,r)
 }
 const arrow=(p,r,h=grey,w=3)=>{
   const x=r[0]-p[0],y=r[1]-p[1],L=Math.hypot(x,y)
   if(L<.1)return
   const l=min(.5,14/L),u=l*x,v=l*y
   line(p,add(r,-.66*u,-.66*v),h,w)
   path([r,add(r,-u+v*.43,-v-u*.43),add(r,-u-v*.43,-v+u*.43)],h,0)
 }
 const dim=(p,r,h=gold,w=2.6)=>{
   const ang=Math.atan2(r[1]-p[1],r[0]-p[0])
   const x=sin(ang)*8,y=cos(ang)*8
   line(p,r,h,w)
   for(const v of [p,r])line(add(v,-x,y),add(v,x,-y),h,w)
 }
 const tx=(s,x,y,n=31,h=ink,align='center',math=true)=>{
   c.font=math?'400 '+n+'px "Cambria Math","Segoe UI Symbol","Microsoft JhengHei",serif':'600 '+n+'px "Microsoft JhengHei","Segoe UI Symbol","Cambria Math",Arial,sans-serif'
   c.textBaseline='middle';c.textAlign=align;c.fillStyle=h;c.fillText(String(s),x,y)
 }
 const label=(z,e,x,y,n=27,h=ink,align='center')=>tx(lang==='zh'?z:lang==='en'?e:z+'  '+e,x,y,n,h,align,false)
 const flow=(p,r,t,h=gold,r0=6,dy=66)=>{
   const F=f=>add(toward(p,r,f),0,-dy*sin(PI*f))
   path(sample(i=>F(max(0,t-.3)+i*min(t,.3)),21),h+'76',2)
   glow(F(t),h,r0)
 }
 return {q,a,gate,fade,path,line,guide,rect,dot,gem,pin,glow,arrow,dim,tx,label,flow}
}

// One scalar teaching example. The dots are projections of six separated
// strands at the actual predicted abscissas. The truth marker never moves.
const X=x=>640+(x-1)*2140
export const landing=[X(example(0,.075).points[5]),320]
export function strip(c,lang,off=0,len=1,focus=0){
 const g=pen(c,lang)
 ribbon(g,example(off),{reach:len,emphasis:focus,compare:1})
}
function ribbon(g,z,{reach=0,emphasis=0,compare=0,truth=1,stems=1,mark=1,fan=1}={}){
 const {tx,path,dot,fade,line,guide,dim,glow,gem,rect,label}=g
 const y=320,center=X(z.mean),target=X(z.truth)
 const a=X(z.mean-z.radius*reach),b=X(z.mean+z.radius*reach)
 if(reach>0){
   rect(a,y-41,b-a,82,pine+'1B')
   for(const t of [a,b]){
     line([t,y-48],[t,y+48],pine,4.2)
     dot([t,y],page,9)
     dot([t,y],pine,6.5)
   }
   fade(clip(3*(reach-.67)),()=>{
     for(const v of [-1,1])tx(fmt(z.mean+v*z.radius,4),v<0?a:b,y+87,29,pine)
   })
   const old=example(0)
   fade(move(z.radius-old.radius,0,.008)*compare,()=>{
     for(const v of [-1,1]){
       const x0=X(1+v*old.radius),xx=v<0?a:b
       guide([x0,y-55],[x0,y+49],gold)
       rect(min(x0,xx),y-40,abs(xx-x0),80,gold+'1A')
       dim([x0,y-69],[xx,y-69],gold,3.1)
     }
   })
 }
 line([105,y],[1175,y],grey,2.2)
 for(let i=-10;i<=10;i++){
   const x=X(1+i*.025)
   line([x,y-5],[x,y+(i%2?8:14)],grey,1.8)
 }
 for(let i=0;i<6;i++){
   const x=X(z.points[i])
   const source=[640+(i-2.5)*109,89+8*(i-2.5)**2]
   const P=t=>[mix(source[0],x,ease(t)),mix(source[1],y,t)]
   fade(stems,()=>{
     const u=1-fan
     path(sample(t=>P(u+(1-u)*t)),i%2?sea+'B4':pine+'B4',3.1)
     dot(P(u),i%2?sea:pine,9.2)
   })
   const lift=1-move(z.spread,.003,.033)
   const yy=y-lift*(23+10*i)
   line([x,y],[x,yy],i%2?sea:pine,2)
   if(lift<.99)fade(1-lift,()=>glow([x,yy],i%2?sea:pine,7))
   dot([x,yy],page,5.6);dot([x,yy],i%2?sea:pine,4.1)
 }
 fade(mark,()=>{
   line([center,y-12],[center,y+31],ink,3.7)
   tx('μ = 1',center,y+79,33)
 })
 fade(truth,()=>{
   const t=target,yy=mix(110,320,truth)
   guide([t,176],[t,y+39],wine,2.5)
   fade(emphasis,()=>dot([t,y],z.hit?pine:wine,18+emphasis*15,3))
   gem([t,yy],page,18);gem([t,yy],wine,14)
   tx('1.16',t,140,34,wine)
   fade(reach*mark,()=>label(z.hit?'命中':'漏失',z.hit?'Covered':'Miss',t,79,27,z.hit?pine:wine))
 })
 fade(mark*stems,()=>label('示例','Example',163,106,26,grey))
}
function initial(g){
 const {q,a,gate,fade,tx,label,line,dim,glow}=g
 const z=example(0,mix(.075,.003,a(.85,1.98)))
 fade(gate(-1,0,3.74,4.16),()=>{
   ribbon(g,z,{truth:a(1.98,2.57),mark:a(.1,.88),fan:1-a(3.68,4.07)})
   fade(gate(-1,0,2,2.47),()=>{
     for(let i=-2;i<=2;i++)if(i)tx(fmt(1+.1*i,1),X(1+i*.1),397,29,grey)
     const x=mix(339,865,a(-.1,.97))
     dim([X(z.points[0]),472],[X(z.points[5]),472],pine,3.5)
     line([x,429],[x,481],gold+'7F',2,[4,6])
     tx('?',x,536,42,gold)
     glow([x,472],gold,5.7)
   })
   fade(a(2.18,2.71),()=>{
     const k=a(2.12,3.03),end=mix(640,X(z.truth),k)
     dim([640,474],[end,474],wine,3)
     glow([end,474],wine,6)
     tx('0.16',811,528,34,wine)
     for(let i=0;i<6;i++){
       const s=a(2.87+i*.089,3.26+i*.089)
       line([X(z.points[i]),446+11*i],[mix(X(z.points[i]),X(z.truth),s),446+11*i],wine+'79',2.9)
     }
   })
 })
}


// The time projections and all the arrows in this drawing use the same
// illustrative planar curve. The matrix encodes counts only.
function project(g){
 const {q,a,gate,fade,path,line,tx,arrow,guide,glow,pin,flow,dot,label}=g
 const xy=t=>[.09+.84*t,.89-.74*t+.09*sin(tau*t)]
 const tangent=t=>[.84,-.74+.09*tau*cos(tau*t)]
 const point=t=>[137+563*xy(t)[0],506-411*xy(t)[1]]
 const v=a(4.65,6.86),p=point(v),h=a(3.78,4.59)
 const y0=mix(320,506,h),x0=mix(640,137,h)
 fade(gate(3.67,4.05,6.94,7.39),()=>{
   const e=a(3.95,4.88)
   arrow([x0,y0],[mix(1175,730,h),y0],ink)
   arrow([x0,y0],[x0,mix(y0,59,h)],ink)
   const d=toward([X(1.16),320],p,h)
   guide([x0,d[1]],d,wine);guide(d,[d[0],y0],sea)
   glow([x0,d[1]],wine,6.8);glow([d[0],y0],sea,6.8)
   fade(e,()=>{
     tx('x',740,542,36,sea);tx('y',89,68,36,wine)
     const w=a(5.53,6.28)
     for(let j=0;j<5;j++)for(let i=0;i<7;i++){
       const base=[191+i*77,126+83*j]
       const t=((base[0]-137)/563-.09)/.84
       const V=tangent(t)
       fade(w,()=>arrow(base,add(base,563*V[0]*.077,-411*V[1]*.077),grey+'90',2.25))
     }
     fade(a(4.08,4.7),()=>{
       const T=v
       for(const j of [0,1]){
         const c=j?wine:sea,y=267+j*226
         const Q=t=>[818+t*368,y-176*xy(t)[j]]
         line([818,y],[1186,y],grid)
         const now=Q(T)
         guide(now,[now[0],y],c)
         path(sample(t=>Q(t*T)),c,4,j?[8,6]:[])
         glow(now,c,7.2)
         tx(j?'y':'x',779,y-87,33,c)
       }
       tx('t',1210,497,31)
     })
     path(sample(t=>point(t*v)),pine,5.2)
     fade(w,()=>{
       const V=tangent(v)
       arrow(p,add(p,563*V[0]*.12,-411*V[1]*.12),ink,5)
       tx('(dx/dt, dy/dt)',360,563,36,pine)
     })
   })
   glow(d,pine,9.7)
 })
 if(q<6.66)return
 const cell=(i,j)=>[123+j*11,98+i*13.5]
 const enter=a(6.8,7.75),roll=a(7.86,8.77)
 fade(gate(6.77,7.28,8.86,9.43),()=>{
   for(let i=0;i<30;i++){
     const u=clip(enter*2.2-i/25)
     for(let j=0;j<45;j++){
       const pos=toward(point(j/44),cell(i,j),ease(u))
       dot(pos,i%2?pine+'C5':sea+'BE',3.6)
     }
   }
   fade(a(7.12,7.74),()=>{
     tx('30 × 45 = 1350',360,546,40,pine)
     for(const f of [S,U])for(let i=0;i<6;i++){
       const t=clip(roll*1.55-.085*i-.12*f)
       if(!t)continue
       const x=805+248*f,y=103+74*i
       for(let j=0;j<7;j++){
         const z=clip(t*1.56-.09*j),src=cell((i*13+7*j+f)%30,(i*3+19*j+f)%45)
         const r=add(toward(src,[x,y],z),0,-54*sin(z*PI))
         dot(r,col[f]+'C0',4.2)
       }
       pin(f,[x,y],11*ease(t))
     }
     fade(roll,()=>{tx('S × 6',805,545,35,pine);tx('U × 6',1053,545,35,sea)})
   })
 })
 fade(gate(8.98,9.27,9.82,10.34),()=>{
   for(const f of [0,1]){
     const y=161+261*f,c=f?wine:gold
     const p=a(8.96+f*.37,9.56+f*.37)
     fade(1-a(9.79,10.02),()=>label(f?'測試':'校準',f?'Held out':'Calibration',254,y,30,c))
     for(let i=0;i<3+f;i++){
       const z=clip(1.65*p-.18*i)
       const Q=t=>[457+177*i+111*t,y+(i%2?-1:1)*(47*cos((.71+i*.08)*t*PI)+15*sin(2*t*PI))]
       fade(z*4,()=>{
         path(sample(t=>Q(t*z)),c,4.3)
         glow(Q(z),c,6)
         if(f)tx(cases[i],510+177*i,530,33,c)
       })
     }
   }
 })
}
function zero(g){
 const {q,a,fade,gate,label,tx,path,line,glow,pin,arrow,guide,rect,dim,flow}=g
 const m=a(12.77,13.52),grow=a(14.91,15.67)
 const y0=318-89*m+162*grow
 const Y=v=>y0-(232+1970*grow)*v
 const X=i=>224+262*i
 const f=i=>i?1:-1
 fade(gate(9.83,10.43,15.84,16.33),()=>{
   const r=a(9.96,10.95)
   rect(92,y0,1091,164*r,wine+'0B')
   line([92,y0],[92+1091*r,y0],ink,3)
   tx('0',65,y0,30)
   fade(1-m,()=>{
     fade(a(10.05,10.56),()=>{tx('≥ 0',162,201,38,pine);tx('< 0',162,421,38,wine)})
     const Q=(k,t)=>[304+770*t,y0-197*(k?1-.3*t-1.25*t*t:exp(-3.12*t))]
     for(const k of [U,S]){
       const t=a(k?10.85:11.87,k?11.95:12.91),c=col[k]
       fade(t*6,()=>{
         const end=Q(k,t),dir=Q(k,t+.05)
         path(sample(v=>Q(k,v*t)),c,4.3,k?[9,7]:[])
         pin(k,end,12)
         arrow(end,dir,c)
         const init=k?445:1035
         fade(1-a(12.72,13.05),()=>label(...alt[k],init,k?65:161,26,c))
       })
     }
   })
   fade(m,()=>{
     fade(1-a(14.82,15.12),()=>{
       for(const j of [.5,1]){guide([94,Y(-j)],[1181,Y(-j)],grid);tx('−'+j,65,Y(-j),26,grey)}
       fade(a(13.06,13.25),()=>label('成員最低值','Member minima',620,73,31))
     })
     fade(a(14.99,15.49),()=>{
       for(const j of [.04,.08,.12]){guide([106,Y(j)],[1183,Y(j)],grid);tx(fmt(j,2),73,Y(j),26,grey)}
       label('結構模型最低值','S minima',625,59,29,pine)
     })
     for(let i=0;i<4;i++){
       fade(1-a(15.72,15.96),()=>tx(cases[i],X(i),545,36))
       for(const k of [S,U]){
         const val=source[k][i].low,x=X(i)+f(k)*43*(1-grow),y=Y(val)
         const h=a(12.95+i*.11,13.54+i*.11)
         const start=k?[1074,426]:[1074,309]
         const p=toward(start,[x,y],h)
         fade(k?1-a(14.77,14.94):1,()=>{
           line([p[0],y0],p,col[k],3.7)
           pin(k,p,10)
           if(k&&val<0)fade(a(13.91+(i-2)*.15,14.45+(i-2)*.15)*(1-a(14.79,14.96)),()=>{
             tx(fmt(val),x-27,y-21,31,wine,'right')
             dim([x+38,y0],[x+38,y0+(y-y0)*a(14,14.88)],wine)
           })
           if(!k)fade(a(15.22,15.74),()=>{rect(x-56,y-54,112,28,page);tx(fmt(val,4),x,y-40,31,i===1?wine:pine)})
         })
       }
     }
   })
 })
 // Square the illustrated gaps, then compare the recorded errors.
 fade(gate(15.95,16.33,16.81,17.13),()=>{
   for(let i=0;i<4;i++){
     const w=[115,58,81,49][i],k=a(15.93+i*.08,16.53+i*.075)
     const x=X(i)-50,y=381
     const top=toward([X(i),Y(source[S][i].low)],[x,y-w],k)
     const bottom=[top[0],mix(y0,y,k)]
     rect(top[0],top[1],w*k,bottom[1]-top[1],wine+'2A')
     line(top,bottom,wine,3.1)
     pin(S,top,11);glow(bottom,ink,6)
     fade(k,()=>tx('e²',x+w/2,y-w-46,32,wine))
   }
   tx('e = μ − y',632,101,40)
   tx('RMSE = √(Σ e² / 222)',633,508,44,pine)
 })
}
function accuracy(g){
 const {q,a,gate,fade,line,pin,tx,label,guide,path,dim,glow}=g
 const X=v=>150+2130*v
 const merged=a(17.95,18.87),release=a(18.93,19.79)
 for(let i=0;i<4;i++){
   const y=104+i*130
   fade(gate(16.85,17.26,18.16,18.73),()=>tx(cases[i],87,y+23,31))
   for(const k of [0,1]){
     const t=a(16.87+i*.11,17.47+i*.11)
     const Y=y+k*46
     const v=source[k][i].error,goal=[X(v),Y]
     const p=toward(toward([174+262*i,340],goal,t),[X(total(k,0).error),205+207*k],merged)
     const end=toward(p,[640,320],release)
     fade(t*5*(1-release),()=>{
       line([X(0),end[1]],end,col[k],3.5,k?[9,7]:[])
       pin(k,end,10)
       fade(a(17.48+i*.11,17.68+i*.11)*(1-a(17.96,18.12)),()=>{
         tx(names[k]+'  '+fmt(v),end[0]+26,end[1],26,col[k],'left')
       })
       fade(a(18,18.73)*(1-merged),()=>guide(goal,p,col[k]))
     })
   }
 }
 fade(gate(17.36,17.73,17.91,18.11),()=>tx('RMSE',634,583,31))
 for(let k=0;k<2;k++){
   fade(gate(18.62,18.91,18.99,19.4),()=>{
     const v=total(k,0).error
     tx(names[k]+'     '+fmt(v),X(v)+46,205+k*207,42,col[k],'left')
   })
 }
 fade(gate(18.96,19.34,19.88,20.24),()=>{
   const h=a(19,19.89),x=159+962*.95
   line([159,436],[1121,436],grid,4)
   line([159,436],[159+962*.95*h,436],gold,6)
   glow([159+962*.95*h,436],gold,7.1)
   dim([x,395],[x,475],gold)
   tx('95% ?',x,527,41,gold)
 })
}


function score(g){
 const {q,a,gate,fade,label,tx,dim,glow,line,pin,path,guide,flow}=g
 const z=example(0,mix(.067,.003,a(19.84,20.94)))
 const end=a(23.71,24.22)
 fade(gate(19.41,19.96,23.83,24.12),()=>{
   ribbon(g,z,{truth:a(21.79,22.34),stems:1-end,fan:1-end,mark:1-a(20.47,20.92)})
   fade(gate(20.65,21.06,23.57,23.94),()=>tx('μ = 1',513,373,31))
   const spread=a(20.76,21.21)
   for(const p of z.points){
     const x=X(p),u=a(20.92,21.81)
     fade(spread*(1-a(21.83,22.34)),()=>{
       line([x,324],[mix(x,640+230*(p-1)/.0045,u),468],pine+'7F',2)
       glow([mix(x,640+230*(p-1)/.0045,u),468],pine,6)
     })
   }
   fade(gate(20.83,21.15,21.92,22.33),()=>{
     const t=a(21.06,21.87)
     dim([640-t*230*.003/.0045,503],[640+t*230*.003/.0045,503],gold)
     tx('σ = 0.003',640,561,37,gold)
   })
   const d=a(22.11,22.87)
   fade(gate(22.05,22.43,23.84,23.99),()=>{
     dim([640,365],[640+(X(z.truth)-640)*d,365],wine)
     tx('|1.16 − 1| = 0.16',846,409,29,wine)
     const v=a(22.97,23.75)
     const x=640-148*v
     tx('0.16',x,487,38,wine)
     fade(a(22.95,23.28),()=>line([x-151,515],[x+151,515],ink,2.6))
     fade(a(23,23.29),()=>tx('0.003',x-67,556,34,pine))
     fade(a(23.13,23.52),()=>{
       tx('+ 0.002',x+60,556,34,gold)
       fade(a(23.32,23.59),()=>tx('= 32',x+236,516,49))
     })
   })
 })
}
const cal=i=>[131+10.6*(i%91),150+55*floor(i/91)]
function ranks(g,again=false){
 const {q,a,gate,fade,tx,label,rect,pin,path,glow,dim,line,dot,flow}=g
 const rise=again?a(31.83,32.48):a(23.74,24.86)
 const sort=again?1:a(24.94,25.77)
 const fly=again?a(32.68,33.28):a(26.72,27.36)
 const y=again?32.27:25.55
 const P=i=>[635+7.56*(i%91-45),172+52*floor(i/91)]
 fade(gate(again?31.78:23.7,again?32.11:24.14,again?32.92:26.91,again?33.39:27.25),()=>{
   const focus=again?1:a(25.76,26.41)
   for(let i=0;i<546;i++){
     // An illustrative permutation. Each family has exactly 518 covered
     // calibration values. The identities of these values are not exported.
     const j=(i*233)%546
     const t=clip(1.43*rise-.43*i/545)
     const source=toward([640+(floor(i/91)-2.5)*109,138],cal(i),t)
     const dest=toward(cal(j),P(j),focus*.75)
     const arc=sin(sort*PI)
     let p=add(toward(source,dest,sort),34*arc*sin(i*1.73),37*arc*cos(i*.237))
     if(again)p=toward([X(.802+i*.396/546),320],p,t)
     p=toward(p,again?[149+(i%91)*9.2,244+122*(i%2)]:[640+(floor(i/91)-2.5)*109,121],fly)
     const mark=sort>.68&&j>=518
     const h=mark?wine:sort>.8?pine:col[floor(i/91)%2]
     rect(p[0]-3.1,p[1]-13*t,6.2,26*t,h+(t>.78?'D6':'62'))
   }
   fade(rise*(1-a(again?32.7:26.72,again?32.93:27)),()=>{
     tx('3 × 2 × 91 = 546',640,79,38,ink)
     fade(1-move(sort,0,.38),()=>label('校準分數','Calibration scores',633,533,30,pine))
     const cutoff=toward(cal(518),P(518),focus*.75)
     fade(a(y,y+.32),()=>{
       const x=cutoff[0]-4.4
       line([x,cutoff[1]-26],[x,cutoff[1]+26],gold,4)
       glow([x,cutoff[1]+29],gold,5.3)
     })
     if(again){
       const progress=a(32.15,32.73)
       for(const f of [0,1]){
         const x=375+508*f
         pin(f,[x-142,529]);tx(names[f]+'  518 / 546',x,529,35,col[f])
         line([x-136,564],[x-136+271*progress,564],col[f],3)
       }
     }else{
       fade(move(sort,.59,.98),()=>tx('k = Q₀.₉₅ ( |y − μ| / (σ + 0.002) )',640,539,34))
       for(const f of [0,1]){
         const x=f?169:1111,c=col[f],u=a(f?25.93:26.24,f?26.39:26.81)
         fade(u,()=>{
           const height=5.86*scores[f][0]*u
           line([x,398],[x,398-height],c,5)
           pin(f,[x,398-height],10)
           tx(fmt(scores[f][0],2),x,398-height-39,32,c)
           tx(names[f],x,440,32,c)
         })
       }
     }
   })
 })
}
function widen(g){
 const {q,a,gate,fade,tx,label,line,dim,flow,glow}=g
 const off=.002*a(29.43,30.61),z=example(off),span=a(27.16,28.06),focus=gate(28.6,29.14,29.47,29.8)+gate(30.16,30.45,30.78,31.23)
 const plus=a(28,28.9),restore=a(29.06,29.66)
 fade(gate(26.89,27.29,31.81,32.19),()=>{
   ribbon(g,z,{reach:span,emphasis:focus,compare:1})
   fade(gate(27.02,27.44,28.79,29.11),()=>{
     tx('μ ± k σ',390,501,38)
     tx('1 ± '+fmt(z.radius,5),858,499,36,pine)
     fade(plus,()=>{
       tx('σ + 0.002',638,564,32,gold)
       line([609,570],[609+107*plus,570-17*plus],wine,4)
     })
   })
   fade(restore,()=>{
     tx('μ ± k (σ + '+fmt(off,4)+')',640,478,36,pine)
     fade(1-a(30.8,31.16),()=>tx('1 ± '+fmt(z.radius,5),640,552,38))
     fade(a(31.05,31.54),()=>{
       tx('ΔW = 2 × '+fmt(z.k,3)+' × 0.002 ≈ '+fmt(2*z.k*.002,4),640,552,36,gold)
     })
   })
   fade(1-a(28.69,29.12),()=>tx('k ≈ '+fmt(z.k,2),194,201,34,pine))
   fade(gate(31,31.16,31.75,32.03),()=>{
     for(const sign of [-1,1]){
       const u=a(31,31.73)
       const x=X(1+sign*example(0).radius)
       glow([mix(x,X(1+sign*z.radius),u),251],gold,6.2)
     }
   })
 })
}
// Record positions retain case, coordinate and time index at every width.
// Ordered rows display observed hits, gold caps show restored hits.
function tape(g,z,row,x,y,dx,h,n=111,k=1){
 const {line,rect}=g
 const state=row===2?z.both:z.flags[row]
 line([x-dx*.5,y],[x+110.5*dx,y],grey,1.7)
 for(let i=0;i<n;i++){
   const t=row===2?max(z.steps[0][i],z.steps[1][i]):z.steps[row][i]
   const hit=state[i],u=x+(i-.39)*dx
   const top=hit?y-h*k:y+2
   rect(u,top,.78*dx,max(1,h*k-2),hit?pine:wine)
   if(t&&hit)rect(u,top,.78*dx,min(5,h*.36),gold)
 }
}
function pooled(g){
 const {q,a,gate,fade,line,rect,label,tx,dim,path,glow,guide,pin}=g
 const h=round(a(35,35.92)*20),d=total(S,h),open=a(33.78,34.68),pull=a(36.68,37.39)
 const goal=137+.95*1001
 fade(gate(32.79,33.17,37.94,38.44),()=>{
   for(let i=0;i<4;i++){
     const t=i?a(33.81+.14*i,34.21+.15*i):a(32.89,33.78)
     const z=d.rows[i],y=mix(298,109+i*112,open)
     const x=mix(138,139,open),dx=mix(9.2,6.38,open)
     const shrink=mix(1,.17,pull)
     fade(t*(1-pull),()=>{
       for(const j of [0,1]){
         const Y=y+(j-.5)*mix(154,43,open)
         const n=round(111*t)
         tape(g,z,j,x,Y,dx,mix(46,17,open)*shrink,n)
         if(i===0)fade(1-a(33.77,34.04),()=>tx(j?'y':'x',74,Y,32))
       }
       fade(a(34.26,34.6)*(1-a(36.57,36.91)),()=>{
         tx(cases[i],82,y,33)
         tx(z.hits+' / 222',957,y,31,pine)
         if(z.hits!==audit(0,i,0).hits)tx('+'+(z.hits-audit(0,i,0).hits),1144,y,31,gold)
       })
     })
   }
   fade(a(33.09,33.29)*(1-a(33.72,33.98)),()=>{
     tx('S    A',630,99,37,pine)
     tx('2 × 111 = 222',627,501,43)
   })
   fade(a(34.35,34.67)*(1-a(36.56,36.91)),()=>{
     const v=a(34.42,34.89)
     tx('S   '+d.hits+' / 888',277,526,39,pine)
     const gain=d.hits-total(S,0).hits
     if(gain)tx('+'+gain,462,526,32,gold)
     tx(pc(d.share),641,526,43,pine)
     tx('σ + '+fmt(h/10000,4),974,526,33,gold)
     const end=137+v*1001*d.share
     line([137,573],[1138,573],grid,3.7)
     line([137,573],[end,573],pine,6.2)
     line([goal,560],[goal,586],gold,3.4)
     tx('95%',1176,573,27,gold)
     const s=a(36,36.85)
     fade(s,()=>{
       dim([end,573],[mix(end,goal,s),573],wine,3.3)
       glow([mix(end,goal,s),573],wine,6)
     })
   })
 })
 fade(gate(36.99,37.33,37.66,38.02),()=>{
   // Each semicircle compares its family's fraction with the same target.
   for(const f of [S,U]){
     const x=347+586*f,y=325,s=total(f,20),c=col[f]
     const pt=(v,r=194)=>[x-r*cos(PI*v),y-r*sin(PI*v)]
     const p=a(36.86+.23*f,37.42+.32*f)
     path(sample(t=>pt(t)),grid,4)
     path(sample(t=>pt(t*s.share*p)),c,7)
     glow(pt(s.share*p),c,7)
     line(pt(.95,167),pt(.95,220),gold,3.2)
     pin(f,[x-21,215],11);tx(names[f],x+22,215,36,c)
     tx(pc(s.share),x,295,41,c)
     const L=s.width*154*p
     dim([x-L,413],[x+L,413],c,4)
     tx('W = '+fmt(s.width,4),x,481,35,c)
   }
   label('平均全寬','Mean full width',640,559,27)
 })
}

// The opening protractor becomes a dimensionless quarter-turn sketch.
// The following five points are the stored discrepancies, in run order.
function solve(g){
 const {q,a,gate,fade,label,tx,path,line,glow,arrow,dot,guide,dim,flow,rect}=g
 const half=PI/2
 const put=([x,y],cx)=>[cx+207*x,476-207*y]
 const center=830
 const v=a(37.91,38.93),n=2+floor(26*a(39,39.95)),poly=walk(n).map(p=>put(p,center))
 fade(gate(37.89,38.24,39.89,40.38),()=>{
   for(const k of [0,1]){
     const x=k?center:264
     const ref=t=>put([cos(half*t),sin(half*t)],x)
     const field=t=>put([cos(.91*t),sin(.91*t)],x)
     const A=v*n,b=min(n-1,floor(A)),p=toward(poly[b],poly[b+1],A-b)
     for(let j=0;j<9;j++){
       const t=j/8,r=ref(t)
       arrow(r,add(r,-sin(t*half)*34,-cos(t*half)*34),grey+'93',2.1)
     }
     line([x-55,476],[x+245,476],grid);line([x,520],[x,217],grid)
     path(sample(ref),ink,3.4,[9,7])
     const end=k?p:field(v),c=k?pine:wine
     if(k){
       path([...poly.slice(0,b+1),p],c,4.8)
       for(let i=0;i<=b;i++)dot(poly[i],c,5.1)
       tx('N = '+n,x+108,549,34,c)
     }else{
       path(sample(t=>field(v*t)),c,4.2)
       arrow(end,add(end,-sin(v*.91)*43,-cos(v*.91)*43),c)
       tx('0.91   /   π⁄2',x+85,549,32,c)
     }
     guide(ref(v),end,gold,2.8)
     glow(end,c,8.4)
     fade(1-a(39.78,39.98),()=>label(k?'步長':'方向場',k?'Step size':'Field',x+88,78,29,c))
   }
 })
 const X=j=>195+212*j,Y=x=>135-121*(Math.log10(x)+3)
 const P=i=>[X(i),Y(consistency[i][1])]
 fade(gate(39.86,40.16,40.36,40.76),()=>flow(poly.at(-1),P(0),a(39.86,40.76),pine,7))
 const range=a(39.95,40.88)
 const cap=gate(40.73,41.28,44.58,45.06)
 fade(gate(40,40.55,44.84,45.36),()=>{
   for(let j=3;j<=6;j++){
     const y=Y(10**-j)
     line([148,y],[148+1002*range,y],grid,1.6)
     tx(['10⁻³','10⁻⁴','10⁻⁵','10⁻⁶'][j-3],86,y,26,grey)
   }
   const full=4*a(41.72,43.71)
   const value=['9.55 × 10⁻⁴','3.69 × 10⁻⁴','1.48 × 10⁻⁴','1.51 × 10⁻⁵','3.09 × 10⁻⁶']
   for(let i=0;i<5;i++){
     const z=a(40+i*.139,40.42+i*.139)
     fade(z,()=>{
       const p=P(i)
       tx(['10⁻³','2 × 10⁻⁴','5 × 10⁻⁵','10⁻⁵','2 × 10⁻⁶'][i],p[0],541,27,grey)
       guide([p[0],498],p,grey+'96')
       if(i)line(P(i-1),p,pine+'AA',3.1)
       dot(p,page,10);dot(p,pine,7)
       fade(a(41.02+i*.57,41.48+i*.57),()=>{
         const dy=[59,-42,44,-59,58][i]
         const y=p[1]+dy
         rect(p[0]-86,y-17,172,34,page)
         tx(value[i],p[0],y,26,pine)
       })
     })
   }
   const n=min(3,floor(full)),p=toward(P(n),P(n+1),full-n)
   fade(cap,()=>{
     glow(p,gold,7)
     const turn=a(43.92,44.58)
     const x=1138
     dim([x,P(0)[1]],[x,mix(P(0)[1],P(4)[1],turn)],gold)
     fade(1-a(43.93,44.43),()=>tx('‖z − zᵣ‖ / ‖zᵣ‖',878,76,34,pine))
   })
   fade(1-a(43.8,44.15),()=>tx('S₁     A      εᵣ = 2 × 10⁻⁹',346,62,31))
   fade(a(44.08,44.55),()=>label('數值一致性','Numerical consistency',632,64,29,grey))
   label('容差','Tolerance',649,590,25,grey)
 })
 const u=a(45,45.85),end=a(45.57,46.27)
 const Q=t=>[640+243*cos(t),503-243*sin(t)]
 const p=toward(P(4),Q(.91*u),a(44.87,45.33))
 fade(gate(44.79,45.17,46.01,46.42),()=>{
   const p1=Q(u*half),z=toward(p,[159,200],end)
   const w=toward(p1,[159,331],end)
   path(sample(t=>toward(Q(t*u*half),[159+896*t,331],end)),pine,3.2)
   path(sample(t=>toward(Q(.91*t*u),[159+896*t,200],end)),wine,3,[8,7])
   guide(z,w,gold);glow(z,wine,7);glow(w,pine,7)
 })
}
export function readRows(c,lang,p){scanner(pen(c,lang),p)}
function scanner(g,p,rel=null){
 const {q,a,gate,fade,tx,label,line,guide,glow,gem,pin,rect,path,arrow,dot}=g
 const {trial:i,family:f,tick:h,time:t}=p,z=audit(f,i,h)
 const initial=audit(f,i,0),change=z.hits-initial.hits
 const live=rel===null,two=live?1:a(50.88,51.88)
 const x=150,dx=7.22,X=k=>x+k*dx
 const u=X(t-1),height=43
 const y=r=>191+125*r
 const dis=live?1:gate(45.9,46.29,54.68,55.13)
 const n=live?111:round(111*a(45.91,46.81))
 const reveal=live?1:a(46.5,47.09)
 const l=live?1:a(47.89,48.59)
 const switchTo=live?1:1-max(gate(52.82,53,53,53.23),gate(53.87,54,54,54.13),gate(54.43,54.52,54.52,54.61))
 const markers=live?1:switchTo
 fade(dis,()=>{
   for(let j=0;j<=2;j++){
     const ok=j===2?z.both[t-1]:z.flags[j][t-1],v=y(j)
     fade(j===2?move(two,.36,.99):1,()=>{
       tx(['x','y','x ∩ y'][j],87,v,j<2?36:30)
       fade(.18+.82*markers,()=>{
         tape(g,z,j,x,v,dx,height,n)
         if(t<=n)glow([u,v+(ok?-1:1)*height*.59],ok?pine:wine,7.2)
       })
       fade(markers*reveal,()=>tx((j===2?z.together:z.counts[j])+' / 111',1091,v,j===2?39:35,j===2?ink:pine))
     })
   }
   if(t<=n){
     fade(markers,()=>{
       guide([u,123],[u,366+125*two],gold,2.2)
       gem([u,121],gold,8)
     })
   }
   pin(f,[92,67],13)
   tx(names[f],131,67,39,col[f])
   fade(markers,()=>tx(cases[i],211,67,39))
   const showOffset=live?1:a(48.73,49.16)
   fade(showOffset,()=>{
     tx('σ + '+fmt(h/10000,4),569,65,35,gold)
     tx('k = '+fmt(z.k,2),1011,65,33,col[f])
     line([421,101],[724,101],grid,2.4)
     line([421,101],[421+303*h/20,101],gold,4)
     glow([421+303*h/20,101],gold,5.8)
   })
   fade(markers,()=>{
     tx('i = '+t,180,551,32,grey)
     fade(l,()=>{
       tx('W = '+fmt(z.width,4),466,551,31,grey)
       tx(z.hits+' / 222',796,551,39,pine)
       tx(pc(z.share),1091,551,38,pine)
     })
     const gain=change>0?'+'+change:''
     fade(1-move(two,0,.24),()=>{
       label('線上命中','Above = hit',308,438,28,pine)
       label('線下漏失','Below = miss',731,438,28,wine)
       tx(gain,1088,438,39,gold)
     })
     if(!live)fade(two*gate(52.94,53.19,53.8,54.05),()=>tx(gain,337,65,36,gold))
   })
   if(!live){
     const p=gate(51.01,51.27,51.79,52.12)
     fade(p,()=>{
       for(let i=0;i<n;i++){
         const points=z.flags.map((r,j)=>[X(i),y(j)+height*.53*(r[i]?-1:1)])
         const target=[X(i),y(2)+height*.53*(z.both[i]?-1:1)]
         for(let j=0;j<2;j++)dot(toward(points[j],target,a(51,51.83)),z.both[i]?pine:wine,2.9)
       }
     })
   }
 })
}


function performance(g){
 const {q,a,gate,fade,label,line,guide,tx,glow,path,pin,dot,arrow,dim,flow,rect}=g
 const X=v=>282+844*v,Y=i=>133+i*116
 const avg=a(55.91,56.74),shrink=a(56.81,57.53)
 const Q=(i,k)=>[X(source[k][i].r),Y(i)+k*28]
 fade(gate(54.76,55.2,57.01,57.48),()=>{
   const axis=1-shrink
   fade(axis,()=>{
     line([X(0),86],[X(0),550],grey,2.3)
     for(const val of [0,.25,.50,.75,1]){
       const x=X(val)
       tx(val,x,577,27)
       if(val)guide([x,85],[x,549],grid,1.5)
     }
     fade(1-move(avg,0,.36),()=>tx('r ( ‖e‖ , ‖σ‖ )',660,56,39))
   })
   for(let i=0;i<4;i++){
     fade(axis,()=>tx(cases[i],72,Y(i)+15,30))
     for(const k of [S,U]){
       const z=Q(i,k),p=a(54.86+i*.11+k*.06,55.53+i*.1+k*.08)
       const source=[X(0),z[1]]
       const dest=toward(toward(source,z,p),[136+i*308,307],shrink)
       line(toward(source,dest,shrink),dest,col[k],3.6,k?[9,5]:[])
       pin(k,dest,8.7)
     }
   }
   for(const k of [S,U]){
     const d=total(k,20).r,x=X(d)
     fade(move(avg,.41,.97)*axis,()=>{
       guide([x,87],[x,523],col[k],2.7)
       tx(names[k]+'    '+fmt(d),x-45,49,33,col[k])
     })
   }
   fade(avg*axis,()=>{
     const v=source[S][3].r
     tx(fmt(v),X(v)+17,Y(3)-43,29,wine)
     dot(Q(3,S),wine,20,2.9)
   })
 })
 const cut=a(57.12,57.88)
 fade(gate(57.07,57.48,57.81,58.02),()=>{
   for(let j=0;j<4;j++){
     const x=175+300*j,y=304
     for(let i=0;i<111;i++){
       const r=102,theta=tau*i/111
       const p=[x+r*sin(theta),y-r*cos(theta)]
       const end=i<89?p:add(p,-40*cut,-42*cut)
       dot(toward([x,y],end,a(57.06,57.35)),i<89?pine:gold,2.3)
     }
     tx(cases[j],x,y,42)
   }
   tx('S     111  →  89',633,520,39,pine)
 })
 // Rank counts are schematic. The RMSE before and after the retrospective
 // filter comes from the summaries. Each case uses its own cutoff.
 const XR=v=>151+1944*v
 const t=a(58.07,58.79)
 fade(gate(57.94,58.24,58.76,58.99),()=>{
   for(let i=0;i<4;i++){
     const d=source[S][i],c=d.kept>d.error?wine:pine
     const x=XR(d.error),xx=XR(mix(d.error,d.kept,t)),y=103+i*99
     tx(cases[i],79,y,30)
     line([XR(0),y],[XR(.46),y],grid,2)
     dot([x,y],ink,10,2.6)
     line([x,y],[xx,y],c,5.1)
     glow([xx,y],c,6.5)
     tx(fmt(d.error)+' → '+fmt(d.kept),xx+(d.error>.32?-67:67),y-43,28,c,d.error>.32?'right':'left')
   }
   const m=total(S,20)
   tx('RMSE     '+fmt(m.error,4)+'    →    '+fmt(m.kept,4),623,536,39)
 })
}
// Three different tests, each read from a separate scale. Markers share
// shapes across the three tests, never a unit or an axis.
function tests(g){
 const {a,q,gate,fade,label,guide,dim,line,pin,tx,flow,glow,dot}=g
 const low=total(S,20),free=total(U,20)
 const FX=i=>[mix(640,194,a(59.45,60.08)),636,1051][i]
 const Y=(v,i)=>i===0?158-252*v:i===1?456-v*916:493-(v-.69)*1120
 const all=[[low.min,free.min],[low.error,free.error],[low.share,free.share]]
 const title=[['最低值','Minimum'],['誤差','RMSE'],['覆蓋率','Coverage']]
 const intro=[58.87,59.88,60.34]
 const exit=a(61.74,62.2)
 for(let i=0;i<3;i++){
   const z=a(intro[i],intro[i]+.57),x=FX(i)
   const val=i===2?.95:0
   const u=Y(val,i)
   fade(z*(1-exit),()=>{
     label(...title[i],x,66,29)
     guide([x-116,u],[x+116,u],i===2?gold:grey)
     tx(i===2?'95%':'0',x+150,u,26,i===2?gold:grey)
     for(let f=0;f<2;f++){
       const v=all[i][f],y=Y(v,i),xx=x+(f?72:-72)
       const p=[xx,mix(u,y,z)]
       const r=toward(p,[640+(2*i+f-2.5)*109,102],exit)
       const c=col[f]
       line([xx,u],p,c,4.5,f?[9,6]:[])
       pin(f,r,11)
       fade(a(intro[i]+.35,intro[i]+.75)*(1-a(61.71,61.93)),()=>{
         const yLabel=i===0?y+(f?38:-38):i===1?y-47:y+(f?-46:49)
         tx(i===2?pc(v):fmt(v,i?3:4),xx,yLabel,28,c)
         tx(names[f],xx,553,32,c)
       })
     }
   })
 }
 if(q>60.83&&q<62.28){
   for(let i=0;i<3;i++)fade(gate(60.94+.19*i,61.23+.19*i,61.8,62.09),()=>{
     const x=FX(i)-72,y=Y(all[i][0],i)
     dot([x,y],i===2?wine:gold,19,2.8)
   })
 }
}
function returnToSample(g){
 const {q,a,gate,fade,tx,label,guide,line,pin,flow,glow,rect,dim}=g
 const offset=-.041*gate(62.04,62.44,62.73,63.09)
 const z=example(0)
 const shifted={...z,mean:z.mean+offset,points:z.points.map(p=>p+offset)}
 fade(gate(62.11,62.44,62.88,63.25),()=>{
   ribbon(g,shifted,{mark:0,reach:1})
   dim([X(shifted.mean),448],[X(z.truth),448],wine)
   label('共同偏差？','Shared bias?',640,535,33,wine)
 })
 const f=a(62.89,63.53),open=a(64.69,65.32)
 fade(gate(62.78,63.17,64.95,65.36),()=>{
   for(let i=0;i<4;i++){
     const y=137+113*i
     const row=audit(S,i,20)
     const t=clip(f*1.31-i*.1)
     const yy=mix(320,y,t)
     fade(t*(1-open),()=>{
       tx(cases[i],85,yy,29)
       tape(g,row,2,145,yy,7.77,24)
       tx(row.together+' / 111',1119,yy,30)
     })
   }
   fade(f*(1-open),()=>{
     const h=a(63.47,64.86),x=163+h*743
     rect(x,92,79,434,gold+'21')
     for(let j=0;j<10;j++){
       const k=round((x-145)/7.77)+j
       for(let i=0;i<4;i++){
         const z=audit(S,i,20),p=[145+k*7.77,137+113*i+13*(z.both[k]?-1:1)]
         const t=clip(1.68*h-.066*j)
         if(j)line(add(p,-7.77,26*(Number(z.both[k])-Number(z.both[k-1]))),p,gold+'C4',2.6*t+.2)
       }
     }
     label('同時命中','Both covered',625,50,28,pine)
     label('合成測試','Synthetic tests',635,567,28,grey)
   })
 })
 const reach=a(64.81,65.86)
 fade(open,()=>ribbon(g,example(0),{reach,emphasis:gate(65.59,65.96,65.96,66)}))
}


// The pen tip leaves the old scale only after it has established the
// destination of the next drawing. Transfers do not supply extra samples.
function join(g){
 const {q,a,gate,fade,glow,pin,line,path,flow}=g
 function pass(b,e,src,dst,c=gold,r=5.2,h=49){
   if(q<=b||q>=e)return
   fade(gate(b,b+(e-b)*.27,e-(e-b)*.25,e),()=>flow(src,dst,a(b,e),c,r,h))
 }
 if(q>8.52&&q<9.6)for(let m=0;m<2;m++)for(let j=0;j<6;j++){
   pass(8.68+.05*j,9.23+.04*j,[805+248*m,103+j*74],[457+177*(j%(3+m)),161+261*m],col[m])
 }
 if(q>9.67&&q<10.74)for(let i=0;i<4;i++)pass(9.68+i*.048,10.53+i*.053,[523+177*i,419],[270+i*241,318],wine)
 if(q>15.65&&q<16.42)for(let i=0;i<4;i++)pass(15.67+i*.03,16.28+i*.04,[224+262*i,391-2202*source[S][i].low],[174+i*262,330],pine)
 if(q>19.07&&q<20.58)for(let i=0;i<6;i++){
   pass(19.15+.08*i,20.03+.08*i,[640,320],[640+(i-2.5)*109,89+8*(i-2.5)**2],col[i%2])
 }
 if(q>36.27&&q<37.39){
   const x=137+total(S,20).share*1001
   pass(36.77,37.41,[x,573],[347-194*cos(PI*total(S,20).share),325-194*sin(PI*total(S,20).share)],pine)
 }
 if(q>37.58&&q<38.57)for(let k=0;k<2;k++){
   const t=a(37.65,38.48)
   fade(gate(37.65,37.99,38.13,38.47),()=>{
     const t1=PI*total(k,20).share
     const P=z=>[347+586*k-194*cos(t1*z),325-194*sin(t1*z)]
     const Q=z=>[264+566*k+207*cos(PI*z/2),476-207*sin(PI*z/2)]
     path(sample(z=>toward(P(z),Q(z),t)),col[k]+'AD',3.4)
     glow(toward(P(1),Q(1),t),col[k],7.5)
   })
 }
 if(q>54.63&&q<55.74)for(let i=0;i<4;i++)for(let k=0;k<2;k++){
   pass(54.72+.044*i,55.28+.11*i,[150+7.22*(i*29+4),164+k*125],[282,133+i*116+k*28],col[k])
 }
 if(q>57.59&&q<58.56)for(let i=0;i<4;i++){
   pass(57.67+i*.026,58.36+i*.04,[175+300*i,305],[151+1944*source[S][i].error,106+i*106],pine)
 }
 if(q>58.64&&q<59.75)for(let i=0;i<4;i++){
   pass(58.75+i*.035,59.51+i*.06,[151+1944*source[S][i].kept,106+i*106],[568,158-252*total(S,20).min],pine)
 }
 if(q>61.68&&q<62.68){
   for(let j=0;j<6;j++){
     const i=floor(j/2),f=j%2,m=total(f,20)
     const start=[[194,636,1051][i]+(f?72:-72),[158-252*m.min,456-m.error*916,493-(m.share-.69)*1120][i]]
     pass(61.71+j*.023,62.34+j*.016,start,[640+(j-2.5)*109,89+8*(j-2.5)**2],col[f],6.5,21)
   }
 }
 if(q>23.62&&q<24.75)for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   const dst=cal(j*91+i*12)
   pass(23.63+.029*i+.02*j,24.39+.018*i+.028*j,[640+(j-2.5)*109,89+8*(j-2.5)**2],dst,col[j%2],4,14)
 }
 if(q>64.43&&q<65.59)for(let j=0;j<6;j++){
   pass(64.64+.054*j,65.26+.057*j,[931,137+(j%4)*113],[640+(j-2.5)*109,89+8*(j-2.5)**2],col[j%2])
 }
}
export function draw(c,s){
 if(s.params)return readRows(c,s.lang,s.params)
 const q=[0,10,20,38,46,59][s.chapter]+s.cue+clip(s.u)
 const g=pen(c,s.lang,q)
 if(q<4.26)initial(g)
 if(q>3.58&&q<10.44)project(g)
 if(q>9.78&&q<17.23)zero(g)
 if(q>16.73&&q<20.29)accuracy(g)
 if(q>19.37&&q<24.21)score(g)
 if(q>23.6&&q<27.38)ranks(g)
 if(q>26.81&&q<32.31)widen(g)
 if(q>31.71&&q<33.45)ranks(g,true)
 if(q>32.73&&q<38.55)pooled(g)
 if(q>37.75&&q<46.54)solve(g)
 if(q>45.78&&q<55.23)scanner(g,replay(max(0,q-46)),q-46)
 if(q>54.66&&q<59.25)performance(g)
 if(q>58.78&&q<62.53)tests(g)
 if(q>61.78)returnToSample(g)
 join(g)
}
