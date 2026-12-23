/** Solar forecasts. State and display are fully determined by the selected cues or lab controls.
 * Dataset order fixed in extract.py. Published estimates and arithmetic examples stay separate.
 */
import {cells,stations,thresholds,capacities} from './data.mjs'
const {PI,sin,cos,abs,hypot}=Math
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const mix=(a,b,p)=>a+(b-a)*p
function move(q,a,b){const x=clamp((q-a)/(b-a));return x*x*(3-2*x)}
const f=(n,d=1)=>n.toFixed(d),pct=(v,d=1)=>f(v*100,d)+'%'
const conds=[['完整輸入','Full input'],['移除輻照','No irradiance'],['移除天氣','No weather'],['移除近期功率','No recent power'],['合併移除','Combined outage']]
const methods=['Condition','Descriptor']
const horizon=h=>h===15?0:1
const mean=arr=>arr.reduce((a,v)=>a+v,0)/arr.length
export const defaults={site:2,quarter:1,minutes:15,condition:2,event:1,level:1}
export function summary({site,quarter,minutes,condition,event,level}){
  const si=stations.indexOf(site),hi=horizon(minutes)
  if(si<0||![1,2,3,4].includes(quarter)||![15,60].includes(minutes)
    ||!conds[condition]||![0,1].includes(event)||![0,1,2].includes(level))throw new Error('Unknown group')
  const k=((((si*4+quarter-1)*2+hi)*5+condition)*2+event)*3+level
  const row=cells[k],a=row[0],i=row[1]
  return {site,quarter,minutes,condition,event,level,threshold:thresholds[hi][level],capacity:capacities[si],
    a,i,eligible:i>=80,methods:methods.map((method,j)=>({
      method,k:row[j+2],coverage:row[j+2]/i,service:row[j+2]/a,width:row[j+4],score:row[j+6]
    }))}
}
export function shortfalls(minutes,level=1){
  const sites=stations.map(site=>{
    const valid=[]
    for(let quarter=1;quarter<=4;quarter++)for(let condition=0;condition<5;condition++)for(let event=0;event<2;event++){
      const r=summary({site,quarter,minutes,condition,event,level})
      if(r.eligible)valid.push(r)
    }
    const worst=methods.map((_,j)=>Math.max(0,...valid.map(v=>.9-v.methods[j].coverage)))
    return {site,worst,ramps:valid.filter(v=>v.event).length,improvement:worst[0]-worst[1],
      width:mean(valid.map(v=>v.methods[1].width-v.methods[0].width)),
      score:mean(valid.map(v=>v.methods[1].score-v.methods[0].score))}
  })
  return {sites,ramps:sites.reduce((a,v)=>a+v.ramps,0),improvement:mean(sites.map(v=>v.improvement)),
    width:mean(sites.map(v=>v.width)),score:mean(sites.map(v=>v.score))}
}
export function score(l,u,y){return u-l+20*Math.max(l-y,y-u,0)}
export function isRamp(before,after,capacity,minutes){
  return abs(after-before)+4*Number.EPSILON*capacity>=capacity*thresholds[horizon(minutes)][1]
}
export function expand(l,u,correction,C=1){
  return [Math.max(0,l-Math.max(0,correction)), Math.min(C,u+Math.max(0,correction))]
}
export const lab={
  title:['漏掉了哪幾組？','Which groups fall short?'],
  chapter:4,
  intro:['用研究的預存群組比較兩種方法。先切換急變與非急變，再試較高門檻。寬度除以容量，已發出少於 80 個區間的群組不參加排名。',
         'Compare saved groups from the study. Switch between ramp and non-ramp, then raise the threshold. Width is relative to capacity. Groups with fewer than 80 issued intervals are excluded from rankings.'],
  controls:[
    {key:'site',label:['確認站點','Site'],options:stations.map(i=>[i,'CSGS'+i,'CSGS'+i])},
    {key:'quarter',label:['測試季度','Test quarter'],options:[1,2,3,4].map(i=>[i,'2020 Q'+i,'2020 Q'+i])},
    {key:'minutes',label:['時距','Horizon'],options:[[15,'15 分鐘','15 min'],[60,'60 分鐘','60 min']]},
    {key:'condition',label:['感測條件','Sensor inputs'],options:conds.map((v,i)=>[i,...v])},
    {key:'event',label:['事後事件','Realised event'],options:[[1,'急變','Ramp'],[0,'非急變','Non-ramp']]},
    {key:'level',label:['急變門檻（15／60 分鐘）','Threshold (15 / 60 min)'],
      options:[[0,'7.5% / 15%','7.5% / 15%'],[1,'10% / 20%','10% / 20%'],[2,'15% / 25%','15% / 25%']]}
  ].map(c=>({...c,value:defaults[c.key]})),
  readout(p){
    const r=summary(p)
    const stats=lang=>r.methods.map(m=>m.method+' '+m.k+'/'+r.i+' = '+pct(m.coverage)+
      (lang?' · width ':'，相對寬度 ')+pct(m.width)+(lang?' · score ':'，相對評分 ')+f(m.score,3)).join(lang?'. ':'。')
    const t=pct(r.threshold,r.threshold===.075?1:0),k='A = '+r.a+' · I = '+r.i
    const status=r.eligible?['符合樣本量要求','Eligible for comparison']:['少於 80 個，資料不足，排除於排名外','Fewer than 80, excluded from ranking']
    return ['急變門檻 '+t+'。'+k+'。'+status[0]+'。'+stats(0)+'。已發出及服務覆蓋率相同。區間評分越低越好。',
      'Ramp cutoff '+t+'. '+k+'. '+status[1]+'. '+stats(1)+'. Issued and service coverage coincide. Width and score use capacity units. Lower scores are better.']
  }
}
export function movieCell(q){
  if(q>=4.98)return {...defaults,site:8,minutes:60}
  return {...defaults,event:q<2?0:1}
}
export const nativePalette=true
const A='#365E4A',B='#A12B4B',teal='#086C70',gold='#875607',
      ink='#231F23',dim='#5E5256',rail='#AC998A',paper='#FBF6E9',wash='#E8DDCC',wine='#7A1E3A'
