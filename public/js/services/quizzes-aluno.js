import {api} from './conexao.js';
import {normalizeStudentQuiz,normalizeStudentResult} from './quiz-aluno-modelo.js';
const quizPath=id=>'/api/aluno/quiz/'+encodeURIComponent(id);
const attemptPath=id=>'/api/aluno/quiz-tentativa/'+encodeURIComponent(id);
export const studentQuizCapabilities=Object.freeze({assessmentAttempts:true,serverAutosave:true});
export async function listStudentQuizzes(known=[]){
 const data=await api('/api/aluno/dashboard'),roomId=data.sala?.id??null;
 const items=new Map((data.quizzes_disponiveis||[]).filter(q=>typeof q?.id==='string'&&typeof q?.titulo==='string').map(q=>[q.id,{...q}]));
 // IDs locais são apenas pistas; situação e nota são sempre relidas do servidor.
 if(roomId)for(const row of known)if(row.roomId===roomId&&!items.has(row.id))items.set(row.id,{id:row.id,titulo:row.title});
 const quizzes=[...items.values()];let next=0;
 await Promise.all(Array.from({length:Math.min(3,quizzes.length)},async()=>{
  while(next<quizzes.length){const item=quizzes[next++];try{
   const state=await api(quizPath(item.id)+'/tentativa');
   const finished=(state.tentativas_finalizadas||[]).filter(t=>t.status==='finalizada').sort((a,b)=>(b.numero_tentativa||0)-(a.numero_tentativa||0));
   const last=finished[0];item.tipo=state.quiz?.tipo||item.tipo;item.duracao_minutos=state.quiz?.duracao_minutos??item.duracao_minutos;
   item.completed=finished.length>0;item.inProgress=Boolean(state.tentativa_em_andamento);item.statusKnown=true;
   item.score=typeof last?.nota==='number'&&Number.isFinite(last.nota)&&last.nota>=0&&last.nota<=100?last.nota/10:null;
  }catch(error){if(error.status===404||error.status===403)item.unavailable=true;else item.statusKnown=false;}
  }
 }));
 return {hasRoom:data.tem_sala===true,roomId,quizzes:quizzes.filter(q=>!q.unavailable)};
}
export async function getStudentQuiz(id){
 const [data,state]=await Promise.all([api(quizPath(id)),api(quizPath(id)+'/tentativa')]);
 const quiz=normalizeStudentQuiz({...data,ja_respondido:false});quiz.attempt=state.tentativa_em_andamento;quiz.previous=state.tentativas_finalizadas||[];quiz.canStart=state.pode_iniciar_nova===true;quiz.completed=!quiz.attempt&&quiz.previous.length>0;quiz.exitPolicy=state.quiz?.encerrar_ao_sair_guia===true;quiz.type=state.quiz?.tipo==='avaliativo'?'avaliacao':state.quiz?.tipo||quiz.type;return quiz;
}
export function startStudentQuiz(id){return api(quizPath(id)+'/iniciar','POST',{});}
export function getAttempt(id){return api(attemptPath(id));}
export function saveAttemptAnswer(id,question,answer){return api(attemptPath(id)+'/item','PATCH',{question_id:question,alternativa_marcada:answer});}
export function sendStudentQuiz(quiz){return api(attemptPath(quiz.attempt.id)+'/finalizar','POST',{});}
export function recordAttemptEvent(id,type){return api(attemptPath(id)+'/ocorrencia','POST',{tipo_evento:type,horario_dispositivo:new Date().toISOString(),detalhes:{origem:'interface_aluno'}});}
export async function readAttemptResult(id){
 const data=await api(attemptPath(id)+'/revisao'),t=data.tentativa;const total=t.acertos+t.erros+t.em_branco;
 const rows=(data.revisao||[]).map(q=>({question_id:q.question_id,question:q.enunciado,option_a:q.opcoes?.a,option_b:q.opcoes?.b,option_c:q.opcoes?.c,option_d:q.opcoes?.d,correct_answer:q.correta_gabarito,sua_resposta:q.alternativa_marcada}));
 return {...normalizeStudentResult({score:t.nota,correct_answers:t.acertos,total_questions:total},rows),reason:t.motivo_encerramento};
}
export function readCompletedResult(quiz){const last=quiz.previous[0]||quiz.attempt;if(!last)throw Error('Não há uma tentativa concluída.');return readAttemptResult(last.id);}
