import {lo,hi,mid,overflow,failed,tol,n,hits,estimate,z,counts,covers,aggregate,batches,target,path,observation,wilson} from './data.mjs'
export const nativePalette=true
const ink='#231F23',paper='#FBF6E9',wine='#7A1E3A',gold='#875607',leaf='#365E4A',pale='#625055',grid='#CBBFB2',amber='#D79B35'
const {sin,cos,PI,exp,log,sqrt,abs,max,min,round,floor}=Math,TAU=2*PI
const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u
const at=(t,a,b=a+1)=>clamp((t-a)/(b-a))
function S(t,a,b=a+1){const u=at(t,a,b);return u*u*(3-2*u)}
const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const poly=(k,fn)=>Array.from({length:k+1},(_,i)=>fn(i/k,i))
const pc=(x,d=2)=>(100*x).toFixed(d)+'%'
function fade(g,a,fn){if(a<.001)return;g.save();g.globalAlpha*=clamp(a);fn();g.restore()}
function trail(g,P,c,w=2,d=[]){
 if(P.length<2)return
 g.beginPath();g.moveTo(...P[0])
 for(let i=1;i<P.length;i++)g.lineTo(...P[i])
 g.setLineDash(d);g.lineWidth=w;g.strokeStyle=c;g.stroke();if(d.length)g.setLineDash([])
}
const line=(g,a,b,...args)=>trail(g,[a,b],...args)
function dot(g,[x,y],r,c,outline=0){
 if(r<=.05)return
 g.beginPath();g.arc(x,y,r,0,TAU)
 if(outline){g.strokeStyle=c;g.lineWidth=outline;g.stroke()}
 else {g.fillStyle=c;g.fill()}
}
function diamond(g,[x,y],r,c=gold){
 g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.fillStyle=c;g.fill()
}
function bead(g,p,c=wine,r=12){
 for(const k of [2.7,1.8])dot(g,p,r*k,c+'14')
 dot(g,p,r+1.8,paper);dot(g,p,r,c);dot(g,[p[0]-.24*r,p[1]-.29*r],.23*r,paper+'CC')
}
function txt(g,v,x,y,r=27,c=ink,w=1120){
 g.textAlign='center';g.textBaseline='middle'
 g.font='600 '+r+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
 g.fillStyle=c;g.fillText(String(v),x,y,w)
}
function say(g,L,zh,en,x,y,c=ink,r=25,w=520){
 if(L!=='en')txt(g,zh,x,y-(L==='both'?.66*r:0),r,c,w)
 if(L!=='zh')txt(g,en,x,y+(L==='both'?.66*r:0),r,c,w)
}
function span(g,a,b,y,c,r=5){
 line(g,[a,y],[b,y],c,r)
 for(const x of [a,b])line(g,[x,y-12],[x,y+12],c,3)
}
function scale(g,X,y,tick=0){
 line(g,[110,y],[1170,y],ink,2.3)
 const d=X(1)-X(0),step=tick||(d<2200?.1:d<5200?.05:d<13300?.02:d<26000?.01:d<52000?.005:d<106000?.002:.001)
 const begin=max(0,Math.ceil((108-X(0))/d/step-1e-6)),end=min(1/step,Math.floor((1172-X(0))/d/step+1e-6))
 for(let i=begin;i<=end;i++){
  const x=X(i*step)
  line(g,[x,y-8],[x,y+8],pale,2)
  txt(g,pc(i*step,step<.01?1:0),x,y+38,23,pale,85)
  if(i<end)line(g,[X((i+.5)*step),y-4],[X((i+.5)*step),y+4],grid,2)
 }
}
const wide=p=>110+1060*p,zoom=p=>640+32100*(p-.264)
export const landing=[wide(mid),306]
const firstX=t=>p=>mix(wide(p),640+83000*(p-(mid+estimate)/2),t)
function marks(g,L,q,last=false){
 const u=last?0:S(q,1.93,3),X=firstX(u),a=X(mid),b=X(estimate),top=[a,306],low=[b,328]
 const release=last?0:S(q,6,7),offset=mix(162,56,u)
 const sweep=last?1:S(q,1,2.15), reveal=last?1:S(q,3.04,4.38)
 fade(g,1-release,()=>{
  scale(g,X,317)
  line(g,[110,317],[a,317],gold+'44',12)
  line(g,[a,306],[a,180],gold,2,[7,6]);line(g,[b,373],[b,450],wine,2,[7,6])
  const focal=(a+b)/2
  dot(g,[focal,317],offset+16*(1-sweep),gold+'47',2)
  if(!last)fade(g,1-reveal,()=>txt(g,'?',focal,94+30*sweep,54,wine))
  fade(g,reveal,()=>{
   txt(g,pc(mid),a,137,40,gold)
   txt(g,pc(estimate),b,484,40,wine)
   say(g,L,'參考界','Reference bracket',a,70,gold,24)
   say(g,L,'直接點算','Direct count',b,552,wine,24)
  })
  if(!last){
   const t=S(q,2.32,3.25),v=S(q,4,5.75)
   fade(g,t,()=>{
    span(g,a,mix(a,b,t),238,leaf,4)
    bead(g,[mix(a,b,v),238],leaf,8)
    fade(g,S(q,4.8,5.75),()=>txt(g,'Δ ≈ 0.00574',focal,197,28,leaf))
   })
   if(q<2.4)dot(g,[focal,317],mix(24,140,sweep),wine+'55',3)
   fade(g,S(q,2.9,3.21),()=>dot(g,top,20+8*sin((q-3)*PI)**2,gold+'77',3))
  }
  diamond(g,top,14)
 })
 const P=between(low,start,release)
 bead(g,[P[0],P[1]-82*sin(PI*release)],wine,12)
}
const start=[760,483]
const seat=['A','U','B']
function field(g,L,q){
 const open=S(q,7,8.16),spread=S(q,9.38,10.96),r=mix(60,43,spread)
 const P=([a,b,k])=>[mix(start[0],mix(400,97,spread)+385*k*spread+a*r,open),483-b*r*open]
 const row=S(q,13,14),margin=S(q,14,15.65),only=S(q,15.7,16.92)
 const slide=S(q,14.84,15.76),sweep=S(q,13,13.95),move=S(q,11.86,12.93)
 const index=q<17?move:q<18?mix(1,9,at(q,17)):q<18.52?mix(9,10,S(q,18,18.52)):mix(10,12,S(q,18.52,19.32))
 const i=floor(index),land=P(path[i]),next=P(path[min(i+1,12)])
 const p=between(land,next,S(index,i)),mark=S(q,18.4,18.64),leave=S(q,19.28,20)
 fade(g,open*(1-leave),()=>{
  for(let k=2;k>=0;k--){
   const color=[wine,pale,leaf][k],alpha=k===0?1:spread
   fade(g,alpha,()=>{
    for(let h=0;h<=7;h++){
     line(g,P([h,0,k]),P([h,7,k]),grid,1.35)
     line(g,P([0,h,k]),P([7,h,k]),grid,1.35)
    }
    const focus=only*(k===2?0:1)
    for(let a=0;a<=7;a++)for(let b=0;b<=7;b++){
     if((k===0&&!a)||(k===2&&!b))continue
     const lit=b>=4&&b-a>=2*slide
     const d=lit?row*(1-focus):0,pt=P([a,b,k])
     dot(g,pt,3.5+5.5*d,d>.01?leaf:ink+'73')
     if(d>.01)dot(g,pt,(r*.45)*d,leaf+'23')
    }
    const [x,y]=P([0,7,k])
    fade(g,S(spread,.62,1),()=>{
     txt(g,k===1?'∅':seat[k],x+3.5*r,y-53,39,color)
     dot(g,[x+3.5*r,y-53],32,color,2.5)
    })
    fade(g,S(q,7.97,8.76)*(k?S(spread,.80,1):1-.95*S(q,9.36,9.9)*(1-S(q,10.68,11.04))),()=>{
     txt(g,'A',x+7*r+26,483,23,wine)
     txt(g,'B',x-19,y,23,leaf)
    })
    if(q>=13){
     fade(g,1-.68*focus,()=>{
      line(g,P([0,4,k]),P([7*sweep,4,k]),leaf,3.2)
      const v=margin*(7-2*slide)
      if(v>0)line(g,P([0,2*slide,k]),P([v,2*slide+v,k]),gold,3)
     })
    }
   })
  }
  fade(g,1-S(q,9.4,10),()=>{
   const sx=mix(400,760,S(q,8.01,8.91)),sy=mix(483,124,S(q,8.5,9.1))
   line(g,[400,483],[sx,483],wine,5)
   line(g,[400,483],[400,sy],leaf,5)
   txt(g,'(6, 0)',760,541,35,wine)
  })
  fade(g,S(spread,.7,1)*(1-S(q,12.45,13)),()=>{
   const xx=P(path[0])[0]
   for(let j=0;j<6;j++)dot(g,[xx-147+29*j,544],9,wine)
   dot(g,[xx-147,544],mix(16,10,S(q,11,11.83)),gold,3.5)
   txt(g,'= 6',xx+48,544,28,wine)
   if(q>=12)line(g,P(path[0]),p,amber,3,[4,5])
  })
  fade(g,row*(1-S(q,16.66,17.01)),()=>{
   txt(g,'B ≥ 4',244,552,34,leaf)
   fade(g,margin,()=>txt(g,'B − A ≥ 2',640,552,34,gold))
   fade(g,only,()=>txt(g,'S = B',1025,552,34,leaf))
   fade(g,S(q,14.75,15.12)*(1-S(q,16.55,17)),()=>{
    const trial=between(P([4,4,1]),P([2,4,1]),slide)
    line(g,P([4,4,1]),trial,wine,4)
    dot(g,trial,15,wine,4)
    if(only)line(g,P([2,4,1]),between(P([2,4,1]),P([2,4,2]),only),leaf,3,[6,9])
   })
  })
  if(q>=17){
   fade(g,S(q,17,17.37),()=>say(g,L,'示意路徑','Illustrative path',292,558,pale,23))
   fade(g,S(q,17,17.24),()=>{
    trail(g,path.slice(0,i+1).map(P).concat([p]),wine,5)
    path.slice(0,i+1).forEach(point=>dot(g,P(point),6,wine))
   })
   fade(g,mark,()=>{
    diamond(g,P(path[10]),17);dot(g,P(path[10]),18+23*S(q,18.48,19.8),gold+'99',3)
    txt(g,'τ ≤ 12',964,555,33,gold)
   })
  }
 })
 bead(g,between(p,[364,286],leave),wine,12)
}

