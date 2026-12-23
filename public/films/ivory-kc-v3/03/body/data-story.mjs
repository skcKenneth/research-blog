// Research records and teaching cases for One pixel, two ponds.
// Only pooled, displaced and mosaic carry research numbers. See evidence.md.
import {fields} from './data-fields.mjs'
import {analyseMeltPondFixture, analyseMask, RESOLUTION_FACTORS} from './data-model.mjs'

export const pooled = [
  ['直接貫通','Direct',.0144,.0666], ['固定比例','Fixed',.0799,.1603],
  ['分形轉折','Fractal',.1489,.3553], ['歐拉數','Euler',.0908,.3696],
  ['持續性','Persistence',.0931,.2278], ['瓶頸','Throat',.1082,.2470]
]
export const displaced = {median:.08555,q90:.12913,n:48,within02:0,within05:5}
export const mosaic = [
  ['6 月 30 日','30 Jun',.3317,907,65,842,false,false],
  ['7 月 22 日','22 Jul',.4399,1223,146,1077,true,false]
]

// Recover a shortest witness path for each positive spanning assertion.
// Read n × n cells on the analysis grid, never the expanded display image.
export function crossing(m, n, vertical) {
  const q = new Int32Array(n*n), prev = new Int32Array(n*n).fill(-1)
  let front=0,end=0
  function add(i, j) {
    if (m[i] && prev[i]===-1) {
      q[end++]=i
      prev[i]=j
    }
  }
  for (let i=0;i<n;i++) add(vertical ? i : i*n, -2)
  while (front<end) {
    const i=q[front++], x=i%n, y=Math.floor(i/n)
    if ((vertical?y:x)===n-1) {
      const path=[]
      for (let j=i;j!==-2;j=prev[j]) path.push([j%n+.5,Math.floor(j/n)+.5])
      return path.reverse()
    }
    if (x+1<n) add(i+1,i)
    if (y+1<n) add(i+n,i)
    if (x>0) add(i-1,i)
    if (y>0) add(i-n,i)
  }
  return []
}

export function grid(mask,n,stats=analyseMask(mask,n)){
  const runs=[]
  for(let y=0;y<n;y++){
    for(let x=0;x<n;){
      if(!mask[y*n+x]){x++;continue}
      const start=x
      while(x<n&&mask[y*n+x])x++
      runs.push([start,y,x-start])
    }
  }
  return {mask,n,runs,stats,lr:crossing(mask,n,false),tb:crossing(mask,n,true)}
}
export const seed=20260824
const base = {
  fixture:fields.findIndex(f=>f.id==='matern-horizontal-ridges'),
  waterLevel:.46, resolution:3, blur:.8, segmentationBias:0, boundaryNoise:.02
}
const cache=new Map()
export function camera(input={}){
  const v={...base,...input}
  const key=Object.keys(base).map(k=>v[k]).join('|')
  if(!cache.has(key)){
    const field=fields[v.fixture]
    const {latent,observed}=analyseMeltPondFixture(field,{...v,seed,connectivity:'pond-4-ice-8'})
    if(cache.size>=20) cache.delete(cache.keys().next().value)
    const a=grid(latent.mask,latent.size,latent.topology)
    const b=grid(observed.analysisMask,observed.analysisSize,observed.topology)
    cache.set(key,{a,b,v,id:field.id,seed})
  }
  return cache.get(key)
}
export const lab={
  chapter:2,
  title:['一格能改變通路嗎？','Can one pixel change a crossing?'],
  intro:[
    '先把邊界雜訊調至 0，依次選每邊 32、12、8 格，追蹤金色橫線。底圖固定，水格共邊相連，冰格可斜接。',
    'Set edge noise to 0. Try widths of 32, 12 and 8 and follow the gold horizontal path. Water connects across edges. Ice also connects diagonally.'
  ],
  controls:[
    {key:'fixture',label:['合成底圖','Synthetic field'],value:base.fixture,options:fields.map((f,i)=>[i,f.labelZh,f.labelEn])},
    {key:'waterLevel',label:['原圖水面比例','Latent water fraction'],value:.46,min:.1,max:.85,step:.01},
    {key:'resolution',label:['觀測每邊格數','Observed cells per side'],value:3,options:RESOLUTION_FACTORS.map(r=>[r,String(96/r),String(96/r)])},
    {key:'blur',label:['模糊半徑 σ','Blur σ'],value:.8,min:0,max:4,step:.2},
    {key:'segmentationBias',label:['邊界移動（格）','Edge shift (px)'],value:0,min:-2,max:2,step:1},
    {key:'boundaryNoise',label:['邊界雜訊','Edge noise'],value:.02,min:0,max:.25,step:.01}
  ],
  readout(p){
    const {a,b,id}=camera(p)
    return [true,false].map(zh=>{
      function describe(g){
        const {pondFraction:f,beta0:x,beta1:y,chi:c,spanning:d}=g.stats
        const span=zh ? (d.both?'雙向通':d.lr?'只橫通':d.tb?'只縱通':'兩向皆不通') : (d.both?'both':d.lr?'horizontal only':d.tb?'vertical only':'neither')
        return g.n+'² · '+(f*100).toFixed(2)+'% · β₀ '+x+' · β₁ '+y+' · χ '+c+' · '+span
      }
      return (zh?'合成教學圖  ':'Synthetic demo  ')+id+' · '+seed+'  |  '+describe(a)+'  →  '+describe(b)
    })
  }
}

// Nested teaching masks. The first demonstration alone moves a pixel
// instead of adding it, so that the fraction stays exactly constant.
const initial=[
  '.............','.............','...#.........','..###........',
  '.####...###..','#####...####.','######.######',
  '.####...#####','..###...###..','.............','.............',
  '.............','.............'
]
const pattern=Uint8Array.from(initial.join(''),c=>+(c==='#'))
const index=(x,y)=>y*13+x
export const spare=index(3,2),gap=index(6,6)
export const masks=[grid(pattern,13)]
const m=Uint8Array.from(pattern)
m[spare]=0
export const before=grid(m.slice(),13)
m[gap]=1
masks.push(grid(m.slice(),13))
for(const [x,y] of [[4,9],[8,9],[5,9],[7,9],[6,9],[5,7],[7,7],[5,8],[7,8],[6,7],[6,8],[3,2],[8,10],[3,1],[8,11],[3,0],[8,12]]){
  m[index(x,y)]=1
  masks.push(grid(m.slice(),13))
}

// Pixel-centre distances on a pair of toy, plus-shaped crossings.
// A central slit one cell wide admits a radius of 1. Widening it
// to three cells gives 2. Neither distance is a diameter.
export function throat(wide){
  const n=15
  const mask=Uint8Array.from({length:n*n},(_,i)=>{
    const x=i%n, y=Math.floor(i/n)
    return +((Math.abs(y-7)<=(x===3?(wide?1:0):2)) || Math.abs(x-8)<=1)
  })
  const distance=Float64Array.from(mask,(z,i)=>{
    if(!z)return 0
    let d=Infinity
    for(let j=0;j<mask.length;j++)if(!mask[j])d=Math.min(d,Math.hypot(i%n-j%n,Math.floor(i/n)-Math.floor(j/n)))
    return d
  })
  return {g:grid(mask,n),distance}
}
