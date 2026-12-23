import {A,B,N,profile,motion,parts,local,measure,initial,shift,shortest,cellDemo,worst,category,mass} from './dataModel.mjs'
import {cases} from './dataCases.mjs'

const orange='#FFAA69',cyan='#73DADC',rose='#FF88A4',gold='#FFD27A',white='#FFF3E7',grey='#C8C0CC',grid='#453843',dark='#17141C',wine='#7A1E3A'
const pi=Math.PI,clamp=t=>Math.max(0,Math.min(1,t)),lerp=(a,b,t)=>a+(b-a)*t
const ease=t=>clamp(t)**2*(3-2*clamp(t)),arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const fmt=(x,n=3)=>x.toFixed(n)
const legend=[cyan,orange,rose]
const best=Math.min(...cases.shares.map(worst))
const rounded=(a,n)=>a>0&&a<.5*10**(-n)?'< '+fmt(10**(-n),n):fmt(a,n)
const costs=c=>c.slice(0,3).map(x=>1000*x)
const maxMap=Math.max(...cases.swapPlan.flat(),...cases.fixedPlan.flat())
const grouped=[A,B].map(values=>arr(32,i=>values.slice(i*8,i*8+8).reduce((a,b)=>a+b)/N))

export const lab={
  title:['多量一次，放在哪裏？','One extra reading'],
  intro:['圖 2 的兩段合成歷史。固定位置，把時間由開頭推到一半，再沿圓環移動探針。哪裏的密度差最大？這是無雜訊的理想點量測。','Use the two synthetic histories in Figure 2. Move time from the start to halfway, then move the probe around the circle. Where is the gap largest? This ideal point reading is noiseless.'],
  chapter:6,
  controls:[
    {key:'time',label:['量度時刻 t','Reading time t'],min:0,max:1,step:.01,value:.5},
    {key:'cell',label:['探針格號 j','Probe cell j'],min:0,max:255,step:1,value:110}
  ],
  format(key,value){return key==='time'?fmt(+value,2):String(value)},
  readout({time,cell}){
    const {moving,stationary,gap}=measure(time,cell)
    const d=gap===0?'0':gap<.0001?'< 0.0001':fmt(gap,4)
    const x=fmt(cell/N,4),m=rounded(moving,4),r=rounded(stationary,4)
    return ['位置 '+x+'。搬移密度 '+m+'，原地增減密度 '+r+'。絕對差 '+d+'。'+(gap===0?'兩個端點都無法分辨。':'讀數按模型即時計算，顯示值已捨入。'),
      'At x = '+x+', density with motion is '+m+' and with local change is '+r+'. Absolute gap '+d+'. '+(gap===0?'Neither endpoint distinguishes the histories.':'Live model values, rounded for display.')]
  }
}