function votes(g,L,q){
 const a=[364,286],show=S(q,20,20.88),pick=S(q,21,22),shrink=S(q,22,22.9),gather=S(q,24.54,25.97)
 const T=[wide(estimate),315]
 const end=k=>[884,99+k*134]
 fade(g,1-shrink,()=>{
  let phase=0
  for(const [k,portion] of [.13,.29,.21,.37].entries()){
   const ptr=phase+portion/2,col=[gold,leaf,wine,pale][k],b=end(k)
   const arc=poly(32,t=>[a[0]+137*cos((phase+t*portion*show)*TAU),a[1]+137*sin((phase+t*portion*show)*TAU)])
   trail(g,arc,col,24)
   const u=at(q,20,22),v=at(q,20.05+.22*k,21.57+.1*k)
   const run=t=>[mix(a[0],b[0],t)+78*sin(PI*t)*cos(TAU*ptr),mix(a[1],b[1],S(t,0,1))+85*sin(PI*t)*sin(TAU*ptr)]
   if(v>0){
    trail(g,poly(32,t=>run(t*v)),col+'77',portion*34)
    bead(g,run(v),col,6.5)
    if(u>.6)dot(g,run(max(0,v-.2*pick)),6,col)
   }
   fade(g,show,()=>txt(g,'a'+['₁','₂','₃','₄'][k]+' / Σa',1020,b[1],33,col))
   phase+=portion
  }
  fade(g,pick,()=>txt(g,'P(W > w) = exp(−w Σa)',364,513,31,ink))
  fade(g,show,()=>say(g,L,'示意權重','Illustrative weights',364,68,pale,23))
 })
 const dotP=between(a,[161,85],shrink)
 if(q<23)bead(g,dotP,wine,12-8*shrink)
 const rise=S(q,22.38,23.84),focus=S(q,23.4,24.57),total=round(rise*n)
 const pitch=9.6,xx=161,yy=85
 fade(g,(1-gather)*S(q,22,22.9),()=>{
  // Render the sorted array as dotted runs, one dot per outcome, one hundred per row.
  for(let j=0;j<60;j++){
   const r=j*100,len=min(100,total-r)
   if(len<=0)break
   const bound=min(len,max(0,round(hits*focus)-r))
   function run(i,h,c){
    if(h<=i)return
    const P=k=>between([xx+pitch*k,yy+j*6.79],T,gather)
    if(h-i===1)dot(g,P(i),2.6,c)
    else line(g,P(i),P(h-1),c,5.1*(1-gather),[.05,max(.02,pitch*(1-gather)-.05)])
   }
   run(0,bound,wine);run(bound,len,grid)
  }
  fade(g,S(q,22.07,22.82)*(1-S(q,23,23.47)),()=>txt(g,'1   /   0',640,559,38,wine))
  fade(g,focus,()=>txt(g,'1,580  /  6,000',640,559,38,wine))
 })
 fade(g,gather,()=>scale(g,wide,315))
 if(gather>0)bead(g,T,wine,12*gather)
}
function interval(g,L,q){
 const Z=S(q,26,27.28),X=p=>mix(wide(p),640+20800*(p-.264),Z),y=315
 const observed=X(estimate),shift=S(q,30.65,31.78)
 const sweep=S(q,28.28,29.97),test=mix(.257,.251,S(q,27,28.28))
 const p=mix(test,.277,sweep),b=1+(z-1)*S(q,27.84,28.49),d=b*sqrt(p*(1-p)/n)
 const candidate=S(q,26.86,27.58)*(1-S(q,29.78,30.33)),accept=abs(p-estimate)<=d
 fade(g,1-shift,()=>{
  scale(g,X,y)
  const width=(19+sin(PI*S(q,26,27.4))*54)*S(q,26,26.22)
  dot(g,[observed,y],width,wine+'77',2.5)
  fade(g,S(q,26,26.7),()=>{
   line(g,[observed,182],[observed,y],wine,2,[6,5])
   txt(g,'1,580 / 6,000',observed,117,32,wine)
  })
  fade(g,candidate,()=>{
   const color=accept?leaf:pale
   span(g,X(p-d),X(p+d),212,color,6);dot(g,[X(p),212],9,color)
   line(g,[X(p),223],[X(p),y],color,2.4,[6,5])
   txt(g,'p = '+pc(p),X(p),266,26,color)
   txt(g,'p ± '+b.toFixed(2)+' √(p(1−p) / 6,000)',640,528,35,color)
  })
  if(p>=aggregate[0]&&q>28.28){
   const right=min(p,aggregate[1]),reveal=S(q,30.33,30.86)
   span(g,X(aggregate[0]),X(right),415,leaf,8)
   for(const pt of [aggregate[0],right])line(g,[X(pt),y],[X(pt),402],leaf+'77',2,[5,4])
   fade(g,reveal,()=>{
    for(const pt of aggregate)txt(g,pc(pt),X(pt),473,31,leaf)
    txt(g,'95%  Wilson',640,535,34,leaf)
   })
  }
 })
 const P=between([observed,y],[333,442],shift)
 bead(g,[P[0],P[1]-110*sin(shift*PI)],wine)
}
function flow(g,L,q){
 const u=S(q,31.78,32.94),cut=S(q,35.15,36.83),stretch=S(q,37.88,39.94)
 const R=34,P=(a,b)=>[333+(a-6)*R*u,442-b*R*u]
 const a=[333,442],hit=[1008,414],out=[1008,144],bnd=10
 fade(g,(1-stretch)*u,()=>{
  for(let i=0;i<=14;i++){
   for(let j=0;j<=11;j++){
    const pt=P(i,j),inside=i<=bnd&&j<=bnd
    dot(g,pt,target(i,j,'B')?6.8:3.6,inside?(target(i,j,'B')?leaf+'85':pale+'77'):grid)
   }
  }
  const bound=[P(0,0),P(bnd,0),P(bnd,bnd),P(0,bnd),P(0,0)]
  for(let i=0;i<4;i++)if(cut>i/4)line(g,bound[i],between(bound[i],bound[i+1],S(cut,i/4,(i+1)/4)),gold,3.4)
  const paths=[[[6,0],[5,0],[4,0],[4,1],[3,1],[3,2],[3,3],[2,3],[2,4]],
    [[6,0],[6,1],[6,2],[5,2],[5,3],[4,3],[4,4],[4,5],[4,6]],
    [[6,0],[7,0],[7,1],[7,2],[8,2],[9,2],[10,2],[11,2]],
    [[6,0],[6,1],[6,2],[6,3],[7,3],[8,3],[8,4],[9,4],[9,5],[10,5],[11,5]]]
  for(let i=0;i<paths.length;i++){
   const points=paths[i].map(p=>P(...p)),travel=i<2?at(q,32+i*.29,34.76+i*.18):at(q,32.48+i*.19,36.3+i*.28)
   const j=travel*(points.length-1),k=floor(j),tip=between(points[k],points[min(k+1,points.length-1)],j-k)
   const col=i<2?leaf:gold,end=i<2?hit:out
   const depart=i<2?S(q,34.07+i*.22,35.12+i*.19):S(q,36.53+(i-2)*.2,37.56+(i-2)*.18)
   trail(g,points.slice(0,k+1).concat([tip]),col,4)
   const sweep=t=>[mix(tip[0],end[0],t),mix(tip[1],end[1],S(t,0,1))+(i%2===0?52:-52)*sin(PI*t)]
   const row=poly(40,t=>sweep(t*depart))
   trail(g,row,col+'8A',3)
   bead(g,row.at(-1),col,7)
  }
  say(g,L,'機率流向示意','Schematic flow',364,536,pale,23)
  for(const [p,c,v,name] of [[hit,leaf,S(q,33.66,34.88),['首次命中','First hit']],[out,gold,S(q,35.74,36.97),['溢出','Overflow']]]){
   fade(g,v,()=>{
    dot(g,p,48*v,c+'1A');dot(g,p,48*v,c,3)
    txt(g,p===out?'Ω':'H',...p,34,c)
    say(g,L,...name,p[0],p[1]+93,c,23)
   })
  }
  const r=S(q,37,38)
  fade(g,r,()=>{
   const f=[819,280]
   for(const dest of [hit,[821,460]])trail(g,[out,f,between(f,dest,r)],pale,2.6,[7,8])
   txt(g,'?',788,280,43,pale)
  })
 })
 fade(g,1-stretch,()=>bead(g,a,wine,12))
 const left=between(hit,[158,320],stretch),right=between(out,[1115,320],stretch)
 fade(g,stretch,()=>{
  span(g,left[0],right[0],320,gold,7)
  dot(g,left,13,leaf);diamond(g,right,16,gold)
  fade(g,S(stretch,.55,.9),()=>{
   txt(g,'H',left[0],left[1]+61,36,leaf)
   txt(g,'H + Ω',right[0],right[1]+61,36,gold)
   txt(g,'Ω',640,249,49,gold)
  })
 })
}

