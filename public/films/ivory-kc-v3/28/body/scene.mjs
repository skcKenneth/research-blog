// One fixed mathematical slice, one finite scenario ensemble and one moving count limit.
// The dimensionless curves and the grouped score reductions live in data.mjs.
import {draws,total,limit,high,initialSlice,checkSlice,conversion,removal,gap,roots,path,bracket,choose,bins,A,B,loss,low} from './data.mjs'
export const nativePalette=true
const paper='#FBF6E9',ink='#231F23',pine='#365E4A',wine='#7A1E3A',rose='#A12B4B',gold='#875607',pale='#5E5256',rule='#D7C8B8'
const {PI,cos,sin,abs,min,max,round,floor}=Math,TAU=2*PI
const unit=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u
const step=(q,a=0,b=1)=>{const v=unit((q-a)/(b-a));return v*v*v*(10+v*(6*v-15))}
function key(q,...v){
 for(let i=2;i<v.length;i+=2)if(q<=v[i])return mix(v[i-1],v[i+1],step(q,v[i-2],v[i]))
 return v.at(-1)
}
const tr=(s,z,e)=>s.lang==='zh'?z:s.lang==='en'?e:z+'  '+e
const fmt=(x,n=3)=>x.toFixed(n).replace('-','−')
const pct=m=>fmt(100*m/draws,3).replace(/\.?0+$/,'')+'%'
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const blend=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const polar=(x,y,r,t)=>[x+r*sin(TAU*t),y-r*cos(TAU*t)]
function fade(c,a,draw){
 if(a<=.0001)return
 c.save();c.globalAlpha*=unit(a);draw();c.restore()
}
function trace(c,p,col,w=3,dash=[],fill=false){
 if(p.length<2)return
 c.beginPath();c.moveTo(...p[0])
 for(let i=1;i<p.length;i++)c.lineTo(...p[i])
 if(fill){c.closePath();c.fillStyle=col;c.fill()}
 else{c.lineWidth=w;c.strokeStyle=col;c.setLineDash(dash);c.stroke();c.setLineDash([])}
}
const line=(c,a,b,col,w=2.4,dash=[])=>trace(c,[a,b],col,w,dash)
function disk(c,p,r,col,edge=null,w=2.4){
 c.beginPath();c.arc(...p,r,0,TAU);c.fillStyle=col;c.fill()
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function point(c,p,col,r=8){
 for(const k of [3.2,2.1])disk(c,p,r*k,col+'12')
 disk(c,p,r,col,paper,2.8)
}
function cross(c,[x,y],r,col=wine,w=3){
 for(const a of [-1,1])line(c,[x-r,y+a*r],[x+r,y-a*r],col,w)
}
function edge(c,[x,y],[X,Y],col,w=3.6,k=11){
 const t=Math.atan2(Y-y,X-x),u=k*cos(t),v=k*sin(t)
 line(c,[x,y],[X-.44*u,Y-.44*v],col,w)
 trace(c,[[X,Y],[X-u-.55*v,Y-v+.55*u],[X-u+.55*v,Y-v-.55*u]],col,w,[],true)
}
function span(c,x,X,y,col=gold){
 line(c,[x,y],[X,y],col,3.1)
 for(const a of [x,X])line(c,[a,y-8],[a,y+8],col,3)
}
function labText(c,t,x,y,size=30,col=ink,align='center',width=1158){
 c.font='600 '+size+'px "Microsoft JhengHei","Segoe UI Symbol",Arial,sans-serif'
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(t+'',x,y,width)
}
function math(c,t,x,y,size=34,col=ink,align='center',width=1158){
 c.font=size+'px "Cambria Math",Georgia,"Times New Roman","Microsoft JhengHei",serif'
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(t+'',x,y,width)
}
function clip(c,l,t,r,b,draw){
 c.save();c.beginPath();c.rect(l,t,r-l,b-t);c.clip();draw();c.restore()
}
function arc(c,x,y,r,a,b,col,w=2){
 if(b<=a)return
 c.beginPath();c.arc(x,y,r,TAU*(a-.25),TAU*(b-.25));c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function polyline(c,p,u,col,width=4.5,dash=[],n=160){
 if(u<=0)return
 trace(c,seq(n+1,j=>p(u*j/n)),col,width,dash)
}
const xs=x=>640+551*x
const ys=u=>506-386*u
const left=xs(-.94),right=xs(.94)
const triplet=roots(initialSlice)
const xstart=-.81
export const landing=[xs(xstart),ys(conversion(xstart))]
// Subtracting the net removal curve brings the three roots onto one level.
// The vertical magnification grows only after the shared zero exists.
function balance(c,s,{j=initialSlice,sub=0,lossLine=1,rootProgress=1,axis=1,labels=1,hold=1,fill=.45,focus=1}={}){
 const start=step(sub,0,.52),r=step(sub,.52,1),mag=mix(386,2610,r)
 const zero=mix(506,312,start)
 const R=x=>zero-mag*(conversion(x)-start*removal(x,j))
 const G=x=>zero-mag*(1-start)*removal(x,j)
 const at=i=>mix(-.94,.94,i),lo=roots(j)
 fade(c,axis,()=>{
   line(c,[left,zero],[right+8,zero],pale,2)
   math(c,'x',right+32,zero,30)
   line(c,[left,98],[left,522],pale,2)
   if(sub<.08)math(c,'1',left-19,ys(1),27,pale,'right')
   math(c,'0',left-19,zero,27,pale,'right')
 })
 clip(c,left-3,88,right+3,525,()=>{
   fade(c,fill*lossLine,()=>{
     for(let k=0;k<156;k++){
       const a=at(k/156),b=at((k+1)/156)
       trace(c,[[xs(a),R(a)],[xs(a),G(a)],[xs(b),G(b)],[xs(b),R(b)]],gap((a+b)/2,j)>0?pine+'66':wine+'52',1,[],true)
     }
   })
   polyline(c,v=>[xs(at(v)),R(at(v))],1,pine,5.6)
   fade(c,lossLine,()=>polyline(c,v=>[xs(at(v)),G(at(v))],1,wine,4.6,[13,8]))
 })
 fade(c,labels*lossLine*(1-step(sub,.03,.3)),()=>{
   math(c,'X',xs(-.82),ys(conversion(-.82))-42,37,pine)
   math(c,'L',xs(.49)+24,ys(removal(.49,j))-55,36,wine)
 })
 for(const [i,o] of lo.entries()){
   const p=[xs(o.x),R(o.x)]
   fade(c,step(rootProgress,o.x-.019,o.x+.012)*lossLine,()=>{
     point(c,p,hold?wine:gold,8.5)
     if(focus>0)fade(c,focus,()=>line(c,[p[0],p[1]+13],[p[0],zero],wine+'77',1.7,[5,6]))
   })
 }
 return {R,G,lo}
}
function opening(c,s,q){
 const x=key(q,0,xstart,1.04,.794,1.98,-.521,2.9,.18,3.78,.604,4.34,-.455,5.46,-.062,6.4,-.27,7.8,.89,8.77,.68,9.91,-.87)
 const reveal=key(q,0,1,2.54,1,3.14,0,7.91,0,8.84,1)
 const {R,G}=balance(c,s,{rootProgress:q<1.04?x:1,lossLine:reveal,fill:1,focus:reveal})
 const q0=step(q,1,1.54)*(1-step(q,1.84,2.22)),z=conversion(x)
 fade(c,q0,()=>labText(c,tr(s,'幾個穩定？','How many are stable?'),640,60,33,wine))
 fade(c,step(q,2.1,2.52)*(1-step(q,2.76,3.16)),()=>labText(c,tr(s,'合成模型','Synthetic model'),640,60,30,ink))
 fade(c,step(q,1.31,1.99)*(1-step(q,2.42,2.87)),()=>{
   for(const o of triplet)math(c,'?',xs(o.x)+38,ys(o.level)+33,42,gold)
 })
 fade(c,1-reveal,()=>{
   const a=xs(x),h=R(x),u=step(q,3.8,4.6),w=step(q,6.7,7.92)
   trace(c,[[left,506],...seq(101,i=>{const t=mix(-.94,x,i/100);return [xs(t),R(t)]}),[a,506]],pine+'13',1,[],true)
   if(q<4.1)fade(c,1-step(q,3.64,4.1),()=>{
      edge(c,[xs(-.55),370],[xs(-.23),370],wine,4)
      edge(c,[xs(-.23),370],[xs(-.23),283],wine,4)
      math(c,'x ↑    k(x) ↑',xs(-.52),261,36,wine)
   })
   fade(c,u,()=>{
     line(c,[a,ys(1)],[a,506],pale,3)
     line(c,[a,ys(1)],[a,h],wine,9)
     line(c,[a,h],[a,506],pine,9)
     line(c,[left,ys(1)],[a,ys(1)],pale+'85',2,[5,6])
     if(w<.62)fade(c,1-step(w,.1,.62),()=>{
       math(c,'u',a-35,(ys(1)+h)/2,38,wine)
       math(c,'X',a+38,(506+h)/2,38,pine)
     })
   })
   const a1=step(q,3.8,4.17),a2=step(q,4.87,5.24),a3=step(q,5.84,6.24),a4=step(q,6.87,7.3)
   fade(c,a1*(1-step(a2,0,.25)),()=>math(c,'u = C / C₀',640,60,36,wine))
   fade(c,step(a2,.25,1)*(1-step(a3,0,.25)),()=>math(c,'1 = u + τ k(x) u',640,60,38,ink))
   fade(c,step(a3,.25,1)*(1-step(a4,0,.25)),()=>math(c,'u = 1 / (1 + τ k(x))',640,60,36,wine))
   fade(c,step(a4,.25,1)*(1-step(q,8.15,8.42)),()=>math(c,'X = 1 − u ≤ 1',640,60,38,pine))
   fade(c,a1,()=>labText(c,tr(s,'溫度標度','Scaled temperature')+'    x',640,557,27,pale))
 })
 fade(c,reveal*(1-step(q,9.56,10)),()=>{
   line(c,[xs(x),R(x)],[xs(x),min(524,max(88,G(x)))],gold,4)
   if(G(x)>=92&&G(x)<=521)disk(c,[xs(x),G(x)],6,wine)
 })
 fade(c,1-step(q,9.56,10),()=>point(c,[xs(x),R(x)],gold,9))
 fade(c,step(q,8.42,8.94)*(1-step(q,9.62,9.96)),()=>math(c,'X(x) = L(x)',640,58,39,ink))
}

// All angular and lattice positions are count order only. They never encode
// a decision coordinate, a scenario identity or a pairing of failures.
function mark(c,p,flag,r=4.6){
 if(flag)cross(c,p,r*.82,wine,max(1.7,.56*r))
 else disk(c,p,r*.87,pine)
}
function rail(c,x,y,r,color=pale){
 arc(c,x,y,r-13,0,1,color+'48',1.7)
 arc(c,x,y,r+13,0,1,color+'48',1.7)
}
function allowance(c,x,y,r,cap=limit,shift=0){
 const t=cap/draws
 arc(c,x,y,r+28,shift,shift+t,gold,5)
 for(const v of [shift,shift+t])line(c,polar(x,y,r+17,v),polar(x,y,r+37,v),gold,3.4)
}
export function orbit(c,flags,{x=640,y=306,r=209,form=1,allow=1,turn=0,count=draws,scanning=false}={}){
 fade(c,form,()=>rail(c,x,y,r))
 for(let i=0;i<count;i++){
   const u=unit(form*1.3-.3*i/draws)
   if(u<=0)continue
   const t=(i+.5)/draws+turn
   const p=polar(x,y,mix(3,r,u),t+.08*(1-u))
   if(!scanning||i<flags||i>=high)mark(c,p,i<flags,min(4.7,r/44)*u)
   else disk(c,p,3.1*u,rule)
 }
 fade(c,form,()=>arc(c,x,y,r-22,turn,turn+flags/draws,wine,5.1))
 fade(c,allow*form,()=>allowance(c,x,y,r,limit,turn))
}
const lattice=(i,x=640,w=58,h=37)=>[x+(i%12-5.5)*w,299+(floor(i/12)-5.5)*h]
const eligible=choose(limit).count
function grid(c,s,q){
 const gather=step(q,0,.9),lean=step(q,.94,1.83),sink=step(q,2.67,3.57)
 const returnGrid=step(q,6.82,7.54),exit=step(q,8.72,9.56)
 const pass=step(q,7.1,7.89),best=step(q,8.33,8.93)
 const first=q<4,show=first?1-sink:returnGrid*(1-exit)
 if(gather<1)fade(c,1-step(gather,.26,.74),()=>balance(c,s,{fill:1}))
 if(show>0){
   const m=first?lean:1
   for(let i=total-1;i>=0;i--){
     const w=step(gather,.065*(i%12),1)
     const h=triplet[i%3],p=[xs(h.x),ys(h.level)]
     const pos=lattice(i,mix(640,332,m),mix(58,39,m),37)
     const u=first?sink:exit
     const a=first?blend(p,pos,w):blend(polar(640,306,209,(i+.5)/total),pos,returnGrid)
     const b=blend(a,polar(640,306,209,(i+.5)/total),u)
     fade(c,show*(first?step(gather,.04,.35):1),()=>{
       const active=first?i===143&&q>2:i===30&&best>.35
       const col=first?pine:i<eligible?pine:pale
       const sz=first?7.3:(i<eligible?8:4.4)
       if(active)point(c,b,gold,10)
       else if(!first&&i>=eligible&&pass>.4)cross(c,b,4.4,pale+'95',2)
       else disk(c,b,sz,col)
     })
   }
   fade(c,(first?step(q,.58,1)*(1-step(sink,.06,.39)):step(returnGrid,.57,.92)*(1-step(exit,.06,.39)))*show,()=>{
     if(first)math(c,'12 × 12 = 144',mix(640,332,m),556,35,pine)
     else math(c,'38 / 144',332,556,35,pine)
   })
 }
 if(first){
   const p=lattice(143,332,39)
   fade(c,lean*(1-step(sink,.05,.36)),()=>{
     const v=step(q,1.76,2.4)
     math(c,'Y = X / τ',842,243,52,pine)
     fade(c,v,()=>{
       line(c,p,[745,366],gold,2.8,[6,5])
       point(c,blend(p,[745,366],v),gold)
       math(c,'A',779,365,45,wine)
       line(c,[815,365],[mix(817,1133,v),365],wine,7)
       math(c,fmt(A)+' min⁻¹',970,317,35,wine)
     })
   })
 }
 if(q>=3&&q<7.54){
   const f=step(q,3.31,4.91)
   const n=round(high*step(q,4.93,5.96))
   const v=step(q,5.91,6.53)
   fade(c,1-returnGrid,()=>{
     orbit(c,n,{form:f,allow:v,scanning:true})
     if(q<5)fade(c,step(q,3.44,3.95)*(1-step(q,4.45,4.74)),()=>{
       math(c,'A',640,243,52,wine)
       math(c,'Y = '+fmt(A)+' min⁻¹',640,314,37,wine)
       fade(c,step(q,4.03,4.38),()=>math(c,'k     ·     h',640,383,35,pine))
     })
     fade(c,step(q,4.64,5.07)*(1-step(returnGrid,0,.27)),()=>{
       math(c,'A',640,243,48,wine)
       math(c,n===high?n+' / 160':'m ≥ '+n,640,307,45,wine)
       if(n===high)math(c,pct(n),640,370,34,wine)
     })
     fade(c,v*(1-step(returnGrid,0,.21)),()=>{
       const p=polar(640,306,238,.025)
       line(c,p,[888,72],gold,2.2)
       math(c,'8 / 160 = 5%',911,72,34,gold,'left')
     })
   })
 }
 if(!first&&q>7){
   fade(c,step(returnGrid,.62,.96)*(1-step(exit,.03,.44)),()=>{
     labText(c,tr(s,'符合上限','Eligible'),846,193,31,pine)
     math(c,'m ≤ 8',846,256,41,gold)
     fade(c,step(q,7.93,8.43),()=>{
       math(c,'max  Q₁₀(Y)',846,382,43,pine)
       const p=lattice(30,332,39)
       line(c,p,[665,257],gold,2.8,[7,7])
       point(c,blend(p,[665,257],best),gold)
       fade(c,best,()=>math(c,'B',846,460,46,pine))
     })
   })
   if(exit>0)fade(c,step(exit,.36,.95),()=>resultRing(c,s))
 }
}
function resultRing(c,s){
 orbit(c,low)
 math(c,'B',640,228,49,pine)
 math(c,'3 / 160',640,296,46,wine)
 math(c,'Q₁₀ ≈ 1.259',640,370,34,pine)
}
function flags(c,s,q){
 const unwind=step(q,.02,1.03),view=step(q,1.76,2.43),rewind=step(q,5.82,6.83)
 const firstFlag=(i)=>[mix(240,1040,i%16/15),143+floor(i/16)*36]
 const group=(i)=>[mix(166,576,i%16/15),156+floor(i/16)*34]
 const fadeRing=1-step(q,0,.47)
 fade(c,fadeRing,()=>{
    rail(c,640,306,209);allowance(c,640,306,209);arc(c,640,306,187,0,low/draws,wine,5.1)
    math(c,'B',640,228,49,pine)
    math(c,'3 / 160',640,296,46,wine)
    math(c,'Q₁₀ ≈ 1.259',640,370,34,pine)
 })
 for(let i=0;i<draws;i++){
   const u=step(unwind,.29*i/draws,.71+.29*i/draws)
   const p=blend(polar(640,306,209,(i+.5)/draws),firstFlag(i),u)
   const a=blend(p,group(i),view)
   const k=i/(draws-1),b=[mix(left,right,k),ys(conversion(mix(-.94,.94,k)))]
   fade(c,1-step(rewind,.58,1),()=>{
     const loc=blend(a,b,step(rewind,k*.31,.69+k*.31))
     mark(c,loc,i<3&&rewind<.13,mix(4.7,10.4,u)*(1-.44*view))
   })
 }
 fade(c,step(q,.59,.92)*(1-step(q,1.7,2.15)),()=>{
   for(let i=0;i<3;i++){
     const x=firstFlag(i)[0]
     line(c,[x,125],[x,85],wine,2)
     math(c,'1',x,65,27,wine)
   }

 })
 fade(c,step(q,.59,.92)*(1-step(q,5.76,6.28)),()=>{
   const n=max(1,round(3*step(q,.83,1.52)))
   math(c,n+' / 160 = '+pct(n),mix(640,371,view),mix(550,525,view),mix(39,33,view),wine)
 })
 fade(c,view*(1-step(q,5.76,6.28)),()=>{
   if(q<5){
     // A logical union, separate from the sorted flags. No attribution of
     // individual scenarios to causes is implied by this illustration.
     const a=step(q,2.02,2.75),b=step(q,2.91,3.51),d=step(q,3.39,3.98),join=step(q,3.96,4.82)
     const center=[1123,306]
     const labels=[tr(s,'高溫穩態','Hot stable state'),tr(s,'多個穩態','Multiple stable states'),tr(s,'無穩態','No stable state')]
     fade(c,1-step(q,4.76,5),()=>{
       for(const [i,z] of [a,b,d].entries()){
         if(!z)continue
         const y=166+140*i,x=933
         const p=blend([x,y],center,join)
         fade(c,z,()=>{
           labText(c,labels[i],783,y-43,25,ink,'center',335)
           const eq=['T ≥ T*','Nₛ > 1','Nₛ = 0'][i]
           math(c,eq,771,y+5,31,wine)
           line(c,[858,y],center,gold+'7C',2.2,[6,7])
           cross(c,p,8.7,wine,4.1)
         })
       }
       fade(c,join,()=>{
         disk(c,center,36,paper,wine,3)
         math(c,'1',...center,40,wine)
       })
     })
   }
   fade(c,step(q,5,5.36),()=>{
     math(c,'160',916,221,55,pine)
     labText(c,tr(s,'合成情境','Synthetic scenarios'),916,280,28,pine,'center',457)
     labText(c,tr(s,'事故頻率未知','Accident frequency unknown'),916,394,24,wine,'center',498)
   })
 })
 if(rewind>0)fade(c,step(rewind,.36,.95),()=>balance(c,s,{fill:1}))
}

// The signed heat gap is a root-finding device. Growth rates are from
// both state variables. Their lengths use a separate vertical scale.
function stability(c,s,q){
 const sub=step(q,0,1.13),show=step(q,2.59,3.58),separate=step(q,3.71,4.79)
 const j=mix(initialSlice,36,step(q,5.79,6.96))
 const root=roots(j)
 fade(c,1-step(show,.01,.85),()=>balance(c,s,{j,sub,focus:1-step(q,0,.31),fill:1}))
 fade(c,step(q,.84,1.31)*(1-step(q,1.97,2.51)),()=>{
   math(c,'X(x) − L(x) = 0',640,53,38,ink)
   for(const [i,a] of root.entries()){
     const x=xs(a.x),drift=step(q,1.1+i*.26,1.48+i*.26)
     fade(c,drift,()=>point(c,[x,312],gold,9))
   }
 })
 if(q>1.9&&show<1){
   const w=step(q,1.94,2.53)*(1-step(q,2.65,3.44))
   const a=xs(root[0].x)
   fade(c,w,()=>{
     const t=(q-1.93)*TAU
     const b=[a+69*cos(t),312-76*sin(t)]
     line(c,[b[0],312],b,gold,2.5,[4,5])
     line(c,[a,b[1]],b,gold,2.5,[4,5])
     edge(c,[a,312],b,gold,4)
     point(c,b,gold,6)
     math(c,'(δx, δu)',a,155,35,gold)
   })
 }
 fade(c,step(show,.55,1),()=>{
   line(c,[left,312],[right,312],pale)
   math(c,'0',left-19,312,28,pale,'right')
   math(c,'x',right+30,312,28,pale)
   fade(c,1-step(q,3.68,3.94),()=>math(c,'d(δx, δu) / dt = J (δx, δu)',640,60,35,ink))
   fade(c,step(q,3.94,4.18),()=>math(c,'σ = max Re λ(J)',640,58,36,ink))
   for(const [i,o] of root.entries()){
     const x=xs(o.x),v=step(separate,.18*i,.64+.18*i)
     const h=312-55*o.growth*v,col=o.stable?pine:wine
     line(c,[x,312],[x,h],col,5)
     disk(c,[x,312],7,paper,col)
     point(c,[x,h],col)
     fade(c,step(v,.76,1),()=>{
       const sign=o.growth<0?'':'+'
       math(c,sign+fmt(o.growth,2),x,h+(o.stable?42:-39),32,col)
       const m=step(q,4.85+i*.16,5.35+i*.1)
       const drift=abs(o.growth)*28
       fade(c,m,()=>{
         const y=o.stable?178:409
         const factor=o.stable?Math.exp(o.growth*(q-5)):1-Math.exp(-o.growth*(q-5))
         const w=13+min(75,drift)*max(0,factor)
         for(const a of [-1,1])edge(c,[x+a*(o.stable?w+41:10),y],[x+a*(o.stable?w:w+37),y],col,3,9)
         if(o.stable)disk(c,[x,y],7,pine)
         else cross(c,[x,y],7,wine)
       })
     })
   }
   fade(c,step(q,4.77,5.15),()=>{
     const n=root.filter(r=>r.stable).length
     const old=step(q,6.89,7.28)
     math(c,'N = '+root.length+'       Nₛ = '+n,640,543,38,n?pine:wine)
     fade(c,old,()=>labText(c,tr(s,'局部穩定性','Local stability'),332,198,28,pale))
   })
 })
}
const target=roots(checkSlice)[0],scans=[500,1200,2400,5000]
let motion=null
function microscope(c,s,q){
 if(q<.35)fade(c,1-step(q,0,.145),()=>stability(c,s,8))
 const start=step(q,.01,.93),zoom=step(q,.8,1.89),leave=step(q,3.93,4.68)
 const j=mix(36,checkSlice,start),root=roots(j)[0]
 const r0=xs(root.x),cx=mix(mix(r0,640,zoom),verifyXY(0)(root.x,1-root.level)[0],leave)
 const cy=mix(312,verifyXY(0)(root.x,1-root.level)[1],leave)
 const m=551*30**zoom
 const X=x=>cx+(x-root.x)*m,Y=x=>cy-345*m/551*gap(x,j)
 const points=scans[q<2?0:q<2.33?1:q<2.71?2:3]
 fade(c,step(q,.1,.29)*(1-step(leave,0,.34)),()=>{
   clip(c,left,93,right,480,()=>{
     const at=k=>root.x+(mix(left,right,k)-cx)/m
     line(c,[left,cy],[right,cy],pale)
     polyline(c,f=>[X(at(f)),Y(at(f))],1,pine,5)
     const dx=6/(points-1)
     fade(c,step(q,.85,1.43),()=>{
       const first=Math.ceil((at(0)+1.5)/dx),end=Math.floor((at(1)+1.5)/dx)
       for(let i=first;i<=end;i++){
         const v=-1.5+i*dx
         line(c,[X(v),cy],[X(v),Y(v)],gold+'87',2)
         disk(c,[X(v),Y(v)],4.7,gold,paper,1.8)
       }
       const p=bracket(points)
       for(const v of p)disk(c,[X(v),Y(v)],7,gold,paper,2)
       const width=1-step(q,1.49,1.96)
       const [a,b]=p.map(t=>mix(cx,X(t),width))
       line(c,[a,cy-18],[a,cy+18],gold,2.9)
       line(c,[b,cy-18],[b,cy+18],gold,2.9)
       span(c,a,b,cy+42)
     })
   })
   math(c,'x',right+30,cy,30)
   math(c,'X − L',left,71,31,pine,'left')
   if(q<1)fade(c,step(q,.43,.98),()=>math(c,'N = 1',640,545,36,pine))
   fade(c,step(q,.94,1.24),()=>{
     math(c,'n = '+points,640,69,36,ink)
     math(c,'|X − L| ≈ 0',640,542,35,pine)
   })
   fade(c,step(q,2.89,3.33),()=>{
     labText(c,tr(s,'原式殘差','Unscaled residual'),317,393,26,ink,'center',364)
     math(c,'5.68 × 10⁻¹⁴',317,438,33,wine)
   })
 })
 if(leave<1)fade(c,step(q,0,.31),()=>point(c,[cx,cy],gold))
 if(leave>.34)fade(c,step(leave,.34,1),()=>phase(c,s,q,leave>=1))
}
function verifyXY(zoom){
 const sx=248*55**zoom,sy=374*49**zoom
 return (x,u)=>[mix(143+248*target.x,640,zoom)+sx*(x-target.x),mix(490-374*(1-target.level),308,zoom)-sy*(u+target.level-1)]
}
function phase(c,s,q,lit){
 if(!motion)motion=path()
 const frame=round(key(q,4.47,0,4.94,97,5.16,127,5.36,191,5.77,870,6.18,1750,6.75,3500,7.74,7000))
 const z=step(q,5.59,6.51),X=verifyXY(z)
 const root=X(target.x,1-target.level)
 const p=X(...motion[frame]),v=step(q,6.17,6.72)
 const settle=step(q,7.41,7.97)
 fade(c,1-settle,()=>{
   clip(c,left,96,right,497,()=>{
     line(c,[left,root[1]],[right,root[1]],pale+'99',2,[6,6])
     line(c,[root[0],96],[root[0],497],pale+'99',2,[6,6])
     const pts=[]
     for(let i=0;i<=frame;i+=i<300?1:5)pts.push(X(...motion[i]))
     pts.push(p)
     trace(c,pts,pine,4.5)
     for(let j=1;j<=15;j++){
       const t=max(0,frame-j*max(1,round(frame*.004)))
       disk(c,X(...motion[t]),6*(1-j/16),pine+'93')
     }
     point(c,p,pine,8.4)
   })
   math(c,'u',left-23,110,31,wine)
   math(c,'x',right+29,490,31,pale)
   fade(c,1-step(v,0,.27),()=>{
     labText(c,tr(s,'重算軌跡','Recomputed path'),640,56,27,pine)
     labText(c,tr(s,'平衡','Equilibrium'),root[0]-25,root[1]-51,25,gold,'right',250)
   })
   fade(c,step(v,.27,1),()=>{
     labText(c,tr(s,'原研究數值核對','Recorded check'),640,58,28,pale)
     math(c,'|ΔT| ≈ 4.65 × 10⁻¹⁰ K',640,553,36,wine)
   })
 })
 if(lit)point(c,root,gold,7.5)
}

// A blank second circumference represents an unanswered question, not
// a measured zero. Each stress ring is sorted independently by status.
function holdout(c,s,q){
 const form=step(q,.12,1.08),split=step(q,1.04,1.94)
 const center=mix(640,327,split),y=mix(308,290,split),r=mix(209,181,split)
 const empty=mix(640,953,split)
 const lock=step(q,1.91,2.62),back=step(q,3.58,4.37)
 const h=step(q,4.73,5.39),n=h<.5?low:high
 const shift=key(q,0,0,1,.11,2.73,0,3,0,4.1,.06,4.8,0)
 fade(c,1-step(form,.06,.76),()=>point(c,[640,308],gold,7.5))
 fade(c,split,()=>{
   const reveal=step(q,1.19,2.11)
   for(let i=0;i<32;i++)arc(c,empty,y,r,i/32,(i+.52)/32,pale+'98',2.4)
   fade(c,reveal,()=>{
     math(c,'?',empty,y,68,pale)
     labText(c,tr(s,'獨立樣本','Independent sample'),empty,526,28,pale,'center',467)
   })
   fade(c,lock,()=>{
     line(c,[525,290],[752,290],gold,2.6,[7,6])
     point(c,[mix(525,752,lock*(1-back)),290],gold,6.3)
     math(c,'B',640,243,36,pine)
   })
 })
 fade(c,form,()=>{
   const replace=sin(PI*h)
   orbit(c,n,{x:center,y,r,form:form*(1-.092*replace),turn:shift,allow:1-split})
   fade(c,step(q,.74,1.22),()=>{
     math(c,n===low?'B':'A',center,y-43,47,n===low?pine:wine)
     math(c,n+' / 160',center,y+22,42,wine)
   })
   fade(c,step(q,2.81,3.32),()=>{
     labText(c,tr(s,'同一組','Shared sample'),center,526,28,pine,'center',464)
   })
   fade(c,step(q,5.32,6.13),()=>math(c,'B    3 / 160',center,y+85,29,pine))
 })
}
function cost(c,s,q){
 const fold=step(q,.05,1.08),shift=step(q,1.98,2.78),show=step(q,2.8,3.71)
 const stack=step(q,3.92,4.84),unfold=step(q,5.92,6.83)
 const left=151,end=1129,b=left+(end-left)*B/A
 const ay=mix(210,295,stack*(1-unfold)),by=mix(415,319,stack*(1-unfold))
 fade(c,1-step(q,0,.47),()=>{
   rail(c,327,290,181);arc(c,327,290,159,0,high/draws,wine,5.1)
   labText(c,tr(s,'同一組','Shared sample'),327,526,28,pine,'center',464)
   for(let i=0;i<32;i++)arc(c,953,290,181,i/32,(i+.52)/32,pale+'98',2.4)
   math(c,'?',953,290,68,pale)
   labText(c,tr(s,'獨立樣本','Independent sample'),953,526,28,pale,'center',467)
   line(c,[525,290],[752,290],gold,2.6,[7,6])
   point(c,[525,290],gold,6.3)
   math(c,'B',640,243,36,pine)
   math(c,'B    3 / 160',327,375,29,pine)
 })
 if(shift<1){
   for(let i=0;i<draws;i++){
     const col=i%80,j=floor(i/80)
     const p=[mix(left,end,col/79),ay+16*j-8]
     const u=step(fold,.26*i/draws,.74+.26*i/draws)
     const start=polar(327,290,181,(i+.5)/draws)
     fade(c,1-shift,()=>mark(c,blend(start,p,u),i<high,mix(min(4.7,181/44),5.2,u)))
   }
   const k=step(q,1.34,1.96)
   fade(c,k*(1-step(shift,0,.23)),()=>{
     for(let i=0;i<draws;i++){
       const p=[mix(left,end,i%80/79),by+16*floor(i/80)-8]
       mark(c,p,i<low,5.2)
     }
     math(c,'B      3 / 160',640,347,39,pine)
   })
   fade(c,1-shift,()=>{
     if(fold<.5)fade(c,1-2*fold,()=>{
       math(c,'A',327,247,47,wine)
       math(c,'142 / 160',327,312,42,wine)
     })
     fade(c,step(fold,.48,1)*(1-step(shift,0,.33)),()=>math(c,'A      142 / 160',640,142,39,wine))
   })
 }
 fade(c,shift,()=>{
   const x=mix(left,b,show)
   line(c,[left,ay],[end,ay],wine,13)
   line(c,[left,by],[x,by],pine,13)
   for(const [p,col] of [[[end,ay],wine],[[x,by],pine]])point(c,p,col,9)
   const split=stack*(1-unfold)
   math(c,'A    '+fmt(A),left,ay-50,37,wine,'left')
   math(c,'B    '+fmt(B),left,by+48,37,pine,'left')
   fade(c,step(shift,.23,1)*(1-step(split,.12,.61)),()=>{
     for(let i=0;i<=7;i++){
       const v=i*.25,x=mix(left,end,v/A)
       line(c,[x,275],[x,339],rule,1.9,[5,5])
       if(i%2===0)math(c,fmt(v,1),x,365,27,pale)
     }
     math(c,'Y   /   min⁻¹',end,366,29,pale,'right')
   })
   fade(c,stack,()=>{
     span(c,b,end,ay-49)
     line(c,[b,ay-37],[b,by],gold,2.3,[5,6])
     math(c,'≈ '+fmt(A-B),.5*(b+end),ay-84,34,gold)
   })
   fade(c,step(q,4.91,5.77),()=>{
     math(c,'(A − B) / A = '+fmt(100*loss,2)+'%',640,552,39,wine)
   })
   fade(c,unfold,()=>math(c,'B     Q₁₀ ≈ 1.259',640,62,35,pine))
 })
}
const plotX=k=>152+120*k,plotY=v=>464-v*267
export function frontier(c,s,cap,{grouped=1,stairs=0,indicator=1,focus=cap,cut=1}={}){
 const e=choose(cap)
 const x=plotX(e.flags),y=plotY(e.score),l=plotX(0),r=plotX(8)
 const xcap=plotX(focus)
 fade(c,cut,()=>{
   c.fillStyle=pine+'0D';c.fillRect(l,101,xcap-l,363)
   line(c,[xcap,94],[xcap,468],gold,3.8,[6,6])
 })
 line(c,[l,102],[l,464],pale)
 line(c,[l,464],[r+41,464],pale)
 math(c,'m',r+77,464,36)
 math(c,'Q₁₀',l-10,77,31,pine,'right')
 for(const v of [0,.5,1]){
   line(c,[l,plotY(v)],[r+40,plotY(v)],rule,1.6,[4,7])
   math(c,v,l-20,plotY(v),26,pale,'right')
 }
 for(const b of bins){
   const k=b.flags,xx=plotX(k),col=k<=cap?pine:pale
   math(c,k,xx,496,27,k===cap?gold:col)
   if(!b.size)continue
   const v=step(grouped,k*.055,.55+k*.055),yy=plotY(b.score)
   fade(c,v*(1-.58*stairs),()=>{
     line(c,[xx,464],[xx,yy],col+'64',2.4)
     if(k>cap)cross(c,[xx,yy],7.1,pale,3)
     else disk(c,[xx,yy],7.7,paper,col,3)
   })
 }
 if(stairs>0){
   const path=[]
   for(let k=0;k<=limit;k++){
      const yy=plotY(choose(k).score)
      if(k)path.push([plotX(k),path.at(-1)[1]])
      path.push([plotX(k),yy])
   }
   fade(c,stairs,()=>{
     trace(c,path,pine+'57',4.4)
     trace(c,path.slice(0,2*cap+1),pine,4.6)
     point(c,[plotX(cap),y],gold,8.6)
   })
 }
 fade(c,indicator,()=>{
   point(c,[x,y],wine,9.5)
   math(c,'Q₁₀ ≈ '+fmt(e.score,4)+' min⁻¹',e.flags===0?360:x+33,y-54,34,wine,'left')
   labText(c,tr(s,'可選','Eligible')+'    '+e.count+' / 144',710,555,33,pine,'left',510)
   math(c,'m ≤ '+cap,157,555,38,gold,'left')
 })
}
export function explore(c,s,q){
 const unfold=step(q,.02,.98)
 if(unfold<1)fade(c,1-step(unfold,.12,.71),()=>cost(c,s,7))
 const focus=key(q,0,8,2,8,2.96,3,4.02,3,4.53,2,5.01,2,5.69,0,6.08,0,6.87,8)
 const cap=floor(focus+1e-8)
 const stairs=step(q,1.73,2.31)
 fade(c,step(unfold,.42,1),()=>frontier(c,s,cap,{grouped:step(q,.81,1.91),indicator:step(q,1.47,2.1),focus,stairs}))
 if(q>=3&&q<=4){
   // On lowering the cap to three the same winner spans six integer limits.
   const v=step(q,3.04,3.88),x=plotX(mix(8,3,v)),y=plotY(choose(3).score)
   fade(c,step(q,3,3.18)*(1-step(q,3.85,4)),()=>{
     line(c,[x,y],[plotX(8),y],wine,4.2)
     for(let k=8;k>=3;k--)if(plotX(k)>=x)disk(c,[plotX(k),y],6,wine,paper,2)
     point(c,[x,y],wine,7.6)
     math(c,'B',plotX(3)-24,y-23,33,wine,'right')
   })
 }
 if(unfold>0&&unfold<1){
   const p=blend([151+978*B/A,415],[plotX(low),plotY(choose(8).score)],unfold)
   p[1]-=119*sin(PI*unfold)
   point(c,p,pine,9)
 }
}
export function last(c,s,q){
 const turn=step(q,.04,1.09),back=step(q,1.78,2.86)
 const cursor=step(q,3.22,3.84)
 if(turn<1)fade(c,1-step(turn,.09,.66),()=>frontier(c,s,8,{stairs:1}))
 const x=mix(640,936,back),y=mix(295,276,back),r=mix(203,164,back)
 const src=[plotX(low),plotY(choose(8).score)]
 if(turn>0){
   if(turn<1)point(c,blend(src,[x,y],turn),wine,9)
   fade(c,step(turn,.38,1),()=>{
      orbit(c,low,{x,y,r,form:turn})
      fade(c,step(turn,.82,1),()=>{
        math(c,'B',x,y-48,43,pine)
        math(c,'3 / 160',x,y+4,39,wine)
        math(c,'Y = '+fmt(B),x,y+63,34,pine)
      })
   })
 }
 fade(c,back,()=>{
   orbit(c,high,{x:344,y:276,r:164,form:back})
   fade(c,step(back,.79,1),()=>{
     math(c,'A',344,228,43,wine)
     math(c,'142 / 160',344,280,39,wine)
     math(c,'Y = '+fmt(A),344,339,34,wine)
     edge(c,[562,276],[718,276],gold,3.5,14)
     math(c,'m ≤ 8',640,231,32,gold)
   })
 })
 fade(c,step(q,.97,1.59)*(1-step(q,1.9,2.36)),()=>{
   labText(c,tr(s,'合成情境','Synthetic scenarios'),640,548,28,pale)
 })
 fade(c,step(q,2.36,2.86)*(1-step(q,3.02,3.22)),()=>{
   labText(c,tr(s,'只限本模型','Model comparison only'),640,552,29,pale)
 })
 fade(c,cursor,()=>math(c,'ΔY / Y(A) = −'+fmt(100*loss,2)+'%',640,546,43,wine))
}

export const lab={
 chapter:7,
 title:['少一格，結果會改變嗎？','Does one fewer flag change the winner?'],
 intro:['固定原研究的 144 個候選點和 160 個合成情境。原上限為 8 次，其餘為教學比較。只比較分組得分。','Keep the 144 candidates and 160 synthetic scenarios fixed. The study allowed 8 flags. Smaller limits are teaching comparisons of grouped scores.'],
 controls:[
   {key:'cap',min:0,max:limit,step:1,value:limit,label:['最多違反情境數','Maximum flagged scenarios']},
   {key:'mode',value:1,label:['顯示方式','View'],options:[[0,'按違反數分組','By exact flag count'],[1,'畫出各上限的最高分','Best score at each limit']]}
 ],
 readout({cap,mode}){
   const {count,flags,score}=choose(cap)
   return [
     (cap===8?'原研究':'教學比較')+'。上限 '+cap+' / 160（'+pct(cap)+'），可選 '+count+' / 144。最高第 10 百分位產量約每分鐘 '+fmt(score,4)+'，該點有 '+flags+' 次違反。'+(mode?'階梯表示放寬上限後可達的最高分。':'每組只顯示最高分。4 次違反的組別沒有候選點。'),
     (cap===8?'Study limit':'Teaching comparison')+'. Up to '+cap+' / 160 ('+pct(cap)+'). '+count+' of 144 qualify. Best 10th percentile yield ≈ '+fmt(score,4)+' per minute with '+flags+' flags. '+(mode?'The steps track the highest eligible score at each limit.':'Each group shows its best score. No candidate had exactly 4 flags.')
   ]
 }
}
const stages=[opening,grid,flags,stability,microscope,holdout,cost,explore,last]
export function draw(c,s){
 c.lineCap=c.lineJoin='round'
 if(s.params)return frontier(c,s,s.params.cap,{stairs:s.params.mode})
 return stages[s.chapter](c,s,s.cue+s.u)
}
