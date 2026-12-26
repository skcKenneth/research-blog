// A vertical caliper measures height. Turn it sideways, and it reads event time.
// The same two plotted paths drive the body, experiment and KC answer.
import {curves,phaseAt,phase,relation,budget,maps,scaling,eps,coord,peaks,gap,measure,verdict,
 unit,mix,bounds,display} from './data-model.mjs'
export const nativePalette=true, offsets=[0,10,16,24,30,38,46,55,60,64]
const {PI,sin,cos,floor,min,max,abs,log10,round}=Math,turn=2*PI
const paper='#FBF6E9',ink='#231F23',ash='#65545A',wine='#7A1E3A',ocean='#00647A',gold='#875607',lilac='#514287',pale='#CABAA6',teal='#086C70'
const D=(u,a,b)=>{let t=unit((u-a)/(b-a));return t*t*(3-2*t)}
const pct=v=>(100*v).toFixed(1)+'%',fmt=v=>v.toFixed(3)
const report=(v,limit)=>{
 const n=v*100
 if(n>.01&&Math.abs(n-limit)<.05&&n!==limit){for(let k=2;k<=6;k++)if(+n.toFixed(k)!==limit)return n.toFixed(k)}
 return display(v)
}
const span=(q,a,b,c,d)=>D(q,a,b)*(1-D(q,c,d))
const go=(q,...keys)=>{
 for(let j=2;j<keys.length;j+=2)if(q<keys[j])return mix(keys[j-1],keys[j+1],D(q,keys[j-2],keys[j]))
 return keys.at(-1)
}
const steps=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const blend=(a,b,u)=>a.map((x,k)=>mix(x,b[k],u))
const add=([a,b],x,y)=>[a+x,b+y]
const arr=(n,f)=>steps(n+1,i=>f(i/n))
const full=curves[1][0],reduced=curves[1][1],base=measure(1,.5)
export const landing=[148,506]
export const lab={
 chapter:9,
 title:['同一對曲線，兩種誤差','Two rulers on the same curves'],
 intro:['選文章的一對示例折線，調整水平線及容差。高度量 τ 從 0 到 6 的最大差，時間量指定高度的相對到達時間差。讀數是公開折線的近似值。','Choose a published pair. Slide the target and set a tolerance. Height uses the largest gap over 0 ≤ τ ≤ 6. Timing compares the two arrivals at the target. Both readings estimate the plotted lines.'],
 controls:[
  {key:'pair',label:['示例折線','Plotted pair'],value:1,options:[[0,'A · 接近','A · Close'],[1,'B · 開場','B · Opening'],[2,'C · 分開','C · Wide gap']]},
  {key:'level',label:['目標高度','Target height'],min:10,max:90,step:1,value:50},
  {key:'limit',label:['容差（高度用百分點，時間用百分比）','Tolerance (points for height, % for time)'],min:1,max:45,step:1,value:5}
 ],
 normalize(p){Object.assign(p,bounds(p))},
 format(k,v){return k==='level'?v+'%':k==='pair'?'ABC'[v]:String(v)},
 readout(p){
  const {pair,level,limit,peak,full,reduced,shift,heightOK,timeOK}=verdict(p)
  const z=a=>a?'合格':'超限',e=a=>a?'passes':'exceeds the limit'
  const a='ABC'[pair],h=report(peak.gap,limit),r=report(shift,limit)
  return [
   a+' 的最大高度差約 '+h+' 個百分點，容差 '+limit+' 個百分點，'+z(heightOK)+'。到達 '+level+'% 時，完整模型約需 '+fmt(full)+'，近似約需 '+fmt(reduced)+'。相對時間差約 '+r+'%，容差 '+limit+'%，'+z(timeOK)+'。判斷使用未取整的折線讀數。',
   a+' has a maximum gap of about '+h+' percentage points. It '+e(heightOK)+' at '+limit+' points. At '+level+'%, full time ≈ '+fmt(full)+', reduced ≈ '+fmt(reduced)+'. Timing error ≈ '+r+'%. It '+e(timeOK)+' at '+limit+'%. Tests use unrounded plot readings.'
  ]
 }
}
function brush(g,lang){
 g.lineJoin='round';g.lineCap='round'
 function fade(a,draw){if(a<=.00001)return;g.save();g.globalAlpha*=unit(a);draw();g.restore()}
 function path(P,c,w=3,dash=[],fill=false){
  if(P.length<2)return
  g.beginPath();g.moveTo(...P[0]);for(let k=1;k<P.length;k++)g.lineTo(...P[k])
  if(fill){g.closePath();g.fillStyle=c;g.fill();return}
  g.setLineDash(dash);g.strokeStyle=c;g.lineWidth=w;g.stroke();g.setLineDash([])
 }
 const line=(p,q,c,w=2,d=[])=>path([p,q],c,w,d)
 const stroke=(P,col,d=0,w=4.6)=>path(P,col,w,d?[13,10]:[])
 const dot=(p,r,c)=>{if(r<=0)return;g.fillStyle=c;g.beginPath();g.arc(...p,r,0,turn);g.fill()}
 const ring=(p,r,c,w=2.6)=>{if(r<=0)return;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(...p,r,0,turn);g.stroke()}
 function pen(p,c=gold,r=7){
  for(const k of [3.25,2.15,1.7])fade(.076,()=>dot(p,r*k,c))
  dot(p,r+2,paper);dot(p,r,c)
 }
 const text=(s,x,y,c=ink,r=29,w=640)=>{
  g.font='600 '+r+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(String(s),x,y,w)
 }
 const pair=(z,e,x,y,c=ink,r=26,w=420)=>{
  if(lang!=='en')text(z,x,y-(lang==='both'?(r+5)/2:0),c,r,w)
  if(lang!=='zh')text(e,x,y+(lang==='both'?(r+5)/2:0),c,r-1,w)
 }
 function bracket(a,b,c=gold,wide=9,t=3.4){
  const [x,y]=b,d=Math.atan2(y-a[1],x-a[0]),v=wide*sin(d),u=-wide*cos(d)
  line(a,b,c,t)
  for(let p of [a,b])line(add(p,v,u),add(p,-v,-u),c,t)
 }
 return {fade,path,line,stroke,dot,ring,pen,text,pair,bracket}
}
// All points on a trace move through the same affine camera map.
function plot(left=148,bottom=506,width=982,height=416,end=6,hi=1){
 const x=t=>left+t*width/end,y=h=>bottom-h*height/hi
 return {x,y,pt:([t,h])=>[x(t),y(h)],right:left+width,top:bottom-height,left,bottom,end,hi,width,height}
}
function axes(b,f,{ticks=[],small=false,labels=1,yhalf=true,showTime=true}={}){
 const {line,text,fade}=b,{x,y,left,bottom,right,top}=f
 line([left,top-6],[left,bottom],ash,1.8);line([left,bottom],[right+6,bottom],ash,1.8)
 fade(labels,()=>{
  text('p',left-37,top-2,ink,30);if(showTime)text('τ',right+28,bottom,ink,30)
  if(!small){
   text('0',left-19,bottom+25,ash,23)
   for(let v of ticks)if(v<=f.end+.00001){
    line([x(v),bottom],[x(v),bottom+7],ash);text(v,x(v),bottom+30,ash,23)
   }
  }
  if(yhalf&&f.hi>=.5)text('½',left-34,y(.5),ash,27)
 })
}
const trace=(p,t)=>[...p.filter(([x])=>x<t),[t,coord(p,t)]]
function drawCurves(b,f,id=1,t=f.end,{heads=false,fill=.16,thick=4.4,reverse=0}={}){
 const {fade,stroke,path,pen}=b,paths=curves[id].map(seq=>trace(seq,min(t,f.end)).map(f.pt))
 fade(fill,()=>path([...paths[0],...paths[1].slice().reverse()],wine,0,[],true))
 for(const i of reverse?[1,0]:[0,1]){
  stroke(paths[i],i?ocean:wine,i,thick)
  if(heads)pen(paths[i].at(-1),i?ocean:wine,6)
 }
}
function vertical(b,f,id,t,n=1){
 const {pen,bracket,line,fade}=b,[a,r]=curves[id].map(p=>f.pt([t,coord(p,t)]))
 const [x]=a
 fade(.56,()=>line([x,f.bottom],a,ash,1.9,[4,6]))
 bracket(a,r,gold,11,3.8)
 pen(a,wine,5*n);pen(r,ocean,5*n)
 return blend(a,r,.5)
}
function first(b,q){
 const {stroke,line,text,pair,pen,bracket,fade,ring,dot}=b
 const U=(a,c)=>D(q,a,c),F=(a,c,d,e)=>span(q,a,c,d,e)
 const zoom=F(2.55,4.18,10.85,11.5),near=F(5.66,6.94,9.88,10.84),fold=U(12,13)
 const end=mix(mix(6,1.3,zoom),.22,near),hi=max(mix(1,.22,near),coord(reduced,end))
 const f=plot(148+111*fold,506-15*fold,982*(1-fold),416*(1-fold),end,hi)
 const {x,y,left,right,bottom}=f
 const guide=F(1.8,2.43,5.53,5.92),a=mix(.015,6,U(0,1.79)**1.84)
 fade(1-U(12,12.61),()=>axes(b,f,{ticks:zoom===0?[1,2,3,4,5,6]:near===1?[.05,.1,.15,.2]:zoom===1&&near===0?[.25,.5,.75,1,1.25]:[],yhalf:q<6||q>10.91,labels:1-F(5.95,6.17,6.81,7.03)-F(9.87,10.05,10.83,11.05)}))
 fade(1-U(12.72,13),()=>drawCurves(b,f,1,a,{heads:q<2,fill:.12+.18*near}))
 fade(1-U(.06,.56),()=>pen(landing,gold,8))
 fade(F(1.4,1.81,2.19,2.58),()=>ring([x(a),y(coord(full,a))],15+18*U(1.4,2.58),gold,2))
 fade(guide,()=>{
  const cy=y(.5),p=x(base.reduced),z=x(base.full)
  line([left,cy],[mix(left,right,U(1.76,2.85)),cy],gold,2.8,[7,6])
  fade(U(2.22,2.52),()=>{
   for(const [t,c] of [[p,ocean],[z,wine]]){line([t,cy],[t,bottom],c+'88',2,[4,6]);pen([t,cy],c,6.7)}
   bracket([p,cy+39],[z,cy+39],gold,6.3)
  })
  fade(F(2.9,3.46,4.17,4.63),()=>text('Δτ ?',z+105,cy+41,gold,36))
  fade(F(3.86,4.42,5.47,5.86),()=>{
   line([p-5,cy-9],blend([p-5,cy-9],[p-105,cy-105],U(3.82,4.61)),ocean);line([z+5,cy+10],blend([z+5,cy+10],[z+103,cy+104],U(4.21,5.15)),wine)
   pair('降階','Reduced',p-172,cy-143,ocean,28)
   pair('完整','Full',z+156,cy+144,wine,28)
  })
 })
 fade(F(5.36,5.88,6.44,6.82),()=>{
  const t=mix(base.full,0,U(5.32,6.66))
  if(t<=end)vertical(b,f,1,t)
 })
 fade(F(6.75,7.43,9.86,10.34),()=>{
  const p=[left,bottom],v=U(6.71,7.91),r=U(7.9,9.51)
  line(p,[left+335*v,bottom],wine,5.3);pen([left+335*v,bottom],wine,6.3)
  const t=.098*r
  line(p,[x(t),y(t)],ocean,4);pen([x(t),y(t)],ocean,6.2)
  text("p′(0) = 1.5 c(0)",386,121,ink,34)
  fade(U(7,7.6),()=>text("c = 0    ⇒    p′ = 0",746,465,wine,31))
  fade(U(8,8.64),()=>text(r>.48?"c = ⅔    ⇒    p′ = 1":"c = ⅔",391,187,ocean,31))
  fade(U(8.5,9.4),()=>{
   const u=x(t),h=y(t);line([left,h],[u,h],ocean,2,[5,5]);line([u,h],[u,bottom],ocean,2,[5,5])
  })
 })
 fade(F(10.4,10.94,12.1,12.51),()=>{
  const t=min(end,6*U(10.35,12.08))
  if(t>0)vertical(b,f,1,t)
  text('0 ≤ τ ≤ 6',851,396,gold,34)
 })
 fade(U(12.1,12.81),()=>pen(blend([f.right,f.top],[259,491],fold),gold,8))
}