const x0=158,bar=119,y0=320
function tolerance(g,L,q){
 const s=S(q,40,41),expand=S(q,41.33,42.89),grow=S(q,42.96,43.95),zoomed=S(q,44.78,46)
 const width=exp(log(1e8)*expand)
 const f=tol*width
 const X=v=>x0+bar*v*f
 const old=X(failed/tol),now=X(overflow/tol)
 const X0=mix(x0,370,zoomed),X1=mix(now,910,zoomed)
 fade(g,1-s,()=>{
  span(g,x0,mix(1115,x0,s),320,gold,7);dot(g,[x0,320],13,leaf);diamond(g,[mix(1115,x0,s),320],16)
  txt(g,'H',x0,381,36,leaf);txt(g,'H + Ω',1115,381,36,gold);txt(g,'Ω',640,249,49,gold)
 })
 fade(g,(1-S(zoomed,0,.48))*s,()=>{
  // Both cap rows use the same tolerance and the same magnification.
  const v=X(1)
  fade(g,1-expand,()=>dot(g,[x0,222],28+63*S(q,41,42),gold+'88',2))
  line(g,[x0,222],[1138,222],grid,2)
  line(g,[x0,412],[1138,412],grid,2)
  line(g,[v,137],[v,477],ink,3,[8,7])
  txt(g,'10⁻⁸',v,99,33,ink)
  const d=9,x=897,y=481
  for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){
   const isNew=i>18||j>18
   if(isNew&&grow<.02)continue
   dot(g,[x+d*i,y-d*j],isNew?2.5*grow:1.8,isNew?leaf:pale+'88')
  }
  const D=(18+grow*2)*d
  trail(g,[[x,y],[x+D,y],[x+D,y-D],[x,y-D],[x,y]],grow<.5?wine:leaf,3)
  txt(g,'18',91,222,28,wine);span(g,x0,old,222,wine,7);bead(g,[old,222],wine,9)
  fade(g,S(q,42.12,42.97),()=>txt(g,'7.42 × 10⁻⁸',639,170,33,wine))
  fade(g,grow,()=>{
   txt(g,'20',91,412,28,leaf)
   span(g,x0,now,412,leaf,7);diamond(g,[now,412],12,leaf)
   txt(g,'1.62 × 10⁻⁹',564,412,33,leaf)
  })
  fade(g,S(q,43.77,44.92),()=>{
   span(g,x0,v,509,ink,3.2)
   line(g,[x0,509],[mix(x0,now,S(q,43.77,44.92)),509],leaf,10)
   txt(g,'≈ 16.2%',218,561,29,leaf)
  })
  if(q<42.3)fade(g,1-S(q,41.77,42.3),()=>txt(g,'Ω × '+round(width).toLocaleString('en-US'),640,542,27,pale))
 })
 fade(g,S(zoomed,.18,.8),()=>{
  span(g,X0,X1,mix(412,y0,zoomed),gold,7)
  for(const x of [X0,X1])diamond(g,[x,mix(412,y0,zoomed)],15)
  txt(g,'1.62 × 10⁻⁹',640,251,38,gold)
  txt(g,lo.toFixed(10),370,403,27,gold);txt(g,hi.toFixed(10),910,403,27,gold)
 })
}
function compare(g,L,q){
 const pull=S(q,46,47.37),start=270/(mid-lo),k=exp(mix(log(start),log(32100),pull))
 const X=p=>640+k*(p-mid)-32100*(.264-mid)*pull,a=X(lo),b=X(hi),v=X(estimate),x=X(mid)
 const band=S(q,47.65,48.93),turn=S(q,50.93,52),y=320
 const angle=-PI*.5*turn,bar1=between([x,y],[630,294],turn)
 const rate=mix(k,2100,turn)
 const point=p=>[bar1[0]+cos(angle)*rate*(p-mid),bar1[1]+sin(angle)*rate*(p-mid)]
 const axis=min(520,250/max(.01,sin(-angle)),524-326*turn)
 if(q<47.4)fade(g,1-S(pull,.35,.88),()=>{
  span(g,a,b,y,gold,7)
  for(const xx of [a,b])diamond(g,[xx,y],15)
  txt(g,'1.62 × 10⁻⁹',640,251,38,gold)
  txt(g,lo.toFixed(10),370,403,27,gold);txt(g,hi.toFixed(10),910,403,27,gold)
  line(g,[370,373],[a,339],gold+'88',2);line(g,[910,373],[b,339],gold+'88',2)
 })
 const pullZoom=S(pull,.06,.35)*(1-S(pull,.8,.98))
 fade(g,pullZoom,()=>{
  const scaleSize=exp(log(10)*Math.ceil(log(90/k)/log(10)))
  line(g,[111,y],[1168,y],grid,2)
  for(let i=-7;i<=7;i++){
   const v=x+i*scaleSize*k
   if(v>110&&v<1170)line(g,[v,y-10],[v,y+10],gold,2)
  }
  dot(g,[x,y],72+43*sin(PI*pull),gold+'66',2.5)
 })
 fade(g,pull,()=>{
  if(turn<1&&pull>.8)fade(g,(1-turn)*S(pull,.8,1),()=>scale(g,X,y))
  if(turn>0){
   const d=[cos(angle)*axis,sin(angle)*axis],p=bar1
   fade(g,turn,()=>line(g,[p[0]-d[0],p[1]-d[1]],[p[0]+d[0],p[1]+d[1]],ink,2.3))
  }
  if(v>1180){diamond(g,bar1,13);return}
  const scalePt=point(estimate)
  fade(g,1-turn,()=>{
   const open=S(q,47,47.97)
   span(g,x,mix(x,v,open),188,leaf)
   txt(g,'Δ ≈ 0.00574',mix(x,v,.5),133,31,leaf)
   line(g,[x,208],[x,y+115],gold,2.7,[7,5])
   line(g,[v,208],[v,y-20],wine,2.7,[7,5])
   fade(g,band,()=>{
    const u=X(mix(estimate,aggregate[0],band)),w=X(mix(estimate,aggregate[1],band))
    span(g,u,w,431,wine,7)
    line(g,[v,y+54],[v,431],wine,3)
    txt(g,'95%  Wilson',v,497,32,wine)
    const ratio=S(q,49,50.92)
    fade(g,ratio,()=>{
     txt(g,'Ω ≈ 1.62 × 10⁻⁹',307,550,23,gold)
     txt(g,'n = 6,000',965,550,23,wine)
     span(g,v-(w-u)*ratio/2,v+(w-u)*ratio/2,462,wine+'55',3)
    })
   })
  })
  if(turn>0)fade(g,turn,()=>{
   const from=aggregate.map(point),to=batches[0].map(t=>[630,Y(t)])
   line(g,between(from[0],to[0],turn),between(from[1],to[1],turn),leaf,5)
  })
  bead(g,between(scalePt,[630,Y(counts[0]/300)],turn),turn>.5?leaf:wine,12-4*turn)
  diamond(g,bar1,13)
 })
}
const Y=p=>294+2100*(mid-p)
const batchX=i=>174+i*30.7
function row(g,L,q){
 const slide=S(q,52.82,53.97),unroll=S(q,53.17,54.97),read=S(q,54.85,55.99),count=S(q,55.86,56.95),collapse=S(q,58.52,59.6)
 const x=Y(mid),bar=mix(630,batchX(0),slide)
 const expand=S(q,52,52.87),tally=round(32*count)
 const nn=batches.slice(0,tally).filter(covers).length
 fade(g,1-collapse,()=>{
  const dx=110+520*expand
  fade(g,expand,()=>{
   for(let j=15;j<=35;j+=5){
    const y=Y(j/100)
    line(g,[149,y],[1160,y],grid,1.6)
    txt(g,j+'%',99,y,23,pale)
   }
   txt(g,'n = 300',242,60,28,leaf)
   txt(g,pc(mid),1176,x-33,25,gold)
  })
  line(g,[630-.90*dx*expand,x],[630+.90*dx*expand,x],gold,3,[7,7]);diamond(g,[630,x],12)
  fade(g,1-slide,()=>{
   line(g,[630,96],[630,492],ink,2.3)
   fade(g,expand,()=>txt(g,'80 / 300',773,Y(80/300),27,leaf))
  })
  for(let i=0;i<32;i++){
   const u=i===0?1:S(unroll,(i-1)*.03,i*.03+.068)
   if(u===0)continue
   const p=i===0?bar:batchX(i),c=covers(batches[i])?leaf:wine
   const y=Y(counts[i]/300),a=mix(y,Y(batches[i][0]),u),b=mix(y,Y(batches[i][1]),u)
   fade(g,u,()=>{
    line(g,[p,a],[p,b],c,4.3)
    for(const v of [a,b])line(g,[p-7,v],[p+7,v],c,2.7)
    if(c===wine){
     for(const d of [-1,1])line(g,[p-6,y-6*d],[p+6,y+6*d],c,4)
     fade(g,read,()=>{
      line(g,[p,b-10],[p,x],wine,2,[3,4])
      dot(g,[p,y],11+9*sin(PI*read),wine,2.3)
      txt(g,counts[i],p,a+28,25,wine)
     })
    }else dot(g,[p,y],i===0?8:6,leaf)
   })
  }
  fade(g,count,()=>{
   const bump=S(q,57,57.95)
   for(let j=0;j<32;j++){
    const p=[345+19*j,50]
    if(j>=tally)dot(g,p,5,grid)
    else if(covers(batches[j]))dot(g,p,6,leaf)
    else diamond(g,p,8,wine)
   }
   txt(g,nn+' / '+tally,1070,52,29,leaf)
   fade(g,1-S(bump,0,.5),()=>txt(g,'30 / 32 = 93.75%',607,569,27,leaf))
   fade(g,S(bump,.5,1),()=>txt(g,'1 / 32 = 3.125%',607,569,27,pale))
  })
 })
 if(collapse>0){
  for(let i=0;i<32;i++){
   const p=between([batchX(i),Y(counts[i]/300)],[640,295],collapse)
   dot(g,p,6+8*collapse,leaf)
  }
 }
}

