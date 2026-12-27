// Numeric Table 1 and saved bundles, rechecked in work/68/replay.py. Item IDs start at 1.
export const values=[[30,70,60,45,45],[20,22,25,23,15],[110,70,50,90,80],[50,100,50,90,20],[200,310,200,320,300],[180,50,-50,0,200],[7,6,5,5,6],[200,700,450,550,550],[3,10,3,4,1],[75,50,90,50,40],[4,4,1,1,3],[15,5,7,5,10],[10,110,110,30,40],[120,80,90,150,170],[5,3,15,30,100],[200,800,600,1100,1000],[150,50,300,100,100],[20,20,20,20,20],[5,8,7,20,35],[9,10,15,2,5],[50,75,-30,-50,-40],[50,25,95,100,50],[20,75,20,70,90],[200,300,340,125,150],[50,100,220,110,70],[200,250,150,400,500],[3,30,5,7,5],[3,45,50,70,45],[70,40,100,10,120],[30,5,25,10,5]]
export const saved=[[[0,1],[[3,6,7,10,11,12,14,15,17,18,22,29,30],[1,2,4,5,8,9,13,16,19,20,21,23,24,25,26,27,28]]],[[0,2],[[3,4,5,6,7,9,11,12,14,18,21,23,26,30],[1,2,8,10,13,15,16,17,19,20,22,24,25,27,28,29]]],[[0,1,2],[[2,3,6,7,11,12,14,18,26,30],[1,4,5,8,9,16,19,21,23,27],[10,13,15,17,20,22,24,25,28,29]]],[[0,1,2,3,4],[[3,6,7,10,12,18,30],[1,4,8,9,11,21,27],[2,13,17,20,24,25],[5,16,22,28],[14,15,19,23,26,29]]]]
export function audit([users,ids]){
 const rows=users.map(i=>ids.map(bundle=>bundle.reduce((s,id)=>s+values[id-1][i],0)))
 const own=rows.map((r,i)=>r[i]),totals=rows.map(r=>r.reduce((a,b)=>a+b,0)),envy=[]
 rows.forEach((row,i)=>row.forEach((x,j)=>{if(x>row[i])envy.push([i,j,x-row[i]])}))
 return {rows,own,totals,envy,users}
}
export const crews=saved.map(audit)
export const [A,B]=crews[0].totals
export const take=(mask,j)=>!!(mask&(1<<j))
export function evaluate(mask){
 const x=[[],[]]
 for(let i=0;i<values.length;i++)x[take(mask,i)?0:1].push(i+1)
 const rec=audit([[0,1],x]),[a,b]=rec.own
 return {...rec,mask,a,b,sum:a+b,product:a*b}
}
// Positive integer scores A/B. At fixed partial a, every identical continuation
// preserves Bob's lead. Resolve ties toward the largest bit mask for Alice.
export const stages=[[{a:0,b:0,mask:0}]]
for(const [j,[x,y]] of values.entries()){
 const slots=[]
 function push(a,b,mask){
  const old=slots[a]
  if(!old||old.b<b||old.b===b&&old.mask<mask)slots[a]={a,b,mask}
 }
 for(const {a,b,mask} of stages.at(-1)){
  push(a,b+y,mask)
  push(a+x,b,mask+(1<<j))
 }
 stages.push(slots.filter(Boolean))
}
export const points=stages.at(-1)
export const rules=[[0,'總分最高','Highest sum'],[1,'無嫉妒下總分最高','Best envy-free sum'],[2,'乘積最高','Largest product']]
export const allowed=({a,b})=>2*a>=A&&2*b>=B
export function select(rule,scale=1){
 let best=-1,pick=null,ties=0
 for(const p of points){
  if(+rule===1&&!allowed(p))continue
  const score=+rule===2?p.a*scale*p.b:p.a*scale+p.b
  if(score>best) {best=score;pick=p;ties=1}
  else if(score===best){ties++;if(p.mask>pick.mask)pick=p}
 }
 const s=evaluate(pick.mask)
 return {...s,score:best,ties,scale:+scale,rule:+rule}
}
export const original=select(0),fair=select(1),area=select(2),tool=evaluate(original.mask+(1<<25))
export const stations=[original,tool,fair]
export const hidden=original.rows[0][1]-values[15][0]
export function switchBonus(gear,projector){
 return values[16][0]*gear+values[18][0]*projector+20*gear*projector
}
export const lab={
 title:['哪些分法沒有人想交換？','Which splits would both people keep?'],
 intro:['每點代表一個 Alice 原始分數下 Bob 可得的最高分。換規則，再改變 Alice 的估值倍數。座標維持原分數，選取與計分採用新倍數。同分優先把編號最大的相異物品給 Alice。','Each point keeps Bob’s best score at one original Alice score. Change the rule and rescale Alice’s values. Coordinates stay in the original units, while the objective uses the new scale. Ties give Alice the highest numbered item where splits differ.'],
 chapter:2,
 controls:[{key:'rule',label:['目標','Objective'],value:1,options:rules},{key:'scale',label:['Alice 的估值倍數','Alice’s multiplier'],min:1,max:4,step:1,value:1}],
 readout({rule,scale}){
  const {a,b,envy,score,mask,ties}=select(rule,scale)
  const ids=values.flatMap((v,j)=>take(original.mask^mask,j)?[j+1]:[]).join(', ')||'∅'
  return ['目標值 '+score+'。選中分數為 '+a*scale+' 和 '+b+'。'+(envy.length?'有人想互換。':'雙方都不想互換。')+'最佳分數組合有 '+ties+' 個。與原分法不同的貨物編號為 '+ids+'。','Objective '+score+'. Chosen scores are '+a*scale+' and '+b+'. '+(envy.length?'Someone prefers a swap.':'Neither prefers a swap.')+' Optimal score pairs = '+ties+'. Changed item IDs from the original split are '+ids+'.']
 }
}
