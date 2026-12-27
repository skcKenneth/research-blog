// One pen stroke becomes a measurement. All coordinates are in a 1280 x 720 film.
export const paper='#FBF6E9',wine='#7A1E3A',red='#A12B4B',ink='#231F23',pale='#625055',gold='#875607',teal='#086C70'
export const mix=(x,y,a)=>x+(y-x)*a, unit=x=>Math.min(1,Math.max(0,x))
export function step(x,a=0,b=1){const t=unit((x-a)/(b-a));return t*t*t*(10+t*(6*t-15))}
const {cos,sin,PI}=Math
const tau=2*PI
const at=(c,t)=>[c[0]+t[0],c[1]+t[1]]
const to=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
export function fade(g,a,fn){if(a<=0)return;g.save();g.globalAlpha*=unit(a);fn();g.restore()}
export function line(g,a,b,col,w=2,dash=[]){
 g.save();g.setLineDash(dash);g.lineWidth=w;g.strokeStyle=col;g.lineCap='round'
 g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.restore()
}
export function dot(g,p,r,c){g.beginPath();g.arc(...p,r,0,tau);g.fillStyle=c;g.fill()}
export function glow(g,p,c,r=8){
 for(const k of [3.2,2.1,1.6])fade(g,.08,()=>dot(g,p,k*r,c))
 dot(g,p,r+2,paper);dot(g,p,r,c)
}
export function text(g,word,x,y,size,color=ink,anchor='center',style='math',max=1160){
 const font=style==='math'?'Cambria Math,Georgia,Times New Roman,serif':style==='serif'?'Georgia,Times New Roman,serif':'"Microsoft JhengHei","PingFang TC","Segoe UI",Arial,sans-serif'
 g.font=(style==='bold'?600:400)+' '+size+'px '+font;g.fillStyle=color;g.textAlign=anchor;g.textBaseline='middle'
 g.fillText(word,x,y,max)
}
function run(g,f,start,end,col,w=3,n=140){
 if(start>=end)return
 g.lineWidth=w;g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';g.beginPath()
 for(let j=0;j<=n;j++)g[j?'lineTo':'moveTo'](...f(mix(start,end,j/n)))
 g.stroke()
}
function trace(g,p,u,col,r=6){
 for(let i=20;i>=1;i--)fade(g,.82*(1-i/21),()=>line(g,p(Math.max(0,u-i*.005)),p(Math.max(0,u-(i-1)*.005)),col,r*(1-i/23)))
 glow(g,p(u),col,r)
}
function ring(f,r=112){const a=PI*(.23+1.54*f);return [r*cos(a),r*sin(a)]}
const limb=[[30,-63],[-37,3],[29,65]]
const arm=f=>f<.5?to(limb[0],limb[1],2*f):to(limb[1],limb[2],2*f-1)
export function signature(g,x,y,scale,progress=1,accent=teal){
 g.save();g.translate(x,y);g.scale(scale,scale)
 const r=step(progress,0,.6),a=step(progress,.41,.77),b=step(progress,.59,.97)
 const water=f=>ring(f,132+5.8*sin(f*5*tau))
 run(g,water,0,r,accent,2.7)
 run(g,f=>ring(f,141),0,.72*r,accent+'5f',1.35)
 for(let j=0;j<=10;j++)if(r>j/10+.001)dot(g,water(j/10),j%5===0?4.8:2.9,accent)
 for(let j=0;j<146*r;j++){
   const k=j/146,z=Math.min((j+1)/146,r),w=4+12*Math.pow(Math.cos(PI*(k-.5)),4)
   line(g,ring(k),ring(z),wine,w)
 }
 const stem=f=>[-37,mix(-63,65,f)]
 if(a>0){run(g,stem,0,a,wine,13,2);for(const h of [-63,65])line(g,[-55,h],[-55+36*a,h],wine,4)}
 if(b>0){run(g,arm,0,Math.min(b,.5),wine,7,2);run(g,arm,.5,b,wine,13,2)}
 if(r<1)trace(g,ring,r,gold,8)
 if(a>0&&a<1)trace(g,stem,a,gold,7)
 if(b>0)trace(g,arm,b,gold,7)
 if(r>=1)dot(g,ring(1),6,gold)
 g.restore()
}
// The episode supplies a real landing position and renders its actual initial pose.
export function opening(g,f,land,first,accent=teal){
 const release=step(f,.62,.965),lift=step(f,.62,.92)
 const x=mix(640,land[0],release),y=mix(293,land[1],release)
 const radius=1-.935*lift
 fade(g,step(f,.805,.98),first)
 fade(g,1-step(f,.77,.955),()=>{
   signature(g,x,y,radius,unit(f/.522),accent)
   const word='KENNETH CHENG'
   for(let i=0;i<word.length;i++){
     if(word[i]===' ')continue
     const a=step(f,.28+i*.012,.41+i*.012)*(1-step(f,.632,.793))
     fade(g,a,()=>text(g,word[i],640+(i-6)*29,501+(1-a)*13,31,wine,'center','serif'))
   }
 })
 fade(g,step(f,.599,.68)*(1-step(f,.91,1)),()=>{
   const point=t=>{const u=step(t,.62,.965);return [mix(669,land[0],u),mix(358,land[1],u)-125*sin(u*PI)]}
   trace(g,point,f,gold,8)
 })
}
