import {obterSessao} from '../services/autenticacao.js';
import {studentLessons,readStudentTutorial,saveStudentTutorial} from './aluno-tutorial-dados.js';
import {studentDemoScene} from './aluno-tutorial-demo.js';
const user=obterSessao()?.usuario;
if(location.pathname.includes('/aluno/')&&user?.role==='aluno')init(user.id);
function init(userId){
 if(document.getElementById('astroStudentTutorial'))return;
 const make=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
 const button=(text,cls,fn)=>{const n=make('button',text,cls);n.type='button';n.onclick=fn;return n;};
 let storage=null;try{storage=localStorage;}catch{try{storage=sessionStorage;}catch{}}
 let saved=readStudentTutorial(storage,userId),slide=0,frame=0,opener=null,timer=0,cssReady=false,started=false,allowPageHelp=false;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=motion.matches||document.body.classList.contains('astro-motion-off');
 const autoPending=()=>!started&&(!saved||saved.status==='in_progress');
 const css=make('link');css.rel='stylesheet';css.href=new URL('../../css/aluno-tutorial.css?v=1',import.meta.url).href;css.onload=()=>{cssReady=true;scheduleAuto();};document.head.append(css);
 const dialog=make('dialog','','astro-tutorial student-tutorial');dialog.id='astroStudentTutorial';dialog.setAttribute('aria-labelledby','studentTutorialTitle');dialog.setAttribute('aria-describedby','studentTutorialDescription');
 const inner=make('div','','tut-inner'),header=make('header','','tut-heading'),eyebrow=make('p','PRIMEIROS PASSOS · ALUNO','tut-eyebrow'),title=make('h1','Vamos explorar?'),description=make('p','','tut-description');title.id='studentTutorialTitle';title.tabIndex=-1;description.id='studentTutorialDescription';
 header.append(eyebrow,title,description,button('×','tut-close',()=>finish('skipped')));header.lastElementChild.setAttribute('aria-label','Fechar tutorial');
 const content=make('div','','tut-content'),footer=make('footer','','tut-footer'),back=button('Voltar','tut-button tut-back',()=>go(slide-1)),progress=make('div','','tut-progress'),next=button('Próximo','tut-button tut-next',()=>go(slide+1)),skip=button('Pular tutorial','tut-skip',()=>finish('skipped'));
 footer.append(back,progress,next,skip,make('p','Exemplos guiados. Nada é enviado, comprado ou alterado na sua conta.','tut-demo-note'));inner.append(header,content,footer);dialog.append(inner);document.body.append(dialog);
 let demo=null,notes=[],caption=null,play=null;
 function remember(status){if(saved?.status==='completed'&&status!=='completed')return;saveStudentTutorial(storage,userId,status,slide);saved={status,slide};}
 function stop(){clearInterval(timer);timer=0;}
 function start(){stop();if(!paused&&!document.hidden&&slide>0&&slide<=studentLessons.length)timer=setInterval(()=>showFrame((frame+1)%3),4200);}
 function mascot(){const box=make('div','','tut-mascot'),img=make('img');const pixel=document.documentElement.dataset.astroTema==='pixel';img.src=new URL('../../assets/imagens/'+(pixel?'landing-pixel/':'landing-faq/')+(!paused?'et-lilas-aceno.gif':'et-lilas-parado.png'),import.meta.url).href;img.alt='Mascote do AstroLearn';img.width=300;img.height=300;box.append(img);return box;}
 function finish(status){started=true;remember(status);stop();dialog.close();}
 function open(index=0){
  if(!cssReady||dialog.open)return;
  const other=document.querySelector('dialog[open]');if(other){if(other.matches('.astro-nav-dialog'))other.close();else return;}
  started=true;opener=document.activeElement;document.body.classList.add('astro-tutorial-open');dialog.showModal();go(index);
 }
 function go(index){
  stop();slide=Math.max(0,Math.min(studentLessons.length+1,index));frame=0;content.replaceChildren();progress.replaceChildren();demo=null;notes=[];back.hidden=slide===0;skip.hidden=slide===0||slide===studentLessons.length+1;next.hidden=false;
  remember('in_progress');dialog.dataset.scene=slide===0?'welcome':slide>studentLessons.length?'end':'lesson';
  if(slide===0||slide>studentLessons.length){
   const end=slide>studentLessons.length;eyebrow.textContent=end?'TUDO PRONTO':'BEM-VINDO AO ASTROLEARN';title.textContent=end?'Sua próxima descoberta está esperando':'Vamos explorar juntos?';description.textContent=end?'Você pode rever qualquer etapa pelo botão Ajuda.':'Conheça a trilha, as atividades e os recursos da sua conta com exemplos guiados.';
   const welcome=make('div','','tut-welcome'),actions=make('div','','tut-welcome-actions');welcome.append(mascot());actions.append(button(end?'Começar minha exploração':'Começar tutorial','tut-button tut-start',()=>end?finish('completed'):go(1)));
   if(!end){actions.append(button('Agora não','tut-skip',()=>finish('skipped')));if(location.pathname.endsWith('/quizzes.html'))actions.append(button('Ajuda para responder um quiz','tut-skip',()=>{finish('skipped');allowPageHelp=true;try{document.getElementById('help')?.click();}finally{allowPageHelp=false;}}));}
   actions.append(make('p','Para rever depois, use Ajuda no menu.','tut-replay-note'));welcome.append(actions);content.append(welcome);next.hidden=true;if(end)remember('completed');
  }else{
   const lesson=studentLessons[slide-1];eyebrow.textContent='PRIMEIROS PASSOS · ALUNO';title.textContent=lesson.title;description.textContent=lesson.intro;
   const layout=make('div','','sut-stage'),aside=make('div','','sut-notes'),figure=make('figure','','sut-figure'),screen=make('div','','sut-screen'),bar=make('div','','sut-screen-bar');
   bar.append(make('span','AstroLearn','sut-brand'),make('span','DEMONSTRAÇÃO INTERATIVA','sut-example-label'));demo=make('div','','sut-demo');screen.append(bar,demo);
   const controls=make('figcaption','','sut-controls');play=button(paused?'Reproduzir':'Pausar','tut-media-button',()=>{paused=!paused;play.textContent=paused?'Reproduzir':'Pausar';start();});play.setAttribute('aria-label','Reproduzir ou pausar demonstração');const reset=button('Repetir','tut-media-button',()=>{showFrame(0);start();});caption=make('span','','sut-frame-caption');controls.append(play,reset,caption);figure.append(screen,controls);
   lesson.notes.forEach(([heading,text],i)=>{const b=button('','tut-callout',()=>{paused=true;showFrame(i);play.textContent='Reproduzir';stop();});b.append(make('span',String(i+1),'tut-number'));const copy=make('span','','tut-note-copy');copy.append(make('strong',heading),make('span',text));b.append(copy);notes.push(b);aside.append(b);});
   demo.addEventListener('click',event=>{if(event.target.closest('[data-demo-action]')){showFrame((frame+1)%3);start();}});layout.append(aside,figure);content.append(layout);
   const chooser=make('select');chooser.setAttribute('aria-label','Escolher etapa do tutorial');studentLessons.forEach((item,i)=>{const option=make('option',`${i+1}. ${item.title}`);option.value=String(i+1);option.selected=i+1===slide;chooser.append(option);});chooser.onchange=()=>go(Number(chooser.value));progress.append(chooser,make('span',`${slide} de ${studentLessons.length}`,'tut-count'));next.textContent=slide===studentLessons.length?'Concluir':'Próximo';showFrame(0);start();
  }
  dialog.scrollTop=0;requestAnimationFrame(()=>title.focus({preventScroll:true}));
 }
 function showFrame(index){if(!demo)return;frame=index;demo.replaceChildren(studentDemoScene(studentLessons[slide-1].id,frame));notes.forEach((n,i)=>{n.classList.toggle('is-current',i===frame);n.setAttribute('aria-pressed',String(i===frame));});if(caption)caption.textContent=`Demonstração · passo ${frame+1} de 3`;}
 dialog.addEventListener('cancel',event=>{event.preventDefault();finish('skipped');});
 dialog.addEventListener('close',()=>{stop();document.body.classList.remove('astro-tutorial-open');if(opener?.isConnected)opener.focus({preventScroll:true});});
 dialog.addEventListener('keydown',event=>{if(event.target.matches('select,input,textarea')||event.ctrlKey||event.metaKey||event.altKey)return;if(event.key==='ArrowRight'&&slide>0&&slide<=studentLessons.length){event.preventDefault();go(slide+1);}if(event.key==='ArrowLeft'&&slide>0){event.preventDefault();go(slide-1);}});
 document.addEventListener('click',event=>{if(allowPageHelp||!cssReady||!event.target.closest('#help,[data-student-tutorial-help]'))return;const attempt=document.getElementById('sqAttempt');if(attempt&&!attempt.hidden)return;event.preventDefault();event.stopImmediatePropagation();open(0);},true);
 window.addEventListener('astrolearn:open-student-tutorial',()=>open(0));
 function scheduleAuto(){
  const help=document.getElementById('help');if(help){help.setAttribute('aria-haspopup','dialog');help.setAttribute('aria-controls',dialog.id);}
  if(!autoPending()||!cssReady||document.hidden||document.body.dataset.studentArea!=='home'||document.readyState==='loading'||document.querySelector('dialog[open]'))return;
  if(document.documentElement.classList.contains('astro-page-loading')||document.getElementById('content')?.getAttribute('aria-busy')==='true')return;
  open(saved?.status==='in_progress'?saved.slide:0);
 }
 const observer=new MutationObserver(scheduleAuto);observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});observer.observe(document.body,{childList:true,subtree:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(dialog.open)start();else scheduleAuto();});
 motion.addEventListener('change',()=>{if(motion.matches){paused=true;if(play)play.textContent='Reproduzir';stop();}});
 document.addEventListener('astrolearn:preferences',()=>{if(document.body.classList.contains('astro-motion-off')){paused=true;if(play)play.textContent='Reproduzir';stop();}});
 window.addEventListener('astrolearn:page-ready',scheduleAuto);document.addEventListener('DOMContentLoaded',scheduleAuto,{once:true});window.addEventListener('pageshow',event=>{if(event.persisted){observer.observe(document.body,{childList:true,subtree:true});observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});if(dialog.open)start();}scheduleAuto();});window.addEventListener('pagehide',()=>{stop();observer.disconnect();});scheduleAuto();
}
