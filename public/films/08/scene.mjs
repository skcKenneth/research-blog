import {study} from './dataStudy.mjs'
import {prior,projection,combine,nis,groups,gates,points,sample,scalarGain} from './dataModel.mjs'

const lilac='#BCA4FF',teal='#66E5C9',pink='#FF88A4',yellow='#FFD27A',white='#FFF3E7',grey='#C8C0CC'
const wine='#7A1E3A',dark='#17141C',grid='#463846',colors=[grey,lilac,teal,pink]
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,x)=>a+(b-a)*x
const fmt=(a,n=2)=>a.toFixed(n),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const pair=a=>'('+a.join(', ')+')'
const {arms}=study
const controls=[
  {key:'mode',label:['可以量度的量','Observation'],value:0,options:[[0,'兩區合計','Total only'],[1,'只量第一區','First area only'],[2,'兩區分開量','Both separately']]},
  {key:'first',label:['第一區真值','First area truth'],min:0,max:100,step:1,value:40}
]
export const lab={
  chapter:7,title:['總數相同，能分辨嗎？','What does a total hide?'],
  intro:['兩區的模擬真值合計為 100，原估計是 (45, 35)。估計時只用選定的讀數。例如只量第一區時，估計者不知道總數。看看哪個可行點最接近原估計。這是獨立的無雜訊幾何示例。','This noiseless example is separate from the six-area study. The hidden values add to 100. The estimator sees only the selected reading. With the first area alone, it never sees the total. Find the feasible point nearest to (45, 35).'],
  controls,readout({mode,first}){
    const {truth,after,residual}=projection(first,mode)
    const what=mode===0?'100':mode===1?first:pair(truth)
    return ['讀數 '+what+'。真值 '+pair(truth)+'，更新後 '+pair(after)+'。估計減真值為 '+pair(residual)+'。',
      'Reading '+what+'. Truth '+pair(truth)+'. Updated estimate '+pair(after)+'. Estimate minus truth '+pair(residual)+'.']
  }
}
export function draw(g,s){
  const q=s.cue,v=q+s.u,e=ease(s.u),go=(a,b)=>ease((v-a)/(b-a))
  const L=(a,b)=>s.lang==='zh'?a:s.lang==='en'?b:a+'   '+b
  const labels=[L('未更新','Open loop'),L('直接量度','Direct'),L('正確','Correct'),L('錯配','Wrong')]
  g.lineJoin='round';g.lineCap='round'
  function fade(a,fn){if(a<=0)return;const old=g.globalAlpha;g.globalAlpha=clamp(a)*old;fn();g.globalAlpha=old}
  function txt(t,x,y,size=29,c=white,align='center',max=1170){
    g.font='bold '+size+'px "Microsoft JhengHei","Cambria Math",Arial,sans-serif'
    g.fillStyle=c;g.textBaseline='middle';g.textAlign=align;g.fillText(String(t),x,y,max)
  }
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function chip(x,y,w,t,c=white,bg=wine,size=26){box(x-w/2,y-24,w,48,bg);txt(t,x,y,size,c,'center',w-15)}
  function path(a,c,w=3,d=[],offset=0){
    if(!a.length)return
    g.beginPath();g.moveTo(...a[0]);for(let i=1;i<a.length;i++)g.lineTo(...a[i])
    if(!w){g.closePath();g.fillStyle=c;g.fill();return}
    g.setLineDash(d);g.lineDashOffset=offset;g.lineWidth=w;g.strokeStyle=c;g.stroke();g.setLineDash([]);g.lineDashOffset=0
  }
  const line=(x,y,X,Y,c,w,d,offset)=>path([[x,y],[X,Y]],c,w,d,offset)
  function dot(x,y,r,c,b=dark,w=2){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();if(w){g.strokeStyle=b;g.lineWidth=w;g.stroke()}}
  function arrow(x,y,a,b,c,w=4){
    const k=Math.atan2(b-y,a-x),r=Math.min(14,Math.hypot(a-x,b-y)*.45),dx=r*Math.cos(k),dy=r*Math.sin(k)
    line(x,y,a-dx,b-dy,c,w);path([[a,b],[a-dx-dy*.58,b-dy+dx*.58],[a-dx+dy*.58,b-dy-dx*.58]],c,0)
  }
  function halo(x,y,c,r=30){
    const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c+'72');f.addColorStop(1,c+'00')
    box(x-r,y-r,2*r,2*r,f)
  }
  function mark(x,y,c,r=8){halo(x,y,c);dot(x,y,r,c)}
  function key(x,y,c,t,dash=false,width=254){
    line(x,y,x+40,y,c,4,dash?[8,7]:[])
    txt(t,x+55,y,25,c,'left',width-54)
  }
  function plot(x,y,w,h,days,max,xt,yt){
    const X=t=>x+(t-days[0])*w/(days.at(-1)-days[0]),Y=z=>y-z*h/max
    for(const val of yt){line(x,Y(val),x+w,Y(val),grid,1.5);txt(val,x-11,Y(val),23,grey,'right')}
    for(const t of xt){line(X(t),y,X(t),y-h,grid,1.5,[5,6]);txt(t,X(t),y+27,23,grey)}
    path([[x,y-h],[x,y],[x+w,y]],'#99899A',2)
    function trace(values,idx,c,d=[],width=4){
      const p=arr(idx+1,i=>[X(i+days[0]),Y(values[i])])
      path(p,c,width,d)
    }
    function band(lo,hi,idx,c){
      const pts=a=>arr(idx+1,i=>[X(i+days[0]),Y(a[i])])
      path([...pts(lo),...pts(hi).reverse()],c+'43',0);trace(lo,idx,c+'AA',[],1.6);trace(hi,idx,c+'AA',[],1.6)
    }
    return {X,Y,trace,band}
  }
  function start(){
    if(q<=4){
      const f=q===0?0:q===1?.4:q===2?.4+.15*e:q===3?.55-.15*go(3,3.28)+.15*go(3.32,3.95):.55-.15*e
      chip(640,128,378,L('合計','Total')+'   100',white,wine,32)
      const left=Math.round(f*100)
      for(let i=0;i<100;i++){
        const x=118+32*(i%10),y=230+30*Math.floor(i/10)
        const b=900+32*(i%10),active=go(.7,1.77)
        const inFirst=i<40||i>=55?+(i<40):clamp((f-.4)*100+40-i)
        const dst=mix(b,x,inFirst)
        const a=mix(487+32*(i%10),dst,active)
        const C=active<.35?grey:i<left?teal:lilac
        dot(a,y-(q>=2&&i>=40&&i<55?Math.sin(inFirst*Math.PI)*40:0),10.2,C,dark,0)
      }
      if(q>0){
        const fadeIn=go(1.36,1.78)
        fade(fadeIn,()=>{
          txt(left,269,555,42,teal)
          txt(100-left,1034,555,42,lilac)
          txt(left+' + '+(100-left),640,480,35)
          txt('= 100',640,542,39,yellow)
        })
      }else fade(e,()=>txt('?',640,552,45,yellow))
      return
    }
    const truth=[25,10,3,1,.5,.2]
    chip(641,121,533,L('六區合成示例','Six synthetic areas'),white,'#4F2537')
    for(let j=0;j<6;j++){
      const x=160+j*191,f=go(5+j*.09,5.57+j*.09),cover=go(7+j*.06,7.5+j*.06)
      const h=truth[j]*10*f
      box(x-40,218,80,252,grid);box(x-40,470-h,80,h,lilac)
      if(f>.85)txt(truth[j],x,190,28,white)
      txt(j+1,x,512,29,grey)
      if(cover>0){
        box(x-47,158,94,317*cover,'#402838')
        fade(cover,()=>txt('?',x,311,37,pink))
      }
    }
    const notes=[L('隱藏狀態','Latent counts'),L('第 0 天真值','Truth on day 0'),L('只給報告','Reports only')]
    if(q===6){
      const n=Math.min(5,Math.floor(e*6))
      const x=160+n*191
      line(x-39,215,x+39,215,yellow,3)
      dot(x,470-truth[n]*10,7,yellow)
    }
    txt(notes[q-5],640,568,26,yellow)
  }
  function paths(wrong,frac){
    const X=i=>126+(i-1)*205,Z=k=>241+398*k
    groups[wrong?1:0].forEach((pair,k)=>{
      for(const i of pair){
        const pts=arr(41,n=>{const a=n/40*frac;return [mix(X(i),Z(k),ease(a)),212+152*a]})
        const c=[teal,lilac,yellow][k]
        path(pts,c+'49',12);path(pts,c,3,[5,9],-v*34)
        dot(X(i),184,28,'#382936',c);txt(i,X(i),184,26)
      }
      fade(frac,()=>chip(Z(k),399,178,pair.join(' + '),white,'#4D2838',29))
    })
  }
  function reporting(){
    if(q<2){
      const N=16,frac=go(0,1)
      chip(640,125,562,L('存量與新增量','Stock and additions'))
      for(let i=0;i<N;i++){
        const x=152+68*i
        const active=clamp(frac*20-i)
        const fresh=i>9?go(1.09+(i-10)*.08,1.6+(i-10)*.08):0
        const y=269+146*fresh
        dot(x,y,22,active>.3?i>9?yellow:lilac:grid)
        if(fresh>0)line(x,286,x,y-23,yellow,2,[4,6])
      }
      txt(L('某刻仍在','Present at one time'),641,197,27,lilac)
      if(q===1)fade(e,()=>txt(L('今天新增','New today'),999,477,27,yellow))
      txt(L('圖解','Illustration'),641,559,25,grey)
      return
    }
    if(q<4){
      txt(L('地區','Areas'),636,114,27,white)
      paths(false,go(2,2.95))
      if(q===3)fade(e,()=>txt(L('每份報告混合三天','Three days feed each report'),640,528,28,yellow))
      return
    }
    const progress=go(6,6.7),weights=[.15,.35,.5]
    const idx=progress>.5?0:1
    const sequence=[10,20,40,10]
    const days=sequence.slice(idx,idx+3)
    const values=q===6?days:sequence.slice(0,3)
    const labels=[L('今天','Today'),L('昨天','Yesterday'),L('前天','Two days ago')]
    for(let i=0;i<3;i++){
      const y=183+122*i,c=[teal,lilac,yellow][i],f=go(4+.23*i,4.52+.23*i)
      txt(labels[i],78,y,24,c,'left',297)
      box(374,y-19,306,38,grid);box(374,y-19,306*2*weights[i]*f,38,c)
      txt(Math.round(weights[i]*100)+'%',758,y,26,c)
      txt('×  '+values[i],871,y,27)
      txt('=  '+fmt(weights[i]*values[i],1),1073,y,27,white)
    }
    const expected=combine(...values)
    txt(L('示意數據','Illustrative values'),641,113,24,grey)
    if(q===4)txt('0.15 + 0.35 + 0.50 = 1',640,545,30,white)
    else if(q===5||q===7){
      const expression=q===5?'0.62 × 28.5 = 17.67':'y = h(x) + ε'
      fade(go(q,q+.42),()=>chip(640,531,612,expression,white,'#572338',34))
      const flow=go(q+.2,q+.95)
      line(365,573,365+550*flow,573,yellow,3)
      dot(365+550*flow,573,5,yellow)
    }else{
      chip(640,535,878,L('預期報告','Expected report')+'    '+fmt(combine(...sequence.slice(1)))+'   →   '+fmt(expected),white,'#572338',30)
    }
  }

  function update(){
    const {X,Y}=plot(136,465,632,276,[35,65],80,[35,40,45,50,55,60,65],[0,20,40,60,80])
    const variance=q>=6?2+50*(q===6?e:1-e):2
    const k=scalarGain(variance),[mx,my]=sample
    const m=go(0,2.74)
    txt(L('幾何示意','Illustration'),434,122,26,grey)
    txt(L('估計值','Estimate'),455,551,26)
    txt(L('報告','Report'),114,122,24,lilac,'center',151)
    let seen=0
    for(const [j,[a,b]] of points.entries()){
      const f=clamp(m*100-j)
      if(f>0){
        const px=X(a),py=Y(b*f);seen++
        if(q===2)fade(.14,()=>line(px,Y(0),px,py,lilac,1))
        dot(px,py,4.3,lilac+'D5',dark,0)
      }
    }
    if(q<3){
      txt(L('集合成員','Members'),1013,232,25,grey)
      txt(seen+' / 96',1013,317,39,white)
      chip(1013,417,348,'x  →  h(x)',white,'#542338',31)
      return
    }
    const target=my+10,d=my+10*go(3,4),next=mx+10*k*go(4,5)
    line(X(35),Y(my),X(65),Y(my),grey,2,[7,7])
    line(X(35),Y(d),X(65),Y(d),yellow,3)
    if(q>=4)fade(go(4,5),()=>{
      dot(X(mx),Y(my),9,dark,white,3)
      const y=Y(mix(my,target,go(4,5)))
      arrow(X(mx),Y(my),X(next),y,teal)
      line(X(next),Y(0),X(next),y,teal,2,[5,6])
      mark(X(next),y,teal,7)
    })
    if(q===5){
      const [a,b]=points[(Math.floor(s.u*7)*31+6)%96],px=X(a),py=Y(b)
      line(px,Y(0),px,py,white,2,[4,7])
      line(X(35),py,px,py,white,2,[4,7])
      mark(px,py,white)
    }
    txt(L('觀測差','Innovation'),1010,166,27,yellow)
    txt('+ '+fmt(d-my,1),1010,238,41,yellow)
    if(q>=4){
      txt('K = '+fmt(k,3),1007,346,28)
      chip(1007,449,359,'Δx = +'+fmt(10*k,2),teal,'#313236',29)
      if(q===6||q===7)txt('R = '+fmt(variance,1),1007,540,27,grey)
    }
  }
  function comparison(){
    const h=117
    if(q<3){
      for(let j=0;j<4;j++){
        const y=146+j*h,c=colors[j]
        txt(labels[j],68,y,24,c,'left',307)
        for(let k=0;k<24;k++){
          const dx=389+(k%12)*20,dy=y+(k<12?-9:9)
          fade(go(0,.74),()=>dot(dx,dy,5.2,grey,dark,0))
        }
        arrow(655,y,817,y,c)
        if(j===0)fade(go(1,1.68),()=>txt(L('不更新','No updates'),1013,y,25,c))
        else if(j===1)fade(go(2,2.7),()=>{
          for(let k=0;k<6;k++){dot(874+k*52,y,20,'#332937',c);txt(k+1,874+k*52,y,21)}
        })
        else fade(.6,()=>txt('?',1013,y,28,c))
      }
      txt(L('每點代表四個成員','Four members per dot')+'      24 × 4 = 96',639,567,24,grey)
      return
    }
    if(q<7){
      const wrong=q>=4,c=wrong?pink:teal
      chip(638,117,373,labels[wrong?3:2],c,'#482237')
      paths(wrong,q===3||q===4?e:1)
      const coeff=wrong?'82%   ×   (1, 0, 0)':'62%   ×   (0.15, 0.35, 0.50)'
      if(q===3||q>=5)txt(coeff,638,488,29,c)
      if(q>=4)txt(q===6?L('三項一起改變','Three changes together'):L('收到相同三份報告','Same three reports'),639,558,27,yellow)
      return
    }
    txt(L('更新時刻','Update dates'),641,122,31,white)
    const X=t=>114+t*10.6
    box(X(0),174,X(44)-X(0),292,lilac+'16')
    box(X(44),174,X(100)-X(44),292,teal+'10')
    for(let j=0;j<4;j++){
      const y=204+j*74,c=colors[j]
      line(X(0),y,X(100),y,grid,3)
      line(X(0),y,X(100*e),y,c,3)
      if(j>0)for(let t=2;t<=Math.min(100*e,44);t+=2)dot(X(t),y,5.6,c)
    }
    line(X(44),165,X(44),478,yellow,3,[8,6])
    for(const d of [0,22,44,62,83,100])txt(d,X(d),501,24,grey)
    txt(L('第 44 天後沒有更新','No updates after day 44'),642,564,27,yellow)
  }
  function chart(area,idx,j,x,y,w,h,band=false){
    const series=area?arms[j].area:arms[j].future,truth=area?study.truth:study.forecast
    const offset=area?0:44,start=[offset,area?44:100],max=area?1200:14000,c=colors[j]
    const {X,Y,trace,band:fill}=plot(x,y,w,h,start,max,area?[0,11,22,33,44]:[44,55,62,72,83,100],area?[0,300,600,900,1200]:[0,3500,7000,10500,14000])
    if(band)fill(area?study.lo:study.futureLo,area?study.hi:study.futureHi,idx,c)
    trace(truth,idx,white,[],4.5)
    trace(series,idx,c,[10,7],4)
    const xnow=X(offset+idx)
    line(xnow,y-h,xnow,y,yellow+'90',1.8,[5,5])
    dot(xnow,Y(truth[idx]),8,white)
    dot(xnow,Y(series[idx]),6,c)
    key(x+2,124,white,L('真值','Truth'))
    key(x+w-262,124,c,labels[j],true,275)
    return {X,Y}
  }
  function recovery(){
    const idx=Math.round(44*(q===0||q===1?e:1)),sel=q===0?0:q===3&&e>.5?3:q===4&&e>.72?1:2
    const {X,Y}=chart(true,idx,sel,134,464,575,276)
    if(q>=2){
      const d=Math.round(44*(q%2?1-e:e))
      line(X(d),Y(study.truth[d]),X(d),Y(arms[sel].area[d]),yellow,3)
      dot(X(d),Y(study.truth[d]),7,white)
      dot(X(d),Y(arms[sel].area[d]),6,colors[sel])
    }
    txt(L('第一區','Area 1')+'   ·   '+L('天','Day')+' '+idx,422,551,26,yellow)
    if(q<2){
      txt(L('真值','Truth'),990,189,25,grey)
      txt(fmt(study.truth[idx],1),990,255,42)
      txt(L('平均估計','Mean estimate'),990,357,25,colors[sel])
      txt(fmt(arms[sel].area[idx],1),990,422,42,colors[sel])
      return
    }
    const cor=q>=5,labels2=cor?'r':'RMSE'
    txt(L('六區','All six')+'    '+labels2,984,124,27,white)
    for(let i=0;i<4;i++){
      const y=190+i*87,c=colors[i],val=cor?arms[i].spatial:arms[i].error
      const phase=cor?go(5+i*.14,5.45+i*.14):go(2.33+i*.18,3.1+i*.25)
      txt(labels[i],769,y,23,c,'left',254)
      txt(fmt(val,cor?4:2),1200,y,24,white,'right')
      box(769,y+26,431,15,grid);box(769,y+26,431*phase*(cor?val:val/280),15,c)
    }
    txt(cor?L('空間相關','Spatial correlation'):'√ mean( error² )',992,551,25,grey)
  }
  function coverage(){
    if(q<4){
      const idx=Math.round(44*(q===0?e:q===3?go(3,4):1))
      chart(true,idx,2,145,466,574,272,true)
      const ok=study.hits[idx][0]==='1'
      txt(L('第一區','Area 1')+'   ·   '+L('天','Day')+' '+idx,421,557,27,grey)
      if(q===1||q===2){
        txt(L('排序示意','Sorted example'),985,135,26,white)
        for(let i=0;i<96;i++){
          const a=(((i*37)%96)+.5)/96,b=(i+.5)/96
          const x=789+411*mix(a,b,go(1,2))
          const y=441-174*b
          const interior=i>=5&&i<=90
          dot(x,y,4.4,q===1||i>96*go(2,2.9)?grey:interior?teal:pink,dark,.75)
        }
        if(q===2){
          for(let f of [.05,.95])line(789+411*f,216,789+411*f,485,yellow,2,[6,6])
          txt('5%',807,198,24,yellow);txt('95%',1174,198,24,yellow)
          txt('95% − 5% = 90%',985,552,26)
        }
      }else{
        txt(L('真值','Truth')+'   '+fmt(study.truth[idx],1),984,179,25)
        txt('95%   '+fmt(study.hi[idx],1),984,259,26,teal)
        txt('5%   '+fmt(study.lo[idx],1),984,337,26,teal)
        chip(984,445,323,ok?L('命中','Covered'):L('漏失','Miss'),ok?teal:pink,'#402439',28)
      }
      return
    }
    if(q<7){
      const end=Math.round(45*go(4,5))
      key(68,125,teal,L('命中','Covered'))
      key(373,125,pink,L('漏失','Miss'))
      let count=0
      for(let i=0;i<6;i++){
        txt(i+1,63,214+40*i,23,grey)
        for(let k=0;k<45;k++){
          const yes=study.hits[k][i]==='1',shown=k<end,c=shown?(yes?teal:pink):grid
          const x=105+24.4*k,y=214+40*i
          if(shown&&yes)count++
          if(!shown||yes)dot(x,y,8.3,c,dark,0)
          else{line(x-6,y-6,x+6,y+6,c,3);line(x+6,y-6,x-6,y+6,c,3)}
        }
      }
      for(const k of [0,11,22,33,44])txt(k,105+k*24.4,461,22,grey)
      if(q===5){
        const k=Math.min(44,Math.floor(e*45))
        box(93+24.4*k,185,24,250,yellow+'36')
      }
      txt(count+' / '+(6*end),1034,125,35,white)
      const x=135,w=701
      box(x,524,w,19,grid)
      box(x,524,w*count/270,19,teal)
      if(q===6){
        const f=go(6,6.8)
        box(x+w*.7,519,w*.29*f,29,yellow+'A5')
        for(const n of [.70,.99]){line(x+w*n,507,x+w*n,553,yellow,3);txt(fmt(100*n,0)+'%',x+w*n,575,21,yellow)}
      }
      txt(q===4?'45 × 6 = 270':'56.30% < 70%',1025,541,27,q===4?white:pink)
      return
    }
    const X=f=>158+1038*f/3.32
    txt(L('報告空間','Reports')+'   ·   NIS',635,132,29,lilac)
    box(X(.25),198,X(2.5)-X(.25),39,teal+'57')
    for(let t of [.25,2.5])txt(t,X(t),264,24,teal)
    // Each report-space diagnostic moves towards its common mean.
    for(const [i,value] of study.observed.entries()){
      const t=go(7.16+.013*i,7.75+.01*i),point=X(mix(value,nis,t))
      if(point<1219)fade(.85*(1-t),()=>dot(point,219+(i%3-1)*11*(1-t),5,lilac))
    }
    const x=X(nis);mark(x,219,yellow,11)
    txt(fmt(nis,4),x,172,25,yellow)
    txt(L('隱藏狀態','Hidden state')+'   ·   '+L('覆蓋率','Coverage'),637,353,28)
    const U=t=>158+950*t
    box(U(0),431,950,39,grid)
    box(U(.7),431,U(.99)-U(.7),39,teal+'64')
    mark(U(152/270),450,pink,11)
    for(let t of [.7,.99])txt(fmt(100*t,0)+'%',U(t),505,24,teal)
    txt('56.30%',U(152/270),403,25,pink)
    fade(go(8,8.65),()=>txt(L('判定不同','Different verdicts'),641,568,28,yellow))
  }

  function peakForecast(){
    const span=q===0?.35*e:q===1?.35+.65*e:1
    const idx=Math.round(56*span),j=q===2?0:q===3&&e<.49?3:2
    const arm=arms[j],c=colors[j]
    const {X,Y}=chart(false,idx,j,149,463,563,269,q>=5)
    if(q>=5){
      const index=Math.round(56*(q===5?e:1-e)),day=44+index
      line(X(day),Y(study.futureLo[index]),X(day),Y(study.futureHi[index]),yellow,4)
      mark(X(day),Y(study.forecast[index]),white,7)
    }
    txt(L('六區總數','Total')+'    ·    '+L('天','Day')+' '+(44+(q>=5?Math.round(56*(q===5?e:1-e)):idx)),433,553,26,yellow)
    if(q<2){
      txt(L('真值','Truth'),990,168,25,white)
      txt(fmt(study.forecast[idx],0),990,227,38,white)
      txt(L('預測','Forecast'),990,338,25,c)
      txt(fmt(arm.future[idx],0),990,396,38,c)
      chip(990,514,386,L('最後更新','Last update')+'   44',white,wine,25)
      return
    }
    if(q<5){
      const a=study.peakDay,b=arm.peakDay,h=Math.max(...study.forecast),k=Math.max(...arm.future)
      for(const [i,d,value,color] of [[0,a,h,white],[1,b,k,c]]){
        const f=i?go(2.34,2.88):go(2,2.5)
        const x=X(d),y=Y(value)
        line(x,Y(0),x,mix(Y(0),y,f),color,2.5,[7,5])
        fade(f,()=>dot(x,y,i?7:12,i?c:dark,color,3))
      }
      if(q<4){
        txt(L('峰值日期','Peak day'),998,139,27,white)
        const U=t=>785+(t-44)*7.25
        for(const [d,z,col] of [[a,233,white],[b,353,c]]){
          line(U(44),z,U(100),z,grid,6);line(U(44),z,U(d),z,col,5);mark(U(d),z,col)
          txt(d,U(d),z-43,28,col)
        }
        line(U(a),233,U(a),388,white,2,[6,6])
        line(U(b),353,U(b),388,c,2,[6,6])
        if(a!==b)arrow(U(a),387,U(b),387,yellow)
        chip(987,487,361,(a===b?'':'+')+(b-a)+'   '+L('天','days'),c,'#422D3D',30)
        return
      }
      txt(L('峰高相對誤差','Peak height error'),982,148,25)
      for(const [i,d] of [2,3].entries()){
        const y=245+138*i,val=arms[d].peakError
        txt(labels[d],778,y,24,colors[d],'left',236)
        txt(fmt(100*val,3)+'%',1202,y,25,colors[d],'right')
        box(778,y+34,424,23,grid)
        box(778,y+34,424*val/.05*go(4+.25*i,4.75+.25*i),23,colors[d])
      }
      txt('| estimate − truth | / truth',987,547,25,grey)
      return
    }
    for(const [i,n,total,label] of [[0,arm.totalsCovered,57,L('六區總量','Total')],[1,arm.covered,270,L('分區','By area')]]){
      const y=160+i*220,C=i?pink:teal
      txt(label,978,y,26,C)
      txt((i?'0 – 44':'44 – 100')+'   ·   '+L('天','days'),978,y+56,24,grey)
      const r=go(5+.43*i,5.56+.43*i)
      box(789,y+96,384,19,grid);box(789,y+96,384*n/total*r,19,C)
      txt(n+' / '+total,977,y+161,30,C)
    }
  }
  function finalChecks(){
    const names=['RMSE / '+labels[0],'RMSE / '+labels[3],L('區間覆蓋','Coverage'),'NIS',L('峰值','Peak')]
    const vals=[fmt(arms[2].error/arms[0].error,3)+' ≤ 0.85',fmt(arms[2].error/arms[3].error,3)+' ≤ 0.80','56.30% < 70%',fmt(nis,4)+' ∈ [0.25, 2.5]',L('日期與高度','Day and height')]
    for(const [i,ok] of gates.entries()){
      const y=144+72*i,col=ok?teal:pink,r=go(7+.132*i,7.37+.132*i)
      if(!ok&&q===8)box(94,y-31,1102*e,62,wine+'74')
      line(152,y,1097,y,grid,2)
      line(152,y,152+947*r,y,col+'AC',2)
      dot(135,y,22,'#2B1E29',col,2);txt('G'+(2+i),135,y,21,col)
      box(216,y-24,410,48,dark)
      txt(names[i],223,y,25,white,'left',391)
      box(667,y-24,387,48,dark)
      txt(vals[i],852,y,25,col,'center',369)
      fade(r,()=>{
        const x=1142
        if(ok)path([[x-15,y],[x-6,y+10],[x+16,y-13]],col,6)
        else{line(x-12,y-12,x+12,y+12,col,5);line(x-12,y+12,x+12,y-12,col,5)}
      })
    }
    const title=q===7?'4 / 5     ·     '+L('部分支持','Partial support'):L('一次合成實驗','One synthetic history')+'     ·     '+L('部分支持','Partial support')
    fade(go(7.6,8.08),()=>chip(640,544,849,title,white,wine,28))
  }
  function geometry(){
    const labMode=!!s.params
    if(!labMode&&q>=7){finalChecks();return}
    const first=labMode?s.params.first:q===5?Math.round(40+35*Math.sin(Math.PI*e)):40
    const mode=labMode?s.params.mode:q===6?2:0
    const {truth,after,residual}=projection(first,mode)
    const X=a=>152+3.72*a,Y=b=>501-3.72*b
    for(let i=0;i<=100;i+=20){
      line(X(i),Y(0),X(i),Y(100),grid,1.75);line(X(0),Y(i),X(100),Y(i),grid,1.75)
      txt(i,X(i),Y(0)+25,21,grey)
      if(i>0)txt(i,X(0)-15,Y(i),21,grey,'right')
    }
    path([[X(0),Y(100)],[X(0),Y(0)],[X(100),Y(0)]],grey,2)
    txt('x',X(100)+29,Y(0),28);txt('y',X(0)-73,Y(100),28)
    txt(L('無雜訊圖解','Noiseless illustration'),338,571,24,grey)
    const [a,b]=truth,[c,d]=after,[p,r]=prior
    const f=labMode?1:mode===2?go(6,6.44):go(0,1)
    if(mode===0)line(X(0),Y(100),X(100*f),Y(100*(1-f)),yellow,4)
    else{
      line(X(a),Y(0),X(a),Y(100*f),yellow,4)
      if(mode===2)line(X(0),Y(b),X(100*f),Y(b),yellow,4)
    }
    const formula=mode===0?'x + y = 100':mode===1?'x = '+a:'x = '+a+'      y = '+b
    chip(901,141,547,formula,yellow,'#452536',32)
    const showTruth=labMode?1:go(1,1.49),showPrior=labMode?1:go(2,2.47)
    const progress=labMode?1:mode===2?go(6.4,6.96):go(3,3.9)
    const animated=labMode?after:[Math.round(mix(p,c,progress)),Math.round(mix(r,d,progress))]
    const x=X(animated[0]),y=Y(animated[1])
    fade(showTruth,()=>{halo(X(a),Y(b),teal);dot(X(a),Y(b),15,dark,teal,4)})
    fade(showPrior,()=>dot(X(p),Y(r),9,grey))
    fade(progress,()=>{
      arrow(X(p),Y(r),x,y,lilac,3.5)
      if(!labMode&&q===5)line(X(a),Y(b),x,y,teal,4,[6,5],-v*20)
      mark(x,y,lilac,8)
    })
    for(const [i,name,value,color,opacity] of [
      [0,L('真值','Truth'),truth,teal,showTruth],
      [1,L('原估計','Prior'),prior,grey,showPrior],
      [2,L('更新後','Updated'),animated,lilac,progress],
      [3,L('估計減真值','Error'),residual,pink,labMode?1:mode===2?go(6.72,7):go(4,4.46)]
    ])fade(opacity,()=>{
      const h=235+84*i
      if(i===0)dot(644,h,12,dark,color,4)
      else if(i!==3)dot(644,h,10,color)
      txt(name,674,h,26,color,'left',300);txt(pair(value),1190,h,30,color,'right')
    })
    const note=mode===2?L('分開量度','Separate readings'):mode===1?L('第二區未知','Second area hidden'):q===2&&!labMode?'100 − (45 + 35) = 20':L('總數不變','Same total')
    txt(note,908,568,26,yellow)
  }
  if(s.params)geometry()
  else [start,reporting,update,comparison,recovery,coverage,peakForecast,geometry][s.chapter]()
}
