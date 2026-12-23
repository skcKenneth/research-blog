import {survival,event,arrival,sensor,tanks,mix,within,peak,alarm,decision,first,splitPeak,multi,envelope,extrema,cases} from './dataModel.mjs'
export const nativePalette=true
const paper='#FBF6E9',ink='#231F23',wine='#7A1E3A',rose='#AF4163',teal='#086C70',ochre='#875607',faint='#D8CCBD',grey='#625863'
const colors=[wine,teal],PI=Math.PI,tau=2*PI
const fixed=(v,k=3)=>v.toFixed(k)
const smallPeak=v=>v>0&&v<.00005?'< 0.0001':'≈ '+fixed(v,4)
const show=v=>v.toLocaleString('en-US')
const yue=yes=>yes?'響':'未響', en=yes=>yes?'alarm':'quiet'
export const lab={
  title:['調整門檻和觀察時間','Move the threshold and deadline'],
  intro:['把金線降到 0.10，再把期限縮短到 1。兩條路線的存量曲線有改變嗎？只有期限內峰值嚴格高於門檻才會響。','Lower the gold line to 0.10, then shorten the deadline to 1. Do the occupancy curves move? The peak within the window must strictly exceed the threshold.'],
  chapter:3,
  controls:[
    {key:'threshold',label:['警報門檻 θ','Threshold θ'],min:0,max:1,step:.01,value:.55},
    {key:'horizon',label:['觀察期限 T','Deadline T'],min:.1,max:8,step:.1,value:3}
  ],
  format(key,value){return fixed(+value,key==='threshold'?2:1)},
  readout({threshold,horizon}){
    const [a,b]=[1,5].map(m=>alarm(m,horizon,threshold))
    const [x,y]=[1,5].map(m=>smallPeak(peak(m,horizon)))
    return ['期限內峰值，直路 '+x+'（'+yue(a)+'），長路 '+y+'（'+yue(b)+'）。以未捨入值判定。','Peaks by the deadline, direct '+x+' ('+en(a)+'), chain '+y+' ('+en(b)+'). Decisions use unrounded values.']
  }
}


