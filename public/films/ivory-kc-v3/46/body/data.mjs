// P03 summary rows. No trajectory or generator is reconstructed here.
export const lo=.2575946378813493,hi=.25759463950150663,mid=(lo+hi)/2
export const overflow=1.6201573385861379e-9,failed=7.4213377882199e-8,tol=1e-8
export const n=6000,hits=1580,estimate=hits/n,z=1.959963984540054
export const counts=[80,73,84,70,75,72,71,84,79,89,80,81,75,65,66,79,92,87,65,77,76,85,90,66,74,60,86,71,54,82,82,77]
export const covers=([a,b])=>a<=hi&&b>=lo
export function wilson(k,m){
 const p=k/m,s=z*z/m,center=p+s/2,d=z*Math.sqrt((p*(1-p)+s/4)/m)
 return [k===0?0:(center-d)/(1+s),k===m?1:(center+d)/(1+s)]
}
export const aggregate=wilson(hits,n), batches=counts.map(k=>wilson(k,300))
export const target=(a,b,site)=>b>=4&&b-a>=2&&site==='B'
// A geometric illustration. Positions 0,1,2 correspond to A, empty and B.
// The first visit is retained even after the dot leaves the highlighted set.
export const path=[[6,0,0],[6,0,1],[5,0,1],[5,1,1],[4,1,1],[4,2,1],[4,3,1],[3,3,1],[2,3,1],[2,4,1],[2,4,2],[3,4,2],[3,3,2]]
export function observation({m,base}){
 const k=base*(m/300),ci=wilson(k,m)
 return {k,m,p:k/m,ci,overlap:covers(ci)}
}
