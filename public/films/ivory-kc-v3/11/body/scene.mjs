/** Synthetic pipe network. Node 0 is the fixed reservoir, map[r-1][j-1] is the response at r to leak j.
 * The planar angle diagram preserves the exact inner product of the two displayed vectors.
 */
import {edges,map,layouts,order,metrics} from './data.mjs'
const {PI,cos,sin,abs,hypot,min,max,sqrt}=Math
export const nativePalette=true
const wine='#7A1E3A',rose='#A12B4B',mint='#086C70',blue='#155C8A',gold='#875607',paper='#FBF6E9',dim='#66585A',ink='#231F23',rule='#D7C8B8'
const pi=PI,tau=2*pi,grey=dim
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const mix=(a,b,p)=>a+(b-a)*p
const f=(n,d=3)=>n.toFixed(d),pct=n=>f(n*100,1)+'%'
const names=[['隨機','Random'],['按度數','Degree'],['完整讀數選址','Nominal'],['考慮缺失選址','Dropout-aware']]
const colors=[dim,blue,rose,mint]
const seq=n=>Array.from({length:n},(_,i)=>i)
export const defaults={method:2,drop:6,a:25,b:30,cut:5}
const cache=new Map()
function unit(v){const L=hypot(...v);return v.map(x=>x/L)}
function distance(a,b){return hypot(...a.map((x,i)=>x-b[i]))}
const signature=(method,zone,drop,fade=1)=>layouts[method].map((n,i)=>map[n-1][zone-1]*(i+1===drop?1-fade:1))
export function profile(method,drop){
  if(!Number.isInteger(method)||method<0||method>3||!Number.isInteger(drop)||drop<0||drop>7)throw Error('Unknown design')
  if(cache.has(method*8+drop))return cache.get(method*8+drop)
  const vectors=seq(35).map(i=>unit(signature(method,i+1,drop)))
  const pairs=[]
  for(let i=0;i<35;i++)for(let j=i+1;j<35;j++)pairs.push({a:i+1,b:j+1,d:distance(vectors[i],vectors[j])})
  pairs.sort((u,v)=>u.d-v.d)
  const index=.05*(pairs.length-1),lo=Math.floor(index)
  const score=mix(pairs[lo].d,pairs[lo+1].d,index-lo)
  const p={method,drop,lost:drop?layouts[method][drop-1]:null,vectors,pairs,score}
  cache.set(method*8+drop,p)
  return p
}
export function subsetScore(method){
  const scores=seq(7).map(i=>profile(method,i+1).score)
  return {scores,score:min(...scores),lost:layouts[method][scores.indexOf(min(...scores))]}
}
export function summary(p){
  const {method,drop,a,b,cut}=p
  if(![a,b].every(i=>Number.isInteger(i)&&i>=1&&i<=35)||a===b||!(cut>=1&&cut<=20))throw Error('Unknown comparison')
  const x=profile(method,drop),gap=y=>distance(y.vectors[a-1],y.vectors[b-1])
  const base=profile(method,0)
  const count=y=>y.pairs.filter(u=>u.d<cut/100).length
  return {d:gap(x),original:gap(base),lost:x.lost,close:count(x),before:count(base),q:x.score,nearest:x.pairs[0]}
}
export function benchmark(method,noise=8,prob=40){
  const row=metrics.find(v=>v[0]===method&&v[1]===noise&&v[2]===prob)
  if(!row)throw Error('Unknown experiment')
  const [,,,top1,l,u,top3,worst]=row
  return {top1,l,u,top3,worst,hits:Math.round(top1*1225),shortlist:Math.round(top3*1225),minimum:Math.round(worst*35)}
}
export function projection(y,h){
  const a=max(0,(y[0]*h[0]+y[1]*h[1])/(h[0]**2+h[1]**2))
  const fit=h.map(v=>a*v)
  return {a,fit,d:distance(fit,y)}
}
export const lab={
  title:['移走一個讀數，哪兩區最接近？','Which zones look alike after one omission?'],
  chapter:0,
  intro:['先切換完整與缺失，再改選址方法。下列位置按感測器編號由小至大排列。距離越小，兩個單位向量越接近。自訂門檻只供探索，不是定位錯誤率。',
    'Toggle a reading, then change the layout. Slots are ordered by sensor ID. Smaller distances mean more similar unit vectors. The adjustable cutoff explores geometry, not error rates.'],
  controls:[
    {key:'method',label:['選址方法','Layout'],options:names.map((n,i)=>[i,...n])},
    {key:'drop',label:['暫停讀數','Omitted reading'],options:[[0,'全部保留','Keep all'],...seq(7).map(i=>[i+1,'第 '+(i+1)+' 個','Slot '+(i+1)])]},
    {key:'a',label:['藍色候選區','Blue zone'],min:1,max:35,step:1},
    {key:'b',label:['金色候選區','Gold zone'],min:1,max:35,step:1},
    {key:'cut',label:['接近門檻','Closeness cutoff'],min:1,max:20,step:1}
  ].map(x=>({...x,value:defaults[x.key]})),
  normalize(p,key){if(p.a===p.b)p[key==='b'?'a':'b']=1+(p.a%35)},
  format(key,val){return key==='cut'?f(val/100,2):String(val)},
  readout(p){
    const r=summary(p),los=r.lost,near=r.nearest
    const diff=f(r.original,4)+' → '+f(r.d,4)
    const counts=r.before+' → '+r.close+' / 595'
    const threshold=f(p.cut/100,2)
    return [(los?'移除感測器 '+los:'全部保留')+'。第 '+p.a+'、'+p.b+' 區的距離 '+diff+'。小於 '+threshold+' 的配對 '+counts+'。最接近為第 '+near.a+'、'+near.b+' 區，距離 '+f(near.d,4)+'。第五百分位 '+f(r.q,4)+'。',
      (los?'Sensor '+los+' omitted':'All sensors active')+'. Zones '+p.a+' and '+p.b+' have distance '+diff+'. Pairs below '+threshold+' change from '+counts+'. Nearest pair '+near.a+' and '+near.b+', distance '+f(near.d,4)+'. Fifth percentile '+f(r.q,4)+'.']
  }
}
export const filmPair=(robust=false)=>({...defaults,method:robust?3:2})
const lerp=mix
const ease=t=>clamp(t)**2*(3-2*clamp(t)),arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const point=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]
const polar=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)]
const quad=(a,b,c,u)=>point(point(a,b,u),point(b,c,u),u)
const sum=a=>a.reduce((s,v)=>s+v,0)
const phase=x=>x-Math.floor(x)

