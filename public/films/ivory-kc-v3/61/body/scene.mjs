// Two gold stars. All spherical arcs and panel coordinates come from J2000 unit directions.
import {stars,sky,groups,defaults,clamp,rad,dot,scale,add,unit,dir,angle,vec,bg,centers,interp,polarVec,extension,separation,dist,solve} from './data.mjs'
export const nativePalette=true
const {sin,cos,PI,min,max,abs,floor}=Math,tau=2*PI
const wine='#7A1E3A',blue='#155C8A',teal='#086C70',gold='#875607',ink='#231F23',quiet='#625055',paper='#FBF6E9',grid='#BBAFA1',plum='#514287'
const mix=(a,b,u)=>a+(b-a)*u,pair=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
const plus=([x,y],dx,dy)=>[x+dx,y+dy],polar=(p,r,a)=>plus(p,r*cos(a),r*sin(a))
const ease=(q,a,b)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
const span=(q,a,b,c,d)=>ease(q,a,b)*(1-ease(q,c,d))
const fmt=(x,n=2)=>x.toFixed(n).replace('-','−')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))


const chart=(r,a=0)=>[110+1060*((r[1]+a+360)%360)/360,305-2.63*r[2]]
export const landing=chart(stars[3])
function pen(c,lang){
 c.lineCap='round';c.lineJoin='round'
 function fade(v,f){
   if(v<=.00001)return
   const a=c.globalAlpha;c.globalAlpha*=clamp(v);f();c.globalAlpha=a
 }
 function txt(s,x,y,n=29,col=ink,w=485){
   c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
   c.font='600 '+n+'px "Microsoft JhengHei","Cambria Math","Segoe UI Symbol",Arial,sans-serif'
   c.fillText(String(s),x,y,w)
 }
 function name(z,e,x,y,n=26,col=ink,w=360){
   if(lang!=='en')txt(z,x,y-(lang==='both'?.64*n:0),n,col,w)
   if(lang!=='zh')txt(e,x,y+(lang==='both'?.64*n:0),n,col,w)
 }
 function line(a,b,color,width=2,dash=[]){
   c.lineWidth=width;c.strokeStyle=color
   if(dash.length)c.setLineDash(dash)
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
   if(dash.length)c.setLineDash([])
 }
 function arc(p,r,color,width=2,f=1,b=-PI/2){
   if(r<=0||f<=0)return
   c.beginPath()
   if(f>=1)c.arc(...p,r,0,tau)
   else c.arc(...p,r,b,b+tau*f)
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function dot(p,r,color){if(r>0){c.beginPath();c.arc(...p,r,0,tau);c.fillStyle=color;c.fill()}}
 function glow(p,col,r=7){
    dot(p,2.9*r,col+'15');dot(p,1.85*r,col+'2F');dot(p,r+2,paper);dot(p,r,col)
 }
 function tip(a,b,color,w=3,n=11,dash=[]){
   line(a,b,color,w,dash)
   const d=Math.atan2(a[1]-b[1],a[0]-b[0])
   if(Math.hypot(a[1]-b[1],a[0]-b[0])<n)return
   for(const u of [-.56,.56])line(b,polar(b,n,d+u),color,w)
 }
 function bracket(p,q,col,w=2.6,h=9){
   const a=abs(p[0]-q[0])>abs(p[1]-q[1])
   line(p,q,col,w)
   for(const u of [p,q])line(plus(u,a?0:-h,a?-h:0),plus(u,a?0:h,a?h:0),col,w)
 }
 function spark(a,b,u,col=gold,r=6,arch=0){
   if(u<=0||u>=1)return
   const f=t=>plus(pair(a,b,t),0,arch*sin(t*PI))
   fade(min(1,10*u,10*(1-u)),()=>{
     for(let k=8;k>0;k--)line(f(max(0,u-k*.018)),f(max(0,u-(k-1)*.018)),col+'77',r*(1-k/9))
     glow(f(u),col,r)
   })
 }
 function pulse(p,u,col=gold,r=18){
   if(u>0&&u<1)fade(sin(PI*u),()=>arc(p,r+u*44,col,3.2*(1-u)+1))
 }
 function cross(p,r,col=quiet){for(const h of [1,-1])line(plus(p,-r,h*r),plus(p,r,-r*h),col,3.5)}
 return {fade,txt,name,line,arc,dot,glow,tip,bracket,spark,pulse,cross}
}

function tools(g,lang){
 const p=pen(g,lang)
 function path(a,col,w=3,fill=false,dash=[]){
   if(a.length<2)return
   g.beginPath();g.moveTo(...a[0]);for(let j=1;j<a.length;j++)g.lineTo(...a[j])
   if(fill){g.closePath();g.fillStyle=col;g.fill()}
   else {g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])}
 }
 function trace(f,t,col,w=3,dash=[],n=76){if(t>0)path(seq(n+1,i=>f(t*i/n)),col,w,false,dash)}
 function guide(a,b){p.line(a,b,grid,1.7,[5,7])}
 function roller(q,a,b,at,col=gold,r=7){
   const t=ease(q,a,b)
   p.fade(span(q,a,a+.18,b-.18,b),()=>{
     trace(x=>at(max(0,t-.13*(1-x))),1,col+'6F',4,[],10);p.glow(at(t),col,r)
   })
 }
 return {...p,path,trace,guide,roller,lang}
}

function track(t,k){
 for(let j=1;j<k.length;j++)if(t<k[j][0])return mix(k[j-1][1],k[j][1],ease(t,k[j-1][0],k[j][0]))
 return k.at(-1)[1]
}


