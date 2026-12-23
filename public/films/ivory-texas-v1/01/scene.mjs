/** A ripple that fooled the average. Geometry uses logical pixels.
 * Local cue phase, including every intervening frame, is deterministic on seek. */
import {cases,runs} from './data.mjs'
const white='#FFF3E7', dim='#C8C0CC', iris='#BCACFF', sea='#60DDCA', pink='#FF88A4',
  sun='#FFD27A', grid='#514658', wine='#7A1E3A', bg='#17141C'
const {sin,cos,PI,abs,hypot,sqrt}=Math, tau=2*PI
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), mix=(a,b,u)=>a+(b-a)*u
function ease(q,a,b){const f=clip((q-a)/(b-a));return f*f*(3-2*f)}
const fix=(x,n=6)=>x.toFixed(n)
const sample=(n,d)=>cases.find(r=>r.n===n&&r.d===d)
const row=(n,d)=>runs.find(r=>r.n===n&&r.d===d)
const defaults={n:256,d:64,left:0,right:1000}
export function windowStats({n,d,left:i,right:j}){
  const r=sample(n,d), start=n*i/1000,end=n*j/1000, mean=(r.f[j]-r.f[i])/(end-start)
  return {start,end,mean,error:abs(mean-.2)*500}
}
export const lab={
  chapter:5,
  title:['移動平均區間','Move the averaging window'],
  intro:['原文 24 組實驗中有 8 組預先計算了曲線。改變左右端點，從累積面積即時計算平均。先試首 10%，再選後半段。','Eight of the 24 runs have precomputed curves. Move the endpoints to calculate a mean from cumulative areas. Try the first 10%, then the last half.'],
  controls:[
    {key:'n',label:['最高波數 N','Highest wave number N'],value:256,options:[[128,'128','128'],[256,'256','256']]},
    {key:'d',label:['初始衰減率 s','Initial decay s'],value:64,options:[128,64,32,16].map(d=>[d,'1/'+d,'1/'+d])},
    {key:'left',label:['起點','Start'],value:0,min:0,max:990,step:1},
    {key:'right',label:['終點','End'],value:1000,min:10,max:1000,step:1}
  ],
  normalize(p,key){
    p.left=clip(Math.round(p.left),0,990)
    p.right=clip(Math.round(p.right),10,1000)
    if(p.right-p.left<10){
      if(key==='left')p.left=p.right-10
      else p.right=p.left+10
    }
  },
  format(k,v){return k==='d'?'1/'+v:k==='n'?String(v):v/10+'%'},
  readout(p){
    const {start,end,mean,error}=windowStats(p), e=error<.005?'< 0.005%':fix(error,2)+'%'
    const range='t ∈ ['+Number(fix(start,3))+', '+Number(fix(end,3))+']'
    return [range+' 的平均為 '+fix(mean)+'，相對真值 0.2 的誤差為 '+e+'。',range+' gives a mean of '+fix(mean)+'. Relative error against 0.2 is '+e+'.']
  }
}
// The same helpers are used by the native player and HD export.
function geometry(c,lang){
  c.lineCap='round';c.lineJoin='round'
  let typeOpacity=1
  function label(str,x,y,size=25,col=white,max=1150,align='center',weight=600){
    if(typeOpacity===0)return
    if(typeof str!=='string')str=String(str)
    const font=n=>weight+' '+n+'px "Microsoft JhengHei", Arial, sans-serif'
    c.font=font(size)
    if(str.length*size>max){const w=c.measureText(str).width;if(w>max)c.font=font(size*max/w)}
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
    const alpha=c.globalAlpha
    c.globalAlpha*=typeOpacity
    c.fillText(str,x,y)
    c.globalAlpha=alpha
  }
  function pair(zh,en,x,y,max,col=white,size=25,align='center'){
    if(lang==='both'){
      label(zh,x,y-14,size,col,max,align)
      label(en,x,y+15,Math.max(20,size-4),col,max,align,500)
    }else label(lang==='zh'?zh:en,x,y,size,col,max,align)
  }
  function fade(alpha,fn){
    if(alpha<=0)return
    const saved=c.globalAlpha;c.globalAlpha*=clip(alpha);fn();c.globalAlpha=saved
  }
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function path(pts,col=grid,w=2,fill=false,dash=false){
    c.beginPath();c.moveTo(...pts[0])
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
    if(fill){c.fillStyle=col;c.fill();return}
    if(dash)c.setLineDash([7,8])
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
    if(dash)c.setLineDash([])
  }
  const line=(x,y,x1,y1,col=grid,w=2,dash=false)=>path([[x,y],[x1,y1]],col,w,false,dash)
  function circle(x,y,r,col,w=0){
    c.beginPath();c.arc(x,y,r,0,tau)
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    else {c.fillStyle=col;c.fill()}
  }
  function point(x,y,col,r=7){
    circle(x,y,r*2.3,col+'21');circle(x,y,r+2,bg);circle(x,y,r,col)
  }
  const diamond=(x,y,r,col)=>path([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],col,1,true)
  function arrow(x,y,u,v,col=white,w=4){
    const n=hypot(u-x,v-y)
    if(n<1)return
    const h=Math.min(14,n*.4), a=(u-x)*h/n,b=(v-y)*h/n
    line(x,y,u-.6*a,v-.6*b,col,w)
    path([[u,v],[u-a+b*.47,v-b-a*.47],[u-a-b*.47,v-b+a*.47]],col,1,true)
  }
  function curve(fn,col,w=4,m=128){
    const pts=[]
    for(let i=0;i<=m;i++)pts.push(fn(i/m))
    path(pts,col,w)
  }
  // Curves cross-fade. Lettering leaves before new labels occupy the same place.
  function layer(amount,fn){
    if(amount<=0)return
    const saved=typeOpacity
    typeOpacity*=Math.max(0,2*amount-1)/amount
    fade(amount,fn)
    typeOpacity=saved
  }
  return {c,label,pair,fade,layer,rect,path,line,circle,point,diamond,arrow,curve}
}
function stage(g,q,mark,a,b){
  const k=ease(q,mark-.16,mark+.14)
  g.layer(1-k,a);g.layer(k,b)
}
function opening(g,q){
  const {pair,label,point,line,fade,rect}=g
  const exact=ease(q,4,4.75), ask=ease(q,1.95,2.55)*(1-ease(q,3,3.5))
  const dots=[256,512,1024].map(n=>row(n,64)), cols=[sea,pink]
  const X=(k,v)=>mix(204+k*485+269*(v-.172)/.005,244+825*(v-.172)/.028,exact)
  const Y=(j,k)=>248+119*j+exact*(k-.5)*36
  label('N = T',123,143,28,dim)
  fade(1-exact,()=>{
    pair('全程平均','Full run',415,141,320,sea,28)
    pair('後半段平均','Last half',900,141,320,pink,28)
    label('?',640,142,34+8*ask,sun)
    fade(ask,()=>{rect(681,194,555,338,wine+'14');rect(681,194,4,338,pink)})
    line(661,195,661,525)
  })
  fade(exact,()=>{
    pair('全程平均','Full run',375,141,260,sea)
    pair('後半段平均','Last half',680,141,270,pink)
    label('A = 0.2',1069,142,34,sun)
    line(1069,187,1069,525,sun,3,true)
  })
  for(let i=0;i<3;i++){
    const show=ease(q,-.29+i*.34,.15+i*.34), r=dots[i]
    const mid=248+119*i
    fade(show,()=>{
      label(r.n,122,mid,32,white)
      for(let k=0;k<2;k++){
        const y=Y(i,k),v=k?r.late:r.full,xx=X(k,v),x0=X(k,.172)
        const x=mix(x0,xx,show),last=X(k,mix(.177,.2,exact))
        line(x0,y,last,y,grid,2)
        line(x0,y,x,y,cols[k],5)
        if(exact>.02)fade(exact,()=>{line(x,y,1069,y,cols[k]+'55',3);rect(mix(k?1150:640,676,exact)-137,y-16,146,32,bg)})
        point(x,y,cols[k],8)
        label(fix(v),mix(k?1150:640,676,exact),y,26,cols[k],150,'right')
      }
    })
  }
  fade(ease(q,3,3.6)*(1-exact),()=>{
    line(1156,367,1169,367,pink,3);line(1169,367,1169,486,pink,3);line(1156,486,1169,486,pink,3)
    label('Δ ≈ 0.000027',1063,558,26,pink)
  })
  fade(ease(q,5,5.65)*(1-ease(q,6,6.3)),()=>{
    line(X(1,dots[2].late),550,1055,550,sun,2)
    label('−13.78%',1131,550,22,sun)
  })
  fade(ease(q,6,6.5),()=>label('Wang & Xu    ·    arXiv 2612.25760v1    ·    Table 1',640,560,23,dim))
}
function clocks(g,q){
  const {label,pair,point,circle,curve,line,rect,fade}=g
  const cx=295,cy=334,r=168, k=ease(q,7.3,8), doubling=ease(q,11,11.85)
  const n=q<7.5?6:q<11.35?12:24
  pair('環形水管示意','Ring analogy',cx,126,400,dim)
  circle(cx,cy,r,grid,32)
  for(let j=0;j<96;j++){
    const a=j*tau/96
    fade(.18+abs(cos(a))*.75,()=>curve(f=>[cx+r*cos(a+f*tau/96),cy+r*sin(a+f*tau/96)],cos(a)>0?pink:sea,22,2))
  }
  for(let j=0;j<2*n+1;j++){
    const a=tau*j/(2*n+1)
    circle(cx+r*cos(a),cy+r*sin(a),5,white)
  }
  const a=(q-7)*1.7
  point(cx+r*cos(a),cy+r*sin(a),sun,9)
  label('2N + 1',cx,cy-26,43,white)
  pair('等距測點','equally spaced points',cx,cy+34,235,dim,22)
  line(547,140,547,535)
  pair('每一步有多長？','How long is each step?',620,139,546,iris,27,'left')
  const x=624,w=536
  line(x,246,x+w,246,grid,4)
  const width=111*2**(-4/3*(k+doubling))
  for(let j=0;j*width<=w;j++)line(x+width*j,231,x+width*j,260,j<2?iris:dim,j<2?4:2)
  line(x,246,x+width,246,iris,8)
  label('τ = 4 / N',624,299,29,white,250,'left')
  label('4/3',748,284,20,white)
  fade(ease(q,8.9,9.3),()=>{
    pair('總共觀察多久？','How long do we observe?',620,384,570,sea,27,'left')
    rect(x,462,w,34,grid+'66')
    rect(x,462,w/2,34,sea+'95')
    rect(x+w/2,462,w/2*doubling,34,pink+'ba')
    point(x+w/2*(1+doubling),479,doubling>.5?pink:sea)
    label('0',x,526,23,dim);label('256',x+w/2,526,23,sea)
    fade(doubling,()=>label('512',x+w,526,23,pink))
    fade(ease(q,10,10.45)*clip(1-2*doubling),()=>label('T = 256',1060,427,24,sea))
    fade(2*doubling-1,()=>label('T = N',1060,427,24,pink))
  })
}
function unroll(g,q){
  const {label,pair,point,line,curve,fade,circle}=g
  const open=ease(q,0,1), ripple=ease(q,1.98,2.73), probe=clip((q-.55)/3.4), m=2*PI
  const pts=(f,amp)=>{
    if(open>=.99999)return [640+(f-.5)*m*172,342-amp]; const phi=(f-.5)*m*(1-open)
    const radius=172/(1-open)
    const x=640+radius*sin(phi),y=342+radius*(1-cos(phi))-.5*radius*(1-cos(PI*(1-open)))
    return [x+amp*sin(phi),y-amp*cos(phi)]
  }
  const broad=f=>cos(m*f)*mix(24,102,open)
  const fine=f=>ripple*36*cos(8*m*f)
  curve(f=>pts(f,0),grid,6,224)
  fade(clip(4*open-3),()=>{label('0',99,386,23,dim);label('2π',1182,386,23,dim)})
  for(let j=0;j<=32;j++){
    const f=j/32
    line(...pts(f,0),...pts(f,broad(f)),sea+'55',2)
  }
  curve(f=>pts(f,broad(f)),sea,4,220)
  if(ripple>0){
    for(let j=0;j<=32;j++)line(...pts(j/32,broad(j/32)),...pts(j/32,broad(j/32)+fine(j/32)),pink+'99',3)
    curve(f=>pts(f,broad(f)+fine(f)),pink,4,276)
  }
  const foot=pts(probe,0), b=pts(probe,broad(probe)),tip=pts(probe,broad(probe)+fine(probe))
  line(...foot,...b,sea,5);line(...b,...tip,pink,6);circle(...foot,5,white);point(...tip,sun)
  pair('大波','Broad wave',240,128,235,sea);label('cos y',450,128,30,sea)
  fade(ripple,()=>{pair('疊加細波','Add a ripple',759,128,280,pink);label('k = 8',1007,128,30,pink)})
  fade(ease(q,3,3.5),()=>label('A = ?',640,546,40,sun))
}
function scores(g,q){
  const {pair,label,point,line,circle,rect,fade,arrow}=g
  const switchK=ease(q,6,6.54), bars=ease(q,4.76,5.35), cancel=ease(q,7,7.85)
  const cx=290,cy=345,r=143
  pair('八點示範','Eight-point example',cx,128,440,dim)
  circle(cx,cy,r,grid,3)
  line(cx-r-22,cy,cx+r+22,cy,grid)
  line(cx,cy-r-15,cx,cy+r+15,grid)
  label('−1',77,cy-34,25,dim);label('+1',503,cy-34,25,dim)
  q<5?pair('水平座標','Horizontal score',894,129,600,white):pair('溫度 × 水平座標','Temperature × horizontal score',894,129,600,white)
  line(572,340,1210,340,dim)
  const count=ease(q,4.05,5.85)*8
  const x=i=>608+78*i
  for(let i=0;i<8;i++){
    const a=i*tau/8,s=cos(a),temp=mix(s,cos(2*a),switchK)
    const px=cx+r*s,py=cy-r*sin(a)
    const active=Math.floor(count)%8===i||(switchK>.95&&i%4===0)
    const value=s*mix(1,temp,bars), color=value>=0?sea:pink
    const col=abs(temp)<.01?dim:temp>0?pink:iris
    if(active){
      line(cx,py,px,py,sun,4);line(px,py,px,cy,sun,2,true)
      circle(px,py,21,sun,2);circle(x(i),340,5,sun)
    }else line(cx,py,px,py,grid,1)
    point(px,py,col,active?12:8)
    fade(.37+.63*clip(count-i+1),()=>{
      rect(x(i)-20,340-149*value,40,149*value,color+'ac')
      line(x(i)-20,340-149*value,x(i)+20,340-149*value,color,4)
      label(i+1,x(i),511,21,dim)
      label(i+1,cx+(r+35)*s,cy-(r+35)*sin(a),20,dim)
    })
  }
  fade(cancel,()=>{
    line(608,191,920,489,sun,2,true)
    arrow(608,191,608,340,sun);arrow(920,489,920,340,sun)
  })
  label('k = '+(switchK>.5?'2':'1'),cx,561,26,iris)
  if(q<5)label('cos y',887,562,29,dim)
  else if(q<8)label('Σ = '+fix(4*(1-switchK),2),887,562,31,sun)
  else label('Σ (u · cos y) / Σ cos² y   =   0 / 4   =   0',887,562,26,sun,625)
}
function vectors(g,q){
  const {label,pair,curve,point,line,fade,arrow,circle}=g
  const cx=278,cy=377,scale=888
  const spin=1-ease(q,10.06,10.95),theta=Math.atan(.5)+spin*(q-9)*1.25
  const x=Math.sqrt(.05)*cos(theta),z=Math.sqrt(.05)*sin(theta)
  const px=cx+x*scale,py=cy-z*scale
  pair('大波向量','Broad wave vector',292,127,480,sea)
  circle(cx,cy,scale*sqrt(.05),grid,2)
  line(63,cy,502,cy,grid);line(cx,173,cx,595,grid)
  arrow(cx,cy,px,py,sea,6)
  point(px,py,sea);line(px,py,px,cy,sun,3,true);line(cx,cy,px,cy,sun,6)
  label('A = x',cx+x*scale/2,cy+37,26,sun)
  line(558,130,558,553)
  fade(1-ease(q,10.78,11.05),()=>{
    label('√2 (x cos y − z sin y)',885,150,29,white)
    line(620,337,1170,337,grid)
    curve(f=>[620+550*f,337-435*sqrt(2)*x*cos(f*tau)],sun,3)
    curve(f=>[620+550*f,337-435*sqrt(2)*(x*cos(f*tau)-z*sin(f*tau))],sea,5)
    label('A = '+fix(x,3),890,538,35,sun)
  })
  fade(ease(q,10.78,11.05),()=>{
    const a=ease(q,11,11.25),b=ease(q,11.25,11.62),d=ease(q,11.62,12)
    const u=1118,v=311
    arrow(u,v,u-96*a,v-192*a,iris,5)
    arrow(u-96,v-192,u-96-384*b,v-192+192*b,sea,5)
    arrow(u-480,v,u-480+480*d,v,sun,5)
    pair('轉動','Turn',1165,164,134,iris,22)
    pair('擴散','Diffuse',711,169,172,sea,22)
    pair('熱源','Source',879,359,188,sun,22)
    label('x + z/2 = 1/4       z = x/2',885,443,28,white)
    fade(ease(q,12,12.42),()=>label('A = 1/5',888,532,43,sun))
  })
}
function neighbours(g,q){
  const {label,pair,point,line,fade,circle,rect,arrow}=g
  const X=i=>135+126*i,Y=i=>i%2?258:426
  pair('交替讀數示例','Alternating sample values',640,130,675,dim)
  const probe=ease(q,2.27,2.95),idx=3+probe,active=Math.round(idx),mask=ease(q,1,1.45)*(1-ease(q,3,3.45))
  line(107,342,1173,342,grid)
  for(let i=0;i<9;i++){
    if(i)line(X(i-1),Y(i-1),X(i),Y(i),iris+'ae',4)
    const col=i%2?pink:sea
    const a=ease(q,-.4+i*.1,.15+i*.1)
    fade(a,()=>{
      point(X(i),Y(i),col,10)
      label(i%2?21:19,X(i),Y(i)+(i%2?-42:42),29,col)
    })
  }
  fade(mask,()=>{
    rect(X(idx)-39,181,78,313,wine)
    label('?',X(idx),338,42,white)
    const y=Y(active+1)
    point(X(active-1),y,sun,11);point(X(active+1),y,sun,11)
    arrow(X(active-1)+19,y,X(active+1)-19,y,sun)
    const v=active%2?19:21
    label(v+' − '+v+'  =  0',643,551,35,sun)
  })
  fade(ease(q,3,3.48),()=>{
    arrow(X(5),410,X(5),275,sun)
    label('|21 − 19|  =  2',635,551,35,sun)
    line(X(5),258,X(7),258,white,3,true)
  })
}
function damping(g,q){
  const {label,pair,curve,line,circle,point,rect,fade}=g
  const cx=283,cy=346,r=134, n=8,m=2*n+1
  pair('十七個測點','Seventeen samples',cx,127,394,iris)
  circle(cx,cy,r,grid,4)
  curve(f=>{const a=f*tau,rr=r+40*cos(n*a);return [cx+rr*cos(a),cy-rr*sin(a)]},iris,3,232)
  const j=Math.round(clip((q-4)/1.84)*8)
  for(let i=0;i<m;i++){
    const a=tau*i/m,amp=cos(n*a),rr=r+40*amp,px=cx+rr*cos(a),py=cy-rr*sin(a)
    line(cx+r*cos(a),cy-r*sin(a),px,py,dim,3)
    if(i===j||i===j+2)point(px,py,sun,9)
    else circle(px,py,6,amp>0?pink:sea)
  }
  label('k = N = 8    ·    2N + 1 = 17',cx,568,23,dim)
  const b=ease(q,5.88,6.2)
  g.layer(1-b,()=>{
    pair('跨兩格','Two grid intervals',896,126,493,sun)
    const phi=tau*n*j/m,X=f=>631+544*f,Y=f=>346-100*cos(phi+f*tau*n*2/m)
    line(609,346,1197,346,grid)
    curve(f=>[X(f),Y(f)],iris,5)
    for(const i of [0,.5,1]){
      line(X(i),346,X(i),Y(i),grid,2,true)
      point(X(i),Y(i),i===.5?iris:sun,9)
    }
    line(631,513,1175,513,sun,2);line(631,505,631,521,sun,2);line(1175,505,1175,521,sun,2)
    label('16/17 × 2π',902,557,29,sun)
  })
  g.layer(b,()=>{
    pair('只計擴散，經過一個時間單位','Diffusion alone over one unit of time',885,122,637,white)
    const t=ease(q,6.28,7.43)
    for(const [i,name,rate] of [[0,'k = 1',1],[1,'k = 2',4],[2,'k = 3',9],[3,'k = N',.25]]){
      const y=208+77*i, col=i===3?pink:sea, val=Math.exp(-rate*t)
      label(name,647,y,24,col);rect(710,y-12,365,24,grid+'77')
      rect(710,y-12,365*val,24,col)
      label(fix(val*100,2)+'%',1149,y,23,col)
    }
    pair('細網格極限','Fine-grid limit',872,530,500,dim,23)
  })
}
function midpoint(g,q){
  const {pair,label,circle,point,line,arrow,curve,fade}=g
  const cx=330,cy=428,r=187
  const h=1.1+.23*ease(q,11,11.74),exact=ease(q,9,9.95),estimate=ease(q,10,10.37),step=ease(q,10.37,10.99)
  const X=cx+r,Y=cy,px=X-step*r*h*h/2,py=Y-step*r*h
  // The lower cap lies outside the drawing area, so draw only the relevant arc.
  curve(f=>[cx+r*cos(f*4-.85),cy-r*sin(f*4-.85)],grid,3)
  line(90,cy,567,cy,grid);line(cx,205,cx,554,grid)
  pair('放大步長示意','Exaggerated step',cx,126,484,dim)
  curve(f=>[cx+r*cos(f*h*exact),cy-r*sin(f*h*exact)],sea,6)
  arrow(cx,cy,cx+r*cos(exact*h),cy-r*sin(exact*h),sea)
  point(cx+r*cos(exact*h),cy-r*sin(exact*h),sea)
  point(X,Y,white)
  if(estimate>0){
    arrow(X,Y,X,Y-r*h/2*estimate,sun)
    point(X,Y-r*h/2*estimate,sun)
    line(cx,cy,X,Y-r*h/2*estimate,sun,2,true)
  }
  if(step>0){
    arrow(X,Y,px,py,pink,5);point(px,py,pink)
    line(cx,cy,px,py,pink,3,true)
  }
  fade(1-ease(q,11.85,12.12),()=>{
    pair('精確平移','Exact shift',877,185,500,sea)
    label('r = 1',877,252,34,sea)
    fade(estimate,()=>pair('顯式中點法','Explicit midpoint',877,360,560,pink))
    fade(step,()=>{
      label('r² = 1 + h⁴ / 4',877,443,34,pink)
      label('h = '+fix(h,2)+'      r = '+fix(sqrt(1+h**4/4),3),877,517,27,white)
    })
  })
  fade(ease(q,11.85,12.12),()=>{
    pair('細波微弱時的近似淨增長','Approximate early growth of a small ripple',893,135,650,pink)
    line(660,490,1157,490,grid)
    const time=clip(q-12)
    curve(f=>[660+483*f*time,490-34*Math.exp(2*time*f)],pink,5)
    for(let j=0;j<=2;j++){
      line(660+241.5*j,490,660+241.5*j,490-34*Math.exp(j),grid,2,true)
      label(j*4,660+241.5*j,528,23,dim)
      fade(clip((time*2-j)*7+.4),()=>point(660+241.5*j,490-34*Math.exp(j),pink))
    }
    label('× e',782,353,25,pink);label('× e',1019,259,25,pink);label('t',1193,528,25,dim)
  })
}
export function energyAt(q){
  const b=4+ease(q,3,3.85),k=mix(1,sqrt(25/34),ease(q,4.7,5.66))
  return {a:3*k,b:b*k,k}
}
function squares(g,q){
  const {label,pair,line,rect,fade,arrow}=g
  const {a,b,k}=energyAt(q)
  const show=ease(q,.7,1.35),restoring=ease(q,4.03,4.67)
  const sum=a*a+b*b
  for(const [x,d,col,old] of [[105,a,sea,3],[470,b,pink,5]]){
    const side=57*d,h=side*show,y=493-h
    fade(show,()=>{
      rect(x,y,side,h,col+'47')
      for(let j=1;j<Math.round(d/k);j++){
        line(x+57*k*j,y,x+57*k*j,493,col+'50',1.5)
        line(x,493-j*57*k*show,x+side,493-j*57*k*show,col+'50',1.5)
      }
      line(x,y,x+side,y,col,3);line(x,y,x,493,col,3);line(x+side,y,x+side,493,col,3)
      label(fix(d*d,2),x+side/2,y+h/2,33,col)
    })
    fade(restoring,()=>{
      line(x,493-old*57,x+old*57,493-old*57,dim,2,true)
      line(x+old*57,493-old*57,x+old*57,493,dim,2,true)
    })
    arrow(x,493,x+side,493,col,6)
    if(x===105)pair('大波','Broad wave',x+100,136,271,sea,28)
    else pair('細波','Ripple',x+130,136,250,pink,28)
    label(fix(d,2),x+side/2,535,30,col)
  }
  line(811,139,811,545)
  if(q<1.8){
    pair('共同修正會改變甚麼？','What does a shared correction change?',1024,261,394,white,25)
    label('?',1024,403,65,sun)
  }else{
    pair('示例的總面積','Total area in the example',1024,153,371,dim)
    label(fix(sum,2),1024,244,52,sun)
    rect(863,325,314,26,grid+'66')
    rect(863,325,314*a*a/34,26,sea);rect(863+314*a*a/34,325,314*b*b/34,26,pink)
    line(863+314*25/34,310,863+314*25/34,368,sun,3)
    label('25',863+314*25/34,395,24,sun)
    fade(restoring,()=>{
      label('× √(25/34)',1024,475,33,white)
      label('≈ 0.8575',1024,532,26,dim)
    })
  }
}
function coupling(g,q){
  const {label,pair,line,point,circle,arrow,fade}=g
  const k=ease(q,9.52,10.93),rate=1+.25*k
  const x=rate/(4*(rate**2+.25)),z=.5/(4*(rate**2+.25)),cx=213,cy=378,r=1170
  const px=cx+x*r,py=cy-z*r
  line(89,cy,527,cy,grid);line(cx,192,cx,500,grid)
  pair('大波的平衡位置','Broad-wave equilibrium',299,132,493,sea)
  arrow(cx,cy,cx+.2*r,cy-.1*r,sea+'55',5)
  line(cx+.2*r,cy-.1*r,cx+.2*r,cy+45,dim,2,true)
  arrow(cx,cy,px,py,sea,6);point(px,py,sea)
  line(px,py,px,cy,sun,3,true);line(cx,cy,px,cy,sun,6)
  label('A = '+(k===1?'5/29':fix(x,4)),303,482,34,sun)
  label('λ = '+(k===1?'5/4':fix(rate,2)),303,550,27,white)
  line(569,135,569,560)
  const a=(q-8)*4.2,rad=63+71*k
  pair('細波轉動示意','Rotating ripple, schematic',918,132,521,pink)
  circle(918,334,rad,grid,3)
  arrow(918,334,918+rad*cos(a),334-rad*sin(a),pink,5)
  point(918+rad*cos(a),334-rad*sin(a),pink)
  for(let j=1;j<=13;j++)circle(918+rad*cos(a-j*.08),334-rad*sin(a-j*.08),4.5-j*.25,pink+'aa')
  fade(1-ease(q,9.73,10.1),()=>pair('平移 → 正規化 → 擴散與熱源','Shift → rescale → diffusion and heating',915,534,572,white,23))
  fade(ease(q,9.73,10.1),()=>label('λx + z/2 = 1/4      λz = x/2',909,530,29,white,589))
}
// The plotted ordinates are decimated for display. All means use the archived primitive f.
function windowPlot(g,p,q=null){
  const {label,pair,line,rect,fade,point,path}=g
  const {n,d,left:i,right:j}=p
  const {start,end,mean,error}=windowStats(p)
  const X=k=>163+1013*k/1000,Y=v=>193+9340*(.2-v)
  const overlay=q===null?1:ease(q,1.8,2.12)
  const view=q===null?1:ease(q,-.3,.94)
  const plot=(rr,col,stop=1000)=>{
    const pts=[]
    for(let k=0;k<stop;k+=2)pts.push([X(k),Y(rr.a[k])])
    pts.push([X(stop),Y(rr.a[stop])])
    path(pts,col,4)
    if(stop<1000)point(...pts.at(-1),col,7)
  }
  for(const v of [.20,.19,.18,.17]){
    label(fix(v,2),103,Y(v),23,v===.2?sun:dim)
    line(X(0),Y(v),X(1000),Y(v),v===.2?sun:grid,v===.2?3:1.5,v===.2)
  }
  for(let k=0;k<=1000;k+=250){
    line(X(k),181,X(k),488,grid+'73',1.5)
    label(k/10+'%',X(k),509,22,dim)
  }
  const r=sample(n,d)
  fade(overlay,()=>{
    const pts=[[X(i),489]]
    for(let l=i;l<j;l+=2)pts.push([X(l),Y(r.a[l])])
    pts.push([X(j),Y(r.a[j])],[X(j),489])
    path(pts,iris+'35',1,true)
    rect(X(0),177,X(i)-X(0),312,bg+'8f');rect(X(j),177,X(1000)-X(j),312,bg+'8f')
  })
  plot(r,iris,Math.round(1000*view))
  if(q!==null)fade(1-overlay,()=>{
    plot(sample(128,64),sea,Math.round(1000*view))
    label('N = 128',356,128,30,sea)
    label('N = 256',665,128,30,iris)
    label('s = 1/64',1017,128,30,white)
    pair('模擬進度','Fraction of each run',657,563,620,dim)
  })
  fade(overlay,()=>{
    for(const l of [i,j]){
      line(X(l),177,X(l),488,pink,2)
      point(X(l),Y(r.a[l]),pink)
    }
    line(X(i),Y(mean),X(j),Y(mean),white,3,true)
    label('N = '+n+'    s = 1/'+d,264,128,26,iris,420)
    pair('區間平均','Window mean',649,127,258,white)
    label(fix(mean),992,128,37,white)
    label('t    '+Number(fix(start,3))+'  →  '+Number(fix(end,3)),349,562,27,pink,510)
    pair('相對誤差','Relative error',815,561,249,dim,23)
    label(error<.005?'< 0.005%':fix(error,2)+'%',1086,561,28,sun)
  })
}
export function movieWindow(q){
  return {...defaults,left:Math.round(500*ease(q,5,5.64)),right:100+Math.round(150*ease(q,3,3.59)+750*ease(q,4,4.62))}
}
function delay(g,q){
  const {label,pair,line,arrow,point,curve,fade}=g
  pair('初始波幅','Initial amplitude',329,134,474,pink)
  label('0.001 × exp(−k/64)',334,220,28,white)
  const v=ease(q,7.56,8.77),X=k=>98+1.93*k,Y=k=>502-346*Math.exp(-k/64)
  line(98,502,549,502,grid);line(98,287,98,502,grid)
  curve(f=>[X(32+192*f),Y(32+192*f)],pink,5)
  for(const k of [64,128,192]){
    line(X(k),Y(k),X(k),502,grid,2,true);label(k,X(k),540,22,dim)
  }
  label('k',567,535,23,dim)
  point(X(64+64*v),Y(64+64*v),sun)
  line(623,135,623,555)
  pair('初期近似','Early-growth approximation',915,133,555,iris)
  label('Δk = 64',912,233,33,pink)
  arrow(913,270,913,321,grid)
  label('× exp(−1)  ×  exp(Δt / 4)  =  1',920,362,27,white)
  fade(v,()=>label('Δt ≈ 4',910,435,33,iris))
  fade(ease(q,9,9.43),()=>label('4 / 64  =  1 / 16',910,533,35,sun))
}
function bins(g,q){
  const {label,pair,rect,line,fade}=g
  const flatten=ease(q,11.08,11.7),cut=ease(q,12,12.62),mixing=flatten*(1-cut)
  const X=i=>127+65*i,Y=v=>471-7538*(v-.168)
  pair('極限示意','Limiting picture',301,126,487,dim)
  label(q<11?'1/16 + 15/16':q<12?'101/580  ≈  0.174138':'5/29  ≈  0.172414',905,128,31,sun,531)
  for(let i=0;i<16;i++){
    const v=i?5/29:.2,y=Y(mix(v,101/580,mixing))
    fade(i<8?1-cut*.87:1,()=>{
      rect(X(i)+2,y,61,471-y,i?iris+'ad':sea+'ce')
      rect(X(i)+2,y,61,4,i?iris:sea)
      label(i+1,X(i)+32.5,497,21,dim)
    })
  }
  line(X(0),Y(.2),X(16),Y(.2),sun,2,true)
  label('1/5',80,Y(.2),23,sun)
  label('5/29',78,Y(5/29),21,iris)
  label('0.168',79,478,20,dim)
  fade(flatten,()=>line(X(0)+cut*520,Y(mix(101/580,5/29,cut)),X(16),Y(mix(101/580,5/29,cut)),white,3,true))
  fade(1-2*flatten,()=>label('(1 × 1/5 + 15 × 5/29) / 16',638,562,29,white))
  fade(2*flatten-1,()=>label('−'+fix((.2-mix(101/580,5/29,cut))*500,2)+'%',640,562,30,sun))
}

