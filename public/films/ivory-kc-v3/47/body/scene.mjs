// Five memory stations. Each arch and marked end is driven by the same
// event history in the story, the live replay and the answer.
import {example,inspect,defaults,decay,fidelity,ceiling,limits,triples,gates,lives,clamp,cells,scope,weak,times,waits,bound} from './data.mjs'
export const nativePalette=true
const ink='#231F23',wine='#7A1E3A',blue='#086C70',gold='#875607',gray='#5E5256',rule='#D7C8B8',paper='#FBF6E9',rose='#A12B4B'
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
    if(visibility<.47)return
    c.globalAlpha=smooth(visibility,.47,.96)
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

const {exp,sqrt,log10}=Math
const comma=n=>n.toString().replace(/\B(?=(\d{3})+(?!\d))/g,',')
const num=(n,d=3)=>Number.isFinite(n)?n.toFixed(d):'∞'
const fill=(g,pts,col,y,a=.1)=>{if(pts.length>1)g.alpha(a,()=>g.curve([[pts[0][0],y],...pts,[pts.at(-1)[0],y]],col,0,[],true))}
const joins=(g,a,b,col=gray)=>g.segment(a,b,col,1.7,[6,5])
const highlight=(g,p,col=gold)=>{pin(g,p,col,8.4);g.ring(p,14,col,1.8)}
const colored=(g,pts,c=wine,width=3.8)=>{if(pts.length<1)return;g.curve(pts,c,width);pin(g,pts.at(-1),c)}
const card=(g,z,e,x,y,c=ink,r=408,h=24)=>g.words(z,e,x,y,h,c,r)
const label=(g,text,x,y,c=ink,w=349,h=31)=>g.txt(text,x,y,h,c,w,'center',true)
const X=i=>156+242*i,Y=328
const h=n=>94+27*(n-1)
const point=(a,b,u)=>[mix(X(a),X(b),u),Y-h(b-a)*4*u*(1-u)]
export const landing=point(0,1,.5)
const fresh=(left=0,right=1,age=0,life=20)=>({left,right,age,visibility:decay(.98,life,age)})
function stations(g,mark=-1,number=true){
 g.segment([X(0),Y],[X(4),Y],rule,3)
 for(let j=0;j<5;j++){
   const p=[X(j),Y]
   const col=j===mark?gold:wine
   g.ring(p,17,paper);g.ring(p,17,col,2.4)
   if(j!==0&&j!==4){
     for(const s of [-1,1])g.ring([X(j)+6*s,Y],4.8,col)
   }else g.ring(p,6,col)
   if(number)g.txt(j,X(j),Y+49,24,gray,74)
 }
}
function arch(g,z,{color=blue,span=1,glint=-1,thin=false,fade=0,move=null,through=null,loss=true}={}){
 const {left:a,right:b,visibility:w}=z
 if(span<.001)return
 const on=u=>{
   const p=point(a,b,u)
   return move?pair(p,move(u),fade):p
 }
 const curve=line(0,span,74,on)
 g.curve(curve,rule,thin?4.5:10)
 const amp=through??w
 const l=min(span,amp)
 if(l>0){
   g.curve(line(0,l,64,on),color,thin?3.3:7)
   g.curve(line(0,l,56,u=>{const [x,y]=on(u);return [x,y-5*sin(PI*u)]}),color+'55',1.8)
 }
 if(loss&&span-amp>.01)g.curve(line(amp,span,19,on),wine,2.1,[2,5])
 if(glint>=0)pin(g,on(min(l,glint)),gold,7.7)
 if(span<1)pin(g,on(span),color)
 return on
}
function burn(g,p,k,c=wine){
 if(k<=0||k>=1)return
 g.alpha(sin(PI*k),()=>{
   g.ring(p,16+29*k,c,2.8)
   for(let i=0;i<8;i++)g.segment(circle(...p,19+12*k,PI*i/4),circle(...p,27+26*k,PI*i/4),c,2)
 })
}
const beam=(g,p,q,k,col)=>g.alpha(sin(PI*k),()=>{g.segment(p,q,col,2.3,[6,6]);pin(g,pair(p,q,k),gold)})
const cross=(g,p,n=9)=>g.cross(p,n,wine)
const cap=(r)=>r===0?'∞':r===3?'2, 4, 8':r===1?'2':'8'
export const saved=[example(0,0),example(0,1),example(1),example(2)]
const mark=(g,p,n,col=wine)=>g.txt(n,...p,28,col,235)
const lex=(g,z,e,x,y,w=255,s=26,c=ink)=>card(g,z,e,x,y,c,w,s)
function gauge(g,n,y=512,amp=1,name='F'){
 g.alpha(amp,()=>{
   const L=186,W=742
   const x=v=>L+W*clamp((v-.25)/.75)
   const col=n>=.8?blue:wine
   g.segment([L,y],[x(1),y],rule,7)
   g.segment([L,y],[x(n),y],col,9)
   g.segment([x(.8),y-21],[x(.8),y+22],gold,3.5)
   g.txt('0.80',x(.8),y+49,25,gold,150)
   pin(g,[x(n),y],col,7.5)
   g.txt(name+' = '+num(n),1073,y,30,col,299)
 })
}
// Interpolate the absorbed inputs into their output on the same x-axis.
// Only a completed operation commits changes to the next discrete state.
function operation(g,op,k){
 const {a,b,ok,out}=op,j=a.right
 const p=[X(j),Y]
 const f=smooth(k,.11,.94)
 if(!ok){
   g.alpha(1-f,()=>{
     arch(g,a,{color:wine,glint:f})
     arch(g,b,{color:wine,glint:1-f})
   })
   g.alpha(f,()=>{cross(g,[X(j),Y-56],14);burn(g,[X(j),Y-56],smooth(k,.13,1))})
   return
 }
 for(const q of [a,b]){
   const move=u=>point(out.left,out.right,(mix(q.left,q.right,u)-out.left)/(out.right-out.left))
   g.alpha(1-smooth(f,.51,1),()=>arch(g,q,{fade:f,move,glint:q===a?k:1-k}))
 }
 g.alpha(smooth(f,.32,.94),()=>arch(g,out,{glint:.5+.38*f}))
 burn(g,[X(j),Y-h(out.right-out.left)*f],k,gold)
}
function event(g,s,phase=1,tag=true){
 const add=smooth(phase,.15,.43),swap=smooth(phase,.44,.8),drop=smooth(phase,.8,.99),age=smooth(phase,0,.17)
 const match=(x,y)=>x.left===y.left&&x.right===y.right
 for(const q of s.built){
   const old=s.before.find(z=>match(q,z))
   const op=s.operations.find(o=>o.a===q||o.b===q)
   const gone=s.removed.some(z=>match(z,q))
   if(op&&phase>=.44)continue
   const amp=(old?1:add)*(gone?1-drop:1)
   g.alpha(amp,()=>{
     arch(g,q,{span:old?1:add,through:old?mix(old.visibility,q.visibility,age):q.visibility,glint:old?.92*age:add})
   })
   if(gone){
     const p=point(q.left,q.right,.5)
     burn(g,p,drop);g.alpha(drop,()=>cross(g,p,12))
   }
 }
 if(phase>=.44)for(const o of s.operations)operation(g,o,swap)
 stations(g)
 const late=s.operations.length||s.removed.length
 if(tag)g.alpha(smooth(phase,late ? .76 : .17,late ? .94 : .41),()=>{
   for(const a of s.links){
     const p=point(a.left,a.right,.5)
     const x=p[0],y=p[1]
     g.txt('w = '+num(a.visibility),x,y-40,26,blue,211)
     if(a.right-a.left<4)g.txt((g.lang==='zh'?'年齡 ':'age ')+a.age,x,433,24,gray,198)
   }
 })
}
function intro(g,t){
 const a=smooth(t,.05,.88),gift=win(t,.85,4.02,.5),wait=smooth(t,2.12,3.87)
 const b=smooth(t,3.77,4.3),fail=smooth(t,4.31,4.83)
 const move=1-smooth(t,4.68,5.26)
 const link=fresh(0,1,3*wait,8)
 g.alpha(move,()=>{
   g.alpha(gift,()=>{
     for(let j=1;j<=3;j++){
       const wave=smooth(t,.98+j*.15,1.58+j*.14)
       const p=point(j,j+1,.5)
       g.curve(line(0,wave,56,v=>point(j,j+1,v)),rule,3.1,[9,6])
       const attempt=clamp((t-1.79)*1.68-j*.12)
       if(t<3.07){
         const v=(max(0,(t-1.79)*1.68-j*.12))%1
         burn(g,p,v,blue)
         g.alpha(sin(PI*v),()=>g.txt('?',p[0],p[1]-60,29,wine,80))
       }
     }
   })
   g.alpha(1-fail,()=>{
     arch(g,link,{glint:.5+.44*a})
     arch(g,fresh(1,2),{span:b})
   })
   g.alpha(fail,()=>{cross(g,[X(1),Y-45],14);burn(g,[X(1),Y-45],fail)})
   const p=point(0,1,.5+.44*a)
   g.alpha(1-smooth(t,.63,1.28),()=>{highlight(g,p);lex(g,'先丟掉？','Discard it?',p[0]+91,114,340,29,wine)})
   g.alpha(win(t,1.13,2.28,.38),()=>{g.brace([156,477],[1124,477],gold);lex(g,'四段空隙','Four gaps',640,539,431,25,gold)})
   g.alpha(win(t,2.89,4.07,.3),()=>{
     label(g,'w = '+num(link.visibility),277,144,blue,327)
     g.brace([156,450],[156+242*link.visibility,450],blue)
     lex(g,'儲存中的品質','Stored quality',302,525,385,25,blue)
   })
   g.alpha(win(t,4.04,4.91,.2),()=>lex(g,'交換失敗','Failed swap',477,99,489,28,wine))
 })
 stations(g,wait>0?1:-1)
}
function replay(g,t){
 const {alpha}=g
 const back=smooth(t,8.69,9.35),newRule=t>=9.36
 const n=newRule?ramp(t,9.36,3,9.91,4,10,4,10.84,7,11.41,7,12,7):
   ramp(t,4.83,.001,5.83,1,6.68,4,7,4,7.83,5,8.56,6,8.74,6,9.36,3)
 const k=clamp(ceil(n)-1,0,6),step=saved[newRule?1:0][k]
 const phase=n-k
 event(g,step,phase)
 const r=newRule?1:0
 g.txt((g.lang==='zh'?'時槽 ':'Slot ')+step.slot,218,73,31,ink,286)
 g.txt('c = '+cap(r),1061,73,31,wine,285)
 alpha(win(t,5.03,6.37,.33),()=>lex(g,'示意軌跡','Illustrative trace',638,75,410,25,gray))
 alpha(win(t,7.18,7.98,.26),()=>lex(g,'同時交換','Parallel swaps',638,75,387,25,blue))
 alpha(sin(PI*back),()=>{g.arrow([882,526],[369,526],gold,3,14);pin(g,[882-513*back,526],gold)})
 alpha(win(t,9.3,10.18,.26),()=>lex(g,'年齡超過 2','Age exceeds 2',642,77,366,25,wine))
 if(step.score!=null)gauge(g,step.score,508,smooth(phase,.53,.94))
 const v=win(t,10.97,11.96,.33)
 alpha(v,()=>{
   g.txt('6   →   7',239,430,26,ink,275)
   g.txt('0.747   →   0.828',935,430,27,blue,378)
   const u=smooth(t,10.92,11.95)
   pin(g,[186+742*mix((saved[0][5].score-.25)/.75,(saved[1][6].score-.25)/.75,u),508],gold)
 })
}