const mid=921,letters='ABCDEFGHIJ',colours=[wine,teal,plum,blue,'#9D4A14','#814C75']
const pairID=i=>i===1||i===3
const deg=(d,n=2)=>fmt(d,n)+'°'
const range=(t,a,b)=>clamp((t-a)/(b-a))
function view(ra,dec,z=230,x=323,y=297){
 const east=dir(ra+90,0),north=dir(ra,dec+90),center=dir(ra,dec)
 return {at:a=>[x+z*dot(a,east),y-z*dot(a,north)],front:a=>dot(a,center)>=0,x,y,z}
}
const local=view(6,28,560,329,305)
const starPos=vec.map(local.at)
const flux=i=>10**(-.4*(stars[i][3]-2))
const base=solve(),branch=base.clusters[0],three=solve({k:3}),four=solve({k:4})
const b2=dist[1][3]
function band(p,t,a,b,f){p.fade(span(t,a,a+.23,b-.2,b),f)}
function star(p,xy,r,c=gold){
 const at=t=>polar(xy,t%2===0?r*1.55:r*.46,t*PI/4)
 p.dot(xy,r*1.82,c+'19')
 p.dot(xy,r*1.18,paper)
 p.path(seq(8,at),c,0,true);p.dot(xy,.31*r,paper)
}
function mesh(p,v,showSky=true){
 const c=[v.x,v.y]
 p.dot(c,v.z,'#F3F0E8')
 p.arc(c,v.z,quiet+'A0',2.1)
 function line(f,N,w){
   let a=[]
   for(let j=0;j<=N;j++){
     const r=f(j/N)
     if(v.front(r))a.push(v.at(r))
     else if(a.length){p.path(a,quiet+'45',w);a=[]}
   }
   p.path(a,quiet+'45',w)
 }
 for(let d=-75;d<=75;d+=15)line(u=>dir(360*u,d),80,d===0?2.4:1.1)
 for(let a=0;a<360;a+=30)line(u=>dir(a,u*180-90),42,a===0?2.5:1.1)
 if(showSky)for(const [i,q] of bg.entries())if(v.front(q))p.dot(v.at(q),1.25+clamp((3-sky[i][3])*.9,0,2.1),blue+'AE')
}
function arc(p,v,a,b,t,c,w=3,drawPoint=false){
 if(t<=0)return
 const f=u=>v.at(interp(a,b,u))
 p.trace(f,t,c,w,[],23)
 if(drawPoint)p.fade(ease(t,0,.11)*(1-ease(t,.95,1)),()=>p.glow(f(t),c,4))
}
function patchMesh(p,v=local){
 for(let i=-20;i<=30;i+=10)p.trace(t=>v.at(dir(i,6+45*t)),1,grid+'80',1.1,[],26)
 for(let i=10;i<=50;i+=10)p.trace(t=>v.at(dir(-22+t*57,i)),1,grid+'80',1.1,[],36)
}
const offsets=[[-20,-15],[17,18],[-15,21],[0,-25],[17,18],[0,-25],[-18,18],[0,-25],[24,2],[23,6]]
function starsIn(p,m,show=1,t=1,sizes=1){
 for(const i of m.ids){
   const r=starPos[i],k=m.clusters.findIndex(a=>a.ids.includes(i)),col=colours[k]
   p.fade(t,()=>p.arc(r,16,col,2.3))
   star(p,r,mix(7,10*Math.sqrt(flux(i)),sizes),pairID(i)?gold:t>.5?col:ink)
   p.fade(show,()=>p.txt(letters[i],...plus(r,...offsets[i]),20,ink,34))
 }
}
function threads(p,m,t=1,w=2.8){
 for(const [i,g] of m.clusters.entries())for(const [,a,b] of g.tree)arc(p,local,vec[a],vec[b],t,colours[i],w)
}
function chartSky(p,q){
 const {line,txt,fade,name,glow}=p
 const s=177*ease(q,2.36,3.76)
 const A=chart(stars[1],s),B=chart(stars[3],s)
 for(let k=0;k<12;k++){
   const x=chart([0,k*30,0],s)[0]
   line([x,95],[x,517],k===0?wine+'AA':grid+'86',k===0?2.3:1.3,[5,6])
 }
 for(let k=0;k<11;k++){
   const y=305+(k-5)*39.45
   line([110,y],[1170,y],k===5?quiet:grid+'73',1.2)
 }
 for(const [j,r] of sky.entries())if(![15,8775].includes(r[0]))p.dot(chart(r,s),max(1.9,4-.69*r[3]),teal+'BA')
 for(const [i,r] of [A,B].entries()){
   fade(1-ease(q,3.59,3.72),()=>star(p,r,11))
   p.pulse(r,range(q,.2*i,.78+.2*i),gold)
 }
 const u=ease(q,.77,1.81)*(1-ease(q,2.14,2.36))
 fade(u,()=>{
   line(B,pair(B,A,u),wine,2.6,[6,7])
   txt('Δα = '+deg(stars[1][1]-stars[3][1]),640,186,29,wine)
 })
 fade(1-ease(q,2.12,2.36),()=>{
   txt('HR 15',166,64,25,gold);txt('HR 8775',1110,64,25,gold)
   txt('0°',110,554,23,quiet);txt('360°',1170,554,23,quiet)
 })
 fade(ease(q,2.44,3.09),()=>name('移動星圖切口','Moving the map seam',640,553,24,wine,503))
}
function first(p,q){
 const {txt,name,line,fade,glow}=p
 fade(1-ease(q,3.63,4.35),()=>chartSky(p,q))
 const yaw=6-14*(1-ease(q,4.4,9.62)),v=view(yaw,28)
 fade(ease(q,3.73,4.35),()=>{
   mesh(p,v)
   const a=v.at(vec[1]),b=v.at(vec[3])
   const t=ease(q,4.1,4.93)
   for(const h of [a,b])p.line([323,297],pair([323,297],h,t),gold+'A0',2)
   const j=ease(q,5.07,5.9),h=ease(q,5.9,7.36)
   const ra=stars[1][1],decl=stars[1][2]
   fade(span(q,4.98,5.23,7.65,8),()=>{
     p.trace(u=>v.at(dir(-60+(ra-300)*u,0)),j,teal,3.5)
     p.trace(u=>v.at(dir(ra,decl*u)),h,wine,3.5)
     glow(v.at(dir(-60+(ra-300)*j,decl*h)),plum,5)
   })
   fade(ease(q,8,8.24),()=>arc(p,v,vec[1],vec[3],ease(q,8.05,10.6),wine,3,true))
   fade(ease(q,4.31,4.42)*(1-ease(q,11,11.09)),()=>{star(p,a,8);star(p,b,8)})
 })
 for(const id of [1,3]){
   const f=ease(q,3.66,4.36)
   fade(span(q,3.62,3.68,4.32,4.4),()=>star(p,pair(chart(stars[id],177),v.at(vec[id]),f),10))
 }
 band(p,q,4.1,5.12,()=>{
   name('天球上的方向','Directions on a sphere',mid,78,27,teal,528)
   const u=ease(q,4.1,4.9)
   for(let j=0;j<2;j++)p.tip([763,441],pair([763,441],polar([763,441],354,(-51+14.208769*j)*rad),u),j?wine:gold,4)
   p.arc([763,441],102,plum,3,u*b2/360,-51*rad)
 })
 band(p,q,5.12,8.06,()=>{
   const u=ease(q,5.92,7.24),ang=stars[1][2]*u
   const a=[728,377],b=polar(a,345,-ang*rad),c=[b[0],377]
   name('赤經與赤緯','Right ascension and declination',mid,78,22,quiet,542)
   p.tip(a,b,gold,4)
   p.line(a,c,teal,3);p.line(c,b,wine,3)
   p.arc(a,116,plum,3,ang/360,-ang*rad)
   txt('δ = '+deg(ang),887,155,26,plum)
   txt('cos δ',(a[0]+c[0])/2,413,24,teal)
   fade(u,()=>txt('sin δ',1133,312,23,wine,126))
   fade(ease(q,6.78,7.43),()=>txt('(cos δ cos α,  cos δ sin α,  sin δ)',mid,518,26,ink,542))
 })
 band(p,q,8.06,11.33,()=>{
   const center=[760,420],d=b2*ease(q,8.1,9.34)
   const a=polar(center,330,-.84),b=polar(center,330,-.84+d*rad)
   for(const z of [a,b])p.tip(center,z,teal,3.6)
   p.trace(t=>polar(center,189,-.84+rad*d*t),1,wine,4,[],26)
   txt('u · v = '+fmt(cos(d*rad),5),mid,103,30,plum)
   fade(span(q,8.85,9.28,9.96,10.17),()=>txt('−1 ≤ u · v ≤ 1',mid,523,28,ink))
   fade(ease(q,10.17,10.44),()=>txt('arccos(u · v) = '+deg(d),mid,522,30,wine,529))
   p.roller(q,9.31,11.19,t=>polar(center,189,-.84+t*d*rad),gold,5)
 })
}
function hierarchy(p,m,k,height,labels=true){
 const {line,txt,fade}=p
 const x=id=>1169-483*m.order.indexOf(id)/(m.ids.length-1),y=h=>449-6.35*h
 const paint=(n,h)=>{
   if(!n.a)return {x:x(n.ids[0]),y:y(0)}
   const a=paint(n.a,h),b=paint(n.b,h),z=y(n.h)
   const gid=m.clusters.findIndex(g=>n.ids.every(i=>g.ids.includes(i)))
   const c=gid<0?quiet:colours[gid],t=clamp((height-n.h+2.8)/2.8)
   fade(t,()=>{
     for(const v of [a,b])line([v.x,v.y],[v.x,mix(v.y,z,t)],c,3)
     line([a.x,z],[mix(a.x,b.x,t),z],c,2.6)
   })
   return {x:(a.x+b.x)/2,y:z}
 }
 paint(m.root,height)
 for(const id of m.order){
   const i=m.clusters.findIndex(c=>c.ids.includes(id))
   p.dot([x(id),449],5.5,colours[i]);txt(letters[id],x(id),478,20,pairID(id)?gold:ink)
 }
 if(k>0){
   const a=m.merges[m.ids.length-k-1].h,b=m.merges[m.ids.length-k].h
   const level=y((a+b)/2)
   line([656,level],[1202,level],wine,2.2,[7,5])
   if(labels)txt('K = '+k,mid,546,27,wine)
 }
}
function atPatch(p,q){
 const {fade}=p,t=ease(q,11.04,12)
 fade(t,()=>patchMesh(p))
 for(const i of base.ids){
   const f=ease(q,11.02,11.96)
   fade(pairID(i)?ease(q,11,11.09):ease(q,11.06+.032*i,11.64+.032*i),()=>star(p,pair(view(6,28).at(vec[i]),starPos[i],f),mix(7,10*Math.sqrt(flux(i)),f),pairID(i)?gold:ink))
 }
}
function atCut(q){
 const k4=(base.merges[5].h+base.merges[6].h)/2,k3=(base.merges[6].h+base.merges[7].h)/2
 return mix(k4,k3,ease(q,19.17,19.83))<base.merges[6].h?four:three
}
function second(p,q){
 const {txt,name,fade,line,glow}=p
 const m=atCut(q)
 band(p,q,12,15,()=>{
   name('十星示例','Ten-star sample',mid,84,25,quiet)
   for(const [j,s] of stars.entries()){
     const x=688+52*j,h=164*flux(j),t=ease(q,12.1+.06*j,12.63+.06*j)
     const y=361
     fade(t,()=>{
       line([x,y],[x,y-t*h],pairID(j)?gold:teal,9)
       txt(letters[j],x,397,21,quiet)
     })
   }
   const dm=Math.round(50*ease(q,13,13.88))/10
   fade(1-ease(q,12.96,13.28),()=>txt('m ≤ 3',mid,516,30,ink))
   fade(ease(q,13.28,13.59),()=>{
     txt('F₁ / F₂  =  10',811,512,28,plum,184)
     txt('0.4 × '+fmt(dm,1),953,494,21,plum,97)
     txt((dm===5?'=  ':'≈  ')+fmt(10**(.4*dm),1),1095,512,27,plum,166)
   })
   for(let i=0;i<10;i++)p.pulse(starPos[i],(q-13.95-.058*i)/.5,teal,7)
 })
 band(p,q,15,20,()=>{
   const h=track(q,[[15,0],[15.8,4],[16.4,7.42],[17.9,12.5],[18.77,47]])
   hierarchy(p,m,0,h)
   const cut=k=>(m.merges[9-k].h+m.merges[10-k].h)*.5
   const y=449-6.35*mix(cut(4),cut(3),ease(q,19.17,19.83))
   const join=449-6.35*m.merges[6].h
   fade(ease(q,18.96,19.12),()=>{
     line([656,y],[1202,y],wine,2.2,[7,5])
     txt(y>join?'K = 4':'K = 3',mid,546,26,wine)
   })
   name('完全連結','Complete linkage',mid,62,24,quiet,505)
   fade(1-ease(q,18.81,18.95),()=>txt('3.93°   →   5.01°   →   7.42°',mid,542,22,teal,507))
   for(const [j,e] of base.merges.slice(0,3).entries())arc(p,local,vec[e.l],vec[e.r],ease(q,15+.32*j,15.61+.32*j),teal,3,true)
   for(const [i,j] of [[5,7],[5,9]])arc(p,local,vec[i],vec[j],ease(q,16.61,17.58),j===7?wine:quiet,3.4,true)
   fade(ease(q,18,18.6),()=>threads(p,m,ease(q,18,18.95)))
   p.pulse(starPos[8],range(q,19.2,20),teal,5)
 })
 band(p,q,20,23,()=>{
   const d=three.detail.find(s=>s.i===3)
   const col=[teal,wine,plum]
   for(const [j,[ids,num]] of [[[4],d.a],...d.external.map(e=>[e.ids,e.d])].entries()){
     const t=ease(q,20+j*.67,20.65+j*.67),y=179+94*j
     for(const i of ids)arc(p,local,vec[3],vec[i],t,col[j],2.3,true)
     fade(t,()=>{
       line([713,y],[713+num*13*t,y],col[j],6)
       txt(['a','b',''][j],676,y,25,col[j])
       txt(deg(num),1125,y,24,col[j],138)
     })
   }
   name('D 的平均角距','Mean angles from D',mid,67,24,quiet)
   fade(ease(q,22,22.52),()=>txt('(b − a) / max(a, b) = '+fmt(d.s),mid,511,26,ink,527))
   p.pulse(starPos[3],q-22,gold,6)
 })
 band(p,q,23,24.25,()=>{
   name('通量加權輪廓值','Flux-weighted silhouette',mid,74,24,quiet,520)
   for(let i=0;i<5;i++){
     const a=solve({k:i+2}),x=731+94*i,y=421-a.score*430,t=ease(q,23+.09*i,23.46+.09*i),c=i?quiet:teal
     line([x,421],[x,mix(421,y,t)],c,9)
     txt(i+2,x,465,24,c)
     fade(t,()=>txt(fmt(a.score,3),x,y-29,21,c,88))
   }
   txt('K',mid,537,24,ink)
 })
}

