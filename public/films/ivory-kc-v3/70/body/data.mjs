// ENU unit vectors. The equinox is a separate teaching model, never an annual forecast.
export const rad=Math.PI/180,lat=22.1987,deg=1/rad
const {sin,cos,acos,min,max,sqrt,atan2,hypot}=Math
export const cut=(x,b=1)=>max(-b,min(b,x))
export const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0)
export const sum=(a,b,k=1)=>a.map((x,i)=>x+k*b[i])
export const mul=(a,k)=>a.map(x=>x*k)
export const normalized=a=>mul(a,1/hypot(...a))
export const pitch=(h,az)=>[sin(h*rad)*sin(az*rad),sin(h*rad)*cos(az*rad),cos(h*rad)]
export const fixed=[0,-sin(lat*rad),cos(lat*rad)],drive=[0,.03,.05]
export function solar(H){
 const h=H*rad,c=H<=-90||H>=90?0:cos(h),s=sum(mul(fixed,c),[-sin(h),0,0])
 const az=atan2(s[0],s[1])*deg,zen=acos(cut(s[2]))*deg,rotation=cut(atan2(s[0],s[2])*deg,60)
 const n=[fixed,pitch(rotation,90),pitch(min(60,zen),az)]
 const dots=n.map(v=>max(0,cut(dot(s,v)))),angles=dots.map(v=>acos(v)*deg)
 const dni=800*c,power=dots.map((v,k)=>dni*.01*v*(1-drive[k]))
 return {H,s,az,zen,rotation,n,dots,angles,dni,power}
}
export const day=[]
for(let j=0;j<=144;j++){
 const a=solar(-90+1.25*j),b=day.at(-1)
 a.energy=a.power.map((v,i)=>b?b.energy[i]+(v+b.power[i])/24:0)
 day.push(a)
}
// The English case and the report are separate records. Only the latter feeds repricing.
export const article=[3084,3847,6868,2688],archive=[3081,2499,6872,2687]
export const cap=[22420,34220,46020],om=[.008,.020,.030],annual=cap.map((c,i)=>c*om[i])
export const mounts=[400,1400,2400],replace=[0,560,960]
export const programs=[['固定','Fixed'],['單軸','Single axis'],['雙軸','Dual axis']]
export function costs(j,scale=1,years=25){
 let amount=cap[j],energy=0
 const rows=[{amount,energy}]
 for(let year=1;year<=years;year++){
  const yearEnergy=archive[j]*.995**(year-1),factor=1/1.05**year
  const fee=annual[j]+(year===20?replace[j]*scale:0)
  energy+=factor*yearEnergy
  amount+=factor*fee
  rows.push({energy,amount,yearEnergy,factor,fee})
 }
 return {j,scale,amount,energy,rows,lcoe:amount/energy}
}
export const base=costs(0),series=[base,costs(1),costs(2)],resized=[base,costs(1,10),costs(2,10)]
export const bill=(j=2,scale=1)=>(scale===10?resized:series)[j]
export const npv=(r,p)=>p*r.energy-r.amount
export const delta=(r,p)=>npv(r,p)-npv(base,p)
export const cross=r=>(r.amount-base.amount)/(r.energy-base.energy)
export const fmt=(x,k=0)=>((Math.abs(x)<.5*10**-k?0:x).toFixed(k)).replace('-','−')
export const sign=(x,k=0)=>(x>=.5*10**-k?'+':'')+fmt(x,k)
export const noonStored=2*lat
export const lab={
 title:['照足一天，追得回成本嗎？','Does following the Sun recover the cost?'],
 intro:['左邊拖動太陽時角，看假設分點日的入射角和累積電量。右邊沿用報告全年數據，改變電價或更換費基準，比較 25 年淨現值。兩邊共用追日類型，全年數字沒有由示例日外推。','Move the hour angle for an illustrative equinox day. Reprice the archived annual figures using the tariff and replacement basis. Tracker type links both views. The annual figures are independent of the illustrative day.'],
 chapter:3,
 controls:[
  {key:'tracker',label:['追日方式','Tracker'],value:2,options:[[1,'單軸','Single axis'],[2,'雙軸','Dual axis']]},
  {key:'index',label:['示例日 · 太陽時角','Day example · solar hour angle'],value:24,min:0,max:144,step:1},
  {key:'price',label:['報告重算 · 電價','Repricing · tariff'],value:85,min:40,max:110,step:1},
  {key:'scale',label:['更換費基準','Replacement basis'],value:1,options:[[1,'程式用量 1 kW','Code · 1 kW'],[10,'假設整套 10 kW','Scenario · 10 kW']]}
 ],
 format(key,v){return key==='index'?fmt(day[v].H,2)+'°':key==='price'?fmt(v/100,2)+' CNY/kWh':String(v)},
 readout({tracker,index,price,scale}){
  const t=day[index],r=bill(tracker,scale),d=sign(delta(r,price/100))
  const angles=[0,tracker].map(j=>fmt(t.angles[j],2)+'°').join(' / '),energy=[0,tracker].map(j=>fmt(t.energy[j],2)).join(' / ')
  const rep=replace[tracker]*scale
  return ['固定板 / 追日板的入射角為 '+angles+'，示例日累積電量為 '+energy+' kWh。全年重算用 '+archive[0]+' / '+archive[tracker]+' kWh，第 20 年更換費為 '+rep+' 元，追日減固定的淨現值為 '+d+' 元人民幣。',
    'Fixed / tracker incidence is '+angles+'. Day totals so far are '+energy+' kWh. Repricing uses '+archive[0]+' / '+archive[tracker]+' annual kWh and CNY '+rep+' replacement in year 20. Tracker minus fixed NPV is CNY '+d+'.']
 }
}
