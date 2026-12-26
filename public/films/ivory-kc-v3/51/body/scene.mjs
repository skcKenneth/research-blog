// A barycentric point becomes the same policy in outcome space.
// Position in the interpolated moves is explanatory, never a simulated row.
import {clamp,offsets,points,frontier,variability,sizeChecks,steps,path,defaults,normalize,eligible,inspect,rates,cutoffs,example,after} from './data.mjs'
export const nativePalette=true
const ink='#231F23',wine='#7A1E3A',blue='#494A90',gold='#875607',gray='#5E5256',rule='#D7C8B8',paper='#FBF6E9',rose='#A12B4B'
const {floor,ceil,abs,PI,sin,cos,min,max}=Math
const mix=(a,b,p)=>a+(b-a)*p
function smooth(t,a,b){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
function ramp(t,...knots){
 for(let j=2;j<knots.length;j+=2)if(t<knots[j])return mix(knots[j-1],knots[j+1],smooth(t,knots[j-2],knots[j]))
 return knots.at(-1)
}
const range=n=>Array.from({length:n},(_,i)=>i)
const pair=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)]
const circle=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)]
const clipped=(g,x,y,w,h,f)=>{g.c.save();g.c.beginPath();g.c.rect(x,y,w,h);g.c.clip();f();g.c.restore()}
const rect=(g,x,y,w,h,col)=>{g.c.fillStyle=col;g.c.fillRect(x,y,w,h)}
function pen(c,lang){
  function alpha(a,f){
    if(a<.002)return
    const last=c.globalAlpha;c.globalAlpha=last*clamp(a);f();c.globalAlpha=last
  }
  function curve(pts,col=ink,w=2,dash=[],fill=false){
    if(!pts.length)return
    c.beginPath()
    for(const [i,p] of pts.entries())i===0?c.moveTo(...p):c.lineTo(...p)
    if(fill){c.closePath();c.fillStyle=col;c.fill();return}
    c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.stroke();if(dash.length)c.setLineDash([])
  }
  function segment(p,q,col,w,dash){curve([p,q],col,w,dash)}
  function ring(p,r,col,w=0,f=1){
    if(!(r>.02)||f<=0)return
    c.beginPath();if(f>=1)c.arc(...p,r,0,Math.PI*2);else c.arc(...p,r,-Math.PI/2,2*Math.PI*(f-.25))
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    else{c.fillStyle=col;c.fill()}
  }
  function txt(str,x,y,size=26,col=ink,width=540,align='center',serif=false){
    const visibility=c.globalAlpha
    if(visibility<.50)return
    c.globalAlpha=smooth(visibility,.50,.96)
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
    c.font=(serif?'italic ':'600 ')+size+'px '+(serif?'Georgia, ':'')+'"Microsoft JhengHei", Arial, sans-serif'
    c.fillText(String(str),x,y,width);c.globalAlpha=visibility
  }
  function words(z,e,x,y,size=25,col=ink,w=410,align='center'){
    if(lang==='both'){
      txt(z,x,y-size*.67,size,col,w,align)
      txt(e,x,y+size*.62,size,col,w,align)
    }else txt(lang==='zh'?z:e,x,y,size,col,w,align)
  }
  function arrow(p,q,col=ink,w=3,s=10){
    segment(p,q,col,w)
    const a=Math.atan2(q[1]-p[1],q[0]-p[0])
    curve([circle(...q,s,a+2.55),q,circle(...q,s,a-2.55)],col,w)
  }
  function brace(p,q,col=gold,w=3){
    segment(p,q,col,w)
    const a=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2
    for(const v of [p,q])segment(circle(...v,8,a),circle(...v,-8,a),col,w)
  }
  function halo(p,r,col){
    const grad=c.createRadialGradient(...p,1,...p,r)
    grad.addColorStop(0,col+'62');grad.addColorStop(.53,col+'26');grad.addColorStop(1,col+'00')
    ring(p,r,grad)
  }
  function cross(p,r,col){for(const i of [-1,1])segment([p[0]-r,p[1]+r*i],[p[0]+r,p[1]-r*i],col,3)}
  c.lineJoin='round';c.lineCap='round'
  return {c,lang,alpha,curve,segment,ring,txt,words,arrow,brace,halo,cross}
}
function slice(pts,p){
  p=clamp(p,0,pts.length-1)
  const a=pts.slice(0,Math.floor(p)+1)
  if(p%1)a.push(pair(a.at(-1),pts[Math.ceil(p)],p%1))
  return a
}
const win=(t,l,r,w=.38)=>smooth(t,l,l+w)*(1-smooth(t,r-w,r))

const tau=2*PI,pale=gray
const line=(a,b,n,f)=>range(n).map(i=>f(mix(a,b,i/(n-1)),i))
const value=(arr,n)=>{
 const i=floor(n),u=n-i
 return mix(arr[i],arr[min(arr.length-1,i+1)],u)
}

const pin=(g,p,col=wine,r=7)=>{g.halo(p,3.22*r,col);g.ring(p,r+2,paper);g.ring(p,r,col)}


const colors=[wine,blue,gold]
const frac=(x,d=2)=>x.toFixed(d)
const pct=(x,d=0)=>(100*x).toFixed(d)+'%'
const tone=(g,t,a,b,f,d=.34)=>g.alpha(win(t,a,b,d),f)
const plus=(g,x,y,col,r=8)=>{g.segment([x-r,y],[x+r,y],col,3);g.segment([x,y-r],[x,y+r],col,3)}
const wave=(p,q,h,u)=>{const z=pair(p,q,u);z[1]+=h*4*u*(1-u);return z}
const spread=(g,p,q,h,col,t,r=5)=>{
 const pt=u=>wave(p,q,h,u)
 g.curve(line(0,t,41,pt),col+'A5',2.2,[7,6])
 if(t>0&&t<1)pin(g,pt(t),col,r)
}
const poly=(g,ps,col)=>g.curve(ps,col,0,[],true)

