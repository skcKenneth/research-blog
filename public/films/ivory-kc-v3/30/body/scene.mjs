// The Alarm Before the Heat. All geometry follows the models or the
// teaching signals below. No study rows, individual runs or assets are loaded.
export const nativePalette=true
export const landing=[310,268]
const ink='#231F23', wine='#7A1E3A', teal='#086C70', gold='#875607', gray='#5E5256', rule='#D7C8B8', paper='#FBF6E9', rose='#A12B4B'
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)), mix=(a,b,p)=>a+(b-a)*p
function smooth(t,a,b){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
function ramp(t,...knots){
  for(let j=2;j<knots.length;j+=2) if(t<knots[j])return mix(knots[j-1],knots[j+1],smooth(t,knots[j-2],knots[j]))
  return knots.at(-1)
}
const range=n=>Array.from({length:n},(_,i)=>i), cells=range(16),mod=(x,y=1)=>((x%y)+y)%y
const avg=a=>a.reduce((s,x)=>s+x,0)/a.length
const distance=(i,j)=>Math.abs(i%4-j%4)+Math.abs((i>>2)-(j>>2))
export const links=cells.map(i=>cells.filter(j=>distance(i,j)===1))
const pair=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)]
const circle=(x,y,r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)]
const fixed=[-.8,.8,.3,-.9,.6,2,1.4,-.24,-.45,1.2,.15,-.62,null,-.33,-.1,0]
export function centered(d,s=1){
  const a=d.filter(x=>x!==null).sort((x,y)=>x-y)
  const m=a.length?(a[a.length>>1]+a[(a.length-1)>>1])/2:0
  const z=d.map(x=>((x??0)-m)/s)
  return {m,z,p:z.map(x=>Math.max(0,x))}
}
export function accumulate(p,prev){
  const neighbor=links.map(nn=>avg(nn.map(i=>p[i])))
  const e=p.map((x,i)=>.38*x+.62*neighbor[i])
  const g=e.map((x,i)=>Math.max(0,prev[i]+x-.38))
  return {neighbor,e,g,G:Math.max(...g)}
}
// Dimensionless classroom sequences. k=1 is the arithmetic worked example.
// No temperatures, physical time, prevalence or fitted threshold are implied.
export const onset=14,deadline=29,steps=32
export function example(fault,burst=4){
  let g=cells.map(()=>0)
  return range(steps+1).map(k=>{
    const a=k===1?1:k===2?.49:k===3?.14:0
    const b=k>=9&&k<=11?burst*.84*(k===10?1.12:.89):0
    const w=(k-onset)/(deadline-onset)
    const v=fault&&w>=0?.37+.56*w*w+.08*Math.sin(k*1.3):0
    const d=cells.map(i=>fixed[i]===null?null:.7+a*fixed[i]+(i===5?2*v:links[5].includes(i)?v:0)+(i===15?b:0))
    const {m,z,p}=centered(d)
    const res=accumulate(p,g)
    g=res.g
    return {k,d,m,z,p,...res}
  })
}
export const defaults={threshold:4,burst:4}
export function compare(params=defaults){
  const {threshold:h,burst}=params
  const hot=example(true,burst),quiet=example(false,burst)
  const a=hot.findIndex(x=>x.G>h),b=quiet.findIndex(x=>x.G>h)
  const timely=a>=onset&&a<deadline
  return {h,hot,quiet,a,b,timely,lead:timely?deadline-a:null}
}
export const lab={
  chapter:3,
  title:['移動門檻，找出首次越線','Move the line to find the first crossing'],
  intro:['教學例子採用無單位的差分。兩條軌跡先有相同的短暫干擾，只有實線從第 14 步開始有額外局部變化。上下移動門檻，比較首次越線和第 29 步的截止點。',
    'These examples use dimensionless differences. Both share a brief disturbance. Only the solid curve has an added local change from step 14. Move the threshold and compare the first crossing with the deadline at step 29.'],
  controls:[
    {key:'threshold',min:.5,max:8,step:.25,value:defaults.threshold,label:['警報門檻 h','Alarm threshold h']},
    {key:'burst',min:2,max:6,step:.5,value:defaults.burst,label:['干擾幅度','Disturbance size']}
  ],
  readout(params){
    const {a,b,lead}=compare(params)
    const z=a<0?'未越線':a<onset?'第 '+a+' 步過早警報':lead?'第 '+a+' 步警報，提前 '+lead+' 步':'第 '+a+' 步，已到或超過截止點'
    const e=a<0?'no crossing':a<onset?'premature alarm at step '+a:lead?'alarm at step '+a+', with '+lead+' step'+(lead===1?'':'s')+' to spare':'alarm at step '+a+', at or beyond the deadline'
    return ['故障例子'+z+'。健康例子'+(b<0?'沒有誤報':'第 '+b+' 步誤報')+'。只限兩個教學例子。','The fault example has '+(e.startsWith('alarm')?'an ':e.startsWith('premature')?'a ':'')+e+'. The healthy example '+(b<0?'has no false alarm':'gives a false alarm at step '+b)+'. These are two teaching examples only.']
  }
}
export const results=[
  {code:'max',hit:158,falseAlarm:152,lead:76},
  {code:'ewma',hit:148,falseAlarm:13,lead:42},
  {code:'independent',hit:144,falseAlarm:8,lead:40},
  {code:'both',hit:151,falseAlarm:10,lead:41},
  {code:'center',hit:153,falseAlarm:15,lead:50},
  {code:'pool',hit:151,falseAlarm:12,lead:34}
]
export const sweep=[5,10,13,14,16]
export function wilson(k){
  const n=160,p=k/n,z=1.959963984540054
  const d=1+z*z/n,c=(p+z*z/(2*n))/d,w=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
  return [c-w,c+w]
}

