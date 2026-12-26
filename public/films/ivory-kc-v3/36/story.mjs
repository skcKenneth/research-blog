// Sweep a grid of 16 identities into 16 annular sectors. Shared gold edges
// are determined by the type labels of the very first teaching state.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {study,state,patterns} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math
const blue='#494A90'
const between=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)]
function words(g,lang,z,e,x,y,size=26,col=ink,width=350){
 if(lang!=='en')text(g,z,x,y-(lang==='both'?size*.67:0),size,col,'center','bold',width)
 if(lang!=='zh')text(g,e,x,y+(lang==='both'?size*.63:0),size,col,'center','bold',width)
}
function hoop(g,p,r,col,w=2){
 g.beginPath();g.arc(...p,r,0,2*PI);g.lineWidth=w;g.strokeStyle=col;g.stroke()
}
function bracket(g,x,X,y,col=gold){
 line(g,[x,y],[X,y],col,3)
 for(const xx of [x,X])line(g,[xx,y-8],[xx,y+8],col,2.7)
}
function path(g,pts,col,w,dash=[]){
 if(pts.length<2)return
 g.save()
 g.setLineDash(dash)
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.lineWidth=w
 g.beginPath();g.moveTo(...pts[0])
 for(let k=1;k<pts.length;k++)g.lineTo(...pts[k])
 g.stroke()
 g.restore()
}
const tints=[paper,'#F0BECC','#DCDCF5'],colors=[ink,wine,blue]
const {min,max,floor}=Math
function fill(g,pts,color){
 g.beginPath();g.moveTo(...pts[0])
 for(let j=1;j<pts.length;j++)g.lineTo(...pts[j])
 g.closePath();g.fillStyle=color;g.fill()
}
function token(g,p,r,b){
 const c=colors[b]
 if(b===1){
   dot(g,p,r+2.2,paper);dot(g,p,r,c)
   dot(g,[p[0]-r*.232,p[1]-r*.25],r*.23,'#F3CAD7')
 }else{
   const shape=v=>[[p[0],p[1]-v],[p[0]+v,p[1]],[p[0],p[1]+v],[p[0]-v,p[1]]]
   fill(g,shape(r*1.18+2.1),paper)
   fill(g,shape(r*1.18),c)
   fill(g,shape(r*.51),paper)
 }
}
const type=(pattern,i)=>pattern[i]==='A'?1:2
const sample=(N,fn)=>Array.from({length:N},(_,j)=>fn(j/(N-1),j))
function open(g,f,lang){
 const unfold=step(f,.577,.937)
 const p=patterns[0]
 const spot=(x,y)=>{
    const a=(x-2)*1.077,r=263-26*y
    const ring=[640+1.71*r*sin(a),293-r*cos(a)]
    return between(ring,[400+120*x,68+120*y],unfold)
 }
 const edge=(x,y,d=1,s=1)=>d?sample(17,a=>spot(x+a*s,y)):[spot(x,y),spot(x,y+s)]
 const show=(x,y)=>step(f,.022+.059*x+.048*(3-y),.194+.059*x+.048*(3-y))
 fade(g,1-step(f,.842,.978),()=>{
   for(let y=0;y<4;y++)for(let x=0;x<4;x++){
     const i=4*y+x,b=type(p,i),a=show(x,y)
     if(a===0)continue
     fade(g,a,()=>{
       fill(g,[...edge(x,y,1,a),...edge(x,y+1,1,a).reverse()],tints[b])
       path(g,edge(x,y,1,a),y?(p[i]===p[i-4]?pale:gold):ink,y&&p[i]!==p[i-4]?3:1.7)
       if(y===3)path(g,edge(x,y+1,1,a),ink,1.7)
       path(g,edge(x,y,0),x?(p[i]===p[i-1]?pale:gold):ink,x&&p[i]!==p[i-1]?3:1.7)
       path(g,edge(x+a,y,0),x===3?ink:pale,1.45)
       if(a>.57)token(g,spot(x+.5,y+.5),mix(7.1,16.95,unfold)*step(a,.57,1),b)
     })
   }
   const t=step(f,.396,.749)
   fade(g,t,()=>{
     const point=spot(2,1.5)
     path(g,edge(2,1,0),gold,6)
     hoop(g,point,13+9*sin(PI*t),gold,2.3)
     glow(g,point,gold,7.6)
   })
 })
 opening(g,f,body.landing,()=>paint(g,0,lang),blue)
}
// Trace the 16 outer unit sides clockwise, starting at the northwest corner.
const perimeter=pattern=>{
 const sides=[]
 for(let k=0;k<4;k++){
   for(let i=0;i<4;i++){
     const p=[[i,0],[4,i],[4-i,4],[0,4-i]][k]
     const v=[[1,0],[0,1],[-1,0],[0,-1]][k]
     const j=[i,3+4*i,15-i,12-4*i][k]
     sides.push({a:p,b:[p[0]+v[0],p[1]+v[1]],type:type(pattern,j)})
   }
 }
 return sides
}
const layouts=body.puzzleStrings.slice(1)
const sides=layouts.map(perimeter)
const widths=sides.map(s=>s.filter(r=>r.type===1).length)
function puzzleBoard(g,id,u,v,w,lang){
 const turn=id?v:u
 const hold=step(u,.008,.138)*(1-step(w,.074,.353))
 const pitch=mix(body.puzzlePitch,74,step(u,.037,.388))
 const x=body.puzzleCenters[id],y=mix(304,240,step(u,.037,.388))
 const p=layouts[id]
 const pt=([j,k])=>[x+pitch*(j-2),y+pitch*(k-2)]
 const count=widths[id]
 const run=16*step(turn,.097,.763),lay=step(turn,.472,.893)
 const rim=sides[id]
 fade(g,hold,()=>{
   for(let i=0;i<16;i++){
     const j=i%4,k=i>>2
     const origin=pt([j,k]),b=type(p,i)
     g.fillStyle=tints[b];g.fillRect(...origin,pitch+.22,pitch+.22)
     if(j)line(g,origin,pt([j,k+1]),p[i]===p[i-1]?'#AB9270':gold,p[i]===p[i-1]?1.6:4)
     if(k)line(g,origin,pt([j+1,k]),p[i]===p[i-4]?'#AB9270':gold,p[i]===p[i-4]?1.6:4)
     token(g,pt([j+.5,k+.5]),.17*pitch,b)
   }
   const length=26,base=x-8*length
   let na=0,nb=0
   for(const [i,e] of rim.entries()){
     const a=pt(e.a),b=pt(e.b),col=colors[e.type]
     const carried=unit(run-i),q=between(a,b,carried)
     const mid=between(a,b,.5)
     const cup=step(lay,.31*i/16,.66+.31*i/16)
     const index=e.type===1?na++:count+nb++
     const dx=base+length*index
     line(g,a,b,col,4.6)
     if(e.type===1)dot(g,mid,5.8,wine)
     fade(g,carried,()=>{
       line(g,a,q,col,9)
       const left=between(a,[dx+3,459],cup),right=between(b,[dx+23,459],cup)
       const arc=sin(PI*cup)*(.85+index/16)*35
       left[1]+=arc;right[1]+=arc
       line(g,left,right,col,8.3)
       if(cup>.6)token(g,between(left,right,.5),8.1,e.type)
     })
     if(run>0&&run>=i&&run<i+1)glow(g,q,gold,7.9)
   }
   fade(g,step(turn,.761,.984),()=>{
     const end=base+length*count
     bracket(g,base,end,494,wine)
     text(g,count+' / 16  =  '+(count===4?'1 / 4':'3 / 4'),x,552,38,wine)
   })
   fade(g,step(u,.268,.511),()=>words(g,lang,'圓點外圍比例','Circle rim share',x,56,24,wine,402))
 })
}
function measure(g,u,v,w,lang){
 fade(g,1-step(u,.014,.145),()=>body.finalAnswer(g,{lang}))
 if(!u)return
 for(let id=0;id<2;id++)puzzleBoard(g,id,u,v,w,lang)
 fade(g,step(u,.137,.22)*(1-step(w,.05,.28)),()=>{
   text(g,'S = 0.5',640,238,37,ink)
   line(g,[531,294],[749,294],gold,2.7,[7,6])
   fade(g,step(v,.67,.967),()=>{
     text(g,'× 3',640,346,47,wine)
     for(let i=1;i<3;i++){
       const x=body.puzzleCenters[1]-208+i*104
       line(g,[x,482],[x,506],wine,3.3)
     }
   })
 })
}
// Recompute the two small mosaics from identical starts. Frame k and the
// point at horizontal coordinate k always come from the same run.
function traces(g,w,z,lang){
 const open=step(w,.071,.441),motion=.55*step(w,.309,1)+.45*step(z,0,.803)
 const time=80*motion
 const X=t=>468+344*t/80,Y=s=>434-304*s
 const finish=step(z,.703,.999)
 for(let k=0;k<2;k++){
   const sim=study(0,k),m=state(sim,time)
   const cx=mix(body.puzzleCenters[k],k?1039:241,open)
   const y=mix(240,302,open),pitch=mix(12.333,12.82,open)
   const pt=(i,j)=>[cx+pitch*(i-15),y+pitch*(j-15)]
   const col=colors[k+1]
   fade(g,open,()=>{
     for(let j=0;j<30;j++)for(let i=0;i<30;i++){
       const id=m.map[j*30+i]
       if(!id)continue
       let end=i+1
       while(end<30&&m.map[j*30+end]===id)end++
       g.fillStyle=tints[m.type[id]];g.fillRect(...pt(i,j),pitch*(end-i)+.22,pitch+.23)
       i=end-1
     }
     const mixed=[]
     for(const [i,j,a,b,t] of m.edges){
       const p=pt(i,j),q=pt(a,b)
       if(t===1)mixed.push([p,q])
       line(g,p,q,t===1?gold:t>=2?ink:'#997D8A',t===1?3.45:t>=2?1.85:1.37)
     }
     for(let i=1;i<=16;i++)token(g,pt(...m.mid[i]),10.1,m.type[i])
     fade(g,sin(PI*finish),()=>{
       for(const [p,q] of mixed)line(g,p,q,gold,6.5)
     })
     fade(g,step(open,.66,.98),()=>{
       if(!k)words(g,lang,'基準','Baseline',cx,63,25,col,362)
       else words(g,lang,'無周長懲罰','No perimeter cost',cx,63,25,col,383)
       text(g,'S = '+m.index.toFixed(3),cx,553,35,col)
     })
   })
   fade(g,step(open,.4,.92),()=>{
     const points=[]
     for(let i=0;i<=floor(time);i++)points.push([X(i),Y(sim.frames[i].index)])
     const q=[X(time),Y(m.index)]
     points.push(q)
     path(g,points,col,3.7)
     glow(g,q,col,6.9)
     if(finish>.05)hoop(g,q,11.5+3.4*sin(finish*PI),col,2.1)
   })
 }
 fade(g,step(open,.62,1),()=>{
   words(g,lang,'16 個區塊','16 patches',640,63,25,pale,359)
   words(g,lang,'相同起點','Same start',640,146,23,ink,342)
   line(g,[468,231],[468,434],pale,2.25);line(g,[468,434],[812,434],pale,2.25)
   text(g,'S',470,203,30,ink)
   text(g,'0',468,468,24,pale)
   text(g,'80',810,468,24,pale)
   words(g,lang,'輪數','Sweeps',640,497,23,pale,273)
 })
}
function ending(g,t,lang){
 const frac=(a,b)=>unit((t-a)/(b-a))
 const u=frac(A,B),v=frac(B,C),w=frac(C,D),z=frac(D,F)
 g.lineJoin=g.lineCap='round'
 if(w<.38)measure(g,u,v,w,lang)
 if(w>.07)traces(g,w,z,lang)
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