function alarms(g,q){
  const {label,pair,line,point,diamond,fade,rect}=g
  const highlight=ease(q,4,4.81),showError=ease(q,3,3.81),summary=ease(q,5.9,6.27),late=ease(q,7,7.8)
  label('s',103,132,30,dim)
  point(210,132,sun);pair('細波達 0.01','Ripple reaches 0.01',369,132,303,sun,23)
  diamond(580,132,10,pink);pair('偏差達 1%','Error reaches 1%',733,132,291,pink,23)
  if(q<5)label('N = 256',1062,132,27,white)
  else if(q<6)label('Δt',1062,132,29,white)
  else if(q<7)pair('全程平均','Full run',1062,132,253,sea)
  else if(late<1)label(fix(late*50,1)+'% → 100%',1062,132,25,iris);else pair('後半段平均','Last half',1062,132,253,iris)
  const X=t=>211+7.69*t
  const first=row(256,128)
  for(const [i,d] of [128,64,32,16].entries()){
    const r=row(256,d), y=224+85*i,early=X(r.high),delayed=X(r.bias)
    const seen=ease(q,-.45+i*.35,.15+i*.35),k=ease(q,1.7+i*.1,2.27+i*.1)
    fade(seen,()=>{
      label('1/'+d,110,y,26,white)
      line(X(0),y,X(86),y,grid,2)
      line(X(0),y,X(r.high*k),y,sun+'9a',4)
      point(X(r.high*k),y,sun,8)
      fade(k,()=>label(fix(r.high,2),early,y-27,21,sun))
      fade(showError,()=>{
        line(early+9,y,delayed-9,y,white,3)
        diamond(delayed,y,10,pink)
        label(fix(r.bias,2),delayed,y+26,21,pink)
      })
      fade(ease(q,5,5.32)*(1-summary),()=>label(fix(r.bias-r.high,2),1062,y,28,white))
      fade(summary,()=>{
        const v=windowStats({...defaults,d,left:Math.round(500*late)}).mean
        rect(949,y+26,234,6,grid);rect(949,y+26,234*(v-.17)/.03,6,late>.5?iris:sea)
        label(fix(v),1062,y,28,late>.5?iris:sea)
      })
    })
  }
  line(X(0),534,X(86),534,grid)
  for(let t=0;t<=80;t+=20)label(t,X(t),561,21,dim)
  label('t',900,561,22,dim)
  fade(highlight*(1-ease(q,4.93,5.26)),()=>{
    line(X(first.high),224,X(first.high),479,sun,2,true)
    line(X(first.high),479,X(row(256,16).high),479,sun,3)
    label('+56.14',1062,352,29,sun)
  })
}
function matrix(g,q){
  const {label,pair,rect,fade}=g
  label('N',109,132,25,dim)
  for(const [j,d] of [128,64,32,16].entries())label('1/'+d,255+j*142,132,23,dim)
  let lo=Infinity,hi=-Infinity
  for(const [i,n] of [32,64,128,256,512,1024].entries()){
    const y=206+63*i
    label(n,109,y,24,white)
    for(const [j,d] of [128,64,32,16].entries()){
      const x=255+142*j,{high,bias}=row(n,d),gap=bias-high
      lo=Math.min(lo,gap);hi=Math.max(hi,gap)
      fade(ease(q,8.8+i*.095+j*.046,9.16+i*.095+j*.046),()=>{
        rect(x-63,y-26,126,52,iris+'22')
        rect(x-63,y+20,126*(gap-6.1)/.4,5,iris)
        label(fix(gap,2),x,y-3,25,iris)
      })
    }
  }
  pair('細波領先時間','Ripple lead time',1003,161,405,dim)
  label(fix(lo,2)+' — '+fix(hi,2),1003,255,37,iris)
  label('24 / 24',1003,346,44,sun)
  fade(ease(q,10,10.5),()=>pair('誤鳴率仍然未知','False alarm rate unknown',1003,482,422,dim))
}
function verdict(g,q){
  const {label,pair,line,point,path,fade}=g
  const extend=ease(q,12.46,13.28), ruler=ease(q,14.56,15.33)
  const X=t=>194+2.65*t
  for(const [j,n] of [128,256].entries()){
    const k=j?Math.round(500+500*extend):1000
    const y=219+222*j
    const r=sample(n,64),p={...defaults,n,right:k},{end,mean}=windowStats(p)
    const Y=v=>y-46+3320*(.2-v),col=j?iris:sea
    label('N = '+n,111,y,23,col)
    line(X(0),y+72,X(256),y+72,grid)
    const pts=[]
    for(let i=0;i<k;i+=3)pts.push([X(n*i/1000),Y(r.a[i])])
    pts.push([X(end),Y(r.a[k])])
    path(pts,col,4);path([[X(0),y+72],...pts,[X(end),y+72]],col+'20',1,true)
    line(X(0),Y(mean),X(end),Y(mean),white,2.5,true)
    line(X(end),y-65,X(end),y+72,pink,2)
    point(X(end),Y(r.a[k]),pink,7)
    label('0',X(0),y+98,22,dim)
    label('t = '+fix(end,0),X(end),y+98,23,pink)
    label(fix(mean),1060,y-4,33,col)
    fade(ruler,()=>{
      line(X(0),Y(.2),X(256),Y(.2),sun,2,true)
      label('−'+fix((.2-mean)*500,2)+'%',1060,y+52,26,sun)
    })
  }
  pair('同一起點','Same starting point',502,120,543,dim,24)
  fade(1-ruler,()=>pair('區間平均','Window mean',1060,120,318,white,24))
  fade(ruler,()=>label('A = 0.2',1060,120,31,sun))
}
export function draw(c,s){
  const g=geometry(c,s.lang),q=s.cue+s.u
  if(s.params){windowPlot(g,s.params);return}
  switch(s.chapter){
    case 0: stage(g,q,7,()=>opening(g,q),()=>clocks(g,q));break
    case 1: if(q<6)stage(g,q,4,()=>unroll(g,q),()=>scores(g,q))
            else stage(g,q,9,()=>scores(g,q),()=>vectors(g,q));break
    case 2: if(q<6)stage(g,q,4,()=>neighbours(g,q),()=>damping(g,q))
            else stage(g,q,8.84,()=>damping(g,q),()=>midpoint(g,q));break
    case 3: stage(g,q,8,()=>squares(g,q),()=>coupling(g,q));break
    case 4: if(q<8.5)stage(g,q,7,()=>windowPlot(g,movieWindow(q),q),()=>delay(g,q))
            else stage(g,q,10,()=>delay(g,q),()=>bins(g,q));break
    case 5: if(q<10)stage(g,q,9,()=>alarms(g,q),()=>matrix(g,q))
            else stage(g,q,11,()=>matrix(g,q),()=>verdict(g,q));break
  }
}