function pen(c,lang){
  function alpha(a,f){
    if(a<.002)return
    const last=c.globalAlpha;c.globalAlpha=last*clamp(a);f();c.globalAlpha=last
  }
  function curve(pts,col=ink,w=2,dash=[],fill=false){
    if(!pts.length)return
    c.beginPath()
    for(const [i,p] of pts.entries())i===0?c.moveTo(...p):c.lineTo(...p)
    if(fill){c.closePath();c.fillStyle=col;c.fill();return}
    c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.stroke();if(dash.length)c.setLineDash([])
  }
  function segment(p,q,col,w,dash){curve([p,q],col,w,dash)}
  function ring(p,r,col,w=0,f=1){
    if(!(r>.02)||f<=0)return
    c.beginPath();if(f>=1)c.arc(...p,r,0,Math.PI*2);else c.arc(...p,r,-Math.PI/2,2*Math.PI*(f-.25))
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    else{c.fillStyle=col;c.fill()}
  }
  function txt(str,x,y,size=26,col=ink,width=540,align='center',serif=false){
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
    c.font=(serif?'italic ':'600 ')+size+'px '+(serif?'Georgia, ':'')+'"Microsoft JhengHei", Arial, sans-serif'
    c.fillText(String(str),x,y,width)
  }
  function words(z,e,x,y,size=25,col=ink,w=410,align='center'){
    if(lang==='both'){
      txt(z,x,y-size*.67,size,col,w,align)
      txt(e,x,y+size*.62,size,col,w,align)
    }else txt(lang==='zh'?z:e,x,y,size,col,w,align)
  }
  function arrow(p,q,col=ink,w=3,s=10){
    segment(p,q,col,w)
    const a=Math.atan2(q[1]-p[1],q[0]-p[0])
    curve([circle(...q,s,a+2.55),q,circle(...q,s,a-2.55)],col,w)
  }
  function brace(p,q,col=gold,w=3){
    segment(p,q,col,w)
    const a=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2
    for(const v of [p,q])segment(circle(...v,8,a),circle(...v,-8,a),col,w)
  }
  function halo(p,r,col){
    const grad=c.createRadialGradient(...p,1,...p,r)
    grad.addColorStop(0,col+'62');grad.addColorStop(.53,col+'26');grad.addColorStop(1,col+'00')
    ring(p,r,grad)
  }
  function cross(p,r,col){for(const i of [-1,1])segment([p[0]-r,p[1]+r*i],[p[0]+r,p[1]-r*i],col,3)}
  c.lineJoin='round';c.lineCap='round'
  return {c,lang,alpha,curve,segment,ring,txt,words,arrow,brace,halo,cross}
}
function slice(pts,p){
  p=clamp(p,0,pts.length-1)
  const a=pts.slice(0,Math.floor(p)+1)
  if(p%1)a.push(pair(a.at(-1),pts[Math.ceil(p)],p%1))
  return a
}
const win=(t,l,r,w=.38)=>smooth(t,l,l+w)*(1-smooth(t,r-w,r))
const unit=(i,origin,gap)=>[origin[0]+(i%4-1)*gap,origin[1]+((i>>2)-1)*gap]
const labelColor=i=>i===5?wine:links[5].includes(i)?teal:gray
function network(g,pts,field,f,focus=5,missing=0,wires=1,lift=0,style=1){
  const {alpha,ring,curve,cross,halo,segment}=g
  for(const i of cells)for(const j of links[i]){
    if(i>j)continue
    if(!wires)continue
    const from=focus===j?j:i,to=i===from?j:i
    const a=pts[from],b=pts[to],lit=focus===from
    const beam=clamp(wires-(lit?0:distance(from,5)*.05))
    const stop=pair(a,b,clamp(beam*1.25))
    segment(a,stop,lit?teal:rule,lit?3.5:2.5)
    if(lit&&beam>.87&&f>0){
      const v=mod(f)
      alpha(Math.sin(Math.PI*v),()=>{
        segment(pair(a,b,clamp(v-.12)),pair(a,b,v),teal,6)
        ring(pair(a,b,v),5.2,teal)
      })
    }
  }
  for(const i of cells){
    if(i!==5&&wires<.001)continue
    const p=pts[i],col=i===focus?wine:links[focus]?.includes(i)?teal:gray
    const u=field[i],r=11+Math.min(17,Math.abs(u)*12)
    alpha(i===5?1:clamp(wires*1.35-.15*distance(i,5)),()=>{
      const masked=i===12?missing:0
      alpha((1-masked)*style,()=>{
        if(u>.04)halo(p,r*2.7,col)
        ring(p,r+6,paper);ring(p,r+6,col,i===focus?3:1.7)
        alpha(clamp(.08+Math.abs(u)*.58,.06,.77),()=>ring(p,r,col))
        ring(p,4.2,col)
      })
      alpha(masked,()=>{ring(p,18,paper);ring(p,18,rule,3);cross(p,9,gray)})
      const q=[p[0],p[1]-lift*u]
      if(lift>.05&&!masked) {
        segment(p,q,paper,10)
        segment(p,q,col,5)
        ring(q,8,paper);ring(q,6,col)
      }
    })
  }
}
// Explanatory trace in relative coordinates, anchored to the specified onset
// and endpoint definition. Its curve, fluctuations and deadline are schematic.
function thermometer(g,t,focus){
  const {curve,segment,ring,txt,words,alpha,halo,brace}=g
  const l=ramp(t,2.2,490,3.72,720),r=1182,base=485
  const early=1-smooth(t,4.65,5.35),stress=smooth(t,13.74,14.79)
  const x=k=>mix(l,r,k/200)
  const y=(k,d)=>base-32-45*(1-Math.exp(-k/45))-d
  const deadlineX=x(174),o=x(90)
  const lift=k=>5.6*Math.max(0,Math.exp((k-90)/22)-1)
  const n=clamp(ramp(t,0,5,1.08,118,2.95,193,5,200,5.4,57,6.84,174,7.75,200,10.4,15,11.55,90,12.74,174,13.98,175,14.77,197),0,200)
  const path=(fn,a=n)=>slice(range(201).map(i=>[x(i),fn(i)]),a)
  const sx=k=>y(k,215*(k/200)**1.37)
  alpha(early,()=>{
    segment([l,base],[r+18,base],gray,2)
    const q=path(sx)
    curve([q[0],...q,[q.at(-1)[0],base],[l,base]],wine+'10',1,[],true)
    curve(q,wine,5.7);ring(q.at(-1),8,wine)
    segment(focus,q[0],wine,1.6,[5,7])
    alpha(1-smooth(t,4.46,4.94),()=>words('單一讀數','One reading',l,119,26,wine,240,'left'))
    const sep=ramp(t,1.08,1,1.95,0,2.75,1,3.64,.1,4.6,.86)
    alpha(smooth(t,.78,1.27),()=>{
      const flat=path(k=>y(k,sep*215*(k/200)**1.37))
      curve(flat,teal,3.3,[9,7])
      ring(flat.at(-1),10,teal,2.4)
      alpha(1-smooth(t,4.73,5.02),()=>{
        words('可能的真值','Possible true value',(l+r)/2,551,25,teal,300)
        const b=[(l+r)/2-170,551]
        segment([b[0]-43,b[1]],b,teal,3,[7,5])
      })
      const p=q.at(-1),u=flat.at(-1)
      if(u[1]-p[1]>20)brace([p[0]+21,p[1]],[p[0]+21,u[1]],gold)
    })
  })
  alpha(1-early,()=>{
    const hot=k=>y(k,lift(Math.min(k,174)))
    const yy=hot(174)
    const lines=win(t,5.02,7.7)+win(t,10.8,14.77)
    segment([l,base],[r+15,base],gray,2)
    alpha(lines,()=>{
      segment([o,base],[o,yy-3],teal,2,[6,7])
      txt('90 s',o,base+30,25,teal)
      alpha(smooth(t,t<9?5.6:11.7,t<9?6.55:12.45),()=>{
        segment([deadlineX,base],[deadlineX,yy],gold,3,[6,5]);segment([l,yy],[deadlineX,yy],gold,2,[7,7])
        txt('60 °C',l,yy-27,26,gold,136,'left')
        brace([o,base+69],[deadlineX,base+69])
        txt('[90, T*)',mix(o,deadlineX,.5),base+94,25,wine,156,'center',true)
        txt('T*',deadlineX,base+31,28,gold,95,'center',true)
      })
    })
    alpha(1-stress,()=>{
      for(let i=0;i<7;i++)curve(path(k=>y(k,6*Math.sin(k/27+i)+lift(Math.min(k,174))*(i+1)/40)),i<4?gray:teal,1.55)
      const q=path(hot);curve(q,wine,5);ring(q.at(-1),8,wine)
      segment(focus,q[0],wine,1.5,[6,8])
      alpha(win(t,4.99,14.13,.28),()=>words('模擬真值示意','Simulated truth · sketch',mix(l,r,.5),70,26,wine,430))
    })
    alpha(stress,()=>{
      const q=path(k=>y(k,lift(Math.min(k,174))*.38+5*Math.sin(k*1.8)))
      curve(q,wine,3);ring(q.at(-1),7,wine)
      const d=path(k=>y(k,Math.max(0,k-55)*.38+4*Math.cos(k*2.2)))
      curve(d,teal,3);ring(d.at(-1),7,teal)
      const v=path(k=>y(k,-27+6*Math.cos(k*1.92)),Math.min(114,n))
      curve(v,gray,2);g.cross(v.at(-1),10,gray)
      alpha(smooth(t,14.13,14.44),()=>words('讀數示意','Readings · sketch',mix(l,r,.5),70,25,wine,320))
      txt('55 s',x(55),354,22,teal)
      segment([x(55),372],[x(55),410],teal,2)
      txt('115 s',x(115),471,22,gray)
    })
  })
}
function thermal(g,t){
  const {words,ring,txt,alpha,arrow,segment,brace,halo}=g
  const f=smooth(t,2.5,3.7),stress=smooth(t,13.72,14.67)
  const pitch=ramp(t,2.9,110,4,130,7,126,7.82,143,9.3,130,14.6,124)
  const p=[ramp(t,0,310,7,310,7.8,405,9.57,310),ramp(t,0,268,7.02,268,8.13,243,9.68,268)]
  const pts=cells.map(i=>unit(i,p,pitch))
  const peak=ramp(t,0,0,1,1.2,1.97,.16,2.74,1.15,4.6,1.3,7,.6,7.92,.08,9.75,.33,10.95,.04,11.9,.41,13.33,1.32,14.8,.93)
  const focus=t>=7.85&&t<8.23?0:t>=8.23&&t<8.65?1:5
  const spread=ramp(t,3,.04,4.64,.7,5.33,.1,7,.68,8.12,.1,10.1,.01,10.97,.8,11.48,.17,13.8,.72)
  const h=cells.map(i=>peak*(spread**distance(i,5))+(i===0?.71*stress:0))
  alpha(win(t,2.9,7.4)+win(t,9,14.74),()=>{
    for(let j=0;j<3;j++){
      const u=mod(t*.55-j/3)
      alpha((1-u)**2*.44,()=>ring(p,24+215*u,teal,2.3))
    }
  })
  network(g,pts,h,t*1.47,focus,stress,f)
  alpha(1-smooth(t,2.21,2.88),()=>{
    const q=[p[0],p[1]-114*peak]
    segment(p,q,wine,6);ring(q,9,wine)
    alpha(1-smooth(t,2.2,2.86),()=>{
      ring(p,40+10*peak,wine,2.7)
      ring(p,49+10*peak,rule,2)
      words('電芯','Cell',p[0],p[1]+102,27,wine,180)
    })
  })
  alpha(1-win(t,6.93,11.32,.38),()=>thermometer(g,t,p))
  alpha(win(t,7.27,9.18,.31),()=>{
    const a=pts[focus]
    ring(a,39,wine,3)
    const r=clamp(orbitDegree(t))
    for(const j of links[focus]){ring(pts[j],28,teal,4,r);ring(pts[j],37,teal,1.9,r)}
    words('相鄰電芯','Adjacent cells',1000,166,28,teal,370)
    txt(links[focus].length,1000,307,91,wine)
    const count=links[focus].length
    for(let i=0;i<count;i++)ring([1000+52*(i-(count-1)/2),420],15,teal)
  })
  alpha(win(t,9.04,10.97,.25),()=>{
    const fall=smooth(t,9.32,10.02),transfer=smooth(t,9.87,10.58)
    const mid=[958,305]
    const a=74+53*(1-fall),b=30+65*fall
    arrow([887,305],[887,305-a],wine,5,14)
    arrow([1020,305],[1020,305+b],teal,5,14)
    words('負載','Load',887,127,26,wine,225)
    words('冷卻','Cooling',1020,465,26,teal,225)
    segment([763,305],[1147,305],rule,2)
    const target=[1090,305-transfer*93]
    alpha(transfer,()=>{arrow([1090,305],target,gold,5,14);txt('κ (T̄ − T)',1121,167,29,gold,190,'center',true)})
    segment(p,mid,gray,1.5,[6,7]);ring(mid,8,wine)
  })
}
function orbitDegree(t){
  for(const a of [8.65,8.23,7.85,7.03])if(t>=a)return smooth(t,a,a+.25)
  return 1
}

