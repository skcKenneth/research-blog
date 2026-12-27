// Synthetic seed 42 heights and two different initial fields captured from the source code.
// Preserve the original draws for the published comparison. Hold the first draw for the lab.
export const heights=[42.472407130841745,77.04285838459498,63.919636508684306,55.919509051822196,29.36111842654619,29.35967122017216,23.485016730091967,71.97056874649611,56.06690070459253,62.48435466776273,21.23506965774815,78.19459112971967,5,5,30.909498032426036,31.00427059120603,38.254534577572265,51.48538589793427,45.916701118526944,37.47374841188251,56.71117368334277,28.36963163912251,37.528678912113094,41.9817105976215,47.364199053022155]
export const initial=[18.727497967995347,20.578740073466694,20.118755736083678,19.50222386232475,18.14710294539526,18.083265102345045,17.78105055903969,20.360097526975153,19.499273542901527,19.727486866906357,17.62642337096553,20.56037912539191,16.863460227161436,16.91627232131367,18.18935496378379,18.255973528431596,18.45303992503203,19.350293628878163,19.240491467627272,18.65987650056804,19.524247623318207,18.173482793396666,18.442350518864828,18.60758121607307,19.11240510188016]
export const second=[18.736631297921473,20.384300217039296,19.774747806375185,19.349745329668636,18.148323917135794,18.19302094802559,17.929850790009617,20.354786777881365,19.545669922499783,19.77032625192336,17.666230850934593,20.425739335076916,17.026789805124167,16.89905189541862,18.171261678298354,18.335010271576053,18.489731042478727,19.32457394436544,18.99231630190493,18.43672954048826,19.49480341721,18.182603042877385,18.62281859954093,18.915454062715103,19.068853185396122]
const {exp,sin,max,min,log1p,PI,floor}=Math
export const sum=a=>a.reduce((s,x)=>s+x,0),avg=a=>sum(a)/a.length
export const range=n=>Array.from({length:n},(_,i)=>i),ids=range(25)
export const fmt=(x,d=2)=>(Math.abs(x)<.5*10**-d?0:x).toFixed(d).replace('-','−')
export const sign=(x,d=2)=>(x>=.5*10**-d?'+':'')+fmt(x,d)
export const adjacent=k=>[k-5,k+5,k%5?k-1:-1,k%5<4?k+1:-1].filter(i=>i>=0&&i<25)
export const forcing=t=>({
 ambient:24+6*sin((t-4)*PI/12),solar:max(0,300*sin((t-6)*PI/12)),
 upstream:1+4*sin((t-6)*PI/12),density:(t>=11&&t<=13)?.5:(t>=17&&t<=19)?.6:0
})
export const local=(v,H,n)=>v*exp(-.2*H/100)*(1-min(.3,.05*n))
export const admitted=n=>max(.3,1-.15*2.5*n)
export const proxy=(T,v,D)=>T-v-.8*log1p(D)+10
const kelvin=t=>min(400,max(200,t+273.15))
export function block(T,H,n,t){
 const {ambient,upstream,density,solar}=forcing(t)
 const wind=local(upstream,H,n),v=local(upstream,H,0),h=8*(1+.5*v)
 const solarW=solar*(3000+80*H)*admitted(n)
 const convection=-h*(10000+200*H)*(T-ambient)
 const radiation=-.9*5.67e-8*10000*(kelvin(T)**4-kelvin(ambient-3)**4)
 const body=density*10000*75
 const deduction=2.5*n*(.15+(t>=10&&t<=16?.1:0))
 const watts=solarW+convection+radiation+body
 const rise=watts*60/(1.2*1005*100000)
 return {wind,v,h,solarW,convection,radiation,body,watts,rise,deduction,next:T+rise-deduction}
}
export const noon=block(30,50,0,12)
export const hours=[11,12,13,14]
export const empty=ids.map(()=>0)
const neighbors=ids.map(adjacent)
export function simulate(trees=empty,start=initial,final=23){
 const temperature=[start],wind=[],comfort=[]
 for(let t=0;t<=final;t++){
  const {upstream,density}=forcing(t)
  if(t){
   const old=temperature[t-1]
   const next=old.map((T,i)=>{
    const v=block(T,heights[i],trees[i],t).next
    const blend=t===1?v:.9*v+.1*avg(neighbors[i].map(j=>old[j]))
    return min(40,max(15,blend))
   })
   temperature.push(next)
  }
  wind.push(ids.map(i=>local(upstream,heights[i],trees[i])))
  comfort.push(ids.map(i=>proxy(temperature[t][i],wind[t][i],density)))
 }
 const mean=ids.map(i=>avg(hours.map(t=>comfort[t][i])))
 return {temperature,wind,comfort,mean,score:avg(mean),temp:avg(hours.flatMap(t=>temperature[t]))}
}
export const baseline=simulate()
const weights=range(5).map(i=>exp(-2*(i-2)**2))
const folded=i=>i<0?-1-i:i>4?9-i:i
const blur=(values,s)=>ids.map(i=>{
 const t=s===1?i%5:floor(i/5)
 return sum(weights.map((w,k)=>w*values[i+s*(folded(t+k-2)-t)]))/sum(weights)
})
export const smooth=blur(blur(baseline.mean,5),1)
const ordered=ids.slice().sort((a,b)=>smooth[b]-smooth[a])
export const threshold=.8*smooth[ordered[7]]+.2*smooth[ordered[8]]
export const hot=ordered.filter(i=>smooth[i]>threshold)
export const layout=[...empty],steps=[]
for(const source of hot){
 for(const target of [source,...adjacent(source)]){
  if(steps.length===10||target!==source&&layout[target])continue
  const duplicate=!!layout[target]
  layout[target]=5
  steps.push({source,target,duplicate,counter:5*(steps.length+1),placed:sum(layout),trees:[...layout]})
 }
}
export const planted=simulate(layout,second),paired=simulate(layout,initial)
export const gain=r=>100*(1-r.score/baseline.score)
const cache=new Map()
export function grove(k,n){
 if(!n)return baseline
 const key=k*10+n
 if(!cache.has(key)){
  if(cache.size>=10)cache.delete(cache.keys().next().value)
  cache.set(key,simulate(ids.map(i=>i===k?n:0),initial,14))
 }
 return cache.get(key)
}
export function inspect({row,col,n,hour}){
 const k=5*(row-1)+(col-1),test=grove(k,n),v=test.comfort[hour],start=baseline.comfort[hour]
 const gap=v.map((z,i)=>z-start[i])
 return {k,gap,change:avg(gap),v,start,shade:(1-admitted(n))*100}
}
export const changeNote=['變化量以未取整評分計算。','Changes use unrounded scores.']
export const lab={
 chapter:4,title:['移動一片樹林','Move a single grove'],
 intro:['改變行、列、樹數和時段。左圖顯示程式扣減的日射比例，右圖比較評分與無樹基準的差。各次共用起始氣溫。這是街區算例，沒有追蹤實際地面陰影或量度體感。','Change row, column, tree count and sample hour. Compare the solar reduction with the proxy change from a treeless baseline. Every run shares the same starting field. This block model has no moving ground shadow or measured comfort.'],
 controls:[
  {key:'row',label:['行（由上至下）','Row from top'],value:1,min:1,max:5,step:1},
  {key:'col',label:['列（由左至右）','Column from left'],value:3,min:1,max:5,step:1},
  {key:'n',label:['該格的樹數','Trees in block'],value:2,min:0,max:5,step:1},
  {key:'hour',label:['模型時段','Model hour'],value:12,min:11,max:14,step:1}
 ],
 format(key,x){return String(x)},
 readout(p){
  const {k,gap,change,v,start,shade}=inspect(p)
  const pair=fmt(start[k])+' → '+fmt(v[k])
  return ['第 '+p.row+' 行第 '+p.col+' 列日射扣減 '+fmt(shade,1)+'%。該格評分 '+pair+'，變化 '+sign(gap[k])+' 點。全區平均變化 '+sign(change,3)+' 點。'+changeNote[0],
   'Row '+p.row+', column '+p.col+' has '+fmt(shade,1)+'% less solar input. Local score '+pair+', a change of '+sign(gap[k])+' points. District mean change '+sign(change,3)+' points. '+changeNote[1]]
 }
}
