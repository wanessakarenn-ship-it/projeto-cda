export function validateScores(tipo: string, input: unknown): Array<{nome:string;nota:number}> | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const rules: Record<string, Record<string,string>> = {
    GESTOR_COLAB: { entrega:'Entregas', comportamento:'Comportamento' },
    AUTO: { entrega:'Entregas', comportamento:'Comportamento' },
    COLAB_GESTOR: { suporte:'Suporte da liderança', clareza:'Clareza da liderança' }
  };
  const expected=rules[tipo];
  if (!expected) return null;
  const scores=input as Record<string,unknown>;
  const keys=Object.keys(expected);
  if (Object.keys(scores).length!==keys.length) return null;
  const max=tipo==='COLAB_GESTOR'?5:10;
  const min=tipo==='COLAB_GESTOR'?1:0;
  const result: Array<{nome:string;nota:number}>=[];
  for(const key of keys){
    const value=scores[key];
    if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max) return null;
    result.push({nome:expected[key],nota:value*10/max});
  }
  return result;
}