const gridAt=i=>[98+56*(i%9),106+48*floor(i/9)]
function records(p,q){
 const {fade,name,line,txt,dot}=p
 fade(1-ease(q,24.93,25.22),()=>{
   patchMesh(p);threads(p,base);starsIn(p,base)
   hierarchy(p,base,2,48)
   for(const i of [1,3])p.pulse(starPos[i],q-24.11,gold,11)
 })
 const v=view(9+15*(q-25),24)
 fade(span(q,25.22,25.5,31.6,31.92),()=>{
   mesh(p,v)
   const f=ease(q,26.15,27.94)
   for(const [i,a] of centers.entries())if(v.front(a))fade(f,()=>dot(v.at(a),4,wine))
   name('亮星選段與存檔中心','Bright subset and saved centers',326,562,20,quiet,523)
 })
 band(p,q,25.18,27,()=>{
   const n=ease(q,25.24,26.38)
   name('完整星表篩選','Full catalog filter',mid,119,25,teal,488)
   txt('m ≤ 6.5',mid,214,31,ink)
   for(const [i,m] of [2,3,4,5,6,6.5].entries()){
     const x=701+i*87,a=[x,441],N=[50,174,518,1630,5080,8404][i]
     const t=ease(n,i*.105,i*.105+.47),h=N*150/8404
     fade(t,()=>{
       line(a,plus(a,0,-h*t),teal,7)
       txt(m,x,477,21,quiet)
     })
   }
   fade(ease(q,26.22,26.53),()=>txt('8,404',mid,546,33,wine))
   p.roller(q,26.34,26.91,u=>[1136-152*u,291+245*u],gold)
 })
 band(p,q,27,29,()=>{
   name('起始切點候選','Candidate cuts',mid,93,25,quiet,540)
   for(let i=0;i<16;i++){
     const x=717+136*(i%4),y=208+76*floor(i/4)
     const t=ease(q,27+.05*i,27.26+.05*i)
     fade(t,()=>txt(40+5*i,x,y,29,plum))
     p.pulse([x,y],(q-27.64-.05*i)/.57,wine,18)
   }
   fade(ease(q,28,28.52),()=>name('未存完整分數曲線','No saved score curve',mid,535,23,wine,486))
 })
 band(p,q,29,32,()=>{
   name('修補規則示意','Repair rules · schematic',mid,78,24,quiet,499)
   const a=[[735,294],[786,308],[953,282],[1010,226],[1085,312],[1116,362]]
   const v=ease(q,30,30.85),w=ease(q,31,31.8)
   for(const [i,r] of a.entries()){
     if(i&&i!==2)line(a[i-1],a[i],grid,2)
     if(i===2)line(a[1],pair(a[1],a[2],v),teal,3)
     const col=i<2&&v<.5?wine:i>2&&w>.5?plum:teal
     star(p,r,i===3?11:6,i===3?gold:col);p.pulse(r,(q-29.08-i*.07)/.65,col,6)
   }
   fade(1-ease(q,30.6,31),()=>txt('n ≥ 3       min m < 3',mid,480,27,wine))
   fade(ease(q,31,31.31),()=>{
     p.line([979,183],[979,183+223*w],wine,3,[8,6])
     txt('D > 50°',mid,480,30,wine)
   })
 })
 fade(ease(q,31.91,32.3),()=>{
   const asPoints=ease(q,32.8,33.71),bright=ease(q,33.92,34.76)
   const count=ease(q,32,32.85)
   for(const [i,r] of groups.entries()){
     const d=r[5],n=r[3],b=r[4]
     const a=gridAt(i),h=[101+1.59*n,479-7.1*d],xy=pair(a,h,asPoints)
     const c=b===0?wine:teal
     fade(ease(count,i/114,i/114+.32),()=>{
       dot(xy,7-2*asPoints,b||bright<.5?teal:wine)
       if(!b)fade(bright,()=>p.arc(xy,13,wine,2))
       if(!b)p.pulse(xy,(q-34.75-(i-73)*.2)/.89,c,14)
     })
   }
   fade(asPoints,()=>{
     line([101,479],[588,479],quiet,2);line([101,479],[101,112],quiet,2)
     line([101,124],[578,124],wine,2,[6,6])
     txt('50°',69,124,21,wine,57);txt('n',566,504,24,ink)
     txt('100',260,503,21,quiet);txt('200',419,503,21,quiet)
   })
   name('存檔群組','Saved groups',mid,91,24,quiet)
   txt('76',mid,205,46,teal)
   fade(asPoints,()=>{
     txt('28 ≤ n ≤ 287',mid,294,28,plum)
     txt('max D = 49.03°',mid,361,28,ink)
   })
   fade(bright,()=>{
     name('沒有星等小於 3 的星','No star brighter than magnitude 3',mid,463,22,wine,552)
     txt('74     75     76',mid,547,28,wine)
   })
 })
}
function shapes(p,q){
 const {fade,txt,name,line}=p
 const v=view(350,22,931,321,308)
 const Y=i=>v.at(vec[i])
 fade(1-ease(q,43.73,44.06),()=>{
   const appear=ease(q,36,36.95)
   for(const i of branch.ids)star(p,pair(starPos[i],Y(i),appear),9,pairID(i)?gold:blue)
   for(const [i,[d,a,b]] of branch.tree.entries()){
     const t=ease(q,36.85+.37*i,37.41+.37*i)
     fade(1-ease(q,40.86,41.31),()=>arc(p,v,vec[a],vec[b],t,teal,3.6,true))
   }
   fade(span(q,39.1,39.55,40.55,40.91),()=>arc(p,v,vec[2],vec[4],ease(q,39.1,39.84),wine,3,true))
   const [d,j,k]=branch.pairs.at(-1)
   arc(p,v,vec[j],vec[k],ease(q,41,41.88),wine,3,true)
   const h=v.at(branch.center)
   for(const i of branch.ids){
     const u=ease(q,42.02+i*.11,42.55+i*.11)
     reveal(p,Y(i),h,u,plum,1.6+1.8*flux(i))
   }
   fade(ease(q,42.42,42.91),()=>p.glow(h,gold,7))
   for(const i of branch.ids)p.spark(Y(i),h,range(q,42.92+i*.08,43.69+i*.028),gold,4)
   p.pulse(Y(0),q-40,teal,10)
   name('五顆星・示例','Five-star example',320,553,23,quiet,431)
 })
 band(p,q,36.06,39.12,()=>{
   name('最小生成樹','Minimum spanning tree',mid,82,24,quiet,478)
   for(const [i,[d,a,b]] of branch.tree.entries()){
     const h=184+73*i,t=ease(q,36.85+.37*i,37.41+.37*i)
     txt(letters[a]+letters[b],686,h,22,quiet,64)
     reveal(p,[731,h],[731+d*21,h],t,teal,5)
     fade(t,()=>txt(deg(d),1119,h,23,teal,136))
   }
   fade(ease(q,38.47,38.87),()=>txt('Σ = '+deg(branch.mst),mid,528,31,wine))
 })
 band(p,q,39.12,41,()=>{
   name('五點的形狀規則','Five-point shape rule',mid,96,24,quiet,474)
   for(let i=0;i<5;i++){
     const a=polar([mid,318],127,tau*i/5-PI/2)
     const b=polar([mid,318],127,tau*(i+1)/5-PI/2)
     star(p,a,8,plum);reveal(p,a,b,ease(q,39.75+i*.16,40.1+i*.16),plum,2.5)
   }
   fade(ease(q,40,40.42),()=>name('五邊形','Pentagon',mid,527,25,plum))
 })
 band(p,q,41,44,()=>{
   name('形狀比的兩個量','Ingredients of the ratio',mid,79,23,quiet,499)
   const t=ease(q,41.09,41.93),u=ease(q,42.06,43.19)
   reveal(p,[711,185],[711+16*branch.diameter,185],t,wine,6)
   fade(t,()=>txt('D = '+deg(branch.diameter),mid,236,26,wine))
   reveal(p,[711,343],[711+16*branch.compactness,343],u,plum,6)
   fade(u,()=>txt('c = '+deg(branch.compactness),mid,394,26,plum))
   fade(ease(q,43.1,43.58),()=>txt('D / c = '+fmt(branch.diameter/branch.compactness),mid,510,29,ink))
 })
 fade(ease(q,44.06,44.36),()=>{
   const w=ease(q,45.23,46.05)
   const pos0={Belt:0,Chain:0},pos1={arrow:0,serpent:0,'':0}
   for(const [i,row] of groups.entries()){
     const s=row[7],t=row[8],j=pos0[s]++,k=pos1[t]++
     const a=[97+j%11*44,(s==='Belt'?101:459)+floor(j/11)*43]
     const b=[97+k%11*44,(t==='arrow'?97:t==='serpent'?303:384)+floor(k/11)*43]
     const z=pair(a,b,w),col=w<.5?(s==='Belt'?wine:teal):(t==='arrow'?teal:t==='serpent'?plum:quiet)
     fade(ease(q,44+i*.006,44.37+i*.006),()=>star(p,z,7,col))
     if(t==='serpent')p.pulse(z,(q-46.16-.003*i)/.65,plum,5)
     if(!t)p.pulse(z,(q-46.98-.007*i)/.64,quiet,3)
   }
   fade(1-ease(q,45.08,45.39),()=>{
     name('形狀欄・76 群','Shapes · 76 rows',mid,103,25,quiet)
     name('帶狀  69','Belt  69',mid,248,29,wine)
     name('鏈狀  7','Chain  7',mid,437,29,teal)
   })
   fade(ease(q,45.39,45.83),()=>{
     name('樣板欄・76 群','Templates · 76 rows',mid,78,24,quiet)
     name('箭  38','Arrow  38',mid,194,26,teal)
     name('蛇  5','Serpent  5',mid,310,26,plum)
     name('未配對  33','Unmatched  33',mid,427,26,quiet)
     fade(ease(q,46.95,47.54),()=>name('仍須觀察者驗證','Observer validation needed',mid,540,21,quiet,493))
   })
 })
}
function reveal(p,a,b,t,col=teal,w=4){
 if(t<=0)return
 const r=pair(a,b,t)
 p.line(a,r,col,w)
 p.dot(r,w/1.6,col)
}