// The same three sheets stack, turn, and release their twenty-seven plotted markers.
const hues=[wine,lilac,ocean]
const tone=(i,c=wine)=>c+Math.round(47+208*i/15).toString(16).padStart(2,'0')
const xy=(x,y,z,r,vertical=0)=>[r[0]+x*r[2]+z*r[4],r[1]-y*r[3]-z*r[5]-x*vertical]
function plane(b,r,metric,{amount=1,sweep=10}={}){
 const {dot,ring,fade,line}=b
 for(let j=0;j<=8;j++)for(const y of [0,1]){
  const a=xy(y?0:j,y?j:0,0,r),t=xy(y?8:j,y?j:8,0,r)
  fade(.47,()=>line(a,t,pale,1.1))
 }
 for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){
  const p=xy(i,j,0,r),val=maps[metric][j][i],glide=D(sweep,i*.8+j*.2-.2,i*.8+j*.2+1.4)
  const a=amount*glide,d=mix(5,8+val*.39,a),ink=metric?ocean:wine
  dot(p,d+1,paper);fade(1-a,()=>ring(p,d*.92,ash,2))
  fade(a,()=>dot(p,d,tone(val,ink)))
 }
}
function atlas(b,q){
 const {fade,text,pair,ring,pen,line,dot,bracket}=b
 const U=(a,c)=>D(q,a,c),F=(a,c,d,e)=>span(q,a,c,d,e)
 const stack=F(14.9,15.98,16.04,16.98)+F(21,21.99,23.87,24.61)
 const aside=F(16.21,17.02,20.95,21.74)
 const lifted=U(24.11,25.08)
 const count=U(21.12,22.2)
 const r=[259+399*aside+mix(47,-40,count)*stack,491-18*stack,82-23*aside-stack*(16+12*count),48-9*stack,108,66]
 const h=xy(0,0,0,r),a=xy(8,0,0,r),s=xy(0,8,0,r)
 const label=1-U(23.92,24.52)
 fade(label,()=>{
  const px=mix(0,8,U(13,13.91)),py=8*U(13.91,14.94)
  for(const z of [-1,1])fade(stack,()=>{
   for(let i=0;i<9;i++){
    line(xy(i,0,z,r),xy(i,8,z,r),ocean+'39',1.3)
    line(xy(0,i,z,r),xy(8,i,z,r),ocean+'39',1.3)
    for(let j=0;j<9;j++){
     const p=xy(i,j,z,r)
     fade(.76,()=>{dot(p,5.5,paper);ring(p,5.5,ocean,2)})
    }
   }
   for(const x of [0,8])for(const y of [0,8])line(xy(x,y,0,r),xy(x,y,z,r),gold+'88',1.3,[4,6])
  })
  if(q<15){
   line(h,xy(px,0,0,r),pale);pen(xy(px,0,0,r),gold,7)
   for(let i=0;i<=8;i++)if(i<=px+.0001){
    line(xy(i,0,0,r),xy(i,py,0,r),pale)
    for(let j=0;j<=py;j++)ring(xy(i,j,0,r),6.5,ash,2.3)
    fade(U(13.88,14.03),()=>pen(xy(i,py,0,r),ocean,5.5))
   }
  } else plane(b,r,0,{amount:U(19.2,20.34),sweep:10*U(19.1,21)})
  fade((1-stack)*U(13.02,13.66),()=>{
   text('ε',a[0]+46,a[1]+11,ink,31)
   text('0.002',h[0],h[1]+33,ash,22)
   fade(U(13.65,14.03),()=>text('0.60',a[0],a[1]+33,ash,22))
  })
  fade((1-stack)*U(14,14.4),()=>{
   text('σ',s[0]-43,s[1]-32,ink,30)
   text('0.05',h[0]-53,h[1],ash,22);text('20',s[0]-48,s[1],ash,22)
  })
  fade(F(14.98,15.42,16.08,16.59),()=>{
   text('9 × 9 × 3 = 243',1085,328,ink,30)
   for(let z=-1;z<=1;z++){
    const p=xy(8,8,z,r)
    line(p,[1001,150-66*z],pale,1.5,[4,6]);text('ρ = '+[.1,1,10][1+z],1084,150-66*z,z===0?wine:ocean,26)
   }
  })
  fade(F(16.44,17,20.65,21.15),()=>text('ρ = 1',(h[0]+a[0])/2,547,ink,27))
  fade(F(16.93,17.58,19.96,20.36),()=>{
   const f=plot(105,423,400,245,2,1),t=go(q,17,.01,18,.43,18.62,1.52,19.56,base.peak.time,20.68,2)
   axes(b,f,{small:true});drawCurves(b,f,1,f.end,{fill:.25})
   for(let j=0;j<39;j++){
    const x=j*.05
    if(x<t)fade(.52,()=>line(...curves[1].map(p=>f.pt([x,coord(p,x)])),gold,1.8))
   }
   const p=vertical(b,f,1,t)
   fade(U(17.35,17.96),()=>text('|Δp|',p[0]+55,p[1]+57,gold,29))
   fade(U(18.53,19.34),()=>text('E = max |Δp|',303,108,wine,33))
   pair('量度示意','Ruler sketch',305,524,ash,23)
  })
  fade(F(20.32,20.56,20.96,21.23),()=>{
   const y=321
   for(let j=0;j<=15;j++)dot([194+j*20,y],5+j*.35,tone(j))
   pair('最大差距增加','Increasing gap',347,245,wine,25)
  })
  fade(U(21.28,21.91),()=>{
   text('9 × 9 × 3',1018,134,ink,33)
   fade(U(21.93,22.43),()=>{text('min E ≈ 0.00054',1018,222,ocean,31);line([897,256],[897+242*U(21.93,22.93),256],ocean,2.1)})
   fade(U(22.9,23.36),()=>text('max E ≈ 0.2662',1018,300,wine,33))
   fade(U(23.12,23.74),()=>{
    const pts=[-1,0,1].map(z=>xy(8,0,z,r))
    for(let j=0;j<3;j++)ring(pts[j],6+11*U(23+.23*j,23.53+.23*j),gold)
    line(pts[2],[851,398],gold,1.8,[5,5])
    text('ε = 0.60',983,391,gold,29);text('σ = 0.05',983,440,gold,29)
   })
  })
 })
 if(q<23.89)return
 // Three marked rows become the publicly plotted error curves. Expand the selected column about its own logarithmic centre.
 const magnify=U(26.41,27.46),start=U(24.12,25.36),shrink=U(29.87,30.73)
 const col=go(q,24.79,8,26.03,0,26.8,5)
 const logX=i=>166+104*i
 const logY=e=>483-134*(log10(e)+3)
 const lensY=e=>295-1480*log10(e/.027)
 const marker=(i,j)=>{
  const e=scaling[j][i]
  const a=xy(i,4*j,0,r),z=[logX(i),logY(e)]
  const t=blend(a,z,lifted)
  return blend(t,[496,lensY(e)],magnify*(i===5?1:0))
 }
 fade(1-shrink,()=>{
  fade(start*(1-D(magnify,0,.75)),()=>{
   line([166,68],[166,520],ash)
   line([166,520],[1048,520],ash)
   for(const v of [.001,.01,.1]){const y=logY(v);line([166,y],[1035,y],pale,1.3,[5,5]);text(v,103,y,ash,23)}
   text('E',116,59,wine,29);text('ε',1097,520,ink,29)
   for(const i of [0,5,8])text(eps[i].toFixed(3),logX(i),553,ink,23)
   const x=logX(col)
   fade(U(24.77,25.2),()=>line([x,76],[x,520],gold,2.4,[5,6]))
   for(let j=0;j<3;j++){
    const h=marker(8,j)
    const p=[1095,74+j*51]
    line(h,[1032,p[1]],hues[j],1.5)
    text('σ = '+[.05,1,20][j],1121,p[1],hues[j],24)
   }
  })
  for(let j=0;j<3;j++){
   fade(start*(1-D(magnify,0,.74)),()=>{
    for(let i=0;i<8;i++)line(marker(i,j),marker(i+1,j),hues[j],2.9)
   })
   for(let i=0;i<9;i++){
    if(i!==5&&magnify>=.94)continue
    const p=marker(i,j)
    fade(U(23.95+.056*i,24.32+.056*i)*(i===5?1:1-D(magnify,0,.94)),()=>{
     dot(p,9.3,paper);dot(p,6.7,hues[j])
     const d=U(24.78,25.26)*max(0,1-abs(i-col))
     fade(d,()=>ring(p,9+5*d,hues[j],2.1))
    })
   }
  }
  fade(D(magnify,.62,1),()=>{
   line([496,102],[496,496],pale,1.6,[4,6])
   text('ε ≈ 0.071',494,53,ink,30)
   for(let j=0;j<3;j++){
    const p=marker(5,j)
    text('σ = '+[.05,1,20][j],331,p[1],hues[j],28)
    fade(1-U(30.08,30.38),()=>text((100*scaling[j][5]).toFixed(2)+' pp',640,p[1],hues[j],28))
   }
   const y=lensY(.03)
   fade(U(27.25,27.8),()=>{
    const end=220+615*U(27.16,28.04)
    line([220,y],[end,y],gold,3,[7,6]);pen([end,y],gold,5)
    text('3 pp',906,y,gold,33)
   })
   fade(F(27.93,28.36,28.95,29.15),()=>{
    const a=marker(5,1),c=marker(5,2),u=U(28,28.78)
    bracket([784,a[1]],[784,mix(a[1],c[1],u)],ocean,7,2.6)
    pair('低於上限','Within limit',949,370,ocean,27)
   })
   fade(F(29.09,29.68,29.93,30.17),()=>{text('ε < 0.1',962,368,ink,35);line([831,399],[831+262*U(29.13,29.82),399],ink,2);text('?',962,444,gold,47)})
  })
 })
}


