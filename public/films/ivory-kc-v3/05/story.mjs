// Two histories for one pair of observations. The first pin, the extra
// reading and every profile below use the body's synthetic density model.
import {opening,mix,step,text,line,glow,fade,dot,wine,ink,paper,gold} from './identity.mjs'
import * as body from './body/scene.mjs'
import {N,A,motion,local,parts,measure} from './body/dataModel.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[a,b,c,d,f]]=sections
const stock=(g,t,lang,p=null)=>body.draw(g,stateAt(original,t,lang,p,lab))
const copper='#9B4421',grey='#66585A',sepia='#A16315',bronze='#D78C30'
const index=110,xp=index/N,peak=72,read=measure(.5,index)
const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const win=(t,i,j,k,l)=>step(t,i,j)*(1-step(t,k,l))
const plus=([x,y],dx,dy)=>[x+dx,y+dy]
const lerp=(p,q,u)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)]
const row=n=>arr(N+1,j=>n(j===N?0:j/N))
const M=row(x=>motion(x,.5)),L=row(x=>local(x,.5))
const over=M.map((v,i)=>Math.max(v,L[i]))
const head=i=>[110+1060*i/N,494-56*A[i]]
function path(g,p,col,k=0,dash=[]){
 if(p.length<2)return
 g.beginPath();g.moveTo(...p[0])
 for(let i=1;i<p.length;i++)g.lineTo(...p[i])
 if(k){g.strokeStyle=col;g.lineWidth=k;g.setLineDash(dash);g.stroke();g.setLineDash([])}
 else{g.fillStyle=col;g.closePath();g.fill()}
}
function gradient(g,p,q,first,last){
 const z=g.createLinearGradient(...p,...q)
 z.addColorStop(0,first);z.addColorStop(1,last);return z
}
function pin(g,p,k,col,edge=paper,width=2){
 dot(g,p,k,col)
 if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
}
function legacyPin(g,p,r,col){
 const [x,y]=p,h=3.6*r
 const grad=g.createRadialGradient(x,y,0,x,y,h)
 grad.addColorStop(0,col+'5A');grad.addColorStop(.42,col+'30');grad.addColorStop(1,col+'00')
 g.fillStyle=grad;g.fillRect(x-h,y-h,2*h,2*h);pin(g,p,r,col)
}
function legacyText(g,value,x,y,size,col,align='center',max=1160){
 g.font='500 '+size+'px "Cambria Math","Microsoft JhengHei","Segoe UI Symbol",Arial,sans-serif'
 g.textAlign=align;g.textBaseline='middle';g.fillStyle=col
 g.fillText(String(value),x,y,max)
}
function prologue(g,t,lang){
 const apex=head(peak)
 opening(g,t,apex,()=>{
   // Keep the numeral clear while the pen passes over its eventual position.
   if(t>=.982)return stock(g,0,lang)
   g.save();g.beginPath();g.rect(0,181,1280,539);g.clip();stock(g,0,lang);g.restore()
   fade(g,step(t,.921,.982),()=>legacyText(g,A[peak].toFixed(2),apex[0],apex[1]-34,29,wine))
 },copper)
 // The last stroke opens into the sampled shoulders of the tall peak.
 const r=step(t,.766,.974)
 fade(g,win(t,.747,.844,.91,.999),()=>{
   for(const sign of [1,-1]){
     const samples=arr(1+Math.floor(41*r),i=>head(peak+sign*i))
     path(g,samples,gold,3.1)
     for(let j=4;j<samples.length;j+=4){
       const p=samples[j],v=step(41*r,j,j+8)
       fade(g,v*.62,()=>line(g,p,[p[0],mix(p[1],494,v)],copper,1.45))
       dot(g,p,2.7,gold)
     }
   }
 })
}

