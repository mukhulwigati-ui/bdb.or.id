export type ZakatType = 'penghasilan'|'maal'|'emas';
export function estimateZakat(type:ZakatType,value:number,threshold:number,goldPrice:number,haul:boolean):number|null {
  if(![value,threshold,goldPrice].every(Number.isFinite) || value < 0) return null;
  if(type==='penghasilan') {if(threshold<=0)return null;return value>=threshold?Math.round(value*0.025):0;}
  if(goldPrice<=0)return null;
  if(!haul)return null;
  if(type==='maal')return value>=85*goldPrice?Math.round(value*0.025):0;
  return value>=85?Math.round(value*goldPrice*0.025):0;
}
