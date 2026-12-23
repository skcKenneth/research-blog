import {camera,lab,before,masks,spare,gap,pooled,displaced,mosaic,throat} from './data-story.mjs'
export {lab}
const ink='#FFF3E7',mute='#C8C0CC',shade='#63596F',wine='#7A1E3A',pink='#FF88A4',gold='#FFD27A',
      blue='#83CCFF',aqua='#8CFFE5',ice='#CFEBF5',ocean='#1B4563',pool='#185B85',bg='#17141C',tau=Math.PI*2
const sat=v=>Math.min(1,Math.max(0,v))
const ease=x=>(x=sat(x),x*x*(3-2*x))
const cut=(x,a,b)=>ease((x-a)/(b-a))
const mix=(x,y,t)=>x+(y-x)*t
const pulse=x=>.5-.5*Math.cos(tau*x)
const frac=x=>x-Math.floor(x)
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
function text(c,t,x,y,size=26,color=ink,align='center',weight=600){
  const maths=/[₀₁∝≤⁽⁾]/u.test(t)
  c.font=(maths?400:weight)+' '+size+(maths?'px "Cambria Math", "STIX Two Math", "Microsoft JhengHei", serif':'px "Microsoft JhengHei", Arial, sans-serif')
  c.textBaseline='middle';c.textAlign=align;c.fillStyle=color
  c.fillText(String(t),x,y)
}
function duo(c,zh,en,x,y,color=ink,size=28,small=21){
  text(c,zh,x,y-size*.48,size,color)
  text(c,en,x,y+size*.62,small,color===ink?mute:color,'center',500)
}
function fade(c,a,fn){
  if(a<=0)return
  c.save();c.globalAlpha*=Math.min(a,1);fn();c.restore()
}
function rect(c,x,y,w,h,col){
  c.fillStyle=col;c.fillRect(x,y,w,h)
}
function path(c,pts,color,w=3,fill=false){
  if(!pts.length)return
  c.beginPath();c.moveTo(...pts[0])
  for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
  if(fill){c.closePath();c.fillStyle=color;c.fill()}
  else{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
}
function dot(c,x,y,r,col,w=0){
  if(r<=.01)return
  c.beginPath();c.arc(x,y,r,0,tau)
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  else{c.fillStyle=col;c.fill()}
}
function track(c,pts,u,col=gold,w=5,tip=true){
  if(!pts.length||u<=0)return
  const k=sat(u)*(pts.length-1),j=Math.floor(k)
  const last=lerp(pts[j],pts[j+1]||pts[j],k-j)
  path(c,[...pts.slice(0,j+1),last],col,w)
  if(tip)dot(c,...last,w*1.4,col)
}
function panel(c,x,y,w,h,cols){
  const m=c.createLinearGradient(x,y,x+w,y+h)
  cols.forEach((color,i)=>m.addColorStop(i/(cols.length-1),color))
  return m
}
function frame(c,x,y,w,h,color,width=2){
  c.lineWidth=width;c.strokeStyle=color;c.strokeRect(x,y,w,h)
}
function watermark(c,x,y,str1='示意圖',str2='Illustration'){
  text(c,str1+'  ·  '+str2,x,y,21,mute)
}
function compass(c,x,y,lr,tb,u=1){
  const line=(a,b,color)=>{
    path(c,[[x-a,y-b],[x+a,y+b]],color,4)
    for(const sign of [-1,1]){
      const e=x+sign*a,f=y+sign*b
      path(c,[[e-sign*a*.27-b*.22,f-sign*b*.27+a*.22],[e,f],[e-sign*a*.27+b*.22,f-sign*b*.27-a*.22]],color,4)
    }
  }
  line(32,0,lr?gold:shade);line(0,32,tb?aqua:shade)
  if(!lr)path(c,[[x+11,y-5],[x+17,y+5]],pink,4)
  if(!tb)path(c,[[x-5,y-11],[x+5,y-17]],pink,4)
  dot(c,x,y,4,ink);dot(c,x,y,7+u*6,ink,1)
}
function map(c,g,x,y,w,lr=0,tb=0,gridAlpha=0,water=pool,flow=null){
  const h=w/g.n
  rect(c,x,y,w,w,panel(c,x,y,w,w,[ice,'#A9D3E2','#E3F3F5']))
  c.fillStyle=water
  for(const [a,b,n] of g.runs)c.fillRect(x+a*h,y+b*h,n*h,h+.1)
  fade(c,gridAlpha,()=>{
    c.beginPath()
    for(let i=1;i<g.n;i++){
      c.moveTo(x+i*h,y);c.lineTo(x+i*h,y+w)
      c.moveTo(x,y+i*h);c.lineTo(x+w,y+i*h)
    }
    c.strokeStyle=ocean;c.lineWidth=1.1;c.stroke()
  })
  for(const [route,u,col] of [[g.lr,lr,gold],[g.tb,tb,aqua]]){
    if(!route.length||u<=0)continue
    const pts=route.map(([a,b])=>[x+a*h,y+b*h])
    // Keep a shared stretch legible with a gold outer edge around the aqua trace.
    const width=col===gold&&h>=10&&g.tb.length?11:4
    track(c,pts,u,'#0D334A',width+2.5,false)
    track(c,pts,u,col,width,false)
    dot(c,...pts[0],4,col)
    if(u===1)dot(c,...pts.at(-1),5,col)
    if(flow!=null&&u===1){
      const k=frac(flow)*(pts.length-1),i=Math.floor(k)
      const p=lerp(pts[i],pts[i+1]||pts[i],frac(k))
      dot(c,...p,7,col);dot(c,...p,4,bg)
    }
  }
  frame(c,x,y,w,w,ice,1.5)
}
function floe(c,v){
  const t=v*tau
  const x0=635+19*Math.cos(t*.37),y0=355+5*Math.sin(t*.57)
  const sx=454+v*25,sy=202+v*12
  const project=([x,y])=>[x0+x*sx,y0+y*sy]
  const rim=[[-1,-.08],[-.91,-.51],[-.48,-.68],[-.32,-.91],[.22,-.98],[.38,-.83],[.74,-.71],[.88,-.31],[1,.07],[.72,.69],[.55,.65],[.3,.91],[-.24,.95],[-.54,.72],[-.80,.68]]
  for(let i=0;i<21;i++){
    const y=117+i*22
    const line=Array.from({length:90},(_,j)=>[58+j*13,y+3*Math.sin(j*.45+i+t*.5)+2*Math.sin(j*.7-i-t*.5)])
    fade(c,.25+.14*Math.cos(i+t*.5),()=>path(c,line,'#4786AC',1+i%3*.5))
  }
  const surface=rim.map(project)
  path(c,surface.map(([x,y])=>[x,y+15]),'#3D7A98',1,true)
  path(c,surface,panel(c,300,175,640,390,['#FCF8F2','#CDE3EC','#91C7E0']),1,true)
  for(const line of [[rim[1],[-.7,-.33],[-.58,-.45],[-.47,-.34]], [rim[11],[.22,.55],[.27,.43]],[rim[4],[.052,-.57],[.091,-.35],[.01,-.21]],[rim[12],[-.28,.68],[-.14,.54]]]){
    path(c,line.map(project),'#70ACCC',3)
  }
  const ponds=[
    [[-.91,.06],[-.75,-.12],[-.53,-.07],[-.47,-.37],[-.31,-.42],[-.19,-.26],[-.21,-.07],[-.048,.04],[-.08,.21],[-.32,.26],[-.43,.54],[-.62,.44],[-.66,.25]],
    [[.041,.07],[.24,-.03],[.33,-.52],[.56,-.54],[.61,-.24],[.75,-.21],[.87,.07],[.78,.31],[.57,.26],[.51,.48],[.34,.32],[.26,.24],[.065,.21]]
  ]
  for(const [i,poly] of ponds.entries()){
    const u=cut(v,.64+i*.18,1.62+i*.18)
    const center=project([i?.48:-.47,.07])
    const points=poly.map(p=>lerp(center,project(p),.67+.33*u))
    path(c,points,'#7FBDD3',1,true)
    path(c,points.map(p=>lerp(center,p,.88)),panel(c,center[0]-70,240,100,185,['#5DACDB','#0E4B75','#367FB0']),1,true)
    c.save();c.clip()
    for(let j=0;j<4;j++){
      const r=frac(v*.59+j/4)
      fade(c,.6*(1-r),()=>{
        c.beginPath();c.ellipse(...center,213*r,89*r,.02,0,tau)
        c.strokeStyle=ice;c.lineWidth=2;c.stroke()
      })
    }
    c.restore()
  }
  watermark(c,640,115,'北冰洋示意','Arctic illustration')
}
const X=136, Y=124, S=34, W=13*S
function focus(c,k,r,u,col=pink){
  const x=X+(k%13+.5)*S,y=Y+(Math.floor(k/13)+.5)*S
  dot(c,x,y,r+5*pulse(u),col,3.8)
}
function transport(c,v){
  const a=cut(v,4.03,4.67),g=masks[Number(a===1)]
  map(c,g,X,Y,W,cut(v,4.68,5.45),0,.37,pool,v*.68)
  const dx=3*S,dy=4*S
  if(a>0&&a<1){
    rect(c,X+3*S,Y+2*S,S,S,'#C4E3ED')
    const x=X+3*S+dx*a,y=Y+2*S+dy*a-97*Math.sin(Math.PI*a)
    path(c,Array.from({length:28},(_,i)=>[X+3.5*S+dx*i/27,Y+2.5*S+dy*i/27-97*Math.sin(Math.PI*i/27)]),wine,2)
    rect(c,x,y,S,S,pool);frame(c,x,y,S,S,gold,4)
  }
  const attempted=Array.from({length:6},(_,j)=>[X+(j+.5)*S,Y+6.5*S])
  fade(c,1-cut(v,4,4.21),()=>track(c,attempted,cut(v,2.21,3.04),gold))
  fade(c,cut(v,2.92,3.3)*(1-cut(v,4.25,4.67)),()=>focus(c,gap,21,v))
  fade(c,cut(v,3.22,3.7)*(1-cut(v,4,4.18)),()=>focus(c,spare,22,v,gold))
  fade(c,cut(v,6.76,7.16),()=>focus(c,gap,24,v))
  const right=898
  watermark(c,right,128,'方格示意','Grid model')
  duo(c,'水面比例','Water fraction',right,204,blue)
  const n=g.mask.reduce((a,b)=>a+b)
  text(c,'φ = '+n+' / 169',right,278,47)
  rect(c,right-205,325,410,15,shade)
  rect(c,right-205,325,410*n/169,15,blue)
  if(a>0&&a<1){
    dot(c,right-205+410*n/169,332,14,gold,3)
  }
  const ok=a===1
  duo(c,ok?'一片水':'兩片水',ok?'One pool':'Two pools',right,418)
  const u=cut(v,4.68,5.45)
  path(c,[[right-205,502],[right-24+u*24,502]],blue,9)
  path(c,[[right+24-u*24,502],[right+205,502]],blue,9)
  if(u<1)dot(c,right,502,8+6*pulse(v),pink,3)
  track(c,[[right-205,502],[right+205,502]],u,gold)
  text(c,ok?'↔  1':'↔  0',right,555,30,ok?gold:pink)
}
function opening(c,v){
  if(v<2.15)fade(c,1-cut(v,1.81,2.15),()=>floe(c,v))
  fade(c,cut(v,1.9,2.24),()=>transport(c,v))
}


function neighbours(c,v){
  watermark(c,640,119,'角接觸','Corner contact')
  for (const wet of [true,false]){
    const x=wet?364:916, y=337, a=103, color=wet?gold:wine
    const alpha=wet?1:cut(v,.75,1.45)
    fade(c,alpha,()=>{
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
        const diagonal=i===1&&j===-1,middle=i===0&&j===0
        const f=wet?(middle||diagonal):(!middle&&!diagonal)
        rect(c,x+(i-.5)*a,y+(j-.5)*a,a,a,f?pool:ice)
        frame(c,x+(i-.5)*a,y+(j-.5)*a,a,a,ocean,1)
      }
      const z=cut(v,wet?1.75:2.18,wet?2.3:2.78)
      dot(c,x+a*.5,y-a*.5,15+4*pulse(v),pink,4)
      for(let k=0;k<8;k++){
        if(wet&&k%2)continue
        const dx=Math.round(Math.cos(k*tau/8))*a,dy=Math.round(Math.sin(k*tau/8))*a
        const pt=[x+dx*z,y+dy*z]
        if(z>0){path(c,[[x,y],pt],color,4);dot(c,...pt,6,color)}
      }
      dot(c,x,y,10,color)
      duo(c,wet?'水格 · 四鄰接':'冰格 · 八鄰接',wet?'Water · 4 neighbours':'Ice · 8 neighbours',x,551,wet?gold:aqua)
    })
  }
}
function topology(c,v){
  if(v<3.13)fade(c,1-cut(v,2.82,3.1),()=>neighbours(c,v))
  fade(c,cut(v,2.92,3.2),()=>{
    const d=1*cut(v,4,4.25)+5*cut(v,5,5.9)+6*cut(v,7.99,8.68)+6*cut(v,8.9,9.57)
    const k=Math.round(d),g=k?masks[k]:before
    map(c,g,X,Y,W,cut(v,4.2,4.92),cut(v,9.48,9.94),.4,pool,v*.64)
    if(!k)focus(c,gap,22,v)
    if(k>=6&&k<12){
      const x=X+6.5*S,y=Y+8*S
      dot(c,x,y,33+5*pulse(v),pink,4)
      const ring=[[-2,-1.5],[2,-1.5],[2,1.5],[-2,1.5],[-2,-1.5]]
      const j=frac((v-6)*.72)*4,k=Math.floor(j)
      const [dx,dy]=lerp(ring[k],ring[k+1],frac(j))
      dot(c,x+S*dx,y+S*dy,7,pink)
    }
    const {beta0:b0,beta1:b1,chi,pondFraction:f}=g.stats
    const right=902
    watermark(c,right,118,'逐格加水','Rising water')
    for(const [i,amount,zh,en,col,a] of [[0,b0,'水域','Pools',blue,1],[1,b1,'洞','Holes',pink,cut(v,5.4,6)],[2,chi,'歐拉數','Euler',ink,cut(v,6.85,7.35)]]){
      const x=right+(i-1)*163
      fade(c,a,()=>{
        duo(c,zh,en,x,192,col,24)
        text(c,['β₀','β₁','χ'][i],x,265,42,col)
        text(c,amount,x,324,48,col)
        if(i!==0)text(c,['','−','='][i],x-82,305,34,mute)
      })
    }
    const u=cut(v,8.91,9.73)
    compass(c,right,421,g.lr.length,g.tb.length,pulse(v))
    text(c,g.lr.length?'↔  1':'↔  0',right-139,421,29,g.lr.length?gold:mute)
    text(c,g.tb.length?'↕  1':'↕  0',right+139,421,29,g.tb.length?aqua:mute)
    rect(c,right-218,491,436,12,shade)
    rect(c,right-218,491,f*436,12,blue)
    text(c,(k===18?'φ*':'φ')+' = '+Math.round(f*169)+' / 169',right,550,37,u>.96?gold:ink)
  })
}
function cameraPair(c,v,params){
  const labMode=!!params
  const cfg=params||{resolution:v>=5.19?12:v>=4.17?8:3,boundaryNoise:v>=3.31?0:.02}
  const {a,b}=camera(cfg),left=266,right=1014
  const leftToRight=labMode?1:cut(v,.91,1.68)
  const topToBottom=labMode?1:cut(v,1.3,1.97)
  const phase=[0,3.31,4.17,5.19].filter(e=>v>=e).at(-1)||0
  for(const [g,x,isLeft] of [[a,left,true],[b,right,false]]){
    duo(c,isLeft?'原圖':'觀測',isLeft?'Latent':'Observed',x,126,blue)
    const progress=isLeft||labMode?1:cut(v,phase,phase+.65)
    map(c,g,x-192,170,384,Math.min(leftToRight,progress),Math.min(topToBottom,progress),g.n<20?.49:.12,pool,labMode?null:v*.61)
    if(v>=5.98&&v<7&& !isLeft&&!labMode){
      const i=Math.floor(8*sat(v-5.98))%8
      for(const x0 of [left,right]){
        const step=48,x=x0-192+step*i,y=170+step*3
        frame(c,x,y,step,step,wine,6)
        frame(c,x,y,step,step,pink,3)
      }
    }
    text(c,g.n+' × '+g.n,x,582,25,ink)
  }
  text(c,'φ',640,118,32,blue)
  for(const [g,x] of [[a,558],[b,722]]){
    const t=g.stats
    text(c,(t.pondFraction*100).toFixed(2)+'%',x,168,27)
    for(const [i,n] of [t.beta0,t.beta1,t.chi].entries()){
      text(c,n,x,252+61*i,36,i===0&&v>=2&&v<3?gold:ink)
    }
    compass(c,x,463,t.spanning.lr,t.spanning.tb,pulse(v))
  }
  for(const [i,key] of ['β₀','β₁','χ'].entries())text(c,key,640,252+61*i,30,i===1?pink:blue)
  watermark(c,640,546,'合成教學圖','Synthetic demo')
  text(c,labMode?'20260824':'雜訊 · Noise  '+cfg.boundaryNoise.toFixed(2),640,580,21,mute)
}

