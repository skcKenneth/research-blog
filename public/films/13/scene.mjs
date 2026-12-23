import {study} from './dataStudy.mjs'
import {solve,doubled,samples,rateLimit,methods} from './dataModel.mjs'
const teal='#61DDCA',gold='#FFD27A',pink='#FF88A4',blue='#8BC7FF',violet='#C5A4FF'
const white='#FFF3E7',grey='#C8C0CC',dark='#17141C',wine='#7A1E3A',grid='#463947',plum='#4E2538'
const colors=[white,pink,violet,teal,gold,blue],tints=[teal,gold,violet]
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const clamp=a=>Math.min(1,Math.max(0,a)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>clamp(t)**2*(3-2*clamp(t))
const fixed=(a,n=2)=>(Math.abs(a)<.5*10**-n?0:a).toFixed(n).replace('-','−')
const sci=(x,n=2)=>x.toExponential(n).replace('e+','E+').replace('e-','E−')
const zh=['精確解','歐拉法','四階法','隱式法','歐拉截斷','截斷再縮放']
const opts=methods.map((name,i)=>[i,zh[i],name])
export const lab={
  chapter:7,title:['負半杯水去了哪裡？','Where did half a cup go?'],
  intro:['兩杯單向轉移示例。由 (1, 0) 出發，流出速率等於左杯存量。改變步長，選一個方法看液面。零線下的紅色條代表負數。表中誤差取兩杯各自與精確解之差的絕對值中較大者。截斷及縮放均從歐拉法開始。','A one-way example starting at (1, 0). The outflow rate equals the amount on the left. Choose one step and a method. Red bars below zero show deficits. Error is the larger of the two absolute differences from the exact solution. Clipping and rescaling start from Euler.'],
  controls:[{key:'h',label:['步長','Step size'],min:0,max:3,step:.05,value:1.5},
            {key:'method',label:['顯示方法','Method shown'],options:opts,value:1}],
  format(key,value){return key==='h'?fixed(value):String(value)},
  readout({h,method}){
    const {a,b,min,total,error}=solve(h)[method],delta=total-1
    return [zh[method]+'。左杯 '+fixed(a,4)+'，右杯 '+fixed(b,4)+'。'+(min<0?'有負值。':'兩杯非負。')+'總量 '+fixed(total,4)+'，變化 '+fixed(delta,4)+'。最大絕對誤差 '+fixed(error,4)+'。',
      methods[method]+'. Left '+fixed(a,4)+', right '+fixed(b,4)+'. '+(min<0?'A negative amount.':'Both nonnegative.')+' Total '+fixed(total,4)+', change '+fixed(delta,4)+'. Maximum absolute error '+fixed(error,4)+'.']
  }
}
export function draw(g,s){
  const q=s.cue,v=q+s.u,e=ease(s.u),go=(a,b)=>ease((v-a)/(b-a))
  const L=(zh,en)=>s.lang==='zh'?zh:s.lang==='en'?en:zh+'   '+en
  const names=methods.map((t,j)=>j===2?'RK4':L(zh[j],t))
  g.lineCap='round';g.lineJoin='round'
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

  // The liquid body has a fixed top boundary. A deficit is drawn separately
  // below the zero line so no physical liquid is painted at a negative level.
  function cup(x,y,w,capacity,scale,value,c,label,tag,phase=0){
    const left=x-w/2,right=x+w/2,h=scale*value,top=y-capacity
    const frame=[[left,top],[left,y-8],[left+8,y],[right-8,y],[right,y-8],[right,top]]
    if(h>0){
      const fill=g.createLinearGradient(0,y-h,0,y)
      fill.addColorStop(0,c+'DA');fill.addColorStop(1,c+'53')
      const a=Math.min(3,h*.22)
      const edge=arr(40,i=>[left+3+(w-6)*i/39,y-h+a*Math.sin(i*.3+phase)])
      path([[left+3,y-3],...edge,[right-3,y-3]],fill,0)
      path(edge,c,3)
      if(h>27)line(left+13,y-h+11,left+13,y-11,white+'75',3)
    }
    if(h<0){
      box(left+3,y+3,w-6,-h,pink+'55')
      for(let n=6;n<-h;n+=12)line(left+4,y+n,right-4,y+n,pink+'9C',2)
      line(left,y-h,right,y-h,pink,4)
    }
    path(frame,'#D2C8D5',3)
    line(left-4,top,right+4,top,grey,2)
    for(let k=1;k<=Math.floor(capacity/scale);k++)line(left,y-scale*k,left+15,y-scale*k,white,2.4)
    if(label)txt(label,x,top-30,26,c)
    if(tag)txt(tag,x,y-h+(h>=0?-20:25),24,h<0?pink:white)
  }
  function pipe(x,X,y,f){
    line(x,y,X,y,grid,17);line(x,y,X,y,teal+'8A',8)
    for(let j=0;j<4;j++){
      const t=(j/4+f)%1
      dot(mix(x+6,X-6,t),y,4.3,teal,dark,0)
    }
    arrow((x+X)/2-21,y-23,(x+X)/2+21,y-23,teal,3)
  }
  function balance(h,method){
    const group=solve(h),pick=group[method]
    const unit=70,y=366
    chip(305,116,485,names[method]+'     h = '+fixed(h,3),colors[method],plum,24)
    for(let j=0;j<2;j++){
      const a=j?pick.b:pick.a
      cup(174+j*273,y,151,222,unit,a,tints[j],'',null)
    }
    line(65,y,546,y,white,2,[6,5]);txt('0',71,y-19,24,grey)
    txt('A = '+fixed(pick.a,3),173,550,26,pick.a<0?pink:teal);txt('B = '+fixed(pick.b,3),447,550,26,pick.b<0?pink:gold)
    const cols=[664,859,965,1068,1177]
    for(let j=0;j<5;j++)txt([L('方法','Method'),'A','B','Σ',L('誤差','Error')][j],cols[j],132,24,[grey,teal,gold,white,grey][j],'center',j?101:179)
    group.forEach((a,i)=>{
      const row=191+i*60,c=colors[i]
      if(i===method)box(568,row-25,665,50,plum)
      line(568,row+28,1234,row+28,grid,1.3)
      txt(names[i],cols[0],row,23,c,'center',186)
      for(const [k,z] of [a.a,a.b,a.total,a.error].entries()){
        const col=z<0||k===2&&Math.abs(z-1)>1e-10?pink:k===3?grey:white
        txt(fixed(z,3),cols[k+1],row,23,col,'center',96)
      }
    })
    const change=pick.total-1
    txt('ΔΣ = '+(change>1e-10?'+':'')+fixed(change,3),738,559,27,Math.abs(change)>1e-10?pink:teal)
    txt(pick.min<0?L('出現負值','Negative'):L('非負','Nonnegative'),1075,559,25,pick.min<0?pink:teal)
  }
  function intro(){
    if(q<=4){
      const h=q<2?go(.08,.92)*.62:q===2?1.5*go(2,2.92):1.5
      const m=q<2?0:1
      const {a,b}=solve(h)[m],f=q===1?.62:q===0?go(0,1):h
      chip(640,123,628,q===1?L('左杯下限？','Lower bound on A?'):q===4?L('兩杯示例','Two-cup example'):'A + B = '+fixed(a+b),white,wine,30)
      const y=418
      for(const [x,val,c,label] of [[365,a,teal,'A'],[915,b,gold,'B']]){
        cup(x,y,247,213,128,val,c,label,null,f*10)
        txt(q===1&&label==='A'?'?':fixed(val),x,557,36,val<0?pink:c)
      }
      if(q<2)pipe(490,791,390,f)
      else{
        txt(m===1?'Euler':'',640,293,28,pink)
        txt('h = '+fixed(h),640,344,27)
      }
      line(151,y,1134,y,white,2,[7,7]);txt('0',131,y,25,grey)
      if(q===3)fade(go(3,3.5),()=>txt('−0.5 + 1.5 = 1',641,542,31,white))
      return
    }
    const h=q<=6?1.5*go(5,7):q===7?.45*e:q===8?.45+1.05*e:1.5
    const m=q<=6?0:1,x0=155,X=t=>x0+319*t,Y=z=>412-z*207
    const y=solve(h)[m]
    for(const a of [1,.5,0,-.5]){
      line(x0,Y(a),X(1.72),Y(a),a===0?white:grid,a===0?2.3:1.7)
      txt(fixed(a,1),x0-19,Y(a),24,grey,'right')
    }
    for(let t of [0,.5,1,1.5]){
      line(X(t),179,X(t),533,grid,1.5,[5,7]);txt(t,X(t),562,23,grey)
    }
    if(q>=9)box(X(1),Y(0),X(1.5)-X(1),Y(-.5)-Y(0),wine+'82')
    path(arr(120,i=>{const a=1.7*i/119;return [X(a),Y(Math.exp(-a))]}),teal,4.5)
    if(m===1){
      line(X(0),Y(1),X(h),Y(1-h),pink,4)
      dot(X(h),Y(Math.exp(-h)),7,teal)
      if(q>=9)line(X(h),Y(y.a),X(h),Y(Math.exp(-h)),gold,3,[5,7],-v*33)
    }
    const c=m===0?teal:pink
    mark(X(h),Y(y.a),c)
    txt('A(t) = exp(−t)',362,126,28,teal)
    if(m===1)txt('A = 1 − h',622,126,26,pink)
    chip(976,127,415,m===0?L('精確解','Exact'):names[1],c,plum,26)
    cup(871,416,125,188,116,y.a,teal,'A',null,h*8)
    cup(1081,416,125,188,116,y.b,gold,'B',null,h*8)
    if(m===0)pipe(934,1018,393,h)
    txt(fixed(y.a,3),871,519,28,y.a<0?pink:teal)
    txt(fixed(y.b,3),1081,519,28,gold)
    txt((m===0?'t':'h')+' = '+fixed(h),974,567,25,white)
  }
  function transfer(f,mode){
    const values=samples(study.fast,f),Y=365
    chip(643,117,747,L('三槽循環','Three-tank loop')+'   ·   k = 120',white,plum,26)
    for(let j=0;j<3;j++){
      const x=216+424*j
      cup(x,Y,158,166,155,values[j],tints[j],'ABC'[j],null,f*9)
      txt(fixed(values[j],3),x,Y+42,25,tints[j])
      if(j<2){
        pipe(x+81,x+342,Y-35,f*3)
        txt(['k = 120','1.00'][j],x+212,254,27,white)
      }
    }
    if(mode>=1){
      const pathBack=[[1144,322],[1185,322],[1185,470],[97,470],[97,322],[136,322]]
      path(pathBack,grid,11);path(pathBack,violet,3,[8,13],-v*55)
      arrow(108,322,134,322,violet,3)
      txt('0.35',642,440,25,violet)
    }
    if(mode===2){
      const idx=Math.min(2,Math.floor(3*e))
      const flow=['k A','B','0.35 C'][idx],sender='ABC'[idx],dest='BCA'[idx]
      txt(sender+'   − '+flow+'          →          '+dest+'   + '+flow,640,552,29,gold)
    }else txt('t = '+fixed(.08*f,4)+'        A + B + C = 1',640,553,27,grey)
  }
  function matrix(){
    const rows=[['−k','0','0.35'],['k','−1','0'],['0','1','−0.35']]
    const x=j=>423+217*j,y=i=>228+81*i,j=Math.min(2,Math.floor(3*s.u))
    txt('Q',174,308,41,white)
    txt('=',257,308,39,white)
    box(x(j)-77,155,154,310,tints[j]+'25')
    for(let i=0;i<3;i++){
      txt('ABC'[i],x(i),129,27,tints[i])
      for(let k=0;k<3;k++)txt(rows[i][k],x(k),y(i),32,k===j?tints[k]:grey)
      txt('0',x(i),497,32,i===j?tints[i]:grey)
    }
    for(const [a,b] of [[347,319],[940,968]])path([[a,175],[b,175],[b,444],[a,444]],white,3)
    txt('Σ',179,499,32,grey)
    line(322,459,967,459,grey,2)
    txt(L('直行和','Column sums')+'    =    0',654,566,26,white)
  }
  function atlas(final=false){
    const gridView=!final&&q<=5
    const names=[L('歐拉','Euler'),'RK4',L('隱式','Implicit')]
    const starts=final?[0,0,0]:[7,7.38,8]
    const progress=final?go(0,.83):go(4,4.78)
    const title=gridView?'11 × 13 = 143':L('全程出現負值','Any negative state')+'   <   −1E−12'
    chip(641,120,800,title,white,plum,26)
    for(let j=0;j<3;j++){
      const entry=study.maps[j],x=233+408*j,color=colors[j+1]
      txt(names[j],x,179,25,color)
      const show=go(starts[j],starts[j]+(final?.92:.62))
      for(let i=0;i<11;i++)for(let k=0;k<13;k++){
        const n=i*13+k,X=x+(k-6)*24.5,Y=441-i*22
        const scanned=n<Math.round(show*143)
        const visible=progress>((k*11+i)/143)
        if(!visible)continue
        const negative=entry.flags[i][k]==='1'
        if(scanned&&negative){
          line(X-6,Y-6,X+6,Y+6,pink,3.3);line(X+6,Y-6,X-6,Y+6,pink,3.3)
        }else dot(X,Y,6.8,scanned?teal:'#615460',dark,0)
      }
      line(x-172,208,x-172,459,grey,1.4)
      arrow(x-171,459,x+169,459,grey,1.7)
      arrow(x-172,459,x-172,200,grey,1.7)
      txt('k',x-170,178,20,grey)
      txt('Δt',x+169,480,20,grey)
      const summary=show>=.98?entry.count+' / 143     '+fixed(entry.count/143*100,2)+'%':gridView?'143':L('檢查中','Checking')
      txt(summary,x,498,25,show>=.98&&entry.count?pink:grey)
      if(q===6&&!final){
        const col=Math.round(12*e)
        box(x+(col-6)*24.5-11,209,22,244,gold+'51')
      }
    }
    const note=gridView? q===4?L('速率 × 目標步長','Rate × target step'):'143 × 3 = 429':
      final&&q===1?L('隱式最大質量偏差','Peak implicit mass drift')+'   '+sci(study.maps[2].drift):
      L('叉號代表負值','Cross = negative')+'     ·     '+L('每法 143 組','143 per method')
    txt(note,641,566,25,white)
  }
  function benchmark(){
    if(q<=2){transfer(.49*go(0,3),q);return}
    if(q===3){matrix();return}
    atlas()
  }
  function axes(){
    const X=a=>126+354*a,Y=b=>491-295*b
    for(let i=0;i<=4;i++){
      const z=i/4
      line(X(0),Y(z),X(1.55),Y(z),grid,1.6)
      txt(fixed(z),X(0)-14,Y(z),22,grey,'right')
    }
    for(let i=0;i<4;i++){
      line(X(i/2),Y(0),X(i/2),Y(1),grid,1.6,[4,6])
      txt(i/2,X(i/2),Y(0)+28,22,grey)
    }
    path(arr(101,i=>[X(i*.015),Y(Math.exp(-i*.015))]),white,3,[8,5])
    txt(L('左杯存量','Amount in A')+'    ·    t',393,570,25,grey)
    return {X,Y}
  }
  function accuracy(){
    if(q>=8){adaptive();return}
    const h=1.5,A=solve(h),both=doubled(h)
    const {X,Y}=axes()
    const p=go(0,2.83),f=go(4,4.98)
    const exact=A[0].a,one=both.full
    const z=p*h
    const approx=1-z*one
    line(X(0),Y(1),X(z),Y(approx),teal,4)
    mark(X(z),Y(approx),teal)
    if(q>=3){
      mark(X(h),Y(exact),white)
      const u=go(3,3.75)
      line(X(h)+16,Y(exact),X(h)+16,Y(mix(exact,one,u)),pink,3,[6,4])
    }
    if(q>=4){
      const x=h*f,y=f<=.5?mix(1,both.middle,2*f):mix(both.middle,both.half,2*f-1)
      const points=[[X(0),Y(1)]]
      if(f>=.5){points.push([X(.75),Y(both.middle)]);dot(X(.75),Y(both.middle),7,gold)}
      path([...points,[X(x),Y(y)]],gold,4)
      mark(X(x),Y(y),gold)
      if(q>=5)line(X(h)+29,Y(one),X(h)+29,Y(both.half),gold,4,[4,5],-23*v)
    }
    txt(L('精確曲線','Exact')+'    exp(−t)',394,120,26,white)
    chip(970,121,473,L('隱式更新','Implicit update'),teal,plum,26)
    if(q<=1){
      txt('A = 1 − h A',963,239,39,white)
      fade(go(1,1.38),()=>txt('(1 + h) A = 1',963,341,37,teal))
      fade(go(1.32,1.84),()=>txt('A = 1 / (1 + h)',963,450,36,gold))
      return
    }
    const entries=[[L('一步','Full step'),one,teal],[L('精確','Exact'),exact,white],[L('兩個半步','Two halves'),both.half,gold]]
    for(let i=0;i<3;i++){
      if(q<i+2)continue
      const [name,n,c]=entries[i],y=226+i*91
      txt(name,757,y,25,c,'left',284);txt(fixed(n,4),1191,y,27,c,'right')
    }
    if(q===3)chip(974,535,448,'| Δ | = '+fixed(one-exact,4),pink,plum,28)
    else if(q>=5){
      const title=q===7?L('保留兩個半步','Keep two halves'):L('步差','Gap')+'   '+fixed(both.difference,4)
      chip(968,530,469,title,gold,plum,26)
      if(q===6)line(762,566,762+389*e,566,pink,3)
    }
  }
  function adaptive(){
    const A=study.adaptive,n=q===8?Math.min(5,Math.floor(s.u*6)):5
    const X=a=>147+3.02*(a-60),Y=b=>488-8690*b
    const current=A[n]
    chip(640,119,764,L('研究網絡','Study network')+'    k = 120    ·    T = 2',white,plum,25)
    for(let i=0;i<4;i++){
      const y=Y(i*.01)
      line(145,y,702,y,grid,1.5);txt(fixed(i*.01),130,y,22,grey,'right')
    }
    for(let x of [60,90,129,174,237]){
      line(X(x),192,X(x),488,grid,1.5,[5,6]);txt(x,X(x),517,22,grey)
    }
    const pts=A.map(a=>[X(a.solves),Y(a.error)])
    path(pts,grid,3);path(pts.slice(0,n+1),teal,4)
    pts.forEach(([x,y],j)=>dot(x,y,7,j<=n?teal:grid))
    mark(...pts[n],gold)
    txt(L('求解次數','Linear solves'),413,568,25,grey)
    const list=[[L('容差','Tolerance'),sci(current.tol,0)],[L('接受步數','Accepted'),current.steps],
      [L('求解次數','Solves'),current.solves],[L('終點相對誤差','End error'),fixed(current.error,5)]]
    for(const [i,[label,val]] of list.entries()){
      const y=205+75*i
      txt(label,760,y,24,grey,'left',282);txt(val,1191,y,26,i===3?gold:white,'right')
    }
    const note=q===9?'(75 + 4) × 3 = 237':L('非負，總量穩定','Nonnegative, mass stable')
    chip(974,544,477,note,teal,plum,26)
    if(q===9)line(761,580,761+425*e,580,gold,3)
  }
  function clipping(){
    if(q===0){balance(1+e*.5,1);return}
    const p=go(2,2.92),r=go(4,4.84),a=-.5*(1-p),b=1.5-.5*r
    const delta=a+b-1
    const group=q<2?1:q<4?4:5
    const active=q===2&&p<1?L('截斷過程','Clipping'):q===4&&r<1?L('縮放過程','Rescaling'):names[group]
    chip(640,123,788,active+'      A + B = '+fixed(a+b),Math.abs(delta)<1e-9?white:gold,wine,28)
    const Y=424,scl=133
    for(const [x,z,l,c] of [[247,a,'A',teal],[617,b,'B',gold]]){
      cup(x,Y,191,212,scl,z,c,l,null,v*2)
      txt(fixed(z,2),x,548,31,z<0?pink:c)
      if(q>=5){
        const value=l==='A'?Math.exp(-1.5):1-Math.exp(-1.5)
        const y=Y-scl*value
        line(x-121,y,x+121,y,white,3,[6,7],-v*24)
      }
    }
    line(81,Y,777,Y,white,2,[7,6]);txt('0',64,Y,23,grey)
    txt(L('總量變化','Mass change'),997,213,26,grey)
    txt((delta>1e-9?'+':'')+fixed(delta),997,289,44,delta>0?pink:teal)
    box(845,338,304,23,grid);box(845,338,304*delta/.5,23,pink)
    if(q<5){
      txt(q===4?'(0, 1.5) / 1.5':'A ← max(A, 0)',1000,458,29,white)
      if(q===3)line(859,496,859+275*e,496,gold,3)
    }else{
      txt(L('白線為精確解','White = exact'),999,452,24,white)
      txt('(0.223, 0.777)',999,520,28,grey)
    }
  }
  function networkChart(curve,end,t,corner=false){
    const X=f=>120+593*f,Y=y=>482-276*y
    for(let a of [0,.25,.5,.75,1]){
      line(120,Y(a),713,Y(a),grid,1.5);txt(fixed(a),104,Y(a),22,grey,'right')
    }
    const divisions=corner?5:4
    for(let i=0;i<=divisions;i++){
      const f=i/divisions
      line(X(f),206,X(f),482,grid,1.6,[5,5]);txt(fixed(end*f,corner?1:2),X(f),515,22,grey)
    }
    const values=samples(curve,t)
    for(let j=0;j<3;j++){
      const pts=arr(121,i=>[X(t*i/120),Y(samples(curve,t*i/120)[j])])
      path(pts,tints[j],4,j===2?[4,6]:j===1?[12,6]:[])
    }
    line(X(t),193,X(t),483,white,2,[6,6])
    for(let i=0;i<3;i++)dot(X(t),Y(values[i]),7,tints[i])
    txt('t = '+fixed(t*end,4),429,569,27,white)
    chip(423,123,620,(corner?'k = 2':'k = 120')+'    ·    '+L('精確參考','Exact reference'),white,plum,24)
    return {X,Y,values}
  }
  function stiffness(){
    if(q<=1){transfer(go(0,2),1);return}
    if(q===2||q===6){
      const fast=q===6,curve=fast?study.fast:study.slow,end=fast?.08:2
      const {values}=networkChart(curve,end,e)
      txt(fast?L('最初一段','Early transient'):L('較長時間','Longer horizon'),978,129,27,white)
      for(let i=0;i<3;i++){
        const x=825+i*153
        cup(x,431,105,193,184,values[i],tints[i],'ABC'[i],null,e*8)
        txt(fixed(values[i],3),x,483,24,tints[i])
      }
      txt('Σ = 1.000',975,560,28,white)
      return
    }
    if(q===5){balance(1.5+1.5*e,2);return}
    const k=q===3?Math.round(mix(2,120,e)):120
    const h=rateLimit(k)
    chip(640,126,832,L('歐拉非負條件','Euler nonnegativity')+'     h k ≤ 1',white,wine,26)
    txt('k = '+k,353,237,37,gold)
    txt('h ≤ 1 / '+k,919,237,37,teal)
    const X=t=>112+t*1058
    line(X(0),388,X(1),388,grey,3)
    for(let j=0;j<=k;j++){
      const y=j===0||j===k?45:23
      line(X(j/k),388-y,X(j/k),388+y,j===0||j===k?gold:teal,2)
    }
    if(q===4){box(X(0),336,1058*e,103,teal+'29');line(X(e),327,X(e),445,white,3)}
    txt('0',X(0),475,26,grey);txt('1',X(1),475,26,grey)
    txt(L('等長小步','Equal substeps')+'    '+(q===4?Math.round(k*e)+' / ':'')+k,640,555,27,white)
  }
  function verify(){
    if(q===6){cancellation();return}
    if(q<=4){
      const f=q===0?e:q<=2?1:go(3,3.88)
      const {X,Y}=networkChart(study.ref,2,f,true)
      const full=study.coarse[0],idx=q===3?Math.min(5,Math.floor(e*6)):5
      if(q>=1){
        for(let i=0;i<=idx;i++){
          const x=X(i/5)
          for(let j=0;j<3;j++)dot(x,Y(full[i][j]),8,dark,tints[j],3)
        }
      }
      if(q===0){
        txt(L('矩陣指數','Matrix exponential'),992,233,26,grey)
        txt('y(t) = exp(t Q) y(0)',986,324,31,white)
        txt('y(0) = (1, 0, 0)',986,410,27,teal)
        return
      }
      chip(982,125,429,L('空心點','Rings')+'    Euler',white,plum,25)
      if(q<=2){
        const lines=q===1?['t = 0, 0.4, …, 2','Euler    ·    RK4',L('隱式','Implicit')]:
          ['Δt = 0.45','N = ceil(2 / Δt) = 5','h = 2 / 5 = 0.4']
        lines.forEach((t,i)=>fade(go(q+i*.16,q+.66+i*.16),()=>txt(t,987,222+i*103,28,i===2?gold:white)))
        txt(L('共同網格','Shared grid'),988,550,25,grey)
      }else if(q===3){
        const m=Math.min(...full.slice(0,idx+1).flat())
        txt(L('最小值','Minimum'),988,223,26,grey)
        txt(fixed(m,3),988,289,32,white)
        txt(L('質量偏差','Mass drift'),988,384,25,grey)
        // This display uses rounded coordinates. Report the archived full-run
        // measurement separately rather than computing it from rounded values.
        txt(L('全程','Full run')+'    '+sci(study.cornerDrift),988,466,24,teal)
      }else{
        const ref=study.ref.at(-1),a=full.at(-1)
        const err=Math.hypot(...a.map((x,j)=>x-ref[j]))/Math.hypot(...ref)
        for(let i=0;i<3;i++){
          const x=831+146*i,diff=a[i]-ref[i]
          txt('ABC'[i],x,212,27,tints[i])
          line(x-48,332,x+48,332,grid,2)
          const h=diff*710*e
          box(x-22,h>0?332-h:332,44,Math.abs(h),tints[i])
          txt((diff>0?'+':'')+fixed(diff,3),x,457,22,tints[i])
        }
        txt(L('相對誤差','Relative error')+'    '+fixed(err,4),975,550,25,white)
      }
      return
    }
    chip(640,122,872,L('最大質量偏差','Maximum mass drift')+'    ·    143 × 3',white,plum,27)
    for(let j=0;j<3;j++){
      const m=study.maps[j],y=220+j*108,c=colors[j+1]
      txt(names[j+1],72,y,25,c,'left',235)
      const z=Math.log10(m.drift)
      line(336,y,940,y,grid,5)
      const X=a=>336+604*(a+16)/96
      const x=mix(336,X(z),go(5+j*.12,5.7+j*.12))
      line(336,y,x,y,c,4)
      mark(x,y,c,8)
      txt(sci(m.drift),1094,y,26,c)
    }
    for(const a of [-16,0,20,40,60,80])txt(a,336+604*(a+16)/96,492,22,grey)
    txt(q===5?'log10 | ΔΣ |':L('所有計算值均有限','All computed entries finite'),640,566,26,gold)
  }
  function cancellation(){
    const A=1e16,total=(A+1)-A
    chip(640,125,787,L('有限精度示例','Finite precision example'),white,plum,27)
    txt('(1E16 + 1) − 1E16',641,218,42,white)
    const labels=[L('精確算術','Exact arithmetic'),L('雙精度','Binary64')]
    for(let i=0;i<2;i++){
      const y=323+i*117
      txt(labels[i],82,y,25,grey,'left',355)
      fade(go(6,6.43),()=>txt(i?'10 000 000 000 000 000':'10 000 000 000 000 001',700,y,29,i?pink:teal))
      fade(go(6.4,6.83),()=>{
        arrow(916,y,1045,y,grey,4)
        txt(i?total:1,1109,y,42,i?pink:teal)
      })
    }
    txt(L('原表所有計算值均有限','All benchmark entries were finite'),641,556,24,gold)
  }
  function boundary(){
    if(q<=1){atlas(true);return}
    if(q===2){
      const n=1+Math.min(7,Math.floor(s.u*8)),h=1.5/n
      const {X,Y}=axes()
      const pts=arr(n+1,i=>[X(h*i),Y((1+h)**-i)])
      path(pts,teal,4);pts.forEach(([x,y])=>dot(x,y,7,teal))
      txt(L('兩杯示例','Two-cup example'),409,121,26,white)
      chip(970,124,441,L('隱式法','Implicit'),teal,plum,26)
      const labels=['N = '+n,'h = '+fixed(h,4),'A = '+fixed((1+h)**-n,4)]
      for(let i=0;i<3;i++)txt(labels[i],966,227+i*94,31,teal)
      txt('exp(−1.5) = 0.2231',969,525,27,white)
      return
    }
    if(q===3){
      const t=e,x=418-172*t,z=838+172*t
      chip(640,125,819,L('示例以外','Outside the benchmark'),white,wine,26)
      dot(x,316,79,'#213733',teal,4);dot(z,316,79,'#3E3025',gold,4)
      txt('A',x,316,41,teal);txt('B',z,316,41,gold)
      arrow(x+100,316,z-101,316,grey,4)
      txt('F(A, B)',638,245,32,white)
      txt(L('非線性轉移需要另行分析','Nonlinear transfers need separate analysis'),640,523,26,grey)
      return
    }
    chip(639,125,703,L('負值從哪裡來？','Where did the sign change?'),white,wine,26)
    txt('A < 0',640,227,43,pink)
    for(let i=0;i<2;i++){
      const x=i?949:330
      fade(go(4+i*.25,4.6+i*.25),()=>{
        arrow(640,280,x,371,grey,4)
        txt(i?L('時間步進','Time step'):L('連續方程','Equation'),x,425,28,i?teal:gold)
        txt(i?'y → y + h Q y':'dy / dt = Q y',x,510,31,white)
      })
    }
  }
  function closing(){
    if(q<=2){
      const h=q===0?.35+.85*e:q===1?1.2+.3*e:1.5
      balance(h,q<2||s.u<.28?1:4)
      if(q===2){
        const row=191+(s.u<.28?1:4)*60
        line(1031,row+20,1031+73*go(2.28,2.87),row+20,gold,2.8)
        line(1140,row+20,1140+73*go(2.28,2.87),row+20,gold,2.8)
      }
      return
    }
    if(q===3){
      const {X,Y}=axes(),h=1.5*e,z=solve(h)[3],a=Math.exp(-h)
      path(arr(81,i=>[X(h*i/80),Y(1/(1+h*i/80))]),teal,4)
      line(X(h),Y(z.a),X(h),Y(a),gold,3)
      mark(X(h),Y(z.a),teal);dot(X(h),Y(a),6,white)
      txt(L('一步的終值','One-step endpoint'),410,124,26,white)
      chip(982,126,451,L('隱式法','Implicit')+'   h = '+fixed(h),teal,plum,26)
      const rows=[[L('精確','Exact'),a,white],[L('隱式','Implicit'),z.a,teal],[L('差距','Gap'),z.error,gold]]
      rows.forEach(([label,value,c],i)=>{
        txt(label,782,254+i*110,26,c,'left',245)
        txt(fixed(value,4),1179,254+i*110,28,c,'right')
      })
      return
    }
    const y=q===5?go(5,5.9):0
    const label=[L('非負','Nonnegative'),L('守恆','Conserved'),L('最大絕對誤差','Max error')]
    chip(640,120,721,L('兩杯，一步','Two cups, one step')+'     h = 1.50',white,plum,26)
    const rows=solve(1.5)
    for(let i=0;i<3;i++){
      const col=511+245*i
      fade(i===0?1:i===1?go(4.35,4.79):go(5,5.37),()=>txt(label[i],col,196,24,grey,'center',223))
    }
    for(const [i,j] of [1,4,5,2,3].entries()){
      const row=262+i*67,r=rows[j]
      txt(names[j],94,row,24,colors[j],'left',290)
      line(392,row+31,1148,row+31,grid,1)
      for(let k=0;k<2;k++){
        const col=511+245*k,ok=k===0?r.min>=0:Math.abs(r.total-1)<1e-8
        fade(go(4+.34*k+i*.037,4.42+.34*k+i*.037),()=>{
          if(ok)path([[col-13,row],[col-3,row+10],[col+14,row-11]],teal,5)
          else{line(col-10,row-10,col+10,row+10,pink,4);line(col+10,row-10,col-10,row+10,pink,4)}
        })
      }
      fade(y,()=>{
        box(911,row-12,160*r.error*y,23,colors[j]+'67')
        txt(fixed(r.error,4),1142,row,25,white,'right')
      })
    }
  }
  if(s.params)balance(s.params.h,s.params.method)
  else [intro,benchmark,accuracy,clipping,stiffness,verify,boundary,closing][s.chapter]()
}