function examples(b,q){
 const {fade,line,text,pair,pen,bracket,ring,dot}=b
 const U=(a,c)=>D(q,a,c),F=(a,c,d,e)=>span(q,a,c,d,e)
 const enter=U(30,30.94),flip=U(38.53,39.32)
 const crop=F(37.54,39.23,42.76,43.69),side=F(43.91,44.84,46,46.9)
 const f=plot(148-31*side,506-68*side,982-536*side,416-138*side,mix(6,1.38,crop),1)
 const {x,y,left,right,bottom,top}=f
 const axesStart=U(30.36,31.13)
 fade(axesStart,()=>axes(b,f,{small:side>0,ticks:crop===0?[1,2,3,4,5,6]:crop===1?[.25,.5,.75,1,1.25]:[]}))
 // The three schematic letter tokens are separate examples, never row identifiers.
 fade(F(30,30.43,37.73,38.52),()=>{
  for(let j=0;j<3;j++){
   const R=[840,930,1020][j],p=blend([280+316*j,564],[R,274],enter)
   const a=[F(30.98,31.83,32.78,33.32),F(32.75,33.24,33.8,34.3),U(33.86,34.51)][j]
   fade(.53+.47*a,()=>{text('ABC'[j],...p,ink,31);ring(p,27,ash,2)})
   fade(a,()=>ring(p,30,gold,3.8))
   fade(F(30.63,30.98,31.28,31.99),()=>line([left,bottom],add(p,-18,22),pale,1.85,[5,7]))
  }
 })
 for(const [id,start,a,c] of [[0,30.66,32.76,33.44],[1,32.83,33.84,34.56],[2,33.95,37.91,38.69],[1,37.94,90,91]]){
   const alpha=F(start,start+.32,a,c)
   fade(alpha,()=>{
    const t=6*U(start,start+(id===0?1.35:.79))**1.8
    drawCurves(b,f,id,t,{heads:t<f.end,fill:id===0?.13:.23})
   })
 }
 fade(F(30.84,31.15,31.53,31.89),()=>pair('公開折線','Plotted lines',934,461,ash,27))
 for(const [id,a,d] of [[0,31.42,33.05],[1,32.9,34.12],[2,34.31,38.14]]){
  const alpha=F(a,a+.42,d-.33,d)
  fade(alpha,()=>{
   const target=peaks[id].time,t=id===0?mix(.13,target,U(a,32.7)):id===1?go(q,a,.33,33.55,target,34.15,5.59):go(q,a,.08,35.3,target,36.25,6,37.07,6,38,target)
   const p=vertical(b,f,id,t,.9)
   const live=gap(curves[id],t),v=id===2&&q>35.38?live:peaks[id].gap
   fade(U(a+.18,a+.66),()=>{
    const lbl=id===2&&q>35.38?'|Δp| ≈ ':'E ≈ '
    text(lbl+display(v)+' pp',930,395,wine,35)
   })
   fade(F(36.55,36.95,37.26,37.66),()=>{
    const m=go(q,36.55,0,36.95,1,37.25,1,37.66,0)
    const h=peaks[id].time,a=curves[id].map(s=>f.pt([h,coord(s,h)]))
    bracket(a[0],a[1],gold,10)
    line(blend(...a,.5),[489,307],gold,2,[7,6]);text('≈ 23.2 pp',589,309,gold,30)
    ring(p,14+10*m,ocean)
   })
  })
 }
 fade(F(37.93,38.29,38.85,39.39),()=>{
  const v=U(38.11,39.27),t=mix(peaks[1].time,(base.reduced+base.full)/2,v)
  const p=[x(t),mix(.5*(y(coord(full,t))+y(coord(reduced,t))),y(.5),v)],d=76+62*v
  const e=PI/2*(1-v)
  bracket(add(p,-d*cos(e),-d*sin(e)),add(p,d*cos(e),d*sin(e)),gold,10,3)
 })
 const end=mix(left,right,U(38.5,39.73)),v0=x(base.reduced),v1=x(base.full)
 fade(F(38.72,39.35,42.64,43.14),()=>{
  line([left,y(.5)],[end,y(.5)],gold,2.4,[5,6])
  for(const [i,t,c] of [[0,v0,ocean],[1,v1,wine]]){
   const u=U(39.14+i*.88,39.91+i*.88)
   fade(u,()=>{
    const p=[t,y(.5)],tail=add(p,0,u*(bottom-p[1]))
    line(p,tail,c+'99',2.2,[5,5]);pen(p,c,7.3)
    const left=i?-1:1
    line(p,add(p,-left*107,-left*77),c)
    text(fmt(i?base.full:base.reduced),t-left*159,y(.5)-left*103,c,29)
   })
  }
  fade(U(40.52,41.04),()=>bracket([v0,y(.5)+42],[v1,y(.5)+42],gold,9))
  fade(U(41,41.46),()=>{
   const p=[182,71],w=340*U(41.02,42.65),z=add(p,w,0),k=add(p,w*(1-base.shift),0)
   line(p,z,wine,9);line(k,z,gold,11);dot(k,6,paper)
   text('|Δτ| / τ',324,120,gold,30)
   fade(U(41.88,42.48),()=>text('≈ '+pct(base.shift),457,119,wine,33))
  })
 })
 fade(F(42.91,43.21,43.92,44.16),()=>{
  const h=.24+U(43.05,43.94)*.65
  const t0=coord(full,h,1),t1=coord(full,h+.05,1),p=[x(t0),y(h)],z=[x(t1),y(h+.05)]
  line(p,[z[0],p[1]],gold,3.9);line([z[0],p[1]],z,gold,3.9)
  pen(p,gold,6);pen(z,gold,6)
  text('Δp = 0.05',811,346,ink,31)
  text('Δτ ≈ '+fmt(t1-t0),761,407,gold,30)
 })
 fade(D(side,.04,.9)*side,()=>{
  const r=[714,489,54,47,0,0]
  const p=xy(8,8,0,r),t=xy(0,8,0,r)
  for(let j=0;j<9;j++)for(let i=0;i<9;i++){
   const u=D(q,44.09+.06*(i+j),44.45+.06*(i+j))
   const v=blend([right,y(.5)],xy(i,j,0,r),side)
   const radius=side*(5+maps[0][j][i]*.54)
   dot(v,radius,tone(maps[0][j][i]))
   fade(u,()=>{dot(v,radius+.5,paper);dot(v,side*(5+maps[1][j][i]*.54),tone(maps[1][j][i],ocean))})
  }
  fade(U(44.45,45),()=>{
   text('σ',t[0]-48,t[1],ink,28);text('ε',p[0]+46,r[1],ink,30)
   text('ρ = 1',932,543,ink,26)
   text('E₅₀',929,51,ocean,33)
   ring(p,18+6*sin(q*5),gold)
   line([left,y(.5)],[right,y(.5)],gold,2.4,[5,5])
   for(const x of [v0,v1])pen([x,y(.5)],gold,4)
   pair('相對時間誤差','Relative time error',346,522,ocean,25)
   // Moving scale key belongs only to this map.
   for(let j=0;j<16;j++)dot([175+18*j,95],6,tone(j,ocean))
   pen([175+270*U(44.95,46.38),95],gold,5)
  })
 })
}
// Re-express the phase trace using its own mass-balance output. Match BOTH ends
// of the morph to public paths via linear interpolation in p, not by vertex index.
const fullPhase=phase.map(p=>[...p,budget(p)[2]])
const morph=(id,h)=>{
 const p=1-h
 if(id)return [p,relation(p)]
 const index=fullPhase.findIndex(w=>w[2]>=h)
 if(index<1)return h>0?phase.at(-1):phase[0]
 const a=fullPhase[index-1],z=fullPhase[index]
 return blend(a,z,(h-a[2])/(z[2]-a[2])).slice(0,2)
}
const morphs=curves[1].map((path,i)=>[...new Set([...path.map(p=>p[1]),...fullPhase.map(p=>p[2]),...arr(90,u=>u)])].sort((a,b)=>a-b).map(h=>[[coord(path,h,1),h],morph(i,h)]))
function turnPlane(b,q){
 const {fade,line,stroke,pen,text,pair,dot,ring,bracket}=b
 const U=(a,c)=>D(q,a,c),F=(a,c,d,e)=>span(q,a,c,d,e)
 const motion=U(46.87,47.95),lift=U(54.84,55.91),turn=U(56.94,57.49)
 const g=plot(),f=plot(180,503-88*lift,843,415-74*lift,1,.72)
 const B=blend([g.left,g.bottom],[f.left,f.bottom],motion),L=blend([g.left,g.top],[f.left,f.top],motion),R=blend([g.right,g.bottom],[f.right,f.bottom],motion)
 const paths=morphs.map(z=>z.map(([a,b])=>blend(g.pt(a),f.pt(b),motion)))
 fade(1-turn,()=>{
  fade(U(46.98,47.03)*(1-U(47.06,47.24)),()=>axes(b,g,{ticks:[1,2,3,4,5,6]}))
  fade(U(46.97,47.32),()=>{line(B,L,ash);line(B,R,ash)})
  fade(U(47.51,47.99),()=>{
   text('s',f.right+36,f.bottom,ink,31);text('c',f.left-34,f.top,ink,31)
   text('0',f.left-16,f.bottom+26,ash,22)
   text('1',f.right,f.bottom+28,ash,23)
   text('⅔',f.left-60,f.y(2/3)+10,ash,26)
  })
  const fill=1-U(46.96,47.75)
  fade(fill*.23,()=>b.path([...paths[0],...paths[1].slice().reverse()],wine,0,[],true))
  const start=F(47.43,48.37,50.22,52.1)
  for(let j=0;j<=1;j++){
   const a=mix(1,j?.24:.16,start)
   fade(a,()=>stroke(paths[j],j?ocean:wine,j))
   fade(F(46.86,47.34,47.76,48.03),()=>pen(paths[j][0],j?ocean:wine,7.5))
  }
  if(q<47.22)return
  const axis=s=>f.pt([s,relation(s)]),z=axis(1),v=f.pt([1,0]),a=U(49,49.91)
  fade(U(48.69,49.48),()=>{
   stroke(arr(100,u=>axis(u*a)),ocean,1,4.4)
   fade(1-U(49.84,50.24),()=>pen(axis(a),ocean,7))
   fade(F(48.88,49.33,51.17,51.68),()=>{
    text('c = 2s / (1 + 2s)',546,407,ocean,31)
    line([621,371],add(axis(.53),0,10),ocean,1.6,[5,6])
   })
  })
  const u=go(q,47.2,0,50.13,0,50.98,4/53,51.91,9/53,53.15,30/53,53.95,45/53,54.88,9/53,55.7,4/53,56.95,38/53,57.94,1)
  const state=phaseAt(u),p=f.pt(state),target=axis(state[0])
  fade(U(47.71,48.03),()=>{
   const piece=[...phase.slice(0,floor(u*(phase.length-1))+1),state].map(f.pt)
   stroke(piece,wine,0,5.3)
   fade(F(47.98,48.39,48.94,49.37),()=>{line(add(v,-183*U(47.91,48.92),-86*U(47.91,48.92)),v,wine,1.9);text('(1, 0)',v[0]-217,v[1]-111,wine,31)})
   fade(F(49.91,50.29,50.84,51.22),()=>{
    line(v,z,ocean,2.3,[6,6]);pen(z,ocean,6.4);text('⅔',1107,z[1],ocean,31)
   })
   fade(F(50.85,51.35,51.97,52.38)+F(54,54.49,54.94,55.42),()=>{
    line(p,[p[0],f.bottom],gold,1.9,[4,5])
    bracket([p[0],f.bottom-34],[v[0],f.bottom-34],gold,8)
    text('Δs',(p[0]+v[0])*.5,f.bottom-77,gold,29)
   })
   fade(F(52.04,52.53,54.01,54.28),()=>{
    line([p[0],f.bottom],target,ocean,1.7,[5,4]);line([f.left,p[1]],p,wine,1.7,[5,4])
    ring(target,15,ocean,3)
    text('s ≈ '+state[0].toFixed(2),845,395,wine,30)
    text('c ≈ '+state[1].toFixed(2),845,449,ocean,30)
   })
   fade(F(54.98,55.44,57.21,57.76),()=>{
    const [s,w,h]=budget(state)
    text('s + 0.15 c + p = 1',592,354,ink,34)
    line(p,[f.x(s),f.bottom+96],gold,1.6,[5,6])
   })
   pen(p,wine,7)
  })
 })
 fade(F(54.94,55.68,57.17,57.66),()=>{
   const t=go(q,54.88,9/53,55.7,4/53,56.95,38/53,57.94,1)
   const [s,w,h]=budget(phaseAt(t)),x=f.x,y=mix(f.bottom,f.bottom+96,lift)
   line([x(0),y],[x(1),y],pale,14)
   let sum=0
   for(const [val,col] of [[s,wine],[w,gold],[h,ocean]]){
     line([x(sum),y],[x(sum+=val),y],col,14)
   }
   for(const v of [0,s,s+w,1])dot([x(v),y],3.8,paper)
   fade(U(55.55,55.98),()=>{
    text('s',f.x(s/2),y+44,wine,26)
    if(w>.049)text('0.15c',f.x(s+w/2),y+44,gold,23)
    if(h>.1)text('p',f.x(1-h/2),y+44,ocean,26)
   })
 })
}


