// Rounded coordinates read from the three public figures. The outcome pair
// (reliability, discoveries per lab-turn) belongs to a sampled policy.
// There are no fitted values or predictions between points.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const offsets=[0,13,23,30,42,49,56,60]
const outcomes=[[0.995,0.065],[0.98,0.109],[0.976,0.19],[0.994,0.342],[0.993,0.442],[0.992,0.451],[0.99,0.411],[0.977,0.105],[0.96,0.167],[0.992,0.292],[0.99,0.395],[0.987,0.424],[0.988,0.432],[0.918,0.141],[0.948,0.207],[0.983,0.361],[0.984,0.382],[0.988,0.423],[0.914,0.173],[0.95,0.272],[0.967,0.341],[0.972,0.354],[0.538,0.165],[0.922,0.272],[0.943,0.292],[0.565,0.183],[0.801,0.242],[0.463,0.171]]
export const points=[]
for(let n=0;n<=6;n++)for(let r=0;r<=6-n;r++){
 const i=points.length
 const [rel,disc]=outcomes[i]
 points.push({i,w:[n,r,6-n-r],rel,disc})
}
export const frontier=points.filter(p=>!points.some(q=>q.rel>=p.rel&&q.disc>=p.disc&&(q.rel>p.rel||q.disc>p.disc))).sort((p,q)=>p.rel-q.rel)
export const variability={27:.187,15:.009,5:.006,4:.005,3:.004,0:.007}
export const sizeChecks=[[0.69,0.5,0.36],[0.97,0.98,0.98],[0.99,0.99,0.99]]
export const steps=[1,7,13,19,25,31,37,43,49,55,61,67,73,79,85,90]
// One plotted run for each of two policies. Indices 0..3 refer to
// novelty, rigor, willingness to replicate and reliability respectively.
export const path=[[[0.49,0.61,0.66,0.76,0.85,0.9,0.92,0.92,0.93,0.92,0.93,0.91,0.9,0.89,0.91,0.91],[0.49,0.49,0.48,0.51,0.54,0.51,0.49,0.48,0.49,0.52,0.48,0.49,0.45,0.44,0.49,0.48]],[[0.45,0.48,0.43,0.32,0.22,0.19,0.14,0.15,0.16,0.13,0.13,0.13,0.17,0.18,0.21,0.16],[0.45,0.54,0.68,0.71,0.77,0.83,0.89,0.9,0.92,0.93,0.94,0.94,0.94,0.94,0.94,0.92]],[[0.25,0.23,0.29,0.3,0.29,0.31,0.32,0.32,0.32,0.31,0.29,0.3,0.31,0.33,0.42,0.37],[0.25,0.27,0.29,0.33,0.38,0.28,0.29,0.31,0.29,0.24,0.25,0.28,0.26,0.26,0.22,0.2]],[[0.83,0.79,0.8,0.78,0.7,0.58,0.46,0.39,0.35,0.32,0.31,0.29,0.29,0.31,0.33,0.35],[0.82,0.88,0.9,0.92,0.92,0.94,0.97,0.98,0.98,0.98,0.99,0.99,0.99,0.99,0.99,0.99]]]
export const cutoffs=[0,10,20,30,35,40,43,45,46]
export const defaults={novel:2,repeat:2,minimum:40}
export function normalize(p,key){
 if(key==='novel')p.repeat=Math.min(p.repeat,6-p.novel)
 if(key==='repeat')p.novel=Math.min(p.novel,6-p.repeat)
}
export function eligible(minimum){
 return points.filter(p=>100*p.disc>=minimum).sort((p,q)=>q.rel-p.rel)
}
export function inspect(p={}){
 const {novel,repeat,minimum}={...defaults,...p}
 if(![novel,repeat].every(n=>Number.isInteger(n)&&n>=0)||novel+repeat>6||!cutoffs.includes(minimum))throw new RangeError('Invalid policy')
 const current=points.find(p=>p.w[0]===novel&&p.w[2]===repeat)
 const keep=eligible(minimum)
 return {minimum,current,keep,best:keep[0]||null,pass:keep.includes(current)}
}
export function rates(n,r,wR){
 const prior=.18+.62*(1-n)
 const power=.3+.66*r
 const alpha=.015+.28*(1-r)**1.5
 const done=1-.28*wR*r
 const ppv=prior*power/(prior*power+(1-prior)*alpha)
 return {prior,power,alpha,done,ppv}
}
export const original=r=>.6+.8*r
export const delta=r=>.55+.45*r
export const supported=s=>s>.5
export const example={start:original(.5),drop:delta(.6),n:20,record:12,trueCount:9}
export const after=example.start-example.drop