function quality(g,t){
 const u=smooth(t,11.91,12.79),grow=smooth(t,12.89,13.32),age=3*smooth(t,13.22,14.09)
 const q=smooth(t,13.96,14.69),m=smooth(t,15.27,16.42)
 const lift=smooth(t,14.54,15.05),f=win(t,14.97,16.94,.28)
 const x=fresh(0,1,age)
 const a=fresh(1,2)
 const b=fresh(0,2)
 b.visibility=x.visibility*.99*a.visibility
 const {alpha,txt,brace}=g
 const first=saved[1].at(-1).links[0]
 const on=v=>{const p=point(0,1,v);return [p[0],p[1]]}
 alpha(1-smooth(u,.52,1),()=>arch(g,first,{move:on,fade:u}))
 alpha(smooth(u,.45,1),()=>{
   const hours=age
   const w=x.visibility
   if(t<15.28){
     arch(g,x,{glint:mix(.46,.79,grow)})
     alpha(lift,()=>arch(g,a,{span:lift}))
   }else operation(g,{a:x,b:a,out:b,ok:true},m)
   alpha(1-smooth(t,14.78,15.22),()=>{
     g.txt('w = '+num(w),277,153,31,blue,343)
     const x0=190,d=881
     g.segment([x0,476],[x0+d,476],rule,10)
     g.segment([x0,476],[x0+d*w,476],blue,10)
     pin(g,[x0+d*w,476],gold)
     g.txt('0',x0,526,25,ink,70);g.txt('1',x0+d,526,25,ink,71)
     alpha(win(t,12,13.12,.31),()=>lex(g,'可見度','Visibility',665,536,370,27,blue))
     alpha(win(t,12.86,14.25,.29),()=>{
       label(g,'w = 0.98 × exp(−a / T)',835,106,ink,596,33)
       g.txt('a = '+num(hours,1)+'     T = 20',667,544,28,gray,502)
     })
     alpha(q,()=>{
       for(const [j,v] of [20,50].entries()){
         brace([X(j)+11,421],[X(j+1)-11,421],j?gray:gold,2.5)
         txt('T = '+v,X(j+.5),449,23,j?gray:gold,173)
       }
       label(g,'min(20, 50) = 20',824,94,gold,500,34)
     })
   })
   alpha(f,()=>{
     label(g,'w = 0.99 × '+num(x.visibility)+' × 0.98',684,74,ink,878,34)
     const y=487
     g.segment([204,y],[1076,y],rule,9)
     const l=mix(x.visibility,b.visibility,m)
     g.segment([204,y],[204+872*l,y],blue,9);pin(g,[204+872*l,y],gold)
     txt('w ≈ '+num(l),897,550,28,blue,335)
     txt('a = '+(m>.925?'0':'3'),302,550,28,wine,290)
   })
   alpha(win(t,16.15,17.17,.27),()=>lex(g,'損耗仍在','Loss carried forward',846,197,437,25,wine))
   alpha(smooth(t,16.94,17.28),()=>{
     label(g,'F = ¼ + ¾ w',739,83,ink,528,39)
     const v=smooth(t,16.95,17.93)
     const y=493
     g.segment([137,y],[1099,y],rule,8)
     g.segment([137,y],[137+962/4,y],gold,9)
     const x=137+962*fidelity(b.visibility*v)
     g.segment([137+962/4,y],[x,y],blue,9)
     pin(g,[x,y],gold);g.brace([137,y+34],[137+962/4,y+34],gold)
     txt('¼',254,562,29,gold,122)
     g.segment([137+962*.8,464],[137+962*.8,523],wine,3)
     txt('0.80',907,563,27,wine,124)
     txt('F = '+num(fidelity(b.visibility*v)),989,173,31,blue,354)
   })
 })
 stations(g)
}
function choices(g,t){
 const {alpha,curve,txt}=g
 const age=smooth(t,17.85,18.42),on=smooth(t,18.39,19.2)
 const k=smooth(t,19.94,20.84)
 const a=[fresh(0,1,age),fresh(1,2),fresh(2,3),fresh(3,4)]
 for(const i of [0,2]){
   const pair=a.slice(i,i+2)
   if(t<19.92){
     for(const [j,q] of pair.entries()){
       const v=i+j===0?1:smooth(on,.09*(i+j),.73+.09*(i+j))
       arch(g,q,{span:v,glint:v})
     }
   }else{
     const out=fresh(i,i+2);out.visibility=.99*pair[0].visibility*pair[1].visibility
     operation(g,{a:pair[0],b:pair[1],out,ok:true},k)
   }
 }
 stations(g)
 alpha(win(t,17.91,18.95,.28),()=>{
   lex(g,'舊連結老化','Age stored links',318,107,403,26,wine)
   lex(g,'生成新連結','Generate new links',931,107,420,26,blue)
   txt('a = 1',X(.5),463,26,gray,243)
 })
 const join=(j,n,c)=>{
   const x=X(j),v=clamp(n)
   const p=[x,Y+119]
   const path=line(0,v,58,u=>[mix(x-116,x+116,u),Y+109+46*sin(PI*u)])
   curve(path,c,3.6)
   pin(g,path.at(-1),c)
 }
 alpha(win(t,18.91,20.53,.3),()=>{
   const q=smooth(t,19,19.94)
   for(const j of [1,3])join(j,q,blue)
   join(2,smooth(t,19.18,19.72),wine)
   alpha(smooth(t,19.57,20.05),()=>cross(g,[X(2),Y+156],14))
   lex(g,'同一段不能用兩次','An input can only be used once',640,96,622,28,wine)
 })
 alpha(win(t,20.39,21.17,.21),()=>lex(g,'中央交換要等下一槽','The middle swap must wait',640,90,609,26,gold))
 alpha(smooth(t,20.99,21.24),()=>{
   lex(g,'交換後才檢查年齡','Check age after swapping',650,82,653,26,blue)
   const z=smooth(t,20.98,21.95)
   const x=X(0)+968*z
   g.segment([x,244],[x,363],gold,2,[5,6])
   for(const j of [1,3])alpha(smooth(z,j/4-.1,j/4+.07),()=>txt('a = 0',X(j),458,29,gold,240))
   alpha(smooth(z,.82,1),()=>lex(g,'未完成','Not yet delivered',640,540,440,24,gray))
 })
}
const ordering=(i,u=1)=>[191+128*(i%8),145+57*floor(i/8)]
function cutoff(g,t){
 const {alpha,brace,segment,txt,ring,curve}=g
 const row=smooth(t,23.79,24.49),open=smooth(t,24.91,25.64)
 const x=f=>458+126*f
 alpha(1-open,()=>{
   const tick=smooth(t,21.94,22.48)
   const r=smooth(t,22.56,23.01)
   const d=smooth(t,23,23.91)
   for(let j=0;j<3;j++){
     const y=185+130*j
     const left=j===0?0:j===1?2:0
     const span=j+1
     const idx=mix(mix(5,2,r),[0,1,2][j],row)
     const a=mix(X(left),122,tick),b=mix(X(left+2),122+79*span,tick)
     const base=mix(328,y+18,tick)
     const path=line(0,1,79,u=>[mix(a,b,u),base-mix(121,52,tick)*4*u*(1-u)])
     alpha(j===2?tick:1,()=>{
       curve(path,blue,4.6)
       for(const k of [0,1])ring([mix(a,b,k),base],9,wine,3)
     })
     alpha(tick,()=>{
       segment([x(0),y],[x(5),y],rule,3)
       segment([x(0),y],[x(idx),y],blue,7)
       for(let i=0;i<6;i++)ring([x(i),y],6,gray,2)
       highlight(g,[x(idx),y],gold)
     })
   }
   alpha(tick,()=>{
     for(const [j,k] of limits.entries())txt(Number.isFinite(k)?k:'∞',x(j),104,25,gray,113)
     alpha(1-smooth(t,22.82,23.22),()=>lex(g,'保留或限八槽','Keep or cap at eight slots',640,554,652,25,blue))
     alpha(win(t,22.95,24.16,.25),()=>{
       for(let j=0;j<8;j++){
         const x=411+j*66
         const z=(floor(7*d)%8)===j
         ring([x,548],12,z?wine:rule)
         if(z)cross(g,[x,548],17)
       }
       txt('1 / 8',1004,548,31,wine,173)
     })
     alpha(smooth(t,23.99,24.3),()=>label(g,'c₁ ≤ c₂ ≤ c₃',641,551,wine,549,37))
   })
 })
 // Each possible triple turns into one point. The same left-to-right order
 // will return in the 56-by-scenario comparison.
 for(const [i,tr] of triples.entries()){
   const k=smooth(t,24.84+.29*i/55,25.51+.37*i/55)
   const q=ordering(i)
   const select=smooth(t,26.03,26.86)
   const delta=sin(PI*select)*38*sin(PI*i/56)
   q[1]-=delta
   const emph=i===0||tr[0]===20&&tr[1]===Infinity&&tr[2]===Infinity
   alpha(smooth(k,.04,.76),()=>{
     const p=tr.map((v,j)=>pair([x(limits.indexOf(v)),185+130*j],q,k))
     curve(p,gray+'61',1.7)
     for(const [j,a] of p.entries())ring(a,j===2?7.5:4.2,emph?wine:blue)
     if(emph)ring(q,14,gold,2.1)
   })
 }
 alpha(open,()=>{
   label(g,'6 × 7 × 8 / 6 = 56',638,64,wine,703,34)
   alpha(win(t,25.73,26.5,.25),()=>lex(g,'按一個情境選擇','Tune for one setting',642,552,553,25,blue))
   alpha(smooth(t,26.34,26.67),()=>lex(g,'每個情境都要過關','Require every setting to pass',640,552,652,25,wine))
 })
}
const valueAt=(n)=>waits[n%100]
function costs(g,t){
 const {alpha,txt,segment,ring,curve}=g
 const sort=smooth(t,26.66,27.86),rise=smooth(t,28.06,28.87),cap=smooth(t,28.86,29.79)
 const dots=smooth(t,29.73,30.59),scan=smooth(t,30.69,31.44)
 const X0=i=>123+i*10.2
 const y=v=>478-v*3.27
 const stats=times(waits)
 for(let j=0;j<100;j++){
   const i=(j*31)%100
   const x=mix(X0(i),X0(j),sort)
   const start=ordering(j%56)
   const a=smooth(t,26.72,27.31)
   const f=pair(start,[x,478],a)
   const w=waits[j],tail=j>=95
   const h=pair(start,[x,y(w)],a)
   const p=pair(f,[328+68*(j%10),140+38*floor(j/10)],dots)
   const b=pair(h,p,dots)
   const col=tail?wine:blue
   alpha(1-scan,()=>{
     if(dots<.99)segment(p,b,col,5.8)
     alpha(dots,()=>ring(p,7.4,col))
     if(tail&&dots>.2)cross(g,p,10)
   })
 }
 alpha(1-dots,()=>{
   alpha(1-smooth(t,28.75,29.23),()=>{
     const a=smooth(t,27.6,28.21)
     segment([116,y(stats.mean)],[116+1046*a,y(stats.mean)],gray,2.2,[5,5])
     alpha(a,()=>txt('15.22',230,y(stats.mean)-39,30,ink,210))
     alpha(rise,()=>{
       g.brace([X0(95),y(stats.tail)],[X0(99),y(stats.tail)],gold)
       joins(g,[X0(95),y(stats.tail)],[853,209],wine)
       txt('CVaR 95 = 76.6',688,205,30,wine,335)
     })
     lex(g,'一百次示意等候','100 illustrative waits',535,75,570,25,gray)
   })
   alpha(win(t,28.97,29.97,.26),()=>{
     const p=[1188,478],v=mix(442,113,cap)
     segment(p,[p[0],v],gold,7.6)
     pin(g,[1188,v],gold)
     g.brace([1112,107],[1213,107],gold)
     lex(g,'未完成仍計至上限','An unfinished wait counts to the cap',622,82,774,27,wine)
   })
 })
 alpha(win(t,29.86,31.04,.32),()=>{
   lex(g,'已交付','Delivered',164,316,216,24,ink)
   txt('95 / 100',637,548,34,wine,333)
   lex(g,'未達標','Below target',1116,468,226,23,wine)
 })
}
function reliability(g,t){
 const {alpha,curve,txt,ring,brace,segment}=g
 const k=roundInt(ramp(t,30.88,9500,31.88,9500,32.87,9550,33.8,9900))
 const f=bound(k,10000)
 const X=z=>180+921*(z-.93)/.07
 const y=316
 segment([180,y],[1101,y],rule,6)
 segment([X(.95),y],[1101,y],blue+'80',9)
 segment([X(.95),184],[X(.95),456],wine,3.3)
 txt('0.95',X(.95),503,28,wine,178)
 for(const a of [.93,.97,1])txt(num(a,2),X(a),370,23,gray,140)
 const p=X(k/1e4),q=X(f)
 g.arrow([p,y-19],[q,y-19],gold,3.4,10)
 pin(g,[p,y],blue,8);highlight(g,[q,y],gold)
 label(g,k+' / 10,000',412,82,blue,536,33)
 alpha(1-smooth(t,32.39,32.88),()=>lex(g,'例子','Example',651,161,309,23,gray))
 label(g,'L = '+num(f,4),903,82,gold,448,34)
 alpha(1-smooth(t,32.66,33.23),()=>lex(g,'單側 95% Wilson 下界','One-sided 95% Wilson lower bound',850,516,615,24,ink))
 alpha(smooth(t,32.94,33.42),()=>{
   const u=smooth(t,33.14,33.93)
   lex(g,'先比較最壞慢尾','Worst tail first',815,475,483,24,blue)
   alpha(u,()=>lex(g,'平手看每槽達標交付','Ties use qualifying pairs per slot',818,560,612,23,wine))
 })
}
const roundInt=x=>Math.round(x)

