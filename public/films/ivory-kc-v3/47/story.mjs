// The pen sits on the crest of the first occupied interval.
import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {ceiling,scope,bound} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math
const blue='#086C70'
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
const sample=(N,fn)=>Array.from({length:N},(_,j)=>fn(j/(N-1),j))
const gray='#d8c9bb'

const {landing}=body
function open(g,f,lang){
 const release=step(f,.557,.916)
 const O=[[131,339],[334,194],[615,112],[948,177],[1157,346]]
 const S=O.map((p,j)=>between(p,[156+242*j,328],release))
 fade(g,1-step(f,.803,.97),()=>{
   for(let j=0;j<4;j++){
     const v=step(f,.051*j,.34+.066*j)
     const height=mix([65,42,49,84][j],94,release)
     const where=u=>{
       const a=between(S[j],S[j+1],u)
       a[1]-=4*u*(1-u)*height
       return a
     }
     const p=sample(73,q=>where(v*q))
     const kept=1-step(f,.37+.047*j,.695+.039*j)
     const color=j===0?blue:j===2?gold:wine
     path(g,p,gray,2.6,[6,4])
     const left=j===0?1:kept
     if(left>0)path(g,sample(64,u=>where(u*v*left)),color,3.65)
     fade(g,step(v,.01,.21)*(j===0?1:kept),()=>{
       const u=j===0?mix(v,.5,release):left*v
       glow(g,where(u),color,6.3)
     })
   }
   for(let j=0;j<5;j++){
     const v=step(f,.049*j,.264+.066*j)
     fade(g,v,()=>{
       hoop(g,S[j],10+6*v,wine,2)
       for(let k=0;k<(j===0||j===4?1:2);k++)dot(g,[S[j][0]+(j===0||j===4?0:k===0?-5:5),S[j][1]],4,wine)
     })
   }
 })
 opening(g,f,landing,()=>paint(g,0,lang),blue)
}
const point=(k,i)=>[278+310*k+52*(i%3),218+76*Math.floor(i/3)]
const t8=ceiling(8)
const read=(g,s,x,y,col=ink,size=31,width=384)=>text(g,s,x,y,size,col,'center','bold',width)
function shrink(g,m,v,w,lang){
 const select=step(w,.06,.64)
 const expand=step(w,.21,.84)
 fade(g,m,()=>{
    for(let k=0;k<3;k++){
      const life=[8,20,50][k]
      const rowFade=k===2?1:1-select
      fade(g,rowFade,()=>{
        const col=k===0?wine:k===2?blue:gold
        for(let i=0;i<9;i++){
          const enter=step(m,.012*i,.82+.012*i)
          const home=point(k,i)
          const pos=between([186+742*(t8-.25)/.75,498],home,enter)
          const now=between(pos,[510+130*(i%3),186+108*Math.floor(i/3)],expand)
          const amp=step(w,.298+.043*i,.626+.038*i)
          hoop(g,now,18,col,2)
          if(k===0){
            for(const s of [-1,1])line(g,[now[0]-10,now[1]-10*s],[now[0]+10,now[1]+10*s],wine,3.3)
          }else dot(g,now,8.7,col)
          if(k===2)fade(g,amp,()=>hoop(g,now,24,gold,2.5))
        }
        fade(g,1-select,()=>read(g,'T = '+life,330+k*310,141,col,28))
      })
    }
    fade(g,(1-select)*step(m,.65,.91),()=>{
       read(g,'0 / 56',641,468,wine,41,356)
       words(g,lang,'全域合格候選','Globally qualified candidates',640,546,25,wine,647)
    })
    fade(g,expand,()=>{
      read(g,'T ≥ 50',640,77,blue,34)
      read(g,'(2, 2, 2)',279,281,wine,38)
      read(g,'9 / 9',990,284,blue,36)
      bracket(g,434,854,483,gold)
      read(g,'min L = 0.98855',642,544,ink,29,505)
    })
 })
}

function ending(g,t,lang){
 const frac=(a,b)=>unit((t-a)/(b-a))
 const u=frac(A,B),v=frac(B,C),w=frac(C,D),z=frac(D,F)
 g.lineJoin=g.lineCap='round'
 const reform=step(u,.033,.257),fold=step(v,.48,.873),leave=step(z,.006,.43)
 if(reform<1)fade(g,1-reform,()=>body.finalAnswer(g,{lang}))
 if(fold<1){
   const k=1.73+.81*step(u,.03,.884)+.91*step(u,.739,1)+.23*step(v,.013,.42)
   fade(g,reform*(1-fold),()=>body.balanced(g,lang,k,8))
   fade(g,step(u,.01,.14)*(1-step(u,.76,.99)),()=>{
      const k=step(u,.164,.886)
      for(const i of [0,1]){
        const x=398+i*484
        const p=[x+(1-2*i)*155*k,207+49*k*k]
        hoop(g,p,14+6*sin(PI*k),gold,2.1)
        glow(g,p,gold,7.6)
      }
   })
   fade(g,step(u,.924,1)*(1-step(v,.451,.579)),()=>{
     const h=step(v,.003,.434)
     const x=186+742*(t8-.25)/.75
     const y=258-39*h
     line(g,[x,479],[x,y+34],wine,2,[6,5])
     read(g,'0.773 < 0.80',x,y,wine,33)
   })
 }
 if(fold>0&&leave<1)fade(g,1-leave,()=>shrink(g,fold,v,w,lang))
 if(z>0){
   const progress=step(z,.024,.901)
   fade(g,step(z,.09,.415),()=>body.scopeAnswer(g,lang,progress))
   // One marker travels from a qualified training point to the out-of-scope
   // point with the largest observed lower bound in the held-out sample.
   const end=body.scopePoint(30)
   const p=between([770,186],end,step(z,.074,.671))
   fade(g,step(z,.005,.13)*(1-step(z,.61,.796)),()=>{
     line(g,p,[1056,149],gold,2.3,[4,5])
     glow(g,p,gold,8.4)
   })
   fade(g,step(z,.71,.96),()=>{
     read(g,'T ≥ 50',1144,293,wine,26,151)
     read(g,'L ≥ 0.95',300,205,blue,24,195)
   })
 }
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 ending(g,s.t-cut,s.lang)
}
