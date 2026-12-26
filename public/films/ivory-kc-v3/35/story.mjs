// Four closing lines follow the same instrument, two different observations
// and an isolated intervention in the two-rate Gaussian cascade.
import {opening,unit,mix,step,fade,line,dot,text,ink,pale,wine,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {predictions,defaults} from './body/data-model.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const plate=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math,T=PI*2,sea='#00647A',land=body.landing
const cases=[0,1,2].map(sense=>predictions({rate:0,lag:12,sense}))
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const add=(p,x,y)=>[p[0]+x,p[1]+y]
const to=(p,q,f)=>[mix(p[0],q[0],f),mix(p[1],q[1],f)]
const label=(g,str,x,y,c=ink,size=25,width=361)=>text(g,str,x,y,size,c,'center','bold',width)
function path(g,pts,c,w=2,dash=[],fill=false){
 if(pts.length<2)return
 g.save();g.beginPath();g.moveTo(...pts[0])
 for(let j=1;j<pts.length;j++)g.lineTo(...pts[j])
 if(fill){g.closePath();g.fillStyle=c;g.fill()}
 else{g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.stroke()}
 g.restore()
}
function diamond(g,p,r=6){
 const a=[add(p,0,-r),add(p,r,0),add(p,0,r),add(p,-r,0),add(p,0,-r)]
 path(g,a,paper,1,[],true);path(g,a,sea,2.7)
}
function ring(g,p,u,c=gold){
 if(u<=0||u>=1)return
 fade(g,4*u*(1-u),()=>path(g,seq(57,j=>add(p,(8+24*u)*cos(j*T/56),(8+24*u)*sin(j*T/56))),c,2))
}
function launch(g,f,lang){
 // Extend the outer KC arc, flatten it onto the lake and bring the gold
 // nib to the lamp of the exact sensor used in the opening drawing.
 fade(g,step(f,.548,.654)*(1-step(f,.891,.991)),()=>{
  for(let j=0;j<4;j++){
   const u=step(f,.57+j*.027,.881+j*.023)
   const tilt=mix(1,.32,u),scale=mix(1,1.42-.279*j,u)
   const p=to([640,293],add(land,0,60),u)
   const arc=seq(151,i=>{
    const a=i/150,r=132+5.8*sin(T*5*a)*(1-u),v=PI*(.23*(1-u)+(1.54+.46*u)*a)
    return add(p,r*scale*cos(v),r*scale*tilt*sin(v))
   })
   fade(g,j===0?.75:.63*u,()=>path(g,arc,sea,2.15))
   if(j===0||u>0)dot(g,arc[117],3.7,sea)
  }
 })
 opening(g,f,land,()=>plate(g,0,lang),sea)
}
const titles=[['水質','Lake'],['環境輸入','Input'],['只改動 X','X alone']]
const cX=i=>244+394*i
const panel=(i,fold=1)=>{
 const x0=i===0?mix(166,97,fold):cX(i)-147
 const width=i===0?mix(931,294,fold):294
 const height=mix(292,207,fold),y0=mix(459,379,fold)
 const x=h=>x0+h*width/12,y=v=>y0-height*v
 return {x,y,y0,x0,at:(k,t)=>[x(t),y((k?cases[i].B:cases[i].A)(t))]}
}
function mark(g,p,k){
 if(k)diamond(g,p,7)
 else{dot(g,p,9,paper);dot(g,p,7,wine)}
}
function preview(g,u,lang){
 const lag=mix(4,12,step(u,.1,.55)),v=predictions({...defaults,lag})
 body.compare(g,{lang},{...defaults,lag},1,step(u,.264,.573))
 body.buoy(g,[166+931*v.t/12,459-292*v.a-55],.73)
}
function curves(g,L,i,m,show,read,hold){
 const {x,y,y0,x0,at}=panel(i,m),center=cX(i)
 // Shared vertical range and time scale. The gold line always marks 3 units.
 const extent=12*show,h=i?step(show,.06,.69):step(m,.11,.42)
 const p=at(0,3),q=at(1,3)
 line(g,[x0,y(1)],[x0,y0],pale+'ac',1.85)
 line(g,[x0,y0],[x(12),y0],pale+'ac',1.85)
 for(const n of [.5,1])line(g,[x0,y(n)],[x(12),y(n)],pale+'5a',1.3,[4,6])
 const pts=[0,1].map(j=>seq(141,k=>at(j,extent*k/140)))
 path(g,[...pts[0],...pts[1].slice().reverse()],sea+'10',1,[],true)
 path(g,pts[0],wine,3.65);path(g,pts[1],sea,2.25,[6,6])
 for(let j=0;j<=12*show;j++)diamond(g,at(1,j),5.25)
 if(show<1)for(const j of [0,1])mark(g,at(j,extent),j)
 fade(g,step(show,.17,.33),()=>{
  line(g,[x(3),y(1)-6],[x(3),y0],gold,2.25,[5,5])
  line(g,p,q,gold,3.25);mark(g,p,0);mark(g,q,1)
  if(!i)body.buoy(g,add(p,0,mix(-55,-37,m)),mix(.73,.52,m))
 })
 fade(g,h,()=>{
  label(g,L(...titles[i]),center,59,ink,25,360)
  if(i===1){
   text(g,'ρ',center-25,110,27,gold)
   text(g,'Z',center-10,118,20,gold)
   text(g,'(τ)',center+16,110,27,gold)
  }else text(g,i?'ΔX(t) / δ':'ρₓ(τ)',center,110,27,gold)
  text(g,'3',x(3),y0+24,24,gold)
  text(g,i===2?'t':'τ',x(12)+20,y0,24,pale)
  if(!i){text(g,'1',x0-24,y(1),23,pale);text(g,'0',x0-24,y0,23,pale)}
 })
 const sample=cases[i]
 for(const j of [0,1]){
  const point=at(j,3),c=j?sea:wine
  const value=j?sample.b:sample.a
  const z=step(read,.02+.23*j,.65+.27*j),d=[center-84,450+53*j]
  if(z>0&&z<1){
   const fn=h=>add(to(point,d,h),-(j?43:24)*sin(PI*h),0)
   path(g,seq(15,k=>fn(Math.max(0,z-.009*(14-k)))),c+'77',2)
   mark(g,fn(z),j)
  }
  fade(g,step(z,.665,1),()=>{
   mark(g,d,j)
   const val=i===2?(100*value).toFixed(1)+'%':value.toFixed(5)
   text(g,(j?'B   ':'A   ')+val,center+20,d[1],29,c)
   if(hold>0&&hold<1)ring(g,d,hold,c)
  })
 }
}
function upstream(g,L,t,u,v,w){
 const opening=step(u,.696,.941),lift=step(w,.031,.285)
 if(opening===0||lift===1)return
 const center=[1032,337],source=[900,197]
 const water=h=>add(center,158*cos(T*h),62*sin(T*h))
 const feed=h=>to(source,[1032,283],h)
 fade(g,opening*(1-lift),()=>{
  for(let j=0;j<5;j++){
   const s=(j/5+t*.21)%1
   const f=seq(91,k=>to(center,water(k/90),s))
   fade(g,4*s*(1-s),()=>path(g,f,sea+'AA',1.9))
  }
  const q=[1032,283-71*lift]
  body.buoy(g,q,.94)
  line(g,source,feed(1),sea+'68',1.9,[4,5])
  for(let j=0;j<6;j++){
   const h=(t*.41+j/6)%1
   dot(g,feed(h),4.4,sea)
  }
  diamond(g,source,8)
  ring(g,source,step(v,0,.4),sea)
  label(g,'Z',source[0],157,sea,28,54)
  text(g,'X',1086,286,29,wine)
  label(g,L('量度位置','Sensor location'),1032,473,pale,23,343)
 })
 const f=step(v,.015,.3)
 if(f>0&&f<1){
  const travel=h=>add(to(source,[638,110],h),0,-47*sin(PI*h))
  path(g,seq(19,j=>travel(Math.max(0,f-.014*(18-j)))),sea+'71',2.1)
  diamond(g,travel(f),8)
 }
}
function answer(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B)),w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 const L=(a,b)=>lang==='zh'?a:lang==='en'?b:a+'   '+b
 const m=step(u,.57,.91),release=step(u,.556,.621)
 if(u<.01)return plate(g,original.duration-.00001,lang)
 if(release<1)fade(g,1-release,()=>preview(g,u,lang))
 if(!release)return
 fade(g,release,()=>curves(g,L,0,m,1,step(u,.741,.999),step(t,F,F+1.24)))
 upstream(g,L,t,u,v,w)
 for(let i=1;i<3;i++){
  const f=i===1?v:w
  if(!f)continue
  const draw=step(f,.067,i===1?.68:.49)
  const opacity=i===1?step(f,.018,.19):step(f,.186,.314)
  fade(g,opacity,()=>curves(g,L,i,1,draw,step(f,i===1?.44:.355,i===1?.91:.843),step(t,F+i*.85,F+i*.85+1.24)))
  // The outline links the same physical lag across different observations.
  const p=[cX(i-1)+175,284],q=[cX(i)-164,284]
  const shift=step(f,.012,.31)
  fade(g,4*shift*(1-shift),()=>{
   line(g,p,q,gold,2.2,[4,5]);dot(g,to(p,q,shift),5,gold)
  })
 }
 fade(g,step(w,.054,.253)*(1-step(z,.045,.221)),()=>{
  label(g,L('同一輸入，配對相減','Same forcing within each pair'),639,562,gold,24,999)
 })
 fade(g,step(z,.17,.46),()=>{
  const h=step(z,.16,.879)
  label(g,L('假想湖泊','Model lake'),637,559,pale,24,409)
  text(g,'A    k = 0.1',cX(0),559,27,wine)
  text(g,'B    k = 1',cX(2),559,27,sea)
  line(g,[640,578],[640-148*h,578],gold,2.4);line(g,[640,578],[640+148*h,578],gold,2.4)
 })
}
export function draw(g,s){
 if(s.params)return plate(g,0,s.lang,s.params)
 if(s.t<intro)return launch(g,s.t/intro,s.lang)
 if(s.t<cut)return plate(g,s.t-intro,s.lang)
 answer(g,s.t-cut,s.lang)
}