// The film's second camera example is deliberately separate from the
// browser fixture. It illustrates score processing on a tiny analytic field.
function scorePair(c,v){
  const n=13, w=338,h=w/n
  const stage=cut(v,7,7.67),smooth=cut(v,8,8.29),sample=cut(v,8.28,8.48),noise=cut(v,8.46,8.69)
  const classed=cut(v,8.95,9.22)
  const level=.84-.34*cut(v,9.24,9.99)
  const expand=cut(v,10.35,10.94)
  const score=(x,y)=>Math.exp(-(((Math.min(Math.abs(x-2),Math.abs(x-10)))/3.94)**2+((y-6)/4.15)**2))
  const sensed=(x,y)=>{
    const raw=score(x,y)
    const b=.25*(score(x+1,y)+score(x-1,y)+score(x,y+1)+score(x,y-1))
    const coarse=(score(x+.5,y+.5)+score(x+.5,y-.5)+score(x-.5,y+.5)+score(x-.5,y-.5))*.25
    return mix(mix(raw,b,.65*smooth),coarse,sample*.7)+noise*.035*Math.sin(x*35+y*57)
  }
  for(const [i,cx] of [312,968].entries()){
    const expanded=i&&expand===1
    const x=cx-w/2,y=178
    duo(c,i?(v<10?'模擬相機':'邊界外擴'):(v<10?'水域分數':'原來邊界'),i?(v<10?'Simulated view':'+1 observed pixel'):(v<10?'Pond score':'Paired view'),cx,126,ink)
    rect(c,x,y,w,w,ice)
    for(let j=0;j<n;j++)for(let k=0;k<n;k++){
      const val=i||v>=10?sensed(k,j):score(k,j)
      let shifted=val
      if(i&&expand>0)for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
        shifted=Math.max(shifted,sensed(Math.max(0,Math.min(12,k+dx)),Math.max(0,Math.min(12,j+dy))))
      }
      const alpha=mix(mix(+(val>=.5),val,stage),+(val>=level),classed)
      fade(c,alpha,()=>rect(c,x+k*h,y+j*h,h,h,pool))
      if(i&&shifted>=level&&val<level){
        const size=h*expand
        rect(c,x+(k+.5)*h-size/2,y+(j+.5)*h-size/2,size,size,'#3278A6')
        frame(c,x+(k+.5)*h-size/2,y+(j+.5)*h-size/2,size,size,wine,1.7)
      }
    }
    for(let k=0;k<=n;k++){
      fade(c,.23,()=>{
        path(c,[[x+k*h,y],[x+k*h,y+w]],ocean,1)
        path(c,[[x,y+k*h],[x+w,y+k*h]],ocean,1)
      })
    }
    if(expanded){
      track(c,[[x+9,y+w/2],[x+w-9,y+w/2]],cut(v,10.98,11.85),gold,6)
    }
  }
  if(v<9){
    for(const [i,label] of ['模糊  Blur','取樣  Sample','雜訊  Noise','邊界  Edge','裁切  Crop'].entries()){
      const y=199+i*68,done=cut(v,7.94+i*.194,8.16+i*.194)
      text(c,label,655,y,22,done>.8?blue:mute)
      dot(c,547,y,6,shade)
      dot(c,547,y,6*done,gold)
      if(i)path(c,[[547,y-55],[547,y-13]],shade,2)
    }
  }else{
    duo(c,'分類門檻','Cutoff',640,247,blue)
    text(c,level.toFixed(2),640,326,42)
    rect(c,541,378,198,12,shade);rect(c,541,378,198*level,12,blue)
    if(v>=10)text(c,'+ 1 px',640,451,36,expand===1?gold:mute)
  }
  watermark(c,640,570,'分數場示意','Schematic score field')
}
function observation(c,v){
  if(v<7.13)fade(c,1-cut(v,6.86,7.13),()=>cameraPair(c,v))
  fade(c,cut(v,6.94,7.19),()=>scorePair(c,v))
}


