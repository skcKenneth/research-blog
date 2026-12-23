// EP04 · A folded heat profile and the eight numbers it leaves on paper.
// The body supplies the actual reflecting kernel, sampling times and lab.
import {opening,step,mix,line,fade,dot,glow,text,wine,ink,paper,gold,teal,pale,unit} from './identity.mjs'
import * as body from './body/scene.mjs'
import {stateAt} from '../frames.mjs'
import {original,sections} from './timing.mjs'
export const lab=body.lab,nativePalette=true
const [intro,cut,[A,B,C,D,F]]=sections
const stock=(g,t,lang,p=null)=>body.draw(g,stateAt(original,t,lang,p,lab))
const {sin,cos,PI}=Math, colors=['#9B4421','#A12B4B'],rail='#AC998A'
const {kernel,times,compare}=body
const xOf=x=>119+1042*x,tapeX=i=>202+125*i,sites=[.23,.77]
const positions=times.map((_,i)=>i)
const fixed=(x,n=3)=>x.toFixed(n)
const series=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const xy=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const win=(v,a,b,c,d)=>step(v,a,b)*(1-step(v,c,d))
const reference=body.readings(.5)
const landing=[tapeX(0),403-176*reference[0]]
function path(g,P,c,width=3,dash=[]){
 if(P.length<2)return
 g.beginPath()
 P.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y))
 if(width===0){
   g.fillStyle=c;g.closePath();g.fill()
 }else{
   g.setLineDash(dash);g.lineWidth=width;g.strokeStyle=c;g.stroke();g.setLineDash([])
 }
}
function mark(g,p,j,r=8){
 const [x,y]=p
 if(!j){dot(g,p,r+1.8,paper);dot(g,p,r,colors[j]);return}
 path(g,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],colors[j],0)
}
function tail(g,f,u,j,r=6){
 for(let k=12;k>0;k--){
   const h=1-k/13
   fade(g,.67*h,()=>line(g,f(unit(u-k*.012)),f(unit(u-(k-1)*.012)),colors[j],r*.83*h))
 }
 mark(g,f(u),j,r)
}
function question(g,f,lang){
 // Land on the first actual midpoint temperature, not the paper margin.
 opening(g,f,landing,()=>stock(g,0,lang),colors[0])
 // The two alternative pulses follow one another by mirror reflection.
 // Their common midpoint is the symmetry axis of the KC outer arc.
 const sweep=step(f,.315,.585)
 fade(g,win(f,.282,.347,.582,.620),()=>{
   for(const j of [0,1]){
     const arc=v=>{
        const a=PI*(.72+.56*v)
        return [640+(j?-1:1)*153*cos(a),293+153*sin(a)]
     }
     path(g,series(44,v=>arc(sweep*v)),colors[j],2.8,j?[6,6]:[])
     tail(g,arc,sweep,j,7)
   }
 })
 // The other seven holes register to the existing strip at the handoff.
 fade(g,win(f,.72,.781,.836,.909),()=>{
   for(const i of positions){
     const x=tapeX(i),p=step(f,.714+.006*i,.795+.006*i)
     const y=403-176*reference[i]*p
     line(g,[x,403],[x,y],teal,1.9);dot(g,[x,y],5,teal)
   }
 })
}
function rod(g,y){
 line(g,[119,y],[1161,y],'#E8DDCC',9)
 line(g,[119,y],[1161,y],pale,2)
 for(const [x,s]of [[119,-1],[1161,1]]){
   line(g,[x,y-20],[x,y+20],ink,3.6)
   for(let i=0;i<4;i++)line(g,[x,y-19+10*i],[x+12*s,y-10+10*i],rail,1.7)
 }
}
function tape(g,baseline,height,expose){
 // The paper expands around the midpoint before the old eight traces
 // reappear. Its ends and perforations match the original strip.
 const lo=640-498*expose,hi=640+502*expose
 for(const y of [baseline+14,baseline-height-16])line(g,[lo,y],[hi,y],rail,1.6,[7,8])
 for(const [x,s]of [[lo,-1],[hi,1]]){
   const fray=Array.from({length:21},(_,i)=>[x+s*((i%2)*7-3),baseline+14-(height+30)*i/20])
   path(g,fray,rail,1.4)
   for(let i=0;i<7;i++)dot(g,[x-10*s,baseline-height-6+(height+10)*i/6],2.3,rail)
 }
 line(g,[lo,baseline],[hi,baseline],rail,1.8)
}
function stripNorm(x,delay){
 const {left,right}=compare({x,delay})
 return Math.hypot(...left.map((a,i)=>a-right[i]))
}
// Norm of the raw eight differences. No division by sigma. This smooth
// model prediction can rise slightly at first, before diffusion dominates.
const envelope=series(192,u=>stripNorm(.49,8*u))
function finish(g,t,lang){
 const u=unit((t-A)/(B-A)),v=unit((t-B)/(C-B))
 const w=unit((t-C)/(D-C)),z=unit((t-D)/(F-D))
 const hand=step(u,.012,.134)
 fade(g,1-hand,()=>stock(g,original.duration-.00001,lang))
 if(!hand)return
 const settle=step(u,.108,.423),flip=step(u,.451,.938)
 const y=mix(414,233,settle),height=mix(169,40,settle)
 const ruler=step(w,0,.236),slide=step(w,.148,.545)
 const lift=step(w,.555,.971)
 const tau=8*step(z,.025,.751)**1.65
 const p=.49+.01*settle-.01*slide, probe=xOf(p)
 const cursor=7.96*step(v,.004,.971)
 const k=Math.min(7,Math.floor(cursor)),s=unit(cursor-k)
 const instant=mix(times[k],times[Math.min(7,k+1)],step(s,.58,.995))
 const moment=Math.max(.08,mix(mix(9,.26,settle),mix(instant,.26,step(w,.01,.21)),step(u,.872,1)))+tau
 const axis=(x,a)=>[xOf(x),y-height*a]
 const heat=(j,x)=>kernel(j?1-x:x,moment)
 const P=(j,x)=>axis(x,heat(j,x))
 const points=series(172,r=>P(0,r))
 const L=(a,b)=>lang==='zh'?a:lang==='en'?b:a+'  '+b
 const baseline=508,scale=184,mid=414,amp=5
 const lid=step(u,.16,.53)
 const out=compare({x:p,delay:tau}),raw=out.left.map((a,i)=>a-out.right[i])
 const lineX=i=>mix(tapeX(i),144+i*75,lift)
 g.lineCap='round';g.lineJoin='round'
 fade(g,hand,()=>{
   rod(g,y)
   // Fixed boundary conditions allow the actual field to reflect about
   // x=1/2. The folding ink is a projected drawing, not a third solution.
   const opacity=win(u,.342,.484,.852,.974)
   for(const j of [0,1]){
     const c=colors[j]
     const row=j?points.map(([x,Y])=>[1280-x,Y]):points
     const alpha=j?1-.84*opacity:1
     fade(g,alpha,()=>{
       const strength=j ? .08*settle : .178-.077*settle
       fade(g,strength,()=>path(g,[[row[0][0],y],...row,[row.at(-1)[0],y]],c,0))
       path(g,row,c,3.8,j?[7,7]:[])
       const jx=xOf(sites[j])
       const m=[jx,y]
       for(let i=3;i>=1;i--)fade(g,.13,()=>dot(g,m,11+i*6,c))
       mark(g,m,j,12)
       text(g,fixed(sites[j],2),jx,mix(491,y+40,settle),mix(38,36,settle),c)
       const end=P(j,p)
       line(g,[probe,y],end,c,2.6)
       mark(g,end,j,j?7:6)
     })
   }
   fade(g,opacity,()=>{
     const folded=points.map(([x,h])=>[mix(x,1280-x,flip),h])
     path(g,folded,colors[1],3.4,[6,5])
     for(let i=7;i<172;i+=8)line(g,[folded[i][0],y],folded[i],colors[1]+'41',1.3)
     const src=[mix(xOf(.23),xOf(.77),flip),y]
     mark(g,src,1,12)
     const j=Math.round(.23*172)
     line(g,src,folded[j],colors[1],2.2,[5,6])
     glow(g,folded[j],colors[1],6.4)
   })
   fade(g,1-step(u,.135,.403),()=>{
     text(g,'?',640,83,65,wine)
     for(const j of [0,1]){
       const X=xOf(sites[j])
       path(g,series(42,k=>[mix(X,640,k),y-84*sin(PI*k)]),colors[j],2.3,[7,8])
     }
   })
   const sensor=[probe,y]
   fade(g,step(u,.28,.50),()=>{
     line(g,[640,86],[640,y+18],teal+'AA',2,[6,6])
     text(g,'x = '+fixed(p,3),640,48,35,teal)
   })
   line(g,[probe,y-37],sensor,teal,7)
   line(g,[probe,y-29],[probe,y-16],paper,2)
   glow(g,sensor,teal,8)
   // The upper ruler unfolds just four percent of the rod. Its physical
   // end marks stay linked to 0.48 and 0.52 during the whole magnification.
   fade(g,ruler,()=>{
     const wide=x=>640+8100*(x-.5)
     for(const x of [.48,.52]){
       line(g,[xOf(x),y],[wide(x),94],rail,1.6,[6,6])
       text(g,fixed(x,2),wide(x),65,24,pale)
     }
     line(g,[478,94],[802,94],ink,2)
     for(let i=0;i<9;i++){
       const x=478+i*40.5
       line(g,[x,94-(i%2?4:8)],[x,94+(i%2?4:8)],i===4?ink:rail,2)
     }
     line(g,[probe,y-7],[wide(p),94],teal,2.1)
     glow(g,[wide(p),94],teal,7)
   })
   // One sample time drives both fields. Each pair lands on ONE original
   // dot. Keep the original numbering and the ordered sampling times.
   fade(g,win(v,.001,.10,.723,.815),()=>{
     text(g,'t = '+fixed(moment,2),640,272,31,pale)
   })
   fade(g,lid*(1-lift),()=>tape(g,baseline,scale,lid))
   fade(g,step(v,.015,.081)*(1-step(w,.36,.535)),()=>{
     for(const i of positions){
       const u=step(cursor-i,.015,.616)
       if(u===0||u===1)continue
       for(const j of [0,1]){
          const sign=j?1:-1
          const a=axis(.5,reference[i]),b=[tapeX(i),baseline-scale*reference[i]]
          const pathToPaper=h=>{
            const bend=[a[0]+sign*128,300]
            if(h<=.5)return [a[0]+sign*128*sin(PI*h),mix(a[1],bend[1],4*h*h)]
            const u=2*h-1
            return [mix(bend[0],b[0],u*u),mix(bend[1],b[1],u)]
          }
          fade(g,.54,()=>path(g,series(22,h=>pathToPaper(h*u)),colors[j],2,[3,6]))
          tail(g,pathToPaper,u,j)
       }
     }
   })
   // Subtract each pair's own mean as it moves to the new common zero
   // line, then magnify the *difference*, not the temperatures, by five.
   fade(g,step(lift,.3,.88),()=>{
      line(g,[98,mid],[707,mid],rail,1.8)
      text(g,'Δuᵢ  ×  5',394,318,32,ink)
   })
   const firstPair=compare({x:.49,delay:0})
   const gain=scale*amp*.5
   for(const i of positions){
      const x=lineX(i),openAt=Math.abs(tapeX(i)-640)/498,shown=step(lid,openAt,openAt+.10)
      const arrives=step(cursor-i,.40,.63),a=out.left[i],b=out.right[i]
      const aa=baseline-scale*a,bb=baseline-scale*b
      const top=mix(aa,mid-gain*raw[i],lift),bot=mix(bb,mid+gain*raw[i],lift)
      const sep=step(slide,0,.42)
      const h0=baseline-scale*reference[i]
      fade(g,shown,()=>{
        fade(g,(1-lift)*(1-sep),()=>{
          line(g,[x,baseline],[x,h0],teal,2.7)
          dot(g,[x,h0],8,paper);dot(g,[x,h0],6.5,teal)
          if(arrives>0)fade(g,arrives,()=>{
            dot(g,[x,h0],10,colors[0])
            dot(g,[x,h0],7,paper)
            mark(g,[x,h0],1,6)
          })
        })
        fade(g,(1-lift)*sep,()=>line(g,[x,baseline],[x,bot],rail,2))
        fade(g,sep,()=>{
          // Each dashed outline remembers the same pair before the delay.
          const h=gain*(firstPair.left[i]-firstPair.right[i])
          fade(g,step(z,.012,.355),()=>{
            line(g,[x,mid-h],[x,mid+h],pale+'A4',2,[4,5])
            for(const y0 of [mid-h,mid+h])line(g,[x-7,y0],[x+7,y0],pale+'AC',2.6)
          })
          line(g,[x,top],[x,bot],gold,5)
          mark(g,[x,top],0,7);mark(g,[x,bot],1,7)
        })
        fade(g,(1-step(slide,0,.15))*arrives,()=>{
          text(g,fixed(reference[i]),x,561,26,teal)
        })
        fade(g,step(lift,.75,.983),()=>{
          text(g,fixed(raw[i]),x,507,23,pale)
        })
      })
   }
   fade(g,step(v,.816,.937)*(1-step(w,.095,.23)),()=>{
     text(g,'u(½,t ; 0.23) = u(½,t ; 0.77)',640,267,31,wine)
   })
   // Highlight the fourth actual measurement at model time 0.26.
   // The source labels track the same two entries before the strips shift.
   fade(g,win(w,.347,.53,.57,.671),()=>{
     const i=3,x=lineX(i)
     const a=out.left[i],b=out.right[i]
     for(const [j,val]of [a,b].entries()){
       const A=[x,baseline-scale*val],r=j?1:-1
       const P=[x+38*r,A[1]+38*r]
       line(g,A,P,colors[j],2)
       text(g,fixed(val),x+82*r,P[1],25,colors[j])
     }
   })
   // Derive the length of the eight-component difference vector for each
   // common delay. The graph is a deterministic model sweep, not a fit.
   fade(g,step(lift,.52,.93),()=>{
      const start=797,end=1124,base=508
      const point=(lag,norm)=>[mix(start,end,lag/8),base-528*norm]
      const rawNorm=Math.hypot(...raw)
      line(g,[start,349],[start,base],pale,2)
      line(g,[start,base],[end,base],pale,2)
      for(const j of [0,4,8]){
         const x=point(j,0)[0]
         line(g,[x,base-4],[x,base+4],pale,2)
         text(g,String(j),x,535,24,pale)
      }
      text(g,'τ',1162,base,30,ink)
      text(g,'‖Δu‖ ≈ '+fixed(rawNorm,4),956,318,34,wine)
      const index=Math.floor(24*tau)
      const trace=envelope.slice(0,index+1).map((v,i)=>point(i/24,v))
      const at=point(tau,rawNorm)
      trace.push(at)
      path(g,trace,wine,4.4)
      line(g,[at[0],base],at,gold,2.3,[5,5])
      glow(g,at,wine,7)
      fade(g,step(z,.225,.53),()=>{
         const init=point(0,envelope[0])
         dot(g,init,6.5,wine);dot(g,init,3,paper)
         text(g,fixed(envelope[0],4),init[0]+58,init[1]-12,24,pale)
      })
      text(g,'τ = '+fixed(tau,2),640,269,30,teal)
   })
   // Link each plot to the same delay without turning the display into a
   // playback clock. A quiet final hold precedes the separate bibliography.
   fade(g,step(z,.5,.825),()=>{
     const pulse=step(z,.605,.917)
     const x=mix(118,668,pulse)
     for(const i of positions){
        const h=unit(1-Math.abs(lineX(i)-x)/77)*4*pulse*(1-pulse)
        fade(g,h*.15,()=>dot(g,[lineX(i),mid],14,teal))
     }
     text(g,L('虛線','Dashed')+'   τ = 0',393,563,24,pale,'center','sans',409)
     // Every delay has zero discrepancy at the midpoint. Its trace
     // coincides with the horizontal axis of the raw-norm graph.
     const u=step(z,.60,.966)
     line(g,[797,508],[797+327*u,508],teal,2.7)
     fade(g,u,()=>text(g,'x = ½   ⇒   ‖Δu‖ = 0',955,568,26,teal))
   })
   const back=win(t,F+.11,F+.88,F+1.22,F+1.90)
   fade(g,back,()=>{
      const pos=[797,508-528*envelope[0]]
      glow(g,pos,gold,6)
   })
   const after=win(t,F+1.09,F+1.87,F+2.61,F+3.47)
   fade(g,after,()=>{
      glow(g,[1124,508-528*envelope.at(-1)],wine,8)
      glow(g,[xOf(.49),y],teal,9)
   })
 })
}
export function draw(g,s){
 if(s.params)return stock(g,0,s.lang,s.params)
 if(s.t<intro)return question(g,s.t/intro,s.lang)
 if(s.t<cut)return stock(g,s.t-intro,s.lang)
 finish(g,s.t-cut,s.lang)
}