function check(g,L,q){
 const measure=S(q,59.6,60.92),linear=S(q,60.9,61.82),walk=at(q,61.67,63.03),remove=S(q,64.28,65)
 const X=u=>180+265*u,Y=v=>502-359*v
 fade(g,1-remove,()=>{
  const A=between([640,295],[180,143],linear),B=between([640,295],[1100,143],linear)
  const end=[mix(A[0],B[0],linear),143]
  fade(g,1-S(linear,.02,.39),()=>{
   const P=t=>[640+168*sin(TAU*t),295-168*cos(TAU*t)]
   trail(g,poly(140,P),grid,8)
   trail(g,poly(140,t=>P(measure*t)),leaf,10)
   bead(g,P(measure),leaf,10)
   fade(g,measure,()=>{
    txt(g,'Σ π ≈ 1',640,235,43,leaf)
    txt(g,'|Σ π − 1| < 10⁻¹⁴',640,353,31,pale)
   })
  })
  fade(g,(1-measure)+linear,()=>bead(g,A,leaf,14))
  fade(g,linear,()=>{
   line(g,A,end,ink,2,[8,5]);line(g,[180,143],[180,502],ink,2.3)
   line(g,[180,502],[1100,502],ink,2.3)
   txt(g,'1',136,143,26,pale);txt(g,'0',136,502,26,pale)
   txt(g,'λ t',1133,502,26,pale)
   for(let i=1;i<=3;i++){
    txt(g,i,X(i),546,26,ink)
    const x=X(i),v=S(3*walk,i-.97,i)
    line(g,[x,502],[x,Y(exp(-i))],grid,1.8,[5,6])
    fade(g,v,()=>dot(g,[x,Y(exp(-i))],8,leaf))
   }
   const curve=t=>[X(t),Y(exp(-t))],limit=3*walk
   const m=S(q,63,64),xp=mix(3,1.36,m)
   fade(g,m,()=>line(g,[X(xp),143],curve(xp),amber+'55',25))
   trail(g,poly(120,t=>curve(limit*t)),leaf,5)
   const now=curve(min(xp,limit))
   bead(g,now,leaf,10)
   fade(g,m,()=>{
    line(g,[now[0],143],now,gold,4)
    txt(g,'1 − exp(−λ t)',861,246,35,gold)
    txt(g,'exp(−λ t)',793,381,32,leaf)
   })
   say(g,L,'單跳核對','One-jump check',640,66,pale,24)
  })
 })
 if(remove>0)bead(g,between([X(1.36),Y(exp(-1.36))],[wide(.25),315],remove),leaf,10+2*remove)
}
function budget(g,L,q){
 const turn=S(q,65,65.85),move=S(q,65.9,66.86),ret=S(q,67.38,68)
 const p=exp(mix(log(.25),log(1e-6),move))
 const u=wide(p)
 fade(g,1-ret,()=>{
  fade(g,turn,()=>{
   scale(g,wide,315)
   line(g,[110,315],[u,315],leaf,10)
   txt(g,'n = 6,000',628,72,31,pale)
   txt(g,'n p ≈ '+(p*6000).toLocaleString('en-US',{maximumFractionDigits:3}),628,161,43,leaf)
   txt(g,'p = '+pc(p,move>.9?4:3),628,232,27,ink)
   const miss=(1-p)**6000,reveal=S(q,66.65,67.56)
   fade(g,S(reveal,.44,1),()=>{
    span(g,110,wide(miss),446,wine,8)
    txt(g,'P(K = 0) = (1 − p)⁶⁰⁰⁰ ≈ '+pc(miss),642,532,32,wine)
   })
   fade(g,1-S(reveal,0,.44),()=>say(g,L,'假設機率','Hypothetical probability',640,508,pale))
  })
 })
 bead(g,between([u,315],[wide(80/300),300],ret),leaf,12)
}
const labX=p=>170+940*p
export const lab={
 title:['哪個區間仍碰到金線？','Can your interval reach the gold mark?'],
 intro:['先以第一批的 80 / 300 開始。固定比例改變樣本量，再嘗試每 300 次命中 60 或 54 次。除指定紀錄外均為假設例子。','Start at the first batch, 80 of 300. Hold the fraction fixed while increasing the sample size. Then try 60 or 54 per 300. Other settings are hypothetical.'],
 chapter:9,
 controls:[{key:'m',label:['樣本量','Sample size'],value:300,options:[300,600,1200,3000,6000].map(m=>[m,''+m,''+m])},
 {key:'base',label:['每 300 次命中','Hits per 300'],min:0,max:300,step:1,value:80}],
 readout(p){
  const {k,m,p:r,ci,overlap}=observation(p)
  const show=k+' / '+m+' = '+pc(r)+' · 95% Wilson ['+pc(ci[0])+', '+pc(ci[1])+']'
  return [show+(overlap?' 與參考界相交。':' 與參考界不相交。'),show+(overlap?' intersects the reference bracket.':' misses the reference bracket.')]
 }
}
function experiment(g,L,params,f=1){
 const {k,m,p,ci,overlap}=observation(params)
 const c=overlap?leaf:wine,scaleX=x=>mix(wide(x),labX(x),f)
 const a=scaleX(ci[0]),b=scaleX(ci[1]),x=scaleX(p),X=scaleX(mid)
 // The second line is a magnification of the same probability scale.
 const lower=max(0,min(mid,ci[0])-.02),upper=min(1,max(mid,ci[1])+.02)
 const close=t=>170+940*(t-lower)/(upper-lower)
 fade(g,f,()=>{
  txt(g,k+' / '+m+' = '+pc(p),640,68,36,c)
  for(let j=0;j<=10;j++){
   const v=scaleX(j/10)
   line(g,[v,292],[v,308],ink,2)
   txt(g,j*10+'%',v,261,23,pale)
  }
  line(g,[scaleX(0),300],[scaleX(1),300],ink,2.4)
  for(const p of [lower,upper])line(g,[scaleX(p),310],[close(p),435],grid,2.2,[6,6])
  span(g,a,b,300,c,6)
  line(g,[X,167],[X,300],gold,2.6,[6,5]);diamond(g,[X,300],11)
  txt(g,pc(mid),X,144,26,gold)
  line(g,[X,313],[close(mid),435],gold,2,[7,5])
  line(g,[170,435],[1110,435],grid,2)
  span(g,close(ci[0]),close(ci[1]),435,c,9)
  dot(g,[close(p),435],11,c)
  diamond(g,[close(mid),435],12)
  say(g,L,overlap?'相交':'不相交',overlap?'Intersects':'Misses',900,156,c,26,360)
  txt(g,'95%  Wilson    [ '+pc(ci[0])+' ,  '+pc(ci[1])+' ]',640,545,35,c)
 })
 bead(g,[x,300],c,12)
}
function result(g,L,q){
 const go=S(q,69.94,71.08),pull=S(q,71.72,73.18),lock=S(q,73.06,74)
 const X=p=>mix(zoom(p),wide(p),pull),a=X(mid),b=X(estimate)
 fade(g,1-S(go,0,.52),()=>experiment(g,L,{m:1200,base:85}))
 fade(g,S(go,.4,1)*(1-S(lock,0,.55)),()=>{
  scale(g,X,317)
  const r=S(q,70,71)
  span(g,X(mix(estimate,aggregate[0],r)),X(mix(estimate,aggregate[1],r)),420,wine,6)
  txt(g,'95%  Wilson',b,477,30,wine)
  line(g,[a,166],[a,433],gold,3,[6,6]);diamond(g,[a,306],14)
  bead(g,[b,328],wine,12)
  txt(g,pc(mid),a,118,41,gold)
  fade(g,1-pull,()=>say(g,L,'準備成本 + 抽樣成本','Setup + sampling cost',640,553,pale,23))
 })
 fade(g,S(lock,.35,1),()=>marks(g,L,q,true))
 const bridge=S(q,70,70.94)
 fade(g,sin(Math.PI*bridge),()=>bead(g,between([labX(85/300),300],[zoom(estimate),328],bridge),wine))
 fade(g,sin(Math.PI*lock),()=>bead(g,[b,328],wine))
}
const starts=[1,7,13,20,31,40,46,51,59,65,70]
export function draw(g,s){
 g.lineCap='round';g.lineJoin='round'
 if(s.params)return experiment(g,s.lang,s.params)
 const q=starts[s.chapter]+s.cue+s.u,L=s.lang
 if(q<7)marks(g,L,q)
 else if(q<20)field(g,L,q)
 else if(q<26)votes(g,L,q)
 else if(q<31.78)interval(g,L,q)
 else if(q<40)flow(g,L,q)
 else if(q<46)tolerance(g,L,q)
 else if(q<52)compare(g,L,q)
 else if(q<59.6)row(g,L,q)
 else if(q<65)check(g,L,q)
 else if(q<68)budget(g,L,q)
 else if(q<70){
  const t=S(q,68.04,68.97),m=[300,600,1200][round(2*t)]
  experiment(g,L,{m,base:80+round(5*S(q,69,69.92))},S(q,68,68.57))
 }
 else result(g,L,q)
}