function methods(c,v){
  const idx=[0,2,3,5,6,8].filter(q=>v>=q).length-1
  const titles=[['直接貫通','Direct spanning'],['固定比例','Constant guess'],['面積與周界','Area and perimeter'],['歐拉數','Euler count'],['分數跨度','Persistence'],['通路瓶頸','Widest path']]
  for(let j=0;j<6;j++){
    const x=236+162*j
    if(j<5)path(c,[[x+26,565],[x+136,565]],j<idx?pink:shade,2.5)
    dot(c,x,565,21,j===idx?wine:bg)
    dot(c,x,565,21,j<=idx?pink:shade,2)
    text(c,j+1,x,565,22,j===idx?ink:mute)
  }
  text(c,titles[idx][0]+'  ·  '+titles[idx][1],640,113,27)
  if(v<2){
    for(let j=0;j<4;j++){
      const x=180+j*306, z=j===3?cut(v,1.15,1.76):cut(v,.06+j*.19,.46+j*.19)
      const g=[before,masks[6],masks[12],masks[18]][j]
      const w=234,y=344-.5*w-22*z
      fade(c,.12+.88*z,()=>{
        map(c,g,x-w/2,y,w,cut(v,.84+j*.15,1.16+j*.15),cut(v,1.5,1.9),.24)
        if(j===3)frame(c,x-w/2-5,y-5,w+10,w+10,gold,3)
        text(c,'φ = '+g.stats.pondFraction.toFixed(3),x,y+w+44,26,g.tb.length?gold:ink)
      })
    }
    watermark(c,640,159,'四個截面','Four example levels')
  }else if(v<3){
    const axis=x=>132+1016*x
    path(c,[[axis(0),373],[axis(1),373]],shade)
    for(let i=0;i<=10;i++){
      const x=axis(i/10)
      path(c,[[x,364],[x,382]],mute,2)
      text(c,(i/10).toFixed(1),x,406,22,mute)
    }
    const values=[.28,.39,.45,.64,.78]
    for(const [i,f] of values.entries()){
      const x=axis(f),z=cut(v,2+i*.07,2.47+i*.07)
      dot(c,x,mix(203,373,z),12,i===2?gold:blue)
    }
    fade(c,cut(v,2.52,2.94),()=>{
      text(c,'0.45',axis(.45),215,51,gold)
      path(c,[[axis(.45),256],[axis(.45),341]],gold)
    })
    watermark(c,640,485,'五個示例的中位數','Median of five invented examples')
  }else if(v<4){
    for(let i=0;i<2;i++){
      const shape=i?['.#.#.','#####','#####','.#.#.','.#.#.']:['####','####','####','####']
      const cell=52,x0=(i?921:359)-cell*shape[0].length/2,y0=311-cell*shape.length/2
      const e=[]
      let area=0
      for(const [y,row] of shape.entries())for(let x=0;x<row.length;x++)if(row[x]==='#'){
        area++
        const a=x0+x*cell,b=y0+y*cell
        rect(c,a,b,cell,cell,pool);frame(c,a,b,cell,cell,blue,1)
        for(const [dx,dy,diag] of [[1,0,1],[0,1,1],[-1,0,0],[0,-1,0]])if(shape[y+dy]?.[x+dx]!=='#'){
          e.push(dx?[[a+diag*cell,b],[a+diag*cell,b+cell]]:[[a,b+diag*cell],[a+cell,b+diag*cell]])
        }
      }
      const n=Math.floor(e.length*cut(v,3.02,3.88))
      for(let j=0;j<n;j++)path(c,e[j],gold,4)
      text(c,'A = '+area+'     P = '+e.length,(i?921:359),492,30,ink)
    }
  }else if(v<5){
    const p=cut(v,4,4.71)
    const pts=Array.from({length:111},(_,i)=>[571+i*5,430-210/(1+Math.exp(-(i-55)*.15))])
    text(c,'P ∝ A',238,265,47,blue)
    text(c,'D / 2',343,239,27,blue)
    duo(c,'最陡的位置','Steepest change',277,378,gold)
    path(c,[[550,175],[550,465],[1141,465]],mute,2.5)
    text(c,'D',520,178,24)
    text(c,'φ',1160,467,24)
    track(c,pts,p,blue,5)
    const scan=sat((v-4)*1.49)
    const x=571+Math.min(scan,.5)*550
    fade(c,p,()=>path(c,[[x,196],[x,459]],gold,2))
    fade(c,cut(v,4.54,4.96),()=>{
      path(c,[[772,442],[920,208]],gold,3)
      dot(c,846,325,10,gold)
    })
    watermark(c,817,506,'曲線示意','Schematic curve')
  }else if(v<6){
    const k=Math.floor(18*cut(v,5,5.81))
    const g=k?masks[k]:before
    map(c,g,153,171,338,1,1,.32)
    const pts=[before,...masks.slice(1)].map((g,i)=>[670+i*25,406-g.stats.chi*90])
    path(c,[[650,181],[650,406],[1140,406]],mute,2)
    for(let i=0;i<3;i++)text(c,i,618,406-i*90,22)
    text(c,'χ',650,161,28,blue)
    text(c,'φ',1160,406,27)
    track(c,pts,k/18,blue,4)
    for(let i=0;i<=k;i++)dot(c,...pts[i],5,i>=6&&i<12?pink:blue)
    text(c,'χ = '+g.stats.chi,905,244,40,pink)
    watermark(c,884,489,'逐格示例','Pixel example')
  }else if(v<8){
    const bars=[[.08,.61],[.14,.21],[.25,.86],[.34,.50],[.44,.56],[.51,.92],[.56,.73],[.67,.96]]
    const axis=x=>171+805*x
    const progress=cut(v,6.01,6.96),filter=cut(v,7.18,7.77)
    const x=axis(progress)
    for(const [i,[a,b]] of bars.entries()){
      const y=180+i*39,short=b-a<.18,col=i<4?blue:pink
      if(progress>a)fade(c,(short?1-filter*.9:1),()=>{
        path(c,[[axis(a),y],[axis(Math.min(b,progress)),y]],col,8)
        dot(c,axis(a),y,7,col)
        text(c,(b-a).toFixed(2),1050,y,22,short&&v>7?pink:mute)
      })
    }
    text(c,'β₀',114,238,31,blue);text(c,'β₁',114,394,31,pink)
    path(c,[[171,316],[974,316]],shade,1)
    if(v<7)path(c,[[x,155],[x,488]],gold,2)
    const stop=axis(.18)
    path(c,[[171,485],[stop,485]],gold,5)
    text(c,'0.18',stop+47,485,24,gold)
    watermark(c,720,492,'分數跨度示意','Illustrative contrast lifetimes')
  }else{
    const z=cut(v,9.86,10.55),wide=z>.47
    const {g,distance}=channels[+wide],x=156,y=152,h=24
    map(c,g,x,y,h*15,0,0,.25)
    for(let i=0;i<225;i++){
      if(!g.mask[i])continue
      const d=distance[i]
      dot(c,x+(i%15+.5)*h,y+(Math.floor(i/15)+.5)*h,1.5+Math.min(5,d),d>=1.5?aqua:blue)
    }
    const u=v<9?cut(v,8,8.92):v<10?cut(v,9,9.84):cut(v,10,10.92)
    const pts=Array.from({length:15},(_,i)=>[x+h*(i+.5),y+h*7.5])
    track(c,pts,u,gold,3)
    const i=u*14,pt=lerp(pts[Math.floor(i)],pts[Math.min(14,Math.floor(i)+1)],frac(i))
    let radius=Infinity
    for(let j=0;j<225;j++)if(!g.mask[j])radius=Math.min(radius,Math.hypot(i-j%15,7-Math.floor(j/15)))
    dot(c,...pt,radius*h,gold,3)
    dot(c,x+3.5*h,y+7.5*h,h*(wide?2:1),pink,3)
    if(v>=10)track(c,[[x+8.5*h,y+h*.5],[x+8.5*h,y+h*14.5]],z,aqua,4)
    duo(c,'距離最近的冰格','Nearest ice centre',874,198)
    text(c,'r = '+radius.toFixed(2)+' px',874,272,42,gold)
    const {lr,tb}=g.stats.resolvableThroat
    for(const [j,d] of [lr,tb].entries()){
      const yy=347+j*60
      text(c,j?'↕':'↔',668,yy,30,j?aqua:gold)
      rect(c,719,yy-9,340,18,shade)
      rect(c,719,yy-9,136*d,18,j?aqua:gold)
      text(c,d,1094,yy,29)
    }
    path(c,[[923,324],[923,435]],pink,4)
    text(c,'1.5 px',923,463,25,pink)
    if(v>=11)watermark(c,877,505,'兩向通過','Both pass')
  }
}
const channels=[throat(false),throat(true)]