const {min,max,floor}=Math
const seq=(n,fn)=>Array.from({length:n},(_,j)=>fn(j))
const xy=(p,r,t)=>p.map((v,i)=>mix(v,r[i],t))
const plus=(p,x,y)=>[p[0]+x,p[1]+y]
const go=move,live=(q,a,b,r=.32)=>go(q,a,a+r)*(1-go(q,b-r,b))
const tint=[B,teal]
const axis=u=>119+1042*u
function pen(c,lang){
 c.lineJoin='round';c.lineCap='round'
 const label=(v,x,y,size=30,col=ink,width=900,align='center',math=true)=>{
   c.font=math?'400 '+size+'px "Cambria Math",Georgia,"Microsoft JhengHei",serif':'600 '+size+'px "Microsoft JhengHei","Segoe UI",sans-serif'
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=col
   c.fillText(String(v),x,y,width)
 }
 const pair=(z,e,x,y,width,col=ink,size=26)=>{
   if(lang!=='en')label(z,x,y-(lang==='both'?15:0),size,col,width,'center',false)
   if(lang!=='zh')label(e,x,y+(lang==='both'?15:0),max(21,size-3),col,width,'center',false)
 }
 const fade=(k,fn)=>{
   if(k<=.0001)return
   const old=c.globalAlpha;c.globalAlpha*=clamp(k)
   fn();c.globalAlpha=old
 }
 const poly=(pts,col=rail,w=2,dash=false)=>{
   c.beginPath();c.moveTo(...pts[0])
   for(let j=1;j<pts.length;j++)c.lineTo(...pts[j])
   if(!w){c.fillStyle=col;c.fill();return}
   if(dash)c.setLineDash([7,8])
   c.lineWidth=w;c.strokeStyle=col;c.stroke()
   if(dash)c.setLineDash([])
 }
 const line=(p,r,col,w,dash)=>poly([p,r],col,w,dash)
 const curve=(fn,col,w=3,end=1,dash=false,n=138)=>poly(seq(n+1,j=>fn(end*j/n)),col,w,dash)
 const dot=(p,r,col,b=null,w=2)=>{
   c.beginPath();c.arc(...p,r,0,PI*2);c.fillStyle=col;c.fill()
   if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke()}
 }
 const mark=([x,y],j=0,r=8,col=tint[j])=>{
   if(!j)return dot([x,y],r,col,paper,1.8)
   poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],col,0)
 }
 const arrow=(p,r,col=ink,w=3)=>{
   const dx=r[0]-p[0],dy=r[1]-p[1],length=hypot(dx,dy)
   if(length<.25)return
   const a=min(.55,(8+w)/length),u=dx*a,v=dy*a
   line(p,plus(r,-u*.75,-v*.75),col,w)
   poly([r,plus(r,-u-v*.46,-v+u*.46),plus(r,-u+v*.46,-v-u*.46)],col,0)
 }
 const brace=(x,z,y,col=ink,w=2.6)=>{
   line([x,y],[z,y],col,w)
   for(const u of [x,z])line([u,y-9],[u,y+9],col,w)
 }
 const tail=(fn,u,col,r=7,len=.13)=>{
   const p=fn(u)
   for(let i=1;i<=7;i++)fade(.8-i*.094,()=>dot(fn(max(0,u-i*len/7)),r*(1-i*.105),col))
   dot(p,r,col,paper)
 }
 return {label,pair,fade,poly,line,curve,dot,mark,arrow,brace,tail}
}
const trajectory=[.14,.23,.32,.35,.39,.50,.58,.64,.63,.62,.66,.26,.30,.49,.43,.38]

const starts=[0,10,20,31,42,53],tau=2*PI
const grid=(n,fn)=>seq(n+1,j=>fn(j/n))
function example(g,op,x=982,y=70){
 g.fade(op,()=>g.pair('示例','Illustration',x,y,240,dim,25))
}
function fill(g,top,base,c,amount=.16){
 g.fade(amount,()=>g.poly([...top,...base.slice().reverse()],c,0))
 for(let j=0;j<top.length;j+=2)g.fade(1.3*amount,()=>g.line(top[j],base[j],c,1.35))
}
function sun(g,x,y,r=38){
 g.dot([x,y],r,gold+'21',gold,2.3)
 g.dot([x,y],r*.57,gold)
 for(let j=0;j<12;j++){
   const a=j*tau/12
   g.line([x+r*cos(a),y+r*sin(a)],[x+1.33*r*cos(a),y+1.33*r*sin(a)],gold,2.4)
 }
}
// A hinged solar collector drawn from cells in its own local coordinates.
function panel(g,x,y,w,u=1){
 const p=(s,t)=>[x+w*(s-.5+.20*(.5-t)),y+w*(t-.5)*.48]
 g.line([x,y],[x,y+w*.40],dim,3)
 g.line([x-.17*w,y+w*.40],[x+.17*w,y+w*.40],dim,3)
 g.poly([p(0,0),p(1,0),p(1,1),p(0,1)],teal+'26',0)
 g.poly([p(0,0),p(u,0),p(u,1),p(0,1)],teal+'9d',0)
 for(let j=0;j<=6;j++)g.line(p(j/6,0),p(j/6,1),paper,2)
 for(let j=0;j<=3;j++)g.line(p(0,j/3),p(1,j/3),paper,2)
 g.poly([p(0,0),p(1,0),p(1,1),p(0,1),p(0,0)],teal,2)
}
export function illustrative(t){
 const j=min(14,floor(t)),y=mix(trajectory[j],trajectory[j+1],t-j)
 const center=.52+.097*cos((t-9)*.51),lo=center-.103,hi=center+.105
 const gap=max(0,lo-y,y-hi)
 return {y,lo,hi,gap,hit:gap===0}
}
function sunlight(g,q){
 const {label,line,curve,dot,tail,fade,pair,arrow}=g
 const i=4+3*go(q,-.08,1.07)+3*go(q,1.91,2.93)+3*go(q,2.94,3.91)+2*go(q,3.94,4.91)
 const stop=7+8*go(q,.82,1.97),pack=go(q,4.47,5.68)
 const X=t=>axis(t/15),Y=v=>mix(507-448*v,307,pack)
 const P=(t,field='y')=>[X(t),Y(illustrative(t)[field])]
 const z=illustrative(i),current=P(i)
 const sunX=260+14*i,sunY=98+23*cos(.37*i)
 fade(1-pack,()=>{
   sun(g,sunX,sunY,32)
   const x=208,y=213
   for(let j=0;j<6;j++){
     const ray=t=>xy([sunX+(j-2.5)*7,sunY+33],[x+(j-2.5)*28,y-38],t)
     const r=clamp((z.y-.12)/.56)
     fade(.45*r,()=>line(ray(0),ray(1),gold,1.55))
     const u=(q*.82+j*.19)%1
     fade(.71*r*sin(PI*u),()=>tail(ray,u,gold,3.2,.13))
   }
   panel(g,x,y,145,clamp(z.y/.68))
   for(const v of [0,.5,1]){
     line([v===1?609:v===.5?252:119,Y(v)],[1161,Y(v)],rail,1.2,true)
     label(pct(v,0),78,Y(v),23,dim)
   }
   example(g,1-go(q,4.55,4.81),1069,106)
   label('P / C',204,104,32,ink)
 })
 if(stop>7){
   const pts=k=>grid(100,u=>P(mix(7,stop,u),k))
   const lo=pts('lo'),hi=pts('hi')
   fill(g,hi,lo,teal,.18)
   for(const p of [lo,hi])g.poly(p,teal,3.4)
   fade(live(q,.91,2.44),()=>{
     const a=hi.at(-1),b=lo.at(-1)
     line(a,b,teal,3);label('U',a[0],a[1]-31,29,teal);label('L',b[0],b[1]+32,29,teal)
   })
 }
 // The continuously interpolated power trace is a drawing aid only.
 // Coverage is counted only at discrete readings.
 const pts=seq(floor(i)+1,j=>P(j))
 g.poly([...pts,current],gold,4.8)
 pts.forEach((p,j)=>{
   const a=illustrative(j)
   if(j>7){
     const b=P(j,a.y<a.lo?'lo':'hi')
     if(!a.hit)line(p,b,B,4)
     g.mark(p,a.hit?0:1,7,a.hit?A:B)
   }else dot(p,4.8,gold,paper)
 })
 fade(1-pack,()=>{
   tail(t=>P(t*i),1,gold,8,.082)
   line(current,[X(i),Y(0)],dim,1.9,true)
   if(i>=7&&z.gap>0){
     const b=P(i,z.y<z.lo?'lo':'hi')
     line(current,b,B,4)
     dot(b,5,B);g.mark(current,1,9,B)
   }
   fade(go(q,3.9,4.51),()=>label('90% ?',789,109,46,wine))
 })
}


