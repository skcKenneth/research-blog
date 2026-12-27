// Each drawing starts from a single cue coordinate. The camera carries
// the same four regions from a tiled floor to weighted bars and back.
import {base,labels,defaults,alternatives,survey,widths,leveled,margins} from './data.mjs'
export const nativePalette=true,offsets=[1,11,23,35,47],landing=[640,297]
const wine='#7A1E3A',green='#365E4A',gold='#875607',ink='#231F23',paper='#FBF6E9',quiet='#65575A',grid='#C7B8A9'
const colors=['#436B5B','#365E4A','#993551',wine],tones=['#E4EDDE','#C6DACA','#F0CCD1','#E8A9B6']
const {min,max,abs,floor,PI,sin}=Math,clamp=x=>min(1,max(0,x)),mix=(a,b,r)=>a+(b-a)*r
const rise=(x,a,b)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const show=(q,a,b,c,d)=>rise(q,a,b)*(1-rise(q,c,d))
const fmt=(x,digits=1)=>Number(x.toFixed(digits)).toString()
const box=(x,y,w,h)=>[x-w/2,y-h/2,w,h]
function pens(g,L) {
 g.lineCap='round';g.lineJoin='round'
 function fade(a,f){if(a<.0001)return;const o=g.globalAlpha;g.globalAlpha*=clamp(a);f();g.globalAlpha=o}
 function line(a,b,col=ink,w=2,dash=[]){
   g.lineWidth=w;g.strokeStyle=col;g.setLineDash(dash)
   g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()
   if(dash.length)g.setLineDash([])
 }
 function curve(a,b,bend,u,col=gold,w=2.6){
   const at=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)+4*t*(1-t)*bend]
   let p=a
   for(let i=1;i<=36;i++){const z=at(i/36*u);line(p,z,col,w);p=z}
   return p
 }
 function disc(p,r,c,edge=null,sw=2.4){
   if(r<=0)return
   g.beginPath();g.arc(...p,r,0,2*PI);g.fillStyle=c;g.fill()
   if(edge){g.strokeStyle=edge;g.lineWidth=sw;g.stroke()}
 }
 function point(p,c,r=11,light=0,open=false){
   fade(light,()=>{disc(p,r+11,c+'16');disc(p,r+6,c+'26')})
   disc(p,r+2.4,paper);disc(p,r-1,open?paper:c,c,2.7)
 }
 function rect([x,y,w,h],c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function edge([x,y,w,h],col,sw=2.5,dash=[]){
   const pt=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
   for(let i=0;i<4;i++)line(pt[i],pt[(i+1)%4],col,sw,dash)
 }
 function text(v,x,y,n=28,col=ink,w=520){
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=col
   g.font='600 '+n+'px "Microsoft JhengHei","Segoe UI Symbol",Arial,sans-serif'
   g.fillText(String(v),x,y,w)
 }
 function name(z,e,x,y,n=25,col=quiet,w=415){
   const gap=L==='both'?n*.63:0
   if(L!=='en')text(z,x,y-gap,n,col,w)
   if(L!=='zh')text(e,x,y+gap,n,col,w)
 }
 function ruler(x0,x1,y,col,k=1){
   const x=mix(x0,x1,k)
   line([x0,y],[x,y],col,2.9);for(const s of [x0,x])line([s,y-9],[s,y+9],col,2.9)
 }
 return {fade,line,curve,disc,point,rect,edge,text,name,ruler}
}
const seats=([x,y,w,h],n)=>Array.from({length:n},(_,k)=>[x+w*(k+.5)/n,y+h*.703])
const room=(cx,i,r=212)=>box(cx+(i%2-.5)*r,297+(floor(i/2)-.5)*r,r,r)
const labPos=(cx=329)=>labels.map((_,i)=>room(cx,i))
function tiles(p,gridRects,counts,focus=()=>0){
 const {rect,edge,text,point}=p
 gridRects.forEach((r,i)=>{
   const [x,y,w,h]=r
   rect(r,tones[i]);edge(r,colors[i])
   text(labels[i],x+w/2,y+h*.32,43,colors[i],104)
   seats(r,counts[i]).forEach((a,k)=>point(a,colors[i],11,focus(i,k)))
 })
}
function fraction(p,x,y,count,n,shade,label,progress,first=0) {
 const {line,rect,fade,name,text}=p
 const left=x-182,dx=364/n
 fade(rise(progress,0,.25),()=>name(...label,x,y-54,24,shade,405))
 for(let j=0;j<n;j++){
   const xx=left+j*dx
   rect([xx+1,y-2,dx-2,17],grid+'5F')
   const a=rise(progress*n-j,0,.94)
   if(j>=first&&j<first+count&&a)rect([xx+1,y-2,(dx-2)*a,17],shade)
   line([xx,y+16],[xx,y+19],quiet,1)
 }
 fade(rise(progress,.42,.96),()=>text(count+' / '+n+'  =  '+(100*count/n)+'%',x,y+47,31,shade))
}
function floorScene(p,q){
 const {fade,line,point,rect,text,edge,name,disc}=p
 const cx=640-266*rise(q,2.25,3.36),appear=rise(q,1.01,1.73)
 const tiles=labels.map((_,i)=>room(cx,i))
 const xL=cx-212,sy=85
 for(const [i,r] of tiles.entries()){
   const [x,y,w,h]=r
   const scale=rise(q,1+i*.054,1.67+i*.054)
   const card=blend([cx,297,0,0],r,scale)
   fade(.29+.71*scale,()=>{rect(card,tones[i]);edge(card,colors[i])})
   fade(rise(q,1.31+i*.07,1.65+i*.07),()=>text(labels[i],x+w/2,y+h*.32,43,colors[i],104))
 }
 for(const sign of [-1,1]){
   fade(1-rise(q,10.5,11),()=>line([cx,297],[cx+sign*212*appear,297],gold,2.5))
   fade(1-rise(q,10.5,11),()=>line([cx,297],[cx,297+sign*212*appear],gold,2.5))
 }
 fade(1-rise(q,1.08,1.89),()=>point(landing,gold,7,1))
 const seq=tiles.flatMap((r,i)=>seats(r,base[i]).map(a=>({a,i})))
 const active=k=>3.09+k*.109
 seq.forEach(({a,i},k)=>{
    const showAt=2.08+k*.122,u=rise(q,showAt,showAt+.33)
    const t=active(k),f=show(q,t,t+.095,t+.16,t+.41)
    const j=(i<=1?5.07+k*.39:6.02+(k-2)*.127)
    const lit=show(q,j,j+.18,7.7,8.41)
    fade(u,()=>point([a[0],a[1]-19*(1-u)],colors[i],11,lit+f))
    fade(lit,()=>disc(a,17,'#00000000',gold,2.3))
 })
 fade(show(q,2.83,3.4,10.46,10.98),()=>name('虛構閱覽室','Fictional reading room',cx,555,24,green))
 fade(show(q,3.02,3.34,4.82,5.02),()=>{
   const x=905
   name('有人坐的座位','Occupied seats',x,163,27,ink)
   seq.forEach(({a,i},k)=>{
     const t=active(k),r=rise(q,t,t+.32)
     const b=[x+51*(k-3.5),281]
     const pin=blend(a,b,r)
     if(i>=2)pin[1]=mix(a[1],b[1],rise(r,.57,1))
     fade(r,()=>point(pin,colors[i],11,1-r))
   })
   fade(rise(q,4.17,4.42),()=>name('8 位讀者','8 readers',x,374,34,wine))
   // The count stays with the copied dots. The labels and their underlines
   // belong to the four regions, regardless of which subtitle is selected.
   fade(rise(q,4.01,4.47),()=>name('格內數字是平均分','Mean score in each square',cx,53,23,gold,420))
   tiles.forEach(([x,y,w,h],i)=>{
     const u=rise(q,4.04+i*.107,4.53+i*.107),mx=x+w/2,my=y+h*.32+31
     fade(u,()=>line([mx-35,my],[mx-35+70*u,my],gold,3.2))
   })
 })
 fade(show(q,5,5.19,7.02,7.27),()=>{
   const u=rise(q,5,5.85),v=rise(q,6,6.9)
   text('< 50',823,162,34,green)
   fade(u,()=>text('1 + 1 = 2',1002,162,35,green))
   line([755,236],[755+360*u,236],grid,2.7)
   fade(v,()=>{text('> 50',823,310,34,wine);text('2 + 4 = 6',1002,310,35,wine)})
   fade(v,()=>name('座位數','Occupied seats',918,446,26))
 })
 fade(show(q,7.27,7.5,10.31,10.89),()=>{
   const a=rise(q,7.25,7.74),b=rise(q,7.55,8.02)
   fraction(p,910,179,2,4,green,['地面面積','Floor area'],a,2)
   fraction(p,910,379,6,8,wine,['讀者人數','Readers'],b,2)
   const c=rise(q,8.07,8.94),d=rise(q,9.05,9.88)
   fade(c,()=>{line([624,272],[624+(1160-624)*c,272],gold,2.3,[7,7]);point([624+(1160-624)*c,272],gold,6,1)})
   fade(d,()=>name('情境示意','Illustrative scenario',910,501,24,gold))
 })
 fade(show(q,10,10.48,10.65,11),()=>{
   const t=rise(q,10,10.89)
   edge([xL,sy,424*t,424],gold,4)
 })
}
// A continuous interpolation only moves the geometry. Each region always
// carries the same label and the same number of seats.
function stripShape(q) {
 const revert=rise(q,35.01,35.4)
 const chart=rise(q,23,23.95)*(1-revert)
 const unfold=rise(q,11,11.62)*(1-rise(q,35.5,36))
 const join=rise(q,11.45,11.98)*(1-rise(q,35.32,35.6))
 const weight=rise(q,17.8,18.97)*(1-rise(q,35.23,35.61))
 const lev=rise(q,33,33.97)*(1-rise(q,35,35.25))
 const heights=leveled(lev)
 const arr=widths(weight).map(({x,dx,m},i)=>{
   const r=room(374,i)
   const w=mix(212,dx,unfold)
   const h=mix(212,heights[i]*4,chart)
   const cx=mix(r[0]+106,m,unfold),cy=mix(mix(r[1]+106,297,join),459-h/2,chart)
   return box(cx,cy,w,h)
 })
 return {arr,chart,weight,lev}
}
function ribbon(p,q){
 const {fade,rect,point,text,name,ruler,line,curve,edge}=p
 const {arr,chart,lev}=stripShape(q)
 const threshold=50+12.5*rise(q,31,31.97)
 // Keep the moving line continuous. The printed margins use the same hundredths as its label.
 const shown=fmt(threshold,2),caps=margins(Number(shown))
 const y=459-threshold*4
 const highLight=show(q,28.15,28.52,32.94,33.2)
 const fill=base.map((_,i)=>rise(q,24+i,24.91+i))
 const settle=show(q,27.95,28.43,34.79,35.11)
 arr.forEach((r,i)=>{
   const [x,top,w,h]=r,m=x+w/2
   rect(r,tones[i])
   fade(fill[i]*(1-rise(q,28,28.4)),()=>rect([x,top+h*(1-fill[i]),w,h*fill[i]],colors[i]+'45'))
   const glow=show(q,13,13.68,15.27,15.78)
   fade(glow*(i===0||i===3?1:rise(q,14,14.55)),()=>rect(r,colors[i]+'34'))
   fade(highLight*(i<2?rise(q,28.09+i*.32,28.51+i*.36):rise(q,29.05+(i-2)*.32,29.46+(i-2)*.36)),()=>{
     const low=top>y,cap=caps[i]
     rect([x,min(y,top),w,abs(y-top)],low?'#CC943153':wine+'48')
     edge([x,min(y,top),w,abs(y-top)],low?gold:wine,2,[6,7])
     if(abs(y-top)>33)text((cap>0?'+':'')+fmt(cap,2),m,(y+top)*.5,24,low?gold:wine,w-12)
     if(i===2&&threshold===62.5)fade(show(q,31.98,32.29,32.93,33),()=>{
       line([m,172],[m,(y+top)/2],gold,1.7);point([m,(y+top)/2],gold,4)
       text('−5',m,149,24,gold)
     })
   })
   edge(r,colors[i],2.5)
   fade((1-settle)*(1-show(chart,.05,.34,.83,.98)),()=>text(labels[i],m,mix(top+h*.32,top-28,chart),43-10*chart,colors[i],min(104,w-12)))
   seats(r,base[i]).forEach((a,k)=>{
     const focus=show(q,16+k*.13,16.34+k*.13,16.58+k*.13,17.08+k*.13)
     const f=show(q,24+i,24.4+i,24.65+i,25+i)
     const pos=[a[0],mix(a[1],486,chart)]
     point(pos,colors[i],11,max(focus,f))
     fade(show(q,17,17.63,22.67,23.03),()=>line([pos[0],pos[1]+19],[pos[0],404],colors[i],1.8,[5,5]))
   })
   fade(show(q,12+i*.12,12.38+i*.12,12.76,13),()=>{ruler(x+3,x+w-3,153,colors[i]);text('¼',m,109,35,colors[i])})
   fade(show(q,24+i,24.75+i,27.7,28),()=>text(base[i]*labels[i],m,415,30,colors[i],w-8))
 })
 const mids=arr.map(r=>r[0]+r[2]/2)
 for(const [i,j,bend,y0,at] of [[0,3,-109,182,13],[1,2,88,412,14]]){
   const u=rise(q,at,at+.81)
   fade(show(q,at,at+.22,15.17,15.56),()=>{
      const pin=curve([mids[i],y0],[mids[j],y0],bend,u,colors[i])
      point(pin,gold,6,1-u)
      fade(rise(u,.47,1),()=>text(labels[i]+' + '+labels[j]+' = 100',640,i?546:46,30,colors[i]))
   })
 }
 fade(show(q,15.41,15.94,16.35,16.9),()=>text('200 ÷ 4 = 50',640,101,42,gold))
 fade(show(q,16.06,16.6,16.74,16.99),()=>name('每個座位一次','One vote per seat',640,505,26,green))
 for(let i=0;i<8;i++){
   let x=160+120*i
   const a=rise(q,17+.083*i,17.29+.083*i)*(1-rise(q,22.7,23.03))
   fade(a,()=>{
     ruler(x+3,x+117,443,gold,a)
     line([x+60,444],[x+60,472],gold,2,[5,6])
     if(q<19)fade(1-rise(q,18.56,19),()=>text('⅛',x+60,507,29,gold))
   })
 }
 fade(show(q,18.35,18.94,19.3,19.83),()=>arr.forEach(([x,,w],i)=>text(base[i]+' / 8',x+w/2,128,29,colors[i])))
 fade(show(q,19.61,20.07,21.66,22.03),()=>name('面積隨人數改變','Area follows the reader count',640,531,27,green,585))
 for(const [i,at,num] of [[2,20,'6 / 8'],[3,21,'4 / 8']]){
   const x=arr[i][0],w=1120-x,u=rise(q,at,at+.8)
   fade(show(q,at,at+.38,at+.87,at+1.05),()=>{ruler(x,x+u*w,151,wine);text(num,x+w/2,100,32,wine)})
 }
 fade(show(q,22,22.45,22.76,23),()=>{
   const u=rise(q,22,22.8)
   line([160,152],[160+960*u,152],gold,2.4,[8,7]);text('50  →  ?',640,93,36,gold)
 })
 fade(show(q,23,23.63,34.89,35.41),()=>line([142,459],[1140,459],ink,3))
 fade(show(q,23.28,23.95,24,24.27),()=>name('高度 × 寬度','Height × width',640,553,25,green))
 fade(show(q,24.33,24.91,28.2,28.49),()=>{
    const n=max(0,min(3,floor(q-24)))
    const row=['1 × 20 = 20','20 + 40 = 60','60 + 120 = 180','180 + 320 = 500'][n]
    const reveal=n===0||q>=28?1:rise(q,24+n,24.54+n)
    const hide=n===3?1:1-rise(q,24.82+n,25+n)
    fade(reveal*hide,()=>text(row,640,553,34,ink))
 })
 fade(settle,()=>{
   const x=mix(140,1140,rise(q,28,28.98))
   line([140,y],[x,y],gold,3.6,[8,6]);point([x,y],gold,6,1)
   text(shown,91,y,28,gold,93)
   if(lev>0)fade(lev,()=>line([160,y],[1120,y],gold,4))
 })
 const readouts=[
  [28.55,29.91,'500 ÷ 8 = ?'],[30,30.99,'140 − 40 = 100'],[31,31.98,'100 ÷ 8 = 12.5'],
  [32,32.99,'4 × (80 − 62.5) = 70'],[33,33.98,'42.5 + 22.5 + 5 = 70'],[34,35,'500 ÷ 8 = 62.5']]
 for(const [start,end,v] of readouts){
   const u=rise(q,start,end)
   fade(show(q,start,start+.29,end-.27,end),()=>text(v,640,553,33,ink))
   if(q>start&&q<end){
     if(start===32){
        const x=640+480*u
        fade(show(q,start,start+.17,end-.16,end),()=>rect([640,139,x-640,70],gold+'58'))
     }
   }
 }
 fade(show(q,30,30.5,30.91,31),()=>{
   const u=rise(q,30,30.94)
   rect([160,60,960*u,50],gold+'38');edge([160,60,960*u,50],gold,2,[4,7])
   fade(rise(u,.59,.95),()=>text('+100',640,85,27,gold))
 })
 fade(show(q,34,34.42,34.87,35),()=>{
   const u=rise(q,34,34.92)
   ruler(160,160+960*u,146,gold);text('8',640,98,33,gold)
 })
}

