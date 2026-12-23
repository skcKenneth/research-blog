import {survival,event,arrival,sensor,tanks,mix,within,peak,alarm,decision,first,splitPeak,multi,envelope,extrema,cases} from './dataModel.mjs'

const pink='#FF88A4', blue='#60DDCA', gold='#FFD27A', ink='#FFF3E7', muted='#C8C0CC', wine='#7A1E3A', dark='#17141C'
const colors=[pink,blue],clamp=v=>Math.min(1,Math.max(0,v)),lerp=(a,b,p)=>a+(b-a)*p
function ease(t){const f=clamp(t);return f*f*(3-2*f)}
const fixed=(v,k=3)=>v.toFixed(k)
const smallPeak=v=>v>0&&v<.00005?'< 0.0001':'≈ '+fixed(v,4)
const show=(v)=>v.toLocaleString('en-US')
const pts=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const yue=(yes)=>yes?'響':'未響', en=yes=>yes?'alarm':'quiet'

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
const grids=pts(6,i=>envelope(3/2**i))
const sub='₀₁₂₃₄₅₆₇₈₉ᵢⱼₘₐᵦ',base='0123456789ijmAB'
export function draw(g,s){
  g.lineJoin='round';g.lineCap='round'
  const q=s.cue,u=s.u,v=q+u,move=(a,b)=>ease((v-a)/(b-a)),e=ease(u)
  const L=(z,a)=>s.lang==='zh'?z:s.lang==='en'?a:z+'  '+a
  function txt(str,x,y,size=24,c=ink,align='center',max=1180,bold=true){
    g.font=(bold?'bold ':'')+size+'px "Microsoft JhengHei", Arial, sans-serif'
    g.fillStyle=c;g.textAlign=align;g.textBaseline='middle'
    // Paint indices explicitly. Some headless renderers lack Unicode subscripts.
    if(typeof str==='string'&&/[₀-₉ᵢⱼₘₐᵦ]/u.test(str)){
      const main=g.font,small='bold '+Math.round(size*.76)+'px Arial, sans-serif'
      const chunks=str.split(/([₀-₉ᵢⱼₘₐᵦ]+)/u).map((val,i)=>{
        const word=i%2?[...val].map(ch=>base[sub.indexOf(ch)]).join(''):val
        g.font=i%2?small:main
        return [word,g.measureText(word).width]
      })
      const width=chunks.reduce((a,b)=>a+b[1],0),ratio=Math.min(1,max/width)
      let pos=x-(align==='center'?.5:align==='right'?1:0)*width*ratio
      g.textAlign='left'
      chunks.forEach(([word,w],i)=>{
        if(word){g.font=i%2?small:main;g.fillText(word,pos,y+(i%2?size*.22:0),w*ratio)}
        pos+=w*ratio
      })
      return
    }
    g.fillText(''+str,x,y,max)
  }
  function rect(x,y,w,h,c,r=0){
    g.fillStyle=c
    if(!r){g.fillRect(x,y,w,h);return}
    r=Math.min(r,h/2,w/2)
    g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r)
    g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()
  }
  function fade(a,fn){if(a<=0)return;const old=g.globalAlpha;g.globalAlpha=old*clamp(a);fn();g.globalAlpha=old}
  function path(p,c,w=3,dash=[],offset=0,fill=false){
    g.beginPath();g.moveTo(...p[0])
    for(let i=1;i<p.length;i++)g.lineTo(...p[i])
    if(fill){g.closePath();g.fillStyle=c;g.fill();return}
    g.setLineDash(dash);g.lineDashOffset=offset;g.strokeStyle=c;g.lineWidth=w;g.stroke();g.setLineDash([]);g.lineDashOffset=0
  }
  function line(x,y,a,b,c,w=3,d=[],offset=0){path([[x,y],[a,b]],c,w,d,offset)}
  function dot(x,y,r,c,stroke=dark,w=2){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();if(w){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
  function halo(x,y,c,r=40){const glow=g.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,c+'68');glow.addColorStop(1,c+'00');rect(x-r,y-r,r*2,r*2,glow)}
  function tip(x,y,c,size=8){path([[x,y],[x-size,y-size*.65],[x-size,y+size*.65]],c,0,[],0,true)}
  function tag(x,y,w,label,c=ink,bg=wine,size=24){
    rect(x-w/2,y-21,w,42,bg,9);txt(label,x,y,size,c,'center',w-12)
  }
  // Cartesian plot in data units. Curves and their moving probes share transforms.
  function plot(x,y,w,h,xmax,ymax,xt,yt){
    const X=t=>x+w*t/xmax,Y=a=>y+h*(1-a/ymax)
    for(const a of yt){line(x,Y(a),x+w,Y(a),'#443943',1.5);txt(a,x-13,Y(a),20,muted,'right')}
    for(const t of xt){
      line(X(t),y,X(t),y+h,'#352E39',1.5)
      txt(t,X(t),y+h+24,20,muted)
    }
    path([[x,y],[x,y+h],[x+w,y+h]],'#857681',2)
    txt('t',x+w+23,y+h+21,24,muted)
    function curve(fn,c,to=xmax,wd=4,d=[],from=0,area=null){
      if(to<=from)return
      const n=Math.max(4,Math.ceil(180*(to-from)/xmax)),p=pts(n+1,i=>{const t=lerp(from,to,i/n);return [X(t),Y(fn(t))]})
      if(area){const fill=g.createLinearGradient(0,y,0,y+h);fill.addColorStop(0,area+'55');fill.addColorStop(1,area+'03');path([[X(from),Y(0)],...p,[X(to),Y(0)]],fill,0,[],0,true)}
      path(p,c,wd,d)
    }
    function probe(t,a,c,r=7){halo(X(t),Y(a),c,26);dot(X(t),Y(a),r,c)}
    return {X,Y,curve,probe}
  }
  function route(j,x,y,w,sz=23){line(x,y,x+42,y,colors[j],4,j?[8,7]:[]);txt(j?L('長路','chain'):L('直路','direct'),x+55,y,sz,colors[j],'left',w-55)}
  // Six tanks have fixed capacity 1. Colour widths on the stacked strips equal amounts.
  function network(j,t,y,inject=1,detail=1,focus=0){
    const values=tanks(j?5:1,t).map(x=>x*inject),c=colors[j],X=i=>105+116*i
    const tube=(p,amount)=>{
      path(p,'#4C3C4B',6)
      if(amount>0)path(p,c,1+4*Math.sqrt(amount),[7,11],-t*64-v*23)
      tip(...p[p.length-1],amount?c:muted,11)
    }
    if(j)for(let i=0;i<5;i++)tube([[X(i)+35,y-29],[X(i+1)-36,y-29]],values[i])
    else{
      // The four unused direct links are drawn faintly. Their source tanks stay empty.
      for(let i=4;i>=0;i--){
        const xa=X(i),xb=X(5),top=y-109-5*(4-i)
        const elbow=[[xa,y-77],[xa,top+7],[xa+7,top],[xb-8,top],[xb,top+7],[xb,y-78]]
        fade(i?detail*.33:1,()=>tube(elbow,values[i]))
      }
    }
    for(let i=0;i<6;i++){
      const x=X(i),a=values[i],h=74*a,lit=i===5||i===0
      if(i===5)halo(x,y-31,c,65)
      rect(x-32,y-76,64,77,'#231E29',5)
      if(a>0){
        const fill=g.createLinearGradient(0,y-74,0,y);fill.addColorStop(0,i===5?c:'#E8CFCA');fill.addColorStop(1,i===5?c+'78':'#957282')
        rect(x-29,y-h,58,h,fill);line(x-29,y-h,x+29,y-h,i===5?c:ink,2)
      }
      path([[x-32,y-76],[x-32,y+2],[x+32,y+2],[x+32,y-76]],i===5?c:lit?ink:'#8F7A87',3)
      for(let r=1;r<=3;r++)line(x-31,y-r*18.5,x-25,y-r*18.5,muted,1.5)
      txt(i,x,y+24,21,i===5?c:muted)
      if(focus&&a>0)fade(focus,()=>{
        for(let r=0;r<3;r++){const f=(t*2+r/3+v)%1;fade(Math.sqrt(a)*(1-f),()=>dot(x-14+14*r,y-77-25*f,3.5,gold,dark,0))}
      })
    }
    return values
  }
  function opening(){
    const t=q===0?1.6*e:q<=2?0:((v-3)/6)*3
    const inj=q===1?0:q===2?e:1
    const detail=move(1,2),loss=move(4,4.5)*(1-move(5.4,6))
    route(0,56,114,254);route(1,56,367,254)
    const a=network(0,t,292,inj,detail,loss),b=network(1,t,518,inj,detail,loss)
    tag(602,114,220,'t = '+fixed(t,2),ink,'#502035')
    if(q===2){
      for(const y of [292,518])fade(1-move(2.82,3),()=>line(105,y-110,105,y-74*inj,gold,5,[4,7],-u*70))
    }
    if(q>=4&&q<6)txt('d = 0.1',607,367,25,gold)
    line(759,114,759,564,'#49333F',2)
    txt(q<6?L('假想實驗','Thought experiment'):L('存量','Amount'),1000,121,26,ink,'center',430)
    const total=inj*survival(t)
    for(const [j,arr]of [a,b].entries()){
      const y=195+165*j,c=colors[j]
      route(j,792,y,225,22);txt('Σ = '+fixed(total),1200,y,24,ink,'right')
      rect(792,y+32,408,35,'#372C38',5)
      let x=793
      arr.forEach((a,i)=>{if(a>0){const w=a*406;rect(x,y+33,Math.max(.3,w-.8),33,i===5?c:['#DCC4BC','#AF90A7','#A57F93','#94667E','#80566D'][i]);x+=w}})
      if(q===0||q>=6){
        const end=x-arr[5]*203
        line(end,y+71,end,y+82,c,2)
        txt('x₅ = '+fixed(arr[5]),Math.min(1120,Math.max(877,end)),y+103,23,c)
      }
    }
    const labels=[L('終點呢？','At the sensor?'),'0   →   5',L('注入一單位','One unit each'),'1   /   5  '+L('跳','jumps'),'d = 0.1','1 + 0.1 = 1.1','Σ xᵢ = S(t)','S(t) = exp(−0.1t)','x₅ ≠ S(t)']
    tag(998,538,424,labels[q],q===8?gold:ink,'#522138',28)
  }

  function matrices(){
    const filled=move(4,4.8),trace=move(6,7.1)*5,shift=move(3,3.85)
    for(let j=0;j<2;j++){
      const c=colors[j],x=159+604*j,y=225,dx=79,dy=45
      route(j,x-83,114,226)
      // Route diagram aligned with the source columns.
      for(let i=0;i<5;i++){
        const a=x+i*dx,b=x+(j?i+1:5)*dx,base=165
        const p=pts(29,k=>{const f=k/28;return[lerp(a,b,f),base-(j?19:19+4*(4-i))*4*f*(1-f)]})
        fade(i?.20+.8*filled:1,()=>{path(p,c,2.5);path(p,c,4,[4,22],-v*31)})
      }
      for(let i=0;i<6;i++){
        const xx=x+i*dx,yy=y+i*dy
        dot(xx,165,16,'#352532',i===0||i===5?c:muted)
        txt(i,xx,165,20,ink);txt(i,x-70,yy,21,muted)
      }
      for(let side of [-1,1]){
        const xx=side===-1?x-44:x+dx*5+44
        path([[xx-side*9,y-22],[xx,y-22],[xx,y+dy*5+22],[xx-side*9,y+dy*5+22]],muted,2.4)
      }
      fade(move(1,1.8)*(1-move(4,5)),()=>rect(x-36,200,72,272,wine+'A0',8))
      if(q>=6)path([[x,y],[x+trace*dx,y+trace*dy]],gold+'66',12)
      for(let i=0;i<6;i++)for(let k=0;k<6;k++){
        const xx=x+i*dx,yy=y+k*dy,diag=k===i,flow=i<5&&k===(j?i+1:5)
        const enter=!i?(diag?move(2,2.6):flow?shift:move(1.6,2.25)):move(4+i*.12,4.45+i*.1)
        if(enter<1)fade(1-enter,()=>dot(xx,yy,2.5,'#685867',dark,0))
        const highlight=diag&&q>=6&&trace>=i-.15,dim=q>=6&&!diag?.45:1
        fade(enter*dim,()=>{
          if(highlight)rect(xx-31,yy-18,62,36,'#624C32',7)
          if(flow)rect(xx-27,yy-18,54,36,c+'26',7)
          const zero=k<i&&q===5?lerp(.4,1,e):.45
          fade(diag||flow?1:zero,()=>txt(diag?(i===5?'−0.1':'−1.1'):flow?'+1':'0',xx,yy,diag||flow?24:20,diag?(highlight?gold:ink):flow?c:muted))
        })
      }
      if(q===3)fade(1-shift,()=>dot(x,y+dy*(j?1:5)*shift,9,c))
      if(q>=7)fade(move(7,7.3),()=>txt('λ = { −1.1  ×  5,   −0.1 }',x+2.5*dx,515,25,gold))
    }
    const arr=[L('來源 → 目的地','Source → destination'),L('讀第一欄','Read column 0'),'−(1 + 0.1) = −1.1','0 → 5      |      0 → 1','Σᵢ Aᵢⱼ = −0.1',L('上三角全為零','Zero above the diagonal'),L('沿對角線讀特徵值','Read off the diagonal'),L('同一組特徵值','Identical spectra'),'t → ∞      x(t) → 0']
    tag(640,568,744,arr[q],ink,'#4B2033',25)
  }
  function arrivalLaw(){
    let t=q<2?.5+v*.25:q<4?1:q<7?1+(v-4)*1.85:6.55+(v-7)*1.15
    const d=move(7,8.85),chain=move(4,4.9),cover=move(5,6.5)
    const {curve,X,Y,probe}=plot(625,159,550,349,10,1,[0,2,4,6,8,10],[0,.25,.5,.75,1])
    const S=x=>Math.exp(-.1*x*d)
    txt('t = '+fixed(t,2),1085,114,25,gold)
    const shown=[move(2.7,3.6),chain]
    for(let j=0;j<2;j++){
      const m=j?5:1,c=colors[j],g=x=>S(x)*arrival(m,x)
      fade(shown[j],()=>{
        if(d)fade(d*.36,()=>curve(x=>arrival(m,x),c,10,2,[4,7]))
        curve(g,c,10,2,[4,7]);curve(g,c,t,4.5,[],0,c)
        probe(t,g(t),c)
      })
    }
    if(q<3){
      const density=x=>Math.exp(-x)
      curve(density,gold,10,3);curve(density,gold,t,5,[],0,gold);probe(t,density(t),gold)
      txt(L('還在等','Still waiting'),783,115,24,gold)
    }else{
      route(0,616,115,196,21);fade(chain,()=>route(1,834,115,182,21))
    }
    line(X(t),Y(0),X(t),Y(1),gold+'99',2,[4,6])
    if(d)fade(d,()=>curve(S,muted,10,2.5,[3,7]))
    txt(L('已完成的跳數','Jumps made'),282,116,25)
    const a=pts(6,k=>(k===5?arrival(5,t):event(t,k))*S(t))
    for(let i=0;i<6;i++){
      const y=176+52*i,x=134,f=i===5?blue:i===0?gold:muted
      const c=q<4&&i&&q>=3?pink:f
      txt(i===5?'5+':i,89,y,23,c)
      rect(x,y-13,261,26,'#382D38',5)
      rect(x,y-13,261*a[i],26,c,4)
      txt(fixed(a[i]),495,y,23,c,'right')
    }
    fade(cover,()=>path([[508,155],[521,155],[521,404],[508,404]],gold,3))
    const rowText=['r = 1','Pr(W > t) = exp(−t)','exp(−1) ≈ 0.368','F₁(t) = 1 − exp(−t)','0, 1, 2, 3, 4   →   < 5','F₅(t) = 1 − Pr(N < 5)','N ~ Poisson(t)','d = '+fixed(.1*d,2),'S(t) = exp(−0.1t)','S(t) × Fₘ(t)']
    txt(rowText[q],284,505,25,q<=2?gold:q===3?pink:blue,'center',485)
    if(q<5)txt(['W₁ + W₂ + W₃ + W₄ + W₅',L('獨立等待','Independent waits'),'Pr(W > 1) ≈ 36.8%','F₁(1) ≈ 63.2%',L('五跳才到','Five jumps to arrive')][q],643,571,28,ink)
    else if(q<7)txt('F₅(t) = 1 − exp(−t) × ( 1 + t + t² / 2 + t³ / 6 + t⁴ / 24 )',642,572,28,ink)
    else{txt('x₅(t)  =  S(t) × Fₘ(t)',318,572,26);txt('m = 1   '+fixed(S(t)*arrival(1,t)),773,572,25,pink);txt('m = 5   '+fixed(S(t)*arrival(5,t)),1075,572,25,blue)}
  }
  function threshold(){
    const exp=s.params
    let T=exp?exp.horizon:3-2.5*move(9.32,9.95)
    let theta=exp?exp.threshold:.55-.45*move(7.18,7.94)+.7*move(8.23,8.92)-.25*move(9,9.33)
    const tMax=exp?8:3,xt=exp?[0,1,2,3,4,5,6,7,8]:[0,.5,1,1.5,2,2.5,3]
    const t=exp?T:q<2?0:q===2?1.07*e:q===3?lerp(1.07,Math.log(11),e):q===4?lerp(Math.log(11),2.72,e):q===5?lerp(2.72,3,e):T
    const {X,Y,curve,probe}=plot(114,158,711,357,tMax,1,xt,[0,.25,.5,.75,1])
    rect(X(T),Y(1),X(tMax)-X(T),357,'#0C080F80')
    line(X(T),Y(0),X(T),Y(1),ink,2,[5,8])
    tag(Math.max(X(T),174),118,139,'T = '+fixed(T,1),ink,'#552135',22)
    for(const [j,m]of [1,5].entries()){
      const c=colors[j],F=a=>sensor(m,a),lineStyle=j?[11,7]:[]
      fade(.36,()=>curve(F,c,!exp&&q===0?e*tMax:tMax,3,lineStyle))
      curve(F,c,t,4.5,lineStyle,0,c)
      const tp=within(m,t),py=F(tp),yr=j?353:165
      if(t>0)probe(tp,py,c,8)
      route(j,905,yr,205,23)
      if(exp||q>=2){
        txt('P '+smallPeak(py),905,yr+48,30,ink,'left')
        txt('t = '+fixed(tp,3),905,yr+89,23,muted,'left')
      }else txt('P = ?',905,yr+48,30,ink,'left')
      if(exp||q>=2){
        const yes=py>theta
        tag(1130,yr+87,167,yes?L('響','alarm'):L('未響','quiet'),yes?dark:muted,yes?c:'#352B37',22)
      }
      if(!exp&&q>=2&&q<=5&&t>0)dot(X(t),Y(F(t)),5,c,ink,2)
    }
    if(!exp&&q>=2&&q<=5)line(X(t),Y(0),X(t),Y(.85),muted,1.5,[5,6])
    if(exp||q>=1){
      line(X(0),Y(theta),X(!exp&&q===1?e*tMax:tMax),Y(theta),gold,2.5,[10,7])
      txt('θ = '+fixed(theta,2),1067,115,27,gold)
    }
    if(!exp&&q===2&&t>=first){probe(first,.55,gold);txt('t ≈ 0.925',X(first),Y(.55)-42,23,gold)}
    const desc=exp?'P(T) > θ':[
      'P(T) = max x₅(t)     (0 ≤ t ≤ T)','P > 0.55','t ≈ 0.925',L('流入 = 移除','Inflow = removal'),'t = ln(11) ≈ 2.398','P ≈ 0.137',L('只有直路響','Only the direct alarm fires'),'θ → 0.10','θ → 0.80','T → 0.5'][q]
    txt(desc,663,573,26,ink,'center',900)
  }

  function sampling(){
    const sampleOnly=q===0||q>=5,level=q===7?Math.min(5,Math.floor(6*u)):0
    const {samples,lo,hi,cells}=grids[level],theta=.125
    const top=.16+.12*(move(6.6,7)-move(7.3,7.65)+move(7.8,8))
    const {X,Y,curve,probe}=plot(125,175,733,346,10,top,[0,1,2,3,4,5,6,7,8,9,10],top>.2?[0,.05,.10,.15,.2]:[0,.05,.1,.15])
    const short=t=>.25*Math.exp(-.25*t)*arrival(1,t),long=t=>multi(t)-short(t)
    const time=q===0?10*e:q<4?10*move(1,4):10
    if(q>=1){
      fade(1-move(3,4),()=>{
        curve(short,pink,10,2.5,[8,6],0,pink);curve(long,blue,10,2.5,[8,6],0,blue)
        probe(time,short(time),pink);probe(time,long(time),blue)
      })
      if(q>=2){
        const t=q===2?10*e:10
        fade(q===8?.24:1,()=>curve(multi,ink,t,4,[],0,ink))
        if(q===2)probe(t,multi(t),ink)
      }
    }
    if(q>=4||q===0){line(X(0),Y(theta),X(10),Y(theta),gold,2.5,[8,6]);txt('θ = 0.125',742,120,25,gold)}
    if(q===3||q===4){
      for(const [j,t] of [extrema[0],extrema[2]].entries()){
        const c=colors[j],f=multi(t)
        fade(move(3+j*.45,3.55+j*.45),()=>{probe(t,f,c);txt(fixed(f,4),X(t),Y(f)-32,23,c)})
      }
    }
    if(q>=7){
      const start=q===8?8:7
      fade(move(start,start+.18),()=>{
        for(const [a,b,h] of cells){
          rect(X(a),Y(h),X(b)-X(a),Y(0)-Y(h),blue+'0D')
          path([[X(a),Y(0)],[X(a),Y(h)],[X(b),Y(h)],[X(b),Y(0)]],blue+'73',1.5)
          line(X(a),Y(h),X(b),Y(h),blue,3)
        }
      })
    }
    if(sampleOnly){
      const j=q===5||q===0?e:1
      const p=samples.filter(([t])=>t<=10*j).map(([t,f])=>[X(t),Y(f)])
      if(p.length>1&&level<3)path(p,pink+'BB',2,[5,7])
      for(const [x,y]of p)dot(x,y,level>2?3:7,pink,dark,level>2?1:2)
      if(q===6||q===8){
        const time=3*e,value=multi(time)
        line(X(time),Y(0),X(time),Y(value),gold,1.8,[4,5])
        probe(time,value,ink)
      }
    }
    const dt=3/2**level
    txt(q<=4?L('兩條路徑','Two routes'):'Δt = '+fixed(dt,level>2?4:2),121,120,25,ink,'left')
    if(q<=4){
      for(let j=0;j<2;j++){
        const y=224+j*127,c=colors[j],count=j?7:1
        txt((j?'¾':'¼')+'  ×  '+count+' '+L('跳',j?'jumps':'jump'),1058,y-55,24,c)
        line(928,y,1190,y,c,4,[6,6],-v*42)
        for(let i=0;i<=count;i++)dot(928+262*i/count,y,9,c)
      }
      txt('r = 1      d = ¼',1060,446,25)
      txt('T = 10',1060,491,24)
    }else{
      txt(L('樣本最高值','Sample max'),1064,184,24,pink)
      txt('≈ '+fixed(lo,5),1064,234,35,pink)
      if(q>=7){
        txt(L('分段上界','Upper bound'),1064,311,23,blue)
        txt('≈ '+fixed(hi,5),1064,354,32,blue)
        tag(1064,449,312,decision(lo,hi,theta)===1?L('響','Alarm'):L('未能判定','Unresolved'),ink,wine,22)
      }else{txt('< 0.125',1064,319,32,gold);txt('P ≥ '+fixed(lo,5)+'…',1064,443,25,ink)}
    }
    const row=[L('會漏掉高峰嗎？','Could a peak slip through?'),'m = 1, 7','exp(−t / 4) × ( F₁ / 4 + 3 F₇ / 4 )',L('兩個局部峰值','Two local peaks'),'0.1345 > θ > 0.1225','0, 3, 6, 9, 10',L('樣本只提供下界','Samples give a lower bound'),'F(t) ≤ F(b),   S(t) ≤ S(a)     (a ≤ t ≤ b)','L ≤ P ≤ U      L ≤ θ < U   →   ?']
    txt(row[q],645,574,24,ink)
  }
  function margin(){
    const p=.95-.05*move(1,2),pa=splits[0][1],pb=splits[1][1]
    const theta=.55+.09*move(7,7.9),delta=.05
    if(q<4){
      const {curve,probe}=plot(543,166,624,343,3,.8,[0,1,2,3],[0,.2,.4,.6,.8])
      const t=3*move(0,3)
      curve(t=>sensor(1,t),pink,3,2,[5,7]);curve(t=>sensor(5,t),blue,3,2,[5,7])
      curve(a=>mix(.95,a),gold,3,4);curve(a=>mix(p,a),ink,t,4)
      probe(t,mix(p,t),ink)
      if(q===3){curve(t=>Math.max(0,mix(.95,t)-delta*e),blue,3,2);curve(t=>mix(.95,t)+delta*e,blue,3,2)}
      const y=315
      for(let j=0;j<2;j++){
        const pc=j?1-p:p,c=colors[j],h=j?128:-128
        const ptsOnBranch=pts(49,i=>{const f=i/48;return[93+315*f,y+h*4*f*(1-f)]})
        path(ptsOnBranch,c+'70',5+pc*20)
        path(ptsOnBranch,c,3,[3,13],-v*49)
        if(j)for(let k=1;k<5;k++)dot(...ptsOnBranch[Math.round(k*48/5)],11,c)
        txt((j?'1 − p = ':'p = ')+fixed(pc,2),252,y+h+(j?48:-49),26,c)
      }
      for(const [i,x]of [93,408].entries()){dot(x,y,23,'#382333',ink);txt(i?5:0,x,y,22)}
      txt('p = 0.95',674,117,22,gold);txt('p = '+fixed(p,2),1018,117,22,ink)
      txt(q===3?'| Δx₅(t) | ≤ | Δp | = 0.05':'x₅(t) = p × S(t)F₁(t) + (1 − p) × S(t)F₅(t)',642,570,27)
    }else{
      const X=a=>124+(a-.5)*3780
      const y=320,x=X(pa),l=X(pa-delta),r=X(pa+delta)
      for(let i=0;i<=5;i++){
        const val=.5+i*.05
        line(X(val),185,X(val),442,'#443740',2)
        txt(fixed(val,2),X(val),469,22,muted)
      }
      line(X(.5),y,X(.75),y,muted,2)
      const f=move(4,4.86),left=lerp(x,l,f),right=lerp(x,r,f)
      rect(left,y-28,right-left,56,blue+'39')
      for(const xx of [left,right])line(xx,y-37,xx,y+37,blue,4)
      dot(x,y,11,gold);txt('Pₐ ≈ '+fixed(pa),x,163,27,gold)
      line(x,188,x,y-14,gold,2,[4,6])
      if(q>=5){
        txt(fixed(pa-delta),l-10,257,22,blue,'right')
        txt(fixed(pa+delta),r,257,22,blue)
        line(X(theta),187,X(theta),437,pink,3,[7,7]);tag(X(theta),116,159,'θ = '+fixed(theta,2),ink,wine,23)
      }
      if(q>=8){
        const xx=X(pb)
        fade(move(8,8.68),()=>{
          halo(xx,y,blue);dot(xx,y,11,blue)
          line(xx,y+14,xx,389,blue,2,[4,6]);txt('Pᵦ ≈ '+fixed(pb),xx+14,414,25,blue,'left')
        })
      }
      const status=pa-delta>theta?L('保證不變','No change guaranteed'):q>=8?L('實際都響','Both fire'):L('未能判定','Unresolved')
      txt('| Pₐ − Pᵦ | ≤ 0.05',310,533,25)
      if(q===5||q===6){
        const a=q===5?e:1
        line(X(theta),388,lerp(X(theta),l,a),388,gold,3)
        tip(lerp(X(theta),l,a),388,gold,10)
        fade(move(5.5,6.55),()=>txt('+ '+fixed(pa-delta-theta),.5*(X(theta)+l),418,22,gold))
      }
      if(q>=6)fade(move(6,6.7),()=>tag(889,534,580,status,ink,'#562136',23))
      if(q===9)fade(e,()=>txt('p₁ : 0.95 → 0.90      p₅ : 0.05 → 0.10',634,580,22,muted))
    }
  }

  function heldout(){
    const {pairs,queries,changed,same,certified,remaining}=cases
    txt(L('原文的合成網絡測試','Reported synthetic benchmark'),52,117,25,ink,'left',730)
    if(q<5){
      const families=[L('稠密','Dense'),L('稀疏','Sparse'),L('跨層','Skip')]
      for(let k=0;k<3;k++){
        const x=312+125*k
        txt('n = '+[6,10,20][k],x,178,22,gold)
        for(let j=0;j<3;j++){
          const y=253+j*105,f=move(.16*(j*3+k),.16*(j*3+k)+.67)
          if(k===0)txt(families[j],56,y,22,ink,'left',178)
          rect(x-55,y-43,110,86,'#342534',9)
          for(let i=0;i<8;i++){
            const X=x-34+i%4*23,Y=y+(i<4?-15:15)
            dot(X,Y,7.5,Math.floor(f*8)>i?[pink,blue,gold][j]:'#594955',dark,0)
          }
        }
      }
      txt('3 × 3 × 8 = 72',395,550,26,ink)
      const labels=['r  ×  2','d  ×  2','T  ×  2','λ  ×  4']
      for(let i=0;i<4;i++){
        const x=742+120*i
        fade(.2+.8*move(2+i*.17,2.4+i*.17),()=>{
          txt(labels[i],x,200,23,blue)
          for(let k=0;k<(i===3?4:2);k++)rect(x-31,238+18*k,62,12,blue,4)
        })
      }
      fade(move(2.8,3.27),()=>txt('72 × 32 = '+show(pairs),922,343,28))
      const state=move(3.18,3.96)
      for(let i=0;i<3;i++)fade(move(3.15+i*.18,3.55+i*.18),()=>{
        const x=755+i*171,y=426;line(922,373,x,399,gold,2.5);tag(x,y,144,'θ = '+[.15,.35,.55][i],gold,'#523032',21)
      })
      fade(state,()=>txt(show(pairs)+' × 3 = '+show(queries),919,513,30,gold))
      if(q===4)fade(e,()=>txt(L('配對查詢','Paired queries'),919,566,23,muted))
    }else{
      const X=a=>375+706*a/queries,yy=197,x=X(0)
      txt('n = '+show(queries),1201,117,25,gold,'right')
      txt(L('沒有改變','Unchanged'),53,yy,22,ink,'left',290)
      const f=move(5,5.6)
      rect(x,yy-15,706,30,'#382F38',6)
      rect(x,yy-15,(X(same)-x)*f,30,muted,5)
      fade(f,()=>{rect(X(same),yy-15,X(changed)-x,30,pink);txt(show(same),1204,yy,23,ink,'right')})
      const names=[L('範數','Duhamel'),L('總變差','Total variation'),L('耦合','Coupling'),L('路徑包絡','Path envelope')]
      for(let i=0;i<4;i++){
        const y=271+61*i,c=i===3?blue:i===0?gold:muted
        const a=i===3?move(7,7.77):move(6+i*.29,6.5+i*.23)
        fade(.23+.77*a,()=>{
          txt(names[i],54,y,22,c,'left',300)
          rect(x,y-14,706,28,'#3A2F3A',5);rect(x,y-14,a*(X(certified[i])-x),28,c,5)
          if(a===1)txt(show(certified[i]),1204,y,22,c,'right')
        })
      }
      fade(move(7.75,8.3),()=>{
        const left=X(certified[3]),right=X(queries)
        path([[left,477],[left,488],[right,488],[right,477]],gold,2.5)
        line((left+right)/2,488,968,516,gold,2.5)
        tag(779,542,849,show(remaining)+' = '+changed+' '+L('改變','changed')+' + '+(remaining-changed)+' '+L('不變','unchanged'),ink,'#522138',22)
      })
      if(q===9){
        fade(e,()=>txt('6,473 / 6,740  ≈  96.04%',793,494,22,blue))
      }
    }
  }
  function reprise(){
    const t=q<2?v*1.5:q<3?3*e:3,alpha=move(1.97,2.45)
    const {curve,probe,X,Y}=plot(843,161,326,320,3,1,[0,1,2,3],[0,.5,1])
    if(v<2.46){
      const end=Math.min(3,1.5*v)
      curve(survival,pink,end,5);curve(survival,blue,end,5,[7,8]);probe(end,survival(end),gold)
    }
    if(q>=2)fade(alpha,()=>{
      curve(survival,muted,3,2.5,[4,7]);line(X(0),Y(.55),X(3),Y(.55),gold,2,[8,7])
      for(const [j,m] of [1,5].entries()){
        const fn=a=>sensor(m,a)
        curve(fn,colors[j],t,4,j?[8,6]:[],0,colors[j]);probe(t,fn(t),colors[j])
      }
    })
    txt(q<2?'S(t) = exp(−0.1t)':'T = 3      θ = 0.55',999,117,24,ink)
    if(q<2){
      for(const j of [0,1]){
        const y=213+j*179,c=colors[j]
        route(j,78,y-46,320)
        rect(78,y,624,43,'#352833',6);rect(78,y,624*survival(t),43,c,6)
        txt('S = '+fixed(survival(t)),701,y-46,25,c,'right')
      }
    }else{
      route(0,57,119,227);route(1,57,337,225)
      const focus=move(3,3.2)*(1-move(3.8,4))
      network(0,t,276,1,1,focus);network(1,t,490,1,1,focus)
      if(q===4){
        for(const j of [0,1]){
          const y=j?340:115
          fade(move(4+j*.28,4.4+j*.28),()=>{
            tag(581,y,269,L('體積','Volume')+'  V = ?',ink,'#472633',22)
            line(685,y+22,685,y+(j?64:74),gold,2,[4,6],-36*e)
          })
        }
      }
      if(q>=6){
        const f=q===6?e:1
        for(const y of [276,490]){
          fade(f,()=>{halo(105,y-36,gold);halo(685,y-36,gold)})
        }
        if(q===7){
          fade(move(7,7.3),()=>line(X(3),Y(0),X(3),Y(1),gold,3,[5,6],-34*e))
          line(X(0),Y(.55),X(3*move(7.3,8)),Y(.55),gold,3)
        }
      }
    }
    const labels=[L('總量','Total'),'S₁(t) = S₅(t)',L('終點的存量','Terminal amount'),'d₀ = d₁ = d₂ = d₃ = d₄ = d₅',L('濃度 = 存量 ÷ 體積','Concentration = amount / volume'),L('只作模型示範','Model illustration only'),L('起點與感測器','Source and sensor'),L('起點  ·  感測器  ·  期限  ·  門檻','Source  ·  sensor  ·  deadline  ·  threshold')]
    tag(640,567,1083,labels[q],ink,'#4B2033',25)
  }
  if(s.params)threshold()
  else [opening,matrices,arrivalLaw,threshold,sampling,margin,heldout,reprise][s.chapter]()
}
