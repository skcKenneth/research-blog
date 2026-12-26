// The public Figures 1–5 are represented by rounded labels and guide points.
// No study histories, private tables or simulation files are shipped here.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const audits=[0,10,20,30,40,55], penalties=[0,2,4,8,12,16], biases=[0,20,40,60,80,95]
export const defaults={effort:60,audit:55,penalty:12,bias:80}
export function method(e,a=.55,P=12,rho=.8){
 if(!(e>=0&&e<=1&&a>=0&&a<=1&&P>=0&&P<=16&&rho>=0&&rho<=1))throw new RangeError('Model range')
 const power=.2+.75*e,alpha=.01+.35*(1-e),studies=8*Math.exp(-1.6*e)
 const tp=.10*power,fp=.90*alpha,positive=tp+fp
 const fdr=fp/positive,repeat=(.85*tp+.05*fp)/positive
 const papers=studies*(positive+(1-rho)*(1-positive))
 const failures=studies*a*(tp*.15+fp*.95),loss=P*failures
 return {power,alpha,studies,tp,fp,positive,fdr,repeat,papers,failures,loss,score:papers-loss}
}
export function inspect(p={}){
 const {effort,audit,penalty,bias}={...defaults,...p}
 if(!Number.isInteger(effort)||effort<10||effort>90||effort%10||!audits.includes(audit)||!penalties.includes(penalty)||!biases.includes(bias))throw new RangeError('Unsupported setting')
 const e=effort/100,a=audit/100,P=penalty,rho=bias/100
 return {e,a,P,rho,...method(e,a,P,rho)}
}
export const example=method(.6)
export const knots=[0,3,6,10,14,18,25,32,40,50,65,80,100,120,140,162,179]
export const trends=[
 {audit:0,P:0,e:.0493,fdr:.9302,line:[.60,.51,.43,.31,.20,.11,.06,.05,.05,.05,.05,.05,.05,.05,.05,.05,.05]},
 {audit:30,P:8,e:.35,fdr:.8449,line:[.60,.60,.59,.58,.56,.54,.52,.50,.48,.44,.42,.38,.37,.36,.36,.35,.35]},
 {audit:55,P:12,e:.8584,fdr:.4187,line:[.60,.61,.63,.66,.69,.72,.76,.80,.82,.85,.86,.86,.86,.86,.86,.85,.87]}
]
// Each row is a penalty. Each column is an audit probability, as printed.
export const grid=[
 [[.05,.05,.05,.05,.05,.05],[.05,.05,.05,.06,.06,.08],[.05,.06,.07,.08,.13,.47],[.05,.07,.12,.35,.69,.84],[.05,.09,.25,.66,.78,.86],[.05,.11,.50,.75,.83,.89]],
 [[.93,.93,.93,.93,.93,.93],[.93,.93,.93,.93,.93,.92],[.93,.93,.93,.92,.91,.80],[.93,.92,.91,.85,.65,.45],[.93,.92,.89,.66,.54,.42],[.93,.92,.80,.57,.47,.37]]
]
export const biasEffort=[[.05,.05,.05,.05,.05,.05],[.58,.64,.74,.81,.85,.88]]
export const offsets=[0,13,23,31,38,46,52,55,59,63]