function evidence(g,t){
  const {ring,txt,words,alpha,arrow,curve,brace,segment}=g
  const p=[310,268],pts=cells.map(i=>unit(i,p,124))
  const t0=t-15
  const selfRise=ramp(t0,1,0,1.89,.7,2.05,.7,2.91,0)
  const clip=smooth(t0,4.8,5.74)
  const showDif=smooth(t0,.55,1.33)
  const h=cells.map(i=>mix((.93*.72**distance(i,5))+(i===0?.71:0),mix(fixed[i]||0,Math.max(0,fixed[i]),clip)+selfRise,showDif))
  const flow=t0*1.35
  network(g,pts,h,15*1.47+flow,5,1,1,showDif*33,1-.53*showDif)
  alpha(1-smooth(t0,0,.32),()=>thermometer(g,15,p))
  alpha(win(t0,.32,1.35,.28),()=>{
    const a=[770,409],b=[1093,mix(409,174,smooth(t0,.12,.96))]
    curve([[680,479],a,b,[1196,115]],wine,5)
    for(const z of [a,b])ring(z,9,wine)
    brace([1120,409],[1120,b[1]],gold)
    segment(a,[1120,409],gray,1.5,[6,7])
    txt('y(k − 1)',a[0],a[1]-65,27,wine,164,'center',true)
    txt('y(k)',b[0]-78,b[1]-14,27,wine,123,'center',true)
    txt('d = y(k) − y(k − 1)',910,89,32,ink,410,'center',true)
  })
  const order=cells.filter(i=>i!==12).sort((i,j)=>fixed[i]-fixed[j])
  const sort=smooth(t0,1.83,2.41),gain=mix(65,94,smooth(t0,3.82,4.95))
  const base=352
  const xx=i=>688+34.1*mix(i,i===12?15:order.indexOf(i),sort)
  const yy=i=>base-h[i]*gain
  alpha(win(t0,1.12,6.49,.31),()=>{
    segment([665,base],[1222,base],gray,2)
    txt('0',638,base,23,gray)
    const m=base-selfRise*gain
    alpha(win(t0,1.65,3.88),()=>{
      segment([666,m],[1227,m],gold,3,[7,6])
      segment([xx(15),m-32],[xx(15),m+32],gold,3)
    })
    for(const i of cells){
      if(i===12)continue
      const a=xx(i),b=yy(i),c=labelColor(i)
      segment([a,base],[a,b],c,i===5?10:6)
      ring([a,b],i===5?9:6,c)
    }
    const gap=xx(12)
    g.cross([gap,base-5],8,gray)
    alpha(win(t0,1.35,2.02,.23),()=>words('共同上升','Shared rise',925,91,27,ink,370))
    alpha(win(t0,2.02,3.01,.24),()=>words('中位數歸零','Center on the median',925,90,25,gold,430))
    alpha(win(t0,2.94,3.97,.3),()=>{
      words('缺值對不計入中位數','Missing pair excluded',934,86,25,gray,418)
      txt('d = 0',1170,452,24,gray)
      segment([gap,base+15],[1170,425],gray,2)
    })
    alpha(win(t0,3.89,5.02,.22),()=>{
      txt('z = ( d − med d ) / s',946,90,32,wine,448,'center',true)
      txt('s ≈ 1.4826 × MAD',944,535,26,gray)
    })
    alpha(win(t0,5.02,6.22,.25),()=>{
      txt('p = max(0, z)',938,87,34,wine,460,'center',true)
      words('只取正部','Positive part only',940,496,26,teal,390)
    })
  })
  const gather=smooth(t0,5.85,6.41),stack=smooth(t0,6.43,6.98),move=smooth(t0,7.04,7.86)
  const nn=links[5]
  alpha(win(t0,5.83,8.38,.28),()=>{
    for(const [j,i] of nn.entries()){
      const a=[xx(i),yy(i)],dest=[705+77*j,310]
      const q=pair(a,dest,gather),r=h[i]*75
      const bx=mix(q[0],838,stack),by=mix(q[1],401-75*nn.slice(0,j).reduce((s,id)=>s+h[id],0),stack)
      const start=pair([bx,by],[1045,429-62*nn.slice(0,j).reduce((s,id)=>s+h[id]/4,0)],move)
      const end=pair([bx,by-r*gather],[1045,429-62*nn.slice(0,j+1).reduce((s,id)=>s+h[id]/4,0)],move)
      segment(start,end,paper,18);segment(start,end,teal,12)
      alpha(win(t0,6.18,6.67,.17),()=>txt(h[i].toFixed(1),q[0],q[1]+34,24,teal,63))
    }
    const local=pair([xx(5),base],[1045,367],move)
    const tip=pair([xx(5),yy(5)],[1045,291],move)
    segment(local,tip,wine,13)
    alpha(win(t0,6.57,7.21,.25),()=>{
      brace([795,101],[795,401],teal)
      txt('4',755,253,28,teal)
      txt('4 ÷ 4 = 1',865,498,32,teal)
      txt('2',1157,407,32,wine)
    })
    alpha(smooth(t0,7.13,7.52),()=>{
      txt('e = 0.38 × 2 + 0.62 × 1',928,99,33,ink,560,'center',true)
      txt('0.38 × 2',865,326,29,wine)
      txt('0.62 × 1',865,406,29,teal)
      brace([1090,291],[1090,429],gold)
      txt('1.38',1154,358,32,gold)
      words('合併證據','Pooled evidence',930,534,25,ink,368)
    })
  })
}
function accumulator(g,t){
  const {alpha,txt,words,ring,curve,brace,segment,halo}=g
  const q=t-23,main=compare()
  const n=ramp(q,0,1,1.03,1,2.04,7,2.95,15,3.32,32)
  const prev=main.hot[Math.floor(n)],next=main.hot[Math.ceil(n)]
  const h=cells.map(i=>mix(Math.max(0,fixed[i]),mix(prev.g[i],next.g[i],n%1),smooth(q,0,.45)))
  const p=[310,268],pts=cells.map(i=>unit(i,p,124))
  const expand=smooth(t,25.42,26.32)
  alpha(1-smooth(t,25.39,25.91),()=>network(g,pts,h,t*1.27,h.indexOf(Math.max(...h)),1,1,33,.55))
  alpha(win(q,-.01,1.02,.18),()=>{
    const a=smooth(q,.26,.98)
    const base=424,cap=base-138
    segment([1045,base],[1045,cap],teal,14)
    segment([1045,cap],[1045,cap+76],wine,14)
    segment([1045,cap],[1045,cap+38*a],paper,18)
    const u=1068+85*a
    segment([u,cap],[u,cap+38],gold,12)
    txt('0.38',u,cap-32,27,gold)
    brace([986,cap+38*a],[986,base],wine)
    txt((1.38-.38*a).toFixed(2),894,base-58,35,wine,152)
    txt('g ← max(0, g + e − 0.38)',924,116,34,ink,560,'center',true)
    txt('g = 0  →  1.00',932,519,30,wine)
  })
  alpha(smooth(q,1.04,1.32),()=>{
    const x=i=>mix(672+i*project,150+i*1020/32,expand),project=518/Math.max(6,n)
    const y=v=>mix(455-v*scale,469-v*34,expand),scale=ramp(q,1.86,157,2.49,87,3,34)
    alpha(1-expand,()=>{segment([670,455],[1206,455],gray,2)
    txt('0',643,455,23,gray)
    for(const i of cells){
      const a=slice(main.hot.map(v=>[x(v.k),y(v.g[i])]),n)
      curve(a,i===5?wine:teal,2)
      ring(a.at(-1),4,i===5?wine:teal)
    }
    })
    const a=slice(main.hot.map(v=>[x(v.k),y(v.G)]),n)
    const start=clamp((q-1.67)/.66)
    alpha(start,()=>{curve(a,wine,4.8);ring(a.at(-1),8,wine);halo(a.at(-1),23,wine)})
    alpha(1-expand,()=>{txt(q<1.95?'g ← max(0, g + e − 0.38)':'G = maxᵢ gᵢ',924,90,34,ink,565,'center',true)
    words('教學例子','Teaching example',941,550,25,gray,390)})
  })
}

