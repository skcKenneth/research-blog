// One moving mesh. Model time t is independent of cue coordinates q.
import {lab,data,sample,choice,bisected,kinematics,order,sup,cutoff,tol,names} from './data-model.mjs'
export {lab}
export const nativePalette=true
const paper='#FBF6E9',wine='#7A1E3A',ink='#231F23',grey='#625659',rule='#D0C0AE',gold='#875607',
  rose='#A12B4B',violet='#514287',teal='#086C70'
const color={uniform:teal,residual:rose,dwr:violet,pilot:grey,ref:gold}
const dash={uniform:[],dwr:[12,6],residual:[3,7],pilot:[10,7],ref:[]}
const starts=[0,6,16,26,35,44,52],T=data.ref.event,R=data.ref.fine,P=data.pilot.event
const pi=Math.PI,seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const sat=x=>Math.max(0,Math.min(1,x))
const mix=(a,b,r)=>a+(b-a)*r
const at=(x,a,b)=>{const r=sat((x-a)/(b-a));return r*r*(3-2*r)}
const move=(a,b,r)=>a.map((z,j)=>mix(z,b[j],r))
const add=([x,y],u,v)=>[x+u,y+v]
const fix=(x,k=2)=>x.toFixed(k).replace('-','−')
const pick=(s,zh,en)=>s.lang==='zh'?zh:s.lang==='en'?en:zh+'  '+en
function state(s){
 const q=starts[s.chapter]+s.cue+sat(s.u)
 const S=(a,b)=>at(q,a,b),E=(a,b,c,d)=>S(a,b)*(1-S(c,d))
 const K=(...v)=>{for(let i=2;i<v.length;i+=2)if(q<=v[i])return mix(v[i-1],v[i+1],S(v[i-2],v[i]));return v.at(-1)}
 return {...s,q,S,E,K}
}
function fade(c,u,draw){if(u<.0002)return;c.save();const a=c.globalAlpha;c.globalAlpha=a*sat(u);draw();c.restore();c.globalAlpha=a}
function clip(c,x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function label(c,v,x,y,k=30,col=ink,align='center',math=false){
 c.font=math?'400 '+k+'px "Cambria Math","Microsoft JhengHei","Segoe UI Symbol",serif':
 '600 '+k+'px "Microsoft JhengHei","Segoe UI Symbol","Cambria Math",Arial,sans-serif'
 c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(String(v),x,y)
}
const eq=(c,v,x,y,k=35,col=ink,align='center')=>label(c,v,x,y,k,col,align,true)
const word=(c,s,zh,en,x,y,k=25,col=grey,align='center')=>label(c,pick(s,zh,en),x,y,k,col,align)
function path(c,pts,col=ink,w=3,pat=[]){
 if(pts.length<2)return
 c.beginPath();c.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
 if(!w){c.closePath();c.fillStyle=col;c.fill();return}
 c.lineWidth=w;c.strokeStyle=col;c.setLineDash(pat);c.stroke();c.setLineDash([])
}
const line=(c,a,b,col=grey,w=2,d=[])=>path(c,[a,b],col,w,d)
const guide=(c,a,b,col=grey,w=2)=>line(c,a,b,col,w,[5,7])
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function ball(c,p,col,r=6,w=0){
 if(r<=0)return;c.beginPath();c.arc(...p,r,0,2*pi)
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function glow(c,p,col=gold,r=7){
 for(const i of [3.3,2.4,1.7])ball(c,p,col+'16',r*i)
 ball(c,p,paper,r+2);ball(c,p,col,r)
}
function marker(c,p,key,r=7){
 const col=color[key]
 if(key==='dwr'||key==='residual'){
  const f=z=>key==='dwr'?[[0,-z],[z,0],[0,z],[-z,0]]:[[-z,-z],[z,-z],[z,z],[-z,z]]
  for(const [a,w] of [[r+2,paper],[r,col]])path(c,f(a).map(([x,y])=>add(p,x,y)),w,0)
 }else {ball(c,p,paper,r+2);ball(c,p,col,r)}
}
function grad(c,a,b,k,l){
 const g=c.createLinearGradient(...a,...b)
 if(!g)return k
 g.addColorStop(0,k);g.addColorStop(1,l);return g
}
function arrow(c,a,b,col=wine,w=3,h=13){
 const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)
 if(n<.1)return
 const r=Math.min(.62,h/n),x=r*dx,y=r*dy
 line(c,a,add(b,-.6*x,-.6*y),col,w)
 path(c,[b,add(b,-x-.43*y,-y+.43*x),add(b,-x+.43*y,-y-.43*x)],col,0)
}
function ruler(c,a,b,col=gold,w=3){
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),x=7*Math.sin(angle),y=7*Math.cos(angle)
 line(c,a,b,col,w);for(const p of [a,b])line(c,add(p,-x,y),add(p,x,-y),col,w)
}
function slice(p,t){
 const x=sat(t)*(p.length-1),i=Math.floor(x)
 if(i>=p.length-1)return p
 return [...p.slice(0,i+1),move(p[i],p[i+1],x-i)]
}
function trace(c,p,t,col,w=4,pat=[]){
 if(t<=0)return
 const a=slice(p,t);path(c,a,col,w,pat)
 if(t<1)glow(c,a.at(-1),col,6)
}
function base(x=104,width=1072,y=466,h=144){
 const a=(u,v=0)=>[x+u*width,y-v*h]
 return Object.assign(a,{x,width,y,h})
}
function values(f,B,vals=f.u){return vals.map((z,i)=>B(f.mesh[i],z))}
function curtain(c,p,y,col,alpha=.25){
 fade(c,alpha,()=>path(c,[...p,[p.at(-1)[0],y],[p[0][0],y]],grad(c,[0,Math.min(...p.map(v=>v[1]))],[0,y],col,col+'14'),0))
}
function field(c,B,f,col=wine,alpha=.32,curve=[],nodes=0,set=f.u){
 const p=values(f,B,set)
 if(alpha)curtain(c,p,B.y,col,alpha)
 line(c,B(0),B(1),rule,2)
 path(c,p,col,4.3,curve)
 fade(c,nodes,()=>p.forEach((v,i)=>{
   line(c,v,B(f.mesh[i]),col+'55',1.4);ball(c,v,paper,6.1);ball(c,v,col,4.2)
 }))
 return p
}
function beam(c,B,mesh,col=ink,k=1){
 const p=mesh.map(x=>B(x))
 line(c,p[0],p.at(-1),col,2.25)
 for(const a of p){line(c,add(a,0,-9*k),add(a,0,9*k),col,2*k);ball(c,a,col,3.1*k)}
}
const cuts=Object.fromEntries(['residual','dwr'].map(k=>[k,bisected(k)]))
const pilot=data.pilot.mesh,uniform=data.uniform.mesh
function insert(c,B,chosen,t,col,depth=52){
 for(const [j,i] of chosen.entries()){
   const u=at(t*14,j,j+3),p=B((i+.5)/24)
   if(u<=0)continue
   const a=add(p,0,-depth*(1-u))
   fade(c,sat(4*u),()=>{
     guide(c,a,p,col+'80',2)
     ball(c,a,paper,7);ball(c,a,col,5)
     if(u<1)arrow(c,add(a,0,-23),add(a,0,-7),col,2.6,9)
     line(c,add(p,0,-13*u),add(p,0,13*u),col,2.4)
   })
 }
}
function blendField(c,B,first,second,t,leftCol,rightCol){
 const x=B(t)[0]
 if(t<1)clip(c,x,18,1250-x,588,()=>field(c,B,first,leftCol,.25,[],1))
 if(t>0)clip(c,32,18,x-32,588,()=>field(c,B,second,rightCol,.27))
 if(t>0&&t<1)line(c,[x,B.y-2.45*B.h],[x,B.y+5],gold,2.4)
}
function peaks(f,ys){
 const p=[]
 for(let i=1;i<ys.length-1;i++)if(ys[i]>ys[i-1]&&ys[i]>=ys[i+1])p.push(i)
 return p
}
function get(f,x,vals=f.u){
 let i=f.mesh.findIndex(z=>z>=x)
 if(i<0)return vals.at(-1)
 if(i===0)return vals[0]
 return mix(vals[i-1],vals[i],(x-f.mesh[i-1])/(f.mesh[i]-f.mesh[i-1]))
}
function mode(c,B,k,t=1,col=k===6?violet:teal){
 trace(c,seq(173,i=>B(i/172,Math.cos(pi*k*i/172))),t,col,3.6,k===6?[]:[10,7])
}
function event(key,lo,hi,X,Y){
 const row=data[key].rows.filter(r=>r[0]>lo&&r[0]<hi).map(r=>[X(r[0]),Y(r[3])])
 return [[X(lo),Y(sample(key,lo).g)],...row,[X(hi),Y(sample(key,hi).g)]]
}


