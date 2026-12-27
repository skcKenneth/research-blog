// Route exercise. With a one-hour cohort d is numerically also the vehicle count.
// Travel times in minutes, speeds km/h, factors g/(veh km). Masses in kilograms.
export const range=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((s,v)=>s+v,0)
export const fmt=(x,d=2)=>(Math.abs(x)<.5*10**(-d)?0:x).toFixed(d).replace('-','−')
export const sign=(x,d=2)=>(x>=.5*10**(-d)?'+':'')+fmt(x,d)
export function route(i,f){
 const L=i?8:5,m=i?10:9,y=f/1000,extra=.15*y**4
 const minutes=m*(1+extra),speed=60*L/minutes
 const factor=speed<20?250:speed<40?200:180
 const nox=speed<20?3.5:speed<40?2.5:1.8
 return {i,f,L,m,y,minutes,speed,factor,nox,carbon:f*L*factor/1000,oxides:f*L*nox/1000,
  trip:L*factor/1000,delay:m*extra,external:m*extra*4,marginal:m*(1+5*extra)}
}
export function split(x,d=1000){
 const a=route(0,d*x),b=route(1,d-d*x)
 const minutes=a.f*a.minutes+b.f*b.minutes
 return {a,b,x,d,avg:minutes/d,time:minutes/60,co2:a.carbon+b.carbon,nox:a.oxides+b.oxides}
}
export function root(d,field){
 const g=x=>{const {a,b}=split(x,d);return a[field]-b[field]}
 if(g(1)<=0)return 1
 let l=0,r=1
 for(let i=0;i<60;i++){const m=(l+r)/2;if(g(m)<0)l=m;else r=m}
 return (l+r)/2
}
const plans=new Map()
export function outcomes(d=1000){
 if(!plans.has(d)){
  const equilibrium=split(root(d,'minutes'),d),optimal=split(root(d,'marginal'),d),clean=split(1,d)
  plans.set(d,{equilibrium,optimal,clean,series:range(201).map(i=>split(i/200,d))})
 }
 return plans.get(d)
}
export const {equilibrium:eq,optimal:opt,clean}=outcomes()
export const marks=[.12,.23,.35,.5,.57,opt.x,.72,.8,.86,eq.x,.98,1].map(x=>split(x))
export function ranks(points){
 const r=points.map(()=>-1)
 let rank=0
 while(r.includes(-1)){
  const next=points.map(([x,y],i)=>r[i]<0&&!points.some(([u,v],j)=>r[j]<0&&u<=x&&v<=y&&(u<x||v<y)))
  next.forEach((yes,i)=>{if(yes)r[i]=rank});rank++
 }
 return r
}
// The remaining arrays are transcriptions from the saved Plotly traces and CSV files.
// Edge order is source node insertion order then that source's outgoing links.
export const edges=[[1,2,1.028601862941873,0.02895739122676956,995.1769101112702,"collector"],[1,5,1.0724436067987348,0.041969907322136395,697.5133706123892,"local"],[2,3,0.9285927100332874,0.025529246779041857,1469.5846277645585,"collector"],[2,6,0.8087924928131404,0.027539020102601376,658.7399872866511,"local"],[2,7,1.162463391088225,0.028796035317511542,3008.037069686585,"arterial"],[2,9,2.211509830279117,0.08603916222702367,483.2183162066361,"local"],[5,6,1.0056730028246295,0.025107163895697355,5430.858047314277,"arterial"],[5,9,0.9786782362707538,0.030027844560263528,615.8690595251297,"collector"],[3,4,1.1855748250822797,0.017659373023492738,3301.3213230530573,"highway"],[3,7,0.8334467141642956,0.017260137097629764,2342.8035290621424,"arterial"],[3,8,1.2882226549206262,0.026245983507205996,967.3423081368346,"arterial"],[6,7,1.080280346048952,0.031179455734405875,810.9823217156622,"collector"],[6,10,0.9064336606659759,0.024431871363986914,1944.4298503238986,"collector"],[6,11,1.5721299989816,0.03364906653563375,2212.912631977199,"arterial"],[7,8,0.8145931289874107,0.021388098828996338,1270.967179954561,"collector"],[7,11,1.1751389581186944,0.033176964178480976,607.8914269933044,"collector"],[9,10,1.0251248893948164,0.026945480648034897,576.979909828793,"collector"],[9,13,0.9807868779347404,0.019895477311243914,5100.316904296906,"arterial"],[9,14,1.4088599278302232,0.04804702998617685,767.9253275145743,"local"],[4,8,0.9278523344572581,0.01932141347337166,2230.330404900776,"arterial"],[4,1,3.1095691242318533,0.11510177480190742,646.1423307758154,"local"],[4,11,2.1530030299286933,0.08430836260475764,666.9082265194083,"local"],[8,12,0.9311685563938097,0.02697878201515217,1407.566473926093,"collector"],[11,12,0.8685036753533283,0.01961785700327001,6123.287624653545,"arterial"],[11,15,1.0146700941022617,0.028712239289568987,619.8653673336828,"collector"],[11,5,2.37985974728532,0.09500540679851645,889.3010059976614,"local"],[11,1,2.8917181697111016,0.10050767763949793,462.49935075724454,"local"],[10,11,1.2430431486246372,0.04948534365605029,835.5353990939867,"local"],[10,14,1.1790505448116098,0.040135776091091056,490.80208498311833,"local"],[10,15,1.5162788634735545,0.051418131579602754,522.0952201532666,"local"],[12,15,1.5419295897526517,0.056282560371637314,395.18786858549464,"local"],[13,14,0.9397120074603678,0.03622746153090122,611.2743730460197,"local"],[13,15,1.9947807549571266,0.07866172754992307,687.1036742456699,"local"],[13,5,1.956850592139663,0.06755397984094925,462.9257494918451,"local"],[14,15,1.057144266523962,0.021262884191927563,3383.020331214139,"arterial"]]
export const targets=[7226.995516255628,0,0,0,0,0,3748.8757589391053,-6207.07632732964,0,0,0,-7335.402540367089,0,2566.607592501997,0]
export const pairs=[[12759.443179968217,4204539.29483964],[12770.592191436777,4208330.4270843435],[12784.79786929458,4230284.399213173],[12807.341330713145,4246658.416785686],[12770.92325373048,4211876.164697982],[12806.571827730053,4221360.478048297],[12810.332894795845,4284071.263873328],[12804.597611751675,4223415.0497371415],[12772.037539979885,4214976.625931322]]
export const flows=[994.6933858182111,697.0224884557616,554.0397912181087,311.05739051398007,2.52262079436729,127.74193191101489,821.9540576599525,52.707082383062705,340.45575447484345,2.846394935117117,248.27246741349603,2.118580353694284,23.662844466743458,1108.8284583863276,1269.9193764966349,605.0291960434361,45.056007367907355,155.1368572571232,0.9374349861246252,368.19129205417516,0.5514111099796737,0.6625994851451935,6.2193909616439536,2128.8196777856633,0.23965745993313664,0.20036662425948643,1.5358884630518657,403.34354027096765,0.8522897121316223,0.6260617106496105,0.1290958157312129,0.2665951498443203,0.12315499749704006,165.11859571022924,60.58982897593921]
export const nodes=range(15).map(i=>i+1)
export const balances=nodes.map(k=>{
 const subset=(pos,v)=>sum(edges.map((e,i)=>e[pos]===k?v(e,i):0))
 const v=(e,i)=>flows[i],c=e=>e[4],out=subset(0,v),input=subset(1,v)
 return {out,input,outCap:subset(0,c),inCap:subset(1,c),b:targets[k-1],net:out-input,diff:out-input-targets[k-1]}
})
export const one=balances[0],allError=sum(balances.map(v=>Math.abs(v.diff)))
export function roadTime(edge,y){
 const [u,v,d,free,cap,kind]=edge
 const [a,b]=({local:[.15*1.5,4.8],collector:[.15*1.2,4],highway:[.15*.8,3.6]})[kind]||[.15,4]
 const base=free*(1+a*y**b)
 const delay=y<.5?0:y<.8?5*(y-.5):1.5+10*(y-.8)
 return {base,delay,raw:base+delay,converted:base+delay/3600}
}
export const originLink=edges.find(e=>e[0]===1&&e[1]===2)
export const options=[[0,'自行分流','Manual split'],[1,'使用者均衡','User equilibrium'],[2,'最低總時間','Least total time'],[3,'最低二氧化碳','Least CO₂']]
export function inspect({mode,share,demand}){
 const {equilibrium,optimal,clean}=outcomes(demand)
 return [split(share/100,demand),equilibrium,optimal,clean][mode]
}
function manualNOx(kg){
 // Manual splits are multiples of half a vehicle at 12.5 or 14.4 g per trip.
 // Recover their exact integer milligrams before rounding to 0.01 kg, ties upward.
 const mg=Math.round(kg*1_000_000)
 const hundredths=Math.floor((mg+5_000)/10_000)
 return (hundredths/100).toFixed(2)
}
export const lab={
 title:['把同一批車分到兩條路','Split the same trips between two roads'],
 intro:['這是雙路線算例，總數按一小時進入的車計算。可選均衡、總時間最短、二氧化碳最少，或選自行分流再拖動上路比例。排放因子採用文章的示例分段值。金、青、酒紅圈分別標記均衡、最短時間及最低排放，黑點是目前選擇。','Compare user equilibrium, least time and least CO₂ for a one-hour cohort. Choose Manual split to apply the share slider. These two invented roads use the article’s illustrative emissions bands. Gold, teal and burgundy rings mark equilibrium, least time and least CO₂. The black dot marks your split.'],
 chapter:2,
 controls:[
  {key:'mode',label:['方案','Plan'],value:0,options},
  {key:'share',label:['上路比例（自行分流）','Upper share (manual)'],value:80,min:0,max:100,step:1},
  {key:'demand',label:['總需求','Demand'],value:1000,min:600,max:1000,step:50}
 ],
 format(key,v){return key==='share'?v+'%':key==='demand'?v+' veh/h':String(v)},
 readout(p){
  const r=inspect(p),F=fmt(r.a.f,1)+' / '+fmt(r.b.f,1),T=fmt(r.a.minutes,3)+' / '+fmt(r.b.minutes,3)
  const nox=+p.mode===0?manualNOx(r.nox):fmt(r.nox)
  return ['上路 / 下路流量 '+F+' 輛/小時，各程需 '+T+' 分鐘。這批車合計 '+fmt(r.time)+' 車小時，CO₂ '+fmt(r.co2)+' 公斤，NOx '+nox+' 公斤。',
   'Upper / lower flow '+F+' veh/h. Route times '+T+' min. This cohort uses '+fmt(r.time)+' vehicle-hours and emits '+fmt(r.co2)+' kg CO₂ and '+nox+' kg NOx.']
 }
}