function lineTrial(g,v,f=1,run=1,full=true){
  const {curve,alpha,ring,txt,words,brace,segment,halo}=g
  const {h,hot,quiet,a,b,lead}=v
  const x=i=>150+i*1020/32,y=n=>469-34*n
  const stop=x(deadline),start=x(onset)
  const s=hot.map(r=>[x(r.k),y(r.G)]),d=quiet.map(r=>[x(r.k),y(r.G)])
  alpha(f,()=>{
    const top=133
    g.curve([[start,top],[stop,top],[stop,469],[start,469]],teal+'0D',1,[],true)
    segment([start,top],[start,469],teal,2)
    segment([stop,top],[stop,469],gold,2,[6,7])
    txt('0',121,469,25,gray);txt('G',111,157,28,ink,65,'center',true)
    segment([150,469],[1170,469],gray,2)
    for(let i=0;i<=32;i++){
      const l=i%4===0?9:4
      segment([x(i),469],[x(i),469+l],gray,1.5)
    }
    for(const k of [0,8,14,20,24,29,32])txt(k,x(k),503,26,k===29?gold:k===14?teal:gray)
    words('教學例子','Example',165,69,29,gray,244)
    words('健康','Healthy',479,69,30,teal,179)
    words('故障','Fault',788,69,30,wine,200)
    words('步數','Steps',1162,558,27,gray,130)
    segment([318,70],[371,70],teal,4,[8,6]);segment([642,70],[695,70],wine,5)
    brace([start,133],[stop,133],gold)
    if(b>=0){
      words('誤報','False alarm',x(b),559,28,teal,218)
    }
    const message=lead?['提前 '+lead+' 步',lead+' step'+(lead===1?'':'s')+' early']:a<0?['沒有越線','No crossing']:a<onset?['過早','Premature']:['到期或已逾時','At or past deadline']
    words(...message,844,559,28,wine,370)
    txt('h = '+Number(h.toFixed(2)),1060,66,34,gold,250,'center',true)
    const H=y(h)
    segment([150,H],[1170,H],gold,3,[11,7])
    ring([150,H],7,gold)
    txt('h',71,H,29,gold,58,'center',true)
    if(lead)brace([x(a),H-51],[stop,H-51],wine,3)
  })
  if(full)curve(slice(s,run*steps),wine,6)
  alpha(f,()=>{
    curve(slice(d,run*steps),teal,3.8,[9,8])
    for(const [points,k,col] of [[s,a,wine],[d,b,teal]]){
      if(k<0||k>run*steps)continue
      const p=points[k]
      segment(p,[p[0],469],col,2,[5,7])
      halo(p,28,col)
      ring(p,k===b&&col===teal?14:8,paper,k===b&&col===teal?3:0)
      ring(p,col===teal?14:8,col,3)
      if(lead&&col===wine)segment(p,[p[0],y(h)-50],wine,2)
    }
  })
}
function threshold(g,t){
  const h=ramp(t,26,5.25,26.97,3.75,27.94,1.75,28.97,4.9,29.89,3,30.33,1.52,30.91,5.9)
  const f=smooth(t,26.22,26.62)*(1-smooth(t,30.86,31.26))
  lineTrial(g,compare({threshold:h,burst:4}),f,1,t>=26.32&&t<31.1)
}
// Rank schematic. The 210th ordered peak is the higher 95% quantile
// among 220. Locations before sorting are hypothetical, not peak values.
function calibration(g,t){
  const {txt,words,curve,alpha,segment,ring,brace}=g
  const morph=smooth(t,31.1,32.13),sort=smooth(t,32.87,33.92)
  const split=smooth(t,34.86,35.56)
  const points=compare().hot.map(r=>[150+r.k*1020/32,469-34*r.G])
  const peak=points.at(-1)
  alpha(1-morph,()=>{
    if(t>=31.1)curve(points,wine,5.8)
    ring(peak,12,wine,3)
  })
  alpha(smooth(t,31.4,31.88)*(1-split),()=>{
    words('健康校準軌跡','Healthy calibration runs',357,85,26,teal,460)
    txt('n = 220',800,84,31,ink,300,'center',true)
    alpha(win(t,31.9,33.05,.25),()=>words('每條取一個峰值','One peak per run',626,542,26,gray,495))
    alpha(smooth(t,33.06,33.61),()=>{
      const yy=498-296*(209/219)**2
      segment([83,yy],[1179,yy],gold,2.4,[7,5])
      txt('h',63,yy,30,gold,45,'center',true)
      txt('95%',1107,148,31,gold,146)
      const start=103+209*4.82
      segment([start,yy+10],[start,500],gold,2.4)
      brace([start,520],[103+219*4.82,520],gold)
      txt('210 / 220',start,563,24,gold,196)
      alpha(smooth(t,33.81,34.65),()=>words('目標每條約 5%','Target ≈ 5% per run',433,554,25,ink,650))
    })
  })
  for(let rank=0;rank<220;rank++){
    const j=(rank*97+9)%220
    const x=103+j%22*49,y=163+Math.floor(j/22)*35
    const destination=pair([x,y],[103+rank*4.82,498-296*(rank/219)**2],sort)
    const p=pair(peak,destination,morph)
    const q=pair(p,[346+2.6*rank,308],split)
    const color=rank>=209&&sort>.7?gold:teal
    alpha(morph*(1-split),()=>{
      const d=smooth(t,32+j/440,32.89+j/460)
      alpha(1-d,()=>{
        const a=rank%5
        curve([[x-17,y+18],[x-10,y+9+a],[x-6,y+13],[x,y],[x+10,y+9+a],[x+17,y+8]],teal,1.4)
      })
      if(sort>.01)alpha(sort*.14,()=>segment(q,[q[0],499],color,2))
      ring(q,3.8+2.3*d-3.2*sort,color)
    })
  }
}