// Surface values stay on the advancing mesh. The speculative first cuts
// withdraw before the actual adjoint selection is traced.
function invitation(c,s){
 const {q,S,E,K}=s,t=K(0,41,1,45,1.95,48,2.96,P,4.06,45)
 const compact=E(1.74,2.23,3.02,3.41),space=E(3.82,4.51,5.65,6.23)
 const f=sample('pilot',t),uniformFrame=sample('uniform',45)
 const B=base(104,1072,430-106*compact-82*space,145-51*compact-31*space)
 if(q<4.75)blendField(c,B,f,uniformFrame,S(4.07,4.75),wine,teal)
 else blendField(c,B,uniformFrame,sample('ref',45),S(5.64,6.18),teal,wine)
 fade(c,1-S(4.04,4.56),()=>beam(c,B,pilot))
 fade(c,E(.02,.21,.73,.93),()=>{
   insert(c,B,seq(12,i=>2*i),S(.03,.83),gold,89)
   eq(c,'24 + 12 = 36',640,536,45,wine)
 })
 fade(c,E(.88,1.08,1.68,1.91),()=>{
   const pick=S(.89,1.85)*24
   for(let i=1;i<24;i++){
     const z=Math.abs(f.u[i-1]-2*f.u[i]+f.u[i+1]),u=at(pick,i-1,i+1)
     const p=B(pilot[i],f.u[i])
     fade(c,u,()=>{ball(c,p,rose+'28',7+z*17);ball(c,p,rose,6);line(c,B(pilot[i]),B(pilot[i],-z*.38),rose,5)})
   }
   word(c,s,'彎折','Bends',654,556,29,wine)
 })
 fade(c,compact,()=>{
   const x=104+1072*(t-40)/16
   const X=u=>104+1072*(u-40)/16,Y=a=>549-a*240
   const powers=[violet,teal]
   for(let j=0;j<2;j++){
     const v=z=>j?z.a7*z.a7:z.a6*z.a6,p=seq(114,i=>{const a=40+16*i/113;return [X(a),Y(v(sample('pilot',a)))]})
     path(c,p,powers[j],4,j?[10,6]:[])
     glow(c,[x,Y(v(f))],powers[j],6.8)
     eq(c,j?'a₇²':'a₆²',130,j?483:407,31,powers[j])
   }
   line(c,[104,549],[1176,549],rule)
   guide(c,[x,342],[x,549],gold);eq(c,'t',1200,547,30)
   eq(c,'?',X(P),431,43,gold)
 })
 fade(c,E(3.27,3.47,3.84,4.02),()=>{
   insert(c,B,cuts.dwr,S(3.02,3.94),violet,79)
   eq(c,'24 + 12',496,531,41,violet);eq(c,'DWR',741,531,40,violet)
 })
 fade(c,space,()=>{
   const y=B.y+75
   const U=base(104,1072,y),D=base(104,1072,y+87),r=S(4.09,4.83)
   beam(c,D,data.dwr.mesh,violet)
   const locations=data.dwr.mesh.map((x,i)=>mix(x,uniform[i],r))
   beam(c,U,locations,teal)
   for(let i=0;i<=36;i++)line(c,D(data.dwr.mesh[i]),U(locations[i]),rule,1.4)
   eq(c,'36',64,y,29,teal);eq(c,'36',64,y+87,29,violet)
   fade(c,S(4.86,5.25),()=>{
     rect(c,460,44,360,50,'#F0D8A76F');line(c,[640,44],[640,94],gold,3)
     eq(c,'−1.5',408,69,32,gold);eq(c,'+1.5',873,69,32,gold);eq(c,'t*',640,117,32,gold)
     ruler(c,[460,69],[629,69]);ruler(c,[651,69],[820,69])
   })
 })
}
// Multiplication is evaluated on the interpolated reference profile, and
// the numbers on display are the replayed coefficients, not a pixel sum.
function basis(c,s){
 const {S,E,K,q}=s
 const f=sample('ref',45),tuck=S(7.66,8.68),mid=S(9.44,10.35)
 const B=base(104,1072,mix(430,246,tuck),145-65*tuck)
 const x=K(6.18,0,6.92,1,7.49,.22)
 const bump=E(6.88,7.43,7.59,8.04)
 const vals=f.u.map((v,i)=>v+bump*.148*Math.exp(-(((f.mesh[i]-.21875)/.011)**2)))
 const n=peaks(f,vals),mean=(vals.reduce((a,b)=>a+b)-.5*(vals[0]+vals.at(-1)))/96
 const flip=Math.cos(pi*S(12.12,12.71))
 const h=vals.map(z=>mix(z,(z-mean)*flip,mid))
 const p=values(f,B,h)
 const fold=S(12.63,13.03)
 fade(c,1-fold,()=>{
   line(c,B(0),B(1),rule)
   const adj=1-mid
   const z=add(B(0,mean*adj),0,0)[1]
   const flatten=p.map(([x,y])=>[mix(x,860,fold),mix(y,352,fold)])
   curtain(c,flatten,mix(z,352,fold),wine,.26);path(c,flatten,wine,4.5)
   fade(c,E(9.44,9.82,10.64,11.12),()=>{
     guide(c,[104,z],[1176,z],teal)
     eq(c,'ū',72,z,30,teal)
     for(let j=0;j<=96;j+=6)line(c,p[j],[p[j][0],z],teal+'66',2)
   })
   fade(c,1-S(7.67,8.05),()=>{
     for(const i of n){
       const visible=at(x*96,i-3,i+1)
       const focus=bump&&Math.abs(f.mesh[i]-.21875)<.015
       fade(c,Math.max(visible,S(6.9,6.95)),()=>{
         const v=p[i]
         glow(c,v,focus?teal:gold,7.5)
         guide(c,v,[v[0],B.y],gold+'9c')
         if(focus){ball(c,v,teal,32,2.4);eq(c,'?',v[0],v[1]-62,43,teal)}
       })
     }
     const cursor=B(x,get(f,x,vals))
     fade(c,1-S(6.95,7.24),()=>{guide(c,[cursor[0],83],[cursor[0],B.y],gold);glow(c,cursor,gold,9)})
     word(c,s,'內部峰值','Interior peaks',538,529,28,wine)
     eq(c,q<6.95?n.filter(i=>i<=96*x).length:n.length,776,529,45,gold)
   })
 })
 const show=E(7.95,8.51,10.05,10.63)
 for(const [j,k] of [6,7].entries()){
   const y=j?501:353,col=j?teal:violet
   const W=base(104,1072,y,49)
   fade(c,j?show:E(7.95,8.51,11.27,11.69),()=>{
     line(c,W(0),W(1),rule,2)
     mode(c,W,k,S(8+.36*j,8.73+.36*j))
     eq(c,k,68,y,32,col)
     for(let i=0;i<k;i++)fade(c,E(9+.42*j+.065*i,9.14+.42*j+.065*i,10,10.28),()=>{
       const u=(i+.5)/k
       const side=seq(26,h=>{const z=(i+h/25)/k;return W(z,Math.cos(k*pi*z))})
       path(c,side,col+'27',0);ball(c,W(u),col,4);eq(c,i+1,W(u)[0],y+29,23,col)
     })
   })
 }
 const scan=S(10.14,11.61),collapse=E(10.23,10.49,12.93,13.15)
 fade(c,collapse,()=>{
   const tuck=S(12.85,13.19)
   const W=base(104,1072,mix(510,427,S(11.31,11.81)),62*(1-tuck))
   const product=x=>(get(f,x)-mean)*flip*Math.cos(6*pi*x)
   line(c,W(0),W(1),rule)
   const m=Math.floor(scan*192)
   for(let i=0;i<m;i++){
     const a=i/192,b=(i+1)/192,col=product((a+b)/2)>0?teal:rose
     path(c,[W(a),W(a,product(a)),W(b,product(b)),W(b)],col+'99',0)
   }
   trace(c,seq(193,i=>W(i/192,product(i/192))),scan,ink,2.6)
   fade(c,1-S(11.26,11.57),()=>{
     const g=B(scan,(get(f,scan)-mean)*flip),v=W(scan,product(scan))
     guide(c,g,v,gold);glow(c,g,wine,6.8);glow(c,base(104,1072,353,49)(scan,Math.cos(6*pi*scan)),violet)
   })
   fade(c,E(10.93,11.56,11.79,12.02),()=>eq(c,'a₆ = 2 ∫₀¹ (u − ū) cos(6πξ) dξ',640,569,38,violet))
   fade(c,S(11.98,12.10),()=>{
     fade(c,at(Math.abs(flip),.75,1),()=>eq(c,'a₆ = '+fix(f.a6*Math.sign(flip),3),430,553,35,violet))
     eq(c,'a₆² = '+fix(f.a6**2,3),846,553,35,gold)
   })
 })
}