const [mer,dub,pol]=polarVec
function validate(p,q){
 const {txt,name,line,fade,glow}=p
 fade(1-ease(q,50.85,51.09),()=>{
   const v=view(149+32*ease(q,48,50.45),-54)
   mesh(p,v,false)
   for(const [i,a] of centers.entries())if(v.front(a))p.dot(v.at(a),i===53||i===60?7:4,i===53||i===60?gold:teal)
   const [d,i,j]=separation[0]
   arc(p,v,centers[i],centers[j],ease(q,50,50.73),wine,3.6,true)
   name('存檔中心','Saved centers',mid,78,25,quiet)
   const t=ease(q,48.15,49.94)
   for(let j=0;j<75;j++){
     const x=794+3.51*j,y=143
     const count=clamp(2850*t-j*(j+1)/2,0,j+1)
     if(count>0)line([x,y],[x,y+3.32*count],teal,2)
   }
   txt('76 × 75 / 2 = 2,850',mid,439,26,ink)
   fade(ease(q,50,50.33),()=>txt('54 — 61     '+deg(d)+' > 10°',mid,525,26,wine,510))
 })
 fade(span(q,51.09,51.31,57.43,57.85),()=>{
   const v=view(166,74,763,321,308)
   for(const [id,u] of [mer,dub,pol].entries()){
     const a=v.at(u)
     star(p,a,10,id===2?gold:teal)
     name(...[['天璇','Merak'],['天樞','Dubhe'],['北極星','Polaris']][id],184,a[1],21,id===2?gold:teal,192)
     p.pulse(a,range(q,51.17+.16*id,51.77+.16*id),teal,7)
   }
   for(const d of [60,70,80])p.trace(t=>v.at(dir(166-24+48*t,d)),1,grid,1.3)
   arc(p,v,mer,dub,ease(q,51.66,52.26),teal,3.7)
   const chord=5*ease(q,52.26,53.21),walk=5*ease(q,55.14,56.12)
   const a=extension(chord,false),b=extension(walk,true)
   const u=extension(5,false)
   fade(1-.68*ease(q,55,55.44),()=>{
     arc(p,v,dub,a,1,wine,3.5)
     glow(v.at(a),wine,6)
     arc(p,v,u,pol,ease(q,53.91,54.72),wine,2,true)
   })
   fade(ease(q,55,55.26),()=>{
     arc(p,v,dub,b,1,plum,2.5);glow(v.at(b),plum,5)
     for(let i=1;i<=walk;i++)p.dot(v.at(extension(i,true)),4,plum)
     arc(p,v,extension(5,true),pol,ease(q,56.12,56.75),plum,2,true)
   })
   const origin=[716,403],f=t=>polar(origin,323,(-12-t*angle(mer,dub))*rad)
   const x=f(0),y=f(1),raw=plus(y,chord*(y[0]-x[0]),chord*(y[1]-x[1]))
   const theta=Math.atan2(raw[1]-origin[1],raw[0]-origin[0]),unitTip=polar(origin,323,theta)
   p.trace(t=>polar(origin,323,-.998+.163*t*tau),1,grid,2.4)
   line(origin,x,quiet,2);line(origin,y,quiet,2);line(x,raw,wine,3)
   p.dot(x,6,teal);p.dot(y,6,teal);p.dot(raw,5,wine)
   fade(ease(q,53.06,53.48),()=>{p.guide(origin,raw);p.glow(pair(raw,unitTip,ease(q,53.07,53.84)),wine,5)})
   p.trace(t=>f(1+t*walk),1,plum,3)
   fade(ease(q,55.17,55.49),()=>p.dot(f(1+walk),6,plum))
   fade(1-ease(q,54.85,55.14),()=>name('弦延伸後歸一化','Extend the chord and normalize',mid,68,22,quiet,550))
   fade(ease(q,55.14,55.45),()=>name('沿大圓再走五段','Five further angular steps',mid,68,22,plum,520))
   fade(span(q,51.23,51.66,54.02,54.33),()=>txt('M → D    '+deg(angle(mer,dub)),mid,499,26,teal))
   fade(ease(q,54.33,54.51),()=>txt('ε = '+deg(angle(u,pol)),795,507,26,wine,225))
   fade(ease(q,56.2,56.58),()=>txt('ε = '+deg(angle(extension(5,true),pol)),1075,507,26,plum,219))
   p.pulse(v.at(pol),q-56.87,gold)
 })
 fade(ease(q,57.88,58.19),()=>{
   const t=ease(q,58,59.84)
   const v=view(120*(1-t)+6,28)
   mesh(p,v)
   name('官方天區','Official sky regions',mid,118,25,quiet)
   txt('88',mid,217,40,plum)
   fade(1-ease(q,59,59.37),()=>name('覆蓋整個天球','Cover the whole sky',mid,358,23,quiet))
   fade(ease(q,59.37,59.71),()=>txt('HR 8775     '+deg(b2)+'     HR 15',mid,386,27,gold,544))
   if(t>=.8){
     const h=clamp((t-.8)/.2)
     fade(h,()=>{
       arc(p,v,vec[1],vec[3],h,wine,3)
       for(const i of [1,3])star(p,v.at(vec[i]),8)
     })
   }
 })
}
function experiment(p,a){
 const m=solve(a),d=m.detail.find(z=>z.i===a.focus)
 patchMesh(p);threads(p,m,1,4.6)
 const u=m.clusters.find(g=>g.ids.includes(a.focus))
 for(const i of u.ids)if(i!==a.focus)arc(p,local,vec[a.focus],vec[i],1,gold,1.5)
 starsIn(p,m)
 p.arc(starPos[a.focus],21,gold,2.2)
 const {txt,name}=p
 hierarchy(p,m,a.k,50,false)
 name(a.single?'單一連結':'完全連結',a.single?'Single linkage':'Complete linkage',mid,66,22,quiet)
 txt('K = '+a.k+'     S = '+fmt(m.score,3),mid,548,27,ink,515)
 txt(letters[a.focus]+'    s = '+fmt(d.s,3),319,549,26,plum,466)
}
export const lab={
 chapter:1,
 title:['同一對星，何時分開？','When do the two stars split?'],
 intro:['彩色粗線是各群的最小生成樹。金色細線量度所選星點到同群其他星點的角距。右圖虛線切開分群樹。通量加權會改變平均輪廓分數，距離樹不變。','Thick colored lines form each group’s minimum spanning tree. Thin gold lines measure angles from the selected star to its group mates. The dashed line cuts the hierarchy. Flux weighting changes the mean silhouette and leaves the distance tree fixed.'],
 controls:[
 {key:'k',label:['群數','Groups'],min:2,max:6,step:1,value:2},
 {key:'cut',label:['星等篩選','Magnitude cut'],options:[[0,'≤ 2.85','≤ 2.85'],[1,'< 3','< 3'],[2,'≤ 3','≤ 3']],value:2},
 {key:'single',label:['連結方法','Linkage'],options:[[0,'完全','Complete'],[1,'單一','Single']],value:0},
 {key:'flux',label:['平均分權重','Average score weights'],options:[[1,'通量','Flux'],[0,'等權','Equal']],value:1},
 {key:'focus',label:['檢查星點','Inspect a star'],options:[1,3,5,8].map(i=>[i,letters[i]+' · HR '+stars[i][0],letters[i]+' · HR '+stars[i][0]]),value:3}
 ],
 readout(params){
   const a={...defaults,...params},m=solve(a)
   const same=m.clusters.some(g=>g.ids.includes(1)&&g.ids.includes(3))
   const v=m.detail.find(d=>d.i===a.focus),s=letters[a.focus]+'   a = '+deg(v.a)+', b = '+deg(v.b)+', s = '+fmt(v.s,3)
   const key=v.a!==0
   return [m.ids.length+' 顆星。B 和 D 相隔 14.21°，'+(same?'同群。':'分屬兩群。')+(key?s:letters[a.focus]+' 自成一群，輪廓值為 0。')+'  平均分 '+fmt(m.score,3)+'。',m.ids.length+' stars. B and D are 14.21° apart and '+(same?'grouped together. ':'in different groups. ')+(key?s:letters[a.focus]+' is a singleton with silhouette zero.')+'  Mean '+fmt(m.score,3)+'.']
 }
}
function body(p,q){
 if(q>59.95)q=59.95+.05*ease(q,59.95,59.998)
 p.fade(1-ease(q,11,11.64),()=>first(p,q))
 if(q>=11&&q<12)atPatch(p,q)
 if(q>=12&&q<24.12)p.fade(1-ease(q,23.87,24),()=>{
   patchMesh(p);second(p,q)
   starsIn(p,atCut(q),ease(q,12,12.4),ease(q,18,18.63))
 })
 p.fade(span(q,24,24.12,35.81,36),()=>records(p,q))
 p.fade(span(q,36,36.15,47.84,48),()=>shapes(p,q))
 p.fade(ease(q,48,48.15),()=>validate(p,q))
 // Preserve a visual reference during changes of projection and evidence.
 function carry(q0,from,to){
   const t=ease(q,q0-.38,q0+.39),u=span(q,q0-.44,q0-.11,q0+.14,q0+.47)
   p.fade(u,()=>{
     const z=pair(from,to,t)
     p.arc(z,23+11*sin(PI*t),gold+'77',2)
     star(p,z,10,gold)
   })
 }
 if(abs(q-25.19)<.5){
   const v=view(9+15*(q-25),24)
   for(const id of [1,3])carry(25.19,starPos[id],v.at(vec[id]))
 }
 if(abs(q-31.92)<.5){
   const v=view(9+15*(q-25),24)
   for(const id of [1,7,15])if(v.front(centers[id]))carry(31.92,v.at(centers[id]),gridAt(id))
   carry(31.92,[323,297],[322,298])
 }
 if(abs(q-44.06)<.5)carry(44.06,view(350,22,931,321,308).at(branch.center),[317,273])
 if(abs(q-51.09)<.5){
   const v=view(166,74,763,321,308)
   for(const r of [mer,dub])carry(51.09,[323,297],v.at(r))
 }
 if(abs(q-57.87)<.5)carry(57.87,view(166,74,763,321,308).at(pol),view(126,28).at(pol))
 // The two gold markers carry attention across changes of coordinates.
 for(const i of [1,3]){
   const r=starPos[i]
   p.roller(q,23.48+.07*i,24.52,t=>polar(r,19,t*tau),gold,4)
   p.roller(q,35.62,36.4,t=>pair(gridAt(i),r,t),gold,4)
 }
 for(let i=0;i<9;i++)p.roller(q,47.51+.023*i,48.41,t=>pair(gridAt(i+54),view(149,-54).at(centers[i+54]),t),teal,4)
}
export function draw(g,s){
 const p=tools(g,s.lang)
 if(s.params)return experiment(p,{...defaults,...s.params})
 body(p,s.chapter*12+s.cue+s.u)
}
export function answer(g,lang,r){
 const p=tools(g,lang)
 if(r<=0)return body(p,60)
 p.fade(1-ease(r,.03,.44),()=>body(p,60))
 const f=ease(r,.06,.68),v=view(6,28)
 for(const id of [1,3])p.fade(span(r,.01,.1,.58,.75),()=>star(p,pair(v.at(vec[id]),starPos[id],f),9))
 const next=r>=2.16?three:base
 p.fade(ease(r,.48,.77),()=>{
   patchMesh(p)
   const state=1-span(r,1.96,2.14,2.16,2.35)
   p.fade(state,()=>{threads(p,next,ease(r,.74,1.37));hierarchy(p,next,next.k,50)})
   starsIn(p,next,1,state)
   p.fade(1-ease(r,1.06,1.4),()=>arc(p,local,vec[1],vec[3],1,wine,3))
   p.txt('B — D     '+deg(b2),329,536,26,gold,470)
   p.fade(1-ease(r,1.99,2.13),()=>p.name('同群','Together',mid,71,23,teal))
   p.fade(ease(r,2.22,2.44),()=>p.name('分群','Separate groups',mid,71,23,wine))
   for(const i of [1,3])p.pulse(starPos[i],range(r,2.38+.16*i,3.41+.13*i),gold,16)
 })
}