const methods=[
  ['最高讀數','Maximum reading'],['變化率平滑','Rate EWMA'],['獨立累積和','Independent CUSUM'],
  ['圖累積和','Graph CUSUM'],['只作中位數校正','Centering alone'],['只作圖匯聚','Pooling alone']
]
const percent=n=>(100*n/160).toFixed(2).replace(/(\.\d)0$/,'$1')+'%'
const rate=n=>n===151?'94.4%':n===158?'98.8%':n===153?'95.6%':n===13?'8.13%':n===15?'9.4%':percent(n)
function pose(t){
  const beats=[[37,0],[39.93,1],[40.92,2],[41.91,3],[47.84,4],[49.93,5]]
  const j=beats.filter(([t0])=>t>t0).length-1
  if(j<0)return {id:-1,prev:-1,f:0}
  const [at,id]=beats[j]
  return {id,prev:id-1,f:smooth(t,at,at+.77)}
}
function interval(g,t){
  const {segment,txt,words,ring,brace,alpha}=g
  const X=r=>316+4110*(r-.8)
  const pair=[144,151].map(wilson)
  const a=X(pair[1][0]),b=X(pair[0][1])
  alpha(smooth(t,45.45,46.48)*.13,()=>g.curve([[a,424],[b,424],[b,577],[a,577]],gold,1,[],true))
  for(let i=0;i<2;i++){
    const y=460+i*89,N=results[2+i].hit,col=i===0?gray:wine
    const at=X(N/160),[l,r]=pair[i],u=smooth(t,45.03+i*.25,45.8+i*.24)
    const left=mix(at,X(l),u),right=mix(at,X(r),u)
    words(...methods[2+i],183,y,23,col,262)
    segment([316,y],[1138,y],rule,1.7)
    brace([left,y],[right,y],col,4)
    ring([at,y],9,col)
    txt(rate(N),at,y-30,25,col,123)
    alpha(smooth(t,45.72+i*.15,46.04+i*.16),()=>{
      txt((100*l).toFixed(1)+'%',left-15,y,22,col,112,'right')
      txt((100*r).toFixed(1)+'%',right+15,y,22,col,112,'left')
    })
  }
  alpha(win(t,46.12,47.37,.33),()=>{
    const yy=505
    brace([a,yy],[mix(a,b,smooth(t,46.11,46.85)),yy],gold,3)
  })
}
function cohorts(g,t){
  const {alpha,words,txt,ring,segment,brace,curve,halo}=g
  const end=t>60,entry=end?smooth(t,60.86,61.66):smooth(t,35.04,36.03)
  const {id,prev,f}=end?{id:3,prev:2,f:smooth(t,61.93,62.73)}:pose(t)
  const shown=results[id],old=results[prev]
  const intervals=win(t,44.92,47.49,.54)
  const compact=1-intervals*.28
  const cy=296-91*intervals
  const dissolve=smooth(t,51.8,52.89)*(end?0:1)
  const drift=smooth(t,51.68,52.24)*(end?0:1)
  const change=win(t,42.79,44.92,.39)+(end?smooth(t,62.18,63):0)
  for(const side of [0,1]){
    const cx=side?984:296,col=side?teal:wine
    const val=side?'falseAlarm':'hit'
    const a=old?.[val]??0,b=shown?.[val]??0
    const reveal=side&&id===0?smooth(t,37.91,38.73):f
    const count=mix(a,b,reveal)
    const delta=side?2:7
    const current=end?smooth(t,62.24,62.96):smooth(t,42.96,43.69)
    const field=side?1:1-drift
    for(let j=0;j<160;j++){
      const u=(j>>2)/39
      const angle=(-.72+1.44*u)*Math.PI
      const r=compact*(159+19*(j%4))
      const aim=[cx+Math.sin(angle)*r,cy-Math.cos(angle)*r]
      const origin=end?[150+(j%33)*1020/32,469-34*(side?finalSample.quiet:finalSample.hot)[j%33].G]:[640+(side?1:-1)*(j%16)*2,296-27*(4.5-Math.floor(j/16))]
      const first=pair(origin,aim,clamp(entry*1.22-u*.22))
      const point=pair(first,[187+6.1*(j%16),481-9.3*Math.floor(j/16)],dissolve)
      const active=j<count
      alpha(field*entry*(1-dissolve),()=>{
        const boost=change&&j>=b-delta&&j<b&&j<b-delta+delta*current
        const color=boost?gold:col
        const s=compact*(boost?8:6.3)
        ring(point,s,active?color:'#B7A99A',active?0:1.4)
        if(boost)ring(point,s+3,gold,1.6)
      })
    }
    const first=!(id<0||id===0&&side&&t<38)
    const show=entry*smooth(t,end?61.46:35.53,end?61.78:35.94)*(1-drift)
    alpha(show,()=>{
      const label=side?['健康組誤報','False alarms']:['故障組及時預警','Timely warnings']
      const generic=side?['健康組','Healthy runs']:['故障組','Fault runs']
      const showNumber=first||end
      words(...(showNumber?label:generic),cx,cy-62*compact,intervals>.7?21:25,col,compact*270)
      if(showNumber){
        const n=reveal<.52&&a?a:b
        const amount=.15+.85*Math.pow(Math.abs(2*reveal-1),.8)
        alpha(amount,()=>{
          txt(n+' / 160',cx,cy+9*compact,41*compact,col,compact*257)
          txt(rate(n),cx,cy+72*compact,28*compact,gray,compact*245)
        })
      }else txt('160',cx,cy+30,46,ink)
    })
    alpha(change*(1-intervals),()=>{
      const previous=results[2][val]
      txt(previous+'  →  '+results[3][val],cx,485,30,col,350)
      txt('+ '+delta,cx,539,38,gold,220)
    })
    if(!end)alpha(win(t,36.04,37.34,.38),()=>{
      const j=Math.floor(159*smooth(t,36.03,36.99)),an=(-.72+1.44*(j>>2)/39)*Math.PI
      const r=159+19*(j%4)
      ring([cx+Math.sin(an)*r,cy-Math.cos(an)*r],13,gold,3)
    })
  }
  const visibility=(1-drift)*entry*smooth(t,end?61.42:35.49,end?61.76:36.03)
  alpha(visibility,()=>{
    if(id<0){
      words('漂移及缺值','Drift + dropout',640,255,28,ink,373)
      txt('160 + 160',640,350,34,ink,281)
    }else{
      const name=f<.5&&prev>=0?prev:id
      alpha(clamp(.13+Math.abs(2*f-1)),()=>words(...methods[name],640,117,27,ink,337))
      const sec=results[name].lead
      const length=mix(old?.lead??0,shown.lead,f)
      const yy=293-18*intervals
      const base=750
      words('提前時間中位數','Median lead',640,yy-83,23,gray,262)
      brace([base-length*2.88,yy],[base,yy],gold,3)
      txt(sec+' s',640,yy+43,33,gold,177)
      alpha((end?win(t,61.89,63.5,.45):win(t,43.72,44.95,.37))+win(t,50.84,51.99,.4),()=>{
        const total=t<50||end?40:41
        const seconds=t<50||end?41:34
        const r=smooth(t,end?62:total===40?44:51,end?62.83:total===40?44.73:51.77)
        const x0=base-2.88*total
        segment([x0,yy+7],[x0,yy-28],gray,2.8,[4,5])
        txt(total+' s  →  '+seconds+' s',640,386,26,wine,325)
        brace([640-65,417],[640-65+130*r,417],teal,2)
      })
    }
  })
  if(end)return
  alpha(win(t,38.87,40.16,.26),()=>{
    const x=k=>854+13*k,y=k=>566-87*(k/20)**1.42
    segment([839,521],[1139,521],gold,2,[7,5])
    const q=slice(range(21).map(k=>[x(k),y(k)]),20*smooth(t,38.92,39.88))
    curve(q,teal,4);ring(q.at(-1),6,teal)
    txt('h',1169,521,23,gold,56,'center',true)
    words('讀數漂移示意','Reading drift · sketch',546,534,24,gray,403)
  })
  alpha(intervals,()=>{
    txt('95% Wilson',640,384,24,gray)
    interval(g,t)
  })
  alpha(win(t,47.64,48.17,.22),()=>{
    const shift=smooth(t,47.05,47.96)
    const c=[640,502]
    for(const [j,label] of ['med','N'].entries()){
      const a=[640+(j?1:-1)*(41+76*shift),502]
      segment(c,a,gray,2,[6,6]);ring(a,36,paper);ring(a,36,j?teal:wine,2.6)
      txt(label,...a,24,j?teal:wine,69,'center',true)
    }
  })
  alpha(win(t,48.76,50.16,.3),()=>{
    const r=smooth(t,49.03,49.78)
    for(let j=0;j<15;j++)ring([834+21*j,505],7,j<10?teal:gold,j>=10+(5*r)?1.5:0)
    txt('10  →  15',981,555,26,gold)
  })
}
const finalSample=compare({threshold:4,burst:4})
export function finalAnswer(c,s){cohorts(pen(c,s.lang),63)}

