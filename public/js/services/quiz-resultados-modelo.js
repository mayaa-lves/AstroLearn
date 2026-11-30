/* Dados de apresentação; não recalcula nem altera as notas da prova. */
export function countTabExitAttempts(rows=[]){
 const ids=new Set();let total=0;
 for(const row of rows)for(const attempt of row.tentativas||[]){
  if(attempt.status!=='finalizada'||attempt.motivo_encerramento!=='saida_guia')continue;
  if(attempt.id&&ids.has(attempt.id))continue;
  if(attempt.id)ids.add(attempt.id);total++;
 }
 return total;
}
export function questionDistribution(question){
 const count=value=>typeof value==='number'&&Number.isFinite(value)&&value>=0?value:0;
 const parts=[['correct','Acertos',count(question.acertos)],['wrong','Erros',count(question.erros)],['blank','Em branco',count(question.em_branco)]];
 const total=parts.reduce((sum,[,,value])=>sum+value,0);
 return {total,parts:parts.map(([key,label,value])=>({key,label,value,percent:total?value/total*100:0}))};
}
export function alternativeInsights(question){
 const raw=String(question.correta_gabarito||'').toLowerCase();
 const correct=['a','b','c','d'].includes(raw)?raw:null;
 const votes=['a','b','c','d'].map(letter=>({letter,count:typeof question.distribuicao?.[letter]==='number'&&Number.isFinite(question.distribuicao[letter])?Math.max(0,question.distribuicao[letter]):0}));
 const leaders=items=>{const max=Math.max(0,...items.map(v=>v.count));return max>0?items.filter(v=>v.count===max):[];};
 return {correct,most:leaders(votes),wrong:correct?leaders(votes.filter(v=>v.letter!==correct)):null};
}