// The seventh and eighth seats in the final square keep their original slots.
// The travelling ring is a question; only settled points yield a total.
function missing(p,q){
 const {fade,rect,line,text,name,point,edge}=p
 const rr=labPos(374),move=rise(q,36.05,36.92),back=rise(q,46.13,46.94)
 const original=seats(rr[3],4)[3],origin=[920,150]
 const pin=blend(original,origin,move*(1-back))
 const settled=show(q,39.14,39.91,40.67,41)+show(q,41,41.41,41.78,42)+
             show(q,42,42.19,42.32,42.45)+show(q,42.45,42.82,43.14,43.64)
 const which=q<41?0:q<42?1:q<42.45?2:3
 const r=rr[which],tmp=seats(r,base[which]-(which===3?1:0)+1)
 const target=tmp.at(-1)
 for(const [i,a] of rr.entries()){
   const [x,y,w,h]=a
   rect(a,tones[i]);edge(a,colors[i])
   text(labels[i],x+w/2,y+h*.32,43,colors[i],104)
   const u=rise(q,37+i*.18,37.31+i*.18)*(1-rise(q,38.65,39.05))
   const count=base[i]-(i===3?1:0)
   const old=seats(a,base[i])
   const local=seats(a,count)
   for(let k=0;k<count;k++){
      const a0=blend(old[k],local[k],move*(1-back))
      const a1=which===i?blend(a0,tmp[k],settled):a0
      point(a1,colors[i],11,u)
   }
   fade(u,()=>text(count+' × '+labels[i],x+w/2,y+h*.497,23,colors[i],153))
 }
 {
   const b=move*(1-back),a=blend(pin,target,settled)
   if(settled>0&&settled<1){
     // The ring skirts score labels. Its seat appears only at the landing.
     a[0]=mix(pin[0],target[0],rise(settled,0,.68))
     a[1]=mix(pin[1],target[1],rise(settled,.51,1))
     if(which>=2){a[0]=mix(pin[0],target[0],rise(settled,.36,1));a[1]=mix(pin[1],target[1],rise(settled,0,.52))}
   }
   fade(b,()=>point(a,gold,11,b,true))
   fade(1-b,()=>point(a,wine,11))
   fade(b*(1-rise(settled,0,.22))*(1-rise(back,0,.1)),()=>text('?',a[0],a[1]-38,32,gold))
 }
 fade(show(q,36,36.37,46.35,46.96),()=>name('遺漏一個位置','One lost location',374,555,24,gold))
 fade(show(q,36.82,37.33,38.8,39.02),()=>{
    name('可見的七點','Seven visible dots',920,263,24,quiet)
    const x=rise(q,37.2,38)
    line([762,316],[762+316*x,316],gold,2.6)
    text('20 + 40 + 120 + 240',920,364,31,ink)
    fade(rise(q,38.01,38.79),()=>text('420',920,440,47,gold))
 })
 const row=alternatives[which]
 const boxAlpha=show(q,39.05,39.5,46.7,46.99)
 fade(boxAlpha,()=>{
    const showValue=q<43.3?rise(settled,.5,.97):rise(back,.51,.91)
    fade(showValue,()=>{
      text('420 + '+row.v+' = '+row.total,920,205,32,gold)
      fade(q<41?rise(q,40.01,40.46):1,()=>text(row.total+' ÷ 8 = '+row.mean,920,277,32,wine))
    })
    const advance=[40.46,41.47,42.05,42.62]
    alternatives.forEach((item,i)=>{
      const a=rise(q,advance[i],advance[i]+(i<2?.42:.31))
      const x=738+122*i
      fade(a,()=>{
         line([x,411],[x,391],quiet,2.4)
         point([x,372],wine,13,i===3?back:0,true)
         if(i===3)fade(back,()=>point([x,372],wine,13,back))
         text(item.mean,x,441,29,wine)
      })
    })
    const lit=show(q,43,43.36,45.18,45.77)
    fade(lit,()=>{
      const x=mix(738,1104,rise(q,43,43.94))
      line([x-9,334],[x+9,334],gold,3.2)
      const u=rise(q,44,44.94)
      for(const [i,r] of alternatives.entries())fade(clamp(4*u-i),()=>text('?',738+122*i,295,31,gold))
    })
    fade(show(q,43.37,44,45.05,45.77),()=>name('四個可能的平均分','Four possible means',918,529,24,wine))
    fade(show(q,45,45.46,45.86,46.18),()=>name('原圖在哪裏？','Where is the original?',918,236,27,ink))
 })
 fade(show(q,47.02,47.55,47.91,48.23),()=>{
   const h=rise(q,47,47.99)
   name('模型情境','Model scenario',887,195,28,green)
   p.ruler(718,1056,267,gold,h)
   fade(h,()=>name('本地預測？','Local forecast?',887,344,27,quiet))
 })
 fade(show(q,48.25,48.94,49.16,49.87),()=>{
   const t=rise(q,48.02,48.98)
   p.ruler(162,586,76,gold,t)
   text('> 50  ?',896,263,46,wine)
 })
 fade(show(q,49.07,49.74,49.82,50),()=>{edge([162,297,424,212],gold,4);text('6 / 8',897,346,36,gold)})
}
// The axis keeps identity separate from position. Distinct rows let two
// people share a score without their markers hiding each other.
const sx=v=>602+6*v
function scorePlot(p,{spread=0,left=1,fly=1,emphasis=0,counter=1,pulse=0,loop=0,link=0,mark=0,
                     midpoint=0,numeric=0,highlight=0,focus=0,finish=0,lab=false,ghost=0}={}){
 const {line,text,name,point,edge,fade,ruler,disc}=p
 spread=Math.round(spread*10)/10
 const res=survey({left,spread}),rr=labPos(mix(374,318,fly))
 tiles(p,rr,res.counts,(i,j)=>i===2?emphasis:0)
 const x50=sx(50)
 const above=res.above
 const move=rise(fly,0,.37)
 fade(move,()=>{
    line([sx(0),454],[sx(100),454],ink,2.8)
    for(let v=0;v<=100;v+=10){
      const x=sx(v)
      line([x,454],[x,v%20===0?465:461],ink,2)
      if(v%20===0)text(v,x,485,23,quiet)
    }
    line([x50,109],[x50,128],gold,3.2,[8,8])
    line([x50,168],[x50,454],gold,3.2,[8,8])
    text('50',x50,89,28,gold)
    fade(focus,()=>{
      const X=sx(100)
      p.rect([x50+2,124,(X-x50)*focus,330],wine+'0D')
      ruler(x50+4,X,117,wine,focus)
    })
    fade(ghost,()=>{for(const y of [187,232])point([sx(60),y],grid,11,0,true)})
    fade(midpoint,()=>{
      const xL=sx(60-spread),xR=sx(60+spread)
      line([xL,187],[xR,232],gold,2.6)
      disc([sx(60),209.5],6,gold,paper,2)
      if(abs(spread)>.5){
        line([xL,187],[xL,209.5],gold,1.8,[3,3])
        line([xR,232],[xR,209.5],gold,1.8,[3,3])
        line([xL,209.5],[xR,209.5],gold,1.8,[3,3])
      }
    })
 })
 for(const [i,grp] of res.samples.entries()){
   const src=seats(rr[i],grp.length)
   for(const [j,value] of grp.entries()){
     const dest=[sx(value),i===2?187+j*45:i===1?414:415-38*j]
     const a=blend(src[j],dest,fly)
     if(i===2){a[0]=mix(src[j][0],dest[0],rise(fly,0,.92));a[1]=mix(src[j][1],dest[1],rise(fly,.48,1))}
     const color=colors[i],over=value>50
     const burst=over?pulse:0
     fade(4*fly*(1-fly)*.54,()=>line(src[j],a,color,2,[4,7]))
     fade(link*(i===2?.75:0),()=>{
       line(src[j],[554,437+j*25],color,1.8,[5,8]);line([554,437+j*25],dest,color,1.8,[5,8])
     })
     fade(move,()=>{
       point(a,color,11.5,burst+(i===2?emphasis:0))
       if(i===2)fade(numeric,()=>text(fmt(value),a[0],j===0?149:267,25,color,80))
       fade((over?highlight:0),()=>disc(a,16,'#00000000',gold,2))
     })
   }
 }
 fade(counter,()=>{
    name('格均分 > 50','Square mean > 50',262,53,23,green)
    text(res.seats+' / 8',490,52,31,green,118)
    name('個人分數 > 50','Own score > 50',763,51,23,wine)
    text(above+' / 8',1112,52,32,wine)
 })
 fade(mark,()=>edge([106,297,424,212],gold,3.7))
 fade(loop,()=>{ruler(sx(60-spread),sx(60+spread),303,gold,loop)})
 if(lab){
   text((120/2)+' = ('+(60-spread)+' + '+(60+spread)+') ÷ 2',320,559,27,green)
   text(res.total+' ÷ 8 = '+res.mean,917,559,30,ink)
 }else{
   fade(finish,()=>{
     name('同一幅圖','Same map',318,554,24,green)
     text('60 + 60  =  40 + 80',918,552,31,wine)
   })
 }
}
function scores(p,q){
 const fly=rise(q,50,50.94)*(1-rise(q,59.05,59.96))
 const spread=Math.round(10*(5*rise(q,53,53.93)+5*rise(q,54,54.77)+10*rise(q,56,56.94)))/10
 const reveal=show(q,50.91,51.63,59,59.56),lift=show(q,52,52.62,58.12,58.76)
 const scan=show(q,51,51.54,51.77,52)+show(q,58,58.37,58.83,59)
 scorePlot(p,{fly,spread,counter:reveal,focus:scan,highlight:reveal,
      mark:show(q,51,51.68,52.5,53),midpoint:lift,link:show(q,52,52.47,52.78,53.06),
      emphasis:lift,ghost:show(q,53,53.52,58.2,58.87),numeric:show(q,52.52,53,58.84,59.1),
      pulse:scan,loop:show(q,54.72,55.67,56.41,56.94)})
 const {fade,text,line}=p
 const pair=fmt(60-spread)+' + '+fmt(60+spread)+' = 120'
 for(const [a,b,v] of [[52,52.99,'2 × 60 = 120'],[53,54.99,pair],[55,55.99,'50 = 50'],[56,56.99,pair],[57,58.25,'500 ÷ 8 = 62.5']]){
   fade(show(q,a,a+.4,b-.23,b),()=>text(v,906,553,31,wine))
 }
 fade(show(q,55.37,55.91,56.06,56.35),()=>{
   line([sx(50)-16,199],[sx(50)+16,175],gold,3.7)
 })
 fade(show(q,57,57.61,58.26,58.87),()=>text('120 ÷ 2 = 60',318,552,29,green))
 fade(show(q,59.11,59.91,60.2,60.93),()=>{const t=rise(q,59.38,60);p.ruler(162,374,472,gold,t)})
 fade(show(q,60.01,60.62,60.78,61),()=>text('¾  ?',896,285,62,wine))
}
export function answer(g,L,a,b,c,d){
 const p=pens(g,L),fly=rise(b,0,.92),spread=20*rise(c,0,.87)
 scorePlot(p,{fly,spread,counter:rise(b,.65,1),focus:rise(b,.63,1),midpoint:rise(b,.78,1),
    emphasis:rise(b,.71,1)*(1-rise(d,.15,.93)),numeric:rise(b,.8,1),ghost:rise(c,.17,.7),
    highlight:rise(b,.73,1),finish:rise(d,.08,.79),link:rise(b,.56,1)*(1-rise(c,.3,.92))})
 p.fade(rise(a,.07,.84)*(1-rise(b,0,.49)),()=>{
   p.edge([162,297,424,212],gold,3.7)
   fraction(p,910,308,6,8,wine,['格均分 > 50','Square mean > 50'],rise(a,0,.93),2)
 })
}
export const lab={
 chapter:4,title:['一格分數，兩種人數','One map, two counts'],
 intro:['把座位由 80 分格移到 20 分格。再拉開 60 分格內兩人的分數，留意誰嚴格高於 50。其餘各人都取格內平均分。','Shift seats from 80 to 20, then spread the pair around 60. Who scores strictly above 50? All other readers get their square’s mean.'],
 controls:[
   {key:'left',label:['20 分格的座位數','Seats in the 20 square'],min:1,max:4,step:1,value:defaults.left},
   {key:'spread',label:['兩人各偏離 60 的分數','Points either side of 60'],min:0,max:30,step:1,value:defaults.spread}
 ],
 readout(params){
   const r=survey(params)
   return ['面積平均 50，讀者平均 '+r.mean+'。有 '+r.seats+' 人身處均分超過 50 的格，個人超過 50 分的有 '+r.above+' 人。','Floor mean 50, reader mean '+r.mean+'. '+r.seats+' sit in squares averaging above 50. '+r.above+' score above 50 individually.']
 }
}
export function draw(g,s){
 const p=pens(g,s.lang)
 if(s.params)return scorePlot(p,{...s.params,midpoint:1,numeric:1,highlight:1,focus:1,lab:true})
 const q=offsets[s.chapter]+s.cue+s.u
 if(q<11)return floorScene(p,q)
 if(q<36)return ribbon(p,q)
 if(q<50)return missing(p,q)
 return scores(p,q)
}