export function groupExample(i){
 // Nine groups of twenty ordinary cases. One hard group of twenty.
 const hard=i>=180,rank=i%20
 return {hard,hit:hard?rank<9:rank<19}
}
function beads(g,q){
 const {label,fade,pair,dot,line,brace}=g
 const split=go(q,5.22,6.22),scrape=go(q,6.21,7.1),sort=go(q,7.07,7.89),merge=go(q,7.97,8.81)
 const leave=go(q,8.85,9.98)
 
 for(let i=0;i<200;i++){
   const {hit,hard}=groupExample(i),row=floor(i/20),j=i%20
   const x=mix(213+43*j,112+38*j,split)
   const y=mix(139+35*row,128+37*row,split)
   const a=xy([axis((i+.5)/200),307],[x,y],go(q,4.55+i*.0016,5.46+i*.0016))
   const b=hard?[990+43*(j%5),229+43*floor(j/5)]:[x,y]
   const h=xy(a,b,split)
   const reveal=hard?go(q,7.01+j*.025,7.46+j*.024):go(q,6.01+row*.044+j*.011,6.42+row*.044+j*.011)
   const idx=hard?(hit?171+j:189+j-9):(hit?19*row+j:180+row)
   const dest=[198+46*(idx%20),126+35*floor(idx/20)]
   const o=xy(h,dest,merge)
   const z=xy(o,[181+(i%10)*97,68],leave)
   fade(1-go(leave,.89,.995),()=>{
     const col=hit?teal:B
     if(reveal<1)dot(z,7,dim)
     fade(reveal,()=>g.mark(z,hit?0:1,8.2,col))
   })
 }
 fade(1-go(q,5.67,6.11),()=>{
   label('200',640,66,42)
   example(g,1,1009,79)
 })
 fade(live(q,5.91,8.39,.38),()=>{
   fade(go(q,6.22,6.81),()=>label('171 / 180 = 95%',458,68,36,teal))
   brace(112,796,472,teal)
   pair('普通組','Ordinary',454,532,291,teal,27)
   brace(983,1172,403,B)
   pair('困難組','Harder',1073,472,239,B,27)
   fade(go(q,7.13,7.61),()=>label('9 / 20 = 45%',1073,139,32,B))
 })
 fade(live(q,8.26,9.85,.48),()=>{
   const k=go(q,8.26,8.86)
   line([178,423],[178+910*k,423],wine,2.5)
   label('171 + 9',454,492,32);line([360,518],[548,518],ink,2)
   label('180 + 20',454,547,33)
   label('=    90%',787,518,48,wine)
 })
}
function attempts(g,q){
 const {label,dot,line,fade,pair,brace,arrow,tail}=g
 const first=go(q,9.38,10.01),fuse=go(q,15.74,16.94),upstream=go(q,16.81,17.95)
 const levels=[145,316,484]
 const slot=(i,j)=>[181+97*i,mix(levels[j],j===2?479:235,fuse)]
 const titles=['A','I','K']
 const names=[['嘗試','Attempts'],['發出','Issued'],['覆蓋','Covered']]
 example(g,live(q,12.86,15.84),1120,74)
 for(let j=0;j<3;j++){
   const show=j===0?first:go(q,9.88+j,10.31+j)
   fade(show*(1-(j===2?fuse:upstream)),()=>{
     const y=slot(0,j)[1]
     const w=j===0?10:j===1?8:7
     const extend=j===1?fuse:0
     const end=slot(w-1+extend*2,j)[0]
     g.poly([[145,y-20],[145,y+16],[end+38,y+16],[end+38,y-20]],rail,2.4)
     fade(1-fuse,()=>label(titles[j],85,y,40,j===2?teal:dim))
     fade((1-go(fuse,.04,.41))*go(q,10.25+j,10.84+j),()=>pair(...names[j],106,y+62,129,j===2?teal:ink,26))
     fade(live(q,12.83,15.93,.34),()=>label(w,end+85,y,35,j===2?teal:dim))
   })
 }
 for(let i=0;i<10;i++){
   const issued=i<8,covered=i<7
   const a=slot(i,0),b=slot(i,1),c=slot(i,2)
   const arrive=go(q,9.92+i*.075,10.35+i*.075)
   const send=issued?go(q,10.86+i*.079,11.43+i*.079):0
   const verify=covered?go(q,11.92+i*.063,12.6+i*.063):0
   const p=xy(xy(xy([a[0],68],a,arrive),b,send),c,verify)
   const z=xy(p,a,fuse)
   fade(go(q,9.57,9.96)*(1-upstream),()=>{
     if(i<8){
       fade(send*(1-fuse),()=>{
         line(a,b,rail,1.6,true)
         dot(a,9,paper,dim,2)
       })
       fade(verify*(1-fuse),()=>{
         line(b,c,rail,1.6,true)
         dot(b,9,paper,teal,2)
       })
     }
     const has=go(q,12.12,12.86)
     const k=covered?0:1,col=covered?teal:B
     fade(1-has+fuse,()=>dot(z,10,dim,paper))
     fade(has*(1-fuse),()=>g.mark(z,k,11,col))
   })
 }
 fade(live(q,12.92,15.92,.33),()=>{
   const stage=go(q,13.06,14.09)
   const switchDenom=go(q,14.15,15.04)
   const a=xy([848,484],[1013,369],stage),b=xy(xy([949,316],[1142,145],switchDenom),[1013,474],stage)
   fade(go(stage,.18,.51),()=>{
     const wide=go(stage,.27,.98)
     label('7',...a,37,teal);line([1013-49*wide,421],[1013+49*wide,421],ink,2.3)
     const k=go(q,14.14,14.93)
     const path=t=>[1142-127*t+38*sin(t*PI),178+296*t]
     fade(sin(k*PI),()=>{
       g.curve(path,wine,1.8,k,true);tail(path,k,wine,5)
     })
     fade(1-go(switchDenom,.11,.52),()=>label('8',...b,36))
     fade(go(switchDenom,.55,.88),()=>label('10',...b,36))
     fade(go(stage,.59,.97)*(1-go(switchDenom,.11,.52)),()=>label('87.5%',1153,420,36,teal))
     fade(go(switchDenom,.55,.98),()=>label('70%',1153,420,36,B))
   })
   fade(go(q,15.01,15.55),()=>{
     for(let i of [8,9]){
       const a=slot(i,0)
       line(a,plus(a,0,83),B,2,true)
       line(plus(a,-14,68),plus(a,14,96),B,3)
       line(plus(a,14,68),plus(a,-14,96),B,3)
     }
     label('W ?',1039,274,34,B)
   })
 })
 fade(live(q,15.97,17.45,.39),()=>{
   const u=go(q,16.11,17.02)
   for(let i=0;i<4;i++)for(let j=0;j<10;j++){
     const z=xy(slot(j,0),[181+97*j,144+72*i],u)
     dot(z,9,teal,paper,2)
   }
   fade(1-go(q,16.97,17.23),()=>label('I = A',640,513,44,teal))
 })
 fade(go(q,17.14,17.82)*(1-go(q,19.64,20.28)),()=>{
   const u=go(q,17.21,18.81)
   const p=[390,331],r=[904,184]
   const disappear=go(q,18.95,19.73)
   line([119,438],[1161,438],dim,2)
   brace(p[0],mix(p[0],r[0],u),478)
   label('h',649,536,34)
   line(p,[390,438],rail,2,true);line(r,[904,438],rail,2,true)
   const rdy=go(q,18.54,19.11)
   fade(rdy*(1-disappear),()=>{
     for(const pt of [p,r])dot(pt,20*rdy,teal+'26',teal,2)
   })
   fade(1-disappear,()=>{
     const trace=t=>[mix(390,904,t),mix(331,184,t)-48*sin(2*PI*t)]
     g.curve(trace,gold,4,u)
     tail(trace,u,gold,7)
     dot(p,9,gold,paper)
   })
   fade(disappear,()=>{
     dot(p,12,paper,B,2);label('?',390,286,37,B)
     line([352,364],[428,288],B,3)
   })
   label('P(t)',390,391,34,gold)
   label('P(t + h)',904,123,34,gold)
   fade(go(u,.68,.98),()=>dot(r,9,gold,paper))
 })
}


