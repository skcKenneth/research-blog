import {study} from './dataStudy.mjs'
import {designs,drive,mechanisms,state,sample,measures,scores,brier} from './dataModel.mjs'
const blue='#76D4FF',pink='#FF88A4',gold='#FFD27A',teal='#73E4C4',white='#FFF3E7'
const grey='#C8C0CC',dark='#17141C',wine='#7A1E3A',grid='#493E49',plum='#452535'
const palette=[blue,pink,gold],strategyColors=[pink,blue,teal],names=study.models
const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const clamp=a=>Math.max(0,Math.min(1,a)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>clamp(t)**2*(3-2*clamp(t))
const fix=(x,n=2)=>x.toFixed(n).replace('-','−')
const drives=designs.map(([a,w],i)=>[i,'振幅 '+fix(a)+'   ·   角頻率 '+fix(w),'A = '+fix(a)+'   ·   ω = '+fix(w)])
const input=(d)=>'A = '+fix(designs[d][0])+'     ω = '+fix(designs[d][1])
export const lab={
  chapter:7,title:['哪一刻相差最遠？','When is the gap widest?'],
  intro:['每個模型選用研究庫中的第一組參數。選擇正弦外力，再移動九個觀測時刻，比較無雜訊位置。瞬時差距只作示範，設計分數會用到全部參數及四項摘要。','Choose a sine drive and one of nine sampling times. The curves show the first parameter sample of each family without noise. The instantaneous gap differs from the design score, which uses all samples and four summaries.'],
  controls:[{key:'design',label:['外力組合','Drive'],value:14,options:drives},
    {key:'time',label:['觀測時刻','Time'],min:10,max:18,step:1,value:16}],
  readout({design,time}){
    const {rows,gaps,span}=sample(design,time),x=rows.map(a=>fix(a.x,3))
    return ['時間 '+time+'。范德波爾、瑞利和杜芬的位置分別為 '+x.join('、')+'。三對絕對差依次為 '+gaps.map(a=>fix(a,3)).join('、')+'，最大差距為 '+fix(span,3)+'。',
      'At t = '+time+' the Van der Pol, Rayleigh and Duffing positions are '+x.join(', ')+'. Absolute gaps V–R, V–D and R–D are '+gaps.map(a=>fix(a,3)).join(', ')+'. Largest gap '+fix(span,3)+'.']
  }
}
export function draw(g,s){
  const q=s.cue,v=q+s.u,e=ease(s.u),go=(a,b)=>ease((v-a)/(b-a))
  const L=(a,b)=>s.lang==='zh'?a:s.lang==='en'?b:a+'   '+b
  const strategies=[L('固定','Fixed'),L('適應','Adaptive'),L('先知','Oracle')]
  g.lineJoin='round';g.lineCap='round'
  function fade(a,fn){if(a<=0)return;const old=g.globalAlpha;g.globalAlpha=clamp(a)*old;fn();g.globalAlpha=old}
  function txt(t,x,y,size=29,c=white,align='center',max=1170){
    g.font='bold '+size+'px "Microsoft JhengHei","Cambria Math",Arial,sans-serif'
    g.fillStyle=c;g.textBaseline='middle';g.textAlign=align;g.fillText(String(t),x,y,max)
  }
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function chip(x,y,w,t,c=white,bg=wine,size=26){box(x-w/2,y-24,w,48,bg);txt(t,x,y,size,c,'center',w-15)}
  function path(a,c,w=3,d=[],offset=0){
    if(!a.length)return
    g.beginPath();g.moveTo(...a[0]);for(let i=1;i<a.length;i++)g.lineTo(...a[i])
    if(!w){g.closePath();g.fillStyle=c;g.fill();return}
    g.setLineDash(d);g.lineDashOffset=offset;g.lineWidth=w;g.strokeStyle=c;g.stroke();g.setLineDash([]);g.lineDashOffset=0
  }
  const line=(x,y,X,Y,c,w,d,offset)=>path([[x,y],[X,Y]],c,w,d,offset)
  function dot(x,y,r,c,b=dark,w=2){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();if(w){g.strokeStyle=b;g.lineWidth=w;g.stroke()}}
  function arrow(x,y,a,b,c,w=4){
    const k=Math.atan2(b-y,a-x),r=Math.min(14,Math.hypot(a-x,b-y)*.45),dx=r*Math.cos(k),dy=r*Math.sin(k)
    line(x,y,a-dx,b-dy,c,w);path([[a,b],[a-dx-dy*.58,b-dy+dx*.58],[a-dx+dy*.58,b-dy-dx*.58]],c,0)
  }
  function halo(x,y,c,r=30){
    const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c+'72');f.addColorStop(1,c+'00')
    box(x-r,y-r,2*r,2*r,f)
  }
  function mark(x,y,c,r=8){halo(x,y,c);dot(x,y,r,c)}

  function pin(x,y,j,r=8){
    const c=palette[j]
    if(j===0)dot(x,y,r,c,dark,1.7)
    else if(j===1){box(x-r,y-r,2*r,2*r,dark);box(x-r+1,y-r+1,2*r-2,2*r-2,c)}
    else path([[x,y-r*1.2],[x-r,y+r*.9],[x+r,y+r*.9]],c,0)
  }
  function spring(start,x,y,c,n=10,h=13){
    box(start-7,y-25,7,50,grey)
    for(let k=0;k<5;k++)line(start-7,y-23+k*10,start-16,y-15+k*10,grey,1.8)
    const a=start+13,b=x-21
    const knots=arr(n*2+1,i=>[mix(a,b,i/(n*2)),i===0||i===n*2?y:y+(i%2===1?-h:h)])
    path([[start,y],...knots,[x,y]],c,3)
    halo(x,y,c,27);dot(x,y,16,c);dot(x-4,y-5,4,white,white,0)
  }
  function linePlot(d,t,until=18,single=false){
    const X=a=>107+(a-10)*84,Y=b=>337-60*b
    for(let k=-2;k<=2;k++){
      line(X(10),Y(k),X(18),Y(k),k===0?'#84798A':grid,k===0?2:1.5)
      txt(k,85,Y(k),23,grey,'right')
    }
    for(let k=10;k<=18;k++){
      line(X(k),171,X(k),503,grid,1.6,[4,6])
      txt(k,X(k),529,23,grey)
    }
    for(let j=0;j<(single?1:3);j++){
      const pts=arr(129,k=>{const a=mix(10,until,k/128);return [X(a),Y(state(d,j,a).x)]})
      path(pts,palette[j],4,j===1?[10,6]:j===2?[3,7]:[])
    }
    line(X(t),170,X(t),501,white,2.3,[5,5])
    for(let j=0;j<(single?1:3);j++)pin(X(t),Y(state(d,j,t).x),j,9)
    return {X,Y}
  }
  function compare(d,t,until=18){
    const {rows,span}=sample(d,t)
    linePlot(d,t,until)
    chip(439,122,635,input(d),white,plum,28)
    txt('t = '+fix(t),437,576,26,white)
    for(let i=0;i<3;i++){
      const y=169+i*116,c=palette[i]
      pin(846,y,i,9)
      txt(names[i],870,y,25,c,'left',183)
      txt(fix(rows[i].x,3),1197,y,25,c,'right')
      const X=1024+rows[i].x*52
      line(857,y+53,1193,y+53,grid,2)
      line(1024,y+29,1024,y+75,grey,1.8,[4,5])
      spring(853,X,y+53,c,7,9)
    }
    chip(1022,544,393,L('最大差距','Max gap')+'   '+fix(span,3),white,wine,25)
  }
  function opening(){
    if(q>=9){compare(e<.5?12:14,10+8*(e<.5?2*e:2*e-1));return}
    if(q===8){matrix(Math.min(14,Math.floor(15*e)),null,go(8,8.92));return}
    const d=q<3?12:14,t=10+8*(q<3?v/3:(v-3)/5)
    const {rows}=sample(d,t)
    const highlight=q>=4&&q<=6?q-4:-1
    const title=highlight>=0?[L('位置','Position'),L('速度','Velocity'),L('位移三次項','Cubic term')][highlight]:
      q===7?L('程式外力','Code drive')+'   A sin(ωt)':L('同一外力','Shared drive')+'   '+input(d)
    chip(640,121,821,title,white,plum,27)
    for(let i=0;i<3;i++){
      const y=222+119*i,c=palette[i],row=rows[i]
      fade(highlight===-1||highlight===i?1:.35,()=>{
        txt(names[i],70,y,26,c,'left',195)
        line(293,y,847,y,grid,2)
        line(573,y-35,573,y+35,grey,2,[4,6])
        const X=573+81*row.x
        spring(291,X,y,c)
        const force=drive(d,t)
        arrow(X,y-30,X+(highlight===1?row.v*16:force*35),y-30,highlight===1?pink:white,3)
        if(q<3){
          const pts=arr(77,k=>{const a=10+8*k/76;return [899+301*k/76,y-15*state(d,i,a).x]})
          path(pts,c,3);pin(899+301*(t-10)/8,y-15*row.x,i,8)
        }else{
          txt(['μ (1 − x²) v','μ (1 − v²) v','− β x³'][i],1034,y-17,29,c)
          const z=mechanisms(d,t)[i]
          line(895,y+23,1175,y+23,grid,5);line(1035,y+9,1035,y+36,grey,1.8)
          line(1035,y+23,1035+z*17,y+23,c,7)
        }
      })
    }
    if(q===7){
      const wave=f=>arr(121,i=>[454+372*i/120,558-24*f(i*Math.PI/30)])
      const cosine=wave(Math.cos),sine=wave(Math.sin)
      path(cosine,grey,2.5,[6,5]);path(sine,blue,3.3)
      mark(...cosine[Math.round(120*e)],grey,6);mark(...sine[Math.round(120*e)],blue,6)
      txt(L('文章','Article')+'   cos(ωt)',243,557,25,grey)
      txt(L('計算','Code')+'   sin(ωt)',1038,557,25,blue)
    }else{
      txt(highlight<0?'t = '+fix(t):['x = '+fix(rows[0].x),'v = '+fix(rows[1].v),'x³ = '+fix(rows[2].x**3)][highlight],640,564,28,white)
      txt(L('參數示例','One sample'),1030,563,22,grey)
    }
  }
  function matrix(d,values=null,progress=1,mode=0){
    const X=i=>352+171*Math.floor(i/3),Y=i=>434-96*(i%3),max=Math.max(...scores.map(s=>s.score))
    const show=mode!==0
    chip(640,120,667,show?L('首輪設計分數','Initial design scores'):L('十五種選擇','Fifteen choices'),white,plum,27)
    for(let i=0;i<5;i++)txt(fix(designs[i*3][0]),X(i*3),175,24,grey)
    for(let i=0;i<3;i++)txt(fix(designs[i][1]),194,Y(i),26,grey)
    txt('ω',194,174,26,gold)
    txt('A',1143,174,26,gold)
    for(let i=0;i<15;i++){
      const x=X(i),y=Y(i),z=scores[i].score,
        done=clamp(progress*16-i),active=i===d
      box(x-76,y-39,152,78,active?gold:grid)
      box(x-72,y-35,144,70,active?'#492A3E':'#2C2431')
      if(!done)continue
      fade(done,()=>{
        if(show){
          box(x-72,y+28,144*z/max,7,blue)
          txt(fix(z,3),x,y-3,25,active?gold:white)
        }else{
          const [a,w]=designs[i]
          path(arr(67,j=>[x-61+122*j/66,y-18*a*Math.sin(w*j/5)]),active?gold:blue,3)
          if(mode===0&&values==='index')chip(x,y,58,String(i),white,'#4F2435',24)
        }
      })
    }
    if(d>=0)txt(input(d)+(show?'    →    '+fix(scores[d].score,4):''),640,548,29,gold)
    else txt(L('每次只選一格','One cell per experiment'),641,548,26,grey)
  }
  function update(){
    if(q===3){matrix(v<3.85?Math.min(14,Math.floor(15*e)):14,null,go(3,3.76),1);return}
    if(q<=2||q===4||q===5||q===6){
      const X=a=>596+a*103
      const k=study.trial[0],w=go(6,6.91)
      const title=q<3?L('三組預測','Three families'):L('第一輪','Round one')+'    ·    '+input(k.design)
      chip(640,119,798,title,white,plum,26)
      for(let j=0;j<3;j++){
        const y=219+123*j,c=palette[j],end=study.library[14][j]
        txt(names[j],62,y,26,c,'left',205)
        line(X(-3),y,X(3),y,grid,2)
        if(q===0)fade(go(.06+j*.14,.68+j*.14),()=>dot(592,y,18,c))
        if(q>=1){
          const pointWeights=k.weights[j]
          for(let i=0;i<26;i++){
            const z=go(2,2.96),x=mix(326+i*21,X(end[i][0]),z),r=mix(5.4,2+16*Math.sqrt(pointWeights[i]),w)
            const Y=y+mix(0,((i*13)%9-4)*7,z)
            fade(go(1+i*.02,1.4+i*.02),()=>dot(x,Y,r,c+'DB',dark,1))
          }
        }
        const p=mix(1/3,k.p[j],w)
        box(970,y-10,211,20,grid)
        box(970,y-10,211*p,20,c)
        txt(q<6?'1 / 3':fix(100*p,2)+'%',1077,y-40,23,c)
      }
      if(q===4||q===5||q===6){
        const obs=X(k.obs[0])
        line(obs,166,obs,513,gold,3,[6,5])
        for(let j=0;j<3;j++){
          const y=219+j*123
          fade(go(4,4.86),()=>mark(obs,y,gold,6))
          if(q===5){
            const i=Math.min(25,Math.floor(e*26))
            const x=X(study.library[14][j][i][0])
            line(x,y-46,obs,y-46,white,3)
            dot(x,y-46,5,white)
          }
        }
      }
      const bottom=q===0?L('先驗概率','Prior probabilities'):q===1?'3 × 26 = 78':
        q===2?L('末端位置','Final position')+'     x(18)':q===6?L('更新用四項摘要','Four summaries in the update'):
        L('觀測','Observed')+'    x(18) = '+fix(k.obs[0],3)
      txt(bottom,641,563,26,q>=4?gold:grey)
      return
    }
    const phase=ease(s.u/.84),z=q===7?3*phase:q===8?3+phase:4+2*phase
    const n=Math.min(6,Math.floor(z)),part=z-n
    const X=r=>111+111*r,Y=a=>486-296*a
    const points=[{p:[1/3,1/3,1/3]},...study.trial],now=j=>mix(points[n].p[j],points[Math.min(6,n+1)].p[j],part)
    for(let k=0;k<=4;k++){
      line(X(0),Y(k/4),X(6),Y(k/4),grid,2);txt(k*25+'%',X(0)-6,Y(k/4),21,grey,'right')
    }
    for(let k=0;k<=6;k++){
      line(X(k),Y(0),X(k),Y(1),grid,1.5,[5,7]);txt(k,X(k),521,23,grey)
    }
    for(const j of [2,1,0]){
      const c=palette[j],p=now(j)
      const a=arr(n+1,i=>[X(i),Y(points[i].p[j])])
      path([...a,[X(z),Y(p)]],c,4)
      a.forEach(([x,y])=>pin(x,y,j,6))
      halo(X(z),Y(p),c);pin(X(z),Y(p),j,9)
      const row=218+j*100
      txt(names[j],857,row,25,c,'left',170)
      const settled=points[n].p[j]
      txt(settled<.0005?'< 0.05%':fix(100*settled,1)+'%',1196,row,26,c,'right')
    }
    chip(642,122,670,L('一次適應試驗','One adaptive trial'),white,plum,27)
    txt(L('完成輪次','Completed rounds')+'    '+n,429,574,24,white)
    txt(n?input(study.trial[n-1].design):L('先驗','Prior'),1020,533,25,gold)
  }
  function compress(){
    const d=14,t=q===0?10+8*s.u:q===1?18:q===2?10+8*e:18
    const {X,Y}=linePlot(d,t,q===0?t:18,true)
    const vals=measures(d,0),intended=study.trial[0].obs
    chip(445,118,602,'Van der Pol     ·     '+input(d),blue,plum,25)
    if(q>=1){
      const points=arr(9,i=>state(d,0,10+i).x)
      if(q>=4){
        const h=vals[2]*60*go(4.4,4.94)
        box(X(10),Y(vals[1])-h,X(18)-X(10),h*2,teal+'29')
        line(X(10),Y(vals[1]),X(10+8*go(4,4.55)),Y(vals[1]),teal,3,[8,5])
      }
      points.forEach((a,i)=>{
        const on=q===1?go(1+i*.073,1.33+i*.073):q===2?(10+i<=t?1:.25):1
        fade(on,()=>{line(X(10+i),Y(a),X(10+i),Y(0),blue+'8C',2);dot(X(10+i),Y(a),7,q===3&&i===8?gold:blue)})
      })
      if(q===5){
        const slope=state(d,0,18).v
        line(X(17),Y(vals[0]-slope),X(18),Y(vals[0]),gold,4)
      }
    }
    const labels=['x(18)',L('平均','Mean'),L('標準差','SD'),'0.35 v(18)']
    const noise=go(6,6.9)
    for(let j=0;j<4;j++){
      const y=207+82*j,c=[blue,teal,teal,gold][j]
      const a=go([3,4,4.45,5][j],[3.6,4.37,4.96,5.65][j])
      txt(labels[j],854,y,24,c,'left',215)
      if(a>0)fade(a,()=>txt(fix(mix(vals[j],intended[j],noise),3),1197,y,26,q===6?pink:white,'right'))
      else txt('?',1151,y,24,grey)
      line(852,y+34,1200,y+34,grid,1.8)
    }
    txt(q===0?L('軌跡示例','Example path'):L('九個時刻','Nine times'),433,575,25,grey)
    chip(1025,118,397,L('四項摘要','Four summaries'),white,plum,24)
    if(q===6)txt(L('雜訊','Noise')+'    σ = 0.65',1024,558,26,pink)
  }
  function strategiesView(){
    if(q<4){
      const choices=[[0,7,14,4,10,2],study.trial.map(r=>r.design),[13,2,10,8,14,5]]
      chip(640,124,694,L('首個試驗的外力','Drives in the first trial'),white,plum,26)
      for(let i=0;i<6;i++)txt(i+1,365+151*i,186,23,grey)
      for(let k=0;k<3;k++){
        const y=251+k*107,c=strategyColors[k]
        txt(strategies[k],70,y,26,c,'left',204)
        choices[k].forEach((d,i)=>{
          const x=365+i*151
          box(x-63,y-39,126,78,'#302735')
          fade(go(k+i*.12,k+.39+i*.12),()=>{
            const [a,w]=designs[d]
            path(arr(80,n=>[x-52+n*104/79,y-12-11*a*Math.sin(w*n*.15)]),c,2.7)
            txt('#'+d,x,y+19,22,c)
          })
        })
      }
      const note=q===2?L('已知類別，參數未知','Known family, unknown parameters'):
        q===3?L('只供比較','Comparison only'):L('外力索引由零開始','Drive indices start at zero')
      txt(note,640,563,25,q>=2?teal:grey)
      if(q===3)line(304,515,304+873*e,515,teal,4)
      return
    }
    if(q<=6){
      chip(640,118,785,q===4?L('每個模型七十次','70 per family'):q===5?L('首個試驗的種子','First trial seeds'):L('六輪後答對次數','Correct after six rounds'),white,plum,26)
      for(let j=0;j<3;j++)txt(names[j],399+j*240,181,23,palette[j])
      for(let j=0;j<3;j++){
        const y=255+j*114,c=strategyColors[j],perf=study.perf[j][5]
        txt(strategies[j],60,y,24,c,'left',194)
        for(let i=0;i<210;i++){
          const x=302+Math.floor(i/70)*240+(i%14)*15,Y=y-27+(Math.floor(i/14)%5)*14
          const on=i<Math.round(210*go(4,5)),wrong=q===6&&perf.flags[i]==='0'&&i<210*go(6,6.8)
          if(wrong){
            line(x-4,Y-4,x+4,Y+4,pink,3);line(x+4,Y-4,x-4,Y+4,pink,3)
          }else dot(x,Y,4.8,on?(q===6?teal:grey):grid,dark,0)
        }
        if(q===5)fade(go(5+j*.14,5.63+j*.14),()=>txt(20260728+j,1105,y,23,c))
        else if(q===6)fade(go(6+j*.08,6.8+j*.08),()=>txt(perf.correct+' / 210',1105,y,26,c))
        else txt(Math.round(go(4,5)*210),1105,y,28,c)
      }
      txt(q===4?'70 × 3 = 210':q===5?L('每種策略用不同的雜訊','Different noise draws'):L('固定策略錯八次','Eight misses for Fixed'),640,568,25,q===6?pink:gold)
      return
    }
    if(q===7||q===8){
      chip(640,122,750,L('相同首選，不同信心','Same winner, different confidence'),white,plum,26)
      const P=[[.6,.3,.1],[.9,.05,.05]]
      for(let k=0;k<2;k++){
        const y=244+145*k,p=P[k]
        const a=q===7?go(7+.28*k,7.64+.28*k):1
        let x=110
        p.forEach((n,j)=>{
          const w=n*766*a
          box(x,y-23,w,46,palette[j]);x+=w
        })
        txt(fix(100*p[0],0)+'%',112,y+61,26,blue,'left')
        txt('('+p.map(n=>fix(n,2)).join(', ')+')',585,y+61,25,grey)
        if(q===8)fade(go(8+.22*k,8.6+.22*k),()=>txt('Brier   '+fix(brier(p,0),3),1062,y,25,gold))
      }
      txt(q===7?L('示意真值','Example truth')+'    (1, 0, 0)':'Brier = (p(V) − 1)² + p(R)² + p(D)²',640,540,29,white)
      return
    }
    chip(640,122,680,L('第六輪平均分','Round six')+'   ·   Brier',white,plum,27)
    for(let j=0;j<3;j++){
      const y=239+j*112,loss=study.perf[j][5].means[1],c=strategyColors[j]
      txt(strategies[j],69,y,25,c,'left',220)
      box(308,y-17,672,34,grid)
      box(308,y-17,672*loss/.055*go(9+j*.12,9.75+j*.12),34,c)
      txt(fix(loss,5),1115,y,29,c)
    }
    txt(L('愈低愈好','Lower is better'),640,563,26,white)
  }
  function score(){
    if(q===0||q>=7){
      const d=q===0?Math.min(14,Math.floor(15*e)):q===7?14:Math.min(14,12+Math.floor(3*s.u))
      matrix(d,null,q===7?go(7,7.8):1,1);return
    }
    const detail=scores[14]
    if(q<=3||q===5){
      // A dimensionless thought experiment. Translate every centre together,
      // increase within-family spread or move just one centre.
      const common=q===5?0:180*go(1,2),width=q===5?88:46+101*go(2,3)
      const means=q===5?[360-92*e,475-132*e,627+307*e]:[289+common,535+common,781+common]
      chip(639,123,660,L('單一摘要示意','One summary · illustration'),white,plum,26)
      line(102,475,1180,475,grey,2)
      for(let j=0;j<3;j++){
        const m=means[j],c=palette[j]
        const height=q===5?158:3200/width+106
        const pdf=x=>height*Math.exp(-.5*((x-m)/(width*.62))**2)
        const pts=arr(201,i=>[103+i*5.36,475-pdf(103+i*5.36)])
        path([[103,475],...pts,[1175,475]],c+'24',0)
        path(pts,c,3.4)
        line(m,239,m,475,c,2,[5,6])
        for(let i=0;i<26;i++){
          const delta=Math.sin((i+.3)*19.87)*width
          const a=471-(.05+.8*((i*17)%26)/26)*pdf(m+delta)
          pin(m+delta,a,j,4)
        }
        pin(m,230,j,9)
      }
      for(const i of [0,1]){
        const a=means[i]+15,b=means[i+1]-15
        arrow(a,199,b,199,white,2.5);arrow(b,199,a,199,white,2.5)
      }
      txt(q===1?L('距離不變','Same gaps'):q===2?L('組內分布變闊','Wider clouds'):
        q===3?L('組間變異','Between')+'  /  ('+L('組內變異','Within')+' + σ² )':
        L('最近的一對','Closest pair')+'   V – R',640,549,27,white)
      return
    }
    const A=q===4,values=A?detail.ratio:detail.comparisons
    const names=A?['x(18)',L('平均','Mean'),L('標準差','SD'),'0.35 v(18)']:['V – R','V – D','R – D']
    chip(641,124,864,'#14    ·    '+(A?L('四項變異比','Four variance ratios'):L('三對分離度','Three pair separations')),white,plum,26)
    for(let i=0;i<values.length;i++){
      const y=214+i*(A?78:106),a=values[i],c=A?blue:i===0?gold:grey,phase=go(q+i*.1,q+.54+i*.1)
      txt(names[i],89,y,25,c,'left',210)
      box(332,y-15,593,30,grid);box(332,y-15,593*a/(A?2:3)*phase,30,c)
      txt(fix(a,3),1082,y,28,c)
    }
    const val=A?detail.across:detail.floor
    const formula=(A?'0.72 × '+L('平均','mean'):'0.28 × '+L('最小','min'))+'   =   '+(A?'0.72':'0.28')+' × '+fix(val,4)+'   =   '+fix((A?.72:.28)*val,4)
    fade(go(q+.24,q+.61),()=>txt(formula,641,550,27,white))
  }
  function solver(){
    if(q===0){
      compare(7,10+8*e,10+8*e)
      return
    }
    if(q===1||q===2){matrix(q===1?7:Math.min(7,Math.floor(9*e)),'index',1);return}
    const pos=q===3?3*e:q===4?3:q===5?3+e:4
    const X=a=>155+167*(-Math.log10(a)-3),Y=b=>212+73*(-Math.log10(b)-4)
    const series=study.checks.map(([tol,err])=>[X(tol),Y(err)])
    txt(L('摘要相對誤差','Relative summary error'),453,122,25,white)
    for(let i=4;i<=8;i++){
      const y=Y(10**(-i))
      line(155,y,775,y,grid,1.8)
      txt('1E−'+i,134,y,22,grey,'right')
    }
    for(let i=0;i<5;i++){
      const x=series[i][0]
      line(x,188,x,504,grid,1.5,[5,6])
      txt(['1E−3','2E−4','5E−5','1E−5','2E−7'][i],x,532,21,grey)
    }
    txt(L('相對容差','Relative tolerance'),461,577,24,grey)
    const n=Math.floor(pos),pts=series.slice(0,n+1)
    if(n<4)pts.push(series[n].map((a,k)=>mix(a,series[n+1][k],pos-n)))
    path(pts,blue,4.4)
    pts.forEach(([x,y],i)=>dot(x,y,7,i===2||i===3?gold:blue))
    mark(...pts.at(-1),white,6)
    chip(1015,126,376,'Van der Pol    ·    #7',white,plum,25)
    if(q===4){
      txt(L('放大差距','Magnified'),1013,219,25,gold)
      const y=436-132*e
      line(901,436,901+201*e,y,gold,4)
      mark(901,436,gold,8);mark(901+201*e,y,gold,8)
      txt('1.270E−5',913,483,23,white)
      fade(e,()=>txt('1.290E−5',1100,269,23,white))
    }else{
      txt(L('參考容差','Reference tolerance'),1013,231,24,grey)
      txt('1E−10',1013,292,31,white)
      txt(L('相對差距','Relative difference'),1013,392,24,grey)
      const val=study.checks[n][1]
      txt(val.toExponential(2).replace('e-','E−'),1013,455,34,blue)
    }
    const note=q===6?L('僅此一例','One case only'):L('四項摘要','Four summaries')
    txt(note,1014,558,25,q===6?pink:grey)
  }
  function boundary(){
    if(q<2){
      chip(641,120,843,L('生成模型的平均概率','Mean probability on generating family'),white,plum,26)
      for(let j=0;j<3;j++){
        const y=219+j*115,c=strategyColors[j],val=study.perf[j][5].means[0]
        txt(strategies[j],76,y,24,c,'left',202)
        box(292,y-17,676,34,grid);box(292,y-17,676*val*go(.08*j,.79+.08*j),34,c)
        txt(fix(val*100,2)+'%',1103,y,29,c)
      }
      if(q===1){
        const count=Math.round(e*210)
        for(let j=0;j<210;j++){
          const dx=326+j%70*9.36,dy=506+13*Math.floor(j/70)
          dot(dx,dy,3.35,j<count?palette[Math.floor(j/70)]:grid,dark,0)
        }
        txt(count+' / 210',644,572,25,white)
      }
      return
    }
    chip(630,124,587,L('候選範圍','Candidate set'),white,plum,28)
    const pts=[[350,215],[112,482],[584,482]]
    path(pts,blue+'18',0);path([...pts,pts[0]],grey,2.6,[7,7])
    for(let j=0;j<3;j++){
      const [x,y]=pts[j],c=palette[j]
      txt(names[j],j===1?134:x,j===0?175:531,25,c)
      pin(x,y,j,12)
      const spread=go(2,2.84)
      for(let i=0;i<26;i++){
        const a=2.4*i,r=4+5*Math.sqrt(i)
        dot(x+Math.cos(a)*r*spread,y+Math.sin(a)*r*spread,2.7,c,dark,0)
      }
    }
    if(q===2){
      txt('3 × 26 = 78',943,274,42,gold)
      txt(L('生成參數在庫內','Generating sample in library'),943,369,25,white)
      return
    }
    const f=go(3,3.75),px=350+373*f,py=365-70*f
    dot(px,py,24,plum,white,2.6);txt('?',px,py,28,white)
    if(q===3){
      txt(L('三者皆錯？','All three wrong?'),987,304,28,pink)
      txt('p(V) + p(R) + p(D) = 1',985,411,26,grey)
      return
    }
    txt(L('新資料示意','New data · example'),979,210,25,white)
    for(let j=0;j<3;j++){
      const w=arr(111,i=>[795+3.45*i,375+66*Math.sin(i*.1+j*.14)])
      path(w,palette[j],3)
    }
    for(let i=0;i<=10*e;i++)dot(795+34.5*i,332+94*Math.sin(i*1.2),6,white)
    txt(L('檢查共同偏差','Check shared errors'),976,535,25,gold)
  }
  function closing(){
    if(q===0){matrix(Math.min(14,Math.floor(15*e)),null,1);return}
    if(q<=3){
      const d=q===1?13:q===2?Math.min(14,12+Math.floor(s.u*3)):14
      compare(d,q===1?10+6*e:q===2?16:16+2*e)
      return
    }
    if(q===4){
      const z=Math.min(6,1+Math.floor(s.u*6))
      chip(640,120,872,L('模擬答對次數','Correct in simulation')+'    ·    '+L('第 '+z+' 輪','Round '+z),white,plum,26)
      for(let j=0;j<3;j++){
        const y=229+120*j,c=strategyColors[j],r=study.perf[j][z-1]
        txt(strategies[j],65,y,25,c,'left',216)
        box(298,y-18,680,36,grid);box(298,y-18,680*r.correct/210,36,c)
        txt(r.correct+' / 210',1100,y,28,c)
      }
      txt(L('只限這個合成基準','This synthetic benchmark only'),646,565,25,gold)
      return
    }
    compare(14,10+8*e,10+8*e)
  }
  if(s.params)compare(s.params.design,s.params.time)
  else [opening,update,compress,strategiesView,score,solver,boundary,closing][s.chapter]()
}