export function draw(g,s){
  const q=s.cue,v=q+s.u,e=ease(s.u),go=(a,b)=>ease((v-a)/(b-a))
  const L=(cn,en)=>s.lang==='zh'?cn:s.lang==='en'?en:cn+'   '+en
  g.lineCap='round';g.lineJoin='round'
  function fade(f,fn){if(f<=0)return;const a=g.globalAlpha;g.globalAlpha=a*clamp(f);fn();g.globalAlpha=a}
  function txt(t,x,y,size=28,c=white,align='center',width=1176){
    g.font='bold '+size+'px "Microsoft JhengHei","Cambria Math","Arial",sans-serif'
    g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(String(t),x,y,width)
  }
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function tag(x,y,w,str,c=white,bg=wine,size=26){box(x-w/2,y-24,w,48,bg);txt(str,x,y,size,c,'center',w-16)}
  function path(p,c,width=3,dash=[],phase=0){
    if(!p.length)return
    g.beginPath();g.moveTo(...p[0])
    for(let i=1;i<p.length;i++)g.lineTo(...p[i])
    if(!width){g.closePath();g.fillStyle=c;g.fill();return}
    g.strokeStyle=c;g.setLineDash(dash);g.lineDashOffset=phase;g.lineWidth=width;g.stroke();g.setLineDash([]);g.lineDashOffset=0
  }
  const line=(x,y,a,b,c,w,d,phase)=>path([[x,y],[a,b]],c,w,d,phase)
  function dot(x,y,r,c,border=dark,w=2){
    g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill();if(w){g.lineWidth=w;g.strokeStyle=border;g.stroke()}
  }
  function glow(x,y,r,c){
    const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c+'63');grad.addColorStop(1,c+'00')
    box(x-r,y-r,r*2,r*2,grad)
  }
  const pointer=(x,y,c,r=9)=>{glow(x,y,27,c);dot(x,y,r,c)}
  function arrow(x,y,a,b,c,w=4){
    const t=Math.atan2(b-y,a-x),r=Math.min(15,Math.hypot(b-y,a-x)*.45),dx=r*Math.cos(t),dy=r*Math.sin(t)
    line(x,y,a-dx,b-dy,c,w)
    path([[a,b],[a-dx-dy*.57,b-dy+dx*.57],[a-dx+dy*.57,b-dy-dx*.57]],c,0)
  }
  function key(x,y,w,c,str,d=false){
    line(x,y,x+40,y,c,5,d?[8,7]:[])
    txt(str,x+56,y,28,c,'left',w-56)
  }
  function axis(x,y,w,h,top=9,n=3,labels=true){
    const X=f=>x+f*w,Y=a=>y-a/top*h
    for(let i=0;i<=n;i++){
      const val=i*top/n
      line(x,Y(val),x+w,Y(val),grid,1.5)
      if(labels)txt(+(val.toFixed(2)),x-13,Y(val),24,grey,'right')
    }
    for(const k of [0,.25,.5,.75,1]){
      line(X(k),y,X(k),y-h,grid,1,[4,8])
      if(labels)txt(k,X(k),y+27,24,grey)
    }
    line(x,y,x+w,y,'#9C8493',2)
    function curve(values,c,fill=true,dash=[],end=1,wd=4){
      const points=arr(Math.round(end*N)+1,i=>[X(i/N),Y(values[i%N])])
      if(points.length<2)return
      if(fill){
        const grad=g.createLinearGradient(0,y-h,0,y)
        grad.addColorStop(0,c+'96');grad.addColorStop(1,c+'0B')
        path([[x,y],...points,[points.at(-1)[0],y]],grad,0)
      }
      path(points,c,wd,dash)
    }
    return {X,Y,curve}
  }
  function strip(x,y,w,values,color,frac=1){
    const bins=64,bin=w/bins
    box(x,y-9,w,18,'#342934')
    for(let i=0;i<Math.ceil(bins*frac);i++){
      const val=values[4*i]+values[4*i+1]+values[4*i+2]+values[4*i+3]
      fade(Math.sqrt(val/36),()=>box(x+i*bin,y-9,bin-1,18,color))
    }
  }
  function ring(cx,cy,r,arcs,selected){
    const xy=(p,scale=r)=>[cx+Math.sin(2*pi*p)*scale,cy-Math.cos(2*pi*p)*scale]
    path(arr(129,i=>xy(i/128)),grid,16)
    for(let i=0;i<64;i++)line(...xy(i/64,r-7),...xy(i/64,r+7),'#887384',i%8?1:2)
    for(const [a,b,c] of arcs)path(arr(97,i=>xy(lerp(a,b,i/96))),c,7)
    for(const [p,c]of selected)pointer(...xy(p),c,10)
  }
  function opening(){
    if(q<=1){
      for(let j=0;j<2;j++){
        const x=100+643*j,values=j?B:A,c=j?orange:cyan,f=j?.1+.9*go(.23,.94):1
        const {X,Y,curve}=axis(x,456,450,252,6)
        tag(x+225,127,300,j?L('之後','After'):L('之前','Before'),c,'#402433')
        curve(values,c,true,[],f)
        strip(x,529,450,values,c,f)
        const i=j?148:72
        if(f>=i/N)pointer(X(i/N),Y(values[i]),c)
      }
      fade(go(.75,1.6),()=>{line(587,306,683,306,grey,3,[5,8],-20*v);dot(635,306,30,wine,rose);txt('?',635,305,37)})
      return
    }
    if(q<=4){
      const f=go(2,3),n=Math.round(255*go(4,5)),{X,Y,curve}=axis(545,462,626,280,6)
      curve(A,cyan,true,[],f)
      ring(252,329,151,[[0,f,cyan]],[[f,white],[.28,cyan],[.58,orange]])
      txt('0 ≡ 1   (mod 1)',252,117,28,gold)
      if(q===2)txt('x = '+fmt(f,2),251,330,25)
      if(q===3){
        const i=Math.round(e*255)
        txt('N = 256',252,330,27)
        line(X(i/N),Y(0),X(i/N),Y(A[i]),gold,5)
        pointer(X(i/N),Y(A[i]),gold)
        txt('j = '+i,862,127,30,white)
      }
      if(q===4){
        const sum=A.slice(0,n+1).reduce((a,b)=>a+b)/N
        txt('M',252,293,27,grey);txt(fmt(sum),252,349,42,orange)
        curve(A,orange,true,[],(n+1)/N);line(X(n/N),Y(0),X(n/N),Y(6),gold,3,[6,7])
        txt('1 / 256',857,126,31,gold)
      }
      strip(545,542,626,A,cyan,f)
      txt(q===2?L('圓環','Circle'):q===3?'x = j / 256':'M = Σ ρ / 256',251,548,26)
      return
    }
    key(86,122,270,cyan,L('起點','Start'));key(375,122,278,orange,L('終點','End'),true)
    const {curve,X,Y}=axis(101,465,707,274,6)
    curve(A,cyan);curve(B,orange,true,[12,7],go(5,5.55))
    const amounts=[0,0]
    for(let i=0;i<N;i++)amounts[Number(B[i]>A[i])]+=Math.abs(A[i]-B[i])/N
    for(let j=0;j<2;j++){
      const i=j?148:72,f=go(5+j*.4,5.62+j*.35)
      fade(f,()=>{
        arrow(X(i/N),Y(A[i]),X(i/N),Y(B[i]),white)
        txt((j?'+':'−')+fmt(amounts[j]),1046,224+j*128,40,j?orange:cyan)
      })
    }
    fade(go(5.8,6.5),()=>tag(1046,472,288,'ΔM = 0',white))
    if(q===7)fade(e,()=>txt(L('合成數據','Synthetic data'),640,563,27,gold))
    else if(q===6)fade(e,()=>txt(L('原地增減？','Local change?'),640,563,27,gold))
  }

  function balance(){
    if(q<3){
      for(let side=0;side<2;side++){
        const x=333+598*side,c=side?orange:cyan
        const f=go(side,side+1),a=cellDemo(side,f)
        fade(side&&q===0?.23:1,()=>{
          tag(x,127,399,side?L('原地生長','Local growth'):L('淨流入','Net inflow'),c,'#442636')
          const level=458-a.total*49
          path([[x-118,204],[x-118,458],[x+118,458],[x+118,204]],grey,4)
          box(x-115,level,230,457-level,c+'54')
          line(x-115,level,x+115,level,c,5)
          line(x-113,360,x+113,360,grey,2,[7,7])
          txt(fmt(a.total,2),x,410,38)
          if(!side){
            for(const [ax,ay,length,label]of [[x-243,308,102,'+3'],[x+126,337,102,'−1']]){
              arrow(ax,ay,ax+length,ay,c,5)
              txt(label,ax+47,ay-36,25,c)
              for(let i=0;i<(label==='+3'?3:1);i++)dot(ax+length*((v*1.44+i/3)%1),ay,6,white)
            }
          }else{
            for(let i=0;i<13;i++){
              const f=(v*.58+i*.33)%1
              fade(Math.sin(f*pi),()=>dot(x-85+i%6*33,352-(352-level)*f,5,orange,dark,0))
            }
            txt('+2',x,221,28,c)
          }
          fade(f,()=>txt(side?'2 + 2 = 4':'2 + 3 − 1 = 4',x,504,28,c))
        })
      }
      if(q===2)fade(e,()=>txt('ΔM = '+L('淨流入','net inflow')+'  +  '+L('原地增減','local change'),640,570,28))
      return
    }
    if(q<5){
      const cx=331,cy=337,r=168
      const pos=(p,R=r)=>[cx+R*Math.sin(p*2*pi),cy-R*Math.cos(p*2*pi)]
      ring(cx,cy,r,[[0,go(3,4),cyan]],[])
      for(let i=0;i<8;i++){
        const t=i/8
        dot(...pos(t),25,'#4D2C3A',white)
        txt(i,...pos(t),24)
        const f=(v*1.5)%1
        pointer(...pos(t+(.18+.64*f)/8),cyan,5)
      }
      if(q===4)for(const [i,sign,c] of [[2,'+2',orange],[6,'−2',rose]]){
        const xy=pos(i/8,234)
        fade(go(4,4.6),()=>txt(sign,...xy,28,c))
      }
      txt('Σ',cx,cy,65,gold)
      txt(L('內部傳輸','Internal flow'),877,158,28,cyan)
      for(let i=0;i<4;i++){
        const y=227+53*i
        const f=go(3+i*.17,3.38+i*.17),dx=170-102*f
        txt('− J'+(i+1),876-dx,y,25,rose)
        txt('+ J'+(i+1),876+dx,y,25,cyan)
        fade(f,()=>line(751,y,1001,y,gold,3))
      }
      tag(876,493,515,q===3?'Σ ΔM = 0':'(+2) + (−2) = 0',white,'#572438',29)
      return
    }
    const speed=q===8?1+e:1,idx=(v-5)/4
    txt(L('搬移','Motion'),309,131,30,cyan)
    txt(L('原地增減','Local change'),919,131,30,orange)
    for(const j of [0,1]){
      const x=93+612*j,c=j?orange:cyan
      const f=j?go(6.85,7.36):go(5.4,6.45)
      const cells=18
      const heights=arr(cells,i=>initial(i/cells))
      const val=j?1:speed**2
      line(x,401,x+448,401,grey,2)
      for(let i=0;i<cells;i++){
        const h=heights[i]*10.7*val
        box(x+25*i,401-h,20,h,c+'33')
        fade(clamp(f*cells-i+1),()=>box(x+25*i,401-h,20,h,c))
      }
      txt(j?'ρ × α²':'ρ × v²',x+216,208,28,c)
      txt(j?'R = ∫∫ ρ α² dx dt':'K = ∫∫ ρ v² dx dt',x+221,455,27)
      if(!j){
        const u=(idx*4)%1
        arrow(x+u*312,259,x+u*312+58*speed,259,white)
      }
    }
    tag(640,554,816,q===8?'v × '+fmt(speed,1)+'      v² × '+fmt(speed**2,2):q===7?'K / (K + λ²R)':L('示意權重','Illustrative weights'),white,'#572438',30)
  }
  function matrix(plan,x,y,sz,c,reveal=1,diag=false){
    const step=sz/32
    box(x,y,sz,sz,'#261F2B')
    for(let i=0;i<32;i++){
      const f=clamp(reveal*32-i)
      if(!f)continue
      for(let k=0;k<32;k++){
        const z=diag?(k===i?1:0):Math.sqrt(plan[i][k]/maxMap)
        if(z<.007)continue
        fade(f*z,()=>box(x+k*step+.5,y+i*step+.5,step-1,step-1,c))
      }
    }
    path([[x,y],[x,y+sz],[x+sz,y+sz]],grey,2)
  }
  function bill(values,x,y,w,phase){
    const labs=[L('搬移','Travel'),L('邊際懲罰','Penalty'),L('正則項','Entropy')]
    const a=costs(values)
    for(let i=0;i<3;i++){
      const py=y+90*i,f=clamp(phase-i)
      txt(labs[i],x,py,27,legend[i],'left',w-152)
      txt(fmt(a[i],4),x+w,py,28,white,'right')
      box(x,py+24,w,16,grid);box(x,py+24,w*(a[i]/5)*f,16,legend[i])
    }
    txt('× 0.001',x+w/2,y+259,23,grey)
  }
  function pairing(){
    if(q<2||q===3||q===4){
      const width=938,x=159
      const point=(k,j)=>[x+(k+.5)*width/32,j?420:243]
      const f=q===0?.15*e:q===1?.15+.85*e:1
      const matching=q<3?1:go(4,4.8)
      for(let i=0;i<32;i++)for(let k=0;k<32;k++){
        const weight=lerp(grouped[0][i]*grouped[1][k],cases.swapPlan[i][k],matching),z=Math.sqrt(weight/maxMap)
        if(z<.03)continue
        const a=point(i,0),b=point(k,1)
        const part=clamp(f*2-i/32)
        fade(.74*z,()=>line(...a,lerp(a[0],b[0],part),lerp(a[1],b[1],part),gold,1+7*z))
      }
      for(const [j,values] of [A,B].entries()){
        const y=j?420:243,c=j?orange:cyan
        line(x,y,x+width,y,c,2)
        for(let i=0;i<32;i++){
          const [u]=point(i,j)
          const base=grouped[j][i]
          const ratio=j?cases.swapPlan.reduce((a,b)=>a+b[i],0):cases.swapPlan[i].reduce((a,b)=>a+b)
          const factor=j?1:-1
          box(u-12,y,24,factor*680*base,c+'8A')
          if(q>=3)box(u-6,y,12,factor*680*lerp(base,ratio,matching),white)
        }
        txt(j?'b':'a',94,y,32,c)
      }
      if(q<2)txt(L('每組八格','8 cells per group'),640,551,26)
      else tag(640,563,782,q===3?L('平衡條件','Exact marginal targets'):L('容許邊際偏差','Penalized mismatches'),white,'#522737')
      return
    }
    if(q===2){
      const f=.1+.8*e,d=shortest(0,f)
      ring(318,337,190,[[0,f,f>.5?rose:cyan],[f,1,f>.5?cyan:rose]],[[0,gold],[f,white]])
      txt('x = '+fmt(f,2),319,337,30)
      txt(L('最短距離','Shortest arc'),900,178,29,cyan)
      txt('d = min(x, 1 − x)',900,262,32)
      txt('d = '+fmt(d,2),900,342,39,cyan)
      tag(900,475,434,'d² = '+fmt(d*d,4),white,wine,32)
      return
    }
    const phase=go(5,6.26)
    matrix(cases.swapPlan,108,134,380,gold,phase)
    txt('P',63,319,32,gold)
    txt('32 × 32',300,554,25,grey)
    bill(cases.swap,663,157,507,3*phase)
    const z=cases.swap[3],w=532
    if(q>=7){
      const f=go(7,7.75)
      box(652,476,w,31,grid)
      box(652,476,w*z*f,31,cyan);box(652+w*z*f,476,w*(1-z)*f,31,orange)
      txt('T / (T + G)  ≈  '+fmt(100*z,2)+'%',918,561,27,white)
    }else txt('J = T + G + E',918,515,32,gold)
    if(q===8)fade(e,()=>path([[654,315],[638,315],[638,384],[654,384]],rose,4))
  }

  function histories(){
    if(q>=8){
      const f=q===8?lerp(.22,.83,e):lerp(.83,.5,e)
      const x=129,w=1010,y=363,X=x+w*f
      txt(L('搬移作用量佔比','Motion share'),640,130,31)
      key(81,210,432,orange,L('原地增減','Local change'),true)
      key(895,210,290,cyan,L('搬移','Motion'))
      line(x,y,x+w,y,grid,14)
      line(x,y,X,y,orange,9);line(X,y,x+w,y,cyan,9)
      for(const d of [0,.5,1]){dot(x+w*d,y,9,d===.5?gold:white);txt(d,x+w*d,y+51,28)}
      txt(fmt(f,2),x+w*f/2,305,31,orange)
      txt(fmt(1-f,2),x+w*(1+f)/2,305,31,cyan)
      pointer(X,y,gold,14)
      tag(640,527,900,'max( f, 1 − f )  =  '+fmt(worst(f),2)+'  ≥  1 / 2',white,'#542339',30)
      return
    }
    const t=q<4?.5*go(0,1.8)+.5*go(3,4):q===4?1-e:q<7?.5*go(5,6)+.5*go(6,7):1
    const {X,Y,curve}=axis(114,467,766,284,9)
    const left=profile(x=>parts(x,t)[0]),right=profile(x=>parts(x,t)[1])
    const move=profile(x=>motion(x,t)),grow=profile(x=>local(x,t))
    const stationary=q>=5
    if(!stationary||q===7){
      if(q<4){
        curve(left,cyan,true,[5,6],1,2.5);curve(right,rose,true,[5,6],1,2.5)
        for(const [c,z,a]of [[cyan,.28+.3*t,left],[rose,.58-.3*t,right]]){
          const k=Math.round(z*N)
          pointer(X(k/N),Y(a[k]),c,7)
          line(X(k/N),Y(0),X(k/N),Y(a[k]),c,2,[5,8])
        }
      }
      curve(move,cyan)
    }
    if(stationary)curve(grow,orange,true,[11,8])
    if(q===5||q===6){
      for(const i of [72,148]){
        line(X(i/N),Y(A[i]),X(i/N),Y(grow[i]),white,4)
        pointer(X(i/N),Y(grow[i]),orange)
      }
    }
    key(77,118,409,stationary?orange:cyan,stationary?L('原地增減','Local change'):L('搬移','Motion'),stationary)
    txt('t = '+fmt(t,2),766,118,31,gold)
    txt(L('總量','Total'),1072,184,25,grey)
    txt(fmt(mass(stationary?grow:move),4),1072,248,40,stationary?orange:cyan)
    const badge=['0.28 → 0.58','x ≈ 0.43','v = J / ρ','K > 0','1 → 0','√( a × b )','K = 0','a → b'][q]
    tag(1072,381,300,badge,white,'#4F2634',29)
    if(q===2){
      for(let i=78;i<147;i+=17){
        const flux=.3*(left[i]-right[i])
        const xpos=X(i/N)
        if(Math.abs(flux)>.01)arrow(xpos,426,xpos+44*flux,426,gold,3)
      }
    }
    const floor=['ρ = ρA + ρB',L('兩峰相遇','Coincident centres'),'J = 0.3 ρA − 0.3 ρB','K / (K + λ²R) = 1',L('回到起點','Rewind'),'log ρ = (1 − t) log a + t log b','K / (K + λ²R) = 0',L('終點完全吻合','Identical final profiles')]
    txt(floor[q],644,558,27)
    if(q===7)fade(go(7,7.93),()=>line(X(e),Y(0),X(e),Y(9),gold,2))
  }
  function price(){
    if(q<2){
      txt(L('等總量歧義擬合','Equal-mass ambiguous fits'),650,118,27)
      const x=169,w=960,y=444,X=a=>x+a*w
      for(const c of [0,.25,.5,.75,1]){
        line(X(c),183,X(c),y,grid,2)
        txt(c,X(c),y+32,26,c===.5?gold:grey)
      }
      const dots=cases.shares
      for(let i=0;i<Math.round(dots.length*go(0,.8));i++){
        const d=dots[i],k=i%24
        dot(X(d),y-18-9.7*k,4,d>.5?cyan:orange,dark,.9)
      }
      line(X(.5),161,X(.5),y,gold,2,[6,8])
      line(x,y,x+w,y,white,2)
      if(q===1){
        const f=cases.swap[3]
        fade(go(1,1.7),()=>{
          line(X(0),382,X(f),382,orange,6)
          line(X(f),382,X(1),382,cyan,6)
          pointer(X(f),382,gold,13)
        })
      }
      tag(640,550,808,q===0?'360     min  max( f, 1 − f )  ≈  '+fmt(best,5):'0          ←          '+fmt(cases.swap[3],5)+'          →          1',white,'#522737',28)
      return
    }
    const {curve}=axis(108,434,458,228,6)
    const d=26/N*go(2,3),idx=Math.min(7,Math.floor(8*go(3.76,5.19)))
    const vals=cases.change.map(c=>c[3])
    curve(A,grey,false,[8,5])
    curve(profile(x=>shift(x,d)),cyan)
    txt(L('純平移','Translation'),341,136,28,cyan)
    txt(q===2?'Δx = '+fmt(d,3):'Δx = 26 / 256',341,513,24,grey)
    const X=i=>710+i*67,Y=f=>449-f*253
    if(q===2){
      const t=go(2,3)
      txt('M = 1',962,169,31,white)
      tag(941,304,428,'26 / 256 ≈ 0.102',white,'#532238',30)
      arrow(745,398,770+365*t,398,cyan,5)
      txt(L('總量不變','Same total'),942,497,28,cyan)
      return
    }
    txt('ε = 0.005',943,132,27,grey)
    for(const val of [0,.25,.5,.75,1]){
      line(695,Y(val),1201,Y(val),grid,1.5)
      txt(val,680,Y(val),21,grey,'right')
    }
    for(const [j,val] of [[5,.25],[6,.75]]){
      if(q>=j)line(696,Y(val),lerp(696,1201,go(j,j+1)),Y(val),gold,3,[7,8])
    }
    for(let i=0;i<8;i++){
      const y=Y(vals[i]),c=category(vals[i])===2?cyan:orange
      fade(i<=idx?1:.26,()=>{
        line(X(i),Y(0),X(i),y,c,9)
        dot(X(i),y,7,c)
      })
    }
    if(q>=3)pointer(X(idx),Y(vals[idx]),gold,10)
    txt('λ = '+fmt(cases.prices[idx],2)+'    f = '+fmt(vals[idx]),946,497,28,white)
    if(q===7){
      box(649,543,494,28,grid);box(649,543,494*364/522*e,28,rose)
      txt('364 / 522   ≈   69.73%',343,563,27,gold)
    }else txt(q===2?L('總量不變','Same total'):q<5?L('懲罰尺度','Penalty scale'):q===5?'f ≤ 0.25':'f ≥ 0.75',922,565,25,gold)
  }
  function still(){
    if(q<=1){
      const {curve}=axis(106,461,696,258,6)
      curve(A,cyan);curve(A,orange,false,[13,11],go(0,.9))
      key(92,126,320,cyan,L('起點','Start'));key(428,126,315,orange,L('終點','End'),true)
      tag(1033,194,312,'a = b',white,'#552338',38)
      fade(go(1,1.6),()=>{
        txt('K = R = 0',1033,324,32)
        txt('0 / 0',1033,392,38,rose)
        txt(L('無定義','Undefined'),1033,481,25,rose)
      })
      line(106+696*s.u,203,106+696*s.u,459,gold,2,[6,6])
      return
    }
    if(q<6){
      const f=go(3,4)
      fade(1-f,()=>matrix(cases.fixedPlan,100,151,363,grey,go(2,2.9),true))
      fade(f,()=>matrix(cases.fixedPlan,100,151,363,orange))
      txt(q===2?L('只配自身','Self only'):L('相同輸入','Same input'),282,114,24)
      txt('λ = 0.46    ε = 0.005',282,560,24,grey)
      if(q===2){
        txt('d = 0',885,244,38,grey)
        tag(885,359,394,'T = 0',white,wine,38)
      }else{
        bill(cases.fixed,618,146,525,3*go(3,4))
        const f=cases.fixed[3]
        box(615,449,543,31,orange)
        box(615,449,543*f,31,cyan)
        fade(go(4,4.6),()=>txt('T / (T + G)  ≈  '+fmt(100*f,2)+'%',884,537,29,cyan))
        if(q===5)fade(e,()=>path([[610,120],[593,120],[593,278],[610,278]],gold,4))
      }
      return
    }
    for(let i=0;i<2;i++){
      const y=179+176*i,val=i?526/540:1,p=go(6+.34*i,6.62+.34*i)
      txt(i?L('平衡對照','Balanced'):L('非平衡','Unbalanced'),102,y,27,i?orange:cyan,'left',455)
      txt(i?'526 / 540':'4,320 / 4,320',1161,y,30,white,'right')
      box(103,y+39,1058,38,grid);box(103,y+39,1058*val*p,38,i?orange:cyan)
      if(i)fade(p,()=>box(103+1058*val,y+39,1058*(1-val),38,rose))
    }
    fade(go(6.8,7.45),()=>tag(640,531,658,L('14 次未收斂','14 missed the target'),white,wine))
  }

  function probe(){
    const stop=s.params
    const t=stop?stop.time:q===0?.5*(1-e):q===1?.09*e:q===2?.09+.41*e:q===3?.5:q===4?.5+.5*e:q===5?1-.5*go(5,5.24):.5
    const cell=stop?stop.cell:Math.round(110+(q===5?91*go(5.24,6):q===6?91*(1-e):0))
    const x=cell/N,{moving,stationary,gap}=measure(t,cell)
    const {curve,X,Y}=axis(96,444,703,261,9)
    const m=profile(y=>motion(y,t)),r=profile(y=>local(y,t))
    curve(m,cyan);curve(r,orange,true,[13,8])
    key(75,121,328,cyan,L('搬移','Motion'));key(439,121,356,orange,L('原地增減','Local change'),true)
    line(X(x),162,X(x),Y(0),gold,3,[7,7])
    if(!stop&&q===6){
      const size=25+66*Math.sin(pi*e)
      box(X(x)-size,170,2*size,274,gold+'23')
    }
    line(X(x),Y(moving),X(x),Y(stationary),gold,5)
    pointer(X(x),Y(moving),cyan,11)
    dot(X(x),Y(stationary),7,orange)
    line(847,107,847,564,grid,2)
    txt('x = '+cell+' / 256',1042,127,26,gold)
    line(892,211,936,211,cyan,5)
    line(892,291,936,291,orange,5,[9,7])
    txt(rounded(moving,3),1085,211,43,cyan,'center',231)
    txt(rounded(stationary,3),1085,291,43,orange,'center',231)
    tag(1043,395,327,'|Δρ|  '+(gap>0&&gap<.0005?'< 0.001':fmt(gap)),white,'#572238',29)
    txt(stop||q<6?L('理想探針','Ideal probe'):q===6?L('範圍示意','Footprint'):L('指定兩例','This pair'),1043,511,24,grey,'center',349)
    const x0=244,span=547
    txt('t = '+fmt(t,2),66,544,26,white,'left')
    line(x0,544,x0+span,544,grid,9);line(x0,544,x0+span*t,544,gold,7)
    for(const k of [0,.5,1])dot(x0+k*span,544,6,white)
    pointer(x0+span*t,544,gold,12)
    if(!stop&&q>=7){
      const f=go(7,8.2)
      fade(f,()=>{
        const target=Y(moving)
        const progress=Y(stationary)+(target-Y(stationary))*f
        path([[X(x)+26,Y(stationary)],[X(x)+40,Y(stationary)],[X(x)+40,progress],[X(x)+26,progress]],white,3)
        if(q===8)glow(X(x),Y(moving),32,gold)
      })
    }
  }
  if(s.params)probe()
  else [opening,balance,pairing,histories,price,still,probe][s.chapter]()
}