function sitesAndTime(g,q){
 const {label,fade,arrow,brace,line,dot,mark,pair}=g
 const rise=go(q,19.59,20.62),turn=go(q,21.73,22.35),split=go(q,24.81,25.63)
 const X=j=>273+211*j
 const y0=438
 fade(1-turn,()=>{
   line([119,y0],[1161,y0],rail,2)
   const demo=live(q,20.83,22.16,.32)
   const m=13*go(q,20.83,21.84)
   fade(1-demo,()=>{
     panel(g,127,355,103)
     pair('開發','Development',127,496,158,dim,25)
   })
   for(const [i,site] of stations.entries()){
     const x=X(i),capacity=capacities[i]
     const y=y0-2.28*capacity*rise
     const head=mix(397,y0-2.28*m,demo)
     panel(g,x,head,88,1-.68*demo)
     line([x-61,y0],[x-61,y],teal,4)
     line([x-61,y],[x+56,y],teal,2)
     fade(go(q,20.41,20.84),()=>label(capacity+' MW',x,y-34,28,teal))
     label('CSGS'+site,x,483,27)
     fade(demo,()=>{
       line([x-45,y0],[x-45,y0-2.28*m],gold,6)
       label(pct(m/capacity),x,547,29,gold)
     })
   }
   fade(demo,()=>{label('ΔP = '+f(m,1)+' MW',842,80,36,gold);example(g,1,544,79)})
   fade(1-go(q,20.67,20.94),()=>label('Δt = 15 min',817,83,35))
 })
 // The same sampling line bends up to become the quarter axis.
 const frame=go(q,21.78,22.44)
 fade(sin(frame*PI),()=>{
   line([mix(119,146,frame),438-100*frame],[mix(1161,1138,frame),438-100*frame],teal,3)
 })
 fade(frame,()=>{
   const step=clamp((q-22.17)/.87)*3.6
   const Y=338,dx=124,u=i=>146+i*dx
   const selected=4+floor(step)
   for(let i=0;i<8;i++){
     const mode=i<selected-1?0:i===selected-1?1:i===selected?2:3
     const col=[teal,gold,B,rail][mode]
     const x=u(i)
     fade(1-go(split,0,.56),()=>{
       line([x+6,Y],[x+dx-6,Y],col,7)
       label('Q'+(1+i%4),x+62,Y+45,27,col)
       if(i===selected)dot([x+10+104*(step-floor(step)),Y],8,B,paper)
     })
     if(i>3){
       const final=row=>[367+185*(i-4),147+79*row]
       for(let j=0;j<5;j++){
         const z=xy([x+62,Y],final(j),split)
         const w=26*go(q,25.16,25.79)
         fade(split,()=>{
           dot(plus(z,-w,0),7,paper,gold,2.8)
           dot(plus(z,w,0),7,gold,paper)
           line(plus(z,-w+7,0),plus(z,w-7,0),rail,1.5)
         })
       }
     }
   }
   fade(go(split,.44,.97),()=>{
     for(let j=0;j<5;j++)label('CSGS'+stations[j],202,147+79*j,27,dim)
     for(let j=0;j<4;j++)label('Q'+(1+j),367+185*j,88,26,dim)
     fade(1-go(q,25.61,25.97),()=>{
       label('5 × 4 × 2 = 40',640,542,41)
       dot([1036,239],7,paper,gold,2.8);label('15 min',1124,239,27,gold)
       dot([1036,320],7,gold,paper);label('60 min',1124,320,27,gold)
     })
   })
   fade((1-go(split,.01,.57))*go(frame,.53,.91),()=>{
     label('2019',393,462,33);label('2020',888,462,33)
     const marker=u(selected)
     fade(1-go(q,22.85,23.23),()=>{
       pair('訓練','Fit',314,225,252,teal)
       pair('校準','Calibrate',marker-62,225,153,gold)
       pair('測試','Test',marker+62,225,153,B)
     })
     fade(go(q,22.96,23.39),()=>{
       const change=go(q,23,23.81)
       const start=mix(marker-278,marker-105,change)
       const horizons=[47,188]
       line([marker,97],[marker,327],B,2,true)
       for(const [j,r] of horizons.entries()){
         const k=j?1:go(q,23.72,24.13)
         const at=go(q,23.96,24.84)
         const x=mix(start,marker-374,at)
         const y=213+j*71
         fade(k,()=>{
           const col=x+r>=marker?B:teal
           dot([x,y],7,col);arrow([x,y],[x+r,y],col,3)
           label((j?60:15)+' min',x-93,y,27,col)
           if(x+r>=marker){
             line([x+r-9,y-10],[x+r+9,y+10],B,3)
             line([x+r-9,y+10],[x+r+9,y-10],B,3)
           }
         })
       }
     })
   })
 })
}
export function rampDemo(q){
 const h=q<28?15:60
 const a=.5,b=.5+.1*go(q,25.86,26.94)-.2*go(q,27.21,27.89)-.1*go(q,28,28.38)+.4*go(q,28.46,28.96)
 return {h,a,b,threshold:h===15?.1:.2,hit:isRamp(a,b,1,h)}
}
function ramps(g,q){
 const {label,pair,line,curve,arrow,brace,fade,dot,tail}=g
 const {h,a,b,threshold:r,hit}=rampDemo(q)
 const Y=v=>310-692*(v-.5),x=297,z=793
 const open=go(q,26.04,26.62)
 const scope=go(q,28.99,29.49)*(1-go(q,29.52,29.98))+go(q,30.02,30.66)
 const sweep=1-scope
 const turn=go(q,30.31,31.3)
 const P=t=>[mix(x,z,t),mix(Y(a),Y(b),t)+21*sin(tau*t)*sin(PI*t)]
 const col=hit?B:teal
 const band=go(q,26.57,27.34)
 const hpx=692*r
 example(g,1-turn,141,78)
 line([140,310],[1144,310],dim,2,true)
 fade(band*(1-turn),()=>{
   for(const s of [-1,1]){
     const y=310+s*hpx
     line([139,y],[866,y],B,2.3,true)
     label((s>0?'−':'+')+pct(r,0),118, y-28,29,B)
   }
 })
 fade(1-turn,()=>{
   curve(P,gold,4,open*sweep)
   tail(P,open*sweep,gold)
   dot(P(0),8,gold,paper)
   fade(open*(1-scope),()=>{
     arrow([z,310],[z,Y(b)],col,4)
     dot([z,Y(b)],8,col,paper)
     const v=abs(b-a)
     label('|ΔP| / C',1010,241,40)
     label(pct(v,1),1010,364,40,col)
     fade(go(q,26.65,27.41),()=>{
       const x0=z
       for(let j=0;j<2;j++){
         const k=1-j*2,anchor=[x0,310+k*hpx],m=abs(Y(b)-anchor[1])
         fade(1-m/24,()=>dot(anchor,19,B+'20',B,2.2))
       }
     })
   })
   fade(scope,()=>{
     line([x,135],[x,463],dim,2,true)
     line([z,162],[z,445],rail,2,true)
     label('?',z+58,251,46,gold)
     fade(go(q,30.26,30.95),()=>{
       for(let k=-5;k<=5;k++){
         const fn=t=>[mix(x,z,t),310+34.6*k*t+21*sin(tau*t)*sin(PI*t)]
         const u=go(q,30.22+abs(k)*.029,30.74+abs(k)*.044)
         const col=abs(k)>=4?B:teal
         fade(.54,()=>curve(fn,col,1.8,u,true))
         tail(fn,u,col,5)
       }
     })
   })
   fade(go(q,26,26.32),()=>{brace(x,z,503);label(h+' min',545,550,32)})
 })
}


