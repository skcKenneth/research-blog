// EP07 · From a solar collector to the lowest coverage it is possible to audit.
// The body's published counts supply every point. Never mix teaching examples
// with field counts, or identify the two methods' minimizers with each other.
import {opening,step,mix,line,fade,dot,glow,text,wine,ink,paper,gold,teal,pale,red,unit} from './identity.mjs'
import * as body from './body/scene.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const lab=body.lab,nativePalette=true
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,p=null)=>body.draw(g,stateAt(original,t,lang,p,lab))
const {PI,sin,cos,max,min}=Math,tau=2*PI
const rail='#AC998A',blue='#00647A'
const win=(v,a,b,c,d)=>step(v,a,b)*(1-step(v,c,d))
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const xy=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
function circle(g,[x,y],r,col,w=2){
 g.beginPath();g.arc(x,y,r,0,tau);g.lineWidth=w;g.strokeStyle=col;g.stroke()
}
function diamond(g,[x,y],r,col=teal){
 g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y)
 g.closePath();g.fillStyle=col;g.fill()
}
function arrow(g,x,z,y,c,w=3){
 if(z-x<12)return
 line(g,[x,y],[z-3,y],c,w)
 for(const d of [-1,1])line(g,[z-9,y+5*d],[z,y],c,w)
}
// The initial body's held cursor has already advanced a fraction of a sample.
const u0=.08/1.15,i0=4+3*u0*u0*(3-2*u0)
const sun=[260+14*i0,98+23*cos(.37*i0)]
const example=j=>[119+1042*j/15,507-448*body.illustrative(j).y]
function question(g,f,lang){
 opening(g,f,sun,()=>stock(g,0,lang),blue)
 // The solar spokes outside the KC become the 12 rays of the actual sun.
 const lean=step(f,.62,.965),turn=step(f,.31,.62)
 const centre=xy([640,293],sun,lean),r=mix(160,32,lean)
 for(let j=0;j<12;j++){
   const a=tau*(j/12-.25+.06*(turn-1))
   const P=d=>[centre[0]+d*cos(a),centre[1]+d*sin(a)]
   const s=step(f,.25+.021*j,.382+.021*j)
   fade(g,s*(1-step(f,.815,.964)),()=>{
     const e=r+mix(19,32/3,lean)*s
     line(g,P(r),P(e),gold,2.4)
     fade(g,1-step(f,.48,.71),()=>dot(g,P(e),3.4,gold))
   })
 }
 // Light reaches the cells, then the measured trace starts at the left.
 fade(g,win(f,.826,.897,.953,.997),()=>{
   for(let i=0;i<6;i++){
     const p=[centre[0]+(i-2.5)*7,centre[1]+33],z=[208+(i-2.5)*28,175]
     const q=step(f,.838+.004*i,.92+.004*i)
     line(g,p,xy(p,z,q),gold,1.7)
     dot(g,xy(p,z,q),3,gold)
   }
 })
 fade(g,win(f,.887,.908,.958,1),()=>{
   const progress=i0*step(f,.89,.988)
   for(let j=0;j<progress;j++)line(g,example(j),example(min(j+1,progress)),gold,4.5)
   glow(g,example(progress),gold,6)
 })
}
// Four quarters with five sensor conditions per quarter. The repeated issued
// counts within a quarter are real. Preserve those identities in the collapse.
const ramps=body.support.at(-1)
const rows=body.support.flatMap((site,i)=>[15,60].map((minutes,h)=>{
 const cells=site.flatMap(([a])=>[1,0].map(event=>body.summary({...a,minutes,event})))
 const valid=cells.filter(a=>a.eligible)
 const worst=[0,1].map(m=>valid.reduce((a,b)=>a.methods[m].coverage<=b.methods[m].coverage?a:b))
 return {i,h,site:cells[0].site,minutes,cells,worst,low:worst.map((a,m)=>a.methods[m].coverage)}
}))
const best=rows.reduce((a,b)=>a.low[1]>=b.low[1]?a:b)
const closest=best.worst[1],top=best.low[1]
const Y=r=>105+94*r.i+40*r.h, X=x=>250+1300*(x-.30)
const groupX=k=>261+249*Math.floor(k/5)+(k%5-2)*34
const base=483
const grid=v=>step(v,.318,.676)
// One point for each actual group. Horizontal position is coverage. Tiny
// vertical offsets distinguish marks at identical values, never sample weights.
const spread=k=>((k*17)%9-4)*2.65
const trace=(r,k,m)=>[X(r.cells[k].methods[m].coverage),Y(r)+spread(k)]
function issued(g,a,b){
 const miss=example(11),touch=[miss[0],507-448*body.illustrative(11).lo]
 // Follow the gap in the last illustration, then let the gold drawing tip
 // start an empty count scale. The miss itself is not a recorded observation.
 fade(g,win(a,.01,.082,.126,.205),()=>{
   line(g,miss,touch,red,5)
   circle(g,miss,10+18*step(a,.017,.18),red,2.6)
 })
 const lineAt=base-80*mix(3.88,1.36,step(b,.015,.197))
 fade(g,win(a,.087,.16,.26,.37),()=>{
   const point=xy(touch,[miss[0],lineAt],step(a,.118,.199))
   glow(g,point,gold,6)
 })
 const out=step(b,.258,.413),s=step(a,.138,.346)
 const reload=step(b,.006,.174)
 fade(g,(1-out)*s,()=>{
   const ends=[143,1141].map(x=>[mix(miss[0],x,s),lineAt])
   line(g,ends[0],ends[1],gold,3,[10,7])
   fade(g,1-step(s,.74,1),()=>ends.forEach(p=>glow(g,p,gold,5)))
   text(g,'I = 80',86,lineAt,28,gold)
   line(g,[143,base],[1141,base],rail,2)
   text(g,'CSGS8',241,58,35,ink)
   text(g,'15 min',421,58,34,ink)
   text(g,'|ΔP| / C  ≥',671,58,35,wine)
   text(g,'15%',829,58,36,wine)
   if(reload>0){
     arrow(g,884,mix(884,1026,reload),58,gold)
     fade(g,reload,()=>text(g,'10%',1091,58,36,teal))
   }
 })
 const sweep=step(a,.26,.89)
 for(const [k,pair] of ramps.entries()){
   const x=groupX(k),q=Math.floor(k/5),j=k%5
   const arrive=step(a,.242+.019*k,.439+.019*k)
   const rise=step(b,.012+.002*k,.203+.002*k)
   const next=pair[0].i
   const y=base-mix(pair[1].i*3.88,next*1.36,rise)*arrive
   const cross=step(b,.258+.001*k,.59+.001*k)
   const start=[x,y],end=trace(rows[8],2*k,0)
   fade(g,arrive*(1-out),()=>{
     const col=y<lineAt?teal:red
     line(g,[x,base],[x,y],col,5)
     if(j===2){
       text(g,'Q'+(q+1),x,539,31,pale)
       fade(g,step(arrive,.72,1)*(1-step(b,.003,.061)),()=>text(g,pair[1].i,x,y-37,35,red))
       fade(g,step(rise,.77,1),()=>text(g,next,x,y-37,35,teal))
     }
   })
   const bright=win(sweep,k/20-.10,k/20,k/20+.037,k/20+.18)*(1-step(a,.89,.997))
   const path=u=>{
     const p=xy(start,end,u)
     return [p[0],p[1]-(27+9*j)*sin(PI*u)]
   }
   fade(g,arrive*(1-step(b,.602,.675)),()=>{
     fade(g,bright*(1-rise),()=>circle(g,start,13+2*bright,gold,2.1))
     if(cross>0&&cross<1)for(let h=1;h<=5;h++)fade(g,.57-h*.091,()=>{
       line(g,path(max(0,cross-.028*h)),path(max(0,cross-.028*(h-1))),red,3)
     })
     const p=path(cross),r=mix(8,4.1,cross)
     dot(g,p,r+1.8,paper)
     dot(g,p,r,cross>.26||y>lineAt?red:teal)
   })
 }
}
// For every site and horizon, scan the two clouds separately. A connector
// measures the difference of their minima, never two values for one subgroup.
function row(g,r,b,c,d){
 const y=Y(r),j=r.i*2+r.h
 const first=step(b,.326+.016*(9-j),.591+.012*(9-j))
 const low=r.low.map(X)
 const approach=step(b,.614,.966)
 const second=step(c,.006+.014*j,.217+.012*j)
 const read=step(c,.198,.495)
 const raise=step(c,.284+.037*j,.574+.038*j)
 const seen=step(d,.083,.493)
 const bestOne=r===best
 const level=mix(.442,top,seen),hit=step(level,r.low[1]-.013,r.low[1]+(bestOne?0:.013))
 fade(g,first,()=>{
   if(!r.h)text(g,'CSGS'+r.site,94,y+20,27,ink)
   text(g,r.minutes+' min',194,y,24,pale)
   line(g,[250,y],[mix(1160,900,step(c,.756,.981)),y],rail+'73',1.25)
 })
 const scanner=(f,method)=>{
   const col=method?teal:red,edge=low[method]
   const x=min(edge,X(mix(.294,method ? .815 : .754,f)))
   fade(g,first*win(f,.003,.085,.864,.999),()=>{
     line(g,[x,y-14],[x,y+14],col,2.35)
     line(g,[x-7,y-14],[x,y-14],col,2.35)
     line(g,[x-7,y+14],[x,y+14],col,2.35)
   })
 }
 // At original cutoffs every one of the 40 groups per row qualifies.
 if(raise<1)for(const [k,v] of r.cells.entries()){
   if(!v.eligible)continue
   const p=trace(r,k,0),q=trace(r,k,1)
   const grew=step(b,.358+.013*(9-j)+k*.002,.513+.012*(9-j)+k*.002)
   const landed=j===8&&k%2===0
   const load=landed?step(b,.584,.645):grew
   fade(g,.60*load*(1-step(approach,.39,1)),()=>{
     const x=landed?p:xy([X(.90),y],p,grew)
     dot(g,x,3.95,red)
   })
   fade(g,.65*second*(1-step(read,.48,1)),()=>{
     diamond(g,xy(p,q,second),4.8)
   })
 }
 scanner(approach,0);scanner(read,1)
 const show=step(approach,(r.low[0]-.294)/.460-.06,(r.low[0]-.294)/.460+.045)
 const left=[low[0],y],right=[low[1],y]
 fade(g,show,()=>{
   dot(g,left,9.8,paper);dot(g,left,7.7,red)
 })
 fade(g,show*raise,()=>{
   const tip=mix(low[0]+9,low[1]-11,raise)
   const col=bestOne&&seen>.97?gold:teal
   line(g,[low[0]+10,y],[tip,y],col,3.4)
   arrow(g,low[0]+10,tip,y,col,3.1)
 })
 const found=step(read,(r.low[1]-.294)/.521-.05,min(1,(r.low[1]-.294)/.521+.04))
 const mark=found*(.60+.4*raise)
 fade(g,mark,()=>{
   diamond(g,right,9.3,paper)
   diamond(g,right,7.45,teal)
 })
 fade(g,win(raise,.075,.23,.72,.999),()=>{
   glow(g,[mix(low[0]+10,low[1]-11,raise),y],gold,4.9)
 })
 fade(g,hit*(1-step(d,.521,.747))*.85,()=>{
   const dist=unit((level-r.low[1])/.08)
   circle(g,right,11+9*dist,teal+'9B',1.9)
 })
}
function labels(g,b,c,d){
 const first=grid(b),firstRow=rows[0],near=X(firstRow.low[0]),newLow=X(firstRow.low[1])
 const minShown=step(b,.634,.844),after=step(c,.265,.491)
 const choose=step(c,.731,.945),last=step(d,.128,.333)
 fade(g,first,()=>{
   for(const val of [.3,.4,.5,.6,.7,.8,.9,1]){
     if(val===.8||val===.9)continue
     fade(g,val===1?1-choose:1,()=>{
       line(g,[X(val),77],[X(val),545],rail+'89',1.3,[4,6])
       text(g,Math.round(val*100)+'%',X(val),565,23,pale)
     })
   }
   text(g,'I ≥ 80',126,566,26,gold)
   fade(g,1-last,()=>{
     line(g,[X(.9),79],[X(.9),544],wine,2.1,[9,7])
     text(g,'90%',X(.9),51,32,wine)
   })
   fade(g,choose,()=>{
     line(g,[X(.8),79],[X(.8),mix(80,544,choose)],gold,3.35)
     text(g,'80%',X(.8),51,34,gold)
   })
 })
 fade(g,minShown,()=>{
   text(g,'min  K / I',124,51,30,ink)
   line(g,[near-19,68],[near-4,93],red,2.1)
   text(g,'Condition',near-26,49,28,red)
 })
 fade(g,after,()=>{
   line(g,[newLow+21,68],[newLow+4,93],teal,2.1)
   text(g,'Descriptor',newLow+44,49,28,teal)
 })
 // The farthest diamond to the right determines whether any site passed.
 fade(g,win(d,.02,.115,.51,.662),()=>{
   const x=X(mix(.442,top,step(d,.083,.493)))
   line(g,[x,78],[x,545],teal+'BC',2.45,[6,5])
 })
}
function magnify(g,t,d){
 const p=[X(top),Y(best)],q=[X(.8),p[1]]
 const source=xy(p,q,.5),lens=[1091,355],r=136
 const reach=step(d,.439,.778)
 const actual=(q[0]-p[0]),k=13
 const a=[lens[0]-.5*actual*k,lens[1]],b=[lens[0]+.5*actual*k,lens[1]]
 // True 13× horizontal magnification of the shortfall, with a separate
 // uncluttered view of the line and the winning diamond.
 fade(g,step(d,.362,.5),()=>{
   circle(g,source,16,gold,2.2)
   const mid=xy(source,lens,reach),R=mix(16,r,reach)
   const angle=Math.atan2(lens[1]-source[1],lens[0]-source[0])
   const tangent=Math.acos((16-r)/Math.hypot(lens[0]-source[0],lens[1]-source[1]))
   for(const u of [-1,1]){
     const at=(p,r)=>[p[0]+r*cos(angle+u*tangent),p[1]+r*sin(angle+u*tangent)]
     line(g,at(source,16),at(mid,R),gold+'9F',1.85)
   }
   dot(g,mid,R,paper)
   circle(g,mid,R,gold,2.6)
   const here=xy(p,a,reach),there=xy(q,b,reach)
   const height=mix(8,33,reach)
   line(g,[there[0],there[1]-height],[there[0],there[1]+height],gold,3.7)
   line(g,here,there,wine,3.8)
   diamond(g,here,mix(6.3,12,reach))
   fade(g,step(d,.689,.876),()=>{
      text(g,(100*top).toFixed(1)+'%',a[0],294,31,teal)
      text(g,'<',lens[0]+4,294,30,wine)
      text(g,'80%',b[0]+4,294,31,gold)
      text(g,closest.methods[1].k+' / '+closest.i,lens[0],429,32,ink)
   })
   fade(g,win(t,F+.11,F+.85,F+1.33,F+2.33),()=>{
      const v=step(t,F+.13,F+1.58)
      glow(g,xy(a,b,v),wine,5)
   })
   fade(g,win(t,F+1.77,F+2.32,F+2.91,F+3.62),()=>{
      circle(g,p,11+3*sin(PI*step(t,F+1.77,F+3.62)),teal,2.1)
   })
 })
}
function finish(g,t,lang){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 fade(g,1-step(a,.114,.278),()=>stock(g,original.duration-.00001,lang))
 if(b<.68)issued(g,a,b)
 if(b>.317){
   labels(g,b,c,d)
   for(const r of rows)row(g,r,b,c,d)
   if(d>.36)magnify(g,t,d)
 }
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return question(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 finish(g,s.t-cut,s.lang)
}