function study(c,v){
  if(v<3){
    const input=camera({waterLevel:.1,boundaryNoise:0})
    const x=145,y=157,w=384
    const z=cut(v,.89,1.92)
    const g=v<1?input.a:camera({waterLevel:.1+Math.round(36*z)/100,boundaryNoise:0}).a
    map(c,g,x,y,w,v<1?1:cut(v,1.42,1.8),v<1?1:cut(v,1.78,2),.14)
    watermark(c,337,579,'教學底圖','Teaching field · 96²')
    duo(c,'正式測試原圖','Benchmark field',880,169)
    text(c,'512 × 512',880,254,52,blue)
    if(v<2){
      const coverage=g.stats.pondFraction
      text(c,'教學示例  ·  Demo',880,337,23,mute)
      text(c,'φ = '+coverage.toFixed(3),880,399,33,blue)
      rect(c,661,451,438,13,shade)
      rect(c,661,451,438*coverage,13,blue)
      compass(c,880,542,g.lr.length,g.tb.length,pulse(v))
    }else{
      text(c,'| φ̂ − φ* |',880,385,54)
      const x0=723,x1=1029,z=cut(v,2.01,2.79)
      path(c,[[722,508],[1030,508]],shade,3)
      dot(c,x0,508,10,blue)
      path(c,[[x0,508],[mix(x0,x1,z),508]],pink,4)
      dot(c,mix(x0,x1,z),508,10,gold)
      text(c,'φ*',x0,468,25,blue);text(c,'φ̂',x1,468,25,gold)
      watermark(c,880,572,'絕對誤差示意','Absolute error illustration')
    }
  }else if(v<6){
    const families=['Matérn','Germ–grain','Ising']
    for(let i=0;i<3;i++){
      const g=camera({fixture:[2,4,8][i]}).a
      const x=237+i*403,u=cut(v,[3,3.32,4.73][i],[3.47,3.89,5.29][i])
      fade(c,u,()=>{
        map(c,g,x-144,184,288,0,0,0)
        const pos=Math.min(.995,frac(v*.47+i*.25))
        const y=184+288*pos
        path(c,[[x-144,y],[x+144,y]],i===2?pink:gold,2)
        text(c,families[i],x,510,27,i===2?pink:blue)
      })
    }
    watermark(c,640,121,'三類教學底圖','Teaching fields · 96²')
    fade(c,cut(v,3.87,4.34),()=>{
      text(c,'探索  Discovery   n = 96',436,568,24,blue)
      text(c,'留出  Held out',1043,568,24,pink)
    })
  }else{
    const rows=['Matérn','Germ–grain','Ising']
    text(c,'3 × 48 × 6 = 864',640,123,38)
    const phase=cut(v,6,6.93)
    for(let i=0;i<3;i++){
      const y=238+99*i
      text(c,rows[i],227,y,26,i===2?pink:ink,'right')
      const n=Math.floor(cut(v,6.98,7.95)*47)
      for(let j=0;j<6;j++){
        const x=352+j*147,active=Math.floor(phase*18)>=i*6+j
        if(i===0)text(c,'0'+(j+1),x,172,22,mute)
        fade(c,active?1:.16,()=>{
          for(let k=0;k<48;k++){
            const q=v>=7&&v<8&&i===1&&k===n
            dot(c,x+(k%8-3.5)*13,y+(Math.floor(k/8)-2.5)*12,q?6:3.2,q?gold:i===2?pink:blue)
          }
          if(v>=8){
            const t=sat((v-8)/.96)*18
            const u=ease(t-i*6-j)
            fade(c,u,()=>frame(c,x-57,y-40,114,80,mute,2))
          }
        })
      }
    }
    if(v<9){
      watermark(c,640,552,v<7?'每組有四十八幅原圖':v<8?'同一原圖，六種觀測':'十八組獨立評核',
        v<7?'48 fields per group':v<8?'One field, six views':'18 separate checks')
    }else{
      const n=cut(v,9.96,10.27)
      for(const [i,title] of ['中位數  Median ≤ 0.02','第 90 百分位  P90 ≤ 0.05','未解  Failure ≤ 5%'].entries()){
        fade(c,i===2?n:1,()=>{
          const x=244+i*400
          rect(c,x-174,516,348,62,wine)
          text(c,title,x,547,23)
        })
      }
    }
  }
}
function results(c,v){
  if(v<4){
    const x=n=>326+1690*n
    for(const [i,d] of pooled.entries()){
      const y=205+i*61
      const q=cut(v,.09*i,.5+.095*i),r=cut(v,1.9+.06*i,2.57+.06*i)
      const col=i===0?gold:blue
      text(c,d[0]+'  '+d[1],284,y,22,col,'right')
      path(c,[[x(0),y],[x(.38),y]],shade,1.5)
      const end=mix(d[2],d[3],r)
      path(c,[[x(d[2]),y],[x(end),y]],col,3)
      if(r>.03){
        path(c,[[x(end),y-10],[x(end),y+10]],pink,5)
      }
      dot(c,x(d[2]*q),y,8*q,col)
      fade(c,q,()=>text(c,d[2].toFixed(4),1056,y,23,col))
      fade(c,r,()=>text(c,d[3].toFixed(4),1176,y,23,pink))
    }
    text(c,'中位數',1056,114,20,blue);text(c,'Median',1056,143,20,blue)
    text(c,'P90',1176,131,22,pink)
    for(let i=0;i<=7;i++){
      const k=i*.05
      text(c,k.toFixed(2),x(k),556,21,mute)
      path(c,[[x(k),524],[x(k),533]],mute,2)
    }
    dot(c,444,129,9,gold)
    text(c,'合併 864 疊  ·  864 stacks',632,130,24)
    const gate=cut(v,2.74,3.37)
    fade(c,gate,()=>{
      c.setLineDash([6,5])
      path(c,[[x(.05),161],[x(.05),525]],pink,3)
      c.setLineDash([])
      dot(c,x(.0666),205,16+3*pulse(v),pink,2)
    })
    if(v>1&&v<2)dot(c,x(.0144),205,16+3*pulse(v),gold,2)
    watermark(c,643,586,'成功估計的絕對誤差','Absolute error among resolved estimates')
  }else if(v<7){
    const z=cut(v,4,4.84),pass=cut(v,5.35,5.9)
    text(c,'Matérn   ·   +1 px   ·   n = '+displaced.n,640,126,35)
    for(let i=0;i<48;i++){
      const x=125+i%8*62,y=213+59*Math.floor(i/8)
      const f=sat(z*48-i)
      const hit=i<displaced.within05&&pass*5>i
      dot(c,x,y,18*f,hit?gold:wine)
      if(f===1)dot(c,x,y,18,hit?gold:pink,1.5)
      if(hit)dot(c,x,y,6,wine)
    }
    for(let i=0;i<2;i++){
      const x=790+260*i
      text(c,'≤ '+(i?'0.05':'0.02'),x,222,35,blue)
      const progress=i?pass:cut(v,4.75,5.15)
      fade(c,progress,()=>text(c,(i?'5':'0')+' / 48',x,299,44,i?gold:ink))
    }
    fade(c,cut(v,5.95,6.45),()=>{
      path(c,[[684,355],[1166,355]],shade,2)
      text(c,'中位數  Median',687,414,25,ink,'left')
      text(c,displaced.median.toFixed(5),1162,414,32,pink,'right')
      text(c,'P90',687,474,25,ink,'left')
      text(c,displaced.q90.toFixed(5),1162,474,32,pink,'right')
    })
    watermark(c,640,565,'直接法誤差按區間計數','Direct spanning · counts by error band')
  }else{
    text(c,'全部 18 組均通過  ·  Passing all 18 groups',640,137,28)
    for(const [i,d] of pooled.entries()){
      const x=261+378*(i%3),y=269+143*Math.floor(i/3)
      const u=cut(v,7+i*.09,7.29+i*.09)
      duo(c,d[0],d[1],x+30,y,i?mute:gold,25)
      const x0=x-95
      dot(c,x0,y,27,pink,2)
      for(const sign of [-1,1])track(c,[[x0-11,y-sign*11],[x0+11,y+sign*11]],u,pink,4,false)
    }
    fade(c,cut(v,7.49,7.95),()=>text(c,'0 / 6',640,539,46,pink))
  }
}
function mosaicPair(c,v){
  if(v<3){
    watermark(c,640,124,'共同範圍示意','Common domain · schematic')
    const u=cut(v,.25,1.52),w=292
    const poly=[[-.98,-.34],[-.53,-.96],[.4,-.78],[.82,-.47],[.99,-.08],[.47,.87],[-.46,.98],[-.93,.28]]
    const a=423-178*(1-u),b=423+178*(1-u)
    for(let k=0;k<2;k++){
      const x=k?b:a,y=k?378:318
      const rim=poly.map(([xx,yy])=>[x+xx*w*.495+(k?23:-23),y+yy*w*.496])
      fade(c,.3,()=>path(c,rim,k?pink:blue,1,true))
      path(c,[...rim,rim[0]],k?pink:blue,2.5)
      if(k===0){
        c.save();path(c,rim,blue,0.1);c.closePath();c.clip()
        const r=poly.map(([xx,yy])=>[b+xx*w*.495+23,378+yy*w*.496])
        path(c,r,gold,.1);c.closePath();c.clip()
        const n=Math.floor(14*cut(v,.8,1.72))
        for(let i=0;i<n;i++)for(let j=0;j<14;j++)rect(c,286+j*20,214+i*20,18,18,gold)
        c.restore()
      }
    }
    duo(c,'兩日均有分類','Classified on both dates',949,224)
    fade(c,cut(v,1.1,1.82),()=>text(c,'71,875',949,340,59,gold))
    fade(c,cut(v,1.93,2.5),()=>{
      text(c,'≈ 3.427 m',949,433,36,blue)
      text(c,'每格  ·  per cell',949,484,23,mute)
    })
    text(c,'MOSAiC   ·   2020',640,568,27)
  }else if(v<7){
    text(c,'MOSAiC  2020   ·   71,875',640,118,27,ink)
    for(const [i,d] of mosaic.entries()){
      const x=332+i*616,z=cut(v,3+i,3.69+i)
      fade(c,z,()=>{
        text(c,d[0]+'  ·  '+d[1],x,184,26)
        dot(c,x,329,102,shade,21)
        c.beginPath();c.arc(x,329,102,-tau/4,-tau/4+tau*d[2]*z);c.strokeStyle=blue;c.lineWidth=21;c.stroke()
        text(c,(100*d[2]).toFixed(2)+'%',x,311,36,blue)
        compass(c,x,378,d[6],d[7],pulse(v))
        text(c,'β₀  '+d[3]+'     β₁  '+d[4]+'     χ  '+d[5],x,494,25,ink)
      })
    }
    if(v>=5){
      const u=cut(v,5,5.7)
      path(c,[[483,323],[483+94*u,323]],mute,2)
      path(c,[[797,323],[797-94*u,323]],mute,2)
      text(c,'?',640,323,59,pink)
    }
    watermark(c,640,565,'航空觀測摘要','Aerial survey summaries · Fuchs & Birnbaum')
  }else{
    transport(c,3.22+(v-7)*1.95)
  }
}
const story=[opening,topology,observation,methods,study,results,mosaicPair]
export function draw(ctx,s){
  ctx.save()
  ctx.lineCap='round';ctx.lineJoin='round'
  if(s.params)cameraPair(ctx,0,s.params)
  else story[s.chapter](ctx,s.cue+s.u)
  ctx.restore()
}