const ordered=seq(21,i=>i===0?.25:i===20?.61:.31+.24*(i-1)/18)
export function calibration(q){
 const u=.55,l=.31,observed=.44-.24*go(q,33.69,34.35)+.49*go(q,34.37,34.99)
 const distance=max(l-observed,observed-u,0),correction=.16*go(q,34.97,35.83)
 return {observed,distance,correction,ends:expand(l,u,correction)}
}
function forecast(g,q){
 const {label,line,fade,pair,brace,dot,arrow,curve,tail}=g
 const [x,z]=[119,1161],sort=go(q,31.72,32.79),band=go(q,32.5,33.26)
 const regroup=go(q,35.49,36.81)
 const yy=310+67*sort-203*regroup
 const {observed,distance,correction,ends:[l,u]}=calibration(q)
 const y=yy
 example(g,1-go(q,35.49,36.08),1094,90)
 line([x,y],[z,y],dim,2.4)
 fade(1-go(q,35.71,36.35),()=>{
   label('0',87,y,30,dim);label('C',1196,y,30,dim)
 })
 // Seven cohorts of three trees feed the same value axis.
 fade(1-go(q,32.82,33.59),()=>{
   for(let i=0;i<21;i++){
     const j=13*i%21,x0=145+j*48.4
     const t=go(q,30.85+j*.018,31.5+j*.018)
     const b=[x0,240+30*sin(j*PI/3)]
     const root=[x0,375]
     const mid=[x0,308]
     const tip=xy(b,[axis(ordered[i]),y-95],sort)
     fade((1-sort)*t,()=>{
       line(root,mid,dim,2.4)
       for(const s of [-1,1]){
         const joint=[x0+s*12,279]
         line(mid,joint,rail,2)
         line(joint,[x0+s*18,262],rail,1.6)
         line(joint,b,teal,2)
       }
     })
     const p=xy(root,tip,t)
     fade(go(q,30.93,31.38),()=>dot(p,5.6,teal,paper,1.4))
     if(i===1||i===19)markContinuous(p,i===1?0:1)
     function markContinuous(p,j){fade(sort,()=>line(p,[p[0],y+7],wine,2.3,true))}
   }
   fade(live(q,32.28,33.37),()=>{
     label('Q₀.₀₅',axis(.31)-51,212,32,teal)
     label('Q₀.₉₅',axis(.55)+51,212,32,teal)
   })
 })
 const left=axis(l),right=axis(mix(l,u,band))
 fade(band,()=>{
   const h=32+11*regroup
   fill(g,grid(48,t=>[mix(left,right,t),y-h]),grid(48,t=>[mix(left,right,t),y+h]),teal,.25)
   for(const [p,m] of [[left,.31],[right,.55]]){
     line([p,y-h-8],[p,y+h+8],teal,4)
     const origin=axis(m)
     fade(go(q,34.87,35.25)*(1-regroup),()=>{
       line([origin,y-89],[origin,y+h+8],rail,2,true)
       arrow([origin,y-67],[p,y-67],teal,4)
     })
   }
   fade(live(q,33,35.62),()=>{
     fade(live(q,33,35.23),()=>label('max(L − y, y − U, 0)',625,102,37,ink))
     const a=axis(observed),b=axis(clamp(observed,.31,.55))
     line([b,y-60],[a,y-60],B,5)
     line([b,y-60],[b,y],dim,1.4,true)
     line([a,y-60],[a,y],B,1.7)
     dot([a,y],8,gold,paper)
     label('a = '+f(distance,2),a,207,34,B)
   })
   fade(live(q,34.96,35.93),()=>label('q = '+f(correction,2),640,517,35,teal))
 })
 const desc=go(q,37.82,38.69),cut=go(q,38.83,39.8),adjust=go(q,39.87,40.9)
 fade(regroup,()=>{
   const val=q<36.82?0:q<37.42?2:3
   const active=axis(.43),wireY=461
   fade(1-go(desc,.01,.51),()=>{
     const a=go(q,36.01,37.99)
     for(let k=0;k<5;k++){
       const p=[164+236*k,wireY],focus=val===k
       const path=t=>[mix(p[0],active,t),mix(p[1],y+40,t)-65*sin(PI*t)]
       curve(path,focus?teal:rail,focus?3:1.5,a,true)
       if(focus)tail(path,q<36.82?go(q,36.05,36.82):q<37.42?go(q,36.82,37.42):go(q,37.42,38.07),teal)
       dot(p,8,focus?teal:rail)
       pair(...conds[k],p[0],519,205,focus?teal:dim,24)
     }
     label('Condition CQR',active,86,37,teal)
   })
   fade(go(desc,.49,.95),()=>{
     fade(1-go(cut,.07,.48),()=>{
       for(let i=0;i<15;i++){
         const p=[148+70*i,401],w=go(q,37.92+i*.027,38.53+i*.023)
         const f=t=>[mix(p[0],active,t),mix(p[1],y+43,t)-38*sin(t*PI)]
         curve(f,i===3||i===11?teal:rail,2,w,true)
         dot(p,7,i===3||i===11?teal:dim)
         tail(f,w,teal,4)
       }
       pair('預計急變風險','Estimated ramp risk',358,491,339,teal,29)
       pair('初始寬度','Initial width',923,491,282,teal,29)
     })
     label('Descriptor CQR',active,82,36,teal)
     fade(go(cut,.36,.88),()=>{
       const O=153,W=974,Y=437
       line([O,Y],[O+W,Y],rail,2)
       for(let i=0;i<20;i++){
         const u=i/20,k=go(q,38.87+u*1.79,39.32+u*1.79)
         const x=O+W*(u+.025)
         const v=.32+.21*sin(i*.73)+.09*cos(i*2.3)
         const z=[x,Y-v*177]
         const fitted=[x,Y-(.32+.21*sin(i*.73))*177]
         line([x,Y],z,rail,1.6)
         dot(z,5.4,i<12?teal:B)
         if(i<12)fade(k,()=>dot(fitted,4,dim))
         else{
           fade(k,()=>{
             dot(fitted,4,dim)
             line(z,fitted,B,3)
             const path=t=>plus(xy(z,[1003,129],t),-47*sin(t*PI),0)
             tail(path,k,B,4)
           })
         }
       }
       const end=O+.6*W
       brace(O,end,476,teal)
       label('60%',O+.3*W,530,33,teal)
       brace(end,O+W,476,B)
       label('40%',O+.8*W,530,33,B)
       fade(adjust,()=>label('q = max(0, q̂ + κ)',1017,82,34,B))
       fade(go(q,40.75,41.77),()=>{
         const k=go(q,40.81,41.96)
         const a=[O,Y-139]
         g.arrow(a,[O+970*k,Y-139],gold,4)
       })
     })
   })
 })
}