const size=508,height=Math.sqrt(3)/2
function vertices(x=640,y=503,w=size){return [[x-w/2,y],[x+w/2,y],[x,y-w*height]]}
export const main=vertices()
const names=[['新穎','Novelty'],['嚴謹','Rigor'],['重複','Replication']]
export const balance=(w,V=main)=>[0,1].map(i=>w.reduce((s,n,j)=>s+n*V[j][i],0)/6)
export const landing=balance([2,2,2])
const circlePin=(g,p,c,r=7)=>{g.ring(p,r+2,paper);g.ring(p,r,c,2.8)}
function mark(g,p,c,r=9){
 const [x,y]=p
 g.halo(p,r*3.45,c);g.ring(p,r+3,paper);g.ring(p,r,c,3.4);g.ring(p,r*.47,c)
}
function ticket(g,p,col,r=15){
 g.ring(p,r,paper);g.ring(p,r,col,2.7);g.ring(p,r*.66,col+'41')
 g.segment([p[0]-r*.25,p[1]],[p[0]+r*.25,p[1]],col,2.2)
}
function triangle(g,V,w,shade=1,outline=1){
 const p=balance(w,V)
 if(shade>0)for(let j=0;j<3;j++){
   const [a,b]=[V[(j+1)%3],V[(j+2)%3]]
   g.alpha(.135*shade,()=>poly(g,[a,p,b],colors[j]))
   g.alpha(shade,()=>g.segment(p,V[j],colors[j],2.3))
 }
 g.alpha(outline,()=>{
   g.curve([...V,V[0]],ink,2.8)
   V.forEach((q,j)=>g.ring(q,6.3,colors[j]))
 })
 return p
}
function lattice(g,V,u=1){
 for(const j of [0,1,2])for(let i=1;i<6;i++){
   const p=pair(V[j],V[(j+1)%3],i/6),b=pair(V[j],V[(j+2)%3],i/6)
   g.segment(p,pair(p,b,u),gray+'55',1.45)
 }
}
function labels(g,V=main){
 const [L,R,P]=V
 g.words(...names[0],L[0]-118,L[1],27,wine,187)
 g.words(...names[1],R[0]+118,R[1],27,blue,187)
 g.words(...names[2],P[0]+159,P[1]+10,26,gold,236)
}
const home=(j,k)=>[main[j][0]+(k-.5)*46,main[j][1]+(j===2?91:52)]
const meter=(t,a,b)=>smooth(t,a,b)
function budget(g,t){
 const enter=smooth(t,0,3.97)
 const slide=smooth(t,3.94,4.96)
 const latticeTime=smooth(t,5.52,7.12)
 // Complete the seven rows before cue 9 names the total.
 const build=smooth(t,6.78,7.96)
 const w=[2-slide,2+slide,2]
 const p=balance(w)
 const V=main
 triangle(g,V,w,.53+.47*enter,.66+.34*enter)
 g.alpha(min(1,enter*2.5),()=>labels(g))
 for(let i=0;i<6;i++){
   const j=floor(i/2),k=i%2
   const move=smooth(t,.71+.355*i,1.72+.395*i)
   const h=home(j,k)
   const start=circle(...landing,64,.35+i*tau/6-.8*smooth(t,0,.92))
   const q=wave(start,h,j===2?-31:42,move)
   const dest=home(1,2)
   const z=i===1?wave(q,dest,-112,slide):q
   g.alpha(1-build,()=>ticket(g,z,i===1&&slide>.5?blue:colors[j]))
 }
 if(slide>0)g.alpha(win(t,3.9,6.2,.36),()=>{
   g.segment(landing,[p[0],p[1]],gold,4)
   circlePin(g,landing,gold,6)
   g.brace([landing[0],391],[p[0],391],gold)
   // Let the moving share clear the fraction before the label appears.
   g.alpha(smooth(t,4.44,4.75),()=>g.txt('1 / 6',.5*(landing[0]+p[0]),425,25,gold,112))
   g.alpha(smooth(t,4.88,5.58),()=>{
    g.arrow([386,458],[386+size/6,458],gold,3.6,12)
    for(let i=1;i<6;i++)g.segment([386+i*size/6,496],[386+i*size/6,510],ink,2)
   })
 })
 tone(g,t,-1,2.79,()=>g.txt('6',282,198,78,wine,138))
 tone(g,t,1.01,3.29,()=>g.words('份獎勵','credit shares',282,289,29,wine,330))
 tone(g,t,5.86,7.28,()=>{
  g.txt('1 + 3 + 2',1044,207,33,ink,302)
  g.segment([956,236],[1132,236],ink,2)
  g.txt('6',1044,266,30,ink,110)
  g.txt('= 1',1174,236,31,ink,97)
 })
 lattice(g,V,latticeTime)
 const next=points.slice().sort((p,q)=>p.w[2]-q.w[2]||q.w[0]-p.w[0])
 const field=smooth(t,8.68,9.62)
 for(let i=0;i<28;i++){
   const a=clamp(28*build-i)
   const pt=balance(next[i].w)
   const end=fieldPoint(i)
   const q=pair(pt,end,field)
   g.alpha(a,()=>g.ring(q,5.5,blue))
 }
 tone(g,t,6.95,8.94,()=>{
   let total=floor(28*build)
   g.txt(total,307,247,59,blue,149)
   g.words('種分配','policies',307,327,24,blue,198)
   g.alpha(1-smooth(t,7.93,8.23),()=>g.txt('7 + 6 + ··· + 1',1034,228,29,ink,312))
   g.alpha(smooth(t,7.97,8.35),()=>{
    g.words('影響力加分','Impact bonus',1043,183,24,wine,299)
    g.txt('+ 0.12 × (0.45 + 0.55 n)',1043,258,23,wine,359)
   })
 })
 mark(g,p,gold,10)
}
function fieldPoint(i){return [210+94*(i%10),101+51*floor(i/10)]}
const prongs=[-PI/2,PI/6,5*PI/6]
function glyph(g,p,v,r){
 const rad=prongs.map((a,j)=>circle(...p,v[j]*r,a))
 for(const [j,a] of prongs.entries()){
   g.segment(p,circle(...p,r,a),gray+'55',1.8)
   g.segment(p,rad[j],colors[j],max(2,r*.036))
   g.ring(rad[j],min(7,r*.14),colors[j])
 }
 g.curve([...rad,rad[0]],gray+'90',1.6)
 g.ring(p,min(5,r*.24),ink)
}
const traits=i=>[.22+.66*(sin(i*1.53)**2),.16+.64*(cos(i*7.73)**2),.13+.54*(sin(i*4.86)**2)]
function population(g,t){
 const focus=smooth(t,9.63,10.41)
 for(let i=0;i<90;i++){
   if(i===44)continue
   const a=smooth(t,8.95+.44*(i%10)/9,9.39+.4*(i%10)/9)
   const p=fieldPoint(i)
   const q=pair(balance(points[i%28].w),p,a)
   g.alpha(1-focus,()=>glyph(g,q,traits(i),16.5))
 }
 tone(g,t,9.06,9.91,()=>g.words('90 所實驗室','90 labs',633,51,22,ink,330))
 const p=pair(fieldPoint(44),[596,330],focus)
 const grow=smooth(t,10.07,10.96),s=smooth(t,10.95,11.93),r=smooth(t,11.9,12.93)
 const v=[.32+.29*grow+.3*s,.29+.24*grow+.39*r,.23+.35*grow]
 const z=rates(v[0],v[1],1/3)
 glyph(g,p,v,16+190*focus)
 g.alpha(focus,()=>{
   g.words('新穎偏好','Novelty',477,75,24,wine,220)
   g.words('嚴謹度','Rigor',790,512,24,blue,201)
   g.words('重做意願','Repeat trait',389,502,24,gold,244)
   g.txt(frac(v[0]),684,103,29,wine,123)
   g.txt(frac(v[1]),821,452,29,blue,121)
   g.txt(frac(v[2]),384,437,29,gold,117)
 })
 tone(g,t,10.84,13.25,()=>{
   g.words('假設為真','Prior truth',1067,132,25,wine,252)
   g.txt(pct(z.prior,1),1067,202,34,wine,201)
   g.curve(line(0,1,40,n=>[122+174*n,431-261*rates(n,.3,.3).prior]),wine,3.3)
   pin(g,[122+174*v[0],431-261*z.prior],wine)
   g.txt('0.80 − 0.62 n',229,186,27,ink,344)
 })
 tone(g,t,11.84,13.18,()=>{
  g.txt((g.lang==='zh'?'功效':g.lang==='both'?'功效   Power':'Power')+'   '+pct(z.power),1073,289,23,blue,302)
  g.txt('α   '+pct(z.alpha,1),1073,341,24,blue,259)
  g.words('完成機率','Completion',1073,429,24,gray,273)
  g.txt(pct(z.done),1073,490,28,gray,164)
  g.txt('R = 1/3',1073,551,22,gray,194)
 })
}
function blossom(g,p,r,col,yes=true){
 g.ring(p,r,paper);g.ring(p,r,col,2.6)
 const [x,y]=p
 if(yes)g.curve([[x-r*.49,y],[x-.1*r,y+.39*r],[x+r*.51,y-.38*r]],col,2.8)
 else g.cross(p,.39*r,col)
}
const turn=i=>151+51*i, level=x=>393-178*x
function record(g,t){
 const enter=smooth(t,12.86,13.74),add=smooth(t,14.71,15.91)
 const rise=smooth(t,13.66,14.64),show=smooth(t,15.88,16.72)
 const review=smooth(t,16.93,17.84)
 const drop=smooth(t,17.99,18.96),support=smooth(t,18.86,19.76)
 const all=smooth(t,20.93,21.91)
 const pop=smooth(t,21.91,22.85)
 const p=[turn(11),level(example.start-example.drop*drop)]
 tone(g,t,12.83,14.99,()=>{
   g.words('原創','Original',307,83,26,blue,267)
   g.words('重複','Repeat',962,83,26,gold,273)
   const a=[632,343]
   const b=pair([309,172],[turn(0),level(1)],rise)
   const c=[968,163]
   spread(g,a,c,-75,gold,enter)
   spread(g,a,b,-73,blue,enter)
   g.ring(c,27,gold,3.5)
   g.alpha(1-rise,()=>{g.ring(b,24,blue,3.2);glyph(g,a,[.91,.92,.58],66)})
 })
 tone(g,t,14.49,22.32,()=>{
   for(let i=0;i<20;i++){
    const x=turn(i)
    const portion=clamp(20*add-i)
    g.ring([x,422],8,i===12&&t>=17?gold:gray+'7B',2)
    g.alpha(portion,()=>g.segment([x,416],[x,i<12?(i===11?p[1]:level(1)):394],gray+'56',1.6,[4,4]))
   }
   g.brace([turn(0),452],[turn(19),452],gold)
   g.words('20 次機會','20 turns',634,531,26,ink,358)
 })
 for(let i=0;i<12;i++){
   const open=i===0?rise:clamp(add*12-i)
   const x=turn(i)
   const q=[x,i===11?p[1]:level(1)]
   const z=pair([x,422],q,open)
   const truth=i<9
   const col=truth?blue:wine
   g.alpha(open*(1-smooth(t,21.87,22.37)),()=>{
     g.ring(z,16.3,ink,2.5)
     g.alpha(show,()=>blossom(g,z,16.3,col,truth))
   })
 }
 tone(g,t,15.37,17.21,()=>{
   g.brace([turn(0),156],[turn(11),156],ink)
   g.words('12 項原創聲稱','12 published originals',431,90,25,ink,511)
   g.alpha(show,()=>g.txt('9 / 12',933,210,48,blue,244))
 })
 tone(g,t,16.75,21.12,()=>{
   g.segment([107,level(.5)],[1142,level(.5)],gold,2.3,[8,6])
   g.txt('0.50',75,level(.5),22,gold,68)
   g.txt('1.00',75,level(1),22,gray,68)
   g.words('支持分數','Support score',211,76,25,gray,289)
   g.alpha(review,()=>g.ring(p,25,gold,3))
   const probe=wave([turn(12),422],p,54,review)
   if(review<1)pin(g,probe,gold)
   tone(g,t,17.68,19.91,()=>g.txt('1.00 − 0.82 = 0.18',966,202,30,wine,411))
   g.alpha(support,()=>g.brace([turn(0),163],[turn(10),163],blue))
 })
 tone(g,t,19.85,22.09,()=>{
   const d=all>.5
   g.words(...(d?['發現率','Discovery rate']:['可靠性','Reliability']),953,82,27,ink,298)
   g.txt(d?'9 / 20 = 0.45':'9 / 11 ≈ 0.82',959,191,35,blue,425)
 })
 if(pop>0)g.alpha(pop,()=>{
  for(let i=0;i<450;i++)g.ring([274+25*(i%30),119+24*floor(i/30)],4.4,i===449?wine:blue+'AF')
  g.words('最近 450 項原創聲稱','Last 450 published originals',638,537,24,blue,790)
 })
}
// The complete triangle unfolds into 28 measured outcomes, then the
// horizontal scale opens up around 0.99 without changing either quantity.
const H=y=>490-815*y
const colOf=i=>i===27?wine:i===15?blue:frontier.some(q=>q.i===i)?gold:gray
const pos=(p,z=0)=>[mix(208+(p.rel-.4)*1330,182+((p.rel-.989)/.007)*839,z),H(p.disc)]
const grade=(g,p,k,yy=548)=>{
 g.txt('R ≈ '+frac(p.rel,3),335,yy,26,colOf(p.i),301)
 g.txt('D ≈ '+frac(p.disc,3),928,yy,26,colOf(p.i),304)
}
function base(g,t){
 const open=smooth(t,22.86,23.87),copy=smooth(t,23.89,24.91),z=smooth(t,24.8,25.7)
 const w=[2+4*open,2-2*open,2-2*open]
 const p=pair(pair(balance(w),[347,293],copy),[338,271],z)
 g.alpha(1-copy,()=>{
  triangle(g,main,w)
  lattice(g,main)
  labels(g)
 })
 for(let i=0;i<90;i++){
   const q=circle(...p,95+26*floor(i/30),i*tau/30+.14*floor(i/30))
   g.alpha(copy*(1-z),()=>{
     const a=traits(i)
     const r=smooth(t,23.8+(i%9)*.069,24.48+(i%9)*.069)
     const pos=pair([145+54*(i%10),103+42*floor(i/10)],q,r)
     glyph(g,pos,a,9)
   })
 }
 g.alpha(1-z,()=>mark(g,p,wine,11))
 tone(g,t,23.95,25.14,()=>{
  g.words('每六代仿效','Copy every 6 generations',926,195,25,wine,492)
  for(let i=0;i<6;i++){
    const a=smooth(t,24+i*.121,24.24+i*.121)
    const q=[786+i*55,316]
    g.ring(q,14,rule,2);g.ring(q,11*a,gold)
  }
  g.txt('90 / 6 = 15',922,415,33,ink,304)
 })
 const k=smooth(t,25.18,25.95)
 g.alpha(z,()=>{
  const p=[338,271]
  g.ring(p,150,rule,2)
  g.ring(p,150,wine,13,.916*k)
  g.ring(p,110,rule,2)
  g.ring(p,110,blue,13,.271*k)
  g.txt('N',338,271,47,wine,107)
  g.words('平均新穎偏好','Mean novelty',772,174,26,wine,337)
  g.words('平均嚴謹度','Mean rigor',772,356,26,blue,331)
  g.txt('0.916',1056,174,37,wine,195)
  g.txt('0.271',1056,356,37,blue,195)
  g.words('14 次模擬','14 runs',338,508,24,gray,339)
 })
}
function donut(g,p,r,v,col){
 g.ring(p,r,rule,14);g.ring(p,r,col,14,v)
 pin(g,circle(...p,r,tau*(v-.25)),gold,6.7)
}
function partial(g,t){
 const cmp=smooth(t,27.91,28.92),rise=smooth(t,25.8,26.8)
 const p=pair([338,271],[373,264],rise)
 const y=490,x=617
 const rep=smooth(t,29.78,30.83)
 const q=t<30.35?points[27]:points[0]
 const col=rep>.5?gold:wine
 const v=mix(.463,.995,rep)
 donut(g,p,142,v*rise,col)
 g.txt(frac(q.rel,3),...p,43,col,215)
 g.words('可靠性','Reliability',p[0],62,27,col,329)
 g.words(...(q.i===0?names[2]:names[0]),p[0],510,25,col,310)
 const a=smooth(t,26.88,27.84)*(1-cmp+cmp*rep)
 g.alpha(a,()=>{
    const count=mix(17.1,6.5,rep)
    for(let i=0;i<100;i++){
      const h=[x+48*(i%10),y-floor(i/10)*38]
      g.ring(h,10.5,rule,1.8)
      g.ring(h,8.5,blue,0,clamp(count*a-i))
    }
    g.words('每百次的真發現','True originals per 100 turns',851,67,24,blue,510)
    g.txt('≈ '+frac(100*q.disc,1),1141,339,30,blue,165)
 })
 g.alpha(cmp*(1-rep),()=>{
   for(let i=0;i<14;i++){
      const x0=702+29*i,p=pair([x0,130],[900,130],smooth(t,28.67+.023*i,29.53+.014*i))
      g.ring(p,6.8,blue)
   }
   g.words('逐次計算陽性預測值','Per-run positive predictive value',888,69,23,blue,583)
   g.txt(g.lang==='zh'?'π × 功效':'π × power',893,181,31,ink,371)
   g.segment([661,216],[1125,216],blue,2.5)
   g.txt(g.lang==='zh'?'π × 功效 + (1 − π) α':'π × power + (1 − π) α',893,256,30,ink,502)
   g.alpha(smooth(t,28.91,29.67),()=>{g.txt('≈ 0.440',899,378,41,blue,375);g.words('14 次的平均','Mean of 14 runs',899,470,24,blue,314)})
 })
}
function policyStart(g,t){
 const u=smooth(t,30.81,31.92)
 const V=main.map((p,j)=>pair(j===0?[373,264]:j===1?[812,443]:[829,138],p,u))
 triangle(g,V,[0,0,6])
 lattice(g,V,u)
 g.alpha(u,()=>labels(g,V))
 points.forEach(p=>g.ring(balance(p.w,V),5.6,colOf(p.i)))
 mark(g,V[2],gold,11)
 g.words('每百次只有約 6.5 項真發現','About 6.5 discoveries per 100 turns',641,559,24,gold,689)
}
function axes(g,z,t){
 g.segment([208,75],[208,490],ink,2);g.segment([208,490],[1020,490],ink,2)
 const yy=z<.5?[.1,.2,.3,.4,.5]:[.1,.2,.3,.4,.5]
 for(const y of yy){
   g.segment([208,H(y)],[1018,H(y)],rule,1.3,[5,6])
   g.txt(frac(y,1),162,H(y),22,gray,75)
 }
 const ticks=z<.5?[.4,.6,.8,1]:[.990,.991,.992,.993,.994,.995]
 g.alpha(Math.abs(z*2-1),()=>{
   for(const v of ticks){
    const x=pos({rel:v,disc:0},Math.round(z))[0]
    g.segment([x,490],[x,498],ink,2.5)
    g.txt(frac(v,z<.5?1:3),x,518,21,gray,99)
   }
 })
 g.words('發現率 D','Discovery D',225,45,20,ink,304)
 g.words('可靠性 R','Reliability R',628,564,21,ink,324)
}
const selected=t=>t<35.93?27:t<36.94?15:t<38.92?5:t<39.95?4:t<40.95?3:0
function mapField(g,t){
 const release=smooth(t,31.94,33.12)
 const zoom=smooth(t,37.92,38.97)
 const q=points[selected(t)]
 const shade=win(t,33.87,38.18,.62)
 const bottom=pos(points[27])
 const height=H(0)-H(.5)
 const target=pos(q,zoom)
 g.alpha(1-release,()=>{
  triangle(g,main,[0,0,6]);lattice(g,main);labels(g)
 })
 g.alpha(release,()=>axes(g,zoom,t))
 g.alpha(shade,()=>{
   const k=smooth(t,33.92,34.92)
   const x=mix(bottom[0],1018,k),y=mix(bottom[1],75,k)
   rect(g,bottom[0],y,x-bottom[0],bottom[1]-y,blue+'17')
   g.curve([bottom,[x,bottom[1]],[x,y],[bottom[0],y],bottom],blue+'8A',2.5,[7,5])
   const u=smooth(t,34.88,35.92)
   for(const p of points)if(p.rel>.463&&p.disc>.171){
     const a=pos(p)
     g.alpha(u,()=>g.ring(a,8+4*u,blue+'8C',1.7))
   }
 })
 const show=smooth(t,40.81,41.9)
 const trace=frontier.map(p=>pos(p,zoom))
 if(show>0)g.curve(slice(trace,show*3),gold,3,[6,5])
 const frame=x=>x>205&&x<1031
 points.forEach((p,j)=>{
   const a=balance(p.w),b=pos(p,zoom)
   if(!frame(b[0]))return
   const h=(p.w[2]-p.w[0])*9
   const c=colOf(j)
   const at=wave(a,b,h,release)
   if(release>0&&release<1)g.alpha(.38*sin(PI*release),()=>g.curve(line(max(0,release-.24),release,19,v=>wave(a,b,h,v)),c,2.3))
   const hit=frontier.includes(p)
   g.alpha((1-.77*show*(hit?0:1)),()=>{
     g.ring(at,hit?7.9:6.3,paper)
     g.ring(at,hit?6.1:5.2,c)
     if(hit&&show>0)g.ring(at,12.6,gold,2.4,show)
   })
 })
 if(release===0)mark(g,main[2],gold,11)
 g.alpha(release,()=>{
   const r=smooth(t,33.05,33.92)
   g.segment([target[0],490],pair([target[0],490],target,r),gray,2,[4,5])
   g.segment([208,target[1]],pair([208,target[1]],target,r),gray,2,[4,5])
   mark(g,target,colOf(q.i),10)
   const f=smooth(t,floor(t),floor(t)+.8)
   g.ring(target,14+12*f,colOf(q.i)+'9C',2.5,1-f)
   const V=vertices(1130,236,162)
   triangle(g,V,q.w)
   mark(g,balance(q.w,V),colOf(q.i),7.7)
   g.txt(q.w.join('   '),1130,279,22,gray,192)
   g.txt('R ≈ '+frac(q.rel,3),1130,353,24,colOf(q.i),192)
   g.txt('D ≈ '+frac(q.disc,3),1130,399,24,colOf(q.i),192)
   g.words('份數','N   R   P',1130,48,20,ink,174)
   g.alpha(show,()=>g.words('四個前沿點','4 frontier points',1130,485,20,gold,217))
 })
}