function sampled(b,q){
 const {fade,text,line,dot,pen,ring,pair,bracket,stroke}=b
 const U=(a,d)=>D(q,a,d),F=(a,c,d,e)=>span(q,a,c,d,e)
 const start=U(57.16,57.78),slide=U(59.16,59.7),closing=U(59.92,60.87),visit=U(63.38,64.32)
 const r=[211,489,82,48,0,0],end=[135,488]
 const rot=F(58.04,58.57,58.83,59.26)
 const f=plot(mix(180,148,start),mix(510,506,start),mix(843,982,start),416)
 const row=t=>[f.x(t*6),f.bottom]
 fade(start*(1-D(closing,.1,.76)),()=>{
  line(row(0),row(1),ash,2)
  text('τ',f.right+28,f.bottom,ink,30)
  for(let j=0;j<120;j++){
   const v=j/119,x=f.x(6*v),d=U(57.02+j/248,57.3+j/248)
   fade(d*(1-slide),()=>{
    line([x,f.bottom-8],[x,f.bottom+8],ash,1.4)
    dot([x,f.bottom],2.8,gold)
    line([x,f.bottom-8],[x,mix(f.bottom-8,145,start)],pale+'50',1.1)
   })
  }
  // Abstract sampling sketch. Two neighbouring samples need not reveal an interior maximum.
  fade(F(57.29,57.8,58,58.45),()=>{
   const u=U(57.1,58.39)
   for(const [y,c] of [[233,wine],[341,ocean]]){
    line([f.left,y],[f.right,y],c,1.4)
    for(let j=0;j<=119*u;j++)dot([f.x(6*j/119),y],3,c)
    pen([f.x(6*u),y],c,6.4)
   }
   pair('共同時刻','Shared times',640,133,ink,28)
  })
  fade(F(57.9,58.43,58.98,59.36),()=>{
   const p=row(59/119),v=row(60/119),z=blend(add(p,0,-78),[362,293],rot),a=blend(add(v,0,-78),[920,293],rot)
   line(p,z,gold,1.6);line(v,a,gold,1.6)
   line(z,a,pale,2.2,[5,4])
   stroke(arr(54,t=>add(blend(z,a,t),0,-115*rot*sin(t*PI)**2)),wine)
   pen(z,gold,6);pen(a,gold,6)
   text('120',602,556,ink,29)
   pair('示意','Sketch',1069,160,ash,23)
  })
  fade(slide,()=>{
   axes(b,f,{ticks:[1,2,3,4,5,6],showTime:false});drawCurves(b,f)
   const v=6*U(59.14,60.07)**2
   for(const p of full)if(p[0]<v)dot(f.pt(p),4.4,wine)
   pen(f.pt([v,coord(full,v)]),gold,6)
   pair('折點','Plotted vertices',783,367,wine,28)
  })
 })
 if(q<59.72)return
 for(let j=0;j<9;j++)for(let i=0;i<9;i++){
   const a=xy(i,j,0,r)
   const x=6*(j*9+i)/80
   const p=blend(blend(f.pt([x,coord(full,x)]),a,closing),end,visit)
   fade(U(59.75,60.31)*(1-U(64,64.32)),()=>{
    const level=maps[0][j][i]
    dot(p,mix(3,8+.33*level,closing),tone(level))
   })
 }
 fade(F(60.13,60.76,63.31,63.69),()=>{
  const x=xy(8,0,0,r),y=xy(0,8,0,r),a=xy(0,0,0,r)
  line(add(a,0,26),add(x,0,26),ash)
  line(add(y,-26,0),add(a,-26,0),ash)
  text('σ',y[0]-24,y[1]-41,ash,30);text('ε',x[0]+45,a[1]+25,ash,30)
  const h=8*U(60.26,62.12),w=round(h)
  for(let j=0;j<=8;j++)fade((1-visit)*max(0,1-abs(j-h)),()=>{for(let u=0;u<9;u++)ring(xy(j,u,0,r),16,gold,2)})
  fade(F(60.21,60.72,61.1,61.51),()=>{text('ρ = 1',1061,212,ink,33);text('9 × 9',1061,293,wine,30)})
  fade(F(61.14,61.63,62.12,62.66),()=>{
   const nx=w===8?8:w+1,prev=nx-1
   bracket([xy(prev,0,0,r)[0],538],[xy(nx,0,0,r)[0],538],gold)
   text('ε × 2.04',1061,326,gold,30)
  })
  fade(F(62.1,62.69,63.3,63.81),()=>{
   line([x[0]+28,x[1]],[885+225*U(62,62.9),x[1]],ash,1.9,[4,6])
   const v=U(62.01,62.85)
   for(let i=1;i<=3;i++)fade(D(v,(i-1)/4,i/4+.14),()=>{ring(add(x,82*i,0),13,ash);text('?',x[0]+82*i,x[1]-57,ash,32)})
  })
  fade(U(62.93,63.44),()=>{
   text('c ≈ σs / (1 + σs)',1055,246,ocean,29,311)
   const u=U(62.98,63.94)
   line([915,280],[915+275*u,280],ocean,2)
  })
 })
}
// Both calipers share one pair. The reading at right is expressed in the
// correct units for its own denominator. In the lab, both verdicts update live.
export const finalPose=[135,488]
export function readers(g,lang,o){
 const b=brush(g,lang)
 const {fade,line,pen,pair,text,dot,ring,bracket}=b
 const {id=1,h=.5,limit=5,entrance=1,explain=1,compare=1,show=1,mark=1,lit=0,shrink=0}=o
 const m=measure(id,h),peak=m.peak
 const f=plot(135,488,591,364,max(1.47,1.21*m.full),1)
 const {x,y,pt,bottom,left,right}=f
 const win=100*peak.gap,delay=100*m.shift
 const upper=100*max(peak.gap,m.shift,limit/100,.083)*1.17
 const ruler=(value,pos,c,moment,on,n)=>{
  let full=307,xx=850
  const t=xx+full*value/upper,v=xx+full*limit/upper
  const color=value<=limit?teal:wine
  const z=n?'相對時間差':'最大高度差',e=n?'Timing error':'Maximum gap'
  pair(z,e,1002,pos-86,c,27,345)
  line([xx,pos],[xx+full,pos],pale,2.4)
  const tip=mix(xx,t,moment)
  line([xx,pos],[tip,pos],c,10)
  pen([tip,pos],c,5.9)
  fade(compare,()=>{
   line([v,pos-19],[v,pos+22],gold,3.1)
   dot([v,pos-19],4.1,gold)
  })
  let suffix=n?'%':' pp'
  let read=report(value/100,limit)+suffix
  const result=mark?' '+(value<=limit?'≤':'>')+' '+Number(limit.toFixed(1))+suffix:''
  text((value<.01?'':'≈ ')+read+result,1002,pos+49,mark?color:c,28,388)
 }
 fade(entrance,()=>{
  axes(b,f,{small:true,yhalf:false})
  line([left,y(h)],[right,y(h)],gold,2.1,[5,6])
  text(round(100*h)+'%',left-51,y(h),gold,25)
  drawCurves(b,f,id,f.end*entrance,{fill:.23})
  text('ABC'[id],left+31,69,ink,33)
  ring([left+31,69],26,ash,2)
  text('max |Δp|  ·  0 ≤ τ ≤ 6',533,65,ash,26)
  text('0',left-17,bottom+26,ash,22)
  text(Number(f.end.toFixed(2)),right,bottom+30,ash,22)
  // A horizontal caliper connected to the actual intersections.
  const pa=[x(m.full),y(h)],pb=[x(m.reduced),y(h)]
  fade(explain,()=>{
   const [a,r]=curves[id].map(p=>pt([peak.time,coord(p,peak.time)]))
   bracket(a,r,wine,11,3.8)
   const cen=blend(a,r,.5)
   dot(cen,5.3,wine)
   fade(.58,()=>line(add(cen,9,-2),[816,214],wine,1.7,[5,5]))
   if(lit>0)ring(cen,8+21*lit,wine,2.4)
   fade(show,()=>ruler(win,214,wine,show,compare,0))
  })
  fade(compare,()=>{
   bracket(pb,pa,ocean,9,4)
   const p=blend(pa,pb,.5)
   fade(.68,()=>line(add(p,3,7),[816,454],ocean,1.7,[5,5]))
   for(const [j,a] of [pa,pb].entries()){
    const c=j?ocean:wine
    line(a,[a[0],bottom],c+'78',2,[4,6])
    pen(a,c,5.2)
   }
   if(shrink>0)ring(p,9+18*shrink,ocean,2.4)
   fade(show,()=>ruler(delay,454,ocean,show,compare,1))
  })
  fade(compare,()=>{
   text('τ ≈ '+fmt(m.reduced),300,560,ocean,27)
   text('τ ≈ '+fmt(m.full),563,560,wine,27)
   line([173,560],[222,560],ocean,3.8,[7,5]);line([439,560],[487,560],wine,3.8)
  })
 })
}
function ready(g,s,q,b){
 const start=D(q,63.61,64.4)
 const h=go(q,64,.36,64.68,.5,65.85,.9,66.97,.9,67.74,.5)
 const limit=go(q,65.97,5,66.72,10,67,10,67.63,5)
 const board=span(q,64.18,64.82,66.87,67.34)
 const mystery=D(q,66.95,67.51)
 const a=span(q,67.11,67.76,68.17,68.72),c=D(q,68,68.83)
 readers(g,s.lang,{h,limit,entrance:start,show:board,compare:D(q,64.02,64.67),lit:a,shrink:c})
 const {fade,text,line,ring,dot}=b
 fade(mystery,()=>{
  for(const [i,d] of [D(q,67.11,67.79),D(q,67.98,68.9)].entries()){
   const y=214+240*i
   fade(d,()=>{
    line([850,y],[1157,y],pale,2.8)
    const x=850+307*5/(8.3*1.17)
    line([x,y-18],[x,y+17],gold,3)
    fade(D(q,67.34,67.56),()=>text(i?'5%':'5 pp',x,y-58,gold,30))
    dot([x,y-18],4.7,gold)
    const u=D(q,69.02+i*.2,69.82+i*.1)
    fade(u,()=>text('?',x,y+51,i?ocean:wine,34))
    ring([x,y],10+13*u,gold,2)
   })
  }
 })
}
export function draw(g,s){
 if(s.params){
  const {pair,level,limit}=bounds(s.params)
  return readers(g,s.lang,{id:pair,h:level/100,limit})
 }
 const b=brush(g,s.lang)
 const q=offsets[s.chapter]+s.cue+s.u
 if(q<13)first(b,q)
 if(q>=13&&q<30.74)atlas(b,q)
 if(q>=30&&q<47)examples(b,q)
 if(q>=46.87&&q<58.02)b.fade(D(q,46.87,47),()=>turnPlane(b,q))
 if(q>=57&&q<64.32)sampled(b,q)
 if(q>=63.61)ready(g,s,q,b)
}
