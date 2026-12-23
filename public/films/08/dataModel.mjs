import {study} from './dataStudy.mjs'

// A noiseless, equal-weight, two-coordinate geometry example. It is independent
// of the archived six-area experiment. The two dimensions share the same units.
export const prior=[45,35]
export function projection(first,mode){
  const truth=[first,100-first],sum=prior[0]+prior[1],share=(100-sum)/2
  const after=mode===0?[prior[0]+share,prior[1]+share]:
    mode===1?[first,prior[1]]:truth.slice()
  return {truth,after,residual:after.map((a,i)=>a-truth[i])}
}
export function combine(today,yesterday,earlier){
  return .62*(.15*today+.35*yesterday+.50*earlier)
}
export const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
export const nis=mean(study.observed)
export const groups=[[[1,2],[3,4],[5,6]],[[1,4],[2,5],[3,6]]]
export const gates=[
  study.arms[2].error/study.arms[0].error<=.85,
  study.arms[2].error/study.arms[3].error<=.8,
  study.arms[2].covered/270>=.7&&study.arms[2].covered/270<=.99,
  .25<=nis&&nis<=2.5,
  Math.abs(study.arms[2].peakDay-study.peakDay)<=Math.abs(study.arms[3].peakDay-study.peakDay)
    &&study.arms[2].peakError<=study.arms[3].peakError
]

// Geometry-only illustration of sample covariance. The deterministic pairs
// are for a scatter plot and do not stand in for the archived ensemble.
export const points=Array.from({length:96},(_,i)=>{
  const a=i*(Math.sqrt(5)-1)*Math.PI,r=Math.sqrt((i+.5)/96)
  const x=10*r*Math.cos(a)
  return [50+x,60+.75*x+6*r*Math.sin(a)]
})
const mx=mean(points.map(([x])=>x)),my=mean(points.map(([,y])=>y))
const xy=points.reduce((sum,[x,y])=>sum+(x-mx)*(y-my),0)/95
const yy=points.reduce((sum,[,y])=>sum+(y-my)**2,0)/95
export const sample=[mx,my]
export const scalarGain=variance=>xy/(yy+variance)