const splits=[splitPeak(.95),splitPeak(.9)]
const grids=Array.from({length:5},(_,i)=>envelope(3/2**i))
const countStart=[0,9,18,28,38,47,57,67],lerp=(x,y,t)=>x+(y-x)*t
const sat=v=>Math.max(0,Math.min(1,v)),lin=(a,b,u)=>sat((u-a)/(b-a))
function sm(a,b,u){const v=lin(a,b,u);return v*v*(3-2*v)}
function interpolate(q,...frames){
  for(let i=2;i<frames.length;i+=2)if(q<=frames[i])return lerp(frames[i-1],frames[i+1],sm(frames[i-2],frames[i],q))
  return frames.at(-1)
}
const point=(A,B,t)=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t)]
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const taper=v=>Math.sin(v*PI)
function arch(A,B,r,v){
  const [x,y]=point(A,B,v)
  return [x,y-4*v*(1-v)*r]
}
function quad(A,B,C,v){return point(point(A,B,v),point(B,C,v),v)}
const mark=(z,k)=>z.toFixed(k).replace('-','−')
const m1=t=>sensor(1,t),m5=t=>sensor(5,t)
const timing=[within(1,3),within(5,3)]
const held=seq(6912,i=>{
  // Each spoke holds 32 related pairs, with repeated thresholds side by side.
  const pair=i%32,group=Math.floor(i/96),h=Math.floor(i/32)%3
  const angle=tau*(group+(h-1)/3)/72-PI/2
  return {pair,group,h,c:Math.cos(angle),s:Math.sin(angle)}
})
const sources=[1,5]
export function draw(g,s){
  const q=s.params?28:countStart[s.chapter]+s.cue+s.u
  const A=(a,b)=>sm(a,b,q), between=(a,b,c,d)=>A(a,b)*(1-A(c,d)), K=(...p)=>interpolate(q,...p)
  const L=(z,e)=>s.lang==='zh'?z:s.lang==='en'?e:z+'  '+e
  g.lineJoin='round';g.lineCap='round'
  function fade(a,fn){
    if(a<.001)return
    const prev=g.globalAlpha;g.globalAlpha*=sat(a);fn();g.globalAlpha=prev
  }
  function area(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function txt(t,x,y,size=27,c=ink,align='center',max=1160,bold=600){
    g.fillStyle=c;g.textAlign=align;g.textBaseline='middle'
    g.font=bold+' '+size+'px "Microsoft JhengHei","Segoe UI Symbol","Cambria Math",Arial,sans-serif'
    g.fillText(String(t),x,y,max)
  }
  function path(pts,c,w=3,dashes=[],fill=false){
    if(pts.length<2)return
    g.beginPath();g.moveTo(...pts[0])
    for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
    if(fill){g.fillStyle=c;g.closePath();g.fill()}
    else{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dashes);g.stroke();g.setLineDash([])}
  }
  function line(x,y,X,Y,c=grey,w=2,dashes=[]){path([[x,y],[X,Y]],c,w,dashes)}
  function arc(x,y,r,c,w=2,a=0,b=tau){
    if(r<=0)return
    g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  function dot(x,y,r,c,edge=null,w=2){
    if(r<=0)return
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()
    if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
  }
  function tip(A,B,c,size=11){
    const a=Math.atan2(B[1]-A[1],B[0]-A[0]),x=size*Math.cos(a),y=size*Math.sin(a)
    path([B,[B[0]-x-.56*y,B[1]-y+.56*x],[B[0]-x+.56*y,B[1]-y-.56*x]],c,1,[],true)
  }
  function arrow(x,y,X,Y,c,w=3,r=12){line(x,y,X,Y,c,w);tip([x,y],[X,Y],c,r)}
  function halo(x,y,c,v,r=10){
    dot(x,y,r,c,paper,2.5)
    const u=v-Math.floor(v)
    fade(1-u,()=>arc(x,y,r+4+22*u,c,3*(1-u)+1))
  }
  function run(fn,c,t,amount=1,width=3,n=3,visible=1){
    if(visible<=0)return
    const b=seq(39,i=>fn(visible*i/38))
    path(b,c,width);tip(b.at(-2),b.at(-1),c,9+width)
    if(amount>0)for(let j=0;j<n;j++){
      const p=(t+j/n)%1
      if(p>visible)continue
      dot(...fn(p),(2.7+4*Math.sqrt(amount))*(.55+.45*taper(p)),c,paper,1.5)
    }
  }
  // Amount is encoded by the area of the liquid. At the stacking step each
  // vessel's fill changes aspect ratio and is placed edge-to-edge by mass.
  function liquid(x,y,w,h,c,phase,outline=1){
    if(h<=0||w<=0)return
    const r=Math.min(6,h*.18,w*.11)
    const pts=seq(25,i=>[x+i*w/24,y+r*Math.sin(phase+tau*i/24)])
    path([...pts,[x+w,y+h],[x,y+h]],c+'C9',1,[],true)
    path(pts,c,Math.min(3,h))
    if(outline>.05&&h>15&&w>20){
      fade(outline,()=>line(x+8,y+10,x+8,y+h-6,'#FFFFFF87',3))
    }
  }
  function cup(x,y,v,c,scale=1,amount=1,phase=0){
    const w=112*scale,h=128*scale
    const l=x-w/2,r=x+w/2,b=y+h/2
    fade(amount,()=>{
      path([[l,b-h],[l,b],[r,b],[r,b-h]],c,3)
      for(let i=1;i<=3;i++)line(l-7,b-h*i/4,l+5,b-h*i/4,c+'9A',2)
      g.beginPath();g.ellipse(x,b-h,w*.5,6*scale,0,0,tau);g.strokeStyle=c;g.lineWidth=2;g.stroke()
    })
    liquid(l+2,b-h*v,w-4,h*v,c,phase,amount)
  }
  function bell(x,y,on,c,phase){
    const col=on?ochre:c
    arc(x,y,16,col,3,PI,2*PI)
    path([[x-16,y],[x-20,y+9],[x+20,y+9],[x+16,y]],col,3)
    dot(x,y+15,3.6,col)
    if(on)for(let i=0;i<2;i++){
      const v=(phase+.5*i)%1
      fade(1-v,()=>{for(let j=0;j<2;j++)arc(x,y,22+v*20,ochre,3,PI*(j-.23),PI*(j+.23))})
    }
  }
  function vesselRow(j,t,{gather=0,spread=1,charge=1,links=1,remove=0,number=0,term=1,hide=0,read=0,clock=0,showstack=1,variable=0,volume=0,rule=0}={}){
    const c=colors[j],y=184+j*284,m=sources[j]
    const vals=tanks(m,t),X=i=>lerp(640,134+202*i,spread)

    const active=(1-gather)*(1-hide)
    fade(active*links,()=>{
      for(let i=0;i<5;i++){
        const u=j?i+1:5
        const v=sm(i*.1,.58+i*.1,links)
        const p=A(8,9)
        const a=j?[X(i)+57,y-9]:[X(i)+38,y-54],b=j?[X(u)-57,y-9]:[X(u)-37,y-54]
        const r=j?0:i===0?96:66-i*9
        fade(j||i===0?1:.28*p+.13,()=>{
          run(s=>arch(a,b,r,s),c,clock*.87,vals[i]*charge,i===0||j?3.4:2,Math.max(1,u-i),v)
        })
      }
    })
    const z=survival(t),start=640-515*z
    let used=0
    for(let i=0;i<6;i++){
      const alpha=i===0?1:sm(.46+.025*i,.64+.062*i,spread)
      const x=X(i),v=charge*vals[i]
      const move=sm(0,1,gather)
      const dx=start+1030*used,dw=1030*v
      const l=lerp(x-54,dx,move),r=lerp(x+54,dx+dw,move)
      const b=lerp(y+64,y+40,move),h=lerp(128*v,v>0?80:0,move)
      const fadeInk=(1-hide)*alpha
      const col=i===5?c:i===0?c:(j?['','#388789','#51989B','#77ABAB','#3C8286'][i]:wine)
      fade(fadeInk,()=>{
        fade(1-gather,()=>cup(x,y,0,c,1,1,0))
        if(v>0&&r-l>.1)liquid(l,b-h,r-l,h,col,clock*3+i,1-gather)
        if(move>0&&dw>3&&used>0)fade(gather,()=>line(l,b-h,l,b,paper,2))
        fade(active*number,()=>txt(i,x,y+92,26,c))
        fade(remove*active*Math.sqrt(v),()=>{
          for(let k=0;k<4;k++){
            const u=(clock*.47+k/4)%1
            fade(1-u,()=>dot(x+(k-1.5)*16+4*Math.sin(u*5+k),y-64-52*u,4*(1-u)+1,c))
          }
        })
      })
      if(i===5){
        fade(term*active*alpha,()=>{
          bell(x,y-103,rule>0&&peak(m,t)>rule,c,clock)
          fade(read,()=>txt(fixed(vals[5]),x,y+96,27,c))
          if(rule>0)line(x-68,y+64-128*rule,x+68,y+64-128*rule,ochre,3,[6,4])
          fade(volume,()=>txt('C = y / V',x-145,y+95,25,c,'right'))
        })
      }
      if(i===0)fade((1-charge)*alpha*spread,()=>{
        const py=lerp(y-134,y-68,.5+.5*charge)
        dot(x,py,11,c);tip([x,py+14],[x,py-22],c,23)
      })
      used+=v
    }
    fade(gather*showstack*(1-hide),()=>{
      const stop=start+1030*z
      line(start,y+61,stop,y+61,c,2)
      for(const x of [start,stop])line(x,y+54,x,y+68,c,3)
      txt('Σ = '+fixed(z,4),640,y+97,30,c)
    })
  }

  function tanksToMatrix(){
    const spread=A(.6,1.97),gather=between(5.6,6.7,7.97,8.96)
    const charge=K(.84,1,1.83,0,2.94,1)
    const t=K(2.95,0,3.94,.58,5.1,1.17,6,1.53,7,1.99,8.86,3,9.9,3.37)
    const fold=A(9.25,10.02)
    const links=A(2.79,3.83)
    for(const j of [0,1]){
      const y=184+j*284
      vesselRow(j,t,{gather,spread,charge,links,remove:between(3.82,4.28,5.4,5.93),number:between(8.83,9.25,9.28,9.53),
        term:1-A(5.7,6.4)+A(7.94,8.84),hide:fold,clock:q,read:between(8.05,8.5,8.72,9)})
      fade(1-A(.46,1.1),()=>{
        txt('1',640,y,48,paper)
        bell(807,y,false,colors[j],q)
      })
      fade(between(2,2.4,2.93,3.22),()=>txt('+1',222,y-93,36,colors[j]))
      fade(between(4.06,4.52,5.06,5.57),()=>{
        txt('d = 0.1',401,y+95,28,colors[j])
      })
      fade(between(4.86,5.28,5.6,6.08),()=>{
        const v=tanks(sources[j],t)[0]
        const m=143+v*312
        arrow(134,y+93,m,y+93,colors[j],3,10)
        txt('r = 1',m+18,y+93,26,colors[j],'left')
        arrow(134,y+93,134-v*126,y+93,ochre,3,9)
        txt('0.1',71,y+93,23,ochre)
      })
    }
    fade(1-A(.4,1.03),()=>txt('=',640,326,43,ink))
    fade(between(6.15,6.88,7.95,8.56),()=>txt('S(t) = exp(−0.1 t)',640,342,36,ink))
  }
  const rail=(j,i)=>[86+616*j,90+85*i]
  const matrixAt=(j,i,k)=>[183+616*j+77*k,90+85*i]
  const routePoint=(n,i)=>[130+1020*i/n,97]
  function spectrum(){
    const fold=A(9.25,10.02),unfold=A(17.18,18.16)
    for(const j of [0,1]){
      const c=colors[j],dx=j*616
      const node=i=>[lerp(134+202*i,rail(j,i)[0],sm(0,.69,fold)),lerp(184+j*284,rail(j,i)[1],sm(.22,1,fold))]
      for(let i=0;i<6;i++){
        const P=node(i),B=matrixAt(j,i,i)
        fade(sm(0,.52,fold)*(1-A(15.38,16.62)),()=>{
          dot(...P,17,paper,c,2.5);txt(i,...P,23,c)
        })
        if(i<5){
          const v=j?i+1:5,R=matrixAt(j,v,i)
          const dest=node(v),start=[P[0]+19,P[1]],len=v-i
          const bend=[start[0]+65+9*len,(P[1]+dest[1])/2]
          fade(sm(.64,1,fold)*(1-A(10.05+i*.024,11+i*.024)),()=>{
            const B=[dest[0]+19,dest[1]]
            run(t=>quad(start,bend,B,t),c,q,1,2.4,len===1?1:2)
          })
          const b=i?A(12.89+i*.16,13.23+i*.16):A(11.95,12.73)
          const r=A(10.01,10.84)
          const a=i?A(12.85+i*.16,13.13+i*.16):A(10.89,11.73)
          if(!i)fade(between(10,10.58,13.12,13.61),()=>{
            line(P[0]+19,P[1],B[0],B[1],c,2)
            line(B[0],B[1],B[0],lerp(B[1],515,r),c+'65',2,[4,5])
            txt('0',B[0]-40,43,22,c)
          })
          fade(a*(1-A(14.94,15.83)),()=>{
            const V=point(P,B,i?a:1)
            const XY=point(V,R,b)
            if(b>0&&b<1)path([V,XY],c,2,[6,5])
            if(b*(v-i)>.72){
              dot(...XY,23,paper,c,2)
              txt('+1',...XY,25,c)
            }
          })
        }
        const a=i?A(12.8+i*.15,13.15+i*.15):A(10.96,11.56)
        const roll=A(15.54+.06*i,16.35+.05*i)
        const dest=[338+616*j,90+85*i]
        const aligned=point(B,dest,roll)
        const end=point(aligned,routePoint(5,i),unfold)
        fade(a*(1-unfold),()=>{
          dot(...end,33,c+'10',c,2)
          txt(i===5?'−0.1':'−1.1',...end,25,c)
        })
        if(i&&i<6)for(let k=0;k<i;k++){
          const loc=matrixAt(j,k,i)
          fade(between(13.92+(i-k)*.07,14.3+i*.075,15,15.58),()=>{
            txt('0',...loc,23,grey)
          })
        }
      }
      fade(between(10,10.76,11,11.55),()=>{
        const loc=matrixAt(j,0,0)
        txt('−(1 + 0.1)',loc[0]+68,loc[1],28,c)
      })
      fade(between(10.83,11.19,11.84,12.01),()=>{
        const [x,y]=matrixAt(j,0,0)
        const v=A(10.96,11.82)
        for(let n=0;n<11;n++){
          const a=-PI*.5+n*tau/11,r=lerp(116,44,v)
          const xx=x+r*Math.cos(a),yy=y+Math.min(36,r)*Math.sin(a)
          dot(xx,yy,4,n===10?ochre:c)
        }
      })
      fade(between(11.58,12.21,12.91,13.26),()=>{
        const i=j?1:5,y=rail(j,i)[1]
        arrow(111+dx,y,151+dx,y,c,2.5,10)
        txt('0 → '+i,311+dx,y,27,c)
      })
      fade(between(14.68,15.22,15.61,16.3),()=>{
        const v=A(14.88,15.7)
        const A0=matrixAt(j,0,0),B=matrixAt(j,5,5)
        const end=point(A0,B,v)
        for(let i=0;i<6;i++)if(v>i*.186)arc(...matrixAt(j,i,i),37,ochre,2.8,-PI/2,-PI/2+tau*sat((v-i*.186)*6))
        dot(end[0]+27,end[1]-25,6,ochre)
      })
      fade(between(13.28,14.11,15.25,15.81),()=>{
        const x=dx+137
        path([[x+14,48],[x,48],[x,558],[x+14,558]],c,2.5)
        path([[x+461,48],[x+475,48],[x+475,558],[x+461,558]],c,2.5)
      })
      fade(between(16.18,16.78,17.04,17.55),()=>{
        const x=dx+395
        path([[x,90],[x+14,90],[x+14,430],[x,430]],c,2.5)
        txt('× 5',x+25,258,30,c,'left')
      })
    }
    fade(between(16.21,16.76,17,17.56),()=>txt('=',667,306,51,ink))
  }
  function weave(n,prob,color,t,focus,removal=0,scale=1,pure=false){
    const a=routePoint(n,0),b=routePoint(n,n)
    const arr=arrival(n,t),S=Math.exp(-removal*t)
    const value=i=>S*(i===0?event(t,0):i===n?pure?arr:prob*arrival(1,t)+(1-prob)*arr:pure?event(t,i):(1-prob)*event(t,i))
    for(let i=0;i<n;i++){
      const P=routePoint(n,i),B=routePoint(n,i+1)
      const w=pure?1:1-prob
      if(!w)continue
      fade(.18+.82*Math.pow(w,.45),()=>{
        run(z=>point([P[0]+26,P[1]],[B[0]-26,B[1]],z),teal,q*.77,value(i),2+4*Math.sqrt(w),2)
      })
    }
    if(prob>0)run(z=>arch([a[0]+21,a[1]-15],[b[0]-24,b[1]-13],44,z),wine,q*.66,prob*value(0),2+4*prob,6,scale)
    for(let i=0;i<=n;i++){
      const P=routePoint(n,i),c=i===0?ink:i===n?color:teal
      const v=value(i)
      dot(...P,25,paper,c,2.6)
      dot(...P,21*Math.sqrt(v),c)
      if(pure&&i===n&&prob>0)fade(prob,()=>arc(...P,31,wine,5,-PI/2,-PI/2+tau*arrival(1,t)*S))
      if(focus)fade(focus,()=>txt(i,P[0],P[1]+44,21,c))
    }
  }

  function chart(maxT,maxY,l=126,r=1150,top=182,bottom=533){
    const X=v=>lerp(l,r,v/maxT),Y=v=>lerp(bottom,top,v/maxY)
    function axes(amount=1,ticks=[0,1,2,3],values=[.5,1],ylabel='y'){
      line(l,bottom,X(maxT*amount),bottom,grey,2)
      line(l,bottom,l,Y(maxY*amount),grey,2)
      for(const t of ticks)if(t<=maxT*amount+.0001){
        line(X(t),bottom-5,X(t),bottom+6,grey)
        txt(t,X(t),bottom+27,21,grey)
      }
      for(const v of values)if(v<=maxY*amount+.0001){
        line(l-6,Y(v),l+4,Y(v),grey)
        txt(v,l-14,Y(v),21,grey,'right')
      }
      if(amount>.98){
        txt('t',r+26,bottom+1,25,ink)
        txt(ylabel,l-44,top-27,24,ink,'right',67)
      }
    }
    function pts(fn,to=maxT,from=0){
      return seq(1+Math.ceil((to-from)*40),i=>{const t=lerp(from,to,i/Math.max(1,Math.ceil((to-from)*40)));return [X(t),Y(fn(t))]})
    }
    function graph(fn,to,c,w=4,dashes=[],from=0){if(to>from)path(pts(fn,to,from),c,w,dashes)}
    function under(fn,to,c,from=0){
      if(to>from)path([[X(from),bottom],...pts(fn,to,from),[X(to),bottom]],c,1,[],true)
    }
    function fill(lo,hi,to,c){
      if(to>0)path([...pts(lo,to),...pts(hi,to).reverse()],c,1,[],true)
    }
    function threshold(h,reveal=1,places=2){
      const y=Y(h),x=X(maxT*reveal)
      line(l,y,x,y,ochre,3,[10,7]);dot(x,y,6,ochre)
      if(reveal>.97)txt(mark(h,places),l-12,y,24,ochre,'right',80)
    }
    function dotAt(t,y,c,r=8){dot(X(t),Y(y),r,c,paper,2)}
    return {X,Y,axes,pts,graph,under,fill,threshold,dotAt,l,r,top,bottom}
  }
  function arrivals(){
    const n=5,waiting=between(18.06,18.66,19.76,20.19),blend=A(24.98,26.56),plot=A(19.47,20.12)
    const t=K(17.1,0,20,0,20.65,1,21.08,1,22.08,1.48,23.03,2.33,24.99,5.1,25.94,5.7,26.91,6.52,28,8)
    const straight=A(20.84,21.88),five=A(22,22.9)
    const Xk=i=>routePoint(5,i)[0]
    const view=chart(8,1),{X,Y}=view
    const w=K(17.7,0,18.56,1.06,18.87,1.94,19.12,2.84,19.32,3.6,19.6,4.35,20,5.3)
    const stops=[0,1,.24+1,2.28,3.67,4.18]
    fade(A(17.2,18.19)*(1-A(27.13,28)),()=>{
      if(q<19.96)for(let i=0;i<5;i++){
        const a=Xk(i)+29,b=Xk(i+1)-29,y=97
        arrow(a,y,b,y,teal,3,11)
        if(i===0)dot(Xk(0),y,25,paper,ink,3)
        dot(Xk(i+1),y,25,paper,teal,3)
        if(i===0)txt(0,Xk(0),143,22,ink)
        txt(i+1,Xk(i+1),143,22,teal)
      }
      if(q>=19.96)weave(n,straight,teal,t,1,.1*blend,1,true)
      fade(waiting,()=>{
        const x=Xk(Math.min(5,w))
        dot(x,97,12,teal)
        const width=872/stops.at(-1)
        const b=stops[Math.floor(w)]??stops.at(-1)
        const xp=192+width*lerp(b,stops[Math.floor(w)+1]??b,w%1)
        path([[x,128],[x,213],[xp,356]],ochre,2.5,[6,5])
        for(let j=0;j<5;j++){
          const x1=192+width*stops[j],x2=192+width*stops[j+1]
          if(w<=j)break
          const xm=Math.min(xp,x2),Y0=390
          line(x1,Y0,xm,Y0,j%2?teal:wine,8);line(x1,Y0-14,x1,Y0+14,ink,2.5)
          if(w>j+.65)txt('τ'+(j+1),(x1+x2)/2,Y0+51,27,j%2?teal:wine)
        }
        halo(xp,390,ochre,q)
        txt('τ1 + τ2 + τ3 + τ4 + τ5',640,524,30)
      })
    })
    fade(plot*A(19.47,20.07),()=>{
      view.axes(1,[0,1,2,3,4,5,6,7,8],[.5,1],q<25?'P':'y')
      const bands=between(19.85,20.38,24.74,25.59)
      fade(bands,()=>{
        for(let j=0;j<5;j++){
          const top=x=>1-arrival(j+1,x),bot=x=>j?1-arrival(j,x):0
          const m=j?A(21.92+j*.18,22.63+j*.18):1
          const limit=m*t
          if(limit<=0)continue
          view.fill(bot,top,limit,[wine+'28',teal+'30',teal+'47',teal+'60',teal+'79'][j])
          view.graph(top,limit,teal+'82',2.2)
          if(limit>.45){
            const center=(top(limit)+bot(limit))/2
            if((top(limit)-bot(limit))>.073)txt(j,X(limit)+21,Y(center),21,teal,'left')
          }
        }
      })
      const F=x=>arrival(1,x),G=x=>arrival(5,x)
      const fu=x=>F(x)*lerp(1,survival(x),blend),gu=x=>G(x)*lerp(1,survival(x),blend)
      fade(between(19.8,20.3,21.97,22.37),()=>{
        view.graph(x=>event(x,0),t,ink,4)
        view.dotAt(t,event(t,0),ink)
        txt('P(0) = exp(−t)',719,386,30)
        txt('≈ '+fixed(event(t,0)),719,438,33,wine)
        if(t>.98)line(X(1),Y(event(1,0)),X(1),Y(0),ink,2,[4,5])
      })
      fade(straight,()=>{
        view.graph(fu,t,wine,5);view.dotAt(t,fu(t),wine)
        if(q>21.35&&q<22.61)txt('F₁ = 1 − exp(−t)',717,253,30,wine)
      })
      fade(between(22.55,23.12,24.66,25.07),()=>{
        txt('P(0) + ⋯ + P(4)',897,332,27,teal)
        txt('F₅ = 1 − Σ P(k)',897,386,30,teal)
      })
      const tail=A(22.93,24.02)
      fade(tail,()=>{
        const end=t*tail
        view.graph(gu,end,teal,5,[12,6]);view.dotAt(end,gu(end),teal)
      })
      fade(blend*(1-A(27.53,28)),()=>{
        for(const [i,fn]of [F,G].entries()){
          const c=colors[i],u=i?gu:fu
          view.graph(fn,t,c+'58',2.5,[5,6])
          view.fill(u,fn,t,c+'0D')
          line(X(t),Y(fn(t)),X(t),Y(u(t)),c,2.5,[3,5])
          dot(X(t),Y(fn(t)),5,c+'79')
        }
        view.graph(survival,t,ochre+'AD',2.5,[3,6])
        txt('y = S(t) F(t)',840,493,32,ink)
      })
    })
  }
  function alarms(params){
    const labMode=!!params
    const h=params?.threshold??K(29,.55,35,.55,35.88,.10,36.24,.10,36.88,.80,37.2,.8,37.56,.55)
    const T=params?.horizon??K(28,8,28.96,3,37.31,3,37.92,.5,38.76,8)
    const plot=chart(8,1),{X,Y}=plot
    const t=K(29.9,0,30.65,first,31,1.21,31.85,timing[0],32.43,timing[0],32.99,2.73,33.8,3,34,3,35,3)
    const sensorTime=labMode||q>=34||q<29.86?T:t
    const preview=labMode?1:A(28,28.35)
    const visible=labMode?1:A(28.85,29.78)
    const emphasis=between(30.88,31.46,32.65,33.11)
    const fadeout=1
    fade(fadeout,()=>{
      plot.axes(1,[0,1,2,3,4,5,6,7,8],visible?[]:[.5,1],'y')
      area(X(T),Y(1),X(8)-X(T),Y(0)-Y(1),'#A38A6F13')
      fade(preview,()=>line(X(T),Y(0),X(T),Y(1),ink,2.4,[7,5]))
      const align=X(T)<194?'left':X(T)>1090?'right':'center'
      fade(preview,()=>txt('T = '+fixed(T,1),X(T),144,25,ink,align,140))
      for(const [j,m]of sources.entries()){
        const fn=x=>sensor(m,x),c=colors[j]
        const tim=within(m,Math.min(T,Math.max(sensorTime,.001)))
        const value=fn(tim),full=peak(m,T),trigger=alarm(m,T,h),dash=j?[12,6]:[]
        fade(preview,()=>plot.graph(fn,8,c+'70',3.2,dash))
        plot.graph(fn,T,c,5+.6*preview,dash)
        fade(1-preview,()=>plot.dotAt(T,fn(T),c))
        fade(preview,()=>plot.under(fn,Math.min(sensorTime,T),c+'10'))
        const x=j?Math.min(986,790+.19*X(tim)):Math.max(260,157+.65*X(tim)),y=j?92:60
        fade(preview,()=>{
          const at=sensorTime
          const real=peak(m,Math.min(at,T))
          const ring=real>h&&visible>.98
          bell(x-150,y,ring,c,q)
          txt((j?'P₅':'P₁')+' '+smallPeak(real),x+2,y,30,c,'center',225)
          if(visible>.98)txt(ring?'> θ':'≤ θ',x+125,y,26,ring?ochre:c,'left',67)
          const x1=X(tim),y1=Y(value)
          const amount=labMode||q>=34?1:1-between(29.55,29.86,29.88,30.34)
          fade(amount,()=>{
            path([[x,y+29],[x,120],[x1,y1]],c+'78',2.2,[5,7])
            halo(x1,y1,c,q,7)
            if(!labMode&&q>=29.86&&q<34){
              plot.dotAt(t,fn(t),c,8)
              line(X(t),Y(0),X(t),Y(fn(t)),c+'66',2,[5,6])
            }
          })
        })
      }
      if(visible>0)plot.threshold(h,visible)
      if(!labMode){
        fade(between(30.13,30.74,31.08,31.48),()=>{
          plot.dotAt(first,.55,ochre)
          txt('t ≈ '+fixed(first,4),435,420,28,ochre)
          line(X(first)+9,Y(.55)+10,352,400,ochre,2)
        })
        fade(emphasis,()=>{
          const v=m1(t),f=survival(t)*Math.exp(-t),out=.1*v
          const x=X(t),y=Y(v)
          arrow(x+26,y+420*f+14,x+26,y+15,teal,4)
          arrow(x+53,y+14,x+53,y+14+420*out,wine,4)
          txt(fixed(f,4)+'  '+(Math.abs(f-out)<.001?'≈':f>out?'>':'<')+'  '+fixed(out,4),873,235,30,ink)
          txt(L('流入與移除','Inflow and loss'),873,195,23,grey)
        })
      }
    })
  }

  // Rewind each existing mathematical trace along its own x-axis. Keep
  // the same origin and rotate the sampling points into the next route.
  function shiftAxes(pass){
    const z=pass?lin(46.68,47.27,q):lin(38.07,39.06,q)
    const scale=sm(.41,1,z),rewind=sm(0,.57,z)
    const start=pass?10:8,max=lerp(start,pass?3:10,scale)
    const height=lerp(pass?.18:1,pass?1:.18,scale)
    const left=lerp(pass?130:126,pass?133:130,scale)
    const right=lerp(pass?1104:1150,pass?1026:1104,scale)
    const top=lerp(pass?175:182,pass?183:175,scale)
    const bottom=lerp(pass?527:533,pass?525:527,scale)
    const p=chart(max,height,left,right,top,bottom),{X,Y}=p
    const ticks=scale<.5?(pass?[0,3,6,9,10]:[0,1,2,3,4,5,6,7,8]):(pass?[0,1,2,3]:[0,3,6,9,10])
    p.axes(1,ticks,[])
    const to=start*(1-rewind)
    if(pass){
      p.graph(multi,to,ink,4.6)
      fade(1-sm(0,.26,z),()=>p.threshold(.125,1,3))
    }else{
      p.graph(m1,to,wine,5);p.graph(m5,to,teal,5,[13,7])
      fade(1-sm(0,.21,z),()=>p.threshold(.55))
      for(const j of [0,1]){
        const t=peak(sources[j],K(37.96,.5,38.76,8))
        fade(1-sm(0,.24,z),()=>bell(123+746*j,57+32*j,t>.55,colors[j],q))
      }
    }
    const n=pass?5:7,fly=sm(.13,.91,z)
    for(let i=0;i<=n;i++){
      const local=sm(.014*i,.83+.019*i,fly)
      const t=to*i/n,from=[X(t),Y(pass?multi(t):i%2?m1(t):m5(t))]
      const dest=routePoint(n,i)
      const pos=quad(from,[lerp(from[0],dest[0],.5)+55*Math.sin(i),Math.max(29,from[1]-125)],dest,local)
      const r=lerp(6,25,local)
      dot(...pos,r,paper,i===0?ink:teal,2.5)
      dot(...pos,lerp(4,i===0?21:0,local),i===0?ink:teal)
    }
    fade(sm(.73,1,z),()=>{
      weave(n,pass?.95:.25,pass?wine:teal,0,0,pass?.1:.25)
      if(pass){
        txt('95.0%',638,70,24,wine);txt('5.0%',638,135,23,teal)
      }else{
        txt('¼',642,72,27,wine);txt('¾',645,132,27,teal)
      }
    })
  }
  function twinPeaks(){
    const open=1
    const t=K(39.06,0,40.11,1.21,41,3.17,41.94,10,44.95,10)
    const plot=chart(10,.18,130,1104,175,527),{X,Y}=plot
    const p=x=>Math.exp(-.25*x)*.25*arrival(1,x)
    const r=x=>Math.exp(-.25*x)*.75*arrival(7,x)
    const layer=between(39.93,40.54,41.86,42.93)
    const sampleAlpha=between(42.89,43.7,46.71,47.37)
    const level=q<45.01?0:Math.floor(K(45,0,45.96,4.95,46.14,4.91,46.6,0))
    const d=grids[level],box=between(44.91,45.37,46.72,47.34)
    fade(1,()=>{
      fade(1-A(42.77,43.68),()=>{
        weave(7,.25,teal,t,0,.25,open)
        txt('¼',642,72,27,wine)
        txt('¾',645,132,27,teal)
        fade(between(39.95,40.4,41.72,42.16),()=>txt('d = 0.25',1060,132,24,grey))
      })
      plot.axes(open,[0,3,6,9,10],[.05,.1,.15])
      fade(layer,()=>{
        plot.under(p,t,wine+'33')
        plot.fill(p,multi,t,teal+'29')
        plot.graph(p,t,wine,3.5)
        const z=A(40.07,40.86)
        plot.graph(x=>r(x)+z*p(x),t,teal,3,[8,4])
        plot.dotAt(t,p(t),wine);plot.dotAt(t,multi(t),teal)
      })
      plot.graph(multi,t,ink,4.6)
      if(t<10)plot.dotAt(t,multi(t),ink,9)
      for(const [i,u]of [extrema[0],extrema[2]].entries())fade(between(40.91+i*.65,41.45+i*.53,42.96,43.76),()=>{
        const c=i?teal:wine
        halo(X(u),Y(multi(u)),c,q,7)
        txt(fixed(multi(u),5),X(u),Y(multi(u))-36,28,c)
      })
      fade(A(41.8,42.16),()=>plot.threshold(.125,A(41.8,42.81),3))
      fade(sampleAlpha,()=>{
        const started=K(42.88,0,43.99,10)
        for(const [u,v]of d.samples){
          if(u>started)continue
          line(X(u),Y(0),X(u),Y(v),teal+'75',2,[5,5])
          dot(X(u),Y(v),7,teal,paper,2)
        }
        const best=d.samples.find(x=>x[1]===d.lo)
        fade(between(43.8,44.31,44.86,45.21),()=>{
          const v=A(44.1,44.95)
          path([[X(best[0]),Y(best[1])],[X(best[0]),lerp(Y(best[1]),120,v)],[lerp(X(best[0]),740,v),120]],teal,2.5)
          txt('P ≥ '+fixed(d.lo,6),770,120,31,teal,'left')
        })
      })
      // Enclosures can exceed the visible axis. Cap the fill and mark
      // the clipped upper bounds with arrows. The side bracket uses full scale.
      fade(box,()=>{
        for(const [a,b,v] of d.cells){
          const top=Math.max(Y(v),175)
          area(X(a),top,X(b)-X(a),Y(0)-top,teal+'10')
          line(X(a),top,X(b),top,wine,2.5)
          line(X(a),top,X(a),Y(0),wine+'50',1.5)
          if(Y(v)<175)arrow(X((a+b)/2),188,X((a+b)/2),153,wine,3)
        }
        const y=v=>521-1150*v,h=decision(d.lo,d.hi,.125)
        const x=1172
        line(x,y(d.lo),x,y(d.hi),ink,4)
        for(const v of [d.lo,d.hi])line(x-14,y(v),x+14,y(v),ink,3)
        dot(x,y(.125),6,ochre)
        txt(h===null?'?':'✓',x,563,33,h===null?ochre:teal)
        txt('S(a) F(b) ≥ y(t)',308,73,29,wine)
        txt(fixed(d.lo,4)+' ≤ P ≤ '+fixed(d.hi,4),845,73,30,ink)
        if(h===null)txt(L('未能判定','Unresolved'),845,121,24,ochre)
        else txt(L('確定響起','Alarm'),845,121,24,teal)
      })
    })
  }
  function margins(){
    const warm=1,strip=A(49.82,50.99)
    const p=K(47.86,.95,48.89,.9),t=K(47.27,0,47.97,3,48.68,1,49.9,3)
    const h=K(53.91,.55,54.7,.64)
    const y0=x=>mix(.95,x),y1=x=>mix(.9,x)
    const frame=chart(3,1,133,1026,183,525),{X,Y}=frame
    const lo=splits[0][1]-.05,hi=splits[0][1]+.05
    const slide=A(51.09,51.99),computed=A(54.86,55.49)
    const offset=A(55.95,56.95)
    fade(warm*(1-A(56.28,56.91)),()=>{
      weave(5,p,wine,t,0,.1)
      txt(mark(100*p,1)+'%',638,70,24,wine)
      txt(mark(100*(1-p),1)+'%',638,135,23,teal)
      frame.axes(1,[0,1,2,3],[1])
      fade(between(48.64,49.29,50.13,50.91),()=>{
        frame.graph(m1,t,wine+'99',3,[6,6]);frame.graph(m5,t,teal,3.5,[7,5])
        const x=X(t)
        line(x,Y(m1(t)),x,Y(m5(t)),teal,3,[4,4])
        frame.dotAt(t,m1(t),wine);frame.dotAt(t,m5(t),teal)
        frame.dotAt(t,mix(p,t),ochre)
        txt('p y₁ + (1 − p) y₅',590,413,32,ink)
      })
      frame.graph(y0,q<48?t:3,wine,5)
      if(q<48.9)frame.dotAt(t,y0(t),wine)
      fade(between(48.04,48.72,50.21,50.91),()=>{
        frame.graph(x=>mix(p,x),3,teal,4.8,[9,6])
      })
      fade(strip,()=>{
        const end=3*strip
        frame.fill(x=>Math.max(0,y0(x)-.05),x=>y0(x)+.05,end,ochre+'28')
        frame.graph(x=>Math.max(0,y0(x)-.05),end,ochre,2.6,[6,5]);frame.graph(x=>y0(x)+.05,end,ochre,2.6,[6,5])
        const p0=splits[0],a=X(p0[0]),b=Y(p0[1])
        frame.dotAt(...p0,wine,8)
        const x=lerp(X(end),1113,slide),z=lerp(y0(end),p0[1],slide)
        const l=Y(Math.max(0,z-.05)),r=Y(z+.05)
        line(x,r,x,l,ochre,3)
        if(slide>0){
          const sx=lerp(a,1113,slide)
          line(a,b,sx,b,wine,2,[4,6])
          for(const y of [l,r])line(x-13,y,x+13,y,ochre,3)
        }
        if(q<51.87)txt('|Δy| ≤ 0.05',636,456,34,ochre)
        else{
          txt(fixed(p0[1],4),a,b-46,26,wine)
          txt('± 0.05',x,Y(hi)-39,25,ochre)
          txt(fixed(lo,4),x+17,Y(lo)+5,22,ochre,'left',89)
        }
      })
      fade(A(51.87,52.47),()=>{
        frame.threshold(h,1)
        line(X(3),Y(h),1142,Y(h),ochre,3,[5,5])
        const gap=lo-h
        const msg=computed>.5?fixed(splits[1][1],4)+' > 0.64':gap>0?fixed(lo,4)+' > '+fixed(h,2):fixed(lo,4)+' ≤ '+fixed(h,2)
        txt(msg,637,435,33,computed>.5?teal:gap>0?wine:ochre)
        txt(computed>.5?L('兩者都響','Both trigger'):gap>0?L('保證響起','Alarm guaranteed'):L('界限不足','Inconclusive bound'),637,483,24,ink)
      })
      if(computed>0){
        frame.graph(y1,3*computed,teal,4.5,[10,5])
        const j=3*computed
        if(j<splits[1][0])frame.dotAt(j,y1(j),teal)
        if(j>=splits[1][0])frame.dotAt(...splits[1],teal)
      }
      fade(offset,()=>{
        for(const [x,y,c]of [[449,97,teal],[772,49,wine]]){
          arc(x,y,19+q%1*7,c,3)
        }
      })
    })
  }

  function heldOut(){
    const enter=A(57.06,57.55),spread=A(57.52,58.74)
    const open=A(58.55,59.36)
    const arrange=A(59,59.98)
    const rows=K(59.5,1,60.08,32),threshold=K(60.1,0,60.91,1)
    const center=K(59,640,60.6,514,62.3,456,65.69,430,66.94,640)
    const fall=A(66.72,67.41)

    const theta=[.15,.35,.55]
    const origin=(type,size)=>{

      const x=lerp(640,258+380*type,sm(.1,.72,spread)),y=lerp(302,164+149*size,sm(.45,1,spread))
      return [x,y]
    }
    // One small drawing represents a family. The held-out weights are not shown.
    fade(enter*(1-open),()=>{
      for(let k=0;k<3;k++){
        const x=258+380*k
        if(k!==1&&spread<.03)continue
        fade(k===1?1:spread,()=>{
          txt([L('稠密','Dense'),L('稀疏','Sparse'),L('跨層','Skip')][k],x,65,25,colors[k%2])
          for(let j=0;j<3;j++){
            if(j!==1&&spread<.4)continue
            fade(j===1?1:sm(.42,.88,spread),()=>{
              const [cx,cy]=origin(k,j)
              const n=[6,10,20][j]
              const loc=i=>[cx-127+254*i/(n-1),cy+17*Math.sin(PI*i)]
              for(let i=0;i<n;i++){
                const P=loc(i)
                for(let z=i+1;z<n;z++){
                  if(k===1&&z!==i+1&&!(z===i+3&&i%4===0))continue
                  if(k===2&&!(z===i+2||z===i+5||z===n-1&&i>n-4))continue
                  if(k===0&&Math.abs(i-z)>12&&i%3===0)continue
                  const side=(i+z)%2?1:-1
                  const p=t=>arch(P,loc(z),side*(6+42*(z-i)/n),t)
                  path(seq(13,u=>p(u/12)),k===0?wine+'59':teal+'A8',k===0?1:1.6)
                  if((i+z)%9===2)dot(...p((q+i*.13+z*.25)%1),3,ochre)
                }
                dot(...P,n===20?4.5:6,k===1?teal:wine,paper,1)
              }
              if(k===0)txt('n = '+n,114,cy,21,ink,'right',74)
            })
          }
        })
      }
      fade(1-sm(.02,.32,spread),()=>txt(L('預留的合成網絡','Held-out synthetic networks'),640,444,33,ink))
    })
    if(q<58.52)return

    const base=K(62.87,0,63.87,cases.certified[0],64.09,cases.certified[0],64.93,cases.certified[3])
    const awarded=Math.floor(base)
    const changes=Math.floor(cases.changed*A(61.95,62.67))
    const separate=between(64.82,65.65,65.95,66.64)
    const appear=sm(58.55,59.13,q)
    const buckets=[[],[],[],[],[]]
    const tilt=K(59.23,-.69,60.88,0,61.77,.16,62.55,0,65.39,-.18,66.71,-.35)
    const cs=Math.cos(tilt),sn=Math.sin(tilt)
    const pairN=Math.round(rows)
    const nQueries=32*72*3
    let k=0
    for(const {pair,group,h,c,s:sin} of held){
      const ordinal=k++
      if(pair>=pairN||h!==1&&threshold===0)continue
      const r=lerp(225,93+5.26*pair,lin(1,25,rows))
      const cx=c*cs-sin*sn,cy=sin*cs+c*sn
      let x=center+r*cx,y=313+r*cy
      if(arrange<1){
        const size=Math.floor(group/8)%3,type=Math.floor(group/24)
        const src=origin(type,size)
        const z=tau*(group%8)/8
        x=lerp(src[0]+70*Math.cos(z),x,arrange)
        y=lerp(src[1]+43*Math.sin(z),y,arrange)
      }
      const changed=ordinal>=nQueries-changes
      let color=changed?2:ordinal<awarded?1:0
      if(q<61.95)color=h===1?1:h===0?0:3
      let radius=lerp(6,1.73,lin(1,26,rows))
      if(threshold<1&&h!==1)radius*=threshold
      if(q>64.8&&ordinal>=6473){
        const i=changed?ordinal-6740:ordinal-6473
        const dx=changed?1000:1000,dy=changed?166:464
        const a=i*2.39996,rr=6.5*Math.sqrt(i)
        x=lerp(x,dx+rr*Math.cos(a),separate)
        y=lerp(y,dy+rr*Math.sin(a),separate)
        radius=lerp(radius,2.5,separate)
      }
      if(fall>0){
        const j=cy<0?0:1
        x=lerp(x,1155-1030*Math.acos(Math.max(-1,Math.min(cx,1)))/PI,fall)
        y=lerp(y,184+j*284+(pair-15.5)*(80/31),fall)
        if(fall>.38)color=j?1:2
      }
      buckets[color].push(x,y,radius)
    }
    fade(appear*(1-sm(.39,1,fall)),()=>{
      for(const [i,b]of buckets.entries()){
        if(!b.length)continue
        g.fillStyle=[grey,teal,wine,ochre,ink][i];g.beginPath()
        for(let j=0;j<b.length;j+=3){
          const x=b[j],y=b[j+1],r=b[j+2]
          if(r<.1)continue
          if(r<2)g.rect(x-r,y-r,2*r,2*r)
          else{g.moveTo(x+r,y);g.arc(x,y,r,0,tau)}
        }
        g.fill()
      }
    })
    fade(between(59.73,59.98,66.2,66.73),()=>{
      const n=pairN===32?threshold===1?6912:2304:72
      txt(show(n),center,313,40,ink,'center',163)
      if(q>=60.14&&q<61.78){
        const x=893
        for(let j=0;j<3;j++){
          const y=210+j*101
          const col=[grey,teal,ochre][j]
          const u=sm(j*.22,.55+j*.22,threshold)
          fade(u,()=>{
            line(x-64,310,x+13,y,col,2.5);dot(x+13,y,8,col)
            txt('θ = '+fixed(theta[j],2),x+43,y,29,col,'left')
          })
        }
      }
    })
    fade(between(59,59.58,60.04,60.35),()=>{
      txt('3 × 3 × 8 = 72',902,222,32,ink,'left',317)
      txt('2 × 2 × 2 × 4',902,298,27,teal,'left')
      txt('r     d     T     λ',902,341,23,grey,'left')
    })
    fade(between(61.68,62.33,62.79,63.28),()=>{
      txt('172',957,234,48,wine)
      txt(L('改變','Changed'),957,284,24,wine)
      txt('6,740',957,382,45,grey)
      txt(L('不變','Unchanged'),957,432,24,grey)
    })
    fade(between(62.99,63.42,64.74,65.12),()=>{
      txt(L('保證不變','Certified unchanged'),969,176,25,ink,'center',420)
      txt('3,147',967,264,45,q<64?teal:grey)
      txt(L('範數界','Norm bound'),967,311,23,grey)
      fade(A(63.98,64.56),()=>{
        txt('6,473',967,393,45,teal)
        txt(L('路徑包絡','Path envelope'),967,445,23,teal)
      })
    })
    fade(separate,()=>{
      txt('439',765,312,38,ink)
      path([[811,312],[871,196]],wine,2)
      path([[811,312],[871,449]],grey,2)
      txt('172',826,144,30,wine);txt('267',826,491,30,grey)
    })
    fade(between(66,66.32,66.57,66.89),()=>{
      txt(L('兩組路徑分佈','Both path laws'),1045,244,25,ink,'center',326)
      for(let i=0;i<2;i++)run(z=>arch([830,351],[1120,351],40-80*i,z),colors[i],q,1,3.4,4)
    })
  }
  function returnToDye(){
    const appear=A(66.92,67.48),gather=1-A(68.87,69.87)
    const t=K(66.4,0,67.13,.1,68.17,1.34,69.06,2.72,70,3,71.56,2.31,72.91,.36,74.97,3)
    const varD=between(69.87,70.44,70.68,71.16),V=between(70.86,71.27,71.76,72.15)
    const h=K(71.97,.55,72.39,.73,72.84,.49,73.13,.55)
    fade(appear,()=>{
      for(let j=0;j<2;j++){
        vesselRow(j,t,{gather,hide:0,showstack:0,read:1-gather,clock:q,remove:varD,variable:varD,volume:V,rule:q>71.98?h:0})
        const z=survival(t),y=184+j*284
        fade(sm(.5,1,gather),()=>{
          const fill=640-515*z
          area(fill,y-40,1030*z,81,colors[j])
          const x=640+515*z
          dot(x,y,9,colors[j],paper,2)
          line(x,y,162+300*t,251+462*(1-z),colors[j]+'6C',2,[6,5])
        })
        fade(between(72.94,73.54,74.02,74.66),()=>{
          const x=lerp(134,1144,A(73.46,73.94))
          arc(x,y,81,ochre,3,0,tau)
        })
      }
      fade(gather,()=>{
        const P=x=>[162+300*x,251+462*(1-survival(x))]
        line(162,236,162,395,grey,2)
        line(162,395,1062,395,grey,2)
        txt('t',1091,395,23)
        txt('S',134,249,25)
        txt('1',106,252,21,grey)
        txt('S(t) = exp(−0.1 t)',845,270,29,ink)
        const pts=seq(60,i=>P(t*i/59))
        path(pts,wine,7)
        path(pts,teal,4,[7,5])
        dot(...P(t),9,teal,wine,3)
      })
      fade(varD,()=>txt('S′ = −Σ dᵢ xᵢ      (d₀ ≠ d₁)',644,327,28,ink))
      fade(between(71.99,72.25,72.75,73),()=>txt('θ = '+fixed(h,2)+'  ?',640,329,32,ochre))
      fade(A(73.9,74.5),()=>txt('T = '+fixed(t,2)+'     ·     θ = 0.55',640,329,31,ochre))
    })
  }
  function familyBridge(){
    const u=A(56.18,57.48)
    for(let i=0;i<6;i++){
      const a=routePoint(5,i),b=[640-127+254*i/5,313]
      const [x,y]=quad(a,[a[0],218+97*Math.sin(i)],b,u)
      dot(x,y,lerp(23,6,u),paper,teal,2.5)
      dot(x,y,lerp(3,6,u),teal)
      if(i>0){
        const x1=lerp(130+1020*(i-1)/5,640-127+254*(i-1)/5,u)
        fade(taper(u),()=>line(x1,y,x,y,teal,1.8,[5,5]))
      }
    }
  }
  if(s.params){alarms(s.params);return}
  if(q>56.18&&q<57.48)familyBridge()
  if(q<10.02)tanksToMatrix()
  if(q>=9.25&&q<18.18)spectrum()
  if(q>=17.2&&q<28)arrivals()
  if(q>=28&&q<38.07)alarms(null)
  if(q>=38.07&&q<39.06)shiftAxes(0)
  if(q>=39.06&&q<46.68)twinPeaks()
  if(q>=46.68&&q<47.27)shiftAxes(1)
  if(q>=47.27&&q<57.48)margins()
  if(q>=56.61&&q<67.41)heldOut()
  if(q>=66.54)returnToDye()
}