// Keep the last two readouts attached to the same sample while the axis
// widens. Only the coordinate labels retire before we count out cell 110.
function readouts(g,P,Q,lang,u){
 const L=(z,e)=>lang==='zh'?z:lang==='en'?e:z+'  '+e
 fade(g,1-u,()=>{
   for(const [p,y,x,color,label,v,dash] of [[P,202,970,wine,L('移動','Motion'),read.moving,[]],
                                             [Q,359,978,copper,L('原地','Local'),read.stationary,[8,5]]]){
     const m=lerp([x,p[1]],p,u),z=lerp([1017,y],p,u)
     path(g,[p,m,z],color+(color===wine?'86':'8D'),2,[5,6])
     line(g,plus(z,-7,0),plus(z,39,0),color,4,dash)
     legacyText(g,label,1076,y-47,27,color,'left',155)
     legacyText(g,v.toFixed(4),1076,y,34,color,'left',158)
   }
   legacyText(g,'|Δ| = '+read.gap.toFixed(4),1121,488,30,gold,'center',224)
   legacyText(g,'x = '+xp.toFixed(4),348,570,31,ink)
   legacyText(g,'t = 0.50',682,570,31,ink)
 })
}
function field(g,t,lang){
 const u=step(t,a+.25,a+2.62),x0=mix(535,640,u),w=mix(867,1040,u)
 const y=mix(489,468,u),scale=44-u
 const at=(x,h=0)=>[x0+w*(x-.5),y-scale*h]
 const points=r=>arr(N+1,i=>at(i/N,r?r[i]:0))
 const base=points(),m=points(M),l=points(L),hi=points(over)
 path(g,base,grey,1.8)
 const leave=step(t,a+.04,a+1.16)
 fade(g,1-leave,()=>{
   for(const x of [0,.25,.5,.75,1]){
     const [j,k]=at(x)
     line(g,[j,k-4],[j,k+6],grey,2)
     legacyText(g,x,j,k+29,23,grey)
   }
   legacyText(g,'x',at(1)[0]+28,y,24,ink)
 })
 path(g,[...m,...hi.slice().reverse()],copper+'50')
 path(g,[...l,...hi.slice().reverse()],wine+'42')
 fade(g,.24,()=>path(g,[...l,...base.slice().reverse()],gradient(g,[0,y-304],[0,y],copper+'8B',copper+'18')))
 path(g,l,copper,4,[8,6]);path(g,m,wine,4.3)
 const J=base[index],P=m[index],Q=l[index],top=[J[0],mix(69,57,u)]
 const take=1-step(t,c-1.04,c-.51)
 const draw=step(t,a+.76,b-.47)
 const scan=draw*index
 fade(g,take*step(t,a+.87,a+1.56),()=>{
   for(let j=0;j<=Math.floor(scan);j++){
     const h=j%10===0?17:6
     line(g,plus(base[j],0,3),plus(base[j],0,3+h),j%10===0?ink:grey,1.35)
   }
   const h=at(scan/N)
   fade(g,1-step(t,b-.47,b-.1),()=>glow(g,plus(h,0,12),gold,5.2))
   text(g,'0',base[0][0],y+56,25,grey)
   text(g,'j = '+index,J[0],y+62,34,gold)
   text(g,'t = 0.50',259,111,39,ink)
 })
 fade(g,take,()=>{line(g,top,J,gold,2.6,[5,5]);path(g,[plus(top,-11,-20),plus(top,11,-20),top],gold)})
 line(g,P,Q,gold,5)
 legacyPin(g,P,8,wine);pin(g,Q,7,paper,copper,3);pin(g,J,4,ink,paper,1.8)
 readouts(g,P,Q,lang,leave)
 const first=step(t,b+.04,b+1.54),next=step(t,b+2.85,b+4.75)
 // Trace the individual vertical ordinates out from the same ground point.
 const ray=win(t,a+2.52,a+3.16,b+.76,b+1.28)
 fade(g,ray,()=>{
   const q=lerp(plus(J,-16,0),plus(P,-16,0),step(t,a+2.74,b+.59))
   line(g,plus(J,-16,0),q,gold,1.95)
   glow(g,q,gold,6.2)
 })
 const label=(p,h,color,draw,label,value)=>{
   const end=[p[0]+128,h]
   const q=lerp(p,end,draw)
   fade(g,take*draw,()=>{
     line(g,p,q,color,2.3,[5,6])
     glow(g,p,color,8)
     text(g,label,end[0]+20,h,29,color,'left','bold')
     text(g,'≈ '+value.toFixed(2),end[0]+270,h,42,color,'left')
   })
 }
 label(P,104,wine,first,'搬移   Motion',read.moving)
 label(Q,535,copper,next,'原地增減   Local',read.stationary)
 fade(g,take*win(t,b+2.23,b+2.77,b+4.82,b+5.63),()=>{
   const r=step(t,b+2.21,b+4.58)
   glow(g,lerp(P,Q,r),gold,7.8)
 })
 // Highlight the measured portions of the two profiles with a short moving
 // trace. It never changes the point probe's position or footprint.
 for(const [curve,col,start] of [[m,wine,b-.05],[l,copper,b+2.98]]){
   const stage=step(t,start,start+2.85)
   fade(g,win(stage,0,.1,.87,1),()=>{
     for(const sign of [-1,1]){
       const k=Math.round(72*stage)
       const pts=arr(Math.min(k,16)+1,i=>curve[index+sign*(k-i)])
       path(g,pts,col,6)
       dot(g,pts[0],4.8,col)
     }
   })
 }
}