const traitX=n=>232+n*667,traitY=r=>486-399*r
const mapTrait=(j,k)=>[traitX(path[0][j][k]),traitY(path[1][j][k])]
function trails(g,t){
 const f=smooth(t,41.9,42.94),open=smooth(t,42.92,43.83)
 const reliability=smooth(t,47.77,48.9)
 const replay=win(t,46.9,48.06,.46)
 const shift=[ramp(t,43.99,0,44.94,1,45.96,15,46.87,15,47.46,3,48.91,15),ramp(t,43.99,0,44.94,1,45.91,2,46.91,15,47.46,3,48.91,15)]
 const p0=mapTrait(0,0)
 g.alpha(f,()=>{
  g.segment([232,87],[232,486],gray,2.7)
  g.segment([232,486],[899,486],gray,2.7)
  for(const k of [0,.5,1]){
   g.txt(String(k),traitX(k),512,23,gray,104)
   g.txt(String(k),183,traitY(k),23,gray,83)
   g.segment([232,traitY(k)],[899,traitY(k)],rule,1.35,[5,7])
  }
  g.words('平均嚴謹度','Mean rigor',262,48,21,ink,366)
  g.words('平均新穎偏好','Mean novelty',564,560,23,ink,422)
 })
 g.alpha(1-open,()=>{
  for(let j=0;j<4;j++)spread(g,pos(frontier[j],1),p0,(-1)**j*43,gold,f)
  glyph(g,pair([642,287],p0,f),[.49,.45,.25],93-26*f)
 })
 tone(g,t,43.64,45.33,()=>{
   g.txt('n ≈ 0.49',409,229,26,gray,217)
   g.txt('r ≈ 0.45',409,280,26,gray,217)
 })
 tone(g,t,46.92,47.99,()=>g.words('回看仿效步驟','Replay the copying steps',644,395,22,gold,384))
 for(const j of [0,1]){
   const col=j?blue:wine
   const key=clamp(shift[j],0,15),k=floor(key)
   const pts=steps.map((_,i)=>mapTrait(j,i))
   const a=slice(pts,key),b=a.at(-1)
   const y=j?164:394
   const caption=j?['各佔三分之一','Equal split']:['只獎新穎','Novelty alone']
   g.alpha(open,()=>{
    g.curve(a,col,4,j?[]:[7,5])
    for(let i=0;i<=k;i++)g.ring(pts[i],4.3,col)
    mark(g,b,col,7.6)
    // Dotted line points from the lab traits to the record from that run.
    if(key>0)g.segment(b,[951,y],col+'94',1.9,[5,6])
    g.words(...caption,1081,y-65,24,col,282)
    g.words('第 '+steps[k]+' 代','Generation '+steps[k],1081,y+4,20,col,234)
    g.alpha(reliability,()=>{
     const v=path[3][j][k]
     g.txt('R ≈ '+frac(v,2),1081,y+76,27,col,223)
    })
   })
 }
}
const resultX=v=>204+823*(v-.2)/.8
function variation(g,t){
 const show=smooth(t,48.91,49.88)
 const zoom=smooth(t,51.85,52.89)
 const X=v=>mix(resultX(v),223+762*(v-.98)/.024,zoom)
 const policies=[27,15,5,4,3,0]
 const shift=smooth(t,51.84,52.32)
 for(const [j,i] of policies.entries()){
  const p=points[i],y=j<2?163+206*j:115+(j-2)*101
  const x=j<2?resultX(p.rel):X(p.rel)
  const c=colOf(i)
  const v=variability[i]
  const open=j<2?smooth(t,49.8+j,50.88+j):smooth(t,51.84+.08*j,52.52+.07*j)
  const a=j<2?1-shift:smooth(zoom,.12,.68)
  if(a<.003||x<75||x>1198)continue
  g.alpha(a,()=>{
    if(j<2){
      for(let k=0;k<14;k++){
       const u=clamp(show*14-k)
       g.ring(pair([342+39*k,y-12],[x,y],u),4.6,c)
      }
    }
    g.segment([195,y],[1032,y],rule,1.5,[2,6])
    if(open>0){
      const e=(j<2?resultX(p.rel+v)-resultX(p.rel):X(p.rel+v)-X(p.rel))*open
      g.brace([x-e,y],[x+e,y],c,3.1)
    }
    mark(g,[x,y],c,8.4)
    g.txt(p.w.join(' · '),112,y,22,c,148)
    if(j<2){
      g.txt(frac(p.rel,3),x,y-57,27,c,196)
      g.alpha(open,()=>g.txt('± '+frac(v,3),x,y+61,27,c,177))
    }else g.txt(frac(p.rel,3),1124,y,26,c,193)
  })
 }
 g.txt('N · R · P',115,54,20,gray,148)
 g.segment([204,484],[1027,484],gray,2.3)
 g.alpha(1-zoom,()=>{
  for(let k of [.2,.4,.6,.8,1])g.txt(frac(k,1),resultX(k),510,21,gray,97)
 })
 g.alpha(zoom,()=>{
   for(let k of [.98,.99,1])g.txt(frac(k,2),X(k),510,21,gray,119)
 })
 g.words('可靠性，平均值與一個標準差','Reliability, mean and one standard deviation',630,562,22,gray,828)
}
const smallX=n=>173+703*(n-45)/135
function scale(g,t){
 const reveal=smooth(t,52.87,54.42),change=smooth(t,54.92,55.94)
 const Y=r=>488-355*(r-.3)/.7
 g.alpha(1-change,()=>{
   for(let k of [.3,.5,.7,.9,1]){
     g.segment([173,Y(k)],[876,Y(k)],rule,1.7,[7,6])
     g.txt(frac(k,1),115,Y(k),22,gray,93)
   }
   g.words('平均可靠性','Mean reliability',295,63,24,ink,372)
   ;[45,90,180].forEach(n=>g.txt(String(n),smallX(n),516,23,ink,123))
   g.words('實驗室數目','Number of labs',555,566,21,ink,389)
   tone(g,t,53.85,55.25,()=>g.words('每組八次','8 runs per setting',859,63,22,gray,352))
 })
 const V=vertices(631,487,452),spot=balance([1.2,2.4,2.4],V)
 sizeChecks.forEach((q,j)=>{
   const pts=q.map((v,i)=>[smallX([45,90,180][i]),Y(v)])
   const c=colors[j]
   g.alpha(1-change,()=>{
    g.curve(slice(pts,reveal*2),c,3.6,j===0?[9,6]:j===2?[2,5]:[])
    for(let i=0;i<=reveal*2;i++){
       const u=pts[i]
       if(j===1)rect(g,u[0]-5.7,u[1]-5.7,11.4,11.4,c)
       else g.ring(u,j===0?7:5.8,c)
    }
    const h=[403,244,115][j]
    g.alpha(smooth(reveal,.7,1),()=>g.segment(pts[2],[955,h],c,1.6,[5,6]))
    g.words(...[['只獎新穎','Novelty alone'],['平均分配','Equal split'],['重視核證','Verification']][j],1096,h,23,c,252)
   })
   if(j===2&&reveal===1)pin(g,pair(pts[2],spot,change),gold)
 })
 g.alpha(change,()=>{
   triangle(g,V,[1.2,2.4,2.4])
   labels(g,V)
   lattice(g,V)
   points.forEach(q=>g.ring(balance(q.w,V),4.5,gray))
   mark(g,spot,gold,8.4)
   g.txt('20%   40%   40%',1024,239,27,gold,355)
   g.words('格點之外','Off the grid',1024,315,24,gold,278)
 })
}
function limits(g,t){
 const turn=smooth(t,55.88,56.97)
 const bend=smooth(t,56.87,57.89)
 const dissolve=smooth(t,57.84,58.73)
 const shuffle=smooth(t,58.89,59.93)
 const hinge=pair([688,310],[391,290],turn)
 g.alpha(1-dissolve,()=>{
   const w=abs(cos(turn*PI))
   if(turn<.5)blossom(g,hinge,53*w,wine,false)
   else g.ring(hinge,53*w,rule)
   if(turn>.54)g.alpha(w,()=>g.txt('?',...hinge,59,ink,83))
   g.words('真值','Truth',394,425,28,gray,238)
   g.alpha(turn,()=>{
    const origin=[655,429]
    g.curve([[655,136],origin,[1101,429]],gray,2.2)
    g.curve(line(0,1,50,n=>[655+446*n,429-303*rates(n,0,0).prior]),wine,4)
    const n=.13+.79*bend
    mark(g,[655+446*n,429-303*rates(n,0,0).prior],wine)
    g.words('假設為真','Prior truth',727,81,22,wine,246)
    g.words('新穎偏好','Novelty',1042,500,25,wine,298)
    g.txt('0.80 − 0.62 n',986,168,26,wine,334)
   })
 })
 g.alpha(dissolve,()=>{
   const V=main
   triangle(g,V,[2,2,2])
   labels(g,V)
   for(let i=0;i<6;i++){
    const j=floor(i/2)
    const a=circle(...landing,74,tau*i/6)
    const b=home(j,i%2)
    const pt=wave(a,b,-53,dissolve)
    ticket(g,pt,colors[j])
   }
   mark(g,landing,gold)
   g.alpha(shuffle,()=>{
     const focus=pair(landing,main[2],shuffle*.55)
     g.ring(landing,47,gray,2.3)
     g.ring(landing,29,gray,2.3)
     g.ring(focus,24,wine,2.8)
     g.txt('?',...focus,26,wine,61)
     g.words('挑容易的題目？','Easy targets?',1021,275,26,wine,355)
   })
 })
}
const labV=vertices(312,455,358)
const labY=d=>461-720*d,labX=r=>694+(r-.40)*790
const outcome=q=>[labX(q.rel),labY(q.disc)]
const shares=w=>w.join(' · ')
export const lab={
 chapter:7,
 title:['同一點，兩種位置','One policy in two places'],
 intro:['把六份獎勵分給新穎、嚴謹和重複研究。調整新穎或重複，餘額給嚴謹。若超出六份，另一項會自動調低。左圖顯示分配，右圖顯示 14 次模擬的平均。改變最低發現要求，金色菱形標出達標者中可靠性最高的一點。','Split six shares among novelty, rigor and replication. Rigor gets the remainder. If the total would exceed six, the other control adjusts. The left dot shows the split. The right dot shows means over 14 runs. Move the discovery floor. A gold diamond marks the most reliable qualifying mean.'],
 controls:[
  {key:'novel',label:['新穎份數','Novelty shares'],min:0,max:6,step:1,value:2},
  {key:'repeat',label:['重複份數','Replication shares'],min:0,max:6,step:1,value:2},
  {key:'minimum',label:['每百次最少真發現','Min. discoveries per 100'],options:cutoffs.map(k=>[k,String(k),String(k)]),value:40}
 ],
 normalize,
 readout(p){
  const {current:q,minimum,keep,best,pass}=inspect(p)
  const txt=shares(q.w),r=frac(q.rel,3),d=frac(100*q.disc,1)
  const ans=best?'最可靠的達標平均值對應 '+shares(best.w)+'。':'沒有達標點。'
  const res=best?'Highest qualifying mean reliability at '+shares(best.w)+'.':'No tested mean qualifies.'
  return ['新穎、嚴謹、重複各佔 '+txt+' 份。可靠性 '+r+'，每百次有 '+d+' 項真發現，'+(pass?'達標':'未達標')+'。共 '+keep.length+' 點達標。'+ans,'Novelty, rigor, replication shares '+txt+'. Reliability '+r+', discoveries per 100 turns '+d+'. '+(pass?'Meets':'Below')+' the floor of '+minimum+'. Qualifying policies '+keep.length+'. '+res]
 }
}
function diamond(g,[x,y],r,c){
 g.curve([[x,y-r],[x-r,y],[x,y+r],[x+r,y],[x,y-r]],c,3.2)
}
function experiment(g,m,weight=1){
 const {current:q,minimum,keep,best}=m,V=labV
 const p=balance(q.w,V),a=outcome(q)
 triangle(g,V,q.w);lattice(g,V)
 V.forEach((v,j)=>{
   const x=j===2?312:j===0?125:492
   const y=j===2?74:532
   g.words(...names[j],x,y,21,colors[j],177)
 })
 for(const x of points)g.ring(balance(x.w,V),4.9,gray)
 g.segment([694,101],[694,461],gray)
 g.segment([694,461],[1170,461],gray)
 g.words('每百次真發現','Discoveries per 100',797,55,22,ink,343)
 g.words('可靠性','Reliability',1007,554,22,ink,315)
 for(const n of [0,20,40]){
   const y=labY(n/100)
   g.segment([694,y],[1169,y],rule,1.5,[4,6])
   g.txt(String(n),656,y,22,gray,63)
 }
 for(const n of [.4,.6,.8,1])g.txt(frac(n,1),labX(n),492,21,gray,88)
 g.alpha(weight,()=>{
   const h=labY(minimum/100)
   rect(g,694,101,475,h-101,gold+'0E')
   g.segment([694,h],[1169,h],gold,2.3,[7,6])
   g.txt(String(minimum),1203,h,22,gold,58)
   g.txt(keep.length+' / 28',1118,59,26,gold,216)
 })
 points.forEach(o=>{
   const p=outcome(o)
   const ok=keep.includes(o)
   g.ring(p,6.8,paper)
   g.ring(p,5.4,ok?gold:gray+'97',ok?0:2.2)
 })
 const route=[p,[570,p[1]],[592,p[1]],[610,a[1]],[626,a[1]]]
 g.curve(route,wine+'8C',1.9,[4,7])
 g.segment([692,a[1]],a,wine+'8C',1.9,[4,7])
 mark(g,p,wine,9.5);mark(g,a,wine,9.5)
 if(best)g.alpha(weight,()=>diamond(g,outcome(best),19,gold))
 g.txt(shares(q.w),312,515,26,ink,157)
 g.txt('R ≈ '+frac(q.rel,3)+'      D ≈ '+frac(q.disc,3),312,574,22,wine,374)
}
function demo(g,t){
 const end=smooth(t,63.91,64.92)
 const pick=t<60.44?15:t<61.93?16:4
 const v=points[pick].w
 const minimum=t<60.96?0:t<63.1?40:46
 const m=inspect({novel:v[0],repeat:v[2],minimum})
 const visible=smooth(t,60.82,61.67)
 g.alpha(1-end,()=>experiment(g,m,visible))
 const toss=(i,j,a,b)=>{
  const z=smooth(t,a,b)
  if(!z||z>=1)return
  for(const fn of [k=>balance(points[k].w,labV),k=>outcome(points[k])]){
   const p=fn(i),q=fn(j)
   g.alpha(win(z,0,1,.15),()=>spread(g,p,q,-40,wine,z))
  }
 }
 toss(15,16,60,60.91)
 toss(16,4,61.73,62.47)
 if(t>=61.09&&t<63.88){
   const k=clamp(t-61.09,0,2.79),h=labY(t<63.1?.4:.46)
   g.ring([mix(694,1169,.5-.5*cos(PI*k)),h],5,gold)
 }
 if(end>0){
   const V=main.map((p,j)=>pair(labV[j],p,end))
   const spot=triangle(g,V,[0,4,2])
   g.alpha(end,()=>labels(g,V))
   lattice(g,V,end)
   for(const q of points){
    const k=pair(outcome(q),balance(q.w,V),end)
    g.ring(k,5.4,colOf(q.i))
   }
   mark(g,spot,gold,10)
 }
}
export function finalAnswer(c,s){demo(pen(c,s.lang),65)}
export function returnToTriangle(c,lang,w,marks=0){
 const g=pen(c,lang),p=triangle(g,main,w)
 labels(g);lattice(g,main)
 for(const q of points)g.ring(balance(q.w),5.4,colOf(q.i))
 g.alpha(marks,()=>{
  for(const q of frontier)diamond(g,balance(q.w),17.2,gold)
 })
 mark(g,p,gold,10)
}

