// Synthetic response and the companion studio's deterministic experiment.
// The additive probe and the continuous K profiles are film extensions.
export const truth=Object.freeze({v:1.2,k:.35})
export const defaults=Object.freeze({range:.45,noise:.03,samples:12,probe:.10,extra:0})
export const narrow=Object.freeze({...defaults,range:.12})
export const response=(s,{v,k}=truth)=>v*s/(s+k)
export const shake=i=>.62*Math.sin((i+1)*2.31)+.38*Math.cos((i+2)*1.17)
export function observations({range,noise,samples,extra=0}){
  const observation=(s,i)=>[s,response(s)+noise*shake(i)]
  const rows=Array.from({length:samples},(_,i)=>observation(.02+(range-.02)*i/(samples-1),i))
  if(extra>0)rows.push(observation(extra,samples))
  return rows
}
export function mse(d,rows){
  let a=0
  for(const [s,y] of rows)a+=(response(s,d)-y)**2
  return a/rows.length
}
const grid=Array.from({length:900},(_,i)=>{
  const r=Math.floor(i/30),c=i%30
  return {r,c,v:.55+1.25*c/29,k:.05+.95*(29-r)/29}
})
const cache=new Map()
export function fit(params={}){
  const {range,noise,samples,extra}=Object.assign({},defaults,params)
  const key=[range,noise,samples,extra].join('/')
  if(cache.has(key))return cache.get(key)
  const rows=observations({range,noise,samples,extra})
  const cells=grid.map(g=>({...g,loss:mse(g,rows)}))
  const ordered=cells.slice().sort((a,b)=>a.loss-b.loss)
  const scale=ordered[Math.floor(.55*cells.length)].loss||1
  const best=ordered[0],allowance=Math.max(.0008,.9*noise**2),limit=best.loss+allowance
  const near=ordered.filter(cell=>cell.loss<=limit)
  const [a,b]=extremes(near,2)
  const profiles=[]
  for(let r=29;r>=0;r--){
    const row=cells.slice(r*30,r*30+30)
    profiles.push({min:row.reduce((x,y)=>x.loss<=y.loss?x:y),fixed:row[best.c]})
  }
  const result={range,noise,samples,extra,rows,cells,best,limit,near,a,b,profiles,scale,allowance}
  if(cache.size>=20)cache.delete(cache.keys().next().value)
  cache.set(key,result)
  return result
}
export function extremes(candidates,s){
  let a=candidates[0],b=a
  for(const d of candidates){
    if(response(s,d)<response(s,a))a=d
    if(response(s,d)>response(s,b))b=d
  }
  return [a,b]
}

// For a fixed positive K, the continuous least-squares problem is linear
// in V. This calculation has no upper grid constraint on V. The displayed
// scan of K is finite. The original gridded fit remains separate.
export function bestAt(k,rows){
  let p=0,t=0
  for(const [s,y] of rows){
    const f=s/(s+k)
    p+=f*y;t+=f*f
  }
  const v=p/t
  return {k,v,loss:mse({k,v},rows)}
}
export function localBowl(rows){
  let left=.05,right=1
  for(let i=0;i<72;i++){
    const a=(2*left+right)/3,b=(left+2*right)/3
    if(bestAt(a,rows).loss<=bestAt(b,rows).loss)right=b
    else left=a
  }
  const p=bestAt((left+right)/2,rows)
  // Half of the Hessian of MSE, including residual curvature.
  let vv=0,vk=0,kk=0
  for(const [s,y] of rows){
    const f=s/(s+p.k),g=-f/(s+p.k),h=-2*g/(s+p.k)
    const residual=p.v*f-y
    vv+=f*f
    vk+=p.v*f*g+residual*g
    kk+=(p.v*g)**2+residual*p.v*h
  }
  const curvature=(kk-vk*vk/vv)/rows.length
  return {p,curvature,predict:k=>p.loss+curvature*(k-p.k)**2}
}
export const transform=(s,y)=>s/y
export function recover(s1,y1,s2,y2){
  const t1=s1/y1,t2=s2/y2,m=(t2-t1)/(s2-s1),b=t1-m*s1
  return {m,b,v:1/m,k:b/m}
}
export function comparison(params={}){
  const v={...defaults,...params}
  const initial=fit({...v,extra:0})
  const state=fit(v)
  const {a,b}=initial
  return {initial,state,a,b,s:v.probe,ya:response(v.probe,a),yb:response(v.probe,b)}
}
export const lab={
  chapter:3,
  title:['在哪裏加一點？','Where should the next point go?'],
  intro:[
    '先把輸入上限調至 0.12，再把預測位置由 0.10 移到 2。兩條曲線由加點前的資料選出，固定不動。比較兩個加點方案，留意金色輪廓內的格數。',
    'Set the input limit to 0.12. Move the prediction from 0.10 to 2. The two candidates stay fixed as you try an extra observation. Compare the cell counts inside the gold contour.'
  ],
  controls:[
    {key:'range',label:['輸入上限','Input limit'],min:.12,max:2,step:.01,value:.45},
    {key:'noise',label:['雜訊幅度','Noise scale'],min:0,max:.12,step:.005,value:.03},
    {key:'samples',label:['原始點數','Initial count'],min:6,max:30,step:1,value:12},
    {key:'probe',label:['預測位置','Prediction at S'],min:.02,max:2,step:.01,value:.10},
    {key:'extra',label:['新增一點','Add one point'],value:0,options:[
      [0,'暫不加入','None'],[.1,'在 0.10 加點','Add at 0.10'],[2,'在 2 加點','Add at 2']
    ]}
  ],
  format(k,n){return k==='samples'?String(n):Number(n).toFixed(k==='noise'?3:2)},
  readout(p){
    const {initial,state,a,b,s,ya,yb}=comparison(p)
    const f=x=>x.toFixed(3)
    const d=x=>'('+f(x.v)+', '+f(x.k)+')'
    return [0,1].map(i=>{
      const txt=i?'Synthetic data':'合成資料'
      return txt+' · S = '+s.toFixed(2)+' · A '+d(a)+' → '+f(ya)+' · B '+d(b)+' → '+f(yb)+
        (i?' · gap ':' · 預測差 ')+f(Math.abs(ya-yb))+
        (i?' | Near fits ':' | 近似最優 ')+initial.near.length+(state.extra?' → '+state.near.length:'')+
        (i?' / 900 cells · ○ truth (1.20, 0.35) · × grid fit ':' / 900 格 · ○ 真值 (1.20, 0.35) · × 網格最優 ')+d(state.best)+
        (i?' · Counts are a visual diagnostic.':' · 格數只供比較。')
    })
  }
}
