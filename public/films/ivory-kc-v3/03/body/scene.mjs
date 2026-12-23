// One pixel, two ponds. Logical cue time belongs to the soundtrack, never to a HUD.
import {camera,lab,before,masks,spare,gap,pooled,displaced,mosaic} from './data-story.mjs'
import {sat,mix,S,V,range,turn,point,timeline,nested,plus,demos,family,perimeters,spans,gauges,cell,snap,loops,soften,centres,vote,disk,score,shifted,rankField} from './data-motion.mjs'
export {lab}
export const nativePalette=true
const paper='#FBF6E9',snow='#FFFCF2',ink='#231F23',muted='#5E5256',wine='#7A1E3A',ruby='#A12B4B',gold='#875607',sun='#FFDE78',
  blue='#155C8A',deep='#103E65',water='#2079A2',tide='#6DB4CA',aqua='#B3F1E4',ice='#E1ECEB',teal='#086C70',rim='#93BABD'
const E=(t,a,b,c,d)=>S(t,a,b)*(1-S(t,c,d))
const offset=(p,x,y)=>[p[0]+x,p[1]+y]
const pi=Math.PI
function veil(c,a,f){if(a<=.00001)return;c.save();c.globalAlpha*=sat(a);f();c.restore()}
function text(c,label,p,k=32,col=ink,align='center',w=600,font='Microsoft JhengHei'){
  c.fillStyle=col;c.font=w+' '+k+'px "'+font+'","Cambria Math","Segoe UI Symbol",Arial,sans-serif';c.textBaseline='middle';c.textAlign=align
  c.fillText(String(label),p[0],p[1])
}
function math(c,t,p,k=36,col=wine,align='center'){text(c,t,p,k,col,align,400,'Cambria Math')}
function duo(c,zh,en,p,col=muted,k=24){text(c,zh+'  '+en,p,k,col)}
function circle(c,p,r,col,w=0,a=0,b=turn){
  if(!(r>0))return
  c.beginPath();c.arc(...p,r,a,b)
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function path(c,pts,col,w=3,close=false){
  if(pts.length<2)return
  c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
  if(close)c.closePath()
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function dash(c,p,col=muted,w=2,d=[7,7]){c.setLineDash(d);path(c,p,col,w);c.setLineDash([])}
function part(p,u){
  if(!p.length)return []
  const v=sat(u)*(p.length-1),i=Math.floor(v),out=p.slice(0,i+1)
  if(i<p.length-1)out.push(V(p[i],p[i+1],v-i))
  return out
}
function trace(c,pts,u,col=wine,w=4,tip=0){
  if(u<=0||!pts.length)return
  const p=part(pts,u);path(c,p,col,w)
  if(tip)circle(c,p.at(-1),tip,col)
  return p.at(-1)
}
function witness(c,pts,u,h=true,w=6){
  if(!pts?.length||u<=0)return
  const r=part(pts,u),col=h?sun:aqua
  path(c,r,h?wine:deep,w+4);path(c,r,col,w)
  circle(c,r.at(-1),w+3,h?wine:deep);circle(c,r.at(-1),w+.4,col)
}
function arrow(c,a,b,col=wine,w=3,r=12){
  const t=Math.atan2(a[1]-b[1],a[0]-b[0])
  path(c,[a,b],col,w);path(c,[point(b,t-.54,r),b,point(b,t+.54,r)],col,w)
}
function under(c,p,col=wine,r=13){circle(c,p,r+3,snow);circle(c,p,r,col)}
function dip(c,p,q,r,s,t){
  const f=S(t,0,1),x=V(V(p,q,f),V(q,r,f),f),y=V(V(q,r,f),V(r,s,f),f)
  return V(x,y,f)
}
function hull(x,y,w,h=w,angle=0,shear=0,n=13){
  const ca=Math.cos(angle),sa=Math.sin(angle)
  const f=([i,j])=>{const u=(i/n-.5)*w+(j/n-.5)*shear,v=(j/n-.5)*h;return [x+u*ca-v*sa,y+v*ca+u*sa]}
  f.n=n;f.w=w;f.h=h;f.x=x;f.y=y;return f
}
const quad=(P,x=0,y=0,w=P.n,h=w)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(P)
function block(c,P,x,y,w,h,col,stroke=0){path(c,quad(P,x,y,w,h),col,stroke,true)}
function tile(c,P,x,y,r,col,w=0){block(c,P,x-r/2,y-r/2,r,r,col,w)}
function lattice(c,P,a=1,k=1){
  if(a<=0)return
  const n=P.n
  veil(c,a,()=>{
    c.beginPath()
    for(let i=0;i<=n;i+=k){
      c.moveTo(...P([i,0]));c.lineTo(...P([i,n]));c.moveTo(...P([0,i]));c.lineTo(...P([n,i]))
    }
    c.strokeStyle=rim;c.lineWidth=n<42?1.3:.8;c.stroke()
  })
}
function map(c,P,g,col=water,grid=.42,alpha=1,pad=ice){
  veil(c,alpha,()=>{
    if(pad)block(c,P,0,0,P.n,P.n,pad)
    const k=P.n/g.n
    c.beginPath()
    for(const [x,y,j] of g.runs){
      const a=quad(P,x*k,y*k,j*k,k)
      c.moveTo(...a[0]);c.lineTo(...a[1]);c.lineTo(...a[2]);c.lineTo(...a[3]);c.closePath()
    }
    c.fillStyle=col;c.fill()
    lattice(c,P,grid)
  })
}
function coast(c,P,g,u=1,col=deep,w=2){
  for(const p of loops(g))trace(c,p.map(P),u,col,w)
}
function route(c,P,g,u=1,v=1,w=6){
  witness(c,g.lr.map(P),u,true,w+1.5)
  witness(c,g.tb.map(P),v,false,w-1)
}
function pointer(c,p,v,col=wine){
  const h=V(p,v,.65);h[1]=v[1]
  path(c,[p,h,v],col,2.5);under(c,p,col,4)
}
// The same coast transforms to a square, then back into the surveyed floe.
const floe=[[.43,.36],[3.15,.08],[4.68,.55],[5.05,.21],[8.1,-.04],[9.3,.6],[10.98,.34],[12.34,1.02],[12.75,3.4],[13.6,4.82],[13.47,6.91],[12.99,7.19],[13.36,8.78],[12.84,11.8],[11.03,12.34],[10.67,12.17],[9.34,12.84],[7.54,12.42],[5.88,13.06],[3.4,12.48],[2.63,12.81],[.09,11.37],[-.46,9.41],[-.04,8.7],[-.65,7.03],[-.17,4.3],[.6,3.4],[.21,2.07]]
const square=floe.map(([x,y])=>{
  const t=6.5/Math.max(Math.abs(x-6.5),Math.abs(y-6.5));return [6.5+(x-6.5)*t,6.5+(y-6.5)*t]
})
for(const [i,v] of [[0,[0,0]],[7,[13,0]],[13,[13,13]],[21,[0,13]]])square[i]=v
const floeEdges=(P,t=0)=>floe.map((p,i)=>P(V(p,square[i],t)))
const crevices=[[[.43,.36],[1.24,1.99],[2.36,2.13],[2.67,3.1]],[[1.24,1.99],[1.07,3],[.76,3.8]],[[4.68,.55],[5.2,1.23],[5.12,2.63]],[[10.98,.34],[11.39,1.68],[11.1,2.3],[11.56,3.5]],[[2.63,12.81],[3.24,10.93],[4.25,10.08]],[[3.24,10.93],[2.12,10.71]],[[9.34,12.84],[10.54,10.2],[12,9.66]],[[10.54,10.2],[9.98,9.52]]]
const banks=loops(masks[0]).map(p=>({p,s:soften(p,4)}))
function aerial(c,P,t,melt=1){
  const perimeter=floeEdges(P,t)
  veil(c,1-t,()=>{
    for(const [k,col] of [[1.18,'#D6E8E8'],[1.11,'#8DB9C6'],[1.065,'#478FA8'],[1.028,blue]]){
      const f=hull(P.x,P.y,P.w*k,P.h*k,-.013*(k-1),0)
      path(c,floeEdges(f),col,0)
    }
  })
  path(c,perimeter,ice,0)
  veil(c,1-t,()=>{
    path(c,perimeter.map(p=>V([P.x,P.y],p,.973)),snow,0)
    for(const p of crevices)path(c,p.map(P),rim,2)
  })
  for(const [i,{p,s}] of banks.entries()){
    const origin=i?[9.96,6.15]:[3.1,6]
    const a=p.map((v,j)=>V(V(origin,s[j],melt),v,t))
    for(const [r,col] of [[1,'#6EB4C9'],[.91,'#3389AF'],[.78,water],[.59,blue],[.37,deep]]){
      const d=a.map(v=>P(V(origin,v,mix(r,1,t))))
      veil(c,r===1?1:1-t,()=>path(c,d,col,0))
    }
    veil(c,t,()=>path(c,a.map(P),water,0))
    path(c,a.map(P),blue,2,true)
  }
  lattice(c,P,t*.63)
}

// 0–20. Water first moves as a conserved square. Later it grows monotonically.
function transfer(c,P,t,ghost=0){
  const a=P(cell(spare)),b=P(cell(gap)),v=dip(c,a,offset(a,130,-64),offset(b,54,-74),b,t)
  const h=P.w/13,w=h*(1+.17*Math.sin(pi*t))
  veil(c,ghost,()=>{dash(c,[...quad(P,3,2,1),P([3,2])],wine,2);dash(c,range(26,i=>dip(c,a,offset(a,130,-64),offset(b,54,-74),b,i/25)),wine,2)})
  c.save();c.translate(...v);c.rotate(.23*Math.sin(pi*t));c.fillStyle=blue;c.fillRect(-w/2,-w/2,w,w)
  c.strokeStyle=sun;c.lineWidth=4;c.strokeRect(-w/2+1,-w/2+1,w-2,w-2);c.restore()
  return v
}
const horizontal=range(13,i=>[i+.5,6.5])
function opener(c,q){
  const fly=S(q,0,2.74),flat=S(q,1.67,2.65),shift=S(q,2.6,3.41),near=E(q,6.42,7.86,7.92,8.58)
  const P=hull(640-165*shift+166*near,320-15*shift,mix(1010,525,fly)+180*near,mix(454,525,fly)+180*near)
  if(q<2.65)aerial(c,P,flat,.62+.38*S(q,.72,1.95))
  else map(c,P,before,water,.62)
  if(q>2.56){
    const t=S(q,4.02,4.69),e=S(q,7.34,8.23)
    const mark=transfer(c,P,t,E(q,3.5,4,4.72,5.1))
    veil(c,E(q,2.63,3.14,4.11,4.4),()=>{
      tile(c,P,6.5,6.5,1.03,wine,3)
      circle(c,mark,P.w/13*(1.98-S(q,3.36,3.89)),wine,3)
      pointer(c,offset(mark,42,-9),[812,140])
      math(c,'1 px',[903,140],44)
    })
    veil(c,E(q,2.95,3.4,6.57,7.1),()=>{
      math(c,'φ = 47 / 169',[976,280],49,blue)
      veil(c,S(q,5.87,6.32),()=>{math(c,'Δφ = 0',[976,351],50,wine);math(c,'β₀   2 → 1',[976,445],43,blue)})
    })
    veil(c,E(q,6.86,7.42,8.06,8.4),()=>{tile(c,P,6.5,6.5,1.03,ice);tile(c,P,6.5,6.5,1.03,wine,3);math(c,'?',P([6.5,6.5]),45)})
  }
  const h=horizontal.map(P)
  veil(c,E(q,2.05,2.23,4.32,4.71),()=>{
    witness(c,h.slice(0,6),S(q,2.11,2.84))
    witness(c,h.slice(7).reverse(),S(q,2.46,3.12))
    veil(c,1-S(q,3.08,3.35),()=>math(c,'?',P([6.5,6.5]),34))
  })
  veil(c,1-S(q,6.81,7.31),()=>witness(c,h,S(q,4.61,5.64),true,8))
  veil(c,E(q,6.8,7.31,7.91,8.38),()=>{
    for(const [dx,dy] of [[-1,-1],[-1,1],[1,-1],[1,1]]){
      const a=P([6.5+dx*1.76,6.5+dy*1.76])
      path(c,[offset(a,-dx*27,0),a,offset(a,0,-dy*27)],wine,4)
    }
  })
}
function intro(c,q){
  if(q<8.35)opener(c,q)
  // A magnified 2-by-2 window isolates the single corner convention.
  const lens=E(q,8.17,9.09,10.59,11.12)
  if(q<11.15){
    const P=hull(475+111*lens,305-89*lens,525+1672*lens)
    const clip=mix(525,338,lens)*13/P.w,cx=mix(6.5,6,lens),cy=mix(6.5,7,lens)
    veil(c,S(q,8.18,8.35),()=>{
      const [x,y]=P([cx-clip/2,cy-clip/2]),size=P.w*clip/13
      c.save();c.beginPath();c.rect(x,y,size,size);c.clip()
      map(c,P,before,water,.72)
      const born=E(q,8.52,8.94,10.55,11.01)
      tile(c,P,6.5,7.5,born*.998,water)
      c.restore()
      veil(c,lens,()=>{
        const a=P([5.5,6.5]),b=P([6.5,7.5]),h=P([6,7])
        const f=S(q,8.98,9.71)
        for(const u of [a,b]){path(c,[u,V(u,h,f*.72)],sun,6);circle(c,V(u,h,f*.72),9,sun)}
        veil(c,E(q,9.2,9.65,9.91,10.19),()=>{circle(c,h,25,paper);math(c,'?',h,41)})
        witness(c,[P([5.5,7.5]),h,P([6.5,6.5])],S(q,10,10.56),false,7)
        const rw=V([923,340],[958,340],S(q,9,10.53))
        for(let i=0;i<8;i++){
          const a=i*turn/8,v=point(rw,a,98)
          const draw=S(q,9.72+i*.031,10.17+i*.031)
          if(!draw)continue
          path(c,[rw,V(rw,v,draw)],i%2?teal:blue,3)
          circle(c,V(rw,v,draw),i%2?8:11,i%2?teal:blue)
        }
        circle(c,rw,13*S(q,9.6,9.99),wine)
        veil(c,S(q,9.86,10.23),()=>{
          duo(c,'水','Water   4',[rw[0],188],blue,27);duo(c,'冰','Ice   8',[rw[0],488],teal,27)
        })
      })
    })
  }
  if(q>=10.91)veil(c,S(q,10.91,11.15),()=>counts(c,q))
}
function growth(c,P,z){
  const k=Math.min(18,Math.floor(z)),g=nested[k]
  map(c,P,g,water,.6)
  if(k<18){
    const j=nested[k+1].mask.findIndex((v,i)=>v&&!g.mask[i]),p=cell(j)
    tile(c,P,...p,.99*(z-k),blue)
  }
  return g
}
function counts(c,q){
  const z=S(q,11.95,12.53)+5*S(q,12.66,13.74)+6*S(q,15.79,16.65)+6*S(q,16.61,17.57)
  const lens=E(q,13.22,14.53,15.63,16.68),r=S(q,18.94,20.22)
  const P=hull(475-108*lens-135*r,305-64*lens,525+206*lens-89*r)
  const g=growth(c,P,z),{beta0:x,beta1:y,chi:h}=g.stats
  for(const [i,p] of [[0,[3.2,6.1]],[1,[9.8,6.1]]]){
    const v=S(q,11.02+i*.26,11.48+i*.26)*(i?1-S(q,12.39,12.58):1),o=P(V(p,[6.5,6.5],S(q,12.28,12.87)))
    veil(c,v*(1-S(q,12.5,13)),()=>{circle(c,o,26,snow);math(c,i?'2':'1',o,36,blue)})
  }
  veil(c,E(q,11.27,11.66,12.04,12.35),()=>{
    for(const line of loops(before))trace(c,line.map(P),S(q,11.26,12.09),wine,3,4)
  })
  const a=P([6.5,8])
  veil(c,E(q,13.75,14.06,15.98,16.21),()=>{
    const special=[[5,7],[6,7],[7,7],[7,8],[7,9],[6,9],[5,9],[5,8],[5,7]].map(P)
    trace(c,special,S(q,13.65,14.36),wine,4,5)
    circle(c,a,22,paper);math(c,'1',a,30)
  })
  veil(c,E(q,14.23,14.66,15,15.29),()=>trace(c,[[9.5,10.5],[10.5,11.5],[11.5,12.5],[12,13]].map(P),S(q,14.4,14.93),teal,5,7))
  const l=S(q,14.77,15.46)
  veil(c,E(q,11.02,11.31,17.08,17.43),()=>{
    const px=mix(974,912,l),py=mix(227,297,l)
    math(c,'β₀', [px-53,py],48,blue);math(c,x,[px-53,py+65],51,blue)
    veil(c,S(q,13.52,14.07),()=>{
      const py2=mix(397,297,l);math(c,'β₁',[px+56,py2],48,wine);math(c,y,[px+56,py2+65],51,wine)
    })
    veil(c,l,()=>{
      math(c,'−',[px+1,py],43,ink);math(c,'−',[px+1,py+65],43,ink)
      math(c,'= χ',[px+151,py],46,ink);math(c,'= '+h,[px+151,py+65],46,ink)
    })
  })
  route(c,P,g,S(q,12.46,13.11)*(1-E(q,13.28,13.62,16.2,16.91)),S(q,17.33,17.96))
  veil(c,E(q,17.44,17.91,19.47,19.99),()=>{
    math(c,'φ* = 64 / 169',[974,282],43)
    veil(c,E(q,17.77,18.11,18.8,19.08),()=>{for(const p of snap(masks[18]).slice(0,Math.round(64*S(q,17.78,18.77))))circle(c,P(p),3,sun)})
    veil(c,S(q,18.21,18.82),()=>math(c,'≈ 0.379',[974,354],45,blue))
    veil(c,S(q,19.01,19.34),()=>duo(c,'流速未知','Speed unknown',[974,447],muted,24))
  })
}

// 20–27. The second mask peels off the first one. At each sampling change
// a scan front separates the two exact grids, with no interpolated topology.
function pair(c,q,params){
  const fixed=!!params,src=fixed?camera(params):demos[0]
  const open=fixed?1:S(q,20.01,20.91),voteZoom=fixed?0:S(q,25.65,26.48),shift=fixed?0:S(q,26.56,26.98)
  const mag=E(q,21.82,22.6,22.81,23.53),w=436+mag*28+16*open
  const x0=mix(340,329,open)-105*voteZoom-506*shift,x1=mix(340,951,open)-93*voteZoom-218*shift
  const x=[x0,x1],y=299,w1=w+voteZoom*42+22*shift
  const U=hull(x0,y,w-109*voteZoom,w-109*voteZoom,0,0,96)
  const show=fixed?1:S(q,19.54,20.42)
  if(!fixed&&q<20.42){
    c.save();c.beginPath();c.rect(0,0,1280,Math.max(0,598*(1-show)));c.clip()
    counts(c,q);c.restore()
  }
  if(!fixed){
    c.save();c.beginPath();c.rect(0,598*(1-show),1280,607);c.clip()
  }
  const phases=fixed?[]:[23.16,24.02,25.04],ix=phases.filter(a=>q>a).length
  const previous=ix?demos[ix-1].b:src.b,current=ix?demos[ix].b:src.b
  const sweep=ix?S(q,phases[ix-1],phases[ix-1]+.55):1
  const l=fixed?1:S(q,20.85,21.55),v=fixed?1:S(q,21.16,21.9)
  const growth=ix?S(q,phases[ix-1]+.35,phases[ix-1]+.95):1
  function field(P,g,i,l,v){
    map(c,P,g,water,P.n>64?.14:P.n>24?.3:.74)
    route(c,P,g,l,v,P.n>48?4.7:6.4)
    if(!fixed&&q>21.78&&q<23.29)veil(c,E(q,21.78,21.96,22.74,23.29),()=>{
      const a=centres(g)
      for(const [j,{p,count}] of a.entries()){
        const u=S(q,21.78+.75*j/a.length,22.03+.75*j/a.length),r=Math.min(17,7+Math.sqrt(count)*.25)
        if(!u)continue
        circle(c,P(p),r*u+1,paper,4);circle(c,P(p),r*u,wine,3)
        circle(c,P(p),3,wine)
      }
    })
  }
  field(U,src.a,0,l,v)
  const right=g=>hull(x1,y+3*shift,w1+134*shift,w1,0,0,g.n)
  if(open>0)veil(c,Math.min(1,open*2.5),()=>{
    if(sweep<1)field(right(previous),previous,1,1,1)
    c.save();c.beginPath();c.rect(x1-w1/2-10,y-w1/2-10,w1+20,(w1+20)*sweep);c.clip()
    field(right(current),current,1,l*growth,v*growth);c.restore()
    if(sweep<1)path(c,[[x1-w1/2,y+(sweep-.5)*w1],[x1+w1/2,y+(sweep-.5)*w1]],wine,4)
  })
  veil(c,S(open,.58,.87)*(1-voteZoom),()=>{
    for(const [i,g] of [src.a,sweep<.5?previous:current].entries()){
      const p=x[i]
      const title=i?'觀測  Observed':'原圖  Latent'
      text(c,title+'   '+g.n+' × '+g.n,[p,42],26,i?wine:blue)
      const f=(g.stats.pondFraction*100).toFixed(2)+'%'
      const mass=mag>0&&!fixed?Math.min(centres(g).length,Math.max(0,Math.floor(centres(g).length*(q-21.78)/.75)+1)):g.stats.beta0
      const label=fixed?'φ  '+f+'      β₀  '+mass+'       β₁  '+g.stats.beta1+'      χ  '+g.stats.chi:
        mag>.5?'β₀  =  '+mass:'φ  =  '+f
      veil(c,sweep<1&&i?Math.abs(2*sweep-1):1,()=>math(c,label,[p,566],fixed?28:mag>.5?39:33,mag>.5?wine:blue))
    }
    if(!fixed)veil(c,E(q,22.87,23.15,25.47,25.78),()=>{
      math(c,'ε = '+(.02*(1-S(q,23.07,23.33))).toFixed(2),[640,182],28,wine)
      duo(c,'雜訊','Noise',[640,226],muted,21)
      if(q>24.04){
        for(const [j,ok] of [current.stats.spanning.lr,current.stats.spanning.tb].entries()){
          const a=[640,323+j*99],b=j?[0,31]:[33,0],d=offset(a,...b)
          const m=offset(a,-b[0],-b[1])
          const u=j?v:growth
          arrow(c,m,V(m,d,u),ok?blue:wine,3,11)
          if(!ok){circle(c,a,16,paper);path(c,[offset(a,-11,11),offset(a,11,-11)],wine,5)}
        }
      }
    })
  })
  if(!fixed&&voteZoom>0)veil(c,voteZoom*(1-S(q,26.47,26.71)),()=>{
    const T=right(current)
    const labelX=(x0+(w-109*voteZoom)/2+x1-(w1+134*shift)/2)/2
    // Two adjacent cells on row 6 straddle the same 50% cutoff.
    const i=q<26.35?4:5,j=6
    const r=S(q,26.22,26.48),k=mix(4,5,r)
    for(const [M,n] of [[U,12],[T,1]]){
      block(c,M,k*n,j*n,n,n,paper,7);block(c,M,k*n,j*n,n,n,wine,3)
    }
    const a=U([(k+1)*12,(j+.5)*12]),b=T([k,j+.5])
    dash(c,[a,b],wine,2)
    math(c,'½',[labelX,232],52,wine)
    math(c,(vote(8,i,j)*100).toFixed(1)+'%',[labelX,314],34,blue)
    text(c,i===4?'冰  Ice':'水  Water',[labelX,376],25,wine)
    veil(c,S(voteZoom,.65,1),()=>duo(c,'模糊後平均','Blurred mean',[x0,531],muted,22))
  })
  if(!fixed)c.restore()
}
// 27–32. Pixels become height samples. Intersect both peaks with one moving
// level, then separate the paired observations and dilate on the square grid.
function scores(c,q){
  const rise=S(q,27.16,27.95),join=S(q,28.98,29.86),split=S(q,29.83,30.65),out=S(q,31.52,32.28)
  const width=mix(650,434,split)+44*join-44*split-122*out
  const slope=(rise-join),P=hull(640-285*split+55*out,302+103*slope, width, mix(516,190,slope)-82*split-224*out,0,153*slope+74*out)
  const h=217*slope,cut=mix(.86,.5,S(q,29.18,29.93)),classification=S(q,28.96,29.28)
  const blur=S(q,27.91,28.27),sample=S(q,28.21,28.46),noise=S(q,28.39,28.68)
  const values=range(169,i=>score(i%13,Math.floor(i/13),blur,sample,noise))
  function terrain(P,expand){
    block(c,P,0,0,13,13,ice);lattice(c,P,.47)
    const row=(j,i)=>offset(P([i+.5,j+.5]),0,-h*values[13*j+i])
    if(slope>0){
      for(let j=0;j<12;j++){
        const p=range(13,i=>row(j,i)),b=range(13,i=>row(j+1,i))
        for(let i=0;i<12;i++){
          const a=[p[i],b[i],b[i+1],p[i+1]]
          path(c,a,ice,0)
          veil(c,.28+.72*values[13*j+i],()=>path(c,a,blue,0))
          path(c,a,'#96C9D7',1.25,true)
        }
      }
      veil(c,S(q,28.08,28.47)*slope,()=>{for(let j=0;j<13;j++)for(let i=0;i<13;i++)circle(c,row(j,i),2.8,snow)})
      veil(c,S(q,28.89,29.26)*slope,()=>{
        const a=quad(P).map(p=>offset(p,0,-h*cut))
        path(c,a,'#A12B4B38',0);path(c,a,ruby,2.5,true)
      })
    }
    if(slope<1)for(let j=0;j<13;j++)for(let i=0;i<13;i++){
      const k=j*13+i,z=values[k],a=mix(z,+(z>=cut),classification)
      veil(c,a*(1-slope),()=>tile(c,P,i+.5,j+.5,.981,water))
      if(expand&&z<cut&&shifted[k]>=cut)tile(c,P,i+.5,j+.5,expand*.98,wine)
    }
  }
  if(q<27.4){c.save();c.beginPath();c.rect(0,0,1280,609*S(q,26.81,27.3));c.clip()}
  terrain(P,0)
  if(q<27.4)c.restore()
  const R=hull(P.x+570*split-55*out,P.y,P.w,P.h,0,74*out)
  if(split>0)veil(c,1-out,()=>{
    c.save();c.beginPath();c.rect(640,0,649,601);c.clip();terrain(R,S(q,30.55,31.31));c.restore()
    witness(c,horizontal.map(R),S(q,31.26,31.94),true,7)
    veil(c,S(split,.6,1),()=>{duo(c,'原邊界','Matched view',[P.x,565],blue,24);math(c,'+1 px',[R.x,565],40)})
  })
  veil(c,E(q,27.13,27.6,28.93,29.16),()=>{
    const a=offset(P([2.5,6.5]),0,-h*.93)
    pointer(c,a,[225,121],wine)
    duo(c,'分數','Score',[163,87],wine)
    const tags=[['模糊','Blur'],['取樣','Sample'],['雜訊','Noise'],['邊界','Edge'],['裁切','Crop']]
    for(const [i,[z,e]] of tags.entries())veil(c,E(q,27.93+i*.19,27.97+i*.19,28.08+i*.19,28.12+i*.19),()=>duo(c,z,e,[1084,116],blue))
    const crop=E(q,28.49,28.91,28.98,29.31)
    if(crop)veil(c,crop,()=>block(c,P,.2,.2,12.6,12.6,wine,3))
  })
  veil(c,E(q,29.01,29.21,29.92,30.16),()=>math(c,'s ≥ '+cut.toFixed(2),[148,297],39))
  veil(c,E(q,27.18,27.53,29.71,30.08),()=>duo(c,'示意','Schematic',[1116,551],muted,21))
}

// 32–40. Lower cutoffs fan out from the last view. Follow one layer to the
// fraction axis, a single perimeter to D, and Euler events to lifetimes.
function layers(c,q){
  const fly=S(q,31.98,32.79),pull=S(q,32.86,33.75),dots=S(q,33.65,34.48)
  const spot=i=>[170+928*gauges[i],339]
  for(const i of [4,3,2,1,0]){
    const g=[before,masks[1],masks[6],masks[12],masks[18]][i],active=i===4
    const at=[mix(410,449,fly)+(i-2)*72*fly+(active?345*pull:-93*pull),mix(302,301,fly)+(i-2)*88*fly]
    const v=V(at,spot(i),dots),k=1-dots
    const P=hull(...v,(312+92*fly)*k,(127+317*pull*+active)*k,0,(74+7*fly-81*pull*+active)*k)
    // Extract the spanning layer in front. The other four remain in order.
    const h=active?S(q,32.91,33.62):0
    const drawAt=active?hull(v[0]+57*h,v[1]-167*h,(312+92*fly)*k,(127+317*pull)*k,0,81*(1-pull)*k):P
    veil(c,S(q,32.05+i*.044,32.32+i*.044)*k,()=>{
      map(c,drawAt,g,water,.2)
      block(c,drawAt,0,0,13,13,active?wine:rim,active?3:1.8)
      route(c,drawAt,g,S(q,32.71+i*.08,33.35+i*.07),active?S(q,33.27,33.8):0,4)
    })
    if(dots>0)veil(c,dots,()=>under(c,v,i===2?wine:blue,i===2?15:10))
  }
  veil(c,E(q,32.21,32.65,33.08,33.36),()=>{math(c,'φ* = ?',[999,271],56);duo(c,'六種方法','Six methods',[999,361],muted,25)})
  veil(c,E(q,33.37,33.69,33.83,34.08),()=>math(c,'64 / 169',[974,572],35))
  veil(c,E(q,34.23,34.54,34.73,35.09),()=>{
    path(c,[[161,339],[1134,339]],muted,2)
    math(c,'φ*',[1175,339],35)
    for(let i=0;i<5;i++){
      const v=spot(i)
      under(c,v,i===2?wine:blue,i===2?15:10)
      math(c,gauges[i].toFixed(2),offset(v,0,i%2?58:-58),i===2?39:26,i===2?wine:blue)
    }
    duo(c,'例子中位數','Example median',[595,166],wine,27)
    trace(c,[[587,208],[587,251]],S(q,34.44,34.82),wine,3,5)
  })
}
const cells=perimeters.map(snap)
function shape(c,q){
  const a=S(q,34.71,35.09),b=S(q,35.15,35.79),lift=S(q,35.78,36.51),roll=S(q,36.52,37.23)
  const p=V([588,339],[514,300],a),step=(12+52*a)*(1-.31*lift)
  const P=([x,y])=>[p[0]-222*lift+step*x,p[1]+step*y]
  const compact=([x,y])=>P([x-2,y-2]),rough=([x,y])=>P([x-2.5,y-2.5])
  veil(c,a*(1-roll),()=>{
    for(let i=0;i<16;i++){
      const pt=V(compact(cells[0][i]),rough(cells[1][i]),b)
      c.fillStyle=water;c.fillRect(pt[0]-step/2+1,pt[1]-step/2+1,step-2,step-2)
    }
    const p0=loops(perimeters[0])[0],p1=loops(perimeters[1])[0]
    trace(c,p0.map(compact),S(q,34.92,35.24),b?rim:wine,4)
    veil(c,b,()=>trace(c,p1.map(rough),S(q,35.43,35.99),wine,5,6))
    veil(c,1-lift,()=>{
      math(c,'A = 16',[898,233],46,blue)
      math(c,'P = '+(p0.length-1)+(b>.88?' → '+(p1.length-1):''),[898,333],45)
    })
    veil(c,lift,()=>{
      math(c,'P ∝ A',[269,524],41,blue);math(c,'D / 2',[354,503],27,blue)
    })
  })
  const sig=x=>1/(1+Math.exp(-12*(x-.5)))
  const curve=x=>[516+595*x,435-256*sig(x)]
  const dx=1/225,m=S(q,35.98,36.66)
  const u=mix(.07,.5,S(q,36.22,36.89)),v=curve(u)
  const axis=mix(466,371,roll)
  veil(c,lift,()=>{
    path(c,[[489,130],[489,axis],[1160,axis]],muted,2.5)
    math(c,'φ',[1189,axis],34)
    veil(c,1-roll,()=>{
      math(c,'D',[489,96],35,blue);trace(c,range(226,i=>curve(dx*i)),m,blue,5)
      const slope=-256*12*sig(u)*(1-sig(u))/595
      veil(c,S(q,36.14,36.48),()=>{
        path(c,[offset(v,-117,-117*slope),offset(v,117,117*slope)],wine,4);under(c,v,wine,9)
        duo(c,'最陡處','Steepest',[840,537],wine,25)
      })
    })
  })
}
function euler(c,q){
  const a=S(q,36.59,37.22),z=18*S(q,37,37.91),b=S(q,37.7,38.5)
  const P=hull(265,303,322-273*b)
  const f=i=>[518+33*i,371-89*nested[i].stats.chi]
  veil(c,S(a,.68,1)*(1-b),()=>{
    const g=growth(c,P,z)
    math(c,'χ = '+g.stats.chi,[265,534],42,wine)
    if(q>=37.23){path(c,[[489,130],[489,371],[1160,371]],muted,2.5);math(c,'φ',[1189,371],34)}
    math(c,'χ',[488,95],35)
    const k=Math.floor(z)
    for(let i=0;i<=k;i++){
      const p=f(i)
      if(i)path(c,[f(i-1),p[1]===f(i-1)[1]?p:[p[0],f(i-1)[1]],p],blue,3)
      circle(c,p,i===6?10:5,p[1]===371?wine:blue)
    }
    veil(c,S(q,37.34,37.64),()=>{circle(c,f(6),23,wine,3);math(c,'χ = 0',[782,435],35)})
  })
  if(!b)return
  const x=v=>178+902*v,progress=S(q,37.88,38.96),filter=S(q,39.15,39.73),unfold=S(q,39.57,40.32)
  const lead=[x(progress),371],r=S(q,38.94,39.32)
  veil(c,S(b,.39,.99),()=>{
    for(const [i,[l,h]] of spans.entries()){
      const f=h-l,small=f<.18,k=i===5?unfold:0
      const y=mix(104+i*53,303,k),u=mix(x(l),198,k),v=mix(x(Math.min(h,progress)),734,k),col=i<4?blue:wine
      if(progress<l)continue
      const s=i===5?1:1-S(q,39.51,39.89)
      veil(c,s*(small?1-filter:1),()=>{
        path(c,[[u,y],[v,y]],col,8);circle(c,[u,y],8,col)
        if(progress>=h)circle(c,[v,y],7,col)
        if(i!==5||!unfold)veil(c,r,()=>math(c,f.toFixed(2),[1143,y],26,small?muted:col))
      })
    }
    veil(c,1-unfold,()=>{
      math(c,'β₀',[117,178],38,blue);math(c,'β₁',[117,402],38,wine)
      veil(c,1-r,()=>path(c,[[lead[0],76],[lead[0],497]],gold,2.5))
      path(c,[[x(0),542],[x(.18),542]],gold,6);math(c,'0.18',[409,542],33,gold)
      duo(c,'分數跨度','Score range',[806,542],muted,24)
    })
  })
}
// A true nearest-centre calculation even between pixel centres.
function channel(c,q){
  const appear=S(q,39.83,40.29),wide=S(q,41.91,42.63),zoom=E(q,40.38,41.22,41.86,42.61)
  const raw=+(wide===1),{g}=plus[raw]
  const P=hull(461+14*zoom,304,524+65*zoom,524+65*zoom,0,0,15)
  const t=S(q,40.03,41.02),u=S(q,41.05,41.86)
  const x=mix(.5,mix(14.5,3.5,u),t),v=P([x,7.5]),d=disk(raw,x,7.5)
  veil(c,appear,()=>{
    map(c,P,g,water,.54)
    if(!raw&&wide)for(const a of [6.5,8.5])tile(c,P,3.5,a,wide,blue)
    for(let i=0;i<225;i++)if(!g.mask[i])circle(c,P(cell(i,15)),1.85,'#86A7AF')
    const b=P(d.ice),r=P.w/15*d.r
    witness(c,range(15,i=>[i+.5,7.5]).map(P),t,true,5.5)
    witness(c,range(15,i=>[8.5,i+.5]).map(P),S(q,42.19,42.96),false,5.5)
    circle(c,v,r,'#FFEDAF44');circle(c,v,r,sun,4)
    path(c,[v,b],wine,3);under(c,b,wine,5);under(c,v,blue,5)
    veil(c,E(q,40.88,41.44,42.03,42.81),()=>circle(c,P([3.5,7.5]),P.w/15*(1+wide),wine,3))
    veil(c,S(q,40.09,40.26)*(1-S(q,41.6,42.02)),()=>{
      duo(c,'到最近冰格中心','Nearest ice centre',[1003,212],muted,22)
      math(c,'r = '+d.r.toFixed(2)+' px',[1003,302],42)
      veil(c,S(q,40.91,41.42),()=>math(c,'max min  r',[1003,418],38,blue))
    })
    veil(c,S(q,41.64,42.09),()=>{
      math(c,'r ↔  = '+(1+raw),[994,180],43,wine)
      math(c,'r ↕  = 2',[994,250],43,teal)
      math(c,'r ≥ 1.5 px',[994,351],38,ink)
      veil(c,S(q,42.95,43.74),()=>{math(c,'Δs ≥ 0.18',[994,454],38,blue);duo(c,'對比','Contrast',[994,511],muted,22)})
    })
  })
}

let toy
const picks=[blue,gold,wine,teal,'#514287','#9B4421']
const famNames=['Matérn','橢圓  Ellipses','Ising']
function rank(c,q){
  toy??=rankField()
  const show=S(q,43.53,44.37),move=S(q,45.71,46.78),k=S(q,44.36,45.68)
  const P=hull(461-119*move,305,524-141*move,524-141*move,0,0,512)
  const g=toy.step(.16+.84*k),f=toy.rank/512**2
  if(show<1){c.save();c.beginPath();c.arc(...P([120,256]),754*show,0,turn);c.clip()}
  map(c,P,g,water,0)
  const pathU=S(q,45.68,46.06)
  route(c,P,toy.g,pathU,S(q,45.67,46.18),3.6)
  if(show<1)c.restore()
  veil(c,S(show,.69,1)*(1-S(q,45.94,46.24)),()=>{
    duo(c,'示例原圖','Example field',[984,177],muted,24)
    math(c,'512 × 512',[984,252],47,blue)
    math(c,'φ'+(k===1?'*':'')+' = '+(g.count/512**2).toFixed(4),[984,359],43,wine)
    veil(c,pathU,()=>math(c,String(toy.rank)+' / 262144',[984,447],34,blue))
  })
  veil(c,E(q,46.23,46.67,46.97,47.23),()=>{
    const val=f+.155-.296*S(q,46.51,47.09),x=v=>804+1125*(v-f)
    const p=[804,305],b=[x(val),305]
    path(c,[[583,305],[1153,305]],muted,2)
    path(c,[p,b],wine,6)
    under(c,p,blue,10);under(c,b,wine,9)
    math(c,'φ*',[804,352],35,blue);math(c,'φ̂',[b[0],250],36)
    math(c,'| φ̂ − φ* |',[887,134],44)
    duo(c,'絕對誤差','Absolute error',[887,460],muted,24)
  })
}
const familyPin=(i,j)=>point([241+i*398,298],j*2.399963,21.9*Math.sqrt(j+.45))
const clusters=(i,k)=>point([241+i*398,305],k*turn/6-pi/2,138)
const unit=(i,j,k,t)=>V(point(familyPin(i,j),k*turn/6-pi/2,9),point(clusters(i,k),j*turn/48,(j%3)*13+23),t)
const isolates=(i,k)=>i===0&&k===2
function study(c,q){
  const intro=S(q,46.8,47.83),freeze=S(q,47.75,48.59),third=S(q,48.61,49.35)
  const split=S(q,49.65,50.35),six=S(q,50.13,50.86),gather=S(q,51.59,52.51)
  const compress=S(q,52.24,53.11)
  for(let i=0;i<3;i++){
    const x=241+i*398,v=i===0?1:i===1?S(q,47.21,47.92):third
    const w=321+(1-intro)*(i? -288:63)-216*split
    const P=hull(x+104*(1-intro),305,w,w,0,0,96)
    const active=family[i]
    veil(c,v*(1-compress),()=>{
      veil(c,(1-split)*(1-(i<2?freeze*.9:0)),()=>{
        if(i===0&&intro<1){c.save();c.beginPath();c.rect(0,0,1280,612*intro);c.clip()}
        map(c,P,active,water,.12)
        if(i===0&&intro<1)c.restore()
        if(i===1&&intro<1){
          for(let h=0;h<4;h++){
            c.save();c.translate(...P([[29,24],[56,42],[35,53],[72,68]][h]));c.rotate(.36*h)
            c.beginPath();c.ellipse(0,0,w*.18*intro,w*.1*intro,0,0,turn);c.strokeStyle=wine;c.lineWidth=3;c.stroke();c.restore()
          }
        }
        if(i===2)veil(c,E(q,49.08,49.29,49.66,49.98),()=>{
          const j=Math.floor(37+9*S(q,49.12,49.68)),p=P([j,52])
          for(const t of [0,1,2,3]){
            const a=point(p,t*pi/2,35)
            arrow(c,a,V(a,p,.71),wine,3,9)
          }
          under(c,p,teal,6)
        })
      })
      veil(c,i===0?intro:1,()=>text(c,famNames[i],[x,59],27,i===2?wine:blue))
      if(i<2&&freeze)veil(c,freeze*(1-split),()=>{
        for(let j=0;j<48;j++)circle(c,familyPin(i,j),7*S(q,47.87+(i*48+j)*.006,48.08+(i*48+j)*.006),blue)
      })
      for(let j=0;j<48;j++){
        const pulse=E(q,50.91+j*.012,51.04+j*.012,51.18+j*.012,51.4+j*.012)
        const m=S(q,49.62+j*.01,49.79+j*.01)
        if(m<=0)continue
        const field=familyPin(i,j)
        circle(c,field,m*mix(6,2,six)*(1-gather),wine)
        if(six){
          if(pulse&&i===1)circle(c,field,14,wine,2*pulse)
          for(let k=0;k<6;k++){
            const z=unit(i,j,k,gather)
            const pt=V(field,z,six)
            circle(c,pt,2.55*six,picks[k])
          }
        }
      }
      if(gather)for(let k=0;k<6;k++)circle(c,clusters(i,k),53*gather,picks[k],1.9)
    })
  }
  veil(c,E(q,47.93,48.35,49.41,49.85),()=>duo(c,'探索','Discovery   2 × 48 = 96',[439,545],blue,25))
  veil(c,E(q,49.73,50.27,51.69,52),()=>math(c,'3 × 48 × 6 = 864',[640,527],42))
  veil(c,E(q,52,52.24,52.71,53.04),()=>math(c,'3 × 6 = 18',[640,557],38))
}
function limits(c,q){
  const turnIn=S(q,52.23,53.17),out=S(q,54.74,55.06)
  const x=v=>205+v*13730
  for(let i=0;i<18;i++){
    const pos=clusters(Math.floor(i/6),i%6),p=V(pos,[205+i*50,322],turnIn)
    veil(c,turnIn*(1-S(q,53.1,53.51)),()=>circle(c,p,12,picks[i%6]))
  }
  veil(c,turnIn*(1-out),()=>{
    path(c,[[205,321],[1127,321]],muted,2)
    math(c,'0',[205,367],31,ink)
    for(const [i,[z,t]] of [[.02,'P₅₀ ≤ 0.02'],[.05,'P₉₀ ≤ 0.05']].entries()){
      const f=S(q,53.01+i*.45,53.57+i*.4),p=x(z)
      veil(c,f,()=>{
        dash(c,[[p,217],[p,367]],wine,2.5)
        path(c,[[205,321-i*15],[x(z*f),321-i*15]],i?teal:blue,7)
        under(c,[x(z*f),321-i*15],i?teal:blue,9)
        math(c,t,[p,166],40,i?teal:blue)
      })
    }
    veil(c,S(q,53.89,54.36),()=>{
      const a=sat((q-54)/.73)
      for(let i=0;i<20;i++){
        const p=[298+36*i,469],u=S(a,.046*i,.046*i+.097)
        if(u)circle(c,p,11*u,i===19&&a===1?wine:rim,i===19&&a===1?0:3)
      }
      math(c,'1 / 20 = 5%',[648,541],34);duo(c,'未解','Unresolved',[165,472],wine,23)
    })
  })
}
// The voiced comparison explicitly calls for six rows. The scale stretches
// about zero as the direct method moves into focus. Every value is exact.
function results(c,q){
  const spread=S(q,54.79,55.66),close=S(q,55.76,56.82),tail=S(q,56.79,57.91),fold=S(q,57.93,58.86)
  const X=v=>mix(302,209,close)+v*mix(4660,12380,close)
  const Y=i=>mix(322,104+80*i,spread)+close*(188+i*38)
  veil(c,1-fold,()=>{
    for(const [i,[zh,en,m,t]] of pooled.entries()){
      const k=i?1-S(q,55.69,56.04):1
      veil(c,spread*k,()=>{
        const x=X(m),p=[x,Y(i)],a=[X(0),p[1]]
        veil(c,S(spread,.62,.91)*(1-S(close,.19,.41)),()=>text(c,zh+'  '+en,[260,p[1]],25,i?muted:wine,'right'))
        path(c,[a,p],i?rim:wine,4)
        under(c,p,i?blue:wine,i?9:13)
        veil(c,S(spread,.62,.91)*(1-S(close,.19,.41)),()=>math(c,m.toFixed(4),offset(p,72,0),30,i?blue:wine))
        if(i===0)veil(c,S(close,.43,.88),()=>{
          const x2=X(mix(m,t,tail))
          path(c,[[x,Y(0)],[x2,Y(0)]],wine,5)
          math(c,'P₅₀ = 0.0144',[x,Y(0)-91],39,blue)
          duo(c,'直接貫通','Direct',[x,Y(0)+105],wine,25)
          veil(c,tail,()=>{
            const limit=X(.05)
            dash(c,[[limit,143],[limit,445]],gold,3)
            math(c,'0.05',[limit,480],38,gold)
            under(c,[x2,Y(0)],wine,11)
            math(c,'P₉₀ = 0.0666',[1006,Y(0)-91],38)
          })
        })
      })
    }
  })
  const pin=[X(.0666),Y(0)]
  const isolate=S(q,58.72,59.82),divide=S(q,59.99,60.91),delta=S(q,60.81,61.71),resolve=S(q,61.61,62.73)
  if(!fold)return
  for(let i=0;i<3;i++)for(let k=0;k<6;k++){
    const p=V(pin,clusters(i,k),fold),hit=isolates(i,k),s=hit?V(p,[500,318],isolate):p
    veil(c,fold*(hit?1-resolve:1-isolate),()=>{
      if(!hit||isolate<1)circle(c,s,43*fold,hit?wine:picks[k],hit?5:2)
      if(hit)for(let j=0;j<48;j++){
        const d=point(p,j*turn/48,(j%3)*11+15),b=point([439,306],j*2.399963,28.1*Math.sqrt(j+.6))
        const v=V(d,b,isolate)
        const inside=j<displaced.within05,col=divide>.5&&inside?blue:wine
        const dest=inside?point([439,306],j*turn/5-pi/2,39):point([439,306],j*turn/43,174)
        const h=V(v,dest,divide)
        circle(c,h,mix(2.8,10,isolate),col,inside&&divide>.5?0:isolate*2.6)
      }
    })
  }
  veil(c,isolate*(1-S(q,61.73,62.1)),()=>{
    text(c,'Matérn   +1 px',[439,75],31,wine)
    math(c,'n = 48',[442,538],35,blue)
    veil(c,E(q,59.8,60.22,60.91,61.21),()=>{
      math(c,'≤ 0.02       0 / 48',[943,245],43)
      veil(c,divide,()=>math(c,'≤ 0.05       5 / 48',[943,351],43,blue))
    })
    veil(c,delta,()=>{
      math(c,'P₅₀ = '+displaced.median,[939,237],43)
      math(c,'P₉₀ = '+displaced.q90,[939,341],43,blue)
      path(c,[[734,455],[1145,455]],muted,2)
      const x=z=>734+z*3000
      dash(c,[[x(.05),427],[x(.05),478]],gold,3)
      math(c,'0.05',[x(.05),510],29,gold)
      const u=x(mix(.0144,displaced.median,delta));under(c,[x(.0144),455],blue,7)
      path(c,[[x(.0144),455],[u,455]],wine,4);under(c,[u,455],wine,9)
    })
  })
  if(resolve){
    const x=S(q,62.57,63.41)
    for(let i=0;i<6;i++){
      const a=i*turn/6+turn*.022*resolve,p=point([640,309],a,235)
      const z=V([440,325],p,resolve)
      veil(c,resolve*(1-x),()=>{
        circle(c,z,21,picks[i],3)
        for(const t of [-1,1])path(c,[offset(z,-9,9*t),offset(z,9,-9*t)],picks[i],3.5)
      })
    }
    veil(c,S(resolve,.61,1)*(1-x),()=>{math(c,'0 / 6',[640,290],56);duo(c,'全部過關','Pass every group',[640,366],muted,23)})
  }
}

// 63–72. The polygon and exclusions are schematic. Only the two labels,
// fractions and crossing flags use survey results. Nothing is inferred between.
function survey(c,q){
  const u=S(q,62.83,63.59),align=S(q,63.44,64.76),zoom=E(q,64.82,65.45,65.63,66.19),lift=S(q,65.67,66.36)
  const unknown=S(q,67.88,68.84),seal=S(q,69.45,70.14)
  const P=hull(640-lift*296+296*seal,309,318+156*align+165*zoom+51*seal,366+98*align+176*zoom+61*seal)
  const outline=floeEdges(P,seal),B=hull(P.x+270*(1-align),P.y-27*(1-align),P.w,P.h,.205*(1-align)+.32*(1-u))
  const A=hull(P.x-270*(1-align),P.y+27*(1-align),P.w,P.h,-.17*(1-align)-.32*(1-u))
  function stencil(poly){c.beginPath();c.moveTo(...poly[0]);for(const p of poly.slice(1))c.lineTo(...p);c.closePath();c.clip()}
  veil(c,u,()=>{
    const a=floeEdges(A,seal),b=floeEdges(B,seal)
    path(c,a,'#B8D5DE',0);path(c,b,'#E4BFC5',0)
    veil(c,1-align,()=>{path(c,a,blue,3,true);path(c,b,wine,3,true)})
    c.save();stencil(a);stencil(b)
    block(c,P,-2,-2,17,17,ice)
    const h=lift*(1-S(q,69.41,69.76))
    for(const [i,l] of [2.8,1.3].entries()){
      const x=i===1?10.7:0,y=i===1?8.8:0
      const rect=quad(P,x,y,l+1.3,l+2)
      veil(c,1-seal,()=>{
        path(c,rect,paper,0);c.save();stencil(rect)
        for(let j=0;j<35;j++)path(c,[[-371+j*52,0],[229+j*52,652]],muted,1.6)
        c.restore()
      })
    }
    lattice(c,P,.72,1)
    if(h)veil(c,h,()=>{
      // Area gauges are intentionally detached from the coastline.
      const p=P([6.5,6.5]),r=125
      circle(c,p,r+18,paper);circle(c,p,r,rim,11)
      const june=S(q,66.04,66.74),july=S(q,66.9,67.77)
      circle(c,p,r,blue,12,-pi/2,-pi/2+turn*mosaic[0][2]*june)
      if(july)circle(c,p,r-22,wine,12,-pi/2,-pi/2+turn*mosaic[1][2]*july)
      text(c,'MOSAiC',offset(p,0,-18),29,blue);math(c,'2020',offset(p,0,28),33,ink)
    })
    c.restore()
    veil(c,align,()=>path(c,outline,blue,2.2,true))
  })
  veil(c,u*(1-align),()=>{
    text(c,'30 Jun 2020',[365,59],29,blue);text(c,'22 Jul 2020',[922,59],29,wine)
  })
  veil(c,u*(1-seal),()=>duo(c,'輪廓示意','Outline schematic',[P.x,576],muted,21))
  veil(c,align*(1-lift),()=>{
    math(c,'71,875',[1085,252],46,wine)
    duo(c,'共同格','Shared cells',[1085,313],muted,23)
    veil(c,zoom,()=>{
      const o=P([4.5,6.5])
      tile(c,P,4.5,6.5,1,wine,4)
      pointer(c,offset(o,-26,0),[291,298])
      math(c,'≈ 3.427 m',[181,298],36)
      pointer(c,P([11.5,10]),[955,468]);duo(c,'剔除','Omit',[1060,468],wine)
    })
  })
  veil(c,lift*(1-S(q,69.49,69.84)),()=>{
    const p=V([780,161],[727,183],unknown),r=V([780,396],[1102,183],unknown)
    for(let i=0;i<2;i++){
      const v=i?r:p,col=i?wine:blue,show=i?S(q,66.89,67.61):S(q,65.94,66.64)
      veil(c,show,()=>{
        text(c,mosaic[i][1],v,30,col)
        math(c,(mosaic[i][2]*100).toFixed(2)+'%',offset(v,0,59),39,col)
        const a=offset(v,237*(1-unknown),27+121*unknown)
        for(let j=0;j<2;j++){
          const t=offset(a,j?54:-54,0),dx=j?0:34,dy=j?34:0,flag=mosaic[i][6+j]
          const b=offset(t,dx,dy),m=offset(t,-dx,-dy)
          if(flag){
            arrow(c,m,V(m,b,show),blue,4);arrow(c,b,V(b,m,show),blue,4)
          }else{
            dash(c,[m,b],muted,3)
            path(c,[offset(t,-11,11),offset(t,11,-11)],wine,4)
          }
        }
      })
    }
    veil(c,unknown,()=>{
      const t=S(q,68.28,69.42)
      dash(c,[[727,438],[1102,438]],muted,2)
      under(c,[727,438],blue,8);under(c,[1102,438],wine,8)
      const a=V([780,438],[1032,438],t)
      circle(c,a,28,paper);math(c,'?',a,52)
      duo(c,'首次雙向貫通','First two-way crossing',[914,536],wine,24)
    })
  })
}
function home(c,q){
  const t=S(q,69.73,70.24),r=S(q,70.75,71.68)
  const P=hull(640-r*183,309,525)
  veil(c,t,()=>{
    map(c,P,before,water,.61,t,ice)
    const pos=transfer(c,P,S(q,70.12,70.84),E(q,70.08,70.24,70.57,70.93))
    witness(c,horizontal.map(P),S(q,70.69,71.48),true,7)
    veil(c,r,()=>{
      tile(c,P,6.5,6.5,1.03,wine,3)
      pointer(c,offset(pos,21,-21),[851,213])
      math(c,'1 px = ? m',[1016,213],44)
      const u=S(q,71.39,71.92)
      veil(c,u,()=>{
        math(c,'s ≥ τ',[961,355],44,blue)
        duo(c,'分類門檻','Cutoff',[973,426],wine,25)
      })
    })
  })
}
export function draw(c,s){
  c.lineJoin='round';c.lineCap='round'
  if(s.params)return pair(c,20,s.params)
  const q=timeline[s.chapter]+s.cue+sat(s.u)
  c.save();c.beginPath();c.rect(35,18,1210,584);c.clip()
  if(q<19.54)intro(c,q)
  if(q>=19.54&&q<27.32){c.save();const v=609*S(q,26.81,27.3);c.beginPath();c.rect(0,v,1280,609);c.clip();pair(c,q);c.restore()}
  if(q>26.8&&q<32.36)veil(c,1-S(q,32.12,32.36),()=>scores(c,q))
  if(q>31.63&&q<35.09)layers(c,q)
  if(q>34.71&&q<37.23)shape(c,q)
  if(q>36.59&&q<40.32)veil(c,1-S(q,39.93,40.32),()=>euler(c,q))
  if(q>39.63&&q<44.37)veil(c,1-S(q,43.83,44.22),()=>channel(c,q))
  if(q>43.54&&q<47.83){c.save();const v=612*S(q,46.8,47.83);c.beginPath();c.rect(0,v,562,612);c.rect(562,0,718,612);c.clip();rank(c,q);c.restore()}
  if(q>46.69&&q<53.11)study(c,q)
  if(q>52.23&&q<55.38)limits(c,q)
  if(q>54.66&&q<63.41)results(c,q)
  if(q>62.63&&q<70.24)survey(c,q)
  if(q>69.73)home(c,q)
  c.restore()
}