const board=(n)=>[323+321*floor(n/9)+72*(n%3),211+85*(floor(n/3)%3)]
function grid(g,t,high=false){
 const {alpha,txt,segment,ring,curve}=g
 const unfold=high?1:smooth(t,36.86,37.83)
 const focus=high?smooth(t,48.08,49.15):0
 const test=high?0:smooth(t,42.05,43.06)
 const ready=high?0:smooth(t,36.03,36.76)
 for(let i=0;i<27;i++){
   const k=floor(i/9)
   const [x,y]=board(i)
   const old=[527+104*(i%3),203+94*(floor(i/3)%3)]
   const p=pair(old,[x-96,y],unfold)
   const a=pair(p,[493+140*(i%3),190+100*(floor(i/3)%3)],focus)
   const z=high?1:k===0?ready:unfold
   const gate=high?step9(t,49,i-18):0
   alpha(z*(k!==2?1-focus:1),()=>{
     ring(a,20,rule,2.7)
     if(k===0&&test>.02)alpha(test,()=>cross(g,a,12))
     else {
       const c=k===0?wine:k===1?gold:blue
       ring(a,12+4*sin(PI*gate),c)
       if(gate>0)alpha(gate,()=>ring(a,23,gold,3.2))
     }
     if(!high&&t<39){
       const jump=smooth(t,37.93+i*.014,38.38+i*.014)
       alpha(sin(PI*jump),()=>ring(a,18+24*jump,gold,2.7))
     }
   })
 }
 if(!high){
   alpha(1-unfold,()=>{
     for(let i=0;i<3;i++){
       txt(['0.10','0.20','0.35'][i],527+104*i,137,25,blue,96)
       txt(['0.60','0.80','0.95'][i],438,203+94*i,25,wine,96)
     }
     label(g,'p',630,76,blue,97);label(g,'q',339,293,wine,95)
   })
   alpha(unfold,()=>{
     for(let k=0;k<3;k++)txt('T = '+lives[k],299+321*k,120,27,gray,215)
     alpha(win(t,37.75,39.11,.28),()=>{
       label(g,'56 × 27 × 10,000',642,477,ink,661,34)
       txt('15,120,000',640,557,36,wine,489)
     })
     alpha(win(t,41.95,43.22,.29),()=>{
       g.brace([188,448],[411,448],wine)
       txt('9 / 27',298,504,32,wine,243)
       label(g,'F ≤ 0.773 < 0.80',785,492,wine,563,36)
     })
   })
 }else{
   label(g,'T ≥ 50',640,75,blue,458,38)
   const a=smooth(t,49.32,50.54)
   alpha(a,()=>{
     txt('(2, 2, 2)',281,285,36,wine,248)
     txt('9 / 9',991,284,34,blue,206)
     const u=smooth(t,50.02,50.9)
     g.brace([414,475],[854,475],gold)
     alpha(u,()=>txt('min L = 0.98855',636,546,32,blue,524))
   })
 }
}
function step9(t,a,i){return smooth(t,a+i/14,a+.3+i/14)}
function precedents(g,t){
 const a=smooth(t,33.81,34.76),u=smooth(t,34.91,35.86)
 for(let j=0;j<4;j++){
   const x=X(j)
   const pts=line(0,1,80,v=>pair([183+229*(j+v),316],point(j,j+1,v),a))
   g.curve(pts,blue,5.3)
   const b=smooth(u,.09*j,.65+.09*j)
   g.alpha(b,()=>{for(let k=0;k<3;k++){
      g.curve(line(0,1,53,v=>[mix(x,X(j+1),v),Y-(66+42*k)*4*v*(1-v)]),[wine,gold,blue][k],2.1)
   }})
   pin(g,pts[floor(79*a)],gold)
 }
 stations(g)
 g.alpha(1-u,()=>lex(g,'均勻鏈的交換時機','Swap timing on uniform chains',633,85,674,28,blue))
 g.alpha(u,()=>lex(g,'同一選擇，改變條件','Same choice, different conditions',635,87,677,27,wine))
}
export function balanced(c,lang,u,T=8){
 const g=pen(c,lang)
 fastest(g,u,T)
}
function fastest(g,t,T=8){
 const {alpha,txt,segment,curve}=g
 const st=saved[3][0]
 const a=smooth(t,.04,.74),b=smooth(t,.9,1.65)
 const wait=smooth(t,1.71,2.59),swap=smooth(t,2.61,3.21)
 const input=fresh(0,2),right=fresh(2,4)
 right.visibility=input.visibility=decay(.98**2*.99,T,wait)
 const out=fresh(0,4);out.visibility=.99*input.visibility**2
 if(t<1.68){
   for(const op of st.operations){
     if(a<1)for(const q of [op.a,op.b])arch(g,q,{span:a})
     else operation(g,op,b)
   }
 }else operation(g,{a:input,b:right,out,ok:true},swap)
 stations(g)
 alpha(1-smooth(t,1.71,2.15),()=>{
   lex(g,'四段同時成功','All four arrive together',639,85,542,26,blue)
   alpha(b,()=>lex(g,'兩次交換','Two swaps',640,518,497,26,wine))
 })
 alpha(win(t,1.96,3.31,.28),()=>{
   for(const i of [1,3]){
     label(g,'× exp(−1 / '+T+')',X(i),108,wine,387,31)
     const p=[X(i),472]
     g.ring(p,38,rule,5)
     g.ring(p,38,gold,6,wait)
     pin(g,circle(...p,38,PI*(2*wait-.5)),gold,6.4)
   }
   txt('1 + 1',640,472,35,wine,238)
 })
 alpha(smooth(t,3.08,3.36),()=>{
   label(g,'w = 0.98⁴ × 0.99³ × exp(−2 / '+T+')',640,68,ink,1032,34)
   gauge(g,ceiling(T),498)
 })
}
function blocks(g,t){
 const k=smooth(t,42.73,43.52)
 const {alpha,txt,ring}=g
 const Xbound=x=>133+1043*x
 const a=smooth(t,43.24,44.02)
 for(const [i,[pass,lower,hi]] of cells.entries()){
   const [x,y]=ordering(i)
   const p=pair([x,y],[Xbound(lower),147+(i%14)*24],k)
   ring(p,5.5,wine)
   if(i===0)ring(p,11,gold,2)
 }
 alpha(k,()=>{
   const x=Xbound(.95)
   g.segment([x,112],[x,498],blue,3.3)
   txt('0.95',x,536,26,blue,166)
   g.segment([133,493],[1176,493],rule,2.8)
   txt('0',133,534,25,gray,91)
   lex(g,'餘下十八個情境的最低下界','Lowest bound across the remaining 18',626,74,744,26,ink)
   g.arrow([Xbound(.08)+39,325],[mix(Xbound(.08)+62,x-24,a),325],gold,2.1)
   txt('0 / 56',649,244,49,wine,337)
 })
}
function validate(g,t){
 const {alpha,txt,segment,curve,ring}=g
 const f=smooth(t,43.8,44.94),two=smooth(t,44.94,45.74),minus=smooth(t,45.82,46.71)
 const L=146,x=a=>L+a*46
 alpha(1-smooth(two,0,.32),()=>{for(let j=0;j<21;j++){
   const q=smooth(f,.032*j,.32+.032*j)
   const h=228*.8**j
   segment([x(j),447],[x(j),447-h*q*(1-two)],blue,16)
 }
 })
 alpha(1-two,()=>{
   label(g,'P(G > k) = 0.8ᵏ',409,105,blue,553,34)
   label(g,'E[G] = 1 / 0.2 = 5',902,106,ink,457,33)
   txt('k',1151,448,25,gray,92)
   for(const j of [0,5,10,15,20])txt(j,x(j),508,26,gray,100)
 })
 alpha(two,()=>{
   for(let j=0;j<21;j++){
     const a=212*.8**j,b=212*.64**j
     const y=469
     segment([x(j)-8,y],[x(j)-8,y-a],blue,9)
     segment([x(j)+8,y],[x(j)+8,y-a],blue,9)
     segment([x(j)+8,y],[x(j)+8,y-b],wine,9)
     if(minus)segment([x(j)+8,y],[x(j)+8,y-b*minus],paper,10)
   }
   label(g,'E[max] = 5 + 5 − 1 / 0.36',636,81,ink,895,34)
   alpha(1-minus,()=>lex(g,'重疊的等候','Double-counted wait',705,192,505,25,wine))
   alpha(minus,()=>txt('7.222…',701,183,37,blue,299))
   g.alpha(minus,()=>label(g,'1 − 0.8² = 0.36',620,551,wine,600,30))
 })
}
function fixtures(g,t){
 const i=t<47.35?0:t<47.63?1:2
 const y=t<47.35?smooth(t,46.94,47.29):t<47.63?smooth(t,47.35,47.61):smooth(t,47.63,47.99)
 if(i===0)operation(g,saved[3][1].operations[0],y)
 if(i===1){g.alpha(1-y,()=>arch(g,fresh(0,1,2,8)));burn(g,landing,y);g.alpha(y,()=>cross(g,landing,13))}
 if(i===2)operation(g,saved[2][0].operations[0],y)
 stations(g)
 const q=[['交付','Delivery'],['丟棄','Discard'],['交換失敗','Failed swap']][i]
 lex(g,...q,640,80,513,28,blue)
}
export const scopePoint=(j)=>[136+18.4*scope[j].life,489-359*bound(scope[j].k,20000)]
export function scopeAnswer(c,lang,p=1){unseen(pen(c,lang),p)}
function unseen(g,t){
 const {alpha,curve,ring,txt,segment,words}=g
 const x0=136,y0=489,x50=1056,y95=489-359*.95
 const zoom=smooth(t,.08,.55)
 segment([136,130],[136,489],gray,2);segment([136,489],[1160,489],gray,2)
 rect(g,x50,130,104,18,blue+'39')
 segment([x50,129],[x50,489],wine,3,[8,5])
 segment([136,y95],[1160,y95],blue,3,[8,5])
 txt('0.95',79,y95,24,blue,84)
 txt('L',83,251,26,gray,75)
 txt('50',x50,532,25,wine,103)
 txt('0',136,532,23,gray,79)
 for(let j=0;j<40;j++){
   const k=smooth(t,.012*j,.28+.012*j)
   const p=pair(board(18+j%9),scopePoint(j),k)
   if(k>0)alpha(smooth(k,0,.35),()=>{
     if(j===30)highlight(g,p)
     else{ring(p,8.5,paper);ring(p,6.7,blue,2.7)}
   })
 }
 const a=scopePoint(30)
 alpha(zoom,()=>{
   lex(g,'最短壽命','Shortest lifetime',648,551,559,25,gray)
   const z=smooth(t,.3,.615)
   alpha(z,()=>{
     joins(g,a,[a[0],y0],gold)
     txt('38.43',a[0],526,25,gold,139)
     joins(g,a,[693,91],gold)
     txt('H31     L = 0.97966',509,78,29,gold,437)
   })
   alpha(smooth(t,.61,.835),()=>{
     txt('0 / 40',1046,75,38,wine,243)
     g.arrow([1047,103],[1108,136],wine,2.2)
   })
 })
}

