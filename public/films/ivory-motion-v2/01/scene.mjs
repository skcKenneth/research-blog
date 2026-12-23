/** A ripple that fooled the average. Geometry uses logical pixels.
 * Local cue phase, including every intervening frame, is deterministic on seek. */
import {cases,runs} from './data.mjs'
import {flow,dynamics} from './data-flow.mjs'
import {windows} from './data-windows.mjs'
const white='#FFF3E7', dim='#C8C0CC', iris='#BCACFF', sea='#60DDCA', pink='#FF88A4',
  sun='#FFD27A', grid='#514658', wine='#7A1E3A', bg='#17141C'
const {sin,cos,PI,abs,hypot,sqrt}=Math, tau=2*PI
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), mix=(a,b,u)=>a+(b-a)*u
function ease(q,a,b){const f=clip((q-a)/(b-a));return f*f*(3-2*f)}
const fix=(x,n=6)=>x.toFixed(n)
const sample=(n,d)=>cases.find(r=>r.n===n&&r.d===d)
const row=(n,d)=>runs.find(r=>r.n===n&&r.d===d)
const defaults={n:256,d:64,left:0,right:1000}
export function windowStats({n,d,left:i,right:j}){
  const r=sample(n,d), start=n*i/1000,end=n*j/1000, mean=(r.f[j]-r.f[i])/(end-start)
  return {start,end,mean,error:abs(mean-.2)*500}
}
export const lab={
  chapter:5,
  title:['移動平均區間','Move the averaging window'],
  intro:['原文 24 組實驗中有 8 組預先計算了曲線。改變左右端點，從累積面積即時計算平均。先試首 10%，再選後半段。','Eight of the 24 runs have precomputed curves. Move the endpoints to calculate a mean from cumulative areas. Try the first 10%, then the last half.'],
  controls:[
    {key:'n',label:['最高波數 N','Highest wave number N'],value:256,options:[[128,'128','128'],[256,'256','256']]},
    {key:'d',label:['初始衰減率 s','Initial decay s'],value:64,options:[128,64,32,16].map(d=>[d,'1/'+d,'1/'+d])},
    {key:'left',label:['起點','Start'],value:0,min:0,max:990,step:1},
    {key:'right',label:['終點','End'],value:1000,min:10,max:1000,step:1}
  ],
  normalize(p,key){
    p.left=clip(Math.round(p.left),0,990)
    p.right=clip(Math.round(p.right),10,1000)
    if(p.right-p.left<10){
      if(key==='left')p.left=p.right-10
      else p.right=p.left+10
    }
  },
  format(k,v){return k==='d'?'1/'+v:k==='n'?String(v):v/10+'%'},
  readout(p){
    const {start,end,mean,error}=windowStats(p), e=error<.005?'< 0.005%':fix(error,2)+'%'
    const range='t ∈ ['+Number(fix(start,3))+', '+Number(fix(end,3))+']'
    return [range+' 的平均為 '+fix(mean)+'，相對真值 0.2 的誤差為 '+e+'。',range+' gives a mean of '+fix(mean)+'. Relative error against 0.2 is '+e+'.']
  }
}
// The same helpers are used by the native player and HD export.
function geometry(c,lang){
  c.lineCap='round';c.lineJoin='round'
  function label(str,x,y,size=25,col=white,max=1150,align='center',weight=600){
    if(typeof str!=='string')str=String(str)
    const font=n=>weight+' '+n+'px "Microsoft JhengHei", Arial, sans-serif'
    c.font=font(size)
    if(str.length*size>max){const w=c.measureText(str).width;if(w>max)c.font=font(size*max/w)}
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
    c.fillText(str,x,y)
  }
  function pair(zh,en,x,y,max,col=white,size=25,align='center'){
    if(lang==='both'){
      label(zh,x,y-14,size,col,max,align)
      label(en,x,y+15,Math.max(20,size-4),col,max,align,500)
    }else label(lang==='zh'?zh:en,x,y,size,col,max,align)
  }
  function fade(alpha,fn){
    if(alpha<=0)return
    const saved=c.globalAlpha;c.globalAlpha*=clip(alpha);fn();c.globalAlpha=saved
  }
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function path(pts,col=grid,w=2,fill=false,dash=false){
    c.beginPath();c.moveTo(...pts[0])
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
    if(fill){c.fillStyle=col;c.fill();return}
    if(dash)c.setLineDash([7,8])
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
    if(dash)c.setLineDash([])
  }
  const line=(x,y,x1,y1,col=grid,w=2,dash=false)=>path([[x,y],[x1,y1]],col,w,false,dash)
  function circle(x,y,r,col,w=0){
    c.beginPath();c.arc(x,y,r,0,tau)
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    else {c.fillStyle=col;c.fill()}
  }
  function point(x,y,col,r=7){
    circle(x,y,r*2.3,col+'21');circle(x,y,r+2,bg);circle(x,y,r,col)
  }
  const diamond=(x,y,r,col)=>path([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],col,1,true)
  function arrow(x,y,u,v,col=white,w=4){
    const n=hypot(u-x,v-y)
    if(n<1)return
    const h=Math.min(14,n*.4), a=(u-x)*h/n,b=(v-y)*h/n
    line(x,y,u-.6*a,v-.6*b,col,w)
    path([[u,v],[u-a+b*.47,v-b-a*.47],[u-a-b*.47,v-b+a*.47]],col,1,true)
  }
  function curve(fn,col,w=4,m=128){
    const pts=[]
    for(let i=0;i<=m;i++)pts.push(fn(i/m))
    path(pts,col,w)
  }
  function math(text,x,y,size=32,col=white,align='center'){
    c.font='400 '+size+'px "Cambria Math",Georgia,"Microsoft JhengHei",serif'
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=col
    c.fillText(String(text),x,y)
  }
  return {c,label,pair,fade,rect,path,line,circle,point,diamond,arrow,curve,math}
}
export function energyAt(q){
  const b=4+ease(q,3,3.85),k=mix(1,sqrt(25/34),ease(q,4.7,5.66))
  return {a:3*k,b:b*k,k}
}
export function movieWindow(q){
  return {...defaults,left:Math.round(500*ease(q,5,5.64)),right:100+Math.round(150*ease(q,3,3.59)+750*ease(q,4,4.62))}
}
export function draw(c,s){
  const g=geometry(c,s.lang)
  if(s.params||s.chapter>=4)return windows(g,s,{movieWindow,windowStats,runs,cases,defaults,sample,row})
  if(s.chapter<=1)return flow(g,s,row)
  return dynamics(g,s,energyAt)
}