// The two areas contract onto the actual t=45 power marks. Open the
// recorded trajectory about both marks, then start the search at t=10.
function handoff(c,s){
 const {q,S,E,K}=s
 const tuck=S(13.57,13.98),spread=S(13.86,14.16),returning=S(14.98,15.68),finish=S(15.61,16.10)
 const t=K(13,45,14.09,45,14.29,10,14.97,T,15.36,T,16.10,28)
 const f=sample('ref',t),values=[f.a7**2,f.a6**2]
 const X=a=>119+1034*(a-10)/44
 const axis=439+103*returning,Y=b=>axis-b*(360-156*returning)
 fade(c,1-finish,()=>{
   for(let j=0;j<2;j++){
     const v=values[j],col=j?violet:teal,side=304*Math.sqrt(v)
     const u=S(12.95-.06*j,13.35-.06*j)
     const x=mix(420+440*j,X(45),tuck),y=mix(352,Y(v),tuck)
     const size=side*(1-tuck)
     if(size>.3&&u>0){
       rect(c,x-size/2,y-size*u,size,size*u,col+'40')
       const box=[[x-size/2,y-size*u],[x-size/2,y],[x+size/2,y],[x+size/2,y-size*u],[x-size/2,y-size*u]]
       path(c,box,col,3)
       fade(c,u*S(13.13,13.29)*(1-S(13.46,13.73)),()=>eq(c,(j?'a₆²':'a₇²')+' = '+fix(v,3),x,404,35,col))
     }
     if(spread>.001){
       const p=seq(177,i=>{const a=10+44*i/176,b=sample('ref',a);return [X(a),Y((j?b.a6:b.a7)**2)]})
       const lo=X(45)-spread*(X(45)-X(10)),hi=X(45)+spread*(X(54)-X(45))
       clip(c,lo,100,hi-lo,470,()=>{
         path(c,p,col+'62',2.8,j?[]:[9,6])
         const part=slice(p,(t-10)/44)
         if(q>=14.29)path(c,part,col,4.3,j?[]:[10,6])
       })
       glow(c,[x+(X(t)-X(45)),y],col,7*spread)
       fade(c,E(13.98,14.19,15.37,15.67),()=>eq(c,j?'a₆²':'a₇²',j?616:390,j?Y(.736)-39:Y(.11)-46,34,col))
     }
   }
   fade(c,E(13.03,13.28,13.46,13.66),()=>eq(c,'−',640,261,60,ink))
   fade(c,spread,()=>{
     line(c,[119,axis],[1153,axis],grey)
     for(const a of [10,30,40,50])eq(c,a,X(a),axis+26,25,grey)
     eq(c,'t',1184,axis,32)
     guide(c,[X(t),105+238*returning],[X(t),axis],gold)
     fade(c,S(14.76,15.03),()=>{
       const a=sample('ref',T)
       ball(c,[X(T),Y(a.a6*a.a6)],gold,21,3)
       eq(c,'t* ≈ '+fix(T),X(T)+26,69,34,gold)
     })
   })
   fade(c,E(13.17,13.42,14.84,15.15),()=>{
     const v=Math.abs(f.g)<.0005?'0':fix(f.g,3)
     eq(c,'G = a₇² − a₆² = '+v,640,544,39,f.g>0?teal:wine)
   })
 })
 if(returning>0){
   const B=base(104,mix(1072,400*kinematics(t).L,finish),106+189*returning+94*finish,returning*(100+29*finish))
   fade(c,2*returning,()=>field(c,B,f,wine,.19))
 }
}
function growth(c,s){
 const {S,E,K,q}=s
 const t=K(16.1,28,17.42,36,18.99,53,20.32,53,21,24,22.12,T,22.3,42,23,T)
 const f=sample('ref',t),{L}=kinematics(t)
 const back=S(18.88,19.73),mini=S(20.79,21.42),r=S(21.87,22.61),fold=S(22.7,23.32)
 const B=base(104,mix(400*L,1072,back),mix(389-135*mini,310,fold),(129-58*mini)*(1-fold))
 fade(c,1-S(23.21,23.39),()=>{
   field(c,B,f,wine,.19)
   fade(c,E(16.02,16.76,21.77,22.18),()=>trace(c,values(f,B,f.v),S(16.06,16.9),teal,4,[9,6]))
   fade(c,E(16.17,16.88,20.93,21.24),()=>{
     const y=B(0,f.u[0])[1],z=B(0,f.v[0])[1]
     eq(c,'u',54,y,31,wine)
     eq(c,'v',84,z,31,teal)
   })
   fade(c,E(16.8,17.2,18.07,18.83),()=>{
     for(const i of [0,1]){
       const x=B(i)[0],dir=1-2*i
       line(c,[x,91],[x,396],ink,3)
       for(let j=0;j<13;j++)line(c,[x,104+23*j],[x-11*dir,115+23*j],grey,1.6)
     }
     eq(c,'∂ₓu = ∂ₓv = 0',916,63,32)
   })
   fade(c,E(16.65,17.37,19.09,19.41),()=>{
     ruler(c,[104,454],[B(1)[0],454])
     eq(c,'L('+fix(t,1)+') = '+fix(L,3),B(.5)[0],518,39,gold)
   })
   fade(c,E(17.86,18.19,19.06,19.44),()=>{
     const p=B(.4,get(f,.4))
     line(c,p,B(.4),gold,3);glow(c,p,gold,8);glow(c,B(.4),gold,8)
     eq(c,'ξ = 0.40',p[0],64,33,gold);guide(c,[p[0],92],p,gold)
     eq(c,'x = '+fix(.4*L,3),970,542,35,wine)
   })
   fade(c,E(19.42,19.85,20.64,20.94),()=>{
     eq(c,'0',104,417,26,grey);eq(c,'1',1176,417,26,grey)
     eq(c,'ξ = x / L',287,508,42,wine)
     const u=S(19.94,20.66),h=112/(1+u)
     rect(c,562,570-h,h,h,violet+'52')
     path(c,[[562,570],[562,458],[674,458],[674,570],[562,570]],violet,2.3,[6,6])
     eq(c,'D / L²',797,493,38,violet)
     fade(c,u,()=>{eq(c,'× ¼',955,493,40,violet);eq(c,'− L′ / L',892,554,32,teal)})
   })
   if(mini>0){
     const x=u=>105+1070*(u-20)/34
     fade(c,mini*(1-S(21.83,22.03)),()=>{
       line(c,[105,551],[1175,551],rule)
       guide(c,[x(t),291],[x(t),551],gold)
       eq(c,'t = '+fix(t,2),x(t),579,27,gold)
       fade(c,S(21.12,21.48),()=>{
         const pos=x(45)
         guide(c,[pos,283],[pos,551],rose+'7c')
         eq(c,'45',pos,303,27,rose)
       })
     })
     for(const [j,col] of [violet,teal].entries()){
       const k=6+j,row=357+j*142
       const W=base(104,1072,row,52)
       const pts=seq(201,i=>{
         const z=i/200,a=20+34*z,h=sample('ref',a)
         const y=551-246*(j?h.a7:h.a6)**2
         return move(move([x(a),y],W(z,Math.cos(k*pi*z)),r),[640,310],fold)
       })
       fade(c,mini,()=>{
         fade(c,r*(1-fold),()=>line(c,W(0),W(1),rule))
         path(c,pts,col,3.7,j?[9,7]:[])
         const pos=pts[Math.round((t-20)/34*200)]
         glow(c,pos,col,6)
         fade(c,1-S(21.83,22.04),()=>eq(c,j?'a₇²':'a₆²',j?463:412,j?462:334,31,col))
         fade(c,E(22.28,22.59,22.72,22.94),()=>eq(c,k,71,W.y,31,col))
       })
     }
   }
 })
}
function reference(c,s){
 const {S,E}=s
 const u=S(23.74,24.74),check=S(25.04,25.49),fold=S(25.54,26.03)
 const scale=Math.exp(mix(Math.log(110),Math.log(405000),u))
 const center=640+120*u,cy=310
 const X=t=>center+(t-T)*scale
 const slope=mix(1.6,1.02,u),Y=g=>cy-slope*scale*g/data.ref.slope
 const end=X(R),show=S(23.26,23.86)
 fade(c,E(23.08,23.37,25.87,26.1),()=>{
   line(c,[100,cy],[1183,cy],grey)
   fade(c,1-fold,()=>{eq(c,'t',1211,cy,30);eq(c,'G',99,220,34,wine)})
   clip(c,104,107,1072,411,()=>{
     const lo=T-580/scale,hi=T+580/scale
     const angle=(x,time,m)=>cy-(x-X(time))*slope*m/data.ref.slope*(1-fold)
     const draw=(time,m,col,dash=[])=>line(c,[94,angle(94,time,m)],[1188,angle(1188,time,m)],col,4,dash)
     fade(c,1-S(23.35,23.97),()=>{
       const z=S(23.08,23.58)
       path(c,event('ref',lo,hi,X,Y).map(p=>move([center,cy],p,z)),gold,4)
     })
     fade(c,S(23.35,23.97),()=>draw(T,data.ref.slope,gold))
     fade(c,show,()=>draw(R,data.ref.fineSlope,teal,[10,6]))
     fade(c,check,()=>draw(T,.002,rose,[4,8]))
   })
   glow(c,[center,cy],gold)
   fade(c,show*(1-fold),()=>marker(c,[end,cy],'uniform'))
   fade(c,E(23.26,23.51,23.85,24.31),()=>{
     eq(c,'512     Δt = 0.0025',349,69,32,gold)
     fade(c,show,()=>eq(c,'1,024     Δt = 0.00125',913,69,32,teal))
     eq(c,'t* = '+fix(T,7),840,551,35,gold)
   })
   fade(c,E(24.22,24.68,24.93,25.1),()=>{
     ruler(c,[end,242],[center,242],ink)
     guide(c,[center,242],[center,cy],gold);guide(c,[end,242],[end,cy],teal)
     eq(c,'Δt* ≈ '+fix(T-R,7)+'  <  0.03',640,67,37,wine)
     eq(c,fix(R,7),end-128,554,33,teal)
     eq(c,fix(T,7),center+123,554,33,gold)
   })
   fade(c,check*(1-fold),()=>{
     eq(c,'G′(t*) = '+fix(data.ref.slope,6),595,69,39,gold)
     eq(c,'0.002',1081,378,31,rose)
     eq(c,'0.058425  >  0.002',640,552,37,wine)
   })
 })
}