export const lab={
 chapter:1,title:['多等一槽，還是丟掉？','Wait another slot or discard?'],
 intro:['這是固定的教學事件序列。先選「遲到的鄰段」，在第 4 槽切換保留和限期 2，再比較第 6、7 槽的交付。橫軸為時槽，弧上 w 是可見度，a 是年齡。交付後停在完成槽。','These are fixed teaching examples. On Late neighbor, compare Keep and cutoff 2 at slot 4, then inspect slots 6 and 7. The axis counts slots. Each arch shows visibility w and age a. Replay stops at delivery.'],
 controls:[
  {key:'trace',label:['事件序列','Trace'],value:0,options:[[0,'遲到的鄰段','Late neighbor'],[1,'交換失敗','Failed swap'],[2,'全部順利','Perfect luck'],[3,'抽樣 A','Sample A'],[4,'抽樣 B','Sample B']]},
  {key:'rule',label:['跨度限期','Span cutoffs'],value:1,options:[[0,'保留','Keep'],[1,'2、2、2','2, 2, 2'],[2,'8、8、8','8, 8, 8'],[3,'2、4、8','2, 4, 8']]},
  {key:'life',label:['壽命 T','Lifetime T'],value:20,options:lives.map(k=>[k,String(k),String(k)])},
  {key:'slot',label:['時槽','Slot'],value:4,min:1,max:12,step:1}
 ],
 readout(p){
   const {step:a}=inspect(p)
   const f=a.score
   const z=f==null?'仍未交付':('已交付，保真度 '+num(f,4)+(f>=.8?' 達標':' 未達標'))
   const e=f==null?'No delivery yet':('Delivered at fidelity '+num(f,4)+(f>=.8?' above target':' below target'))
   return ['第 '+a.slot+' 槽。'+z+'。本槽結束時有 '+a.links.length+' 段。累計丟棄 '+a.discards+' 次，交換失敗 '+a.failures+' 次。','Slot '+a.slot+'. '+e+'. Links at the end of this slot '+a.links.length+'. Discards so far '+a.discards+'. Failed swaps '+a.failures+'.']
 }
}
function experiment(g,p){
 const {step:s,rule,life,steps}=inspect(p)
 const X=t=>145+87*(t-1)
 const n=s.slot
 event(g,s)
 const status=s.score!=null?(s.score>=.8?['達標','Qualified']:['未達標','Below target']):s.removed.length?['丟棄','Discarded']:s.operations.some(o=>!o.ok)?['交換失敗','Failed swap']:['等候中','Still waiting']
 const col=s.score==null?gold:s.score>=.8?blue:wine
 lex(g,...status,620,67,444,28,col)
 g.txt('c = '+cap(rule),246,70,31,wine,340)
 g.txt('T = '+life,1027,70,31,blue,250)
 for(let j=0;j<12;j++){
   const x=X(j+1),y=511,z=steps[j]
   if(j<11)g.segment([x,y],[x+87,y],j+1<n?blue:rule,3.5)
   g.ring([x,y],7.2,j+1>n?rule:blue)
   if(j+1===n)highlight(g,[x,y],gold)
   if(z&&j<n){
     if(z.removed.length)cross(g,[x,477])
     else if(z.operations.some(o=>!o.ok))g.ring([x,477],9,wine,2.9)
     else if(z.score!=null)g.ring([x,477],9,z.score>=.8?blue:wine)
   }
   g.txt(j+1,x,563,j+1===n?29:23,j+1===n?gold:gray,60)
 }
 for(const a of s.removed)cross(g,point(a.left,a.right,.5),14)
 if(s.score!=null)g.txt('F = '+num(s.score,4),640,426,30,col,418)
}
function losses(g,t){
 const {alpha,txt,segment,ring,curve}=g
 const form=smooth(t,53.68,54.61),tail=smooth(t,54.97,55.65),collapse=smooth(t,56.07,56.68)
 for(let i=0;i<2;i++){
   const x=i===0?355:921
   const row=weak[i]
   const bar=496-1.13*mix(row.mean,row.cvar,tail)
   const grow=mix(496,bar,form)
   const y=mix(grow,496,collapse)
   const col=i===0?blue:wine
   segment([x-165,496],[x+165,496],rule,3)
   segment([x,496],[x,y],col,7)
   const n=min(27,roundInt(row.discard))
   for(let j=1;j<=n;j++)g.ring([x,mix(y,496,j/(n+1))],3,paper)
   pin(g,[x,y],col,8)
   alpha(1-collapse,()=>{
     const v=1-sin(PI*tail)
     alpha(v,()=>txt(num(tail<.5?row.mean:row.cvar,2),x,y-54,31,col,281))
   })
   alpha(collapse,()=>txt('0 / 20,000',x,y-68,34,col,351))
   txt('c = '+(i===0?'∞':'2'),x,551,30,col,268)
 }
 alpha((1-collapse)*(1-tail),()=>lex(g,'中央較弱時的平均槽數','Mean slots with a weak center',640,72,760,26,ink))
 alpha(tail*(1-collapse),()=>lex(g,'最慢 5% 的平均槽數','Mean slots in the slowest 5%',640,71,734,25,wine))
 alpha(collapse,()=>lex(g,'達標交付','Qualifying deliveries',630,99,572,27,wine))
}
function capped(g,t){
 const k=smooth(t,56.81,57.71),c=1118
 const {txt,ring,segment}=g
 for(let j=0;j<2;j++){
   const x=246,y=245+133*j
   const end=mix(x,c,k)
   segment([x,y],[c,y],rule,2)
   segment([x,y],[end,y],wine,5)
   pin(g,[end,y],gold)
   txt('T = '+[8,20][j],142,y,26,gray,184)
   if(k>.97)cross(g,[c,y],12)
 }
 segment([c,155],[c,471],gold,3.3)
 txt('4,000',c,529,31,gold,204)
 lex(g,'兩次等到時限','Two candidate runs hit the cap',637,75,726,27,wine)
 txt('p = 0.10      q = 0.60      c = 2',538,504,27,ink,642)
}
function trade(g,t){
 const {alpha,segment,txt,ring}=g
 const amp=smooth(t,57.8,58.63),lat=smooth(t,58.86,59.56)
 const v=[.1174675,.42035875],w=[20.36624125,41.9610525]
 const k=mix(1750,18.1,lat)
 for(let j=0;j<2;j++){
   const y=221+j*165,x=316
   const tip=mix(v[j]*1750,w[j]*18.1,lat)
   const end=x+amp*tip
   const col=j===0?blue:wine
   segment([x,y],[1090,y],rule,2)
   segment([x,y],[end,y],col,9)
   pin(g,[end,y],gold)
   txt('c = '+(j?'2':'∞'),174,y,29,col,206)
   alpha(amp*(1-sin(PI*lat)),()=>txt(lat<.5?num(100*v[j],2)+'%':num(w[j],2),end,y-54,31,col,255))
   for(let n=0;n<40;n++){
     const p=pair([x+amp*tip*(n+1)/40,y],scopePoint(n),smooth(t,59.65,60.31))
     alpha(1-smooth(t,60.04,60.41),()=>ring(p,2.8,lat>.5?col:paper))
   }
 }
 alpha(1-lat,()=>lex(g,'各情境的達標比例再取平均','Mean attainment across scenarios',630,63,764,27,ink))
 alpha(lat,()=>lex(g,'各情境的平均槽數再取平均','Mean wait across scenarios',630,63,726,27,ink))
 lex(g,'四十個留出情境','40 unseen settings',638,531,550,26,gray)
}
function assumptions(g,t){
 const {alpha,txt,curve,segment,ring}=g
 const u=smooth(t,60.93,61.91)
 const a=win(t,61.96,63.04,.4),delay=smooth(t,63.73,64.86),inc=smooth(t,64.86,65.84)
 const wave=smooth(t,62.97,63.94)
 const n=1+inc
 const p=[X(3),Y]
 const b=fresh(0,2)
 b.visibility=.98**2*.99*Math.exp(-(n+a*.87)/20)
 arch(g,b,{glint:Math.min(.83,.25+.56*wave)})
 stations(g)
 if(t<64.1){
   alpha(1-smooth(t,61.83,62.24),()=>{
     const r=clamp((t-60.79)/.91)
     for(const i of [2,3])arch(g,fresh(i,i+1),{color:wine,span:1-r})
     burn(g,p,r)
     for(let j=0;j<=4;j++){
       const x=X(j),v=mix(p[0],x,u)
       segment([v,435],p,wine+'83',2,[6,4])
       pin(g,[v,435],gold,5)
     }
     lex(g,'即時知道結果','Immediate knowledge',633,72,620,27,wine)
   })
   alpha(a,()=>{
     txt('w = '+num(b.visibility),X(1),157,29,blue,358)
     txt('T = 20',848,159,29,gold,317)
     lex(g,'時槽沒有秒數換算','No conversion from slots to seconds',635,525,756,25,ink)
   })
   alpha(win(t,62.95,64.06,.22),()=>{
     const L=X(0),R=mix(L,X(4),wave)
     g.brace([L,460],[R,460],gold)
     lex(g,'五個節點的合成模型','Five simulated stations',637,539,668,27,wine)
   })
 }
 alpha(smooth(t,63.98,64.39),()=>{
   const a=[X(3),Y-54],b=[X(1),Y-54]
   const route=line(0,delay,90,j=>[mix(a[0],b[0],j),a[1]-153*sin(PI*j)])
   curve(route,wine,3,[7,6])
   cross(g,a,12);pin(g,route.at(-1),gold,8)
   lex(g,'假如消息遲一槽？','One more slot for the news?',635,63,666,26,wine)
   txt('+1 ?',X(2),182,31,gold,168)
   alpha(inc,()=>lex(g,'另一次實驗','An untested extension',635,530,572,26,gray))
 })
}
export function conclusion(c,lang,t){return last(pen(c,lang),t)}
function last(g,t){
 const {alpha}=g
 const newTry=smooth(t,65.83,66.81)
 const u=smooth(t,66.72,67.84)
 const end=smooth(t,67.74,68.96)
 const trial=saved[1][6]
 alpha(1-u,()=>{
   event(g,trial,newTry,false)
   gauge(g,trial.score,502,smooth(newTry,.55,1))
   lex(g,'遲一槽才交付','One slot later',646,74,487,25,blue)
 })
 alpha(u,()=>{
   const b=saved[3][0]
   for(const op of b.operations)operation(g,op,end)
   stations(g)
   const p=point(0,1,.5),q=point(0,2,.5)
   highlight(g,pair(p,q,end))
   alpha(win(t,66.96,68.15,.27),()=>lex(g,'全部順利又如何？','What if every attempt works?',642,73,678,27,wine))
   alpha(end,()=>label(g,'T = 8       F ≥ 0.80 ?',639,501,ink,703,36))
 })
}
export function finalAnswer(c,s){last(pen(c,s.lang),69)}

