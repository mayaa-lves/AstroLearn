import {quizQuestionChart} from './quiz-analise-grafico.js';
import {countTabExitAttempts} from '../services/quiz-resultados-modelo.js';
import {listTeacherQuizzes,getTeacherQuiz,quizAttempts,quizAnalysis,attemptDetail,manageAttempt,manageAbsence} from '../services/quizzes-professor.js';
const el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
const button=(text,fn)=>{const n=el('button',text,'quiz-secondary');n.type='button';n.onclick=fn;return n;};
const score=n=>n==null?'Sem nota':(Number(n)/10).toLocaleString('pt-BR',{maximumFractionDigits:2})+' / 10';
function modal(title){const d=el('dialog','','quiz-help quiz-results-dialog'),h=el('h2',title),body=el('div'),status=el('p','','quiz-muted');h.id='quizResultsHeading-'+crypto.randomUUID();d.setAttribute('aria-labelledby',h.id);const close=button('Fechar',()=>d.close());d.append(h,body,status,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();return {d,body,status};}
async function askReason(title,apply){const {body,status,d}=modal(title),form=el('form'),label=el('label','Motivo obrigatório'),input=el('textarea');input.required=true;input.rows=3;label.append(input);const save=el('button','Confirmar','quiz-primary');save.type='submit';form.append(label,save);body.append(form);form.onsubmit=async e=>{e.preventDefault();if(!input.value.trim())return;save.disabled=true;try{await apply(input.value.trim());d.close();}catch(error){status.textContent=error.message;save.disabled=false;}};input.focus();}
async function individual(id,refresh){const {body,status}=modal('Respostas do aluno');try{const data=await attemptDetail(id);body.append(el('h3',data.aluno?.nome||'Aluno'),el('p',`${score(data.tentativa.nota)} · ${data.tentativa.status.replaceAll('_',' ')}`));
 for(const q of data.itens||[]){const box=el('details'),head=el('summary',`${q.ordem}. ${q.enunciado}`);box.append(head,el('p','Resposta: '+(q.opcoes?.[q.alternativa_marcada]||'Em branco')),el('p','Gabarito: '+(q.opcoes?.[q.correta_gabarito]||'—')));body.append(box);}
 const notes=el('details');notes.append(el('summary','Ocorrências técnicas'));for(const note of data.ocorrencias||[])notes.append(el('p',`${note.tipo_evento} · ${note.decisao_aplicada||'Registro'} · ${note.criado_em||''}`));if(!data.ocorrencias?.length)notes.append(el('p','Nenhuma ocorrência registrada.'));body.append(notes);
 if(data.tentativa.status!=='em_andamento')body.append(button('Reabrir por incidente',()=>askReason('Reabrir tentativa',async reason=>{await manageAttempt(id,'reabrir',reason);status.textContent='Tentativa reaberta.';await refresh();})),button('Autorizar nova tentativa',()=>askReason('Autorizar nova tentativa',async reason=>{await manageAttempt(id,'autorizar-nova-tentativa',reason);status.textContent='Nova tentativa autorizada.';await refresh();})));
}catch(e){status.textContent=e.message;}}
async function results(quiz){
 const {body,status,d}=modal(quiz.titulo);d.classList.add('qr-dashboard');
 const stateNames={em_andamento:'Em andamento',finalizada:'Concluída',pendente:'Não iniciado',concluida:'Concluído',anulada:'Anulada',substituida:'Substituída',ausente_justificado:'Ausência justificada',ausente_zero:'Ausência com nota zero'};
 const badge=value=>{const n=el('span',stateNames[value]||String(value||'Não iniciado').replaceAll('_',' '),'qr-badge');n.dataset.state=value;return n;};
 async function refresh(){
  body.replaceChildren();body.setAttribute('aria-busy','true');status.textContent='Carregando resultados…';
  try{
   const [attemptResponse,analysisResponse]=await Promise.allSettled([quizAttempts(quiz.id),quizAnalysis(quiz.id)]);
   if(attemptResponse.status==='rejected')throw attemptResponse.reason;
   if(!d.isConnected)return;
   const attempts=attemptResponse.value,summary=attempts.resumo||{},tiles=el('div','','qr-summary');
   for(const [key,label] of [['concluidas','Concluídas'],['em_andamento','Em andamento'],['pendentes','Sem tentativa']]){const tile=el('div','','qr-stat');tile.dataset.state=key;tile.append(el('strong',String(summary[key]??'—')),el('span',label));tiles.append(tile);}
   const exits=el('div','','qr-stat');exits.dataset.state='tab-exit';exits.append(el('strong',String(countTabExitAttempts(attempts.linhas))),el('span','Por saída da guia'));exits.title='Tentativas finalizadas pelo servidor com motivo saída da guia.';tiles.append(exits);
   body.append(el('p',quiz.tipo==='treino'?'TREINO · ACOMPANHAMENTO DA TURMA':'AVALIAÇÃO · ACOMPANHAMENTO DA TURMA','qr-eyebrow'),tiles,el('p','Saída da guia conta tentativas encerradas por esse motivo; um aluno pode ter mais de uma tentativa.','qr-summary-note'),el('h3','Resultados por aluno'));
   const students=el('div','','qr-students');
   for(const row of attempts.linhas||[]){
    const item=el('article','','quiz-result-student qr-student'),header=el('header'),name=row.aluno?.nome||'Aluno',identity=el('div','','qr-identity'),avatar=el('span',name.trim().split(/\s+/).map(w=>w[0]).slice(0,2).join(''),'qr-avatar');avatar.setAttribute('aria-hidden','true');identity.append(avatar,el('strong',name));header.append(identity,badge(row.status||'pendente'));item.append(header);
    if(!row.tentativas?.length)item.append(el('p','Este aluno ainda não iniciou o quiz.','qr-empty-note'));
    for(const t of row.tentativas||[]){
     const attempt=el('div','','qr-attempt'),copy=el('div');copy.append(el('strong','Tentativa '+t.numero_tentativa),badge(t.status));
     if(t.finalizado_em){const date=new Date(t.finalizado_em);if(!Number.isNaN(date.getTime()))copy.append(el('small','Finalizada em '+date.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})));}
     const grade=el('strong',score(t.nota),'qr-grade');attempt.append(copy,grade,button('Ver respostas',()=>individual(t.id,refresh)));item.append(attempt);
    }
    if(!row.tentativas?.length&&quiz.tipo==='avaliativo'){const actions=el('div','','qr-row-actions');actions.append(button('Justificar ausência',()=>askReason('Justificar ausência sem nota',async reason=>{await manageAbsence(quiz.id,row.aluno.id,'justificar-ausencia',reason);await refresh();})),button('Registrar zero',()=>askReason('Registrar nota zero na média',async reason=>{await manageAbsence(quiz.id,row.aluno.id,'atribuir-zero',reason);await refresh();})));item.append(actions);}
    students.append(item);
   }
   if(!students.children.length)students.append(el('p','Nenhum aluno cadastrado nesta turma.','qr-empty-note'));body.append(students);
   const details=el('details','','qr-analysis');details.append(el('summary','Análise por questão'));
   if(analysisResponse.status==='rejected')details.append(el('p','Não foi possível carregar a análise. Os resultados dos alunos estão disponíveis acima.'),button('Atualizar análise',refresh));
   else{
    const questions=analysisResponse.value.questoes||[];
    if(!questions.length)details.append(el('p','A análise aparecerá quando houver respostas para avaliar.','qr-empty-note'));
    else details.append(quizQuestionChart(questions));
   }
   body.append(details);status.textContent='Resultados atualizados com os dados do servidor.';
  }catch(e){status.textContent=e.message;body.append(button('Tentar novamente',refresh));}
  finally{body.removeAttribute('aria-busy');}
 }
 await refresh();
}
export function mountTeacherQuizCatalog(room,onEdit){if(!room)return;const box=el('details','','quiz-catalog'),heading=el('summary','Quizzes da turma'),list=el('div','','quiz-catalog-list'),status=el('p','','quiz-muted');box.append(heading,list,status);document.querySelector('.quiz-heading').after(box);async function load(){status.textContent='Consultando quizzes…';try{const data=await listTeacherQuizzes(room);list.replaceChildren();for(const q of data.quizzes||[]){const row=el('article','','quiz-catalog-item'),copy=el('div');copy.append(el('strong',q.titulo),el('small',`${q.tipo==='treino'?'Treino':'Avaliação'} · ${q.publicado_em?'Publicado':'Rascunho'}`));row.append(copy,button('Editar',async()=>{try{await onEdit(await getTeacherQuiz(room,q.id));}catch(e){status.textContent=e.message;}}),button('Resultados',()=>results(q)));list.append(row);}status.textContent=data.quizzes?.length?'':'Nenhum quiz criado nesta turma.';}catch(e){status.textContent='Não foi possível consultar a lista: '+e.message;}}
 box.addEventListener('toggle',()=>{if(box.open)load();});window.addEventListener('astrolearn:quiz-published',load);
}

export {results as showQuizResults};