function drift(g,t){
  const {alpha,txt,words,ring,curve,segment,halo}=g
  const u=ramp(t,51.96,0,52.77,.87,53.91,4)
  const axis=win(t,52.27,55.22,.47)
  const pts=sweep.map((n,j)=>[194+221*j,480-21*n])
  const line=slice(pts,u)
  alpha(axis,()=>{
    segment([108,480],[1181,480],gray,2)
    segment([108,480],[108,93],gray,2)
    words('健康組誤報','Healthy alarms',309,90,25,teal,365)
    words('漂移幅度','Sensor drift',395,563,22,gray,288)
    txt('°C / s',626,563,25,gray)
    for(const j of [0,4,8,12,16]){
      const y=480-21*j
      txt(j,75,y,21,gray)
      segment([108,y],[1170,y],gray+'42',1.5,[6,7])
    }
    for(const [j,p] of pts.entries()){
      txt((.004*j).toFixed(3),p[0],510,23,ink)
      alpha(clamp(1+u-j),()=>{
        for(let k=1;k<sweep[j];k++)ring([p[0],480-21*k],6.2,teal)
        ring(p,9,teal)
        txt(sweep[j]+' / 160',p[0],p[1]-39,25,teal,200)
      })
    }
    curve(line,teal,3.3)
    const follow=pair(line.at(-1),pts[0],smooth(t,53.95,54.76))
    halo(follow,33,teal)
    ring(follow,15,teal,2.5)
    alpha(smooth(t,53.47,54.46),()=>{
      txt('3.1%   →   10.0%',763,77,35,wine,470)
      const j=smooth(t,53.93,54.86)
      segment([194,375],[194+884*j,375],gold,2,[6,5])
      g.brace([1151,375],[1151,375-231*j],gold,2.5)
    })
  })
}
function revisit(g,t){
  const {alpha,txt,words,brace,ring,segment,curve}=g
  const entry=smooth(t,55.05,55.54)
  const stretch=win(t,55.78,57.21,.61)
  const mov=smooth(t,57.1,58.37)
  const pitch=mix(117,130,mov)
  const p=[mix(314,310,mov),mix(253,268,mov)]
  const pts=cells.map(i=>pair(unit(i,p,pitch),[123+(i%8)*79,232+132*(i>>3)],stretch))
  const power=ramp(t,54.85,.22,55.67,1.02,56.3,.81,57.06,.24,57.86,1.2,58.6,.19,59.1,1.1,60,.25)
  const spread=ramp(t,55,.6,55.76,.17,56.66,.69,57.19,.07,57.54,.26,58,.61,58.9,0,59.84,.81)
  const h=cells.map(i=>power*spread**distance(5,i))
  alpha(entry*(1-smooth(t,59.79,60.44)),()=>{
    alpha(1-stretch,()=>network(g,pts,h,t*1.25,5,0,1))
    alpha(stretch,()=>{
      // Alternative geometry is a counterfactual drawing, not a rerun.
      for(const i of cells){
        const a=pts[i]
        for(const j of [i<8?i+8:16,i%8<7?i+1:16]){
          if(j<16)segment(a,pts[j],i===5||j===5?teal:rule,i===5||j===5?4:2)
        }
      }
      for(const i of cells){
        const c=i===5?wine:[4,6,13].includes(i)?teal:gray
        ring(pts[i],17,paper);ring(pts[i],18,c,2)
        ring(pts[i],i===5?12:6,c)
      }
    })
    alpha(win(t,55.29,56.12,.35),()=>{
      const mid=[949,287],l=62+48*smooth(t,55.09,55.79)
      words('模擬器與偵測器','Simulator and detector',949,106,24,ink,465)
      for(let i=0;i<2;i++){
        const a=[mid[0]+(i?1:-1)*l,287]
        segment(a,mid,gray,2)
        ring(a,l,teal+'0D');ring(a,l,i?teal:wine,3)
        txt(i?'G':'T',...a,45,i?teal:wine,95,'center',true)
      }
      words('同一項目','One project',949,483,23,gray,350)
    })
    alpha(win(t,55.81,57.21),()=>{
      txt('4 × 4  →  2 × 8',977,236,43,wine,409)
      words('另一種假設排列','Hypothetical layout',977,340,25,ink,430)
    })
    alpha(win(t,56.93,58.08,.39),()=>{
      const x=756+322*smooth(t,57.11,57.91)
      curve([[740,475],[803,458],[894,434],[940,382],[1002,301],[1078,134]],wine,4)
      segment([718,134],[1117,134],gold,3,[6,6])
      txt('60 °C',1114,99,26,gold)
      segment([x,134],[x,475],gold,2,[6,5])
      alpha(1-smooth(t,57.53,57.85),()=>words('只屬模擬終點','Simulation endpoint only',967,543,25,gray,482))
    })
    alpha(win(t,57.79,58.95,.45),()=>{
      const r=smooth(t,58.01,58.87)
      const q=range(160).map(j=>[761+25*(j%16),157+31*Math.floor(j/16)])
      for(const [i,a] of q.entries())ring(a,6.5,i<160*r?teal:rule,i<160*r?0:1.5)
      txt('n = 160',946,84,32,teal,269,'center',true)
      alpha(smooth(t,57.85,58.14),()=>words('仍需獨立量測','Independent data needed',945,522,24,gray,485))
    })
    alpha(win(t,58.95,60.06,.4),()=>thermometer(g,3.3+(t-59),p))
  })
}
const offsets=[0,7,15,26,36,47,54,59]
export function draw(c,s){
  const g=pen(c,s.lang)
  if(s.params){lineTrial(g,compare({...defaults,...s.params}));return}
  const t=offsets[s.chapter]+s.cue+s.u
  if(t<15)thermal(g,t)
  else if(t<23)evidence(g,t)
  else if(t<26.32)accumulator(g,t)
  if(t>=26.22&&t<31.47)threshold(g,t)
  if(t>=31.08&&t<35.74)calibration(g,t)
  if(t>=35.04&&t<52.89)cohorts(g,t)
  if(t>=51.9&&t<55.41)drift(g,t)
  if(t>=54.73&&t<60.44)revisit(g,t)
  if(t>=59.86&&t<61.61){
    const h=ramp(t,59.86,1.82,60.84,4,61.61,4)
    const f=win(t,60.04,61.37,.35)
    g.alpha(f,()=>lineTrial(g,compare({threshold:h,burst:4})))
  }
  if(t>=60.86)cohorts(g,t)
}