const offsets=[0,5,12,18,22,27,34,36,44,48,54,58,61,64,66]
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params)return experiment(g,s.params)
 const t=offsets[s.chapter]+s.cue+s.u
 const layer=(f,a,b,d=.43)=>{if(t>=a&&t<=b)g.alpha(win(t,a,b,d),()=>f(g,t))}
 layer(intro,-1,5.18)
 layer(replay,4.82,12.19)
 layer(quality,11.81,18.18)
 layer(choices,17.82,22.18)
 layer(cutoff,21.82,27.16)
 layer(costs,26.78,31.32)
 layer(reliability,30.81,34.19)
 layer(precedents,33.8,36.18)
 layer(grid,35.84,39.22)
 layer((g,t)=>fastest(g,t-39),38.83,42.92)
 layer(grid,42.52,43.23)
 layer(blocks,42.88,44.18)
 layer(validate,43.81,47.19)
 layer(fixtures,46.82,48.18,.42)
 layer((g,t)=>grid(g,t,true),47.8,51.26)
 layer((g,t)=>unseen(g,(t-50.8)/3.2),50.78,54.17)
 layer(losses,53.81,57.16)
 layer(capped,56.83,58.14)
 layer(trade,57.83,60.16)
 layer((g,t)=>unseen(g,.79+.21*smooth(t,59.8,61)),59.8,61.16)
 layer(assumptions,60.84,66.17)
 layer(last,65.84,70)
 hand(g,t)
}
// The same point follows a link or a count through the change of coordinates.
// Its dotted trail is a visual handoff and carries no inferred sample.
function hand(g,t){
 const move=(a,b,p,q,h=0,col=gold)=>{
   const s=smooth(t,a,b)
   if(s===0||s===1)return
   const pt=v=>{const z=pair(p,q,v);z[1]+=h*sin(v*PI);return z}
   g.alpha(win(s,0,1,.18),()=>{
     g.curve(line(max(0,s-.34),s,34,pt),col+'8d',2.4,[5,5])
     pin(g,pt(s),col,7.5)
   })
 }
 move(4.58,5.37,[X(1),Y-45],landing,-61)
 move(11.62,12.57,point(0,4,.5),landing,-22)
 move(17.64,18.49,point(0,2,.5),landing,-52)
 move(21.62,22.54,point(0,2,.5),[203,149],-41)
 move(30.45,31.26,[328+9*68,482],[441,316],-86)
 move(33.7,34.52,[941,316],point(3,4,.5),-47)
 move(35.55,36.59,point(1,2,.5),[527,203],-41)
 move(38.66,39.61,[299,296],landing,-57)
 move(42.41,43.07,[186+742*(ceiling(8)-.25)/.75,498],[299,296],-33)
 move(43.59,44.55,[204,147],[146,219],-32)
 move(47.67,48.68,[398,273],board(18),-22)
 move(53.62,54.39,scopePoint(30),[921,409],-28)
 move(56.67,57.33,[921,496],[246,378],-64)
 move(57.61,58.38,[1118,378],[353,386],-24)
 move(60.59,61.48,scopePoint(30),point(2,4,.5),-57)
 move(65.66,66.42,point(0,2,.5),point(1,4,.5),-66)
}
