// Original arithmetic puzzle, scores are unitless points from an invented game.
export const labels=[20,40,60,80],defaults={left:1,spread:0}
export const sum=a=>a.reduce((s,x)=>s+x,0)
export const weighted=(counts,scores=labels)=>sum(counts.map((w,i)=>w*scores[i]))
export const areaMean=sum(labels)/labels.length
export const base=[1,1,2,4],width=960,baseX=160,level=weighted(base)/sum(base)
export const visible=[1,1,2,3]
export const alternatives=labels.map((v,k)=>{
 const counts=visible.map((n,i)=>n+Number(i===k)),total=weighted(counts)
 return {v,counts,total,mean:total/sum(counts)}
})
export function survey({left,spread}){
 // 'left' is an integer count, 'spread' is an offset in points.
 const counts=[left,1,2,5-left],samples=counts.map((n,i)=>
    i===2?[60-spread,60+spread]:Array(n).fill(labels[i]))
 const individual=samples.flat(),total=sum(individual)
 return {counts,samples,total,mean:total/individual.length,
  seats:counts[2]+counts[3],above:individual.filter(v=>v>50).length}
}
// In the strip, a unit of width is 1/8 of the total. A blend is a drawing
// coordinate between the two measures, never an intermediate population.
export function widths(u){
 let x=baseX
 return base.map((w,i)=>{
   const dx=(2+(w-2)*u)*width/8,row={x,dx,m:x+dx/2}
   x+=dx
   return row
 })
}
// Signed areas in points relative to a test horizontal line.
export const margins=y=>base.map((w,i)=>(labels[i]-y)*w)
export const leveled=u=>labels.map(y=>y+(level-y)*u)

