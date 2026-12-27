export {values} from './data-archive.mjs'
export const defaults={kept:8,weight:25,cents:20}
export function invoice({kept,weight,cents}){
 const lighting=500*.1*6, cooling=lighting*.8/3, bundle=lighting+cooling+20
 const energy=bundle*10, mass=kept*weight, intensity=energy/mass
 return {lighting,cooling,bundle,energy,mass,intensity,bill:energy*cents/100,perKg:intensity*cents/100,share:energy/kept}
}