// Assemble 37 degrees of freedom per scalar, then expose the two different
// sets of twelve refinements. Stored scores are a separate scale per method.
function bars(c,B,key,u,scale=1){
 const a=data.pilot[key],max=Math.max(...a),col=color[key],width=B.width/24
 for(let i=0;i<24;i++){
   const level=at(u*32,i,i+9),h=113*a[i]/max*level*scale
   const p=B((i+.5)/24),keep=cuts[key].includes(i)
   rect(c,p[0]-.38*width,p[1]-h,.76*width,h,keep?col+'AE':col+'38')
   if(level>0)line(c,add(p,-.38*width,-h),add(p,.38*width,-h),keep?col:grey,2)
 }
}
function refinement(c,s){
 const {S,E,K,q}=s
 const t=K(25.7,45,26.83,48,28.62,51,29.65,45,30.84,45,32.71,P,33.87,40)
 const rise=S(25.91,26.36),small=S(30.72,31.44),collapse=S(33.28,33.91)
 const B=base(104,1072,310+95*rise-109*small,137*rise-46*small)
 const pilotIn=S(29.03,29.86)
 const uniformF=sample('uniform',t),pilotF=sample('pilot',t)
 fade(c,S(25.77,26.03)*(1-collapse),()=>{
   if(q<=29.01)field(c,B,uniformF,teal,.24,[],S(25.94,26.94))
   else{
     const x=B(pilotIn)[0]
     clip(c,x,33,1200-x,483,()=>field(c,B,uniformF,teal,.24,[],1))
     clip(c,68,35,x-68,480,()=>field(c,B,pilotF,wine,.28,[],1))
   }
   if(q<29.67){
     fade(c,1-pilotIn,()=>beam(c,B,uniform,teal))
     fade(c,E(26.38,26.8,27.64,28),()=>{
       const i=Math.floor(S(26.34,27.63)*35)
       const a=B(uniform[i],uniformF.u[i]),b=B(uniform[i+1],uniformF.u[i+1])
       line(c,a,b,gold,6);glow(c,a);glow(c,b)
     })
     fade(c,E(26.21,26.65,27.06,27.30),()=>eq(c,'36 + 1 = 37',640,500,43,teal))
     fade(c,E(27.12,27.57,28.71,29.18),()=>{
       for(const [j,v] of [['37',273],['× 2',436],['× 3,000',640],['= 222,000',940]].entries()){
         fade(c,S(27.09+.22*j,27.42+.22*j),()=>eq(c,v[0],v[1],483,40,j===3?wine:ink))
       }
       fade(c,S(27.41,27.82),()=>eq(c,'60 / 0.02',634,542,29,teal))
       fade(c,S(28.07,28.62),()=>word(c,s,'另計準備成本','Plus setup work',962,74,27,wine))
     })
   }
   fade(c,pilotIn,()=>beam(c,B,pilot,wine))
   fade(c,E(29.34,29.78,29.85,30.01),()=>eq(c,'36  →  24',640,510,42,wine))
   fade(c,E(29.83,30.15,30.83,31.18),()=>{
     const i=K(30,2,30.39,7,30.99,16),j=Math.round(i)
     const p=B(pilot[j],pilotF.u[j])
     const a=B(pilot[j-1],pilotF.u[j-1]),b=B(pilot[j+1],pilotF.u[j+1])
     const x=Math.min(1150,Math.max(119,p[0]))
     line(c,a,p,violet,6);line(c,p,b,rose,6);glow(c,p,gold,8)
     guide(c,p,[x,435],gold)
     const m=p[1]-a[1],n=b[1]-p[1],Y=502
     const ratio=75/Math.max(28,Math.abs(m),Math.abs(n))
     line(c,[x-68,Y-m*ratio],[x,Y],violet,4)
     line(c,[x,Y],[x+68,Y+n*ratio],rose,4)
     guide(c,[x,Y],[x+68,Y+m*ratio],violet)
     ruler(c,[x+68,Y+n*ratio],[x+68,Y+m*ratio],gold)
     eq(c,'Δu′',1035,510,41,wine)
   })
 })
 const intro=E(30.88,31.36,31.92,32.25)
 const split=S(33.62,34.31),depart=S(34.68,35.38)
 const rail=(key,Y,a,r,depth=1)=>{
   const b=base(104+108*depart,1072-159*depart,mix(Y,homeRow(key),depart))
   const col=color[key]
   fade(c,a,()=>{
     const leaves=1-S(34.65,35.04)
     fade(c,leaves,()=>{
       bars(c,b,key,r,depth*leaves)
       beam(c,b,pilot)
       insert(c,b,cuts[key],key==='dwr'?S(33.65,34.48):S(31.4,31.99),col,121)
     })
     fade(c,S(34.63,35.08),()=>beam(c,b,data[key].mesh,col,mix(1,.72,depart)))
     fade(c,leaves,()=>word(c,s,...names[key],key==='residual'?814:943,b.y+47,25,col))
   })
 }
 if(q<32.25)rail('residual',505-129*S(31.94,32.36),intro,S(30.88,31.56),1-S(31.91,32.18))
 fade(c,E(32.14,32.46,33.47,33.85),()=>{
   const X=a=>104+(a-40)/16*1072,Y=g=>376-g*170
   line(c,[104,376],[1176,376],rule)
   path(c,event('pilot',40,56,X,Y),grey,3.5)
   guide(c,[X(P),321],[X(P),530],gold);glow(c,[X(P),376],gold)
   const v=sample('pilot',t)
   glow(c,[X(t),Y(v.g)],violet,7)
   fade(c,1-S(33.00,33.34),()=>eq(c,'t* ≈ '+fix(P),961,551,34,gold))
   fade(c,S(32.83,33.24),()=>{
     arrow(c,[X(P),344],[X(t),344],violet,4)
     guide(c,[X(t),344],[X(t),Y(v.g)],violet)
     word(c,s,'伴隨','Adjoint',615,565,26,violet)
   })
 })
 rail('dwr',376-147*split,S(33.57,33.99),S(33.58,34.19))
 rail('residual',478-13*split,S(33.98,34.39),1)
 fade(c,E(34.18,34.47,34.73,34.94),()=>{
   for(const i of cuts.dwr.filter(i=>cuts.residual.includes(i))){
     const x=104+1072*(i+.5)/24
     guide(c,[x,239],[x,453],gold,2.6)
   }
   eq(c,'8 / 12',340,290,35,gold)
 })
}
const Xevent=t=>212+(t-42)*913/12
const Yevent=g=>158-g*299
const timings=key=>data[key].event-T
const homeRow=k=>390+76*order.indexOf(k)
function race(c,s){
 const {S,E,K,q}=s
 const t=K(34.96,42,35.97,T,36.47,T,37.68,cutoff,38.61,data.uniform.event,39.54,data.dwr.event,40.47,data.residual.event,41.63,53.8)
 const out=S(41.43,42.22),show=S(35.1,35.56)
 const X=Xevent,Y=Yevent
 fade(c,show*(1-S(41.41,41.9)),()=>{
   const lo=X(T-tol),hi=X(cutoff)
   rect(c,lo,63,hi-lo,504,'#F2D79F62')
   line(c,[X(42),Y(0)],[X(54),Y(0)],grey,2)
   for(const a of [42,44,46,48,50,52,54]){
     line(c,[X(a),Y(0)-5],[X(a),Y(0)+6],grey)
     if(a===42||a===54)eq(c,a,X(a),Y(0)+27,23,grey)
   }
   eq(c,'t',1171,Y(0),33);eq(c,'G',157,Y(0),35)
   line(c,[X(T),64],[X(T),566],gold,3)
   guide(c,[hi,66],[hi,566],gold)
   eq(c,fix(T,3),X(T),42,27,gold)
   fade(c,S(36.94,37.37),()=>eq(c,'+1.5',hi+16,62,28,gold))
   for(const key of ['ref',...order]){
     const d=data[key],col=color[key],v=sample(key,t)
     path(c,event(key,42,54,X,Y),col+'46',2.9,dash[key])
     path(c,event(key,42,t,X,Y),col,4.4,dash[key])
     marker(c,[X(t),Y(v.g)],key,7)
     if(t>=d.event)marker(c,[X(d.event),Y(0)],key,7)
   }
   fade(c,1-S(41.12,41.55),()=>{
     guide(c,[X(t),91],[X(t),568],ink+'80')
     eq(c,'t = '+fix(t,2),308,65,35,ink)
   })
   fade(c,E(35.84,36.15,36.62,37),()=>{
     for(const key of order){
       const p=[X(T),Y(sample(key,T).g)]
       ball(c,p,color[key]+'42',10+9*S(35.86,36.75),3)
     }
     eq(c,'G < 0',404,329,30,wine)
   })
 })
 const rotate=S(42.02,43),leave=S(43.53,44.19)
 // Method markers stay on the same time scale as the zero crossings.
 for(const [i,key] of order.entries()){
   const col=color[key],delay=timings(key),stop=X(data[key].event)
   const y=homeRow(key)
   const r=mix(mix(y,179+152*i,out),342,leave)
   const x0=mix(mix(X(T),291,out),107,leave),x1=mix(mix(stop,291+delay*92,out),704,leave)
   const head=Math.min(stop,X(t))
   const rank=sup.indexOf(key),v=data[key].field
   const right=mix(mix(x1,1000,rotate),1167,leave),Y2=mix(mix(r,179+152*rank,rotate),342,leave)
   if(key==='uniform'||q>=35.38)fade(c,(key==='uniform'?S(34.95,35.38):1)*(1-out),()=>{
     const B=base(X(42),X(54)-X(42),r,1)
     beam(c,B,data[key].mesh,col,.72)
   })
   fade(c,S(35.15,35.44)*(1-out),()=>marker(c,[head,r],key,7))
   fade(c,E(35.12,35.57,43.43,43.73),()=>word(c,s,...names[key],mix(119,152,out),r,23,col))
   const reached=at(t,data[key].event,data[key].event+.013)
   fade(c,reached*(1-S(44.04,44.2)),()=>{
     fade(c,1-out,()=>guide(c,[stop,Y(0)],[stop,r],col+'80'))
     ruler(c,[x0,r],[x1,r],col)
     marker(c,[x1,r],key,7.7)
     fade(c,1-S(43.47,43.76),()=>eq(c,'+'+fix(delay),mix(1067,x1+42,out)-rotate*42,r-28,29,col))
     fade(c,rotate,()=>{
       line(c,[x1,r],[right,Y2],col,3.5,dash[key]);marker(c,[right,Y2],key,8)
       fade(c,E(42.57,42.96,43.48,43.78),()=>eq(c,fix(100*v,2)+'%',right+90,Y2,35,col))
     })
   })
 }
 fade(c,E(41.79,42.19,43.47,43.79),()=>{
   eq(c,'Δt',486,80,38,wine)
   const x=291+1.5*92
   guide(c,[x,114],[x,527],gold)
   eq(c,'1.5',x,562,29,gold)
   fade(c,rotate,()=>word(c,s,'終態誤差','Final error',1033,79,26,violet))
 })
}


