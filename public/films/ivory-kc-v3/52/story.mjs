import {opening,step,unit,mix,fade,line,dot,glow,text,ink,wine,pale,gold,paper} from './identity.mjs'
import * as body from './body/scene.mjs'
import {risk,means,saved,follow} from './body/data.mjs'
import {original,sections} from './timing.mjs'
import {stateAt} from '../frames.mjs'
export const nativePalette=true,lab=body.lab
const [intro,cut,[A,B,C,D,F]]=sections
const paint=(g,t,lang,params=null)=>body.draw(g,stateAt(original,t,lang,params,lab))
const {PI,sin,cos}=Math,leaf='#365E4A'
const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
function open(g,f,L){
 const wrap=step(f,.49,.945)
 fade(g,1-step(f,.80,.976),()=>{
  for(const k of [-1,1]){
   const pos=(u)=>between([640-476*cos(PI*u),261+k*190*sin(PI*u)],[159+956*u,329+k*63.84],wrap)
   for(let i=0;i<60;i++){
    const u=step(f,.009*i,.108+.009*i)
    if(u>0)line(g,pos(i/60),pos((i+u)/60),k>0?leaf:gold,i%3?1.4:3.8)
   }
   dot(g,pos(step(f,.001,.65)),6,k>0?leaf:gold)
  }
 })
 opening(g,f,body.landing,()=>paint(g,0,L),leaf)
}
function words(g,L,z,e,x,y,col=ink,r=25,w=430){
 if(L!=='en')text(g,z,x,y-(L==='both'?r*.66:0),r,col,'center','bold',w)
 if(L!=='zh')text(g,e,x,y+(L==='both'?r*.66:0),r,col,'center','bold',w)
}
function close(g,t,L){
 const a=unit((t-A)/(B-A)),b=unit((t-B)/(C-B)),c=unit((t-C)/(D-C)),d=unit((t-D)/(F-D))
 const move=step(a,.37,.98),change=step(b,.03,.92),summary=step(c,.05,.95),show=step(d,.04,.94)
 g.lineCap=g.lineJoin='round'
 const v=follow(12).at(-1).position,p0=[159+79.7*12,329-5.32*(v-50)]
 fade(g,1-move,()=>paint(g,original.duration-.001,L))
 fade(g,step(a,.01,.47)*(1-move),()=>{g.beginPath();g.arc(...p0,18+48*a,0,2*PI);g.strokeStyle=gold;g.lineWidth=3;g.stroke()})
 const X=i=>233+197*i
 const Y=v=>442-(v-5)*36
 fade(g,move,()=>{
  fade(g,step(move,.93,1),()=>text(g,'b = 0.12',209,71,29,gold,'center','bold'))
  for(let i=0;i<5;i++){
   const [x,y]=risk[i],start=[X(i)-47,Y(x)],end=[X(i)+47,Y(y)],p=between(start,end,change)
   const col=x<y?wine:leaf
   const base=between(p0,start,move)
   dot(g,base,7,ink)
   line(g,base,p,col,5.7)
   if(change)dot(g,p,9,col)
   if(i<2){
    fade(g,show,()=>{
     g.beginPath();g.arc(...p,18+22*sin(PI*show),0,2*PI);g.strokeStyle=wine;g.lineWidth=3.4;g.stroke()
     text(g,['+0.098','+0.101'][i],X(i),485,25,wine,'center','bold')
    })
   }
  }
  fade(g,change,()=>{
    text(g,'CVaR₉₅',464,71,29,leaf,'center','bold')
    text(g,means[0][0].toFixed(3)+'  →  '+means[0][1].toFixed(3),850,71,39,ink,'center','bold')
    for(let j=0;j<2;j++){
     const y=Y(means[0][j])
     line(g,[123,y],[123+1022*change,y],j?leaf:ink,2.3,j?[6,7]:[14,6])
    }
  })
  fade(g,summary,()=>{
   const k=means[1][1]/means[1][0]
   const x0=686
   line(g,[x0,414],[x0+407,414],ink,7)
   line(g,[x0,446],[x0+407*mix(1,k,summary),446],leaf,7)
   text(g,'−'+saved+'%',1094,505,31,leaf,'center','bold',177)
   words(g,L,'平均換手','Mean turnover',783,519,ink,22,263)
  })
  fade(g,show,()=>words(g,L,'兩個情境尾損上升','Higher tail loss in two cases',325,550,wine,23,453))
 })
}
export function draw(g,s){
 if(s.params)return paint(g,0,s.lang,s.params)
 if(s.t<intro)return open(g,s.t/intro,s.lang)
 if(s.t<cut)return paint(g,s.t-intro,s.lang)
 close(g,s.t-cut,s.lang)
}