const start=[0,10,21,32,43,53],noise=[2,5,8,12,16]
const inner=(x,y)=>sum(x.map((v,k)=>v*y[k]))
const pos=(i,x=104,y=90,gap=87)=>[x+i%6*gap,y+Math.floor(i/6)*gap]
const neighbours=i=>edges.filter(([a,b])=>a===i||b===i).map(([a,b,w])=>[a===i?b:a,w])
// Column normalization removed a single positive factor. Read the diagonal
// equation at the leak to restore it for the unscaled equilibrium image.
const hmax=j=>1/(.035+sum(neighbours(j).map(([i,w])=>w*(1-(i?map[i-1][j-1]:0)))))
const col=j=>[0,...map.map(row=>row[j-1])]
const sorted25=col(25).map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).map((v,i,all)=>all.findIndex(row=>row[1]===i))
const subsetCache=new Map()
function stepScore(nodes,robust){
 const key=nodes.join(',')+'/'+robust
 if(subsetCache.has(key))return subsetCache.get(key)
 const omit=robust&&nodes.length>=3?nodes:[-1]
 const values=omit.map(leave=>{
    const samples=seq(35).map(j=>unit(nodes.filter(n=>n!==leave).map(n=>map[n-1][j])))
    const d=[]
    for(let i=0;i<35;i++)for(let j=i+1;j<35;j++)d.push(distance(samples[i],samples[j]))
    d.sort((x,y)=>x-y)
    return lerp(d[29],d[30],.7)
 })
 subsetCache.set(key,values)
 return values
}
// Orthonormal coordinates on the actual span of the two signatures.
// A chain of projected basis vectors sums exactly to either displayed tip.
export function spanChains(x,y){
 const a=unit(x),b=unit(y),co=inner(a,b)
 const e=unit(b.map((v,i)=>v-co*a[i]))
 return [x,y].map(z=>z.reduce((A,v,i)=>{
    const [r,t]=A.at(-1);A.push([r+v*a[i],t+v*e[i]]);return A
 },[[0,0]]))
}
const residuals=()=>{
 const rows=profile(2,6).vectors,target=rows[24]
 return rows.map((h,j)=>{
    const k=max(0,inner(target,h)/inner(h,h))
    return {zone:j+1,d:distance(target,h.map(x=>k*x))}
 }).sort((x,y)=>x.d-y.d)
}
export function draw(g,s){
 const q=s.params?8.45:start[s.chapter]+s.cue+s.u
 const L=(z,e)=>s.lang==='zh'?z:s.lang==='en'?e:z+'  '+e
 const title=m=>L(...names[m])
 const S=(i,j)=>ease((q-i)/(j-i)),win=(i,j,k,l)=>S(i,j)*(1-S(k,l))
 const K=(...points)=>{for(let i=2;i<points.length;i+=2)if(q<=points[i])return lerp(points[i-1],points[i+1],S(points[i-2],points[i]));return points.at(-1)}
 g.lineCap='round';g.lineJoin='round'
 function show(u,paint){
   if(u<.0001)return
   const old=g.globalAlpha;g.globalAlpha=old*clamp(u);paint();g.globalAlpha=old
 }
 function text(t,x,y,size=29,c=ink,align='center',width=1160,weight=500){
   g.font=weight+' '+size+'px "Cambria Math","Microsoft JhengHei","Segoe UI Symbol",Arial,sans-serif'
   g.textAlign=align;g.textBaseline='middle';g.fillStyle=c
   g.fillText(String(t),x,y,width)
 }
 function path(pts,col,w=3,dash=[],fill=false){
   if(pts.length<2)return
   g.beginPath();g.moveTo(...pts[0])
   for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
   if(fill){g.fillStyle=col;g.closePath();g.fill()}
   else {g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])}
 }
 function line(A,B,c=rule,w=2,d=[]){path([A,B],c,w,d)}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function dot(P,r,c,edge=paper,w=1.8){
   if(r<.1)return
   g.beginPath();g.arc(...P,r,0,tau);g.fillStyle=c;g.fill()
   if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
 }
 function arc(P,r,c,start=0,end=tau,w=3){
   if(r<=0)return
   g.beginPath();g.arc(...P,r,start,end);g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function glow(P,r,c,u=1){
   if(r<.2)return
   const gr=g.createRadialGradient(...P,0,...P,r)
   gr.addColorStop(0,c+'5A');gr.addColorStop(.42,c+'30');gr.addColorStop(1,c+'00')
   show(u,()=>rect(P[0]-r,P[1]-r,2*r,2*r,gr))
 }
 function pin(P,c=gold,r=7){glow(P,3.6*r,c);dot(P,r,c,paper,2)}
 function arrow(A,B,c=ink,w=3,k=12){
   const l=Math.hypot(B[0]-A[0],B[1]-A[1]);if(l<1)return
   const u=Math.min(k,l*.65)/l,x=(B[0]-A[0])*u,y=(B[1]-A[1])*u
   line(A,[B[0]-.5*x,B[1]-.5*y],c,w)
   path([B,[B[0]-x-.5*y,B[1]-y+.5*x],[B[0]-x+.5*y,B[1]-y-.5*x]],c,1,[],true)
 }
 function gradient(x,y,X,Y,c,h){const gr=g.createLinearGradient(x,y,X,Y);gr.addColorStop(0,c);gr.addColorStop(1,h);return gr}
 function run(P,v,c,w=4,dash=[],n=90){
   if(v<=0)return
   path(arr(n+1,i=>P(v*i/n)),c,w,dash)
 }
 function span(x,X,y,c=ink,w=3){
   line([x,y],[X,y],c,w);for(const i of [x,X])line([i,y-7],[i,y+7],c,w)
 }
 function vspan(x,y,Y,c=ink,w=3){
   line([x,y],[x,Y],c,w);for(const i of [y,Y])line([x-6,i],[x+6,i],c,w)
 }
 function fraction(x,y,w,top,bot,u,col=ink,size=33){
   const l=w*.5*clamp(u*2)
   if(l>0)line([x-l,y],[x+l,y],col,2.1)
   show(ease(u*1.7),()=>text(top,x,y-32,size,col))
   show(ease(u*2-1),()=>text(bot,x,y+33,size,col))
 }

 function trail(f,u,c,r=7,d=.12,n=21){
   for(let i=1;i<=n;i++){
     const a=clamp(u-d*(n-i+1)/n),b=clamp(u-d*(n-i)/n)
     if(b>a)show(.68*i/n,()=>line(f(a),f(b),c,r*.78*i/n))
   }
   pin(f(u),c,r)
 }
 function ringLabel(P,t,c,r=21,size=25){
   dot(P,r,paper,c,2.5);text(t,...P,size,c)
 }
 function cross(P,c,r=6,w=2.4){
   for(const a of [1,-1])line([P[0]-r,P[1]-a*r],[P[0]+r,P[1]+a*r],c,w)
 }
 function tick(P,v,w=10,c=grey){line([P[0]-(v?w:0),P[1]-(v?0:w)],[P[0]+(v?w:0),P[1]+(v?0:w)],c,2)}
 function markX(P,t,c=ink,d=29,size=26){tick(P,false,4,c);text(t,P[0],P[1]+d,size,c)}

 function square(P,r,c,w=3){
   const [x,y]=P
   path([[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r],[x-r,y-r]],c,w)
 }
 function water(P,k=1,c=blue){
   const [x,y]=P
   const d=arr(32,i=>{const t=tau*i/32;return [x+sin(t)*(8-3*cos(t))*k,y-14*cos(t)*k]})
   path(d,c,1,[],true);dot([x-2*k,y+3*k],2*k,paper,null)
 }
 function segment(A,B,c,w=2,border=0){
   let left=0,right=1
   for(const [i,l,h] of [[0,59+border,1221-border],[1,46+border,579-border]]){
      const D=B[i]-A[i]
      if(abs(D)<1e-10){if(A[i]<l||A[i]>h)return;continue}
      const a=(l-A[i])/D,b=(h-A[i])/D
      left=max(left,min(a,b));right=min(right,max(a,b))
   }
   if(right>left)line(point(A,B,left),point(A,B,right),c,w)
 }
 const visible=([x,y],r)=>x-r>=47&&x+r<=1233&&y-r>=26&&y+r<=595
 function pipes(at,{scale=1,light=()=>0,accent=blue,locations=[],missing=0,candidates=[],number=0,detail=1}={}){
   for(const [i,j,w] of edges){
      const A=at(i),B=at(j),d=scale*w*10
      segment(A,B,dim+'A0',d+2)
      segment(A,B,'#DCCFBA',d)
      const off=[(B[1]-A[1])*.0019*w,(A[0]-B[0])*.0019*w]
      segment(A.map((t,i)=>t+off[i]),B.map((t,i)=>t+off[i]),paper+'CF',max(1.1,d*.25))
      const a=light(i),b=light(j)
      if(a+b>0)show(.8*max(a,b),()=>segment(A,B,accent,d*.48))
   }
   for(let i=0;i<36;i++){
      const P=at(i),n=locations.includes(i),c=candidates.find(a=>a[0]===i)?.[1],r=scale*8.8
      if(!visible(P,r+4))continue
      if(i===0){
        const [x,y]=P
        if(visible(P,26)){
          path([[x-21,y-14],[x-21,y+13],[x+21,y+13],[x+21,y-14]],ink,3)
          rect(x-19,y-5,38,15,blue+'69')
          line([x-19,y-5],[x+19,y-5],blue,3)
          line([x,y+14],[x,y+19],dim,4)
        }
        continue
      }
      const a=light(i)
      if(a>.01)glow(P,29,accent,a)
      dot(P,r+1.2,paper,dim,1.7)
      dot(P,r*.61,dim+'A0',null)
      show(a,()=>dot(P,r*(.75+a*.6),accent,paper,1.2))
      if(n&&visible(P,26)){
         square(P,21,i===missing?rose:mint,2.8)
         rect(P[0]-19,P[1]-19,38,38,paper)
         if(i!==missing)dot(P,5,mint,null)
      }
      if(c&&visible(P,28))ringLabel(P,i,c,18,23)
      if(i===missing&&n)cross([P[0]+17,P[1]-19],rose,7,3)
      if(n&&!c&&number>0)show(number,()=>{
         rect(P[0]-18,P[1]-17,36,34,paper)
         text(i,...P,23,i===missing?rose:mint)
      })
   }
 }
 const chartX=i=>650+81*i
 const shelf=415
 function mast(B,T,c,w=22){
   if(B[1]-T[1]<.1)return
   rect(B[0]-w/2,T[1],w,B[1]-T[1],gradient(...T,...B,c+'CA',c+'45'))
   line([T[0]-w/2,T[1]],[T[0]+w/2,T[1]],c,2.3)
 }
 // A bead is carried out from each sensor to the end of its own bar.
 function tracks(at,p,rows,spread,omit=0){
   const sensors=layouts[p.method]
   for(const [i,id] of sensors.entries()){
      const x=chartX(i),A=at(id)
      const lost=p.drop===i+1?omit:0
      for(let j=0;j<2;j++){
        if(spread[j]<=0)continue
        const v=ease(1.49*spread[j]-i*.08)
        const c=j?gold:blue
        const B=[x+(j?13:-13),shelf],T=[B[0],shelf-291*rows[j][i]]
        const route=t=>quad(A,[(A[0]+x)*.5,min(A[1],T[1])-52],T,t)
        show(v,()=>mast(B,point(B,T,v),c,20))
        if(v>0&&v<1)show(ease(4*v)*ease(5-5*v),()=>{
           run(route,v,c+'5C',1.4,[3,5],36);trail(route,v,c,5,.19,12)
        })
      }
      show(spread[0],()=>text(id,x,shelf+31,25,lost>.5?rose:dim))
      show(lost,()=>{
         line([x,shelf-105],[x,shelf],rose+'71',2,[4,6])
         cross([x,shelf-42],rose,11,4)
      })
   }
   show(spread[0],()=>line([611,shelf],[1180,shelf],grey,2))
 }
 function networkPair(p,closing=false,live=false){
   const {method:m,drop,a,b,cut}=p
   const start=live?1:closing?S(58.62,59.19):S(.67,1.82)
   const open=live||closing?1:S(1.12,2.15)
   const exit=!live&&!closing?S(9.21,10.17):0
   const x=lerp(640,104,open*(1-exit)),y=90
   const at=i=>point(pos(i,370,-677,217),pos(i,x-217.5*(1-open+exit),y),start)
   const showA=live||closing?1:S(2.83,3.86),showB=live||closing?1:S(3.98,4.88)
   const normalize=live||closing?1:S(4.94,5.66)
   const lost=!drop?0:live?1:closing?S(59.26,59.96):S(6.22,6.97)
   const rescale=live?1:closing?lost:S(7,7.82)
   const raw=[a,b].map(k=>signature(m,k,0))
   const vectors=raw.map((row,j)=>{
      const before=hypot(...row),after=hypot(...row.map((v,i)=>i+1===drop?0:v))
      return row.map((v,i)=>v*(i+1===drop?1-lost:1)/lerp(1,lerp(before,after,rescale),normalize))
   })
   const activated=live||closing?1:win(1.8,2.87,9.4,10.08)
   const k=min(7,Math.floor(activated*7.999))
   const sensors=layouts[m].slice(0,k)
   const activeDrop=lost>.55?layouts[m][drop-1]:0
   const emphasis=live||closing?0:win(2.96,3.57,4.29,5.34)
   const lo=col(a),hi=col(b),v=live||closing?1:S(3.95,4.81)
   const light=i=>lerp(lo[i],hi[i],v)*emphasis
   pipes(at,{scale:lerp(2.7,1,start),light,accent:v<.4?blue:gold,locations:sensors,missing:activeDrop,candidates:[[a,blue],[b,gold]],number:activated})
   if(!live&&!closing){
     show(1-S(1.03,1.61),()=>{
       for(const [i,col] of [[a,blue],[b,gold]]){
         const P=at(i)
         arc(P,34+10*phase(q*.92),col,0,tau,2)
         const offset=P[0]+(i===a?44:-44)
         if(visible([offset,P[1]+54],26)){
            const v=phase(q*1.85)
            show(ease(7*v)*ease(7-7*v),()=>water([offset,P[1]+28+37*v*v],1.55,col))
          }
       }
       const aim=point(at(a),at(b),.5)
       const X=lerp(936,1133,ease(3*start))
       line([aim[0]+54,aim[1]+12],[X-38,309],wine+'65',2,[7,8])
       text('?',X,310,62,wine)
     })
     show(win(1.94,2.43,2.78,3.15),()=>{
        const P=at(sensors.at(-1)??1)
        line(P,[820,243],mint+'63',2,[5,6])
        text(k+' / 7',915,239,42,mint)
     })
   }
   const fade=closing?1:1-S(9.12,9.63)
   const a0=showA*fade,b0=showB*fade
   tracks(at,p,vectors,[a0,b0],lost*fade)
   const diff=distance(vectors[0],vectors[1])
   show(a0,()=>{
     text('#'+a,680,75,32,blue)
     show(b0,()=>text('#'+b,810,75,32,gold))
   })
   show(normalize*fade,()=>{
     const X=chartX(max(0,drop-1))
     show(live?1:closing?1:1-S(6.06,6.48)+S(7.52,7.93),()=>text('d = '+f(diff,4),1070,75,35,wine))
     if(!live&&!closing){
       show(win(5.31,5.82,6.45,6.95),()=>{
          vspan(X+37,shelf-vectors[0][5]*291,shelf-vectors[1][5]*291,wine)
          pin([X+37,shelf-vectors[1][5]*291],wine,6)
       })
       show(win(6.04,6.33,6.93,7.36),()=>{
          text('× 30',1064,75,37,rose)
          line([X,111],[X,shelf],rose+'7D',2,[4,6])
       })
     }
   })
   const showR=live?1:closing?win(59.73,60.48,62.38,62.9):win(7.68,8.34,9.13,9.72)
   show(showR,()=>{
      const r=summary(p),prof=profile(m,drop)
      const X=d=>625+556*d/.99,Y=537
      line([625,Y],[1181,Y],grey,2)
      for(const [i,d]of prof.pairs.entries()){
        const low=d.d<cut/100
        dot([X(d.d),Y-4.2*(i%6)],low?3:1.8,low?rose:dim+'54',null)
      }
      const mark=X(cut/100)
      line([mark,493],[mark,Y+6],rose,3)
      text('d < '+f(cut/100,2),637,576,26,rose,'left')
      text(r.close+' / 595',1073,575,29,wine)
      if(!live){
         const scan=closing?S(60.06,60.84):S(7.96,8.43)
         show(4*scan*(1-scan),()=>{
           const z=prof.pairs[Math.round(scan*594)]
           line(at(z.a),at(z.b),wine,2.5,[5,5])
           pin([X(z.d),Y-20],wine,5.5)
         })
      }
   })
   if(!live&&!closing)show(win(8.5,8.86,9.31,9.85),()=>{
      const u=S(8.5,9.53),P=at(Math.round(1+34*u))
      arc(P,30,wine,0,tau,2);text('?',P[0]+34,P[1]-18,32,wine)
   })
   if(closing&&!live)show(win(60.98,61.51,62.04,62.53),()=>{
      const m=S(61.21,61.96)
      for(const i of [a,b])arc(at(i),28+15*m,i===a?blue:gold,0,tau,2)
      text(L('合成網絡','Synthetic network'),316,576,26,dim)
   })
 }
 function response(){
   const center=lerp(422.5,104,S(12.33,13.12))
   const at=i=>pos(i,center,90)
   const nodes=S(9.76,10.97),road=S(11.85,12.95),h=col(25)
   const amp=hmax(25),scaled=lerp(amp,1,S(16.97,17.58))
   const scale=S(14.85,16.83),reading=S(17.18,17.96)
   const pull=S(18.8,19.44)
   const mark=S(12.52,13.28)
   const sel=layouts[2].slice(0,Math.floor(7.999*reading))
   const value=i=>h[i]*ease(1.3*scale-.3*sorted25[i]/35)
   pipes(at,{locations:sel,light:value,candidates:mark>.5?[[25,blue]]:[]})
   show(win(10,10.32,10.91,11.13),()=>{
     for(let i=0;i<36*nodes;i++)if(i>0)dot(at(i),8,blue)
     text(Math.floor(nodes*36)+' / 36',1026,302,35,blue)
   })
   show(win(10.95,11.21,11.99,12.47),()=>{
     const t=S(11,11.88)
     const P=at(0)
     line(P,[354,91],blue,2,[4,4])
     text(L('固定水頭','Fixed head'),322,91,28,blue,'right')
     for(let i=1;i<=35;i++){
        const u=ease(1.35*t-i/85)
        show(u,()=>dot(at(i),12,wine,paper,1.5))
     }
     text('35',1034,405,45,wine)
   })
   show(win(11.82,12.1,12.98,13.32),()=>{
      for(let k=0;k<68*road;k++){
         const [a,b,w]=edges[k]
         const p=point(at(a),at(b),.2),r=point(at(a),at(b),.8)
         line(p,point(p,r,clamp(68*road-k)),wine,w*6)
      }
      text('68',1028,152,43,wine)
      const [a,b,w]=edges[Math.min(67,Math.floor(68*road))]
      const P=point(at(a),at(b),.5)
      line(P,[895,290],gold,2,[5,6]);pin(P,gold)
      text('w = '+f(w,3),1031,290,29,gold)
   })
   const P=at(25)
   show(win(13,13.35,13.84,14.21),()=>{
     const u=S(13,13.77)
     const X=P[0]-45
     arrow([X,P[1]],[X,P[1]+93*u],blue,4)
     text('+1',X+33,P[1]+67,31,blue)
     text('e₂₅',856,282,45,blue)
     line([P[0]+25,P[1]],[805,282],blue+'80',2,[5,5])
   })
   show(win(13.78,14.13,14.95,15.51),()=>{
     const C=[888,307]
     line(P,[671,C[1]],gold+'84',2.5,[6,7])
     for(const [k,[node,w]]of neighbours(25).entries()){
       const Q=at(node),u=ease(1.33*S(13.8,14.77)-k*.1)
       const D=[C[0]+(Q[0]-P[0])*2.12,C[1]+(Q[1]-P[1])*2.12]
       show(u,()=>{
         line(P,Q,blue,6*w)
         line(C,point(C,D,u),dim+'6C',14*w)
         const M=point(C,D,.5)
         text(f(w,3),M[0]+(abs(C[0]-D[0])<1?64:0),M[1]-26,23,wine)
         ringLabel(D,node,dim)
       })
     }
     ringLabel(C,25,blue)
   })
   show(win(14.97,15.44,17.47,17.72),()=>{
     const u=S(15.11,16.56)
     show(1-S(16.8,17.17),()=>text('(Lᵣ + 0.035 I) h = e₂₅',884,136,36,ink))
     show(S(16.8,17.17),()=>text('h / max |h|',884,136,36,ink))
     const i=sorted25.indexOf(Math.min(34,Math.floor(35*u))),y=at(i)
     line(y,[730,305],blue+'93',2,[5,8]);pin(y,blue,6)
     text('h('+i+') = '+f(h[i]*scaled),907,305,34,blue)
     text('max |h| = '+f(scaled),893,430,29,gold)
     show(win(15.82,16.14,16.9,17.29),()=>text(L('靜態反應','Steady response'),901,528,26,grey))
   })
   const amp2=K(17.62,1,18.14,1.22,18.52,.78,18.78,1)
   const rows=[25,30].map(j=>signature(2,j,0).map(x=>x*amp2))
   show(S(17.42,17.85)*(1-pull),()=>{
      tracks(at,filmPair(),rows,[S(17.43,17.98),S(18.23,18.87)])
      text('α = '+f(amp2,2),871,63,31,blue)
   })
 }
 const wheel=i=>polar(501,304,223,-pi*.51+tau*(i-1)/35)
 function vectors(){
    const unroll=S(18.77,19.75),norm=S(19.98,20.71),arcFit=S(20.55,21.22)
    const r=lerp(276,223,arcFit),O=[lerp(399,501,arcFit),lerp(314,304,arcFit)]
    const pair=[25,30].map(k=>signature(2,k,0))
    const input=pair.map(row=>row.map(t=>t/lerp(1,hypot(...row),norm)))
    const chains=spanChains(...input)
    const xy=([a,b])=>[O[0]+r*a,O[1]-r*b]
    const tips=chains.map(p=>xy(p[7]))
    show(1-S(19.83,20.46),()=>{
       for(const [k,chain] of chains.entries())for(let i=0;i<7;i++){
          const x=chartX(i)+(k?13:-13),z=ease(unroll*1.44-.07*i)
          const A=point([x,shelf],xy(chain[i]),z)
          const B=point([x,shelf-291*input[k][i]],xy(chain[i+1]),z)
          arrow(A,B,k?gold:blue,lerp(7,3,z),10)
          dot(B,4,k?gold:blue)
       }
    })
    show(unroll,()=>{
      const [a,b]=tips
      run(t=>polar(...O,r,-pi/2+2*pi*t),S(19.85,20.57),rule,2)
      for(const [i,P] of tips.entries()){
        const c=i?gold:blue
        arrow(O,P,c,5,17)
        text(i?'30':'25',P[0]+27,P[1],29,c)
      }
      const theta=Math.atan2(O[1]-tips[1][1],tips[1][0]-O[0])
      const radius=102+28*norm
      const sector=t=>polar(...O,radius,-t*theta)
      path([O,...arr(23,i=>sector(i/22))],wine+'15',1,[],true)
      run(sector,unroll,wine+'A2',2.7)
      pin(O,ink,5)
      show(1-S(19.83,20.36),()=>text('ℝ⁷',1020,291,44,ink))
      show(norm,()=>{
         line(a,b,wine,4);dot(a,6,blue);dot(b,6,gold)
         const C=point(a,b,.5)
         line(C,[848,254],wine+'76',2,[5,4])
         text('d = '+f(distance(...input),4),1021,255,35,wine)
         show(S(20.66,20.78),()=>text('‖u‖ = ‖v‖ = 1',1020,355,29,ink))
      })
    })
 }
 function chordNet(){
   const n=35,u=S(20.85,21.89),fold=S(22,22.96)
   const t0=S(20.77,21.48)
   const all=profile(2,1)
   const X=i=>132+1014*i/594,Y=v=>490-v*453
   show(1-fold,()=>{
      for(let i=1;i<=n;i++){
         const Z=wheel(i)
         show(ease(1.18*t0-i/200),()=>dot(Z,6.5,i===25?blue:i===30?gold:mint))
      }
   })
   const pairs=all.pairs
   for(const [i,p]of pairs.entries()){
      const a=wheel(p.a),b=wheel(p.b)
      const rank=34*(p.a-1)-(p.a-1)*(p.a-2)/2+p.b-p.a-1
      const z=ease(1.1*u-rank/595),move=ease(1.21*fold-rank/2740)
      const D=[X(rank),Y(p.d)]
      const c=p.a===25&&p.b===30?blue:wine
      if(!z)continue
      const A=point(a,D,move),B=point(point(a,b,z),D,move)
      show((1-move)*.19,()=>line(A,B,c,1))
      if(move>0)dot(point(A,B,.5),2.4*move,c,null)
   }
   show(win(21.12,21.52,21.93,22.41),()=>{
      text('35 × 34',956,211,35,wine)
      line([878,246],[1034,246],wine,2)
      text('2',956,278,33,wine)
      text('= 595',1116,246,35,wine)
   })
   show(win(22.02,22.29,22.58,23.06),()=>{
      for(const [i,id] of layouts[2].entries()){
         const P=[828+i*56,109]
         ringLabel(P,id,i?mint:dim,21,23)
         if(!i)cross(P,rose,17,3.6)
      }
   })
 }
 function ranking(){
    const sort=S(22.9,23.98),zoom=S(23.86,24.81),focus=S(24.98,25.87)
    const next=S(26.06,26.87),p=profile(2,1),b=profile(2,2)
    const X=i=>132+1014*i/lerp(594,50,zoom)
    const Y=v=>490-v*lerp(453,2160,zoom)
    const score=lerp(p.score,b.score,next)
    const y=Y(score)
    const atom=i=>[X(i),Y(lerp(p.pairs[i].d,b.pairs[i].d,next))]
    const rot=S(26.83,27.35)
    show(1-rot,()=>{
       path([[132,77],[132,490],[1146,490]],grey,2)
       text('d',97,79,32)
       for(let i=0;i<595;i++){
          const z=p.pairs[i]
          const rank=34*(z.a-1)-(z.a-1)*(z.a-2)/2+z.b-z.a-1
          const P=point([X(rank),Y(z.d)],atom(i),sort)
          if(P[0]>1148||P[1]<67)continue
          const c=i<30?wine:blue
          show(.42*zoom,()=>line([P[0],490],P,c+'82',1.5))
          dot(P,lerp(2.45,5.1,zoom),c,null)
       }
       show(sort,()=>{
         for(const v of [0,10,20,30,40,50]){
           const j=Math.round(v*lerp(594,50,zoom)/50)
           markX([X(j),490],j+1,grey,30,23)
         }
       })
       show(win(23.63,24.16,24.8,25.39),()=>{
         const A=atom(0)
         pin(A,wine,7)
         line(A,[272,157],wine+'95',2,[5,5])
         text('28 ↔ 29',347,112,29,wine)
         text(f(p.pairs[0].d,4),347,157,28,wine)
       })
    })
    show(focus*(1-rot),()=>{
       const [A,B]=[atom(29),atom(30)]
       line(A,B,gold,4)
       const Q=point(A,B,.7)
       line([Q[0],490],Q,gold,2,[5,5])
       line(Q,[132,y],gold,2,[5,5])
       pin(Q,gold,7)
       text('Q₀.₀₅ = '+f(score,4),435,129,32,gold)
       text('30 + 0.7',Q[0]+42,103,28,gold)
       const id=next<.5?1:3
       ringLabel([1052,100],id,dim)
       cross([1052,100],rose,17,3)
    })
    if(q<26.83)return
    const values=subsetScore(2)
    const Xd=i=>172+151*i,Yd=v=>483-2740*v
    for(const [i,v]of values.scores.entries()){
       const u=i<2?rot:ease(5*S(27.01,27.75)-(i-2))
       if(!u)continue
       const col=v===values.score?wine:blue,x=Xd(i),d=Yd(v)
       const H=point([X(29.7),Y(v)],[x,d],u)
       line([x,483],[x,lerp(483,d,u)],col+'85',4);pin(H,col,6.5)
       show(u,()=>{
          text(f(v,4),x,d-35,25,col)
          ringLabel([x,535],layouts[2][i],dim,20,23)
          cross([x,535],rose,17,2.2)
       })
    }
    show(rot,()=>line([108,483],[1145,483],grey,1.8))
    show(S(27.43,27.77),()=>{
       line([103,Yd(values.score)],[1134,Yd(values.score)],wine,2,[6,6])
       text('min = '+f(values.score,4),556,342,34,wine)
    })
 }
 function greedy(){
   const build=S(27.97,28.48),center=lerp(422.5,104,S(29.35,30.16))
   const U=i=>pos(i,center,90)
   const k=K(28.14,0,28.74,1,29.21,2,29.43,3,29.99,7)
   const n=Math.floor(k),ids=order[3].slice(0,n)
   const alt=S(29.94,30.82),goal=order[2].slice(0,Math.floor(alt*7))
   const lower=S(30.91,31.68)
   const V=i=>pos(i,727-623*lower,90)
   const rewind=S(27.87,28.42)
   if(rewind>0&&rewind<1)for(const [i,id]of layouts[2].entries()){
      const src=[172+151*i,535],target=U(id)
      const bend=[src[0],target[1]-42]
      const route=t=>quad(src,bend,target,t)
      show(4*rewind*(1-rewind),()=>trail(route,rewind,mint,6,.19))
   }
   show(build,()=>{
     pipes(U,{locations:ids,number:1})
     if(n>0&&n<7){
        const ratios=stepScore(ids,true)
        const h=min(...ratios)
        text('k = '+n,1027,131,30,mint)
        text('Q = '+f(h,4),1011,471,29,mint)
        for(const [i,r]of ratios.entries()){
           const X=1007+42*(i-(ratios.length-1)/2)
           line([X,402],[X,402-1516*r],mint,5)
           dot([X,402-1516*r],6,mint)
           if(n>=3){text(ids[i],X,423,21,dim);cross([X,423],rose,11,2)}
        }
     }
     for(const i of seq(35)){
       const id=i+1,u=clamp(1-abs(i-34*phase(k))*.2)
       if(!ids.includes(id)&&n<7)show(u,()=>arc(U(id),16,mint,0,tau,3))
     }
     show(alt*(1-S(30.97,31.36)),()=>pipes(i=>pos(i,727,90),{locations:goal,number:1-S(30.92,31.16)}))
     for(const [i,id]of goal.entries()){
       if(!ids.includes(id))continue
       const A=U(id),B=V(id)
       const t=clamp(7*alt-i)
       arc(A,26,gold,0,tau,2.7)
       arc(B,26,gold,0,tau,2.7)
       line(A,point(A,B,t),gold+'91',1.7,[6,6])
     }
     const same=ids.filter(i=>goal.includes(i))
     show(alt,()=>{
       text(title(3),311,577,26,mint)
       show(1-S(30.97,31.38),()=>text(title(2),954,577,26,rose))
     })
     show(S(30.54,31.02),()=>{
       show(1-S(31.65,31.96),()=>text(same.length+' / 7',658,65,34,gold))
       for(const id of goal)if(!same.includes(id))show(lower,()=>square(V(id),20,rose))
     })
     show(lower,()=>{
       for(const id of ids)if(!same.includes(id))square(U(id),20,mint)
       const center=[956,306]
       for(let h=0;h<7;h++){
         const pos=polar(...center,168,-pi/2+tau*h/7),z=point(U(ids[h]),pos,lower)
         show(1-S(31.49,31.7),()=>{
            dot(z,lerp(7,22,lower),paper,mint,2.5)
            show(S(31.49,31.55),()=>text(ids[h],...z,24,mint))
          })
         if(h<6)line(pos,point(pos,polar(...center,168,-pi/2+tau*(h+1)/7),.75),mint+'87',2)
       }
       text('?',...center,53,wine)
     })
   })
 }
 function fitting(){
    const axis=S(31.57,33),ray=S(32.86,33.76),unfold=S(31.63,32.8),join=S(36.73,37.28)
    const y=[.96,.87],O=[221,520],fwd=([x,z])=>[O[0]+297*x,O[1]-297*z]
    const end=fwd(y),theta=.25+.69*S(36,36.85),h=[cos(theta),sin(theta)],r=projection(y,h)
    const size=K(33.36,.34,34.28,0,34.84,1.71,35.74,r.a,36.98,r.a)
    const alpha=q>=35.74?r.a:size
    const rayAt=k=>fwd(h.map(v=>k*v)),P=rayAt(alpha),d=distance(P,end)/297
    if(q<33.13){
       for(let i=0;i<7;i++){
         const start=polar(956,306,168,-pi/2+tau*i/7)
         const Z=quad(start,[638+28*i,451],end,unfold)
         show(win(31.49,31.7,31.98,32.22),()=>ringLabel(Z,order[3][i],mint,22,24))
         show(win(31.98,32.22,32.66,32.88),()=>{
           const curve=t=>quad(start,[638+28*i,451],end,t)
           trail(curve,unfold,mint,6,.23)
         })
       }
    }
    show((1-join)*axis,()=>{
       path([[221,74],O,[842,520]],grey,2)
       text('x₁',866,520,29,grey);text('x₂',203,55,29,grey)
       text(L('二維示意','Two dimensions'),970,103,25,grey)
       show(ray,()=>{
          run(t=>rayAt(min(1.97,410/(297*h[1]))*t),ray,blue,3.5)
          const Z=rayAt(min(1.97,410/(297*h[1]))*ray)
          text('h',Z[0]+23,Z[1]-18,32,blue)
          arrow(O,P,blue,5)
          line(P,end,gold,3,[6,5]);pin(P,blue,7.5)
          const D=point(P,end,.5)
          line(D,[904,340],gold+'79',2,[5,7])
          text('‖y − αh‖',1045,317,32,gold)
          text(f(d,3),1045,376,37,gold)
          text('α = '+f(alpha,3),1045,219,34,blue)
          show(S(35.42,35.82),()=>{
             const v=theta<Math.atan2(y[1],y[0])?1:-1
             const z=min(15,r.d*145),u=h[0]*z,w=h[1]*z
             path([[P[0]-u,P[1]+w],[P[0]-u-w*v,P[1]+w-u*v],[P[0]-w*v,P[1]-u*v]],ink,2.1)
             text('α* = max(0, y·h / h·h)',1045,485,29,ink,'center',381)
          })
          show(win(33.98,34.24,35.39,35.72),()=>{
             const u=clamp((q-34.23)/.63)
             for(let i=1;i<=14;i++){
                const v=u-i*.021
                if(v>=0)dot(rayAt(v*1.71),4*(1-i/17),blue,null)
             }
          })
       })
       dot(O,6,ink);text('0',203,545,24)
    })
    show(S(32.33,32.91)*(1-join),()=>{
       pin(end,rose,10);text('y',end[0]-42,end[1]-36,33,rose)
    })
    if(q<36.73)return
    const scores=residuals(),t=S(37.13,37.87)
    const source=rayAt(r.a)
    const base=449
    for(const [rank,m]of scores.entries()){
       const x=126+30.1*lerp(m.zone-1,rank,t)
       const A=point(source,[x,base],join),B=point(end,[x,base-631*m.d],join)
       const c=rank===0?wine:rank===1?gold:blue
       line(A,B,c+'88',5)
       dot(B,rank<3?7:4,c,paper,1)
    }
    show(join,()=>{
      line([96,base],[1185,base],grey,2)
      text(L('無雜訊示例','Noise-free example'),361,101,26,grey)
      show(t,()=>{
        text('#25',127,491,31,wine)
        for(const [i,x] of [[1,239],[2,346]]){
           const h=scores[i]
           line([126+30.1*i,base-h.d*631],[x,538],i===1?gold:blue,2,[5,4])
           text('#'+h.zone,x,563,27,i===1?gold:blue)
        }
      })
    })
 }
 const trialDot=i=>[458+(i%35)*10.72,127+Math.floor(i/35)*10.72]
 const fieldCenter=[640,309]
 function scenarios(){
   const noiseBand=S(37.66,38.7),conditions=S(38.92,39.91)
   const center=point([1025,274],fieldCenter,S(40.64,41.32))
   const r=157,v=S(39.41,40.31)
   const finish=1-S(40.66,41.32)
   show(finish,()=>{
     show(1-S(40.31,40.84),()=>{
     for(const [k,n]of noise.entries()){
       const a=ease(1.48*noiseBand-.115*k)
       const c=[dim,wine,blue,mint,gold][k]
       const x0=lerp(640,404,conditions)
       const pathAt=t=>{
          const z=(t-.5)*.84,h=Math.exp(-.5*(z/(n/100))**2)*667/n
          return [x0+(t-.5)*697,441-h]
       }
       show(a,()=>{
         run(pathAt,a,c,3.2)
         const P=pathAt(a)
         if(a<1)pin(P,c)
         const X=x0+(k-2)*128
         text(n+'%',X,489,27,c)
         line([X-20,461],[X+20,461],c,3.5)
       })
     }
     show(noiseBand,()=>{
        text('0.65 ≤ α ≤ 1.35',lerp(954,431,conditions),76,30,ink)
        text(L('相對雜訊','Relative noise'),lerp(640,404,conditions),552,26,grey)
     })
     })
     show(conditions,()=>{
        const cut=-pi/2+.4*tau*v
        arc(center,r,rule,0,tau,12)
        arc(center,r,rose,-pi/2,cut,12)
        arc(center,r,mint,cut,1.5*pi,12)
        const Z=polar(...center,r,cut)
        pin(Z,rose)
        for(const j of [0,1]){
           const y=center[1]+(j?65:-61)
           for(let i=0;i<7;i++){
              const P=[center[0]-85+i*28,y]
              if(j===0&&i===3)cross(P,rose,7,3.5)
              else dot(P,7,j?mint:rose)
           }
           text(j?'60%':'40%',center[0],y+(j?-32:31),29,j?mint:rose)
        }
        show(1-S(40.14,40.59),()=>text('0%    20%    40%',1025,518,29,dim))
     })
   })
   const grow=S(40.8,41.89),pulse=S(41.93,42.91),stretch=S(43.27,43.93)
   show(win(42.82,43.23,43.68,44.07),()=>text('σᵣ = 8%      p = 40%',640,70,33,wine))
   if(grow>0){
      for(let i=0;i<1225;i++){
        const j=i%35,k=Math.floor(i/35),z=ease(1.27*grow-k/130)
        const P=point(polar(...center,r,-pi/2+tau*j/35),trialDot(i),z)
        const from=point(P,[103+1073*i/1224,309],stretch)
        const scan=ease(1-abs(j-34*pulse)/2.4)*win(41.92,42.17,42.88,43.16)
        if(z>0){dot(from,z*(3+scan*1.6),mint,null);show(scan,()=>dot(from,z*4.6,gold,null))}
      }
      show(grow*(1-stretch),()=>{
         text('35 × 35 = 1,225',640,558,32,ink)
         show(win(42,42.34,42.8,43.21),()=>{
            for(let m=0;m<4;m++){
               const P=[290+(m%2)*700,189+Math.floor(m/2)*246],A=trialDot(Math.round(pulse*34)+17*35)
               line(A,P,colors[m]+'A8',2,[5,4])
               dot(P,8,colors[m])
               text(title(m),P[0],P[1]+(m>1?38:-38),26,colors[m],'center',300)
            }
         })
         
      })
   }
 }
 // Dots count trials, not identities. Aggregate results do not give a
 // paired contingency table, so the two rows are sorted separately.
 function compare(){
   const unroll=S(43.48,44.39),column=S(44.82,45.53)
   const switchPair=S(45.73,46.58),zoom=win(48.79,49.77,50.58,51.13)
   const allow=S(50.95,51.72),oneAgain=S(52.03,52.88)
   const reach=[S(44.9,45.65),S(44,44.68),S(46.92,47.72),S(47.87,48.55)]
   const lo=lerp(0,.76,zoom),hi=lerp(1,.94,zoom)
   const X=v=>228+878*(v-lo)/(hi-lo)
   const shrink=S(52.7,53.46)
   const yj=j=>lerp(lerp(309,j?397:191,unroll),174+227*j,zoom)
   for(let j=0;j<2;j++){
      const active=j?column:1
      const Y=yj(j)
      const m1=j?0:1,m2=j?3:2
      const activeA=reach[m1],activeB=reach[m2]
      const A=benchmark(m1),B=benchmark(m2)
      const short=j*allow*(1-oneAgain)
      const size=lerp(B.hits,B.shortlist,short)
      const count=Math.round(lerp(activeA*A.hits,activeB*size,switchPair))
      const c=switchPair>.5?colors[m2]:colors[m1]
      show(active,()=>{
        show((1-shrink),()=>{
           for(let i=0;i<1225;i++){
             const x=X(lerp((Math.floor(i/7)+.5)/175,(i+.5)/1225,zoom))
             if(x<218||x>1173)continue
             const y=Y+lerp(5.9,2.9,zoom)*((i%7)-3)
             const hue=i<count?(short>.01&&i>=B.hits?gold:c):rule
             const P=point([103+1073*i/1224,309],[x,y],unroll)
             dot(P,lerp(2.22,2.56,zoom),hue,null)
           }
        })
        const P=[X(count/1225),Y]
        const Z=point(P,[272+20.75*B.minimum,Y],shrink)
        pin(Z,c,7)
        show((1-win(45.72,46.07,46.27,46.66))*(1-shrink)*unroll,()=>{
           const m=switchPair>.5?m2:m1
           const x=244
           text(title(m),x,Y-64,29,c,'left',319)
           const live=reach[m]
           show(live,()=>{
             const target=m===m1?A.hits:short>.5?B.shortlist:B.hits
             const stat=target.toLocaleString('en-US')+' / 1,225'
             const right=clamp(X(target/1225),686,1073)
             const slot=1-win(51.04,51.29,51.43,51.68)-win(52.13,52.36,52.66,52.92)
             show(j?slot:1,()=>{
               text(stat,600,Y+74,29,c)
               text(pct(target/1225),right,Y-62,35,c)
             })
           })
        })
        show(zoom*(1-shrink),()=>{
           const x=X(B.top1),z=Y+40
           line([x,Y],[x,z],c,2.3,[5,6])
           span(X(B.l),X(B.u),z,c,4);dot([x,z],7,c)
           text(pct(B.l),X(B.l)-19,z,23,c,'right')
           text(pct(B.u),X(B.u)+19,z,23,c,'left')
        })
      })
   }
   // Each strip keeps a copy of the actual graph. Only the selected sites change.
   show(unroll*(1-shrink),()=>{
      for(let j=0;j<2;j++)show(j?column:1,()=>{
         const at=i=>pos(i,74,yj(j)-56,22.4)
         const a=j?0:1,b=j?3:2
         for(const [i,k,w]of edges)line(at(i),at(k),rule,2*w)
         for(let i=0;i<36;i++)dot(at(i),3.6,dim,paper,1)
         for(let k=0;k<7;k++){
            const src=at(order[a][k]),dst=at(order[b][k])
            const slide=ease(1.52*switchPair-k*.084)
            const B=quad(src,[(src[0]+dst[0])*.5,min(src[1],dst[1])-32],dst,slide)
            const c=slide>.5?colors[b]:colors[a]
            const active=sortIndex=>ease(8*sortIndex-k)
            const lit=j?active(column):active(reach[a])
            show(lit,()=>{
               dot(B,7.3,c,paper,1.5)
               if(slide>0&&slide<1)arc(B,10,c,0,tau*slide,2)
            })
         }
      })
   })
   show(win(46.13,46.47,46.83,47.09),()=>{
     for(let j=0;j<2;j++){
        const y=yj(j)
        for(const [k,id]of order[2+j].entries()){
          const P=[282+k*130,y+68]
          line([P[0],y+13],P,colors[j+2]+'7D',1.8)
          ringLabel(P,id,colors[2+j])
        }
     }
   })
   show(win(48.39,48.83,49,49.36),()=>{
      const u=S(48.48,48.95),x0=X(1052/1225),x1=X(1088/1225)
      span(x0,lerp(x0,x1,u),295,wine,3)
      text('+36  ≈  +2.94 '+L('百分點','pp'),753,295,27,wine)
   })
   show(zoom,()=>{
      text('Wilson 95%',403,301,29,ink)
      show(win(49.93,50.17,50.6,50.83),()=>{
         text('Δ ?',1024,297,35,gold)
         for(let j=0;j<2;j++){
            const A=[X(benchmark(2+j).top1),yj(j)+40]
            line(A,point(A,[974,293],S(50,50.51)),gold,2,[4,4])
         }
      })
   })
   show(win(50.98,51.36,52.51,52.86),()=>{
      const h=allow*(1-oneAgain)
      for(let i=0;i<3;i++){
         const P=[428+i*78,521]
         show(i===0?1:h,()=>ringLabel(P,i+1,i===0?mint:gold))
      }
      span(X(1088/1225),X(lerp(1088,1204,h)/1225),445,gold,3)
   })
 }
 const chartN=n=>138+(n-2)*65
 function minima(){
    const spread=S(52.73,53.59),tight=S(54.86,55.85),zoom=S(55.72,56.43)
    for(let j=0;j<2;j++){
       const b=benchmark(2+j),y=lerp(191+j*206,519-b.worst*420,zoom)
       const c=colors[j+2]
       const slot=i=>[272+20.75*i,y]
       const F=[chartN(8),y]
       const grow=S(53.77+.34*j,54.52+.36*j)
       for(let i=0;i<35;i++){
          const p=point([272+20.75*b.minimum,y],slot(i),spread)
          const z=point(p,F,zoom)
          if(zoom<1)dot(z,7.6,i<Math.round(grow*b.minimum)?c:rule,paper,.8)
       }
       show(1-zoom,()=>{
          text(title(2+j),257,y-65,26,c,'left',345)
          show(grow,()=>text(b.minimum+' / 35',941,y-65,34,c))
          const P=[slot(b.minimum-1)[0],y]
          show(grow,()=>pin(P,c))
          show(tight,()=>{
            const z=[1047+74*j,y]
            line([1000,y],z,c,2,[5,5]);ringLabel(z,'?',c,23,28)
          })
       })
    }
    show(win(55.24,55.51,55.65,55.98),()=>text(L('各取最低值','Separate minima'),658,300,28,ink))
 }
 const curvePoint=(j,n,worst)=>[chartN(n),519-420*benchmark(2+j,n)[worst?'worst':'top1']]
 function curves(){
   const u=S(55.84,57.12),right=S(57.56,58.48)
   const close=S(58.64,59.09)
   const label=L('雜訊','Noise')
   show(S(55.81,56.21)*(1-close),()=>{
     path([[138,78],[138,519],[1048,519]],grey,2)
     text(label,1148,519,26,grey)
     for(const v of [.2,.4,.6,.8,1]){
       const y=519-v*420
       text(100*v+'%',115,y,23,dim,'right')
       line([138,y],[1048,y],dim+'3A',1.8,[4,5])
     }
     for(const n of noise)markX([chartN(n),519],n+'%',grey,31,25)
     text('p = 40%',1014,69,29,gold)
   })
   for(let j=0;j<2;j++){
      const c=colors[2+j]
      for(const low of [true,false]){
         const A=noise.map(n=>curvePoint(j,n,low))
         const Z=A.map((P,i)=>point(A[2],P,ease(1.6*u-.23*abs(i-2))))
         show((1-close)*(low?1:u),()=>{
           path(Z,c,low?2.5:3.8,low?[6,6]:[])
           for(const P of Z)dot(P,5.3,low?paper:c,c,1.5)
         })
         const P=point(Z[3],Z[4],right)
         show(win(56.72,57.14,58.64,58.99),()=>{
           const n=right<.5?12:16
           const dp=benchmark(2+j,n)
           const value=low?dp.worst:dp.top1
           const bump=low?-32+64*j:lerp(-49+127*j,34-68*j,S(57.69,58.36))
           const W=[P[0]+61+20*S(57.06,57.72),P[1]+bump]
           if(low&&right<.7)return
           line(P,W,c,2)
           pin(P,c,6)
           show(1-win(57.51,57.79,58.17,58.49),()=>text(pct(value),W[0]+8,W[1],26,c,'left',96))
         })
      }
   }
   show(win(56.12,56.6,58.48,58.86),()=>{
     text(title(2),309,52,26,rose,'center',287)
     text(title(3),614,52,26,mint,'center',310)
     text(L('最低','Minimum'),426,449,25,dim)
     line([334,449],[262,449],dim,2,[6,6])
   })
 }
 if(s.params){networkPair(s.params,false,true);return}
 if(q<10.22)show(1-S(9.75,10.22),()=>networkPair(filmPair()))
 if(q>=9.69&&q<19.44)show(S(9.69,10.17)*(1-S(18.61,19.44)),response)
 if(q>=18.77&&q<21.49)show(S(18.77,19.16)*(1-S(20.74,21.49)),vectors)
 if(q>=20.77&&q<23.18)show(1-S(22.81,23.18),chordNet)
 if(q>=22.81&&q<28.43)show(S(22.81,23.18)*(1-S(27.96,28.28)),ranking)
 if(q>=27.74&&q<32.79)show(1-S(31.69,32.74),greedy)
 if(q>=31.57&&q<38.44)show(1-S(37.72,38.39),fitting)
 if(q>=37.66&&q<44.17)show(S(37.66,38.38)*(1-S(43.63,44.17)),scenarios)
 if(q>=43.59&&q<53.42)show(S(43.59,44.18)*(1-S(52.79,53.42)),compare)
 if(q>=52.73&&q<56.43)show(S(52.73,53.28),minima)
 if(q>=55.81&&q<59.39)curves()
 if(q>=58.67)show(S(58.67,59.32),()=>networkPair(filmPair(true),true))
 // Trace the dropout-aware curve back to its seven actual sites.
 if(q>58.62&&q<59.47){
   const src=curvePoint(1,16,false),u=S(58.62,59.47)
   for(const [i,id]of layouts[3].entries()){
      const dst=pos(id),route=t=>quad(src,[599,89+62*i],dst,t)
      const v=ease(1.25*u-.04*i)
      show(4*v*(1-v),()=>trail(route,v,mint,7,.23))
   }
 }
 if(q>61.65){
   // Sweep the seven possible omissions as an invitation to use the lab.
   // This cursor does not change the fixed illustrative omission.
   const sweep=S(61.65,62.95)
   for(const [i,id]of layouts[3].entries()){
      const h=ease(1-abs(i-6*sweep))
      const P=pos(id)
      show(h*win(61.65,61.89,62.79,62.98),()=>{
        arc(P,31,mint,0,tau,3)
        line(P,[chartX(i),459],mint+'80',2,[5,6])
        text('?',chartX(i),480,31,mint)
      })
   }
 }
}