// First vary the height of a tangent, then its slope. Local geometry is
// illustrative. The derivative values come from the archived root test.
function correction(c,s){
 const {S,E,K,q}=s
 const zoom=S(44.04,45.22),dy=86*S(45.31,45.95),gentle=K(46.99,1,47.76,.39,48.19,1)
 const axis=342,origin=704,scale=1.08*gentle
 const down=S(47.76,48.34),out=S(49.64,50.22)
 const a=dy*(1-down)
 const X=t=>origin+(t-T)*mix(77,1150,zoom)
 const Y=g=>axis-g*mix(77,1150,zoom)*1.08/data.ref.slope
 const root=origin-a/scale
 fade(c,S(43.98,44.16)*(1-S(49.95,50.29)),()=>{
   line(c,[107,axis],[1167,axis],grey)
   fade(c,E(44.15,44.35,49.62,49.91),()=>{eq(c,'t',1194,axis,32);eq(c,'G',91,axis,31)})
   clip(c,104,89,1080,420,()=>{
     fade(c,1-zoom,()=>{
       const span=555/mix(77,1150,zoom)
       path(c,event('ref',Math.max(40,T-span),Math.min(54,T+span),X,Y),gold,4.5)
     })
     for(const [col,dist,pat] of [[gold,0,[]],[violet,a,[10,6]]]){
       fade(c,col===gold?zoom:E(45.14,45.53,47.8,48.37),()=>{
         const y=x=>axis-scale*(x-origin)-dist
         line(c,[90,mix(y(90),axis,out)],[1199,mix(y(1199),axis,out)],col,4.2,pat)
       })
     }
     fade(c,down,()=>{
       const u=S(48.03,48.76)
       // Enlarged distance in the epsilon direction, no numerical
       // time axis implied by the two positions of the tangent.
       for(const sign of [-1,1]){
         const p=origin+sign*104*u*(1-out)
         const tilt=180*scale*(1-out)
         line(c,[p-180,axis+tilt],[p+180,axis-tilt],sign<0?teal:rose,3.3,[7,6])
         marker(c,[p,axis],sign<0?'uniform':'residual',7)
       }
     })
   })
   glow(c,[origin,axis],gold)
   fade(c,1-S(44.66,45.22),()=>{
     eq(c,'t* ≈ '+fix(T,4),775,393,32,gold)
     eq(c,'G(t*) = 0',327,122,46,wine)
   })
   fade(c,E(45.26,45.66,47.72,48.12),()=>{
     const x=origin-148
     const y=axis+148*scale
     arrow(c,[x,y],[x,y-a],violet,4)
     eq(c,'δG',x-145,y-a-45,32,violet)
     line(c,[x-118,y-a-38],[x-13,y-a],violet+'95',1.9)
     glow(c,[root,axis],violet)
     guide(c,[origin,axis],[origin,axis-a],gold)
     fade(c,S(45.87,46.32),()=>{
       const head=mix(origin,root,S(45.95,46.65))
       arrow(c,[origin,axis-48],[head,axis-48],wine,3.7)
       guide(c,[head,axis-48],[head,axis],wine)
       eq(c,'δt',(origin+head)/2,axis-112,34,wine)
     })
   })
   fade(c,E(45.94,46.59,47.83,48.32),()=>{
     eq(c,'δt  ≈  −',360,115,44,wine)
     eq(c,'δG',526,81,35,violet)
     line(c,[449,113],[599,113],ink,2.4)
     eq(c,'G′(t*)',526,150,33,gold)
     fade(c,S(47.05,47.78),()=>{
       path(c,[[origin+48,axis-48*scale],[origin+236,axis-48*scale],[origin+236,axis-236*scale]],gold,2.5)
       eq(c,'G′',987,axis-123*scale,36,gold)
     })
   })
   fade(c,E(48.07,48.44,48.84,49.25),()=>{
     eq(c,'(δa₆, δa₇) = ε (0.37, −0.23)',635,63,37,wine)
     eq(c,'ε = ±0.00001',635,556,34,violet)
     eq(c,'−ε',544,298,29,teal);eq(c,'+ε',874,386,29,rose)
   })
   fade(c,E(49.06,49.4,49.60,49.94),()=>{
     const z=data.sensitivity
     word(c,s,'解析','Analytic',293,116,26,teal)
     eq(c,fix(z.analytic_derivative,8),293,172,39,teal)
     word(c,s,'中央差分','Centered difference',998,448,23,rose)
     eq(c,fix(z.finite_difference_derivative,8),1004,508,39,rose)
     eq(c,'8.24 × 10⁻⁹',334,504,41,wine)
   })
 })
}
function effect(c,s){
 const {S,E,K}=s
 const open=S(49.96,50.45),normalize=S(50.8,51.55),returning=S(51.86,52.44)
 fade(c,S(49.99,50.16)*(1-S(52.25,52.51)),()=>{
   const left=mix(mix(704,268,open),107,returning),unit=248
   const x=mix(350,left+unit,normalize)
   for(const [i,key] of order.entries()){
     const d=data[key],y=mix(mix(342,190+132*i,open),257,returning)
     const a=timings(key),b=Math.abs(d.estimate)
     const to=mix(82,unit/a,normalize)
     const factor=S(49.96+i*.06,50.68+i*.08)
     const right=len=>mix(left+factor*to*len,1170,returning)
     const v=y+30*open*(1-returning)
     fade(c,E(50.21,50.48,51.82,52.04),()=>word(c,s,...names[key],135,y+10,23,color[key]))
     line(c,[left,y],[right(a),y],gold,7)
     line(c,[left,v],[right(b),v],color[key],5.8,dash[key])
     marker(c,[right(b),v],key,7)
     fade(c,E(51.19,51.59,51.90,52.11),()=>eq(c,fix(d.effectivity,3),left+to*b+74,y+31,33,color[key]))
   }
   fade(c,E(50.14,50.52,50.76,51.07),()=>{
     word(c,s,'實際誤差','Actual',355,81,26,gold)
     word(c,s,'估計誤差','Estimated',843,81,26,wine)
   })
   fade(c,E(51.09,51.54,51.86,52.12),()=>{
     guide(c,[x,124],[x,538],gold)
     eq(c,'1',x,85,38,gold)
     eq(c,'| η | / | Δt |',880,84,39,violet)
   })
 })
}
// A correction is a signed displacement. Change the scale before showing
// its full extent so a negative formal time cannot look like a new root.
function pilotView(c,s){
 const {q,S,E,K}=s
 const back=S(53.62,54.18),u=S(54.17,54.91),future=S(55.54,56.2)
 const x0=mix(41,-30,back),x1=mix(56,60,back),X=t=>107+1063*(t-x0)/(x1-x0)
 const y=430,corrected=P+data.pilot.estimate,head=X(mix(P,corrected,u))
 const B=base(107,1063,257,84*S(52.22,52.72)*(1-future)),f=sample('pilot',K(52,44,53.34,P))
 fade(c,E(52.31,52.52,55.94,56.32),()=>{
   field(c,B,f,grey,.22,[],1);beam(c,B,pilot,grey)
   fade(c,E(52.31,52.63,53.72,54.06),()=>{
     for(const [j,k] of ['dwr','residual'].entries()){
       const W=base(107,1063,302+j*43)
       beam(c,W,pilot,rule,.7);insert(c,W,cuts[k],S(52.35+j*.21,52.81+j*.19),color[k],29)
       eq(c,'12',65,W.y,26,color[k])
     }
     eq(c,'24',64,258,31,grey)
   })
 })
 fade(c,E(52.49,53.03,55.54,55.97),()=>{
   rect(c,X(T-tol),383,X(T+tol)-X(T-tol),72,'#EDD39678')
   line(c,[107,y],[1170,y],ink,2.5);eq(c,'t',1202,y,31)
   line(c,[X(T),373],[X(T),457],gold,3.5)
   glow(c,[X(P),y],grey);glow(c,[X(T),y],gold)
   eq(c,fix(T),X(T)-17,486,29,gold,'right')
   eq(c,fix(P),X(P)+17,486,29,grey,'left')
   fade(c,E(52.96,53.38,53.64,54.03),()=>{
     ruler(c,[X(T),390],[X(P),390]);eq(c,'+'+fix(P-T),.5*(X(T)+X(P)),550,40,wine)
   })
   fade(c,S(53.94,54.18),()=>{
     const z=X(0)
     rect(c,107,381,z-107,87,'#A12B4B16')
     for(let i=0;i<15;i++){const x=mix(113,z-37,i/14);line(c,[x,462],[x+28,385],rose+'44',1.6)}
     line(c,[z,373],[z,462],ink,2.6);eq(c,'0',z,493,29)
     guide(c,[X(P),352],[X(P),y],grey)
     arrow(c,[X(P),352],[head,352],wine,5,18);glow(c,[head,352],wine)
     fade(c,S(54.17,54.56),()=>eq(c,fix(data.pilot.estimate,2),683,312,41,wine))
     fade(c,S(54.78,55.13),()=>{
       guide(c,[head,352],[head,y],wine)
       eq(c,fix(corrected,2),head+32,491,35,wine)
       word(c,s,'線性近似？','Linear regime?',643,561,26,violet)
     })
   })
 })
}
// The refinement sketch has no performance values.
function plan(c,s){
 const {S,E,K}=s
 const x=107,width=1063
 const depth=265*S(56.01,56.81)*(1-S(57.64,58.16))
 const y=257+79*S(56.05,56.93)+70*S(57.7,58.18)
 const skew=88*depth/265
 const point=(u,v)=>[x+(width-skew)*u+skew*v,y+depth*(v-.35)]
 const fineX=E(56.27,56.87,57.21,57.55)
 const fineT=E(57.38,57.88,58,58.29)
 fade(c,E(55.96,56.26,58.03,58.23),()=>{
   path(c,[point(0,0),point(1,0),point(1,1),point(0,1)],'#E6EEEE',0)
   for(let i=0;i<=24;i++){
     const a=i/24
     line(c,point(a,0),point(a,1),teal,1.8)
     if(i<24)fade(c,fineX,()=>line(c,point(a+1/48,0),point(a+1/48,1),violet,2.3))
   }
   for(let j=0;j<=6;j++){
     const v=j/6
     line(c,point(0,v),point(1,v),rose,2)
     if(j<6)fade(c,fineT,()=>line(c,point(0,v+1/12),point(1,v+1/12),violet,2.3))
   }
   const v=S(56.07,57.87)
   const pos=point(.4,v)
   glow(c,pos,gold,7)
   fade(c,E(56.03,56.4,57.73,58),()=>{
     eq(c,'ξ',1168,205,32,teal);eq(c,'t',129,484,32,rose)
     word(c,s,'分步','Splitting',950,82,26,wine)
     eq(c,'Δξ  →  Δξ / 2',341,83,33,teal)
     eq(c,'Δt  →  Δt / 2',646,83,33,rose)
   })
   fade(c,E(56.97,57.34,57.87,58.09),()=>word(c,s,'建議另計試算與伴隨成本','Include pilot and adjoint work',640,565,27,violet))
 })
}
function result(c,s){
 const {S}=s
 const a=S(58.11,58.71)
 fade(c,S(58.02,58.21),()=>{
   const X=v=>698+94*(v-T),z=S(58.69,59.91)
   const x=X(T+tol)
   fade(c,a,()=>{
   rect(c,X(T-tol),111,2*tol*94,373,'#EDD39678')
   line(c,[698,94],[698,497],gold,3.4);guide(c,[x,111],[x,490],gold)
   eq(c,fix(T),698,61,34,gold);eq(c,'+1.5',x,69,28,gold)
   })
   for(const [i,key] of order.entries()){
     const y=mix(406,160+140*i,a),col=color[key],b=X(data[key].event)
     const B=base(mix(107,93,a),mix(1063,410,a),y)
     fade(c,S(58.39,58.68),()=>word(c,s,...names[key],97,y-45,25,col,'left'))
     beam(c,B,data[key].mesh,col,.91)
     fade(c,S(58.55,58.88),()=>line(c,[503,y],[698,y],col+'57',1.6,[4,6]))
     const t=at(z,.07*i,.78+.1*i)
     const v=mix(698,b,t)
     line(c,[698,y],[v,y],col,4.5,dash[key]);fade(c,a,()=>marker(c,[v,y],key,8))
     fade(c,at(t,.53,1),()=>eq(c,'+'+fix(timings(key)),b,y-35,34,col))
   }
   fade(c,S(58.27,58.79),()=>{
     arrow(c,[558,519],[1146,519],grey,2.1);eq(c,'t',1174,520,31)
     word(c,s,'本次測試','This test',277,546,28,wine)
   })
 })
}


