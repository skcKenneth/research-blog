// Native scene units are metres and millions of synthetic dollars.
// Rows are keyed by warming rate, tail convention, then 2*height + marsh.
import {integral,percent} from './data-table.mjs'
export {annual,sensitivity,archive,percent} from './data-table.mjs'
export const defaults=Object.freeze({wall:3,wet:1,fast:1,tail:0,rate:4})
export const clamp=x=>Math.min(1,Math.max(0,x))
export const sea=(t,v=.04)=>.0034*t*(1.6+.5*v*t)
export const slope=(t,v=.04)=>3.4*(1.6+v*t)
export const attenuation=w=>1-.2*w
export const capital=(h,w)=>50*h+20*w
export const damage=d=>d<=0?0:10000/(1+Math.exp(-2*(d-1)))
export const depth=(S,X,h,w)=>Math.max(0,S+Math.max(0,X)*attenuation(w)-h)
export const shape=tail=>tail?-.1:.1
export function quantile(p,tail=0){
 const c=shape(tail)
 return Math.max(0,1.2+(.4/c)*(1-(-Math.log(p))**c))
}
export function exceed(x,tail=0){
 if(x<0)return 1
 const c=shape(tail)
 return -Math.expm1(-(Math.max(0,1-c*(x-1.2)/.4)**(1/c)))
}
export function plan(i,p=defaults){
 const [probability,final,...totals]=integral[20*p.fast+10*p.tail+i]
 const wall=Math.floor(i/2),wet=i%2,upfront=capital(wall,wet),total=totals[percent.indexOf(p.rate)]
 return {i,wall,wet,upfront,total,loss:total-upfront,probability,final}
}
export function inspect(p=defaults){
 const all=Array.from({length:10},(_,i)=>plan(i,p)),selected=all[p.wall*2+p.wet],first=all.reduce((a,b)=>a.total<b.total?a:b)
 const S=sea(50,p.fast?.04:.01),X=quantile(.99,p.tail)
 return {S,X,d:depth(S,X,p.wall,p.wet),all,selected,first}
}
export function probability(p){
 if(p===1)return '100%'
 return (100*p).toFixed(p<1e-7?8:p<.001?5:p<.1?3:2)+'%'
}
export function money(x){
 return '$'+(x>=1000?(x/1000).toFixed(3)+'B':x.toFixed(x>0&&x<.01?7:2)+'M')
}
