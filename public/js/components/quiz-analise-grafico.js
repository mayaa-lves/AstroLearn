import {questionDistribution,alternativeInsights} from '../services/quiz-resultados-modelo.js';
const el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
export function quizQuestionChart(questions){
 const root=el('div','','qr-single-chart'),ordered=questions.slice().sort((a,b)=>a.ordem-b.ordem);
 root.append(el('p','Cada barra representa uma questão. Selecione para conferir as alternativas.','qr-chart-caption'));
 const legend=el('div','','qr-bar-legend');
 for(const [key,label] of [['correct','Acertos'],['wrong','Erros'],['blank','Em branco']]){const item=el('span',label);item.dataset.kind=key;legend.append(item);}root.append(legend);
 const figure=el('figure','','qr-comparison'),axis=el('div','','qr-chart-axis');axis.setAttribute('aria-hidden','true');for(const label of ['100%','50%','0%'])axis.append(el('span',label));
 const scroll=el('div','','qr-chart-scroll'),plot=el('div','','qr-chart-plot');plot.style.minWidth=Math.max(ordered.length*66,240)+'px';
 const detail=el('section','','qr-selected-question');detail.setAttribute('aria-label','Detalhes da questão selecionada');detail.setAttribute('aria-live','polite');const buttons=[];
 const describeVotes=rows=>rows.map(row=>`${row.letter.toUpperCase()} (${row.count} ${row.count===1?'marcação':'marcações'})`).join(' e ');
 function select(q,index){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));detail.replaceChildren(el('h4',`Questão ${q.ordem} · ${q.enunciado}`));
  const dist=questionDistribution(q);if(!dist.total){detail.append(el('p','Ainda não há respostas finalizadas para esta questão.','qr-empty-note'));return;}
  const counts=el('div','','qr-answer-values');for(const part of dist.parts)counts.append(el('span',`${part.label}: ${part.value}`));detail.append(counts);
  const insights=alternativeInsights(q),info=el('dl','','qr-choice-insights');
  const line=(label,value)=>info.append(el('dt',label),el('dd',value));
  line('Gabarito',insights.correct?`Alternativa ${insights.correct.toUpperCase()} · ${q.acertos} ${q.acertos===1?'acerto':'acertos'}`:'Não informado pelo servidor');
  line(insights.most.length>1?'Mais marcadas (empate)':'Mais marcada',insights.most.length?describeVotes(insights.most):'Nenhuma alternativa marcada');
  line(insights.wrong?.length>1?'Erros mais comuns (empate)':'Erro mais comum',insights.wrong===null?'Indisponível sem o gabarito':insights.wrong.length?describeVotes(insights.wrong):'Nenhuma alternativa errada marcada');
  detail.append(info,el('p',`${dist.total} ${dist.total===1?'resposta considerada':'respostas consideradas'}. Respostas em branco não entram na alternativa mais marcada.`,'qr-question-total'));
 }
 ordered.forEach((q,index)=>{
  const dist=questionDistribution(q),column=el('div','','qr-question-column'),bar=el('button','','qr-question-bar');bar.type='button';bar.dataset.empty=String(!dist.total);bar.setAttribute('aria-label',`Questão ${q.ordem}. ${dist.total?dist.parts.map(p=>`${p.label}: ${p.value}`).join(', '):'Sem respostas'}`);bar.title=`Questão ${q.ordem}: ${q.enunciado}`;
  for(const part of dist.parts){const segment=el('span');segment.dataset.kind=part.key;segment.style.height=part.percent+'%';segment.setAttribute('aria-hidden','true');bar.append(segment);}
  bar.onclick=()=>select(q,index);bar.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?ordered.length-1:Math.max(0,Math.min(ordered.length-1,index+(event.key==='ArrowRight'?1:-1)));buttons[next].focus();select(ordered[next],next);});buttons.push(bar);column.append(bar,el('span',`Q${q.ordem}`,'qr-chart-label'));plot.append(column);
 });
 scroll.append(plot);figure.append(axis,scroll);root.append(figure,el('p','Proporção das respostas em cada questão · escala de 0 a 100%.','qr-question-total'));if(ordered.length>4)root.append(el('p','Deslize o gráfico para ver todas as questões.','qr-question-total'));root.append(detail);if(ordered.length)select(ordered[0],0);return root;
}