// The cursor reads the same piecewise-linear reconstruction as the lab's
// text readout. A second cursor moves on the root curves, in model time.
function experiment(c,s){
 const {key,x,t,ref,trial,pilot,event:target,gap}=choice(s.params)
 const coarse=s.params.coarse,C=color[key]
 const B=base(73,553,426,131),W=base(73,553,474,1)
 const X=r=>730+(r-42)*39,Y=g=>196-416*g
 const overlays=[['ref',ref],...(coarse?[['pilot',pilot]]:[]),[key,trial]]
 const p=B(x,trial.value)
 const Xc=X(t)
 rect(c,X(T-tol),118,78*tol,338,'#EDD39670')
 line(c,[730,196],[1198,196],grey,2.2)
 guide(c,[X(T),119],[X(T),454],gold)
 guide(c,[X(T+tol),119],[X(T+tol),454],gold)
 eq(c,'G',697,196,34,ink);eq(c,'t',1223,196,27,ink)
 eq(c,'t = '+fix(t),856,64,34,ink)
 eq(c,'G = '+fix(trial.frame.g,3),1096,64,31,C)
 eq(c,'ξ = '+fix(x),174,64,34,ink)
 eq(c,'u = '+fix(trial.value,3),507,64,33,C)
 line(c,B(0),B(1),rule);beam(c,W,trial.frame.mesh,C,.8)
 const l=trial.i,m=trial.frame.mesh
 line(c,W(m[l]),W(m[l+1]),gold,9)
 for(const a of [m[l],m[l+1]])ball(c,W(a),gold,6)
 for(const [k,z] of overlays){
   const col=color[k],ps=values(z.frame,B)
   if(k===key)curtain(c,ps,B.y,C,.18)
   path(c,ps,col,k===key?3.7:2.6,dash[k])
   if(k===key)ps.forEach(v=>marker(c,v,k,3.6))
   path(c,event(k,42,54,X,Y),col,k===key?4:2.8,dash[k])
   marker(c,[X(data[k].event),Y(0)],k,6.4)
 }
 guide(c,[p[0],108],[p[0],472],ink)
 guide(c,[Xc,103],[Xc,455],ink)
 for(const [k,z] of overlays){
   marker(c,B(x,z.value),k,k===key?7.5:5.5)
   marker(c,[Xc,Y(z.frame.g)],k,k===key?7.5:5.5)
 }
 eq(c,'0',73,510,25,grey);eq(c,'1',626,510,25,grey)
 eq(c,'h = '+fix(trial.h,4),349,522,31,C)
 for(const a of [42,54])eq(c,a,X(a),486,26,grey)
 eq(c,fix(T,3),X(T)-21,487,27,gold)
 eq(c,'+1.5',X(T+tol)+21,487,26,gold)
 marker(c,[88,573],key,8);word(c,s,...names[key],110,573,24,C,'left')
 for(const [i,[k,z]] of overlays.entries()){
   const a=310+i*118
   marker(c,[a,573],k,7);eq(c,fix(z.value,3),a+16,573,27,color[k],'left')
 }
 eq(c,'t* = '+fix(target,3),846,563,32,C)
 eq(c,'+'+fix(gap)+' > 1.5',1095,563,32,wine)
}
export function draw(c,options){
 c.save();c.lineCap='round';c.lineJoin='round'
 if(options.params)experiment(c,options)
 else{
   const s=state(options),q=s.q
   if(q<6.18)invitation(c,s)
   if(q>=6.18&&q<13.45)basis(c,s)
   if(q>=12.78&&q<16.1)handoff(c,s)
   if(q>=16.1&&q<23.51)growth(c,s)
   if(q>=22.83&&q<26.34)reference(c,s)
   if(q>=25.65&&q<35.38)refinement(c,s)
   if(q>=34.79&&q<44.23)race(c,s)
   if(q>=43.66&&q<50.37)correction(c,s)
   if(q>=49.79&&q<52.54)effect(c,s)
   if(q>=51.95&&q<56.57)pilotView(c,s)
   if(q>=55.84&&q<58.44)plan(c,s)
   if(q>=57.94)result(c,s)
 }
 c.restore()
}