// The x axis turns from horizontal into vertical. Time opens across it.
// The live profile remains the advancing edge of the time plane, and the
// known initial profile folds out to the left. Both outer scales are equal.
const nT=120,channels=[.28,.58],level=[.43,1.25,2.18,3.16]
const axis=(x,h,q,t)=>[
  640+(x-.5)*1040*(1-q)+q*(660*(t-.5)+38*h),
  468-136*q+(x-.5)*526*q-(1-q)*(43*h+q*52*(t-.5))]
const center=(k,t,move)=>channels[k]+(move?(k?-.30:.30)*t:0)
// Four sampled level bands for each translating component and for the two
// lobes of local(x,t). These are density contours, not particle tracks.
function makeBands(move,k){
 const pick=move?((x,t)=>parts(x,t)[k]):local
 const section=arr(nT+1,i=>{
   const t=i/nT,x=center(k,t,move)
   return level.map(h=>[-1,1].map(side=>{
     let lo=0,hi=.145
     for(let j=0;j<24;j++){
       const v=(lo+hi)*.5
       if(pick(x+side*v,t)>h)lo=v
       else hi=v
     }
     return x+side*(lo+hi)/2
   }))
 })
 return {move,k,section}
}
const layers=[makeBands(false,0),makeBands(false,1),makeBands(true,0),makeBands(true,1)]
function strip(g,P,t,layer,accent){
 const {move,k,section}=layer
 const n=Math.floor(nT*t),alpha=t*nT-n
 const lift=(j,u)=>P(u,j/nT)
 const colour=move?wine:copper
 for(let i=0;i<level.length;i++){
   const edge=s=>{
     const a=arr(n+1,j=>lift(j,section[j][i][s]))
     if(alpha>0&&n<nT)a.push(P(mix(section[n][i][s],section[n+1][i][s],alpha),t))
     return a
   }
   const low=edge(0),high=edge(1)
   const l=move?['25','38','4A','4C']:['21','29','3C','46']
   path(g,[...low,...high.slice().reverse()],colour+l[i])
   if(i===1){
     for(const p of [low,high])path(g,p,colour+'7A',1.4,move?[]:[5,5])
   }
 }
 const p=P(center(k,0,move),0),q=P(center(k,t,move),t)
 line(g,p,q,move?wine:sepia,move?3.1:2.8,move?[]:[9,6])
 fade(g,accent,()=>{
   for(const j of [p,q])pin(g,j,5.3,colour)
 })
}
function walls(g,q,t,focus){
 const model=step(t,c+.03,c+3.35),now=.5+.5*model
 const P=(x,r,h=0)=>axis(x,h,q,r)
 const back=step(q,.21,.77),unfurl=step(q,.13,.84)
 const right=row(x=>motion(x,now)),left=row(x=>local(x,now))
 const start=A.concat(A[0])
 const wall=(r,values,scale=1)=>values.map((v,i)=>P(i/N,r,v*scale))
 const base=wall(now,right,0),m=wall(now,right),l=wall(now,left)
 const top=wall(now,right.map((v,i)=>Math.max(v,left[i])))
 const join=step(model,.78,1),rise=step(q,.29,.98)
 const origin=wall(0,start,0),init=wall(0,start,-rise)
 fade(g,unfurl,()=>{
   // Formerly adjacent x samples now occupy the same row for every time.
   for(let j=0;j<=N;j+=8)line(g,P(j/N,0),P(j/N,now),j%64===0?'#D5C7B4':'#EBE3D4',j%64===0?1.45:.9)
   for(const layer of layers)strip(g,P,now,layer,rise)
   fade(g,1-step(t,c+3.6,c+4.45),()=>{
     const probe=P(xp,.5)
     line(g,P(0,.5),P(1,.5),gold,1.9,[4,8]);glow(g,probe,gold,6.5)
   })
 })
 fade(g,back,()=>{
   path(g,[...init,...origin.slice().reverse()],gradient(g,init[peak],origin[peak],wine+'70',copper+'17'))
   for(let j=0;j<N;j+=3)line(g,origin[j],init[j],copper+'45',1.2)
   path(g,origin,grey,1.8);path(g,init,wine,5.6);path(g,init,bronze,2.8,[8,6])
 })
 path(g,base,grey,1.8)
 path(g,[...m,...top.slice().reverse()],copper+'50')
 path(g,[...l,...top.slice().reverse()],wine+'42')
 fade(g,.24*(1-join),()=>{
   path(g,[...l,...base.slice().reverse()],gradient(g,[0,164],[0,468],copper+'8B',copper+'18'))
 })
 fade(g,join,()=>{
   path(g,[...m,...base.slice().reverse()],gradient(g,m[148],base[148],wine+'70',copper+'17'))
   for(let j=0;j<N;j+=3)line(g,base[j],m[j],copper+'45',1.2)
 })
 path(g,l,copper,4,[8,6]);path(g,m,wine,mix(4.3,5.6,join))
 fade(g,join,()=>path(g,l,bronze,2.8,[8,6]))
 fade(g,win(model,.025,.24,.93,1),()=>{
   for(const k of [0,1]){
     const p=center(k,now,true),a=P(p,now),v=P(p,now,motion(p,now))
     line(g,a,v,wine,2)
     glow(g,v,wine,6)
     const j=k?148:72
     line(g,base[j],l[j],copper,2,[5,5]);pin(g,l[j],6,paper,copper,2)
   }
 })
 // Fold the probe down as the same vertical sample becomes a time slice.
 fade(g,focus,()=>{
   const a=P(xp,now),b=P(xp,now,right[index]),z=P(xp,now,left[index])
   line(g,b,z,gold,5);legacyPin(g,b,8,wine);pin(g,z,7,paper,copper,3);pin(g,a,4,ink,paper,1.8)
 })
 fade(g,step(q,.76,1),()=>{
   text(g,'t = 0',201,105,37,ink)
   fade(g,step(t,c+3.35,c+3.84),()=>text(g,'t = 1',1079,105,37,ink))
 })
 // On arrival, check the two predictions at every cell, not just the
 // probe. The last repeated sample closes the periodic drawing only.
 const check=step(t,c+3.37,d-.26)
 fade(g,win(t,c+3.27,c+3.64,d-.36,d+.07),()=>{
   const j=Math.min(N-1,Math.floor(N*check))
   line(g,base[j],m[j],gold,3.1)
   glow(g,m[j],gold,7)
   for(let i=0;i<j;i+=3)line(g,base[i],m[i],gold+'70',2)
 })
 choices(g,P,t,init,m)
}
function choices(g,P,t,init,final){
 const both=step(t,d-.47,d+.19)
 fade(g,both,()=>{
   for(const [p,q] of [[init[72],P(72/N,0)],[final[148],P(148/N,1)]]){
     line(g,p,q,gold,2,[5,6]);glow(g,p,gold,7.4)
   }
 })
 const time=step(t,d+.06,f-.76)
 const rise=step(t,d-.02,d+.93),still=step(t,d+1.64,f-.91)
 fade(g,win(t,d-.1,d+.31,f-1.2,f-.51),()=>{
   // A cross section cuts the two component ridges simultaneously.
   const spots=[0,1].map(k=>P(center(k,time,true),time))
   line(g,spots[0],spots[1],wine+'76',2.2)
   for(const [j,p] of spots.entries())glow(g,p,wine,j===0?7.8:5.6)
 })
 // The stationary alternative stays at fixed spatial locations. The paired
 // highlights extend in both time directions, with no moving marker.
 fade(g,still,()=>{
   const u=step(t,d+1.67,f+1.47)
   for(const x of channels){
     for(const s of [-1,1]){
       const p=P(x,.5),q=P(x,.5+s*.478*u)
       line(g,p,q,paper,5.3,[9,7])
       line(g,p,q,copper,3.2,[9,7])
     }
   }
 })
 for(const [label,r,color,y,where,off] of [
   ['搬移？   Motion?',rise,wine,533,P(.43,.5),-34],
   ['原地增減？   Local change?',still,copper,105,P(.28,.5),32]
 ]){
   const p=plus(where,0,Math.sign(off)*-9)
   const end=[640,y+off]
   fade(g,r,()=>{
     const v=lerp(p,end,r)
     line(g,p,v,paper,5.4);line(g,p,v,color,2.4,color===wine?[]:[6,5])
     glow(g,where,color,6.1)
     text(g,label,640,y,32,color,'center','bold')
   })
 }
}
function ending(g,t,lang){
 g.save();g.lineJoin='round';g.lineCap='round'
 if(t<c-.5)field(g,t,lang)
 else walls(g,step(t,c-.5,c+3.34),t,1-step(t,c-.48,c+.61))
 g.restore()
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return prologue(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