const target=u=>475-318*u
const entry=j=>395+j*490
const centre=i=>224+204*i
const siteX=(i,j)=>centre(i)+86*j-43
function coverage(g,q,p,labView=false){
 const {line,label,pair,fade,mark,arrow,brace,dot}=g
 const r=summary(p)
 const before=labView?r:summary(movieCell(q<46.98?1:3))
 const t=labView?1:q<44?go(q,41.9,42.99):q<46.98?go(q,44,44.81):go(q,46.98,47.62)
 const arrive=labView?1:go(q,41.92,42.52)
 const collect=labView?0:go(q,48.47,49.29)
 const details=1-go(collect,.02,.4)
 const cutoff=pct(r.threshold,r.threshold===.075?1:0)
 const event=r.event?['急變','Ramp']:['非急變','Non-ramp']
 fade(details,()=>{
   const show=labView?1:live(q,41.68,46.98)+live(q,46.98,48.92)
   fade(show,()=>{
     label('CSGS'+r.site+'    Q'+r.quarter+'    '+r.minutes+' min',285,68,33,ink,415)
     pair(...conds[r.condition],703,67,351,teal,28)
   })
   const showEvent=labView?1:live(q,42.57,44,.26)+go(q,44,44.3)
   const a=(r.event?' ≥ ':' < ')+cutoff
   fade(showEvent,()=>pair(event[0]+a,event[1]+a,1063,67,282,wine,29))
   for(const [v,k] of [[0,'0'],[.5,'50%'],[.9,'90%']]){
     const y=target(v),z=mix(119,1161,arrive)
     const drawGuide=(x,b)=>{if(z>x)line([x,y],[min(z,b),y],v===.9?wine:rail,v===.9?2.6:1.6,!!v)}
     if(v===.5){drawGuide(119,282);drawGuide(508,772);drawGuide(998,1161)}
     else drawGuide(119,1161)
     label(k,80,y,28,v===.9?wine:dim)
   }
 })
 for(const [j,m] of r.methods.entries()){
   const col=tint[j],x=entry(j),v=m.coverage
   const first=labView||q>=44?before.methods[j].coverage:0
   const y=target(mix(first,v,t)),h=475-y
   const show=labView?1:go(t,.88,1)*(1-go(q,43.81,44)+go(q,44,44.19))*(1-go(q,46.76,46.98)+go(q,46.98,47.23))
   const size=103*(1-collect)
   const y0=475
   const z=xy([x,y],[siteX(4,j),y],collect)
   fade(details,()=>{
     fill(g,grid(30,u=>[x+size*(2*u-1),y]),grid(30,u=>[x+size*(2*u-1),y0]),col,.21)
     line([x-size,y],[x+size,y],col,4)
     for(let i=1;i<10;i++){
       const l=max(y,target(i*.1))
       if(l>y+8)line([x-size,l],[x-size+14,l],col,2)
     }
     fade(show,()=>{
       const readY=v>.82?y+69:v>.34?y+53:y-46
       label(pct(v),x,readY,39,col)
       label(m.k+' / '+r.i,x,508,31,col)
     })
     mark([x-102,551],j,10)
     label(m.method,x+21,551,30,col)
   })
   mark(z,j,11-3*collect)
 }
 if(labView){
   pair(r.eligible?'可比較':'不納入排名',r.eligible?'Eligible':'Unranked',639,535,220,r.eligible?A:B,24)
   label('I = '+r.i+(r.eligible?' ≥ 80':' < 80'),640,439,26,r.eligible?A:B,201)
   return
 }
 fade(live(q,42.93,44.08),()=>{
   const a=go(q,43.01,44.13)
   for(const j of [0,1]){
     const x=entry(j)+143*(1-2*j)
     arrow([x,target(.9)],[x,target(mix(.9,r.methods[j].coverage,a))],tint[j],3.5)
   }
 })
 fade(live(q,44,45.19),()=>{
   for(const j of [0,1]){
     const l=target(before.methods[j].coverage)
     const x=entry(j),z=target(mix(before.methods[j].coverage,r.methods[j].coverage,t))
     line([x-101,l],[x+101,l],tint[j],2,true)
     arrow([x,l],[x,z-10],tint[j],3)
   }
 })
 // K values are totals. No point-to-point matching of individual cases is implied.
 fade(live(q,44.88,46.98),()=>{
   const P=k=>[191+k*10.14,250]
   const cur=go(q,44.92,46.72)
   for(let i=0;i<86;i++){
     const p=P(i),k=go(cur,i/105,(i+19)/105)
     fade(k,()=>{
       if(i<70)mark(plus(p,0,-14),0,5.45)
       mark(plus(p,0,14),1,4.9)
     })
   }
   fade(go(q,45.93,46.72),()=>{
     brace(P(70)[0],P(85)[0],213,teal)
     label('+16',981,159,32,teal)
   })
 })
 fade(live(q,47.65,48.9),()=>{
   const k=go(q,47.65,48.68)
   const Y=489-184*k
   line([644,492],[644,Y],dim,2.5)
   const cut=492-184*80/231
   line([624,cut],[664,cut],wine,4)
   label('80',598,cut,28,wine)
   dot([644,Y],7,teal,paper)
   label('I = 231',644,255,30,teal)
 })
}
function groups(h){
 return stations.map(site=>seq(40,i=>summary({...defaults,site,quarter:1+floor(i/10),condition:floor(i/2)%5,event:i%2,minutes:h})).filter(r=>r.eligible))
}
const results=[15,60].map(h=>({...shortfalls(h),data:groups(h),h}))
function worst(g,q){
 const {label,line,mark,arrow,brace,dot,fade,pair}=g
 const rise=go(q,48.65,49.28),focus=go(q,49.23,49.96)
 const switchH=go(q,50.87,51.48),both=go(q,51.81,52.74),take=go(q,52.78,53.19)
 const Y=(v)=>mix(target(v),564-418*v,focus)
 const aim=.9-.1*both
 const X=(i,h,j)=>mix(siteX(i,j),centre(i)+(h-.5)*90+(j-.5)*30,both)
 const y0=Y(aim),left=119,right=1161
 const p0=xy([left,y0],[left,308],take),p1=xy([right,y0],[right,308],take)
 fade(rise,()=>{
   line(p0,p1,wine,3,true)
   fade((1-take)*abs(1-2*both),()=>label(both<.5?'90%':'80%',81,y0,28,wine))
 })
 const select=switchH<.5?0:1
 const pull=go(q,49.96,50.81)
 const show=1-go(q,51.53,51.89)
 fade(1-go(take,.03,.67),()=>{
   for(const [i,site] of stations.entries()){
     fade(rise,()=>{
       label('CSGS'+site,centre(i),529,28)
       fade(both,()=>{
         label('15',centre(i)-45,480,23,dim)
         label('60',centre(i)+45,480,23,dim)
       })
     })
     for(const j of [0,1]){
       const draw=(h,op)=>{
         const {data,sites}=results[h]
         const w=sites[i].worst[j],x=X(i,h,j)
         const low=Y(.9-w)
         fade(op,()=>{
           fade(rise*(1-both),()=>{
             for(let a=0;a<data[i].length;a++){
               const u=data[i][a].methods[j].coverage
               const diff=u-(.9-w)
               const dest=[x+(a%7-3)*8,Y(u)]
               const k=go(q,48.65+a*.012,49.26+a*.011)
               const z=xy([siteX(4,j),target(summary(movieCell(5)).methods[j].coverage)],dest,k)
               fade(k*(diff<1e-7?1:1-.84*focus),()=>mark(z,j,4.8))
             }
           })
           fade(focus,()=>{
             line([x,y0],[x,low],tint[j],4.2)
             mark([x,low],j,9)
           })
         })
       }
       draw(0,1-switchH+both);draw(1,switchH)
     }
     fade(rise*focus*show*abs(1-2*switchH),()=>{
       const pts=[0,1].map(j=>[siteX(i,j),Y(.9-results[select].sites[i].worst[j])])
       const a0=select===0?49.86:51.27
       const k=go(q,a0+.06*i,a0+(select===0?.87:.49)+.06*i)
       const a=xy(pts[0],[centre(i),pts[0][1]],k)
       const b=xy(pts[1],[centre(i),pts[1][1]],k)
       line(a,pts[0],rail,1.3,true);line(b,pts[1],rail,1.3,true)
       arrow(a,b,gold,3.8)
     })
   }
   const shift=.5*(1-cos(PI*switchH))
   fade(rise*show,()=>{
     mark([134,81],0,11);label('Condition',231,81,28,B)
     mark([941,81],1,11);label('Descriptor',1050,81,28,teal)
     fade(1-4*shift*(1-shift),()=>{
       label(results[select].h+' min',472,81,33)
       fade(pull,()=>label('+'+f(100*results[select].improvement)+' pp',728,81,38,gold))
     })
   })
   fade(go(both,.41,.98),()=>label('15 min      0 / 5                       60 min      0 / 5',640,84,34,wine))
   fade(go(both,.64,1),()=>{
     // The best of the one-hour site minima still misses the gate.
     const near=.9-results[1].sites[3].worst[1]
     const k=X(3,1,1)
     line([k,Y(near)-10],[k+48,164],teal,2.5)
     label(pct(near),k+121,160,32,teal)
   })
 })
}


