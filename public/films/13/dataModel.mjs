// A separate teaching example. One-way transfer with unit rate and initial
// state (1,0). All comparisons advance once to the selected horizon h.
export const methods=['Exact','Euler','RK4','Implicit','Clipped','Rescaled']
export function solve(h){
  const exact=Math.exp(-h)
  const raw=1-h
  const rk4=1-h+h*h/2-h**3/6+h**4/24
  const implicit=1/(1+h)
  const clip=Math.max(0,raw)
  const fromA=a=>[a,1-a]
  return [fromA(exact),fromA(raw),fromA(rk4),fromA(implicit),
    [clip,h],[clip/(clip+h),h/(clip+h)]].map(([a,b])=>({
      a,b,total:a+b,min:Math.min(a,b),error:Math.max(Math.abs(a-exact),Math.abs(b-(1-exact)))
    }))
}
export function doubled(h){
  const full=1/(1+h),middle=1/(1+h/2),half=middle**2
  return {full,middle,half,difference:Math.abs(full-half)}
}
export const steps=target=>Math.ceil(2/target)
export const rateLimit=rate=>1/Math.max(rate,1,.35)
export function samples(curve,fraction){
  const x=Math.max(0,Math.min(1,fraction))*(curve.length-1),j=Math.min(curve.length-2,Math.floor(x))
  return curve[j].map((a,i)=>a+(curve[j+1][i]-a)*(x-j))
}