export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params)return experiment(g,inspect(s.params))
 const t=offsets[s.chapter]+s.cue+s.u
 const layer=(f,a,b)=>{if(t>a&&t<b)g.alpha(win(t,a,b,.44),()=>f(g,t))}
 layer(budget,-1,9.21)
 layer(population,8.79,13.21)
 layer(record,12.79,23.21)
 layer(base,22.79,26.21)
 layer(partial,25.79,31.21)
 layer(policyStart,30.79,32.21)
 layer(mapField,31.79,42.21)
 layer(trails,41.79,49.21)
 layer(variation,48.79,53.21)
 layer(scale,52.79,56.21)
 layer(limits,55.79,60.21)
 layer(demo,59.79,66)
 const carry=(a,b,p,q,h,c=gold)=>{
   const v=smooth(t,a,b)
   if(v<=0||v>=1)return
   g.alpha(win(v,0,1,.18),()=>spread(g,p,q,h,c,v,8.2))
 }
 carry(8.57,9.48,balance([1,3,2]),fieldPoint(44),-65)
 carry(12.59,13.36,[596,330],[632,343],-57)
 carry(15.45,16.37,[turn(0),level(1)],[turn(11),level(1)],-32)
 carry(21.59,22.57,[turn(11),level(.18)],[1000,455],-72)
 carry(22.43,23.32,[1000,455],landing,-85)
 carry(25.53,26.45,[338,271],[378,125],-43)
 carry(30.57,31.47,[373,122],[754,121],-13)
 carry(35.55,36.35,pos(points[27]),pos(points[15]),-44)
 carry(36.65,37.46,pos(points[15]),pos(points[5]),-50)
 carry(38.57,39.43,pos(points[5],1),pos(points[4],1),-32)
 carry(39.66,40.41,pos(points[4],1),pos(points[3],1),-45)
 carry(40.57,41.43,pos(points[3],1),pos(points[0],1),-45)
 carry(48.62,49.37,mapTrait(0,15),[resultX(.463),163],-66)
 carry(52.58,53.43,[659,216],[173,291],-66)
 carry(55.64,56.41,[679,311],[391,290],-42)
 carry(57.54,58.48,[391,290],landing,-45)
 carry(59.62,60.47,landing,balance([2,2,2],labV),-23)
}