export function scoreDemo(q){
 const narrow=go(q,53.81,54.74),switchY=go(q,57.75,58.05)
 const l=.4*narrow,u=1-.4*narrow+.05*(go(q,57.03,57.58)*(1-switchY)+go(q,58.12,58.74))
 const y=.65-.17*switchY
 return {l,u,y,width:u-l,miss:max(y-u,0),value:score(l,u,y)}
}
function charges(g,q){
 const {line,label,fade,dot,brace,mark,pair}=g
 const spread=go(q,53,53.68),raise=go(q,53.72,54.7)
 const end=go(q,58.78,59.27)
 const {l,u,y,width,miss,value}=scoreDemo(q)
 const L=axis(l),U=axis(u),Y=mix(308,193,raise),a=axis(y)
 const color=miss>0?B:teal
 const baseline=407,t=go(q,54.03,54.93)
 const pos=v=>[119+849*v,baseline]
 const p=xy([L,Y],pos(0),t),r=xy([U,Y],pos(width),t)
 fade(1-go(end,.035,.66),()=>{
   example(g,raise,1072,66)
   label('0',85,Y,29);label('C',1197,Y,29)
   line([119,Y],[1161,Y],dim,2)
   const h=42*spread
   const lo=grid(56,s=>[mix(L,U,s),Y-h]),hi=grid(56,s=>[mix(L,U,s),Y+h])
   fill(g,lo,hi,teal,.21)
   for(const z of [L,U])line([z,Y-h-9],[z,Y+h+9],teal,3.5)
   fade(1-go(q,53.65,53.89),()=>{
     for(let j=0;j<=18;j++){
       const x=axis(.031+.052*j)
       const z=go(q,53.02+j*.025,53.5+j*.025)
       fade(z,()=>dot([x,Y-127*(1-z)],6,gold,paper))
     }
     brace(L,U,Y+90,teal)
     fade(go(q,53.14,53.44),()=>label('W = C',640,Y+146,38,teal))
   })
   const connect=live(q,54.02,54.99)
   fade(connect,()=>{
     for(const [b,z] of [[[L,Y],p],[[U,Y],r]])line(b,z,teal,2,true)
   })
   fade(t,()=>{
     line(p,r,teal,21)
     label('W / C = '+f(width,2),(p[0]+r[0])/2,baseline+60,31,teal)
   })
   const hit=go(q,54.91,55.65),z=[a,Y-(1-hit)*115]
   fade(hit,()=>{
     line([a,Y-65],[a,Y+42],gold,2,true)
     dot(z,9,gold,paper)
     label('y / C = '+f(y,2),a,Y-101,34,gold)
     fade(go(q,55.21,55.98),()=>{
       if(miss>0){
         brace(U,a,Y+74,B,3)
         fade(1-go(q,55.61,55.93),()=>label(f(miss,2),(U+a)/2,Y+107,29,B))
       }
     })
   })
   for(let j=0;j<20;j++){
     const t=go(q,55.79+.035*j,56.13+.035*j)
     const end1=pos(width+j*miss),end2=pos(width+(j+1)*miss)
     const arc=-49*sin(t*PI)
     const left=plus(xy([U,Y+74],end1,t),0,arc)
     const right=plus(xy([a,Y+74],end2,t),0,arc)
     if(miss>0&&t>0){
       const dy=min(9,abs(right[0]-left[0])*.25)
       g.poly([plus(left,1,-dy),plus(right,-1,-dy),plus(right,-1,dy),plus(left,1,dy)],B,0)
     }
   }
   fade(go(q,56.44,56.89),()=>{
     const msg=miss<.0001?'S = '+f(width,2):q<=57.03?'0.20  +  20 × 0.05  =  1.20':'S = W / C  +  20d / C'
     label(msg,640,552,39,color)
   })
 })
 fade(go(end,.39,.9),()=>{
   const x=750,dx=7450
   const anim=go(q,59.04,59.53)
   const p0=xy(r,[x,278],end)
   for(const [i,d] of results.entries()){
     const y=225+153*i
     const o=xy(p0,[x,y],end)
     const a=plus(o,d.score*dx*anim,0),b=plus(o,d.width*dx*anim,0)
     line(a,o,B,6)
     line(o,b,teal,6)
     mark(a,0,11);mark(b,1,13)
     label(d.h+' min',165,y,33)
     fade(go(anim,.8,1),()=>{
       label('−'+f(-d.score,4),a[0],y-46,32,B)
       label('+'+f(d.width,4),b[0],y-46,32,teal)
     })
   }
   line([x,116],[x,412],dim,2,true)
   label('0',x,84,27,dim)
   pair('區間評分差','Score change',453,479,298,B,28)
   pair('寬度差','Width change',951,479,303,teal,28)
   label('Descriptor  −  Condition',669,557,31,ink)
 })
}
export const support=stations.map(site=>seq(20,k=>[1,2].map(level=>summary({...defaults,level,site,quarter:1+floor(k/5),condition:k%5}))))
function missing(g,q){
 const {label,line,pair,mark,dot,fade,brace}=g
 const arrive=go(q,60.01,60.47),rise=go(q,60.15,61.19),pull=go(q,61.48,62.6)
 const release=go(q,62.62,63.22)
 const cut=rise===1
 fade(1-release,()=>{
   for(let i=0;i<5;i++){
     const x=centre(i)
     const count=support[i].filter(a=>a[+cut].eligible).length
     const col=count?teal:B
     for(const [j,[a,b]] of support[i].entries()){
       const p=[x-65+32.5*(j%5),211+47*floor(j/5)]
       const o=[i%2?941:528,j%2?225:378]
       const k=go(q,59.68+.012*j,60.26+.012*j)
       const pos=xy(o,p,k)
       const lose=b.eligible?0:go(q,60.78+.031*j,61.56+.023*j)
       const drift=plus(pos,0,58*lose)
       fade(k,()=>{
         dot(pos,10,paper,rail,1.6)
         fade(1-lose,()=>mark(drift,1,11,teal))
       })
     }
     fade(arrive,()=>{
       const y=402
       brace(x-79,x+79,y,col)
       label('CSGS'+stations[i],x,455,29,col)
       const on=1-go(q,60.63,61.08)+go(q,61.66,62.14)
       fade(on,()=>label(count+' / 20',x,512,31,col))
     })
   }
   fade(arrive*(1-go(q,62.6,62.96)),()=>{
     label('15 min',198,90,32,ink)
     label('10%',414,90,36,gold)
     g.arrow([479,90],[479+151*rise,90],gold,3)
     fade(rise,()=>label('15%',693,90,36,gold))
     label('100',921,90,39,teal)
     const n=go(q,60.98,61.78)
     g.arrow([967,90],[967+117*n,90],teal,3.5)
     fade(n,()=>label('70',1131,90,39,teal))
   })
   const cell=support[4][2][1]
   fade(pull,()=>{
     const o=[centre(4),211],p=[901,135]
     dot(o,11,paper,B,2.4)
     line(o,xy(o,p,pull),B,2.5)
     label('I = '+cell.i+' < 80',806,143,30,B)
   })
 })
}
export function draw(c,s){
 const g=pen(c,s.lang)
 if(s.params)return coverage(g,43.81,s.params,true)
 const q=starts[s.chapter]+s.cue+s.u
 if(q<5.68)g.fade(1-go(q,4.67,5.54),()=>sunlight(g,q))
 if(q>4.55&&q<9.98)g.fade(go(q,4.55,5.34),()=>beads(g,q))
 if(q>9&&q<20.61)attempts(g,q)
 if(q>19.72&&q<20.77)g.fade(live(q,19.72,20.77,.33),()=>{const t=go(q,19.72,20.77);for(const [i,x] of [127,273,484,695,906,1117].entries()){const f=u=>[mix(904,x,u),mix(184,i?397:355,u)-81*sin(u*PI)];g.curve(f,gold,1.5,t,true);g.tail(f,t,gold,6)}})
 if(q>19.59&&q<26.34)g.fade(go(q,19.94,20.55)*(1-go(q,25.66,26.34)),()=>sitesAndTime(g,q))
 if(q>25.56&&q<26.39){
   const u=go(q,25.56,26.28),a=[341,147]
   const f=t=>xy(a,[297,310],t),r=t=>xy(a,[793,310],t)
   g.fade(live(q,25.56,26.39,.18),()=>{g.line(f(u),r(u),gold,2.7);g.tail(f,u,gold);g.tail(r,u,gold)})
 }
 if(q>25.77&&q<31.3)g.fade(go(q,25.77,26.36),()=>ramps(g,q))
 if(q>30.86&&q<42.27)g.fade(go(q,30.93,31.23)*(1-go(q,41.59,42)),()=>forecast(g,q))
 if(q>41.46&&q<42.47){
   const t=go(q,41.47,42.39),y=mix(174,475,t),a=axis(.15),b=axis(.71)
   const x=mix(a,119,t),z=mix(b,1161,t)
   g.fade(live(q,41.46,42.47,.29),()=>{
     g.line([x,y],[z,y],teal,4)
     for(let j=0;j<2;j++){
       const path=t=>xy([j?b:a,174],[entry(j),475],t)
       g.mark(path(t),j,10)
     }
   })
 }
 if(q>41.69&&q<49.29)g.fade(go(q,41.93,42.31),()=>coverage(g,q,movieCell(q-42)))
 if(q>48.52&&q<53.38)worst(g,q)
 if(q>52.91&&q<60.47)g.fade(go(q,52.91,53.28)*(1-go(q,59.69,60.19)),()=>charges(g,q))
 if(q>59.63&&q<63.6)missing(g,q)
 if(q>62.6&&q<63.51){
   const path=t=>[mix(centre(4),axis(11/15),t),mix(211,507-448*illustrative(11).y,t)+55*sin(t*PI)]
   const t=go(q,62.66,63.45)
   g.fade(live(q,62.6,63.51,.21),()=>{g.curve(path,B,2,t,true);g.tail(path,t,B,7)})
 }
 if(q>62.78)g.fade(go(q,62.93,63.37),()=>sunlight(g,2.93+1.53*go(q,62.78,63.71)))
}
