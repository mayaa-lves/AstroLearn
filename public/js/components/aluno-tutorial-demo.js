/* Cenas isoladas: somente exemplos locais. Nenhuma chamada à API ou dado da conta. */
const node=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
const card=(...children)=>{const n=node('div','','sut-card');n.append(...children);return n;};
const label=text=>node('p',text,'sut-muted');
const badge=text=>node('span',text,'sut-badge');
const action=(text,highlight=false)=>{const n=node('button',text,'sut-action'+(highlight?' sut-highlight':''));n.type='button';n.dataset.demoAction='next';return n;};
const field=(text,highlight=false)=>node('div',text,'sut-field'+(highlight?' sut-highlight':''));
function avatar(index=0){const n=node('span','','sut-avatar');n.setAttribute('aria-hidden','true');n.style.backgroundPosition=`${index%4*100/3}% ${index<4?0:100}%`;return n;}
function person(name,index){const n=node('div','','sut-person');n.append(avatar(index),node('strong',name));return n;}
export function studentDemoScene(kind,frame){
 const root=node('div','','sut-demo-body');root.dataset.kind=kind;root.dataset.frame=String(frame);
 const title=text=>root.append(node('h3',text));
 if(kind==='trilha'){
  title(frame<2?'Minha trilha':'Sua próxima missão');
  if(frame<2)root.append(card(node('h4',frame?'Confira a turma':'Entre na sua turma'),label('Use o código compartilhado pelo professor.'),field(frame?'ASTRO1':'Código da turma',!frame),frame?badge('Turma Exploradores · exemplo'):label('Você encontra o código no convite do professor.'),action(frame?'Confirmar entrada':'Entrar na turma',true)));
  else{const path=node('div','','sut-path');path.append(node('span','','sut-planet'),card(badge('MISSÃO 1'),node('h4','Pesquisa sobre o Sistema Solar'),label('Uma descoberta de cada vez.'),action('Ver atividade',true)));root.append(path);}
 }else if(kind==='atividade'){
  title('Pesquisa sobre o Sistema Solar');root.append(badge('ATIVIDADE · ENTREGA INDIVIDUAL'));
  if(frame===0)root.append(card(node('h4','Sua missão'),label('Pesquise um planeta e explique o que você descobriu.'),node('strong','O que entregar?'),label('Uma resposta com suas descobertas e um arquivo de apoio.'),action('Preparar minha entrega',true)));
  if(frame===1)root.append(card(node('h4','Sua entrega'),field('Júpiter é o maior planeta do Sistema Solar.',true),field('pesquisa.pdf · exemplo'),action('Adicionar arquivos'),action('Revisar entrega',true)));
  if(frame===2)root.append(card(node('h4','Revise sua entrega'),label('Confira seu texto e os arquivos selecionados.'),field('Minha resposta + pesquisa.pdf'),badge('Exemplo: nenhum arquivo será enviado'),action('Confirmar envio',true)));
 }else if(kind==='devolutiva'){
  title('Sua atividade');root.append(card(badge(frame?'Corrigida':'Entregue'),node('h4','Pesquisa sobre o Sistema Solar'),label('Sua resposta e seus arquivos ficam ligados à atividade.')));
  root.append(card(node('h4','Retorno do professor'),frame?node('strong','8,5 / 10','sut-large'):label('A nota e a orientação aparecem após a correção.'),frame?label('Boa pesquisa! No próximo passo, inclua as fontes consultadas.'):badge('Aguardando correção')));
  if(frame===2)root.append(action('Conferir a orientação',true));
 }else if(kind==='quiz'){
  title('Quizzes da turma');
  if(frame===0)root.append(card(badge('AVALIAÇÃO'),node('h4','Explorando o Sistema Solar'),label('5 questões · disponível'),action('Começar',true)),card(badge('CONCLUÍDO'),node('h4','Conhecendo as estrelas'),node('strong','8 / 10'),action('Ver resultado')));
  if(frame===1)root.append(card(node('h4','Antes de começar'),label('Confira o tempo e as regras desta avaliação.'),field('Exemplo: 15 minutos'),field('Exemplo: sair da guia encerra a tentativa',true),action('Começar avaliação',true)));
  if(frame===2)root.append(card(badge('QUESTÃO 1 DE 5'),node('h4','Qual é o maior planeta?'),field('A · Júpiter  ✓',true),field('B · Terra'),field('C · Marte'),action('Revisar respostas',true)));
 }else if(kind==='biblioteca'){
  title('Biblioteca');root.append(field(frame?'Sistema Solar':'Busque um assunto ou material',frame===0),card(badge('MATERIAL DA TURMA'),node('h4','Conheça os planetas'),label('Uma referência para sua próxima pesquisa.'),action('Abrir material',frame===1)),card(action(frame===2?'★ Favorito':'☆ Favoritar',frame===2),action('Sugerir material')));
 }else if(kind==='equipe'){
  title('Minha equipe');root.append(badge('EXPLORADORES · EXEMPLO'));
  if(frame===0)root.append(card(node('h4','Integrantes'),person('Você',0),person('Colega da equipe',3),person('Outro integrante',2)));
  if(frame===1)root.append(card(node('h4','Tarefas'),field('Pesquisar os planetas · em andamento',true),field('Organizar as referências · a fazer'),field('Revisar a apresentação · a fazer')));
  if(frame===2)root.append(card(node('h4','Mural da equipe'),label('Vamos reunir nossas descobertas antes da apresentação.'),badge('Aviso de exemplo'),action('Conferir a atividade',true)));
 }else if(kind==='jogos'){
  title('Laboratório de jogos');root.append(card(badge(frame?'ACESSO LIBERADO':'AGUARDE A LIBERAÇÃO'),node('h4',frame?'Escolha sua experiência':'Os jogos dependem do professor'),label(frame?'Leia os controles e explore com sua turma.':'Quando o professor liberar, os jogos disponíveis aparecerão aqui.'),action(frame===2?'Ver controles':frame?'Abrir jogo':'Conferir acesso',true)));
 }else if(kind==='conquistas'){
  title('Conquistas');root.append(card(node('span','✦','sut-medal'),node('h4',frame?'Primeira descoberta':'Sua coleção de conquistas'),badge(frame?'Critérios da conquista':'EXPLORE A COLEÇÃO'),label(frame?'Conheça a descrição e acompanhe os critérios mostrados no sistema.':'Selecione uma conquista para ver mais informações.'),action(frame===2?'Continuar explorando':'Ver conquista',true)));
 }else if(kind==='loja'){
  title('Escolha sua próxima skin');const selection=node('div','','sut-avatar-options');for(let i=0;i<4;i++){const a=action('',i===frame);a.append(avatar(i));selection.append(a);}root.append(selection,card(person('Prévia do personagem',frame),label(frame===2?'Consulte o aviso: compras e saldo podem ser demonstrativos.':'Experimente os personagens e confira o visual completo.'),badge('A foto da conta é escolhida em Meu perfil')));
 }else if(kind==='perfil'){
  title('Meu perfil');root.append(card(person('Explorador · exemplo',frame===2?4:0),action('Escolher foto de perfil',frame===0)));
  if(frame>0){const options=node('div','','sut-avatar-options');for(let i=0;i<4;i++){const b=action('',i===frame);b.append(avatar(i));options.append(b);}root.append(card(node('h4','Escolha seu personagem'),options,action('Confirmar escolha',true)));}
 }else if(kind==='chat'){
  title('Converse com o Sparky');root.append(card(person('Sparky',4),frame===0?label('Abra o botão roxo de conversa.'):field('Como posso organizar minha pesquisa?',frame===1),frame===2?label('Você pode começar separando as descobertas por tema e anotando suas fontes.'):action(frame?'Enviar pergunta':'Abrir chat',true)),badge('Conversa demonstrativa · não envia mensagens'));
 }else if(kind==='notificacoes'){
  title('Notificações');root.append(card(badge(frame?'AVISO ABERTO':'NOVO AVISO'),node('h4','Sua atividade recebeu um retorno'),label(frame?'Abra a atividade para consultar a nota e a orientação do professor.':'Confira o sino no topo da página.'),action(frame?'Abrir atividade':'Abrir notificações',true)),card(node('h4','Material compartilhado'),label('Há uma nova referência na biblioteca da turma.')));
 }else if(kind==='tema'){
  title('Aparência da plataforma');root.dataset.demoPixel=String(frame===1);root.append(card(node('h4','Seu estilo de exploração'),action('Realista',frame!==1),action('Pixel art',frame===1)),node('div','','sut-theme-landscape'),label(frame===2?'Suas atividades e notas continuam iguais.':'Neste exemplo, a troca acontece só na demonstração.'));
 }
 return root;
}
