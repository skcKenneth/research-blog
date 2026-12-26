// Synthetic, dimensionless teaching traces at the input of the notch stage.
// The browser receives no study channels, human recordings or timing logs.
export const fs=2000,size=8000,nfft=8192,hop=500,nominal=50
export const modes=[['原始混合','Mixture'],['固定陷波','Notch'],['陷波與固定諧波','Notch + fixed'],['陷波與追蹤諧波','Notch + tracked']]
export const courses=[['穩定','Steady'],['漂移','Drifting']]
export const rates=[.005,.02,.08],wanted=[128,100]
export const defaults={course:1,mode:3,rate:1,tone:0}
export const results={
 median:[-11.19,8.80,11.48], active:[-15.68,-2.33,3.53],
 all:[-20.89,-8.90,-1.62],rest:[492.7,88.6,74.6],
 track:[49.859,50.516,.118,37],
 fast:[12.96,24.94],total:[13.64,26.56],updates:[161.15,375.45,57],
 aligned:[-48,.9943,.0693]
}
const {cos,sin,PI,exp,log,log10,max,min,sqrt,abs}=Math
export const tau=2*PI
export const clamp=(x,l=0,r=1)=>min(r,max(l,x))
const vector=f=>Float64Array.from({length:size},(_,i)=>f(i/fs,i))
const bins=new Map()
const first=Math.ceil(48*nfft/fs),last=Math.floor(52*nfft/fs)
const hann=Float64Array.from({length:fs},(_,i)=>(1-cos(tau*i/(fs-1)))/2)
export function projection(a,frequency,lo=6000,hi=size){
 let x=0,y=0
 const w=tau*frequency/fs
 for(let k=lo;k<hi;k++){
   x+=a[k]*cos(w*k);y+=a[k]*sin(w*k)
 }
 return {x:2*x/(hi-lo),y:2*y/(hi-lo),mag:2*Math.hypot(x,y)/(hi-lo)}
}
export function gate(old,raw,confidence){
 if(!Number.isFinite(raw)||confidence<2.5)return old
 return old+clamp(.5*(clamp(raw,48,52)-old),-.25,.25)
}
// Only the 16 in-band Fourier bins and their immediate neighbors are
// required. Direct projection here has the same normalization as the FFT.
export function estimate(input,end,old=nominal){
 const start=end+1-fs
 if(start<0||end>=input.length)throw RangeError('A complete window is required')
 let mean=0
 for(let i=start;i<=end;i++)mean+=input[i]/fs
 const samples=Float64Array.from(hann,(h,j)=>(input[j+start]-mean)*h)
 const power=[]
 for(let k=first-1;k<=last+1;k++){
   if(!bins.has(k)){
     const f=tau*k/nfft
     bins.set(k,[Float64Array.from(hann,(_,i)=>cos(f*i)),Float64Array.from(hann,(_,i)=>sin(f*i))])
   }
   const [C,S]=bins.get(k)
   let x=0,y=0
   for(let i=0;i<fs;i++){x+=C[i]*samples[i];y+=S[i]*samples[i]}
   power.push(x*x+y*y)
 }
 const band=power.slice(1,-1).sort((x,y)=>x-y)
 const h=band.length/2,baseline=(band[h-1]+band[h])/2+1e-30
 const j=power.indexOf(band.at(-1),1)
 const [x,y,z]=power.slice(j-1,j+2).map(n=>log(n+1e-30))
 const den=x-2*y+z
 const delta=abs(den)<1e-15?0:clamp((x-z)/(2*den),-.5,.5)
 const raw=(first+j-1+delta)*fs/nfft
 const confidence=power[j]/baseline
 return {end,old,raw,confidence,value:gate(old,raw,confidence),accepted:confidence>=2.5&&Number.isFinite(raw),power,baseline,first:first-1,delta,j}
}
export function coefficients(Q=30){
 const beta=Math.tan(PI*nominal/(Q*fs)),g=1/(1+beta)
 return [g,-2*g*cos(tau*nominal/fs),g,2*g-1]
}
export function notch(input,Q=30){
 const [b,k,c,a]=coefficients(Q),out=new Float64Array(input.length)
 let u=0,v=0
 for(let j=0;j<input.length;j++){
   const y=b*input[j]+u
   u=v+k*(input[j]-y)
   v=c*input[j]-a*y
   out[j]=y
 }
 return out
}
export function response(f,Q=30){
 const [b,k,c,a]=coefficients(Q),w=tau*f/fs
 return Math.hypot(b+k*cos(w)+c*cos(2*w),k*sin(w)+c*sin(2*w))/Math.hypot(1+k*cos(w)+a*cos(2*w),k*sin(w)+a*sin(2*w))
}
export function cancel(y,freq,mu){
 const w=[0,0,0,0],phase=new Float64Array(y.length)
 const p=Array.from(w,()=>new Float64Array(y.length))
 const error=new Float64Array(y.length),fit=new Float64Array(y.length)
 let a=0
 for(let k=0;k<y.length;k++){
   const c=cos(a),s=sin(a),C=c*c-s*s,S=2*c*s
   phase[k]=a
   for(let j=0;j<4;j++)p[j][k]=w[j]
   fit[k]=w[0]*c+w[1]*s+w[2]*C+w[3]*S
   const e=error[k]=y[k]-fit[k],gain=.5*mu*e
   w[0]+=gain*c;w[1]+=gain*s;w[2]+=gain*C;w[3]+=gain*S
   a+=tau*freq[k]/fs
   if(a>=tau)a-=tau
 }
 return {weights:p,phase,error,fit}
}
export function envelope(a,ms=25,correct=false){
 const alpha=1-exp(-1000/(ms*fs))
 let v=0,d=1
 return Float64Array.from(a,y=>{
   v+=alpha*(y*y-v);d*=1-alpha
   return sqrt(v/(correct?1-d:1))
 })
}
const cache=new Map()
export function experiment(params=defaults){
 const {course,mode,rate,tone}={...defaults,...params}
 if(!modes[mode]||!rates[rate]||!courses[course]||!wanted[tone])throw Error('Unknown example')
 const key=[course,mode,rate,tone].join('.')
 if(cache.has(key))return cache.get(key)
 const toneHz=wanted[tone]
 // A sinusoid at the second harmonic can belong to the wanted series too.
 const strength=vector(t=>.7+.27*cos(tau*t))
 const clean=vector((t,k)=>strength[k]*(.33*sin(tau*73*t+.32)+.23*cos(tau*157*t+.91)+.19*sin(tau*203*t+.55))+.32*sin(tau*toneHz*t+.51))
 const freq=vector(t=>course?49.8+.35*sin(tau*t/4)+.08*t:50)
 let ph=.32
 const angle=vector((t,k)=>{const val=ph;ph+=tau*freq[k]/fs;return val})
 const hum=vector((_,k)=>1.35*sin(angle[k])+.57*sin(2*angle[k]-.55))
 const input=vector((_,k)=>clean[k]+hum[k])
 const filtered=notch(input)
 const updates=[],estimated=new Float64Array(size)
 let old=nominal
 for(let j=0;j<size;j++){
   if(j>=fs-1&&(j+1-fs)%hop===0){
     const u=estimate(input,j,old)
     old=u.value
     updates.push(u)
   }
   estimated[j]=mode===3?old:nominal
 }
 const correction=cancel(filtered,estimated,rates[rate])
 const out=mode===0?input:mode===1?filtered:correction.error
 const rmsEnvelope=envelope(out)
 let signal=0,error=0
 for(let i=6000;i<size;i++){
   signal+=clean[i]**2
   error+=(out[i]-clean[i])**2
 }
 const snr=10*log10(signal/error)
 const amps=[clean,input,out].map(v=>projection(v,toneHz).mag)
 const spectrum=Array.from({length:101},(_,j)=>[j+40,projection(input,j+40).mag,projection(out,j+40).mag,projection(clean,j+40).mag])
 const result={course,mode,rate,tone,toneHz,clean,freq,angle,hum,input,filtered,estimated,updates,out,rmsEnvelope,signal,error,snr,amps,spectrum,...correction}
 if(cache.size>=5)cache.delete(cache.keys().next().value)
 cache.set(key,result)
 return result
}
